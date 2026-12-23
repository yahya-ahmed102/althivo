import {packager} from '@electron/packager';
import {readFileSync, writeFileSync, mkdirSync, rmSync, mkdtempSync, readdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), app = JSON.parse(readFileSync(join(ROOT, 'althivo.json'), 'utf8'));
const tmp = mkdtempSync(join(tmpdir(), 'althivo-')), src = join(tmp, 'src'); mkdirSync(src);
writeFileSync(join(src, 'package.json'), JSON.stringify({name: 'althivo', version: app.version, main: 'x.js'})); writeFileSync(join(src, 'x.js'), '');
const [out] = await packager({
  dir: src, out: join(tmp, 'out'), platform: 'darwin', arch: 'arm64', asar: false, prune: false, quiet: true, electronVersion: app.electron.version, electronZipDir: process.env.ELECTRON_ZIPS,
  name: app.name, appBundleId: app.id, appVersion: app.version, buildVersion: app.version, appCategoryType: 'public.app-category.productivity', appCopyright: `Copyright © 2026 ${app.name}`, darwinDarkModeSupport: true,
  usageDescription: {Microphone: 'ALTHIVO listens only while you talk to a teammate. Your voice stays on this Mac.'},
  extendInfo: {CFBundleIconFile: 'Althivo.icns', LSMinimumSystemVersion: '14.0'}
});
const inside = join(out, app.name + '.app/Contents');
const trim = t => t.replace(/\s*<key>NS(AudioCapture|BluetoothAlways|BluetoothPeripheral|Camera)UsageDescription<\/key>\s*<string>[^<]*<\/string>/g, '');
writeFileSync(join(ROOT, 'mac/Info.plist'), trim(readFileSync(join(inside, 'Info.plist'), 'utf8')));
for (const d of readdirSync(join(inside, 'Frameworks'))) { const kind = d.match(/ Helper(?: \((\w+)\))?\.app$/); if (kind) writeFileSync(join(ROOT, `mac/Helper${kind[1] || ''}.plist`), trim(readFileSync(join(inside, 'Frameworks', d, 'Contents/Info.plist'), 'utf8'))) }
rmSync(tmp, {recursive: true, force: true});
