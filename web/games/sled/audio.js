// All sound is synthesised: an original looping winter tune, sleigh bells, sled hiss and effects.
import { S } from './store.js';
let ctx, master, musicBus, sfxBus, noiseBuf, windGain, windFilter, timer = null, next = 0, beat = 0, playing = false, tempo = 126;
export function unlock() {
  if (ctx) { if (ctx.state === 'suspended' && !document.hidden) ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const comp = ctx.createDynamicsCompressor(); master = ctx.createGain(); master.connect(comp); comp.connect(ctx.destination);
    musicBus = ctx.createGain(); sfxBus = ctx.createGain(); musicBus.connect(master); sfxBus.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const w = ctx.createBufferSource(); w.buffer = noiseBuf; w.loop = true; windFilter = ctx.createBiquadFilter(); windFilter.type = 'bandpass'; windFilter.frequency.value = 900; windFilter.Q.value = 0.6; windGain = ctx.createGain(); windGain.gain.value = 0;
    w.connect(windFilter); windFilter.connect(windGain); windGain.connect(sfxBus); w.start();
    apply(); if (playing) music(true);
  } catch (e) { ctx = null; }
}
export function apply() { if (!ctx) return; master.gain.value = S.mute ? 0 : 0.8; musicBus.gain.value = S.music === false ? 0 : 0.42; }
export function suspend(on) { if (ctx) on ? ctx.suspend() : ctx.resume(); }
export function slide(speed, ground) { if (!ctx) return; const t = ctx.currentTime; windGain.gain.setTargetAtTime(speed ? (ground ? 0.075 : 0.03) : 0, t, 0.08); windFilter.frequency.setTargetAtTime(ground ? 700 + speed * 45 : 420 + speed * 14, t, 0.08); }
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
function tone(f, t, dur, type, g, bus = sfxBus, to = 0, atk = 0.004) {
  const o = ctx.createOscillator(), a = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(g, t + atk); a.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(a); a.connect(bus); o.start(t); o.stop(t + dur + 0.02);
}
function noise(t, dur, freq, g, type = 'bandpass', q = 1, to = 0, bus = sfxBus) {
  const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), a = ctx.createGain(); n.buffer = noiseBuf; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(freq, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur);
  a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(0.0001, t + dur); n.connect(f); f.connect(a); a.connect(bus); n.start(t, Math.random() * 0.5); n.stop(t + dur + 0.02);
}
// ---- effects ----
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
const FX = {
  coin: (t, n = 0) => { const f = hz(79 + SCALE[Math.min(n, 10)]); tone(f, t, 0.12, 'triangle', 0.16); tone(f * 2, t + 0.03, 0.16, 'sine', 0.09); },
  lane: (t) => noise(t, 0.13, 1800, 0.16, 'bandpass', 1.2, 700),
  jump: (t, b) => { tone(b ? 260 : 330, t, 0.22, 'sine', 0.2, sfxBus, b ? 980 : 720); noise(t, 0.18, 900, 0.1, 'bandpass', 1, 2600); },
  duck: (t) => noise(t, 0.24, 2400, 0.17, 'bandpass', 1, 500),
  land: (t) => { noise(t, 0.16, 500, 0.3, 'lowpass', 0.7, 120); tone(120, t, 0.12, 'sine', 0.25, sfxBus, 55); },
  stumble: (t) => { noise(t, 0.3, 900, 0.4, 'lowpass', 0.8, 150); tone(210, t, 0.25, 'square', 0.12, sfxBus, 70); tone(95, t, 0.3, 'sine', 0.4, sfxBus, 45); },
  crash: (t) => { noise(t, 0.6, 1500, 0.55, 'lowpass', 0.7, 90); tone(140, t, 0.5, 'sawtooth', 0.2, sfxBus, 38); FX.roar(t + 0.25); },
  roar: (t) => { for (const d of [0, 0.02, 0.045]) tone(150 + d * 500, t + d, 0.65, 'sawtooth', 0.1, sfxBus, 62, 0.08); noise(t, 0.6, 420, 0.22, 'bandpass', 1.5, 200); },
  power: (t) => [0, 4, 7, 12].forEach((s, i) => tone(hz(72 + s), t + i * 0.055, 0.22, 'triangle', 0.16)),
  shield: (t) => { [90, 86, 81, 78].forEach((m, i) => tone(hz(m), t + i * 0.04, 0.25, 'sine', 0.14)); noise(t, 0.35, 5200, 0.2, 'highpass'); },
  rumble: (t) => { noise(t, 1.1, 160, 0.3, 'lowpass', 0.8, 70); for (let i = 0; i < 4; i++) tone(95 - i * 6, t + i * 0.16, 0.14, 'triangle', 0.16, sfxBus, 55); },
  crack: (t) => { noise(t, 0.12, 4200, 0.28, 'highpass', 1); noise(t + 0.05, 0.3, 1400, 0.24, 'bandpass', 1.4, 300); tone(900, t, 0.16, 'triangle', 0.1, sfxBus, 180); },
  splash: (t) => { noise(t, 0.4, 1500, 0.34, 'bandpass', 0.7, 320); },
  growl: (t) => { for (const d of [0, 0.03]) tone(112 + d * 400, t + d, 0.8, 'sawtooth', 0.055, sfxBus, 58, 0.16); noise(t, 0.7, 260, 0.13, 'bandpass', 1.5, 130); },
  skill: (t, n = 1) => { const f = hz(76 + SCALE[Math.min(n, 10)]); tone(f, t, 0.1, 'square', 0.045); tone(f * 1.5, t + 0.05, 0.16, 'triangle', 0.12); },
  win: (t) => [0, 4, 7, 12, 16].forEach((s, i) => { tone(hz(67 + s), t + i * 0.08, 0.4, 'triangle', 0.17); tone(hz(79 + s), t + i * 0.08, 0.3, 'sine', 0.07); }),
  ask: (t) => { for (const [m, d] of [[88, 0], [84, 0.16], [88, 0.32]]) { tone(hz(m), t + d, 0.4, 'sine', 0.11); tone(hz(m) * 2.76, t + d, 0.16, 'sine', 0.035); } },
  toss: (t) => noise(t, 0.3, 700, 0.2, 'bandpass', 1.1, 2400),
  home: (t, n = 1) => { const k = Math.min(n, 6); [0, 4, 7, 12].forEach((s, i) => { tone(hz(72 + k + s), t + i * 0.065, 0.42, 'triangle', 0.15); tone(hz(84 + k + s), t + i * 0.065, 0.3, 'sine', 0.06); }); tone(160, t, 0.12, 'sine', 0.22, sfxBus, 70); },
  horn: (t) => { for (const m of [57, 61, 64]) { tone(hz(m), t, 0.32, 'square', 0.05, sfxBus, 0, 0.03); tone(hz(m), t + 0.4, 0.5, 'square', 0.05, sfxBus, 0, 0.03); } },
  click: (t) => { tone(620, t, 0.07, 'triangle', 0.18, sfxBus, 880); },
  buy: (t) => [0, 7, 12, 16, 19].forEach((s, i) => tone(hz(67 + s), t + i * 0.07, 0.35, 'triangle', 0.16)),
  tick: (t) => tone(760, t, 0.09, 'sine', 0.2),
};
export function sfx(name, arg) { if (ctx && !S.mute && ctx.state === 'running') FX[name]?.(ctx.currentTime + 0.001, arg); }
// ---- music: 8 bars, sixteenth-note scheduler ----
const CH = [[50, 'M'], [57, 'M'], [59, 'm'], [55, 'M'], [50, 'M'], [54, 'm'], [55, 'M'], [57, 'M']];
const TUNE = [[74, 0, 78, 0, 81, 0, 0, 78, 0, 76, 0, 74, 0, 0, 76, 0], [73, 0, 76, 0, 81, 0, 0, 76, 0, 0, 69, 0, 73, 0, 0, 0], [74, 0, 0, 78, 0, 0, 83, 0, 81, 0, 78, 0, 74, 0, 0, 0], [79, 0, 78, 0, 74, 0, 0, 71, 0, 0, 74, 0, 76, 0, 78, 0], [81, 0, 0, 86, 0, 0, 85, 0, 81, 0, 78, 0, 81, 0, 0, 0], [78, 0, 81, 0, 78, 0, 73, 0, 0, 0, 69, 0, 73, 0, 0, 0], [71, 0, 74, 0, 79, 0, 0, 78, 0, 74, 0, 71, 0, 0, 74, 0], [76, 0, 0, 76, 0, 0, 78, 0, 76, 0, 73, 0, 69, 0, 73, 0]];
function sched() {
  while (next < ctx.currentTime + 0.18) {
    const s = beat % 16, bar = Math.floor(beat / 16) % 8, loop = Math.floor(beat / 128) % 2, [root, q] = CH[bar], tri = [0, q === 'M' ? 4 : 3, 7, 12], t = next, st = 60 / tempo / 4, B = musicBus;
    const calm = feel === 'rest', hot = feel === 'moment';                // the drums rest with the player and double up in a big moment
    if (hot && s % 2 === 1) noise(t, 0.05, 2600, 0.1, 'bandpass', 1, 0, B); if (hot && s % 4 === 0) tone(hz(root - 24), t, st * 3, 'sawtooth', 0.07, B);
    if (s % 4 === 0 && !calm) { tone(150, t, 0.13, 'sine', 0.5, B, 48); }
    if (s % 8 === 4 && !calm) noise(t, 0.12, 1900, 0.16, 'bandpass', 0.8, 0, B);
    if (s % 2 === 0) noise(t, 0.05, 7800, s % 4 === 2 ? 0.13 : 0.07, 'highpass', 1, 0, B);          // sleigh bells
    if (s % 4 === 2 || s % 8 === 0) tone(hz(root - 12), t, st * 1.8, 'triangle', 0.34, B);
    if (s % 8 === 0) for (const k of tri) tone(hz(root + 12 + k), t, st * 7.5, 'sine', 0.045, B, 0, 0.09);
    tone(hz(root + 24 + tri[(s * 3) % 4]), t, st * 1.4, 'triangle', 0.045, B);
    const m = TUNE[bar][s]; if (m) { tone(hz(m), t, st * 3.2, loop ? 'triangle' : 'sine', 0.15, B); tone(hz(m + 12), t, st * 2, 'sine', 0.05, B); }
    next += st; beat++;
  }
}
export function music(on, bpm) { playing = on; if (bpm) tempo = bpm; if (!ctx) return; if (on && !timer) { next = ctx.currentTime + 0.05; timer = setInterval(sched, 45); } if (!on && timer) { clearInterval(timer); timer = null; } }
let feel = ''; export function mood(k) { feel = k; }
export function setTempo(b) { tempo = b; }
