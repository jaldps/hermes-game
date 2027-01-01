// One round without any rendering: world, teams, neutrals, AI, traffic, pick-ups, clock and the rules of each mode.
// main.js draws it; it also runs in plain node, which is how the balance figures in docs/reports/crowd-critic-r1.md
// were measured.
import { CITIES, MODES, BOT_NAMES, TEAM_COLORS, SIM, PRO } from './config.js';
import { seed as seedRng, shuffle } from './rng.js';
import { buildWorld, W } from './world.js';
import { teams, S, resetSim, addTeam, seedFollowers, spawnNeutrals, step, upkeep, disband } from './sim.js';
import { makeBrain, updateBrain, resetAI } from './ai.js';
import { resetPowers, tickPowers } from './powerups.js';
import { resetTraffic, tickTraffic } from './traffic.js';

// left: seconds on the clock (time trial: seconds used). result: null while playing, then { win, died }.
export const RD = { mode: MODES[0], city: CITIES[0], challenge: null, player: null, t: 0, left: 120, dur: 120, cutAt: 0, last: null, result: null };

// o: { city (index), mode (id), challenge (see quests.js), seed, player: { hex, hat, bot } | null,
//      lead: menu backdrop colour when there is no player }
export function setupRound(o) {
  const P = CITIES[o.city], ch = o.challenge || null, mode = MODES.find(m => m.id === (ch ? ch.mode || 'classic' : o.mode)) || MODES[0];
  const rivals = mode.id === 'trial' ? 0 : ch && ch.rivals != null ? ch.rivals : P.bots;
  seedRng(o.seed);
  buildWorld(P.id);
  resetSim(); resetAI(); resetPowers(mode.id === 'trial' || (ch && ch.goal === 'power') ? 0.6 : 1); resetTraffic(P.rule === 'traffic');
  Object.assign(RD, { mode, city: P, challenge: ch, t: 0, result: null, last: null });
  RD.dur = ch ? ch.dur || (mode.id === 'last' ? lastLength(mode, rivals) : mode.dur) : mode.id === 'last' ? lastLength(mode, rivals) : mode.dur;
  RD.cutAt = mode.id === 'last' ? mode.first : 0;
  RD.left = mode.id === 'last' ? mode.first : mode.id === 'trial' ? 0 : RD.dur;
  // well separated starting corners
  const chosen = [], spots = W.leaderSpots, need = rivals + 1;
  for (const s of spots) { if (chosen.every(c => Math.hypot(c[0] - s[0], c[1] - s[1]) > 60)) chosen.push(s); if (chosen.length >= need) break; }
  for (const s of spots) { if (chosen.length >= need) break; if (!chosen.includes(s)) chosen.push(s); }
  const mine = o.player ? o.player.hex : o.lead;
  const cols = shuffle(TEAM_COLORS.filter(c => c.toLowerCase() !== mine.toLowerCase()));
  const names = shuffle(BOT_NAMES.slice());
  RD.player = null;
  if (o.player) {
    RD.player = addTeam({ name: 'You', color: mine, isPlayer: true, x: chosen[0][0], z: chosen[0][1], hat: o.player.hat });
    if (o.player.bot) RD.player.ai = makeBrain(PRO, 'opportunist');
    if (ch && ch.start) seedFollowers(RD.player, ch.start - 1);
  } else cols.unshift(mine);
  const first = o.player ? 1 : 0;
  for (let k = first; k < chosen.length; k++) {
    const t = addTeam({ name: names[k], color: cols[(k - first) % cols.length], x: chosen[k][0], z: chosen[k][1] });
    const role = ch && ch.role ? ch.role : P.roles[(k - first) % P.roles.length];
    t.ai = makeBrain(P.prof, role); t.speed = P.prof.speed;
    if (ch && ch.foes) seedFollowers(t, ch.foes - 1);
  }
  spawnNeutrals(SIM.NEUTRAL0);
  return RD;
}
const lastLength = (m, rivals) => m.first + m.cut * Math.max(0, rivals - 1);

// advance everything that moves; used on its own while counting down, on the menu and after the player fell
export function tickWorld(dt) {
  for (const t of teams) {
    if (!t.alive) { t.inX = 0; t.inZ = 0; continue; }
    if (t.ai) updateBrain(t, dt);
  }
  step(dt);
  if (!S.frozen) { tickTraffic(dt); tickPowers(dt); }
  upkeep(dt, RD.player ? Math.min(1, RD.t / RD.dur) : 0.2);
}

const aliveCount = () => { let n = 0; for (const t of teams) if (t.alive) n++; return n; };
function smallest() { let s = null; for (const t of teams) if (t.alive && (!s || t.count < s.count || (t.count === s.count && s.isPlayer))) s = t; return s; }
// what a challenge counts
export function goalValue() {
  const ch = RD.challenge, p = RD.player; if (!ch) return 0;
  return ch.goal === 'crowd' ? p.maxCount : ch.goal === 'ko' ? p.kills : ch.goal === 'recruit' ? p.recruits : ch.goal === 'steal' ? p.absorbed : ch.goal === 'power' ? p.powers : 0;
}
// one step of the actual match: returns true once it is over
export function tickRound(dt) {
  if (!(dt > 0)) return RD.result !== null;
  tickWorld(dt);
  if (RD.result) return true;
  const p = RD.player, ch = RD.challenge, m = RD.mode.id;
  RD.t += dt;
  if (m === 'trial') RD.left = RD.t;
  else if (m === 'last') {
    RD.last = smallest(); RD.left = RD.cutAt - RD.t;
    if (RD.left <= 0) { disband(RD.last.id); RD.cutAt = RD.t + RD.mode.cut; RD.left = RD.mode.cut; RD.last = smallest(); }
  } else RD.left = Math.max(0, RD.dur - RD.t);
  if (!p.alive) { RD.result = { win: false, died: true }; return true; }
  const alone = teams.length > 1 && aliveCount() === 1;
  if (ch && ch.n && goalValue() >= ch.n) RD.result = { win: true, died: false };
  else if (m === 'trial') { if (p.maxCount >= RD.mode.target) RD.result = { win: true, died: false }; else if (RD.t >= RD.dur) RD.result = { win: false, died: false }; }
  else if (alone) RD.result = { win: !ch || !ch.n, died: false };
  else if (m === 'classic' && RD.left <= 0) RD.result = { win: ch ? ch.goal === 'survive' || (ch.goal === 'rank' && place() <= ch.top) : place() === 1, died: false };
  return RD.result !== null;
}
function place() { let n = 1; for (const t of teams) if (t !== RD.player && t.alive && t.count > RD.player.count) n++; return n; }
