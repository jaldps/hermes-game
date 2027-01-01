// Rules and physics, free of rendering: tick(dt) advances the run and reports what happened through on(event, data).
import { LANES, GRAV, JUMP_V, SUPER_JUMP_V, FASTFALL_V, DUCK_TIME, STUMBLE_WINDOW, KITE_Y, LANE_TIME, FLOW_TIME, FLOW_MAX, SLEDS, powerTimes, speedAt, DOOR_ASK, DOOR_OPEN, DOOR_LATE, THROW_BUFFER } from './config.js';
import { Patterns } from './patterns.js';
import { Route } from './route.js';
import { makeRng } from './rng.js';
const STEP = 1 / 60, HALF = 0.3, BIG = { top: 1, ramp: 1 }, TIMERS = ['magnet', 'x2', 'boots', 'stumbleT', 'invuln', 'bumpT', 'duck', 'bufT', 'chainT', 'flowT', 'driftT', 'throwT', 'lateT'];
const LANE_SPEED = Math.abs(LANES[1] - LANES[0]) / LANE_TIME;
export const CLOSE = 0.24;                // seconds before the hit that still count as a close call

export class Game {
  constructor(obs, on) { this.obs = obs; this.on = on; this.pat = new Patterns(obs); this.say = (e, o) => this.on(e, o); this.reset(1); this.mode = 'menu'; }
  /** opt: tutorial, base (score multiplier), sled (entry of SLEDS), up (power-up levels), daily */
  reset(seed, { tutorial = false, base = 1, sled = SLEDS[0], up = {}, daily = false } = {}) {
    this.obs.reset(); this.pat.reset(makeRng(seed), tutorial, new Route(seed)); this.skyRng = makeRng(seed * 13 + 3);
    Object.assign(this, { mode: 'play', time: 0, dist: 0, score: 0, coins: 0, base, sled, daily, ptime: powerTimes(up), speed: speedAt(0) * sled.speed, lane: 1, from: 1, x: 0, y: 0, z: 0, vy: 0, air: false, duck: 0, buffer: '', bufT: 0, shield: false, magnet: 0, kite: 0, x2: 0, boots: 0, stumbleT: 0, invuln: 0, bumpT: 0, crashT: 0, revives: 0, chain: 0, chainT: 0, tutorial,
      laneT: 9, airT: 9, duckAge: 9, hopAt: -9, hopN: 0, flow: 0, flowT: 0, driftT: 0, driftDir: 0, dirLast: 0, clean: null, slip: null, end: null, door: null, throwT: 0, lateT: 0, lateSide: 0, parcels: 0,
      stats: { jumps: 0, rolls: 0, powers: 0, tops: 0, kites: 0, lanes: 0, close: 0, hops: 0, drifts: 0, moments: 0, delivered: 0 } });
    this.pat.fill(0);
  }
  get mult() { return this.base * (this.x2 > 0 ? 2 : 1); }
  inTunnel(z) { const s = this.pat.off - z, r = this.pat.route; return r.at(s) === 'tunnel' || r.at(s + 6) === 'tunnel' || r.at(Math.max(0, s - 3)) === 'tunnel'; }
  // ---- input ----
  move(d) {
    if (this.mode !== 'play') return; const n = this.lane + d; if (n < 0 || n > 2) { this.outward(d); return; }
    // two lanes in one go, away from something that was about to hit: a drift
    if (this.laneT < 0.34 && this.dirLast === d && this.from + 2 * d === n && this.threat(this.from)) { this.driftT = 0.5; this.driftDir = d; this.stats.drifts++; this.style('drift', 25); }
    this.from = this.lane; this.lane = n; this.laneT = 0; this.dirLast = d; this.stats.lanes++; this.on('lane', d);
  }
  // ---- night delivery: a swipe outwards from the edge lane throws a parcel at the door that asks for one ----
  outward(d) {
    const o = this.door; if (o && o.side === d) { if (o.open) this.deliver(o); else { this.throwT = THROW_BUFFER; if ((this.z - o.z) / this.speed > DOOR_OPEN + THROW_BUFFER) this.on('early', o); } }
    else if (this.lateT > 0 && this.lateSide === d) { this.lateT = 0; this.on('late'); }
  }
  deliver(o) {
    o.state = 'done'; o.fly = 0; o.x0 = this.x; o.y0 = this.y + 1.1; o.z0 = this.z; o.dur = Math.max(0.28, Math.min(0.5, (this.z - o.z) / this.speed * 0.6)); this.door = null; this.throwT = 0;
    this.parcels++; this.stats.delivered++; const n = Math.min(6, this.parcels), pay = 8 + 2 * n, p = 60 * n * this.mult; this.coins += pay; this.score += p; this.on('deliver', { o, pay, p, n: this.parcels });
  }
  doors() {
    this.door = null;
    for (const o of this.obs.doors) {
      const s = (this.z - o.z) / this.speed; if (o.state === 'wait' && s < DOOR_ASK) { o.state = 'ask'; this.on('ask', o); } if (o.state !== 'ask') continue;
      if (s < DOOR_LATE) { o.state = 'missed'; this.parcels >>= 1; this.lateT = 0.6; this.lateSide = o.side; } else if (!this.door) { this.door = o; o.open = s < DOOR_OPEN; }
    }
    if (this.throwT > 0 && this.door?.open && this.door.lane === this.lane) this.deliver(this.door);
  }
  threat(l) { const reach = this.speed * 1.3; for (const o of this.obs.list) if (o.lane === l && !o.dead && o.pass !== 'ramp' && this.y < o.by + o.h && o.z < this.z + 1 && o.z > this.z - reach) return true; return false; }
  jump() {
    if (this.mode !== 'play' || this.kite > 0) return;
    if (this.air) { this.buffer = 'jump'; this.bufT = 0.16; return; }
    this.vy = this.boots > 0 ? SUPER_JUMP_V : JUMP_V; this.air = true; this.duck = 0; this.airT = 0; this.stats.jumps++; this.on('jump', this.boots > 0);
  }
  dive() {
    if (this.mode !== 'play' || this.kite > 0) return;
    if (this.air) this.vy = Math.min(this.vy, FASTFALL_V);
    this.duck = DUCK_TIME + (this.air ? 0.15 : 0); this.duckAge = 0; this.on('duck');
  }
  // ---- simulation ----
  tick(dt) { if (this.mode === 'crash') { this.crashT += dt; if (this.crashT > 1.25) { this.mode = 'over'; this.on('over'); } return; } if (this.mode !== 'play') return; const n = Math.max(1, Math.ceil(dt / STEP - 1e-6)); for (let i = 0; i < n && this.mode === 'play'; i++) this.step(dt / n); }
  surface(o) { return o.pass === 'ramp' ? o.top * Math.min(1, Math.max(0, (o.z - this.z) / o.len)) : o.top; }
  ground() { let g = 0; for (const o of this.obs.list) if (BIG[o.pass] && !o.dead && Math.abs(o.x - this.x) < o.w / 2 + 0.15 && this.z < o.z + 0.15 && this.z > o.z - o.len - 0.3) { const t = this.surface(o); if (this.y >= t - 0.75) g = Math.max(g, t); } return g; }
  /** sideways slide, gravity and landing; the planner runs this on its own copies */
  body(dt) {
    const tx = LANES[this.lane], mv = LANE_SPEED * dt; this.x += Math.max(-mv, Math.min(mv, (tx - this.x) * Math.min(1, dt * 22)));
    if (this.kite > 0) return;
    const g = this.ground();
    if (!this.air && g < this.y - 0.35) { this.air = true; this.vy = 0; }
    if (this.air) { this.vy -= GRAV * (this.vy > FASTFALL_V * 0.6 ? this.sled.grav : 1) * dt; this.y += this.vy * dt; if (this.y <= g && this.vy <= 0) { this.y = g; this.air = false; const hard = this.vy; this.vy = 0; this.on('land', hard); if (this.buffer && this.bufT > 0) this.jump(); this.buffer = ''; } }
    else this.y = g;
  }
  step(dt) {
    for (const k of TIMERS) if (this[k] > 0) this[k] = Math.max(0, this[k] - dt);
    if (this.chainT === 0) this.chain = 0; if (this.flowT === 0) this.flow = 0;
    this.laneT += dt; this.airT += dt; this.duckAge += dt;
    this.time += dt; this.speed = speedAt(this.time) * this.sled.speed;
    const v = this.speed * (this.bumpT > 0 ? 0.72 : 1);
    this.z -= v * dt; this.dist += v * dt; this.score += v * dt * 0.8 * this.sled.dist * this.mult;
    this.pat.fill(this.z); this.body(dt);
    if (this.kite > 0) {
      this.kite -= dt; const ty = this.inTunnel(this.z) ? 3.1 : KITE_Y; this.y += (ty - this.y) * Math.min(1, dt * 5); this.vy = 0; this.air = true;
      if (this.kite <= 0) { this.kite = 0; this.invuln = 1.7; this.on('kiteEnd'); }
    } else this.hazards();
    this.obs.cull(this.z); this.obs.update(dt, this.time, this, this.magnet > 0, this.say);
    this.pickups(); this.doors(); this.markers();
  }
  markers() {
    const m = this.pat.marks;
    while (m.length && this.z < m[0].z) {
      const { k, v } = m.shift();
      if (k === 'moment') this.clean = true;
      if (k === 'momentEnd') { if (this.clean) { this.stats.moments++; this.coins += 25; this.score += 400 * this.mult; this.on('momentClear'); } this.clean = null; }
      this.on(k, v);
    }
  }
  /** does this obstacle touch the sled right now? */
  touch(o) {
    if (o.dead || Math.abs(o.x - this.x) > o.w / 2 + HALF || this.z - 0.45 > o.z || this.z + 0.45 < o.z - o.len) return 0;
    const y = this.y - o.by; if (y < -0.9) return 0;
    if (o.pass === 'duck') return !(this.duck > 0 && y < 0.9) && y < o.h ? 1 : -1;
    if (BIG[o.pass]) return y < this.surface(o) - 0.75 ? 1 : -1;
    return y < o.h - 0.32 ? 1 : -1;
  }
  hazards() {
    for (const o of this.obs.list) {
      const t = this.touch(o);
      if (t < 0 && !o.counted && (o.pass === 'duck' || (o.pass === 'top' && !this.air))) { o.counted = true; if (o.pass === 'duck') { this.stats.rolls++; this.on('under'); } else this.stats.tops++; }
      if (t > 0) { this.hit(o); if (this.mode !== 'play') return; }
      else if (!o.past && !o.dead && this.z < o.z - 0.2) { o.past = true; this.skill(o); }
    }
  }
  /** passing an obstacle at the very last moment, or jumping several in a row, is worth more than a safe line */
  skill(o) {
    if (this.invuln > 0 || o.pass === 'ramp' || o.by > this.y + 0.5) return;
    const mine = Math.abs(o.x - this.x) < 1, low = this.y < o.by + o.h;
    if (mine && (o.pass === 'jump' || o.pass === 'pit')) {
      if (this.time - this.hopAt < 1.6) { this.stats.hops++; this.style('hop', 15); } this.hopAt = this.time;
      if (this.airT < CLOSE * 0.75) this.near();
    } else if (mine && o.pass === 'duck') { if (this.duckAge < CLOSE * 0.75) this.near(); }
    else if (!mine && low && o.lane === this.from && this.lane !== this.from && this.laneT < CLOSE) this.near();
  }
  near() { this.stats.close++; this.style('close', 30); }
  style(k, pts) { this.flow = Math.min(FLOW_MAX, this.flow + 1); this.flowT = FLOW_TIME; const p = pts * this.flow * this.mult; this.score += p; this.on('skill', { k, p, flow: this.flow }); }
  /** the lane next to this one that has no cart alongside */
  escape() {
    const free = (l) => l >= 0 && l < 3 && !this.obs.list.some((o) => BIG[o.pass] && !o.dead && o.lane === l && this.z - 7 < o.z && this.z + 1 > o.z - o.len && !(o.pass === 'ramp' && o.z < this.z));
    const c = [this.lane - 1, this.lane + 1].filter(free); return c.length ? c[0] : -1;
  }
  hit(o) {
    const big = BIG[o.pass], side = big && Math.abs(LANES[o.lane] - LANES[this.from]) > 1 && this.lane === o.lane && this.z < o.z - 0.7;
    if (this.invuln > 0 && !big) return;
    const fatal = this.invuln <= 0 && !this.shield && this.stumbleT > 0;
    if (fatal) { this.end = o.type; this.mode = 'crash'; this.crashT = 0; this.vy = 0; this.on('crash', o); return; }
    if (big) {                                       // solid: pushed back out, never through it
      let to = side ? this.from : this.escape(); if (to < 0) { this.y = o.top; this.vy = 7; this.air = true; } else { this.lane = this.from = to; }
    } else { o.dead = true; if (o.pass !== 'pit') o.knock = { t: 0, vx: (this.x - o.x || 0.3) * -3, vy: 7, vz: -this.speed * 1.1, y: o.by }; }
    if (this.invuln > 0) return;
    const saved = this.shield; this.shield = false; this.invuln = saved ? this.ptime.shield : 1.1; this.bumpT = saved ? 0 : 0.45;
    if (!saved) { this.stumbleT = STUMBLE_WINDOW * this.sled.chase; this.slip = o.type; this.clean = this.clean === null ? null : false; this.flow = this.flowT = 0; }
    this.on(saved ? 'shieldBreak' : 'stumble', o);
  }
  pickups() {
    const { x, y, z } = this;
    for (const c of this.obs.coins) if (!c.taken && Math.abs(c.z - z) < 0.95 && Math.abs(c.x - x) < 0.95 && Math.abs(c.y - (y + 0.8)) < 1.25) { c.taken = true; this.coins++; this.chain++; this.chainT = 0.7; this.score += 10 * this.mult; this.on('coin', c); }
    for (const p of this.obs.powers) if (!p.taken && Math.abs(p.z - z) < 1.1 && Math.abs(p.x - x) < 1.1 && Math.abs(p.y - (y + 0.9)) < 1.6) {
      p.taken = true; this.stats.powers++; this.score += 50 * this.mult;
      if (p.kind === 'shield') this.shield = true; else this[p.kind] = this.ptime[p.kind];
      if (p.kind === 'kite') this.skyCoins();
      this.on('power', p);
    }
  }
  /** a ribbon of coins to follow while the kite is up; its own dice, so the track itself never changes */
  skyCoins() {
    this.stats.kites++; this.duck = 0; const r = this.skyRng; let l = this.lane; const n = Math.floor(this.speed * this.ptime.kite * 0.8 / 12);
    for (let i = 1; i < n; i++) { const zz = this.z - 10 - i * 12; if (!this.inTunnel(zz)) this.obs.coinLine(l, zz, 4, KITE_Y + 0.8); l = Math.max(0, Math.min(2, l + r.int(-1, 1))); }
  }
  revive() { this.revives++; this.obs.clearAhead(this.z, 48); this.mode = 'play'; this.stumbleT = 0; this.invuln = 2.2; this.bumpT = 0; this.y = 0; this.vy = 0; this.air = false; this.lane = this.from = 1; }
}
