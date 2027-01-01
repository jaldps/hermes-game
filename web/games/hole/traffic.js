// Moving life: cars follow the road graph with corner arcs and simple queueing; pedestrians walk sidewalk loops or wander
// parks/plazas, and run for the next block when the tide siren sounds. Nothing here allocates while the round runs.
import { CITY } from './config.js';
import { city } from './city.js';
import { gridMove, gridInsert, writeObject } from './objects.js';
import { rand, range, chance } from './rng.js';
import { dryHalf, ringOf, waterEta } from './tide.js';

const LANE = CITY.ROAD * 0.25;
const HALFR = CITY.ROAD * 0.5;
const SEG = CITY.PITCH - CITY.ROAD;
const _a = { x: 0, z: 0, dx: 0, dz: 0 }, _b = { x: 0, z: 0, dx: 0, dz: 0 };

function lane(a, b, at, side, out) { // point of the right-hand lane of a->b, `side` half a road away from intersection `at`
  const dx = Math.sign(b.x - a.x), dz = Math.sign(b.z - a.z);
  out.x = at.x + side * dx * HALFR - dz * LANE; out.z = at.z + side * dz * HALFR + dx * LANE; out.dx = dx; out.dz = dz;
  return out;
}
const laneStart = (a, b, out) => lane(a, b, a, 1, out);
const laneEnd = (a, b, out) => lane(a, b, b, -1, out);

const occupancy = new Map(); // directed edge -> cars on it (the arrays are reused)
const edgeKey = (a, b) => a.i + a.j * 64 + (b.i + b.j * 64) * 4096;

/** Next crossing for a car: no U-turns, and nowhere the sea is about to go. */
function nextNode(from, at, half) {
  let n = 0; for (const c of at.nb) if (c !== from && ringOf(c.x, c.z) <= half) n++;
  if (!n) return from;
  let k = Math.floor(rand() * n); for (const c of at.nb) if (c !== from && ringOf(c.x, c.z) <= half && k-- === 0) return c;
  return from;
}
function startCar(c) { const d = c.drive, p = laneStart(d.a, d.b, _a); d.s = 0; d.turning = false; c.x = p.x; c.z = p.z; c.yaw = Math.atan2(p.dx, p.dz); }

export function updateCars(dt) {
  const half = dryHalf();
  for (const arr of occupancy.values()) arr.length = 0;
  for (const c of city.cars) { if (c.state !== 0) continue; const d = c.drive; if (!d.turning) { const k = edgeKey(d.a, d.b); let arr = occupancy.get(k); if (!arr) occupancy.set(k, arr = []); arr.push(c); } }
  for (const c of city.cars) {
    if (c.state !== 0) continue;
    const d = c.drive;
    let v = d.speed;
    if (!d.turning) {
      // queue behind the car ahead on the same edge
      const arr = occupancy.get(edgeKey(d.a, d.b));
      for (const o of arr) if (o !== c && o.drive.s > d.s && o.drive.s - d.s < (o.drive.len + d.len) * 0.5 + 1.6) { v = 0; break; }
      d.cur += (v - d.cur) * Math.min(1, dt * 3);
      d.s += d.cur * dt;
      if (d.s >= SEG) {
        const nxt = nextNode(d.a, d.b, half);
        const p0 = laneEnd(d.a, d.b, _a), p2 = laneStart(d.b, nxt, _b);
        // control point: intersection of lane lines
        if (p0.dx !== 0 && p2.dz !== 0) { d.cx = p2.x; d.cz = p0.z; } else if (p0.dz !== 0 && p2.dx !== 0) { d.cx = p0.x; d.cz = p2.z; } else { d.cx = (p0.x + p2.x) / 2; d.cz = (p0.z + p2.z) / 2; }
        d.x0 = p0.x; d.z0 = p0.z; d.x2 = p2.x; d.z2 = p2.z; d.t = 0; d.nxt = nxt; d.turning = true;
        d.tl = Math.max(1, Math.hypot(d.cx - p0.x, d.cz - p0.z) + Math.hypot(p2.x - d.cx, p2.z - d.cz));
      } else {
        const p0 = laneStart(d.a, d.b, _a);
        c.x = p0.x + p0.dx * d.s; c.z = p0.z + p0.dz * d.s; c.yaw = Math.atan2(p0.dx, p0.dz);
      }
    }
    if (d.turning) {
      d.t += d.cur * dt / d.tl * 0.95;
      if (d.t >= 1) { d.a = d.b; d.b = d.nxt; startCar(c); }
      else {
        const t = d.t, u = 1 - t;
        c.x = u * u * d.x0 + 2 * u * t * d.cx + t * t * d.x2; c.z = u * u * d.z0 + 2 * u * t * d.cz + t * t * d.z2;
        const tx = 2 * u * (d.cx - d.x0) + 2 * t * (d.x2 - d.cx), tz = 2 * u * (d.cz - d.z0) + 2 * t * (d.z2 - d.cz);
        if (tx * tx + tz * tz > 1e-6) c.yaw = Math.atan2(tx, tz);
      }
    }
    gridMove(c); c.dirty = true;
  }
}

function loopPos(w, out) {
  const b = w.b, side = CITY.BLOCK - 2 * w.inset, per = side * 4, s = ((w.s % per) + per) % per;
  const x0 = b.x0 + w.inset, z0 = b.z0 + w.inset;
  if (s < side) { out.x = x0 + s; out.z = z0; out.dx = w.dir; out.dz = 0; }
  else if (s < 2 * side) { out.x = x0 + side; out.z = z0 + (s - side); out.dx = 0; out.dz = w.dir; }
  else if (s < 3 * side) { out.x = x0 + side - (s - 2 * side); out.z = z0 + side; out.dx = -w.dir; out.dz = 0; }
  else { out.x = x0; out.z = z0 + side - (s - 3 * side); out.dx = 0; out.dz = -w.dir; }
  return out;
}
/** The reverse: how far round the loop of block b the sidewalk point nearest to (x, z) is. */
function loopAt(b, inset, x, z) {
  const side = CITY.BLOCK - 2 * inset, u = Math.max(0, Math.min(side, x - b.x0 - inset)), v = Math.max(0, Math.min(side, z - b.z0 - inset));
  const m = Math.min(v, side - u, side - v, u);
  return m === v ? u : m === side - u ? side + v : m === side - v ? 2 * side + side - u : 3 * side + side - v;
}
function anim(p, spd, mode = 0) {
  if (p.animSpd === spd && p.animMode === mode) return;
  p.animSpd = spd; p.animMode = mode; const q = p.parts[0]; q.pool.setAttr('aAnim', q.id, q.ph ?? (q.ph = rand() * 6.28), mode, spd);
}
function face(p, dx, dz, k) { let dy = Math.atan2(dx, dz) - p.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); p.yaw += dy * Math.min(1, k); }

const RUN = 6.2;
/** Flee the tide: along the sidewalk to the inland side of the block, then straight across the street to the next one. */
function flee(p, w, dt) {
  const b = w.b, ax = Math.abs(b.cx) >= Math.abs(b.cz), sg = Math.sign(ax ? b.cx : b.cz), edge = (ax ? b.cx : b.cz) - sg * (CITY.BLOCK / 2 - w.inset);   // inland sidewalk
  anim(p, 13, 1);
  if (w.mode === 'loop') {
    const q = loopPos(w, _a); if (Math.abs((ax ? q.x : q.z) - edge) < 0.02) { w.mode = 'cross'; return; }
    if (!w.fled) { // the shorter way round
      w.fled = true; const side = CITY.BLOCK - 2 * w.inset, per = side * 4, goal = loopAt(b, w.inset, ax ? edge : p.x, ax ? p.z : edge);
      const d = (((goal - w.s) % per) + per) % per; w.dir = d < per / 2 ? 1 : -1;
    }
    w.s += RUN * w.dir * dt; loopPos(w, _a); p.x = _a.x; p.z = _a.z; face(p, _a.dx, _a.dz, dt * 12);
    return;
  }
  const goal = edge - sg * (w.mode === 'cross' ? CITY.ROAD + 2 * w.inset : 0), at = ax ? p.x : p.z, left = goal - at, st = Math.min(Math.abs(left), RUN * dt) * Math.sign(left);
  if (ax) p.x += st; else p.z += st;
  face(p, ax ? left : 0, ax ? 0 : left, dt * 12);
  if (Math.abs(left) > RUN * dt) return;
  if (w.mode !== 'cross') { w.mode = 'cross'; return; }
  const n = city.blocks[(b.j - (ax ? 0 : sg)) * CITY.NX + b.i - (ax ? sg : 0)];
  w.b = n; w.mode = 'loop'; w.s = loopAt(n, w.inset, p.x, p.z); w.fled = false; w.speed = 1.6;
}

export function updatePeds(dt) {
  const half = dryHalf();
  for (const p of city.peds) {
    if (p.state !== 0) continue;
    const w = p.walk;
    if (w.mode === 'cross' || ringOf(w.b.cx, w.b.cz) > half) flee(p, w, dt);
    else if (w.mode === 'loop') {
      w.s += w.speed * w.dir * dt;
      loopPos(w, _a); p.x = _a.x; p.z = _a.z; face(p, _a.dx, _a.dz, dt * 10); anim(p, w.speed * 5.2);
    } else if (w.idle > 0) {
      w.idle -= dt; anim(p, 0);
      if (w.idle <= 0) { w.tx = w.b.cx + range(-w.wanderR, w.wanderR); w.tz = w.b.cz + range(-w.wanderR, w.wanderR); }
    } else {
      const dx = w.tx - p.x, dz = w.tz - p.z, dd = Math.hypot(dx, dz);
      if (dd < 0.3) w.idle = range(0.5, 3.5);
      else { p.x += dx / dd * w.speed * dt; p.z += dz / dd * w.speed * dt; face(p, dx, dz, dt * 8); anim(p, w.speed * 5.2); }
    }
    gridMove(p); p.dirty = true;
  }
}

function far(holes, x, z, m) { for (const h of holes) if (h.alive && Math.hypot(h.x - x, h.z - z) < h.r + m) return false; return true; }
/** Bring a swallowed or washed away thing back to life. */
export function revive(o) { o.state = 0; o.fall = null; o.q.identity(); o.y = 0; o.sq = 1; o.lean = 0; o.leanT = 0; o.ring = false; gridInsert(o); writeObject(o); }
const gone = (list, ok) => { for (const o of list) if (o.state >= 2 && (!ok || ok(o))) return o; return null; };
const small = o => o.type !== 'bus' && o.type !== 'truck';
const alive = list => { let n = 0; for (const o of list) if (o.state === 0) n++; return n; };

// Recycle eaten pedestrians / cars so the streets stay alive. The smaller the dry city, the fewer and the closer to the holes.
export function respawnLife(holes) {
  const half = dryHalf(), k = Math.min(1, half / CITY.HALF), crowd = Math.max(0.45, k), near = 4 + 18 * k * k;
  for (let n = 0; n < (k < 0.5 ? 5 : k < 0.8 ? 3 : 1); n++) {
    if (alive(city.peds) < city.pedTarget * 0.8 * crowd) {
      const p = gone(city.peds), b = city.blocks[Math.floor(rand() * city.blocks.length)];
      if (p && ringOf(b.cx, b.cz) <= half && far(holes, b.cx, b.cz, near)) {
        const w = p.walk; w.mode = 'loop'; w.b = b; w.inset = range(1.0, CITY.WALK - 0.5); w.s = rand() * 80; w.dir = chance(0.5) ? 1 : -1; w.speed = range(1.1, 1.7); w.fled = false;
        loopPos(w, _a); p.x = _a.x; p.z = _a.z; p.base = CITY.CURB_H; p.animSpd = -1; revive(p);
      }
    }
    if (alive(city.cars) < city.carTarget * 0.7 * crowd) {
      const c = gone(city.cars, small), a = city.nodes[Math.floor(rand() * city.nodes.length)];
      if (c && ringOf(a.x, a.z) <= half && waterEta(ringOf(a.x, a.z)) === Infinity && far(holes, a.x, a.z, near)) {
        const b = nextNode(null, a, half); if (b) { c.drive.a = a; c.drive.b = b; c.drive.cur = 0; startCar(c); revive(c); }
      }
    }
  }
}
