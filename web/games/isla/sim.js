// The rules, with no graphics: the page, the automatic player and the tests in node all run this same file.
// Axes: x = along the beach, d = out to sea (d grows away from the island). One call to step() = one tick.
import { ISLAND, SEA, PLAYER, FISH, LUCK, SHARK, MOODS, WOOD, statsOf } from './config.js';
import { makeRng } from './rng.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), TAU = Math.PI * 2;
const wrap = (a) => { a = (a + Math.PI) % TAU; return a < 0 ? a + Math.PI : a - Math.PI; };
/** Metres of water between a point and the nearest sand (negative on land). */
export function shore(x, d) {
  const dx = x - ISLAND.cx, dd = d - ISLAND.cd, a = Math.atan2(dx, dd);
  return Math.hypot(dx, dd) - ISLAND.r - Math.sin(a * 3 + 0.6) * 0.9 - Math.sin(a * 7) * 0.35;
}

export class Sim {
  /** levels: bought upgrades · mood: 'calm' | 'normal' | 'fierce' */
  constructor({ seed = 1, levels, mood = 'normal', world } = {}) {
    this.world = world || { night: false, aware: 1, coins: 1 }; this.cond = undefined;
    this.rng = makeRng(seed); this.levels = levels; this.stats = statsOf(levels); this.mood = MOODS[mood];
    this.events = []; this.time = 0; this.place = 'shore';   // 'shore' | 'water' | 'eaten'
    this.me = { x: 0, d: -1.2, vx: 0, vd: 0, dir: 0, breath: this.stats.breath, tired: false, sprint: false, speed: 0 };
    this.bag = []; this.smell = 0; this.fight = null; this.out = null;
    const c = this.rng.range(0, TAU); this.current = { x: Math.sin(c), d: Math.cos(c), v: 0.32, a: c };
    this.fish = []; FISH.forEach((f, k) => { for (let i = 0; i < f.n; i++) this.fish.push({ kind: k, x: 0, d: 0, dir: 0, v: 0, t: 0, flee: 0, lucky: false, gone: 0, hx: 0, hd: 0}); });
    this.fish.forEach((f, i) => this._home(f, i));
    this.shark = { state: 'none', x: 0, d: 0, dir: 0, v: 0, t: 0, fin: 0, sunk: 0, aim: 0, side: 1, bait: null, charges: 0 }; this.aware = 0;
    this.baits = []; this.wood = Array.from({ length: WOOD.pieces }, () => ({ x: 0, d: 0, rot: 0, gone: 0 })); this.wood.forEach((w) => this._drift(w));
  }
  _drift(w) { const r = this.rng; w.x = r.range(-22, 22); w.rot = r.range(0, TAU); const out = r.range(...WOOD.band); let d = out; for (let j = 0; j < 12; j++) d += (out - shore(w.x, d)) * 0.8; w.d = d; w.gone = 0; }
  setLevels(lv, cond = this.cond) { this.levels = lv; this.cond = cond; this.stats = statsOf(lv, cond); this.me.breath = this.stats.breath; }
  emit(type, data) { this.events.push({ type, ...data }); }
  get land() { return shore(this.me.x, this.me.d); }

  // ------------------------------------------------------------------ fish
  _home(f, i) {
    const F = FISH[f.kind], r = this.rng;
    if (F.night && !this.world.night) { f.gone = 2; f.x = 999; f.hd = 0; return; }
    // a school shares its home: the first of each group picks it, the others stay around
    const base = F.school > 1 ? this.fish.findIndex((g) => g.kind === f.kind) : -1, lead = F.school > 1 ? this.fish[base + Math.floor((i - base) / F.school) * F.school] : f;
    f.leadRef = lead;
    if (lead === f || !lead.hd) {
      for (let k = 0; k < 30; k++) {
        const out = r.range(F.band[0], F.band[1]), x = r.range(-SEA.halfW + 4, SEA.halfW - 4) * (out < 12 ? 0.72 : 1);
        // find the d whose distance to land is `out` on this x
        let d = out - 2; for (let j = 0; j < 12; j++) d += (out - shore(x, d)) * 0.8;
        if (Math.hypot(x - this.me.x, d - this.me.d) < 9 && k < 25 && this.time > 0) continue;   // never pops up in front of the player
        f.hx = x; f.hd = d; break;
      }
    } else { f.hx = lead.hx + r.range(-1.2, 1.2); f.hd = lead.hd + r.range(-1, 1); }
    f.x = f.hx + r.range(-0.5, 0.5); f.d = f.hd + r.range(-0.5, 0.5); f.dir = r.range(0, TAU); f.t = r.range(0, 2); f.flee = 0; f.gone = 0;
    f.lucky = r() < LUCK.chance;
  }
  _fish(dt) {
    const m = this.me, r = this.rng, wet = this.place === 'water';
    for (let i = 0; i < this.fish.length; i++) {
      const f = this.fish[i], F = FISH[f.kind];
      if (f.gone > 0) { f.gone -= dt; if (f.gone <= 0) this._home(f, i); continue; }
      if (this.fight && this.fight.fish === f) continue;
      const dx = f.x - m.x, dd = f.d - m.d, D = Math.hypot(dx, dd);
      if (F.night && !this.world.night && D > 9) { f.gone = 2; continue; }
      // a fast swimmer scares them from farther away; drifting slowly gets you close
      if (wet && D < F.flee * clamp(0.35 + m.speed / 3.2, 0.35, 1.5) && f.flee <= 0) { f.flee = F.calm * r.range(0.6, 1); f.dir = Math.atan2(dx, dd) + r.range(-0.7, 0.7); }
      f.t -= dt;
      let want;
      if (f.flee > 0) { f.flee -= dt; want = F.speed; if (f.flee <= 0) f.t = r.range(0.8, 1.6); }
      else {
        want = F.speed * 0.28;
        if (f.t <= 0) { f.t = r.range(1, 2.6); const a = Math.atan2(f.hx - f.x, f.hd - f.d); f.dir = Math.hypot(f.hx - f.x, f.hd - f.d) > 2.2 ? a : f.dir + r.range(-1.1, 1.1); }
      }
      f.v += (want - f.v) * Math.min(1, dt * 5);
      f.x += Math.sin(f.dir) * f.v * dt; f.d += Math.cos(f.dir) * f.v * dt;
      if (shore(f.x, f.d) < 0.9) { f.dir = Math.atan2(f.x - ISLAND.cx, f.d - ISLAND.cd) + r.range(-0.5, 0.5); f.x += Math.sin(f.dir) * dt * 2; f.d += Math.cos(f.dir) * dt * 2; }
      f.x = clamp(f.x, -SEA.halfW - 2, SEA.halfW + 2);
    }
  }
  _take(f) {
    const F = FISH[f.kind], r = this.rng;
    const coins = Math.max(1, Math.round(F.coins * r.range(0.75, 1.3) * this.stats.coins * this.world.coins * (f.lucky ? LUCK.mult : 1)));
    const it = { kind: f.kind, coins, lucky: f.lucky }; this.bag.push(it); this.out.caught++; f.gone = r.range(7, 12);
    this.emit('catch', { item: it, x: f.x, d: f.d, full: this.bag.length >= this.stats.bag });
  }
  _grab(dt, inp) {
    const m = this.me, S = this.stats;
    if (this.fight) {
      // the fish pulls one way; holding the thumb the other way wins. Letting go is fine, following the fish loses it
      const g = this.fight, F = FISH[g.fish.kind], r = this.rng;
      g.turn -= dt; if (g.turn <= 0) { g.turn = r.range(0.9, 1.6); g.dir = g.dir + r.range(1.2, 3.4) * (r() < 0.5 ? -1 : 1); this.emit('tug', {}); }
      const mag = Math.hypot(inp.x, inp.d), against = mag > 0.25 ? -(inp.x * Math.sin(g.dir) + inp.d * Math.cos(g.dir)) / mag : 0;
      g.against = against; g.time += dt;
      const power = S.strength / F.str;
      g.p += dt * (against > 0.2 ? 0.95 * against * power : against > -0.35 ? 0.1 * power - 0.05 : -0.55);
      g.fish.x = m.x + Math.sin(g.dir) * 0.85; g.fish.d = m.d + Math.cos(g.dir) * 0.85; g.fish.dir = g.dir;
      if (g.p >= 1) { this.fight = null; this._take(g.fish); }
      else if (g.p <= 0) { this.fight = null; g.fish.flee = 2; g.fish.dir = g.dir; this.emit('escaped', { x: g.fish.x, d: g.fish.d }); this.noGrab = 0.7; }
      return;
    }
    this.noGrab = Math.max(0, (this.noGrab || 0) - dt);
    if (this.noGrab > 0) return;
    if (this.bag.length >= S.bag) return;
    for (const f of this.fish) {
      if (f.gone > 0) continue; const F = FISH[f.kind];
      if (Math.hypot(f.x - m.x, f.d - m.d) > S.reach + F.len * 0.3) continue;
      if (S.strength >= F.str * 3) { this._take(f); return; }         // far stronger than the fish: no fight at all
      this.fight = { fish: f, p: 0.35, dir: Math.atan2(f.x - m.x, f.d - m.d), turn: this.rng.range(0.8, 1.3), against: 0, time: 0 };
      this.emit('hook', { kind: f.kind }); return;
    }
  }
  /** Throw the best-smelling fish away: the shark prefers it to you. */
  dropBait() {
    if (this.place !== 'water' || !this.bag.length || this.fight) return false;
    let k = 0; this.bag.forEach((b, i) => { if (FISH[b.kind].smell > FISH[this.bag[k].kind].smell) k = i; });
    const it = this.bag.splice(k, 1)[0], m = this.me;
    this.baits.push({ x: m.x - Math.sin(m.dir) * 0.8, d: m.d - Math.cos(m.dir) * 0.8, kind: it.kind, t: 14 }); this.emit('bait', { item: it }); return true;
  }
  /** Eat one now: full breath, but its coins are lost. */
  eat() {
    if (this.place !== 'water' || !this.bag.length || this.fight) return false;
    let k = 0; this.bag.forEach((b, i) => { if (b.coins < this.bag[k].coins) k = i; });
    const it = this.bag.splice(k, 1)[0]; this.me.breath = this.stats.breath; this.me.tired = false; this.emit('eat', { item: it }); return true;
  }

  // ------------------------------------------------------------------ shark
  _shark(dt, sprinting) {
    const s = this.shark, m = this.me, r = this.rng, A = SHARK.aware, M = this.mood, wet = this.place === 'water', land = this.land;
    for (let i = this.baits.length - 1; i >= 0; i--) { const b = this.baits[i]; b.t -= dt; b.x += this.current.x * 0.2 * dt; b.d += this.current.d * 0.2 * dt; if (b.t <= 0) this.baits.splice(i, 1); }
    if (s.state === 'none') {
      if (!wet) { this.aware = Math.max(0, this.aware - A.fade * dt); return; }
      // what brings it: distance, the smell of the catch, splashing and fighting. Swimming against the current keeps your
      // own smell behind you, towards the island; with the current it runs ahead, out to where the sharks are
      const seaward = (m.x - ISLAND.cx) * this.current.x + (m.d - ISLAND.cd) * this.current.d, wind = seaward / Math.max(1, Math.hypot(m.x - ISLAND.cx, m.d - ISLAND.cd));
      this.aware += dt * M.aware * this.world.aware * (A.base + A.perMetre * Math.max(0, land) + A.perSmell * this.smell * (1 + 0.45 * wind) + (sprinting ? A.sprint : 0) + (this.fight ? A.fight : 0));
      if (this.aware >= 1) {
        // it comes from the open sea, never from the beach side and never in view
        const out = Math.atan2(m.x - ISLAND.cx, m.d - ISLAND.cd), a = out + r.range(-0.9, 0.9);
        Object.assign(s, { state: 'curious', x: m.x + Math.sin(a) * SHARK.spawn, d: m.d + Math.cos(a) * SHARK.spawn, dir: a + Math.PI, v: SHARK.cruise, t: r.range(...SHARK.curious), side: r() < 0.5 ? -1 : 1, fin: 0, charges: 0, bait: null, near: 0 });
        this.emit('curious', {});
      }
      return;
    }
    const dx = m.x - s.x, dd = m.d - s.d, D = Math.hypot(dx, dd); let want = s.dir, speed = SHARK.cruise, turn = SHARK.turn, fin = 0;
    s.dist = D; s.t -= dt;
    // a fish thrown to it beats everything except a bite already under way
    if (!s.bait && this.baits.length && s.state !== 'leave' && s.state !== 'eat') {
      let b = null; for (const q of this.baits) if (Math.hypot(q.x - s.x, q.d - s.d) < 18) b = q;
      if (b) { s.bait = b; s.state = 'eat'; s.t = 9; this.emit('distracted', {}); }
    }
    if (!wet && s.state !== 'leave' && s.state !== 'eat') { s.state = 'leave'; s.t = SHARK.leave; this.emit('gone', {}); }
    switch (s.state) {
      case 'curious': case 'stalk': {
        const R = s.state === 'curious' ? SHARK.curiousR : SHARK.stalkR, a = Math.atan2(-dx, -dd);
        // circle around the swimmer at distance R
        if (D > R + 5) want = Math.atan2(dx, dd); else { const off = clamp((R - D) / 4, -1, 1); want = a + s.side * (Math.PI / 2 - off * 0.9); }
        speed = D > R + 3 ? SHARK.cruise * 1.5 : SHARK.circle; fin = s.state === 'stalk' ? 1 : 0;
        if (shore(s.x, s.d) < 4) { s.side *= -1; want = Math.atan2(s.x - ISLAND.cx, s.d - ISLAND.cd); }
        if (s.t <= 0 && D < R + 6) {
          if (s.state === 'curious') { s.state = 'stalk'; s.t = r.range(...SHARK.stalk) / (1 + 0.12 * this.smell); this.emit('fin', {}); }
          else if (s.fin > 0.9) { s.state = 'sink'; s.t = SHARK.sink; s.sunk = 0; this.emit('sink', { land }); }
        }
        break;
      }
      case 'sink': s.sunk += dt; want = Math.atan2(dx, dd); speed = 1.6; fin = 0; if (s.t <= 0) { s.state = 'charge'; s.t = SHARK.chargeTime; s.charges++; s.missed = 0; this.emit('charge', {}); } break;
      case 'charge': {
        s.sunk += dt; want = Math.atan2(dx, dd); turn = SHARK.turn * M.turn; speed = SHARK.charge * M.charge;
        // promise to the player: at least minWarning seconds between the fin going down and the teeth
        const left = SHARK.minWarning - s.sunk; if (left > 0) speed = Math.min(speed, Math.max(0.5, (D - SHARK.bite - 0.3) / left + 1.5));
        const ahead = Math.cos(wrap(want - s.dir));
        if (D < SHARK.bite && ahead > 0.25 && s.sunk >= SHARK.minWarning && wet && land > 0.05) { this._eaten(); return; }
        if (D < 3 && ahead < 0 && !s.missed) { s.missed = 1; s.t = Math.min(s.t, 0.8); this.out.dodges++; this.emit('dodge', {}); }   // it overshot: a good swerve
        if (s.t <= 0) { s.state = 'rest'; s.t = r.range(...SHARK.rest) * (s.missed ? 1 : 0.75); this.emit('rest', {}); }
        break;
      }
      case 'rest': want = Math.atan2(-dx, -dd); speed = SHARK.circle; fin = s.t < 2 ? 1 : 0; if (D > 15) want += s.side * 1.3; if (s.t <= 0) { s.state = 'stalk'; s.t = r.range(...SHARK.stalk) * 0.7; this.emit('fin', {}); } break;
      case 'eat': {
        const b = s.bait;
        if (!b || !this.baits.includes(b)) { s.state = 'rest'; s.t = SHARK.baitTime; s.bait = null; break; }
        want = Math.atan2(b.x - s.x, b.d - s.d); const q = Math.hypot(b.x - s.x, b.d - s.d); speed = q > 3 ? SHARK.charge : 3; turn = 3.2;
        if (q < 1) { this.baits.splice(this.baits.indexOf(b), 1); s.bait = null; s.state = wet ? 'rest' : 'leave'; s.t = SHARK.baitTime + FISH[b.kind].smell * 1.6; this.emit('ateBait', { x: b.x, d: b.d }); }
        break;
      }
      case 'leave': want = Math.atan2(s.x - ISLAND.cx, s.d - ISLAND.cd); speed = SHARK.cruise; if (s.t <= 0) { s.state = 'none'; this.aware = wet ? 0.45 : 0.25; } break;
    }
    const turnBy = clamp(wrap(want - s.dir), -turn * dt, turn * dt); s.dir = wrap(s.dir + turnBy);
    s.v += (speed - s.v) * Math.min(1, dt * 3);
    s.x += Math.sin(s.dir) * s.v * dt; s.d += Math.cos(s.dir) * s.v * dt; s.fin += (fin - s.fin) * Math.min(1, dt * (fin ? 3 : 4));
    const sl = shore(s.x, s.d); if (sl < 1.4) { const a = Math.atan2(s.x - ISLAND.cx, s.d - ISLAND.cd); s.x += Math.sin(a) * (1.4 - sl); s.d += Math.cos(a) * (1.4 - sl); }   // too shallow for it
  }
  _eaten() {
    const s = this.shark; this.place = 'eaten'; this.fight = null; this.me.vx = this.me.vd = 0;
    this.out.end = 'eaten'; this.emit('eaten', { land: this.land, warned: s.sunk, lost: this.bag.reduce((a, b) => a + b.coins, 0), fish: this.bag.length, smell: this.smell });
  }

  // ------------------------------------------------------------------ one tick. inp: { x, d } from -1 to 1 (thumb)
  step(dt, inp) {
    this.time += dt; const m = this.me, S = this.stats, c = this.current;
    c.a += Math.sin(this.time * 0.07) * 0.02 * dt; c.x = Math.sin(c.a); c.d = Math.cos(c.a);
    let sprinting = false;
    if (this.place === 'water') {
      const mag = Math.min(1, Math.hypot(inp.x, inp.d)), held = !!this.fight;
      sprinting = mag > 0.92 && !m.tired && !held;
      if (sprinting) { m.breath -= dt; if (m.breath <= 0) { m.breath = 0; m.tired = true; this.emit('tired', {}); } }
      else { m.breath = Math.min(S.breath, m.breath + dt * PLAYER.breathBack * (mag < 0.5 ? 1.7 : 1)); if (m.tired && m.breath > S.breath * 0.4) m.tired = false; }
      m.sprint = sprinting;
      const load = this.bag.reduce((a, b) => a + FISH[b.kind].weight, 0) / (S.bag * 1.6);
      let top = S.swim * (mag < 0.55 ? mag / 0.55 * PLAYER.slow + 0.05 : mag > 0.92 ? 1 : PLAYER.slow + (mag - 0.55) / 0.37 * (1 - PLAYER.slow));
      if (sprinting) top *= PLAYER.sprint; if (m.tired) top *= 0.8; if (held) top *= 0.3; if (mag < 0.06) top = 0;
      top *= 1 - PLAYER.loadSlow * Math.min(1, load);
      if (mag > 0.06) m.dir = wrap(m.dir + clamp(wrap(Math.atan2(inp.x, inp.d) - m.dir), -PLAYER.turn * dt, PLAYER.turn * dt));
      const k = Math.min(1, dt * PLAYER.accel); m.vx += ((mag > 0.06 ? inp.x / (Math.hypot(inp.x, inp.d) || 1) * top : 0) - m.vx) * k; m.vd += ((mag > 0.06 ? inp.d / (Math.hypot(inp.x, inp.d) || 1) * top : 0) - m.vd) * k;
      m.speed = Math.hypot(m.vx, m.vd);
      m.x += (m.vx + c.x * c.v) * dt; m.d += (m.vd + c.d * c.v) * dt;
      // soft edges: the sea pushes back, no invisible wall
      const side = Math.abs(m.x) - SEA.halfW; if (side > 0) m.x -= Math.sign(m.x) * Math.min(side, side * 2.2 * dt + 0.02);
      const land = this.land; if (land > SEA.max) m.d -= (land - SEA.max) * 1.5 * dt;
      this.smell = this.bag.reduce((a, b) => a + FISH[b.kind].smell, 0);
      this.out.time += dt; this.out.far = Math.max(this.out.far, land);
      if (land >= SEA.goal && !this.out.goal) { this.out.goal = true; this.emit('goal', {}); }
      this._grab(dt, inp);
      for (const w of this.wood) { if (w.gone > 0) { w.gone -= dt; if (w.gone <= 0) { this._drift(w); if (Math.hypot(w.x - m.x, w.d - m.d) < 12) w.gone = 3; } continue; } w.x += c.x * 0.12 * dt; w.d += c.d * 0.12 * dt; if (shore(w.x, w.d) < 1.2) w.d += dt * 0.4; if (Math.hypot(w.x - m.x, w.d - m.d) < S.reach + 0.35) { w.gone = this.rng.range(25, 45); this.emit('wood', { x: w.x, d: w.d }); } }
      if (land <= 0 && this.out.time > 0.6) { this._ashore(); }
    }
    this._fish(dt); this._shark(dt, sprinting);
  }
  enter() {
    if (this.place !== 'shore') return;
    const m = this.me; let d = 2; for (let j = 0; j < 10; j++) d += (0.7 - shore(m.x, d)) * 0.8;
    Object.assign(m, { d, vx: 0, vd: 1.5, dir: 0, breath: this.stats.breath, tired: false });
    this.place = 'water'; this.bag.length = 0; this.smell = 0; this.noGrab = 0; this.out = { time: 0, far: 0, caught: 0, dodges: 0, goal: false, end: null }; this.emit('enter', {});
  }
  _ashore() {
    this.place = 'shore'; this.fight = null; this.out.end = 'safe'; this.me.vx = this.me.vd = 0; this.me.speed = 0; this.smell = 0;
    this.emit('ashore', { bag: this.bag.slice(), out: this.out, chased: this.shark.state === 'charge' || this.shark.state === 'sink' }); this.bag.length = 0;
  }
  /** After being eaten: wake up on the sand with empty hands. */
  wake() { Object.assign(this.me, { x: 0, d: -1.2, vx: 0, vd: 0, dir: 0, speed: 0 }); this.bag.length = 0; this.smell = 0; this.baits.length = 0; this.shark.state = 'none'; this.shark.fin = 0; this.aware = 0; this.place = 'shore'; }
}
