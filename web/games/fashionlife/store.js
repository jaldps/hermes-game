// Saved career: progress, portfolio, bonds, settings.
export const KEY = 'fashionlife.save';
const fresh = () => ({ v: 1, done: {}, bond: Object.fromEntries(['vela', 'nyx', 'sahra', 'sofia', 'joy', 'hana', 'isabella', 'emily', 'lilith', 'asia', 'julia', 'alyssia', 'elena', 'astrid_r', 'camila', 'zuri', 'mei', 'layla', 'priya', 'lexi', 'alina', 'anna', 'afrique', 'asila', 'walking', 'adriana', 'arianna', 'angelica', 'dove', 'kira', 'desiree', 'noelle', 'amara', 'tessa', 'selene', 'jeans', 'leather'].map((h) => [h, 0])), heard: {}, medals: { fit: 0, coherence: 0, color: 0, creativity: 0, expression: 0 }, book: [], calls: 0, seen: {}, saved: [], shape: {}, model: {}, story: null, storyEnds: [], set: { quality: 'high', music: 0.5, sound: 0.8, mute: false, assist: false } });
export const S = (() => { const f = fresh(); let p = null; try { p = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* start over */ } if (!p || p.v !== 1) return f; for (const k of ['bond', 'medals', 'set']) p[k] = { ...f[k], ...(p[k] ?? {}) }; return { ...f, ...p }; })();
let t = 0; export const canSave = { on: true };
export function save(now) { clearTimeout(t); const w = () => { if (!canSave.on) return; for (let n = S.book.length; n >= 0; n--) try { localStorage.setItem(KEY, JSON.stringify(S)); return; } catch (e) { const b = S.book.findLast?.((x) => x.img); if (!b) return; delete b.img; } }; if (now) w(); else t = setTimeout(w, 200); }
export function reset() { const s = S.set; Object.assign(S, fresh(), { set: s }); save(true); }
export const copy = (o) => JSON.parse(JSON.stringify(o));
