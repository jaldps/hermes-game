import { UPGRADES, BUILD, noLevels } from './config.js';
import { freshCamp } from './camp.js';
const KEY = 'isla.save', BEST = 'isla.best';
export const fresh = () => ({ v: 2, coins: 0, levels: noLevels(), best: 0, trips: 0, streak: 0, bestStreak: 0, deaths: 0, caught: {}, goal: false, who: 'm', looks: { f: null, m: null }, mood: 'normal', mute: false, quality: 'high', seen: {}, camp: freshCamp(), bestDay: 1, wood: 0 });
const num = (v, d = 0) => (Number.isFinite(v) && v >= 0 ? v : d);
export function load() {
  const s = fresh(); let r = null;
  for (const k of [KEY, KEY + '.bak']) { try { r = JSON.parse(localStorage.getItem(k)); if (r && typeof r === 'object') break; } catch (e) { r = null; } }
  if (!r) return s;
  for (const k of ['coins', 'best', 'trips', 'streak', 'bestStreak', 'deaths']) s[k] = num(r[k]);
  for (const u of UPGRADES) s.levels[u.id] = Math.min(u.max, Math.floor(num(r.levels?.[u.id])));
  if (r.caught && typeof r.caught === 'object') for (const k in r.caught) s.caught[k] = num(r.caught[k]); if (r.seen && typeof r.seen === 'object') s.seen = { ...r.seen };
  // saves from the first version have no camp: they start day 1 with everything else intact
  if (r.camp && typeof r.camp === 'object') { const c = s.camp, q = r.camp; for (const k in c) if (typeof c[k] === 'number') c[k] = num(q[k], c[k]); c.tired = !!q.tired; for (const b of BUILD) c[b.id] = Math.min(b.cost.length, Math.floor(c[b.id])); c.day = Math.max(1, Math.floor(c.day)); for (const k of ['food', 'water']) c[k] = Math.min(100, c[k]); if (c.hour >= 30) c.hour = 7; }
  s.bestDay = Math.max(1, num(r.bestDay, 1));
  s.goal = !!r.goal; s.mute = !!r.mute; s.who = r.who === 'f' ? 'f' : 'm'; for (const g of ['f', 'm']) if (r.looks?.[g] && typeof r.looks[g] === 'object') s.looks[g] = r.looks[g]; if (['calm', 'normal', 'fierce'].includes(r.mood)) s.mood = r.mood; if (['low', 'high'].includes(r.quality)) s.quality = r.quality; return s;
}
/** Two copies: if the phone dies while writing one, the other is still whole. */
export function save(s) { try { const old = localStorage.getItem(KEY); if (old) localStorage.setItem(KEY + '.bak', old); localStorage.setItem(KEY, JSON.stringify(s)); localStorage.setItem(BEST, String(Math.floor(s.best))); } catch (e) {} }
