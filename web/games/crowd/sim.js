// Crowd simulation: agents (SoA), teams, spatial hash, flocking/packing, recruitment, absorption, elimination.
import * as THREE from 'three';
import { GRID, SIM, HIGH_GROUND } from './config.js';
import { hAt, BLOCKED, W, HF_N, HF, makeField, computeField, fieldDir } from './world.js';
import { rand, range, irange } from './rng.js';

const N = SIM.MAX;
export const A = {
  n: N,
  x: new Float32Array(N), z: new Float32Array(N), y: new Float32Array(N),
  vx: new Float32Array(N), vz: new Float32Array(N),
  team: new Int16Array(N).fill(-2),      // -2 free slot, -1 neutral, >=0 team id
  leader: new Uint8Array(N),
  phase: new Float32Array(N), yaw: new Float32Array(N), run: new Float32Array(N),
  hop: new Float32Array(N), flash: new Float32Array(N), fade: new Float32Array(N),
  wang: new Float32Array(N), wt: new Float32Array(N), idle: new Uint8Array(N),
  ct: new Float32Array(N), tch: new Uint8Array(N), ctT: new Int16Array(N).fill(-1),
  pend: new Int16Array(N).fill(-1), pendAt: new Float32Array(N),
  sx: new Float32Array(N), sz: new Float32Array(N),
  tone: new Float32Array(N),                           // 0..1, fixed per person: shade and height
  cool: new Float32Array(N),                           // scattered people cannot be recruited before this time
  px: new Float32Array(N), pz: new Float32Array(N),   // push from vehicles, applied in the next move
  hx: new Float32Array(N), hz: new Float32Array(N),   // where a neutral's group hangs out
};
export const teams = [];
export const S = { time: 0, neutral: 0, active: 0, events: [], fieldRR: 0, neutralTarget: SIM.NEUTRAL0, respawnAcc: 0, groupN: 7, frozen: false };

export function crowdRadius(count) { return 0.36 * Math.sqrt(Math.max(1, count)) + 0.6; }

// strength in a fight (and how threatening a mob looks to the brains)
export function power(t) { return t.count * (t.horn > 0 ? 1.6 : 1) * (t.high ? HIGH_GROUND : 1); }

// ---------- setup ----------
export function resetSim() {
  A.team.fill(-2); A.leader.fill(0); A.pend.fill(-1); A.ctT.fill(-1); A.ct.fill(0); A.hop.fill(0); A.cool.fill(0); A.px.fill(0); A.pz.fill(0); A.flash.fill(0); A.fade.fill(0);
  teams.length = 0; S.time = 0; S.events.length = 0; S.neutral = 0; S.respawnAcc = 0; S.groupN = 7; S.fieldRR = 0; slotHint = 0; tick = 0;
  A.pendAt.fill(0); A.tch.fill(0); cellStart.fill(0);      // nothing of the previous round may leak into this one
}
let slotHint = 0;
function allocSlot() {
  for (let k = 0; k < N; k++) { const i = (slotHint + k) % N; if (A.team[i] === -2) { slotHint = i + 1; return i; } }
  return -1;
}
export function addTeam(o) {
  const id = teams.length;
  const i = allocSlot(); if (i < 0) return null;
  const t = { id, name: o.name, hex: o.color, color: new THREE.Color(o.color), isPlayer: !!o.isPlayer, leader: i, count: 1, alive: true, elimT: 0, killedBy: -1, kills: 0, recruits: 0, absorbed: 0, maxCount: 1,
    field: makeField(), fieldT: -9, vx: 0, vz: 0, inX: 0, inZ: 0, hat: o.hat || 'none', ai: null, bubble: 0, rank: 0, speed: 1, powers: 0, lost: 0, whistle: 0, shoes: 0, horn: 0, high: false, rush: false, pow: 1,
    foe: -1, foeT: -9, fightT: -9, fightX: 0, fightZ: 0 };
  teams.push(t);
  placeAgent(i, o.x, o.z); A.team[i] = id; A.leader[i] = 1; A.fade[i] = 0;
  return t;
}
function placeAgent(i, x, z) {
  A.x[i] = x; A.z[i] = z; A.y[i] = Math.max(0, hAt(x, z)); A.vx[i] = 0; A.vz[i] = 0;
  A.phase[i] = rand() * 6.28; A.yaw[i] = rand() * 6.28 - 3.14; A.run[i] = 0; A.hop[i] = 0; A.flash[i] = 0;
  A.wang[i] = rand() * 6.28; A.tone[i] = A.wang[i] / 6.28; A.wt[i] = range(0.5, 4); A.idle[i] = rand() < 0.25 ? 1 : 0; A.ct[i] = 0; A.ctT[i] = -1; A.pend[i] = -1; A.leader[i] = 0; A.cool[i] = 0;
}
// Ground the player can currently see, derived from the simulation (not the camera) so a seed replays the same anywhere.
function inPlayerView(x, z) {
  const t = teams[0]; if (!t || !t.isPlayer || !t.alive) return false;
  const w = 24 + crowdRadius(t.count) * 2.9;
  return Math.abs(x - A.x[t.leader]) < w * 0.6 && Math.abs(z - A.z[t.leader]) < w * 1.5;
}
function nearAnyCrowd(x, z) {
  for (const t of teams) { if (!t.alive) continue; const r = crowdRadius(t.count) + 6; if ((A.x[t.leader] - x) ** 2 + (A.z[t.leader] - z) ** 2 < r * r) return true; }
  return false;
}
export const cellPos = [0, 0]; const _c = cellPos;
// random spot on a walkable cell, optionally out of everybody's sight
export function pickCell(hidden) {
  const cells = W.spawnCells; if (!cells.length) return false;
  for (let tries = 0; tries < 12; tries++) {
    const k = cells[(rand() * cells.length) | 0];
    _c[0] = -GRID.HALF + ((k % HF_N) + 0.5) * 0.5; _c[1] = -GRID.HALF + (((k / HF_N) | 0) + 0.5) * 0.5;
    if (!hidden || !(nearAnyCrowd(_c[0], _c[1]) || inPlayerView(_c[0], _c[1]))) return true;
  }
  return false;
}
// a loose group of n neutrals around (x,z), all on the same level; returns how many found room
function spawnGroup(x, z, n, fadeIn) {
  const h0 = hAt(x, z), r = 0.55 * Math.sqrt(n) + 0.5; let made = 0;
  for (let k = 0; k < n * 2 && made < n; k++) {
    const a = rand() * 6.283, d = Math.sqrt(rand()) * r, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d;
    if (Math.abs(hAt(px, pz) - h0) > 0.6) continue;
    const i = allocSlot(); if (i < 0) return made;
    placeAgent(i, px, pz); A.team[i] = -1; A.fade[i] = fadeIn ? 1 : 0; A.hx[i] = x; A.hz[i] = z; S.neutral++; made++;
  }
  return made;
}
export function spawnNeutrals(n) {
  // everybody starts within a short run of somebody to recruit
  for (const t of teams) for (let g = 0; g < SIM.START_GROUPS; g++) for (let tries = 0; tries < 10; tries++) {
    const a = rand() * 6.283, d = range(7, 13), x = A.x[t.leader] + Math.cos(a) * d, z = A.z[t.leader] + Math.sin(a) * d;
    if (hAt(x, z) < 1 && spawnGroup(x, z, 7, false)) break;
  }
  for (let guard = 0; S.neutral < n && guard < n; guard++) if (pickCell(false)) spawnGroup(_c[0], _c[1], Math.min(n - S.neutral, irange(SIM.GROUP[0], SIM.GROUP[1])), false);
}
// give a team followers immediately (used for warp/menus)
export function seedFollowers(t, n) {
  const L = t.leader;
  for (let k = 0; k < n; k++) {
    const i = allocSlot(); if (i < 0) return;
    const a = rand() * 6.28, r = Math.sqrt(rand()) * crowdRadius(t.count + n);
    let x = A.x[L] + Math.cos(a) * r, z = A.z[L] + Math.sin(a) * r;
    if (hAt(x, z) >= BLOCKED) { x = A.x[L] + range(-0.5, 0.5); z = A.z[L] + range(-0.5, 0.5); }
    placeAgent(i, x, z); A.team[i] = t.id; t.count++;
  }
  t.maxCount = Math.max(t.maxCount, t.count);
}

// ---------- spatial hash ----------
const CS = 1.0, GN = Math.ceil(GRID.SPAN / CS) + 2, G0 = -GRID.HALF - CS;
const cellStart = new Int32Array(GN * GN + 1), cellItems = new Int32Array(N), cellOf = new Int32Array(N);
function buildHash() {
  cellStart.fill(0);
  for (let i = 0; i < N; i++) {
    if (A.team[i] === -2) { cellOf[i] = -1; continue; }
    let cx = ((A.x[i] - G0) / CS) | 0, cz = ((A.z[i] - G0) / CS) | 0;
    cx = cx < 0 ? 0 : cx >= GN ? GN - 1 : cx; cz = cz < 0 ? 0 : cz >= GN ? GN - 1 : cz;
    const c = cz * GN + cx; cellOf[i] = c; cellStart[c + 1]++;
  }
  for (let c = 0; c < GN * GN; c++) cellStart[c + 1] += cellStart[c];
  const fill = cellFill; fill.set(cellStart.subarray(0, GN * GN));
  for (let i = 0; i < N; i++) { const c = cellOf[i]; if (c >= 0) cellItems[fill[c]++] = i; }
}
const cellFill = new Int32Array(GN * GN);
// query helper: iterate agents near (x,z) within radius r -> callback(i, d2)
export function forNear(x, z, r, cb) {
  const c0 = Math.max(0, ((x - r - G0) / CS) | 0), c1 = Math.min(GN - 1, ((x + r - G0) / CS) | 0);
  const r0 = Math.max(0, ((z - r - G0) / CS) | 0), r1 = Math.min(GN - 1, ((z + r - G0) / CS) | 0);
  for (let cz = r0; cz <= r1; cz++) for (let cx = c0; cx <= c1; cx++) {
    const c = cz * GN + cx; for (let k = cellStart[c]; k < cellStart[c + 1]; k++) { const i = cellItems[k]; const d2 = (A.x[i] - x) ** 2 + (A.z[i] - z) ** 2; if (d2 < r * r) cb(i, d2); }
  }
}

// closest neutral to (x,z), searched in growing squares; -1 if none within r
export function nearestNeutral(x, z, r) {
  const cx0 = ((x - G0) / CS) | 0, cz0 = ((z - G0) / CS) | 0, R = Math.ceil(r / CS); let best = -1, bd = r * r;
  for (let q = 0; q <= R; q++) {
    if (best >= 0 && (q - 1) * CS > Math.sqrt(bd)) break;
    for (let dz = -q; dz <= q; dz++) for (let dx = -q; dx <= q; dx += (dz === -q || dz === q) ? 1 : 2 * q || 1) {
      const cx = cx0 + dx, cz = cz0 + dz; if (cx < 0 || cz < 0 || cx >= GN || cz >= GN) continue;
      const c = cz * GN + cx;
      for (let k = cellStart[c]; k < cellStart[c + 1]; k++) { const i = cellItems[k]; if (A.team[i] !== -1) continue; const d = (A.x[i] - x) ** 2 + (A.z[i] - z) ** 2; if (d < bd) { bd = d; best = i; } }
    }
  }
  return best;
}

// ---------- conversion ----------
function convert(i, T, cause) {
  const old = A.team[i];
  if (old === T) return;
  if (old >= 0) { teams[old].count--; } else if (old === -1) S.neutral--;
  A.team[i] = T; A.pend[i] = -1; A.ct[i] = 0; A.ctT[i] = -1;
  const t = teams[T]; t.count++; if (t.count > t.maxCount) t.maxCount = t.count;
  if (old === -1) t.recruits++; else t.absorbed++;
  A.flash[i] = 1; A.hop[i] = 1;
  S.events.push({ type: 'join', i, team: T, from: old, x: A.x[i], z: A.z[i], y: A.y[i] });
}
// knock somebody out of their team: they stumble away and can be picked up again a moment later
export function scatter(i, kx, kz) {
  const t = teams[A.team[i]]; t.count--; t.lost++;
  A.team[i] = -1; S.neutral++; A.pend[i] = -1; A.ct[i] = 0; A.ctT[i] = -1; A.cool[i] = S.time + 1.3; A.hop[i] = 1;
  A.vx[i] = kx; A.vz[i] = kz; A.wang[i] = Math.atan2(kz, kx); A.idle[i] = 0; A.wt[i] = 1.5; A.hx[i] = A.x[i]; A.hz[i] = A.z[i];
}
// a mob breaks up and everybody in it becomes a passer-by again
export function disband(T) {
  const t = teams[T]; if (!t.alive) return; const x = A.x[t.leader], z = A.z[t.leader];
  t.alive = false; t.elimT = S.time; A.leader[t.leader] = 0;
  for (let i = 0; i < N; i++) if (A.team[i] === T) { const a = rand() * 6.283; scatter(i, Math.cos(a) * 5, Math.sin(a) * 5); A.cool[i] = S.time + 0.5 + rand() * 1.5; }
  t.count = 0;
  S.events.push({ type: 'cut', team: T, x, z });
}
function eliminate(T, by) {
  const t = teams[T]; if (!t.alive) return;
  t.alive = false; t.elimT = S.time; t.killedBy = by; teams[by].kills++;
  const L = t.leader; const lx = A.x[L], lz = A.z[L];
  A.leader[L] = 0;
  convert(L, by, 'leader');
  // cascade: remaining followers flip outward from the fallen leader
  for (let i = 0; i < N; i++) if (A.team[i] === T) { const d = Math.hypot(A.x[i] - lx, A.z[i] - lz); A.pend[i] = by; A.pendAt[i] = S.time + 0.15 + d / 22 + rand() * 0.15; }
  S.events.push({ type: 'elim', team: T, by, x: lx, z: lz });
}

// ---------- step ----------
// Fights. Members in contact with the enemy fill up at a rate set by the balance of strength (enemy / own): a mob twice
// as strong flips people almost on touch, an even fight grinds on both sides, and a clearly weaker mob cannot hurt.
const MT = 16, flip = new Float32Array(MT * MT), fall = new Float32Array(MT * MT);
const flipRate = r => r < 0.9 ? 0 : 1 / Math.max(SIM.ABSORB_T, 1.1 * Math.pow(r, -3.2));
const fallRate = r => r < 1.03 ? 0 : 1 / Math.max(0.3, 2.1 * Math.pow(r, -1.5));     // the leader: 1-2 s to get away
function prepareTeams() {
  for (const T of teams) {
    const L = T.leader; T.high = W.city !== null && W.city.rule === 'hills' && A.y[L] > 1.2; T.pow = power(T); T.rush = false;
  }
  for (const a of teams) for (const b of teams) {
    if (a === b) continue; const r = b.pow / a.pow, k = a.id * MT + b.id; flip[k] = flipRate(r); fall[k] = fallRate(r);
    // running at a weaker mob gives a small burst, so a chase can actually end
    if (a.alive && b.alive && r < 0.87 && !a.rush) {
      const dx = A.x[b.leader] - A.x[a.leader], dz = A.z[b.leader] - A.z[a.leader], d = Math.hypot(dx, dz);
      if (d - crowdRadius(a.count) - crowdRadius(b.count) < 12 && dx * a.inX + dz * a.inZ > d * 0.6) a.rush = true;
    }
  }
}
function fight(i, j, ti, tj) {
  const Ti = teams[ti], Tj = teams[tj];
  if (S.time - Ti.fightT > 2.5 || S.time - Tj.fightT > 2.5) S.events.push({ type: 'clash', a: ti, b: tj, x: A.x[i], z: A.z[i], y: A.y[i] });
  // in a three-way fight stay with the same opponent, so the tug-of-war bar does not flicker
  if (Ti.foe === tj || S.time - Ti.foeT > 0.4) { Ti.foe = tj; Ti.foeT = S.time; }
  if (Tj.foe === ti || S.time - Tj.foeT > 0.4) { Tj.foe = ti; Tj.foeT = S.time; }
  Ti.fightT = Tj.fightT = S.time; Ti.fightX = Tj.fightX = A.x[i]; Ti.fightZ = Tj.fightZ = A.z[i];
  hurt(i, ti, tj); hurt(j, tj, ti);
}
function hurt(i, own, foe) {
  const rate = (A.leader[i] ? fall : flip)[own * MT + foe]; if (rate === 0 || A.tch[i]) return;
  A.ct[i] += stepDt * rate; A.tch[i] = 1; A.ctT[i] = foe;
}
let stepDt = 1 / 60, tick = 0;
function wave(T) {
  const L = T.leader, x = A.x[L], z = A.z[L], r = T.whistle > 0 ? 3.4 : SIM.LEADER_RECRUIT;
  const c0 = Math.max(0, ((x - r - G0) / CS) | 0), c1 = Math.min(GN - 1, ((x + r - G0) / CS) | 0);
  const r0 = Math.max(0, ((z - r - G0) / CS) | 0), r1 = Math.min(GN - 1, ((z + r - G0) / CS) | 0);
  for (let cz = r0; cz <= r1; cz++) for (let cx = c0; cx <= c1; cx++) {
    const c = cz * GN + cx;
    for (let k = cellStart[c]; k < cellStart[c + 1]; k++) {
      const i = cellItems[k]; if (A.team[i] !== -1 || A.pend[i] >= 0 || A.cool[i] > S.time) continue;
      if ((A.x[i] - x) ** 2 + (A.z[i] - z) ** 2 > r * r || Math.abs(A.y[i] - A.y[L]) > 0.9) continue;
      A.pend[i] = T.id; A.pendAt[i] = S.time;
    }
  }
}
const _f = [0, 0], _call = [], WHISTLE2 = 20 * 20;
export function step(dt) {
  if (!(dt > 0)) return;      // a zero-length step would divide by zero below and poison every position
  S.time += dt;
  buildHash(); stepDt = dt; prepareTeams();
  const SEP = SIM.SEP, SEP2 = SEP * SEP, CON2 = SIM.CONTACT ** 2, REC2 = SIM.RECRUIT ** 2;
  A.sx.fill(0); A.sz.fill(0);
  // leaders wave in neutrals from a bit further than followers can touch
  for (const T of teams) if (T.alive) wave(T);
  // neighbour pass. Mob members look at everybody; neutrals only keep apart from each other, and a third of them per step
  tick = (tick + 1) % 3;
  for (let i = 0; i < N; i++) {
    const ti = A.team[i]; if (ti === -2 || (ti === -1 && i % 3 !== tick)) continue;
    const gain = ti === -1 ? 2.2 : 1;
    const xi = A.x[i], zi = A.z[i], yi = A.y[i];
    const c = cellOf[i]; const cx = c % GN, cz = (c / GN) | 0;
    for (let dz = -1; dz <= 1; dz++) {
      const rz = cz + dz; if (rz < 0 || rz >= GN) continue;
      for (let dx = -1; dx <= 1; dx++) {
        const rx = cx + dx; if (rx < 0 || rx >= GN) continue;
        const cc = rz * GN + rx;
        for (let k = cellStart[cc]; k < cellStart[cc + 1]; k++) {
          const j = cellItems[k], tj = A.team[j]; if (ti === -1 ? (tj !== -1 || j <= i) : (tj >= 0 && j <= i)) continue;
          const ddx = A.x[j] - xi, ddz = A.z[j] - zi; const d2 = ddx * ddx + ddz * ddz;
          if (d2 > 0.62 && d2 > REC2) continue;
          if (Math.abs(A.y[j] - yi) > 0.9) continue;     // different levels (roof vs street)
          // interactions
          if (ti !== tj) {
            if (tj === -1 && ti >= 0) { if (d2 < REC2 && A.pend[j] < 0 && teams[ti].alive && A.cool[j] <= S.time) A.pend[j] = ti, A.pendAt[j] = S.time; }
            else if (ti >= 0 && tj >= 0 && d2 < CON2) {
              const Ti = teams[ti], Tj = teams[tj];
              if (Ti.alive && Tj.alive) fight(i, j, ti, tj);
              else if (Ti.alive && !Tj.alive) { A.pend[j] = ti; A.pendAt[j] = Math.min(A.pendAt[j] || 1e9, S.time); }
              else if (!Ti.alive && Tj.alive) { A.pend[i] = tj; A.pendAt[i] = Math.min(A.pendAt[i] || 1e9, S.time); }
            }
          }
          // separation (positional): leader ignores own followers' push
          if (d2 < SEP2 && d2 > 1e-6) {
            const d = Math.sqrt(d2); const ov = (SEP - d) / d * 0.5 * gain;
            let wi = 0.5, wj = 0.5;
            if (A.leader[i] && ti === tj) { wi = 0; wj = 1; } else if (A.leader[j] && ti === tj) { wi = 1; wj = 0; }
            else if (A.leader[i]) { wi = 0.15; wj = 0.85; } else if (A.leader[j]) { wi = 0.85; wj = 0.15; }
            A.sx[i] -= ddx * ov * wi * 2; A.sz[i] -= ddz * ov * wi * 2;
            A.sx[j] += ddx * ov * wj * 2; A.sz[j] += ddz * ov * wj * 2;
          }
        }
      }
    }
  }
  // resolve absorption + pending conversions
  for (let i = 0; i < N; i++) {
    const t = A.team[i]; if (t === -2) continue;
    if (A.ctT[i] >= 0) {
      const big = A.ctT[i];
      if (A.ct[i] >= 1 && t >= 0 && teams[big].alive && teams[t].alive) {
        if (A.leader[i]) eliminate(t, big); else convert(i, big, 'absorb');
      }
      if (!A.tch[i]) { A.ct[i] = Math.max(0, A.ct[i] - dt * 2); if (A.ct[i] === 0) A.ctT[i] = -1; }
      A.tch[i] = 0;
    }
    const p = A.pend[i];
    if (p >= 0 && S.time >= A.pendAt[i]) {
      if (teams[p].alive) convert(i, p, A.team[i] === -1 ? 'recruit' : 'cascade');
      else { if (A.team[i] >= 0 && !teams[A.team[i]].alive) { teams[A.team[i]].count--; A.team[i] = -1; S.neutral++; } A.pend[i] = -1; }
    }
  }
  // flow fields: refresh one team per step (round-robin)
  if (teams.length) {
    S.fieldRR = (S.fieldRR + 1) % teams.length; const t = teams[S.fieldRR];
    if (t.alive && t.count > 3) { computeField(t.field, A.x[t.leader], A.z[t.leader], 70); t.fieldT = S.time; }
  }
  // movement
  const LS = SIM.LEADER_SPEED;
  _call.length = 0; for (const T of teams) if (T.alive && T.whistle > 0) _call.push(T);
  for (let i = 0; i < N; i++) {
    const t = A.team[i]; if (t === -2) continue;
    let dvx = 0, dvz = 0, acc = 8;
    if (A.leader[i]) {
      const T = teams[t], ls = LS * T.speed * (T.shoes > 0 ? 1.35 : T.rush ? 1.16 : 1);
      dvx = T.inX * ls; dvz = T.inZ * ls; acc = 14;
      if (S.frozen) { dvx = 0; dvz = 0; }
    } else if (t >= 0) {
      const T = teams[t]; const L = T.leader, FS = T.shoes > 0 ? SIM.FOLLOW_SPEED * 1.35 : SIM.FOLLOW_SPEED;
      const tx = A.x[L] + A.vx[L] * 0.32, tz = A.z[L] + A.vz[L] * 0.32;
      const ddx = tx - A.x[i], ddz = tz - A.z[i]; const d = Math.sqrt(ddx * ddx + ddz * ddz) + 1e-5;
      const cr = crowdRadius(T.count);
      if (d < cr + 5 || T.fieldT < 0) {
        const sp = Math.min(FS, Math.max(0, d - 0.25) * 2.6);
        dvx = ddx / d * sp; dvz = ddz / d * sp;
      } else {
        fieldDir(T.field, A.x[i], A.z[i], _f); let fx = _f[0], fz = _f[1];
        if (fx === 0 && fz === 0) { fx = ddx / d; fz = ddz / d; }
        dvx = fx * FS * 1.05; dvz = fz * FS * 1.05;
      }
      if (S.frozen) { dvx *= 0.2; dvz *= 0.2; }
    } else {
      // neutral wander
      A.wt[i] -= dt;
      if (A.wt[i] <= 0) { A.wt[i] = range(1.5, 5); A.idle[i] = rand() < 0.45 ? 1 : 0; A.wang[i] += range(-1.6, 1.6);
        // drift back to the group instead of spreading evenly over the city
        const bx = A.hx[i] - A.x[i], bz = A.hz[i] - A.z[i]; if (bx * bx + bz * bz > 9) { A.idle[i] = 0; A.wang[i] = Math.atan2(bz, bx) + range(-0.4, 0.4); } }
      if (!A.idle[i]) { dvx = Math.cos(A.wang[i]) * SIM.NEUTRAL_SPEED; dvz = Math.sin(A.wang[i]) * SIM.NEUTRAL_SPEED; }
      acc = A.cool[i] > S.time ? 1 : 3;
      // a whistle turns every head around: run to the nearest caller
      for (const T of _call) {
        const dx = A.x[T.leader] - A.x[i], dz = A.z[T.leader] - A.z[i], d2 = dx * dx + dz * dz;
        if (d2 < WHISTLE2) { const d = Math.sqrt(d2) + 1e-4; dvx = dx / d * 7; dvz = dz / d * 7; acc = 7; break; }
      }
      if (A.fade[i] > 0) A.fade[i] = Math.max(0, A.fade[i] - dt * 1.5);
    }
    const k = Math.min(1, dt * acc);
    A.vx[i] += (dvx - A.vx[i]) * k; A.vz[i] += (dvz - A.vz[i]) * k;
    // integrate with collision (separation displacement clamped)
    let sxi = A.sx[i], szi = A.sz[i]; const sl = Math.sqrt(sxi * sxi + szi * szi); if (sl > 0.25) { sxi *= 0.25 / sl; szi *= 0.25 / sl; }
    let mx = A.vx[i] * dt + sxi * 0.9 + A.px[i], mz = A.vz[i] * dt + szi * 0.9 + A.pz[i]; A.px[i] = 0; A.pz[i] = 0;
    const x0 = A.x[i], z0 = A.z[i]; const hc = hAt(x0, z0);
    let blocked = false;
    const nx = x0 + mx; if (hAt(nx, z0) - hc > SIM.STEP) { mx = 0; A.vx[i] *= -0.1; blocked = true; }
    const nz = z0 + mz; if (hAt(x0 + mx, nz) - hc > SIM.STEP) { mz = 0; A.vz[i] *= -0.1; blocked = true; }
    if (blocked && t === -1) A.wang[i] += Math.PI * (0.6 + rand() * 0.8);
    A.x[i] = x0 + mx; A.z[i] = z0 + mz;
    // height: climb instantly, fall with gravity-ish ease
    const hg = hAt(A.x[i], A.z[i]); const hy = hg >= BLOCKED ? A.y[i] : hg;
    if (hy > A.y[i]) A.y[i] = hy; else A.y[i] = Math.max(hy, A.y[i] - dt * 9);
    // anim
    const sp = Math.sqrt(mx * mx + mz * mz) / dt;
    A.phase[i] += sp * dt * 3.4;
    A.run[i] += (Math.min(1, sp / 6.5) - A.run[i]) * Math.min(1, dt * 8);
    if (sp > 0.3) { const ty = Math.atan2(mx, mz); let dy = ty - A.yaw[i]; if (dy > Math.PI) dy -= 2 * Math.PI; else if (dy < -Math.PI) dy += 2 * Math.PI; A.yaw[i] += dy * Math.min(1, dt * 10); if (A.yaw[i] > Math.PI) A.yaw[i] -= 2 * Math.PI; else if (A.yaw[i] < -Math.PI) A.yaw[i] += 2 * Math.PI; }
    if (A.hop[i] > 0) A.hop[i] = Math.max(0, A.hop[i] - dt * 3.2);
    if (A.flash[i] > 0) A.flash[i] = Math.max(0, A.flash[i] - dt * 3.5);
  }
  // team velocity cache for leaders
  for (const T of teams) { const L = T.leader; T.vx = A.vx[L]; T.vz = A.vz[L]; }
}

// neutral population upkeep (call ~every frame with dt)
export function upkeep(dt, roundFrac) {
  // target shrinks slowly over the round so the endgame is about crowd fights
  S.neutralTarget = Math.round(SIM.NEUTRAL0 * (1 - 0.45 * roundFrac));
  let active = 0; for (let i = 0; i < N; i++) if (A.team[i] !== -2) active++;
  S.active = active;
  if (S.neutral < S.neutralTarget && active < N - 50) {
    S.respawnAcc += dt * 14;
    if (S.respawnAcc >= S.groupN) { S.respawnAcc -= S.groupN; if (pickCell(true)) spawnGroup(_c[0], _c[1], S.groupN, true); S.groupN = irange(SIM.GROUP[0], SIM.GROUP[1]); }
  }
}
export function standings() {
  const list = teams.slice();
  list.sort((a, b) => (b.alive - a.alive) || (a.alive ? b.count - a.count : b.elimT - a.elimT));
  list.forEach((t, k) => t.rank = k + 1);
  return list;
}
