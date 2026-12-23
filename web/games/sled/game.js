// Rules and physics, free of rendering: tick(dt) advances the run and reports what happened through on(event, data).
import { LANES, SPEED0, SPEEDMAX, SPEED_TAU, GRAV, JUMP_V, SUPER_JUMP_V, FASTFALL_V, DUCK_TIME, STUMBLE_WINDOW, POWER_TIME, KITE_Y, LANE_TIME } from './config.js';
import { Patterns } from './patterns.js';
import { makeRng } from './rng.js';
const STEP = 1 / 60, HALF = 0.3, BIG = { top: 1, ramp: 1 };

export class Game {
  constructor(obs, on, inTunnel = () => false) { this.obs = obs; this.on = on; this.inTunnel = inTunnel; this.pat = new Patterns(obs); this.mode = 'menu'; this.reset(1, false); this.mode = 'menu'; }
  reset(seed, tutorial, base = 1) {
    this.obs.reset(); this.pat.reset(makeRng(seed), tutorial);
    Object.assign(this, { mode: 'play', time: 0, dist: 0, score: 0, coins: 0, base, speed: SPEED0, lane: 1, from: 1, x: 0, y: 0, z: 0, vy: 0, air: false, duck: 0, buffer: '', bufT: 0, shield: false, magnet: 0, kite: 0, x2: 0, boots: 0, stumbleT: 0, invuln: 0, bumpT: 0, crashT: 0, revives: 0, chain: 0, chainT: 0, tutorial,
      stats: { jumps: 0, rolls: 0, powers: 0, tops: 0, kites: 0, lanes: 0 } });
    this.pat.fill(0, this.speed, 0);
  }
  get mult() { return this.base * (this.x2 > 0 ? 2 : 1); }
  // ---- input ----
  move(d) { if (this.mode !== 'play') return; const n = this.lane + d; if (n < 0 || n > 2) return; this.from = this.lane; this.lane = n; this.stats.lanes++; this.on('lane', d); }
  jump() {
    if (this.mode !== 'play' || this.kite > 0) return;
    if (this.air) { this.buffer = 'jump'; this.bufT = 0.16; return; }
    this.vy = this.boots > 0 ? SUPER_JUMP_V : JUMP_V; this.air = true; this.duck = 0; this.stats.jumps++; this.on('jump', this.boots > 0);
  }
  dive() {
    if (this.mode !== 'play' || this.kite > 0) return;
    if (this.air) this.vy = Math.min(this.vy, FASTFALL_V);
    this.duck = DUCK_TIME + (this.air ? 0.15 : 0); this.on('duck');
  }
  // ---- simulation ----
  tick(dt) { if (this.mode === 'crash') { this.crashT += dt; if (this.crashT > 1.25) { this.mode = 'over'; this.on('over'); } return; } if (this.mode !== 'play') return; const n = Math.max(1, Math.ceil(dt / STEP - 1e-6)); for (let i = 0; i < n && this.mode === 'play'; i++) this.step(dt / n); }
  surface(o) { return o.pass === 'ramp' ? o.top * Math.min(1, Math.max(0, (o.z - this.z) / o.len)) : o.top; }
  ground() { let g = 0; for (const o of this.obs.list) if (BIG[o.pass] && !o.dead && Math.abs(o.x - this.x) < o.w / 2 + 0.15 && this.z < o.z + 0.15 && this.z > o.z - o.len - 0.3) { const t = this.surface(o); if (this.y >= t - 0.75) g = Math.max(g, t); } return g; }
  step(dt) {
    for (const k of ['magnet', 'x2', 'boots', 'stumbleT', 'invuln', 'bumpT', 'duck', 'bufT', 'chainT']) if (this[k] > 0) this[k] = Math.max(0, this[k] - dt);
    if (this.chainT === 0) this.chain = 0;
    this.time += dt; this.speed = SPEED0 + (SPEEDMAX - SPEED0) * (1 - Math.exp(-this.time / SPEED_TAU));
    const v = this.speed * (this.bumpT > 0 ? 0.72 : 1);
    this.z -= v * dt; this.dist += v * dt; this.score += v * dt * 0.8 * this.mult;
    const tx = LANES[this.lane], mv = (Math.abs(LANES[1] - LANES[0]) / LANE_TIME) * dt; this.x += Math.max(-mv, Math.min(mv, (tx - this.x) * Math.min(1, dt * 22)));
    this.pat.fill(this.z, this.speed, this.time);
    if (this.kite > 0) {
      this.kite -= dt; const ty = this.inTunnel(this.z) ? 3.1 : KITE_Y; this.y += (ty - this.y) * Math.min(1, dt * 5); this.vy = 0; this.air = true;
      if (this.kite <= 0) { this.kite = 0; this.invuln = 1.7; this.on('kiteEnd'); }
    } else {
      const g = this.ground();
      if (!this.air && g < this.y - 0.35) { this.air = true; this.vy = 0; }
      if (this.air) { this.vy -= GRAV * dt; this.y += this.vy * dt; if (this.y <= g && this.vy <= 0) { this.y = g; this.air = false; const hard = this.vy; this.vy = 0; this.on('land', hard); if (this.buffer && this.bufT > 0) this.jump(); this.buffer = ''; } }
      else this.y = g;
      this.hazards();
    }
    this.obs.cull(this.z); this.obs.update(dt, this.time, this, this.magnet > 0, (o) => this.on('horn', o));
    this.pickups();
    while (this.pat.hints.length && this.z < this.pat.hints[0].z) this.on('hint', this.pat.hints.shift().k);
  }
  hazards() {
    const { x, y, z } = this;
    for (const o of this.obs.list) {
      if (o.dead || Math.abs(o.x - x) > o.w / 2 + HALF || z - 0.45 > o.z || z + 0.45 < o.z - o.len) continue;
      let hit;
      if (o.pass === 'duck') { hit = !(this.duck > 0 && y < 0.9) && y < o.h; if (!hit && !o.counted) { o.counted = true; this.stats.rolls++; this.on('under'); } }
      else if (BIG[o.pass]) { hit = y < this.surface(o) - 0.75; if (!hit && o.pass === 'top' && !this.air && !o.counted) { o.counted = true; this.stats.tops++; } }
      else hit = y < o.h - 0.32;
      if (hit) { this.hit(o); if (this.mode !== 'play') return; }
    }
  }
  /** the lane next to this one that has no cart alongside */
  escape() {
    const free = (l) => l >= 0 && l < 3 && !this.obs.list.some((o) => BIG[o.pass] && !o.dead && o.lane === l && this.z - 7 < o.z && this.z + 1 > o.z - o.len && !(o.pass === 'ramp' && o.z < this.z));
    const c = [this.lane - 1, this.lane + 1].filter(free); return c.length ? c[0] : -1;
  }
  hit(o) {
    const big = BIG[o.pass], side = big && Math.abs(LANES[o.lane] - LANES[this.from]) > 1 && this.lane === o.lane && this.z < o.z - 0.7;
    if (this.invuln > 0 && !big) return;
    const fatal = this.invuln <= 0 && !this.shield && this.stumbleT > 0;
    if (fatal) { this.mode = 'crash'; this.crashT = 0; this.vy = 0; this.on('crash', o); return; }
    if (big) {                                       // solid: pushed back out, never through it
      let to = side ? this.from : this.escape(); if (to < 0) { this.y = o.top; this.vy = 7; this.air = true; } else { this.lane = this.from = to; }
    } else { o.dead = true; o.knock = { t: 0, vx: (this.x - o.x || 0.3) * -3, vy: 7, vz: -this.speed * 1.1, y: 0 }; }
    if (this.invuln > 0) return;
    const saved = this.shield; this.shield = false; this.invuln = saved ? 1.5 : 1.1; this.bumpT = saved ? 0 : 0.45;
    if (!saved) this.stumbleT = STUMBLE_WINDOW;
    this.on(saved ? 'shieldBreak' : 'stumble', o);
  }
  pickups() {
    const { x, y, z } = this;
    for (const c of this.obs.coins) if (!c.taken && Math.abs(c.z - z) < 0.95 && Math.abs(c.x - x) < 0.95 && Math.abs(c.y - (y + 0.8)) < 1.25) { c.taken = true; this.coins++; this.chain++; this.chainT = 0.7; this.score += 10 * this.mult; this.on('coin', c); }
    for (const p of this.obs.powers) if (!p.taken && Math.abs(p.z - z) < 1.1 && Math.abs(p.x - x) < 1.1 && Math.abs(p.y - (y + 0.9)) < 1.6) {
      p.taken = true; this.stats.powers++; this.score += 50 * this.mult;
      if (p.kind === 'shield') this.shield = true; else this[p.kind] = POWER_TIME[p.kind];
      if (p.kind === 'kite') { this.stats.kites++; this.duck = 0; const r = this.pat.r; let l = this.lane; const n = Math.floor(this.speed * POWER_TIME.kite * 0.8 / 12); for (let i = 1; i < n; i++) { const zz = z - 10 - i * 12; if (!this.inTunnel(zz)) this.obs.coinLine(l, zz, 4, KITE_Y + 0.8); l = Math.max(0, Math.min(2, l + r.int(-1, 1))); } }
      this.on('power', p);
    }
  }
  revive() { this.revives++; this.obs.clearAhead(this.z, 48); this.mode = 'play'; this.stumbleT = 0; this.invuln = 2.2; this.bumpT = 0; this.y = 0; this.vy = 0; this.air = false; this.lane = this.from = 1; }
  // ---- autopilot (demo + fairness test) ----
  bot() {
    if (this.mode !== 'play' || this.kite > 0) return;
    const { z, speed: v } = this, look = v * 1.25 + 8;
    const scan = (l) => { let block = 999, act = null, ad = 999; for (const o of this.obs.list) { if (o.lane !== l || o.dead) continue; let d = z - o.z; if (z < o.z - o.len - 0.6) continue; d = Math.max(0, d); if (o.active) d *= v / (v + o.vz); if (o.pass === 'ramp') { if (z < o.z && this.lane !== l) block = 0; continue; } if (o.pass === 'top') { const ramp = this.obs.list.some((q) => q.pass === 'ramp' && q.lane === l && q.z - q.len - o.z < 0.6 && q.z > o.z && z > q.z - q.len); if (this.y < o.top - 0.7 && !ramp) block = Math.min(block, d); } else if (o.pass === 'none') { if (this.y < o.h) block = Math.min(block, d); } else if (d < ad) { ad = d; act = o; } } return { block, act, ad }; };
    const L = [0, 1, 2].map(scan), c = L[this.lane];
    if (c.block < look && Math.abs(this.x - LANES[this.lane]) < 0.4) {
      let best = this.lane, bs = c.block;
      for (const l of [0, 1, 2]) { if (l === this.lane) continue; const s = Math.sign(l - this.lane); if (L[this.lane + s].block < v * 0.3 + 1) continue; const q = Math.min(L[l].block, look + 20) - Math.abs(l - this.lane); if (q > bs + 1) { bs = q; best = l; } }
      if (best !== this.lane) this.move(Math.sign(best - this.lane));
    }
    const n = scan(this.lane); if (n.act && n.ad / v < 0.2) { if (n.act.pass === 'duck') { if (!(this.duck > 0.2)) this.dive(); } else if (!this.air) this.jump(); }
  }
}
