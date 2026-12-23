// Ten hairstyles for women and five for men, built with the lock / cap tools of Bowbrawl.
import { lock, cap, mane, spikes, pony, buildHair } from '../../archer/characters/hair.js';
import { tint, mix } from '../../archer/characters/parts.js';

const rnd = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const shade = (C, r) => tint(mix(C.hair, C.hair2, r() * 0.7), 0.9 + 0.2 * r());
/** Hair combed over the skull into one or two roots. */
function comb(ctx, roots, n = 30) {
  const { H } = ctx.real, { C } = ctx, r = rnd(41), hh = H.top - H.cy; cap(ctx, mix(C.hair, C.hair2, 0.45), 0.55, 0.013);
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, p = [Math.sin(a) * H.hw * 1.02, H.cy + hh * (0.3 + 0.32 * Math.max(0, Math.cos(a))), H.cz + Math.cos(a) * H.hd * (Math.cos(a) > 0 ? 0.93 : 1)];
    const rt = roots.length > 1 ? roots[p[0] >= 0 ? 0 : 1] : roots[0], up = roots.length > 1 ? 0.1 : 0.22;
    lock(ctx, [p, [p[0] * 0.75 + rt[0] * 0.3, Math.max((p[1] + rt[1]) / 2, p[1]) + hh * up, p[2] * 0.55 + rt[2] * 0.45], rt], 0.026, 0.007, shade(C, r), 0.6, { bind: 'head', n: 8 });
  }
}
function tail(ctx, rt, o) {
  const { H } = ctx.real, { C } = ctx, r = rnd(o.seed);
  for (let i = 0; i < o.n; i++) {
    const a = r() * 6.28, q = Math.sqrt(r()), dx = Math.sin(a) * q * 0.07, dz = Math.cos(a) * q * 0.05, l = o.len * (0.78 + 0.22 * r()), ph = r() * 6, out = o.out ?? 0, w = o.wave;
    lock(ctx, [rt, [rt[0] + out * 0.5 + dx * 0.5, rt[1] + 0.05, rt[2] - 0.03 + dz], [rt[0] + out + dx, H.cy - 0.02, rt[2] - 0.05 + dz], [rt[0] + out + dx + w * Math.sin(ph), H.cy - l * 0.5, rt[2] - 0.07 + dz], [rt[0] + out * 0.8 + dx + w * Math.sin(ph + 3), H.cy - l * 0.82, rt[2] - 0.06 + dz], [rt[0] + out * 0.7 + dx * 0.6, H.cy - l, rt[2] - 0.05 + dz]], 0.026, 0.007, shade(C, r), 0.3, { n: 12, c: [rt[0] + out, rt[2] - 0.05] });
  }
}
/** Chin-length bob, ends turned in. */
function bob(ctx) {
  const { H } = ctx.real, { C } = ctx, r = rnd(13), hh = H.top - H.cy;
  for (let L = 0; L < 2; L++) for (let i = 0; i < 62; i++) {
    const s = i % 2 ? 1 : -1, a = (54 + 126 * (Math.floor(i / 2) + r() * 0.6) / 31) * Math.PI / 180, sn = Math.sin(a) * s, cs = Math.cos(a), v = 0.02 + 0.014 * L, e = 0.17 - 0.03 * Math.max(0, -cs) + 0.015 * r(), R = (k) => [sn * (H.hw + v) * k, (H.cz - 0.01) + cs * (H.hd + v) * k];
    const p = [R(0.62), R(1.02), R(1.12), R(1.16), R(1.0)], y = [H.top - hh * 0.03 + v * 0.5, H.cy + hh * 0.42, H.cy - 0.02, H.cy - e * 0.68, H.cy - e];
    lock(ctx, [[0.02, H.top + 0.008 + L * 0.006, H.cz + H.hd * (0.6 * cs + 0.05)], ...p.map((q, k) => [q[0], y[k], q[1]])], 0.036, 0.007, shade(C, r), 0.6, { n: 13, bind: 'head' });
  }
}
const fringe = (ctx, o = {}) => mane(ctx, { n: 0, len: 0, vol: 0.03, wave: 0, open: 60, part: 1, fringe: 12, seed: 5, ...o });
const STYLES = {
  f: [
    ['Waves', (c) => buildHair(c, 'vela')], ['Silk', (c) => buildHair(c, 'straight')], ['High Pony', (c) => buildHair(c, 'highpony')], ['Side Fringe', (c) => buildHair(c, 'nyx')], ['Curly Pony', (c) => buildHair(c, 'sahra')],
    ['Bob', (c) => { cap(c, c.C.hair, 0.66, 0.02); bob(c); fringe(c, { part: 0.6 }); }],
    ['Pixie', (c) => { cap(c, c.C.hair, 0.62, 0.012); spikes(c, 330, 0.075, 0.42, 0.012, 6); fringe(c, { part: 0.7, vol: 0.02 }); }],
    ['Twin Tails', (c) => { const { H } = c.real, hh = H.top - H.cy, R = [1, -1].map((s) => [s * H.hw * 0.92, H.cy + hh * 0.72, H.cz - H.hd * 0.35]); comb(c, R, 34); R.forEach((p, i) => tail(c, p, { n: 30, len: 0.72, wave: 0.02, seed: 51 + i, out: (i ? -1 : 1) * 0.055 })); fringe(c, { part: 0.3 }); }],
    ['Braid', (c) => {
      const { H } = c.real, { C } = c, rt = [0, H.cy + 0.01, H.cz - H.hd * 1.02]; comb(c, [rt], 34);
      for (let k = 0; k < 3; k++) { const pts = []; for (let i = 0; i <= 40; i++) { const t = i / 40, a = t * 34 + k * 2.094, w = 0.034 * (1 - 0.45 * t); pts.push([Math.sin(a) * w, rt[1] - 0.02 - t * 0.78, rt[2] - 0.05 - 0.03 * t + Math.sin(a * 2) * w * 0.45]); } lock(c, pts, 0.03, 0.02, tint(k === 1 ? C.hair2 : C.hair, 0.95 + 0.08 * k), 0.5, { n: 90, m: 6, c: [0, rt[2]] }); }
      for (const s of [1, -1]) lock(c, [[s * 0.05, H.top - 0.02, H.cz + H.hd * 0.8], [s * H.hw * 0.86, H.cy + 0.05, H.cz + H.hd * 0.86], [s * H.hw * 1.1, H.cy - 0.05, H.cz + H.hd * 0.55], [s * H.hw, H.cy - 0.15, H.cz + H.hd * 0.6]], 0.011, 0.005, C.hair2, 0.1, { bind: 'head' });
    }],
    ['Big Curls', (c) => { cap(c, c.C.hair, 0.64, 0.024); mane(c, { n: 66, len: 0.52, vol: 0.12, wave: 0.03, open: 58, part: -0.6, fringe: 10, seed: 33, tail: 0.4 }); }],
  ],
  m: [
    ['Buzz', (c) => buildHair(c, 'brock')], ['Spiky', (c) => buildHair(c, 'kaito')], ['Viking', (c) => buildHair(c, 'bjorn')],
    ['Long', (c) => { cap(c, c.C.hair, 0.6, 0.012); mane(c, { n: 34, len: 0.36, vol: 0.03, wave: 0.01, open: 74, part: 0.5, fringe: 0, seed: 8 }); }],
    ['Top Knot', (c) => { const { H } = c.real, rt = [0, H.top + 0.005, H.cz - H.hd * 0.55]; comb(c, [rt], 28); const r = rnd(9); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28, s = Math.sin(a) * 0.045, z = Math.cos(a) * 0.045; lock(c, [[rt[0], rt[1], rt[2]], [s * 1.1, rt[1] + 0.02, rt[2] + z * 1.1], [s, rt[1] + 0.065, rt[2] + z], [s * 0.2, rt[1] + 0.085, rt[2] + z * 0.2]], 0.017, 0.008, shade(c.C, r), 0.6, { bind: 'head', n: 7, up: true }); } }],
  ],
};
export const HAIR = { f: STYLES.f.map((s) => s[0]), m: STYLES.m.map((s) => s[0]) };
export const buildStyle = (ctx, g, i) => (STYLES[g][i] ?? STYLES[g][0])[1](ctx);
/** name, base, highlight, brow */
export const HAIR_COLORS = [['Copper', 0xd23a1f, 0xff7a3a, 0x7a2a16], ['Black', 0x141218, 0x2f2b38, 0x100e14], ['Blonde', 0xd9ad5c, 0xf8e2a4, 0x7a5a30], ['Chestnut', 0x5a2f1a, 0x9a5a30, 0x34190c], ['Platinum', 0xd4d8e2, 0xffffff, 0x6e6a72], ['Burgundy', 0x5c2036, 0x9c3a5a, 0x3a1420], ['Pink', 0xe05a98, 0xffb0d4, 0x7a2a50], ['Blue', 0x2456c8, 0x62b4ff, 0x16306a], ['Violet', 0x4a2690, 0x9a62ea, 0x2a1650], ['Mint', 0x2aa88a, 0x9af0d0, 0x14564a]];
export const SKINS = [0xf7d2bc, 0xf0cdb2, 0xdcab88, 0xd0a482, 0xc48e6a, 0xb07a58, 0x966448];
