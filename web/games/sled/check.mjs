// Rule checks in plain node, no browser: node web/games/sled/check.mjs [tracks] [seconds] [tries per pattern]
import { Game } from './game.js';
import { Field } from './field.js';
import { Planner } from './planner.js';
import { PATTERNS, KIT, Patterns, gapAt } from './patterns.js';
import { Route } from './route.js';
import { makeRng } from './rng.js';
import { SLEDS, LANES, speedAt, WARN, DOOR_ASK, DOOR_OPEN } from './config.js';
import * as P from './progress.js';
const RUNS = +process.argv[2] || 8, SECS = +process.argv[3] || 360, DEEP = +process.argv[4] || 6; let bad = 0;
const RIDES = SLEDS.filter((s, i) => !SLEDS.slice(0, i).some((q) => q.speed === s.speed && q.grav === s.grav));      // sleds that move differently
const say = (ok, t) => { if (!ok) bad++; console.log((ok ? 'ok   ' : 'FAIL ') + t); };
const clock = (t) => `${Math.floor(t / 60)}:${String(Math.round(t % 60)).padStart(2, '0')}`;

/** Play a whole track keeping every line that touches nothing; at most one move every 0.3 s, `pad` seconds of slack. */
export function sweep(seed, secs, sled, pad) {
  const f = new Field(), g = new Game(f, () => {}); g.reset(seed, { sled }); const P = new Planner({ layer: 0.15, sub: 4, pad, rest: 1 }).begin(g); P.t.coins = []; const known = new Set(f.list); let t = 0, low = 99, doors = 0;
  while (t < secs) { t += P.layer; const v = speedAt(t) * sled.speed; g.pat.fill(P.t.z); for (const o of f.list) if (!known.has(o)) { known.add(o); P.t.list.push({ ...o }); } if (f.list.length > 400) f.list.splice(0, 200); const n = P.advance(v);
    for (const o of f.doors) if (!o.ok) { const s = (P.t.z - o.z) / v; if (s < DOOR_OPEN && s > 0.1) { const e = P.states.filter((q) => q.lane === o.lane && Math.abs(q.x - LANES[o.lane]) < 0.5).length, block = P.t.list.find((q) => q.lane === o.lane && q.z > P.t.z - v * 0.7 && q.z - q.len < P.t.z); if (block || (!e && s < DOOR_OPEN * 0.8)) return { t, died: true, k: block ? `a door asks while ${block.type} is in its lane` : 'a door nobody can reach' }; if (s < 0.3) { o.ok = true; doors++; } } }
    if (!n) return { t, died: true, k: g.pat.log.filter((l) => l.z < -P.t.z + 5).slice(-2).map((l) => l.k).join(' > ') }; low = Math.min(low, n); }
  return { t, low, doors };
}
/** One pattern alone, entered from each of the three lanes with the real gap in front of it. */
function pattern(name, T, here, seed, sled) {
  const f = new Field(), p = new Patterns(f), r = makeRng(seed); p.reset(r, false, { at: () => here, left: () => 9999, chunk: () => ({ b: here, k: 1, n: 99 }) }); p.T = T; const v = speedAt(T), d = 1 - Math.exp(-T / 120), L = name === 'moment' ? (p.cursor = -46, p.moment(-46, v, d), -46 - p.cursor) : p[name](-46, v, d);
  for (let l = 0; l < 3; l++) {
    const g = new Game(new Field(), () => {}); g.reset(1, { sled }); g.obs.list = f.list.map((o) => ({ ...o })); g.speed = v * sled.speed; g.z = -46 + v * gapAt(T) * 0.9 - 1; g.lane = g.from = l; g.x = (l - 1) * 2.1;
    const P = new Planner({ layer: 0.15, sub: 4, pad: 0.06, rest: 1 }).begin(g); P.t.coins = [];
    for (let z = g.z; z > -46 - L - 14; z -= g.speed * P.layer) if (!P.advance(g.speed)) return `lane ${l}, ${Math.round(-P.t.z - 46)} m in`;
  }
  return '';
}
if (process.argv[1]?.endsWith('check.mjs')) {
  // 1. every pattern, every place it can appear, several moments of the run, every sled: a way out from every lane
  const names = Object.keys(PATTERNS); say(names.length >= 18, `${names.length} patterns`); let n = 0; const fails = {};
  for (const k of [...names, 'doorstep', 'moment']) for (const here in KIT) { const p = PATTERNS[k] || { t: 50, in: k === 'doorstep' ? 'village' : undefined }; if ((p.in && p.in !== here) || (p.wagons && !KIT[here].wagons)) continue; for (const T of [p.t, p.t + 60, 300, 600, 1200]) for (const sled of RIDES) for (let s = 1; s <= DEEP; s++) { n++; const e = pattern(k, T, here, s * 31 + T, sled); if (e) (fails[`${k} in ${here} at ${clock(T)} on ${sled.id}`] ??= []).push(e); } }
  for (const k in fails) say(false, `${k}: ${fails[k].length}/${DEEP} blocked, e.g. ${fails[k][0]}`); say(!Object.keys(fails).length, `${n} isolated patterns: from any lane there is a clean way through`);
  // 2. whole tracks, back to back
  for (const sled of RIDES) { let died = 0, doors = 0; for (let i = 0; i < RUNS; i++) { const r = sweep(i * 77 + 5, SECS, sled, 0.06); doors += r.doors || 0; if (r.died) { died++; console.log(`     seed ${i * 77 + 5} blocked at ${clock(r.t)}: ${r.k}`); } } say(!died, `${RUNS} tracks of ${clock(SECS)} on ${sled.id}: ${died} without a clean line, ${doors} doors all reachable with their lane clear`); }
  // 3. new things keep coming, scenery stretches are long, and the seed decides everything
  const first = {}, stretch = [], moments = []; for (let i = 0; i < 40; i++) { const f = new Field(), p = new Patterns(f); p.reset(makeRng(i), false, new Route(i)); while (p.T < 420) { p.next(); f.list.length = 0; } for (const k in p.seen) (first[k] ??= []).push(p.seen[k]); let a = 0; for (let c = 1; c < 200; c++) if (p.route.chunk(c).b !== p.route.chunk(c - 1).b) { stretch.push((c - a) * 40); a = c; } const m = p.log.filter((l) => l.k === 'moment').map((l) => l.T); for (let j = 1; j < m.length; j++) moments.push(m[j] - m[j - 1]); }
  console.log('     first seen (median): ' + names.map((k) => [k, (first[k] || [999]).sort((a, b) => a - b)[Math.floor((first[k] || [999]).length / 2)]]).sort((a, b) => a[1] - b[1]).map(([k, t]) => `${k} ${clock(t)}`).join(', '));
  say(names.every((k) => first[k]?.length >= 30), 'every pattern shows up within 7 minutes in at least 30 of 40 tracks'); say(Math.min(...stretch) >= 200, `shortest scenery stretch ${Math.min(...stretch)} m, longest ${Math.max(...stretch)} m`);
  console.log(`     big moments every ${Math.round(moments.reduce((a, b) => a + b, 0) / moments.length)} s on average`);
  const sig = (seed, step) => { const f = new Field(), g = new Game(f, () => {}), all = []; g.reset(seed); g.invuln = 1e9; const add = f.add.bind(f); f.add = (...a) => { all.push(a[0] + a[1] + a[2].toFixed(2)); return add(...a); }; for (let t = 0; t < 60; t += step) g.tick(step); return all.join(); }; const A = sig(7, 1 / 60), B = sig(7, 1 / 25); say(A.slice(0, 4000) === B.slice(0, 4000), 'the same seed is the same track at any frame rate');
  // 4. warning time of the snow train, measured
  let min = 99; for (const T of [22, 60, 300, 1200]) for (const sled of SLEDS) { const f = new Field(); let at = 0, t = 0; const g = new Game(f, (e) => { if (e === 'loco') at = t; }); g.reset(3, { sled }); g.time = T; g.pat.fill = () => {}; f.reset(); g.pat.T = T; g.pat.oncoming(0, -260, 8 + 6 * (1 - Math.exp(-T / 120))); const o = f.list[0]; while (o.z < g.z && t < 30) { g.tick(1 / 60); t += 1 / 60; } min = Math.min(min, t - at); } say(min >= 2, `snow train warning: ${min.toFixed(2)} s or more at every speed (asked ${WARN})`);
  // delivery: how early the door asks, and what each swipe does
  let ask = 99; for (const T of [12, 120, 600, 1800]) for (const sled of SLEDS) { const f = new Field(); let at = 0, op = 0; const g = new Game(f, (e) => { if (e === 'ask') at = g.time; }); g.reset(3, { sled }); g.time = T; g.pat.fill = () => {}; f.reset(); const o = f.door(-1, -175); while (o.state !== 'missed') { g.tick(1 / 60); if (o.open && !op) op = g.time; } ask = Math.min(ask, op - at); } say(ask >= 2, `a door asks ${ask.toFixed(2)} s or more before the throw opens, at every speed`);
  const toss = (lane, when, moves, pre) => { const f = new Field(), ev = [], g = new Game(f, (e) => ev.push(e)); g.reset(1); g.pat.fill = () => {}; f.reset(); const o = f.door(-1, -80); g.lane = g.from = lane; g.x = LANES[lane]; while ((g.z - o.z) / g.speed > when) g.tick(1 / 60); pre?.(g); for (const m of moves) { g.move(m); g.tick(1 / 60); } for (let t = 0; t < 3; t += 1 / 60) g.tick(1 / 60); return `${o.state}/${g.lane}/${g.stumbleT}`; };
  say(toss(0, 0.6, [-1]) === 'done/0/0', 'edge lane, outward swipe: delivered'); say(toss(1, 0.6, [-1]) === 'missed/0/0', 'middle lane, outward swipe: only changes lane'); say(toss(1, 0.6, [-1, -1]) === 'done/0/0', 'middle lane, two swipes: changes lane, then delivers'); say(toss(0, 1.45, [-1]) === 'done/0/0' && toss(0, 2.5, [-1]) === 'missed/0/0', 'a little early still counts, far too early does not'); say(toss(0, -0.3, [-1]) === 'missed/0/0', 'too late: missed, nothing else happens'); say(toss(0, 0.6, [-1], (g) => g.jump()) === 'done/0/0', 'in the middle of a jump: delivered'); say(toss(2, 0.6, [1]) === 'missed/2/0', 'outward on the other side: nothing happens');
  // 5. a risky pass is worth more than a safe one
  const pass = (when) => { const f = new Field(), g = new Game(f, () => {}); g.reset(1); g.pat.fill = () => {}; f.reset(); f.add('snowman', 1, -40); let moved = false; while (g.z > -60) { if (!moved && (g.z + 40) / g.speed < when) { g.move(1); moved = true; } g.tick(1 / 60); } return Math.round(g.score); }; const safe = pass(1.2), risky = pass(0.18); say(risky > safe, `dodging at the last moment scores ${risky}, dodging early ${safe}`);
  // 6. doing nothing still loses quickly
  const idle = []; for (let i = 0; i < 40; i++) { const g = new Game(new Field(), () => {}); g.reset(i * 7 + 1); while (g.mode === 'play' && g.time < 120) g.tick(1 / 60); idle.push(g.time); } idle.sort((a, b) => a - b); say(idle[39] < 40, `doing nothing ends after ${Math.round(idle[20])} s, ${Math.round(idle[39])} s at most`);
  // 7. saves, missions, days
  const S = { best: 45678, coins: 1234, owned: ['pip', 'classic', 'racer'], sled: 'racer', missions: { coins: { i: 1, v: 40 }, jumps: { i: 3, v: 0 } }, multLevel: 8 }, was = JSON.stringify([S.best, S.coins, S.owned, S.missions.coins, S.multLevel]); P.upgrade(S); P.today(S, 100); say(JSON.stringify([S.best, S.coins, S.owned, S.missions.coins, S.multLevel]) === was && P.baseMult(S) === 3, 'an older save opens with everything it had');
  const run = { coins: 30, dist: 900, score: 100, stats: { jumps: 0, rolls: 4, powers: 1, tops: 1, kites: 0, lanes: 9, close: 2, hops: 2, drifts: 1, moments: 0, delivered: 6 } }, seen = {}; let told = 0; P.track(S, run, seen, () => told++); const once = JSON.stringify(S), n1 = told; P.track(S, run, seen, () => told++); P.track(S, run, seen, () => told++); say(JSON.stringify(S.missions) === JSON.stringify(JSON.parse(once).missions) && JSON.stringify(S.daily) === JSON.stringify(JSON.parse(once).daily) && S.village.i === 1 && S.village.v === 1 && S.village.total === 6, `counting the same run three times pays once (${n1} notices)`);
  const week = Array.from({ length: 30 }, (_, i) => P.challenges(20800 + i).map((c) => c.t).join(' / ')); say(new Set(week).size >= 25 && week.every((w, i) => w === P.challenges(20800 + i).map((c) => c.t).join(' / ')), `30 days bring ${new Set(week).size} different sets of challenges, always the same for one date`);
  const go = (days) => { const T = { coins: 0, streak: { n: 0, last: 0 } }; for (const d of days) P.stamp(T, d); return T.streak.n; }; say(go([1, 2, 3]) === 3 && go([1, 1, 2]) === 2 && go([1, 2, 3, 5]) === 4 && go([1, 2, 3, 4, 5, 9]) === 4 && go([1, 2, 1, 2]) >= 2, 'day streak: one day off is free, a longer break costs a step a day, never everything');
  say(P.dayOf(new Date(2027, 2, 28, 0, 5)) - P.dayOf(new Date(2027, 2, 27, 23, 55)) === 1, 'the day turns at local midnight');
  console.log(bad ? `${bad} problem(s)` : 'all good'); process.exit(bad ? 1 : 0);
}
