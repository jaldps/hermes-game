// The looking glass: everything about the castaway the player can choose. Changes show at once on the real figure.
import { CHOICES, pieces, lookOf } from './castaway.js';
import { PAGES } from './people/shape.js';
import { ICON } from './ui.js';
import { t } from './i18n.js';
import { PEOPLE } from './people/base/people.js';
const hex = (c) => '#' + c.toString(16).padStart(6, '0'), pick = (n) => Math.floor(Math.random() * n), TABS = ['who', 'body', 'face', 'hair', 'wear'];
export class LookUI {
  /** s: the save. act: change(quick) after any edit, who(g), done(), tab(name) */
  constructor(root, s, act) {
    this.s = s; this.a = act; this.tab = 'who'; const e = this.e = document.createElement('div'); e.id = 'look'; e.innerHTML = `<div class="top"><button class="ghost" id="rnd">${t('random')}</button><button class="go" id="ok">${t('done')}</button></div><div class="sheet"><div class="tabs">${TABS.map((k) => `<button data-t="${k}">${t('lk_' + k)}</button>`).join('')}</div><div class="pg"></div></div>`; root.append(e);
    e.querySelector('#ok').addEventListener('click', act.done); e.querySelector('#rnd').addEventListener('click', () => this.random()); e.querySelectorAll('.tabs button').forEach((b) => b.addEventListener('click', () => { this.tab = b.dataset.t; this.draw(); }));
    const pg = this.pg = e.querySelector('.pg'); pg.addEventListener('click', (ev) => { const b = ev.target.closest('[data-k]'); if (b) this.set(b.dataset.k, b.dataset.v); }); pg.addEventListener('input', (ev) => { const k = ev.target.dataset.s; if (k) { this.look.body[k] = +ev.target.value; this.a.change(true); } }); pg.addEventListener('change', () => this.a.change(false)); this.draw();
  }
  get look() { return this.s.looks[this.s.who]; }
  set(k, v) {
    const L = this.look; if (k === 'g') { this.a.who(v); this.draw(); return; }
    if (k === 'preset') { const p = CHOICES.PRESETS[L.g][+v][1]; for (const [q] of PAGES[L.g].shape) L.body[q] = p[q] ?? 0.5; } else if (k.startsWith('dye.')) L.dye[k.slice(4)] = +v; else if (['top', 'bottom', 'shoes'].includes(k)) { L[k] = v; L.dye[k] = 0; } else L[k] = +v;
    const y = this.pg.scrollTop; this.draw(); this.pg.scrollTop = y; this.a.change(false);
  }
  random() {
    const L = this.look, g = L.g, C = CHOICES; for (const [k] of C.SLIDERS[g]) L.body[k] = +(0.5 + (Math.random() + Math.random() - 1) * (k.startsWith('hair') ? 0.45 : 0.28)).toFixed(2);
    Object.assign(L, { face: pick(C.FACES[g].length), skin: -1, hair: pick(C.HAIR[g].length), color: pick(C.HAIR_COLORS.length), lips: g === 'f' ? pick(C.LIPS.length + 1) - 1 : -1 }); for (const s of ['top', 'bottom', 'shoes']) { const p = pieces(g, s), q = p[s === 'shoes' && Math.random() < 0.6 ? 0 : pick(p.length)]; L[s] = q.id; L.dye[s] = pick(q.dyes.length + 1); } this.s.looks[g] = lookOf(g, L); this.draw(); this.a.change(false);
  }
  draw() {
    const L = this.look, g = L.g, C = CHOICES, chips = (k, list, cur) => `<div class="chips">${list.map(([v, n]) => `<button data-k="${k}" data-v="${v}" class="${String(v) === String(cur) ? 'on' : ''}">${n}</button>`).join('')}</div>`, sw = (k, list, cur, own) => `<div class="sw">${own !== undefined ? `<button data-k="${k}" data-v="${own}" class="n ${cur === own ? 'on' : ''}">${t('own')}</button>` : ''}${list.map(([v, c]) => `<button data-k="${k}" data-v="${v}" aria-label="${v}" style="background:${c}" class="${v === cur ? 'on' : ''}"></button>`).join('')}</div>`, sl = (list) => list.map(([k]) => `<label class="sl"><span>${t('s_' + k)}</span><input type="range" min="0" max="1" step="0.01" data-s="${k}" value="${L.body[k]}"></label>`).join(''), h = (k) => `<h3>${t(k)}</h3>`;
    const P = PAGES[g]; this.pg.innerHTML = {
      who: () => chips('g', [['m', t('who_m')], ['f', t('who_f')]], g) + h('face') + chips('face', C.FACES[g].map((id, i) => [i, PEOPLE[id].name]), L.face) + h('skin') + sw('skin', C.SKINS.map((c, i) => [i, hex(c)]), L.skin, -1),
      body: () => chips('preset', C.PRESETS[g].map((p, i) => [i, t(p[0])]), C.PRESETS[g].findIndex((p) => P.shape.every(([k]) => Math.abs(L.body[k] - (p[1][k] ?? 0.5)) < 0.005))) + sl(P.shape),
      face: () => (g === 'f' ? h('lips') + sw('lips', C.LIPS.map((c, i) => [i, hex(c)]), L.lips, -1) : '') + sl(P.face) + sl(P.mouth),
      hair: () => h('style') + chips('hair', C.HAIR[g].map((n, i) => [i, t(n)]), L.hair) + h('color') + sw('color', C.HAIR_COLORS.map((c, i) => [i, `linear-gradient(135deg,${hex(c[2])},${hex(c[1])} 60%)`]), L.color) + sl(P.hair),
      wear: () => ['top', 'bottom', 'shoes'].map((s) => { const p = pieces(g, s), q = p.find((x) => x.id === L[s]), none = L[s] === 'none' || L[s] === 'bare'; return h(s) + chips(s, p.map((x) => [x.id, t('w_' + x.id)]), L[s]) + (none ? '' : `<div style="height:9px"></div>` + sw('dye.' + s, [[0, `linear-gradient(135deg,${hex(q.sw[0])} 55%,${hex(q.sw[1])} 56%)`], ...q.dyes.map((c, i) => [i + 1, hex(c)])], L.dye[s] || 0)); }).join(''),
    }[this.tab](); this.e.querySelectorAll('.tabs button').forEach((b) => b.classList.toggle('on', b.dataset.t === this.tab)); this.a.tab(this.tab);
  }
}
