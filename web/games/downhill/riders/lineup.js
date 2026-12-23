// Who else is at the start line: Bowbrawl's own characters, and riders made up on the spot in the same style with random clothes.
import { getCharacter } from '../../archer/characters/index.js';
import { WARDROBE, SETS } from './wardrobe.js';
import { SLIDERS } from './body.js';
import { HAIR, HAIR_COLORS, SKINS } from './hair.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)], rr = (a, b) => a + (b - a) * Math.random();
const NAMES = { f: ['Mila', 'Rita', 'Bianca', 'Zoe', 'Carmen', 'Lexi', 'Paloma', 'Ivy', 'Jade', 'Nadia', 'Roxy', 'Selene'], m: ['Kai', 'Jonas', 'Dante', 'Rafa', 'Leo', 'Axel', 'Bruno', 'Milo', 'Theo', 'Marco'] };
const BIKES = [['#1aa894', '#ffffff', '#222222'], ['#ffd12a', '#222222', '#222222'], ['#3b6cff', '#ffffff', '#dddddd'], ['#f2f2f2', '#ff3d6e', '#ff3d6e'], ['#8a4dff', '#f2c230', '#f2c230'], ['#ff7a1a', '#1a1a1a', '#e8e8e8'], ['#26282c', '#9be81e', '#9be81e']];
const HEROES = ['vela', 'nyx', 'sahra', 'brock', 'kaito', 'bjorn'];

export function randomLook(g) {
  const body = {}; for (const [k] of SLIDERS[g]) body[k] = +rr(g === 'f' ? 0.55 : 0.3, 1.3).toFixed(2);
  const look = { g, body, face: Math.floor(rr(0, 3)), skin: Math.floor(rr(0, SKINS.length)), hair: Math.floor(rr(0, HAIR[g].length)), color: Math.floor(rr(0, HAIR_COLORS.length)), set: null };
  const W = WARDROBE[g], kind = Math.random() < 0.45 ? 'sport' : g === 'f' ? 'daring' : 'special', of = (l) => pick(Math.random() < 0.8 ? l.filter((p) => p.kind === kind) : l).id;
  look.top = of(W.top); look.bottom = of(W.bottom); look.shoes = of(W.shoes); if (Math.random() < 0.25) look.set = pick(SETS[g]).id; return look;
}
/** One rival that is not in `taken` (names already on the grid). */
export function randomRival(taken = [], women = 0, men = 0) {
  const g = women > men ? 'm' : men > women ? 'f' : Math.random() < 0.5 ? 'f' : 'm', heroes = HEROES.filter((h) => { const c = getCharacter(h); return c.gender === g && !taken.includes(c.name); });
  const b = pick(BIKES), paint = { frame: b[0], acc: b[1], fork: b[2], rim: '#222222' };
  if (heroes.length && Math.random() < 0.5) { const c = getCharacter(pick(heroes)); return { name: c.name, g, look: { hero: c.id, g, set: pick(c.outfits) }, paint, col: b[0] }; }
  return { name: pick(NAMES[g].filter((n) => !taken.includes(n))), g, look: randomLook(g), paint, col: b[0] };
}
