import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), web = f => readFileSync(join(ROOT, 'web', f), 'utf8'), data = (f, type) => `data:${type};base64,${readFileSync(join(ROOT, 'web', f)).toString('base64')}`;
const assets = JSON.parse(readFileSync(join(ROOT, 'althivo.json'), 'utf8')).assets, page = web('index.html');
const fonts = web('fonts.css').replace(/url\((['"]?)(fonts\/[^'")]+)\1\)/g, (_, q, f) => `url(${data(f, 'font/woff2')})`), sizes = Object.fromEntries(Object.entries(assets).map(([k, a]) => [k, {size: a.size}]));
const scripts = [...page.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => web(m[1]).replace(/<\/script/gi, '<\\/script'));
const out = page.replace('<link rel="icon" href="icon.svg">', () => `<link rel="icon" href="${data('icon.svg', 'image/svg+xml')}">`).replace('<link rel="stylesheet" href="fonts.css">', () => `<style>${fonts}</style>`).replace('<link rel="stylesheet" href="style.css">', () => `<style>${web('style.css')}</style>`)
  .replace('/*STATE*/', () => `window.ALTHIVO_ASSETS = ${JSON.stringify(sizes)};`).replace(/<script src="[^"]+"><\/script>\s*/g, '').replace('</body>', () => scripts.map(s => `<script>\n${s}\n</script>\n`).join('') + '</body>');
mkdirSync(join(ROOT, 'dist'), {recursive: true}); writeFileSync(join(ROOT, 'dist/preview.html'), out); console.log(`dist/preview.html, ${Math.round(out.length / 1024)} KB`);
