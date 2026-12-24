// Who else is at the start line: Bowbrawl's cast on their day off, and riders made up on the spot. Everybody has an everyday figure and riding clothes.
import { getCharacter } from '../../archer/characters/index.js';
import { WARDROBE, SETS } from './wardrobe.js';
import { REACH, FACES } from './body.js';
import { HAIR, HAIR_COLORS, SKINS } from './hair.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)], rr = (a, b) => a + (b - a) * Math.random();
const NAMES = { f: ['Mila', 'Rita', 'Bianca', 'Zoe', 'Carmen', 'Lexi', 'Paloma', 'Ivy', 'Jade', 'Nadia', 'Roxy', 'Selene'], m: ['Kai', 'Jonas', 'Dante', 'Rafa', 'Leo', 'Axel', 'Bruno', 'Milo', 'Theo', 'Marco'] };
const BIKES = [['#1aa894', '#ffffff', '#222222'], ['#ffd12a', '#222222', '#222222'], ['#3b6cff', '#ffffff', '#dddddd'], ['#f2f2f2', '#ff3d6e', '#ff3d6e'], ['#8a4dff', '#f2c230', '#f2c230'], ['#ff7a1a', '#1a1a1a', '#e8e8e8'], ['#26282c', '#9be81e', '#9be81e']];
const HEROES = ['vela', 'nyx', 'sahra', 'brock', 'kaito', 'bjorn'];

export function randomLook(g) {
  const body = {}; for (const k in REACH[g]) body[k] = REACH[g][k] * (g === 'f' && (k === 'bust' || k === 'glutes') ? 0.5 : +rr(0, 1).toFixed(2));
  const look = { g, body, face: Math.floor(rr(0, 3)), skin: Math.floor(rr(0, SKINS.length)), hair: Math.floor(rr(0, HAIR[g].length)), color: Math.floor(rr(0, HAIR_COLORS.length)), set: null };
  const W = WARDROBE[g], kind = g === 'f' && Math.random() < 0.3 ? 'bold' : Math.random() < 0.45 ? 'sport' : 'special', of = (l) => pick(Math.random() < 0.8 ? l.filter((p) => p.kind === kind) : l).id;
  look.top = of(W.top); look.bottom = of(W.bottom); look.shoes = of(W.shoes); if (SETS[g].length && Math.random() < 0.25) look.set = pick(SETS[g]).id; return look;
}
const far = (a, b) => [16, 8, 0].reduce((s, k) => s + (((a >> k) & 255) - ((b >> k) & 255)) ** 2, 0);
/** One of Bowbrawl's characters: the face, skin and hair colour are theirs; so are the outfits. */
function heroLook(c) {
  const g = c.gender, n = HAIR_COLORS.map((h) => far(h[1], c.palette.hair)); return { ...randomLook(g), face: FACES[g].indexOf(c.id), skin: -1, color: n.indexOf(Math.min(...n)), set: pick(c.outfits) };
}
/** One rival that is not in `taken` (names already on the grid). */
export function randomRival(taken = [], women = 0, men = 0) {
  const g = women > men ? 'm' : men > women ? 'f' : Math.random() < 0.5 ? 'f' : 'm', heroes = HEROES.filter((h) => { const c = getCharacter(h); return c.gender === g && !taken.includes(c.name); });
  const b = pick(BIKES), paint = { frame: b[0], acc: b[1], fork: b[2], rim: '#222222' };
  if (heroes.length && Math.random() < 0.5) { const c = getCharacter(pick(heroes)); return { name: c.name, g, look: heroLook(c), paint, col: b[0] }; }
  return { name: pick(NAMES[g].filter((n) => !taken.includes(n))), g, look: randomLook(g), paint, col: b[0] };
}
