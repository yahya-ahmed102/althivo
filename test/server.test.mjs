import {test, before, after} from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {mkdtempSync, rmSync, readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const dir = mkdtempSync(join(tmpdir(), 'althivo-test-')); process.env.ALTHIVO_DATA = dir;
const {start} = await import('../src/server.mjs'); let app;
before(async () => { app = await start() });
after(() => { app.stop(); rmSync(dir, {recursive: true, force: true}) });
const ask = (path, {method = 'GET', headers = {}, body} = {}) => new Promise((ok, no) => { const u = new URL(app.url), r = http.request({host: u.hostname, port: u.port, path, method, headers}, x => { let t = ''; x.on('data', d => t += d); x.on('end', () => ok({status: x.statusCode, text: t, headers: x.headers})) }); r.on('error', no); r.end(body) });
const JSON_TYPE = {'Content-Type': 'application/json'};

test('shows the app', async () => { const r = await ask('/'); assert.equal(r.status, 200); assert.match(r.text, /ALTHIVO_STATE=null/); assert.match(r.headers['content-security-policy'], /default-src 'self'/) });
test('saves and gives back what the person made', async () => { const r = await ask('/api/state', {method: 'POST', headers: JSON_TYPE, body: '{"user":{"name":"</script>Sam"}}'}); assert.equal(r.status, 200); assert.equal(JSON.parse(readFileSync(join(dir, 'state.json'), 'utf8')).user.name, '</script>Sam'); assert.ok(!(await ask('/')).text.includes('</script>Sam')) });
test('refuses to save something broken', async () => { assert.equal((await ask('/api/state', {method: 'POST', headers: JSON_TYPE, body: '{"user":'})).status, 500); assert.match(readFileSync(join(dir, 'state.json'), 'utf8'), /Sam/) });
test('refuses other websites', async () => {
  assert.equal((await ask('/api/state', {method: 'POST', headers: {...JSON_TYPE, Origin: 'https://example.com'}, body: '{}'})).status, 403);
  assert.equal((await ask('/', {headers: {Host: 'example.com'}})).status, 403);
  assert.equal((await ask('/', {headers: {'Sec-Fetch-Site': 'cross-site'}})).status, 403);
  assert.equal((await ask('/api/state', {method: 'POST', headers: {'Content-Type': 'text/plain'}, body: '{}'})).status, 405);
});
test('serves only its own files', async () => { for (const p of ['/../package.json', '/%2e%2e/package.json', '/..%2fsrc/server.mjs', '/nothing.js']) assert.equal((await ask(p)).status, 404, p) });
test('says so when no model is installed yet', async () => { const r = await ask('/api/chat', {method: 'POST', headers: JSON_TYPE, body: JSON.stringify({model: 'althivo-edge', messages: [{role: 'user', content: 'hi'}]})}); assert.match(r.text, /"e":"ENGINE_MISSING"/) });
