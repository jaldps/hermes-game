// From a design (which piece in each slot, dyed how) to a dressed model.
import * as THREE from 'three';
import { buildGirl, restyle, guardOf } from '../runway/girl.js';
import { OUTFITS } from '../archer/characters/index.js';
import { tailor, shell } from './tailor.js';
import { CUTS, equip } from './garments.js';
import { PIECE, SLOTS } from './pieces.js';
import { fetchFits, sewOn, FLOWS, pictures } from './fit.js';
import { isReal, cast, paint, figureOf, knotOf } from './real.js';
import { adhesive } from './adhesive.js';
import { film } from './film.js';

const KEYS = ['color', 'aPbr', 'aFx', 'aOut'], lin = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
/** Load what a design needs before dress() is called. */
const whole = (own) => { const fits = (s) => PIECE[own[s]?.id]?.slot === s; if (own.set && !fits('set')) { if (PIECE[own.set.id]?.slot === 'bottom' && !own.bottom) own.bottom = own.set; delete own.set; } if (!own.set) { if (!fits('top')) own.top = { id: 'bra' }; if (!fits('bottom')) own.bottom = { id: 'briefs' }; } };   // a look with a missing piece, or one in the wrong place, is never left undressed
export const need = (d) => (whole(d.wear), Promise.all([isReal(d.hero) ? cast(d.hero, d.model) : 0, needWear(d.wear)]));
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
/** Sleeves under the sleeves of a coat are drawn in towards the arm, so that they do not come through. */
function underSleeve(coat, tops, J) {
  const share = (g, v, a, b) => { const i = g.attributes.skinIndex.array, w = g.attributes.skinWeight.array; let s = 0; for (let e = 0; e < 4; e++) if (i[v * 4 + e] >= a && i[v * 4 + e] < b) s += w[v * 4 + e]; return s; }, reach = [0, 0], far = (x) => Math.abs(x) > 0;
  for (const g of coat) { const p = g.attributes.position.array; for (let v = 0; v < p.length / 3; v++) if (far(p[v * 3]) && share(g, v, 6, 12) > 0.6) { const s = p[v * 3] > 0 ? 0 : 1; reach[s] = Math.max(reach[s], Math.abs(p[v * 3])); } }
  if (Math.min(...reach) < Math.abs(J.foreArmL[0])) return; const q = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
  for (const g of tops) { const p = g.attributes.position.array; for (let v = 0; v < p.length / 3; v++) { const s = share(g, v, 6, 12); if (s < 0.3) continue; q.fromArray(p, v * 3); const k = q.x > 0 ? 'L' : 'R'; if (Math.abs(q.x) > reach[k === 'L' ? 0 : 1]) continue; const low = Math.abs(q.x) > Math.abs(J['foreArm' + k][0]); a.fromArray(J[(low ? 'foreArm' : 'upperArm') + k]); b.fromArray(J[(low ? 'hand' : 'foreArm') + k]).sub(a); a.addScaledVector(b, Math.max(0, Math.min(1, q.clone().sub(a).dot(b) / b.lengthSq()))); q.sub(a).multiplyScalar(1 - 0.28 * Math.min(1, (s - 0.3) / 0.5)).add(a); q.toArray(p, v * 3); } g.attributes.position.needsUpdate = true; }
}
/** A top that hangs over the skirt or trousers lies on them everywhere: where they would cut through, it is eased outwards, with its own length and shape kept. */
function hangOver(tops, lows) {
  const A = 72, DY = 0.012, seen = new Map(), key = (x, y, z) => Math.floor(((Math.atan2(x, z) / 6.28319 + 1) % 1) * A) + Math.round(y / DY) * A, arm = (g, v) => { const a = g.attributes.skinIndex.array, w = g.attributes.skinWeight.array; let s = 0; for (let e = 0; e < 4; e++) if (a[v * 4 + e] > 5 && a[v * 4 + e] < 12) s += w[v * 4 + e]; return s; };
  const put = (x, y, z) => { const k = key(x, y, z), r = Math.hypot(x, z); if (r > (seen.get(k) ?? 0)) seen.set(k, r); };
  for (const g of lows) { const p = g.attributes.position.array, q = g.index?.array, n = q ? q.length : p.length / 3; for (let t = 0; t < n; t += 3) { const v = [0, 1, 2].map((e) => (q ? q[t + e] : t + e) * 3); if (arm(g, v[0] / 3) > 0.4) continue; const m = Math.max(1, Math.ceil(Math.max(...[0, 1, 2].map((e) => Math.hypot(p[v[e]] - p[v[(e + 1) % 3]], p[v[e] + 1] - p[v[(e + 1) % 3] + 1], p[v[e] + 2] - p[v[(e + 1) % 3] + 2]))) / 0.008)); for (let i = 0; i <= m; i++) for (let j = 0; j <= m - i; j++) { const a = i / m, b = j / m, c = 1 - a - b; put(...[0, 1, 2].map((e) => p[v[0] + e] * a + p[v[1] + e] * b + p[v[2] + e] * c)); } } }
  if (!seen.size) return; const push = new Map();
  for (const g of tops) { const p = g.attributes.position.array; for (let v = 0; v < p.length / 3; v++) { if (arm(g, v) > 0.4) continue; const x = p[v * 3], y = p[v * 3 + 1], z = p[v * 3 + 2], k = key(x, y, z), R = seen.get(k); if (!R) continue; const d = R + 0.005 - Math.hypot(x, z); if (d > 0 && d < 0.09) push.set(k, Math.max(push.get(k) ?? 0, d)); } }
  if (!push.size) return; const near = (a, r) => { let m = 0; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) m = Math.max(m, push.get((((a + i) % A) + A) % A + (r + j) * A) ?? 0); return m; }, wide = new Map(), at = (a, r) => { const k = (((a % A) + A) % A) + r * A; let v = wide.get(k); if (v === undefined) { v = near(((a % A) + A) % A, r); wide.set(k, v); } return v; };
  for (const g of tops) { const p = g.attributes.position.array; for (let v = 0; v < p.length / 3; v++) { const ease = Math.max(0, 1 - arm(g, v) / 0.4); if (!ease) continue;   /* it fades out towards the sleeve, or the seam tears */ const x = p[v * 3], y = p[v * 3 + 1], z = p[v * 3 + 2], u = (((Math.atan2(x, z) / 6.28319 + 1) % 1) * A) - 0.5, w = y / DY, a = Math.floor(u), r = Math.floor(w), l = Math.hypot(x, z) || 1; let s = 0, t = 0; for (let i = -1; i <= 2; i++) for (let j = -1; j <= 2; j++) { const q = Math.max(0, 1.8 - Math.abs(u - a - i)) * Math.max(0, 1.8 - Math.abs(w - r - j)); s += q * at(a + i, r + j); t += q; } s *= ease / t; if (s < 1e-4) continue; p[v * 3] += x / l * s; p[v * 3 + 2] += z / l * s; } g.attributes.position.needsUpdate = true; }
}
/** The order things go on: hose first, coats and hats last. */
const ORDER = ['legs', 'bottom', 'top', 'set', 'waist', 'hands', 'outer', 'bag', 'neck', 'head'];
export function dress(d) {
  whole(d.wear);
  let rigParts, J0, B0; const dyes = {}, w = d.wear, base = w.set && PIECE[w.set.id]?.archive ? archiveOf(d.hero, PIECE[w.set.id].archive) : null, id = `${d.hero}_flife`;
  OUTFITS[id] = {
    id, char: d.hero, name: 'Design', type: 'design', round: !base, fits: base?.fits, hair: base?.hair, bow: base?.bow, colors: { ...(base?.colors ?? {}), ...(w.shoes?.c != null ? { boots: w.shoes.c, sole: w.shoes.c, heel: undefined } : base ? {} : { boots: 0x17171c }), ...(base ? {} : { barefoot: 0, lowShoe: 1 }) },
    build(ctx) {
      rigParts = ctx.rig.parts; J0 = ctx.real.J; B0 = ctx.B; const k = equip(tailor(ctx), ctx, shell), guard = guardOf(ctx.real ? ctx.B : null, ctx.real.J), skin = lin(ctx.C.skin);
      const LOW = ['pleatmini', 'polkaskirt', 'asymskirt', 'miniskirt', 'jeanskirt', 'skater', 'denimshorts', 'lowshorts'].includes(w.bottom?.id); k.tuck = !w.set && (LOW || ['pleat', 'tulle', 'maxi', 'wide', 'bodymini'].concat(w.waist ? ['slim', 'leggings'] : []).includes(w.bottom?.id)); k.tuckHem = LOW ? 0.02 : 0.095; k.cinch = !!w.waist;
      for (const s of ORDER) {
        if (!w[s] || (w.set && (s === 'top' || s === 'bottom'))) continue; const p = PIECE[w[s].id], at = ctx.rig.parts.length; if (!p || p.adhesive) continue;
        if (p.band) { ctx.skirtBrief(); continue; }
        if (p.archive) base.build(ctx); else if (p.fit) { for (const [f, o] of p.fit) sewOn(ctx, d.hero, f, { rough: 0.8, ...o }); if (p.fit.some(([f]) => FLOWS.has(f))) k.briefs(p.color, -0.03);   /* small opaque knickers, as with the other skirts */  if (p.also) CUTS[p.also]?.(k, p.color, ctx); } else CUTS[p.cut]?.(k, p.color, ctx); const parts = ctx.rig.parts.slice(at).filter(g => !g.userData.brief); if (!p.solid && s !== 'shoes' && w[s].a < 1) for (const q of parts) q.userData.slotOpacity = w[s].a;
        for (const q of parts) q.userData.raw = Object.fromEntries(KEYS.map((n) => [n, q.attributes[n].array.slice()])); dyes[s] = (v) => { for (const q of parts) for (const n of KEYS) { q.attributes[n].array.set(q.userData.raw[n]); delete q.userData[n]; } dye(parts, { c: v.c, m: v.m || (p.archive || p.solid ? 0 : p.m) }, guard, skin, !!p.archive, p.solid); return parts; }; dyes[s].parts = parts; dyes[s](w[s]);
      }
      if (!w.set && dyes.top && dyes.bottom && PIECE[w.top.id].fit && !PIECE[w.top.id].archive) hangOver(dyes.top.parts, dyes.bottom.parts);
      if (dyes.outer && !PIECE[w.outer.id].fit) { underSleeve(dyes.outer.parts, ['top', 'set'].flatMap((s) => dyes[s]?.parts ?? []), J0); hangOver(dyes.outer.parts, ['bottom', 'top', 'set'].flatMap((s) => dyes[s]?.parts ?? [])); }   // and a coat lies on all of it
    },
  };
  const g = buildGirl({ hero: d.hero, fixedTop: d.fixedTop, topPiece: w.set?.id?.replace(/^a_/, '') ?? w.top?.id, shape: { ...(isReal(d.hero) ? figureOf(d.hero) : {}), ...(d.shape ?? {}) }, outfit: id, hair: d.hair ?? 'own', colors: d.colors ?? {}, gloss: 0.15, shine: 0.1, smile: d.smile ?? 0.35, bow: false, edits: {} }); g.repaint = null; g.wears = Object.values(w).map((q) => q?.id).filter(Boolean);
  pictures(g, rigParts, B0, J0, paint(d.hero)); if (isReal(d.hero)) film(g, knotOf(d.hero)); const tones = () => { for (const s in dyes) for (const q of dyes[s].parts) if (q.userData.fit) g.tone(q, w[s]?.c != null); }; tones();
  const patch = !w.set && PIECE[w.top?.id]?.adhesive;
  if (patch) adhesive(g, patch, g.look.shape);
  /** New colour or fabric for one piece without cutting everything again. */
  g.redye = (slot, v) => { if (!dyes[slot] || v.a < 1) return false; const parts = dyes[slot](v); for (const q of parts) if (q.userData.fit) g.tone(q, v.c != null); for (const q of parts) { const [veil, o] = q.userData.at, G = (veil ? g.veil : g.mesh).geometry; for (const k of ['color', 'aPbr', 'aFx']) { const a = G.attributes[k]; a.array.set(q.attributes[k].array, o * a.itemSize); a.needsUpdate = true; } } return true; };
  return g;
}
