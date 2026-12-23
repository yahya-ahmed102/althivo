import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), text = f => readFileSync(join(ROOT, f), 'utf8'), list = JSON.parse(text('althivo.json'));

test('install.sh reads every value of althivo.json that it needs', () => {
  const reader = text('install.sh').match(/^value\(\) \{[\s\S]*?^\}/m)[0], keys = ['electron.version', 'electron.url', 'electron.sha256.arm64', 'electron.sha256.x64', 'speech.version', 'speech.url', ...Object.keys(list.speech.sha512).map(k => 'speech.sha512.' + k)];
  for (const k of keys) { const want = k.split(/\.(?=[a-z])/).reduce((o, x) => o[x], list); assert.equal(execFileSync('bash', ['-c', `${reader}\nvalue ${k}`], {env: {...process.env, SRC: ROOT}, encoding: 'utf8'}).trim(), want, k) }
});
test('install.sh has no syntax errors', () => { execFileSync('bash', ['-n', join(ROOT, 'install.sh')]) });
test('the version is the same everywhere', () => { assert.equal(JSON.parse(text('package.json')).version, list.version); for (const f of ['Info', 'Helper', 'HelperGPU', 'HelperPlugin', 'HelperRenderer']) assert.ok(text(`mac/${f}.plist`).includes(`<string>${list.version}</string>`), f) });
test('every Arabic sentence keeps the same blanks as the English one', () => {
  const box = {}; vm.createContext(box); const words = vm.runInContext(text('web/i18n.js') + '\n;AR', box); assert.ok(Object.keys(words).length > 500);
  for (const [en, ar] of Object.entries(words)) assert.deepEqual([...new Set(ar.match(/\{\w+\}/g) || [])].sort(), [...new Set(en.match(/\{\w+\}/g) || [])].sort(), en);
});
