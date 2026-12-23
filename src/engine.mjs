import {spawn, spawnSync, fork, execFile} from 'node:child_process';
import {createHash} from 'node:crypto';
import {createReadStream, createWriteStream, existsSync, mkdirSync, readFileSync, writeFileSync, renameSync, rmSync, statSync, readdirSync} from 'node:fs';
import {statfs} from 'node:fs/promises';
import {createServer} from 'node:net';
import {totalmem} from 'node:os';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
export const LIST = JSON.parse(readFileSync(join(HERE, '..', 'althivo.json'), 'utf8'));
const MIX = [[[5, .55], [7, .45]], [[0, .5], [3, .5]], [[6, .6], [9, .4]], [[1, .6], [4, .4]], [[8, .65], [5, .35]], [[2, .65], [0, .35]], [[7, .6], [8, .4]]];
const freePort = () => new Promise(r => { const s = createServer(); s.listen(0, '127.0.0.1', () => { const {port} = s.address(); s.close(() => r(port)) }) });
const tidy = m => m.replace(/:latest$/, '');
const RAM = +process.env.ALTHIVO_RAM || totalmem();
export const tier = (ram = RAM, k = 'edge') => LIST.assets[k].tiers.filter(t => ram >= t.min).at(-1) || null;
const sizeOf = d => { try { return readdirSync(d, {withFileTypes: true}).reduce((a, e) => a + (e.isDirectory() ? sizeOf(join(d, e.name)) : e.isFile() ? statSync(join(d, e.name)).size : 0), 0) } catch { return 0 } };

const TRADER = 'You are ALTHIVO Trade, a careful market analyst who teaches. Work only from the prices, levels and facts you are given. Never invent prices, news or dates. Say what would confirm an idea and what would prove it wrong, always name the risk, and size positions small. You never promise results. This is education, not financial advice.';

export class Engine {
  constructor(dir) {
    this.dir = dir; this.models = process.env.ALTHIVO_MODELS || join(dir, 'models'); this.engineDir = join(dir, 'engine'); this.voiceDir = join(dir, 'voice'); this.pidFile = join(dir, 'engine.pid');
    for (const d of [dir, this.models, this.voiceDir]) mkdirSync(d, {recursive: true});
    this.edgeFile = join(dir, 'edge.json'); this.reap(); this.jobs = new Map(); this.url = ''; this.n = 0; this.wait = new Map();
  }

  bin() { const own = join(this.engineDir, LIST.assets.engine.darwin.bin); return process.env.ALTHIVO_ENGINE || (existsSync(own) ? own : '') }
  reap() {
    let pid = 0; try { pid = +readFileSync(this.pidFile, 'utf8') } catch { return }
    if (pid > 1 && this.bin() && String(spawnSync('ps', ['-p', String(pid), '-o', 'command=']).stdout).trim() === this.bin() + ' serve') try { process.kill(pid) } catch {}
    rmSync(this.pidFile, {force: true});
  }
  async up() {
    if (this.url) return this.url;
    return this.starting ||= (async () => {
      const bin = this.bin(); if (!bin) throw Error('ENGINE_MISSING');
      const port = await freePort(), url = `http://127.0.0.1:${port}`;
      const p = this.proc = spawn(bin, ['serve'], {stdio: 'ignore', env: {...process.env, OLLAMA_HOST: `127.0.0.1:${port}`, OLLAMA_MODELS: this.models, OLLAMA_NOPRUNE: '1', OLLAMA_KEEP_ALIVE: '10m', OLLAMA_FLASH_ATTENTION: '1', OLLAMA_NUM_PARALLEL: RAM > 46e9 ? '5' : RAM > 15e9 ? '3' : '1', OLLAMA_MAX_LOADED_MODELS: '2'}});
      if (p.pid) writeFileSync(this.pidFile, String(p.pid));
      let dead = ''; p.on('error', e => dead = e.message); p.on('exit', () => { dead ||= 'The model engine stopped.'; if (this.proc === p) { this.url = ''; this.proc = null } });
      for (let i = 0; i < 100; i++) { if (dead) throw Error(dead); try { if ((await fetch(url + '/api/version', {signal: AbortSignal.timeout(1000)})).ok) return this.url = url } catch {} await new Promise(r => setTimeout(r, 150)) }
      p.kill(); throw Error('The model engine did not start.');
    })().finally(() => this.starting = null);
  }
  async call(path, body, {method = 'POST', signal} = {}) {
    const u = await this.up(); let r;
    try { r = await fetch(u + path, {method, signal, ...(body ? {body: JSON.stringify(body)} : {})}) } catch (e) { if (signal?.aborted) throw e; throw Error('The model engine did not answer. Try again.') }
    if (!r.ok) throw Error((await r.json().catch(() => ({}))).error || 'The model engine returned an error.');
    return r;
  }
  async lines(path, body, on, signal) {
    const r = await this.call(path, body, {signal}), d = new TextDecoder(); let b = '';
    const one = x => { if (!x.trim()) return; const m = JSON.parse(x); if (m.error) throw Error(m.error); on(m) };
    for await (const c of r.body) { b += d.decode(c, {stream: true}); const l = b.split('\n'); b = l.pop(); l.forEach(one) } one(b);
  }
  async list() { if (!this.bin()) return []; const j = await (await this.call('/api/tags', null, {method: 'GET'})).json(); return (j.models || []).map(m => ({id: tidy(m.name), size: m.size, params: m.details?.parameter_size || ''})) }

  async status() {
    const l = await this.list().catch(() => []), has = n => l.some(m => m.id === n), a = LIST.assets, o = {};
    const best = tier(), made = this.made(); for (const k of ['engine', 'edge', 'voice', 'stars', 'trade', 'jarvis']) o[k] = {size: k === 'edge' ? best?.size || 0 : k === 'jarvis' ? tier(RAM, k)?.size || 0 : a[k].size, have: k === 'engine' ? !!this.bin() : k === 'voice' ? existsSync(join(this.voiceDir, 'ready')) : has(a[k].as), job: this.jobs.get(k) ? {done: this.jobs.get(k).done, total: this.jobs.get(k).total} : null};
    o.edge.none = !best; o.jarvis.none = !tier(RAM, 'jarvis'); o.edge.level = (has(a.edge.as) ? a.edge.tiers.find(t => t.from === made) : best)?.name || ''; o.edge.from = has(a.edge.as) ? made : best?.from; o.edge.better = has(a.edge.as) && !!best && a.edge.tiers.findIndex(t => t.from === made) < a.edge.tiers.indexOf(best); o.voice.better = o.voice.have && !existsSync(join(this.voiceDir, 'hear2', 'ok'));
    let free = 0; try { const s = await statfs(this.dir); free = s.bavail * s.bsize } catch {}
    return {assets: o, models: l.filter(m => m.id !== a.stars.as && !/embed|bert|minilm/i.test(m.id)), free};
  }
  made() { try { return JSON.parse(readFileSync(this.edgeFile, 'utf8')).from } catch { return 'qwen3.5:4b' } }
  get(k) {
    if (this.jobs.has(k)) return this.jobs.get(k);
    const j = {done: 0, total: (LIST.assets[k]?.tiers ? tier(RAM, k)?.size : LIST.assets[k]?.size) || 0, ac: new AbortController(), subs: new Set()}, tell = (done, total) => { j.done = done; j.total = total || j.total; for (const s of j.subs) s(j) };
    j.end = this[k === 'engine' ? 'getEngine' : k === 'voice' ? 'getVoice' : 'getModel'](k, tell, j.ac.signal).finally(() => this.jobs.delete(k)); j.end.catch(() => {});
    this.jobs.set(k, j); return j;
  }
  async file(url, to, sha, tell, signal) {
    mkdirSync(dirname(to), {recursive: true}); const part = to + '.part'; let at = existsSync(part) ? statSync(part).size : 0;
    let r = await fetch(url, {signal, headers: at ? {Range: `bytes=${at}-`} : {}}).catch(e => { throw signal.aborted ? e : Error('The download could not start. Check your connection.') });
    if (r.status === 416) { rmSync(part, {force: true}); at = 0; r = await fetch(url, {signal}) }
    if (!r.ok) throw Error('The download could not start. Try again later.'); if (r.status !== 206) at = 0;
    const total = at + +(r.headers.get('content-length') || 0), w = createWriteStream(part, {flags: at ? 'a' : 'w'});
    let bad = null; w.on('error', e => bad = e);
    try { for await (const c of r.body) { if (bad) throw Error(bad.code === 'ENOSPC' ? 'There is not enough free space on this computer.' : bad.message); at += c.length; if (!w.write(c)) await new Promise(d => { const go = () => { w.off('drain', go); w.off('error', go); d() }; w.on('drain', go); w.on('error', go) }); tell(at, total) } }
    catch (e) { throw signal.aborted || bad ? e : Error('The download was interrupted. Press it again to continue where it stopped.') } finally { await new Promise(d => w.end(d)) }
    const h = createHash('sha256'); for await (const c of createReadStream(part)) h.update(c);
    if (h.digest('hex') !== sha) { rmSync(part, {force: true}); throw Error('The download was damaged. Try again.') }
    renameSync(part, to);
  }
  untar(file, dir) { mkdirSync(dir, {recursive: true}); return new Promise((ok, no) => execFile('tar', ['-xf', file, '-C', dir], e => e ? no(Error('The download could not be unpacked.')) : ok())) }
  async getEngine(k, tell, signal) {
    if (this.bin()) return; const a = LIST.assets.engine[process.platform]; if (!a) throw Error('The model engine is only packaged for the Mac so far.');
    const f = join(this.dir, 'engine.tgz'), t = this.engineDir + '.new'; await this.file(a.url, f, a.sha256, tell, signal); rmSync(t, {recursive: true, force: true}); await this.untar(f, t); rmSync(this.engineDir, {recursive: true, force: true}); renameSync(t, this.engineDir); rmSync(f, {force: true});
  }
  async pull(id, tell, signal) { const parts = {}; await this.lines('/api/pull', {model: id}, m => { if (m.total) { parts[m.digest] = [m.completed || 0, m.total]; const v = Object.values(parts); tell(v.reduce((a, x) => a + x[0], 0), v.reduce((a, x) => a + x[1], 0)) } }, signal) }
  async getModel(k, tell, signal) {
    const a = LIST.assets[k]; if (!this.bin()) await this.get('engine').end; if (k === 'trade') return this.makeTrade();
    const from = a.tiers ? tier(RAM, k)?.from : a.from; if (!from) throw Error('This computer does not have enough memory for ALTHIVO Edge. You can use your own API keys: turn on Developer mode in Settings.');
    const l = await this.list(), here = l.some(m => m.id === a.as); if (here && (k !== 'edge' || this.made() === from)) return; const had = l.some(m => m.id === from);
    if (!had) await this.pull(from, tell, signal);
    if (here) { await this.unload(); await this.call('/api/delete', {model: a.as}, {method: 'DELETE'}).catch(() => {}) }
    await this.call('/api/copy', {source: from, destination: a.as}); if (k === 'edge') writeFileSync(this.edgeFile, JSON.stringify({from})); if (!had) await this.call('/api/delete', {model: from}, {method: 'DELETE'}).catch(() => {});
    if (k === 'edge') await this.makeTrade().catch(() => {});
  }
  async makeTrade() {
    const {as} = LIST.assets.trade, edge = LIST.assets.edge.as, l = await this.list(); if (!l.some(m => m.id === edge)) throw Error('Download ALTHIVO Edge first. ALTHIVO Trade is built on it.');
    if (l.some(m => m.id === as)) await this.call('/api/delete', {model: as}, {method: 'DELETE'}).catch(() => {});
    await this.lines('/api/create', {model: as, from: edge, system: TRADER, parameters: {temperature: .2, top_p: .85, repeat_penalty: 1.05}, stream: true}, () => {});
  }
  async getVoice(k, tell, signal) {
    const F = LIST.assets.voice.files, all = LIST.assets.voice.size; let base = 0;
    for (const f of F) { const to = join(this.dir, f.dir + '.tar.bz2'), dir = join(this.voiceDir, f.dir); if (existsSync(join(dir, 'ok'))) { base += f.size; continue }
      let got = 0; await this.file(f.url, to, f.sha256, d => { got = d; tell(Math.min(all, base + d), all) }, signal); base += got; rmSync(dir, {recursive: true, force: true}); await this.untar(to, dir);
      const [inner] = readdirSync(dir); for (const x of readdirSync(join(dir, inner))) renameSync(join(dir, inner, x), join(dir, x)); rmSync(join(dir, inner), {recursive: true, force: true});
      for (const x of readdirSync(dir)) if (/^(base|turbo)-(en|de)coder\.onnx$|^test_wavs$/.test(x)) rmSync(join(dir, x), {recursive: true, force: true}); writeFileSync(join(dir, 'ok'), ''); rmSync(to, {force: true}) }
    rmSync(join(this.voiceDir, 'hear'), {recursive: true, force: true}); this.vp?.kill(); this.blend(join(this.voiceDir, 'speak')); writeFileSync(join(this.voiceDir, 'ready'), '');
  }
  blend(dir) {
    const b = readFileSync(join(dir, 'voice.bin')), A = 50 * 256, D = 8 * 16, F = new Float32Array(b.buffer.slice(b.byteOffset + 48, b.byteOffset + b.length)), n = MIX.length, o = new Float32Array((A + D) * n);
    MIX.forEach((w, v) => { for (const [i, k] of w) { for (let j = 0; j < A; j++) o[v * A + j] += k * F[i * A + j]; for (let j = 0; j < D; j++) o[n * A + v * D + j] += k * F[10 * A + i * D + j] } });
    const h = Buffer.alloc(48); [n, 50, 256, n, 8, 16].forEach((v, i) => h.writeBigInt64LE(BigInt(v), i * 8)); writeFileSync(join(dir, 'althivo-voice.bin'), Buffer.concat([h, Buffer.from(o.buffer)]));
  }
  blended() { const f = join(this.voiceDir, 'speak', 'althivo-voice.bin'); try { if (!existsSync(f) || Number(readFileSync(f).readBigInt64LE(0)) !== MIX.length) this.blend(join(this.voiceDir, 'speak')) } catch {} }

  voice(msg) {
    if (!existsSync(join(this.voiceDir, 'ready'))) return Promise.reject(Error('VOICE_MISSING'));
    if (!this.vp) { this.blended(); const p = this.vp = fork(join(HERE, 'voice.cjs'), [this.voiceDir], {env: {...process.env, ELECTRON_RUN_AS_NODE: '1'}, serialization: 'advanced', stdio: ['ignore', 'ignore', 'ignore', 'ipc']});
      const end = () => { if (this.vp === p) this.vp = null; for (const w of this.wait.values()) w[1](Error('The voice stopped. Try again.')); this.wait.clear() };
      p.on('error', end); p.on('exit', end); p.on('message', m => { const w = this.wait.get(m.id); this.wait.delete(m.id); if (w) m.error ? w[1](Error(m.error)) : w[0](m) }) }
    clearTimeout(this.vt); this.vt = setTimeout(() => this.vp?.kill(), 6e5);
    return new Promise((ok, no) => { const id = ++this.n; this.wait.set(id, [ok, no]); this.vp.send({...msg, id}) });
  }

  async nearest(text, labels) {
    const emb = async input => (await (await this.call('/api/embed', {model: LIST.assets.stars.as, input, truncate: true})).json()).embeddings;
    const key = JSON.stringify(labels); if (this.lk !== key) { this.lv = await emb(labels.map(l => l[1])); this.lk = key }
    const [v] = await emb([String(text).slice(0, 400)]), dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0), n = x => Math.sqrt(dot(x, x)) || 1;
    return this.lv.map((l, i) => ({shape: labels[i][0], score: dot(l, v) / n(l) / n(v)})).sort((a, b) => b.score - a.score).slice(0, 3);
  }

  parts() { const o = []; const look = d => { try { for (const e of readdirSync(d, {withFileTypes: true})) { const p = join(d, e.name); if (e.isDirectory()) look(p); else if (/\.part$|-partial/.test(e.name)) o.push(p) } } catch {} }; look(this.dir); if (!this.models.startsWith(this.dir)) look(this.models); return o }
  async space() {
    let loaded = []; if (this.url) try { loaded = ((await (await this.call('/api/ps', null, {method: 'GET'})).json()).models || []).map(m => ({id: tidy(m.name), size: m.size})) } catch {}
    return {models: sizeOf(this.models), voice: sizeOf(this.voiceDir), engine: sizeOf(this.engineDir), left: this.parts().reduce((a, p) => a + (statSync(p, {throwIfNoEntry: false})?.size || 0), 0), loaded, downloading: this.jobs.size > 0};
  }
  async unload() { const s = await this.space(); for (const m of s.loaded) await this.call('/api/generate', {model: m.id, keep_alive: 0}).then(r => r.text()).catch(() => {}); this.vp?.kill(); return s.loaded.reduce((a, m) => a + m.size, 0) }
  sweep() { if (this.jobs.size) return 0; let n = 0; for (const p of this.parts()) { n += statSync(p, {throwIfNoEntry: false})?.size || 0; rmSync(p, {force: true}) } return n }
  stop() { for (const j of this.jobs.values()) j.ac.abort(); this.proc?.kill(); this.vp?.kill() }
}
