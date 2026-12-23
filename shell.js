let view = 'talk', arg = null;
const watch = f => watchers.add(f); watch.off = [];
const show = (v, a = null) => {
  watchers.clear(); for (const f of watch.off.splice(0)) f(); Trade.leave?.(); view = v; arg = a; tinted = null; shut(); document.body.classList.remove('side'); document.body.dataset.view = v; $('talk').hidden = v !== 'talk'; $('page').hidden = v === 'talk';
  if (v === 'talk') paint(); else { bar(); $('page').replaceChildren(); $('page').scrollTop = 0; PAGES[v](a) } dress(); side();
};
const startNew = () => S.mates.length > 1 ? pickStart() : start(fresh(S.primary));
const start = c => { if (c !== chat) attached = []; chat = c; show('talk'); if (fine.matches && !$('setup')) $('msg').focus() };
const fold = () => { if (narrow.matches) document.body.classList.toggle('side'); else { S.folded = !S.folded; save(); frame() } };
const frame = () => { document.body.classList.toggle('folded', !!S.folded); if (!S.folded) document.body.style.setProperty('--sw', (S.sw || 272) + 'px'); $('top').querySelector('#menu-b')?.toggleAttribute('hidden', !S.folded && !narrow.matches) };
const bar = (...kids) => { const m = only('side', t('Sidebar'), fold); m.id = 'menu-b'; $('top').replaceChildren(m, ...kids.filter(Boolean), ...(GUEST ? [document.createElement('claude-share')] : [])); frame() };
const back = fn => bar(iconBtn('left', t('Back'), fn, 'bare backb'), el('span', {style: 'flex:1'}));

const side = () => {
  const cur = view === 'talk' && chat?.id, box = $('side'), y = box.scrollTop, item = (icon, text, on, fn, ...more) => el('button', {className: 'row', type: 'button', onclick: fn, aria: {current: !!on}}, icon && ic(icon), el('span', {textContent: text, dir: 'auto'}), ...more);
  $('fold').replaceChildren(only('side', t('Hide the sidebar'), fold));
  const fresh1 = el('button', {className: 'row new', type: 'button', onclick: startNew}, ic('plus'), el('span', {textContent: t('New chat')})); $('heads').replaceChildren(fresh1, item('search', t('Search'), false, seek, el('kbd', {textContent: MAC ? '⌘K' : 'Ctrl K', dir: 'ltr'})));
  const head = (x, lab, fn) => el('h4', {}, x, only('plus', lab, fn, ''));
  const chatRow = c => item(c.group ? 'group' : null, c.title || t('New chat'), c.id === cur, () => start(c), runs[c.id] && el('i', {className: 'dot'}));
  for (const k of faces.keys()) if (!mate(k)) faces.delete(k);
  const open1 = (m, r) => { const c = S.chats.filter(c => c.mate === m.id && !c.group && !c.project).sort((a, b) => b.t - a.t)[0]; r.poke(); start(c && chat?.id !== c.id ? c : fresh(m.id)) };
  const mates = [...S.mates].sort((a, b) => (b.id === S.primary) - (a.id === S.primary)).map(m => {
    let r = faces.get(m.id); if (!r) { r = {b: el('button', {className: 'row', type: 'button', onclick() { open1(mate(m.id), r.bot) }})}; r.bot = new Bots.Bot(r.b, m.look); r.n = el('span', {dir: 'auto'}); r.s = el('i'); r.b.append(r.n, r.s); r.m = only('more', t('More'), () => mateMenu(r.m, mate(m.id)), 'ico bare rm'); r.w = el('div', {className: 'mrow'}, r.b, r.m); r.w.oncontextmenu = e => { e.preventDefault(); mateMenu(r.m, mate(m.id)) }; faces.set(m.id, r) }
    r.n.textContent = m.name; r.s.className = m.id === S.primary ? 'gold' : ''; r.s.title = m.id === S.primary ? t('Primary') : ''; r.b.title = t(m.role); if (r.bot.look.shape !== m.look.shape || r.bot.look.color !== m.look.color) r.bot.set(m.look); r.b.setAttribute('aria-current', view === 'talk' && !chat.group && chat.mate === m.id && !chat.log.length); return r.w;
  });
  const pins = S.mates.filter(m => m.pin), pinRow = pins.length ? el('div', {className: 'pins', aria: {label: t('Pinned')}}, pins.map(m => { const b = el('button', {type: 'button', title: m.name, aria: {label: m.name}, oncontextmenu(e) { e.preventDefault(); mateMenu(b, m) }, onclick() { open1(m, bot) }}), bot = new Bots.Bot(b, m.look); b.append(m.id === S.primary ? el('i', {className: 'gold'}) : ''); return b })) : '';
  const add = S.mates.length < MAX && el('button', {className: 'row addm', type: 'button', onclick: newMate}, el('i', {}, ic('plus')), el('span', {textContent: t('New teammate')}));
  box.replaceChildren(...[pinRow, head(t('Teammates'), t('New teammate'), newMate), ...mates, add, head(t('Projects'), t('New project'), () => projectBox()), ...S.projects.map(p => item('folder', p.name || t('Untitled project'), view === 'project' && arg === p, () => show('project', p))), head(t('Teams'), t('New team'), () => { show('packs'); S.mates.length > 1 && Packs.box() }), ...S.packs.map(p => item('report', p.name, view === 'pack' && arg === p, () => show('pack', p), Packs.busy.has(p.id) && el('i', {className: 'dot'}))), head(t('Chats'), t('New group chat'), () => groupBox()), ...S.chats.filter(c => !c.project).sort((a, b) => b.t - a.t).map(chatRow)].filter(Boolean)); box.scrollTop = y;
  const me = el('button', {className: 'row', type: 'button', id: 'me', aria: {label: t('Settings'), current: view === 'settings' && arg !== 'look'}, onclick() { show('settings', 'general') }}, el('span', {className: 'face', textContent: (S.user?.name || '?').trim()[0]?.toUpperCase() || '?'}), el('span', {textContent: S.user?.name || '', dir: 'auto'}), !HOSTED && !AWAY && !cl.reach && el('small', {textContent: t('Offline')}), ic('gear'));
  $('nav').replaceChildren(...[canUse('jarvis') && !AWAY && el('button', {className: 'row jrow1', type: 'button', onclick() { Jarvis.open() }}, el('i', {className: 'jdot'}), el('span', {textContent: jarvisName()}), el('span', {className: 'beta', textContent: t('Beta')})), canUse('auto') && !AWAY && item('point', t('Auto work'), view === 'auto', () => show('auto'), Auto.live && el('i', {className: 'dot'})), canUse('explore') && !AWAY && item('compass', t('Explore'), view === 'explore' || view === 'model', () => show('explore')), canUse('trade') && !AWAY && item('chart', t('Trade'), view === 'trade', () => show('trade'), S.trade?.auto?.on && el('i', {className: 'dot'})), canUse('themes') && item('theme', t('Themes'), view === 'settings' && arg === 'look', () => show('settings', 'look')), !AWAY && item('help', t('Support'), view === 'support', () => show('support')), isAdmin() && item('shield', t('Admin panel'), view === 'admin', () => show('admin')), me].filter(Boolean));
};
const MAC = /Mac/.test(navigator.platform); $('shade').onclick = () => document.body.classList.remove('side');
{
  const g = $('grip'); let on = false; g.onpointerdown = e => { on = true; g.setPointerCapture(e.pointerId); document.body.classList.add('drag') }; g.onpointermove = e => { if (!on) return; const w = document.dir === 'rtl' ? innerWidth - e.clientX : e.clientX; S.sw = Math.max(210, Math.min(420, w)); document.body.style.setProperty('--sw', S.sw + 'px') }; g.onpointerup = g.onpointercancel = () => { if (on) { on = false; document.body.classList.remove('drag'); save() } }; g.ondblclick = () => { S.sw = 272; save(); frame() };
}
narrow.addEventListener('change', () => { document.body.classList.remove('side'); frame() });

const seek = () => {
  if ($('find')) return $('find').close(); const q = el('input', {type: 'text', placeholder: t('Search chats, teammates and actions'), aria: {label: t('Search')}, autocomplete: 'off'}), L = el('div', {className: 'opts'}); let hot = 0, d;
  const go = f => () => { d.close(); f() }, fixed = [[t('New chat'), 'plus', startNew], [t('New project'), 'folder', () => projectBox()], [t('New teammate'), 'plus', newMate], [t('New group chat'), 'group', () => groupBox()], [t('New team'), 'report', () => { show('packs'); S.mates.length > 1 && Packs.box() }], [t('Constant'), 'bolt', () => { if (view !== 'talk') start(chat); steady(chat, !chat.steady) }], [t('Talk'), 'wave', () => { start(chat); Voice.open() }], canUse('jarvis') && !AWAY && [jarvisName(), 'ring', () => Jarvis.open()], canUse('auto') && [t('Auto work'), 'point', () => show('auto')], canUse('explore') && [t('Explore'), 'compass', () => show('explore')], canUse('trade') && [t('Trade'), 'chart', () => show('trade')], [t('Support'), 'help', () => show('support')], isAdmin() && [t('Admin panel'), 'shield', () => show('admin')], ...Object.entries(TABS).map(([k, [n]]) => [t('Settings') + ' · ' + t(n), 'gear', () => show('settings', k)])].filter(Boolean);
  const mark = () => { const o = [...L.querySelectorAll('.opt')]; hot = Math.max(0, Math.min(o.length - 1, hot)); o.forEach((x, i) => x.classList.toggle('hot', i === hot)); o[hot]?.scrollIntoView({block: 'nearest'}) };
  const draw = () => {
    const s = q.value.trim().toLowerCase(), hit = x => x && x.toLowerCase().includes(s), parts = []; hot = 0;
    const cs = [...S.chats].sort((a, b) => b.t - a.t).map(c => { if (!s || hit(c.title)) return [c.title || t('New chat'), '', () => start(c)]; const m = c.log.find(x => !x.hidden && hit(x.content)); if (!m) return null; const i = Math.max(0, m.content.toLowerCase().indexOf(s) - 24); return [c.title || t('New chat'), (i ? '…' : '') + m.content.slice(i, i + 90).replace(/\s+/g, ' '), () => start(c)] }).filter(Boolean).slice(0, s ? 12 : 5);
    parts.push(['Chats', cs], ['Teammates', S.mates.filter(m => !s || hit(m.name) || hit(m.role)).map(m => [m.name, t(m.role), () => start(fresh(m.id))])], ['Projects', S.projects.filter(p => !s || hit(p.name)).map(p => [p.name, '', () => show('project', p)])], ['Actions', fixed.filter(f => !s || hit(f[0])).map(f => [f[0], '', f[2]])]);
    L.replaceChildren(...parts.flatMap(([n, l]) => l.length ? [el('h3', {textContent: t(n)}), ...l.map(([a, b, f]) => el('button', {type: 'button', className: 'opt', onclick: go(f)}, el('b', {textContent: a, dir: 'auto'}), b && el('span', {textContent: b, dir: 'auto'})))] : [])); if (!L.children.length) L.append(el('p', {textContent: t('Nothing matches that search.')})); mark();
  };
  q.oninput = draw; q.onkeydown = e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); hot += e.key === 'ArrowDown' ? 1 : -1; mark() } else if (e.key === 'Enter') { e.preventDefault(); L.querySelector('.hot')?.click() } }; d = modal('find', q, L); draw(); q.focus();
};
addEventListener('keydown', e => {
  const mod = e.metaKey || e.ctrlKey; if ($('setup') || $('voice') || $('gate') || $('jarvis') || document.querySelector('.cover')) return;
  if (mod && e.key.toLowerCase() === 'k') { e.preventDefault(); seek() } else if (mod && !e.shiftKey && e.key.toLowerCase() === 'n') { e.preventDefault(); startNew() } else if (mod && e.key === ',') { e.preventDefault(); show('settings', 'general') } else if (mod && e.key === '\\') { e.preventDefault(); fold() }
  else if (e.key === 'Escape' && pop) shut();
  else if (e.key === 'Escape' && !document.querySelector('dialog[open]') && !pop && view === 'talk' && runs[chat.id]) halt(chat.id);
});
addEventListener('focus', () => { if (APP && (waiting || !st)) check() });

for (const c of S.chats) for (const m of c.log) if (m.role === 'assistant' && !m.content && !m.setup && !m.error && !m.tidy) m.error = t('This answer was interrupted.');
if (window.althivoMac) document.documentElement.classList.add('mac');
speak(); chat = fresh(S.primary); new Stars.Field($('sky'), {n: 0, sky: 90}); show('talk'); save();
const offerAccount = () => {
  if (HOSTED || AWAY || !S.ready || S.askedAccounts) return; if (Gate.busy || document.querySelector('dialog[open]') || Jarvis.on || view !== 'talk') return setTimeout(offerAccount, 15000); if (st?.codex?.signedIn || st?.claude?.signedIn || S.keys.google) { S.askedAccounts = 1; return save() } if (!st) return setTimeout(offerAccount, 4000);
  S.askedAccounts = 1; save(); const d = modal('ask1', el('h2', {textContent: t('Would you like to connect ChatGPT?')}), el('p', {className: 'lede', textContent: t('If you have a ChatGPT account, you can use its models here, next to the ones on this computer. You sign in on the official page, and ALTHIVO never sees your password.')}), el('div', {className: 'do'}, btn(t('Connect ChatGPT'), () => { d.close(); show('settings', 'accounts') }), btn(t('Not now'), () => d.close(), 'quiet')));
};
(async () => {
  await Gate.load(); if (SITE) await Site.front(); await Gate.ask(); if (AWAY) S.ready = true; if (!S.ready) { const go = Setup.run(); await sleep(60); Gate.away(); await go } if (Terms.need() && NET) { await Terms.first(); flush() } Gate.away(); Gate.busy = false; show('talk'); hail(); if (SITE) { const x = Site.told; if (x) { toast(t(x)); if (cl.me?.reset) show('settings', 'account') } } sync(); beat(); feelHeat(); if (APP && !AWAY) api('far').then(f => far = f).catch(() => {});
  setInterval(beat, 60000); setInterval(() => Packs.wake(), 60000); setTimeout(offerAccount, 5000);
})();
