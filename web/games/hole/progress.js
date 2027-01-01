// What carries over from one round to the next: coins, player level, league and the three jobs of the day.
import { LEAGUES, LEAGUE_NEED } from './config.js';
import { store } from './store.js';

// ---- payout: 80-250 coins for a two-minute round, in proportion for the other lengths
const RANK = [85, 62, 46, 34, 24, 16, 8, 0];
const LENGTH = { 60: 0.55, 90: 0.78, 120: 1, 180: 1.4 };
export function roundCoins({ rank, score, eaten, great, duration, league }) {
  if (eaten < 10) return 10;   // parked holes do not earn a living
  const full = 80 + RANK[Math.min(7, rank - 1)] + Math.min(45, score / 260) + great * 12 + league * 3;
  return Math.round(Math.min(250, full) * (LENGTH[duration] || 1));
}

// ---- player level
export const xpNeed = lv => 200 + lv * 60;
export const LEVEL_COINS = 25;
export function addXp(xp) { // returns the number of levels gained
  let { lv, xp: have } = store.player; have += xp; let up = 0;
  while (have >= xpNeed(lv)) { have -= xpNeed(lv); lv++; up++; }
  store.player = { lv, xp: have }; return up;
}

// ---- leagues
export function leagueIndex() { const l = store.league; return Math.max(0, Math.min(LEAGUES.length - 1, l.lv | 0)); }
export function leagueResult(rank) { // returns { from, to, pts, gain }
  const l = store.league, from = leagueIndex(), gain = [3, 2, 1, 0, 0, -1, -1, -1][rank - 1] ?? 0;
  let lv = from, pts = (l.pts | 0) + gain;
  if (pts >= LEAGUE_NEED) { if (lv < LEAGUES.length - 1) { lv++; pts = 1; } else pts = LEAGUE_NEED; }
  else if (pts < 0) { if (lv > 0) { lv--; pts = LEAGUE_NEED - 3; } else pts = 0; }
  store.league = { lv, pts }; return { from, to: lv, pts, gain };
}

// ---- jobs of the day: the same three for everybody on the same date
const JOBS = [
  { stat: 'people', n: 80, text: 'Swallow 80 people' }, { stat: 'cars', n: 60, text: 'Swallow 60 vehicles' }, { stat: 'trees', n: 90, text: 'Swallow 90 trees and bushes' },
  { stat: 'buildings', n: 40, text: 'Swallow 40 buildings' }, { stat: 'great', n: 2, text: 'Swallow 2 great pieces' }, { stat: 'pads', n: 12, text: 'Ride 12 lightning pads' },
  { stat: 'holes', n: 5, text: 'Swallow 5 rival holes' }, { stat: 'podium', n: 2, text: 'Finish on the podium twice' }, { stat: 'dry', n: 3, text: 'Keep dry for 3 rounds' },
  { stat: 'size', n: 16, max: true, text: 'Grow to size 16' }, { stat: 'sites', n: 40, text: 'Swallow 40 building-site things' }, { stat: 'rounds', n: 4, text: 'Play 4 rounds' },
];
const PAY = [40, 50, 60];
const today = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
function dailyState() {
  let d = store.daily; const day = today();
  if (!d || d.day !== day || !Array.isArray(d.p)) d = { day, p: [0, 0, 0], done: [0, 0, 0] };
  return d;
}
export function jobs() {
  const d = dailyState(); let s = d.day * 7919 % 233280; const left = JOBS.slice(), out = [];
  for (let k = 0; k < 3; k++) { s = (s * 9301 + 49297) % 233280; const j = left.splice(Math.floor(s / 233280 * left.length), 1)[0]; out.push({ ...j, pay: PAY[k], have: Math.min(j.n, d.p[k]), done: !!d.done[k] }); }
  return out;
}
/** Adds the numbers of one round; returns the jobs that were finished with it. */
export function reportJobs(stats) {
  const d = dailyState(), list = jobs(), won = [];
  list.forEach((j, k) => {
    if (d.done[k]) return;
    const v = stats[j.stat] || 0; d.p[k] = j.max ? Math.max(d.p[k], v) : d.p[k] + v;
    if (d.p[k] >= j.n) { d.done[k] = 1; won.push(j); }
  });
  store.daily = d; return won;
}
