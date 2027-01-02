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
  stars: load('stars', 0), legStars: fiveOf(load('legStars', null)), // best flight (0-3) and best crossing of each sky (0-3)
};
export function persist(...keys) { for (const k of keys) save(k, S[k]); }
export const SPECIES = [
  { name: 'Starlings', need: 0 },
  { name: 'Swallows', need: 300 },
  { name: 'Paper Cranes', need: 900 },
  { name: 'Lantern Moths', need: 2000 },
];

// Stars. A sky is rated by the birds that cross it; a flight by the skies flown in it and the birds brought home.
export const LEG_BIRDS = [1, 16, 28], HOME_BIRDS = 15;
export const legStarsFor = birds => (birds >= LEG_BIRDS[2] ? 3 : birds >= LEG_BIRDS[1] ? 2 : birds >= LEG_BIRDS[0] ? 1 : 0);
export function flightStars(legsFlown, home) { return legsFlown >= 3 ? (home >= HOME_BIRDS ? 3 : 2) : legsFlown >= 1 ? 1 : 0; }
