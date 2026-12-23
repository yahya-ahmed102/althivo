const Bots = (() => {
const N = 120, TAU = Math.PI * 2, R = 88, calm = matchMedia('(prefers-reduced-motion:reduce)');
const cast = f => t => { const c = Math.cos(t), s = Math.sin(t); for (let r = 1.35; r > 0; r -= .005) if (f(c * r, s * r)) return r; return .1 };
const disc = (x, y, p, q, r) => (x - p) ** 2 + (y - q) ** 2 < r * r;
const cap = (x, y, a, b, c, d, r) => { const p = c - a, q = d - b, t = Math.max(0, Math.min(1, ((x - a) * p + (y - b) * q) / (p * p + q * q))); return Math.hypot(x - a - p * t, y - b - q * t) < r };
const poly = (x, y, v, k) => { let inn = true, d = 9; for (let i = 0; i < v.length; i++) { const [a, b] = v[i], [c, e] = v[(i + 1) % v.length], p = c - a, q = e - b, t = Math.max(0, Math.min(1, ((x - a) * p + (y - b) * q) / (p * p + q * q))); if (p * (y - b) - q * (x - a) < 0) inn = false; d = Math.min(d, Math.hypot(x - a - p * t, y - b - q * t)) } return inn || d < k };

const SH = {
  orb: {name: 'Alto', r: () => .86, f: [-2, 27, 1], back: '<path d="M-104 18C-96-8 96-40 104-18" fill="none" stroke="{l}" stroke-width="9" stroke-linecap="round" opacity=".55"/>', front: '<path d="M-104 18C-98 46 98 12 104-18" fill="none" stroke="{l}" stroke-width="9" stroke-linecap="round" transform="translate(0 30)"/><circle cx="82" cy="28" r="11" fill="{w}"/>'},
  twin: {name: 'Juno', r: cast((x, y) => disc(x, y, 0, .2, .77) || cap(x, y, -.46, -.2, -.54, -.78, .23) || cap(x, y, .46, -.2, .54, -.78, .23)), f: [14, 27, .94], front: '<path d="M-49-72C-60-62-58-38-50-30L-32-42C-38-56-42-66-49-72ZM49-72C60-62 58-38 50-30L32-42C38-56 42-66 49-72Z" fill="{d}" opacity=".55"/>', face: '<g fill="none" stroke="#12131c" stroke-width="5.5"><circle cx="-28" cy="0" r="25"/><circle cx="28" cy="0" r="25"/><path d="M-5-3Q0-8 5-3"/></g>'},
  crest: {name: 'Blaze', r: cast((x, y) => disc(x, y, 0, .2, .76) || cap(x, y, -.42, -.3, -.3, -.72, .16) || cap(x, y, -.06, -.4, .14, -.94, .19) || cap(x, y, .38, -.3, .56, -.68, .15)), f: [22, 26, .96], front: '<path d="M8-62C18-44 34-40 34-20 34-12 20-18 8-18S-22-10-24-22C-26-38-12-36-10-52-2-46 2-52 8-62Z" fill="{l}" opacity=".75"/>'},
  echo: {name: 'Remi', r: cast((x, y) => cap(x, y, 0, -.2, 0, .26, .66)), f: [4, 25, .96], back: '<path d="M-70 0C-76-112 76-112 70 0" fill="none" stroke="{w}" stroke-width="12"/>', front: '<rect x="-86" y="-24" width="27" height="54" rx="13" fill="{d}"/><rect x="59" y="-24" width="27" height="54" rx="13" fill="{d}"/><rect x="-92" y="-14" width="13" height="34" rx="6.500" fill="{w}"/><rect x="79" y="-14" width="13" height="34" rx="6.500" fill="{w}"/>'},
  peak: {name: 'Everest', r: cast((x, y) => poly(x, y, [[0, -.74], [.72, .56], [-.72, .56]], .24)), f: [26, 24, .9], clip: '<path d="M0-120 70-18 46-30 30-12 12-30-6-10-26-30-44-14-70-18Z" fill="{w}"/>'},
  dome: {name: 'Umi', r: cast((x, y) => y < .22 ? (x / 1.02) ** 2 + ((y - .22) / 1.06) ** 2 < 1 : Math.abs(x) < 1.02 && (y < .4 || disc(x, y, -.68, .4, .33) || disc(x, y, 0, .44, .36) || disc(x, y, .68, .4, .33))), f: [8, 30, 1], clip: '<g fill="{l}" opacity=".7"><circle cx="-50" cy="-40" r="13"/><circle cx="-18" cy="-60" r="8"/><circle cx="56" cy="-30" r="10"/><circle cx="34" cy="-58" r="5"/></g>'},
  prism: {name: 'Iris', r: cast((x, y) => poly(x, y, [[0, -.94], [.76, -.36], [.56, .72], [-.56, .72], [-.76, -.36]], .1)), f: [8, 26, .96], clip: '<path d="M0-92-74-34-24-30Z" fill="{w}" opacity=".5"/><path d="M0-92 24-30-24-30Z" fill="{l}" opacity=".7"/><path d="M0-92 74-34 24-30Z" fill="{d}" opacity=".3"/><path d="M74-34 54 74 24-30Z" fill="{d}" opacity=".26"/>'},
  petal: {name: 'Fern', r: cast((x, y) => disc(x, y, 0, .16, .82)), f: [14, 27, 1], back: '<path d="M0-52C0-70 2-80 6-88" fill="none" stroke="{d}" stroke-width="8" stroke-linecap="round"/><path d="M5-84C16-112 48-112 62-104 58-82 30-68 5-84Z" fill="{l}"/><path d="M3-80C-8-104-34-102-46-94-42-76-18-66 3-80Z" fill="{a}"/><path d="M8-85C24-96 40-100 54-101M0-81C-14-90-26-93-38-92" stroke="{d}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/>'},
  cog: {name: 'Otto', r: cast((x, y) => poly(x, y, [[-.58, -.42], [.58, -.42], [.58, .56], [-.58, .56]], .26)), f: [6, 26, .98], back: '<path d="M0-56V-88" stroke="{d}" stroke-width="8"/><circle cx="0" cy="-94" r="13" fill="{w}"/><rect x="-92" y="-14" width="20" height="40" rx="8" fill="{d}"/><rect x="72" y="-14" width="20" height="40" rx="8" fill="{d}"/>', clip: '<path d="M-90 46H90V90H-90Z" fill="{d}" opacity=".28"/><g fill="{w}" opacity=".8"><circle cx="-14" cy="60" r="4.500"/><circle cx="0" cy="60" r="4.500"/><circle cx="14" cy="60" r="4.500"/></g>'},
  arch: {name: 'Sol', r: cast((x, y) => cap(x, y, 0, 0, 0, .1, .8)), f: [12, 27, .98], front: '<path d="M-46-54C-30-40 30-40 46-54V-34C28-20-28-20-46-34Z" fill="#1b1d2a"/><path d="M0-96 88-62 0-32-88-62Z" fill="#262939"/><path d="M0-62 66-54V-24" fill="none" stroke="{l}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="66" cy="-20" r="8" fill="{l}"/>'}
};
for (const s of Object.values(SH)) { let a = [...Array(N)].map((_, i) => s.r(i / N * TAU)); for (let k = 0; k < 2; k++) a = a.map((v, i) => (a[(i + N - 1) % N] + 2 * v + a[(i + 1) % N]) / 4); s.p = a }

const COL = {cobalt: '#3f76ff', iris: '#8b6cff', orchid: '#d07bff', rose: '#ff6f91', coral: '#ff8059', amber: '#ffb83e', lime: '#b9dd45', mint: '#4fdba4', sea: '#1fb3bd', ice: '#8ed2ff', silver: '#b9c0d0', bone: '#efe3cc'};
const hex = c => COL[c] || (/^#[0-9a-f]{6}$/i.test(c) ? c : COL.cobalt), rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k))})`;
const INK = [22, 16, 58], WHITE = [255, 255, 255];

const wave = (t, a, p = 0) => Math.sin(t * a + p), beat = (t, every, len) => { const k = t % every; return k < len ? Math.sin(k / len * Math.PI) : 0 };
const LIFE = {
  orb: t => [0, wave(t, 1.5) * 5, wave(t, .7) * 3, wave(t, 1.5, 1.5) * .018],
  twin: t => [wave(t, 1.1) * 3, -beat(t, 3.4, .5) * 9, wave(t, 1.1) * 4, beat(t + .45, 3.4, .35) * -.05],
  crest: t => [wave(t, 1.3) * 3, 0, wave(t, 1.3) * 6, wave(t, 5.2) * .012],
  echo: t => [wave(t, 2) * 3, -Math.abs(wave(t, 4)) * 4, wave(t, 2) * 6, 0],
  peak: t => [0, 0, wave(t, .9) * 2, wave(t, 1.4) * .025],
  dome: t => [wave(t, .8) * 6, wave(t, 1.6) * 5, wave(t, .8, .6) * 4, wave(t, 1.6) * .045],
  prism: t => [0, wave(t, 1.2) * 5, beat(t, 4, 1.4) * 12 - beat(t + 2, 4, 1.4) * 12, 0],
  petal: t => [wave(t, 1) * 4, wave(t, 2) * 2, wave(t, 1, .8) * 7, 0],
  cog: t => [beat(t, 3, .22) * 3 - beat(t + 1.5, 3, .22) * 3, -beat(t, 1.5, .3) * 4, beat(t, 3, .9) * 7 - beat(t + 1.5, 3, .9) * 7, 0],
  arch: t => [0, wave(t, 1.2) * 3, wave(t, .6) * 5, wave(t, 1.2, 1) * .015]
};
let uid = 0; const all = new Set(), mouse = {x: 0, y: 0, t: -1e9};
const track = e => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.t = performance.now() };
addEventListener('pointermove', track, {passive: true}); addEventListener('pointerdown', track, {passive: true});
const outline = (p, k = R) => { const P = p.map((r, i) => [r * k * Math.cos(i / N * TAU), r * k * Math.sin(i / N * TAU)]), f = v => v.toFixed(1), m = (a, b) => `${f((a[0] + b[0]) / 2)} ${f((a[1] + b[1]) / 2)}`; return 'M' + m(P[N - 1], P[0]) + P.map((a, i) => `Q${f(a[0])} ${f(a[1])} ${m(a, P[(i + 1) % N])}`).join('') + 'Z' };
const NS = 'http://www.w3.org/2000/svg';

class Bot {
  constructor(host, look, big) {
    const id = 'b' + ++uid, t = document.createElement('template');
    t.innerHTML = `<svg class="av" viewBox="-110 -110 220 220" aria-hidden="true"><defs><clipPath id="${id}"><path/></clipPath><radialGradient id="${id}g" cx=".34" cy=".2" r=".95"><stop offset="0"/><stop offset=".42"/><stop offset="1"/></radialGradient></defs><g><g></g><path fill="url(#${id}g)"/><g clip-path="url(#${id})"><g></g><ellipse cx="-32" cy="-62" rx="34" ry="13" transform="rotate(-24 -32 -62)" fill="#fff" opacity=".28"/></g><g></g><g><g class="eye"><ellipse rx="19" ry="21" fill="#fff"/><circle r="12.500" fill="#12131c"/><circle r="4.200" fill="#fff"/><path fill="none" stroke="#12131c" stroke-width="7" stroke-linecap="round"/></g><g class="eye"><ellipse rx="19" ry="21" fill="#fff"/><circle r="12.500" fill="#12131c"/><circle r="4.200" fill="#fff"/><path fill="none" stroke="#12131c" stroke-width="7" stroke-linecap="round"/></g><path fill="none" stroke="#12131c" stroke-width="5.500" stroke-linecap="round"/><path fill="none" stroke="#12131c" stroke-width="5.500" stroke-linecap="round"/><path stroke="#12131c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><g></g></g></g></svg>`;
    this.svg = t.content.firstChild; host.append(this.svg); const [defs, g] = this.svg.children; this.g = g; this.clip = defs.children[0].firstChild; this.stops = [...defs.children[1].children];
    [this.back, this.body, , this.front, this.face] = g.children; this.inner = g.children[2].firstChild; const f = this.face.children; this.eyes = [f[0], f[1]].map(e => [...e.children]); this.brows = [f[2], f[3]]; this.mouth = f[4]; this.extra = f[5];
    this.big = big; this.look = {...look}; const S = this.sh(); this.p = [...S.p]; this.v = Array(N).fill(0); this.ff = [...S.f]; this.col = rgb(hex(look.color));
    this.lx = this.ly = this.sq = this.sv = this.hop = this.hv = this.blink = this.joy = this.sad = this.talk = this.muse = 0; this.pop = 1; this.nb = performance.now() + 2500 + Math.random() * 4000; this.mood = 'idle'; this.until = 0; this.dirty = 3; this.ph = Math.random() * 9; this.wear(); all.add(this); this.step(performance.now(), .016);
  }
  sh() { return SH[this.look.shape] || SH.orb }
  wear() { const S = this.sh(), c = rgb(hex(this.look.color)), fill = s => (s || '').replace(/\{(\w)\}/g, (_, k) => ({a: mix(c, INK, .1), d: mix(c, INK, .45), l: mix(c, WHITE, .5), w: mix(c, WHITE, .86)}[k])), put = (e, s) => { const t = document.createElementNS(NS, 'svg'); t.innerHTML = fill(s); e.replaceChildren(...t.childNodes) }; put(this.back, S.back); put(this.inner, S.clip); put(this.front, S.front); put(this.extra, S.face); this.worn = this.look.shape + this.look.color }
  set(look) {
    const o = this.look; this.look = {...look}; this.dirty = 3; if (calm.matches) { this.p = [...this.sh().p]; this.ff = [...this.sh().f]; this.col = rgb(hex(look.color)); return this.wear() }
    if (o.shape !== look.shape) { this.sv -= 5; this.blink = 1; this.pop = 0; if (this.big) this.hv = -240 } else if (o.color !== look.color) this.sv -= 2.4; this.wear();
  }
  feel(m, ms) { this.mood = m; this.until = ms ? performance.now() + ms : 0; this.dirty = 2 }
  poke() { this.sv -= 5.5; this.hv = -190; this.feel('happy', 1100) }
  step(now, dt) {
    const S = this.sh(), still = calm.matches, ease = r => 1 - Math.exp(-dt * r); if (this.until && now > this.until) { this.mood = 'idle'; this.until = 0; this.dirty = 2 } const m = this.mood;
    if (!this.box || now > this.bt) { this.box = this.svg.getBoundingClientRect(); this.bt = now + 200 }
    let tx = 0, ty = 0; const b = this.box, on = mouse.t > 0 && b.width && mouse.x > b.left && mouse.x < b.right && mouse.y > b.top && mouse.y < b.bottom;
    if (m === 'think' && !still) { tx = Math.sin(now / 620) * .45; ty = -.6 } else if (on) { tx = Math.max(-1, Math.min(1, (mouse.x - b.left - b.width / 2) / (b.width * .42))); ty = Math.max(-1, Math.min(1, (mouse.y - b.top - b.height / 2) / (b.height * .42))) }
    this.lx += (tx - this.lx) * ease(13); this.ly += (ty - this.ly) * ease(13);
    this.sv += (-this.sq * 330 - this.sv * 13) * dt; this.sq += this.sv * dt; this.hv += (-this.hop * 200 - this.hv * 12) * dt; this.hop += this.hv * dt; this.pop += (1 - this.pop) * ease(9);
    let e = 0; for (let i = 0; i < N; i++) { const a = i / N * TAU; this.v[i] += ((S.p[i] - this.p[i]) * (150 + 70 * Math.sin(a * 2 + 1)) - this.v[i] * 12.5) * dt; this.p[i] += this.v[i] * dt; const q = Math.abs(this.v[i]) + Math.abs(S.p[i] - this.p[i]); if (q > e) e = q }
    if (e > .004 || this.dirty > 0) { const d = outline(this.p); this.body.setAttribute('d', d); this.clip.setAttribute('d', d) }
    if (e > .004) this.dirty = Math.max(this.dirty, 2);
    const tc = rgb(hex(this.look.color)); let cd = 0; this.col = this.col.map((v, i) => { cd += Math.abs(tc[i] - v); return v + (tc[i] - v) * ease(8) }); if (cd > 1) this.dirty = 2;
    if (this.dirty > 0) { this.dirty--; this.stops[0].setAttribute('stop-color', mix(this.col, WHITE, .42)); this.stops[1].setAttribute('stop-color', mix(this.col, WHITE, .02)); this.stops[2].setAttribute('stop-color', mix(this.col, INK, .42)) }
    const [ix, iy, ir, is] = still ? [0, 0, 0, 0] : (LIFE[this.look.shape] || LIFE.orb)(now / 1000 + this.ph), s = Math.max(-.4, Math.min(.4, this.sq)) + is + (m === 'talk' && !still ? Math.sin(now / 115) * .016 : 0);
    this.g.setAttribute('transform', `translate(${(this.lx * 3 + ix).toFixed(2)} ${(this.ly * 2 + this.hop + iy - s * R * .6).toFixed(2)}) rotate(${(this.lx * 4 + ir).toFixed(2)}) scale(${(1 - s * .8).toFixed(4)} ${(1 + s).toFixed(4)})`);
    const pk = this.pop < .995 ? `scale(${(.4 + this.pop * .6).toFixed(3)})` : ''; for (const x of [this.back, this.front]) { if (pk) { x.setAttribute('transform', pk); x.setAttribute('opacity', this.pop.toFixed(2)) } else if (x.hasAttribute('transform')) { x.removeAttribute('transform'); x.removeAttribute('opacity') } }
    this.ff = this.ff.map((v, i) => v + (S.f[i] - v) * ease(11)); const [fy, gap, fs] = this.ff;
    if (now > this.nb && !still) { this.blink = 1; this.nb = now + 2600 + Math.random() * 4600 } this.blink = Math.max(0, this.blink - dt * 5.5); this.joy += ((m === 'happy' ? 1 : 0) - this.joy) * ease(14); this.sad += ((m === 'sad' ? 1 : 0) - this.sad) * ease(10); this.talk += ((m === 'talk' ? 1 : 0) - this.talk) * ease(12); this.muse += ((m === 'think' ? 1 : 0) - this.muse) * ease(9);
    const f = v => v.toFixed(1), open = 1 - Math.sin(Math.min(1, this.blink) * Math.PI) * .94, glad = this.joy > .5;
    this.face.setAttribute('transform', `translate(${f(this.lx * 9)} ${f(fy + this.ly * 7)}) scale(${fs.toFixed(3)})`);
    this.eyes.forEach(([w, i, g, arc], k) => {
      const x = (k ? 1 : -1) * gap, h = 21 * open * (1 - this.sad * .25), px = x + this.lx * 6, py = this.ly * 7;
      for (const q of [w, i, g]) q.style.display = glad ? 'none' : ''; arc.style.display = glad ? '' : 'none';
      if (glad) return arc.setAttribute('d', `M${f(x - 14)} 5Q${f(x)} ${f(-17 * this.joy)} ${f(x + 14)} 5`);
      w.setAttribute('cx', f(x)); w.setAttribute('ry', f(Math.max(1.6, h))); i.setAttribute('cx', f(px)); i.setAttribute('cy', f(py)); i.setAttribute('transform', `translate(0 ${f(py * (1 - open))}) scale(1 ${Math.max(.08, open).toFixed(2)})`); g.setAttribute('cx', f(px + 4.4)); g.setAttribute('cy', f(py - 5)); g.setAttribute('opacity', open > .7 ? 1 : 0);
    });
    this.brows.forEach((p, k) => { const sd = k ? 1 : -1, x = sd * gap, y = -33 - this.joy * 6 - (k ? this.muse * 7 : -this.muse * 3) + this.sad * 2, tilt = this.sad * 6 - this.muse * (k ? 2 : 0) + 1.5; p.setAttribute('d', `M${f(x - 11)} ${f(y + (sd < 0 ? tilt : 0))}Q${f(x)} ${f(y - 5 + this.sad * 4)} ${f(x + 11)} ${f(y + (sd > 0 ? tilt : 0))}`) });
    const mw = 10 + this.joy * 6 - this.muse * 3, my = 29, bend = 7 + this.joy * 9 - this.sad * 15 - this.muse * 7, gape = still ? this.talk * 6 : this.talk * (5 + 5 * Math.sin(now / 90 + this.ph)) + this.joy * 6;
    this.mouth.setAttribute('d', gape > 1 ? `M${f(-mw)} ${my}Q0 ${f(my + bend + gape * 1.6)} ${f(mw)} ${my}Q0 ${f(my + Math.min(4, bend * .3))} ${f(-mw)} ${my}Z` : `M${f(-mw + this.muse * 3)} ${f(my + (bend < 0 ? 4 : 0))}Q0 ${f(my + bend)} ${f(mw + this.muse * 3)} ${f(my + (bend < 0 ? 4 : 0))}`); this.mouth.setAttribute('fill', gape > 1 ? '#7c2037' : 'none');
  }
}
let last = performance.now();
(function loop(now) { const dt = Math.min(.032, Math.max(.001, (now - last) / 1000)); last = now; if (!document.hidden) for (const b of all) { if (!b.svg.isConnected) { all.delete(b); continue } if (b.box && now < b.bt && (!b.box.width || b.box.bottom < -60 || b.box.top > innerHeight + 60)) continue; b.step(now, dt) } requestAnimationFrame(loop) })(last);

const points = (shape, n) => {
  const S = SH[shape] || SH.orb, [fy, gap, fs] = S.f, o = [], at = a => { const k = a / TAU * N, j = k | 0; return S.p[j % N] + (S.p[(j + 1) % N] - S.p[j % N]) * (k - j) };
  for (let i = 0; i < n; i++) {
    if (i % 10 < 3) { const a = Math.random() * TAU, r = at(a) + .035; o.push([Math.cos(a) * r, Math.sin(a) * r, 1]); continue }
    if (i % 10 === 3) { const k = Math.random() < .5 ? -1 : 1, a = Math.random() * TAU, q = Math.sqrt(Math.random()) * 15; o.push([(k * gap * fs + Math.cos(a) * q) / R, (fy + Math.sin(a) * q * 1.15) / R, 1]); continue }
    let x, y, z = 0; do { const a = Math.random() * TAU, r = (at(a) - .05) * Math.sqrt(Math.random()); x = Math.cos(a) * r; y = Math.sin(a) * r } while (++z < 12 && [-1, 1].some(k => Math.hypot(x - k * gap * fs / R, (y - fy / R) * .87) < .29)); o.push([x, y, 0]);
  }
  return o;
};
return {Bot, SHAPES: Object.keys(SH), COLORS: Object.keys(COL), hex, rgb, points, nameOf: s => SH[s]?.name || 'Alto'};
})();
