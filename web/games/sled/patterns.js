// Fair pattern generator. Every row always leaves one lane that is free, or that one jump / one duck clears,
// and rows are spaced in SECONDS of travel, so the reaction time stays human at any speed.
import { KINDS, CART_L, CART_TOP } from './obstacles.js';
const RAMP_L = 4.6, TOP_Y = CART_TOP + 0.95;

export class Patterns {
  constructor(obs) { this.o = obs; }
  reset(rng, tutorial) { this.r = rng; this.cursor = -46; this.row = 0; this.sincePower = 0; this.last = ''; this.tut = tutorial ? 0 : 99; this.hints = []; }
  /** fill the track up to `ahead` units in front of z */
  fill(z, speed, time, ahead = 170) { while (this.cursor > z - ahead) this.next(speed, time); }
  next(speed, time) {
    const r = this.r, o = this.o, d = Math.min(1, time / 110), z = this.cursor, gap = speed * (1.3 - 0.42 * d) + r.range(0, 5);
    if (this.tut < 3) { this.cursor -= this.tutorial(z) + 26; return; }
    this.row++; this.sincePower++;
    const W = { single: 3, hurdles: 2, wall: 2 + d, train: 2.4 + 2 * d, loco: time > 14 ? 1.2 + 1.6 * d : 0, slalom: 1 };
    W[this.last] = (W[this.last] || 0) * 0.35;
    let t = r() * Object.values(W).reduce((a, b) => a + b, 0), k = 'single';
    for (const n in W) { t -= W[n]; if (t <= 0) { k = n; break; } }
    this.last = k;
    const len = this[k](z, speed, d);
    if (this.sincePower > 6 && r.chance(0.45)) { this.sincePower = 0; o.power(r.pick(KINDS), r.int(0, 2), z - len - gap * 0.5, 1.3); }
    this.cursor = z - len - gap;
  }
  tutorial(z) {
    const o = this.o, k = this.tut++;
    if (k === 0) { o.add('snowman', 1, z); o.coinLine(0, z + 4, 5); o.coinLine(2, z + 4, 5); this.hints.push({ z: z + 24, k: 'side' }); }
    else for (let l = 0; l < 3; l++) o.add(k === 1 ? 'low' : 'high', l, z);
    if (k === 1) { o.coinArc(1, z, 5); this.hints.push({ z: z + 22, k: 'up' }); }
    if (k === 2) { o.coinLine(1, z + 5, 5, 0.6); this.hints.push({ z: z + 22, k: 'down' }); }
    return 6;
  }
  small(lane, z, solid = false) {                // something you can jump, duck or (solid) must dodge
    const r = this.r, o = this.o, k = solid ? r.pick(['snowman', 'ice']) : r.pick(['low', 'log', 'high']);
    o.add(k, lane, z);
    if (!solid && r.chance(0.5)) { if (k === 'high') o.coinLine(lane, z + 3.6, 4, 0.6); else o.coinArc(lane, z, 5); return true; }
    return false;
  }
  single(z, v, d) {
    const r = this.r, a = r.int(0, 2), b = (a + r.int(1, 2)) % 3, c = 3 - a - b;
    this.small(a, z, r.chance(0.55)); if (r.chance(0.35 + 0.5 * d)) this.small(b, z - r.range(0, 3), r.chance(0.5));
    if (r.chance(0.6)) this.o.coinLine(c, z + 4, 5); return 3;
  }
  hurdles(z) {
    const r = this.r, k = r.pick(['low', 'high', 'low']), m = r.int(0, 2);
    for (let l = 0; l < 3; l++) this.o.add(k === 'low' && r.chance(0.3) ? 'log' : k, l, z);
    if (k === 'high') this.o.coinLine(m, z + 4.8, 5, 0.6); else this.o.coinArc(m, z, 5); return 2;
  }
  wall(z) {
    const r = this.r, free = r.int(0, 2);
    for (let l = 0; l < 3; l++) if (l !== free) this.o.add(r.pick(['snowman', 'ice', 'ice']), l, z);
    if (!r.chance(0.5) || !this.small(free, z)) this.o.coinLine(free, z + 4.8, 5); return 3;
  }
  train(z, v, d) {
    const r = this.r, o = this.o, n = r.int(1, 2 + Math.round(d * 2)), two = r.chance(0.35 + 0.45 * d), a = r.int(0, 2), b = (a + r.int(1, 2)) % 3, c = 3 - a - b;
    const L = n * (CART_L + 0.25), ramp = r.chance(0.7), tints = ['#d9534a', '#3f8fd0', '#e8b23c', '#5aa469', '#9a6fd0'];
    const chain = (lane, m, z0) => { for (let i = 0; i < m; i++) o.add('cart', lane, z0 - i * (CART_L + 0.25), { tint: r.pick(tints) }); };
    chain(a, n, z);
    if (ramp) { o.add('ramp', a, z + RAMP_L); o.coinLine(a, z - 2, Math.max(2, Math.floor((L - 3) / 2.4)), TOP_Y); }
    if (two) chain(b, r.int(1, n), z - r.range(0, 2));
    // the lane that stays open only ever gets things one move clears, a full reaction apart
    if (!ramp || r.chance(0.5)) { const step = v * 1.05; let zz = z - 5; while (zz > z - L + 2) { if (r.chance(0.4 + 0.4 * d)) this.small(c, zz); else o.coinLine(c, zz + 3, 3); zz -= step; } }
    else o.coinLine(c, z, 4);
    return L;
  }
  loco(z, v, d) {
    const r = this.r, o = this.o, a = r.int(0, 2), b = (a + r.int(1, 2)) % 3, c = 3 - a - b, vz = 8 + 6 * d;
    const start = 34, act = 64;                    // parked `start` past the row; sets off when the player is `act` away from it
    o.add('loco', a, z - start, { moving: true, active: false, vz, actDist: act, tint: '#4a5fc0' });
    if (r.chance(0.5 + 0.4 * d)) this.small(b, z - 14);
    o.coinLine(c, z - 6, 7); return start + CART_L;
  }
  slalom(z) { const r = this.r, s = r.chance(0.5) ? 0 : 2; this.o.coinLine(s, z, 3); this.o.coinLine(1, z - 9, 3); this.o.coinLine(2 - s, z - 18, 3); if (r.chance(0.6)) this.o.add('ice', 1, z - 1); if (r.chance(0.6)) this.o.add('snowman', s, z - 13); return 24; }
}
