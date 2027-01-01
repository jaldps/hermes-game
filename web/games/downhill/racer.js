// Racer: track-relative bike physics (s along course, u lateral, psi heading vs trail), air/landing/tricks/crash,
// AI brain, and the visual bike + rider posing (IK, lean, pump, tricks, tumble).
import * as THREE from 'three';
import { TUNE, LEVEL } from './config.js';
import { clamp, lerp, damp, smoothstep, rand } from './rng.js';
import { nearest, frameAt, trackY, lerpArr, propOffset } from './track.js';
import { heightAt } from './terrain.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { fresh } from './fight.js';
import { buildBike, poseBike, pegPos, gripPos, BIKE } from './rig.js';

const G = TUNE.G;
const TRICKS = [
  { name: 'SUPERMAN', dur: 0.55, pw: 0.7 },
  { name: 'NO-HANDER', dur: 0.44, pw: 0.5 },
  { name: 'TABLETOP', dur: 0.48, pw: 0.6 },
  { name: 'CAN-CAN', dur: 0.44, pw: 0.5 },
  { name: '360', dur: 0.68, pw: 1.0 },
  { name: 'BACKFLIP', dur: 0.82, pw: 1.4 },
];
export { TRICKS };
const _nq = { i: 0, s: 0, u: 0, d: 0 };
const _f = { x: 0, z: 0, y: 0, th: 0, k: 0, bank: 0, w: 0 }, _po = { kind: 0, wall: 0 };
const V = () => new THREE.Vector3();

export class Racer {
  constructor(scene, T, o) {
    this.quality = o.quality || 'high';
    this.T = T; this.name = o.name; this.isPlayer = !!o.isPlayer; this.skill = o.skill ?? 1; this.idx = o.idx ?? 0; this.char = { att: o.att ?? 0.6, def: o.def ?? 0.5, risk: o.risk ?? 1, temper: o.temper ?? 'racer', armed: o.armed ?? 0 }; this.cop = !!o.cop;
    this.col = o.col || o.paint?.frame; this.paint = o.paint; this.up = o.up || { speed: 0, grip: 0, armor: 0, boost: 0 };
    this.bikeRoot = new THREE.Group(); this.riderRoot = new THREE.Group(); this.pace = 1; this.draft = 0;
    if (scene) { // without a scene the racer is pure simulation (used by the balance test)
      this.bike = buildBike(o.paint, this.quality); this.rider = o.rider;
      this.bikeRoot.add(this.bike.mesh); this.riderRoot.add(this.rider.mesh);
      scene.add(this.bikeRoot); scene.add(this.riderRoot);
    }
    this.events = [];
    this.reset(o.s ?? T.start, o.u ?? 0);
    // visual state
    this.spinF = 0; this.spinR = 0; this.lean = 0; this.pitch = 0; this.vsteer = 0; this.crouch = 0.4; this.bob = 0; this.landT = 0; this.yawRateS = 0; this.prevPhi = null; this.pumpT = 0;
    this.springs = { f: 0.22, fv: 0, r: 0.22, rv: 0, cv: 0, lv: 0, x: 0, xv: 0, z: 0, zv: 0, look: 0, v: 0 };
    this.world = V(); this.vel = V();
  }
  reset(s, u) {
    this.s = s; this.u = u; this.v = 0; this.psi = 0; this.y = trackY(this.T, s); this.vy = 0; this.air = false; this.airT = 0;
    this.crashT = 0; this.ghostT = 0; this.hp = 100; this.power = 0; this.boostT = 0; this.finished = false; this.finishTime = 0; this.dnf = false;
    this.cp = 0; this.trick = null; this.trickQueue = 0; this.tricks = 0; this.totalAir = 0; this.topSpeed = 0; this.crashes = 0; this.place = 1;
    this.steerIn = 0; this.bar = 0; this.slide = 0; this.wob = 0; this.bermT = 0; this.out = false; this.lastCp = -1; this.braking = false; this.pedaling = false; this.jumpBuf = 0; this.lastTape = this.rub = 0; this.offTrail = false; this.surfaceKind = 0; this.towT = 0; this.drifting = false; this.driftT = 0; this.driftA = 0; this.combo = 0; this.hopped = null;
    fresh(this); this.started = false; this.raceTime = 0; this.splits = []; this.heavy = 0; this.load = 1; this.flow = 0; this.kick = 0; this.effort = 0;
    this.ai = { kick: rand() < 0.65, err: 0, mistake: 0, kind: '', think: 0, plan: '', planT: 0, side: 0, cool: 1, grudge: 0 };
  }
  /** sideways speed (m/s, + = right) and the most the rider can ask for */
  get lat() { return -this.v * Math.sin(this.psi); }
  latMax() { return (TUNE.latV0 + TUNE.latV * this.v) * (1 + this.up.grip * 0.03) * (this.air ? (this.airT < 0.25 ? 1 : 0.7) : (this.drifting ? TUNE.drift.lat : this.braking ? 1.15 : 1) * clamp(0.8 + 0.2 * this.load, 0.72, 1.22) * (this.heavy > 0 ? 0.62 : 1)); }
  get speedKmh() { return this.v * 3.6 * 1.01; }

  // ------------------------------------------------------------------ ground
  groundAt(s, u) {
    const T = this.T; frameAt(T, s, _f); const tw = _f.w * 0.5;
    const pk = propOffset(T, s, u, _po);
    if (Math.abs(u) <= tw + 0.3 || pk > 0) return _f.y + _f.bank * clamp(u, -tw - 0.5, tw + 0.5) + pk;
    const x = _f.x - Math.cos(_f.th) * u, z = _f.z + Math.sin(_f.th) * u;
    return heightAt(x, z);
  }

  // ------------------------------------------------------------------ simulation
  step(dt, input, race) {
    const T = this.T;
    if (this.finished && !this.isPlayer) input = { steer: 0, brake: this.v > 6, jump: false, boost: false };
    if (this.crashT > 0) { if (input.jump && this.rag.t > 0.5 && !T.road) this.crashT = Math.min(this.crashT, dt); this.rag.hurry = !!(input.jump || input.boost); this.updateCrash(dt); return; }
    if (this.stun > 0) input = { ...input, steer: input.steer * 0.3, brake: false, boost: false };
    if (!race.go) { this.steerIn = 0; this.y = this.groundAt(this.s, this.u); return; }
    if (this.ghostT > 0) this.ghostT -= dt; this.lastTape -= dt; this.rub = Math.max(0, this.rub - dt * 0.5);
    frameAt(T, this.s, _f);
    const k = _f.k, tw = _f.w * 0.5, bank = _f.bank;
    const grip = 1 + this.up.grip * 0.06;
    // weight on the tyres: more in a dip, almost none over a crest
    const hop = 1.2, bend = this.air ? 0 : (this.groundAt(this.s + hop, this.u) - 2 * this.groundAt(this.s, this.u) + this.groundAt(this.s - hop, this.u)) / (hop * hop);
    this.load = damp(this.load, this.air ? 0 : clamp(1 + bend * this.v * this.v / G, 0, 3), this.air ? 30 : 14, dt); if (this.heavy > 0) this.heavy -= dt;
    // ---- steering ----
    const st = clamp(input.steer, -1, 1);
    this.steerIn = st; this.braking = !!input.brake && race.go;
    // ---- drift: the player's brake held in a turn lets the rear wheel out; letting go after a good one pushes the bike forward ----
    const D = TUNE.drift, was = this.drifting; this.drifting = this.isPlayer && this.braking && !this.air && this.v > D.min && Math.abs(st) > (was ? 0.15 : 0.35);
    if (this.drifting) { this.driftT += dt; this.gain(D.gain * dt); this.driftSum = (this.driftSum || 0) + dt; if (this.driftT > 0.4 && this.driftT - dt <= 0.4) this.events.push({ t: 'drift' }); }
    else if (!this.air && this.driftT > 0) { if (this.driftT > 0.5) { this.v += D.kick * Math.min(2.2, 0.8 + this.driftT); this.events.push({ t: 'sling' }); } this.driftT = 0; }
    const vs = Math.sqrt((TUNE.latAcc * grip + Math.abs(bank) * 14) / (Math.abs(k) + 1e-4));
    const over = this.v / vs;
    // the rider leans in, the bike settles on a line across the trail: input asks for a sideways speed, not for a spin
    const sdot = this.v * Math.cos(this.psi) / (1 + k * this.u);
    this.bar = damp(this.bar, st, TUNE.leanK, dt); this.wob = Math.max(0, this.wob - dt * 0.5);
    this.slide = damp(this.slide, this.air ? 0 : Math.sign(k) * (clamp(over - 1, 0, 0.7) + (T.road ? TUNE.carry * Math.min(1, over * over) : 0)) * TUNE.slide * (this.drifting ? 0.3 : 1), 4, dt);   // every corner carries the bike outward, so it has to be steered; too fast for it and it runs wide
    const latT = this.bar * this.latMax() + this.slide + (this.wob > 0.15 ? Math.sin(this.raceTime * 17) * this.wob * 1.6 : 0) + this.shove; this.raceTime += dt;
    this.psi = damp(this.psi, -Math.asin(clamp(latT / Math.max(this.v, 4), -0.7, 0.7)), this.air && this.airT > 0.25 ? 6 : TUNE.turnK, dt);
    // riding the banked outside of a corner without sliding carries speed and fills the boost bar
    const berm = !T.road && !this.air && Math.abs(k) > 0.016 && this.v > 8 && over < 1.15 && Math.sign(k) * this.u > tw * 0.2 && Math.abs(this.u) < tw + 0.1;
    this.bermT = berm ? this.bermT + dt : 0; if (berm) { this.gain(0.22 * dt); if (this.bermT > 0.5 && this.bermT - dt <= 0.5) this.events.push({ t: 'berm' }); }
    this.skid = over > 1.05 && !this.air && !this.drifting ? clamp((over - 1) * 3, 0, 1) : 0;
    // ---- speed ----
    const gy0 = this.groundAt(this.s + 0.6, this.u), gy1 = this.groundAt(this.s - 0.6, this.u);
    const slope = (gy0 - gy1) / 1.2;
    const uPrev = this.u, sPrev = this.s;
    const top = TUNE.top * this.pace * (1 + this.up.speed * 0.018) * (1 + this.draft * TUNE.tow) * (1 + 0.04 * this.flow) * (this.boostT > 0 ? TUNE.boostV : 1);
    let a = 0;
    this.offTrail = Math.abs(this.u) > tw + 0.35;
    this.pedaling = false;
    if (!this.air) {
      const cap = this.offTrail ? Math.min(top, TUNE.offRoad) : top;
      a -= 5 * slope;
      if (this.v > cap) a -= (this.v - cap) * TUNE.ease * (this.offTrail ? 1.6 : 1);
      else if (!this.braking || this.drifting) { a += (this.boostT > 0 ? TUNE.boostA : TUNE.accel) * Math.max(0.03, 1 - (this.v / cap) ** 2); this.pedaling = true; }
      if (this.skid > 0) a -= this.skid * 5.5;
      if (this.drifting) a -= D.slow; else if (this.braking) a -= TUNE.brakeA * clamp(this.v / 3, 0.3, 1);
    }
    if (this.sprint && !this.isPlayer && !this.air) a += 7;
    if (this.boostT > 0) { if (this.air) a += 4; this.boostT -= dt; }
    if (!race.go) { a = 0; this.v = 0; }
    this.v = clamp(this.v + a * dt, 0, 90);
    // ---- integrate planar motion ----
    this.s += sdot * dt; this.u += -this.v * Math.sin(this.psi) * dt;
    // ---- boundaries ----
    const tapeU = tw + 1.25;
    if (race.tapeAt && race.tapeAt(this.s) && Math.abs(this.u) > tapeU) this.bounce(Math.sign(this.u) * tapeU, 0.92, 'tape');
    if (race.walls && Math.abs(this.u) > tw - 0.15 && this.scrapeWall(dt, Math.sign(this.u) * (tw - 0.15))) return;
    propOffset(T, this.s, this.u, _po);
    if (_po.wall > 0 && Math.abs(this.u) > _po.wall) this.bounce(Math.sign(this.u) * _po.wall, 0.9, 'rail');
    if (Math.abs(this.u) > tw + 1.9) this.bounce(Math.sign(this.u) * (tw + 1.9), 0.92, 'edge');
    // ---- obstacles ----
    if (this.ghostT <= 0 && !this.air || (this.air && this.y - this.groundAt(this.s, this.u) < 0.6)) {
      const obs = race.obstacles; let lo = 0, hi = obs.length;
      while (lo < hi) { const m = (lo + hi) >> 1; if (obs[m].s < this.s - 2) lo = m + 1; else hi = m; }
      if (this.isPlayer && !this.air && this.v > 11) for (let i = lo; i < obs.length && obs[i].s <= this.s; i++) { const o = obs[i], gap = Math.abs(o.u - this.u) - o.r - 0.32; if (o.s > sPrev && gap > 0 && gap < 0.45 && Math.abs(o.u) < tw + 0.8) { this.gain(0.25); this.events.push({ t: 'close', gap }); } }
      for (let i = lo; i < obs.length && obs[i].s < this.s + 2; i++) {
        const o = obs[i]; const ds = o.s - this.s, du = o.u - this.u;
        if (o.low) {   // a log: hop over it or go around
          if (Math.abs(du) > o.r + 0.1 || Math.abs(ds) > 0.4) continue;
          if (this.air && this.y - this.groundAt(this.s, this.u) > 0.12) { if (this.hopped !== o) { this.hopped = o; this.events.push({ t: 'over' }); } }
          else if (this.v > 4.5 && this.ghostT <= 0 && this.hopped !== o) { this.crash(o.kind); return; }
          continue;
        }
        const d = Math.hypot(ds, du);
        if (d < o.r + 0.32) {
          if (o.hurdle) { if (this.barrel !== o) { const c = o.kind === 'cone'; this.barrel = o; this.v *= c ? 0.93 : 0.72; this.wob = Math.max(this.wob, c ? 0.3 : 0.5); this.kick = c ? 2 : 5; this.events.push({ t: 'barrel', o }); } continue; }
          if (this.v > 4.5 && this.ghostT <= 0) { this.crash(o.kind); return; }
          this.u -= Math.sign(du || 1) * (o.r + 0.33 - d); this.v *= 0.9;
        }
      }
    }
    // ---- vertical ----
    let gy = this.groundAt(this.s, this.u);
    if (!this.air && gy > this.y + 0.3 + this.v * dt * 0.9) { // the side of a ramp is a wall, not a launch pad
      this.u = uPrev; this.psi *= -0.2; gy = this.groundAt(this.s, this.u);
    }
    propOffset(T, this.s, this.u, _po); this.surfaceKind = _po.kind;
    if (!this.air) {
      const vyG = (gy - this.y) / dt;
      const lim = this.v * 0.6 + 0.5; // tyres follow the ground until it really falls away
      if ((vyG < this.vy - G * dt - 0.9 && this.v > 4) || gy < this.y - 0.3) { this.takeoff(); }
      else { this.y = gy; this.vy = clamp(vyG, -lim * 2, lim); }
      if (input.jump && race.go && !this.air) {
        const fi = T.FI[Math.floor(this.s)]; const f = fi >= 0 ? T.feats[fi] : null;
        let perfect = false, late = 0;   // the closer to the lip, the higher
        if (f && f.lip !== undefined) { const dl = f.lip - this.s; const win = Math.max(3.2, this.v * 0.2); if (dl > -1 && dl < win && ((f.type !== 'kicker' && f.type !== 'truck') || Math.abs(this.u - f.u0) < f.half + 0.1)) { late = 1 - clamp(dl, 0, win) / win; perfect = dl < win * 0.6; } }
        this.vy = Math.max(this.vy, late ? 0 : this.v * slope) + TUNE.hop + (late ? 0.6 + TUNE.pop * late : 0); // a hop is measured from the slope, only a ramp gives real height
        this.pumpT = 0.25;
        this.takeoff();
        if (perfect) { this.gain(0.35 + 0.35 * late); this.events.push({ t: 'pop' }); } else this.events.push({ t: 'hop' });
      }
    }
    if (this.air) {
      this.vy -= G * dt; this.y += this.vy * dt; this.airT += dt; this.totalAir += dt;
      if (this.trick) { this.trick.t += dt; if (this.trick.t >= this.trick.dur) { this.completeTrick(); } }
      if (input.jump && !this.trick && race.go) this.startTrick(st, this.braking);
      if (this.y <= gy) this.land(gy, slope);
    }
    if (input.boost && this.power >= 1 && race.go && this.boostT <= 0.3) { this.power -= 1; this.boostT = TUNE.boostT; this.events.push({ t: 'boost' }); }
    this.topSpeed = Math.max(this.topSpeed, this.speedKmh);
  }
  bounce(uLim, keep, kind) {
    this.u = uLim; this.psi = -this.psi * 0.3 + Math.sign(uLim) * 0.08; this.v *= keep;
    if (this.lastTape <= 0) { this.events.push({ t: kind }); this.lastTape = 0.4; }
  }
  /** a stone wall: thrown at it at an angle is a fall; leaning on it grinds away speed and the motorcycle, shakes more and more and ends in a fall as well. True when the rider fell. */
  scrapeWall(dt, uLim) {
    const W = TUNE.wall, sd = Math.sign(uLim), into = Math.max(0, this.lat * sd); this.u = uLim; this.psi = sd * 0.02; this.rub += dt * 1.5;
    if (this.v > W.slow && this.ghostT <= 0 && (into > W.fall || this.rub > W.hold)) { this.crash('wall'); return true; }
    if (this.lastTape <= 0) { this.v *= 1 - W.knock - W.bite * into; this.hp = Math.max(Math.min(this.hp, 8), this.hp - W.dent - into * 0.7); this.events.push({ t: 'wall', into }); }
    this.lastTape = 0.4; this.wob = Math.max(this.wob, 0.25 + this.rub * 0.4); if (this.v > W.slow) this.v -= Math.min(this.v - W.slow, W.drag * dt); this.hp = Math.max(Math.min(this.hp, 8), this.hp - W.grind * dt); return false;
  }
  takeoff() { this.air = true; this.airT = 0; }
  land(gy, slope) {
    this.air = false; const groundVy = this.v * slope; const impact = groundVy - this.vy; this.y = gy;
    if (this.trick) {
      if (this.trick.t < this.trick.dur * 0.86) { this.crash('trick'); return; }
      this.completeTrick();
    }
    this.vy = groundVy;
    this.kick = Math.max(this.kick, impact); this.landT = clamp(impact / 9, 0, 1); if (this.airT < 0.16) return;
    if (impact > TUNE.landHard) { this.v *= 0.87; this.heavy = 0.4; this.events.push({ t: 'hard', impact }); }
    else { this.events.push({ t: 'land', impact, air: this.airT }); if (this.airT > 0.38 && impact < TUNE.landSoft) { this.v += 1.3; this.gain(0.3); this.events.push({ t: 'smooth' }); } }
    if (this.airT > 0.75) { this.gain(0.25); this.events.push({ t: 'bigair', air: this.airT }); }
  }
  startTrick(st, brake) {
    // only tricks that fit in the remaining flight, the biggest ones first
    const air = this.predictAir(), fit = air < 0.5 ? [] : TRICKS.filter(t => t.dur < air + 0.02).sort((a, b) => b.pw - a.pw);
    if (!fit.length) return;
    // leaning picks the trick: right = 360, left = tabletop, brake = backflip; otherwise one of the biggest that fit
    const want = this.isPlayer ? (brake ? 'BACKFLIP' : st > 0.35 ? '360' : st < -0.35 ? 'TABLETOP' : '') : '', list = fit.slice(0, 3);
    const tr = fit.find((t) => t.name === want) || list[Math.floor(rand() * list.length)];
    this.trick = { ...tr, t: 0 }; this.events.push({ t: 'trickStart', name: tr.name });
  }
  completeTrick() {
    if (!this.trick) return; const tr = this.trick; this.trick = null; this.tricks++; this.combo++;
    this.gain(tr.pw * (1 + this.up.boost * 0.12)); this.events.push({ t: 'trick', name: tr.name, pw: tr.pw });
  }
  /** energy earned by riding well: a boost is something to save for the right moment, so it takes a few good things to earn one. A bolt on the trail fills one whole boost. */
  gain(p, whole) { this.power = Math.min(5, this.power + p * (whole ? 1 : TUNE.earn) * (1 + this.up.boost * 0.1)); }
  predictAir() {
    // remaining airtime by forward-simulating the ballistic arc over the ground ahead
    let s = this.s, y = this.y, vy = this.vy, t = 0; const sd = this.v * Math.cos(this.psi);
    if (!this.air) vy = Math.max(vy, 0) + TUNE.hop;
    for (let i = 0; i < 150; i++) { const h = 1 / 60; s += sd * h; vy -= G * h; y += vy * h; t += h; if (y <= this.groundAt(s, this.u)) return t; }
    return t;
  }
  crash(kind) {
    this.crashT = 1.2; this.crashes++; this.barrel = null; this.drifting = false; this.driftT = 0; this.trick = null; this.combo = 0; this.boostT = 0;
    const dmg = (kind === 'ko' ? 0.35 : 1) * (13 + 1.7 * (this.lvl ?? 4)); if (this.T.road) this.crashT = 9; this.act = null; this.shove = this.rub = 0; this.hp = Math.max(0, this.hp - dmg * (1 - this.up.armor * 0.12));
    this.events.push({ t: 'crash', kind });
    frameAt(this.T, this.s, _f); this.world.set(_f.x - Math.cos(_f.th) * this.u, this.y, _f.z + Math.sin(_f.th) * this.u);
    // tumble state: rider & bike get world velocities + spins
    const th = lerpArr(this.T.TH, this.s) + this.psi;
    const fx = Math.sin(th), fz = Math.cos(th); const sp = clamp(this.v * 0.45, 5, 17);
    this.rag = {
      t: 0,
      rp: this.world.clone().add(new THREE.Vector3(0, 1.0, 0)), rv: new THREE.Vector3(fx * sp * 0.8, 3.4 + rand() * 1.2, fz * sp * 0.8),
      rq: this.riderRoot.quaternion.clone(), rw: new THREE.Vector3(6 + rand() * 4, (rand() - 0.5) * 6, (rand() - 0.5) * 6),
      bp: this.world.clone().add(new THREE.Vector3(0, 0.4, 0)), bv: new THREE.Vector3(fx * sp * 0.85, 1.6, fz * sp * 0.85),
      bq: this.bikeRoot.quaternion.clone(), bw: new THREE.Vector3((rand() - 0.5) * 8, (rand() - 0.5) * 10, 8 + rand() * 4),
      sCrash: this.s,
    };
    this.v = 0; this.air = false;
  }
  /** ground under any point, bridge decks and ramps included */
  floorAt(x, z) { return nearest(this.T, x, z, 14, _nq) ? this.groundAt(_nq.s, _nq.u) : heightAt(x, z); }
  updateCrash(dt) {
    const T = this.T;
    const r = this.rag; r.t += dt; this.crashT -= dt;
    const tumble = (p, v, q, w, rad) => {
      v.y -= G * dt; p.addScaledVector(v, dt);
      const gy = this.floorAt(p.x, p.z) + rad;
      if (p.y < gy) { p.y = gy; if (v.y < 0) v.y = -v.y * 0.35; v.x *= 0.82; v.z *= 0.82; w.multiplyScalar(0.8); }
      const ang = w.length() * dt; if (ang > 1e-5) { _qq.setFromAxisAngle(_ax.copy(w).normalize(), ang); q.premultiply(_qq); }
    };
    if (T.road) { this.getUp(dt, tumble); return; }
    tumble(r.rp, r.rv, r.rq, r.rw, 0.25); tumble(r.bp, r.bv, r.bq, r.bw, 0.3);
    if (this.crashT <= 0) {
      if (this.hp <= 0 && this.isPlayer) { this.dnf = true; this.crashT = 1e9; return; }
      frameAt(T, r.sCrash, _f);
      this.s = Math.max(T.start, r.sCrash - 1.5); this.u = clamp(this.u, -_f.w * 0.5 + 0.6, _f.w * 0.5 - 0.6);
      if (Math.abs(this.u) > 1.2) this.u *= 0.5;
      this.psi = 0; this.bar = this.slide = this.wob = 0; this.v = 12; this.y = this.groundAt(this.s, this.u); this.vy = 0; this.ghostT = 1.8; this.rag = null; this.crashT = 0; this.prevPhi = null;
      this.events.push({ t: 'respawn' });
    }
  }

  /** on the road: slide to a stop, stand up, run to the bike, swing a leg over it and go. Pressing jump or boost runs faster. */
  getUp(dt, tumble) {
    const T = this.T, r = this.rag; tumble(r.bp, r.bv, r.bq, r.bw, 0.3);
    if (!r.run) { tumble(r.rp, r.rv, r.rq, r.rw, 0.25); if (r.t < 0.8) return; if (this.hp <= 0 && this.isPlayer) { this.dnf = true; this.crashT = 1e9; return; } r.run = 1e-4; r.yaw = Math.atan2(r.bp.x - r.rp.x, r.bp.z - r.rp.z); r.bv.set(0, 0, 0); r.bw.set(0, 0, 0); r.rp.y = this.floorAt(r.rp.x, r.rp.z); r.q0 = r.bq.clone(); }
    const dx = r.bp.x - r.rp.x, dz = r.bp.z - r.rp.z, d = Math.hypot(dx, dz), v = r.hurry ? 11 : 8; r.run += dt;
    if (d > 0.9 && !r.up && r.run < 0.85) { if (r.run > 0.12) { r.rp.x += dx / d * v * dt; r.rp.z += dz / d * v * dt; } r.rp.y = this.floorAt(r.rp.x, r.rp.z); r.yaw = Math.atan2(dx, dz); return; }
    r.up = (r.up || 0) + dt; if (r.up < 0.3) return;
    if (nearest(T, r.bp.x, r.bp.z, 14, _nq)) { this.s = clamp(_nq.s, T.start, T.N - 3); this.u = _nq.u; } else this.s = r.sCrash; frameAt(T, this.s, _f); this.u = clamp(this.u, -_f.w * 0.5 + 0.5, _f.w * 0.5 - 0.5);
    this.psi = this.bar = this.slide = this.wob = this.shove = 0; this.v = TUNE.start; this.y = this.groundAt(this.s, this.u); this.vy = 0; this.ghostT = 2.2; this.rag = null; this.crashT = 0; this.prevPhi = null; this.st = Math.max(this.st, 70); this.stun = this.safe = 0; this.events.push({ t: 'respawn' });
  }

  // ------------------------------------------------------------------ AI
  think(dt, race, player) {
    const T = this.T, A = this.ai, C = this.char, look = 6 + this.v * 0.45, far = 12 + this.v * 1.1; let rocks = false;
    frameAt(T, this.s, _f); const tw = _f.w * 0.5, K = (d) => lerpArr(T.K, Math.min(T.N - 2, this.s + d)), bend = K(look + 6), straight = Math.abs(K(8)) < 0.005 && Math.abs(bend) < 0.005, inside = -Math.sign(bend) || 1;
    A.mistake -= dt; A.think -= dt; A.planT -= dt; A.cool -= dt; A.grudge -= dt;
    // who is around: the wheel to follow and the one coming from behind
    let front = null, back = null, gf = 14, gb = 7;
    for (const o of race.racers) { if (o === this || o.out || o.crashT > 0 || o.finished) continue; const d = o.s - this.s; if (d > 0.4 && d < gf) { gf = d; front = o; } else if (d <= 0.4 && -d < gb) { gb = -d; back = o; } }
    let target = lerpArr(T.LINE, this.s + look) * 0.85 + A.err;
    // ---- a plan at a time: sit in the slipstream, pull out and pass, or cover the line once ----
    if (A.planT <= 0 && A.plan) { A.cool = A.plan === 'cover' ? 3.2 : 0.7; A.plan = ''; }
    if (!A.plan && A.cool <= 0 && race.go) {
      const closing = front ? this.v - front.v : 0;
      if (front && front.ghostT <= 0 && (gf < 3.2 || (gf < 6 && (closing > 0.6 || this.draft > 0.6))) && rand() < C.att * dt * 5) {   // inside of the next corner if there is room, otherwise the open side
        const room = (d) => tw - d * front.u, want = !straight && room(inside) > 1.3 ? inside : room(1) > room(-1) ? 1 : -1; A.plan = 'pass'; A.side = want; A.planT = 1.7; A.on = front;
      } else if (back && gb > 1.2 && back.v > this.v - 0.5 && Math.abs(back.u - this.u) > 0.5 && rand() < C.def * dt * 1.6) { A.plan = 'cover'; A.side = back.u; A.planT = 1; }   // one move, then the line is given up: it can be sold a dummy
    }
    if (A.plan === 'pass') { const o = A.on, d = o.s - this.s; if (o.crashT > 0 || d < -2.2 || d > 9) A.planT = 0; else target = o.u + A.side * 1.5; }
    else if (A.plan === 'cover') target = lerp(target, A.side, 0.75);
    else if (front && straight && gf > 2 && front.v > this.v - 2) target = front.u + A.err * 0.3;   // in the slipstream
    else if (front && gf < 2.4 && Math.abs(front.u - this.u) < 0.9) target = front.u + (front.u > 0 ? -1.2 : 1.2);
    else if (race.items && !this.isPlayer) for (let i = this.itemI | 0; i < race.items.length && race.items[i].s < this.s + far; i++) { const o = race.items[i]; if (o.s > this.s + 3 && !race.taken[i] && Math.abs(o.u - target) < 1.8) { target = o.u; break; } }   // energy near the line is worth a small detour
    // a feud: get next to them and stay there, from whichever side has room
    let feud = 0; const F = this.foe || (race.near === this ? race.player : null); if (F && !this.isPlayer && F.crashT <= 0 && !F.out && Math.abs(F.s - this.s) < 40) { const d = F.s - this.s; feud = d; if (Math.abs(d) < 9) { if (!A.flank || Math.abs(F.u + A.flank * 1.3) > tw - 0.2) A.flank = Math.sign(this.u - F.u) || (F.u > 0 ? -1 : 1); if (Math.abs(F.u + A.flank * 1.3) > tw - 0.2) A.flank *= -1; target = F.u + A.flank * (this.foe && (this.act?.phase === 'wind' || this.hitCool < 0.5) ? 1.1 : 1.5); A.plan = ''; } }
    // obstacles ahead
    const obs = race.obstacles, slip = A.mistake > 0 && A.kind === 'late';
    for (const o of obs) {
      if (o.s < this.s + 1 || o.s > this.s + far) continue; if (Math.abs(o.u) > tw + 0.6 || o.hurdle) continue;
      if (Math.abs(target - o.u) < o.r + 0.75 && !slip) { const side = Math.sign(target - o.u || -o.u || 1); target = o.u + (side * o.u > 0 && Math.abs(o.u) + o.r + 0.9 > tw - 0.4 ? -side : side) * (o.r + 0.9); }   // never squeeze past where there is no room
    }
    // kickers: hit them (for power) or avoid
    for (const f of T.feats) if ((f.type === 'kicker' || f.type === 'truck') && f.s0 > this.s && f.s0 < this.s + far) { target = A.kick ? f.u0 : (Math.abs(target - f.u0) < f.half + 0.4 ? f.u0 - Math.sign(f.u0 || 1) * (f.half + 0.6) : target); }
    // rock gardens: line up with the clear lane early
    for (const f of T.feats) if (f.type === 'rocks' && f.s0 < this.s + 26 && f.s1 > this.s) { target = f.lane + A.err * 0.45; rocks = true; }
    // logs, barrels and the like: pass the nearest one on the side with room
    let hop = false; for (const o of obs) {
      if (!o.hurdle || o.s < this.s - 0.4) continue; const ds = o.s - this.s; if (ds > far) break;
      let side = Math.sign(this.u - o.u || -o.u || 1); if (side * o.u > 0 && Math.abs(o.u) + o.r + 0.7 > tw - 0.3) side = -side;
      if (side * (target - o.u) < o.r + 0.7) target = o.u + side * (o.r + 0.85);
      hop = o.low && Math.abs(this.u - o.u) < o.r + 0.2 && ds < this.v * 0.25 && ds > this.v * 0.06; break;
    }
    // cars: look as far ahead as they close in
    if (race.traffic && this.stun <= 0) for (const c of race.traffic.cars) { if (!c.on) continue; const d = c.s - this.s, close = this.v - c.dir * c.v; if (d < -2.5 || d > 9 + Math.max(0, close) * 1.7) continue; const w = c.w / 2 + 0.95; if (Math.abs(target - c.u) < w || (Math.abs(this.u - c.u) < w && d > 0)) { const a = c.u + w + 0.15, b = c.u - w - 0.15; target = b < -tw + 0.4 || (a < tw - 0.4 && Math.abs(a - this.u) < Math.abs(b - this.u)) ? a : b; } }
    // roadworks: in time to the open side
    if (T.works) for (const w of T.works) if (this.s > w.s0 - 20 - this.v * 1.3 && this.s < w.s1 && w.side * target > w.u - 0.75) target = w.side * (w.u - 0.75);
    // ---- mistakes: more of them when pushing or with someone on the rear wheel ----
    const skill = this.skill * race.rivalSkill, e = this.isPlayer ? 0 : this.effort;
    if (A.think <= 0) {
      A.think = 1.5 + rand() * 2; A.err = (rand() - 0.5) * 0.8; if (rand() < 0.3) A.kick = rand() < 0.65;
      const p = (0.035 + (1.06 - skill) * 0.22 + (back ? 0.05 : 0) + Math.max(0, e) * 0.06) * C.risk;
      if (!this.isPlayer && race.go && !this.air && rand() < p) { A.mistake = 1.1; A.kind = Math.abs(K(30)) > 0.007 || Math.abs(K(60)) > 0.007 ? 'late' : 'wobble'; if (A.kind === 'wobble') { this.wob = 0.55; this.v *= 0.95; } this.events.push({ t: 'mistake', kind: A.kind }); }
    }
    if (slip) target = Math.sign(K(8)) * (tw - 0.2);   // braked too late: runs wide and leaves the inside open
    target = clamp(target, -tw + 0.45, tw - 0.45);
    // ---- speed: corners are taken nearer the limit when chasing, with a margin when clear in front ----
    const vt = Math.min(lerpArr(T.VS, this.s + look * 0.6), lerpArr(T.VS, this.s + 3)) * (0.88 + 0.12 * skill) * (1 + 0.04 * e) * (this.isPlayer ? 1 : LEVEL.corner(race.level ?? 4)) * (1 + this.up.grip * 0.03) * (slip ? 1.15 : 1) * (this.push || 1);
    const brake = this.v > vt * 1.03 || (feud && Math.abs(feud) < 22 && this.v > 9 && this.v > F.v + clamp(feud * 1.1, -9, 14) + 1); this.sprint = !!feud && feud > -1 && feud < 40 && this.v < F.v + clamp(feud * 1.1, -4, 14) - 0.3;   // hangs on next to the one it is after
    const uErr = target - this.u, steer = clamp((clamp((uErr - this.lat * 0.22) * 2.1, -8, 8) - this.slide) / this.latMax(), -1, 1);
    // jumps
    let jump = hop && !this.air;
    const fi = T.FI[Math.floor(this.s + 1)]; const f = fi >= 0 ? T.feats[fi] : null;
    if (!this.air && f && f.lip !== undefined) { const dl = f.lip - this.s; if (dl > 0.2 && dl < 1.4 + this.v * 0.1 && rand() < 0.1 * skill * dt * 60) jump = true; }
    if (this.air && !this.trick && this.airT > 0.08) { const rem = this.predictAir(); if (rem > 0.7 && rand() < 0.06 * skill) jump = true; }
    const boost = (feud > 3.5 && this.power >= 1 && rand() < 0.05) || this.power >= 1 && Math.abs(K(50)) < 0.009 && this.v < vt * 0.95 && !this.air && rand() < (A.plan === 'pass' ? 0.12 : 0.015 + 0.03 * Math.max(0, e)) * LEVEL.boost(race.level ?? 4) ** 2;
    return { steer, brake, jump, boost };
  }

  // ------------------------------------------------------------------ visuals
  pose(dt, time) {
    const T = this.T;
    if (this.rag) { this.poseCrash(dt, time); return; }
    frameAt(T, this.s, _f);
    const th = _f.th, phi = th + this.psi;
    const x = _f.x - Math.cos(th) * this.u, z = _f.z + Math.sin(th) * this.u;
    this.world.set(x, this.y, z); this.phi = phi;
    // heading rate -> lean
    if (this.prevPhi === null) this.prevPhi = phi;
    let dphi = phi - this.prevPhi; this.prevPhi = phi;
    const yawRate = dt > 0 ? dphi / dt : 0; this.yawRateS = damp(this.yawRateS, yawRate, 8, dt);
    // the bike tips over quicker than the rider's body, which follows a moment later (see poseRider)
    const P = this.springs, h = Math.min(dt, 0.05), n = h > 0.02 ? 3 : 2, q = h / n, sp = (o, x, v, t, w, z) => { for (let i = 0; i < n; i++) { o[v] += (w * w * (t - o[x]) - 2 * z * w * o[v]) * q; o[x] += o[v] * q; } };
    const leanT = this.air ? this.steerIn * 0.42 : -Math.atan(clamp(this.v * this.yawRateS / G, -2, 2) * 0.62) * 0.96; P.lean = this.lean;
    sp(P, 'lean', 'lv', leanT, 15, 0.62); this.lean = clamp(P.lean, -0.95, 0.95); this.driftA = damp(this.driftA, this.drifting ? -this.steerIn * TUNE.drift.ang : 0, 9, dt);
    // pitch from wheel contacts or trajectory
    let pitchT;
    if (!this.air) { const yr = this.groundAt(this.s - 0.62, this.u), yf = this.groundAt(this.s + 0.66, this.u); pitchT = Math.atan2(yr - yf, 1.28); }
    else { const traj = Math.atan2(-this.vy, Math.max(this.v, 1)); const yr = this.groundAt(this.s + 3, this.u), yf = this.groundAt(this.s + 5, this.u); const landP = Math.atan2(yr - yf, 2); pitchT = lerp(traj * 0.6, landP, smoothstep(0, 0.5, -this.vy / 6)); }
    this.pitch = damp(this.pitch, pitchT, this.air ? 4 : 14, dt);
    // ---- suspension: weight, brakes, boost and landings squeeze the fork and the shock; they push back and overshoot a little ----
    const acc = dt > 0 ? clamp((this.v - P.v) / dt, -14, 14) : 0; P.v = this.v; P.acc = damp(P.acc ?? 0, this.boostT > 0 ? Math.max(acc, 5) : acc, 10, dt); const rough = this.air || this.v < 3 ? 0 : this.surfaceKind || this.offTrail ? 0.16 : 0.035, ld = this.air ? 0 : this.load * Math.sqrt(1 + (this.v * this.yawRateS / G) ** 2);
    if (this.kick > 0) { const k = Math.min(this.kick, 11); P.fv += k * 1.5; P.rv += k * 1.75; P.cv += k * 0.95; this.kick = 0; }
    sp(P, 'f', 'fv', 0.22 * ld - P.acc * 0.032 + Math.sin(this.s * 5.3) * rough, 23, 0.36); sp(P, 'r', 'rv', 0.22 * ld + P.acc * 0.022 + Math.sin(this.s * 5.3 - 6.7) * rough, 21, 0.36);
    for (const k of ['f', 'r']) if (P[k] < -0.02 || P[k] > 1.05) { P[k] = clamp(P[k], -0.02, 1.05); P[k + 'v'] *= -0.15; }
    const susF = (P.f - 0.22) * 0.19, susR = (P.r - 0.22) * 0.18;
    // root transform
    const root = this.bikeRoot; root.position.set(x, this.y - (susF * 0.47 + susR * 0.53), z);
    root.rotation.set(0, 0, 0); root.quaternion.setFromEuler(_e.set(this.pitch + (susF - susR) / 1.27, phi + this.driftA, this.lean, 'YXZ'));
    // tricks: extra rotations
    let tw = 0, trick = this.trick;
    if (trick) {
      const q = clamp(trick.t / trick.dur, 0, 1); tw = Math.sin(q * Math.PI); const e = q * q * (3 - 2 * q);
      if (trick.name === '360') _qq.setFromAxisAngle(_ay, e * Math.PI * 2);
      else if (trick.name === 'BACKFLIP') _qq.setFromAxisAngle(_axX, -e * Math.PI * 2);
      else if (trick.name === 'TABLETOP') _qq.setFromEuler(_e.set(0, 0.5 * tw, -1.15 * tw));
      else _qq.identity();
      root.quaternion.multiply(_qq);
      if (trick.name === 'BACKFLIP' || trick.name === '360') root.position.y += 0.4 * tw;
    }
    this.riderRoot.position.copy(root.position); this.riderRoot.quaternion.copy(root.quaternion);
    // wheels, cranks, steer
    const R = BIKE.wheelR;
    this.spinF += this.v / R * dt * (this.braking && !this.air ? 0.97 : 1); this.spinR += this.v / R * dt * (this.braking && !this.air ? 0.6 : 1);
    this.vsteer = damp(this.vsteer, clamp(-this.steerIn * 0.22 + this.yawRateS * 0.08 - this.driftA * 0.9, -0.5, 0.5) * (this.air ? 0.3 : 1) + (trick && trick.name === 'TABLETOP' ? 0.5 * tw : 0), 10, dt);
    poseBike(this.bike, this.vsteer, -this.spinF, -this.spinR, susF, susR);
    // crouch / pump
    this.landT = Math.max(0, this.landT - dt * 2.2); this.pumpT = Math.max(0, this.pumpT - dt);
    let cT = 0.1 + clamp((this.v - 14) / 44, 0, 1) * 0.62 + (this.boostT > 0 ? 0.25 : 0) - (this.braking ? 0.35 : 0);   // sits up when slow, lies on the tank when fast
    const fi = T.FI[Math.floor(this.s)]; const f = fi >= 0 ? T.feats[fi] : null;
    if (!this.air && f && f.lip !== undefined && f.lip - this.s < 8 && f.lip - this.s > 0) cT += 0.2 * (1 - (f.lip - this.s) / 8); // load before lip
    const up = this.air ? smoothstep(0.05, 0.3, this.airT) : 0; P.up = damp(P.up ?? 0, up, 9, dt);   // in the air the rider stands on the pegs
    if (!this.air && (this.surfaceKind || this.offTrail)) cT -= 0.15;
    cT += clamp(this.load - 1, -0.6, 1.2) * 0.22;
    P.c = this.crouch; sp(P, 'c', 'cv', clamp(cT, 0, 0.95), 13, 0.5); if (P.c > 1.12 || P.c < -0.12) { P.c = clamp(P.c, -0.12, 1.12); P.cv = 0; } this.crouch = P.c;
    // the body: hangs back under braking and on steep ground, stays more upright than the bike, eyes on the way out of the corner
    sp(P, 'z', 'zv', clamp(P.acc * 0.011, -0.11, 0.05) - (this.boostT > 0 ? 0.06 : 0) - clamp(this.pitch, -0.35, 0.6) * 0.16, 11, 0.6); sp(P, 'x', 'xv', this.lean, 9, 0.7);
    P.look = damp(P.look, this.air ? 0 : clamp(lerpArr(T.TH, Math.min(T.N - 2, this.s + 5 + this.v * 0.6)) - phi - this.driftA, -0.75, 0.75), 6, dt);
    this.poseRider(trick, tw, time);
    // ghost blink
    const vis = this.ghostT > 0 ? (Math.floor(time * 14) % 2 === 0) : true;
    this.bikeRoot.visible = vis; this.riderRoot.visible = vis;
  }
  poseRider(trick, tw, time) {
    const c = this.crouch, name = trick ? trick.name : '', o = _ride, P = this.springs, L = P.x, up = P.up ?? 0, hang = Math.sign(L) * smoothstep(0.18, 0.75, Math.abs(L));   // hangs off to the inside of a fast corner
    o.pel.set(L * 0.05 + hang * -0.12, 0.965 + 0.17 * up - 0.012 * c - 0.03 * Math.abs(hang), -0.28 - 0.12 * c + 0.06 * up + P.z); o.ta = 0.3 + 0.74 * c + 0.3 * up - P.z * 0.9; o.lean = -(this.lean * 0.12) - hang * 0.12; o.look = P.look * 0.75; o.nod = clamp(-this.pitch * 0.35, -0.2, 0.25) - 0.35 * c; o.elbow = 0.3 * clamp(c, 0, 1) + 0.15;
    o.knee[0] = Math.max(0, L) * 1.5; o.knee[1] = Math.max(0, -L) * 1.5;   // the inside knee opens
    o.handK = 0; o.footK[0] = o.footK[1] = 0;
    if (name === 'SUPERMAN') { o.pel.y += 0.16 * tw; o.pel.z -= 0.22 * tw; o.ta += 0.45 * tw; }
    [-1, 1].forEach((side, k) => {
      gripPos(this.vsteer, side, o.grip[k]); pegPos(side, o.pedal[k]);
      if (name === 'NO-HANDER') { o.handK = tw; o.hand[k].set(side * 0.74, 1.72, 0.05); }
      if (name === 'SUPERMAN') { o.footK[k] = tw; o.foot[k].copy(o.pel).add(_tmp.set(side * 0.13, 0.02, -0.86)); }
      if (name === 'CAN-CAN' && side < 0) { o.footK[k] = tw; o.foot[k].copy(o.pel).add(_tmp.set(0.5, -0.3, 0.36)); }
    });
    o.fist = !!(this.act || this.weapon); if (this.act) this.poseHit(o); else o.hk[0] = o.hk[1] = o.handK; if (this.grabbing) { const k = this.grabbing > 0 ? 0 : 1, sx = k ? 1 : -1; o.hk[k] = 1; o.hand[k].set(sx * 0.95, 1.25, 0.25); }
    if (this.stun > 0) { o.nod += 0.35; o.ta += 0.12; }
    this.rider.ride(o); this.showWeapon(); const q = clamp(this.v / 42, 0, 1.2); this.rider.wind(0.26 * q * q, 0.035 * q, time);
  }
  /** the moving arm or leg: drawn back, thrown out, back to the bike. Everything in the bike's own space; the rider's right is -x. */
  poseHit(o) {
    const a = this.act, sx = -a.side, k = a.side > 0 ? 0 : 1, wind = a.phase === 'wind' ? smoothstep(0, 1, a.t / a.wind) : 0, out = a.phase === 'hit' ? smoothstep(0, 1, a.t / 0.07) : a.phase === 'rest' ? 1 - smoothstep(0, 1, a.t / 0.24) : 0, on = Math.max(wind, a.phase === 'hit' ? 1 : out), th = a.phase === 'wind' ? 0 : out; o.hk[0] = o.hk[1] = 0;
    if (a.kind === 'kick') { o.footK[k] = on; o.foot[k].set(lerp(sx * 0.3, sx * 1.12, th), lerp(0.74, 0.82, th), lerp(-0.1, 0.12, th)); o.pel.x -= sx * 0.09 * on; o.pel.y += 0.05 * on; o.lean += sx * 0.16 * on; o.look = -sx * -0.7 * on; o.knee[k] += 0.5 * (1 - th); }
    else { const w = a.kind === 'swing'; o.hk[k] = on; o.hand[k].set(lerp(sx * (w ? 0.5 : 0.42), sx * (w ? 1.02 : 0.98), th), lerp(w ? 1.82 : 1.42, w ? 1.18 : 1.36, th), lerp(-0.34, w ? 0.3 : 0.12, th)); o.lean += sx * lerp(0.1, -0.2, th) * on; o.look = sx * 0.75 * on; o.pel.x += sx * 0.05 * th; }
  }
  /** what they carry sits in the hand that will use it */
  showWeapon() {
    if (!this.bike) return; const id = this.weapon?.id || ''; if (id !== this.armId) { this.arm?.removeFromParent(); this.arm = id ? weaponMesh(id) : null; this.armId = id; this.armK = -1; }
    if (this.arm) { const k = this.act ? (this.act.side > 0 ? 0 : 1) : 0; if (k !== this.armK) { this.armK = k; this.rider.hold(this.arm, k); } }
  }
  /** menu: the rider standing next to the bike */
  poseStand(dt, time) {
    this.pose(dt, time); const th = this.phi; this.riderRoot.position.set(this.world.x + Math.cos(th) * 0.95, 0, this.world.z - Math.sin(th) * 0.95); this.riderRoot.position.y = this.groundAt(this.s, this.u - 0.95);
    this.riderRoot.quaternion.setFromAxisAngle(_ay, th); this.rider.stand(time); this.rider.wind(0.012, 0.006, time * 0.3);
  }
  /** after a win: on foot next to the bike. at: { s, u, yaw, face, side (1 = the rider stands left of the bike), kind }, t = seconds since the scene began */
  poseWin(dt, time, t, at) {
    this.rag = null; this.crashT = this.ghostT = this.boostT = 0; this.trick = null; this.air = this.pedaling = this.braking = false; this.v = this.vy = this.steerIn = this.yawRateS = this.lean = 0; this.prevPhi = null; this.s = at.s; this.u = at.u; this.psi = at.yaw; this.y = this.groundAt(at.s, at.u);
    this.setFade(1); this.pose(dt, time); const f = at.side, d = 0.82 * f, a = this.phi, ru = this.riderRoot; ru.position.set(this.world.x + Math.cos(a) * d, this.world.y, this.world.z - Math.sin(a) * d);
    ru.position.y = this.groundAt(at.s, at.u - d * Math.cos(at.yaw)); ru.quaternion.setFromAxisAngle(_ay, a + at.face);
    gripPos(this.vsteer, f, _tmp).x -= d; _tmp.y += this.world.y - ru.position.y; _tmp.applyAxisAngle(_ay, -at.face); this.rider.win(at.kind, t, _tmp, f < 0, at.pick); this.rider.wind(0.02, 0.012, time * 0.4);
  }
  poseCrash(dt, time) {
    const r = this.rag; this.showWeapon();
    if (r.run) {
      const up = smoothstep(0, 1, Math.min(1, (r.up || 0) / 0.25)), th = lerpArr(this.T.TH, this.s); this.bikeRoot.quaternion.copy(r.q0).slerp(_qq.setFromAxisAngle(_ay, th), up); this.bikeRoot.position.copy(r.bp).y -= 0.3; poseBike(this.bike, 0.2 * (1 - up), -this.spinF, -this.spinR);
      this.riderRoot.position.copy(r.rp); this.riderRoot.quaternion.setFromAxisAngle(_ay, r.yaw); this.rider.run(r.run, r.hurry ? 1.25 : 1, smoothstep(0, 0.3, r.run), up); this.world.copy(r.rp); this.bikeRoot.visible = this.riderRoot.visible = true; return;
    }
    this.bikeRoot.position.copy(r.bp).y -= 0.3; this.bikeRoot.quaternion.copy(r.bq);
    this.riderRoot.position.copy(r.rp); this.riderRoot.quaternion.copy(r.rq); this.riderRoot.position.sub(_tmp.set(0, 0.95, 0).applyQuaternion(r.rq));   // spins around the hips
    this.world.copy(r.rp);
    this.spinF += dt * 8; this.spinR += dt * 6;
    poseBike(this.bike, Math.sin(time * 5) * 0.4, -this.spinF, -this.spinR);
    this.rider.tumble(r.t); this.rider.wind(0.03, 0.02, time); this.bikeRoot.visible = this.riderRoot.visible = true;
  }
  /** rivals between the lens and the player turn see-through */
  setFade(o) {
    if (this.fade === o) return; this.fade = o;
    this.rider.setSeen(o < 1 ? 0.35 : 1); for (const m of this.bike.mats) { m.opacity = o; const t = o < 1; if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; } }
  }
  dispose(scene) {
    if (!this.bike) return; this.arm?.removeFromParent(); this.arm = null; scene.remove(this.bikeRoot); scene.remove(this.riderRoot); this.rider.setSeen(1); this.rider.mesh.removeFromParent();   // riders are kept for the next race
    const m = this.bike; m.mesh.geometry.dispose(); m.mats.forEach(x => { x.map?.dispose(); x.dispose(); }); m.mesh.skeleton.dispose();
  }
}
const _qq = new THREE.Quaternion(), _ax = new THREE.Vector3(), _ay = new THREE.Vector3(0, 1, 0), _axX = new THREE.Vector3(1, 0, 0), _e = new THREE.Euler();
const _tmp = V(), _ride = { pel: V(), ta: 0, lean: 0, look: 0, nod: 0, grip: [V(), V()], pedal: [V(), V()], hand: [V(), V()], handK: 0, foot: [V(), V()], footK: [0, 0], knee: [0, 0], elbow: 0, hk: [0, 0] };
const tint = (g, hex) => { const n = g.attributes.position.count, a = new Float32Array(n * 3), c = new THREE.Color(hex); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
const ARM = {}; let armMat = null;
/** comic gear, long side along +y, held at the origin */
function weaponMesh(id) {
  armMat ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 });
  ARM[id] ??= mergeGeometries(id === 'baguette' ? [tint(new THREE.CapsuleGeometry(0.05, 0.62, 5, 12).translate(0, 0.3, 0), 0xd9963f), ...[0.08, 0.2, 0.32, 0.44, 0.56].map((y) => tint(new THREE.TorusGeometry(0.047, 0.011, 5, 12, 3.4).rotateX(1.1).translate(0, y, 0.004), 0xf6dca4))]
    : id === 'pan' ? [tint(new THREE.CylinderGeometry(0.018, 0.022, 0.4, 8).translate(0, 0.16, 0), 0x2a2420), tint(new THREE.CylinderGeometry(0.17, 0.14, 0.05, 24).rotateX(Math.PI / 2).translate(0, 0.52, 0), 0x33363b), tint(new THREE.CylinderGeometry(0.145, 0.145, 0.052, 24).rotateX(Math.PI / 2).translate(0, 0.52, 0.004), 0x55595f)]
    : [tint(new THREE.CylinderGeometry(0.018, 0.018, 0.56, 10).translate(0, 0.2, 0), 0xe2b173), tint(new THREE.LatheGeometry([[0.03, 0], [0.05, 0.03], [0.055, 0.06], [0.09, 0.1], [0.125, 0.15], [0.115, 0.155], [0.02, 0.1]].map(([r, y]) => new THREE.Vector2(r, y)), 20).translate(0, 0.44, 0), 0xd8392b)]);
  const m = new THREE.Mesh(ARM[id], armMat); m.castShadow = true; return m;
}
