// Her album: the doors of the chapters, endings and scenes that can be watched again exactly as they were lived, and photographs. Pictures are too big for the
// career file, so they have a drawer of their own (IndexedDB); tests and browsers without one keep them in memory.
import { canSave } from '../store.js';
const FULL = { tapes: 120, photos: 240, chapters: 60 }, mem = { tapes: new Map(), photos: new Map(), chapters: new Map() }; let db = null;
const open = () => (db ??= new Promise((r) => {
  if (!canSave.on || !self.indexedDB) return r(null);
  try { const q = indexedDB.open('fashionlife.album', 2); q.onupgradeneeded = () => { for (const k in mem) if (!q.result.objectStoreNames.contains(k)) q.result.createObjectStore(k, { keyPath: 'id' }); }; q.onsuccess = () => r(q.result); q.onerror = q.onblocked = () => r(null); } catch (e) { r(null); }
}));
const ask = async (kind, mode, f) => { const b = await open(); if (!b) return undefined; return new Promise((r, no) => { const t = b.transaction(kind, mode), q = f(t.objectStore(kind)); t.oncomplete = () => r(q.result ?? null); t.onerror = t.onabort = () => no(t.error); }); };
export const album = {
  /** Newest first. */
  async all(kind) { const l = (await ask(kind, 'readonly', (s) => s.getAll())) ?? [...mem[kind].values()]; return l.sort((a, b) => b.at - a.at); },
  /** False when the drawer is full or the device has no room. */
  async put(kind, o) { o.at ??= Date.now(); o.id ??= o.at + '-' + Math.floor(Math.random() * 1e6); try { const n = await ask(kind, 'readonly', (s) => s.count()); if ((n ?? mem[kind].size) >= FULL[kind]) return false; if ((await ask(kind, 'readwrite', (s) => s.put(o))) === undefined) mem[kind].set(o.id, o); return true; } catch (e) { return false; } },
  async drop(kind, id) { mem[kind].delete(id); try { await ask(kind, 'readwrite', (s) => s.delete(id)); } catch (e) { /* it stays */ } },
};
