// The men and women around her: scouts, designers, friends' boyfriends. The bodies, skin, hair and clothes are those of the runway audience
// (Ridgeline's riders, MakeHuman CC0; see runway/dev/bake_people.html), but alive: they stand, walk, sit and talk with the models' own pose solver.
import * as THREE from 'three';
import { Girl } from '../../runway/girl.js';
import { walkOf } from '../../runway/gaits.js';
import { buildRider } from '../../downhill/riders/rider.js';
import { WARDROBE } from '../../downhill/riders/wardrobe.js';
import { wearHead } from './heads.js';
import { scalp } from '../../archer/characters/realbody.js';
import { BONES } from '../../archer/characters/rig.js';

// ---- clothes for an evening out, cut with the same tools as the riding gear ----
const c01 = (v) => Math.min(1, Math.max(0, v));
const kit = (c) => { const { P, J } = c.real, arm = c.armShare; return { J, arm, X: (i) => Math.abs(P[i * 3]), Y: (i) => P[i * 3 + 1], Z: (i) => P[i * 3 + 2], sh: J.upperArmL[1], hip: J.hips[1] }; };
const cut = (c, F, inf, parts, o) => { for (const [col, f] of parts) c.garment([...F, ...[].concat(f ?? [])], inf, col, { rough: 0.7, relax: 14, ...o }); for (let i = 0; i < scalp.N; i++) if (scalp.KIND[i] === 1 && F.every((g) => g(i) > 0.014)) c.covered[i] = 1; };
const body = (c, o) => { const k = kit(c), F = [(i) => k.Y(i) - k.hip - (o.low ?? -0.02), (i) => k.J.neck[1] + (o.collar ?? -0.01) - k.Y(i), (i) => ((o.arm ?? 0.5) - k.arm(i)) * 0.12]; if (o.cut) F.push(o.cut(k)); cut(c, F, o.inf ?? 0.014, o.parts(k), o.mat); return k; };
const sleeve = (c, col, to, inf = 0.018, o) => { c.limbShell('upperArm', -0.06, Math.min(1.03, to), col, inf, { rough: 0.7, ...o }); if (to > 1) c.limbShell('foreArm', -0.03, to - 1, col, inf, { rough: 0.7, ...o }); };
const vee = (deep, w) => (k) => (i) => (k.Z(i) > 0 ? k.J.neck[1] - 0.01 - deep + k.X(i) * deep / w - k.Y(i) : 1), openFront = (deep) => (k) => (i) => (k.Z(i) > 0 ? k.X(i) - 0.012 - 0.085 * c01((k.Y(i) - k.sh + deep) / deep) : 1);
const blazer = (col, shirt, o = {}) => (c) => {
  body(c, { collar: o.turtle ? 0.055 : 0.012, inf: 0.01, low: 0, parts: () => [[shirt]] }); body(c, { inf: 0.03, low: -0.05, arm: 0.42, collar: 0.012, cut: openFront(0.36), parts: (k) => { const l = (i) => (k.Z(i) > 0 && k.Y(i) > k.sh - 0.33 ? 0.05 + 0.085 * c01((k.Y(i) - k.sh + 0.36) / 0.36) - k.X(i) : -1); return [[col, (i) => -l(i)], [o.lapel ?? col, l]]; } }); sleeve(c, col, 1.93, 0.049); c.limbShell('foreArm', 0.9, 0.98, shirt, 0.026, { rough: 0.7, coverAt: 9 });
  if (o.tie) { const k = kit(c); c.garment([(i) => (k.Z(i) > 0 ? 0.022 - k.X(i) : -1), (i) => k.J.neck[1] + 0.005 - k.Y(i), (i) => k.Y(i) - k.hip - 0.08], 0.021, o.tie, { rough: 0.45, coverAt: 9 }); }
};
const tee = (col, o = {}) => (c) => { body(c, { inf: 0.017, collar: -0.005, ...(o.v ? { cut: vee(o.v, 0.075) } : {}), parts: o.parts ?? (() => [[col]]) }); sleeve(c, o.arm ?? col, o.to ?? 0.7, 0.028); };
const knit = (col) => (c) => { body(c, { inf: 0.022, collar: 0.06, parts: () => [[col]], mat: { rough: 0.95, relax: 26 } }); sleeve(c, col, 1.93, 0.036, { rough: 0.95, relax: 14 }); };
const stripes = (a, b) => ({ parts: (k) => { const s = (i) => Math.sin((k.Y(i) - k.hip) * 105) * 0.01 + 0.002; return [[a, (i) => -s(i)], [b, s]]; }, arm: a, to: 1.9 });
const long = (col, rough = 0.8) => (c) => { const k = kit(c), y0 = k.J.thighL[1] - (k.J.thighL[1] - k.J.footL[1]) * 0.96; cut(c, [(i) => k.Y(i) - y0, (i) => k.hip + 0.045 - k.Y(i), (i) => 0.05 - k.arm(i)], 0.014, [[col]], { rough }); };
const put = (g, slot, id, build, flat) => { if (!WARDROBE[g][slot].some((p) => p.id === id)) WARDROBE[g][slot].push({ id, name: id, build, flat }); return id; };
const shoeOf = (g, col, sole) => (c) => { const src = WARDROBE[g].shoes.find((p) => p.id === 'runner').build, G = c.garment, M = c.limbShell, A = c.rig.add, m = (h) => (h === 0xf4f4f0 ? sole : col); c.limbShell = (a, b, d, h, ...r) => M.call(c, a, b, d, m(h), ...r); c.garment = (f, i, h, ...r) => G.call(c, f, i, m(h), ...r); c.rig.add = (b, g2, h, ...r) => A.call(c.rig, b, g2, typeof h === 'number' ? m(h) : h, ...r); src(c); c.limbShell = M; c.garment = G; delete c.rig.add; };

// sex, body, face, skin, hair, hair colour, top, colour of the legs, colour of the shoes, smile
const F = { bust: 0.35, waist: 0.35, hips: 0.4, glutes: 0.1, thighs: 0.3 }, M = { muscle: 0.15, shoulders: 0.25, arms: 0.15, waist: 0.3, legs: 0.2 };
const PEOPLE = [
  ['f', F, 0, 1, 0, 3, () => blazer(0x23242c, 0xf2efe8), 0x1d1e26, 0x141416, 0.35],
  ['m', M, 0, 2, 0, 1, () => blazer(0x26304a, 0xf4f4f2, { tie: 0x6a1426 }), 0x222b42, 0x1a1210, 0.1],
  ['f', { ...F, hips: 0.6, bust: 0.5 }, 1, 5, 7, 1, () => knit(0xb4552e), 0x2c4468, 0x3a2418, 0.5],
  ['m', { ...M, waist: 0.8 }, 2, 0, 2, 3, () => tee(0x4a5a48), 0x34507a, 0xd8d4cc, 0.15],
  ['f', F, 2, 0, 1, 2, () => tee(0xf0ece4, stripes(0xf0ece4, 0x2a3350)), 0x33363e, 0xe8e4dc, 0.4],
  ['m', { ...M, muscle: 0.4, arms: 0.5 }, 1, 6, 4, 1, () => blazer(0x55504a, 0x17171b, { turtle: 1 }), 0x2a2826, 0x15130f, 0.2],
  ['f', { ...F, waist: 0.1 }, 0, 3, 3, 1, () => blazer(0xc9b089, 0x1c1a1e), 0xc2a983, 0x2a201a, 0.4],
  ['m', M, 1, 3, 1, 3, () => tee(0x8a2f36, { to: 1.92 }), 0x3a3a40, 0xe0dcd4, 0.35],
  ['f', { ...F, hips: 0.7, thighs: 0.6 }, 2, 6, 8, 1, () => tee(0x246a62, { v: 0.12, to: 1.9 }), 0x1c1c22, 0x1a1616, 0.4],
  ['m', { ...M, waist: 0.6 }, 0, 1, 3, 2, () => knit(0x3c4450), 0x6a5a44, 0x3a261a, 0.35],
  ['f', F, 1, 2, 6, 4, () => blazer(0x7a1f38, 0x18161a), 0x18161a, 0x121114, 0.15],
  ['m', { ...M, shoulders: 0.5 }, 2, 4, 0, 0, () => tee(0xe6e2da, { to: 0.75 }), 0x2f4a72, 0x5a3a26, 0.45],
  ['f', { ...F, bust: 0.2 }, 0, 0, 9, 0, () => knit(0xe4ddd0), 0x3c5a86, 0xd8c8b4, 0.3],
  ['m', M, 0, 2, 1, 1, () => tee(0x1d1d22, { to: 1.92 }), 0x24242a, 0x141414, 0.2],
  ['f', F, 1, 4, 2, 3, () => blazer(0x2a2a30, 0x2a2a30), 0x26262c, 0x161616, 0.3],
  ['m', { ...M, waist: 0.7 }, 2, 1, 2, 1, () => tee(0x3a4a3c, { to: 0.75 }), 0x2a2d36, 0x1a1a1a, 0.2],
  ['m', { ...M, waist: 0.75, shoulders: 0.35 }, 1, 1, 4, 0, () => blazer(0x6a5a48, 0xdfe6ee, { tie: 0x2a4a3a }), 0x3a332c, 0x2a1c14, 0.3],
];

// more men for the wider world, each with a head of his own: WARP [jaw, chin, nose, nose width, cheeks, brow]
const EVE = (coat, shirt, tie) => () => blazer(coat, shirt, tie ? { tie } : {});
PEOPLE.push(
  ['m', { ...M, muscle: 0.35, shoulders: 0.4 }, 0, 2, 2, 2, EVE(0x1a2440, 0xf4f4f2), 0xd8d0c0, 0x5a3a26, 0.45],            // nico
  ['m', { ...M, waist: 0.65 }, 1, 1, 0, 4, EVE(0x141418, 0xf4f4f2, 0x7a1428), 0x141418, 0x101012, 0.2],                     // holt
  ['m', { ...M, waist: 0.35, muscle: 0.05 }, 2, 3, 2, 1, () => blazer(0x3a1a24, 0x141418, { turtle: 1 }), 0x1a1a1e, 0x141414, 0.05],  // varga
  ['m', { ...M, shoulders: 0.45 }, 2, 0, 3, 2, () => knit(0x2a3a4a), 0x3a3a44, 0x3a261a, 0.3],                               // maxim
  ['m', { ...M, muscle: 0.5, waist: 0.85, shoulders: 0.6 }, 2, 1, 0, 4, EVE(0x2a2028, 0xe8e4dc, 0x3a0f18), 0x1c1a20, 0x141414, 0.1], // viktor
  ['m', { ...M, muscle: 0.1 }, 1, 2, 1, 1, () => tee(0xf4f4f2, { to: 1.9 }), 0x1c1c22, 0x141418, 0.3],                       // kenji
  ['m', { ...M, waist: 0.5 }, 1, 1, 2, 4, EVE(0x3a3e46, 0xf0f0ee, 0x23252f), 0x33363e, 0x141414, 0.15],                      // tanabe
  ['m', { ...M, muscle: 0.8, shoulders: 0.7, arms: 0.8 }, 0, 3, 1, 2, () => tee(0xb03028, { to: 0.7 }), 0x34507a, 0x5a3a26, 0.45],   // jax
  ['m', { ...M, waist: 0.8 }, 0, 4, 2, 4, () => tee(0xf0a878, { v: 0.14, to: 0.8 }), 0xf0ece2, 0xe0dcd4, 0.55],              // sterling
  ['m', { ...M, shoulders: 0.45, muscle: 0.3 }, 1, 4, 3, 1, () => blazer(0x141418, 0xf4f0e4, { tie: 0xb01228 }), 0x141418, 0x101012, 0.4],  // rafael
  ['m', { ...M, waist: 0.7, shoulders: 0.4 }, 2, 5, 0, 4, () => blazer(0x7a5a3a, 0xf4ead8), 0xd8c8a8, 0x5a3a26, 0.25],       // aurelio
  ['m', { ...M, muscle: 0.7, shoulders: 0.6, arms: 0.55 }, 0, 5, 3, 2, () => tee(0x2ac0c8, { v: 0.12, to: 0.6 }), 0xf0e4c8, 0xd8c8b4, 0.6], // caio
  ['m', { ...M, muscle: 0.6, shoulders: 0.55, arms: 0.7 }, 1, 6, 0, 1, () => tee(0xf4f4f0, { v: 0.1, to: 0.65 }), 0x1a5a8a, 0xe8e4dc, 0.6],  // davi
  ['m', { ...M, waist: 1 }, 2, 5, 2, 4, () => tee(0xf0ead8, { v: 0.12, to: 0.8 }), 0xe8e0d0, 0xb09070, 0.5],                 // americo
  ['m', { ...M, muscle: 0.15 }, 0, 6, 4, 1, () => blazer(0x23232a, 0x7a2a34, { turtle: 1 }), 0x1c1c22, 0x141414, 0.35],      // theo
  ['m', { ...M, shoulders: 0.5, waist: 0.55 }, 1, 0, 2, 3, EVE(0x33404e, 0xf4f4f2, 0xb08a3a), 0x2c3644, 0x1a1210, 0.15],     // harlan
  ['m', { ...M, shoulders: 0.35, muscle: 0.25 }, 1, 2, 2, 1, EVE(0xf0ece2, 0x1a1a20), 0x17171c, 0x101012, 0.4],              // wei
  ['m', { ...M, waist: 0.55 }, 2, 1, 0, 1, () => blazer(0x101014, 0x101014, { turtle: 1 }), 0x101014, 0x0c0c0e, 0.05],        // gu
  ['m', { ...M, muscle: 0.45, shoulders: 0.45 }, 0, 2, 4, 1, () => blazer(0x7a6a4c, 0x9a2f34), 0x3a4458, 0x5a3a26, 0.5],               // gabe
  ['m', { ...M, waist: 0.4, muscle: 0.05 }, 2, 0, 1, 4, EVE(0x18204a, 0xf4f0e4, 0x7a1428), 0x1c1c24, 0x141414, 0.35],         // professor wren
  ['m', { ...M, waist: 0.95, shoulders: 0.3 }, 1, 0, 0, 3, () => blazer(0xb08a2a, 0xf4f4f0), 0x4a4038, 0x3a261a, 0.25],        // basil
  ['m', { ...M, waist: 0.6, shoulders: 0.55, muscle: 0.3 }, 2, 1, 0, 4, () => blazer(0x16233f, 0xf2efe6, { turtle: 1 }), 0xe4ddcc, 0x3a261a, 0.45],   // captain roe
  ['m', { ...M, shoulders: 0.5, muscle: 0.35 }, 0, 3, 2, 1, () => blazer(0x101014, 0x2a0f1c), 0x101014, 0x0c0c0e, 0.2],                         // dorian
  ['m', { ...M, waist: 0.95, shoulders: 0.7, muscle: 0.5, arms: 0.6 }, 2, 4, 1, 1, EVE(0x6a1420, 0xf4f0e4, 0xd8b04a), 0x1c1518, 0x141414, 0.55],      // rocco
  ['m', { ...M, waist: 0.55, shoulders: 0.3 }, 1, 0, 4, 3, EVE(0x2c3a58, 0xf4f4f2, 0x2a5a8a), 0x2c3a58, 0x2a1c14, 0.3],                      // councillor prewitt
  ['m', { ...M, muscle: 0.1, waist: 0.35 }, 0, 0, 3, 2, () => knit(0xd8c8a8), 0x2f4a72, 0xf0ece2, 0.4],                                       // emeric
);
const WARP = { 1: [0.2, 0.5, 0.6, -0.4, 0.4, 0.3], 3: [0.8, 0.2, 0.3, 0.9, 0.2, 0.2], 5: [0.3, 0.4, 0.2, 0, 0.6, 0], 7: [0.4, 0.1, -0.3, 0.1, 0, 0.1], 9: [0.9, -0.3, 0.2, 0.6, 0.8, -0.2], 11: [0.1, 0.4, 0.5, -0.1, 0.3, 0.4], 13: [-0.4, 0.5, 0.8, 0, 0.1, 0.5], 15: [-0.3, 0.7, 1, -0.3, 0.5, 0.3], 16: [0.7, 0.1, 0.4, 0.6, 0.3, 0], 17: [0.35, 0.35, -0.2, -0.4, 0.5, 0], 18: [0.1, 0.8, 0.9, -0.3, 0.9, 0.5], 19: [-0.7, 0.4, 0.7, -0.5, 0.8, 0.4], 20: [-0.2, 0.2, 0.2, -0.2, 0.6, 0.2], 21: [1, 0.6, 0.5, 0.8, 0.4, 0.8], 22: [-0.3, -0.2, -0.6, 0.2, 0.5, -0.3], 23: [0.1, -0.1, -0.3, 0.5, 0.7, 0], 24: [0.8, 0.7, 0.1, 0.2, 0.2, 0.5], 25: [0.6, -0.2, 0.3, 0.7, 0.9, -0.2], 26: [0.1, 0.3, 0.3, 0, 0.4, 0.2], 27: [0.5, 0.5, 0.9, 0.5, 0.4, 0.6], 28: [0.3, 0.3, -0.2, 0.2, 0.5, 0], 29: [0.2, 0.1, -0.1, 0.9, 0.4, 0.1], 30: [0.9, -0.1, 0.4, 1, 0.8, 0], 31: [-0.5, 0.1, 0, 0.6, 0.5, 0], 32: [0.6, 0.9, 0.4, -0.5, 0.6, 0.6], 33: [0.1, 0.2, -0.4, 0.1, 0.7, 0], 34: [0.5, 0, -0.2, 0.4, 1, 0.4], 35: [0.4, 0.3, 0.1, 0.1, 0.5, 0.1], 36: [-0.6, 0.6, 1, -0.2, 0.7, 0.5], 37: [0.7, -0.4, 0.1, 0.7, 0.3, -0.3], 39: [0.2, 0.4, 0.3, -0.4, 0.8, 0.3], 40: [0.9, 0.4, 0.5, 0.9, 0.5, 0.6], 41: [-0.2, -0.2, 0.5, -0.2, 0.3, 0.1], 42: [-0.5, 0, -0.1, -0.1, 0.4, -0.2] };
/** Bends the head of a finished guest a little: jaw, chin, nose, cheekbones and brow ridge. The eyes stay where they are. */
function warp(r, w) {
  if (!w) return; const [jaw, chin, nose, wide, cheek, brow] = w, E = r.J.eyeL, hd = BONES.indexOf('head'), g01 = (v) => Math.exp(-v * v), sm = (a, b, x) => { const t = c01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  for (const m of [r.mesh, r.veil]) { if (!m) continue; const G = m.geometry.attributes, P = G.position.array, si = G.skinIndex.array, sw = G.skinWeight.array, kd = G.aFx?.array; for (let i = 0; i < P.length / 3; i++) {
    let hw = 0; for (let e = 0; e < 4; e++) if (si[i * 4 + e] === hd) hw += sw[i * 4 + e]; if (hw < 0.02 || (kd && kd[i * 2] === 2)) continue; const x = P[i * 3], a = Math.abs(x), s = Math.sign(x) || 1, dy = P[i * 3 + 1] - E[1], z = P[i * 3 + 2], front = sm(E[2] - 0.09, E[2] - 0.02, z); if (dy > 0.06 || z < E[2] - 0.16) continue;
    const j = sm(-0.03, -0.075, dy) * hw; P[i * 3] += s * a * jaw * 0.13 * j; const c = g01((dy + 0.115) / 0.024) * g01(a / 0.035) * front * hw; P[i * 3 + 1] -= chin * 0.009 * c; P[i * 3 + 2] += chin * 0.007 * c;
    const n = g01(a / 0.014) * sm(0.004, -0.02, dy) * sm(-0.062, -0.046, dy) * front * hw; P[i * 3 + 2] += nose * 0.0085 * n; P[i * 3 + 1] -= nose * 0.003 * n; const nw = g01((a - 0.016) / 0.01) * g01((dy + 0.042) / 0.011) * front * hw; P[i * 3] += s * wide * 0.0045 * nw;
    const k = g01((a - 0.056) / 0.018) * g01((dy + 0.03) / 0.017) * hw; P[i * 3] += s * cheek * 0.004 * k; P[i * 3 + 2] += cheek * 0.0035 * k; const b = g01((dy - 0.022) / 0.009) * g01((a - 0.03) / 0.028) * front * hw; P[i * 3 + 2] += brow * 0.0055 * b;
  } G.position.needsUpdate = true; }
}

/** One of them, with the interface of a model (walk, strike, begin, end, gaze). */
class Guest extends Girl {
  constructor(r, id, sex) {
    const lift = r.lift ?? 0; r.mesh.scale.setScalar(1);
    super({ mesh: r.mesh, bones: r.bones, outline: r.outline, veil: r.veil }, { lift, headR: 0.1, neckY: 1.4, neckLen: 0.1, armOut: 0.1, grip: 0 }, { group: new THREE.Group(), setString() {} }, { id: 'guest' + id, scale: sex === 'm' ? 1.2 : 1.19 });
    this.guest = true; this.sex = sex; this.parts = []; this.outline?.removeFromParent(); this.outline = { visible: false }; this.bowNode.visible = false; this.measure({ J: r.J }); this.gait(sex === 'm' ? 'brisk' : 'soft'); this.root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; o.layers.enable(1); } });
  }
  low(bones) {
    const p = (this.skinPts ??= (() => { const G = this.mesh.geometry.attributes, P = G.position.array, si = G.skinIndex.array, l = []; for (let i = 0; i < P.length / 3; i += Math.max(1, Math.floor(P.length / 24000))) { const b = si[i * 4], j = this.J[BONES[b]]; if (j) l.push([b, P[i * 3] - j[0], P[i * 3 + 1] - j[1], P[i * 3 + 2] - j[2]]); } return l; })());
    const v = new THREE.Vector3(); let y = 9; for (const [b, x, h, z] of p) if (bones.has(b)) y = Math.min(y, v.set(x, h, z).applyQuaternion(this.Q[b]).y + this.P[b].y); return y - this.ground;
  }
  walk(t = 0.5) { if (!this.way?.d) this.way = walkOf('soft'); super.walk(t); }
  _holdBow() {}
  setSmile(k) { this.mesh.material.userData.u.uSmile.value = k; }
  dispose() { this.gone = 1; for (const m of this.head2 ?? []) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } for (const m of [this.mesh, this.veil]) if (m) { m.geometry.dispose(); m.material.dispose(); m.skeleton?.dispose?.(); } }
}
const HEADS = { 5: ['ray'], 18: ['elder'], 21: ['elder', [0.07, 0.05, 1.1, 0.7, 0.8], 0xffe4d6], 31: ['ray', [-0.05, 0.05, -0.9, -0.5, -0.3], 0xffe2cc], 38: ['elder', [-0.05, 0.1, 0.5, 0.4, 0.5], 0xffdcc4] };   // the publisher, two private clients, the pianist
export const sexOf = (n) => PEOPLE[n][0];
export function buildGuest(n) {
  const [g, shape, face, skin, hair, color, top, legs, shoes, smile] = PEOPLE[n], id = 's' + n, r = buildRider({ g, body: shape, face, skin, hair, color, top: put(g, 'top', id, top()), bottom: put(g, 'bottom', id, long(legs)), shoes: put(g, 'shoes', id, shoeOf(g, shoes, n === 3 ? 0xe8e8e4 : 0x18181a), true) }, 'story' + n, { smile });
  if (!HEADS[n]) warp(r, WARP[n]); const q = new Guest(r, n, g); q.smile = smile; if (HEADS[n]) wearHead(q, HEADS[n]).catch(console.error); return q;
}

/** Lips that move: her lower lip and chin go down a little and the gap between the lips opens. Works on every face of the games. */
export function speaking(g, belly) {
  if (g.talk && (g.belly || !belly)) return;   // once is enough
  const seen = new Set(), u = { value: 0 }, b = { value: 0 }, at = { value: new THREE.Vector3(0, (g.J?.spine?.[1] ?? 1.35) + 0.035, 0.05) }; g.root.traverse((o) => {
    const m = o.isMesh && o.material; if (!m || seen.has(m) || !m.userData.u?.uMouth) return; seen.add(m); const was = m.onBeforeCompile, key = m.customProgramCacheKey?.bind(m);
    m.onBeforeCompile = (s, r) => {
      was?.call(m, s, r); s.uniforms.uTalk = u; if (belly) { s.uniforms.uBelly = b; s.uniforms.uBat = at; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float uBelly; uniform vec3 uBat; attribute float aBust;\nfloat rests(float p, float d) { if (d <= 0. || p <= 1e-5) return 1.; float b = p + .15 * d, k = min(.04, p * .8), h = max(0., k - abs(d - b)) / k; return (max(d, b) + h * h * k * .25 - d) / p; }\nfloat bulge(vec3 q) { float r = dot(q.xy, q.xy * vec2(1., q.y > 0. ? .85 : 1.09)) / .029; return exp(-pow(r, 1.13)) * (1. - smoothstep(.095, .205, q.y)) * smoothstep(-.03, .05, q.z); }").replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\nif (uBelly > 0.) { vec3 bq = position - uBat; float b0 = bulge(bq); objectNormal = normalize(objectNormal - vec3(bulge(bq + vec3(.004, 0., 0.)) - b0, bulge(bq + vec3(0., .004, 0.)) - b0, 0.) * 48. * uBelly * step(0., objectNormal.z + .3) * rests(b0 * .19 * uBelly, aBust)); }").replace("#include <skinning_vertex>", "if (uBelly > 0.) { vec3 bq = position - uBat; float be = bulge(bq); transformed += vec3(bq.x * .4, bq.y * .32 - .005, .19) * be * uBelly * rests(be * .19 * uBelly, aBust); }\n#include <skinning_vertex>"); } if (!/uniform vec3[^;]*uMouth/.test(s.vertexShader) || !s.fragmentShader.includes('vBind')) return;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTalk;').replace('#include <skinning_vertex>', `if (uTalk > 0. && aFx.x > .5 && aFx.x < 1.5 && position.z > 0.) { vec2 tq = vec2(position.x, position.y - uMouth.y); if (tq.y < .012) { float dn = smoothstep(.003, -.006, tq.y) * smoothstep(-.075, -.03, tq.y); transformed.y -= uTalk * .013 * dn * exp(-tq.x * tq.x / .0011); transformed.z -= uTalk * .004 * dn * exp(-tq.x * tq.x / .0011); } }
#include <skinning_vertex>`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTalk; float talkGap = 0.;').replace(['lights_physical_fragment', 'normal_fragment_maps', 'metalnessmap_fragment', 'alphatest_fragment'].map((q) => `#include <${q}>`).find((q) => s.fragmentShader.includes(q)), (q) => 'if (uTalk > 0. && vFx.x > .5 && vFx.x < 1.5 && vBind.z > 0.) { float tx = abs(vBind.x) / (uMouth.x * .7), ty = vBind.y - uMouth.y, th = uTalk * .0042 * max(0., 1. - tx * tx); float gap = smoothstep(.0009, -.0004, abs(ty + .0008) - th) * step(tx, 1.), tee = smoothstep(.0004, .0012, ty + .0008 - th * .25) * smoothstep(.4, .75, uTalk) * smoothstep(.85, .6, tx); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.012, .002, .002), vec3(.42, .38, .34), tee), gap); talkGap = gap; }\n' + q);
      s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_fragment>', 'roughnessFactor = mix(roughnessFactor, 1., talkGap);\n#include <lights_physical_fragment>');
    };
    m.customProgramCacheKey = () => (key?.() ?? '') + '|talk' + (belly ? 1 : 0); m.needsUpdate = true;
  }); g.talk = u; if (belly) g.belly = b;
}
