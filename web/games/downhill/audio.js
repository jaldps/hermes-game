// All sound is synthesised: an original driving race loop, engines, tyre rumble, wind and effects.
import { store as S } from './store.js';
let ctx, master, musicBus, sfxBus, noiseBuf, windGain, windFilter, timer = null, next = 0, beat = 0, playing = false, tempo = 138;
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
export function apply() { if (!ctx) return; master.gain.value = S.sound ? 0.8 : 0; musicBus.gain.value = S.music === false ? 0 : 0.36; }
export function suspend(on) { if (ctx) on ? ctx.suspend() : ctx.resume(); }
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
function tone(f, t, dur, type, g, bus = sfxBus, to = 0, atk = 0.004) {
  const o = ctx.createOscillator(), a = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(g, t + atk); a.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(a); a.connect(bus); o.start(t); o.stop(t + dur + 0.02);
}
function noise(t, dur, freq, g, type = 'bandpass', q = 1, to = 0, bus = sfxBus) {
  const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), a = ctx.createGain(); n.buffer = noiseBuf; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(freq, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur);
  a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(0.0001, t + dur); n.connect(f); f.connect(a); a.connect(bus); n.start(t, Math.random() * 0.5); n.stop(t + dur + 0.02);
}
// ---- continuous sound: two engines (the player's and the nearest rival's), wind, tyres, skid ----
let tyre, skid, mine, other;
function layer(type, f, q) { const n = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noiseBuf; n.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; n.connect(b); b.connect(g); g.connect(sfxBus); n.start(); return { b, g }; }
/** a twin: a rough low note with its half and a slightly sharp partner, opened up by the throttle */
function engine() {
  const g = ctx.createGain(), b = ctx.createBiquadFilter(), o = [['sawtooth', 1, 0.5], ['square', 0.5, 0.42], ['sawtooth', 1.507, 0.2]].map(([type, k, a]) => { const x = ctx.createOscillator(), v = ctx.createGain(); x.type = type; x.frequency.value = 40 * k; v.gain.value = a; x.connect(v); v.connect(b); x.start(); return [x, k]; });
  b.type = 'lowpass'; b.Q.value = 1.4; b.frequency.value = 400; g.gain.value = 0; b.connect(g); g.connect(sfxBus); return { o, b, g };
}
const GEARS = [0, 13, 23, 33, 43, 200];
/** engine note (Hz) at speed v: it climbs through each gear and drops at the change */
function note(v, boost) { let i = 0; while (v >= GEARS[i + 1]) i++; const a = GEARS[i], z = i === 4 ? 64 : GEARS[i + 1], k = Math.min(1.1, (v - a) / (z - a)); return (i ? 74 + i * 5 : 38) + k * (i ? 62 : 92) + (boost ? 16 : 0); }
function drive(e, hz, open, gain, t) { for (const [x, k] of e.o) x.frequency.setTargetAtTime(hz * k, t, 0.045); e.b.frequency.setTargetAtTime(260 + hz * (open ? 9 : 4), t, 0.06); e.g.gain.setTargetAtTime(gain, t, 0.05); }
export function ride(r, dt, all = []) {
  if (!ctx || ctx.state !== 'running') return; if (!tyre) { tyre = layer('lowpass', 300, 0.8); skid = layer('bandpass', 1500, 2.2); mine = engine(); other = engine(); }
  const t = ctx.currentTime, v = r ? r.v : 0, g = r && !r.air && r.crashT <= 0;
  windGain.gain.setTargetAtTime(v ? Math.min(0.17, v * v * 0.00006) : 0, t, 0.1); windFilter.frequency.setTargetAtTime(420 + v * 24, t, 0.1);
  tyre.g.gain.setTargetAtTime(g ? Math.min(0.12, v * 0.0026) * (r.offTrail ? 2.4 : 1) : 0, t, 0.05); tyre.b.frequency.setTargetAtTime(150 + v * 9, t, 0.05);
  skid.g.gain.setTargetAtTime(g && v > 4 ? (r.braking ? 0.09 : 0) + Math.max(r.skid || 0, r.drifting ? 1 : 0) * 0.12 : 0, t, 0.04);
  drive(mine, note(v, r?.boostT > 0) * (r?.air ? 1.12 : 1), r && !r.braking, r ? (r.crashT > 0 ? 0.05 : r.boostT > 0 ? 0.2 : 0.15) : 0, t);
  let o = null, m = 40; if (r) for (const q of all) if (q !== r && !q.out && q.crashT <= 0 && Math.abs(q.s - r.s) < m) { m = Math.abs(q.s - r.s); o = q; }
  drive(other, o ? note(o.v, o.boostT > 0) * 0.92 * (1 + Math.max(-0.2, Math.min(0.2, (o.s < r.s ? 1 : -1) * (o.v - v) / 90))) : 60, true, o ? 0.11 * (1 - m / 40) ** 2 : 0, t);
}
const FX = {
  whoosh: (t) => { noise(t, 0.42, 2200, 0.34, 'bandpass', 0.8, 260); tone(300, t, 0.4, 'sawtooth', 0.05, sfxBus, 170); },
  swing: (t, k = 1) => noise(t, 0.16, 900, 0.12 * k, 'bandpass', 1.2, 2600), hit: (t, k = 1) => { noise(t, 0.09, 1500, 0.32 * k, 'lowpass', 0.8, 300); tone(170, t, 0.13, 'sine', 0.32 * k, sfxBus, 60); if (k > 0.9) tone(620, t, 0.3, 'triangle', 0.09, sfxBus, 560); },
  siren: (t, k = 1) => { tone(620, t, 0.3, 'triangle', 0.05 * k, sfxBus, 820); tone(820, t + 0.3, 0.3, 'triangle', 0.05 * k, sfxBus, 620); },
  count: (t) => tone(440, t, 0.18, 'square', 0.11), go: (t) => { tone(880, t, 0.5, 'square', 0.12); FX.cheer(t); },
  hop: (t) => noise(t, 0.14, 800, 0.16, 'bandpass', 1, 1900), pop: (t) => { tone(300, t, 0.24, 'sine', 0.2, sfxBus, 900); noise(t, 0.2, 700, 0.18, 'bandpass', 1, 2400); },
  land: (t, k = 0.5) => { noise(t, 0.18, 420, 0.22 + 0.3 * k, 'lowpass', 0.8, 90); tone(110, t, 0.14, 'sine', 0.2 + 0.25 * k, sfxBus, 48); },
  trickStart: (t) => noise(t, 0.3, 900, 0.14, 'bandpass', 1.5, 3000), trick: (t) => { [0, 4, 7, 12].forEach((s, i) => tone(hz(76 + s), t + i * 0.05, 0.22, 'triangle', 0.15)); FX.cheer(t, 0.5); },
  boost: (t) => { noise(t, 0.7, 500, 0.3, 'bandpass', 0.9, 3800); tone(90, t, 0.6, 'sawtooth', 0.12, sfxBus, 320, 0.03); },
  crash: (t) => { noise(t, 0.5, 1400, 0.5, 'lowpass', 0.7, 100); tone(150, t, 0.35, 'square', 0.13, sfxBus, 42); for (let i = 0; i < 4; i++) tone(1500 + i * 430, t + 0.07 * i, 0.12, 'triangle', 0.06); },
  bump: (t) => { noise(t, 0.12, 700, 0.25, 'lowpass', 1); tone(180, t, 0.1, 'square', 0.07, sfxBus, 90); }, wall: (t) => noise(t, 0.16, 1100, 0.24, 'bandpass', 1, 300),
  up: (t) => { tone(hz(79), t, 0.1, 'triangle', 0.15); tone(hz(84), t + 0.08, 0.18, 'triangle', 0.15); }, down: (t) => { tone(hz(72), t, 0.12, 'triangle', 0.11); tone(hz(67), t + 0.09, 0.18, 'triangle', 0.11); },
  checkpoint: (t) => { [72, 76, 79, 84].forEach((m, i) => tone(hz(m), t + i * 0.06, 0.3, 'triangle', 0.14)); FX.cheer(t, 0.6); }, draft: (t) => noise(t, 0.35, 1800, 0.1, 'bandpass', 2, 900),
  win: (t) => { [67, 72, 76, 79, 84, 88].forEach((m, i) => tone(hz(m), t + i * 0.1, 0.5, 'triangle', 0.15)); FX.cheer(t); FX.cheer(t + 0.8); }, lose: (t) => [67, 65, 62, 60].forEach((m, i) => tone(hz(m), t + i * 0.16, 0.35, 'triangle', 0.14)),
  cheer: (t, k = 1) => { for (let i = 0; i < 5; i++) noise(t + i * 0.07, 0.8, 900 + i * 260, 0.05 * k, 'bandpass', 2.5, 1300); },
  click: (t) => tone(520, t, 0.06, 'triangle', 0.18, sfxBus, 760), buy: (t) => [0, 7, 12, 16].forEach((s, i) => tone(hz(69 + s), t + i * 0.07, 0.3, 'triangle', 0.16)), no: (t) => tone(190, t, 0.16, 'square', 0.08, sfxBus, 130),
};
export function sfx(name, arg) { if (ctx && S.sound && ctx.state === 'running') FX[name]?.(ctx.currentTime + 0.001, arg); }
// ---- music: E minor, 8 bars, sixteenth-note scheduler; calm=true (menu) drops the drums ----
let calm = true; export function setCalm(c) { calm = c; tempo = c ? 104 : 140; }
const CH = [[40, 0], [40, 0], [36, 1], [38, 1], [40, 0], [43, 1], [36, 1], [35, 1]];
const BASS = [1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0], LEAD = [[76, 0, 0, 79, 0, 0, 83, 0, 81, 0, 79, 0, 78, 0, 76, 0], [74, 0, 0, 76, 0, 0, 0, 0, 71, 0, 0, 74, 0, 0, 0, 0], [76, 0, 0, 79, 0, 0, 84, 0, 83, 0, 79, 0, 76, 0, 79, 0], [78, 0, 0, 81, 0, 0, 0, 0, 78, 0, 74, 0, 78, 0, 0, 0], [83, 0, 0, 88, 0, 0, 86, 0, 83, 0, 81, 0, 79, 0, 83, 0], [86, 0, 0, 83, 0, 0, 0, 0, 79, 0, 81, 0, 83, 0, 0, 0], [84, 0, 83, 0, 79, 0, 0, 76, 0, 0, 79, 0, 84, 0, 0, 0], [83, 0, 0, 81, 0, 0, 78, 0, 75, 0, 78, 0, 83, 0, 0, 0]];
function sched() {
  while (next < ctx.currentTime + 0.18) {
    const s = beat % 16, bar = Math.floor(beat / 16) % 8, loop = Math.floor(beat / 128) % 3, [root, maj] = CH[bar], tri = [0, maj ? 4 : 3, 7, 12], t = next, st = 60 / tempo / 4, B = musicBus;
    if (!calm) {
      if (s % 4 === 0) tone(160, t, 0.14, 'sine', 0.6, B, 46);
      if (s % 8 === 4) { noise(t, 0.15, 1700, 0.24, 'bandpass', 0.7, 0, B); tone(210, t, 0.08, 'triangle', 0.14, B, 130); }
      if (s % 2 === 0) noise(t, 0.04, 8200, s % 4 === 2 ? 0.12 : 0.06, 'highpass', 1, 0, B);
      if (bar === 7 && s > 11) noise(t, 0.07, 1500, 0.2, 'bandpass', 0.8, 0, B);
      if (BASS[s]) { tone(hz(root), t, st * 1.5, 'sawtooth', 0.13, B); tone(hz(root - 12), t, st * 1.6, 'sine', 0.3, B); }
      if (s % 8 === 0 || s % 8 === 3) for (const k of [0, 7, 12]) tone(hz(root + 12 + k), t, st * 2.4, 'sawtooth', 0.035, B);
    } else if (s === 0) for (const k of tri) tone(hz(root + 24 + k), t, st * 15, 'triangle', 0.05, B, 0, 0.3);
    tone(hz(root + 36 + tri[(s * 3) % 4]), t, st * 1.6, 'triangle', calm ? 0.055 : 0.035, B);
    const m = LEAD[bar][s]; if (m && loop > 0 && !calm) { tone(hz(m), t, st * 3.4, 'square', 0.05, B, 0, 0.01); tone(hz(m) * 1.004, t, st * 3.2, 'triangle', 0.09, B); }
    next += st; beat++;
  }
}
export function music(on) { playing = on; if (!ctx) return; if (on && !timer) { next = ctx.currentTime + 0.05; timer = setInterval(sched, 45); } if (!on && timer) { clearInterval(timer); timer = null; } }
