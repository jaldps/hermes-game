// Everybody who can walk: Bowbrawl's three heroines and the realistic women of Brawl Girls Fashion Life (same mesh, so clothes, poses and figure sliders are shared).
import { MODELS, buildGirl, ownShape, minOf } from './girl.js';
import { WOMEN, isReal, cast, paint, figureOf, knotOf } from '../fashionlife/real.js';
import { pictures } from '../fashionlife/fit.js';
import { film } from '../fashionlife/film.js';

export { isReal };
export const REAL = WOMEN.map((w) => ({ id: w.id, name: w.name, title: w.title, palette: { skin: w.look.lipC, hair: w.look.hair }, real: true }));
export const ALL = [...MODELS, ...REAL];
/** Her figure when no slider was moved, and the lowest value of a slider. */
export const ownFigure = (id) => (isReal(id) ? figureOf(id) : ownShape(id));
export const lowest = (id, k) => (isReal(id) ? 0 : minOf(id, k));
/** Build the model of a look; a realistic woman's face, skin and hair are fetched first. */
export async function make(l) {
  if (!isReal(l.hero)) return buildGirl(l);
  await cast(l.hero, l.model); const { bow, bowTrim } = l.colors ?? {}, g = buildGirl({ ...l, hair: 'own', colors: { bow, bowTrim }, shape: { ...figureOf(l.hero), ...l.shape } });
  pictures(g, g.parts, g.B, g.J, paint(l.hero)); film(g, knotOf(l.hero)); g.real = true; g.root.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return g;
}
