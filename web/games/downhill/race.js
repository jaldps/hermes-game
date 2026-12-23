// One race: rules, contact between bikes, positions, checkpoints and finish. No drawing in here.
import { Racer } from './racer.js';
import { RIVALS } from './config.js';
import { clamp } from './rng.js';

const GRID = [0, -1.5, 1.5, -3, 3];
const NONE = { steer: 0, brake: false, jump: false, boost: false };

export class Race {
  /** o: {T, course, scene, quality, kit, paint, up, tapeRuns, on} */
  constructor(o) {
    this.T = o.T; this.course = o.course; this.on = o.on || (() => {});
    this.obstacles = o.T.obstacles; this.walls = o.T.biome === 'village';
    this.rivalSkill = o.course.skill;
    // fences and tape lines keep riders in; everywhere else the forest is open
    const T = o.T, tape = new Uint8Array(T.N);
    const mark = (a, b) => { for (let i = Math.max(0, Math.floor(a)); i <= Math.min(T.N - 1, b); i++) tape[i] = 1; };
    (o.tapeRuns || []).forEach(([a, b]) => mark(a, b)); mark(0, T.start + 14); mark(T.finish - 50, T.N); T.cps.forEach((c) => mark(c - 12, c + 6));
    this.tapeAt = (s) => tape[clamp(Math.floor(s), 0, T.N - 1)] === 1;
    const mk = (d, i) => new Racer(o.scene, T, { ...d, idx: i, quality: o.quality, s: T.start, u: GRID[i] });
    this.player = mk({ name: 'You', isPlayer: true, kit: o.kit, paint: o.paint, skill: 1, up: o.up }, 0);
    this.racers = [this.player, ...RIVALS.map((r, i) => mk(r, i + 1))];
    this.reset();
  }
  reset() {
    this.go = false; this.count = 3; this.time = 0; this.clock = 0; this.over = false; this.overT = 0; this.finished = []; this.cp = 0; this.order = this.racers.slice(); this.stats = { tricks: 0, air: 0, bumps: 0 };
    this.racers.forEach((r, i) => { r.reset(this.T.start, GRID[i]); r.power = 1; r.pace = 1; r.draft = 0; r.events.length = 0; r.prevPhi = null; r.lean = 0; r.rag = null; });
  }
  get place() { return this.order.indexOf(this.player) + 1; }
  tick(dt, input) {
    if (!this.go) {
      const b = Math.ceil(this.count); this.count -= dt; const n = Math.ceil(this.count);
      if (n !== b && n > 0) this.on('count', n);
      if (this.count <= 0) { this.go = true; this.on('go'); }
    } else { this.clock += dt; if (!this.over) this.time = this.clock; }
    const p = this.player;
    for (const r of this.racers) {
      if (r !== p) this.setPace(r);
      let inp = r === p ? (p.finished || p.dnf ? null : input || r.think(dt, this, p)) : r.think(dt, this, p);
      if (r.finished) { const a = r.think(dt, this, p); inp = { ...NONE, steer: a.steer, brake: r.v > 5 || r.s > this.T.N - 14 }; }
      if (r.dnf) continue;
      const sp = r.s; r.step(dt, inp || NONE, this);
      if (this.go) this.slipstream(r, dt);
      while (r.events.length) { const e = r.events.shift(); if (r === p && e.t === 'trick') { this.stats.tricks++; } this.on(e.t, e, r); }
      if (!r.finished && r.s >= this.T.finish) { r.finished = true; r.finishTime = this.clock; this.finished.push(r); if (r === p) { this.over = true; } }
      if (r === p && this.cp < this.T.cps.length && sp < this.T.cps[this.cp] && r.s >= this.T.cps[this.cp]) { this.cp++; p.hp = Math.min(100, p.hp + 40); this.on('checkpoint', this.cp); }
    }
    if (this.go) this.contact();
    this.rank();
    if (this.over && !this.told) { this.told = true; this.on('finish', this.place); }
    if (p.dnf && !this.over) { this.over = true; this.told = true; this.on('wrecked'); }
    if (this.over) this.overT += dt;
  }
  rank() {
    const val = (r) => (r.finished ? 1e6 - r.finishTime : r.s);
    const old = this.place; this.order.sort((a, b) => val(b) - val(a));
    if (this.go && !this.over && this.place !== old) this.on('place', { from: old, to: this.place });
  }
  /** rivals ride at the pace of the course, easing off slightly when far ahead and pushing when far behind */
  setPace(r) {
    const gap = r.s - this.player.s; const rubber = gap > 12 ? -Math.min(0.09, (gap - 12) * 0.0016) : Math.min(0.07, (-gap - 12) * 0.0012) * (gap < -12 ? 1 : 0);
    r.pace = this.course.pace * (0.5 + 0.5 * r.skill) + rubber;
  }
  slipstream(r, dt) {
    let d = 0; for (const o of this.racers) { const g = o.s - r.s; if (o !== r && g > 1.4 && g < 9 && Math.abs(o.u - r.u) < 0.8 && r.v > 9 && !r.air) d = 1; }
    r.draft += (d - r.draft) * Math.min(1, dt * 2.5);
    if (d) { r.power = Math.min(5, r.power + dt * 0.12); }
    if (r === this.player) { const on = r.draft > 0.7; if (on && !this.drafting) this.on('draft'); if (on || r.draft < 0.2) this.drafting = on; }
  }
  contact() {
    const R = this.racers;
    for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) {
      const a = R[i], b = R[j]; if (a.crashT > 0 || b.crashT > 0 || a.ghostT > 0 || b.ghostT > 0 || Math.abs(a.y - b.y) > 1.2) continue;
      const ds = b.s - a.s, du = b.u - a.u; if (Math.abs(ds) > 1.5 || Math.abs(du) > 0.62) continue;
      const side = Math.sign(du) || (i % 2 ? 1 : -1), push = (0.62 - Math.abs(du)) * 0.5;
      if (Math.abs(ds) > 1.1) { const back = ds > 0 ? a : b, front = ds > 0 ? b : a; if (back.v > front.v) { const m = (back.v + front.v) / 2; back.v = m - 0.3; front.v = m + 0.3; } }
      a.u -= side * push; b.u += side * push; a.psi += side * 0.05; b.psi -= side * 0.05;
      if ((a === this.player || b === this.player) && this.time - (this.bumpT || -9) > 0.5) { this.bumpT = this.time; this.stats.bumps++; this.on('bump'); }
    }
  }
  dispose(scene) { this.racers.forEach((r) => r.dispose(scene)); }
}
