import {readFileSync, writeFileSync, mkdirSync, readdirSync, statSync, lstatSync, renameSync, realpathSync, existsSync} from 'node:fs';
import {join, dirname, basename, resolve, relative, sep, isAbsolute} from 'node:path';
import {homedir} from 'node:os';
import {randomBytes} from 'node:crypto';

const HOME = homedir(), PRIVATE = /^(\.git|\.ssh|\.aws|\.gnupg|\.kube|\.docker|\.npmrc|\.netrc|\.env(\..*)?|id_(rsa|ed25519|ecdsa|dsa)(\.pub)?|.*\.(pem|key|p12|keychain(-db)?|kdbx))$/i, SKIP = /^(node_modules|\.git|\.DS_Store|dist|build|\.next|\.venv|__pycache__|\.althivo-trash)$/;
const TOO_WIDE = ['/', '/Users', '/System', '/Library', '/Applications', '/private', '/usr', '/etc', '/var', '/bin', '/sbin', '/opt', '/home', '/Volumes', HOME, join(HOME, 'Library')];

export class Folders {
  constructor(dir, {pick, trash} = {}) { this.file = join(dir, 'folders.json'); this.pickOne = pick; this.trashOne = trash; try { this.list = JSON.parse(readFileSync(this.file, 'utf8')) } catch { this.list = {} } }
  add(path) {
    const real = realpathSync(path); if (TOO_WIDE.includes(real) || real.startsWith(join(HOME, 'Library') + sep) || /^\/(System|usr|etc|bin|sbin|Library)\//.test(real)) throw Error('Choose a folder inside your own files, for example one in Documents.');
    if (!statSync(real).isDirectory()) throw Error('That is not a folder.'); const had = Object.entries(this.list).find(([, p]) => p === real), id = had?.[0] || randomBytes(6).toString('hex'); this.list[id] = real; writeFileSync(this.file, JSON.stringify(this.list), {mode: 0o600}); return {id, name: basename(real), path: real};
  }
  at(id, path = '') {
    const root = this.list[id]; if (!root || !existsSync(root)) throw Error('That folder is not connected any more. Choose it again.'); const clean = String(path).replace(/^[/\\]+/, ''), full = resolve(root, clean || '.');
    if (full !== root && !full.startsWith(root + sep)) throw Error('That is outside the folder you chose.'); let up = full; while (!existsSync(up) && up !== root) up = dirname(up); const real = realpathSync(up);
    if (real !== root && !real.startsWith(root + sep)) throw Error('That is outside the folder you chose.'); if (relative(root, full).split(sep).some(x => PRIVATE.test(x))) throw Error('That file can hold passwords or keys, so teammates cannot touch it.'); return {root, full, rel: relative(root, full)};
  }
  tree(root, dir = root, depth = 0, out = []) { let l = []; try { l = readdirSync(dir, {withFileTypes: true}) } catch {} for (const e of l.sort((a, b) => a.name.localeCompare(b.name))) { if (out.length >= 300) break; if (SKIP.test(e.name) || PRIVATE.test(e.name) || e.isSymbolicLink()) continue; const p = join(dir, e.name); out.push(relative(root, p) + (e.isDirectory() ? '/' : '')); if (e.isDirectory() && depth < 3) this.tree(root, p, depth + 1, out) } return out }
  async run(q) {
    if (q.do === 'pick') { if (!this.pickOne) throw Error('Choosing a folder works in the ALTHIVO app.'); const p = await this.pickOne(); return p ? this.add(p) : {} }
    if (q.do === 'forget') { delete this.list[q.root]; writeFileSync(this.file, JSON.stringify(this.list), {mode: 0o600}); return {ok: 1} }
    const {root, full, rel} = this.at(q.root, q.path); const need = () => { if (!rel) throw Error('Give the path of a file or folder.') };
    switch (q.do) {
      case 'list': if (!existsSync(full)) throw Error('That folder does not exist.'); return {files: this.tree(root, full)};
      case 'read': { need(); if (!existsSync(full)) throw Error('That file does not exist.'); const s = statSync(full); if (s.isDirectory()) throw Error('That is a folder, not a file.'); if (s.size > 2e6) throw Error('That file is too large to read here.'); const t = readFileSync(full); if (t.includes(0)) throw Error('That is not a text file.'); return {text: t.toString('utf8').slice(0, 60000), cut: t.length > 60000} }
      case 'write': { need(); if (typeof q.text !== 'string' || q.text.length > 2e6) throw Error('That file is too large.'); const was = existsSync(full); if (was && !lstatSync(full).isFile()) throw Error('That is a folder, not a file.'); mkdirSync(dirname(full), {recursive: true}); if (was && this.trashOne) { const keep = full + '.before-althivo'; writeFileSync(keep, readFileSync(full)); await this.trashOne(keep).catch(() => {}) } writeFileSync(full, q.text); return {made: !was, was} }
      case 'mkdir': need(); mkdirSync(full, {recursive: true}); return {ok: 1};
      case 'move': { need(); const to = this.at(q.root, q.to); if (!to.rel) throw Error('Give the path of a file or folder.'); if (!existsSync(full)) throw Error('That file does not exist.'); if (existsSync(to.full)) throw Error('There is already something with that name.'); mkdirSync(dirname(to.full), {recursive: true}); renameSync(full, to.full); return {ok: 1} }
      case 'trash': need(); if (!existsSync(full)) throw Error('That file does not exist.'); if (this.trashOne) await this.trashOne(full); else { const bin = join(root, '.althivo-trash'); mkdirSync(bin, {recursive: true}); renameSync(full, join(bin, Date.now() + '-' + basename(full))) } return {ok: 1};
      case 'exists': return {has: existsSync(full), dir: existsSync(full) && statSync(full).isDirectory()};
    }
    throw Error('Not found');
  }
}
