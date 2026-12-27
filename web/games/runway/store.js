// Saved profile: three models, saved looks and settings.
import { WARDROBE, HAIR, SHAPE, SLIDER_MAX } from './girl.js';
import { characters } from './characters.js';
import { ALL, isReal, ownFigure, lowest } from './women.js';
import { WALKS } from './gaits.js';
import { MANES, FEATURES, FIGURE, HAIR_TONES } from '../fashionlife/real.js';
const KEY = 'runway.profile';
export const blank = (hero = 'vela', outfit = '*_shirt') => ({ hero, pregnant: false, shape: {}, model: {}, outfit, hair: 'own', colors: {}, gloss: 0, shine: 0, smile: 0.35, bow: false, bowEdit: {}, edits: {} });
const fresh = () => ({ v: 1, people: [blank('vela', '*_shirt'), blank('nyx', '*_sheila'), blank('sahra', '*_stars')], looks: Array(8).fill(null), set: { quality: 'high', music: 0.6, sound: 0.8, mute: false, venue: 0, track: 0, guests: 5, friends: true, backdrop: 0, light: 0, tempo: 1 } });
const fix = (l, d) => { const o = { ...blank(), ...(l ?? d) }; if (characters[o.character]) o.hero = characters[o.character].hero; else if (!ALL.some((m) => m.id === o.hero)) o.hero = 'vela'; if (!WARDROBE.some((w) => w.id === o.outfit)) o.outfit = '*_shirt'; return o; };
export const profile = (() => { const f = fresh(); let p = null; try { p = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* start over */ } if (!p) return f; return { v: 1, people: f.people.map((d, i) => fix(p.people?.[i], d)), looks: f.looks.map((_, i) => (p.looks?.[i] ? fix(p.looks[i]) : null)), set: { ...f.set, ...(p.set ?? {}) } }; })();
let t = 0; export const canSave = { on: true };
export function save() { clearTimeout(t); t = setTimeout(() => { if (!canSave.on) return; try { localStorage.setItem(KEY, JSON.stringify(profile)); } catch (e) { /* private mode */ } }, 250); }
export const copy = (o) => JSON.parse(JSON.stringify(o));

export const SKINS = [0xf7d2bc, 0xf0cdb2, 0xe8bd98, 0xdcab88, 0xd0a482, 0xc48e6a, 0xb07a58, 0x966448, 0x7a4c34, 0x5a3524];
export const HAIRS = [0x141218, 0x3a2218, 0x5a2f1c, 0x8a4a24, 0x9a3c1c, 0xd8431f, 0xe0a24a, 0xe8c98a, 0xf3ead8, 0xc9ccd6, 0xe85fa8, 0x9a4be0, 0x3b6bf0, 0x23b8a8];
export const COLORS = [0x0e0e12, 0x3a3d46, 0x8b909c, 0xf4f2ee, 0x7a1424, 0xd8203a, 0xff5a3c, 0xff9a2e, 0xffd23f, 0xb8d43c, 0x2fa35a, 0x127a6c, 0x28c3d4, 0x2f6bff, 0x1c2a66, 0x6a35d8, 0xb45cf0, 0xff5fb0, 0xf7b6cf, 0x8a5a34, 0xd9b98a, 0xd8b04a];
export const LIPS = [0xb8303c, 0xd8203a, 0x7a1424, 0xe0607a, 0xf07aa0, 0xc4745c, 0x8a3a78, 0x2a1418]; export const EYES = [0x3f8a5a, 0x3a78c8, 0x6a4020, 0x9a6a2a, 0x8a5ad0, 0x7d8794, 0x24b0b8, 0xc83a3a]; export const SHADOWS = [0x5a3a2a, 0x2a2430, 0x7a4a8a, 0x3a5a9a, 0x2a8a7a, 0xc87a4a, 0xd86a9a, 0xb89a4a];
const pick = (a, r) => a[Math.floor(r() * a.length)];
/** A complete random look: figure, hair, make-up, outfit, now and then her own colours or fabric. */
export function randomLook(r = Math.random, o = {}) {
  const hero = o.hero ?? pick(o.from ?? ALL, r).id, l = blank(hero, pick(WARDROBE, r).id), own = ownFigure(hero), real = isReal(hero);
  if (real) { if (r() < 0.45) l.model.mane = pick(MANES, r)[0]; if (r() < 0.35) l.model.hair = pick(HAIR_TONES, r); if (r() < 0.4) l.model.lipC = pick(LIPS, r); for (const [k, , a, b] of FEATURES) if (r() < 0.4) l.model[k] = +(Math.max(a, Math.min(b, (r() - 0.5) * 0.9))).toFixed(2); }
  l.hair = r() < 0.3 ? 'own' : pick(HAIR, r)[0]; if (l.hair !== 'own' || r() < 0.4) l.colors.hair = pick(HAIRS, r); if (r() < 0.6) l.colors.skin = pick(SKINS, r);
  l.colors.lips = pick(LIPS, r); l.colors.eyes = pick(EYES, r); l.colors.shadow = pick(SHADOWS, r); l.smile = r() * 0.8; l.gloss = r() * 0.5;
  for (const [k] of real ? FIGURE : SHAPE) l.shape[k] = Math.max(lowest(hero, k), Math.min(SLIDER_MAX, +(own[k] + (r() - 0.5) * 0.7).toFixed(2)));
  if (r() < 0.4) l.edits[l.outfit] = { all: { c: pick(COLORS, r), ...(r() < 0.5 ? { m: 1 + Math.floor(r() * 10) } : {}) } }; l.bow = r() < 0.12; l.walk = pick(WALKS, r).id; return l;
}
