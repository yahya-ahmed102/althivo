import {spawn, execFile} from 'node:child_process';
import {existsSync, readdirSync, mkdirSync} from 'node:fs';
import {homedir, tmpdir, platform} from 'node:os';
import {join, dirname, delimiter} from 'node:path';
import {LIST} from './engine.mjs';

const HOME = homedir(), WIN = platform() === 'win32', MAC = platform() === 'darwin';
const ROOM = join(tmpdir(), 'althivo-empty'); mkdirSync(ROOM, {recursive: true});

const ls = d => { try { return readdirSync(d) } catch { return [] } };
const dirs = [...(process.env.PATH || '').split(delimiter), dirname(process.execPath), join(HOME, '.local/bin'), join(HOME, '.codex/bin'), join(HOME, '.claude/local'), join(HOME, '.bun/bin'), join(HOME, '.volta/bin'),
  join(HOME, '.npm-global/bin'), '/opt/homebrew/bin', '/usr/local/bin', ...ls(join(HOME, '.nvm/versions/node')).map(v => join(HOME, '.nvm/versions/node', v, 'bin')), ...(WIN ? [join(process.env.APPDATA || '', 'npm')] : [])].filter(Boolean);
const ENV = {...process.env, PATH: [...new Set(dirs)].join(delimiter)};
const find = (name, extra = []) => [...dirs.flatMap(d => WIN ? [join(d, name + '.exe'), join(d, name + '.cmd')] : [join(d, name)]), ...extra].find(existsSync) || '';
const inApps = p => MAC ? [join('/Applications', p), join(HOME, 'Applications', p)] : [];
const codexPath = () => find('codex', [...inApps('Codex.app/Contents/Resources/codex'), ...inApps('ChatGPT.app/Contents/Resources/codex')]);
const claudePath = () => find('claude');
const run = (bin, args) => new Promise(r => execFile(bin, args, {env: ENV, cwd: ROOM, timeout: 15000, shell: WIN && bin.endsWith('.cmd')}, (e, out) => r(e && !out ? null : out)));

let cx = null;
const QUIET = ['shell_tool', 'unified_exec', 'apps', 'plugins', 'multi_agent', 'browser_use', 'browser_use_external', 'computer_use', 'image_generation'].flatMap(f => ['-c', `features.${f}=false`]);
function codex() {
  if (cx) return cx;
  const bin = codexPath(); if (!bin) throw Error('Codex is not installed.');
  const p = spawn(bin, ['app-server', ...QUIET, '-c', 'project_doc_max_bytes=0'], {env: ENV, cwd: ROOM, stdio: ['pipe', 'pipe', 'ignore'], shell: WIN && bin.endsWith('.cmd')});
  const me = cx = {p, n: 1, wait: new Map(), subs: new Set(), buf: ''};
  const end = () => { if (cx === me) cx = null; for (const w of me.wait.values()) w[1](Error('Codex stopped. Try again.')); me.wait.clear(); for (const s of me.subs) s({method: 'gone'}) };
  p.on('error', end); p.on('exit', end); p.stdin.on('error', () => {});
  p.stdout.setEncoding('utf8').on('data', d => { me.buf += d; const l = me.buf.split('\n'); me.buf = l.pop(); for (const x of l) { let m; try { m = JSON.parse(x) } catch { continue }
    if (m.method && m.id !== undefined) p.stdin.write(JSON.stringify({id: m.id, error: {code: -32601, message: 'Not available in ALTHIVO'}}) + '\n');
    else if (m.method) for (const s of me.subs) s(m);
    else { const w = me.wait.get(m.id); me.wait.delete(m.id); if (w) m.error ? w[1](Error(m.error.message)) : w[0](m.result) } } });
  me.call = (method, params = {}) => new Promise((ok, no) => { const id = me.n++; const t = setTimeout(() => { me.wait.delete(id); no(Error('Codex took too long to answer.')) }, 30000);
    me.wait.set(id, [v => { clearTimeout(t); ok(v) }, e => { clearTimeout(t); no(e) }]); p.stdin.write(JSON.stringify({id, method, params}) + '\n') });
  me.ready = me.call('initialize', {clientInfo: {name: 'althivo', title: 'ALTHIVO', version: LIST.version}}).then(() => p.stdin.write('{"method":"initialized","params":{}}\n'));
  me.ready.catch(() => {});
  return me;
}
async function codexStatus() {
  if (!codexPath()) return {found: false};
  try { const c = codex(); await c.ready; const a = await c.call('account/read', {});
    const signedIn = !!a.account || !a.requiresOpenaiAuth; if (!signedIn) return {found: true, signedIn};
    const [m, l] = await Promise.all([c.call('model/list', {limit: 100}), c.call('account/rateLimits/read').catch(() => null)]);
    const win = w => w && {used: w.usedPercent, mins: w.windowDurationMins, resets: w.resetsAt};
    return {found: true, signedIn, plan: a.account?.planType || '', models: m.data.filter(x => !x.hidden).map(x => ({id: x.model, name: x.displayName, about: x.description, efforts: x.supportedReasoningEfforts.map(e => e.reasoningEffort).filter(e => /^(low|medium|high|xhigh|max)$/.test(e)), main: x.isDefault})),
      limits: l ? [win(l.rateLimits?.primary), win(l.rateLimits?.secondary)].filter(Boolean) : []};
  } catch (e) { return {found: true, signedIn: false, problem: e.message} }
}
async function codexChat(q, out, gone) {
  const c = codex(); await c.ready;
  const {thread} = await c.call('thread/start', {model: q.model, cwd: ROOM, sandbox: 'read-only', approvalPolicy: 'never', ephemeral: true, baseInstructions: q.system});
  await new Promise(async (ok, no) => { let turn; const stop = e => { c.subs.delete(on); e ? no(e) : ok() };
    const on = m => { if (m.method === 'gone') return stop(Error('Codex stopped. Try again.')); if (m.params?.threadId !== thread.id) return;
      if (m.method === 'item/agentMessage/delta') out({t: m.params.delta});
      if (m.method === 'turn/completed') { const t = m.params.turn; stop(t.status === 'failed' ? Error(t.error?.message || 'ChatGPT could not answer.') : null) } };
    c.subs.add(on);
    gone(() => { if (turn) c.call('turn/interrupt', {threadId: thread.id, turnId: turn}).catch(() => {}); stop() });
    try { turn = (await c.call('turn/start', {threadId: thread.id, input: [{type: 'text', text: script(q.messages)}], ...(q.effort ? {effort: q.effort} : {})})).turn.id } catch (e) { stop(e) } });
  c.call('thread/unsubscribe', {threadId: thread.id}).catch(() => {});
}

async function claudeStatus() {
  const bin = claudePath(); if (!bin) return {found: false};
  const o = await run(bin, ['auth', 'status']); let j = {}; try { j = JSON.parse(o) } catch {}
  return {found: true, signedIn: !!j.loggedIn, plan: j.subscriptionType || ''};
}
function claudeChat(q, out, gone) {
  return new Promise((ok, no) => { const bin = claudePath(); if (!bin) return no(Error('Claude Code is not installed.'));
    const p = spawn(bin, ['-p', '--output-format', 'stream-json', '--include-partial-messages', '--verbose', '--no-session-persistence', '--strict-mcp-config', '--setting-sources', '', '--tools', '', '--model', q.model, ...(q.effort ? ['--effort', q.effort] : []), '--system-prompt', q.system], {env: ENV, cwd: ROOM, stdio: ['pipe', 'pipe', 'pipe']});
    let buf = '', err = '', bad = '', any = false; gone(() => { p.kill(); ok() });
    p.on('error', no); p.stdin.on('error', () => {}); p.stderr.on('data', d => err = (err + d).slice(-600));
    p.stdout.setEncoding('utf8').on('data', d => { buf += d; const l = buf.split('\n'); buf = l.pop(); for (const x of l) { let m; try { m = JSON.parse(x) } catch { continue }
      if (m.type === 'stream_event' && m.event?.delta?.type === 'text_delta') { any = true; out({t: m.event.delta.text}) }
      if (m.type === 'result') { if (m.is_error) bad = m.result || 'Claude could not answer.'; else if (!any && m.result) out({t: m.result}) } } });
    p.on('close', code => bad || code ? no(Error(bad || err.trim() || 'Claude stopped early.')) : ok());
    p.stdin.end(script(q.messages)) });
}
const script = m => m.length < 2 ? m[0].content : `This is the conversation so far.\n\n${m.slice(0, -1).map(x => `${x.role === 'user' ? 'User' : 'You'}: ${x.content}`).join('\n\n')}\n\nThe user now says:\n${m.at(-1).content}`;

const SETUP = {codex: 'https://chatgpt.com/codex/install.sh', claude: 'https://claude.ai/install.sh'};
export const install = k => new Promise((ok, no) => { if (!SETUP[k] || WIN) return no(Error('Install it from its website, then press Check again.')); execFile('/bin/bash', ['-c', `set -o pipefail; curl -fsSL ${SETUP[k]} | ${k === 'codex' ? 'sh' : 'bash'}`], {env: ENV, cwd: ROOM, timeout: 3e5}, (e, o, err) => e ? no(Error((err || e.message).trim().split('\n').at(-1).slice(0, 200))) : ok()) });
let claudeLogin = null;
export async function signIn(k) {
  if (k === 'codex') { const c = codex(); await c.ready; return {url: (await c.call('account/login/start', {type: 'chatgpt'})).authUrl} }
  const bin = claudePath(); if (!bin) throw Error('Claude Code is not installed.'); claudeLogin?.kill();
  claudeLogin = spawn(bin, ['auth', 'login'], {env: ENV, cwd: ROOM, stdio: ['pipe', 'ignore', 'ignore']}); claudeLogin.on('error', () => {}); return {url: ''};
}
export const status = async () => { const [codex, claude] = await Promise.all([codexStatus(), claudeStatus()]); return {codex, claude} };
export const quit = () => { cx?.p.kill(); claudeLogin?.kill() };
export {codexChat, claudeChat};
