// Nyx's outfits (owner: Characters specialist).
import { ball, box, cone, torus, blade, xf, fabric, tint, drape } from '../parts.js';
import { GOLD, METAL, skirt, latheAt, hatProfile } from './kit.js';
import { shorts, panel, bodice, halter, tallBoots } from './fem.js';
import { mirageSilk, gildedStrap } from './sling.js';
import { strapSets } from './straps.js';
import { commonSets } from './common.js';


export default {
  nyx_robes: {   // id kept so existing saves still work
    id: 'nyx_robes', char: 'nyx', name: 'Gothic Allure', type: 'robes', price: 0,
    perkText: '25% wind resistance, much longer aim guide', mods: { windResist: 0.25, preview: 0.7 },
    colors: { top: 0x17151b, bottom: 0x141217, boots: 0x1a181d, robe: 0x1c1a20, silver: 0xe2e6ee, lips: 0x1a1016, shadow: 0x2a2230, platform: 0.085, sole: 0x0e0d10, heel: 0x1a181d },
    hair: { style: 'gothpony', colors: { hair: 0x141218, hair2: 0x2a2632, streak: 0x3a3546 } },
    bow: { wood: 0x17151b, trim: 0xc4c8d2, grip: 0x2a2630, gem: 0xe2e6ee },
    build(ctx) {
      const { B, C } = ctx, SM = { metal: 0.35, rough: 0.3 }, R = ctx.real;
      // sweetheart halter top and fitted shorts, bare midriff
      bodice(ctx, 1.375, 1.64, C.top, C.robe, { lace: false, neck: 0.09, rough: 0.2, even: 0.045 });
      halter(ctx, 1.64, C.robe, 0.009);
      shorts(ctx, C.bottom, 0.2, { top: 1.25, rough: 0.2 });
      // silver hip chains
      for (const s of [1, -1]) for (let i = -1; i < 11; i++) {
        const a = (20 + i * 13) * Math.PI / 180;
        ctx.add('hips', xf(torus(0.017, 0.0048, 12, 6), [s * Math.sin(a) * 0.238, 1.165 + 0.04 * Math.sin(Math.max(0, Math.min(1, i / 6)) * Math.PI / 2), Math.cos(a) * 0.172 - 0.012], [i % 2 ? 0.9 : 0, s * a, 0]), C.silver, SM);
      }
      // sheer stockings: dark tint of her own skin, double garter band
      const sheer = 0x75696b;
      ctx.limbShell('thigh', 0.58, 1.03, sheer, 0.004, { rough: 0.5 });
      ctx.limbShell('shin', 0, 0.75, sheer, 0.004, { rough: 0.5 });
      ctx.limbShell('thigh', 0.55, 0.61, C.top, 0.01, { rough: 0.5 });
      ctx.limbShell('thigh', 0.44, 0.48, C.top, 0.008, { rough: 0.5 });
      ctx.limbShell('shin', 0.62, 1.0, C.boots, 0.016, { rough: 0.2 });
      // choker with a silver drop, black wrist bands
      ctx.add('neck', xf(torus(B.neckR * 1.1, 0.012, 24, 8), [0, B.neckY + 0.03, -0.005], [Math.PI / 2, 0, 0]), C.top, { rough: 0.5 });
      ctx.add('neck', xf(ball(0.013, 0.02, 0.008, 8), [0, B.neckY + 0.008, 0.066]), C.silver, SM);
      ctx.limbShell('foreArm', 0.84, 0.94, C.top, 0.01, { rough: 0.4 });
    },
  },
  nyx_shadow: {   // id kept so existing saves still work
    id: 'nyx_shadow', char: 'nyx', name: 'Silk Weaver', type: 'leathers', price: 1100,
    perkText: '+20% headshot, +30% direct-hit damage', mods: { headshot: 0.2, direct: 0.3 },
    colors: { top: 0xf6f3f4, bottom: 0xf6f3f4, boots: 0xf4f1f3, silk: 0xf8f5f6, trim: 0xd5d9e6, sheer: 0xf3dcd4, rune: 0x5ff2e0, heel: 0xd5d9e6 },
    bow: { wood: 0xe9e6ee, trim: 0xd5d9e6, grip: 0xf3dcd4, gem: 0x5ff2e0 },
    build(ctx) {
      const { B, C } = ctx, SILK = { rough: 0.24 }, SM = { metal: 0.4, rough: 0.25 };
      // strapless V-cut silk top + very low-rise bottom (both opaque, full seat); silver piping on the edges
      if (ctx.garment) {
        const { P, J, rows } = ctx.real, x = (i) => Math.abs(P[i * 3]), y = (i) => P[i * 3 + 1], z = (i) => P[i * 3 + 2], arm = ctx.armShare;
        let by = 0, m = -9; for (const r of rows) if (r[0] > J.hips[1] + 0.2 && r[0] < J.upperArmL[1] - 0.03 && r[4] > m) { m = r[4]; by = r[0]; }
        const top = J.upperArmL[1] - 0.075, low = J.hips[1] - 0.175, sleeve = (i) => (0.42 - arm(i)) * 0.12;
        const cut = (i) => 0.5 + 0.5 * Math.min(1, Math.max(0, (z(i) + 0.06) / 0.12));
        const bust = [(i) => y(i) - by + 0.115, (i) => top - y(i), (i) => (z(i) > 0 ? x(i) - (0.042 + 2 * (ctx.wider ?? 0)) * Math.min(1, Math.max(-1, (y(i) - by + 0.075) / 0.1)) : 1)];
        const brief = [(i) => y(i) - low - cut(i) * Math.max(0, x(i) - 0.035), (i) => J.hips[1] - 0.03 + 0.3 * x(i) - y(i)];
        for (const F of [bust, brief]) {
          ctx.garment([...F, sleeve], 0.008, C.silk, SILK);
          ctx.garment([...F, sleeve, (i) => 0.007 - Math.min(...F.map((f) => f(i)))], 0.011, C.trim, { ...SM, cut: false });
        }
      }
      // semi-sheer silk sleeves and stockings (skin tone showing through white)
      ctx.limbShell('upperArm', 0.5, 1.0, C.sheer, 0.008, SILK);
      ctx.limbShell('foreArm', 0.0, 0.95, C.sheer, 0.01, { ...SILK, flare: 0.03 });
      ctx.limbShell('upperArm', 0.47, 0.52, C.silk, 0.014, SILK);
      ctx.limbShell('foreArm', 0.92, 0.97, C.silk, 0.036, SILK);
      ctx.limbShell('thigh', 0.5, 1.03, C.sheer, 0.005, SILK);
      ctx.limbShell('shin', 0, 1.0, C.sheer, 0.005, SILK);
      ctx.limbShell('thigh', 0.47, 0.54, C.silk, 0.012, SILK);
      // rune circlet
      const [hx, hy, hz] = ctx.headPos(), R = B.headR;
      ctx.add('head', xf(torus(R * 1.04, R * 0.035, 28, 6), [hx, hy + R * 0.48, hz], [Math.PI / 2 - 0.3, 0, 0]), 0xc8c0e0, METAL);
      ctx.add('head', xf(cone(R * 0.09, R * 0.3, 6), [hx, hy + R * 0.78, hz + R * 0.98], [-0.3, 0, 0]), C.rune, { emissive: 0.8, rough: 0.2 });
    },
  },
  nyx_crystal: {
    id: 'nyx_crystal', char: 'nyx', name: 'Amethyst Aegis', type: 'armor', price: 1300,
    hair: { style: 'winepony', colors: { hair: 0x5c2036, hair2: 0x9c3a5a, streak: 0xe0a0b0, brow: 0x3a1420, lips: 0x8a1c3c, shadow: 0x7a2440 } },   // burgundy, matching the outfit
    perkText: '+22 max HP, -30% knockback, -12% move', mods: { hp: 22, knockback: -0.3, move: -0.12 },
    colors: { top: 0x9c3a62, bottom: 0x74284a, boots: 0x8c3458, plate: 0x9c3a62, plate2: 0x8a3056, crystal: 0xd06a88, silver: 0xe8ecff },
    bow: { wood: 0x6a1832, trim: 0xe8ecff, grip: 0x34101c, gem: 0xd8284c },
    build(ctx) {
      const { B, J, C } = ctx, PM = { metal: 0.75, rough: 0.22 };
      const facet = (base) => (x, y, z) => tint(base, 0.82 + 0.32 * (Math.sin(Math.atan2(x, z) * 5) > 0 ? 1 : 0.55) * (0.7 + 0.3 * Math.max(0, z) / 0.15));
      // ultra low shorts with thong straps over the hips, navel piercing
      if (ctx.lowShorts) { ctx.lowShorts(C.bottom, null, 0.2, { rough: 0.5 }); ctx.thongStraps(C.plate); ctx.navelRing(C.silver, C.crystal); }
      else shorts(ctx, C.bottom, 0.2, { top: 1.24 });
      // two stick-on cups joined by a fine silver chain, bare midriff
      if (ctx.cups) { ctx.cups(C.plate, 0.05, { y: 0.326, h: 0.096, end: 0.245, back: 0.035, even: 0, dome: [0.115, 0.345, 0.085], relax: 60, metal: 0.4, rough: 0.46 }); ctx.cupChain(C.silver, 0.05, 0.335); }
      else ctx.torsoShell(1.375, 1.65, C.plate, 0.018, PM);
      ctx.limbShell('thigh', 0.55, 1.0, facet(C.plate), 0.016, PM);
      ctx.limbShell('thigh', 0.53, 0.58, C.silver, 0.024, PM);
      ctx.limbShell('shin', 0.0, 1.0, facet(C.plate), 0.018, PM);
      ctx.limbShell('foreArm', 0.15, 0.95, facet(C.plate), 0.016, { ...PM, flare: 0.015 });
      for (const s of ['L', 'R']) {                       // knee gems
        const k = J['shin' + s]; ctx.add('shin' + s, xf(cone(0.035, 0.1, 5), [k[0], k[1] + 0.02, k[2] + 0.1], [0.4, 0, 0]), C.crystal, { emissive: 0.35, rough: 0.15 });
      }
    },
  },
  nyx_silk: mirageSilk('nyx'),
  nyx_gilded: gildedStrap('nyx'),
  ...strapSets('nyx'),
  ...commonSets('nyx'),
};
