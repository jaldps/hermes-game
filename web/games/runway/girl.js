// One model: a Bowbrawl heroine with her own figure, hair, make-up and outfit, every piece of which can be recoloured, re-made in
// another material or made translucent. The cloth over the chest and the hips always keeps an opaque lining.
import * as THREE from 'three';
import { RigBuilder, Character, BONES, createCharacterMaterial } from '../archer/characters/rig.js';
import { scalp, bodyOf, realProps, makeRealCtx, buildFootwear, buildSkin, mouthOf } from '../archer/characters/realbody.js';
import { CHARACTERS, OUTFITS, getCharacter } from '../archer/characters/index.js';
import { walkOf, strideOf, solveWalk } from './gaits.js';
import { solveDance } from './dances.js';
import { buildBow } from '../archer/characters/body.js';
import { buildHair, mane, cap, pony } from '../archer/characters/hair.js';
import { hairline, loose, combed, tail as fall, braid, tie } from '../downhill/riders/strands.js';
import { applyShape, growOf, useShapes, ownShape, minOf, maxOf, SLIDERS, SLIDER_MAX } from '../archer/characters/shape.js';
import { topFit, fabricDetail, isFittedTop } from './topfit.js';
import { fabricShader } from './fabric.js';
import { drapery, drape, hang, bends, loosen } from './drape.js';

export { ownShape, minOf, maxOf, SLIDER_MAX };
export const SHAPE = SLIDERS.f;
export const MODELS = CHARACTERS.filter((c) => c.gender === 'f');
/** Every women's outfit; the shared ones (same cut for all three) are listed once. */
const KEYS = new Map();
for (const o of Object.values(OUTFITS)) if (getCharacter(o.char).gender === 'f') { const k = o.id.slice(o.char.length + 1), all = MODELS.every((m) => OUTFITS[`${m.id}_${k}`]?.name === o.name); const id = all ? '*_' + k : o.id; if (!KEYS.has(id)) KEYS.set(id, { id, name: o.name, by: all ? null : getCharacter(o.char).name, sw: [o.colors?.top ?? 0x888888, o.colors?.bottom ?? o.colors?.trim ?? 0x444444] }); }
export const WARDROBE = [...KEYS.values()];
/** Tailored clothes (Fashion Life's fit.js) offered here too, the same cut for everybody: { id, name, sw, colors, build(ctx) }. */
export function addOutfit(o) { for (const m of MODELS) OUTFITS[`${m.id}_${o.id}`] = { type: 'design', price: 0, fits: false, ...o, id: `${m.id}_${o.id}`, char: m.id }; WARDROBE.push({ id: '*_' + o.id, name: o.name, by: null, sw: o.sw, sewn: true }); }
export const outfitOf = (hero, id) => OUTFITS[id.startsWith('*_') ? hero + id.slice(1) : id] ?? (id.startsWith('*_') ? OUTFITS['vela' + id.slice(1)] : null) ?? OUTFITS[hero + '_sequin'] ?? OUTFITS.vela_sequin;

export const HAIR = [
  ['own', 'Signature'], ['vela', 'Big waves'], ['nyx', 'Long fringe'], ['straight', 'Straight'], ['highpony', 'Sleek pony'], ['sahra', 'Wavy pony'], ['gothpony', 'Dark pony'], ['winepony', 'Mid pony'],
  ['bob', 'Bob'], ['lob', 'Long bob'], ['silk', 'Silk'], ['curls', 'Curls'], ['tails', 'Pigtails'], ['braid', 'Braid'], ['goddess', 'Extra long'],
];
const EXTRA = {
  bob: (c) => { hairline(c); loose(c, { len: 0.17, part: 0.12, vol: 0.017, turn: 0.2, amp: 0.004, open: 56, seed: 5, nv: 24 }); },
  lob: (c) => { hairline(c); loose(c, { len: 0.235, part: 0.2, vol: 0.02, wave: 0.009, turns: 40, turn: 0.12, open: 58, seed: 21, nv: 26 }); },
  silk: (c) => { hairline(c); loose(c, { len: 0.6, part: 0, vol: 0.012, behind: 1, amp: 0.0035, clump: 0.018, seed: 8, nv: 34 }); },
  curls: (c) => { hairline(c); loose(c, { len: 0.42, part: 0.18, vol: 0.04, wave: 0.016, turns: 46, behind: 1, amp: 0.008, clump: 0.03, seed: 31, nv: 40 }); },
  tails: (c) => {
    const { H, J } = c.real, hh = H.top - H.cy, sh = J.upperArmL[1]; hairline(c);
    for (const s of [1, -1]) { const p = [s * H.hw * 0.8, H.cy + hh * 0.35, H.cz - H.hd * 0.7]; combed(c, p, s, s > 0 ? 5 : 9); tie(c, [p[0] + s * 0.006, p[1], p[2] - 0.012], 0.021, 0.5, s * 0.3, 0.01); fall(c, [p, [p[0] + s * 0.05, p[1] + 0.02, p[2] - 0.03], [p[0] + s * 0.085, p[1] - 0.1, p[2] - 0.05], [p[0] + s * 0.08, sh + 0.02, -0.1], [p[0] + s * 0.06, sh - 0.22, -0.15]], 0.04, { seed: s > 0 ? 3 : 13, wave: 0.01, turns: 26 }); }
  },
  braid: (c) => {
    const { H, J } = c.real, hh = H.top - H.cy, p = [0, H.cy + hh * 0.45, H.cz - H.hd * 0.98], y = J.upperArmL[1]; hairline(c); combed(c, p);
    const e = braid(c, [p, [0, p[1] - 0.09, p[2] - 0.06], [0, y + 0.03, -0.17], [0, y - 0.2, -0.19], [0, y - 0.42, -0.17]], 0.034, 9); tie(c, e, 0.017, 0, 0, 0.007); fall(c, [e, [e[0], e[1] - 0.04, e[2]], [e[0], e[1] - 0.11, e[2]]], 0.02, { seed: 4, nv: 10 });
  },
  goddess: (c) => { cap(c, c.C.hair, 0.64, 0.018); mane(c, { n: 64, len: 1.3, vol: 0.075, wave: 0.03, open: 60, part: 0.2, fringe: 0, seed: 43, tail: 0.3 }); },
};
export const MATERIALS = [null, 'Cotton', 'Denim', 'Leather', 'Latex', 'Satin', 'Velvet', 'Sequins', 'Metal', 'Lace', 'Knit'];
const PBR = [null, [0.92, 0], [0.88, 0], [0.42, 0.04], [0.1, 0.05], [0.3, 0.22], [0.95, 0], [0.28, 0.75], [0.2, 0.95], [0.7, 0], [0.9, 0]];

const BI = Object.fromEntries(BONES.map((b, i) => [b, i])), sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const ZONE = {}; for (const b of BONES) ZONE[BI[b]] = /head/.test(b) ? 'Head' : /neck/.test(b) ? 'Neck' : /[aA]rm|hand/.test(b) ? 'Arms' : /shin|foot/.test(b) ? 'Legs' : /thigh|hips|root/.test(b) ? 'Bottom' : 'Top';

class PartRig extends RigBuilder {
  constructor(B) { super(B); this.phase = 'outfit'; }
  add(bone, geo, col, o = {}) {   // skirts hung on the hips follow the legs, so they can sit down
    if (this.phase === 'outfit' && bone === 'hips' && !o.bind && !o.local) { geo.computeBoundingBox(); const T = this.J.thighL[1]; if (geo.boundingBox.min.y < T - 0.12) o = { ...o, bind: (x, y) => { const w = Math.min(1, Math.max(0, (T + 0.02 - y) / 0.16)); return ['hips', x >= 0 ? 'thighL' : 'thighR', w * (0.55 + 0.45 * Math.min(1, Math.abs(x) / 0.05))]; } }; }
    return this._tag(super.add(bone, geo, col, o), o);
  }
  addSkinned(d, col, o = {}) { return this._tag(super.addSkinned(d, col, o), o); }
  _tag(g, o) { if (g) g.userData.tag = { phase: this.phase, rough: o.rough ?? 0.62, metal: o.metal ?? 0, sheer: !!o.sheer }; return g; }
}
/** 1 where the cloth must stay opaque: over the chest and around the hips. */
export function guardOf(B, J, hasBrief = false) {
  const yb = J.hips[1] + 0.35, T = J.thighL[1];
  return (x, y, z, arm = 0) => (1 - sm(0.35, 0.7, arm)) * Math.max(z > -0.02 ? 1 - sm(1, 1.18, Math.hypot((Math.abs(x) - 0.12) / 0.17, (y - yb) / (y > yb ? 0.13 : 0.205))) : 0, hasBrief ? 0 : sm(T - 0.24, T - 0.19, y) * (1 - sm(T + 0.03, T + 0.08, y)));
}
const ARM = new Set([6, 7, 8, 9, 10, 11]), armOf = (g, i) => { const b = g.attributes.skinIndex.array, w = g.attributes.skinWeight.array; let s = 0; for (let k = i * 4; k < i * 4 + 4; k++) if (ARM.has(b[k])) s += w[k]; return s; };
const lum = (r, g, b) => r * 0.3 + g * 0.6 + b * 0.1;
/** Sort the finished parts into pieces the player can edit. */
function piecesOf(parts) {
  const map = new Map();
  for (const g of parts) {
    const t = g.userData.tag; if (g.userData.brief || t.phase !== 'outfit' && t.phase !== 'shoes') continue;
    const n = g.attributes.position.count, c = g.attributes.color.array, si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array, y = g.attributes.position.array, W = {}; let r = 0, gg = 0, b = 0, ym = 0;
    for (let i = 0; i < n; i++) { r += c[i * 3]; gg += c[i * 3 + 1]; b += c[i * 3 + 2]; ym += y[i * 3 + 1]; for (let k = 0; k < 4; k++) if (sw[i * 4 + k]) { const z = ZONE[si[i * 4 + k]]; W[z] = (W[z] ?? 0) + sw[i * 4 + k]; } }
    r /= n; gg /= n; b /= n; let zone = t.phase === 'shoes' ? 'Shoes' : Object.entries(W).sort((p, q) => q[1] - p[1])[0][0]; if (t.metal > 0.5 && n < 2500) zone = 'Metal';
    const s = new THREE.Color(r, gg, b), hex = s.getHex(), q = [16, 8, 0].map((k) => Math.round(((hex >> k) & 255) / 42)).join(''), key = `${zone}.${q}${t.sheer ? 's' : ''}${g.userData.slotOpacity == null ? '' : '@'+g.userData.slotOpacity}`;
    if (!map.has(key)) map.set(key, { key, zone, hex, parts: [], sheer: t.sheer, verts: 0 }); const p = map.get(key); p.parts.push(g); p.verts += n;
  }
  const order = ['Top', 'Bottom', 'Arms', 'Legs', 'Shoes', 'Neck', 'Head', 'Metal'], list = [...map.values()].sort((a, b) => order.indexOf(a.zone) - order.indexOf(b.zone) || b.verts - a.verts), seen = {};
  for (const p of list) { seen[p.zone] = (seen[p.zone] ?? 0) + 1; p.name = seen[p.zone] > 1 ? `${p.zone} ${seen[p.zone]}` : p.zone; } return list;
}
/** Cloth over the chest and the hips must read as cloth: never the tone of the skin it lies on. */
function clearOf(skin, c, i, w) {
  const q = Math.sqrt, d = Math.hypot(q(c[i]) - q(skin[0]), q(c[i + 1]) - q(skin[1]), q(c[i + 2]) - q(skin[2])); if (d > 0.3) return; const k = w * sm(0.3, 0.19, d) * 0.62, dark = lum(...skin) < 0.03;
  for (let e = 0; e < 3; e++) c[i + e] = dark ? c[i + e] + 0.16 * k : c[i + e] * (1 - k);
}
const deep = (c, k) => c.setRGB(c.r ** k, c.g ** k, c.b ** k, THREE.LinearSRGBColorSpace);   // under the stage lights a deeper tone reads like the swatch
const isSee = (e) => e.a != null && e.a < 1, editsOf = (look) => { const E = look.edits?.[look.outfit] ?? {}; return (p) => ({ a:p.parts[0].userData.slotOpacity, ...(E.all ?? {}), ...(E[p.key] ?? {}) }); };
/** Paint a piece from its own colours again; `tone`: her skin was changed, so untouched cloth is checked too. */
export function restyle(p, e, guard, skin, tone) {
  const see = isSee(e), m = e.m ? PBR[e.m] : null, tgt = e.c != null ? deep(new THREE.Color(e.c), 1.4) : null, avg = new THREE.Color(p.hex), L = lum(avg.r, avg.g, avg.b) + 0.03;
  for (const g of p.parts) for (const k of ['color', 'aPbr', 'aFx', 'aOut']) { const a = g.attributes[k].array; g.userData[k] ??= a.slice(); a.set(g.userData[k]); }
  if (!tgt && !m && !see && !tone) return;
  for (const g of p.parts) {
    const n = g.attributes.position.count, pos = g.attributes.position.array, c = g.attributes.color.array, q = g.attributes.aPbr.array, fx = g.attributes.aFx.array, arms = p.zone === 'Arms';
    for (let i = 0; i < n; i++) {
      if (tgt) { const k = Math.min(1.7, Math.max(0.2, (lum(c[i * 3], c[i * 3 + 1], c[i * 3 + 2]) + 0.03) / L)); c[i * 3] = Math.min(1, tgt.r * k); c[i * 3 + 1] = Math.min(1, tgt.g * k); c[i * 3 + 2] = Math.min(1, tgt.b * k); }
      if ((tgt || tone) && !arms) { const w = guard(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2], armOf(g, i)); if (w > 0.05) clearOf(skin, c, i * 3, w); }
      if (m) { q[i * 3] = m[0]; q[i * 3 + 1] = m[1]; }
      if (see || (m && !p.sheer)) { fx[i * 2] = 10 + (e.m ?? 0); fx[i * 2 + 1] = see ? Math.max(e.a, arms ? 0 : guard(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2], armOf(g, i))) : 1; if (see) q[i * 3 + 2] = 0; }
    }
    if (see) { g.userData.sheer = true; g.attributes.aOut.array.fill(0); }
  }
}
/** Skin that was left out under a piece comes back where the piece became see-through. */
function uncover(ctx, pieces, edits, guard) {
  const see = pieces.filter((p) => isSee(edits(p))); if (!see.length) return; const P = ctx.real.P, keep = new Uint8Array(ctx.covered.length);
  for (const p of pieces) if (!see.includes(p) && !p.sheer) for (const g of p.parts) for (const l of g.userData.src ?? []) for (const [v] of l) keep[v] = 1;
  for (const p of see) for (const g of p.parts) { g.computeBoundingBox(); const b = g.boundingBox.clone().expandByScalar(0.03); for (let v = 0; v < keep.length; v++) { if (!ctx.covered[v] || keep[v]) continue; const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2]; if (guard(x, y, z, scalp.armW[v]) < 0.98 && x > b.min.x && x < b.max.x && y > b.min.y && y < b.max.y && z > b.min.z && z < b.max.z) ctx.covered[v] = 0; } }
}

/** Waist and waistband belong to the hips: the thighs take over only below them and the spine only above, or sitting down would drag skin and cloth along. */
function firmHips(parts, J) {
  for (const g of parts) {
    const p = g.userData.tag.phase; if (p !== 'skin' && p !== 'outfit') continue; const y = g.attributes.position.array, si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array, H = J.hips[1];
    for (let i = 0; i < y.length / 3; i++) {
      const h = y[i * 3 + 1] - H; if (h < -0.16 || h > 0.16) continue; const o = sm(0.08, 0.17, Math.abs(y[i * 3])), f = 1 - sm(-0.1 - 0.03 * o, 0.04 + 0.08 * o, h), b = sm(-0.01, 0.1, h); let m = 0, to = -1, low = -1;
      for (let k = i * 4; k < i * 4 + 4; k++) { if (sw[k] && si[k] >= 12) { m += sw[k] * (1 - f); sw[k] *= f; } else if (sw[k] && si[k] === 2) { m += sw[k] * (1 - b); sw[k] *= b; } if (si[k] === 1 && sw[k]) to = k; if (low < 0 || sw[k] < sw[low]) low = k; }
      if (!m) continue; if (to < 0) { to = low; m += sw[to]; sw[to] = 0; si[to] = 1; } sw[to] += m;
    }
  }
}
/** look: { hero, shape, outfit, hair, colors: { skin, hair, hair2, eyes, lips, shadow, brow, bow, bowTrim }, gloss, bow, smile, edits: { outfitId: { all, pieceKey: { c, m, a } } } } */
export function buildGirl(look) {
  const def = getCharacter(look.hero), outfit = outfitOf(look.hero, look.outfit), hair = outfit.hair, K = Object.fromEntries(Object.entries(look.colors ?? {}).filter(([, v]) => v != null));
  useShapes({ [def.id]: look.shape ?? {} });
  const colors = { ...def.palette, ...(outfit.colors ?? {}), ...(look.hair === 'own' ? hair?.colors ?? {} : {}) }, lin = (h) => { const c = deep(new THREE.Color(h), 1.35); return c.convertLinearToSRGB().getHex(); };   // the shared builder darkens colours: a picked one should look like its swatch
  for (const k of ['hair', 'hair2', 'skin']) if (K[k] != null) colors[k] = lin(K[k]); for (const k of ['eyes', 'lips', 'shadow', 'brow']) if (K[k] != null) colors[k] = K[k];
  if (K.hair != null) { colors.hair2 = K.hair2 != null ? colors.hair2 : colors.hair; colors.brow = K.brow ?? new THREE.Color(K.hair).multiplyScalar(0.45).getHex(); colors.streak = 0; }
  if (def.real) for (const k of ['skin', 'hair', 'hair2', 'eyes', 'lips', 'brow', 'shadow']) colors[k] = def.palette[k];   // her face is her own, whatever outfit she wears
  colors.platform = Math.max(colors.platform ?? 0, 0.085); const B = realProps(def), rig = new PartRig(B); B.lift = colors.platform;
  const ctx = makeRealCtx(rig, def, colors); ctx.track = 'all'; ctx.grow = outfit.fits ? growOf(def.id) : 0;
  const shape = { ...ownShape(def.id), ...look.shape };
  ctx.fittedTop = isFittedTop(look);
  topFit(ctx, shape, look.fixedTop ? growOf(def.id) : 0);
  outfit.build(ctx); rig.phase = 'shoes'; buildFootwear(ctx);
  const pieces = piecesOf(rig.parts), edits = editsOf(look), J = ctx.real.J, guard = guardOf(B, J, rig.parts.some(p=>p.userData.brief==='satin')); uncover(ctx, pieces, edits, guard);
  rig.phase = 'hair'; const st = look.hair === 'own' ? hair?.style ?? def.id : look.hair; if (def.mane) def.mane(ctx); else if (EXTRA[st]) EXTRA[st](ctx); else buildHair(ctx, st);
  // legs under a loose skirt are kept: they are needed when the cloth falls another way (drape.js)
  const loose = new Map(), cellOf = (x, y, z) => `${Math.floor(x / 0.02)}|${Math.floor(y / 0.02)}|${Math.floor(z / 0.02)}`; if (ctx.loose) { const P = ctx.real.P, T = J.thighL[1] - 0.03; ctx.loose.forEach((on, i) => { if (!on || P[i * 3 + 1] > T) return; ctx.covered[i] = 0; const k = cellOf(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]), l = loose.get(k); if (l) l.push(i); else loose.set(k, [i]); }); }
  rig.phase = 'skin'; (def.skin ?? buildSkin)(ctx); if (look.gloss) for (const g of rig.parts) if (g.userData.tag.phase === 'skin') { const q = g.attributes.aPbr.array; for (let i = 0; i < q.length; i += 3) q[i] = Math.max(0.16, q[i] * (1 - 0.62 * look.gloss)); }
  if (look.shine) for (const g of rig.parts) if (g.userData.tag.phase === 'hair') { const q = g.attributes.aPbr.array; for (let i = 0; i < q.length; i += 3) q[i] = Math.max(0.1, q[i] * (1 - 0.75 * look.shine)); }
  const sk = rig.parts.find((g) => g.userData.tag.phase === 'skin').attributes.color.array, skin = [0, 1, 2].map((e) => { let s = 0; for (let i = e; i < sk.length; i += 3) s += sk[i]; return s / (sk.length / 3); }), tone = K.skin != null; for (const p of pieces) restyle(p, edits(p), guard, skin, tone);
  // Sample the final skin in linear space, including custom tones and character textures.
  // This layer is independent of the dye and opacity of the outer outfit.
  for (const g of rig.parts) if (g.userData.brief) {
    const rgb = g.attributes.color.array, binding = g.userData.brief === 'binding';
    const scale = binding ? 0.31 : g.userData.seamless ? 0.78 : 1;
    for (let i = 0; i < rgb.length; i++) rgb[i] = skin[i % 3] * scale;
  }
  const real = ctx.real, mat = fabricShader(createCharacterMaterial({ eye: real.J.eyeL, mouth: mouthOf(def.id), iris: colors.eyes, lip: colors.lips, brow: colors.brow ?? colors.hair, shadow: colors.shadow ?? colors.lips, fem: true }));
  firmHips(rig.parts, real.J); const parts = rig.build(mat); if (parts.veil) { fabricShader(parts.veil.material, true); if (pieces.some((p) => isSee(edits(p)))) parts.veil.material.depthWrite = true; }   // hidden hems must not show through the lining
  const bow = buildBow({ ...(def.bow ?? {}), ...(outfit.bow ?? {}), ...(K.bow != null ? { wood: K.bow } : {}), ...(K.bowTrim != null ? { trim: K.bowTrim, gem: K.bowTrim } : {}) }); bow.drawLen = 0.66; bow.arrowLen = 1.35;
  const g = new Girl(parts, B, bow, def); const sigOf = (e) => pieces.filter((p) => isSee(e(p))).map((p) => p.key).join(), sig = sigOf(edits); g.outfit = { ...outfit, id: `${outfit.id}|${st}|${sig}|${ctx.crop}|${shape.drop ?? 0}` }; g.cut = ctx.grow; g.round = !!outfit.round; g.parts = rig.parts;
  { const at = [0, 0]; for (const p of rig.parts) { const v = p.userData.sheer ? 1 : 0; p.userData.at = [v, at[v]]; at[v] += p.attributes.position.count; } }
  g.fittedTop = ctx.fittedTop;
  applyShape(g, shape);
  fabricDetail(g, look, shape);
 
  /** New colours, fabrics or opacity without building her again; false = a piece became see-through (or stopped being so): build. */
  g.repaint = (l) => {
    const e = editsOf(l); if (sigOf(e) !== sig) return false;
    for (const p of pieces) { restyle(p, e(p), guard, skin, tone); for (const q of p.parts) { const [v, o] = q.userData.at, G = (v ? g.veil : g.mesh).geometry; for (const k of ['color', 'aPbr', 'aFx']) { const a = G.attributes[k]; a.array.set(q.attributes[k].array, o * a.itemSize); a.needsUpdate = true; } } } return true;
  };
  g.pieces = pieces; g.look = look; g.gait(look.walk); g.armed(look); g.setSmile(look.smile ?? 0.35); g.measure(real); g.palette = colors;
  if (rig.parts.some((p) => p.userData.shell)) { const P = ctx.real.P; g.skirted = (A, i) => { const x = A[i * 3], y = A[i * 3 + 1], z = A[i * 3 + 2]; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) for (const v of loose.get(cellOf(x + a * 0.02, y + b * 0.02, z + c * 0.02)) ?? []) if ((P[v * 3] - x) ** 2 + (P[v * 3 + 1] - y) ** 2 + (P[v * 3 + 2] - z) ** 2 < 1.4e-4) return true; return false; }; }
  g.root.traverse((o) => { if (o.isMesh) { o.layers.enable(1); o.frustumCulled = false; } }); return g;
}

// ------------------------------------------------------------------------------------------------ poses
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Qn = () => new THREE.Quaternion(), _e = new THREE.Euler(), _m = new THREE.Matrix4(), _q = Qn(), _q2 = Qn(), _x = V(), _y = V(), _z = V(), _a = V(), _b = V(), _c = V(), _d = V(), _t = V(), _p = V();
const PAR = { spine: 'hips', chest: 'spine', neck: 'chest', head: 'neck', upperArmL: 'chest', foreArmL: 'upperArmL', handL: 'foreArmL', upperArmR: 'chest', foreArmR: 'upperArmR', handR: 'foreArmR', thighL: 'hips', shinL: 'thighL', footL: 'shinL', thighR: 'hips', shinR: 'thighR', footR: 'shinR' };
const setOf = (...l) => new Set(l.map((n) => BI[n])), TORSO = setOf('hips', 'spine', 'chest'), CONTACT = setOf('hips', 'spine', 'chest', 'thighL', 'thighR'), FEET = [setOf('shinL', 'footL'), setOf('shinR', 'footR')], LEGS = [setOf('thighL', 'shinL', 'footL'), setOf('thighR', 'shinR', 'footR')], HANDS = [setOf('foreArmL', 'handL'), setOf('foreArmR', 'handR')];
const ease = (t) => t * t * (3 - 2 * t), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), X = V(1, 0, 0), Y = V(0, 1, 0);

export class Girl extends Character {
  constructor(...a) {
    super(...a); this.anim = 'strut'; this.mode = 'strut'; this.pose = null; this.Q = BONES.map(Qn); this.P = BONES.map(() => V()); this.snap = BONES.map(Qn); this.snapP = V(); this.blend = 1; this.blendT = 0.6;
    this.heading = 0; this.pace = 1; this.gaze = null; this.gazeK = 0; this.off = V(); this.offS = V(); this.offT = V();
  }
  measure(real) {   // body sizes the poses need, taken from the figure as it is now
    const J = (this.J = real.J), P = this.mesh.geometry.attributes.position.array, si = this.mesh.geometry.attributes.skinIndex.array, H = J.hips[1], d = (a, b) => Math.hypot(J[a][0] - J[b][0], J[a][1] - J[b][1], J[a][2] - J[b][2]);
    this.len = { ua: d('upperArmL', 'foreArmL'), fa: d('foreArmL', 'handL'), th: d('thighL', 'shinL'), sh: d('shinL', 'footL') }; this.k = H / 1.244; let hipW = 0.2, waistW = 0.1, seat = 0.12, bust = 0.15;
    for (let i = 0; i < P.length; i += 3) { const x = Math.abs(P[i]), y = P[i + 1], z = P[i + 2], b = si[i / 3 * 4]; if (b > 3) { if ((b === 12 || b === 15) && y > H - 0.14) { hipW = Math.max(hipW, x); seat = Math.max(seat, -z); } continue; } if (Math.abs(y - H + 0.02) < 0.05) hipW = Math.max(hipW, x); if (y > H - 0.12 && y < H + 0.08) seat = Math.max(seat, -z); if (y > H + 0.25 && y < H + 0.45) bust = Math.max(bust, z); }
    this.size = { hipW: Math.min(hipW, 0.36), waistW, seat: Math.min(seat, 0.34), bust: Math.min(bust, 0.36), sole: J.footL[1] + (this.B.lift ?? 0) }; this.field = this.bare = this.skinPts = this.sat = this.handsOf = this.cloth = this.draped = null;
  }
  /** Loose cloth: hangs as sewn while she walks and stands, and falls anew for every other pose. */
  _dress() {
    if (!this.skirted) return; if (this.cloth === null) { this.low(CONTACT); this.field ??= this._field(); this.bare ??= this._field(true); this.cloth = drapery(this, BONES, this.skirted) ?? 0; } if (!this.cloth) return;
    if (this.mode !== 'pose' || this.pose.clip || !bends(this)) { hang(this.cloth); this.draped = null; return; } if (this.draped === this.pose && this.sat === this.pose) return; if (this.pose.ls && this.draped?.ls === this.pose.ls) { this.draped = this.pose; return; }   /* another gesture over the same legs */ this.draped = this.pose; this.blend = 1; drape(this, this.cloth, this._seat(this.pose));
  }
  /** The top of what she sits on, in her own space (the sizes are those of props.js). */
  _seat(p) {
    const size = { cube: [0.33, 0.31], bench: [0.9, 0.29], chair: [0.29, 0.27, 0.06], stool: [0.23, 0.23, 0.07] }[p.prop]; if (!size || p.seat == null) return null; const S = this.S;
    return { y: this.ground + p.seat * this.k, x: (p.propX ?? 0) / S, z: (p.hip?.[2] ?? 0) * this.k + (p.propZ ?? 0) / S, w: size[0] / S, d: size[1] / S, a: p.propY ?? 0, thin: size[2] ? size[2] / S : 0 };
  }
  /** Lowest point of the given bones, as posed, above the floor (skin and clothes, no hair). */
  low(bones) {
    const pts = (this.skinPts ??= (() => { const l = [], names = BONES; for (const p of this.parts) { const ph = p.userData.tag.phase; if (ph === 'hair' || p.userData.shell) continue; const [v, o] = p.userData.at, G = (v ? this.veil : this.mesh).geometry.attributes, P = G.position.array, si = G.skinIndex.array, n = p.attributes.position.count; for (let i = 0; i < n; i += Math.max(1, Math.floor(n / 1400))) { const q = o + i, b = si[q * 4], j = this.J[names[b]]; if (j) l.push([b, P[q * 3] - j[0], P[q * 3 + 1] - j[1], P[q * 3 + 2] - j[2]]); } } return l; })());
    let y = 9; for (const [b, x, h, z] of pts) if (bones.has(b)) y = Math.min(y, _c.set(x, h, z).applyQuaternion(this.Q[b]).y + this.P[b].y); return y - this.ground;
  }
  /** On the floor or on the bed, her body touches it whatever her figure: the hips go up or down until it does. */
  settle(pose) {
    this.sat = pose; this.dip = 0; this.up = [0, 0, 0, 0]; this._spare(pose); const h = pose.hip?.[1]; if (h == null || pose.seat != null || h > 0.7) return; const prone = (pose.hr?.[0] ?? 0) > 1, on = prone ? TORSO : CONTACT;
    for (let i = 0; i < 6; i++) {   // knees, shins and shoes stay above the floor too
      const y = this.low(on); if (!i && y > 0.3) return; const d = 0.004 - y; let far = Math.abs(d) > 0.006 && y < 0.2; if (far) this.dip = clamp(this.dip + d, -0.13, 0.16);
      for (const [n, l] of [pose.L, pose.R].entries()) if (l.raw && !l.on) { const e = this.low(prone ? LEGS[n] : FEET[n]); if (e < -0.008) { this.up[n] = Math.min(0.3, this.up[n] - e * (prone ? 1.5 : 1)); far = true; } }
      if (!far) return; this.solveBody(pose, this.t);
    }
  }
  /** Knees drawn up stop at her bust, whatever its size: she leans back a little and her feet go further out. */
  _spare(pose) {
    this.back = 0; this.out = [0, 0]; const lean = pose.hr?.[0] ?? 0, low = pose.seat != null || pose.hip?.[1] != null && pose.hip[1] <= 0.7; if (!low || Math.abs(lean) > 0.9 || Math.abs(pose.hr?.[2] ?? 0) > 0.7) return; const p = V(), mv = V();
    for (let i = 0; i < 6; i++) {
      let worst = 0; const d = [pose.L, pose.R].map((l, n) => { const A = this.P[n ? 15 : 12], K = this.P[n ? 16 : 13], F = this.P[n ? 17 : 14]; let m = 0; for (const [a, b, t] of [[A, K, 0.7], [A, K, 0.88], [A, K, 1], [K, F, 0.14], [K, F, 0.3]]) { p.copy(a).lerp(b, t); m = Math.max(m, this._inside(p, 0.045, mv, 2)); } worst = Math.max(worst, m); return m; });
      if (worst < 0.012) return; this.back = Math.min(0.32, this.back + worst * 0.9); [pose.L, pose.R].forEach((l, n) => { if (!l.on) this.out[n] = Math.min(l.fold ?? 0.24, this.out[n] + d[n] * 0.8); }); this.solveBody(pose, this.t);
    }
  }
  /** How far the body and its clothes reach round the spine and the thighs, in rest: what hands and forearms must stay out of. */
  _field(bare) {   // bare = without the loose skirt, for poses in which it falls down on her legs
    const J = this.J, P = this.mesh.geometry.attributes.position.array, si = this.mesh.geometry.attributes.skinIndex.array, y0 = J.hips[1] - 0.16, y1 = J.neck[1], N = 30, A = 24, R = new Float32Array(N * A), LT = 10, T = new Float32Array(LT * 2), cap = [this.size.hipW, this.size.seat, this.size.bust];
    const off = bare ? this.parts.filter((p) => p.userData.shell && !p.userData.at[0]).map((p) => [p.userData.at[1], p.userData.at[1] + p.attributes.position.count]) : [];
    for (let i = 0; i < P.length; i += 3) {
      if (off.some(([a, b]) => i / 3 >= a && i / 3 < b)) continue; const b = si[i / 3 * 4], x = P[i], y = P[i + 1], z = P[i + 2]; if (b >= 1 && b <= 3) { const n = Math.floor((y - y0) / (y1 - y0) * N); if (n < 0 || n >= N) continue; const a = Math.floor((Math.atan2(x, z) / (2 * Math.PI) + 1) * A) % A, r = Math.hypot(x, z); if (r > (z < -0.05 ? cap[1] : Math.max(cap[0], cap[2])) + 0.03) continue; const q = n * A + a; if (r > R[q]) R[q] = r; }
      else if (b === 12 || b === 13 || b === 15 || b === 16) { const s = b < 15 ? 0 : 1, a = J[s ? 'thighR' : 'thighL'], k = J[s ? 'shinR' : 'shinL'], t = (a[1] - y) / (a[1] - k[1]); if (t < 0 || t > 1.15) continue; const f = Math.min(LT - 1, Math.floor(t * LT)), r = Math.hypot(x - a[0] - (k[0] - a[0]) * t, z - a[2] - (k[2] - a[2]) * t); if (r < 0.24 && r > T[f + s * LT]) T[f + s * LT] = r; }
    }
    for (let n = 0; n < N; n++) for (let a = 0; a < A; a++) if (!R[n * A + a]) R[n * A + a] = Math.max(R[n * A + (a + 1) % A], R[n * A + (a + A - 1) % A], n ? R[(n - 1) * A + a] : 0);
    return { R, T, N, A, LT, y0, y1 };
  }
  /** The way out for a point of the arm that is inside the body: out = move, returns how deep it is. */
  _inside(p, pad, out, skip) {
    const f = this.bare && this.mode === 'pose' && !this.pose.clip && bends(this) ? this.bare : (this.field ??= this._field()), J = this.J; let best = 0;
    for (const [i, n, lo, hi] of [[1, 'hips', f.y0, J.spine[1]], [2, 'spine', J.spine[1], J.chest[1]], [3, 'chest', J.chest[1], f.y1]]) {
      const r = _c.copy(p).sub(this.P[i]).applyQuaternion(_q.copy(this.Q[i]).invert()), y = r.y + J[n][1]; if (y < lo || y >= hi) continue; const x = r.x + J[n][0], z = r.z + J[n][2], d = Math.hypot(x, z) || 1e-4, u = (Math.atan2(x, z) / (2 * Math.PI) + 1) * f.A - 0.5, a = Math.floor(u), m = Math.min(f.N - 1, Math.floor((y - f.y0) / (f.y1 - f.y0) * f.N)) * f.A, w = u - a, R = f.R[m + a % f.A] * (1 - w) + f.R[m + (a + 1) % f.A] * w, e = R + pad - d;
      if (e > best) { best = e; out.set(x / d, 0, z / d).applyQuaternion(this.Q[i]).multiplyScalar(e); }
    }
    for (let s = 0; s < 2; s++) { if (skip === 2 || skip === s) continue; const a = this.P[s ? 15 : 12], k = this.P[s ? 16 : 13], v = _c.copy(k).sub(a), t = _d.copy(p).sub(a).dot(v) / v.lengthSq(); if (t < 0.12 || t > 1.05) continue; const r = _d.copy(p).sub(a).addScaledVector(v, -t), d = r.length() || 1e-4, e = f.T[Math.min(f.LT - 1, Math.floor(t * f.LT)) + s * f.LT] + pad - d; if (e > best) { best = e; out.copy(r).multiplyScalar(e / d); } }
    return best;
  }
  /** Bow in the hand or not, and its finish. */
  armed(look) {
    this.bowNode.visible = !!look.bow; const e = look.bowEdit ?? {}, m = e.m ? PBR[e.m] : null, a = e.a ?? 1, seen = new Set();
    this.bow.group.traverse((o) => { const M = o.isMesh && o.material; if (!M || seen.has(M)) return; seen.add(M); M.userData.own ??= [M.roughness, M.metalness]; M.roughness = m ? m[0] : M.userData.own[0]; M.metalness = m ? m[1] : M.userData.own[1]; M.transparent = a < 0.99; M.opacity = Math.max(0.1, a); M.needsUpdate = true; });
  }
  makeup(c) { const u = this.material.userData.u; for (const [k, n] of [['eyes', 'uIris'], ['lips', 'uLip'], ['shadow', 'uShadow'], ['brow', 'uBrow']]) if (c[k] != null) u[n].value.set(c[k]); }
  reshape(shape) { if (this.cloth) loosen(this.cloth); this.look.shape = shape; useShapes({ [this.def.id]: shape }); const full = { ...ownShape(this.def.id), ...shape }; applyShape(this, full); fabricDetail(this, this.look, full); this.updateAdhesive?.(full); this.measure({ J: this.J }); }
  _snap() { this.boneList.forEach((b, i) => this.snap[i].copy(b.quaternion)); this.snapP.copy(this.boneList[1].position); this.snapY = this.yawNode.position.y; }
  /** Her way of walking (gaits.js). */
  gait(id) { const w = walkOf(id); if (w === this.way) return; if (this.mode === 'strut') { this._snap(); this.blend = 0; this.blendT = 0.5; } this.way = w; }
  walk(t = 0.5) { if (this.mode === 'strut') return; this._snap(); this.blend = 0; this.blendT = t; this.mode = 'strut'; this.pose = null; }
  /** Take a pose (see poses.js); t = seconds to get there, 0 = at once */
  strike(pose, t = 0.6) { this._snap(); this.blend = t > 0 ? 0 : 1; this.blendT = t || 1; this.mode = 'pose'; this.pose = pose; this.poseT = 0; }
  /** World ground speed that matches the steps. */
  get speed() { if (this.way?.d) return strideOf(this.way) * (this.len.th + this.len.sh) * this.S * this.pace; const leg = this.len.th + this.len.sh; return 2 * 0.225 * leg / (0.58 * 2 * Math.PI / 5.2) * this.S * this.pace; }

  /** Joint i of the solved pose, moved by a local offset given in the bone's own axes. */
  anchor(name, off, out) { const i = BI[name]; return out.set(off[0], off[1], off[2]).multiplyScalar(this.k).applyQuaternion(this.Q[i]).add(this.P[i]); }
  _joint(n) { const i = BI[n], p = BI[PAR[n]]; return this.P[i].copy(this.rest[i]).applyQuaternion(this.Q[p]).add(this.P[p]); }
  _aim(n, dir, front) { _y.copy(dir).normalize().negate(); _z.copy(front).addScaledVector(_y, -front.dot(_y)); if (_z.lengthSq() < 1e-6) _z.set(0, 0, 1).addScaledVector(_y, -_y.z); _z.normalize(); _x.crossVectors(_y, _z).normalize(); this.Q[BI[n]].setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); }
  /** Where a limb ends whose two bones point along the measured directions d (x her left, y up, z forwards), whatever her size. */
  _along(up, d, l1, l2, T) { T.copy(this._joint(up)); for (const [i, l] of [l1, l2].entries()) T.addScaledVector(_c.set(...d[i]).normalize(), l); return T; }
  _limb(up, lo, end, T, pole, l1, l2, front, twist = 0) {
    const A = this._joint(up); _d.copy(T).sub(A); const len = clamp(_d.length(), Math.abs(l1 - l2) + 0.05, (l1 + l2) * 0.998); _d.normalize();
    const x = (l1 * l1 - l2 * l2 + len * len) / (2 * len), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); _b.copy(pole).addScaledVector(_d, -pole.dot(_d)); if (_b.lengthSq() < 1e-5) _b.set(0, -1, 0.1).addScaledVector(_d, _d.y); _b.normalize();
    const K = this.P[BI[lo]].copy(A).addScaledVector(_d, x).addScaledVector(_b, h), E = this.P[BI[end]].copy(A).addScaledVector(_d, len); _p.copy(_b).multiplyScalar(front);
    this._aim(up, _c.copy(K).sub(A), _p); _t.copy(E).sub(K); const u = _a.copy(K).sub(A).normalize(), f = _t.clone().normalize(), bend = Math.acos(clamp(u.dot(f), -1, 1));
    this.Q[BI[lo]].copy(this.Q[BI[up]]).multiply(_q.setFromAxisAngle(X, -front * -1 * bend * (front > 0 ? 1 : 1) * (front > 0 ? 1 : 1)));
    // the hinge gives the right axis except for rounding: finish exactly on the target
    _y.set(0, -1, 0).applyQuaternion(this.Q[BI[lo]]); this.Q[BI[lo]].premultiply(_q.setFromUnitVectors(_y, f)); if (twist) this.Q[BI[lo]].multiply(_q.setFromAxisAngle(Y, twist));
  }
  /** Hips, back, head and legs. */
  solveBody(pose, t) {
    if (pose.clip) return solveDance(this, pose);
    const k = this.k, sz = this.size, br = Math.sin(t * 1.9), sway = Math.sin(t * 0.8), legs = [pose.L, pose.R]; let y, hr = pose.hr ?? [0, 0, 0];
    this.ground = -(this.B.lift ?? 0); const g0 = this.ground, hx = (pose.hip?.[0] ?? 0) * k, hz = (pose.hip?.[2] ?? 0) * k;
    if (pose.seat != null) y = pose.seat * k + 0.03 + sz.seat * (pose.sit ?? 0.42); else if (pose.hip?.[1] != null) y = pose.hip[1] * k + sz.seat * (pose.fat ?? 0) + (this.sat === pose ? this.dip : 0);
    else { y = 9; for (const [i, l] of legs.entries()) if (!l.free) { const s = i ? -1 : 1, dx = l.a[0] * k - hx - s * this.J.thighL[0], dz = l.a[2] * k - hz; y = Math.min(y, sz.sole + l.a[1] * k + Math.sqrt(Math.max(0.01, (this.len.th + this.len.sh) ** 2 * 0.985 - dx * dx - dz * dz)) + 0.02); } }
    this.P[1].set(hx, y + g0, hz); this.P[0].set(0, 0, 0); this.Q[0].identity();
    if (this.sat === pose && this.back) hr = [hr[0] - this.back, hr[1], hr[2]]; this.Q[1].setFromEuler(_e.set(hr[0], hr[1], hr[2] + 0.006 * sway, 'YXZ'));
    const tuck = this._tuck(pose, hr, sway), ro = (r, k) => (tuck ? [(r?.[0] ?? 0) + tuck * k, r?.[1] ?? 0, r?.[2] ?? 0] : r);
    const loc = { spine: ro(pose.sp, 0.55), chest: ro(pose.ch, 0.45), neck: pose.nk, head: pose.hd }, live = { spine: 0.012, chest: 0.014, neck: -0.012, head: -0.008 };
    for (const n of ['spine', 'chest', 'neck', 'head']) { const r = loc[n] ?? [0, 0, 0], i = BI[n]; this._joint(n); this.Q[i].copy(this.Q[BI[PAR[n]]]).multiply(_q.setFromEuler(_e.set(r[0] + live[n] * br, r[1], r[2] + (n === 'head' ? 0.012 * sway : 0), 'YXZ'))); if (n === 'chest') this.Q[i].normalize(); }
    if (this.gaze && pose.look !== 0) this._look(pose.look ?? 1);
    this._legs(pose);
  }
  /** With the thighs drawn up, the pelvis rolls back and the waist bends, as in a real squat; else hips and shorts fold in on themselves. */
  _tuck(pose, hr, sway) {
    if (pose.hip?.[1] == null && pose.seat == null || pose.L.on || pose.R.on) return 0; this._legs(pose); const q = _q2.copy(this.Q[1]).invert(), f = [[12, 13], [15, 16]].map(([a, b]) => { _c.copy(this.P[b]).sub(this.P[a]).applyQuaternion(q); return _c.z > 0 ? Math.atan2(_c.z, -_c.y) : 0; });
    const e = Math.max(...f) * 0.75 + Math.min(...f) * 0.25 - (pose.seat != null ? 1.7 : 1.35), t = clamp(e * 0.75, 0, 0.6); if (t) this.Q[1].setFromEuler(_e.set(hr[0] - t, hr[1], hr[2] + 0.006 * sway, 'YXZ')); return t;
  }
  _legs(pose) {
    const k = this.k, sz = this.size, g0 = this.ground;
    for (const [i, l] of [pose.L, pose.R].entries()) {
      const n = i ? 'R' : 'L', s = i ? -1 : 1, T = _t.set(0, 0, 0).clone();
      if (l.on) this.anchor(l.on, l.a, T); else if (l.dir) this._along('thigh' + n, l.dir, this.len.th, this.len.sh, T); else { T.set(l.a[0], l.a[1], l.a[2]).multiplyScalar(k); T.y += g0 + (l.raw ? (this.sat === pose ? this.up[i] : 0) : sz.sole); if (this.sat === pose && this.out?.[i]) { const h = this.P[1], dx = T.x - h.x, dz = T.z - h.z, d = Math.hypot(dx, dz) || 1; T.x += dx / d * this.out[i]; T.z += dz / d * this.out[i]; } }
      const pole = V(...(l.dir ? l.dir[0] : l.k ?? [s * 0.12, 0, 1])); this._limb('thigh' + n, 'shin' + n, 'foot' + n, T, pole, this.len.th, this.len.sh, 1);
      const f = BI['foot' + n]; if (l.p != null) this.Q[f].copy(this.Q[BI['shin' + n]]).multiply(_q.setFromEuler(_e.set(l.p, l.y ?? 0, 0, 'YXZ'))); else this.Q[f].setFromEuler(_e.set(l.t ?? 0, l.y ?? s * 0.15, 0, 'YXZ'));
    }
  }
  _look(k) {   // turn neck and head to the camera, as far as a neck goes
    const w = this._g ??= V(); this.root.updateMatrixWorld(); w.copy(this.gaze); this.yawNode.worldToLocal(w); const cq = this.Q[BI.chest], hp = this.P[BI.head]; _a.copy(w).sub(hp).normalize().applyQuaternion(_q.copy(cq).invert());
    let raw = Math.atan2(_a.x, _a.z); if (Math.abs(raw) > 2.2 && this.gy != null && this.poseT > 0.05 && raw * this.gy < 0) raw = -raw; const f = this.poseT < 0.02 || this.gy == null ? 1 : 0.14;   // eased, and she keeps her side when the camera passes behind her
    this.gy = (this.gy ?? 0) * (1 - f) + clamp(raw, -1.25, 1.25) * f; this.gp = (this.gp ?? 0) * (1 - f) + clamp(-Math.asin(clamp(_a.y, -1, 1)), -0.75, 0.6) * f; const yaw = this.gy * k, pit = this.gp * k, p = this.pose, tz = p?.hd?.[2] ?? 0, ex = p?.hd?.[0] ?? 0;
    this.Q[BI.neck].copy(cq).multiply(_q.setFromEuler(_e.set(pit * 0.4, yaw * 0.45, 0, 'YXZ'))); this._joint('head'); this.Q[BI.head].copy(cq).multiply(_q.setFromEuler(_e.set(pit + ex, yaw, tz, 'YXZ')));
  }
  /** Arms last: they may rest on the legs or on another model. */
  solveArms(pose, t, others) {
    if (pose.clip) return;   // solved with the rest of her
    for (const n of ['L', 'R']) {
      if (this.mode === 'strut' && !pose['a' + n]) continue;
      const s = n === 'L' ? 1 : -1, a = pose['a' + n] ?? { on: 'hips', a: [s * 0.3, -0.02, 0.03] }, T = _t.clone();
      if (a.of != null && others?.[a.of]) { const o = others[a.of], d = a.sd ?? s; if (a.on === 'side') T.set(d * (o.size.hipW + a.a[0]), a.a[1] * o.k, a.a[2] * o.k).applyQuaternion(o.Q[1]).add(o.P[1]); else o.anchor(a.on, a.a, T); o.yawNode.localToWorld(T); this.yawNode.worldToLocal(T); }
      else if (a.on === 'side') T.set(s * (this.size.hipW + a.a[0]), 0, 0).add(_a.set(0, a.a[1] * this.k, a.a[2] * this.k)).applyQuaternion(this.Q[1]).add(this.P[1]);   // beside the hip, whatever its width
      else if (a.dir) this._along('upperArm' + n, a.dir, this.len.ua, this.len.fa, T);
      else if (a.on === 'floor') { T.set(a.a[0], a.a[1], a.a[2]).multiplyScalar(this.k); T.y += this.ground; }
      else this.anchor(a.on ?? 'chest', a.a, T);
      const pole = V(...(a.dir ? a.dir[0] : a.k ?? [s * 0.5, -0.3, -1])).applyQuaternion(this.Q[a.kw || a.dir ? 0 : BI.chest]), bend = () => this._limb('upperArm' + n, 'foreArm' + n, 'hand' + n, T, pole, this.len.ua, this.len.fa, -1, s * (a.tw ?? 0)); bend();
      if (pose.clear && a.on !== 'side') { const E = this.P[BI['foreArm' + n]], W = this.P[BI['hand' + n]], q = V(), mv = V(), top = V(); for (let i = 0; i < 7; i++) { let deep = 0.006, at = 0; const S = this.P[BI['upperArm' + n]]; let el = 0; for (const t of [0.55, 0.8, 1]) { q.copy(S).lerp(E, t); const e = this._inside(q, 0.04, mv, a.lax ? 2 : -1); if (e > el) { el = e; top.copy(mv); } } if (el > 0.01) { pole.normalize().addScaledVector(top, 7); bend(); } for (const t of [0.3, 0.6, 0.9, 1.25]) { q.copy(E).lerp(W, t); const e = this._inside(q, t > 1 ? 0.02 : 0.035, mv, a.lax ? 2 : t > 0.7 && a.on === 'thighL' ? 0 : t > 0.7 && a.on === 'thighR' ? 1 : -1); if (e > deep) { deep = e; at = t; top.copy(mv); } } if (!at) break; T.copy(W).addScaledVector(top, Math.min(0.14, deep / Math.max(at, 0.45)) / deep); pole.addScaledVector(top, 1.5); bend(); } }
      const h = a.h ?? [0, 0, 0], i = n === 'L' ? 0 : 1, wrist = () => this.Q[BI['hand' + n]].copy(this.Q[BI['foreArm' + n]]).multiply(_q.setFromEuler(_e.set(h[0], s * h[1], s * h[2], 'YXZ'))); wrist();
      if (a.on === 'floor' && this.up) { if (this.handsOf !== pose || this.lifted[i] == null) { if (this.handsOf !== pose) { this.handsOf = pose; this.lifted = [null, null]; } this.lifted[i] = 0; for (let j = 0; j < 3; j++) { const e = this.low(HANDS[i]); if (e > -0.006) break; this.lifted[i] -= e; T.y -= e; bend(); wrist(); } } else if (this.lifted[i]) { T.y += this.lifted[i]; bend(); wrist(); } }
    }
  }
  writePose() { for (const n in PAR) { const i = BI[n]; this.boneList[i].quaternion.copy(_q.copy(this.Q[BI[PAR[n]]]).invert()).multiply(this.Q[i]); } this.boneList[1].quaternion.copy(this.Q[1]); this.boneList[1].position.copy(this.P[1]); this.boneList[0].quaternion.identity(); }
  /** Frame update in two halves, so that models who touch each other can be solved together. */
  begin(dt) {
    this.poseT = (this.poseT ?? 0) + dt; if (this.blend < 1) this.blend = Math.min(1, this.blend + dt / this.blendT);
    if (this.mode === 'strut' && this.way?.d) { const d = this.way.d; this.t += dt; this.walkPhase += dt * this.pace * this.way.pace / d.t * 2 * Math.PI; this.yawNode.rotation.y = 0; this.yawNode.position.y = this.B.lift ?? 0; this.place(); this.root.updateMatrixWorld(true); solveWalk(this, this.way, (this.walkPhase / (2 * Math.PI)) % 1); }
    else if (this.mode === 'strut') super.update(dt * this.pace); else { this.t += dt; this.yawNode.rotation.y = 0; this.yawNode.position.y = this.B.lift ?? 0; this.place(); this.root.updateMatrixWorld(true); this.solveBody(this.pose, this.t); if (!this.pose.clip && this.sat !== this.pose) this.settle(this.pose); }
  }
  place() { this.root.rotation.y = this.heading - this.yawNode.rotation.y; }
  end(others) {
    const own = this.mode === 'strut' && this.way?.d; if (this.mode === 'pose') { this.solveArms(this.pose, this.t, others); this.writePose(); } else if (own) { if (this.way.hold) this.solveArms(this.way.hold, this.t); this.writePose(); }
    if (this.blend < 1) { const e = ease(this.blend); this.boneList.forEach((b, i) => b.quaternion.copy(_q2.copy(this.snap[i]).slerp(b.quaternion, e))); this.boneList[1].position.lerpVectors(this.snapP, this.boneList[1].position, e); }
    this._dress(); this.place(); this._rigMatrices(); if (this.mode === 'pose' || own || this.blend < 1) this._holdBow();
  }
  _holdBow() { const h = this.rig[BI.handL]; _q.setFromRotationMatrix(h); this.bowNode.quaternion.copy(_q).multiply(_q2.setFromAxisAngle(Y, -Math.PI / 2)); this.bowNode.position.setFromMatrixPosition(h).addScaledVector(_a.set(0, -1, 0).applyQuaternion(_q), this.B.grip); this.bow.setString(-0.1); this.nock.visible = false; }
  step(dt, others) { this.begin(dt); this.end(others); }
}
