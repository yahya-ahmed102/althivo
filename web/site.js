const INSTALL = 'curl -fsSL https://raw.githubusercontent.com/yahya-ahmed102/althivo/main/install.sh | bash';
const getApp = () => {
  if (!SITE) return window.open(REPO, '_blank', 'noopener'); const mac = /Mac/.test(navigator.platform) && navigator.maxTouchPoints < 2;
  const d = modal('getapp', el('h2', {textContent: t('Get ALTHIVO for the Mac')}), el('p', {className: 'lede', textContent: t(mac ? 'Open Terminal, paste this line and press Return. ALTHIVO installs and opens by itself.' : 'Open this website on your Mac, or paste this line into Terminal there. ALTHIVO installs and opens by itself.')}), el('pre', {className: 'install', dir: 'ltr', tabIndex: 0, textContent: INSTALL}),
    el('ul', {className: 'needs'}, ['The AI models run on your Mac, so your chats stay private and there is no usage limit.', 'You need macOS 14 or newer and about 9 GB of free space.', 'The models make your Mac work hard. It can become warm and use a lot of battery.', 'Use ALTHIVO only for legal purposes. It is for learning about AI and comes without a warranty.'].map(x => el('li', {textContent: t(x)}))),
    el('div', {className: 'do'}, btn(t('Copy the line'), e => copy(INSTALL, e.target)), btn(t('See it on GitHub'), () => window.open(REPO, '_blank', 'noopener'), 'quiet'), btn(t('Close'), () => d.close(), 'quiet')));
};
const Site = (() => {
  const BOX = 'althivo.account', home = () => location.origin + location.pathname; let acc, M = {}, ready = null, told = '';
  const read = () => { try { return JSON.parse(localStorage.getItem(BOX)) || {} } catch { return {} } };
  const load = () => ready ||= (async () => {
    const [a, g, m, c] = await Promise.all(['account', 'judge', 'market', 'catalog'].map(n => import(`./lib/${n}.mjs`))); M = {...g, ...m, ...c}; const d = read(); d.seed ||= [...crypto.getRandomValues(new Uint8Array(32))].map(b => b.toString(16).padStart(2, '0')).join('');
    acc = new a.Cloud({url: window.ALTHIVO_CLOUD || a.HOME, key: a.PUBLIC, read: () => d, write: x => { try { localStorage.setItem(BOX, JSON.stringify(x)) } catch {} }, device: d.seed, back: home}); acc.save();
    addEventListener('storage', e => { if (e.key === BOX) { acc.d = read(); acc.d.seed ||= d.seed; cloud('state').catch(() => {}) } });
    const q = new URLSearchParams(location.search), h = new URLSearchParams(location.hash.slice(1)), bad = q.get('error_description') || h.get('error_description'), code = q.get('code');
    if (bad || code) { history.replaceState(null, '', home()); try { if (bad) throw Error(bad.slice(0, 200)); const kind = await acc.callback(code); if (kind === 'reset') told = 'Choose a new password now' } catch (e) { told = e.message } }
  })().catch(e => { ready = null; throw e });
  const shut = () => ({off: 'ALTHIVO is switched off right now.', blocked: 'This account is blocked.', code: 'Enter an access code first.'})[verdict()] || '';
  const online = what => { if (!cl.reach) throw Error('This needs a connection to ALTHIVO. You are offline right now.'); const a = cl.access; if (a && !a.admin && a.config?.[what] === false) throw Error('ALTHIVO has switched this off for now.'); const no = shut(); if (no) throw Error(no) };
  const api = async (path, body) => {
    await load(); const [p, s] = path.split('?'), q = new URLSearchParams(s), r = await ({
      cloud: async () => { const r = await acc.run(body); if (r?.url) location.assign(r.url); return r ?? {ok: 1} },
      find: () => { online('explore'); return M.findModels((q.get('q') || '').slice(0, 80)) }, model: () => { online('explore'); return M.modelInfo(q.get('src'), q.get('id')) },
      markets: () => { online('trade'); return M.markets() }, candles: () => { online('trade'); return M.candles(body) }, quotes: () => { online('trade'); return M.quotes(body) }, wallet: () => { online('trade'); return M.wallet(body) }, focus: () => ({ok: 1})
    }[p] || (() => { throw Error('This works in the Mac app.') }))(); return JSON.parse(JSON.stringify(r));
  };
  const relay = async (url, headers, body, signal) => {
    await load(); const no = shut(); if (no) throw Error(t(no)); const last = body?.messages?.at(-1)?.content, stop = typeof last === 'string' && M.gate(last); if (stop) throw Error(stop);
    try { return await fetch(url, {method: body ? 'POST' : 'GET', headers: {...headers, ...(/^https:\/\/api\.anthropic\.com\//.test(url) ? {'anthropic-dangerous-direct-browser-access': 'true'} : {}), ...(body ? {'Content-Type': 'application/json'} : {})}, body: body && JSON.stringify(body), signal, credentials: 'omit', referrerPolicy: 'no-referrer'}) } catch (e) { if (signal?.aborted) throw e; throw Error(t('The provider did not answer. Check your connection.')) }
  };
  const front = () => new Promise(ok => {
    if (S.ready || S.seenFront || cl.me) return ok(); const pick = l => { S.lang = l; save(); speak(); draw() }, go = () => { S.seenFront = 1; save(); ok() };
    const draw = () => { Gate.sky.to('brand', {ring: false}); Gate.say(el('h1', {textContent: t('AI teammates that live on your own computer')}), el('p', {textContent: t('Give each one a face, a name and a job. Look around here, then get the Mac app to run them for free, private and without limits.')}), el('div', {className: 'do'}, btn(t('Open ALTHIVO'), go), btn(t('Get the Mac app'), getApp, 'quiet')), el('div', {className: 'swap'}, btn(S.lang === 'ar' ? 'English' : 'العربية', () => pick(S.lang === 'ar' ? 'en' : 'ar'), 'bare', {lang: S.lang === 'ar' ? 'en' : 'ar'}), btn('GitHub', () => window.open(REPO, '_blank', 'noopener'), 'bare'))) };
    Gate.shell(); draw();
  });
  return {load, api, relay, front, get told() { const x = told; told = ''; return x }};
})();
