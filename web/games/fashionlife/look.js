// From a design (which piece in each slot, dyed how) to a dressed model.
import * as THREE from 'three';
import { buildGirl, restyle, guardOf } from '../runway/girl.js';
import { OUTFITS } from '../archer/characters/index.js';
import { tailor, shell } from './tailor.js';
import { CUTS, equip } from './garments.js';
import { PIECE, SLOTS } from './pieces.js';
import { fetchFits, sewOn, FLOWS, pictures } from './fit.js';
import { isReal, cast, paint, figureOf, knotOf } from './real.js';
import { film } from './film.js';

const KEYS = ['color', 'aPbr', 'aFx', 'aOut'], lin = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
/** Load what a design needs before dress() is called. */
export const need = (d) => Promise.all([isReal(d.hero) ? cast(d.hero, d.model) : 0, needWear(d.wear)]);
const needWear = (wear) => fetchFits([...new Set(Object.entries(wear).flatMap(([s, w]) => (wear.set && (s === 'top' || s === 'bottom') ? [] : (PIECE[w?.id]?.fit ?? []).map((f) => f[0]))))]);
/** Dye the parts one piece is made of; metal and accents keep their colour, unless the whole piece is metal (solid). */
function dye(parts, e, guard, skin, old, solid) {
  parts = parts.filter((g) => !g.userData.accent && (solid || g.userData.tag.metal < 0.5)); if (!parts.length || (e.c == null && !e.m)) return; let r = 0, g = 0, b = 0, n = 0;
  for (const p of parts) { const a = p.attributes.color.array; for (let i = 0; i < a.length; i += 3) { r += a[i]; g += a[i + 1]; b += a[i + 2]; } n += a.length / 3; }
  const print = e.m > 10 ? e.m : 0; restyle({ parts, zone: 'Top', hex: new THREE.Color(r / n, g / n, b / n).getHex(), sheer: false }, print ? { ...e, m: 1 } : e, old ? guard : () => 0, skin, old && e.c != null);
  if (!old && e.c != null) for (const p of parts) { const a = p.attributes.color.array, q = Math.sqrt; for (let i = 0; i < a.length; i += 3) { const k = Math.min(1, Math.max(0, (0.16 - Math.hypot(q(a[i]) - q(skin[0]), q(a[i + 1]) - q(skin[1]), q(a[i + 2]) - q(skin[2]))) / 0.08)) * 0.55; if (k) for (let j = 0; j < 3; j++) a[i + j] *= 1 - k; } }   // cloth always reads as cloth, never as skin
  if (print) for (const p of parts) if (!p.userData.sheer) { const f = p.attributes.aFx.array; for (let i = 0; i < f.length; i += 2) f[i] = 10 + print; }
  for (const p of parts) for (const k of ['color', 'aPbr', 'aFx', 'aOut']) p.userData[k] = p.attributes[k].array.slice();
}
/** Every outfit of Brawl Girls Modeling fits everybody: her own cut if she has one, otherwise the cut it was first made with. */
const archiveOf = (hero, id) => (id.startsWith('*_') ? OUTFITS[hero + id.slice(1)] ?? OUTFITS['vela' + id.slice(1)] : OUTFITS[id]);
/** The order things go on: hose first, coats and hats last. */
const ORDER = ['legs', 'bottom', 'top', 'set', 'waist', 'hands', 'outer', 'bag', 'neck', 'head'];
export function dress(d) {
  const own = d.wear; const fits = (s) => PIECE[own[s]?.id]?.slot === s; if (own.set && !fits('set')) { if (PIECE[own.set.id]?.slot === 'bottom' && !own.bottom) own.bottom = own.set; delete own.set; } if (!own.set) { if (!fits('top')) own.top = { id: 'tee' }; if (!fits('bottom')) own.bottom = { id: 'slim' }; }   // a look with a missing piece, or one in the wrong place, is never left undressed
  let rigParts, J0, B0; const dyes = {}, w = d.wear, base = w.set && PIECE[w.set.id]?.archive ? archiveOf(d.hero, PIECE[w.set.id].archive) : null, id = `${d.hero}_flife`;
  OUTFITS[id] = {
    id, char: d.hero, name: 'Design', type: 'design', fits: base?.fits, hair: base?.hair, bow: base?.bow, colors: { ...(base?.colors ?? {}), ...(w.shoes?.c != null ? { boots: w.shoes.c, sole: w.shoes.c, heel: undefined } : base ? {} : { boots: 0x17171c }), ...(base ? {} : { barefoot: 0, lowShoe: 1 }) },
    build(ctx) {
      rigParts = ctx.rig.parts; J0 = ctx.real.J; B0 = ctx.B; const k = equip(tailor(ctx), ctx, shell), guard = guardOf(ctx.real ? ctx.B : null, ctx.real.J), skin = lin(ctx.C.skin);
      const LOW = ['pleatmini', 'polkaskirt', 'asymskirt', 'miniskirt', 'jeanskirt', 'skater', 'denimshorts', 'lowshorts'].includes(w.bottom?.id); k.tuck = !w.set && (LOW || ['pleat', 'tulle', 'maxi', 'wide', 'bodymini'].concat(w.waist ? ['slim', 'leggings'] : []).includes(w.bottom?.id)); k.tuckHem = LOW ? 0.02 : 0.095; k.cinch = !!w.waist;
      for (const s of ORDER) {
        if (!w[s] || (w.set && (s === 'top' || s === 'bottom'))) continue; const p = PIECE[w[s].id], at = ctx.rig.parts.length; if (!p) continue;
        if (p.archive) base.build(ctx); else if (p.fit) { for (const [f, o] of p.fit) sewOn(ctx, d.hero, f, { rough: 0.8, ...o }); if (p.fit.some(([f]) => FLOWS.has(f))) k.briefs(p.color, -0.03);   /* small opaque knickers, as with the other skirts */  if (p.also) CUTS[p.also]?.(k, p.color, ctx); } else CUTS[p.cut]?.(k, p.color, ctx); const parts = ctx.rig.parts.slice(at); for (const q of parts) q.userData.raw = Object.fromEntries(KEYS.map((n) => [n, q.attributes[n].array.slice()])); dyes[s] = (v) => { for (const q of parts) for (const n of KEYS) { q.attributes[n].array.set(q.userData.raw[n]); delete q.userData[n]; } dye(parts, { c: v.c, m: v.m || (p.archive || p.solid ? 0 : p.m) }, guard, skin, !!p.archive, p.solid); return parts; }; dyes[s].parts = parts; dyes[s](w[s]);
      }
    },
  };
  const g = buildGirl({ hero: d.hero, shape: { ...(isReal(d.hero) ? figureOf(d.hero) : {}), ...(d.shape ?? {}) }, outfit: id, hair: d.hair ?? 'own', colors: d.colors ?? {}, gloss: 0.15, shine: 0.1, smile: d.smile ?? 0.35, bow: false, edits: {} }); g.repaint = null;
  pictures(g, rigParts, B0, J0, paint(d.hero)); if (isReal(d.hero)) film(g, knotOf(d.hero)); const tones = () => { for (const s in dyes) for (const q of dyes[s].parts) if (q.userData.fit) g.tone(q, w[s]?.c != null); }; tones();
  /** New colour or fabric for one piece without cutting everything again. */
  g.redye = (slot, v) => { if (!dyes[slot]) return false; const parts = dyes[slot](v); for (const q of parts) if (q.userData.fit) g.tone(q, v.c != null); for (const q of parts) { const [veil, o] = q.userData.at, G = (veil ? g.veil : g.mesh).geometry; for (const k of ['color', 'aPbr', 'aFx']) { const a = G.attributes[k]; a.array.set(q.attributes[k].array, o * a.itemSize); a.needsUpdate = true; } } return true; };
  return g;
}
