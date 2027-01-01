// Ten hairstyles for women (strands.js) and five for men, built with the lock / cap tools of Bowbrawl.
import { lock, cap, mane, buildHair } from './base/hair.js';
import { tint, mix } from './base/parts.js';
import { cards } from './cards.js';
import { hairline, loose, swept, combed, tail as fall, braid, tie } from './strands.js';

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
/** where a tail is tied and how it hangs from there: a small arc away from the head, then down the back */
const high = (c) => { const { H } = c.real, hh = H.top - H.cy; return [0, H.cy + hh * 0.86, H.cz - H.hd * 0.92]; };
const down = (c, rt, len, out = 0.075) => { const z = Math.min(rt[2] - out, -0.17); return [rt, [rt[0], rt[1] + 0.022, rt[2] - out * 0.55], [rt[0], rt[1] - 0.05, rt[2] - out], [rt[0], rt[1] - len * 0.4, lerp(rt[2] - out, z, 0.6)], [rt[0], rt[1] - len * 0.7, z], [rt[0], rt[1] - len, z + 0.01]]; };
const lerp = (a, b, t) => a + (b - a) * t;
const pony = (c, o) => { const p = high(c); hairline(c); combed(c, p); tie(c, [p[0], p[1] + 0.012, p[2] - 0.02], o.r * 0.52, -1.08); fall(c, down(c, p, o.len), o.r, o); };
const pigtail = (c, plait) => {
  const { H, J } = c.real, hh = H.top - H.cy; hairline(c);
  for (const s of [1, -1]) { const p = [s * H.hw * 0.72, H.cy - hh * 0.18, H.cz - H.hd * 0.86], sh = J.upperArmL[1]; combed(c, p, s, s > 0 ? 5 : 9); tie(c, [p[0] + s * 0.006, p[1] - 0.012, p[2] - 0.012], 0.019, 0.5, s * 0.3, 0.009);
    const path = [p, [p[0] + s * 0.02, p[1] - 0.06, p[2] - 0.03], [p[0] + s * 0.03, sh + 0.06, -0.12], [p[0] + s * 0.03, sh - 0.08, -0.155], [p[0] + s * 0.02, sh - (plait ? 0.2 : 0.24), -0.16]];
    if (plait) { const e = braid(c, path, 0.024, 5); tie(c, e, 0.012, 0, 0, 0.006); fall(c, [e, [e[0], e[1] - 0.03, e[2]], [e[0], e[1] - 0.075, e[2]]], 0.014, { seed: 4, nv: 10 }); } else fall(c, path, 0.036, { seed: s > 0 ? 3 : 13, wave: 0.008, turns: 26 }); }
};
const STYLES = {
  f: [
    ['Waves', (c) => { hairline(c); loose(c, { len: 0.44, part: 0.16, vol: 0.022, wave: 0.013, turns: 34, behind: 1, seed: 3 }); }],
    ['Silk', (c) => { hairline(c); loose(c, { len: 0.6, part: 0, vol: 0.012, behind: 1, amp: 0.0035, clump: 0.018, seed: 8, nv: 34 }); }],
    ['High Pony', (c) => pony(c, { len: 0.52, r: 0.046, seed: 2 })],
    ['Side Fringe', (c) => { hairline(c); loose(c, { len: 0.36, part: 0.3, vol: 0.016, wave: 0.006, turns: 22, behind: 1, open: 64, seed: 12 }); swept(c, { side: -1, part: 0.3, a: 34 }); }],
    ['Wavy Pony', (c) => pony(c, { len: 0.46, r: 0.054, seed: 6, wave: 0.012, turns: 30 })],
    ['Bob', (c) => { hairline(c); loose(c, { len: 0.17, part: 0.12, vol: 0.017, turn: 0.2, amp: 0.004, open: 56, seed: 5, nv: 24 }); }],
    ['Long Bob', (c) => { hairline(c); loose(c, { len: 0.235, part: 0.2, vol: 0.02, wave: 0.009, turns: 40, turn: 0.12, open: 58, seed: 21, nv: 26 }); }],
    ['Pigtails', (c) => pigtail(c, 0)],
    ['Braid', (c) => { const { H, J } = c.real, hh = H.top - H.cy, p = [0, H.cy + hh * 0.05, H.cz - H.hd * 1.02], y = J.upperArmL[1]; hairline(c); combed(c, p); const e = braid(c, [p, [0, p[1] - 0.07, p[2] - 0.045], [0, y + 0.05, -0.15], [0, y - 0.12, -0.175], [0, y - 0.3, -0.17]], 0.032, 7); tie(c, e, 0.015, 0, 0, 0.007); fall(c, [e, [0, e[1] - 0.04, e[2]], [0, e[1] - 0.09, e[2]]], 0.018, { seed: 4, nv: 10 }); }],
    ['Curls', (c) => { hairline(c); loose(c, { len: 0.34, part: 0.18, vol: 0.036, wave: 0.014, turns: 46, behind: 1, amp: 0.008, clump: 0.03, seed: 31, nv: 40 }); }],
  ],
  m: [
    ['Buzz', (c) => buildHair(c, 'brock')], ['Spiky', (c) => buildHair(c, 'kaito')], ['Viking', (c) => buildHair(c, 'bjorn')],
    ['Long', (c) => { cap(c, c.C.hair, 0.6, 0.012); mane(c, { n: 34, len: 0.36, vol: 0.03, wave: 0.01, open: 74, part: 0.5, fringe: 0, seed: 8 }); }],
    ['Top Knot', (c) => { const { H } = c.real, rt = [0, H.top + 0.005, H.cz - H.hd * 0.55]; comb(c, [rt], 28); const r = rnd(9); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28, s = Math.sin(a) * 0.045, z = Math.cos(a) * 0.045; lock(c, [[rt[0], rt[1], rt[2]], [s * 1.1, rt[1] + 0.02, rt[2] + z * 1.1], [s, rt[1] + 0.065, rt[2] + z], [s * 0.2, rt[1] + 0.085, rt[2] + z * 0.2]], 0.017, 0.008, shade(c.C, r), 0.6, { bind: 'head', n: 7, up: true }); } }],
  ],
};
/** cut from photographs of real hair: [name, model] */
const REAL = { f: [['Long', 'long01'], ['Bob', 'bob01'], ['Ponytail', 'ponytail01'], ['Sleek Bob', 'bob02'], ['Braid', 'braid01'], ['Side Part', 'short03'], ['Pixie', 'short04'], ['Afro', 'afro01'], ['Crop', 'short01'], ['Tousled', 'short02']],
  m: [['Crop', 'short01'], ['Tousled', 'short02'], ['Swept Back', 'short04'], ['Long', 'long01'], ['Afro', 'afro01']] };
export const HAIR = { f: REAL.f.map((s) => s[0]), m: REAL.m.map((s) => s[0]) };
/** size: { len, vol }, 0..1 each, 0.5 = as the model was cut */
export const buildStyle = (ctx, g, i, size) => cards(ctx, g, (REAL[g][i] ?? REAL[g][0])[1], size);
/** name, base, highlight, brow */
export const HAIR_COLORS = [['Copper', 0x9a3c1c, 0xd47a44, 0x5a2614], ['Black', 0x141218, 0x2f2b38, 0x100e14], ['Blonde', 0xc09a62, 0xeedcb0, 0x6e5232], ['Chestnut', 0x5a2f1a, 0x9a5a30, 0x34190c], ['Platinum', 0xd4d8e2, 0xffffff, 0x6e6a72], ['Burgundy', 0x5c2036, 0x9c3a5a, 0x3a1420], ['Pink', 0xe05a98, 0xffb0d4, 0x7a2a50], ['Blue', 0x2456c8, 0x62b4ff, 0x16306a], ['Violet', 0x4a2690, 0x9a62ea, 0x2a1650], ['Mint', 0x2aa88a, 0x9af0d0, 0x14564a],
  ['Ash Brown', 0x5e4e42, 0x948272, 0x3a2e26], ['Honey', 0x9a6428, 0xdca658, 0x5a3a18], ['Auburn', 0x6e2a18, 0xb05a34, 0x42180e], ['Strawberry', 0xc27850, 0xf0bc94, 0x7a4a30], ['Silver', 0x8e949e, 0xd6dae2, 0x50545c], ['Rose Gold', 0xc88a84, 0xf4c8be, 0x7a4c48], ['Red', 0xa81c1c, 0xe85a44, 0x5a1414], ['Teal', 0x146a78, 0x4ec0cc, 0x0e3a44], ['Lavender', 0x9a86c8, 0xdccdf4, 0x524470], ['Sun-Tipped', 0x4a2c1c, 0xf0cc8c, 0x30190e]];
/** lipstick, as paint on the lips; the first place in the menu is the face's own colour */
export const LIPS = [0xc98a7c, 0xb8606a, 0xd8506a, 0xe0342e, 0xa81c34, 0x7a1830, 0x5a2434, 0xe8745c, 0xf09aa8, 0x8a4a3c];
export const SKINS = [0xf7d2bc, 0xf0cdb2, 0xdcab88, 0xd0a482, 0xc48e6a, 0xb07a58, 0x966448];
