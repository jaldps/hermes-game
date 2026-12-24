// Sahra's outfits (owner: Characters specialist).
import { ball, box, torus, dome, xf, fabric, tint, mix, stripes } from '../parts.js';
import { GOLD, METAL, skirt, latheAt, hatProfile, straw } from './kit.js';
import { shorts, bodice, laceUp, armRing, halter, crossCord, backCord } from './fem.js';


/** Everything below the top of the Mirage outfits: translucent silk microskirt, sash with coins, boots, coin headband. */
function mirage(ctx, slim = false) {
  const { B, C } = ctx;
  if (slim && ctx.slimBrief) {   // solid white satin; from the middle outwards, towards the hips, it turns to the skin tone (always opaque)
    const fade = (x, y, z) => { const a = z > 0 ? 0.012 : 0.03, t = Math.min(1, Math.max(0, (Math.abs(x) - a) / (z > 0 ? 0.125 : 0.14))); return mix(C.robe, C.skin, 0.9 * t ** 1.15); };
    ctx.slimBrief(fade, GOLD, { rough: 0.45 });
  } else ctx.brief?.(C.robe);   // no shorts under a skirt
  const drop = slim ? 0.068 : 0;   // slim: ultra low waist, on the hips
  // tight microskirt of translucent white silk with a gold hem, over opaque briefs
  const at = ctx.tightSkirt(1.18 - drop, 0.18, (t, x, y, z) => (t < 0.03 ? GOLD : tint(C.robe, 0.965 + 0.017 * (Math.sin(Math.atan2(x, z) * 24) + Math.sin(Math.atan2(x, z) * 37 + 1)))), { rough: 0.34, sheer: true, band: METAL });
  ctx.torsoShell(1.165 - drop, (slim ? 1.205 : 1.215) - drop, C.sash, slim ? 0.062 : 0.036, { rough: 0.55, outline: 0 });   // its ink line would show through the silk
  for (let i = -6; i <= 6; i++) { const p = at(slim ? 0.79 : 0.86, i * 14, 0.004); ctx.rig.add("hips", xf(ball(0.017, 0.017, 0.007, 8), p, [0, i * 14 * Math.PI / 180, 0]), GOLD, METAL); }
  ctx.limbShell('shin', 0.72, 0.78, GOLD, 0.012, METAL);
  ctx.limbShell('shin', 0.85, 1.0, C.boots, 0.012);
  // gold-coin headband
  const [hx, hy, hz] = ctx.headPos(), R = B.headR;
  ctx.add('head', xf(torus(R * 1.02, R * 0.03, 40, 6), [hx, hy + R * 0.56, hz], [Math.PI / 2 - 0.1, 0, 0]), GOLD, METAL);
  for (let i = -3; i <= 3; i++) ctx.add('head', xf(ball(R * 0.08, R * 0.08, R * 0.03, 8), [hx + i * R * 0.2, hy + R * (0.6 - Math.abs(i) * 0.05), hz + R * (1.02 - Math.abs(i) * 0.06)], [0, i * 0.15, 0]), GOLD, METAL);
}

export default {
  sahra_ranger: {
    id: 'sahra_ranger', char: 'sahra', name: 'Dune Ranger', type: 'leathers', price: 0,
    perkText: '+25% headshot, +20% direct-hit damage', mods: { headshot: 0.25, direct: 0.2 },
    colors: { top: 0x8a5a32, tunic: 0xe4c08a, bottom: 0x6f7c3c, boots: 0x7a4a2a, vest: 0x8a5a32, scarf: 0x18a7a0, belt: 0x4a2a18, wrap: 0xece0c4 },
    bow: { wood: 0x5e2e1c, trim: 0xe0b45c, grip: 0x44562a, gem: 0xe8c890 },
    build(ctx) {
      const { B, J, C } = ctx;
      // cropped vest in two halves laced over an open front, bare midriff, ultra low shorts and gun-belt
      bodice(ctx, 1.375, 1.635, C.vest, 0xe8c890, { lace: false, inf: 0.02, relax: 45, sub: 1, coverAt: 0.004, rough: 0.62, trimInf: 0.01, even: 0.045, open: 0.062, trimMat: { rough: 0.45, outline: 0 } });
      if (ctx.real) laceUp(ctx, 0xe8c890, 0.062, { from: 0.115, rows: [[0, 0.11, 4], [0.135, 0.158, 1]] });
      if (ctx.lowShorts) ctx.lowShorts(C.bottom, null, 0.2, { rough: 0.7, belt: C.belt, buckle: GOLD });
      else { shorts(ctx, C.bottom, 0.2, { top: 1.18, rough: 0.7 }); ctx.torsoShell(1.165, 1.215, C.belt, 0.03, { rough: 0.5 }); }
      if (ctx.real) {   // pouch hanging straight from the low belt, against the hip
        const { P, J: H } = ctx.real, y = H.hips[1] - 0.045; let w = 0; for (let i = 0; i < P.length; i += 3) if (Math.abs(P[i + 1] - y) < 0.05 && Math.abs(P[i + 2]) < 0.05 && ctx.armShare(i / 3) < 0.05) w = Math.max(w, -P[i]);
        ctx.rig.add('hips', xf(box(0.04, 0.095, 0.085, 0.014), [-w - 0.024, y, 0.01], [0, 0, -0.06]), C.belt, { rough: 0.5 });
      } else ctx.add('hips', xf(box(0.05, 0.1, 0.09, 0.015), [-0.285, 1.14, 0.01], [0, 0, -0.12]), C.belt, { rough: 0.5 });
      ctx.limbShell('thigh', 0.4, 0.46, C.belt, 0.012, { side: 'R', rough: 0.5 });              // thigh strap
      ctx.limbShell('shin', 0.0, 1.0, C.boots, 0.016, { rough: 0.45 });
      ctx.limbShell('thigh', 0.86, 1.03, C.boots, 0.016, { rough: 0.45 });
      ctx.limbShell('thigh', 0.83, 0.89, tint(C.boots, 0.7), 0.026, { rough: 0.45 });
      ctx.limbShell('foreArm', 0.2, 0.95, stripes(C.wrap, tint(C.wrap, 0.8), 0.03, 0.6), 0.012, { rough: 0.8 });
      armRing(ctx, 'upperArm', 0.32);
      // quiver on the back
      ctx.add('chest', xf(box(0.11, 0.5, 0.08, 0.03), [0.07, 1.42, -0.18], [0.12, 0, -0.45]), tint(C.vest, 0.85), { rough: 0.5 });
      for (let i = 0; i < 3; i++) ctx.add('chest', xf(box(0.025, 0.1, 0.008, 0.004), [0.17 + i * 0.03, 1.69 - i * 0.012, -0.16], [0.12, 0, -0.45]), i === 1 ? 0xffffff : C.scarf);
    },
  },
  sahra_nomad: {
    id: 'sahra_nomad', char: 'sahra', name: 'Mirage Nomad', type: 'robes', price: 1000,
    perkText: '30% wind resistance, longer aim guide', mods: { windResist: 0.3, preview: 0.4 },
    colors: { top: 0xf4efe4, bottom: 0x2a3a8a, boots: 0x8a5a32, robe: 0xf4efe4, robe2: 0x2a3a8a, sash: 0x18a7a0 },
    bow: { wood: 0xf0eade, trim: GOLD, grip: 0x18877c, gem: 0x3ff0d0 },
    build(ctx) {
      const { C } = ctx;
      // desert-dancer cut: wrapped top, bare midriff, coin belt, matching white microskirt, bare arms
      if (ctx.triCups) {   // a front panel of the skirt's translucent silk, sides and back open but for one cord; under it, two solid triangle cups over the bust; the folds run on across them and their edge melts into the silk
        const silk = (x, y, z) => tint(C.robe, 0.965 + 0.017 * (Math.sin(Math.atan2(x, z) * 24) + Math.sin(Math.atan2(x, z) * 37 + 1)));
        const front = 0.012, lining = ctx.triCups(tint(C.robe, 0.92), { rough: 0.45, inf: 0.01, low: 1.402 }); backCord(ctx, 1.388, GOLD, front);
        const neck = 0.13, rise = 0.035; ctx.torsoShell(1.375, 1.635, silk, 0.036, { front, neck, rise, pin: true, relax: 45, sub: 1, coverAt: 9, even: 0.045, rough: 0.34, sheer: true, outline: 0, lining });
        for (const [a, b, inf] of [[1.373, 1.387, 0.052], [1.62, 1.636, 0.044]]) ctx.torsoShell(a, b, GOLD, inf, { ...METAL, front, ...(a > 1.5 ? { neck } : { rise, level: true }), band: true, coverAt: 9, outline: 0 });
      } else bodice(ctx, 1.375, 1.635, C.robe, GOLD, { neck: 0.1, lace: false, rough: 0.45, trimMat: METAL });
      if (ctx.real) crossCord(ctx, 1.63, GOLD); else halter(ctx, 1.63, GOLD);
      mirage(ctx, true);
    },
  },
  sahra_oasis: {
    id: 'sahra_oasis', char: 'sahra', name: 'Oasis Splash', type: 'swimwear', price: 800,
    perkText: '+28% move gauge, faster turn recovery', mods: { move: 0.28, delay: -0.14 },
    colors: { top: 0x18b8b0, bottom: 0xff7a5a, boots: 0xc89a60, lowShoe: 1, heel: 0xe0b040, strawC: 0xf0d898, ribbon: 0xff7a5a },
    bow: { wood: 0x148c80, trim: 0xe0b040, grip: 0xff5a38, gem: 0xffd25a },
    build(ctx) {
      const { B, J, C } = ctx;
      // strapless bandeau in two separate stick-on halves, ultra low shorts with side stripes, navel piercing
      if (ctx.cups) ctx.cups(C.top, 0.052, { rough: 0.58 }); else ctx.torsoShell(1.375, 1.66, C.top, 0.011, { neck: 0.085, rough: 0.4 });
      ctx.add('neck', xf(torus(B.neckR * 1.3, 0.012, 18, 6), [0, B.neckY + 0.02, 0.0], [Math.PI / 2 - 0.35, 0, 0]), C.top, { rough: 0.4 });
      if (ctx.lowShorts) { ctx.lowShorts(C.bottom, 0xffffff, 0.24, { rough: 0.6 }); ctx.navelRing(GOLD, C.top); } else shorts(ctx, C.bottom, 0.24, { top: 1.2, rough: 0.6 });
      for (const s of ['L', 'R']) { const f = J['foot' + s]; ctx.add('foot' + s, xf(box(B.footW + 0.012, 0.02, 0.03, 0.008), [f[0], f[1] - B.footH * 0.05, f[2] + B.footL * 0.35]), C.top); }
      ctx.limbShell('foreArm', 0.85, 0.92, GOLD, 0.012, METAL);
    },
  },
  sahra_silk: {
    id: 'sahra_silk', char: 'sahra', name: 'Mirage Silk', type: 'robes', price: 1000,
    perkText: '30% wind resistance, longer aim guide', mods: { windResist: 0.3, preview: 0.4 },
    colors: { top: 0xf4efe4, bottom: 0x2a3a8a, boots: 0x8a5a32, robe: 0xf4efe4, robe2: 0x2a3a8a, sash: 0x18a7a0 },
    bow: { wood: 0xf0eade, trim: GOLD, grip: 0x18877c, gem: 0x3ff0d0 },
    build(ctx) {
      const { C } = ctx, wide = 0.022;
      // Mirage Nomad with a top of the skirt's silk: lined (solid) cups gathered towards the middle, and a translucent flounce hanging from the band
      const silk = (x, y, z) => tint(C.robe, 0.955 + 0.045 * Math.min(1, Math.abs(x) / 0.04) * Math.sin(Math.atan2(y - 1.47, Math.abs(x) + 0.01) * 24));
      ctx.torsoShell(1.375, 1.635, silk, 0.022, { neck: 0.1, relax: 45, sub: 1, coverAt: 0.004, even: 0.045, rough: 0.34 });
      for (const [a, b] of [[1.375, 1.387], [1.617, 1.635]]) ctx.torsoShell(a, b, GOLD, 0.029, { ...METAL, neck: a > 1.5 ? 0.1 : 0, band: true, outline: 0 });
      halter(ctx, 1.63, GOLD);
      if (ctx.real) {
        const fall = { cut: false, outline: 0 }, pleat = (x, y, z) => tint(C.robe, 0.965 + 0.017 * (Math.sin(Math.atan2(x, z) * 24) + Math.sin(Math.atan2(x, z) * 37 + 1)));
        ctx.torsoShell(1.29, 1.38, pleat, 0.02, { ...fall, rough: 0.34, sheer: true, sub: 1, flare: (t) => wide * (1 - t) });
        ctx.torsoShell(1.286, 1.293, GOLD, 0.022, { ...fall, ...METAL, flare: () => wide });
      }
      mirage(ctx);
    },
  },
  sahra_veil: {
    id: 'sahra_veil', char: 'sahra', name: 'Mirage Veil', type: 'robes', price: 1000,
    perkText: '30% wind resistance, longer aim guide', mods: { windResist: 0.3, preview: 0.4 },
    colors: { top: 0xf4efe4, bottom: 0x2a3a8a, boots: 0x8a5a32, robe: 0xf4efe4, robe2: 0x2a3a8a, sash: 0x18a7a0 },
    bow: { wood: 0xf0eade, trim: GOLD, grip: 0x18877c, gem: 0x3ff0d0 },
    build(ctx) {
      const { C } = ctx, wide = 0.03, lo = 1.29, hi = 1.69;
      // the top is made like the skirt: a loose veil of the same translucent silk with gold hems, worn over a solid strapless band
      ctx.torsoShell(1.385, 1.605, C.robe, 0.016, { relax: 45, sub: 1, coverAt: 0.004, even: 0.045, rough: 0.45, outline: 0 });
      if (ctx.real) {
        const veil = { coverAt: 9, relax: 45, even: 0.045, outline: 0, neck: 0.05 }, pleat = (x, y, z) => tint(C.robe, 0.965 + 0.017 * (Math.sin(Math.atan2(x, z) * 24) + Math.sin(Math.atan2(x, z) * 37 + 1)));
        ctx.torsoShell(lo, hi, pleat, 0.05, { ...veil, sub: 1, rough: 0.34, sheer: true, flare: (t) => wide * Math.max(0, 1 - t * 2.5) });
        ctx.torsoShell(lo - 0.004, lo + 0.004, GOLD, 0.052, { ...METAL, coverAt: 9, outline: 0, flare: () => wide });
        ctx.torsoShell(hi - 0.01, hi, GOLD, 0.052, { ...METAL, coverAt: 9, outline: 0, neck: 0.05, band: true });
      }
      halter(ctx, hi, GOLD);
      mirage(ctx);
    },
  },
};
