// Everything heard is synthesized: a small house / electro loop, heels, camera shutter, applause and clicks.
import { profile } from './store.js';
let ac, out, mus, fx, noise, timer = 0, next = 0, step = 0;
const T = [ // tempo, root notes per bar (semitones from A), scale for the bass, lead
  { n: 'Midnight House', bpm: 122, r: [0, 0, 5, 3], b: [0, null, 0, 0, null, 0, null, 12], w: 'sawtooth', c: [0, 3, 7, 10] },
  { n: 'Chrome Electro', bpm: 128, r: [0, 3, -2, -4], b: [0, 0, 12, 0, 0, 10, 0, 7], w: 'square', c: [0, 7, 12, 15] },
  { n: 'Slow Velvet', bpm: 104, r: [0, -4, 3, -2], b: [0, null, null, 7, null, 0, null, null], w: 'triangle', c: [0, 3, 7, 14] },
  { n: 'Sunset Disco', bpm: 118, r: [0, 5, 7, 3], b: [0, 12, 0, 12, 0, 12, 7, 12], w: 'sawtooth', c: [0, 4, 7, 11] },
];
// Story mode: quieter beds, some of them without drums
const MOODS = {
  bar: { bpm: 96, r: [0, 5, -2, 3], b: [0, null, 7, null, 0, null, 10, null], w: 'triangle', c: [0, 3, 7, 10], soft: 0.55 }, soft: { bpm: 72, r: [0, -4, 3, -2], b: [0, null, null, null, 7, null, null, null], w: 'sine', c: [0, 4, 7, 11], calm: 1 }, club: T[1],
  tense: { bpm: 84, r: [0, 0, 1, 0], b: [0, null, 0, null, 0, null, 1, null], w: 'sawtooth', c: [0, 3, 6, 10], calm: 1, dark: 1 }, triumph: T[0], sad: { bpm: 60, r: [0, -4, -7, -5], b: [0, null, null, null, null, null, null, null], w: 'sine', c: [0, 3, 7, 14], calm: 1 },
}; let theme = null;
export const TRACKS = T.map((t) => t.n);
const hz = (s) => 55 * 2 ** (s / 12);
export function unlock() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; } const C = window.AudioContext ?? window.webkitAudioContext; if (!C) return;
  ac = new C(); out = ac.createGain(); const lim = ac.createDynamicsCompressor(); out.connect(lim); lim.connect(ac.destination); mus = ac.createGain(); fx = ac.createGain(); mus.connect(out); fx.connect(out);
  noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; volume();
}
export function volume() { if (!ac) return; const s = profile.set, m = s.mute ? 0 : 1; mus.gain.setTargetAtTime(s.music * 0.5 * m, ac.currentTime, 0.05); fx.gain.setTargetAtTime(s.sound * m, ac.currentTime, 0.05); }
const env = (t, a, d, v, to) => { const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); g.connect(to); return g; };
const osc = (t, w, f, d, v, to, f2) => { const o = ac.createOscillator(); o.type = w; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); o.connect(env(t, 0.004, d, v, to)); o.start(t); o.stop(t + d + 0.05); };
const hiss = (t, f, q, d, v, to, type = 'bandpass', a = 0.002) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(); s.buffer = noise; b.type = type; b.frequency.value = f; b.Q.value = q; s.connect(b); b.connect(env(t, a, d, v, to)); s.start(t, Math.random() * 0.4); s.stop(t + a + d + 0.05); };
const low = (t, f0, f1, d) => { const b = ac.createBiquadFilter(); b.type = 'lowpass'; b.Q.value = 5; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + d); b.connect(mus); return b; };
function sixteenth(t, i) {
  const S = theme ?? T[profile.set.track % T.length], bar = Math.floor(i / 16) % 4, k = i % 16, root = S.r[bar], long = Math.floor(i / 64), full = long % 4 !== 3;
  if (S.calm) { if (k === 0) for (const c of S.c) osc(t, S.dark ? 'sawtooth' : 'triangle', hz(root + c + 24), 60 / S.bpm * 4, S.dark ? 0.02 : 0.05, S.dark ? low(t, 700, 200, 2) : mus); if (k % 4 === 0 && S.b[k / 2] != null) osc(t, 'sine', hz(root + S.b[k / 2] + 12), 0.9, 0.2, mus); if (!S.dark && (k === 6 || k === 10 || k === 13)) osc(t, 'sine', hz(root + S.c[(i * 5) % 4] + 36), 0.9, 0.05, mus); return; }
  if (k % 4 === 0) osc(t, 'sine', 130, 0.22, 0.9, mus, 42); if (k % 8 === 4) { hiss(t, 1700, 0.8, 0.13, 0.34, mus); hiss(t + 0.012, 2300, 1, 0.09, 0.2, mus); }
  if (k % 4 === 2) hiss(t, 8500, 0.7, 0.07, 0.2, mus, 'highpass'); else if (full) hiss(t, 9500, 0.7, 0.02, 0.07, mus, 'highpass');
  if (k % 2 === 0) { const n = S.b[k / 2]; if (n != null) osc(t, S.w, hz(root + n), 0.16, 0.22, low(t, 900, 160, 0.16)); }
  if (full && [0, 3, 6, 11, 14].includes(k)) for (const c of S.c) osc(t, 'sawtooth', hz(root + c + 24), 0.14, 0.045, low(t, 2600, 500, 0.14));
  if (long % 2 && k % 4 === 1) osc(t, 'triangle', hz(root + S.c[(i * 7) % 4] + 36), 0.3, 0.06, mus);
}
export const music = {
  start() { if (!ac || timer) return; next = ac.currentTime + 0.08; step = 0; timer = setInterval(() => { const d = 60 / (theme ?? T[profile.set.track % T.length]).bpm / 4; if (next < ac.currentTime) next = ac.currentTime + 0.05; while (next < ac.currentTime + 0.16) { sixteenth(next, step++); next += d; } }, 40); },
  stop() { clearInterval(timer); timer = 0; },
  /** Story mode: a mood by name, or null for the chosen track again. */
  mood(n) { theme = MOODS[n] ?? null; },
};
export const sfx = {
  /** One syllable of somebody's voice: no words, only their pitch. */
  voice(f = 200, k = 0) { if (!ac) return; const t = ac.currentTime, p = f * (1 + 0.16 * Math.sin(k * 2.1) + 0.05 * Math.sin(k * 5.3)); osc(t, 'triangle', p, 0.07, 0.07, fx, p * 0.93); osc(t, 'sine', p * 2.02, 0.05, 0.025, fx, p * 1.8); },
  click() { if (ac) osc(ac.currentTime, 'triangle', 900, 0.05, 0.14, fx, 600); },
  heel(v = 1) { if (!ac) return; const t = ac.currentTime; hiss(t, 2600, 1.6, 0.035, 0.24 * v, fx); osc(t, 'sine', 310, 0.04, 0.16 * v, fx, 150); },
  shutter() { if (!ac) return; const t = ac.currentTime; hiss(t, 3400, 1.2, 0.03, 0.6, fx); hiss(t + 0.07, 2300, 1.2, 0.04, 0.5, fx); osc(t + 0.09, 'sine', 2900, 0.5, 0.03, fx, 5200); },
  flash() { if (ac) hiss(ac.currentTime, 4200, 1.4, 0.02, 0.1, fx); },
  applause(s = 3) { if (!ac) return; const t = ac.currentTime; for (let i = 0; i < 90 * s; i++) hiss(t + Math.random() * s, 1100 + Math.random() * 1500, 2, 0.02, 0.05 + 0.1 * Math.random(), fx); },
  swish() { if (ac) hiss(ac.currentTime, 900, 0.8, 0.2, 0.12, fx, 'bandpass', 0.09); },
};
export const pause = () => { ac?.suspend(); }, resume = () => { ac?.resume(); };
