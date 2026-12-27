// Everybody who can walk: Bowbrawl's three heroines and the realistic women of Brawl Girls Fashion Life (same mesh, so clothes, poses and figure sliders are shared).
import { MODELS, buildGirl, ownShape, minOf, addOutfit } from './girl.js';
import { WOMEN, isReal, cast, paint, figureOf, knotOf } from '../fashionlife/real.js';
import { pictures, fetchFits, sewOn } from '../fashionlife/fit.js';
import { PIECE } from '../fashionlife/pieces.js';
import { need, dress } from '../fashionlife/look.js';
import { speaking } from '../fashionlife/story/people.js';
import { film } from '../fashionlife/film.js';

export { isReal };
export const REAL = WOMEN.map((w) => ({ id: w.id, name: w.name, title: w.title, palette: { skin: w.look.lipC, hair: w.look.hair }, real: true }));
export const ALL = [...MODELS, ...REAL];
/** Her figure when no slider was moved, and the lowest value of a slider. */
export const ownFigure = (id) => (isReal(id) ? figureOf(id) : ownShape(id));
export const lowest = (id, k) => (isReal(id) ? 0 : minOf(id, k));
// The dresses made from finished models (see fashionlife/CREDITS.md); their pictures are fetched when somebody wears them.
const SEWN = {};
for (const [id, more, sw] of [['lacelace', [], [0x232323, 0x8a8680]], ['jessy', [], [0x17171b, 0x3a3a42]], ['netdress', [], [0x0d0d10, 0x8c1030]], ['nurse', [['nursehat', { lift: 1.2 }]], [0xf6f2f0, 0xd8241c]]]) {
  const p = PIECE[id], fit = [...p.fit, ...more]; SEWN[id] = fit.map((f) => f[0]);
  addOutfit({ id, name: p.n, sw, colors: { top: sw[0], boots: id === 'nurse' ? 0xf2f0ee : 0x17171c, sole: id === 'nurse' ? 0xf2f0ee : 0x17171c, barefoot: 0, lowShoe: 1 }, build(ctx) { for (const [f, o] of fit) sewOn(ctx, ctx.def.id, f, { rough: 0.8, ...o }); } });
}
/** Build the model of a look; a realistic woman's face, skin and hair are fetched first. */
export async function make(l) {
  const g = await build(l);
  speaking(g, true);
  g.belly.value = l.pregnant ? 1 : 0;
  return g;
}
async function build(l) {
  if (l.wear) {
    const design = { ...l, wear: structuredClone(l.wear) };
    if (!design.wear.set) {
      design.wear.top ??= { id: 'bra' };
      design.wear.bottom ??= { id: 'briefs' };
    }
    design.wear.shoes ??= { id: 'heels' };
    if (isReal(l.hero)) { design.hair = 'own'; design.colors = {}; }
    await need(design);
    const g = dress(design);
    g.look = l;
    g.real = isReal(l.hero);
    g.gait(l.walk);
    g.armed(l);
    return g;
  }
  const sewn = SEWN[l.outfit?.slice(2)]; if (sewn) await fetchFits(sewn);
  if (!isReal(l.hero)) { const g = buildGirl(l); if (sewn) pictures(g, g.parts, g.B, g.J, null); return g; }
  await cast(l.hero, l.model); const { bow, bowTrim } = l.colors ?? {}, g = buildGirl({ ...l, hair: 'own', colors: { bow, bowTrim }, shape: { ...figureOf(l.hero), ...l.shape } });
  pictures(g, g.parts, g.B, g.J, paint(l.hero)); film(g, knotOf(l.hero)); g.real = true; g.root.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return g;
}
