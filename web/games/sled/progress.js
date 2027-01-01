// Everything that lasts longer than one run: missions, today's challenges, the day streak and the daily run.
// Works on the save object alone (no screen), and only ever on the phone's own local date: nothing is downloaded.
import { MISSIONS, MULT_MAX, CHALLENGES, CHALLENGE_PAY, CHALLENGE_ALL, MEDALS, VILLAGES } from './config.js';
import { makeRng } from './rng.js';
const ONE_RUN = { coins: 1, dist: 1, score: 1 }, num = (n) => n.toLocaleString('en-US');
const label = (m, n) => m.t.replace('{n}', num(n)).replace(/ 1 times/, ' once').replace(/1 big moments/, '1 big moment');
const value = (g, k) => g.stats[k] ?? Math.floor(g[k]);

/** Fill in whatever an older save does not have yet; nothing in it is ever thrown away. */
export function upgrade(S) {
  if (!S.missions) S.missions = {}; for (const m of MISSIONS) S.missions[m.k] ??= { i: 0, v: 0 };
  S.up = S.up || {}; S.village = S.village || { i: 0, v: 0, total: 0 }; S.streak = S.streak || { n: 0, last: 0, top: 0 }; S.multLevel = S.multLevel || 0; S.coins = S.coins || 0; S.best = S.best || 0;
}
export const baseMult = (S) => Math.min(MULT_MAX, 1 + Math.floor(S.multLevel / 3));

// ---- calendar ----
/** whole days counted on the local calendar, so it turns at the player's midnight and ignores clock changes */
export const dayOf = (d = new Date()) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
export const daySeed = (day) => ((day * 7919) % 999983) + 13;
export function challenges(day) { const r = makeRng(daySeed(day)); return CHALLENGES.map((g, i) => { const c = r.pick(g), n = r.pick(c.n); return { ...c, n, t: label(c, n), pay: CHALLENGE_PAY[i] }; }); }
/** open today's page; yesterday's progress is closed, its rewards were already paid */
export function today(S, day = dayOf()) { if (S.daily?.day !== day) S.daily = { day, v: [0, 0, 0], done: [false, false, false], all: false, best: 0, medal: 0 }; return S.daily; }
/** First ride of the day. One day off costs nothing; a longer break takes back one step per extra day, never the whole streak. */
export function stamp(S, day) {
  const k = S.streak; if (day === k.last) return null; if (day < k.last) { k.last = day; return null; }      // the phone's clock went back
  const away = k.last ? day - k.last - 1 : 0; k.n = Math.max(0, k.n - Math.max(0, away - 1)) + 1; k.last = day; k.top = Math.max(k.top || 0, k.n);
  const pay = 25 + 15 * Math.min(k.n, 7); S.coins += pay; return { n: k.n, pay };
}

// ---- during a run ----
export const active = (S) => MISSIONS.filter((m) => S.missions[m.k].i < m.n.length).sort((a, b) => S.missions[a.k].i - S.missions[b.k].i).slice(0, 3);
/** Add what happened since the last call. `seen` remembers what was already counted, so calling it twice changes nothing. */
export function track(S, g, seen, tell) {
  for (const m of active(S)) {
    const s = S.missions[m.k], n = m.n[s.i], now = value(g, m.k); if (ONE_RUN[m.k]) s.v = Math.max(s.v, now); else s.v += now - (seen[m.k] || 0);
    if (s.v < n) continue;
    const pay = 60 * (s.i + 1), b = baseMult(S); s.i++; s.v = 0; S.coins += pay; S.multLevel++; const up = baseMult(S) > b; if (up && !g.daily) g.base = baseMult(S);
    tell('Mission complete!', label(m, n), `+${pay} coins${up ? `, score multiplier x${baseMult(S)}` : ''}`);
  }
  const D = S.daily; challenges(D.day).forEach((c, i) => {
    if (D.done[i]) return; const now = value(g, c.k); D.v[i] = c.one ? Math.max(D.v[i], now) : D.v[i] + now - (seen[c.k] || 0);
    if (D.v[i] >= c.n) { D.done[i] = true; D.v[i] = c.n; S.coins += c.pay; tell('Daily challenge done!', c.t, `+${c.pay} coins`); if (!D.all && D.done.every(Boolean)) { D.all = true; S.coins += CHALLENGE_ALL; tell('All three today!', 'See you tomorrow for new ones', `+${CHALLENGE_ALL} coins`); } }
  });
  if (g.daily && g.dist > D.best) { D.best = Math.floor(g.dist); while (D.medal < MEDALS.length && D.best >= MEDALS[D.medal].at) { const m = MEDALS[D.medal++]; S.coins += m.pay; tell(`${m.n} medal!`, `${num(m.at)} m on today's run`, `+${m.pay} coins`); } }
  for (let n = g.stats.delivered - (seen.delivered || 0); n > 0; n--) {
    const V = S.village, w = village(S); V.total++; if (++V.v < w.need) continue;
    V.i++; V.v = 0; const pay = Math.min(400, 100 + 50 * V.i); S.coins += pay; tell(`${w.name} is all lit!`, `${village(S).name} is waiting for you`, `+${pay} coins`);
  }
  for (const k in g.stats) seen[k] = g.stats[k]; seen.coins = g.coins; seen.dist = Math.floor(g.dist);
}
/** the village being served now; after the last one the round begins again, one parcel harder */
export function village(S) { const V = S.village, n = VILLAGES.length, lap = Math.floor(V.i / n), v = VILLAGES[V.i % n]; return { name: v.n + (lap ? ' ' + 'I'.repeat(Math.min(3, lap + 1)) : ''), need: v.need + lap * 5, v: V.v, served: V.i, look: V.i % n }; }
export const missionList = (S) => active(S).map((m) => { const s = S.missions[m.k], n = m.n[s.i]; return { t: label(m, n), v: Math.min(n, s.v), n, pay: 60 * (s.i + 1) }; });
export const dailyList = (S) => challenges(S.daily.day).map((c, i) => ({ t: c.t, v: Math.min(c.n, S.daily.v[i]), n: c.n, pay: c.pay, done: S.daily.done[i] }));
export const missionsDone = (S) => MISSIONS.reduce((a, m) => a + S.missions[m.k].i, 0), missionsAll = MISSIONS.reduce((a, m) => a + m.n.length, 0);
