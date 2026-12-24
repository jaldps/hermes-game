// Mirage Silk: the sling one-piece every heroine can wear (owner: Characters specialist).
import { GOLD, METAL } from './kit.js';
import { torus } from '../parts.js';
import { shorts, bodice } from './fem.js';

/** One-piece sling suit: a slim panel up the front that parts into two full bands over the bust, ties behind the neck and runs down the spine as a cord; open sides, cords over the hips, covered seat. */
export function slingSuit(ctx, color) {
  const { P, J } = ctx.real, H = J.hips[1], yn = J.neck[1] - H, x = (i) => P[i * 3], y = (i) => P[i * 3 + 1] - H, z = (i) => P[i * 3 + 2], ab = (i) => Math.abs(x(i));
  // where this heroine's bust is fullest: the bands sit lower on her when it does
  let zf = -9, yf = 0; for (let i = 0; i < P.length / 3; i++) if (ab(i) > 0.03 && ab(i) < 0.2 && y(i) > 0.2 && y(i) < 0.42 && ctx.armShare(i) < 0.2 && z(i) > zf) { zf = z(i); yf = y(i); }
  const d = Math.min(0, Math.max(-0.1, yf - 0.341)) * 0.6, w = 0.028 * (ctx.grow ?? 0);   // and the neckline opens as the bust grows
  // height above the hips, inner edge, outer edge (inner < 0: the two halves are one)
  const rows = [[-0.08, -0.05, 0.088], [0, -0.03, 0.066], [0.08, -0.008, 0.06], [0.15 + d * 0.7, 0.01, 0.074], [0.22 + d, 0.026 + w, 0.122], [0.28 + d, 0.038 + w, 0.185], [0.34 + d, 0.044 + w, 0.222], [0.38, 0.049 + w, 0.222], [0.43, 0.055 + w * 0.6, 0.178], [0.48, 0.06, 0.128], [yn - 0.02, 0.06, 0.08], [yn + 0.03, 0.057, 0.069]];
  const edge = (Y, c) => { let k = 0; while (k < rows.length - 2 && Y > rows[k + 1][0]) k++; const a = rows[k], b = rows[k + 1], t = Math.min(1, Math.max(0, (Y - a[0]) / (b[0] - a[0]))), u = t * t * (3 - 2 * t); return a[c] + (b[c] - a[c]) * (0.5 * t + 0.5 * u); };
  const round = (i) => ab(i) + (ab(i) > 0.12 ? Math.max(0, 0.1 - z(i)) : 0), arm = (i) => (0.45 - ctx.armShare(i)) * 0.12, look = { rough: 0.68, outline: 0 };
  ctx.slimBrief(color, color, { ...look, sub: 1 });
  ctx.garment([(i) => ab(i) - edge(y(i), 1), (i) => edge(y(i), 2) - round(i), (i) => y(i) + 0.1, (i) => yn + 0.03 - y(i), (i) => z(i) - (y(i) < 0.42 ? 0.03 : 0.03 - Math.min(1, (y(i) - 0.42) / 0.1) * 0.06), arm], (i) => 0.0095 + 0.003 * Math.min(1, Math.max(0, (y(i) + 0.1) / 0.12)), color, { ...look, relax: 60, sub: 1, dome: [0.135, 0.372 + d * 0.4, 0.075], open: 1, coverAt: 0.004 });
  // cords: over the shoulders beside the neck, together between the shoulder blades, down the spine to the seat
  const h = 0.0055, join = yn - 0.1, c = (i) => Math.max(0, y(i) - join) * 0.063 / 0.13, cord = { ...look, coverAt: 9 };
  for (const q of [1, -1]) ctx.garment([(i) => q * x(i) - c(i) + h, (i) => c(i) + h - q * x(i), (i) => y(i) - join, (i) => (z(i) > 0.02 ? y(i) - yn - 0.015 : 0.1)], 0.011, color, cord);
  ctx.garment([(i) => x(i) + h, (i) => h - x(i), (i) => join + 0.006 - y(i), (i) => y(i) + 0.05, (i) => -0.01 - z(i)], 0.011, color, cord);
}

export const mirageSilk = (char) => ({
  id: `${char}_silk`, char, fits: true, name: 'Mirage Silk', type: 'robes', price: 1000,
  perkText: '30% wind resistance, longer aim guide', mods: { windResist: 0.3, preview: 0.4 },
  colors: { top: 0x1b1d26, bottom: 0x1b1d26, boots: 0x1b1d26, lowShoe: 1, heel: GOLD },
  bow: { wood: 0x1b1d26, trim: GOLD, grip: 0x3a3d4a, gem: 0x3ff0d0 },
  build(ctx) {
    const { C } = ctx;
    if (ctx.real) slingSuit(ctx, C.top); else { bodice(ctx, 1.2, 1.6, C.top, C.top, { lace: false }); shorts(ctx, C.bottom, 0.05, { top: 1.2 }); }
    ctx.limbShell('foreArm', 0.86, 0.92, GOLD, 0.012, METAL);
  },
});

/** Strappy triangle bikini: black cups edged in gold, cords round the neck and from a ring at the breastbone round the ribs; briefs with a black front, three gold straps over each hip and a covered seat.
 *  The cups keep about their size as the bust grows (down to a full cup, never less). */
export function strapBikini(ctx, color, trim) {
  const { P, J } = ctx.real, N = P.length / 3, H = J.hips[1], yn = J.neck[1] - H, x = (i) => P[i * 3], y = (i) => P[i * 3 + 1] - H, z = (i) => P[i * 3 + 2], ab = (i) => Math.abs(x(i)), arm = (i) => (0.45 - ctx.armShare(i)) * 0.12, hip = (i) => 0.05 - ctx.armShare(i);
  let zf = -9, yf = 0; for (let i = 0; i < N; i++) if (ab(i) > 0.03 && ab(i) < 0.2 && y(i) > 0.2 && y(i) < 0.42 && ctx.armShare(i) < 0.2 && z(i) > zf) { zf = z(i); yf = y(i); }
  const d = Math.min(0, Math.max(-0.1, yf - 0.341)), q = Math.sqrt(ctx.grow ?? 0), sm = (t) => { const u = Math.min(1, Math.max(0, t)); return u * u * (3 - 2 * u); };
  const look = { rough: 0.66, outline: 0 }, cord = { ...look, coverAt: 9 }, h = 0.005;
  // cups: the gold edge is a slightly larger cup underneath
  const yc = 0.345 + d * 0.45, w = 0.1 - 0.024 * q, hh = 0.09 - 0.016 * q, cup = (e, inf, c) => ctx.triCups(c, { ...look, y: yc, w: w + e, h: hh + e, at: 0.138, tip: 0.1, top: 1.66, low: 1.3, high: 1.68, inf, relax: 60, dome: [0.135, 0.372 + d * 0.24, 0.07] });
  cup(0.009, 0.0095, trim); cup(0, 0.013, color);
  // cords: cup to neck and over the shoulder, ring to neck, ring to cups, and round the ribs
  const yr = yc - 0.03, y0 = yc + 0.06, join = yn - 0.1, rise = 0.016 * q, line = (F, c = color, inf = 0.011) => ctx.garment(F, inf, c, cord), band = (v, e = h) => [(i) => v(i) + e, (i) => e - v(i)];
  for (const s of [1, -1]) {
    line([...band((i) => s * x(i) - (0.1 - 0.04 * (y(i) - y0) / (yn + 0.02 - y0))), (i) => y(i) - y0, (i) => yn + 0.025 - y(i), (i) => z(i) - 0.0, arm]);
    line([...band((i) => s * x(i) - Math.max(0, y(i) - join) * 0.061 / 0.13), (i) => y(i) - join, (i) => (z(i) > 0.02 ? y(i) - yn - 0.01 : 0.1)]);
    line([...band((i) => s * x(i) - 0.008 - 0.05 * (y(i) - yr) / (yn - yr)), (i) => y(i) - yr, (i) => yn - y(i), (i) => z(i) - 0.02], color, (i) => 0.011 + rise * sm((yn - 0.02 - y(i)) / 0.1));
  }
  line([...band((i) => x(i)), (i) => join + 0.006 - y(i), (i) => y(i) - 0.225, (i) => -0.01 - z(i)]);
  line([...band((i) => y(i) - yr), (i) => 0.07 - ab(i), (i) => z(i) - 0.03], color, 0.011 + rise);
  const rib = (i) => y(i) - (yr - 0.005 - (yr - 0.23) * sm(ab(i) / 0.12)); line([...band((i) => (z(i) > 0.03 ? rib(i) : y(i) - 0.23)), arm]);
  let zr = -9; for (let i = 0; i < N; i++) if (ab(i) < 0.03 && Math.abs(y(i) - yr) < 0.02 && ctx.armShare(i) < 0.2) zr = Math.max(zr, z(i));
  ctx.rig.add('chest', torus(0.013, 0.003, 20, 8).translate(0, H + yr, zr + 0.016 + rise), GOLD, { ...METAL, outline: 0 });
  // briefs
  const low = -0.175, tf = -0.05, tb = -0.008, wf = 0.078, f = (i) => sm((z(i) + 0.03) / 0.09), top = (i) => tb + (tf - tb) * f(i), cut = (i) => 0.92 + ((tf - low) / (wf - 0.035) - 0.92) * f(i), edge = (i) => y(i) - low - cut(i) * Math.max(0, ab(i) - 0.035);
  ctx.garment([edge, (i) => top(i) - y(i), hip], 0.0105, color, { ...look, coverAt: 0.002, relax: 12, sub: 1 });
  for (let k = 0; k < 3; k++) line([...band((i) => y(i) - ((tf - 0.007 - k * 0.017 + 0.5 * (ab(i) - 0.07)) * f(i) + (tb - 0.007 - k * 0.016 + 0.12 * (ab(i) - 0.15)) * (1 - f(i))), 0.0048), (i) => 0.012 - edge(i), hip], trim);
}

export const gildedStrap = (char) => ({
  id: `${char}_gilded`, char, fits: true, name: 'Gilded Strap', type: 'leathers', price: 1200,
  perkText: '+25% draw speed, +15% headshot damage', mods: { drawSpeed: 0.25, headshot: 0.15 },
  colors: { top: 0x1b1d26, bottom: 0x1b1d26, boots: 0x1b1d26, lowShoe: 1, heel: GOLD, trim: 0xd9b56a },
  bow: { wood: 0x1b1d26, trim: GOLD, grip: 0x6a5230, gem: 0xffd25a },
  build(ctx) {
    const { C } = ctx;
    if (ctx.real) strapBikini(ctx, C.top, C.trim); else { bodice(ctx, 1.375, 1.6, C.top, C.trim, { lace: false }); shorts(ctx, C.bottom, 0.05, { top: 1.18 }); }
  },
});
