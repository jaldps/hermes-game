// Pastel Bay: cars and buses that keep driving. They scatter part of a small mob; a big one blocks the road and stops them.
import { GRID } from './config.js';
import { A, teams, S, forNear, scatter } from './sim.js';
import { rand, range, shuffle } from './rng.js';

const LANE = 1.65, EDGE = GRID.HALF + 50;
export const TR = { list: [] };
export function resetTraffic(on) {
  TR.list.length = 0; if (!on) return;
  const lines = []; for (let k = 1; k < GRID.NB; k++) lines.push([0, k], [1, k]);
  shuffle(lines);
  for (let k = 0; k < 8; k++) {
    const [axis, line] = lines[k], dir = rand() < 0.5 ? 1 : -1, bus = k % 3 === 0;
    const c = GRID.X0 + line * GRID.PITCH + GRID.ROAD / 2;
    TR.list.push({ axis, c: c + LANE * dir * (axis ? -1 : 1), dir, pos: range(-EDGE, EDGE), v: 0, vmax: bus ? 9.5 : 12.5, bus, hl: bus ? 3.3 : 2.0, hw: 1.1, blocked: 0, honk: 0, x: 0, z: 0, color: k });
  }
  for (const v of TR.list) { v.v = v.vmax; place(v); }
}
function place(v) { if (v.axis) { v.x = v.pos; v.z = v.c; } else { v.x = v.c; v.z = v.pos; } }

let cur = null, ahead = 0;
function touch(i) {
  const v = cur, along = ((v.axis ? A.x[i] : A.z[i]) - v.pos) * v.dir, side = (v.axis ? A.z[i] : A.x[i]) - v.c;
  if (A.y[i] > 1.2 || Math.abs(side) > v.hw + 0.35) return;
  if (along > v.hl && along < v.hl + 5) { if (A.team[i] >= 0) ahead++; return; }
  if (along < -v.hl - 0.3 || along > v.hl + 0.3) return;
  const s = side >= 0 ? 1 : -1, t = A.team[i];
  if (v.v > 4.5 && along > 0 && t >= 0) {
    const kick = 5 + rand() * 3, fx = v.dir * v.v * 0.5, kx = v.axis ? fx : s * kick, kz = v.axis ? s * kick : fx;
    if (A.leader[i]) { A.vx[i] = kx * 1.6; A.vz[i] = kz * 1.6; v.v *= 0.5; }
    else { scatter(i, kx, kz); v.v *= 0.87; }
    if (S.time - v.honk > 1.2) { v.honk = S.time; S.events.push({ type: 'crash', team: t, x: A.x[i], z: A.z[i], y: 0 }); }
  } else A.px[i] += s * 0.12 * (v.axis ? 0 : 1), A.pz[i] += s * 0.12 * (v.axis ? 1 : 0);   // step aside
}
export function tickTraffic(dt) {
  for (const v of TR.list) {
    ahead = 0; cur = v;
    forNear(v.x + (v.axis ? v.dir * 2.5 : 0), v.z + (v.axis ? 0 : v.dir * 2.5), v.hl + 5, touch);
    // fourteen people across the bonnet are a wall: brake
    const target = ahead >= 14 ? 0 : v.vmax; v.blocked = ahead >= 14 ? v.blocked + dt : 0;
    v.v += Math.max(-22 * dt, Math.min(5 * dt, target - v.v));
    v.pos += v.v * v.dir * dt; if (v.pos * v.dir > EDGE) v.pos = -EDGE * v.dir;
    place(v);
  }
}
