// One race: rules, contact between bikes, positions, checkpoints and finish. No drawing in here.
import { Racer } from './racer.js';
import { RIVALS, GOALS, LEVEL } from './config.js';
import { clamp, rand } from './rng.js';
import { stepFight, strike, would, nearest, angry, WEAPONS } from './fight.js';
import { Traffic } from './traffic.js';

const GRID = [0, -1.5, 1.5, -3, 3];
const NONE = { steer: 0, brake: false, jump: false, boost: false };

export class Race {
  /** o: {T, course, scene, quality, rider, paint, up, tapeRuns, on, rivals, mode, goal}. mode: race | out (last one through each checkpoint is out) | show (alone, riding for points) */
  constructor(o) {
    const tell = o.on || (() => {}); o = { ...o, on: (t, e, r) => { if (t === 'hit' || t === 'grab' || t === 'ko') this.note(t, e, r); tell(t, e, r); } };
    this.T = o.T; this.course = o.course; this.on = o.on || (() => {});
    this.obstacles = o.T.obstacles; this.walls = o.T.biome === 'village';
    this.rivalSkill = o.course.skill; this.mode = o.mode || 'race'; this.goal = GOALS[o.goal ?? 0]; this.items = o.T.items || []; this.power0 = o.power ?? 1; this.level = o.level ?? LEVEL.start;
    // fences and tape lines keep riders in; everywhere else the forest is open
    const T = o.T, tape = new Uint8Array(T.N);
    const mark = (a, b) => { for (let i = Math.max(0, Math.floor(a)); i <= Math.min(T.N - 1, b); i++) tape[i] = 1; };
    (o.tapeRuns || []).forEach(([a, b]) => mark(a, b)); mark(0, T.start + 14); mark(T.finish - 50, T.N); T.cps.forEach((c) => mark(c - 12, c + 6));
    this.tapeAt = (s) => tape[clamp(Math.floor(s), 0, T.N - 1)] === 1;
    const mk = (d, i) => new Racer(o.scene, T, { ...d, idx: i, quality: o.quality, s: T.start, u: GRID[i] });
    this.player = mk({ name: 'You', isPlayer: true, rider: o.rider, paint: o.paint, skill: 1, up: o.up }, 0);
    const list = (o.rivals ?? RIVALS).slice(0, 4), v = rand(), last = v < 0.4 ? ['gang', 'gang'] : v < 0.7 ? ['grudge', 'grudge'] : ['grudge', 'racer'];   // two of the four change character from race to race
     this.racers = [this.player, ...(this.mode === 'show' ? [] : list.map((r, i) => mk({ ...RIVALS[i], ...(i > 1 ? { temper: last[i - 2] } : {}), ...r }, i + 1)))];
    this.traffic = T.road && this.mode !== 'show' ? new Traffic(T, o.course.seed) : null;
    this.cop = this.traffic && o.cop ? mk({ ...o.cop, name: 'Patrol', cop: true, skill: 1, temper: 'cop' }, 5) : null;
    this.reset();
  }
  /** everyone who can hit, be hit or get in the way */
  get all() { return this.cop?.on ? [...this.racers, this.cop] : this.racers; }
  reset() {
    this.go = false; this.count = 3; this.time = 0; this.clock = 0; this.over = false; this.overT = 0; this.finished = []; this.cp = 0; this.order = this.racers.slice(); this.stats = { tricks: 0, air: 0, bumps: 0, hops: 0, downs: 0, berms: 0, pops: 0, drifts: 0, boosts: 0, close: 0, smooth: 0, passes: 0, hits: 0, grabs: 0, escapes: 0, copDowns: 0 };
    this.taken = new Uint8Array(this.items.length); this.itemI = 0; this.score = 0; this.mult = 1; this.multT = 0; this.passed = [0, 0, 0]; this.goalDone = false; this.knocked = false; this.busted = false; this.bust = 0; this.heat = 0; this.turn = 0; this.copT = 0; this.copGone = false; this.spread = false; this.traffic?.reset(); if (this.cop) { this.cop.reset(this.T.start, 0); this.cop.on = false; } this.told = false;
    this.racers.forEach((r, i) => { r.reset(this.T.start, GRID[i]); r.power = r === this.player ? this.power0 : 1; r.itemI = 0; if (r !== this.player && this.mode !== 'show' && rand() < r.char.armed * (0.5 + this.level * 0.1)) { const id = Object.keys(WEAPONS)[Math.floor(rand() * 3)]; r.weapon = { id, uses: WEAPONS[id].uses }; } r.pace = 1; r.draft = 0; r.events.length = 0; r.prevPhi = null; r.lean = 0; r.rag = null; });
  }
  get place() { return this.order.indexOf(this.player) + 1; }
  tick(dt, input) {
    if (!this.go) {
      if (this.traffic && !this.spread) { this.spread = true; [58, 9, 24, 90].forEach((d, i) => { const r = this.racers[i + 1]; if (r) { r.s = this.T.start + d; r.u = i % 2 ? 2.4 : 1; r.y = r.groundAt(r.s, r.u); r.prevPhi = null; } }); }   // on the road the player starts last and works forward
      const b = Math.ceil(this.count); this.count -= dt; const n = Math.ceil(this.count);
      if (n !== b && n > 0) this.on('count', n);
      if (this.count <= 0) { this.go = true; this.on('go'); }
    } else { this.clock += dt; if (!this.over) this.time = this.clock; }
    const p = this.player; if (input?.hit && !this.over && p.crashT <= 0) strike(this.all, p, this); if (!input && this.go && !this.over && p.crashT <= 0 && !p.act && rand() < dt * 2.5 && nearest(this.all, p)) strike(this.all, p, this);   // riding by itself: hits too
    if (this.traffic && this.go) this.traffic.step(dt, this.all, p); if (this.cop && this.go) this.patrol(dt);
    for (const r of this.racers) {
      if (r !== p) this.setPace(r, dt); else r.flow += ((this.mult - 1) / 7 - r.flow) * Math.min(1, dt * 3);   // a running combo makes the bike run lighter; a mistake costs that speed again
      let inp = r === p ? (p.finished || p.dnf ? null : input || r.think(dt, this, p)) : r.think(dt, this, p);
      if (r.finished) { const a = r.think(dt, this, p); inp = { ...NONE, steer: a.steer, brake: r.v > 5 || r.s > this.T.N - 14 }; }
      if (r.dnf || r.out) continue;
      const sp = r.s; r.step(dt, inp || NONE, this); if (this.traffic && this.go) this.cars(r, dt);
      if (this.go) this.slipstream(r, dt);
      while (r.events.length) { const e = r.events.shift(); if (r === p) this.credit(e); this.on(e.t, e, r); }
      if (!r.finished && r.s >= this.T.finish) { r.finished = true; r.finishTime = this.clock; this.finished.push(r); if (r === p) { this.over = true; } }
      if (this.mode === 'out' && this.go && !this.over) for (let j = 0; j < this.T.cps.length; j++) if (sp < this.T.cps[j] && r.s >= this.T.cps[j] && r.lastCp !== j) { r.lastCp = j; this.passed[j]++; this.knock(j); }
      if (r === p && this.cp < this.T.cps.length && sp < this.T.cps[this.cp] && r.s >= this.T.cps[this.cp]) { this.cp++; p.hp = Math.min(100, p.hp + 40); this.on('checkpoint', this.cp); }
    }
    if (this.go) { stepFight(this.all, this, dt); this.contact(); this.collect(dt); }
    if (!this.goalDone && this.go && !p.dnf && this.goal.test(this, p)) { this.goalDone = true; this.on('goal', this.goal); }
    this.rank();
    if (this.over && !this.told) { this.told = true; this.on('finish', this.place); }
    if (p.dnf && !this.over) { this.over = true; this.told = true; this.on('wrecked'); }
    if (this.over) this.overT += dt;
  }
  /** points and counters for what the player does; a combo grows while things keep happening */
  credit(e) {
    const S = this.stats, t = e.t; if (t === 'boost') S.boosts++; if (t === 'crash') { this.mult = 1; this.multT = 0; return; } if (t === 'hard') { this.mult = Math.max(1, this.mult - 1.5); return; }
    const pts = t === 'trick' ? 200 * e.pw : t === 'pop' ? 60 : t === 'berm' ? 80 : t === 'bigair' ? 100 : t === 'takedown' ? 250 : t === 'over' ? 50 : t === 'sling' ? 90 : t === 'close' ? 70 : t === 'smooth' ? 60 : t === 'pass' ? 120 : 0; if (!pts) return;
    if (t === 'trick') S.tricks++; else if (t === 'pop') S.pops++; else if (t === 'berm') S.berms++; else if (t === 'sling') S.drifts++; else if (t === 'takedown') { if (!e.none) S.downs++; } else if (t === 'close') S.close++; else if (t === 'smooth') S.smooth++; else if (t === 'pass') S.passes++; else if (t === 'over') { S.hops++; this.player.gain(0.3); }
    this.score += Math.round(pts * this.mult); this.mult = Math.min(8, this.mult + (t === 'trick' || t === 'takedown' ? 1 : 0.5)); this.multT = 7;
  }
  collect(dt) {
    if (this.multT > 0 && (this.multT -= dt) <= 0) this.mult = 1;
    const p = this.player, it = this.items;
    for (const r of this.racers) {   // energy belongs to whoever gets there first
      if (r === p || r.out || r.finished || r.crashT > 0) continue; while (r.itemI < it.length && it[r.itemI].s < r.s - 1.2) r.itemI++;
      const i = r.itemI, o = it[i]; if (o && !this.taken[i] && Math.abs(o.s - r.s) < 1.1 && Math.abs(o.u - r.u) < 0.75 && Math.abs(o.y - r.y - 0.85) < 1.35) { this.taken[i] = 1; r.gain(1, true); }
    }
    if (p.crashT > 0 || p.finished) return; while (this.itemI < it.length && it[this.itemI].s < p.s - 2) this.itemI++;
    for (let i = this.itemI; i < it.length && it[i].s < p.s + 1.2; i++) { const o = it[i]; if (this.taken[i] || Math.abs(o.s - p.s) > 1.1 || Math.abs(o.u - p.u) > 0.85 || Math.abs(o.y - p.y - 0.85) > 1.35) continue; this.taken[i] = 1; p.gain(1, true); this.on('bolt'); }
  }
  /** knockout: when everyone still riding but one has passed checkpoint j, the last one is out */
  knock(j) {
    const left = this.racers.filter((r) => !r.out); if (this.passed[j] < left.length - 1) return; const r = left.find((q) => q.lastCp !== j); if (!r) return;
    r.out = true; r.outAt = 100 - left.length; if (r === this.player) { this.knocked = true; this.over = true; this.told = true; this.on('knocked'); } else { this.on('out', { name: r.name }, r); }
  }
  rank() {
    const val = (r) => (r.finished ? 1e6 - r.finishTime : r.out ? r.outAt - 1e6 : r.s), p = this.player;
    const old = this.place, was = this.order[old - 2], next = this.order[old]; this.order.sort((a, b) => val(b) - val(a)); const now = this.place; if (!this.go || this.over || now === old) return;
    const o = now < old ? was : next, close = o && Math.abs(o.s - p.s) < 6 && o.crashT <= 0; this.on('place', { from: old, to: now, name: o?.name, close });
    if (now < old && close && o !== this.lastPass && this.clock > 4) { this.lastPass = o; p.gain(0.4); this.credit({ t: 'pass' }); }   // passing the same one back and forth pays once
  }
  /** Rivals ride by the same rules as the player. Their pace is fixed before the start (course, level, rider); during a race only their effort changes, and it depends on whoever is around them:
   *  chasing someone they push up to 3.5% harder and make more mistakes, with a clear lead they stop taking risks. */
  setPace(r, dt = 1 / 60) {
    let ahead = 1e9, behind = 1e9; for (const o of this.racers) { if (o === r || o.out || o.dnf) continue; const d = o.s - r.s; if (d > 0) ahead = Math.min(ahead, d); else behind = Math.min(behind, -d); }
    let e = ahead < 1e8 ? clamp((ahead - 10) / 40, 0, 1) : behind > 14 ? -clamp((behind - 14) / 40, 0, 1) : 0; if (r.s > this.T.finish * 0.82 && Math.min(ahead, behind) < 14) e = Math.min(1, e + 0.5);   // last stretch
    r.effort += (e - r.effort) * Math.min(1, dt * 0.8); r.pace = this.course.pace * LEVEL.pace(this.level) * (0.5 + 0.5 * r.skill) * (1 + 0.035 * r.effort + (r.foe && r.foe.s > r.s + 2 ? 0.07 : 0) - (this.traffic && r.char.temper !== 'racer' && r.s - this.player.s > 14 ? 0.06 : 0));   // a feud is worth a sprint
  }
  slipstream(r, dt) {
    let d = 0; for (const o of this.racers) { if (o.out) continue; const g = o.s - r.s; if (o !== r && g > 1.4 && g < 9 && Math.abs(o.u - r.u) < 0.8 && r.v > 9 && !r.air) d = 1; }
    r.draft += (d - r.draft) * Math.min(1, dt * 2.5);
    if (d) { r.power = Math.min(5, r.power + dt * 0.08); }
    if (r === this.player) { const on = r.draft > 0.7; if (on && !this.drafting) this.on('draft'); if (on || r.draft < 0.2) this.drafting = on; }
  }
  /** cars: hitting one throws you off, brushing past one pays */
  cars(r, dt) {
    if (r.crashT > 0 || r.finished) return; if (r.ghostT <= 0 && this.traffic.hit(r)) { r.crash('car'); return; }
    if (r === this.player && r.v > 9 && !r.air) for (const c of this.traffic.cars) if (c.on && !c.passed && Math.abs(c.s - r.s) < 1.6) { const g = Math.abs(c.u - r.u) - c.w / 2 - 0.24; if (g > 0 && g < 0.7) { c.passed = true; r.gain(0.5); this.credit({ t: 'close' }); this.on('close', { car: true }, r); } }
  }
  /** the patrol: comes when there has been trouble, sticks to the player, and wins if they stand still or let themselves be held */
  patrol(dt) {
    const c = this.cop, p = this.player; if (this.over || p.finished) { if (c.on && !this.busted) c.on = false; this.bust = 0; return; }
    if (!c.on) { if (this.copGone || p.crashT > 0 || p.s < 260 || p.s > this.T.finish - 320) return; const f = p.s / this.T.finish; if (this.heat >= 4 || (f > 0.35 && this.heat >= 1.5) || f > 0.62) { c.reset(Math.max(20, p.s - 42), p.u * 0.5); c.on = true; c.v = p.v; c.power = 1; c.foe = p; c.foeT = 1e9; this.copT = 0; this.on('patrol', {}, c); } return; }
    this.copT += dt; c.foe = p; c.foeT = 9; c.effort = 0; const gap = p.s - c.s; c.pace = this.course.pace * LEVEL.pace(this.level) * (gap > 25 ? 1.22 : gap > 3 ? 1.12 : 1.02) * (p.crashT > 0 ? 0.9 : 1);
    c.step(dt, c.think(dt, this, p), this); c.power = Math.max(c.power, gap > 30 ? 1 : 0); this.cars(c, dt); while (c.events.length) { const e = c.events.shift(); if (e.t !== 'place') this.on(e.t, e, c); }
    const px = p.crashT > 0 && p.rag ? p.rag.sCrash : p.s, ds = Math.abs(px - c.s), beside = c.crashT <= 0 && c.stun <= 0 && ds < 1.7 && Math.abs(p.u - c.u) < 1.6, still = c.crashT <= 0 && ds < 9 && (p.crashT > 0 || p.v < 4);
    this.bust = clamp(this.bust + (still ? 0.5 : beside ? 0.37 : -0.5) * dt, 0, 1); c.grabbing = beside && p.crashT <= 0 ? Math.sign(p.u - c.u) || 1 : 0;
    if (this.bust >= 1) { this.busted = true; this.over = true; this.told = true; this.on('busted', {}, c); }
    else if (gap > 75 || this.copT > 38) { c.on = false; this.copGone = true; this.bust = 0; this.stats.escapes++; this.credit({ t: 'takedown', none: true }); this.on('escape', {}, c); }
  }
  /** called by the fight for everything that lands: counts it, and trouble draws the patrol */
  note(t, e, r) {
    const p = this.player, S = this.stats; if (t === 'hit' && e.by === p) { S.hits++; this.heat += r.cop ? 2 : 0.6; p.gain(0.12); }
    if (t === 'hit' && r === p) { this.mult = Math.max(1, this.mult - 0.5); } if (t === 'grab' && r === p) { S.grabs++; p.gain(0.5); }
    if (t === 'ko' && e.by === p) { this.heat += 2; p.gain(1); if (r.cop) { S.copDowns++; this.credit({ t: 'takedown', none: true }); } else this.credit({ t: 'takedown' }); }
  }
  /** what the hit button would do now, and who is in reach */
  get aim() { const p = this.player, o = p.crashT > 0 ? null : nearest(this.all, p); return { kind: would(this.all, p), at: o }; }
  contact() {
    const R = this.all;
    for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) {
      const a = R[i], b = R[j]; if (a.out || b.out || a.crashT > 0 || b.crashT > 0 || a.ghostT > 0 || b.ghostT > 0 || Math.abs(a.y - b.y) > 1.2) continue;
      const ds = b.s - a.s, du = b.u - a.u; if (Math.abs(ds) > 1.5 || Math.abs(du) > 0.62) continue;
      const side0 = Math.sign(du) || 1, closing = (a.lat - b.lat) * side0;   // a hard lean into the other bike shakes it; twice in a row, or once at full lean, throws it off
      if (closing > 2.6 && a.s > 70) { const atk = a.lat * side0 > -b.lat * side0 ? a : b, vic = atk === a ? b : a; if (vic.wob < 0.3) angry(vic, atk, R, this); vic.wob += (closing - 1.4) * (atk === this.player ? 0.42 : 0.12); if (atk === this.player && vic.wob > 1) { vic.crash('hit'); atk.gain(1); this.credit({ t: 'takedown' }); this.on('takedown', { name: vic.name }, atk); continue; } }
      const side = Math.sign(du) || (i % 2 ? 1 : -1), push = (0.62 - Math.abs(du)) * 0.5;
      if (Math.abs(ds) > 1.1) { const back = ds > 0 ? a : b, front = ds > 0 ? b : a; if (back.v > front.v) { const m = (back.v + front.v) / 2; back.v = m - 0.3; front.v = m + 0.3; } }
      a.u -= side * push; b.u += side * push; a.psi += side * 0.04; b.psi -= side * 0.04;
      if ((a === this.player || b === this.player) && this.time - (this.bumpT || -9) > 0.5) { this.bumpT = this.time; this.stats.bumps++; this.on('bump'); }
    }
  }
  dispose(scene) { this.racers.forEach((r) => r.dispose(scene)); this.cop?.dispose(scene); }
}
