// Four strappy bikinis every heroine can wear (owner: Characters specialist).
import { GOLD } from './kit.js';
import { torus, tint } from '../parts.js';
import { shorts, bodice } from './fem.js';

export const sm = (t) => { const u = Math.min(1, Math.max(0, t)); return u * u * (3 - 2 * u); };
export const band = (v, e = 0.0045) => [(i) => v(i) + e, (i) => e - v(i)];   // a strip where v is about 0, split in two linear fields so it never breaks up between vertices
/** Fine gathers. */
const folds = (c, k = 150, a = 0.045) => (X, Y) => tint(c, 1 - a + a * Math.sin(Math.abs(X) * k + Math.sin(Y * 30) * 0.6));

/** What the four designs share. Heights are above the hips; d <= 0: how much lower than usual this heroine's bust is fullest. */
export function kit(ctx) {
  const { P, J } = ctx.real, N = P.length / 3, H = J.hips[1], yn = J.neck[1] - H, x = (i) => P[i * 3], y = (i) => P[i * 3 + 1] - H, z = (i) => P[i * 3 + 2], ab = (i) => Math.abs(x(i));
  const arm = (i) => (0.45 - ctx.armShare(i)) * 0.12, hip = (i) => 0.05 - ctx.armShare(i);
  let zf = -9, yf = 0; for (let i = 0; i < N; i++) if (ab(i) > 0.03 && ab(i) < 0.2 && y(i) > 0.2 && y(i) < 0.42 && ctx.armShare(i) < 0.2 && z(i) > zf) { zf = z(i); yf = y(i); }
  const d = Math.min(0, Math.max(-0.1, yf - 0.341)), line = (F, c, inf = 0.011) => ctx.garment(F, inf, c, { rough: 0.5, outline: 0, coverAt: 9 });
  const frontZ = (Y) => { let m = -9; for (let i = 0; i < N; i++) if (ab(i) < 0.025 && Math.abs(y(i) - Y) < 0.02 && ctx.armShare(i) < 0.2) m = Math.max(m, z(i)); return m; };
  const q = Math.sqrt(ctx.grow ?? 0);   // the cups keep about their size as the bust grows
  return { q,
    H, yn, x, y, z, ab, arm, d, line, frontZ, dome: [0.137, 0.372 + d * 0.24, 0.06],
    /** Low briefs: front panel wf wide at its top edge (height tf, curved by scoop), a cord over each hip, covered seat. */
    briefs(col, cord, { wf = 0.075, tf = -0.04, scoop = 0, look = {} } = {}) {
      const low = -0.16, tb = -0.008, f = (i) => sm((z(i) + 0.03) / 0.09), top = (i) => tb + (tf - scoop * Math.max(0, 1 - ab(i) / wf) - tb) * f(i), cut = (i) => 0.92 + ((tf - low) / (wf - 0.035) - 0.92) * f(i), edge = (i) => y(i) - low - cut(i) * Math.max(0, ab(i) - 0.035);
      ctx.garment([edge, (i) => top(i) - y(i), hip], 0.0105, col, { rough: 0.5, outline: 0, coverAt: 0.002, relax: 12, sub: 1, ...look });
      line([...band((i) => y(i) - ((tf - 0.006 + 0.55 * (ab(i) - 0.07)) * f(i) + (tb - 0.006 + 0.12 * (ab(i) - 0.15)) * (1 - f(i))), 0.0042), (i) => 0.012 - edge(i), hip], cord);
    },
    /** The neck cords carry on over the shoulders and meet between the shoulder blades. */
    nape(col) { const j = yn - 0.1; for (const s of [1, -1]) line([...band((i) => s * x(i) - Math.max(0, y(i) - j) * 0.062 / 0.13), (i) => y(i) - j, (i) => (z(i) > 0.02 ? y(i) - yn - 0.01 : 0.1)], col); },
  };
}

/** Sling: triangle cups on double cords, neck to cups to briefs; `vee`: the lower cords meet a rib cord and run on in a V. */
function sling(ctx, t, cloth, cord, look, vee) {
  const { x, y, z, ab, yn, d, arm, line, q } = t, e = -d * 0.08 - 0.011 * q, yc = 0.362 + d * 0.36, y0 = yc + 0.066 - 0.01 * q, y1 = yc - 0.066 + 0.01 * q, yw = 0.17, mid = 0.35 + d * 0.4, clear = (i) => Math.abs(y(i) - mid) - 0.066 + 0.01 * q;   // no cords under the cups: they would show through
  ctx.triCups(cloth, { ...look, outline: 0, relax: 60, y: mid, w: 0.076 + e, h: 0.088 + e, at: 0.14, tip: 0.132, top: 1.64, low: 1.29, high: 1.68, inf: 0.0145, dome: t.dome });
  for (const s of [1, -1]) {
    for (const o of [-1, 1]) {
      line([...band((i) => s * x(i) - (0.135 + o * 0.014 + (0.062 - 0.135 - o * 0.01) * (y(i) - y0) / (yn + 0.02 - y0)), 0.0036), (i) => y(i) - y0, (i) => yn + 0.025 - y(i), z, arm, clear], cord);
      if (vee) line([...band((i) => s * x(i) - (0.108 + (o * 0.016 + 0.02) * (y(i) - yw) / (y1 - yw)), 0.0036), (i) => y1 + 0.006 - y(i), (i) => y(i) - yw, z, clear], cord);
      else line([...band((i) => s * x(i) - (0.066 + (0.056 + o * 0.013) * Math.min(1, (y(i) + 0.045) / (y1 + 0.045))), 0.0036), (i) => y1 + 0.006 - y(i), (i) => y(i) + 0.05, z, clear], cord);
    }
    if (vee) line([...band((i) => s * x(i) - (0.03 + 0.078 * (y(i) + 0.045) / (yw + 0.045)), 0.004), (i) => yw + 0.003 - y(i), (i) => y(i) + 0.05, z], cord);
  }
  if (vee) line([...band((i) => y(i) - yw + 0.03 * sm((0.06 - z(i)) / 0.1), 0.0038), (i) => (ab(i) > 0.1 || z(i) < 0 ? 0.02 : ab(i) - 0.106), arm], cord);
  t.nape(cord);
}

const DESIGNS = {
  halo: {
    name: 'Pink Halo', price: 1100, perkText: '-30% knockback, +15 health', mods: { knockback: -0.3, hp: 15 }, top: 0xff5fb4, cord: 0xff5fb4, gem: 0xffffff,
    // strapless band in two halves that narrow to a ring, on one strap from a wide collar down to the briefs
    wear(ctx, t, c) {
      const { x, y, z, ab, yn, d, arm, line, H, q } = t, edge = 0xf23c9c, yc = 0.364 + d * 0.36, dome = [t.dome[0], t.dome[1] - 0.012, 0.085], o = { outline: 0, relax: 60, sub: 1, coverAt: 0.004, open: 1, rough: 0.55, dome };
      const hh = (i) => (z(i) > -0.02 ? 0.007 + (0.062 - 0.009 * q) * sm((ab(i) - 0.02) / 0.085) - 0.036 * sm((0.08 - z(i)) / 0.09) : 0.018), yy = (i) => y(i) - yc + 0.02 * sm((0.06 - z(i)) / 0.08);
      ctx.garment([(i) => hh(i) + 0.005 - yy(i), (i) => yy(i) + hh(i) + 0.005, arm], 0.0128, edge, o);
      ctx.garment([(i) => hh(i) - 0.001 - yy(i), (i) => yy(i) + hh(i) - 0.001, arm], 0.0158, c, o);
      line([...band(x, 0.0065), (i) => yn + 0.03 - y(i), (i) => y(i) + 0.06, z], c, 0.0135);
      const lo = (i) => yn + 0.012 - 0.03 * sm((z(i) - 0.02) / 0.05) * Math.max(0, 1 - ab(i) / 0.045);
      ctx.garment([(i) => y(i) - lo(i), (i) => yn + 0.062 - y(i), (i) => 0.1 - ab(i), arm], 0.012, c, { rough: 0.5, outline: 0, coverAt: 0.004, sub: 1 });
      line([...band((i) => y(i) - yn - 0.058, 0.004), (i) => 0.1 - ab(i)], edge, 0.015);
      ctx.rig.add('chest', torus(0.017, 0.0032, 22, 8).translate(0, H + yc, t.frontZ(yc) + 0.024), 0xe8ecff, { metal: 0.9, rough: 0.2, outline: 0 });
      t.briefs(c, c, { wf: 0.07, tf: -0.03, scoop: -0.035 });
    },
  },
  patent: {
    name: 'Black Patent', price: 1200, perkText: '+25% move gauge, faster turn recovery', mods: { move: 0.25, delay: -0.12 }, top: 0x17171d, cord: 0xff5fb4, gem: 0xff5fb4,
    wear(ctx, t, c, cord) { const look = { rough: 0.16, metal: 0.12 }; sling(ctx, t, c, cord, look); t.briefs(c, cord, { wf: 0.074, tf: -0.04, look }); ctx.navelRing?.(GOLD, 0xffffff); },
  },
  tear: {
    name: 'White Teardrop', price: 1100, perkText: '25% wind resistance, longer aim guide', mods: { windResist: 0.25, preview: 0.4 }, top: 0xf4f2ee, cord: 0xffffff, gem: 0xbff2ff,
    // gathered teardrop cups edged in white, thin cords crossing below the neck
    wear(ctx, t, c, e) {
      const { x, y, z, yn, d, arm, line, q } = t, yc = 0.342 + d * 0.38, y0 = yc + 0.085, y1 = yc - 0.068 + 0.009 * q;
      const cup = (g, inf, col) => ctx.triCups(col, { rough: 0.5, outline: 0, y: yc, w: 0.071 - 0.009 * q + g, h: 0.085 - 0.009 * q + g, at: 0.139, tip: 0.118, top: 1.645, low: 1.29, high: 1.68, inf, relax: 60, dome: t.dome });
      cup(0.005, 0.0095, e); cup(0, 0.0128, folds(c, 170, 0.05));
      for (const s of [1, -1]) {
        line([...band((i) => s * x(i) - (0.114 - 0.174 * (y(i) - y0) / (yn + 0.015 - y0)), 0.0032), (i) => y(i) - y0, (i) => yn + 0.02 - y(i), z, arm], e, 0.012);
        line([...band((i) => s * x(i) - (0.112 - 0.052 * (y(i) - y0) / (yn + 0.02 - y0)), 0.0032), (i) => y(i) - y0, (i) => yn + 0.025 - y(i), z, arm], e);
        for (const o of [-1, 1]) line([...band((i) => s * x(i) - (0.07 + (0.056 + o * 0.006) * Math.min(1, (y(i) + 0.04) / (y1 + 0.04)))), (i) => y1 + 0.006 - y(i), (i) => y(i) + 0.045, z], e);
      }
      t.nape(e); t.briefs(folds(c, 120, 0.04), e, { wf: 0.08, tf: -0.03, scoop: 0.022 });
    },
  },
  tide: {
    name: 'Turquoise Tide', price: 1200, perkText: '+20% draw speed, +15% direct-hit damage', mods: { drawSpeed: 0.2, direct: 0.15 }, top: 0x35d2f5, cord: 0x1fb4dc, gem: 0xffffff,
    wear(ctx, t, c, cord) { sling(ctx, t, folds(c, 190, 0.05), cord, { rough: 0.42 }, true); t.briefs(folds(c, 150, 0.04), cord, { wf: 0.07, tf: -0.04, look: { rough: 0.42 } }); },
  },
};

/** The four outfits of one heroine, keyed by id. */
export const strapSets = (char) => Object.fromEntries(Object.entries(DESIGNS).map(([key, D]) => { const id = `${char}_${key}`; return [id, {
  id, char, fits: true, name: D.name, type: 'swimwear', price: D.price, perkText: D.perkText, mods: D.mods,
  colors: { top: D.top, bottom: D.top, boots: D.top, lowShoe: 1, heel: D.cord, trim: D.cord },
  bow: { wood: D.top, trim: GOLD, grip: D.cord, gem: D.gem },
  build(ctx) {
    const { C } = ctx;
    if (ctx.real) D.wear(ctx, kit(ctx), C.top, C.trim); else { bodice(ctx, 1.375, 1.6, C.top, C.trim, { lace: false }); shorts(ctx, C.bottom, 0.05, { top: 1.18 }); }
  },
}]; }));
