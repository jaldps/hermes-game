// Sound made on the fly. The sea has no music: birds and surf near land, then silence, then your own heart.
let C = null, out, surf, surfG, deepG, noise, muted = false, heart = 0, bird = 2;
export function start() {
  if (C) { if (C.state === 'suspended') C.resume(); return; }
  try { C = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  out = C.createGain(); out.gain.value = muted ? 0 : 0.9; const comp = C.createDynamicsCompressor(); out.connect(comp); comp.connect(C.destination);
  noise = C.createBuffer(1, C.sampleRate * 4, C.sampleRate); const d = noise.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { b = b * 0.97 + (Math.random() * 2 - 1) * 0.12; d[i] = b * 1.6; }
  const loop = (type, f, g) => { const s = C.createBufferSource(); s.buffer = noise; s.loop = true; const q = C.createBiquadFilter(); q.type = type; q.frequency.value = f; const v = C.createGain(); v.gain.value = g; s.connect(q); q.connect(v); v.connect(out); s.start(0, Math.random() * 3); return [q, v]; };
  [surf, surfG] = loop('lowpass', 900, 0); [, deepG] = loop('lowpass', 130, 0);
}
export function setMuted(m) { muted = m; if (out) out.gain.setTargetAtTime(m ? 0 : 0.9, C.currentTime, 0.05); }
export function suspend() { C?.suspend(); } export function resume() { C?.resume(); }
function tone(f, t, g, type = 'sine', to = f, at = 0) { if (!C) return; const o = C.createOscillator(), v = C.createGain(), n = C.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), n + t); v.gain.setValueAtTime(0.0001, n); v.gain.exponentialRampToValueAtTime(g, n + 0.012); v.gain.exponentialRampToValueAtTime(0.0001, n + t); o.connect(v); v.connect(out); o.start(n); o.stop(n + t + 0.05); }
function wash(t, g, f0, f1, type = 'bandpass', at = 0) { if (!C) return; const s = C.createBufferSource(), q = C.createBiquadFilter(), v = C.createGain(), n = C.currentTime + at; s.buffer = noise; q.type = type; q.Q.value = 0.8; q.frequency.setValueAtTime(f0, n); q.frequency.exponentialRampToValueAtTime(f1, n + t); v.gain.setValueAtTime(0.0001, n); v.gain.exponentialRampToValueAtTime(g, n + 0.03); v.gain.exponentialRampToValueAtTime(0.0001, n + t); s.connect(q); q.connect(v); v.connect(out); s.start(n, Math.random() * 3); s.stop(n + t + 0.05); }
export const sfx = {
  stroke: () => wash(0.34, 0.16, 1500, 500), splash: () => { wash(0.7, 0.9, 2400, 400); tone(150, 0.25, 0.2, 'sine', 60); }, enter: () => { wash(1.1, 1, 1800, 300); tone(120, 0.4, 0.3, 'sine', 50); },
  catch: () => { wash(0.25, 0.5, 3000, 900); tone(420, 0.12, 0.2, 'triangle', 640); tone(640, 0.16, 0.18, 'triangle', 860, 0.09); }, tug: () => { wash(0.25, 0.5, 1400, 600); tone(95, 0.14, 0.3, 'sine', 70); }, escaped: () => { wash(0.5, 0.5, 900, 2600); tone(330, 0.3, 0.14, 'triangle', 170); },
  coin: (i = 0) => { const f = 1180 * Math.pow(1.06, i % 9); tone(f, 0.1, 0.13, 'square'); tone(f * 1.5, 0.3, 0.13, 'sine', f * 1.5, 0.05); }, lucky: () => [0, 4, 7, 12, 16].forEach((n, i) => tone(660 * Math.pow(2, n / 12), 0.3, 0.16, 'triangle', undefined, i * 0.07)),
  open: () => { wash(0.18, 0.5, 2200, 800); tone(190, 0.1, 0.25, 'sine', 120); }, buy: () => { tone(392, 0.16, 0.2, 'triangle'); tone(588, 0.3, 0.2, 'triangle', 588, 0.1); wash(0.2, 0.2, 800, 2400); }, no: () => tone(180, 0.18, 0.2, 'triangle', 130), tap: () => tone(520, 0.06, 0.12, 'triangle', 420),
  fin: () => { tone(73, 1.6, 0.5, 'sawtooth', 69); tone(110, 1.5, 0.22, 'sine', 104); wash(1.2, 0.5, 300, 120, 'lowpass'); }, sink: () => { tone(98, 1.1, 0.6, 'sawtooth', 41); wash(0.9, 0.7, 700, 90, 'lowpass'); }, charge: () => { tone(55, 1.2, 0.55, 'sawtooth', 82); }, dodge: () => wash(0.6, 1, 500, 2200),
  bait: () => { wash(0.4, 0.6, 1600, 500); tone(260, 0.2, 0.2, 'sine', 120); }, eat: () => { for (let i = 0; i < 3; i++) wash(0.08, 0.5, 1400, 700, 'bandpass', i * 0.13); }, bite: () => { wash(1.3, 1.4, 900, 80, 'lowpass'); tone(64, 1.2, 0.8, 'sawtooth', 28); }, safe: () => [0, 5, 9].forEach((n, i) => tone(330 * Math.pow(2, n / 12), 0.5, 0.15, 'triangle', undefined, i * 0.11)), goal: () => [0, 4, 7, 12].forEach((n, i) => tone(440 * Math.pow(2, n / 12), 0.6, 0.2, 'triangle', undefined, i * 0.13)),
};
/** land: metres to the beach · aware: 0..1, how interested the shark is · danger: 0..3 · wet */
export function ambience(dt, { land, aware, danger, wet }) {
  if (!C) return; const n = C.currentTime, near = Math.max(0, 1 - Math.max(0, land) / 32), swell = 0.75 + Math.sin(n * 0.75) * 0.25;
  surfG.gain.setTargetAtTime((0.16 + near * 0.5) * swell * (danger > 1 ? 0.45 : 1), n, 0.3); surf.frequency.setTargetAtTime(350 + near * 900, n, 0.4); deepG.gain.setTargetAtTime(wet ? Math.min(0.9, Math.max(0, land) / 50) : 0, n, 0.6);
  bird -= dt; if (bird <= 0) { bird = 1.2 + Math.random() * 3.5; if (near > 0.1 && !danger && Math.random() > aware * 1.25) { const f = 1900 + Math.random() * 1400; for (let i = 0; i < 2 + Math.random() * 3; i++) tone(f, 0.1, 0.035 * near + 0.008, 'sine', f * (0.72 + Math.random() * 0.5), i * 0.15); } }
  heart -= dt; if (danger && heart <= 0) { heart = [1, 0.95, 0.62, 0.43][danger]; const g = [0, 0.35, 0.65, 0.9][danger]; tone(62, 0.16, g, 'sine', 42); tone(54, 0.18, g * 0.75, 'sine', 38, heart * 0.27); }
}
