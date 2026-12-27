// The free stage: she and whoever is with her, in any place. Clothes to try on, every pose of the book, every dance, a camera and a film.
// Shopping with the girls, the sticker booth in Tokyo, the rushes by the pool and the sittings for magazine covers all happen here.
import { PIECE, PIECES } from '../pieces.js';
import { BOOK as BOOK_, arrange, peopleIn } from '../../runway/book.js';
import { POSES7, facedown } from './poses7.js';
import { STAND } from '../../runway/poses.js';
import { DANCES, danceTo } from '../../runway/dances.js';
import { makeProp } from '../../runway/props.js';
import { esc, money } from './screens.js';
import { album, film, canFilm } from './album.js';

const pick = (l) => l[Math.floor(Math.random() * l.length)], clamp = (v, a, b) => Math.min(b, Math.max(a, v)), css = (c) => '#' + (c ?? 0xffffff).toString(16).padStart(6, '0');
const BOOK = [...BOOK_, POSES7], FAMS = BOOK.map(([id, n]) => [id, n]), COL = ['#ffd35c', '#ff9ec4', '#9cc4ff', '#8fd3c8', '#d9b3ff', '#ffb38a'];
/** Price of a look nobody sells elsewhere. */
export const priceOf = (p) => Math.round((60 + p.st.reduce((a, b) => a + b, 0) * 42 + (p.f ?? 0) * 60) / 10) * 10;
const TINTS = [0x141418, 0xf4f2ee, 0xb01228, 0x7a0f24, 0xf05a90, 0xf0655c, 0xd8a840, 0x1f7a5c, 0x23b8b0, 0x1c4a86, 0x4a2a6a, 0x5a3a26];
export const TRY = () => PIECES.filter((p) => p.slot === 'set');

// ---------------------------------------------------------------- what the booth draws round a face
const star = (c, x, y, r) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); }, heart = (c, x, y, s) => { c.beginPath(); c.moveTo(x, y + s * 0.5); c.bezierCurveTo(x - s, y - s * 0.2, x - s * 0.5, y - s * 0.9, x, y - s * 0.35); c.bezierCurveTo(x + s * 0.5, y - s * 0.9, x + s, y - s * 0.2, x, y + s * 0.5); c.fill(); };
const border = (c, w, h, col, q = 0.028) => { c.strokeStyle = col; c.lineWidth = w * q * 2; c.strokeRect(0, 0, w, h); }, BRIGHT = ['#ff5aa0', '#ffd23a', '#3ad0ff', '#9a6aff', '#40e0a0'];
export const FRAMES = {
  none: ['Plain', () => {}],
  hearts: ['Hearts', (c, w, h) => { border(c, w, h, '#ff9ac4'); for (let i = 0; i < 26; i++) { const s = i % 4, t = ((i * 37) % 100) / 100, k = w * (0.03 + (i % 3) * 0.014); c.fillStyle = BRIGHT[(i * 3) % 5 === 1 ? 0 : i % 2 ? 0 : 3]; heart(c, s === 0 ? w * t : s === 1 ? w * 0.95 : s === 2 ? w * t : w * 0.05, s === 0 ? h * 0.05 : s === 1 ? h * t : s === 2 ? h * 0.95 : h * t, k); } }],
  stars: ['Stars', (c, w, h) => { border(c, w, h, '#ffe27a'); for (let i = 0; i < 34; i++) { const s = i % 4, t = ((i * 53) % 100) / 100; c.fillStyle = BRIGHT[i % 5]; star(c, s === 0 ? w * t : s === 1 ? w * (0.9 + (i % 3) * 0.03) : s === 2 ? w * t : w * (0.04 + (i % 3) * 0.03), s === 0 ? h * (0.03 + (i % 3) * 0.02) : s === 1 ? h * t : s === 2 ? h * (0.93 + (i % 3) * 0.02) : h * t, w * (0.018 + (i % 4) * 0.01)); } }],
  cat: ['Cat ears', (c, w, h, faces) => { border(c, w, h, '#ffc0dc'); for (const { x, y, r } of faces) { for (const s of [-1, 1]) { c.fillStyle = '#2a1c26'; c.beginPath(); c.moveTo(x + s * r * 0.95, y - r * 0.75); c.lineTo(x + s * r * 0.95, y - r * 2.05); c.lineTo(x + s * r * 0.12, y - r * 1.25); c.fill(); c.fillStyle = '#ff9ac4'; c.beginPath(); c.moveTo(x + s * r * 0.82, y - r * 0.95); c.lineTo(x + s * r * 0.84, y - r * 1.72); c.lineTo(x + s * r * 0.36, y - r * 1.25); c.fill(); c.strokeStyle = '#2a1c26'; c.lineWidth = r * 0.05; for (const k of [-0.12, 0.06, 0.24]) { c.beginPath(); c.moveTo(x + s * r * 0.45, y + r * 0.32 + k * r * 0.4); c.lineTo(x + s * r * 1.35, y + r * 0.26 + k * r * 1.5); c.stroke(); } } } }],
  sparkle: ['Sparkle', (c, w, h, faces) => { border(c, w, h, '#ffffff', 0.02); c.fillStyle = '#fff'; for (let i = 0; i < 22; i++) { const x = w * (((i * 61) % 100) / 100), y = h * (((i * 37) % 100) / 100); if (faces.some((f) => Math.hypot(f.x - x, f.y - y) < f.r * 1.5)) continue; const r = w * (0.012 + (i % 4) * 0.007); c.beginPath(); c.moveTo(x, y - r * 2); c.quadraticCurveTo(x, y, x + r * 2, y); c.quadraticCurveTo(x, y, x, y + r * 2); c.quadraticCurveTo(x, y, x - r * 2, y); c.quadraticCurveTo(x, y, x, y - r * 2); c.fill(); } for (const f of faces) { c.fillStyle = '#ff6a9a55'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(f.x + s * f.r * 0.52, f.y + f.r * 0.32, f.r * 0.24, f.r * 0.13, 0, 0, 7); c.fill(); } } }],
};

export function createStage(h) {
  const { d, dir, ui, T, SC, S, own, note } = h, sfx = d.audio.sfx; let A = null;   // the stage that is open, or none
  const name = (id) => (id === 'me' ? T.name : SC.CAST[id]?.n ?? id);
  /** The part of the canvas that is seen above the buttons, as a picture of its own. */
  function shot(max = 1280, ratio) {
    d.draw(); const cv = d.R.domElement, r = ui.free(), k = cv.width / innerWidth; let w = r.w * k, H = r.h * k, x = r.x * k, y = r.y * k; if (ratio) { const W = Math.min(w, H * ratio), q = W / ratio; x += (w - W) / 2; y += (H - q) / 2; w = W; H = q; } const s = Math.min(1, max / Math.max(w, H)), c = document.createElement('canvas'); c.width = Math.round(w * s); c.height = Math.round(H * s); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(cv, x, y, w, H, 0, 0, c.width, c.height);
    const faces = A ? A.all.map((a) => { const v = dir.headOf(a, dir.look.clone()); v.project(d.cam); const u = v.clone(); return { x: ((u.x + 1) / 2 * innerWidth * k - x) * s, y: ((1 - u.y) / 2 * innerHeight * k - y) * s, r: faceR(a) * k * s }; }) : []; return { c, faces };
  }
  const faceR = (a) => { const p = dir.headOf(a, dir.look.clone()), q = p.clone(); q.y += 0.125; p.project(d.cam); q.project(d.cam); return Math.abs(q.y - p.y) / 2 * innerHeight; };

  function clearOf(a) { for (const p of a.mine ?? []) { d.scene.remove(p); p.userData.dispose?.(); } a.mine = []; }
  const spots = (n) => (n === 1 ? [0] : n === 2 ? [-0.78, 0.78] : [0, -1.35, 1.35]);
  function strike(a, p) {
    clearOf(a); a.pose = p; a.dance = null; if (p.clip) { a.dance = p.clip; a.y = 0; a.x = a.home; a.z = A.z; a.h = a.want = p.ry ?? 0; a.g.strike({ ...p, from: dir.t }, 0.35); if (p.prop === 'pole') { const m = makeProp('pole'); m.position.set(a.x, 0, a.z); a.g.heading = a.h; m.userData.set(p, a.g); d.scene.add(m); a.mine.push(m); } return; }
    const pr = arrange(d.scene, [a.g], p, false, 0.35); for (const m of pr) { m.position.x += a.home; m.position.z += A.z; } a.mine = pr; a.x = a.g.root.position.x + a.home; a.z = a.g.root.position.z + A.z; a.y = a.g.root.position.y; a.h = a.want = a.g.heading;
  }
  function together(p) { A.all.forEach(clearOf); const pr = arrange(d.scene, A.all.map((a) => a.g), p, false, 0.35); for (const m of pr) m.position.z += A.z; A.all[0].mine = pr; for (const a of A.all) { a.dance = null; a.pose = p; a.x = a.g.root.position.x; a.z = a.g.root.position.z + A.z; a.y = a.g.root.position.y; a.h = a.want = a.g.heading; } }
  const chosen = () => (A.sel === 'all' ? A.all : A.all.filter((a) => a.id === A.sel));
  const frame = () => { const p = A.all.length === 1 && !A.all[0].dance ? A.all[0].pose : null; dir.shot = { k: 'fit', id: A.ids[0], t0: dir.t, el: p?.el ?? 0, crop: p?.crop || A.frames }; dir.release_(); ui.lens(false); };
  async function people(ids) { const o0 = A;
    dir.tokens++; dir.fadeTo = 1; await dir.wait(0.3, true); ui.clear(); for (const a of A?.all ?? []) clearOf(a); for (const a of dir.on.values()) dir.hide(a); dir.on.clear(); dir.group = null; dir.clearProps(); dir.speaker = null; ui.loading(true); await new Promise((r) => setTimeout(r, 30)); dir.setPlace(A.set, A.time); for (const x of dir.extras ?? []) dir.drop(x); dir.extras = [];
    dir.trim(new Set(ids)); for (const id of ids) await dir.load(id); A.all = ids.map((id) => dir.show(id)); const s = spots(ids.length); A.all.forEach((a, i) => { Object.assign(a, { home: s[i], x: s[i], z: A.z, y: 0, h: 0, want: 0, seat: false, manual: 1, mood: 0.45, mine: [], list: null }); strike(a, A.kept[a.id] ?? (o0.first ? solo(A.fam)[0] : null) ?? STAND[i % STAND.length]); }); dir.group = A.all; frame(); ui.loading(false); dir.fadeTo = 0;
  }
  async function redress(id, wear) { A.kept[id] = A.all.find((a) => a.id === id)?.pose; if (id === 'me') { h.trying.me = wear; dir.heroDirty = true; } else { h.trying[id] = wear; const a = dir.pool.get(id); if (a) { clearOf(a); dir.on.delete(id); dir.drop(a); dir.pool.delete(id); } } await people(A.ids); draw(); }

  // ---------------------------------------------------------------- the buttons
  const keep = (e) => { ui.keep = innerHeight < 460 ? 0 : e.offsetHeight + 4; }, note0 = (t, c) => note(t, c);
  function draw() {
    if (!A) return; const more = A.all.length > 1; const b = (a, n, s, i, o = '') => `<button class="mood st" style="--c:${COL[i % 6]};animation:none" data-a="${a}" ${o}>${n}${s ? `<small>${s}</small>` : ''}</button>`;
    const el = ui.over(`<div class="game stagebar"><div class="say">${esc(A.say)}</div>${more ? `<div class="whos">${[['all', 'Everybody'], ...A.all.map((a) => [a.id, name(a.id).split(' ')[0]])].map(([id, n]) => `<button class="btn p ${A.sel === id ? 'on' : ''}" data-a="sel:${id}">${esc(n)}</button>`).join('')}</div>` : ''}<div class="cards p stg">${A.look !== false ? b('look', 'Clothes', A.shop ? 'try anything' : A.free ? 'any outfit, any colour' : 'what she owns', 0) : ''}${b('pose', 'Pose', 'the whole book', 1)}${b('next', 'Another', 'of the same kind', 4)}${b('dance', 'Dance', 'pole, too', 2)}${b('photo', 'Photo', A.frames ? `frame: ${FRAMES[A.fr][0]}` : `${A.shots} taken`, 3)}${A.frames ? b('fr', 'Frame', 'next one', 0) : ''}${chosen().every((a) => a.g.belly) ? b('belly', 'Pregnant', chosen().every((a) => h.isTwo(a.id)) ? 'yes' : 'no', 3) : ''}${canFilm() ? b('film', A.rec ? 'Stop' : 'Film', A.rec ? 'recording' : 'up to 20 seconds', 5) : ''}${b('done', A.doneText ?? 'Done', '', 0)}</div></div>`, { sel: (id) => { A.sel = id; draw(); }, look: () => (A.rec ? 0 : clothes()), pose: () => (A.rec ? 0 : poses()), next: () => { const f = A.fam; for (const a of chosen()) { if (a.dance) dance(pick(DANCES.filter((q) => q.id !== a.dance)).id, [a]); else strike(a, pick(solo(f))); } if (A.sel === 'all' && more && A.grp) together(pick(group())); frame(); }, dance: () => dances(), photo: () => photo(), belly: () => { const l = chosen(), on = !l.every((a) => h.isTwo(a.id)); for (const a of l) h.setTwo(a.id, on); draw(); }, fr: () => { const k = Object.keys(FRAMES); A.fr = k[(k.indexOf(A.fr) + 1) % k.length]; draw(); }, film: () => record(), done: () => close() });
    keep(el.querySelector('.game'));
  }
  const bumps = () => h.two?.on() || chosen().some((a) => h.isTwo(a.id));
  const solo = (f) => (BOOK.find((q) => q[0] === f) ?? BOOK[0])[2].filter((p) => peopleIn(p) === 1 && !(facedown(p) && chosen().some((a) => h.isTwo(a.id)))), group = () => BOOK.filter(([k]) => ['couples', 'two', 'trio', ...(bumps() ? ['bump'] : [])].includes(k)).flatMap((q) => q[2]).filter((p) => peopleIn(p) === A.all.length);
  function sheet(title, html, map) { ui.keep = 0; ui.page(title, html, map, () => { ui.clear(); top(); draw(); }); }
  function poses() {
    const fams = FAMS.filter(([k]) => solo(k).length && (k !== 'bump' || bumps())).sort((a, b) => (b[0] === 'bump') - (a[0] === 'bump')), n = A.all.length; A.open ??= A.fam; const grp = n > 1, rows = A.open === 'grp' ? group() : solo(A.open);
    sheet('Poses', `<div class="tabs3">${grp ? `<button class="btn ${A.open === 'grp' ? 'on' : ''}" data-a="fam:grp">All together (${group().length})</button>` : ''}${fams.map(([k, t]) => `<button class="btn ${A.open === k ? 'on' : ''}" data-a="fam:${k}">${esc(t)} (${solo(k).length})</button>`).join('')}</div><div class="names">${rows.map((p, i) => `<button class="btn" data-a="p:${i}">${esc(p.n)}</button>`).join('')}</div>`, { fam: (k) => { A.open = k; poses(); }, p: (i) => { const p = rows[+i]; if (A.open === 'grp') { A.sel = 'all'; A.grp = 1; together(p); } else { A.fam = A.open; A.grp = 0; for (const a of chosen()) strike(a, p); } ui.clear(); top(); frame(); draw(); } });
  }
  function dance(id, who = chosen()) { A.grp = 0; for (const a of who) strike(a, id === 'sway' ? { ...danceTo('belly'), n: 'Slow sway', sp: 0.7 } : danceTo(id)); if (DANCES.find((q) => q.id === id)?.pole && who.length > 1) for (const [i, a] of who.entries()) a.home = [-1, 1, 0][i] * 1.3; }
  const steps = () => (bumps() ? [{ id: 'sway', n: 'Slow sway' }, ...DANCES.filter((q) => !['twerk', 'booty'].includes(q.id))] : DANCES);
  function dances() { sheet('Which dance?', `<div class="names">${steps().map((q, i) => `<button class="btn big" data-a="d:${q.id}" style="border-left:8px solid ${COL[i % 6]}">${esc(q.n)}</button>`).join('')}<button class="btn big" data-a="mix">Everybody their own</button></div>`, { d: (id) => { dance(id); go(); }, mix: () => { const l = [...steps()].sort(() => Math.random() - 0.5); A.all.forEach((a, i) => dance(l[i % l.length].id, [a])); go(); } }); const go = () => { ui.clear(); top(); frame(); draw(); h.danced?.(); }; }
  /** Everything in the shop may be tried on. What she takes home is paid for. */
  function clothes() {
    const id = A.sel === 'all' ? 'me' : A.sel, mine = id === 'me', wear = mine ? h.trying.me ?? T.s.me.wear : h.trying[id],
      patch = !wear?.set && PIECE[wear?.top?.id]?.adhesive,
      cur = patch ? wear.top.id : wear?.set?.id,
      options = !A.shop && A.set === 'loft' ? PIECES.filter(p => p.adhesive) : [],
      l = [...options, ...TRY().filter((p) => A.shop || A.free || own(p))], tab = (A.ctab ??= A.shop ? 'all' : 'all'), st = ['Elegant', 'Sporty', 'Extravagant', 'Sensual', 'Casual'], top_ = (p) => st[p.st.indexOf(Math.max(...p.st))], rows = l.filter((p) => tab === 'all' || top_(p) === tab || (tab === 'mine' && own(p)));
    sheet(`Clothes for ${esc(name(id))}`, `<div class="tabs3">${A.all.length > 1 ? A.all.map((a) => `<button class="btn ${a.id === id ? 'on' : ''}" data-a="who:${a.id}">${esc(name(a.id).split(' ')[0])}</button>`).join('') + '<i style="flex:1 1 100%"></i>' : ''}${[['all', 'Everything'], ...(A.shop ? [['mine', 'Hers already']] : []), ...st.map((x) => [x, x])].map(([k, n]) => `<button class="btn ${tab === k ? 'on' : ''}" data-a="tab:${k}">${n}</button>`).join('')}</div>${A.free && cur && !patch ? `<div class="tabs3">${TINTS.map((c) => `<button class="btn" aria-label="Colour" data-a="c:${c}" style="background:${css(c)};min-width:44px;height:36px"></button>`).join('')}</div>` : ''}${mine && !A.shop && !A.free ? '<p><button class="btn hot" data-a="mirror">To the big mirror: colours, cloths, hair</button></p>' : ''}<div class="grid">${rows.map((p) => `<button class="it ${cur === p.id ? 'on' : ''}" data-a="t:${p.id}"><i style="background:${css(p.color)}"></i><span>${esc(p.n)}</span><small>${top_(p)}${A.shop ? ` · ${mine && own(p) ? 'hers' : money(priceOf(p))}` : ''}</small></button>`).join('')}</div>`, { who: (k) => { A.sel = k; clothes(); }, tab: (k) => { A.ctab = k; clothes(); }, mirror: async () => { ui.clear(); await h.mirror(); top(); A.kept = {}; await people(A.ids); draw(); }, t: async (pid) => { ui.clear(); top(); await redress(id, PIECE[pid].adhesive
        ? { top: { id: pid }, bottom: wear?.bottom ?? { id: 'jeans' }, shoes: wear?.shoes ?? { id: 'heels' } }
        : { set: { id: pid }, shoes: { id: 'heels' } }); if (A.shop) offer(id, PIECE[pid]); }, c: async (c) => { ui.clear(); top(); await redress(id, { set: { id: cur, c: +c }, shoes: { id: 'heels' } }); } });
  }
  function offer(id, p) {
    const mine = id === 'me', cost = priceOf(p); if (mine && own(p)) return; const el = document.createElement('div'); el.className = 'buy p'; el.innerHTML = `<b>${esc(p.n)}</b> <button class="btn hot" ${T.get('cash') < cost ? 'disabled style="opacity:.45"' : ''}>${mine ? 'Buy' : 'Give it to her'} ${money(cost)}</button>`; ui.root.querySelector('.stagebar')?.prepend(el);
    el.querySelector('button').addEventListener('click', () => { if (T.get('cash') < cost) return; sfx.click(); T.apply({ cash: -cost }); if (mine) h.buy(p); else h.gift(id, p, cost); el.remove(); keep(ui.root.querySelector('.stagebar')); }); keep(ui.root.querySelector('.stagebar'));
  }
  async function photo() {
    const { c, faces } = shot(1280, A.ratio); sfx.shutter(); ui.flash(); if (A.frames) FRAMES[A.fr][1](c.getContext('2d'), c.width, c.height, faces); const img = c.toDataURL('image/jpeg', 0.88); A.last = img; A.shots++; const ok = await h.keep(img, A.title, { who: [...A.ids], place: A.set }); if (!A) return; if (ok && A.shots === 1) h.first?.(A); if (!A.rec) draw();
  }
  async function record() {
    if (A.rec) { A.rec.stop(); return; } const { c } = shot(320); const me = A, thumb = c.toDataURL('image/jpeg', 0.8); me.rec = film(d.R.domElement, 20); draw(); top(); const t0 = performance.now(), tick = setInterval(() => { const e = ui.root.querySelector('.recs'); if (e) e.textContent = `● ${Math.floor((performance.now() - t0) / 1000)} s`; }, 300); const v = await me.rec.done; clearInterval(tick); me.rec = null; const ok = v.blob.size > 1000 && await album.put('films', { blob: v.blob, type: v.type, secs: Math.round(v.secs), thumb, title: me.title, who: [...me.ids], day: T.s.day, name: T.name, run: T.s.run, hero: T.s.me.hero }); note0(ok ? 'The film is in the album' : 'No room for the film', ok ? 'up' : 'dn'); me.films++; if (A === me) { top(); draw(); }
  }
  const top = () => ui.top(`<button class="btn">${esc(A.title)}</button><div class="sp"></div>${A.rec ? '<b class="recs">● 0 s</b>' : ''}<button class="btn i" data-a="lens" aria-label="Middle the camera"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>${h.turn}`, { lens: () => frame(), turn: h.flip });
  /** Back into their own clothes. */
  function undress() { for (const k of Object.keys(h.trying)) { delete h.trying[k]; if (k === 'me') dir.heroDirty = true; else { const q = dir.pool.get(k); if (q) { dir.on.delete(k); dir.drop(q); dir.pool.delete(k); } } } }
  function close(v) { if (!A) return; const a = A; if (a.rec) a.rec.stop(); A = null; for (const q of a.all) { clearOf(q); q.manual = 0; q.y = 0; } dir.group = null; dir.clearProps(); dir.release_(); ui.clear(); ui.keep = 0; ui.top(null); if (!a.wearOut) undress(); a.r({ shots: a.shots, films: a.films, last: a.last, fam: a.fam, value: v }); }
  return {
    get on() { return !!A; }, close, shot, undress,
    privateWear(id, style) {
      h.trying[id] = { top: { id: style === 'Heart' || id === 'paz' ? 'patchHeart' : 'patchX' }, bottom: { id: 'briefs' }, shoes: h.trying[id]?.shoes ?? { id: 'heels' } };
      if (id === 'me') dir.heroDirty = true;
      else {
        const actor = dir.pool.get(id);
        if (actor) { dir.on.delete(id); dir.drop(actor); dir.pool.delete(id); }
      }
    },
    /** o: set, time, with, title, say, shop, frames, fam, ratio, wear. Resolves when she is done. */
    async open(o) { A = { set: 'studio', time: 'day', with: [], title: 'A free hour', say: 'Turn round them with a finger. Two fingers bring them closer.', fam: 'fashion', z: 0.4, fr: 'hearts', shots: 0, films: 0, sel: 'me', kept: {}, all: [], ...o }; A.ids = A.solo ? [A.solo] : ['me', ...A.with].slice(0, 3); if (A.solo) A.sel = A.solo; if (A.ids.length > 1) A.sel = 'all'; h.mode('over'); d.audio.music.mood(o.music ?? 'club'); d.audio.music.start(); const done = new Promise((r) => (A.r = r)); await people(A.ids); if (o.grp && A.ids.length > 1) { A.grp = 1; together(pick(group())); frame(); } top(); draw(); return done; },
  };
}
