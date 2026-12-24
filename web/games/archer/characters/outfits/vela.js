// Vela's outfits (owner: Characters specialist).
import { ball, box, cyl, torus, blade, xf, fabric, tint, tube } from '../parts.js';
import { loft } from '../body.js';
import { GOLD as gold, skirt } from './kit.js';
import { shorts, panel, bodice, halter, laceUp, tallBoots, furMantle, circlet, armRing } from './fem.js';
import { mirageSilk, gildedStrap } from './sling.js';
import { strapSets } from './straps.js';
import { commonSets } from './common.js';

export default {
  vela_leathers: {
    id: 'vela_leathers', char: 'vela', name: 'Wildwood Leathers', type: 'leathers', price: 0,
    perkText: '+25% headshot & direct-hit damage', mods: { headshot: 0.25, direct: 0.25 },
    colors: { top: 0x2f9a52, bottom: 0x7a4a2e, boots: 0xa8683a, belt: 0x5a3420 },
    bow: { wood: 0x74301c, trim: 0xe0a03c, grip: 0x1f8a3a, gem: 0x4dffa0 },
    build(ctx) {
      const { J, C } = ctx, silk = (x, y, z) => tint(0xb9794f, 0.97 + (0.03 + 0.1 * Math.min(1, Math.max(0, (1.19 - y) / 0.3))) * Math.sin(Math.atan2(x, z) * 26 + y * 3));   // gathers, softer at the belt
      // fitted sweetheart bodice in two halves laced over an open front + halter, bare midriff, low belt, wrap skirt open on her left leg
      bodice(ctx, 1.3, 1.62, C.top, gold, { neck: 0.085, lace: false, inf: 0.022, relax: 45, sub: 1, coverAt: 0.004, rough: 0.66, trimInf: 0.016, trimDrop: 0.008, open: 0.065, trimMat: { metal: 0.8, rough: 0.3, outline: 0 } });
      halter(ctx, 1.62, gold);
      if (ctx.real) laceUp(ctx, 0xe8c070, 0.065);
      ctx.brief?.(tint(C.bottom, 0.7));   // opaque briefs under the skirt
      panel(ctx, 1.19, 0.72, [0.236, 0.172], [0.285, 0.255], -170, ctx.wrap ?? 12, silk, { slant: 0.17, seg: 110, folds: 0.018, rough: 0.34, sheer: true, hem: gold });
      panel(ctx, 1.19, 0.86, [0.234, 0.17], [0.28, 0.25], 100, 190, silk, { seg: 50, folds: 0.018, rough: 0.34, sheer: true, hem: gold });
      ctx.torsoShell(1.165, 1.205, C.belt, 0.03, { rough: 0.5 });
      ctx.add('hips', xf(ball(0.036, 0.036, 0.016, 14), [0, 1.185, 0.165]), gold, { metal: 0.9, rough: 0.25 });
      tallBoots(ctx, C.boots, tint(C.boots, 0.75), 0.6);
      for (const s of ['L', 'R']) for (let i = 0; i < 6; i++) { const p = J['shin' + s]; ctx.add('shin' + s, xf(box(0.055, 0.009, 0.012, 0.004), [p[0], p[1] - 0.07 - i * 0.055, p[2] + 0.075 - i * 0.004], [0, 0, i % 2 ? 0.5 : -0.5]), 0xe8c070, { outline: 0 }); }
      ctx.limbShell('foreArm', 0.25, 0.92, 0x6b3a22, 0.012, { flare: 0.012 });     // bracers
      ctx.limbShell('foreArm', 0.28, 0.33, gold, 0.02, { metal: 0.9, rough: 0.3 });
      armRing(ctx, 'upperArm', 0.42);
      furMantle(ctx, -1, 0x6a4a36);
      circlet(ctx, 0xc8783a, 0x7a3f1e);
      // quiver on the back
      const q = cyl(0.06, 0.05, 0.5, 12); xf(q, [-0.06, 1.45, -0.18], [0.15, 0, 0.5]); ctx.add('chest', q, 0x6b3a22);
      for (let i = 0; i < 3; i++) ctx.add('chest', xf(blade(0.12, 0.035, 0.012), [0.06 + i * 0.03, 1.7 - i * 0.01, -0.14 - i * 0.015], [0.15, 0, 0.5 + i * 0.1]), i === 1 ? 0xffffff : 0xe24a3a);
    },
  },
  vela_robes: {
    id: 'vela_robes', char: 'vela', name: 'Starweave Robes', type: 'robes', price: 900,
    hair: { style: 'highpony', colors: { hair: 0xd4d8e2, hair2: 0xffffff, brow: 0x6e6a72 } },   // white high ponytail
    perkText: '30% wind resistance, longer aim guide', mods: { windResist: 0.3, preview: 0.6 },
    colors: { top: 0x5a2fb0, bottom: 0x5a2fb0, boots: 0x2a1840, robe: 0x5a2fb0, robe2: 0x3a1c80, bust: 0xc6a596 },
    bow: { wood: 0x1e1856, trim: gold, grip: 0xb47e66, gem: 0xc89bff },
    build(ctx) {
      const { B, C } = ctx;
      const silk = (x, y, z) => tint(C.robe, 0.72 + 0.4 * Math.min(1, Math.max(0, (y - 0.3) / 1.0)));
      // strapless star-silk bodice, worn short: fitted shorts, tall boots, bare arms
      bodice(ctx, 1.2, 1.61, C.bust, gold, { lace: ctx.cords ? false : undefined, relax: 25, rough: 0.32, trimMat: { metal: 0.8, rough: 0.3 } });
      if (ctx.cords) laceUp(ctx, gold, 0.013, { from: 0.15, rows: [[0, 0.2, 6]] });   // Ridgeline: real cords instead of a painted front
      shorts(ctx, C.robe2, 0.16, { top: 1.22 });
      ctx.torsoShell(1.25, 1.3, gold, 0.022, { metal: 0.8, rough: 0.3 });             // cinched sash
      ctx.limbShell('shin', 0.35, 1.0, C.boots, 0.013);
      ctx.limbShell('shin', 0.33, 0.38, gold, 0.02, { metal: 0.8, rough: 0.3 });
      ctx.add('neck', xf(torus(B.neckR * 1.12, 0.014, 20, 8), [0, B.neckY + 0.03, -0.005], [Math.PI / 2, 0, 0]), gold, { metal: 0.9, rough: 0.25 });
      ctx.add('neck', xf(ball(0.022, 0.028, 0.014, 8), [0, B.neckY + 0.012, 0.062]), 0xbff2ff, { emissive: 0.8, rough: 0.2 });
      const [hx, hy, hz] = ctx.headPos();
      ctx.add('head', xf(torus(B.headR * 1.02, 0.01, 24, 6), [hx, hy + B.headR * 0.42, hz], [Math.PI / 2 - 0.25, 0, 0]), gold, { metal: 0.9, rough: 0.25 });
      ctx.add('head', xf(ball(0.025, 0.03, 0.015, 8), [hx, hy + B.headR * 0.62, hz + B.headR * 0.95]), 0xc89bff, { emissive: 0.9 });
    },
  },
  vela_lagoon: {
    id: 'vela_lagoon', char: 'vela', name: 'White Sands', type: 'swimwear', price: 800,
    hair: { style: 'straight', colors: { hair: 0xd9ad5c, hair2: 0xf8e2a4, brow: 0x7a5a30 } },     // long straight blonde
    perkText: '+28% move gauge, faster turn recovery', mods: { move: 0.28, delay: -0.12 },
    colors: { top: 0xfafafa, bottom: 0xfafafa, boots: 0xf6f4f2, sole: 0xffffff, heel: 0xe0b040, lowShoe: 1, platform: 0.055 },
    bow: { wood: 0xf0ece4, trim: 0xe0b040, grip: 0xf4f0ea, gem: 0xffd25a },
    build(ctx) {
      const { C } = ctx;
      ctx.bikini(C.top, gold);
      ctx.limbShell('shin', 0.93, 0.965, C.boots, 0.01, { rough: 0.3 });      // ankle strap
      armRing(ctx, 'upperArm', 0.4);
      ctx.limbShell('foreArm', 0.84, 0.9, gold, 0.012, { metal: 0.9, rough: 0.25 });
    },
  },
  vela_silk: mirageSilk('vela'),
  vela_gilded: gildedStrap('vela'),
  ...strapSets('vela'),
  ...commonSets('vela'),
};
