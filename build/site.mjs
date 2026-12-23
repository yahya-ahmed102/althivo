import {readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, cpSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), OUT = join(ROOT, 'dist/site'), list = JSON.parse(readFileSync(join(ROOT, 'althivo.json'), 'utf8')), test = process.argv[2] || '';
const cloud = test || 'https://fmsfufbbuvhhqbojwiej.supabase.co', local = 'http://localhost:* http://127.0.0.1:*';
const REACH = [cloud, 'https://api.exchange.coinbase.com', 'https://api.twelvedata.com', 'https://api.mainnet-beta.solana.com', 'https://huggingface.co', 'https://*.huggingface.co', 'https://api.github.com', 'https://generativelanguage.googleapis.com', 'https://openrouter.ai', 'https://api.openai.com', 'https://api.anthropic.com', 'https://api.groq.com', local];
const CSP = `default-src 'none'; script-src 'self' blob:; worker-src blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; media-src 'self' blob:; connect-src 'self' ${REACH.join(' ')}; frame-src 'self' blob: data:; manifest-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; upgrade-insecure-requests`;
rmSync(OUT, {recursive: true, force: true}); mkdirSync(join(OUT, 'lib'), {recursive: true});
for (const f of readdirSync(join(ROOT, 'web'))) if (f !== 'index.html') cpSync(join(ROOT, 'web', f), join(OUT, f), {recursive: true});
for (const f of ['account', 'judge', 'market', 'catalog']) cpSync(join(ROOT, `src/${f}.mjs`), join(OUT, `lib/${f}.mjs`));
const sizes = Object.fromEntries(Object.entries(list.assets).map(([k, a]) => [k, {size: a.size}]));
writeFileSync(join(OUT, 'flags.js'), `if (top !== self) { document.documentElement.replaceChildren(); throw Error('ALTHIVO does not open inside other pages.') }\nwindow.ALTHIVO_SITE = true;\nwindow.ALTHIVO_ASSETS = ${JSON.stringify(sizes)};\nwindow.ALTHIVO_VERSION = ${JSON.stringify(list.version)};\n${test ? `window.ALTHIVO_CLOUD = ${JSON.stringify(test)};\n` : ''}`);
const stamp = f => createHash('sha256').update(readFileSync(join(OUT, f))).digest('hex').slice(0, 10), text = 'AI teammates that live on your own computer. Free, private and without limits.';
const page = readFileSync(join(ROOT, 'web/index.html'), 'utf8')
  .replace('<meta charset="utf-8">', () => `<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="${test ? CSP.replace('; upgrade-insecure-requests', '') : CSP}">\n<meta name="referrer" content="no-referrer">\n<meta name="robots" content="noindex">\n<meta name="description" content="${text}">\n<meta name="theme-color" content="#000000">`)
  .replace('<link rel="icon" href="icon.svg">', '<link rel="icon" href="icon.svg">\n<link rel="apple-touch-icon" href="icon.png">\n<link rel="manifest" href="app.webmanifest">')
  .replace('<script>/*STATE*/</script>', '<script src="flags.js"></script>').replace(/(src|href)="([\w-]+\.(?:js|css))"/g, (_, a, f) => `${a}="${f}?v=${stamp(f)}"`);
if (/<script>/.test(page)) throw Error('An inline script is left, and the security policy blocks those.');
writeFileSync(join(OUT, 'index.html'), page); writeFileSync(join(OUT, '.nojekyll'), '');
writeFileSync(join(OUT, 'app.webmanifest'), JSON.stringify({name: 'ALTHIVO', short_name: 'ALTHIVO', description: text, start_url: './', scope: './', display: 'standalone', background_color: '#000000', theme_color: '#000000', icons: [{src: 'icon.svg', sizes: 'any', type: 'image/svg+xml'}, {src: 'icon.png', sizes: '512x512', type: 'image/png'}]}, null, 1));
writeFileSync(join(OUT, '404.html'), `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ALTHIVO</title><style>body{margin:0;min-height:100vh;display:grid;place-content:center;gap:16px;text-align:center;background:#000;color:#fff;font:400 18px/1.5 system-ui,sans-serif;padding:24px}a{color:#000;background:#fff;border-radius:14px;padding:12px 18px;text-decoration:none;justify-self:center}</style><h1>This page does not exist</h1><a href="/althivo/">Open ALTHIVO</a></html>`);
console.log('dist/site is ready');
