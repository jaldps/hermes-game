// Pick-ups: whistle, sneakers, megaphone. Pure rules; live.js draws them.
import { GRID, POWERS } from './config.js';
import { A, teams, S, crowdRadius, pickCell, cellPos } from './sim.js';
import { hAt } from './world.js';
import { rand, range } from './rng.js';

const KINDS = Object.keys(POWERS), LIFE = 30;
export const PU = { items: [0, 1, 2].map(() => ({ on: false, kind: 'whistle', x: 0, y: 0, z: 0, born: 0 })), next: 0, every: 1, bag: [] };
export function resetPowers(every = 1) { for (const i of PU.items) i.on = false; PU.next = 9; PU.every = every; PU.bag.length = 0; }
export function powerLeft(it) { return Math.max(0, 1 - (S.time - it.born) / LIFE); }

function spawnPower() {
  const it = PU.items.find(i => !i.on); if (!it) return;
  // within reach of the player but not at their feet, and not inside anybody's mob
  const P = teams[0], px = P.alive ? A.x[P.leader] : 0, pz = P.alive ? A.z[P.leader] : 0;
  for (let tries = 0; tries < 30; tries++) {
    if (!pickCell(false)) return;
    const x = cellPos[0], z = cellPos[1], d = Math.hypot(x - px, z - pz), y = hAt(x, z);
    if (d < 22 || d > 62 || Math.abs(x) > GRID.HALF - 8 || Math.abs(z) > GRID.HALF - 8) continue;
    // room to run around it
    if (Math.abs(hAt(x + 1.5, z) - y) > 0.5 || Math.abs(hAt(x - 1.5, z) - y) > 0.5 || Math.abs(hAt(x, z + 1.5) - y) > 0.5 || Math.abs(hAt(x, z - 1.5) - y) > 0.5) continue;
    let bad = false; for (const t of teams) if (t.alive && Math.hypot(A.x[t.leader] - x, A.z[t.leader] - z) < crowdRadius(t.count) + 8) { bad = true; break; }
    if (bad) continue;
    if (!PU.bag.length) { PU.bag.push(...KINDS); for (let i = PU.bag.length - 1; i > 0; i--) { const j = (rand() * (i + 1)) | 0, q = PU.bag[i]; PU.bag[i] = PU.bag[j]; PU.bag[j] = q; } }
    it.on = true; it.kind = PU.bag.pop(); it.x = x; it.z = z; it.y = y; it.born = S.time;
    S.events.push({ type: 'drop', kind: it.kind, x, z, y });
    return;
  }
}
export function tickPowers(dt) {
  if (S.time >= PU.next) { PU.next = S.time + range(17, 23) * PU.every; spawnPower(); }
  for (const t of teams) { t.whistle = Math.max(0, t.whistle - dt); t.shoes = Math.max(0, t.shoes - dt); t.horn = Math.max(0, t.horn - dt); }
  for (const it of PU.items) {
    if (!it.on) continue;
    if (S.time - it.born > LIFE) { it.on = false; continue; }
    for (const t of teams) {
      if (!t.alive) continue; const L = t.leader;
      if ((A.x[L] - it.x) ** 2 + (A.z[L] - it.z) ** 2 > 5.3 || Math.abs(A.y[L] - it.y) > 1.5) continue;
      it.on = false; t[it.kind] = POWERS[it.kind].time; t.powers++;
      S.events.push({ type: 'power', kind: it.kind, team: t.id, x: it.x, z: it.z, y: it.y });
      break;
    }
  }
}
