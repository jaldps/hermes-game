// Her album: the doors of the chapters, endings and scenes that can be watched again exactly as they were lived, photographs, covers and short films. Pictures are
// too big for the career file, so they have a drawer of their own (IndexedDB); tests and browsers without one keep them in memory.
// A photograph is kept twice: `cards` holds what a page of the album needs (a small picture, a title, who is in it), `photos` the picture itself, read when it is opened.
import { canSave } from '../store.js';
export const FULL = { tapes: 120, photos: 2000, chapters: 60, films: 60 };
const KINDS = ['tapes', 'photos', 'chapters', 'cards', 'films'], mem = Object.fromEntries(KINDS.map((k) => [k, new Map()])); let db = null, live = null;
const small = (src, max = 200) => new Promise((r) => { const im = new Image(); im.onload = () => { const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k)); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height); r(c.toDataURL('image/jpeg', 0.78)); }; im.onerror = () => r(null); im.src = src; });
const open = () => (db ??= new Promise((r) => {
  if (!canSave.on || !self.indexedDB) return r(null);
  try { const q = indexedDB.open('fashionlife.album', 3); q.onupgradeneeded = () => { for (const k of KINDS) if (!q.result.objectStoreNames.contains(k)) q.result.createObjectStore(k, { keyPath: 'id' }); }; q.onsuccess = () => { live = q.result; live.onversionchange = () => live.close(); r(live); }; q.onerror = q.onblocked = () => r(null); } catch (e) { r(null); }
}));
const ask = async (kind, mode, f) => { const b = await open(); if (!b) return undefined; return new Promise((r, no) => { const t = b.transaction(kind, mode), q = f(t.objectStore(kind)); t.oncomplete = () => r(q.result ?? null); t.onerror = t.onabort = () => no(t.error); }); };
const get = async (kind, id) => (await ask(kind, 'readonly', (s) => s.get(id))) ?? mem[kind].get(id) ?? null, put = async (kind, o) => { if ((await ask(kind, 'readwrite', (s) => s.put(o))) === undefined) mem[kind].set(o.id, o); };
const list = async (kind) => ((await ask(kind, 'readonly', (s) => s.getAll())) ?? [...mem[kind].values()]).sort((a, b) => b.at - a.at), count = async (kind) => (await ask(kind, 'readonly', (s) => s.count())) ?? mem[kind].size;
/** Photographs of before the cards: each gets one, a few at a time, once. */
let sorted = null; const sortOut = () => (sorted ??= (async () => { const [a, b] = await Promise.all([count('photos'), count('cards')]); if (a <= b) return; const keys = (await ask('photos', 'readonly', (s) => s.getAllKeys())) ?? [], have = new Set((await ask('cards', 'readonly', (s) => s.getAllKeys())) ?? []); for (const id of keys) if (!have.has(id)) { const p = await get('photos', id); if (p?.img) { const { img, ...o } = p; await put('cards', { ...o, thumb: await small(img) }); } } })().catch((e) => console.warn('album', e)));
export const album = {
  /** Newest first. Photographs come as cards: { id, title, day, name, run, who, kind, thumb }. */
  async all(kind) { if (kind === 'photos') { await sortOut(); return list('cards'); } if (kind === 'films') return (await list('films')); return list(kind); },
  /** One photograph in full, or one film. */
  full: (kind, id) => get(kind, id),
  count,
  /** False when the drawer is full or the device has no room. */
  async put(kind, o) {
    o.at ??= Date.now(); o.id ??= o.at + '-' + Math.floor(Math.random() * 1e6);
    try { if (await count(kind) >= FULL[kind]) return false; if (kind === 'photos') { const { img, ...rest } = o; await put('photos', o); try { await put('cards', { ...rest, thumb: await small(img) }); } catch (e) { await this.drop('photos', o.id); return false; } return true; } await put(kind, o); return true; } catch (e) { console.warn('album', e); return false; }
  },
  async drop(kind, id) { for (const k of kind === 'photos' ? ['photos', 'cards'] : [kind]) { mem[k].delete(id); try { await ask(k, 'readwrite', (s) => s.delete(id)); } catch (e) { /* it stays */ } } },
};
/** Ask the device not to throw the album away when it needs room. */
export const keepSafe = () => { try { if (canSave.on) navigator.storage?.persist?.(); } catch (e) { /* its own decision */ } };

// ---------------------------------------------------------------- films: the canvas itself, recorded for a few seconds
const TYPES = ['video/mp4;codecs=avc1.42E01E', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
export const canFilm = () => !!(self.MediaRecorder && HTMLCanvasElement.prototype.captureStream && TYPES.some((t) => MediaRecorder.isTypeSupported(t)));
/** Record what is drawn. Returns { stop() } whose promise gives { blob, type, secs }. */
export function film(canvas, max = 20) {
  const type = TYPES.find((t) => MediaRecorder.isTypeSupported(t)), stream = canvas.captureStream(30), rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 3500000 }), bits = [], t0 = performance.now();
  rec.ondataavailable = (e) => { if (e.data.size) bits.push(e.data); }; const done = new Promise((r) => { rec.onstop = () => { stream.getTracks().forEach((t) => t.stop()); r({ blob: new Blob(bits, { type: type.split(';')[0] }), type: type.split(';')[0], secs: (performance.now() - t0) / 1000 }); }; });
  rec.start(500); const stop = () => { if (rec.state !== 'inactive') rec.stop(); return done; }, tm = setTimeout(stop, max * 1000); done.then(() => clearTimeout(tm)); return { stop, done };
}
