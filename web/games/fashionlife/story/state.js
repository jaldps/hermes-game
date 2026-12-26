// What the story remembers: numbers, flags, days, what is owned. Lives inside Fashion Life's own save as S.story.
import { S, save, copy } from '../store.js';
import * as SC from './script.js';

const BOUND = { rep: [0, 100], energy: [0, 100], heat: [0, 100], charm: [0, 100], cash: [0, 9999999], fame: [0, 999] };
const fresh = (me, name) => ({ v: 1, me: copy(me), name, stats: { rep: 50, energy: 80, heat: 0, charm: 0, cash: 0, ...copy(SC.START?.stats ?? {}) }, flags: {}, done: {}, own: [], seen: {}, day: 1, night: 0, ch: 0, queue: [], fired: {}, log: [], since: {} });
export const story = {
  get on() { return !!S.story; }, get s() { return S.story; }, get name() { return S.story?.name ?? 'Nina'; }, get ends() { return (S.storyEnds ??= []); },
  begin(me, name) { S.story = fresh(me, name); save(true); }, erase() { S.story = null; save(true); }, save() { save(); },
  get(k) { const s = S.story; return s.stats[k] ?? s.flags[k] ?? 0; }, flag(k) { return S.story?.flags[k]; },
  watch: null,
  /** { run: 2, cash: 200, some_flag: true } : numbers add up, everything else is remembered as it is. */
  apply(e) {
    const s = S.story, news = {}; for (const [k, v] of Object.entries(e ?? {})) { if (k === 'unlock') { for (const u of [].concat(v)) this.own(u); continue; } if (typeof v === 'number' && typeof s.flags[k] !== 'string') { const b = BOUND[k], was = s.stats[k] ?? 0; s.stats[k] = b ? Math.min(b[1], Math.max(b[0], was + v)) : was + v; news[k] = s.stats[k] - was; } else { s.flags[k] = v; s.since[k] = s.day; } }
    save(); this.watch?.(news);
  },
  test(c) { if (!c) return true; if (Array.isArray(c)) return c.some((q) => this.test(q)); return Object.entries(c).every(([k, v]) => { if (k === 'done') return [].concat(v).every((d) => S.story.done[d]); if (k === 'notdone') return [].concat(v).every((d) => !S.story.done[d]); if (k === 'any') return v.some((q) => this.test(q)); if (k === 'not') return !this.test(v); if (k === 'own') return [].concat(v).every((u) => this.has(u)); if (k === 'wearing') return [].concat(v).some((u) => this.wearing?.(u)); if (k === 'day') return cmp(S.story.day, v); if (k === 'ending') return this.ends.includes(v); return cmp(this.get(k), v); }); },
  own(u) { if (!S.story.own.includes(u)) S.story.own.push(u); }, has(u) { return S.story.own.includes(u); },
};
function cmp(x, v) { if (Array.isArray(v)) return v.some((q) => cmp(x, q)); if (typeof v === 'boolean') return !!x === v; if (typeof v === 'string') { const m = v.match(/^(>=|<=|>|<|==|!=)\s*(-?[\d.]+)$/); if (m) { const n = +m[2], q = +x || 0; return { '>=': q >= n, '<=': q <= n, '>': q > n, '<': q < n, '==': q === n, '!=': q !== n }[m[1]]; } if (v[0] === '!') return x !== v.slice(1); return x === v; } return x === v || (v === 0 && !x); }
