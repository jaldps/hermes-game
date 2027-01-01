// Who else is at the start line: thirteen regulars with a name and a face, and riders made up on the spot. Figures and riding clothes are drawn the same way for women and men.
import { PEOPLE } from './base/people.js';
import { WARDROBE } from './wardrobe.js';
import { SLIDERS, FACES } from './body.js';
import { HAIR, HAIR_COLORS, LIPS } from './hair.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)], rr = (a, b) => a + (b - a) * Math.random();
const NAMES = { f: ['Mila', 'Rita', 'Bianca', 'Zoe', 'Carmen', 'Lexi', 'Paloma', 'Ivy', 'Jade', 'Nadia', 'Roxy', 'Selene'], m: ['Kai', 'Jonas', 'Dante', 'Rafa', 'Leo', 'Axel', 'Bruno', 'Milo', 'Theo', 'Marco'] };
const BIKES = [['#1aa894', '#ffffff', '#222222'], ['#ffd12a', '#222222', '#222222'], ['#3b6cff', '#ffffff', '#dddddd'], ['#f2f2f2', '#ff3d6e', '#ff3d6e'], ['#8a4dff', '#f2c230', '#f2c230'], ['#ff7a1a', '#1a1a1a', '#e8e8e8'], ['#26282c', '#9be81e', '#9be81e']];

export function randomLook(g) {
  const body = {}; for (const [k] of SLIDERS[g]) body[k] = +(0.5 + (rr(-1, 1) + rr(-1, 1)) * (k.startsWith('hair') ? 0.3 : 0.14)).toFixed(2); const W = WARDROBE[g], dress = {}, dye = {}; for (const s of ['top', 'bottom', 'shoes']) { const p = pick(W[s]); dress[s] = p.id; dye[s] = Math.random() < 0.6 ? 0 : 1 + Math.floor(rr(0, p.dyes.length)); }   // people on the grid vary about as much as people do; the far ends are for the player's own rider
  return { g, body, face: Math.floor(rr(0, FACES[g].length)), skin: -1, hair: Math.floor(rr(0, HAIR[g].length)), color: Math.floor(rr(0, HAIR_COLORS.length)), lips: g === 'f' && Math.random() < 0.5 ? Math.floor(rr(0, LIPS.length)) : -1, ...dress, dye };
}
const far = (a, b) => [16, 8, 0].reduce((s, k) => s + (((a >> k) & 255) - ((b >> k) & 255)) ** 2, 0);
/** one of the regulars: the face, skin and hair colour are theirs */
function regularLook(c) { const g = c.gender, n = HAIR_COLORS.map((h) => far(h[1], c.palette.hair)); return { ...randomLook(g), face: FACES[g].indexOf(c.id), skin: -1, color: n.indexOf(Math.min(...n)) }; }
/** One rival that is not in `taken` (names already on the grid). */
export function randomRival(taken = [], women = 0, men = 0) {
  const g = women > men ? 'm' : men > women ? 'f' : Math.random() < 0.5 ? 'f' : 'm', regulars = Object.values(PEOPLE).filter((c) => c.gender === g && !taken.includes(c.name));
  const b = pick(BIKES), paint = { frame: b[0], acc: b[1], fork: b[2], rim: '#222222' };
  if (regulars.length && Math.random() < 0.5) { const c = pick(regulars); return { name: c.name, g, look: regularLook(c), paint, col: b[0] }; }
  return { name: pick(NAMES[g].filter((n) => !taken.includes(n))), g, look: randomLook(g), paint, col: b[0] };
}
