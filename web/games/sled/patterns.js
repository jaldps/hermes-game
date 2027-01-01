// Fair pattern generator. Rows are spaced in SECONDS of travel, so the reaction time stays human at any speed, and every
// row leaves a lane that is free or that one move clears (proved by check.mjs). It keeps its own clock instead of reading
// the player's, so one seed is always the same track, whoever rides it.
import { KINDS, CART_L, CART_TOP, RAMP_L } from './field.js';
import { speedAt, CHUNK, COIN_SPACING, WARN, ROLL_WARN } from './config.js';
import { Route } from './route.js';
const TOP_Y = CART_TOP + 0.95, CAR = CART_L + 0.25;

// what each scenery puts in the way: things to jump, to duck and to go around
export const KIT = {
  village: { jump: ['low', 'low', 'log'], duck: ['high'], solid: ['snowman', 'snowman', 'ice'], wagons: true, homes: true },
  forest:  { jump: ['log'], duck: ['tree'], solid: ['pine'] },
  river:   { jump: ['crack'], duck: ['high'], solid: ['ice'] },
  plaza:   { jump: ['gifts'], duck: ['high'], solid: ['booth', 'booth', 'snowman'], wagons: true, homes: true },
  tunnel:  { jump: ['low'], duck: ['beam'], solid: ['barrels'], wagons: true },
};
const JETTY = { jump: ['low'], duck: ['high'], solid: ['ice'] };      // the boardwalk that leads onto the ice: nothing breaks there
// t: second of the run when the pattern can first appear; w: weight; in: only there; wagons: needs a place with wagons
export const PATTERNS = {
  single: { t: 0, w: 2.4 }, hurdles: { t: 0, w: 2 }, wall: { t: 0, w: 2 }, slalom: { t: 0, w: 1 }, train: { t: 0, w: 2.6, wagons: true },
  rollers: { t: 0, w: 4.5, in: 'forest' }, cracks: { t: 0, w: 4.5, in: 'river' }, market: { t: 0, w: 4.5, in: 'plaza' }, sidings: { t: 0, w: 4.5, in: 'tunnel' },
  loco: { t: 22, w: 2.4, wagons: true }, weave: { t: 44, w: 2 }, hopduck: { t: 66, w: 2 }, roofs: { t: 88, w: 2.4, wagons: true }, windfall: { t: 110, w: 3.5, in: 'forest' },
  corridor: { t: 132, w: 2 }, leap: { t: 156, w: 2.4, wagons: true }, breakup: { t: 180, w: 3.5, in: 'river' }, express: { t: 208, w: 1.6, wagons: true }, gauntlet: { t: 240, w: 2.2 }, convoy: { t: 275, w: 3, in: 'tunnel' },
};
// one big moment a minute, different in each scenery
export const MOMENTS = { village: 'Roof run!', forest: 'Log stampede!', river: 'The ice is breaking!', plaza: 'Market rush!', tunnel: 'Night express!' };
/** seconds between two patterns: 1.45 at the start, 1.1 at three minutes, 0.67 from twelve minutes on */
export const gapAt = (T) => 0.97 + 0.48 * Math.exp(-T / 130) - Math.min(0.3, Math.max(0, (T - 180) / 1800));
export const TENSION = 25, TENSION2 = 15, REST = 6;

export class Patterns {
  constructor(obs) { this.o = obs; }
  reset(rng, tutorial, route = new Route(1)) {
    this.r = rng; this.route = route; this.off = 0; this.cursor = -46; this.T = 46 / speedAt(0); this.sincePower = 0; this.last = ''; this.tut = tutorial ? 0 : 99;
    this.sinceDoor = 9; this.doorsFrom = tutorial ? 32 : 10; this.marks = []; this.seen = {}; this.log = []; this.wave = 0; this.t0 = this.T; this.place = '';
  }
  shift(dz) { this.cursor += dz; this.off += dz; for (const m of this.marks) m.z += dz; }
  // ---- where and when ----
  at(z) { return this.route.at(this.off - z); }
  kit(z) { const c = this.route.chunk(Math.floor((this.off - z) / CHUNK)); return c.b === 'river' && c.k === 0 ? JETTY : KIT[c.b]; }
  /** nominal seconds at which the sled reaches z (z is past the cursor) */
  go(len) { let left = len; while (left > 0) { const s = Math.min(left, 12); this.T += s / speedAt(this.T); left -= s; } this.cursor -= len; }
  mark(z, k, v) { let i = this.marks.length; while (i > 0 && this.marks[i - 1].z < z) i--; this.marks.splice(i, 0, { z, k, v }); }
  /** fill the track up to `ahead` units in front of z */
  fill(z, ahead = 180) { while (this.cursor > z - ahead) this.next(); }

  next() {
    const r = this.r, z = this.cursor, T = this.T, v = speedAt(T), d = 1 - Math.exp(-T / 120), second = this.wave % 2 === 1, span = second ? TENSION2 : TENSION;
    if (this.tut < 3) { this.go(this.tutorial(z) + 26); this.t0 = this.T; return; }
    const w = Math.min(1, (T - this.t0) / span);
    if (w >= 1) {
      // the big moment closes every second wave; it waits for the next scenery rather than being cut short by it
      if (second && !this.big) { if (this.route.left(this.off - z) < 6.5 * v) { if (T - this.t0 < span + 9) { this.row(z, v, d, 1); return; } } this.big = true; this.moment(z, v, d); return; }
      this.big = false; this.rest(z, v); this.wave++; this.t0 = this.T; return;
    }
    this.row(z, v, d, w);
  }
  row(z, v, d, w) {
    const r = this.r, here = this.at(z), kit = KIT[here], T = this.T, gap = v * gapAt(T) * (1.1 - 0.2 * w) + r.range(0, 4);
    let k = null, sum = 0; const ok = (p) => T >= p.t && (!p.in || p.in === here) && (!p.wagons || kit.wagons);
    if (here !== this.place) { this.place = here; for (const n in PATTERNS) if (PATTERNS[n].in === here && PATTERNS[n].t === 0) k = n; }      // arrive with the scenery's own obstacle
    for (const n in PATTERNS) { const p = PATTERNS[n]; if (!k && p.t > 0 && !this.seen[n] && ok(p)) k = n; if (ok(p)) sum += p.w * (n === this.last ? 0.25 : 1); }
    if (!k) { let t = r() * sum; for (const n in PATTERNS) { const p = PATTERNS[n]; if (!ok(p)) continue; t -= p.w * (n === this.last ? 0.25 : 1); k = n; if (t <= 0) break; } }
    // where people live, every few rows somebody waits for a parcel instead
    if (kit.homes && T > this.doorsFrom && ++this.sinceDoor > 1 && this.route.left(this.off - z) > v * 2.6 && r.chance(0.7)) { this.sinceDoor = 0; this.log.push({ k: 'doorstep', T, z: this.off - z, here }); this.go(this.doorstep(z, v, d) + gap); return; }
    if (!this.seen[k]) this.seen[k] = T;
    this.last = k; this.log.push({ k, T, z: this.off - z, here });
    const len = this[k](z, v, d); this.sincePower++;
    if (this.sincePower > 6 && r.chance(0.45)) { this.sincePower = 0; this.o.power(r.pick(KINDS), r.int(0, 2), z - len - gap * 0.5, 1.3); }
    this.go(len + gap);
  }
  /** six seconds of coins and calm, with a present half of the time */
  rest(z, v) {
    const r = this.r, L = v * REST, n = 5, seg = n * COIN_SPACING; this.mark(z, 'rest'); let l = r.int(0, 2), zz = z - v * 0.5, i = 0;
    while (zz - seg > z - L + v * 0.9) { if (i % 3 === 2) this.o.coinArc(l, zz - seg / 2, n); else this.o.coinLine(l, zz, n); zz -= seg + v * 0.2; l = l === 0 || l === 2 ? 1 : r.pick([0, 2]); i++; }
    if (r.chance(0.6)) { this.sincePower = 0; this.o.power(r.pick(KINDS), l, zz + 1, 1.3); }
    this.mark(z - L, 'tension'); this.log.push({ k: 'rest', T: this.T, z: this.off - z, here: this.at(z) }); this.go(L);
  }
  tutorial(z) {
    const o = this.o, k = this.tut++;
    if (k === 0) { o.add('snowman', 1, z); o.coinLine(0, z + 4, 5); o.coinLine(2, z + 4, 5); this.mark(z + 24, 'hint', 'side'); }
    else for (let l = 0; l < 3; l++) o.add(k === 1 ? 'low' : 'high', l, z);
    if (k === 1) { o.coinArc(1, z, 5); this.mark(z + 22, 'hint', 'up'); }
    if (k === 2) { o.coinLine(1, z + 5, 5, 0.6); this.mark(z + 22, 'hint', 'down'); }
    return 6;
  }

  // ---- bricks ----
  put(what, lane, z, extra) { return this.o.add(this.r.pick(this.kit(z)[what]), lane, z, extra); }
  solid(lane, z) { return this.put('solid', lane, z); }
  /** something one move clears; sometimes with coins that show how. True if it has coins */
  small(lane, z, p = 0.5) {
    const r = this.r, o = this.put(r.chance(0.64) ? 'jump' : 'duck', lane, z); if (!r.chance(p)) return false;
    if (o.pass === 'duck') this.o.coinLine(lane, z + 3.6, 4, 0.6); else this.o.coinArc(lane, z - o.len / 2, 5); return true;
  }
  /** all three lanes: everybody jumps or everybody ducks */
  across(z, what, coins = true) {
    const m = this.r.int(0, 2); let o; for (let l = 0; l < 3; l++) o = this.put(what, l, z);
    if (coins) { if (what === 'duck') this.o.coinLine(m, z + 4.8, 5, 0.6); else this.o.coinArc(m, z - o.len / 2, 5); }
  }
  /** two lanes shut, one free */
  gate(z, free) { for (let l = 0; l < 3; l++) if (l !== free) this.solid(l, z); }
  chain(lane, n, z) { for (let i = 0; i < n; i++) this.o.add('cart', lane, z - i * CAR, { tint: this.r.pick(['#d9534a', '#3f8fd0', '#e8b23c', '#5aa469', '#9a6fd0']) }); return n * CAR; }
  ramp(lane, z) { this.o.add('ramp', lane, z + RAMP_L); }
  /** rolls down the track and meets the player at z */
  rolling(lane, z, vz) { this.o.add('roll', lane, z - vz * ROLL_WARN, { moving: true, vz, warn: ROLL_WARN }); }
  oncoming(lane, z, vz) { const run = vz * WARN; this.o.add('loco', lane, z - run, { moving: true, vz, warn: WARN, tint: '#4a5fc0' }); return run + CART_L; }
  step(f) { const r = this.r; return f === 1 ? r.pick([0, 2]) : 1; }            // a lane next to this one

  // ---- the twenty patterns: each returns its length ----
  single(z, v, d) {
    const r = this.r, a = r.int(0, 2), b = (a + r.int(1, 2)) % 3, c = 3 - a - b;
    if (r.chance(0.55)) this.solid(a, z); else this.small(a, z);
    if (r.chance(0.35 + 0.5 * d)) { const zz = z - r.range(0, 3); if (r.chance(0.5)) this.solid(b, zz); else this.small(b, zz); }
    if (r.chance(0.6)) this.o.coinLine(c, z + 4, 5); return 3;
  }
  hurdles(z) { this.across(z, this.r.chance(0.66) ? 'jump' : 'duck'); return 3; }
  /** one lane is free; sometimes it asks for one more move, just after the gap */
  wall(z, v) { const r = this.r, f = r.int(0, 2), more = r.chance(0.5); this.gate(z, f); if (!more || !this.small(f, z - v * 0.4)) this.o.coinLine(f, z + 4.8, 5); return more ? 3 + v * 0.4 : 3; }
  slalom(z) { const r = this.r, s = r.chance(0.5) ? 0 : 2; this.o.coinLine(s, z, 3); this.o.coinLine(1, z - 9, 3); this.o.coinLine(2 - s, z - 18, 3); if (r.chance(0.6)) this.solid(1, z - 1); if (r.chance(0.6)) this.solid(s, z - 13); return 24; }
  train(z, v, d) {
    const r = this.r, o = this.o, n = r.int(1, 2 + Math.round(d * 2)), two = r.chance(0.35 + 0.45 * d), a = r.int(0, 2), b = (a + r.int(1, 2)) % 3, c = 3 - a - b, ramp = r.chance(0.7), L = this.chain(a, n, z);
    if (ramp) { this.ramp(a, z); o.coinLine(a, z - 2, Math.max(2, Math.floor((L - 3) / COIN_SPACING)), TOP_Y); }
    if (two) this.chain(b, r.int(1, n), z - r.range(0, 2));
    // the lane that stays open only ever gets things one move clears, a full reaction apart
    if (!ramp || r.chance(0.5)) { const step = v * 1.05; let zz = z - 5 - v * 0.15; while (zz > z - L + 2) { if (r.chance(0.4 + 0.4 * d)) this.small(c, zz); else o.coinLine(c, zz + 3, 3); zz -= step; } }
    else o.coinLine(c, z, 4);
    return L;
  }
  loco(z, v, d) {
    const r = this.r, a = r.int(0, 2), b = (a + r.int(1, 2)) % 3, c = 3 - a - b, L = this.oncoming(a, z - 4, 8 + 6 * d) + 4;
    if (r.chance(0.5 + 0.4 * d)) this.small(b, z - 14); this.o.coinLine(c, z - 6, 7); return L;
  }
  /** a path that winds between gates */
  weave(z, v, d) {
    const r = this.r, n = 3 + Math.round(d), s = v * (1.0 - 0.14 * d); let f = r.int(0, 2);
    for (let i = 0; i < n; i++) { this.gate(z - i * s, f); this.o.coinLine(f, z - i * s + 3.6, 4); f = this.step(f); } return (n - 1) * s + 3;
  }
  hopduck(z, v, d) { const s = v * (1.1 - 0.1 * d), first = this.r.chance(0.5); for (let i = 0; i < 3; i++) this.across(z - i * s, (i % 2 === 0) === first ? 'jump' : 'duck', i > 0); return 2 * s + 3; }
  /** wagons with things to clear on the roofs: twice the coins of the ground below, if you keep up */
  roofs(z, v, d) {
    const r = this.r, a = r.int(0, 2), b = (a + r.int(1, 2)) % 3, c = 3 - a - b, n = Math.max(4, Math.round(v * 2.1 / CART_L)), L = this.chain(a, n, z); this.ramp(a, z);
    const s = Math.max(CAR * 1.3, v * (1.35 - 0.35 * d)); for (let zz = z - v * 0.7; zz > z - L + 3; zz -= s) this.onRoof(a, zz, zz - s > z - L + 3 ? s : 6);
    this.o.coinLine(a, z - 1, 3, TOP_Y); this.chain(b, 2, z - r.range(4, 9)); for (let zz = z - 6; zz > z - L + 2; zz -= v * 1.05) this.small(c, zz, 0.3); return L;
  }
  onRoof(lane, z, room) {
    const arch = this.r.chance(0.25); if (this.r.chance(0.22)) { this.o.coinLine(lane, z + 3, 4, TOP_Y); return; } this.o.add(arch ? 'high' : 'gifts', lane, z, { by: CART_TOP + 0.05 });
    if (arch) this.o.coinLine(lane, z + 3.6, 4, CART_TOP + 0.65); else this.o.coinArc(lane, z - 0.4, 5, TOP_Y, TOP_Y + 1.7);
    const free = Math.floor((room - 11) / COIN_SPACING); if (free > 0) this.o.coinLine(lane, z - 6.5, free, TOP_Y);
  }
  /** both sides shut: one lane and its own rhythm */
  corridor(z, v, d) {
    const r = this.r, c = r.int(0, 2), n = 3, s = v * (1.08 - 0.1 * d), L = n * s;
    for (let l = 0; l < 3; l++) if (l !== c) { if (this.kit(z).wagons && this.kit(z - L).wagons) this.chain(l, Math.ceil(L / CAR), z + 2); else for (let zz = z + 2; zz > z - L; zz -= 6.5) this.solid(l, zz); }
    for (let i = 0; i < n; i++) this.small(c, z - v * 0.55 - i * s, 0.8); return L + CART_L * 0.6;
  }
  /** from roof to roof: one chain ends where the next lane's begins */
  leap(z, v) {
    const r = this.r, o = this.o, side = r.pick([0, 2]), flip = r.chance(0.5), a = flip ? 1 : side, b = flip ? side : 1, c = 2 - side, n = Math.max(3, Math.round(v * 1.1 / CART_L)), L = this.chain(a, n, z), z2 = z - L + CAR * 1.6; this.ramp(a, z);
    const L2 = this.chain(b, n + 1, z2); o.coinLine(a, z - 2, Math.floor((L - CAR * 1.6) / COIN_SPACING), TOP_Y); o.coinLine(b, z2 - 4, Math.floor((L2 - 12) / COIN_SPACING), TOP_Y);
    if (r.chance(0.6)) this.o.add('gifts', b, z2 - L2 + CAR * 0.9, { by: CART_TOP + 0.05 });
    for (let zz = z - 8; zz > z2 - L2 + 3; zz -= v * 1.05) this.small(c, zz, 0.3); return z - z2 + L2;
  }
  express(z, v, d) {
    const r = this.r, c = r.int(0, 2), a = (c + 1) % 3, b = (c + 2) % 3, vz = 9 + 5 * d, off = v * 0.55, L = Math.max(this.oncoming(a, z - 4, vz), this.oncoming(b, z - 4 - off, vz) + off) + 4;
    this.o.coinLine(c, z - 2, 6); this.small(c, z - v * 1.1 - 4, 0.3); this.o.coinLine(c, z - v * 1.1 - 12, 4); return L;
  }
  gauntlet(z, v, d) {
    const r = this.r, s = v * (1 - 0.1 * d); let f = r.int(0, 2); const k = r.chance(0.5) ? 'jump' : 'duck';
    this.gate(z, f); this.o.coinLine(f, z + 3, 3); this.across(z - s, k); f = this.step(f); this.gate(z - 2 * s, f); this.across(z - 3 * s, k === 'jump' ? 'duck' : 'jump'); return 3 * s + 3;
  }
  /** a house asks for a parcel: its edge lane stays clear from well before the throw until well after it */
  doorstep(z, v, d) {
    const r = this.r, side = r.pick([-1, 1]), e = side < 0 ? 0 : 2, at = z - v * 1.9; this.o.door(side, at);
    this.small(1, z - v * 0.25, 0); if (r.chance(0.3 + 0.5 * d)) this.solid(2 - e, z - v * 0.25); if (r.chance(0.35)) this.small(1, at + v * 0.2, 0);
    this.o.coinLine(e, z - v * 0.2, 4); return v * 1.9 + 4;
  }
  // ---- forest ----
  rollers(z, v, d) {
    const r = this.r, n = r.int(2, 2 + Math.round(d)), s = v * 1.05, vz = 5 + 3 * d;
    for (let i = 0; i < n; i++) { const f = r.chance(0.25 + 0.5 * d) ? -1 : r.int(0, 2); for (let l = 0; l < 3; l++) if (l !== f) this.rolling(l, z - i * s, vz); const c = f < 0 ? r.int(0, 2) : f; if (f < 0) this.o.coinArc(c, z - i * s, 5); else this.o.coinLine(c, z - i * s + 4, 4); }
    return (n - 1) * s + vz * ROLL_WARN + 2;
  }
  windfall(z, v, d) {
    const r = this.r, s = v * 1.05, vz = 6 + 3 * d, f = r.int(0, 2); this.across(z, 'duck');
    for (let l = 0; l < 3; l++) this.rolling(l, z - s, vz); this.o.coinArc(f, z - s, 5); const z3 = z - s - Math.max(s, vz * ROLL_WARN + 4); this.gate(z3, f); this.o.coinLine(f, z3 + 4, 4); return z - z3 + 3;
  }
  // ---- river ----
  cracks(z, v, d) {
    const r = this.r, n = r.int(2, 3), s = v * 1.05 + 2;
    for (let i = 0; i < n; i++) { const a = r.int(0, 2), b = (a + r.int(1, 2)) % 3, c = 3 - a - b, zz = z - i * s; this.small(a, zz, 0); this.o.add(this.kit(zz).jump[0], b, zz - r.range(0, 1.5)); if (r.chance(0.3 + 0.4 * d)) this.solid(c, zz); else this.o.coinLine(c, zz + 3, 4); if (r.chance(0.5)) this.o.coinArc(b, zz - 1.5, 5); }
    return (n - 1) * s + 4;
  }
  breakup(z, v, d, n = 4) {
    const s = v * (1.2 - 0.25 * d); let f = this.r.int(0, 2);
    for (let i = 0; i < n; i++) { const zz = z - i * s; for (let l = 0; l < 3; l++) if (l !== f) { this.put('jump', l, zz); } this.o.coinLine(f, zz + 3, 4); f = this.step(f); } this.across(z - n * s, 'jump'); return n * s + 4;
  }
  // ---- market square ----
  market(z, v, d, n = 3) {
    const r = this.r, s = v * (1.2 - 0.22 * d); let f = r.int(0, 2);
    for (let i = 0; i < n; i++) { const zz = z - i * s; for (let l = 0; l < 3; l++) if (l !== f) { if (r.chance(0.7)) this.solid(l, zz); else this.put('jump', l, zz); } if (i % 2 && r.chance(0.5 + 0.4 * d)) this.small(f, zz, 0.8); else this.o.coinLine(f, zz + 4, 4); f = this.step(f); }
    return (n - 1) * s + 4;
  }
  // ---- tunnel ----
  sidings(z, v, d) {
    const r = this.r, n = r.int(2, 3), s = v * 0.85; let a = r.int(0, 2), zz = z, L = 0;
    for (let i = 0; i < n; i++) { const b = (a + r.int(1, 2)) % 3, c = 3 - a - b, m = r.int(1, 2); L = this.chain(a, m, zz); this.chain(b, 1, zz); this.o.coinLine(c, zz + 2, 4); zz -= L + s; a = c; } return z - zz - s;
  }
  convoy(z, v, d) {
    const r = this.r, a = r.int(0, 2), b = (a + r.int(1, 2)) % 3, c = 3 - a - b, L = this.oncoming(a, z - 4, 9 + 5 * d) + 4, n = Math.max(3, Math.floor(L / CAR) - 1), L2 = this.chain(b, n, z - 2); this.ramp(b, z - 2);
    for (let zz = z - 2 - v * 0.8; zz > z - L2 + 2; zz -= v) this.onRoof(b, zz, 10); for (let zz = z - 8; zz > z - L2; zz -= v * 1.05) this.small(c, zz, 0.4); return Math.max(L, L2 + 2);
  }

  // ---- big moments: about eight seconds, one idea pushed to the limit, a bonus for a clean pass ----
  moment(z, v, d) {
    const here = this.at(z), r = this.r, o = this.o, z0 = z - v * 0.9; this.mark(z, 'moment', MOMENTS[here]); let L = 0;
    if (here === 'forest') { const s = v * (1.3 - 0.25 * d), vz = 6 + 3 * d; let f = r.int(0, 2); for (let i = 0; i < 6; i++) { const all = i % 3 === 2; for (let l = 0; l < 3; l++) if (all || l !== f) this.rolling(l, z0 - i * s, vz); if (all) o.coinArc(f, z0 - i * s, 5); else o.coinLine(f, z0 - i * s + 4, 5); f = this.step(f); } L = 5 * s + vz * ROLL_WARN + 3; }
    else if (here === 'river') L = this.breakup(z0, v, d, 5);
    else if (here === 'plaza') L = this.market(z0, v, d, 6);
    else if (here === 'tunnel') { const vz = 9 + 4 * d; let zz = z0, a = r.int(0, 2); for (let i = 0; i < 3; i++) { const b = (a + r.int(1, 2)) % 3, c = 3 - a - b; const run = this.oncoming(a, zz, vz); this.small(b, zz - 6, 0.5); o.coinLine(c, zz + 2, 6); zz -= Math.max(run, v * 1.5) + v * 0.2; a = c; } L = z0 - zz; }
    else { const a = r.int(0, 2), b = (a + r.int(1, 2)) % 3, c = 3 - a - b, n = Math.round(v * 4.6 / CART_L), s = Math.max(CAR * 1.5, v * (1.45 - 0.4 * d)); L = this.chain(a, n, z0); this.ramp(a, z0); for (let zz = z0 - v * 0.7; zz > z0 - L + 3; zz -= s) this.onRoof(a, zz, s); for (let zz = z0 - 6; zz > z0 - L + 2; zz -= v * 1.08) { if (r.chance(0.6)) this.small(c, zz, 0.2); if (r.chance(0.5)) this.small(b, zz - 4, 0.2); } }
    this.log.push({ k: 'moment', T: this.T, z: this.off - z, here }); this.mark(z0 - L - 2, 'momentEnd'); this.go(z - z0 + L + v * 0.9);
  }
}
