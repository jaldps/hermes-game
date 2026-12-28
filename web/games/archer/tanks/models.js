// The six tanks. Each entry gives its running gear, its pivots and functions that place the plates of hull, turret, cradle
// (gun mount) and barrel. Axes: +x forward, +y up, +z towards the player; ground at y = 0. Kits add their own modules.
import { prism, box, turned, rodX, rodY, rodZ, ball, ring, at, PAINT, TRIM, STEEL, DARK, RUBBER, GLASS } from './kit.js';

const M = { metal: 0.75, rough: 0.38 }, GUN = 0x3a3e45, LAMP = 0xffeebb;
/** headlight pair with a guard */
const lamps = (p, x, y, z, r = 0.07, col = LAMP) => p.pair('hull', (s) => at(turned([[-0.05, r * 0.7], [0.03, r * 1.15], [0.05, r * 1.15]], 14), x, y, s * z), STEEL, M) ?? p.pair('hull', (s) => at(turned([[0.0, r], [0.045, r * 0.8], [0.06, 0]], 14), x + 0.02, y, s * z), col, { glow: 1.6, rough: 0.2 });
const hooks = (p, x, y, z) => p.pair('hull', (s) => at(ring(0.05, 0.018, 12), x, y, s * z, 0, 0, Math.PI / 2), STEEL, M);
const bolts = (p, node, list, r = 0.022) => { for (const [x, y, z] of list) p.add(node, at(rodZ(r, 0.03, 6), x, y, z), STEEL, M); };
const hatch = (p, node, x, y, z, r = 0.15) => { p.add(node, at(rodY(r * 1.15, 0.05, 18), x, y, z), TRIM); p.add(node, at(rodY(r, 0.05, 18, r * 0.8), x, y + 0.045, z), PAINT); p.add(node, at(box(0.1, 0.035, 0.04), x - r * 0.9, y + 0.05, z), STEEL, M); p.add(node, at(ring(0.035, 0.011, 10), x + 0.03, y + 0.085, z), STEEL, M); };
const periscope = (p, node, x, y, z) => { p.add(node, at(box(0.09, 0.09, 0.12), x, y, z), TRIM); p.add(node, at(box(0.02, 0.05, 0.09, 0.005), x + 0.05, y + 0.01, z), GLASS, { rough: 0.12, metal: 0.4, glow: 0.35 }); };
const antenna = (p, node, x, y, z, h, flag) => { p.add(node, at(rodY(0.03, 0.07, 8), x, y, z), DARK); p.add(node, at(rodY(0.009, h, 5, 0.005), x, y + h / 2, z), DARK, M); if (flag) p.add(node, at(prism([[0, 0], [-0.3, 0.07], [0, 0.14]], 0.012, 0), x - 0.005, y + h - 0.16, z), flag, { rough: 0.9, metal: 0 }); };
const grille = (p, x, y, z, w, d, n = 6) => { p.add('hull', at(box(w, 0.03, d), x, y, z), DARK); for (let i = 0; i < n; i++) p.add('hull', at(box(0.025, 0.03, d * 0.9, 0.006), x - w / 2 + (i + 0.5) * w / n, y + 0.022, z), STEEL, M); };
const crate = (p, node, x, y, z, w, h, d, col) => { p.add(node, at(box(w, h, d, 0.018), x, y, z), col ?? TRIM); p.add(node, at(box(w * 1.03, 0.02, d * 1.03, 0.004), x, y + h * 0.22, z), DARK); };
const roll = (p, node, x, y, z, r, l, col) => { p.add(node, at(rodZ(r, l, 12), x, y, z), col, { rough: 1, metal: 0 }); for (const s of [-0.3, 0.3]) p.add(node, at(rodZ(r * 1.06, 0.03, 12), x, y, z + s * l), DARK, { rough: 0.9, metal: 0 }); };
/** row of thick armour blocks along a hull side */
const bricks = (p, x0, x1, y, z, n, w = 0.2, h = 0.17) => p.pair('hull', (s) => at(box(w, h, 0.09, 0.02), x0, y, s * z), PAINT) ?? (() => { for (let i = 1; i < n; i++) p.pair('hull', (s) => at(box(w, h, 0.09, 0.02), x0 + (x1 - x0) * i / (n - 1), y, s * z), PAINT); })();
/** barrel tube from the cradle to length L */
function tube(p, L, r, o = {}) {
  p.add('barrel', turned([[0, r * 1.45], [L * 0.24, r * 1.4], [L * 0.27, r * 1.12], [L * 0.94, r * 0.92], [L * 0.94, 0.0001]], 20), o.color ?? PAINT, { rough: 0.45, metal: 0.3 });
  if (o.sleeve) p.add('barrel', turned([[L * o.sleeve - 0.12, r], [L * o.sleeve - 0.08, r * 1.5], [L * o.sleeve + 0.1, r * 1.5], [L * o.sleeve + 0.14, r]], 18), TRIM);
  for (const k of o.rings ?? []) p.add('barrel', at(rodX(r * 1.18, 0.03, 18), L * k, 0), STEEL, M);
  const b = o.brake ?? 1;
  if (b === 0) p.add('barrel', turned([[L * 0.92, r * 0.95], [L * 0.94, r * 1.25], [L, r * 1.25], [L, r * 0.7], [L * 0.9, r * 0.66]], 18), GUN, M);
  else { for (let i = 0; i < b; i++) { const x = L - 0.045 - i * 0.12; p.add('barrel', at(box(0.07, r * 2.7, r * 3.5, 0.02), x, 0), GUN, M); } p.add('barrel', turned([[L - b * 0.12 - 0.05, r * 1.15], [L, r * 1.15], [L + 0.005, r * 0.7], [L - 0.1, r * 0.66]], 18), GUN, M); }
  p.add('barrel', at(rodX(r * 0.68, 0.01, 16), L - 0.05, 0), 0x050506, { rough: 1, metal: 0 });
}

/** what a kit bolts on. T: the tank's own mounting points */
function modules(p, k, T) {
  const [sx0, sx1, sy, sz] = T.side, [tx, ty, tz] = T.roof, [ex, ey, ez] = T.rear;
  if (k.type === 'armor') {
    bricks(p, sx0, sx1, sy, sz, T.bricks ?? 6); for (const [x, y, z, rz] of T.cheek ?? []) p.pair('turret', (s) => at(box(0.2, 0.2, 0.08, 0.02), x, y, s * z, rz ?? 0), PAINT);
    for (const [x, y, rz] of T.nose ?? []) for (const z of [-0.36, -0.12, 0.12, 0.36]) p.add('hull', at(box(0.17, 0.08, 0.2, 0.02), x, y, z, rz), PAINT);
  } else if (k.type === 'optics') {
    p.add('turret', at(rodZ(0.05, tz * 2.5, 12), tx - 0.06, ty + 0.15, 0), TRIM); p.add('turret', at(rodY(0.05, 0.16, 10), tx - 0.06, ty + 0.07, 0), STEEL, M);
    p.pair('turret', (s) => at(box(0.13, 0.13, 0.12), tx - 0.05, ty + 0.15, s * tz * 1.22), TRIM); p.pair('turret', (s) => at(rodX(0.045, 0.03, 14), tx + 0.02, ty + 0.15, s * tz * 1.22), GLASS, { glow: 1.1, rough: 0.1, metal: 0.3 });
    p.add('dish', at(turned([[-0.02, 0.02], [0.0, 0.1], [0.05, 0.17], [0.06, 0.17], [0.02, 0.1], [0.01, 0.0001]], 18), 0, 0.12, 0), 0xd9dde2, { metal: 0.3, rough: 0.4 }); p.add('dish', rodY(0.022, 0.16, 8), STEEL, M); p.add('dish', at(ball(0.03, 8), 0.1, 0.12), k.trim, { glow: 0.8 });
  } else if (k.type === 'engine') {
    p.pair('hull', (s) => at(turned([[-0.26, 0.05], [-0.24, 0.085], [0.2, 0.085], [0.24, 0.05]], 14), ex + 0.02, ey + 0.02, s * ez), STEEL, M); p.pair('hull', (s) => at(rodX(0.055, 0.12, 12), ex - 0.28, ey + 0.05, s * ez, -0.35), GUN, M); p.pair('hull', (s) => at(rodX(0.045, 0.02, 12), ex - 0.345, ey + 0.075, s * ez, -0.35), 0xff9a3c, { glow: 1.2 });
    p.pair('hull', (s) => at(rodZ(0.13, 0.26, 16), ex + 0.36, ey + 0.05, s * (ez - 0.1)), TRIM); for (const q of [-0.09, 0.09]) p.pair('hull', (s) => at(rodZ(0.136, 0.02, 16), ex + 0.36, ey + 0.05, s * (ez - 0.1) + q), STEEL, M);
  } else {
    p.add('turret', at(box(0.26, 0.13, 0.2), tx - 0.2, ty + 0.08, tz * 0.75), 0x5b5a3a); p.add('turret', at(rodX(0.028, 0.44, 10), tx + 0.12, ty + 0.13, tz * 0.75), GUN, M); p.add('turret', at(rodX(0.04, 0.12, 10), tx + 0.02, ty + 0.13, tz * 0.75), DARK, M);
    for (let i = 0; i < 3; i++) p.pair('turret', (s) => at(turned([[-0.09, 0.034], [0.05, 0.034], [0.06, 0.028], [0.06, 0]], 10), T.smoke[0] + i * 0.035, T.smoke[1] - i * 0.02, s * (T.smoke[2] + i * 0.035), 0.5, 0, -s * 0.35), GUN, M);
  }
}

// ------------------------------------------------------------------ the tanks
const falcon = {
  gear: { kind: 'steel', z: 0.5, w: 0.24, road: [[-0.72, 0.2, 0.17], [-0.36, 0.17, 0.15], [0, 0.17, 0.15], [0.36, 0.17, 0.15], [0.72, 0.2, 0.17]], ends: [[-1.02, 0.36, 0.15], [1.04, 0.38, 0.14]], shoes: 46 },
  turret: [-0.1, 0.86], gun: [0.26, 0.2], len: 1.28, height: 1.62, yaw: -0.36, hit: { hull: [0.61, 0.50, 0.35], tur: [0.02, 0.22, 0.33] },
  side: [-0.82, 0.86, 0.6, 0.66], roof: [-0.02, 0.4, 0.28], rear: [-0.98, 0.84, 0.44], cheek: [[0.16, 0.2, 0.35, -0.1], [-0.12, 0.2, 0.37]], nose: [[1.0, 0.76, -0.62]], smoke: [0.2, 0.3, 0.36],
  hull(p) {
    p.add('hull', prism([[-1.16, 0.4], [-1.0, 0.24], [0.96, 0.24], [1.22, 0.5], [1.12, 0.62], [0.62, 0.86], [-1.06, 0.86], [-1.2, 0.66]], 0.72), PAINT);
    p.pair('hull', (s) => at(prism([[-1.2, 0.6], [1.16, 0.6], [1.08, 0.68], [0.62, 0.84], [-1.08, 0.84], [-1.2, 0.72]], 0.3, 0.025), 0, 0, s * 0.5), PAINT);
    p.add('hull', at(box(0.02, 0.1, 0.24), 0.82, 0.78, 0.0, -0.45), GLASS, { glow: 0.3, rough: 0.1, metal: 0.4 }); lamps(p, 1.12, 0.66, 0.46); hooks(p, 1.16, 0.42, 0.26);
    grille(p, -0.82, 0.87, 0, 0.42, 0.62); crate(p, 'hull', -0.34, 0.9, -0.52, 0.42, 0.13, 0.2); roll(p, 'hull', -1.12, 0.94, 0, 0.1, 0.72, 0x6b6a4a); p.add('hull', at(rodX(0.018, 0.9, 6), 0.15, 0.87, 0.6), 0x8a6a3e, { rough: 0.9, metal: 0 }); p.add('hull', at(box(0.16, 0.03, 0.12), 0.66, 0.87, 0.6), STEEL, M);
  },
  top(p, k) {
    p.add('turret', at(rodY(0.36, 0.08, 24), 0, 0), DARK);
    p.add('turret', prism([[-0.46, 0.06], [0.3, 0.04], [0.46, 0.16], [0.3, 0.38], [-0.34, 0.42], [-0.52, 0.3]], 0.62, 0.05), PAINT); p.add('turret', prism([[-0.7, 0.12], [-0.46, 0.08], [-0.46, 0.36], [-0.7, 0.34]], 0.5, 0.03), PAINT);
    hatch(p, 'turret', -0.22, 0.42, -0.12); periscope(p, 'turret', 0.12, 0.44, 0.16); antenna(p, 'turret', -0.6, 0.36, -0.2, 0.75, k.trim);
    p.add('cradle', prism([[-0.12, -0.15], [0.14, -0.12], [0.2, 0], [0.14, 0.13], [-0.12, 0.16]], 0.36, 0.04), TRIM); tube(p, 1.28, 0.062, { sleeve: 0.56, brake: k.type === 'gunnery' ? 2 : 1 });
  },
};
const bulwark = {
  gear: { kind: 'steel', z: 0.6, w: 0.32, road: [[-0.9, 0.22, 0.19], [-0.54, 0.2, 0.18], [-0.18, 0.2, 0.18], [0.18, 0.2, 0.18], [0.54, 0.2, 0.18], [0.9, 0.22, 0.19]], ends: [[-1.2, 0.46, 0.18], [1.22, 0.46, 0.17]], shoes: 50 },
  turret: [-0.06, 1.02], gun: [0.42, 0.25], len: 1.3, height: 1.95, yaw: -0.36, hit: { hull: [0.69, 0.58, 0.42], tur: [0.00, 0.27, 0.36] },
  side: [-0.98, 1.0, 0.86, 0.83], bricks: 7, roof: [-0.05, 0.52, 0.34], rear: [-1.2, 1.0, 0.56], cheek: [[0.3, 0.26, 0.48, -0.15], [0.06, 0.27, 0.51], [-0.18, 0.27, 0.51]], nose: [[1.12, 0.92, -0.5]], smoke: [0.3, 0.4, 0.46],
  hull(p) {
    p.add('hull', prism([[-1.38, 0.5], [-1.2, 0.28], [1.16, 0.28], [1.42, 0.56], [1.36, 0.74], [0.8, 1.0], [-1.26, 1.02], [-1.42, 0.8]], 0.86, 0.04), PAINT);
    p.pair('hull', (s) => at(prism([[-1.4, 0.74], [1.36, 0.74], [1.24, 0.86], [0.8, 0.98], [-1.26, 1.0], [-1.4, 0.88]], 0.4, 0.03), 0, 0, s * 0.62), PAINT);
    for (let i = 0; i < 5; i++) p.pair('hull', (s) => at(box(0.5, 0.36, 0.05, 0.02), -1.04 + i * 0.52, 0.62, s * 0.8), i % 2 ? PAINT : TRIM);
    bolts(p, 'hull', Array.from({ length: 10 }, (_, i) => [-1.24 + i * 0.27, 0.74, 0.83])); lamps(p, 1.3, 0.82, 0.58, 0.08); hooks(p, 1.36, 0.5, 0.3);
    p.add('hull', at(box(0.16, 0.12, 0.32), 0.98, 0.98, -0.24, -0.4), TRIM); p.add('hull', at(box(0.02, 0.05, 0.24), 1.07, 0.98, -0.24, -0.4), GLASS, { glow: 0.3, rough: 0.1 });
    grille(p, -0.98, 1.03, 0, 0.46, 0.7, 7); crate(p, 'hull', -0.36, 1.08, 0.66, 0.5, 0.15, 0.2); p.pair('hull', (s) => at(rodX(0.022, 1.2, 6), 0.3, 1.02, s * 0.5), 0x4a4d54, M);
  },
  top(p, k) {
    p.add('turret', at(rodY(0.46, 0.1, 26), 0, 0), DARK);
    p.add('turret', prism([[-0.56, 0.05], [0.44, 0.05], [0.62, 0.2], [0.44, 0.5], [-0.5, 0.54], [-0.62, 0.36]], 0.86, 0.06), PAINT); p.add('turret', prism([[-0.86, 0.16], [-0.58, 0.1], [-0.58, 0.48], [-0.86, 0.44]], 0.72, 0.03), TRIM);
    hatch(p, 'turret', -0.26, 0.54, -0.2, 0.18); hatch(p, 'turret', -0.26, 0.54, 0.22, 0.14); periscope(p, 'turret', 0.2, 0.55, -0.22); antenna(p, 'turret', -0.74, 0.46, -0.28, 0.8); for (let i = 0; i < 4; i++) p.add('turret', at(rodY(0.055, 0.2, 10), -0.73, 0.5, -0.02 + i * 0.13), 0xc9a24a, M);
    p.add('cradle', prism([[-0.16, -0.21], [0.16, -0.19], [0.26, -0.06], [0.26, 0.08], [0.16, 0.2], [-0.16, 0.22]], 0.5, 0.05), PAINT); tube(p, 1.3, 0.098, { rings: [0.5, 0.56], brake: k.type === 'gunnery' ? 3 : 2 });
  },
};
const tempest = {
  gear: { kind: 'steel', z: 0.54, w: 0.26, road: [[-0.86, 0.2, 0.17], [-0.44, 0.18, 0.16], [-0.02, 0.18, 0.16], [0.4, 0.18, 0.16], [0.82, 0.2, 0.17]], ends: [[-1.14, 0.4, 0.16], [1.12, 0.42, 0.16]], shoes: 48 },
  turret: [-0.36, 0.92], gun: [-0.02, 0.34], len: 0.98, height: 1.8, yaw: -0.4, hit: { hull: [0.66, 0.52, 0.38], tur: [0.05, 0.36, 0.36] }, recoil: 0.1,
  side: [-0.92, 0.84, 0.66, 0.71], roof: [-0.1, 0.12, 0.3], rear: [-1.12, 0.86, 0.5], cheek: [[-0.02, 0.2, 0.42]], nose: [[1.12, 0.66, -1.1]], smoke: [0.24, 0.14, 0.38],
  hull(p, k) {
    p.add('hull', prism([[-1.3, 0.44], [-1.14, 0.26], [1.08, 0.26], [1.3, 0.48], [1.24, 0.72], [1.02, 0.82], [-1.24, 0.86], [-1.34, 0.7]], 0.78, 0.035), PAINT);
    p.pair('hull', (s) => at(prism([[-1.32, 0.64], [1.22, 0.62], [1.14, 0.76], [-1.24, 0.84], [-1.32, 0.76]], 0.32, 0.025), 0, 0, s * 0.54), PAINT);
    p.add('hull', prism([[0.34, 0.8], [1.16, 0.76], [1.08, 1.02], [0.9, 1.22], [0.4, 1.24]], 0.94, 0.05), PAINT);                   // cab
    p.pair('hull', (s) => at(box(0.02, 0.19, 0.36, 0.008), 1.02, 1.1, s * 0.22, 0.7), GLASS, { glow: 0.25, rough: 0.08, metal: 0.5 }); p.pair('hull', (s) => at(box(0.26, 0.17, 0.02, 0.008), 0.68, 1.09, s * 0.475), GLASS, { glow: 0.2, rough: 0.08, metal: 0.5 }); p.add('hull', at(box(0.16, 0.03, 0.98), 0.98, 1.24, 0, 0.1), TRIM);
    lamps(p, 1.22, 0.7, 0.44); hooks(p, 1.24, 0.44, 0.28); for (const z of [-0.3, 0, 0.3]) p.add('hull', at(ball(0.04, 10), 0.84, 1.26, z), k.trim, { glow: 1.4 });
    grille(p, 0.12, 0.86, 0, 0.3, 0.6, 5); crate(p, 'hull', -1.12, 0.92, -0.5, 0.3, 0.14, 0.24); antenna(p, 'hull', 0.42, 1.24, -0.4, 0.62);
  },
  top(p, k) {
    p.add('turret', at(rodY(0.36, 0.1, 24), 0, 0), DARK); p.add('turret', at(box(0.62, 0.1, 0.66, 0.03), 0, 0.09), PAINT); p.pair('turret', (s) => at(prism([[-0.26, 0.1], [0.24, 0.1], [0.08, 0.44], [-0.12, 0.44]], 0.07, 0.015), 0, 0, s * 0.35), TRIM); p.pair('turret', (s) => at(rodZ(0.07, 0.1, 14), -0.02, 0.34, s * 0.36), STEEL, M);
    // launcher: a block of eight tubes
    p.add('barrel', at(box(0.9, 0.5, 0.58, 0.03), 0.28, 0.02), PAINT); p.add('barrel', at(box(0.07, 0.56, 0.64, 0.02), 0.62, 0.02), TRIM); p.add('barrel', at(box(0.07, 0.56, 0.64, 0.02), -0.06, 0.02), TRIM);
    for (let i = 0; i < 8; i++) { const y = 0.02 + (i < 4 ? 0.12 : -0.12), z = -0.21 + (i % 4) * 0.14; p.add('barrel', turned([[0.7, 0.066], [0.94, 0.066], [0.94, 0.052], [0.66, 0.052]], 14).translate(0, y, z), GUN, M); p.add('barrel', turned([[0.78, 0.05], [0.86, 0.035], [0.92, 0]], 12).translate(0, y, z), i % 3 ? 0xd9dde2 : k.trim, { glow: 0.25, rough: 0.35 }); p.add('barrel', at(rodX(0.05, 0.05, 12), -0.19, y, z), DARK); }
    p.add('cradle', at(rodZ(0.05, 0.7, 12), 0, 0), STEEL, M);
  },
};
const viper = {
  gear: { kind: 'steel', z: 0.52, w: 0.26, road: [[-0.84, 0.19, 0.17], [-0.5, 0.18, 0.17], [-0.16, 0.18, 0.17], [0.18, 0.18, 0.17], [0.52, 0.18, 0.17], [0.84, 0.19, 0.17]], ends: [[-1.14, 0.33, 0.14], [1.14, 0.34, 0.14]], shoes: 48 },
  turret: [-0.02, 0.68], gun: [0.34, 0.22], len: 1.62, height: 1.36, yaw: -0.34, hit: { hull: [0.67, 0.42, 0.32], tur: [-0.02, 0.20, 0.31] },
  side: [-0.92, 0.92, 0.48, 0.68], roof: [-0.2, 0.42, 0.26], rear: [-1.1, 0.68, 0.46], cheek: [[0.2, 0.16, 0.42, -0.2], [-0.08, 0.2, 0.45, -0.1]], nose: [[1.12, 0.56, -0.42]], smoke: [0.16, 0.26, 0.42],
  hull(p, k) {
    p.add('hull', prism([[-1.3, 0.36], [-1.12, 0.22], [1.1, 0.22], [1.36, 0.42], [1.3, 0.5], [0.66, 0.7], [-1.16, 0.7], [-1.34, 0.56]], 0.76, 0.03), PAINT);
    p.pair('hull', (s) => at(prism([[-1.32, 0.5], [1.3, 0.48], [1.2, 0.55], [0.66, 0.68], [-1.16, 0.68], [-1.32, 0.6]], 0.32, 0.02), 0, 0, s * 0.52), PAINT);
    p.pair('hull', (s) => at(prism([[-1.1, 0.34], [1.02, 0.34], [1.1, 0.5], [-1.16, 0.5]], 0.03, 0.01), 0, 0, s * 0.665), TRIM);
    p.pair('hull', (s) => at(prism([[0, 0], [0.24, 0.0], [0.02, 0.075]], 0.05, 0.006), 1.0, 0.585, s * 0.34, -0.3), LAMP, { glow: 1.5, rough: 0.2 });        // narrow slanted lamps
    grille(p, -0.92, 0.71, 0, 0.42, 0.6, 7); crate(p, 'hull', -0.98, 0.76, 0.52, 0.34, 0.12, 0.2); p.add('hull', at(prism([[0, 0], [-0.34, 0], [-0.42, 0.2], [-0.1, 0.06]], 0.03, 0.008), -0.92, 0.72, -0.5), k.trim);
  },
  top(p, k) {
    p.add('turret', at(rodY(0.42, 0.06, 24), 0, 0), DARK);
    p.add('turret', prism([[-0.72, 0.03], [0.44, 0.03], [0.58, 0.12], [0.16, 0.36], [-0.4, 0.42], [-0.8, 0.22]], 0.78, 0.05), PAINT);
    hatch(p, 'turret', -0.34, 0.42, -0.16, 0.14); periscope(p, 'turret', -0.04, 0.42, 0.18); antenna(p, 'turret', -0.66, 0.3, -0.26, 0.56, k.trim); p.pair('turret', (s) => at(prism([[-0.5, 0.14], [0.2, 0.1], [0.28, 0.16], [-0.44, 0.22]], 0.02, 0.006), 0, 0, s * 0.45), TRIM);
    p.add('cradle', at(ball(0.2, 18), 0, 0), TRIM); p.add('cradle', turned([[0, 0.17], [0.26, 0.11], [0.28, 0.07]], 18), PAINT); tube(p, 1.62, 0.055, { sleeve: 0.62, rings: [0.36], brake: k.type === 'gunnery' ? 2 : 1 });
  },
};
const dunefox = {
  gear: { kind: 'tyre', z: 0.52, w: 0.27, road: [[-0.86, 0.3, 0.3], [0.02, 0.3, 0.3], [0.86, 0.3, 0.3]], ends: [], shoes: 0 },
  turret: [-0.06, 0.98], gun: [0.24, 0.19], len: 1.14, height: 1.72, yaw: -0.4, hit: { hull: [0.62, 0.60, 0.35], tur: [0.00, 0.20, 0.31] },
  side: [-0.8, 0.78, 0.82, 0.58], bricks: 5, roof: [-0.02, 0.38, 0.26], rear: [-1.08, 0.98, 0.4], cheek: [[0.1, 0.2, 0.34]], nose: [[1.08, 0.82, -0.7]], smoke: [0.18, 0.28, 0.34],
  hull(p, k) {
    p.add('hull', prism([[-1.22, 0.62], [-1.1, 0.42], [1.0, 0.4], [1.28, 0.62], [1.2, 0.72], [0.66, 0.98], [-1.02, 0.98], [-1.26, 0.8]], 0.74, 0.04), PAINT);
    for (const x of [-0.86, 0.02, 0.86]) { p.pair('hull', (s) => at(prism([[-0.4, 0], [-0.3, 0.14], [0.3, 0.14], [0.4, 0], [0.34, 0], [0.25, 0.08], [-0.25, 0.08], [-0.34, 0]], 0.3, 0.015), x, 0.6, s * 0.52), TRIM); p.add('hull', at(rodZ(0.05, 0.9, 10), x, 0.3), STEEL, M); }
    p.pair('hull', (s) => at(box(0.02, 0.12, 0.24, 0.008), 0.94, 0.87, s * 0.17, 0.98), GLASS, { glow: 0.3, rough: 0.1, metal: 0.4 }); lamps(p, 1.2, 0.72, 0.28, 0.075); hooks(p, 1.24, 0.56, 0.2); p.add('hull', at(rodZ(0.035, 0.8, 10), 1.3, 0.5), STEEL, M);
    p.add('hull', at(turned([[-0.06, 0.13], [-0.07, 0.22], [0.07, 0.22], [0.06, 0.13]], 20), -1.32, 0.78), RUBBER, { rough: 0.95, metal: 0 }); p.add('hull', at(rodX(0.13, 0.08, 14), -1.32, 0.78), TRIM);                     // spare wheel
    for (let i = 0; i < 3; i++) p.add('hull', at(box(0.12, 0.2, 0.09), -0.52 + i * 0.16, 1.08, 0.33), i === 1 ? k.trim : 0x6b6a4a); roll(p, 'hull', -0.86, 1.05, 0, 0.09, 0.66, 0xb9a06c); grille(p, -0.44, 0.99, -0.14, 0.3, 0.3, 4);
  },
  top(p, k) {
    p.add('turret', at(rodY(0.32, 0.08, 22), 0, 0), DARK);
    p.add('turret', prism([[-0.4, 0.05], [0.28, 0.05], [0.42, 0.18], [0.2, 0.36], [-0.32, 0.38], [-0.46, 0.22]], 0.56, 0.045), PAINT);
    hatch(p, 'turret', -0.2, 0.38, -0.1, 0.13); periscope(p, 'turret', 0.06, 0.4, 0.14); antenna(p, 'turret', -0.36, 0.34, -0.2, 0.95, k.trim); antenna(p, 'turret', -0.36, 0.34, 0.2, 0.6);
    p.add('cradle', prism([[-0.1, -0.12], [0.12, -0.1], [0.18, 0], [0.12, 0.11], [-0.1, 0.13]], 0.28, 0.03), TRIM); tube(p, 1.14, 0.052, { rings: [0.4, 0.5, 0.6], brake: k.type === 'gunnery' ? 2 : 1 });
  },
};
const mammoth = {
  gear: { kind: 'steel', z: 0.62, w: 0.36, road: [[-0.86, 0.26, 0.23], [-0.43, 0.24, 0.22], [0, 0.24, 0.22], [0.43, 0.24, 0.22], [0.86, 0.26, 0.23]], ends: [[-1.2, 0.52, 0.2], [1.2, 0.52, 0.2]], shoes: 46 },
  turret: [-0.22, 1.02], gun: [0.12, 0.34], len: 1.0, height: 2.0, yaw: -0.38, hit: { hull: [0.69, 0.60, 0.44], tur: [0.05, 0.36, 0.36] }, recoil: 0.3,
  side: [-0.94, 0.9, 0.88, 0.86], roof: [-0.3, 0.3, 0.4], rear: [-1.2, 1.02, 0.56], cheek: [[-0.1, 0.24, 0.52]], nose: [[1.04, 1.0, -0.5]], smoke: [0.26, 0.2, 0.46],
  hull(p, k) {
    p.add('hull', prism([[-1.38, 0.56], [-1.2, 0.32], [1.12, 0.32], [1.36, 0.6], [1.3, 0.8], [0.86, 1.02], [-1.24, 1.02], [-1.42, 0.84]], 0.86, 0.04), PAINT);
    p.pair('hull', (s) => at(prism([[-1.4, 0.78], [1.3, 0.78], [1.2, 0.9], [0.86, 1.0], [-1.24, 1.0], [-1.4, 0.9]], 0.44, 0.03), 0, 0, s * 0.64), PAINT);
    p.add('hull', at(prism([[-0.02, -0.3], [0.12, -0.34], [0.02, -0.1], [0.0, 0.1], [0.08, 0.26], [-0.06, 0.24], [-0.08, 0]], 1.56, 0.02), 1.6, 0.44), TRIM, { rough: 0.45, metal: 0.4 }); p.pair('hull', (s) => at(box(0.4, 0.07, 0.07), 1.4, 0.46, s * 0.4, -0.1), STEEL, M);   // snow plough
    for (let i = 0; i < 6; i++) p.add('hull', at(box(0.02, 0.09, 0.12, 0.004), 1.69, 0.66, -0.6 + i * 0.24, 0.35, 0.5), 0x17181a);
    lamps(p, 1.22, 0.98, 0.6, 0.085); p.pair('hull', (s) => at(prism([[0, 0], [-0.32, -0.36], [-0.42, -0.36], [-0.14, 0.04]], 0.16, 0.015), -1.3, 0.62, s * 0.3), STEEL, M);                     // recoil spades
    p.add('hull', at(box(0.02, 0.07, 0.4), 1.1, 0.94, -0.12, 1.1), GLASS, { glow: 0.3, rough: 0.1 }); crate(p, 'hull', -1.04, 1.1, 0.62, 0.42, 0.18, 0.3, 0x7a5a36); crate(p, 'hull', -1.04, 1.1, -0.62, 0.42, 0.18, 0.3, 0x7a5a36); roll(p, 'hull', 0.62, 1.1, 0.62, 0.09, 0.3, 0x8a7a5a); grille(p, 0.5, 1.03, -0.4, 0.36, 0.34, 5);
  },
  top(p, k) {
    p.add('turret', at(rodY(0.5, 0.12, 28), 0, 0), DARK); p.add('turret', at(rodY(0.52, 0.16, 8, 0.46), 0, 0.12, 0, 0, 0, Math.PI / 8), PAINT);
    p.pair('turret', (s) => at(prism([[-0.44, 0.12], [0.34, 0.12], [0.3, 0.34], [0.16, 0.5], [-0.02, 0.5], [-0.4, 0.26]], 0.12, 0.02), 0, 0, s * 0.42), PAINT); p.pair('turret', (s) => at(rodZ(0.11, 0.06, 16), 0.12, 0.34, s * 0.5), STEEL, M); p.add('turret', at(box(0.3, 0.2, 0.5), -0.42, 0.22), TRIM); antenna(p, 'turret', -0.5, 0.3, -0.3, 0.8, k.trim);
    // a short, very wide mortar tube
    p.add('barrel', turned([[-0.42, 0.0001], [-0.42, 0.2], [-0.34, 0.27], [0.1, 0.28], [0.14, 0.23], [0.8, 0.21], [0.82, 0.26], [1.0, 0.26], [1.0, 0.17], [0.5, 0.165], [0.5, 0.0001]], 26), PAINT, { rough: 0.45, metal: 0.3 }); for (const x of [-0.2, 0.3, 0.46]) p.add('barrel', at(rodX(x < 0 ? 0.29 : 0.24, 0.04, 26), x, 0), k.type === 'gunnery' ? k.trim : STEEL, M); p.add('barrel', at(rodX(0.16, 0.01, 20), 0.52, 0), 0x050506, { rough: 1 }); p.add('barrel', turned([[0.9, 0.2], [0.9, 0.272], [0.97, 0.272], [0.97, 0.2]], 26), TRIM);
    p.pair('cradle', (s) => at(rodX(0.045, 0.62, 10), 0.18, -0.2, s * 0.17), STEEL, M); p.add('cradle', at(rodZ(0.09, 0.86, 14), 0, 0), STEEL, M);
  },
};
export const MODELS = { falcon, bulwark, tempest, viper, dunefox, mammoth };
export function addModules(p, kit, T) { modules(p, kit, T); }
