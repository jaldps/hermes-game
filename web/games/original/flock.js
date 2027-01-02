// The murmuration: formation-spring boids with curl-noise swirl, separation, obstacle squeeze,
// two-group split, a ribboned lead bird, and hawks that hunt stragglers.
import { noise2, clamp, lerp, hash1 } from './util.js';
import { sdf, HIT, boltAt, isWaterAt, airAt } from './level.js';

export const F = {
  birds: [], anchors: [mkAnchor(), mkAnchor()], targets: [{ x: 70, y: 45 }, { x: 70, y: 45 }],
  split: false, locked: false, alive: 0, lead: null, ribbon: [], radius: 8, cx: 0, cy: 0, nG: [0, 0],
  invuln: false, maxAlive: 0, lost: 0,
};
function mkAnchor() { return { x: 70, y: 45, vx: 0, vy: 0 }; }
const RIB = 34, MAX_BIRDS = 120;
// How open the formation flies. What is drawn is exactly what is simulated.
const SEP = 2.4;
// The four species fly differently. K, C: how fast the flock answers the finger; bk: how fast each bird follows;
// open: looseness; reach: distance from which lights drift in; shield: bumps each bird survives; start: birds more or fewer.
export const TRAITS = [
  { K: 46, C: 12.5, bk: 1, open: 1.25, reach: 0, shield: 0, start: 0 },
  { K: 84, C: 16.5, bk: 1.4, open: 1.02, reach: 0, shield: 0, start: -4 },
  { K: 34, C: 11, bk: 0.9, open: 1.4, reach: 0, shield: 1, start: -8 },
  { K: 44, C: 12.5, bk: 1, open: 1.25, reach: 17, shield: 0, start: -4 },
];
let TR = TRAITS[0];
export function setTraits(i) { TR = TRAITS[i] || TRAITS[0]; F.tr = TR; }
export const TIGHT = 7.2; // neighbour radius: birds this close count as "together" for hawks

function newBird(x, y, rng) {
  const a = rng() * 6.283, r = Math.sqrt(rng());
  return { x, y, vx: 0, vy: 0, ox: Math.cos(a) * r, oy: Math.sin(a) * r, g: 0, alive: true, die: 0, ph: rng() * 6.28,
    fs: 13 + rng() * 6, k: 2.6 + rng() * 2.2, sz: 0.85 + rng() * 0.3, nb: 0, isLead: false, rot: 0, spin: 0, glide: 0, sx: 0, sy: 0, safe: 0, cause: '', perch: -1, landed: false, rd: 0, shield: TR.shield };
}

export function resetFlock(n, camX, rng) {
  F.birds.length = 0; F.split = false; F.locked = false; F.lost = 0;
  for (const A of F.anchors) { A.x = 60; A.y = 46; A.vx = A.vy = 0; }
  F.targets[0].x = F.targets[1].x = 60; F.targets[0].y = F.targets[1].y = 46;
  for (let i = 0; i < n; i++) { const b = newBird(0, 0, rng); b.x = camX + 60 + b.ox * 8; b.y = 46 + b.oy * 6; b.vx = 30; F.birds.push(b); }
  setLead(F.birds[0]);
  F.ribbon.length = 0; for (let i = 0; i < RIB; i++) F.ribbon.push({ x: F.birds[0].x - i * 0.8, y: F.birds[0].y });
  F.alive = n; F.maxAlive = n;
}
function setLead(b) {
  for (const o of F.birds) o.isLead = false;
  b.isLead = true; b.ox = 0.62; b.oy = -0.05; b.sz = 1.35; b.k = 6;
  F.lead = b;
}
export function addBirds(n, x, y, rng, camSpeed) {
  n = Math.min(n, MAX_BIRDS - F.alive);
  for (let i = 0; i < n; i++) { const b = newBird(x, y, rng); b.x = x + (rng() - 0.5) * 3; b.y = y - rng() * 2; b.vx = camSpeed * 0.6; b.vy = -12 - rng() * 10; b.k = 1.5; b.safe = 1.4; b.g = F.split ? nearestGroup(b) : 0; F.birds.push(b); }
}
function nearestGroup(b) {
  const A = F.anchors; return (Math.hypot(b.y - A[0].y, 0) < Math.hypot(b.y - A[1].y, 0)) ? 0 : 1;
}
// dir: where the second finger landed (-1 above, 1 below). The flock parts at once, upper half and lower half.
export function startSplit(dir = 1) {
  if (F.split) return; F.split = true; F.locked = false;
  const A0 = F.anchors[0], A1 = F.anchors[1], T0 = F.targets[0], T1 = F.targets[1], off = F.radius * 0.95 + 4;
  A1.x = A0.x; A1.y = A0.y; A1.vx = A0.vx; A1.vy = A0.vy; T1.x = T0.x;
  const mid = clamp(T0.y, 6 + off, 92 - off); T1.y = mid + off * dir; T0.y = mid - off * dir;
}
export function endSplit(keep = 0) {
  if (!F.split) return; F.split = false;
  if (keep === 1) { const a = F.anchors[0], b = F.anchors[1]; a.x = b.x; a.y = b.y; a.vx = b.vx; a.vy = b.vy; F.targets[0].x = F.targets[1].x; F.targets[0].y = F.targets[1].y; }
  for (const b of F.birds) b.g = 0;
}

// cb: { onDeath(bird, cause), }
export function updateFlock(dt, t, camX, speed, W, cb) {
  const B = F.birds, A = F.anchors;
  // anchors chase targets (critically damped spring) in camera space
  for (let g = 0; g < 2; g++) {
    const T = F.targets[g], a = A[g];
    T.x = clamp(T.x, 18, W * 0.62); T.y = clamp(T.y, 6, 92);
    const K = TR.K, C = TR.C, w = airAt(camX + a.x, a.y);
    a.vx += ((T.x + w.x - a.x) * K - a.vx * C) * dt; a.vy += ((T.y + w.y - a.y) * K - a.vy * C) * dt;
    if (a.y > 94) { a.y = 94; a.vy = 0; }
    a.x += a.vx * dt; a.y += a.vy * dt;
  }
  // group assignment during a fresh split
  if (F.split && !F.locked) {
    const dx = F.targets[1].x - F.targets[0].x, dy = F.targets[1].y - F.targets[0].y, dl = Math.hypot(dx, dy);
    if (dl > 0.5) for (const b of B) if (b.alive) b.g = (b.ox * dx * 1.25 + b.oy * dy * 0.8 > 0) ? 1 : 0;
    if (dl > 7) F.locked = true;
  }
  // stats per group
  let n = 0; const cnt = F.nG; cnt[0] = cnt[1] = 0;
  let mx0 = 0, my0 = 0, mx1 = 0, my1 = 0;
  for (const b of B) if (b.alive) { n++; cnt[b.g]++; if (b.g) { mx1 += b.ox; my1 += b.oy; } else { mx0 += b.ox; my0 += b.oy; } }
  F.alive = n; if (n > F.maxAlive) F.maxAlive = n;
  if (cnt[0]) { mx0 /= cnt[0]; my0 /= cnt[0]; } if (cnt[1]) { mx1 /= cnt[1]; my1 /= cnt[1]; }
  const R0 = 2.4 + Math.sqrt(Math.max(1, cnt[0])) * 0.9, R1 = 2.4 + Math.sqrt(Math.max(1, cnt[1])) * 0.9;
  F.radius = 2.4 + Math.sqrt(Math.max(1, n)) * 0.9;
  // neighbour pass (separation + density)
  for (let i = 0; i < B.length; i++) { B[i].sx = 0; B[i].sy = 0; B[i].nb = 0; }
  for (let i = 0; i < B.length; i++) {
    const a = B[i]; if (!a.alive) continue;
    for (let j = i + 1; j < B.length; j++) {
      const b = B[j]; if (!b.alive) continue;
      const dx = a.x - b.x, dy = a.y - b.y; if (dx > TIGHT || dx < -TIGHT) continue;
      const d2 = dx * dx + dy * dy;
      if (d2 < TIGHT * TIGHT) { a.nb++; b.nb++;
        if (d2 < SEP * SEP && d2 > 1e-4) { const d = Math.sqrt(d2), f = (SEP - d) / d * 22; a.sx += dx * f; a.sy += dy * f; b.sx -= dx * f; b.sy -= dy * f; }
      }
    }
  }
  let cx = 0, cy = 0;
  for (const b of B) {
    if (!b.alive) { // tumbling fall
      b.die += dt; b.vy += 60 * dt; b.vx *= 1 - 0.8 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.spin * dt; continue;
    }
    const g = b.g, a = A[g], R = g ? R1 : R0, mx = g ? mx1 : mx0, my = g ? my1 : my0;
    const sw = t * 0.32;
    const nxo = (noise2(b.ox * 1.4 + sw, b.oy * 1.4 + 3.1, 11) - 0.5) * 1.5;
    const nyo = (noise2(b.ox * 1.4 + 7.7, b.oy * 1.4 - sw, 23) - 0.5) * 1.5;
    let ox = (b.ox - mx * 0.9 + nxo), oy = (b.oy - my * 0.9 + nyo);
    if (b.isLead) { ox = b.ox; oy = b.oy; }
    // stretch along motion (stream), squash across
    const tx = camX + a.x + ox * R * 1.3 * TR.open - a.vx * 0.07 * (1 + b.ox) , ty = a.y + oy * R * 0.82 * TR.open - a.vy * 0.05 * (1 + b.ox * 0.5);
    const bk = b.k * 3.2 * TR.bk;
    let ax = (tx - b.x) * bk - (b.vx - speed - a.vx) * 2.4 + b.sx;
    let ay = (ty - b.y) * bk - (b.vy - a.vy) * 2.4 + b.sy;
    if (b.k < 2.6) b.k += dt * 0.8; // newly recruited birds ease in
    // obstacle squeeze: sample slightly ahead
    const d = sdf(b.x + b.vx * 0.1, b.y + b.vy * 0.1, 8);
    if (d < 5.5) { const f = (5.5 - Math.max(d, 0)) * 16; ax += HIT.nx * f; ay += HIT.ny * f; }
    b.vx += ax * dt; b.vy += ay * dt;
    const rvx = b.vx - speed, sp = Math.hypot(rvx, b.vy), mxs = 95;
    if (sp > mxs) { b.vx = speed + rvx / sp * mxs; b.vy = b.vy / sp * mxs; }
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.y < -4) { b.y = -4; b.vy = Math.abs(b.vy) * 0.3; }
    // flap: faster when climbing, glide when diving
    const climb = clamp(-b.vy / 30, -1, 1);
    b.glide = lerp(b.glide, climb < -0.35 ? 1 : 0, dt * 4);
    b.ph += dt * b.fs * (1 + Math.max(0, climb) * 0.6) * (1 - b.glide * 0.85);
    cx += b.x; cy += b.y;
    // collisions
    if (b.safe > 0) b.safe -= dt; // a bird that has just taken off cannot be hurt yet
    if (!F.invuln && b.safe <= 0) {
      const dd = sdf(b.x, b.y, 2);
      const bolt = boltAt(b.x, b.y);
      if (dd < -0.15 && !bolt && b.shield > 0) { b.shield--; b.safe = 0.8; b.vx += HIT.nx * 26; b.vy += HIT.ny * 26; cb && cb.onGraze && cb.onGraze(b); }
      else if (dd < -0.15 || bolt) kill(b, bolt ? 'bolt' : (HIT.o ? HIT.o.kind : (isWaterAt(b.x) ? 'water' : 'ground')), cb);
    } else {
      const dd = sdf(b.x, b.y, 2); if (dd < 0.3) { b.x += HIT.nx * (0.3 - dd); b.y += HIT.ny * (0.3 - dd); }
    }
  }
  if (n) { F.cx = cx / n; F.cy = cy / n; }
  // remove long-dead birds
  for (let i = B.length - 1; i >= 0; i--) if (!B[i].alive && B[i].die > 2.5) B.splice(i, 1);
  ribbonTick(dt, t);
}
function ribbonTick(dt, t) { // the ribbon follows the lead bird, and hangs when it has landed
  const L = F.lead; if (!L) return;
  const R = F.ribbon; R[0].x = L.x - 0.9; R[0].y = L.y + 0.1;
  for (let i = 1; i < R.length; i++) {
    const p = R[i], q = R[i - 1]; p.y += Math.sin(t * 5 + i * 0.45) * 0.05; p.y += (L.landed ? 16 : 3) * dt; // slight droop
    const dx = p.x - q.x, dy = p.y - q.y, l = Math.hypot(dx, dy) || 1, seg = 0.78;
    p.x = q.x + dx / l * seg; p.y = q.y + dy / l * seg;
  }
}

// ---------------- arrival: the flock swirls around the Great Tree and settles, bird by bird ----------------
export function beginRoost() {
  let i = 0; endSplit(0);
  const order = F.birds.filter(b => b.alive).sort((a, b) => a.ox - b.ox);
  for (const b of order) { b.perch = i; b.landed = false; b.rd = b.isLead ? 2.2 : 2.6 + i * Math.min(0.11, 4 / order.length); i++; }
}
// (tx, ty) = heart of the crown; perch(i, out) gives the landing spot
export function updateRoost(dt, t, tx, ty, perch, cb) {
  let n = 0, cx = 0, cy = 0;
  for (const b of F.birds) {
    if (!b.alive) { b.die += dt; b.vy += 60 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.spin * dt; continue; }
    n++; cx += b.x; cy += b.y;
    if (b.landed) continue;
    b.rd -= dt;
    let gx, gy, k, damp;
    if (b.rd > 0) { // one wide, tilted turn around the crown
      const a = t * 1.5 + b.ox * 0.9 + Math.sin(b.ph * 0.05 + b.fs) * 0.25, r = 27 + b.oy * 13; gx = tx + Math.cos(a) * r * 1.25; gy = ty + Math.sin(a) * r * 0.5 + b.oy * 9 + Math.sin(t * 2 + b.fs) * 2; k = 7; damp = 3.2;
    } else { perch(b.perch, _pp); gx = _pp.x; gy = _pp.y; k = 16; damp = 6.5; }
    b.vx += ((gx - b.x) * k - b.vx * damp) * dt; b.vy += ((gy - b.y) * k - b.vy * damp) * dt;
    const sp = Math.hypot(b.vx, b.vy); if (sp > 62) { b.vx *= 62 / sp; b.vy *= 62 / sp; }
    b.x += b.vx * dt; b.y += b.vy * dt; b.glide = lerp(b.glide, 0, dt * 4); b.ph += dt * b.fs * 1.1;
    if (b.rd <= 0 && Math.abs(gx - b.x) < 0.5 && Math.abs(gy - b.y) < 0.5) { b.x = gx; b.y = gy; b.vx = b.vy = 0; b.landed = true; cb.onLand(b); }
  }
  F.alive = n; if (n) { F.cx = cx / n; F.cy = cy / n; }
  ribbonTick(dt, t);
}
const _pp = { x: 0, y: 0 };
export function endRoost(speed) { for (const b of F.birds) { b.landed = false; b.perch = -1; b.safe = 2.2; b.k = 1.4; b.vx = speed * 0.5; b.vy = -14; } }

export function kill(b, cause, cb) {
  if (!b.alive) return;
  b.alive = false; b.die = 0; b.cause = cause; b.spin = (Math.random() - 0.5) * 18; b.vy = Math.min(b.vy, 0) - 8; b.vx *= 0.5;
  F.lost++;
  if (b.isLead) {
    b.isLead = false;
    let best = null, bs = -1e9;
    for (const o of F.birds) if (o.alive && o.ox > bs) { bs = o.ox; best = o; }
    if (best) setLead(best); else F.lead = null;
  }
  cb && cb.onDeath && cb.onDeath(b, cause);
}

// ---------------- hawks ----------------
export const HAWKS = [];
export function resetHawks() { HAWKS.length = 0; }
export function spawnHawk(camX, W, rng) {
  HAWKS.push({ st: 'warn', t: 0, x: camX + W + 10, y: 8 + rng() * 30, vx: 0, vy: 0, target: null, ph: 0, side: rng() < 0.5 ? -1 : 1 });
}
export function updateHawks(dt, camX, speed, W, cb) {
  for (let i = HAWKS.length - 1; i >= 0; i--) {
    const h = HAWKS[i]; h.t += dt; h.ph += dt * (h.st === 'dive' ? 6 : 9);
    if (h.st === 'warn') {
      h.x = camX + W + 6; h.vx = speed;
      if (h.t > 1.3) { h.st = 'dive'; h.t = 0; h.target = pickStraggler(); cb.hawkScreech && cb.hawkScreech(); }
    } else if (h.st === 'dive') {
      const tg = h.target;
      if (!tg || !tg.alive) { h.target = pickStraggler(); if (!h.target) { h.st = 'leave'; continue; } }
      const T = h.target; const dx = T.x - h.x, dy = T.y - h.y, d = Math.hypot(dx, dy) || 1;
      const sp = 62 + Math.min(1, h.t / 1.2) * 30;
      h.vx += ((speed + dx / d * sp) - h.vx) * dt * 3.2; h.vy += (dy / d * sp - h.vy) * dt * 3.2;
      h.x += h.vx * dt; h.y += h.vy * dt;
      if (d < 14 && T.nb >= 8) { h.st = 'confused'; h.t = 0; cb.hawkDeterred && cb.hawkDeterred(h); continue; }
      if (d < 2.4) { kill(T, 'hawk', cb); h.st = 'leave'; h.t = 0; h.caught = true; continue; }
      if (h.t > 4) { h.st = 'leave'; h.t = 0; }
    } else { // confused / leave: veer up and away
      h.vy += (-50 - h.vy) * dt * 2; h.vx += (speed + (h.st === 'confused' ? 30 : -10) - h.vx) * dt * 2;
      h.x += h.vx * dt; h.y += h.vy * dt;
      if (h.y < -20 || h.x < camX - 30 || h.x > camX + W + 40) HAWKS.splice(i, 1);
    }
  }
}
function pickStraggler() {
  let best = null, bs = 1e9;
  for (const b of F.birds) { if (!b.alive) continue; const sc = b.nb * 10 - Math.abs(b.y - F.cy) * 0.6 - (b.isLead ? -50 : 0); if (sc < bs) { bs = sc; best = b; } }
  return best;
}
