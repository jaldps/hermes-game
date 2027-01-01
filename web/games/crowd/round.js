// One round without any rendering: world, teams, neutrals, AI and clock. main.js draws it; it also runs in plain node,
// which is how the balance figures in docs/reports/crowd-critic-r1.md were measured.
import { ROUND_TIME, CITIES, BOT_NAMES, TEAM_COLORS, SIM, PRO } from './config.js';
import { seed as seedRng, shuffle } from './rng.js';
import { buildWorld, W } from './world.js';
import { teams, resetSim, addTeam, spawnNeutrals, step, upkeep } from './sim.js';
import { makeBrain, updateBrain, resetAI } from './ai.js';

export const RD = { left: ROUND_TIME, dur: ROUND_TIME, player: null, city: CITIES[0] };

// o: { city (index), seed, player: { hex, hat, bot } | null, lead: menu backdrop colour when there is no player }
export function setupRound(o) {
  const P = CITIES[o.city];
  seedRng(o.seed);
  buildWorld(P.id);
  resetSim(); resetAI();
  RD.city = P; RD.dur = ROUND_TIME; RD.left = RD.dur;
  // well separated starting corners
  const chosen = [], spots = W.leaderSpots;
  for (const s of spots) { if (chosen.every(c => Math.hypot(c[0] - s[0], c[1] - s[1]) > 60)) chosen.push(s); if (chosen.length >= P.bots + 1) break; }
  for (const s of spots) { if (chosen.length >= P.bots + 1) break; if (!chosen.includes(s)) chosen.push(s); }
  const mine = o.player ? o.player.hex : o.lead;
  const cols = shuffle(TEAM_COLORS.filter(c => c.toLowerCase() !== mine.toLowerCase()));
  const names = shuffle(BOT_NAMES.slice());
  RD.player = null;
  if (o.player) {
    RD.player = addTeam({ name: 'You', color: mine, isPlayer: true, x: chosen[0][0], z: chosen[0][1], hat: o.player.hat });
    if (o.player.bot) RD.player.ai = makeBrain(PRO, 'opportunist');
  } else cols.unshift(mine);
  const first = o.player ? 1 : 0;
  for (let k = first; k < chosen.length; k++) {
    const t = addTeam({ name: names[k], color: cols[(k - first) % cols.length], x: chosen[k][0], z: chosen[k][1] });
    t.ai = makeBrain(P.prof, P.roles[(k - first) % P.roles.length]); t.speed = P.prof.speed;
  }
  spawnNeutrals(SIM.NEUTRAL0);
  return RD;
}

// advance people and brains; the caller owns the clock (countdown, pause, results)
export function tickWorld(dt, playing) {
  for (const t of teams) {
    if (!t.alive) { t.inX = 0; t.inZ = 0; continue; }
    if (t.ai) updateBrain(t, dt);
  }
  step(dt);
  upkeep(dt, playing ? 1 - RD.left / RD.dur : 0.2);
}
