// Fighting on the move: a wind-up everyone can see, a short moment in which it lands, and a rest. No drawing in here.
// Fair by rule: a staggered rider gets a moment in which nothing can stagger them again, and only one rival at a time may go for the same rider.
import { clamp, rand } from './rng.js';

/** reach: sideways metres; wind / slow: wind-up of the player / of a rival; rest: until the next move; push: how hard it shoves */
export const MOVES = {
  punch: { reach: 1.3, wind: 0.15, slow: 0.38, hit: 0.1, rest: 0.22, dmg: 27, push: 2 },
  kick: { reach: 1.85, wind: 0.2, slow: 0.46, hit: 0.12, rest: 0.32, dmg: 33, push: 4.2 },
  swing: { reach: 2.1, wind: 0.24, slow: 0.52, hit: 0.12, rest: 0.36, dmg: 0, push: 3 },
  grab: { reach: 2, wind: 0.08, slow: 0.4, hit: 0.1, rest: 0.2, dmg: 8, push: 2 },
};
export const WEAPONS = { baguette: { name: 'Baguette', dmg: 48, uses: 5 }, pan: { name: 'Frying pan', dmg: 60, uses: 4 }, plunger: { name: 'Plunger', dmg: 44, uses: 6 } };
const LONG = 2.1, STUN = 0.42, SAFE = 1.05;

export const fresh = (r) => { r.st = 100; r.calm = 0; r.act = null; r.stun = 0; r.safe = 0; r.shove = 0; r.weapon = null; r.foe = null; r.foeT = 0; r.hitCool = 1.5; r.sideHit = 1; };
const down = (r) => r.out || r.crashT > 0 || r.finished || r.dnf;
/** the nearest rider within reach, and on which side (1 = right) */
export function nearest(all, r, reach = 2.1) {
  let best = null, m = 9; for (const o of all) { if (o === r || down(o) || o.ghostT > 0) continue; const ds = Math.abs(o.s - r.s), du = Math.abs(o.u - r.u); if (ds > LONG || du > reach || Math.abs(o.y - r.y) > 1.3) continue; const d = ds * 0.6 + du; if (d < m) { m = d; best = o; } }
  return best;
}
/** what the hit button would do right now */
export function would(all, r) {
  const o = nearest(all, r); if (!o) return r.weapon ? 'swing' : 'punch';
  if (!r.weapon && o.weapon && o.act?.phase === 'wind') return 'grab'; return r.weapon ? 'swing' : Math.abs(o.u - r.u) > MOVES.punch.reach - 0.12 ? 'kick' : 'punch';
}
export function strike(all, r, race) {
  if (r.act || r.stun > 0 || down(r) || !race.go) return false;
  const o = nearest(all, r), kind = would(all, r), side = o ? Math.sign(o.u - r.u) || 1 : Math.abs(r.steerIn) > 0.2 ? Math.sign(r.steerIn) : r.sideHit; r.sideHit = side;
  r.act = { kind, side, t: 0, phase: 'wind', on: o, wind: r.isPlayer ? MOVES[kind].wind : MOVES[kind].slow };
  race.on('swing', { kind, side, at: o }, r); return true;
}

function land(all, r, race) {
  const a = r.act, m = MOVES[a.kind], o = all.filter((q) => q !== r && !down(q) && q.ghostT <= 0 && Math.abs(q.s - r.s) < LONG && (q.u - r.u) * a.side > 0.05 && (q.u - r.u) * a.side < m.reach + 0.2 && Math.abs(q.y - r.y) < 1.3).sort((x, y) => Math.abs(x.s - r.s) + Math.abs(x.u - r.u) - Math.abs(y.s - r.s) - Math.abs(y.u - r.u))[0];
  if (!o) return; a.done = true;
  if (a.kind === 'grab') { if (!o.weapon) return; r.weapon = o.weapon; o.weapon = null; race.on('grab', { id: r.weapon.id, from: o }, r); }
  const armed = a.kind === 'swing' && r.weapon ? WEAPONS[r.weapon.id] : null, soft = o.safe > 0 ? 0.7 : 1, level = r.isPlayer ? 1 + (r.up.fist || 0) * 0.15 : 0.62 + race.level * 0.055; let dmg = (armed ? armed.dmg : m.dmg || 15) * soft * level;
  if (o.act?.phase === 'wind' && soft === 1) { o.act = null; dmg *= 1.25; }   // caught while winding up
  o.st -= dmg; o.calm = 0; o.shove = clamp(o.shove + a.side * m.push * soft, -6, 6); if (soft === 1) { o.stun = STUN; o.safe = STUN + SAFE; o.act = null; }
  race.on('hit', { by: r, kind: a.kind, side: a.side, soft: soft < 1, weapon: armed ? r.weapon.id : '' }, o); angry(o, r, all, race);
  if (armed && --r.weapon.uses <= 0) { race.on('broke', { id: r.weapon.id }, r); r.weapon = null; }
  if (o.st <= 0) { const w = o.weapon; o.weapon = null; if (w && !r.weapon) { r.weapon = w; race.on('grab', { id: w.id, from: o }, r); } o.crash('ko'); race.on('ko', { by: r, name: o.name }, o); if (r === o.foe) o.foeT += 6; }
}
/** who takes offence, and for how long */
export function angry(o, by, all, race) {
  if (o.isPlayer || o === by || o.cop) return; const t = o.char.temper; if (!by.isPlayer && rand() < 0.6) return; const hold = t === 'racer' ? (rand() < 0.4 ? 3 : 0) : t === 'grudge' ? 22 : 11; if (hold > (o.foe === by ? o.foeT : 0)) { o.foe = by; o.foeT = hold; o.hitCool = Math.min(o.hitCool, 0.45); }
  if (t === 'gang') for (const q of all) if (q !== o && q.char?.temper === 'gang' && !down(q) && Math.abs(q.s - o.s) < 60) { if (q.foe !== by) race.on('gang', { name: q.name }, q); q.foe = by; q.foeT = 9; }
}
export function stepFight(all, race, dt) {
  race.turn = Math.max(0, (race.turn || 0) - dt);
  for (const r of all) {
    if (r.out) continue; r.stun = Math.max(0, r.stun - dt); r.safe = Math.max(0, r.safe - dt); r.shove *= Math.exp(-dt * 4.5); r.hitCool -= dt; if ((r.foeT -= dt) <= 0) r.foe = null;
    if (down(r)) { r.act = null; continue; } r.calm += dt; if (r.calm > 2.5) r.st = Math.min(100, r.st + 6 * dt);
    const a = r.act; if (a) { a.t += dt; const m = MOVES[a.kind]; if (a.phase === 'wind' && a.t >= a.wind) { a.phase = 'hit'; a.t = 0; } if (a.phase === 'hit') { if (!a.done) land(all, r, race); if (a.t >= m.hit) { a.phase = 'rest'; a.t = 0; } } else if (a.phase === 'rest' && a.t >= m.rest) r.act = null; }
    if (r.isPlayer || r.cop || !race.go || race.over) continue;
    // a hothead looks for trouble by itself; the others only answer
    if (!r.foe && r.char.temper === 'hothead' && rand() < dt * 0.35) { const at = (q, d) => !down(q) && Math.abs(q.s - r.s) < d, p = race.player, o = at(p, 16) ? p : rand() < 0.12 ? all.find((q) => q !== r && !q.cop && at(q, 5)) : null; if (o) { r.foe = o; r.foeT = 7; } }
    if (r.foe && down(r.foe)) { r.foe = null; continue; }
    const o = r.foe; if (!o || r.act || r.stun > 0 || r.hitCool > 0 || r.air || (o.isPlayer && (race.turn > 0 || o.stun > 0))) continue;
    const ds = Math.abs(o.s - r.s), du = Math.abs(o.u - r.u); if (ds < 1.6 && du > 0.3 && du < (r.weapon ? 1.95 : 1.7)) { strike(all, r, race); r.hitCool = 1.2 + rand() * 1.2 + (10 - race.level) * 0.3; if (o.isPlayer) race.turn = 1.15 + (10 - race.level) * 0.12; }
  }
}
