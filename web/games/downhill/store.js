// Persistent career state (localStorage, key prefix "downhill.").
import { shapeOf, widen } from './riders/shape.js';
import { restyle } from './restyle.js';

const KEY = 'downhill.save';
/** first look of each rider: an average figure in riding clothes */
export const LOOKS = {
  f: { g: 'f', body: shapeOf('f'), face: 0, skin: -1, hair: 0, color: 3, top: 'jersey', bottom: 'cycle', shoes: 'runner', dye: {}, lips: -1 },
  m: { g: 'm', body: shapeOf('m'), face: 0, skin: -1, hair: 0, color: 3, top: 'jersey', bottom: 'track', shoes: 'runner', dye: {}, lips: -1 },
};
const DEF = { coins: 300, sel: 0, best: {}, stars: {}, up: { speed: 0, grip: 0, armor: 0, boost: 0 }, g: 'f', looks: LOOKS, wear: [], tint: {}, mode: 'race', medals: {}, paint: 0, ownedPaints: [0], steer: 1, sound: true, music: true, quality: 'high', autoQ: '', races: 0, tutorial: false, driftTip: false, sponsor: '', deals: {}, res: 1, level: 1, lefty: false, ctl: 0, road: 2, fit: 4 };
const KIT_COST = [0, 300, 450, 600, 800, 1100];   // the jersey colours sold before there were real clothes: paid back
/** saves from before the motorcycles (road < 2): new roads, so the old times are gone and the rivals start gently again */
const GONE = { pine2: 'pine1', cliff2: 'cliff1', canyon1: 'road1', ember2: 'ember1' };   // stars of trails that no longer exist go to the road through the same land
function load() {
  const d = structuredClone(DEF);
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (!s) return d;
    const o = Object.assign(d, s, { up: { ...DEF.up, ...s.up } }), L = s.looks || {}; o.looks = {}; for (const g of ['f', 'm']) o.looks[g] = { ...structuredClone(LOOKS[g]), ...L[g] };
    if (!s.looks) { for (const k of s.ownedKits || []) o.coins += KIT_COST[k] | 0; o.coins += 300; } if ((s.fit | 0) < 3) restyle(o, s.fit | 0);
    for (const g of ['f', 'm']) { const l = o.looks[g]; l.body = (s.fit | 0) < 4 ? widen(g, l.body) : shapeOf(g, l.body); l.dye = { ...l.dye }; l.lips = Number.isInteger(l.lips) ? l.lips : -1; } o.tint = { ...o.tint }; o.fit = 4;   // before fit 4 the sliders were fewer and reached less far: the same figure now sits nearer to the middle
    if ((s.road | 0) < 2) { o.sel = 0; o.road = 2; o.ctl = 0; o.level = 1; o.best = {}; for (const b of [o.stars, ...Object.values(o.medals)]) for (const [was, now] of Object.entries(GONE)) if (b[was]) { b[now] = Math.max(b[now] | 0, b[was]); delete b[was]; } } delete o.kit; delete o.ownedKits; return o;
  } catch (e) {}
  return structuredClone(DEF);
}
export const store = load();
let off = false;
/** automated runs and scene previews never touch the player's save */
export function noSave() { off = true; }
export function totalStars() { let n = 0; for (const k in store.stars) n += store.stars[k] | 0; return n; }
export function save() {
  if (off) return;
  try { localStorage.setItem(KEY, JSON.stringify(store)); const n = totalStars(); if (n > 0) localStorage.setItem('downhill.stars', String(n)); } catch (e) {}
}
