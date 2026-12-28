// Persistent career state (localStorage, key prefix "downhill.").
import { shapeOf } from './riders/shape.js';
import { restyle } from './restyle.js';

const KEY = 'downhill.save';
/** first look of each rider: an average figure in riding clothes */
export const LOOKS = {
  f: { g: 'f', body: shapeOf('f'), face: 0, skin: -1, hair: 0, color: 3, top: 'jersey', bottom: 'cycle', shoes: 'runner' },
  m: { g: 'm', body: shapeOf('m'), face: 0, skin: -1, hair: 0, color: 3, top: 'jersey', bottom: 'track', shoes: 'runner' },
};
const DEF = { coins: 300, sel: 0, best: {}, stars: {}, up: { speed: 0, grip: 0, armor: 0, boost: 0 }, g: 'f', looks: LOOKS, wear: [], mode: 'race', medals: {}, paint: 0, ownedPaints: [0], steer: 1, sound: true, music: true, quality: 'high', autoQ: '', races: 0, tutorial: false, driftTip: false, sponsor: '', deals: {}, res: 1, level: 1, lefty: false, ctl: 0, road: 2, fit: 3 };
const KIT_COST = [0, 300, 450, 600, 800, 1100];   // the jersey colours sold before there were real clothes: paid back
/** saves from before the motorcycles (road < 2): new roads, so the old times are gone and the rivals start gently again */
function load() {
  const d = structuredClone(DEF);
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (!s) return d;
    const o = Object.assign(d, s, { up: { ...DEF.up, ...s.up } }), L = s.looks || {}; o.looks = {}; for (const g of ['f', 'm']) o.looks[g] = { ...structuredClone(LOOKS[g]), ...L[g] };
    if (!s.looks) { for (const k of s.ownedKits || []) o.coins += KIT_COST[k] | 0; o.coins += 300; } if ((s.fit | 0) < 3) restyle(o, s.fit | 0); for (const g of ['f', 'm']) o.looks[g].body = shapeOf(g, o.looks[g].body); if ((s.road | 0) < 2) { o.sel = 0; o.road = 2; o.ctl = 0; o.level = 1; o.best = {}; } delete o.kit; delete o.ownedKits; return o;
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
