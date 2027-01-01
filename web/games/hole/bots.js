// Bot brains: pick juicy targets, chase smaller holes, flee bigger ones, and get out before the tide comes in.
import { CITY, HOLE } from './config.js';
import { holes, RULES } from './holes.js';
import { gridQuery } from './objects.js';
import { rand, range } from './rng.js';
import { nearestBoost } from './boost.js';
import { city } from './city.js';
import { TD, dryHalf, ringOf, waterEta } from './tide.js';

const _q = [];
/** hunt: 0..1, how keen the bot is on swallowing the player. */
export function makeBrain(skill, hunt = 0) {
  return { skill, hunt, think: rand() * 0.3, tx: 0, tz: 0, ix: 0, iz: 0, escape: false, flood: 0, dozy: false };
}

export function updateBrain(h, dt) {
  const b = h.ai; if (!b || !h.alive) return;
  b.think -= dt;
  if (b.think <= 0) {
    b.think = 0.25 + (1 - b.skill) * 0.45 + rand() * 0.15;
    decide(h, b);
  }
  const half = dryHalf(), home = Math.max(4, half - Math.min(h.r, half * 0.4) - 1.5);
  const dx = b.tx - h.x, dz = b.tz - h.z, d = Math.hypot(dx, dz);
  // flee vector recomputed each frame (cheap: few holes)
  let fx = 0, fz = 0;
  for (const o of holes) {
    if (o === h || !o.alive || o.r < h.r * RULES.eatRatio) continue;
    const ox = h.x - o.x, oz = h.z - o.z, od = Math.hypot(ox, oz), danger = o.r + 5 + h.r;
    if (od < danger * (0.8 + b.skill * 0.6)) { const w = (1 - od / (danger * 1.4)) * 2.5; fx += ox / (od || 1) * w; fz += oz / (od || 1) * w; }
  }
  let ix = d > 0.3 ? dx / d : 0, iz = d > 0.3 ? dz / d : 0;
  // the sea is coming: straight inland, whatever is on the plate
  if (b.escape) {
    const ex = Math.max(0, Math.abs(h.x) - home), ez = Math.max(0, Math.abs(h.z) - home), el = Math.hypot(ex, ez);
    if (el > 0.5) { ix = -Math.sign(h.x) * ex / el; iz = -Math.sign(h.z) * ez / el; fx *= 0.4; fz *= 0.4; } else b.escape = false;
  }
  ix += fx; iz += fz;
  // running away must not end in the water
  if (!b.escape && TD.on && (fx || fz)) { if (Math.abs(h.x) > home && ix * h.x > 0) ix = -Math.sign(h.x) * 0.3; if (Math.abs(h.z) > home && iz * h.z > 0) iz = -Math.sign(h.z) * 0.3; }
  const il = Math.hypot(ix, iz);
  if (il > 1e-3) { ix /= il; iz /= il; }
  const sp = d < h.r * 0.3 && !fx && !fz && !b.escape ? 0.35 : (0.82 + b.skill * 0.18);
  b.ix += (ix * sp - b.ix) * Math.min(1, dt * 6); b.iz += (iz * sp - b.iz) * Math.min(1, dt * 6);
  h.input.x = b.ix; h.input.z = b.iz;
}

/** Time to leave? Clumsy rivals sometimes do not notice until their feet are wet. */
function mustLeave(h, b, half) {
  if (b.flood !== TD.next) { b.flood = TD.next; b.dozy = rand() > 0.5 + b.skill * 0.7; }
  const m = ringOf(h.x, h.z); if (m <= half) return false;
  if (b.dozy) return m > TD.line + 2;
  const speed = HOLE.SPEED_BASE + HOLE.SPEED_PER_R * h.r;
  return waterEta(m) < (m - half) / speed + 1 + h.r * 0.1;
}

function decide(h, b) {
  const half = dryHalf();
  if (TD.on && mustLeave(h, b, half)) { b.escape = true; return; }
  // 1) chase a smaller hole nearby
  let prey = null, preyD = 1e9;
  const reach = TD.standing ? 14 + h.r * 2.6 : 8 + h.r * 1.6 * b.skill;
  for (const o of holes) {
    if (o === h || !o.alive || o.invuln > 0 || h.r <= o.r * RULES.eatRatio * 1.03) continue;
    const d = Math.hypot(o.x - h.x, o.z - h.z);
    const far = o.isPlayer ? reach * (0.55 + b.hunt * 1.1) : reach;
    if (d < far && d < preyD && ringOf(o.x, o.z) < half + 3) { preyD = d; prey = o; }
  }
  if (prey && rand() < (prey.isPlayer ? 0.2 + b.hunt * 0.75 : 0.3 + b.skill * 0.4)) { b.tx = prey.x + prey.vx * 0.4; b.tz = prey.z + prey.vz * 0.4; return; }
  // a lightning pad close by is worth a small detour
  if (h.boostT <= 0 && rand() < 0.2 + b.skill * 0.25) { const p = nearestBoost(h.x, h.z, 15 + h.r); if (p) { b.tx = p.x; b.tz = p.z; return; } }
  // Last Bite: when few buildings are left, everybody heads for the nearest one that fits
  if (RULES.bite && rand() < 0.45 + b.skill * 0.45) {
    let t = null, td = 60, left = 0;
    for (const o of city.buildings) { if (o.state !== 0) continue; left++; const d = Math.hypot(o.x - h.x, o.z - h.z); if (o.size < h.r * HOLE.FIT && d < td && ringOf(o.x, o.z) <= half) { td = d; t = o; } }
    if (t && left < 45) { b.tx = t.x; b.tz = t.z; return; }
  }
  // 2) best food cluster within reach
  const R = 12 + h.r * 3.2;
  gridQuery(h.x, h.z, R, _q);
  const fit = h.r * HOLE.FIT, lim = CITY.HALF - h.r * 0.85 - 0.3;
  let best = null, bestS = 0;
  for (let i = 0; i < _q.length; i++) {
    const o = _q[i]; if (o.state !== 0 || o.size >= fit) continue;
    const d = Math.hypot(o.x - h.x, o.z - h.z);
    if (d > R) continue;
    if (!b.dozy && ringOf(o.x, o.z) > half && waterEta(ringOf(o.x, o.z)) < d / 8 + 2.5) continue;
    // the very edge of the platform: some things cannot be reached from any place where the hole fits
    const cx = Math.max(0, Math.abs(o.x) - lim), cz = Math.max(0, Math.abs(o.z) - lim);
    if ((cx || cz) && Math.hypot(cx, cz) > Math.max(h.r * 0.5, h.r - o.size * 0.3) - 0.05) continue;
    // prefer valuable, near objects slightly ahead of current heading
    const ahead = (h.vx * (o.x - h.x) + h.vz * (o.z - h.z)) / ((d || 1) * (Math.hypot(h.vx, h.vz) || 1));
    let s = (o.value + 0.6) / Math.pow(d + 3, 1.25) * (1 + ahead * 0.35) * (0.75 + rand() * 0.5 * (1.4 - b.skill));
    if (o.drive) s *= 0.55;
    if (s > bestS) { bestS = s; best = o; }
  }
  if (best) {
    b.tx = best.x; b.tz = best.z;
    if (best.drive) { const lead = Math.min(1.2, Math.hypot(best.x - h.x, best.z - h.z) / 8); b.tx += Math.sin(best.yaw) * best.drive.cur * lead; b.tz += Math.cos(best.yaw) * best.drive.cur * lead; }
    return;
  }
  // 3) nothing here: wander across the dry part of the city
  const w = Math.min(CITY.SPAN * 0.4, half * 0.8);
  b.tx = range(-w, w); b.tz = range(-w, w);
}
