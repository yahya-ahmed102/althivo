let chat = null, heroes = [];
const runs = {}, faces = new Map();
let attached = [];

const hello = () => { const h = new Date().getHours(), n = S.user?.name; return t(h < 5 || h > 20 ? 'Good night, {n}' : h < 12 ? 'Good morning, {n}' : h < 18 ? 'Good afternoon, {n}' : 'Good evening, {n}', {n: n || ''}).replace(/[,،]\s*$/, '') };
const homeOf = c => (c.project && proj(c.project)) || c;
const folderOf = c => S.folders.find(f => f.id === (c.folder || homeOf(c).folder)) || null;
const paint = () => {
  const c = chat, g = crew(c), m = g[0] || prim(), box = $('hero');
  const title = el('input', {id: 'title', value: c.title, placeholder: t('New chat'), dir: 'auto', disabled: !c.log.length, aria: {label: t('Chat name')}, oninput(e) { c.title = e.target.value; save(); side() }});
  const where = c.project && proj(c.project);
  bar(where && btn(where.name || t('Untitled project'), () => show('project', where), 'bare where'), title, c.steady && el('button', {type: 'button', className: 'bolt', title: t('Turn Constant off'), aria: {label: t('Turn Constant off')}, onclick() { steady(c, false) }}, ic('bolt'), el('span', {className: 'lbl', textContent: t('Constant enabled')})), only('more', t('More'), e => more(e.currentTarget, c)));
  $('talk').classList.toggle('steady', !!c.steady);
  const key = g.map(x => x.id).join();
  if (box.dataset.k !== key) { box.dataset.k = key; box.replaceChildren(); heroes = g.map(x => { const b = new Bots.Bot(box, x.look, true); b.svg.addEventListener('click', () => b.poke()); b.mate = x.id; return b }) }
  else heroes.forEach((b, i) => { const l = g[i].look; if (b.look.shape !== l.shape || b.look.color !== l.color) b.set(l) });
  box.classList.toggle('many', g.length > 1); box.setAttribute('aria-label', t('Say hi'));
  const on = !!c.log.length; $('name').textContent = c.group ? (on ? namesOf(g) : c.title || where?.name || t('Group chat')) : on || m.id !== S.primary ? m.name : hello(); $('job').textContent = c.group ? t('{n} answer together. Type @ to ask just one.', {n: namesOf(g)}) : m.id === S.primary ? t('{n} is ready. What are we doing?', {n: m.name}) : t(m.blurb);
  $('acts').replaceChildren(...(c.group ? [iconBtn('group', t('Teammates'), () => groupBox(c), 'bare')] : [iconBtn('brain', t('Brain'), () => show('brain', m), 'bare'), iconBtn('edit', t('Customize'), () => show('mate', {m}), 'bare')]));
  $('starts').replaceChildren(...(c.group ? [] : (m.starts || []).map(x => btn(t(x), () => send(t(x)), ''))));
  const box2 = $('msg'); box2.value = c.draft || ''; box2.placeholder = c.steady && !on ? t('What should I keep improving?') : c.group ? t('Message everyone, or type @ to ask one') : t('Message {n}', {n: m.name}); box2.setAttribute('aria-label', box2.placeholder);
  foot(); clips(); log(); dress();
};
$('hero').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); heroes.forEach(b => b.poke()) } };
const more = (a, c) => menu(a, [
  ['folder', t(c.project ? 'Move to another project' : 'Move to a project'), () => mover(c)],
  ['bolt', t(c.steady ? 'Turn Constant off' : 'Turn Constant on'), () => steady(c, !c.steady)],
  c.log.length && ['save', t('Export chat'), () => exportChat(c)],
  c.log.length && ['trash', t('Delete chat'), () => dropChat(c)]
]);
const dropChat = c => { halt(c.id); const i = S.chats.indexOf(c); if (i > -1) S.chats.splice(i, 1); save(); start(fresh(c.mate || S.primary, c.project)); toast(t('Chat deleted'), t('Undo'), () => { S.chats.splice(i, 0, c); save(); start(c) }) };
const mover = c => {
  const go = p => { c.project = p; d.close(); save(); side(); if (c === chat) paint() };
  const d = modal('mover', el('h2', {textContent: t('Move this chat')}), el('div', {className: 'opts', style: 'margin:10px -10px 0'}, [[null, t('No project')], ...S.projects.map(p => [p.id, p.name || t('Untitled project')])].map(([i, n]) => el('button', {type: 'button', className: 'row', aria: {current: (c.project || null) === i}, onclick() { go(i) }}, ic(i ? 'folder' : 'x'), el('span', {textContent: n, dir: 'auto'})))), el('div', {className: 'do'}, btn(t('New project'), () => projectBox(p => go(p.id)), 'quiet'), btn(t('Cancel'), () => d.close(), 'quiet')));
};
const exportChat = c => download((c.title || 'chat').replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 60) + '.md', `# ${c.title}\n\n` + c.log.filter(m => m.content && !m.hidden).map(m => `**${m.role === 'user' ? S.user?.name || t('You') : mate(m.by)?.name || 'ALTHIVO'}**\n\n${m.content}`).join('\n\n---\n\n') + '\n');
const foot = () => {
  const c = chat, g = crew(c), m = g[0] || prim(), run = runs[c.id], f = $('foot'), l = levelOf(m, c);
  const eff = el('button', {type: 'button', className: 'mod eff', onclick() { c.group ? efforts(eff, c) : effort(eff, m, c) }, aria: {label: t('Effort')}, title: t('Effort')}, ic('bolt'), el('span', {className: 'lbl', textContent: c.group ? t('Efforts') : c.steady ? t('Constant') : t(l[1])}));
  const go = el('button', {type: 'submit', id: 'send', className: 'solid ico', aria: {label: t(run ? 'Stop' : 'Send')}, title: t(run ? 'Stop' : 'Send')}, run ? el('i', {style: 'width:12px;height:12px;border-radius:3px;background:currentColor'}) : ic('up'));
  const add = only('plus', t('Add files, a folder or a browser'), () => menu(add, [['clip', t('Attach files'), () => picker.files()], !AWAY && ['folder', t(folderOf(c) ? 'Change the folder' : 'Work in a folder'), () => pickFolder(c)], !AWAY && ['globe', t(c.web ? 'Turn the browser off' : 'Give a browser'), () => webOn(c)], c.group && ['at', t('Ask one teammate'), () => { const i = $('msg'); i.focus(); i.setRangeText('@', i.selectionStart, i.selectionEnd, 'end'); i.dispatchEvent(new Event('input')) }]]));
  f.replaceChildren(...[add, eff, !c.group && modelButton(m, 'mod'), el('span', {className: 'gap'}), only('mic', t('Dictate'), () => Voice.dictate()), only('wave', t('Talk'), () => Voice.open()), go].filter(Boolean));
};
const pickFolder = async (c, own = c) => {
  if (HOSTED) return toast(t('Folders work in the Mac app.')); try { const f = await api('folder', {do: 'pick'}); if (!f.id) return; if (!S.folders.some(x => x.id === f.id)) S.folders.push(f); own.folder = f.id; save(); if (c === chat && view === 'talk') { paint(); toast(t('Teammates can work in "{n}" now. They ask before they replace, move or delete anything.', {n: f.name})) } return f } catch (e) { toast(e.message) }
};
const webOn = c => { if (!PANES) return toast(t('Browsers open in the ALTHIVO app on your Mac.')); c.web = !c.web; save(); paint() };
const modelButton = (m, cls, done) => {
  const x = el('b'), b = el('button', {type: 'button', className: cls + ' pickm', title: t('Choose a model')}, x, ic('down'));
  (b.re = () => { x.textContent = optOf(m.brain)?.n || (APP && !st && !stErr ? t('Looking for models') : modelName(m.brain) || t('Choose a model')) })();
  b.onclick = () => picker(b, m.brain, v => { m.brain = S.lastBrain = v; save(); b.re(); done?.() }); return b;
};
const HUES = {'On this computer': ['#7fb2ff', '#3f76ff'], ChatGPT: ['#5fe0b0', '#10a37f'], Claude: ['#f0a184', '#d97757'], Gemini: ['#b79bff', '#7d6bff']};
const hueOf = g => HUES[g] || ['#d6dae6', '#8d95ab'];
const strength = (o, g) => { const e = el('i', {className: 'pw', title: t('Strength {n} of 5', {n: num(o.pw || 3)}), aria: {hidden: 'true'}}); e.style.setProperty('--h', hueOf(g)[1]); e.append(...[1, 2, 3, 4, 5].map(i => el('i', {className: i <= (o.pw || 3) ? 'on' : ''}))); return e };
const picker = (a, now, choose) => {
  if (pop?.from === a) return shut();
  const q = el('input', {type: 'text', placeholder: t('Search your models'), autocomplete: 'off', aria: {label: t('Search your models')}}), L = el('div', {className: 'opts', role: 'listbox'}), p = el('div', {id: 'picker'}, q, L, el('div', {className: 'pfoot'}, btn(t('Explore models'), () => show('explore'), 'quiet'))); let hot = 0;
  const mark = () => { const o = [...L.querySelectorAll('.opt')]; hot = Math.max(0, Math.min(o.length - 1, hot)); o.forEach((x, i) => x.classList.toggle('hot', i === hot)); o[hot]?.scrollIntoView({block: 'nearest'}) };
  const draw = first => {
    const s = q.value.trim().toLowerCase(); L.replaceChildren(); let i = 0; hot = 0;
    for (const [g, l] of groups()) { const f = l.filter(o => (g + o.n + o.d).toLowerCase().includes(s)).sort((x, y) => (y.pw || 0) - (x.pw || 0)); if (!f.length) continue; const h = el('h3', {}, el('i', {className: 'hue'}), t(g)); h.firstChild.style.background = hueOf(g)[1]; L.append(h);
      for (const o of f) { const on = o.b === now; if (on && first) hot = i; L.append(el('button', {type: 'button', className: 'opt', role: 'option', aria: {selected: on}, onclick() { shut(); choose(o.b) }}, el('b', {}, el('span', {textContent: o.n}), strength(o, g)), on && ic('tick'), o.d && el('span', {textContent: t(o.d)}))); i++ } }
    if (!i) L.append(el('p', {textContent: s ? t('Nothing matches that search.') : APP && !st && !stErr ? t('Looking for models') : SITE ? t('Models run in the Mac app. On this website you can connect Gemini in Settings, under AI accounts.') : HOSTED ? t('Models run in the Mac app. This preview shows how everything looks.') : t('No models yet. Open Explore to download one.')})); mark();
  };
  q.oninput = () => draw(); q.onkeydown = e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); hot += e.key === 'ArrowDown' ? 1 : -1; mark() } else if (e.key === 'Enter') { e.preventDefault(); L.querySelector('.hot')?.click() } };
  draw(true); place(p, a); p.redraw = () => draw(); mark(); if (fine.matches) q.focus();
};
const dial = (get, set, extra) => {
  const at = () => Math.max(0, LEVELS.findIndex(l => l[0] === get())), d = el('p'), cv = el('canvas'), r = el('input', {type: 'range', min: 0, max: 3, step: 1, value: at(), aria: {label: t('Effort')}}), stops = el('div', {className: 'stops'}), tail = el('div');
  const draw = () => { const l = LEVELS[at()]; r.value = at(); d.textContent = t(l[2]); r.setAttribute('aria-valuetext', t(l[1])); stops.replaceChildren(...LEVELS.map((x, i) => el('span', {}, el(i === at() ? 'b' : 'span', {textContent: t(x[1])})))); tail.replaceChildren(...[extra?.(at() === 3, draw)].filter(Boolean)) };
  r.oninput = () => { set(LEVELS[r.value][0]); draw() }; draw(); const w = el('div', {}, d, el('div', {className: 'dial'}, cv, r), stops, tail); setTimeout(() => Fx.dial(cv, at)); w.focusIt = () => r.focus({focusVisible: false}); return w;
};
const constantRow = c => (high, draw) => high && el('label', {className: 'const' + (c.steady ? ' on' : '')}, ic('bolt'), el('span', {}, el('b', {textContent: t(c.steady ? 'Constant enabled' : 'Constant')}), el('small', {textContent: t('Keeps improving the work, round after round, until you press Stop.')})), el('span', {className: 'sw'}, el('input', {type: 'checkbox', checked: !!c.steady, aria: {label: t('Constant')}, onchange(e) { steady(c, e.target.checked, true); draw() }}), el('i')));
const setEffort = (m, c, k) => { if (c?.group || c?.ef) (c.ef ||= {})[m.id] = k; if (!c?.group) { m.effort = k; if (c?.ef) delete c.ef } save(); const o = c && runs[c.id]?.now?.[m.id]; if (o && k !== 'high') o.go?.(); if (c === chat && view === 'talk') { const l = document.querySelector('.foot .eff .lbl'); if (l && !c.group) l.textContent = c.steady ? t('Constant') : t(levelOf(m, c)[1]) } heroes.find(b => b.mate === m.id)?.feel('happy', 500) };
const effort = (a, m, c) => { if (pop?.from === a) return shut(); const w = dial(() => levelOf(m, c)[0], k => { setEffort(m, c, k); if (k !== 'high' && c.steady) steady(c, false, true) }, constantRow(c)); place(el('div', {id: 'gear'}, el('h3', {textContent: t('Effort')}), w), a); w.focusIt() };
const efforts = (a, c) => {
  if (pop?.from === a) return shut(); const list = el('div', {className: 'efl'});
  for (const m of crew(c)) { const head = el('div', {className: 'efh'}), s = el('select', {aria: {label: t('Effort for {n}', {n: m.name})}, onchange() { setEffort(m, c, s.value) }}, LEVELS.map(l => new Option(t(l[1]), l[0]))); s.value = levelOf(m, c)[0]; new Bots.Bot(head, m.look); head.append(el('span', {}, el('b', {textContent: m.name, dir: 'auto'}), el('small', {textContent: modelName(m.brain)})), s); list.append(head) }
  place(el('div', {id: 'gear'}, el('h3', {textContent: t('Efforts')}), el('p', {style: 'min-height:0', textContent: t('Everyone in this chat has an effort of their own.')}), list, constantRow(c)(true, () => { shut(); efforts(a, c) })), a);
};
const steady = (c, on, quiet) => {
  if (!!c.steady === on) return; c.steady = on; if (S.chats.includes(c)) save(); if (c === chat && view === 'talk' && !quiet) paint(); else if (c === chat && view === 'talk') { const p = pop; pop = null; paint(); pop = p }
  if (!on) return toast(t(runs[c.id] ? 'Constant is off. This answer will be the last round.' : 'Constant is off.'));
  toast(t('Constant is on. It keeps going until you press Stop.')); if (c.log.some(m => m.content && m.role === 'assistant') && !runs[c.id]) { shut(); work(c, true) }
};
picker.files = () => { const f = el('input', {type: 'file', multiple: true, onchange() { take(f.files) }}); f.click() };
const shrink = async f => { const b = await createImageBitmap(f), k = Math.min(1, 1024 / Math.max(b.width, b.height)), c = el('canvas', {width: Math.round(b.width * k), height: Math.round(b.height * k)}); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .82) };
const take = async list => {
  for (const f of [...list].slice(0, 6)) {
    if (attached.length > 5) { toast(t('You can attach up to 6 files.')); break }
    try {
      if (/^image\/(png|jpe?g|webp|gif)$/.test(f.type)) { attached.push({name: f.name, img: await shrink(f)}); continue }
      if (f.size > 1.5e6) { toast(t('{n} is too large. Text files up to 1.5 MB work.', {n: f.name})); continue }
      const x = new TextDecoder('utf-8', {fatal: true}).decode(await f.arrayBuffer()); if (x.includes('\0')) throw 0; attached.push({name: f.name, text: x});
    } catch { toast(t('{n} is not a text file or an image, so it cannot be read here.', {n: f.name})) }
  }
  clips(); $('msg').focus();
};
const fileChip = (f, off) => el('div', {className: 'file'}, f.img ? el('img', {src: f.img, alt: ''}) : ic('file'), el('span', {textContent: f.name, dir: 'auto'}), off && only('x', t('Remove'), off, ''));
const clips = () => $('files').replaceChildren(...attached.map((f, i) => fileChip(f, () => { attached.splice(i, 1); clips() })));
for (const [k, on] of [['dragover', 1], ['dragleave', 0], ['drop', 0]]) $('talk').addEventListener(k, e => { if (![...e.dataTransfer?.types || []].includes('Files')) return; e.preventDefault(); $('compose').classList.toggle('over', !!on); if (k === 'drop') take(e.dataTransfer.files) });
$('msg').addEventListener('paste', e => { if (e.clipboardData?.files.length) { e.preventDefault(); take(e.clipboardData.files) } });
const layers = (m, c) => {
  const A = AGES[ageKey()], p = c && proj(c.project), ar = S.lang === 'ar', L = [{n: t('ALTHIVO guidelines'), lock: 1, s: RULES.en + (cfg('guide') ? '\n\n' + cfg('guide') : ''), show: (ar ? RULES.ar : RULES.en) + (cfg('guide') ? '\n\n' + cfg('guide') : '')}, {n: t('Age group: {n}', {n: t(A[0])}), lock: 1, s: A[1], show: ar ? A[2] : A[1]}];
  L.push({n: t('Your custom instructions'), s: S.inst && 'The user\'s own instructions for every teammate:\n' + S.inst, show: S.inst, go: () => show('settings', 'general')});
  if (p) L.push({n: t('Project instructions'), s: p.inst && `This chat belongs to the project "${p.name || 'Untitled'}". Project instructions:\n${p.inst}`, show: p.inst, go: () => show('project', p)}, {n: t('Project memory'), s: p.memory.length && 'Things to remember in this project:\n' + p.memory.map(x => '- ' + x).join('\n'), show: p.memory.join('\n'), go: () => show('project', p)});
  L.push({n: t("{n}'s instructions", {n: m.name}), s: `Your name is ${m.name}. ${m.inst || 'You are a helpful assistant.'}`, show: m.inst, go: () => show('mate', {m})});
  L.push({n: t('What {n} remembers', {n: m.name}), s: m.memory?.length && 'Things the user asked you to remember:\n' + m.memory.map(x => '- ' + x).join('\n'), show: (m.memory || []).join('\n')}); return L;
};
const zone = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone } catch { return '' } };
const nowText = () => `It is ${new Date().toLocaleString('en', {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit'})} for the user${zone() ? `, in the time zone ${zone()}` : ''}.`;
const system = (m, c, extra) => {
  const g = crew(c), goal = c.steady && c.log.find(x => x.role === 'user' && !x.hidden)?.content, p = c.project && proj(c.project), jobs = p?.roles || {}, others = (c.group ? g : S.mates).filter(x => x !== m);
  return [...layers(m, c).slice(2).map(l => l.s), S.user?.name && `The user's name is ${S.user.name}.`, `${nowText()} Reply in the language the user writes in. The app is set to ${S.lang === 'ar' ? 'Arabic' : 'English'}.`, levelOf(m, c)[4], c.steady && STEADY, goal && 'The original goal: ' + goal.slice(0, 2000), jobs[m.id] && `Your job in this project: ${jobs[m.id]}`,
    c.group && `You are in a group chat with the user and these other AI teammates: ${others.map(x => `${x.name} (${jobs[x.id] || x.role})`).join(', ')}. Everyone answers the user at the same time, so do your own part of the work and leave the parts that fit others better to them. Their messages start with their name in brackets. Speak only as ${m.name}, never write another teammate's lines, do not put your name in brackets, and keep it short. If you need something from a teammate, write @ and their name with a clear question, only when it really helps.`, extra].filter(Boolean).join('\n\n');
};
const past = (m, c, chars) => {
  const o = []; let n = 0; const files = x => (x.files || []).filter(f => f.text).map(f => `File "${f.name}":\n\`\`\`\n${f.text.slice(0, Math.max(2000, chars * .7))}\n\`\`\`\n\n`).join('');
  for (const x of [...c.log].reverse()) {
    if ((!x.content && !x.files) || x.did || x.live) continue; const mine = x.role === 'assistant' && (x.by === m.id || (!c.group && !mate(x.by))), did = x.steps?.length ? `\n(You used tools: ${x.steps.map(s => `${s.tool} ${s.n || ''}${s.bad ? ' (failed)' : ''}`).join(', ')})` : '', docs = x.docs?.map(d => `\n(Document "${d.title}":\n${d.text.slice(0, 4000)})`).join('') || '', body = files(x) + (x.role === 'assistant' && !mine ? `[${mate(x.by)?.name || 'Teammate'}]: ${x.content}` : x.content) + did + docs;
    n += body.length; if (n > chars && o.length) break; const pics = o.length < 5 && x.files?.filter(f => f.img).map(f => f.img.split(',')[1]); o.unshift({role: mine ? 'assistant' : 'user', content: body, ...(pics?.length ? {images: pics} : {})});
  }
  while (o[0]?.role === 'assistant') o.shift(); const r = [];
  for (const x of o) if (r.at(-1)?.role === x.role) { r.at(-1).content += '\n\n' + x.content; if (x.images) r.at(-1).images = [...(r.at(-1).images || []), ...x.images] } else r.push({...x});
  if (r.at(-1)?.role !== 'user') r.push({role: 'user', content: 'Go on.'}); return r;
};
const TAGS = /`([^`]+)`/g;
const inline = s => { const code = []; return esc(s).replace(TAGS, (_, c) => `\u0001${code.push(c) - 1}\u0001`).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|[^*\w])\*([^*\n]+)\*(?!\*)/g, '$1<i>$2</i>').replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>').replace(/\u0001(\d+)\u0001/g, (_, i) => `<code>${code[i]}</code>`) };
const md = x => x.split(/^```/m).map((p, i, all) => {
  if (i % 2) { const nl = p.indexOf('\n'), lang = (nl < 0 ? p : p.slice(0, nl)).trim().toLowerCase(), code = nl < 0 ? '' : p.slice(nl + 1), done = i < all.length - 1, page = done && (/^(html|svg)$/.test(lang) || (!lang && /^\s*<(!doctype html|svg|html)/i.test(code)));
    return `<div class="code"><div><span>${esc(lang.slice(0, 20)) || t('Code')}</span>${page ? `<button type="button" data-run>${t('Preview')}</button>` : ''}<button type="button" data-copy>${t('Copy')}</button></div><pre><code>${esc(code.replace(/\n$/, ''))}</code></pre></div>` }
  let o = '', list = '', para = [], rows = [];
  const endTable = () => { if (rows.length) o += `<table>${rows.map(r => `<tr>${r.map(c => `<td dir="auto">${inline(c)}</td>`).join('')}</tr>`).join('')}</table>`; rows = [] }, endPara = () => { if (para.length) o += `<p dir="auto">${para.join('<br>')}</p>`; para = [] }, endList = () => { if (list) o += `</${list}>`; list = '' };
  for (const y of p.split('\n')) { let m;
    if (/^\s*\|.*\|\s*$/.test(y)) { endPara(); endList(); const c = y.trim().slice(1, -1).split('|').map(z => z.trim()); if (!c.every(z => /^:?-+:?$/.test(z))) rows.push(c); continue } endTable();
    if (m = y.match(/^\s*(?:[-*•]|(\d+)[.)])\s+(.*)/)) { endPara(); const k = m[1] ? 'ol' : 'ul'; if (list !== k) { endList(); o += k === 'ol' ? `<ol dir="auto" start="${m[1]}">` : '<ul dir="auto">'; list = k } o += `<li>${inline(m[2])}</li>` }
    else if (m = y.match(/^#{1,6}\s+(.*)/)) { endPara(); endList(); o += `<h3 dir="auto">${inline(m[1])}</h3>` }
    else if (/^\s*(-{3,}|\*{3,})\s*$/.test(y)) { endPara(); endList() } else if (!y.trim()) endPara(); else { endList(); para.push(inline(y)) } }
  endTable(); endPara(); endList(); return o;
}).join('');
document.addEventListener('click', e => {
  const b = e.target.closest?.('[data-copy],[data-run]'); if (!b) return; const code = b.closest('.code').querySelector('code').textContent; if ('copy' in b.dataset) return copy(code, b);
  const f = el('iframe', {title: t('Preview')}); f.setAttribute('sandbox', 'allow-scripts allow-modals'); if (SITE) { const on = e => { if (e.source === f.contentWindow && e.data === 'althivo-frame') { removeEventListener('message', on); f.contentWindow.postMessage(code, '*') } }; addEventListener('message', on); f.src = 'frame.html' } else f.srcdoc = code;
  const d = modal('peek', el('div', {}, el('div', {className: 'bar'}, el('b', {textContent: t('Preview')}), btn(t('Download'), () => download('althivo-page.html', code, 'text/html'), 'quiet'), only('x', t('Close'), () => d.close())), f));
});

const nodes = new WeakMap(), asks = new Map();
const orbs = x => el('div', {className: 'think'}, el('div', {className: 'orbs'}, el('i'), el('i'), el('i')), el('span', {textContent: x}));
const phase = o => { const n = (o.h || '').length; return t(o.steps?.at(-1)?.live ? 'Working' : !n ? '{n} is thinking' : n < 900 ? '{n} is understanding the question' : n < 2400 ? '{n} is weighing the options' : '{n} is checking the answer', {n: mate(o.by)?.name || ''}) };
const mind = o => { const d = el('details', {className: 'mind', ontoggle() { o.openMind = d.open }}, el('summary', {textContent: o.secs ? t(o.secs === 1 ? 'Thought for a second' : 'Thought for {n} seconds', {n: num(o.secs)}) : t('Notes')}), el('div', {textContent: o.h, dir: 'auto'})); d.open = !!o.openMind; return d };
const stepRow = s => { const [icon, text] = STEP[s.tool] || ['bolt', '{n}']; return el('li', {className: s.live ? 'live' : s.bad ? 'bad' : ''}, s.live ? el('i', {className: 'spin'}) : ic(s.bad ? 'x' : icon), el('span', {dir: 'auto', textContent: t(text, {n: s.n || ''}) + (s.bad ? '. ' + t(s.bad) : '')})) };
const askBox = o => el('div', {className: 'box askb'}, el('b', {textContent: o.ask.text, dir: 'auto'}), el('div', {className: 'do'}, btn(t('Allow'), () => asks.get(o)?.(true)), o.ask.key && btn(t('Allow every time in this task'), () => asks.get(o)?.('all'), 'quiet'), btn(t('No'), () => asks.get(o)?.(false), 'quiet')));
const wantOk = (c, o, env) => (text, key) => new Promise(ok => { o.ask = {text, key}; const end = v => { asks.delete(o); delete o.ask; if (v === 'all') (env.ok ||= new Set()).add(key); tick(c, o); ok(!!v) }; asks.set(o, end); react(c, mate(o.by), 'idle'); tick(c, o); if (document.hidden || c !== chat || view !== 'talk') toast(t('{n} is asking you something', {n: mate(o.by)?.name || ''}), t('Open chat'), () => start(c)) });
const fillLive = (c, o, d) => {
  const [head, steps, tx, foot1] = d.parts;
  head.replaceChildren(...[o.h && !o.live && mind(o), o.live && !o.content && !o.ask && el('div', {className: 'thinking'}, d.orbs ||= orbs(''), o.now && o.h && btn(t('Answer now'), () => { o.now.go?.() }, 'quiet small')), o.live && o.h && mind(o)].filter(Boolean)); if (d.orbs) d.orbs.lastChild.textContent = phase(o) + (o.live && o.t0 && Date.now() - o.t0 > 4000 ? ` · ${num(Math.round((Date.now() - o.t0) / 1000))} ${t('s')}` : '');
  steps.replaceChildren(...(o.steps || []).map(stepRow)); steps.hidden = !o.steps?.length; if (o.content && d.was !== o.content) { tx.innerHTML = md(o.content); d.was = o.content } foot1.replaceChildren(...[o.ask && askBox(o), ...(o.docs || []).map(docCard), o.live && o.content && el('i', {className: 'pulse'})].filter(Boolean));
};
const bubble = (c, m, i) => {
  const run = runs[c.id], end = i === c.log.length - 1, who = mate(m.by);
  if (m.role === 'user') {
    const w = el('div', {className: 'me'}, (m.files || []).map(f => fileChip(f)), m.content && el('p', {dir: 'auto'}, pings(m.content)));
    if (!run) w.append(el('div', {className: 'acts'}, btn(t('Copy'), e => copy(m.content, e.target), ''), btn(t('Edit'), () => rewrite(c, m, w), ''))); return w;
  }
  const d = el('div', {className: 'it'}), named1 = c.group || (who && who.id !== c.mate); if (named1 && who) { const w = el('div', {className: 'who'}); new Bots.Bot(w, who.look); w.append(el('span', {textContent: who.name, dir: 'auto'}), who.id === S.primary ? el('i', {className: 'gold', title: t('Primary')}) : ''); d.append(w) }
  if (m.setup) { d.append(needsModel(c, who)); return d }
  if (m.tidy) { d.append(tidyBox(c, m, who)); return d }
  d.parts = [el('div'), el('ul', {className: 'steps'}), el('div', {className: 'tx'}), el('div', {className: 'tail'})]; d.append(...d.parts); fillLive(c, m, d); nodes.set(m, d); if (m.error) d.append(el('p', {className: 'err', textContent: m.error}));
  if (!m.live) { const p = proj(c.project);
    d.append(el('div', {className: 'acts'}, m.content && btn(t('Copy'), e => copy(m.content, e.target), ''), m.content && has('voice') && btn(t('Read aloud'), e => Voice.read(m.content, e.target, who), ''), m.content && !m.did && who && btn(t('Remember'), () => { const x = m.content.replace(/\s+/g, ' ').slice(0, 400); (p || who).memory.push(x); save(); toast(p ? t('Saved to project memory') : t('{n} will remember this', {n: who.name})) }, ''), m.content && S.share && cl.me && Share.votes(c, m), !run && !m.did && (end || c.group) && btn(t('Try again'), () => retry(m), ''))) }
  return d;
};
const pings = x => { const o = [], names = S.mates.map(m => m.name).filter(Boolean).sort((a, b) => b.length - a.length).map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')); if (!names.length || !x.includes('@')) return [x]; let at = 0; for (const m of x.matchAll(new RegExp('@(' + names.join('|') + ')', 'gi'))) { o.push(x.slice(at, m.index)); const b = el('b', {className: 'ping', textContent: m[0]}), who = S.mates.find(y => y.name.toLowerCase() === m[1].toLowerCase()); if (who) b.style.setProperty('--h', Bots.hex(who.look.color)); o.push(b); at = m.index + m[0].length } o.push(x.slice(at)); return o };
const log = () => {
  const c = chat, box = $('log'); let round = 1; $('talk').classList.toggle('on', !!c.log.length);
  box.replaceChildren(...c.log.map((m, i) => m.hidden ? el('div', {className: 'round', textContent: t('Round {n}', {n: num(++round)})}) : bubble(c, m, i))); box.scrollTop = box.scrollHeight;
};
const rewrite = (c, m, w) => {
  const a = el('textarea', {className: 'field', value: m.content, dir: 'auto', aria: {label: t('Edit')}}), go = () => { const x = a.value.trim(); if (!x || runs[c.id]) return; m.content = x; c.log.length = c.log.indexOf(m) + 1; c.t = Date.now(); save(); work(c) };
  a.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); go() } else if (e.key === 'Escape') log() };
  w.style.alignItems = 'stretch'; w.replaceChildren(a, el('div', {className: 'do', style: 'justify-content:flex-end;margin-top:8px'}, btn(t('Cancel'), log, 'quiet'), btn(t('Send'), go))); a.focus();
};
const needsModel = (c, who) => {
  const on = follow.now.edge, box = el('div', {className: 'box'});
  if (SITE) box.append(el('b', {textContent: t('{n} answers in the Mac app.', {n: who?.name || ''})}), el('p', {textContent: t('There the models run on your own Mac, free and private. To chat on this website, connect Gemini with a free key from Google.')}), el('div', {className: 'do'}, btn(t('Get the Mac app'), getApp), btn(t('Connect Gemini'), () => show('settings', 'accounts'), 'quiet')));
  else if (HOSTED) box.append(el('b', {textContent: t('This is the online preview.')}), el('p', {textContent: t('ALTHIVO Edge answers here once you run the Mac app. It is free, private and has no usage limit.')}), el('div', {className: 'do'}, btn(t('Get the Mac app'), getApp), GUEST && btn(t('Use my Claude in this preview'), () => { S.hosted = true; for (const m of S.mates) if (!ready(m.brain)) m.brain = 'claude:sonnet'; S.lastBrain = 'claude:sonnet'; save(); retry(c.log.at(-1)) }, 'quiet')), GUEST && el('p', {style: 'font-size:14px;margin-top:10px', textContent: t('Using Claude here counts toward your Claude plan. It stays off unless you press it.')}));
  else if (on) { const m = el('i', {className: 'meter'}), p = el('p'), f = () => { if (!box.isConnected && f.seen) return loads.also.delete(f); f.seen = box.isConnected; const j = follow.now.edge; if (j) { m.style.setProperty('--w', j.done / j.total * 100 + '%'); p.textContent = t('{a} of {b}. {n} answers as soon as it is ready.', {a: size(j.done), b: size(j.total), n: who?.name || ''}) } }; loads.also.add(f); f(); box.append(el('b', {textContent: t('Downloading {n}', {n: edgeName()})}), p, m) }
  else if (!has('edge')) box.append(el('b', {textContent: t('{n} needs a model before it can answer.', {n: who?.name || ''})}), el('p', {textContent: t('ALTHIVO Edge is the everyday model. It runs on this computer, with no usage limit.')}), el('div', {className: 'do'}, btn(t('Download {n}', {n: edgeName()}) + ' · ' + size(sizeFor('edge')), () => { if (who) who.brain = EDGE; save(); follow('edge'); log() }), btn(t('Open Explore'), () => show('explore'), 'quiet')));
  else box.append(el('b', {textContent: t('{n} needs another model.', {n: who?.name || ''})}), el('p', {textContent: t('The one it used is not available right now.')}), el('div', {className: 'do'}, btn(t('Use {n}', {n: edgeName()}), () => { who.brain = EDGE; save(); retry(c.log.find(x => x.setup && x.by === who.id)); foot() }), !c.group && btn(t('Choose a model'), () => document.querySelector('.foot .pickm')?.click(), 'quiet')));
  return box;
};

const WISH = [
  ['cache', /^(please |can you |could you |hey \w+,? )*(clean|clear|empty|wipe)( up| out)? (your |the |my |its )?cache\b|^(من فضلك )?(نظ[ّ]?ف|امسح|أفرغ|افرغ) (ال)?(ذاكرة المؤقتة|كاش|ذاكرتك المؤقتة|الكاش)/i],
  ['old', /^(please |can you |could you |hey \w+,? )*(clean|clear|tidy|delete|remove)( up)? (your |the |my |all )?(old|unused) (files|projects|chats|stuff|things)|^(please )?(clean|tidy) up( (my|the) (files|projects|chats))?[.!]?$|^(من فضلك )?(نظ[ّ]?ف|احذف|رت[ّ]?ب|امسح) (ال)?(ملفات|مشاريع|محادثات)( القديمة)?/i],
  ['forget', /^(please |can you |could you |hey \w+,? )*(reset|clear|wipe|delete|erase) (your |all your )?memory\b|^(please )?forget everything|^(من فضلك )?(انس[َى]? كل شيء|امسح ذاكرتك|صف[ّ]?ر ذاكرتك)/i],
  ['remember', /^(?:please |can you |hey \w+,? )*remember (?:that |this:? ?)?(.{3,})|^(?:من فضلك )?تذك[ّ]?ر (?:أن |ان |هذا:? ?)?(.{3,})/is]
];
const wish = x => { for (const [k, r] of WISH) { const m = r.exec(x); if (m) return [k, (m.slice(-2).find(Boolean) || '').trim()] } };
const cleanCache = async () => {
  let text = 0; for (const c of S.chats) if (!runs[c.id]) for (const m of c.log) if (m.h) { text += m.h.length * 2; delete m.h } save();
  const r = APP ? await api('clean', {memory: !Object.keys(runs).length, left: true, cache: true}) : {memory: 0, left: 0, cache: 0}; return {memory: r.memory, disk: r.left + r.cache + text};
};
const oldChats = () => S.chats.filter(c => c.t < Date.now() - 30 * 864e5 && c !== chat && !runs[c.id]), emptyProjects = () => S.projects.filter(p => !p.inst && !p.memory.length && !S.chats.some(c => c.project === p.id));
const tidyBox = (c, m, who) => {
  const box = el('div', {className: 'box'});
  if (m.done) { box.append(el('b', {textContent: m.done})); return box }
  if (m.tidy === 'forget') box.append(el('b', {textContent: t('Forget everything {n} remembers?', {n: who.name})}), el('p', {textContent: t('This removes {n} saved memories. Chats stay.', {n: num(who.memory.length)})}), el('div', {className: 'do'}, btn(t('Forget everything'), () => { who.memory = []; m.done = t('My memory is empty now.'); save(); log() }), btn(t('Cancel'), () => { m.done = t('Nothing was changed.'); save(); log() }, 'quiet')));
  else { const l = oldChats(), p = emptyProjects(); if (!l.length && !p.length) { m.done = t('There is nothing old to clean up. Every chat is from the last 30 days.'); box.append(el('b', {textContent: m.done})); return box }
    box.append(el('b', {textContent: t('Old things I can delete')}), el('p', {textContent: [l.length && t('{n} chats with nothing new for 30 days', {n: num(l.length)}), p.length && t('{n} empty projects', {n: num(p.length)})].filter(Boolean).join(S.lang === 'ar' ? '، ' : ', ')}), el('div', {style: 'max-height:150px;overflow:auto;margin-top:8px;font-size:15px'}, [...l.map(x => x.title), ...p.map(x => x.name || t('Untitled project'))].map(x => el('div', {textContent: x, dir: 'auto'}))),
      el('div', {className: 'do'}, btn(t('Delete them'), () => { const was = [S.chats, S.projects]; S.chats = S.chats.filter(x => !l.includes(x)); S.projects = S.projects.filter(x => !p.includes(x)); m.done = t('Done. {n} old things are gone.', {n: num(l.length + p.length)}); save(); side(); log(); toast(m.done, t('Undo'), () => { [S.chats, S.projects] = was; m.done = t('Nothing was changed.'); save(); side(); log() }) }), btn(t('Keep them'), () => { m.done = t('Nothing was changed.'); save(); log() }, 'quiet'))) }
  return box;
};
const grant = async (c, m, [k, x]) => {
  const o = {role: 'assistant', by: m.id, content: '', did: k}; c.log.push(o);
  if (k === 'remember') { m.memory.push(x.replace(/\s+/g, ' ').replace(/[.!]$/, '').slice(0, 400)); o.content = t('Got it. I will remember that.') } else if (k === 'cache') { try { const r = await cleanCache(); o.content = r.memory + r.disk > 1e5 ? t('All clean. I freed {a} of memory and {b} on the disk.', {a: size(r.memory), b: size(r.disk)}) : t('My cache was already clean.') } catch (e) { o.error = e.message } }
  else if (k === 'forget' && !m.memory.length) o.content = t('I have no saved memories yet.'); else o.tidy = k;
  save(); react(c, m, 'happy', 1200); if (c === chat && view === 'talk') { paint(); side() }
};

const dirty = new Set(); let drawT = 0;
const tick = (c, o) => {
  if (c !== chat || view !== 'talk') return; dirty.add(o); if (drawT) return;
  drawT = requestAnimationFrame(() => { drawT = 0; const box = $('log'), low = box.scrollHeight - box.scrollTop - box.clientHeight < 110; for (const x of dirty) { const d = nodes.get(x); if (d?.isConnected && x.live) fillLive(c, x, d) } dirty.clear(); if (low) box.scrollTop = box.scrollHeight });
};
setInterval(() => { if (chat && runs[chat.id]) for (const o of chat.log.slice(-8)) if (o.live && !o.content) tick(chat, o) }, 1000);
const react = (c, m, x, ms) => { if (!m) return; if (c === chat) heroes.find(b => b.mate === m.id)?.feel(x, ms); faces.get(m.id)?.bot.feel(x, ms) };
const halt = i => { runs[i]?.ac.abort(); for (const [o, f] of asks) if (S.chats.find(c => c.id === i)?.log.includes(o)) f(false) };
const retry = o => {
  const c = chat; if (runs[c.id]) return; if (o && c.group) { const m = mate(o.by), i = c.log.indexOf(o); if (m && i > -1) { c.log.splice(i, 1); return work(c, false, {only: [m]}) } }
  while (c.log.length && (c.log.at(-1).role === 'assistant' || c.log.at(-1).hidden)) c.log.pop(); if (c.log.length) work(c);
};
const calledIn = x => { const l = (x || '').toLowerCase(); return S.mates.filter(m => m.name && l.includes('@' + m.name.toLowerCase())) };
const send = async x => {
  const c = chat, files = attached; x = x.trim(); if ((!x && !files.length) || runs[c.id]) return; const m = crew(c)[0] || prim();
  if (files.some(f => f.img) && !c.group && ready(m.brain) && !await sees(m.brain)) return toast(t('{m} cannot look at pictures. Choose a model that can.', {m: modelName(m.brain)}));
  c.log = c.log.filter(y => !y.setup); if (!c.log.length && !c.title) c.title = (x || files[0].name).replace(/\s+/g, ' ').slice(0, 42);
  c.log.push({role: 'user', content: x, ...(files.length ? {files} : {})}); attached = []; clips(); c.draft = ''; c.t = Date.now(); $('msg').value = ''; if (!S.chats.includes(c)) S.chats.push(c);
  const w = !c.group && !files.length && wish(x); return w ? grant(c, m, w) : work(c);
};
const sees = async b => { const [k, id] = split(b); if (k !== 'local') return false; try { return (await api('local?id=' + encodeURIComponent(id))).can.includes('vision') } catch { return false } };
const prep = (c, m, run) => {
  const o = {role: 'assistant', by: m.id, content: ''}; if (!ready(m.brain)) { o.setup = true; return [o] }
  const extra = [run.voice && 'The user is talking with you by voice. Answer in one to three short spoken sentences, with no lists, code or symbols.', run.guest && `The user, or a teammate, asked for you with an @. You are joining the chat for this answer. Speak as ${m.name}.`].filter(Boolean).join('\n\n');
  const sys = system(m, c, extra); let hist = past(m, c, Math.max(4000, room(m.brain) - sys.length)); if (split(m.brain)[0] !== 'local') hist = hist.map(({images, ...x}) => x); return [Object.assign(o, {live: true, t0: Date.now()}), sys, hist];
};
const reply = async (c, m, run, [o, sys, hist]) => {
  if (o.setup) { react(c, m, 'sad', 2500); return false }
  const sig = run.ac.signal, now = o.now = (run.now ||= {})[m.id] = {}, f = folderOf(c), typed = [...c.log].reverse().find(x => x.role === 'user' && !x.hidden)?.content || '';
  const env = {by: m.id, docs: run.voice || HOSTED ? null : d => { (o.docs ||= []).push(d); tick(c, o) }, folder: !run.voice && !HOSTED && f, pane: !run.voice && c.web && PANES ? Panes.get(m.id, {color: m.look.color, name: m.name}) : null}; env.allow = wantOk(c, o, env); react(c, m, 'think');
  if (!env.folder && !env.pane && !/\b(report|document|letter|plan|essay|contract|proposal|summary|cv|resume|story|article|speech|email)\b|تقرير|مستند|رسالة|خطة|مقال|عقد|سيرة|قصة|خطاب/i.test(typed)) env.docs = null; if (env.pane && c === chat) dock(c);
  try {
    const l = levelOf(m, c)[3]; await Agent.run({brain: m.brain, effort: run.voice ? 'low' : l, sys, hist, env, signal: sig, typed, now, on(x) {
      if (x.think) o.h = x.think.slice(-12000); if (x.cut) o.cut = true; if (x.step && !x.done) (o.steps ||= []).push(x.step); if (x.text !== undefined && x.text !== o.content) { if (!o.content && x.text) { react(c, m, 'talk'); if (o.h) o.secs = Math.max(1, Math.round((Date.now() - o.t0) / 1000)) } o.content = x.text; run.say?.(x.text) } tick(c, o) }});
    if (sig.aborted && !o.content) o.error = t('Stopped.'); else if (!o.content && !o.docs) o.error = t('The model sent back an empty answer.'); else if (o.cut && !sig.aborted) o.error = t('The answer reached its length limit. Say "go on" for the rest.'); react(c, m, sig.aborted ? 'idle' : 'happy', 1200);
  } catch (e) { if (sig.aborted || e.name === 'AbortError') { if (!o.content) o.error = t('Stopped.'); react(c, m, 'idle') } else { o.error = oops(e); react(c, m, 'sad', 3000); o.bad = true } }
  if (!o.bad && o.content) { deed(m, typed || c.title, (Date.now() - o.t0) / 1000, true, c.project ? 'project' : c.group ? 'group' : 'chat'); Share.add(c, typed, o, m) } for (const s of o.steps || []) if (s.live) { s.live = false; s.bad ||= 'Stopped.' }
  const good = !o.bad && !!(o.content || o.docs); for (const k of ['cut', 'openMind', 'live', 'now', 'ask', 't0', 'bad']) delete o[k]; c.t = Date.now(); save(); if (c === chat && view === 'talk' && nodes.get(o)?.isConnected) { const n = nodes.get(o), i = c.log.indexOf(o), b = bubble(c, o, i); n.replaceWith(b) } return good;
};
const together = async (c, ms, run) => {
  const l = ms.map(m => [m, prep(c, m, run)]); for (const [, [o]] of l) c.log.push(o); if (c === chat && view === 'talk') log(); const r = await Promise.all(l.map(([m, p]) => reply(c, m, run, p))); return {ok: r.some(Boolean), said: l.map(([, [o]]) => o)};
};
const work = async (c, more, extra = {}) => {
  if (APP && !st && !stErr) await check(); if (runs[c.id]) return; const run = runs[c.id] = {ac: new AbortController(), ...extra}, off = () => run.ac.signal.aborted; save(); if (c === chat && view === 'talk') paint(); side();
  try {
    for (;;) {
      if (more) c.log.push({role: 'user', content: NEXT, hidden: true}); more = true; const all = crew(c), last = c.log.findLast(x => x.role === 'user')?.content, at = extra.only || calledIn(last); run.guest = !c.group && at.some(m => m.id !== c.mate);
      let who = at.length ? at : all.length ? all : [prim()], r = await together(c, who, run); const spoke = new Set(who.map(m => m.id));
      for (let hop = 0; hop < 2 && r.ok && !off(); hop++) { const next = [...new Set(r.said.flatMap(o => calledIn(o.content).filter(m => m.id !== o.by)))].filter(m => (c.group ? c.group.includes(m.id) : true) && !(hop && spoke.has(m.id))).slice(0, 3); if (!next.length) break; run.guest = true; next.forEach(m => spoke.add(m.id)); r = await together(c, next, run) }
      delete extra.only; if (!r.ok || off() || !c.steady || !S.chats.includes(c)) break; await sleep(700); if (off() || !c.steady) break;
    }
  } finally { if (off() && c.steady) c.steady = false; if (c.log.at(-1)?.hidden) c.log.pop(); delete runs[c.id]; save(); if (c === chat && view === 'talk') paint(); side() }
};
$('compose').onsubmit = e => { e.preventDefault(); if (runs[chat.id]) halt(chat.id); else send($('msg').value) };
const pingList = i => {
  const m = /(^|\s)@([\p{L}\p{N} ]{0,20})$/u.exec(i.value.slice(0, i.selectionStart)), names = m && (chat.group ? crew(chat) : S.mates).filter(x => x.name.toLowerCase().startsWith(m[2].toLowerCase())); if (!names?.length || m[2].endsWith(' ')) { if (pop?.id === 'pings') shut(); return }
  const put = x => { const at = i.selectionStart, from = at - m[2].length; i.setRangeText(x.name + ' ', from, at, 'end'); shut(); i.focus(); chat.draft = i.value }, p = el('div', {id: 'pings', className: 'pop', style: 'width:auto;min-width:200px;padding:6px'}, names.map((x, k) => { const b = el('button', {type: 'button', className: 'row' + (k ? '' : ' hot'), onclick() { put(x) }}); new Bots.Bot(b, x.look); b.append(el('span', {textContent: x.name, dir: 'auto'}), el('small', {textContent: t(x.role)})); return b })); place(p, i); p.className = 'pop'; i.focus();
};
$('msg').onkeydown = e => {
  if (pop?.id === 'pings') { const o = [...pop.querySelectorAll('.row')], h = o.findIndex(x => x.classList.contains('hot')); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); o[h].classList.remove('hot'); return o[(h + (e.key === 'ArrowDown' ? 1 : -1) + o.length) % o.length].classList.add('hot') } if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); return o[h].click() } if (e.key === 'Escape') { e.stopPropagation(); return shut() } }
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (!runs[chat.id]) send(e.target.value) }
};
$('msg').oninput = e => { chat.draft = e.target.value; if (S.chats.includes(chat)) save(); pingList(e.target) };
const dock = c => {
  const box = $('dock'), on = view === 'talk' && c.web && PANES && c.log.length; $('talk').parentNode.classList.toggle('docked', !!on); if (!on) { box.replaceChildren(); box.key = ''; return } const g = crew(c), key = g.map(m => m.id).join(); if (box.key === key && box.firstChild) return; box.key = key; let now = g[0];
  const draw = () => box.replaceChildren(...[g.length > 1 && el('div', {className: 'tabs', style: 'margin:0'}, g.map(m => el('button', {type: 'button', textContent: m.name, aria: {selected: m === now}, onclick() { now = m; draw() }}))), paneFrame(Panes.get(now.id, {color: now.look.color, name: now.name}), {tall: true, onClose() { c.web = false; save(); paint() }})].filter(Boolean)); draw();
};
const Voice = (() => {
  let ctx = null, src = null, meter = null, reading = null;
  const audio = () => ctx ||= new AudioContext();
  const voiceOf = m => m?.voice ?? S.voice;
  const fetchSpeech = async (text, who) => { const r = await fetch('/api/say', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({text, voice: typeof who === 'number' ? who : voiceOf(who), lang: /[\u0600-\u06ff]/.test(text) ? 'ar' : 'en'})}); if (!r.ok) throw Error(t((await r.json()).error)); const a = new Float32Array(await r.arrayBuffer()), b = audio().createBuffer(1, Math.max(1, a.length), +r.headers.get('X-Rate')); b.copyToChannel(a, 0); return b };
  const play = (b, on) => new Promise(ok => { const c = audio(); c.resume(); src = c.createBufferSource(); src.buffer = b; meter = c.createAnalyser(); meter.fftSize = 512; src.connect(meter); meter.connect(c.destination); const d = new Float32Array(512), me = src; let live = true; (function f() { if (!live) return; meter.getFloatTimeDomainData(d); on?.(Math.min(1, Math.sqrt(d.reduce((a, x) => a + x * x, 0) / 512) * 5)); requestAnimationFrame(f) })(); me.onended = () => { live = false; on?.(0); ok() }; me.start() });
  const hush = () => { try { src?.stop() } catch {} src = null };
  const speakable = x => x.replace(/```[\s\S]*?(```|$)/g, ' ').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/https?:\S+/g, '').replace(/[*_#`>|~]/g, '').replace(/\p{Extended_Pictographic}/gu, '');
  const pieces = x => { const o = []; let b = ''; for (const s of speakable(x).split(/(?<=[.!?؟。:;\n])\s+|\n+/)) { if ((b + ' ' + s).length > 220 && b) { o.push(b); b = s } else b = (b + ' ' + s).trim() } if (/[\p{L}\p{N}]/u.test(b)) o.push(b); return o };
  const read = async (text, b, who) => { const me = {}, old = t('Read aloud'); if (reading) { const was = reading; reading = null; hush(); was.b.textContent = old; if (was.b === b) return } reading = me; me.b = b; b.textContent = t('Stop reading'); try { const p = pieces(text); let next = p.length && fetchSpeech(p[0], who); for (let i = 0; i < p.length && reading === me; i++) { const a = await next; next = p[i + 1] ? fetchSpeech(p[i + 1], who) : null; next?.catch(() => {}); if (reading === me) await play(a) } } catch (e) { toast(e.message) } if (reading === me) reading = null; b.textContent = old };
  const say = async (text, on, who) => { for (const p of pieces(text)) await play(await fetchSpeech(p, who), on) };
  const pictures = async text => { try { const ar = /[\u0600-\u06ff]/.test(text), r = await api('stars', {text, labels: Object.entries(Stars.PICS).map(([k, p]) => [k, ar ? p[2] : p[1]])}); return r[0]?.score > (ar ? .42 : .4) ? r[0].shape : 'ball' } catch { return 'ball' } };

  const start = async () => {
    if ($('voice')) return; if (HOSTED) return toast(t('Voice runs in the Mac app.'), t('Get the Mac app'), getApp);
    if (!has('voice')) return toast(follow.now.voice ? t('ALTHIVO Voice is still downloading.') : t('Talking needs ALTHIVO Voice.'), !follow.now.voice && t('Download') + ' · ' + size(sizeFor('voice')), () => follow('voice'));
    const c = chat, m = crew(c)[0] || prim(), cv = el('canvas'), cap = el('p', {className: 'cap dim', aria: {live: 'polite'}, dir: 'auto'}), box = el('div', {className: 'space', id: 'voice', role: 'dialog', aria: {label: t('Talk')}}, cv, el('div', {className: 'corner'}, only('x', t('Close'), () => end())), el('div', {className: 'deck', style: 'padding-top:72vh'}, cap));
    if (!ready(m.brain)) return toast(t('{n} needs a model before it can answer.', {n: m.name})); document.body.append(box); const sky = new Stars.Field(cv, {n: 1700}).to('ball').at(.5, .42, .3); let state = 'listen', mic, node, ac, gone = false, talk = [], pre = [], loud = 0, quiet = 0, floor = .006, run = null;
    const end = () => { gone = true; hush(); mic?.getTracks().forEach(x => x.stop()); ac?.close(); if (run) halt(c.id); removeEventListener('keydown', key, true); box.classList.add('out'); setTimeout(() => box.remove(), 560); if (chat === c && view === 'talk') paint() };
    const key = e => { if (e.key === 'Escape') { e.stopPropagation(); end() } else if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); cut() } }; addEventListener('keydown', key, true);
    const listen = () => { state = 'listen'; talk = []; pre = []; loud = quiet = 0; sky.to('ball').level(0); cap.className = 'cap dim'; cap.textContent = t('Listening') }, cut = () => { if (state === 'speak' || state === 'think') { if (runs[c.id]) halt(c.id); state = 'cut'; hush() } }; cv.onclick = cut;
    const turn = async () => {
      state = 'think'; sky.level(0); cap.className = 'cap dim'; cap.textContent = t('One moment'); const n = talk.reduce((a, x) => a + x.length, 0), all = new Float32Array(n); let at = 0; for (const x of talk) { all.set(x, at); at += x.length }
      try {
        const r = await fetch('/api/hear?lang=' + S.lang, {method: 'POST', headers: {'Content-Type': 'application/octet-stream'}, body: all}), text = (await r.json()).text || ''; if (gone) return; if (!/[\p{L}\p{N}]/u.test(text) || /^\W*(\[.*\]|\(.*\)|you|thank you\.?)\W*$/i.test(text)) return listen(); cap.className = 'cap'; cap.textContent = text;
        c.log = c.log.filter(y => !y.setup); if (!c.title) c.title = text.slice(0, 42); c.log.push({role: 'user', content: text}); c.t = Date.now(); if (!S.chats.includes(c)) S.chats.push(c); const w = !c.group && wish(text); let queue = [], used = 0, done = false, wake = () => {};
        const feed = (x, last) => { const s = x.slice(used), k = last ? s.length : Math.max(...['. ', '! ', '? ', '؟ ', '\n', '.\n'].map(z => { const i = s.lastIndexOf(z); return i < 0 ? 0 : i + z.length })); if (k > (last ? 0 : 24)) { queue.push(...pieces(s.slice(0, k)).map(z => { const p = fetchSpeech(z, m); p.catch(() => {}); return [z, p] })); used += k; wake() } };
        const job = w ? grant(c, m, w) : work(c, false, {voice: true, say: x => feed(x)}); run = true; job.then(() => { run = null; const o = c.log.at(-1); if (o?.role === 'assistant') feed(o.content || o.error || o.done || t('Open the chat to continue.'), true); done = true; wake() });
        while (!gone && state !== 'cut') { if (queue.length) { const [z, p] = queue.shift(), a = await p; if (gone || state === 'cut') break; state = 'speak'; cap.className = 'cap'; cap.textContent = z; pictures(z).then(s => { if (state === 'speak') sky.to(s) }); await play(a, v => sky.level(v)) } else if (done) break; else await new Promise(ok => wake = ok) }
      } catch (e) { cap.className = 'cap'; cap.textContent = e.message; await sleep(2600) } if (!gone) listen();
    };
    try {
      mic = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: true, autoGainControl: true}}); if (gone) return mic.getTracks().forEach(x => x.stop()); ac = new AudioContext({sampleRate: 16000}); node = ac.createScriptProcessor(1024, 1, 1); ac.createMediaStreamSource(mic).connect(node); node.connect(ac.destination);
      node.onaudioprocess = e => { if (state !== 'listen') return; const d = new Float32Array(e.inputBuffer.getChannelData(0)), v = Math.sqrt(d.reduce((a, x) => a + x * x, 0) / d.length), hot = v > Math.max(.011, floor * 3); sky.level(Math.min(1, v * 7)); if (!talk.length) { pre.push(d); if (pre.length > 6) pre.shift(); if (hot) loud++; else { loud = 0; floor = floor * .95 + v * .05 } if (loud > 2) talk = [...pre] } else { talk.push(d); quiet = hot ? 0 : quiet + 1; if (quiet > 14 || talk.length > 440) turn() } }; listen();
    } catch { cap.className = 'cap'; cap.textContent = t('ALTHIVO cannot hear you. Allow the microphone for ALTHIVO in System Settings, under Privacy and Security.') }
  };
  const hear = async (data, signal) => { const r = await fetch('/api/hear?lang=' + S.lang, {method: 'POST', signal, headers: {'Content-Type': 'application/octet-stream'}, body: data}), j = await r.json(); if (!r.ok) throw Error(t(j.error)); return (j.text || '').trim() };
  const recorder = async on => {
    const mic = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: true, autoGainControl: true}}), ac = new AudioContext({sampleRate: 16000}), node = ac.createScriptProcessor(1024, 1, 1), all = [];
    ac.createMediaStreamSource(mic).connect(node); node.connect(ac.destination); node.onaudioprocess = e => { const d = new Float32Array(e.inputBuffer.getChannelData(0)); all.push(d); on(Math.min(1, Math.sqrt(d.reduce((a, x) => a + x * x, 0) / d.length) * 7), all.length * .064) };
    return {stop() { node.onaudioprocess = null; mic.getTracks().forEach(x => x.stop()); ac.close(); const o = new Float32Array(all.reduce((a, x) => a + x.length, 0)); let i = 0; for (const x of all) { o.set(x, i); i += x.length } return o }};
  };
  const NOMIC = 'ALTHIVO cannot hear you. Allow the microphone for ALTHIVO in System Settings, under Privacy and Security.';
  let taking = null;
  const dictate = async () => {
    if (taking) return; if (HOSTED || AWAY) return toast(t('Voice runs in the Mac app.')); if (!has('voice')) return toast(follow.now.voice ? t('ALTHIVO Voice is still downloading.') : t('Talking needs ALTHIVO Voice.'), !follow.now.voice && t('Download') + ' · ' + size(sizeFor('voice')), () => follow('voice'));
    const form = $('compose'), wave = el('div', {className: 'levels', aria: {hidden: 'true'}}), clock = el('span', {className: 'clock', textContent: '0:00'}), note = el('span', {className: 'dnote', textContent: t('Listening. Speak normally.')}), ac = new AbortController(); let rec, busy = false;
    for (let i = 0; i < 42; i++) wave.append(el('i'));
    const close = () => { rec?.stop(); taking = null; ac.abort(); row.remove(); form.classList.remove('taking'); removeEventListener('keydown', key, true); $('msg').focus() };
    const done = async now => {
      if (busy || !rec) return; busy = true; const data = rec.stop(); rec = null; note.textContent = t('Writing down what you said'); row.classList.add('busy');
      try { const x = data.length > 4000 ? await hear(data, ac.signal) : ''; if (ac.signal.aborted) return; if (!/[\p{L}\p{N}]/u.test(x)) { close(); return toast(t('Nothing was heard. Try again a little closer to the microphone.')) } const i = $('msg'); i.value = [i.value.trim(), x].filter(Boolean).join(' '); chat.draft = i.value; close(); if (now && !runs[chat.id]) send(i.value) } catch (e) { if (!ac.signal.aborted) { close(); toast(e.message) } }
    };
    const key = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close() } else if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); done(e.metaKey || e.ctrlKey) } };
    const row = el('div', {className: 'dict', role: 'group', aria: {label: t('Dictate')}}, only('x', t('Delete the recording'), close, 'ico quiet'), el('div', {className: 'dmid'}, wave, note), clock, only('tick', t('Put the text in the box'), () => done(false), 'ico quiet'), only('up', t('Send now'), () => done(true), 'ico solid'));
    taking = row; form.append(row); form.classList.add('taking'); addEventListener('keydown', key, true);
    try { rec = await recorder((v, s) => { wave.append(wave.firstChild); wave.lastChild.style.height = 12 + v * 88 + '%'; clock.textContent = `${s / 60 | 0}:${String(s % 60 | 0).padStart(2, '0')}`; if (s > 300) done(false) }); if (!row.isConnected) rec.stop() } catch { close(); toast(t(NOMIC)) }
  };
  return {open: start, read, say, hush, pictures, dictate, hear, recorder, fetchSpeech, play, pieces, voiceOf, NOMIC, get meter() { return meter }};
})();
