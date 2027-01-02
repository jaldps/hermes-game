// Persistence (localStorage, prefix "original.") with safe fallbacks.
const PFX = 'original.';
export function load(k, d) { try { const v = localStorage.getItem(PFX + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
export function save(k, v) { try { localStorage.setItem(PFX + k, JSON.stringify(v)); } catch (e) {} }
function fiveOf(a) { const o = [0, 0, 0, 0, 0]; if (Array.isArray(a)) for (let i = 0; i < 5; i++) o[i] = Math.max(0, Math.min(3, a[i] | 0)); return o; }
export const S = {
  best: load('best', 0), legs: load('legs', 0), light: load('light', 0), species: load('species', 0),
  sound: load('sound', true), music: load('music', true), haptics: load('haptics', true), quality: load('quality', 1),
  seenSplit: load('seenSplit', false), seenDrag: load('seenDrag', false), seenHawk: load('seenHawk', false), startLeg: load('startLeg', 0),
  seenBolt: load('seenBolt', 0),
  ribbon: load('ribbon', 0) | 0, home: load('home', 0), mode: load('mode', 'journey'), daily: load('daily', null), told: load('told', 0) | 0,
  stars: load('stars', 0), legStars: fiveOf(load('legStars', null)), // best flight (0-3) and best crossing of each sky (0-3)
};
export function persist(...keys) { for (const k of keys) save(k, S[k]); }
export const SPECIES = [
  { name: 'Starlings', need: 0, trait: 'Steady and many' },
  { name: 'Swallows', need: 1000, trait: 'Turn in a blink, fly tight' },
  { name: 'Paper Cranes', need: 5000, trait: 'Each one survives a bump' },
  { name: 'Lantern Moths', need: 16000, trait: 'Lights drift towards them' },
];
// Lifetime light unlocks species. Saves from before the goals were raised keep everything they had earned.
const OLD_NEED = [0, 300, 900, 2000];
S.owned = load('owned', null);
if (!Array.isArray(S.owned)) { S.owned = OLD_NEED.map((n, i) => (S.light >= n ? i : -1)).filter(i => i >= 0); persist('owned'); }
if (!S.owned.includes(S.species)) S.species = 0;
export function grantSpecies() { // returns the first newly earned species index, or 0
  let got = 0; SPECIES.forEach((sp, i) => { if (S.light >= sp.need && !S.owned.includes(i)) { S.owned.push(i); got = got || i; } });
  if (got) persist('owned'); return got;
}
// Ribbons for the lead bird, earned with the stars of the five skies (15 in all).
export const RIBBONS = [
  { name: 'Crimson', need: 0, col: [232, 72, 60] }, { name: 'Gold', need: 5, col: [255, 196, 66] },
  { name: 'Jade', need: 10, col: [58, 206, 158] }, { name: 'Moonlit', need: 15, col: [186, 164, 255] },
];
export const skyStars = () => S.legStars.reduce((a, b) => a + b, 0);
if (!RIBBONS[S.ribbon] || skyStars() < RIBBONS[S.ribbon].need) S.ribbon = 0;

// Stars. A sky is rated by the birds that cross it; a flight by the skies flown in it and the birds brought home.
export const LEG_BIRDS = [1, 20, 36], HOME_BIRDS = 20;
export const legStarsFor = birds => (birds >= LEG_BIRDS[2] ? 3 : birds >= LEG_BIRDS[1] ? 2 : birds >= LEG_BIRDS[0] ? 1 : 0);
export function flightStars(legsFlown, home) { return legsFlown >= 3 ? (home >= HOME_BIRDS ? 3 : 2) : legsFlown >= 1 ? 1 : 0; }
