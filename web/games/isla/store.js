import { UPGRADES, noLevels } from './config.js';
const KEY = 'isla.save', BEST = 'isla.best';
export const fresh = () => ({ v: 1, coins: 0, levels: noLevels(), best: 0, trips: 0, streak: 0, bestStreak: 0, deaths: 0, caught: {}, goal: false, who: 'm', mood: 'normal', mute: false, quality: 'high', seen: {} });
const num = (v, d = 0) => (Number.isFinite(v) && v >= 0 ? v : d);
export function load() {
  const s = fresh(); let r = null;
  for (const k of [KEY, KEY + '.bak']) { try { r = JSON.parse(localStorage.getItem(k)); if (r && typeof r === 'object') break; } catch (e) { r = null; } }
  if (!r) return s;
  for (const k of ['coins', 'best', 'trips', 'streak', 'bestStreak', 'deaths']) s[k] = num(r[k]);
  for (const u of UPGRADES) s.levels[u.id] = Math.min(u.max, Math.floor(num(r.levels?.[u.id])));
  if (r.caught && typeof r.caught === 'object') for (const k in r.caught) s.caught[k] = num(r.caught[k]); if (r.seen && typeof r.seen === 'object') s.seen = { ...r.seen };
  s.goal = !!r.goal; s.mute = !!r.mute; s.who = r.who === 'f' ? 'f' : 'm'; if (['calm', 'normal', 'fierce'].includes(r.mood)) s.mood = r.mood; if (['low', 'high'].includes(r.quality)) s.quality = r.quality; return s;
}
/** Two copies: if the phone dies while writing one, the other is still whole. */
export function save(s) { try { const old = localStorage.getItem(KEY); if (old) localStorage.setItem(KEY + '.bak', old); localStorage.setItem(KEY, JSON.stringify(s)); localStorage.setItem(BEST, String(Math.floor(s.best))); } catch (e) {} }
