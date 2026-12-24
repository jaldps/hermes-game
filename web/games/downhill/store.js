// Persistent career state (localStorage, key prefix "downhill.").
const KEY = 'downhill.save';
/** first look of each rider; body sliders go from 0 to 1 */
export const LOOKS = {
  f: { g: 'f', body: { waist: 0.5, hips: 0.5, thighs: 0.5 }, face: 0, skin: 1, hair: 0, color: 0, top: 'jersey', bottom: 'cycle', shoes: 'runner', set: null },
  m: { g: 'm', body: { muscle: 0.5, shoulders: 0.5, arms: 0.5, waist: 0.5, legs: 0.5 }, face: 0, skin: 3, hair: 0, color: 3, top: 'jersey', bottom: 'baggy', shoes: 'runner', set: null },
};
const DEF = { coins: 300, sel: 0, best: {}, stars: {}, up: { speed: 0, grip: 0, armor: 0, boost: 0 }, g: 'f', looks: LOOKS, wear: [], mode: 'race', medals: {}, paint: 0, ownedPaints: [0], steer: 1, sound: true, music: true, quality: 'high', autoQ: '', races: 0, tutorial: false, fit: 1 };
const KIT_COST = [0, 300, 450, 600, 800, 1100];   // the jersey colours sold before there were real clothes: paid back
/** women's pieces and sets that are no longer sold: paid back, and whoever wore them gets the starting kit */
const GONE = { top: { halter: 420, split: 560, corset: 700, keyhole: 640 }, bottom: { lowrise: 480, micro: 520, denim: 460, sidetie: 600 }, shoes: { stiletto: 380, thigh: 620, gladiator: 520, stocking: 560 }, set: { vela_leathers: 350, vela_robes: 800, vela_lagoon: 750, nyx_robes: 350, nyx_shadow: 900, nyx_crystal: 1000, sahra_ranger: 350, sahra_nomad: 850, sahra_oasis: 750 } };
function refit(o) {
  for (const g of ['f', 'm']) o.looks[g].body = { ...LOOKS[g].body };   // the sliders mean something else now
  o.wear = o.wear.filter((k) => { const [g, slot, id] = k.split(':'), c = g === 'f' && GONE[slot]?.[id]; if (c) o.coins += c; return !c; });
  const f = o.looks.f; f.set = null; for (const s of ['top', 'bottom', 'shoes']) if (GONE[s][f[s]] || f[s] === 'sprint') f[s] = LOOKS.f[s]; o.fit = 1;
}
function load() {
  const d = structuredClone(DEF);
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (!s) return d;
    const o = Object.assign(d, s, { up: { ...DEF.up, ...s.up } }), L = s.looks || {}; o.looks = {}; for (const g of ['f', 'm']) o.looks[g] = { ...structuredClone(LOOKS[g]), ...L[g], body: { ...LOOKS[g].body, ...L[g]?.body } };
    if (!s.looks) { for (const k of s.ownedKits || []) o.coins += KIT_COST[k] | 0; o.coins += 300; } if (!s.fit) refit(o); delete o.kit; delete o.ownedKits; return o;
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
