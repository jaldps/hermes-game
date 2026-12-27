// Two at once: everything that is different while she carries a child. The words are in script7.js, the movements in moves7.js and poses7.js.
import * as SEVEN from './script7.js';
import { esc } from './screens.js';

const rnd = Math.random, pick = (l) => l[Math.floor(rnd() * l.length)], clamp = (v, a, b) => Math.min(b, Math.max(a, v)), { CLIENTS7, MISHAPS7, PERKS7, COSTS7 } = SEVEN;
const FATHER = { ex: 'Her ex', unknown: 'Nobody knows', nico: 'Her sister’s boyfriend', cassian: 'Cassandra’s boyfriend' };

export function createTwo(h) {
  const { T, SC, life } = h, x = () => life.x(), now = () => T.s.day * 2 + T.s.night, on = () => !!T.flag('expecting') && !T.flag('baby');
  /** How far she is, 0.2 to 0.86. The long careers take the whole story over it. */
  function bump() { const s = T.s, f = s.flags, from = s.since.expecting ?? s.day; if (!f.bump_career) return clamp(0.34 + 0.05 * (s.day - from), 0.34, 0.86); return clamp(0.2 + 0.66 * (s.day - from) / Math.max(10, 40 - from), 0.2, 0.86); }
  const weeks = () => Math.round(8 + (bump() - 0.2) / 0.66 * 28);
  const LINE = { first: SEVEN.LINES7.one, second: SEVEN.LINES7.two };
  /** The next page of a list that is ready; per: half days to one unit of its gap. */
  function nextOf(line, last, per = 2) { for (const s of line ?? []) { if (T.s.seen[s.scene] || !SC.SCENES[s.scene] || !T.test(s.need)) continue; return now() >= (last ?? -99) + (s.gap ?? 1) * per ? s.scene : null; } return null; }
  /** What happens by itself: one page of the career, or one more chance for it to begin. */
  async function events() {
    const q = x(), at = (q.lineAt ??= {}), day = T.s.day; if (T.flag('baby')) return false; const tell = async (id, k) => { at[k] = now(); await h.play(id); return true; };
    if (on()) { const s = nextOf(LINE[T.flag('bump_career')], at.bump); if (s) return tell(s, 'bump'); const d = nextOf(SEVEN.LINES7.day, at.bumpDay); return d ? tell(d, 'bumpDay') : false; }
    if (T.flag('expecting')) return false;
    // a story that has begun and waits for its test; or a beginning, not more than one in four days
    for (const [k, l] of Object.entries(LINE)) { const s = nextOf(l, at.bump); if (!s) continue; if (s !== l[0].scene) return tell(s, 'bump'); if ((q.bumpAt ?? -9) + 4 <= day && rnd() < (k === 'first' ? 0.5 : 0.4)) { q.bumpAt = day; return tell(s, 'bump'); } }
    if ((q.bumpAt ?? -9) + 4 > day || day < 4) return false; const e = SEVEN.EVENTS7.filter((s) => (T.s.seen[s.scene] ? (q.evAt?.[s.scene] ?? -99) + (s.again ?? 9) <= day : true) && T.test(s.need) && rnd() < s.chance); if (!e.length) return false;
    const id = pick(e).scene; q.bumpAt = day; (q.evAt ??= {})[id] = day; return tell(id, 'bump');
  }
  const clients = () => (on() && T.s.done.m_debut ? Object.keys(CLIENTS7).filter((id) => T.test(CLIENTS7[id].need)) : []);
  /** The incident of a job, more often than for the others. */
  function trouble(type) { if (!on()) return null; const q = x(); if (now() - (q.mis7 ?? -9) < 2 || rnd() > 0.45) return null; const l = MISHAPS7.filter((m) => m.type.includes(type) && T.test(m.need) && m.id !== q.last7); if (!l.length) return null; const m = pick(l); q.mis7 = now(); q.last7 = m.id; return { ...m, need: null }; }
  function page(back) { const w = T.flag('exp_who'), who = FATHER[w] ?? SC.CAST[w]?.n ?? 'Not said yet'; const li = (l, c) => l.map((q) => `<div class="row2"><div><b style="color:var(--${c})">${esc(q.t)}</b><p>${esc(q.d)}</p></div></div>`).join(''); h.ui.keep = 0; h.ui.page('Two at once', `<p>Week ${weeks()}. The father: ${esc(who)}.</p><div class="sec">What it brings</div>${li(PERKS7, 'ink')}<div class="sec">What it costs</div>${li(COSTS7, 'red')}`, {}, back); }
  /** Nothing is closed to her; it is only heavier, and more so every week. Points a job asks on top, and strength it takes: work made for two costs neither. */
  const load = (m) => (!on() || m?.need?.expecting ? 0 : Math.round(2 + 6 * bump() + (m?.goal?.steps === 'dance_low' ? 6 : 0))), tire = (e) => (on() && e < 0 ? Math.round(e * (1 + 0.6 * bump())) : e);
  return { load, tire, on, bump, weeks, events, clients, trouble, page, CLIENTS7 };
}
