import {app, BrowserWindow, nativeImage} from 'electron';
import {writeFileSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const KINDS = {16: ['icp4'], 32: ['icp5', 'ic11'], 64: ['ic12'], 128: ['ic07'], 256: ['ic08', 'ic13'], 512: ['ic09', 'ic14'], 1024: ['ic10']};
app.whenReady().then(async () => {
  const w = new BrowserWindow({width: 1024, height: 1024, show: false}); await w.loadFile(join(ROOT, 'mac/icon.html'));
  const big = nativeImage.createFromDataURL(await w.webContents.executeJavaScript("document.getElementById('c').toDataURL()"));
  const u32 = n => { const b = Buffer.alloc(4); b.writeUInt32BE(n); return b }, parts = [];
  for (const [size, names] of Object.entries(KINDS)) { const png = +size === 1024 ? big.toPNG() : big.resize({width: +size, height: +size, quality: 'best'}).toPNG(); for (const n of names) parts.push(Buffer.from(n), u32(png.length + 8), png); if (+size === 512) writeFileSync(join(ROOT, 'web/icon.png'), png) }
  const body = Buffer.concat(parts); writeFileSync(join(ROOT, 'mac/Althivo.icns'), Buffer.concat([Buffer.from('icns'), u32(body.length + 8), body]));
  app.quit();
});
