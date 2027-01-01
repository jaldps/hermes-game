// Long-term goals: 24 short challenges played in order, and three missions that advance with every round.
// goal: crowd (mob of n), ko (n rivals), recruit, steal (people taken from rivals), power (pick-ups): won on the spot.
//       survive, rank (finish in the top `top`), last (win Last Mob): decided when the clock runs out.
// start: your mob; foes: every rival's mob; role: what all of them do; rivals: how many.
export const CHALLENGES = [
  { city: 0, goal: 'crowd', n: 40, dur: 30, name: 'First friends' },
  { city: 0, goal: 'ko', n: 1, dur: 90, start: 70, foes: 12, name: 'Big fish' },
  { city: 0, goal: 'power', n: 2, dur: 80, name: 'Treasure hunt' },
  { city: 1, goal: 'crowd', n: 90, dur: 60, name: 'Bridge party' },
  { city: 0, goal: 'rank', top: 3, dur: 75, name: 'On the podium' },
  { city: 2, goal: 'recruit', n: 90, dur: 60, name: 'Hill walk' },
  { city: 1, goal: 'steal', n: 60, dur: 90, start: 50, foes: 20, name: 'Headhunter' },
  { city: 0, goal: 'survive', dur: 45, foes: 30, role: 'hunter', name: 'Everybody wants you' },
  { city: 0, goal: 'recruit', n: 150, dur: 80, name: 'Rush hour' },
  { city: 1, goal: 'ko', n: 2, dur: 110, start: 120, foes: 15, name: 'Harbour fight' },
  { city: 0, goal: 'last', mode: 'last', rivals: 4, name: 'Musical chairs' },
  { city: 2, goal: 'rank', top: 3, dur: 90, name: 'Hill podium' },
  { city: 1, goal: 'crowd', n: 220, dur: 90, name: 'Full ferry' },
  { city: 0, goal: 'ko', n: 3, dur: 120, start: 100, foes: 18, name: 'Hat trick' },
  { city: 2, goal: 'power', n: 3, dur: 110, name: 'Mountain post' },
  { city: 1, goal: 'survive', dur: 60, foes: 45, role: 'hunter', name: 'No way across' },
  { city: 0, goal: 'rank', top: 1, dur: 90, name: 'Mayor of the bay' },
  { city: 2, goal: 'steal', n: 90, dur: 110, start: 110, foes: 25, name: 'King of the hill' },
  { city: 1, goal: 'last', mode: 'last', rivals: 6, name: 'Last boat' },
  { city: 0, goal: 'crowd', n: 420, dur: 120, name: 'City parade' },
  { city: 2, goal: 'survive', dur: 70, foes: 40, role: 'hunter', name: 'Hide and seek' },
  { city: 1, goal: 'rank', top: 1, dur: 120, name: 'Harbour master' },
  { city: 2, goal: 'ko', n: 2, dur: 120, start: 120, foes: 20, name: 'Two peaks' },
  { city: 2, goal: 'last', mode: 'last', rivals: 9, name: 'The last mob' },
];
CHALLENGES.forEach((c, i) => { c.reward = 40 + 10 * Math.floor(i / 2); });
const clock = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
export function goalText(c) {
  switch (c.goal) {
    case 'crowd': return `Grow a mob of ${c.n} in ${clock(c.dur)}`;
    case 'ko': return `Knock out ${c.n} ${c.n > 1 ? 'rivals' : 'rival'} in ${clock(c.dur)}`;
    case 'recruit': return `Recruit ${c.n} people in ${clock(c.dur)}`;
    case 'steal': return `Take ${c.n} people from rivals in ${clock(c.dur)}`;
    case 'power': return `Grab ${c.n} power-ups in ${clock(c.dur)}`;
    case 'survive': return `Survive ${clock(c.dur)} among hunters`;
    case 'rank': return c.top === 1 ? `Be the biggest mob after ${clock(c.dur)}` : `Finish in the top ${c.top} after ${clock(c.dur)}`;
    default: return `Be the last mob standing against ${c.rivals} rivals`;
  }
}
export const goalLabel = c => ({ crowd: 'MOB', ko: 'KOs', recruit: 'RECRUITED', steal: 'TAKEN', power: 'POWER-UPS', survive: 'SURVIVE', rank: c.top === 1 ? 'BE #1' : `TOP ${c.top}`, last: 'LAST MOB' }[c.goal]);

// ---------- missions ----------
// Counted over as many rounds as needed (one: a single round). The first slot always counts recruits, so no round is wasted.
const POOL = [
  ['ko', 2, 1, n => `Knock out ${n} rivals`, 55], ['power', 4, 2, n => `Grab ${n} power-ups`, 45], ['peak', 120, 40, n => `Reach a mob of ${n}`, 50, true],
  ['steal', 120, 60, n => `Take ${n} people from rivals`, 55], ['podium', 2, 1, n => `Finish in the top 3 ${n} times`, 55], ['whole', 1, 1, n => `Finish ${n} ${n > 1 ? 'rounds' : 'round'} without being swallowed`, 40],
];
const RECRUIT = ['recruit', 250, 100, n => `Recruit ${n} people`, 50];
const find = k => k === 'recruit' ? RECRUIT : POOL.find(p => p[0] === k);
function make(k, level) { const p = find(k), lv = Math.min(level, 6); return { k, goal: p[1] + p[2] * lv, have: 0, pay: p[4] + 10 * lv }; }
export const missionText = m => find(m.k)[3](m.goal);
// saved state: { n: missions handed out so far, list: [three missions] }; anything unreadable starts afresh
export function readMissions(raw) {
  const good = raw && Array.isArray(raw.list) && raw.list.length === 3 && raw.list.every(m => m && find(m.k) && m.goal > 0 && m.have >= 0);
  return good ? raw : { n: 2, list: [make('recruit', 0), make('ko', 0), make('power', 0)] };
}
// st: { recruit, ko, power, peak, steal, podium, whole } of one round. Returns what to show, and replaces finished missions.
export function applyMissions(state, st) {
  const shown = state.list.map((m, i) => {
    const before = m.have, one = find(m.k)[5]; m.have = Math.min(m.goal, one ? Math.max(m.have, st[m.k] || 0) : m.have + (st[m.k] || 0));
    const done = m.have >= m.goal, row = { text: missionText(m), before, have: m.have, goal: m.goal, done, pay: m.pay };
    if (done) {
      if (i === 0) { state.r = (state.r || 0) + 1; state.list[0] = make('recruit', state.r); }
      else { let k; do { k = POOL[state.n % POOL.length][0]; state.n++; } while (state.list.some(o => o.k === k)); state.list[i] = make(k, Math.floor(state.n / POOL.length)); }
    }
    return row;
  });
  return shown;
}
