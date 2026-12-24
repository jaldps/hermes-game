// Pattern-cutting kit of Fashion Life: loose tops, coats, long skirts and trousers on Bowbrawl's bodies.
// Heights are metres above the hip joint; X/ab = distance from the centre line; u = angle around the body, 0 = front.
import * as THREE from 'three';
import { sew, edges, noise, SILVER } from '../archer/characters/outfits/dresses.js';
import { sm, band } from '../archer/characters/outfits/straps.js';
import { shell } from '../archer/characters/outfits/shell.js';
import { GOLD, METAL } from '../archer/characters/outfits/kit.js';
import { ball, box, torus, tube, xf, tint } from '../archer/characters/parts.js';
export { sm, band, edges, noise, GOLD, SILVER, METAL, ball, box, torus, tube, xf, tint, shell, THREE };

const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), TAU = Math.PI * 2;
/** Necklines: field >= 0 where there is cloth. */
export const NECK = {
  crew: (yn) => (a, Y) => Math.max(yn - 0.014 - Y, (a - 0.07) * 0.8),
  high: (yn) => (a, Y) => yn + 0.06 - Y,
  vee: (yn, d = 0.13, w = 0.075) => (a, Y, Z) => (Z > 0 ? yn - 0.012 - d + a * d / w - Y : Math.max(yn - 0.014 - Y, (a - 0.07) * 0.8)),
  boat: (yn) => (a, Y) => Math.max(yn - 0.03 - Y, (a - 0.115) * 0.8),
};

const inner = (c) => (X, Y, Z) => tint(typeof c === 'function' ? c(X, Y, Z) : c, 1 - 0.5 * (1 - sm((Math.abs(X) - 0.005) / 0.05)));
export function tailor(ctx) {
  const t = sew(ctx), { P, SI, SW, J } = ctx.real, N = P.length / 3, { x, y, z, ab, yn, d, H, arm, low } = t, knee = J.shinL[1] - H, ankle = J.footL[1] - H, ys = J.upperArmL[1] - H, yw = J.handL[1] - H, armUp = (k) => (i) => (k - ctx.armShare(i)) * 0.12;
  const G = (F, inf, c, o = {}) => ctx.garment(F, inf, c, { outline: 0, sub: 1, relax: 14, coverAt: 0.004, rough: 0.7, ...o }), add = (b, g, c, o) => ctx.rig.add(b, g, c, { outline: 0, ...o });
  const K = {
    ...t, knee, ankle, ys, yw, G, add,
    /** Parts made by fn keep their own colour when the player dyes the piece. */
    accent(fn) { const a = ctx.rig.parts.length; fn(); for (let i = a; i < ctx.rig.parts.length; i++) ctx.rig.parts[i].userData.accent = true; },
    /** Shoulders and neck of a loose garment. */
    yoke(c, inf, { neck = NECK.crew(yn), collar = 0.012, share = 0.4, cut, look } = {}) { t.cloth([(i) => y(i) - 0.4, (i) => neck(ab(i), y(i), z(i)), (i) => yn + collar - y(i), armUp(share), ...(cut ? [(i) => cut(ab(i), y(i), z(i))] : [])], inf, c, { rough: 0.7, dome: undefined, coverAt: cut ? 9 : 0.012, ...look }); },
    /** The body of a loose garment, falling from the bust to the hem. cut: opening; lapel: [colour, width] */
    drop(c, hem, { inf = 0.012, ease = 0.01, slope = 0.35, fold = 0.004, neck, cut, wave, layers = [], look, hide = !cut, top = 0.436, K: kk, n, own } = {}) {
      const tuck = !own && K.tuck; if (tuck) { hem = Math.max(hem, K.tuckHem ?? 0.095); slope = 1.25; ease = Math.min(ease, 0.012); wave = null; } else if (!own && K.cinch) { slope = 1.25; ease = Math.min(ease, 0.01); }
      const nk = neck ? (X, Y, Z) => neck(Math.abs(X), Y, Z) : () => 1, ct = cut ? (X, Y, Z) => cut(Math.abs(X), Y, Z) : () => 1, F = (X, Y, Z, u) => [Y - hem - (wave ? wave(u) : 0), nk(X, Y, Z), ct(X, Y, Z)];
      return K.last = shell(ctx, t, { top, bot: hem - 0.02, slope, hide, n: n ?? Math.round((top - hem) * 95), K: kk ?? 168, pad: (Y, u, k) => (tuck ? 0.011 + (inf - 0.011) * sm((1 - k) / 0.2) : inf) + ease * sm(k / 0.3) * (tuck ? sm((1 - k) / 0.22) : 1) + fold * sm((k - 0.35) / 0.5) * (Math.sin(u * 11 + 1.6 * Math.sin(u * 3)) + 0.6 * Math.sin(u * 19 + 2)), layers: [{ F, col: c, look: { rough: 0.7, ...look } }, ...layers.map((l) => ({ ...l, F: (X, Y, Z, u) => [...F(X, Y, Z, u), ...l.F(X, Y, Z, u)] }))] });
    },
    /** Sleeves down to share `to` of the arm (1 = wrist); inf(s) = distance from the arm. */
    sleeve(c, to, inf = 0.012, look = {}, from = -0.3) {
      const g = typeof inf === 'function' ? inf : () => inf, s = (i) => (ys - y(i)) / (ys - yw), under = (i) => (ctx.armShare(i) - 0.38 - 0.4 * sm((0.3 - y(i)) / 0.1)) * 0.12;
      G([(i) => to - 0.012 - s(i), (i) => s(i) - from, under], (i) => g(clamp(s(i), 0, 1), i), c, { relax: 16, coverAt: 0.006, ...look });
    },
    cuff(c, a, b, inf, look = {}) { K.sleeve(c, b, inf, { coverAt: 9, relax: 4, ...look }, a); },
    /** Opaque shorts under every skirt. */
    briefs(c = 0x17171c, top = -0.01) { G([(i) => y(i) + 0.165 - 0.75 * Math.max(0, ab(i) - 0.035), (i) => top - y(i), low], 0.008, c, { coverAt: 0.002, relax: 12, rough: 0.6 }); },
    waistband(c, v, h = 0.034, inf = 0.018, look = {}) { G([(i) => y(i) - v + h, (i) => v - y(i), low], inf, c, { coverAt: 9, relax: 26, ...look }); },
    /** Any skirt, mini to floor. flare = how much wider per metre of fall. */
    skirt(c, top, hem, { flare = 0.1, pad = () => 0.012, cut, look, n, K: kk = 168, layers, under } = {}) {
      K.briefs(under ?? (typeof c === 'function' ? 0x3a3438 : tint(c, 0.5)), Math.min(0.03, top - 0.06));
      return shell(ctx, t, { top, bot: hem, n: n ?? Math.max(20, Math.round((top - hem) * 70)), K: kk, slope: -flare, arm: 0.05, hide: !cut, pad, layers: layers ?? [{ F: (X, Y, Z, u) => [cut ? cut(X, Y, Z, u) : 1], col: c, look: { rough: 0.7, ...look } }] });
    },
    /** Trouser legs that hang on their own; with the seat of the trousers above. Shaded where the legs meet. */
    trousers(c, top, hem, { flare = 0, ease = 0.006, crease = 0.007, look = {}, inf = 0.0135, tight = 0.03 } = {}) {
      G([(i) => y(i) + 0.165, (i) => top - y(i), low], inf, c, { relax: 20, coverAt: 0.004, ...look }); const n = Math.round((-0.03 - hem) * 48), k = 60, y0 = -0.045, st = (y0 - hem) / n;
      for (const s of [1, -1]) {
        const ids = []; for (let i = 0; i < N; i++) if (x(i) * s > 0 && ctx.armShare(i) < 0.05 && y(i) < y0 + 0.03 && y(i) > hem - 0.04) ids.push(i);
        const R = [], near = (Y) => { for (let w = 0.016; ; w += 0.008) { const q = ids.filter((i) => Math.abs(y(i) - Y) < w); if (q.length > 5 || w > 0.2) return q; } }; let prev = null;
        for (let r = 0; r <= n; r++) { const Y = y0 - st * r, q = near(Y), xs = q.map(x), zs = q.map(z), cx = (Math.max(...xs) + Math.min(...xs)) / 2, cz = (Math.max(...zs) + Math.min(...zs)) / 2, h = []; for (let a = 0; a < k; a++) { const S = Math.sin(a / k * TAU), C = Math.cos(a / k * TAU); let m = 0; for (const i of q) m = Math.max(m, (x(i) - cx) * S + (z(i) - cz) * C); const o = 1 - 0.9 * Math.max(0, -S * s); h.push(prev ? Math.max(m, prev.h[a] + (flare > 0 ? flare * o : -tight) * st) : m); } R.push(prev = { Y, q, cx, cz, h }); }
        for (let it = 0; it < 6; it++) for (let r = 1; r < n; r++) { R[r].cx = (R[r - 1].cx + R[r + 1].cx + 2 * R[r].cx) / 4; R[r].cz = (R[r - 1].cz + R[r + 1].cz + 2 * R[r].cz) / 4; }
        const pos = [], idx = []; let W = [];
        for (let r = 0; r <= n; r++) for (let a = 0; a < k; a++) { const g = R[r], u = a / k * TAU, f = sm(r / n / 0.15), D = g.h[a] + inf - 0.001 + ease * f + crease * f * (Math.exp(-((((u + Math.PI) % TAU - Math.PI) / 0.16) ** 2)) + Math.exp(-(((u - Math.PI) / 0.16) ** 2))) + 0.0016 * f * Math.sin(g.Y * 40 + u * 2), X = g.cx + Math.sin(u) * D, Z = g.cz + Math.cos(u) * D; const hz = g.h[0] * 0.5 + g.h[k / 2] * 0.5 + 0.01, wall = 0.003 + 0.42 * Math.min(1, ((Z - g.cz) / hz) ** 2) * hz, e = X * s - wall; pos.push(s * (wall + 0.5 * (e + Math.sqrt(e * e + 0.0004))), H + g.Y, Z);
          let b = g.q[0], e0 = 9; for (const i of g.q) { const e = (x(i) - X) ** 2 + (z(i) - Z) ** 2; if (e < e0) { e0 = e; b = i; } } const v = new Float32Array(18); for (let e = 0; e < 4; e++) v[SI[b * 4 + e]] += SW[b * 4 + e] / 255; W.push(v); }
        for (let it = 0; it < 10; it++) W = W.map((v, c0) => { const r = Math.floor(c0 / k), a = c0 % k, q = [r * k + (a + 1) % k, r * k + (a + k - 1) % k, Math.max(0, r - 1) * k + a, Math.min(n, r + 1) * k + a]; return v.map((w, b) => 0.4 * w + 0.15 * (W[q[0]][b] + W[q[1]][b] + W[q[2]][b] + W[q[3]][b])); });
        for (let r = 0; r < n; r++) for (let a = 0; a < k; a++) { const b = (a + 1) % k, p = r * k + a, q = r * k + b; idx.push(p, p + k, q + k, p, q + k, q); }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const nor = Array.from(g.attributes.normal.array), m = pos.length / 3, si = [], sw = [];
        for (const v of W) { const o = [...v].map((w, b) => [b, w]).sort((p, q) => q[1] - p[1]).slice(0, 4), S = o.reduce((p, q) => p + q[1], 0); for (const [b, w] of o) { si.push(b); sw.push(w / S); } }
        for (let i = 0; i < m * 3; i++) { pos.push(pos[i] - nor[i] * 0.003); nor.push(-nor[i]); } const I = idx.slice(); for (let i = 0; i < idx.length; i += 3) I.push(m + idx[i], m + idx[i + 2], m + idx[i + 1]);
        ctx.rig.addSkinned({ pos, nor, idx: I, si: [...si, ...si], sw: [...sw, ...sw] }, inner(c), { rough: 0.7, outline: 0, ...look }); for (const i of ids) if (y(i) > hem + 0.035) ctx.covered[i] = 1;
      }
    },
    /** Skin-tight legs from height a down to b. */
    hose(c, a, b, inf = 0.006, look = {}, F = []) { G([(i) => y(i) - b, (i) => a - y(i), low, ...F], inf, c, { relax: 6, coverAt: 0.004, ...look }); },
    /** Depth of whatever is worn at a point of the chest. */
    outside(X, Y) { const a = t.front(X, Y) + 0.012; return K.last && Y < 0.43 ? Math.max(a, K.last.surf(X, Y)) : a; },
    /** Flat strip lying on the clothes: mid(Y) and half(Y) give its middle and half width. */
    strip(y1, y0, mid, half, c, { off = 0.006, look = {}, bone = 'chest' } = {}) {
      const n = 44, m = 4, pos = [], idx = [], zs = []; for (let r = 0; r <= n; r++) { const Y = y1 + (y0 - y1) * r / n; zs.push(K.outside(Math.abs(mid(Y)), Y)); } for (let k = 0; k < 6; k++) { const q = zs.slice(); for (let r = 1; r < n; r++) zs[r] = Math.max(q[r], (q[r - 1] + 2 * q[r] + q[r + 1]) / 4); }
      for (let r = 0; r <= n; r++) { const Y = y1 + (y0 - y1) * r / n; for (let a = 0; a <= m; a++) { const e = a / m * 2 - 1; pos.push(mid(Y) + e * half(Y), H + Y, zs[r] + off + 0.003 * (1 - e * e) - (Math.abs(e) === 1 ? 0.004 : 0)); } }
      for (let r = 0; r < n; r++) for (let a = 0; a < m; a++) { const p = r * (m + 1) + a, q = p + m + 1; idx.push(p, q, q + 1, p, q + 1, p + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); add(bone, g, c, { rough: 0.5, ...look });
    },
    cord(b, pts, c, r = 0.004, o = {}) { add(b, tube(pts, r, r, pts.length * 6, 7), c, { rough: 0.5, ...o }); },
    button(b, X, v, c = GOLD, r = 0.009, off = 0.024) { add(b, ball(r, r, r * 0.5, 10).translate(X, H + v, t.front(X, v) + off), c, METAL); },
    /** Bow of cloth at a point on bone b. */
    bow(b, p, s, c, look = {}) { for (const e of [1, -1]) { add(b, xf(ball(0.5, 0.34, 0.16, 14), [p[0] + e * s * 0.48, p[1], p[2]], [0, 0, e * 0.18], [s, s, s]), c, { rough: 0.4, ...look }); add(b, xf(box(0.2, 1, 0.05, 0.02), [p[0] + e * s * 0.2, p[1] - s * 0.55, p[2] - 0.002], [0, 0, e * 0.22], [s, s, s]), c, { rough: 0.4, ...look }); } add(b, xf(ball(0.13, 0.17, 0.15, 10), [p[0], p[1], p[2] + s * 0.05], [0, 0, 0], [s, s, s]), tint(c, 0.85), { rough: 0.4, ...look }); },
  };
  return K;
}
