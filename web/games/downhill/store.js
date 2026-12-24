// Persistent career state (localStorage, key prefix "downhill.").
const KEY = 'downhill.save';
/** first look of each rider; body sliders at 1 = the figure of Vela (women) / Brock (men) from Bowbrawl */
export const LOOKS = {
  f: { g: 'f', body: { bust: 1, waist: 1, hips: 1, glutes: 1, thighs: 1 }, face: 0, skin: 1, hair: 0, color: 0, top: 'jersey', bottom: 'cycle', shoes: 'runner', set: null },
  m: { g: 'm', body: { muscle: 1, shoulders: 1, arms: 1, waist: 1, legs: 1 }, face: 0, skin: 3, hair: 0, color: 3, top: 'jersey', bottom: 'baggy', shoes: 'runner', set: null },
};
const DEF = { coins: 300, sel: 0, best: {}, stars: {}, up: { speed: 0, grip: 0, armor: 0, boost: 0 }, g: 'f', looks: LOOKS, wear: [], mode: 'race', medals: {}, paint: 0, ownedPaints: [0], steer: 1, sound: true, music: true, quality: 'high', autoQ: '', races: 0, tutorial: false, fit: 2 };
const KIT_COST = [0, 300, 450, 600, 800, 1100];   // the jersey colours sold before there were real clothes: paid back
function refit(o) {
  o.wear = o.wear.map((k) => (k === 'f:bottom:denim' ? 'f:bottom:cutoff' : k)); if (o.looks.f.bottom === 'denim') o.looks.f.bottom = 'cutoff';   // that id now names other shorts
}
/** saves of 24 Dec 2026 used shorter sliders, without bust and glutes: same figure on the full ones */
const SHORT = { f: { bust: 0.6, waist: 0.7, hips: 0.6, glutes: 0.25, thighs: 0.55 }, m: { muscle: 0.4, shoulders: 0.4, arms: 0.4, waist: 0.4, legs: 0.4 } };
function unshorten(o, L) { for (const g of ['f', 'm']) if (L[g]) for (const k in SHORT[g]) o.looks[g].body[k] = +(Math.min(1, L[g].body?.[k] ?? 0.5) * SHORT[g][k]).toFixed(3); }
function load() {
  const d = structuredClone(DEF);
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (!s) return d;
    const o = Object.assign(d, s, { up: { ...DEF.up, ...s.up } }), L = s.looks || {}; o.looks = {}; for (const g of ['f', 'm']) o.looks[g] = { ...structuredClone(LOOKS[g]), ...L[g], body: { ...LOOKS[g].body, ...L[g]?.body } };
    if (!s.looks) { for (const k of s.ownedKits || []) o.coins += KIT_COST[k] | 0; o.coins += 300; } if (!s.fit) refit(o); if (s.fit === 1) unshorten(o, L); o.fit = 2; delete o.kit; delete o.ownedKits; return o;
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
