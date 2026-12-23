// Frostline Dash — ties the rules (game.js) to world, characters, camera, effects, sound and interface.
import * as THREE from 'three';
import { setOrientation, onBack, onPauseResume, goHome, params, vibrate } from '../../shared/platform.js';
import { initRender, renderFrame, R, CURVE, applyTod, followShadow, setQuality, resize, flash } from './render.js';
import { initMaterials, updateGlow } from './materials.js';
import { World } from './world.js';
import { Obstacles } from './obstacles.js';
import { buildRider, buildSled, poseRider, buildYeti, poseYeti } from './character.js';
import { CHARACTERS, SLEDS, MISSIONS, LANES, POWER_TIME, DUCK_TIME, REBASE, SPEED0, SPEEDMAX } from './config.js';
import { Game } from './game.js';
import { FX, SNOW, GOLD, ICE } from './fx.js';
import * as A from './audio.js';
import * as UI from './ui.js';
import { S, persist, noSave } from './store.js';

const Q = { auto: params.get('autoplay') === '1', scene: params.get('scene'), seed: params.has('seed') ? parseInt(params.get('seed'), 10) || 1 : null, fixed: params.get('fixedstep') === '1', warp: parseFloat(params.get('warp') || '0') || 0, tod: params.get('tod') };
if (Q.auto || Q.scene) noSave();
setOrientation('portrait');
await document.fonts.ready;
initRender(document.getElementById('gl'), S.quality || 'high'); initMaterials();
const scene = R.scene, world = new World(scene), obstacles = new Obstacles(scene), fx = new FX(scene);
const lerp = (a, b, k) => a + (b - a) * k, damp = (a, b, r, dt) => lerp(a, b, 1 - Math.exp(-r * dt));
let paused = false, resumeT = 0, uiT = 0, shake = 0, slow = 1, banked = 0, tab = 'rider', view = { rider: 0, sled: 0 }, horn = null, wasBest = 0, tNow = 0, lean = 0;

// ---- rider ----
const player = new THREE.Group(); scene.add(player); let rig, sled;
function dress(ci, si) {
  if (rig) { player.remove(rig.root, sled); for (const o of [rig.root, sled]) o.traverse((m) => m.geometry?.dispose()); }
  rig = buildRider(CHARACTERS[ci]); sled = buildSled(SLEDS[si]); player.add(sled, rig.root); poseRider(rig, { t: 0, lean: 0, speed: 0, idle: true, reset: true }, 0.016);
}
const idx = (list, id) => Math.max(0, list.findIndex((c) => c.id === id));
const wear = () => { view = { rider: idx(CHARACTERS, S.char), sled: idx(SLEDS, S.sled) }; dress(view.rider, view.sled); };
const yeti = buildYeti(); scene.add(yeti.root); const Y = { x: 0, d: 9 };

// ---- missions: three at a time; every three completed raise the permanent score multiplier ----
if (!S.missions) S.missions = {}; for (const m of MISSIONS) S.missions[m.k] ??= { i: 0, v: 0 };
const ONE_RUN = { coins: (g) => g.coins, dist: (g) => g.dist, score: (g) => g.score }, active = () => MISSIONS.filter((m) => S.missions[m.k].i < m.n.length).sort((a, b) => S.missions[a.k].i - S.missions[b.k].i).slice(0, 3);
const baseMult = () => 1 + Math.floor((S.multLevel || 0) / 3), label = (m, n) => m.t.replace('{n}', n.toLocaleString('en-US')).replace(/ 1 times/, ' once');
const seen = {};
function missions() {
  for (const m of active()) {
    const s = S.missions[m.k], n = m.n[s.i]; if (ONE_RUN[m.k]) s.v = Math.floor(ONE_RUN[m.k](game)); else { const c = game.stats[m.k]; s.v += c - (seen[m.k] || 0); seen[m.k] = c; }
    if (s.v >= n) { const pay = 60 * (s.i + 1); s.i++; s.v = 0; S.coins += pay; const b = baseMult(); S.multLevel = (S.multLevel || 0) + 1; game.base = baseMult(); persist(); UI.toast(label(m, n), baseMult() > b ? `+${pay} coins, multiplier now x${baseMult()}` : `+${pay} coins`); A.sfx('buy'); }
  }
  for (const k in game.stats) seen[k] = game.stats[k];
}
const missionList = () => active().map((m) => ({ t: label(m, m.n[S.missions[m.k].i]), v: S.missions[m.k].v, n: m.n[S.missions[m.k].i] }));

// ---- what the rules report ----
const at = (o, y = 1) => [o.x, y, o.z];
const EV = {
  lane: () => { A.sfx('lane'); UI.hint(null); }, jump: (b) => { A.sfx('jump', b); UI.hint(null); fx.burst(game.x, game.y + 0.1, game.z + 0.4, b ? 16 : 8, b ? ICE : SNOW, 2.4, 0.16, 0.4, -game.speed * 0.5); }, duck: () => { A.sfx('duck'); UI.hint(null); },
  land: (v) => { A.sfx('land'); fx.burst(game.x, game.y + 0.1, game.z, v < -12 ? 18 : 9, SNOW, 2.8, 0.2, 0.45, -game.speed * 0.6); if (v < -15) shake = Math.max(shake, 0.12); squash = 1; },
  coin: (c) => { A.sfx('coin', game.chain - 1); fx.burst(c.x, c.y, c.z - 0.6, 4, GOLD, 2.6, 0.12, 0.3, -game.speed * 0.8); if (game.chain === 25) UI.pop('Coin streak!', '#ffcb3d'); },
  power: (p) => { A.sfx('power'); fx.burst(...at(p, p.y), 22, ICE, 5, 0.2, 0.5, -game.speed * 0.8); UI.pop({ magnet: 'Magnet!', kite: 'Kite glide!', x2: 'Double score!', shield: 'Ice shield!', boots: 'Super jump!' }[p.kind], '#bfeaff'); buzz(25); },
  under() {}, kiteEnd() {}, horn: (o) => { A.sfx('horn'); horn = o; }, hint: (k) => { UI.hint(k); hintT = 2.6; },
  stumble: (o) => { A.sfx('stumble'); A.sfx('roar'); shake = 0.5; slow = 0.45; buzz(60); fx.burst(o.x, 1, Math.min(o.z, game.z) - 0.4, 34, SNOW, 6, 0.3, 0.7, -game.speed * 0.5); UI.hint(null); UI.pop('Watch out!', '#ff8a78'); if (game.tutorial) game.stumbleT = 0; },
  shieldBreak: (o) => { A.sfx('shield'); shake = 0.3; buzz(40); fx.burst(game.x, 1.2, game.z, 40, ICE, 6, 0.24, 0.7, -game.speed * 0.6); fx.burst(o.x, 1, game.z - 1, 20, SNOW, 5, 0.28, 0.6, -game.speed * 0.5); UI.pop('Saved!', '#8fe3ff'); },
  crash: () => { UI.hint(null); A.sfx('crash'); A.music(false); A.slide(0); shake = 0.9; slow = 0.35; buzz(160); fx.burst(game.x, 0.8, game.z - 0.6, 60, SNOW, 7, 0.34, 0.9); },
  over: finish,
};
let squash = 0, hintT = 0, silent = false; const buzz = (ms) => { if (!Q.auto) vibrate(ms); };
const inTunnel = (z) => world.biomeAt(z) === 'tunnel' || world.biomeAt(z - 6) === 'tunnel' || world.biomeAt(z + 3) === 'tunnel';
const game = new Game(obstacles, (e, d) => { if (!silent) EV[e]?.(d); else if (e === 'over') silentOver = true; }, inTunnel); let silentOver = false;

// ---- flow ----
const TOD = ['golden', 'day', 'night'];
function start() {
  const seed = Q.seed ?? (Math.random() * 1e6 | 0), first = !S.tutorial && !Q.auto; if (view.rider !== idx(CHARACTERS, S.char) || view.sled !== idx(SLEDS, S.sled)) wear();
  setTod(Q.tod || TOD[(S.runs || 0) % 3]); world.reset(seed); world.update(0); game.reset(seed, first, baseMult());
  UI.hint(null); S.runs = (S.runs || 0) + 1; persist(); for (const k in seen) delete seen[k];
  banked = 0; wasBest = S.best || 0; paused = false; resumeT = 0; shake = 0; slow = 1; horn = null; Y.d = 3; Y.x = 0; lean = 0; player.rotation.set(0, 0, 0); rig.root.position.set(0, 0, 0); rig.root.rotation.set(0, 0, 0); sled.position.set(0, 0, 0); sled.rotation.set(0, 0, 0);
  R.camera.position.set(0, 4.4, 6.4); UI.show(null); UI.hud(true); A.music(true, 126);
}
let todNow = ''; function setTod(n) { if (todNow === n) return; todNow = n; applyTod(n); updateGlow(); }
function bank() { S.coins = (S.coins || 0) + game.coins - banked; banked = game.coins; S.best = Math.max(S.best || 0, Math.floor(game.score)); persist(); }
const cost = () => 50 * 2 ** game.revives;
function finish() {
  missions(); bank(); if (Q.auto && Q.scene !== 'over') { start(); return; }
  if (game.dist > 160 && game.tutorial) { S.tutorial = 1; persist(); }
  UI.hud(false); UI.over({ score: game.score, dist: game.dist, coins: game.coins, best: S.best, newBest: game.score > wasBest && wasBest > 0, missions: missionList(), canRevive: S.coins >= cost() && game.revives < 3, cost: cost() }); UI.show('over');
}
function toMenu() { game.mode = 'menu'; paused = false; obstacles.reset(); setTod(Q.tod || 'golden'); world.reset(4); world.update(-6); wear(); tab = 'rider'; UI.hud(false); drawMenu(); UI.show('menu'); A.music(true, 108); A.slide(0); player.position.set(0, 0, -6); rig.root.position.set(0, 0, 0); }
function drawMenu() { const L = tab === 'sled' ? SLEDS : CHARACTERS, it = L[view[tab] ?? 0]; UI.menu({ tab, coins: S.coins || 0, best: S.best || 0, mult: baseMult(), missions: missionList(), item: { ...it, owned: it.price === 0 || S.owned.includes(it.id) } }); }
function setPause(on) { if (on) { if (game.mode !== 'play' && game.mode !== 'crash') return; paused = true; resumeT = 0; UI.pause(S, true); UI.show('pause'); A.music(false); A.slide(0); } else { UI.show(null); resumeT = 1.5; A.music(true); } }
const inRun = () => game.mode === 'play' || game.mode === 'crash';
UI.initUI((a, v) => {
  A.unlock(); A.sfx('click');
  if (a === 'play') start();
  else if (a === 'pause') setPause(true);
  else if (a === 'resume') { if (inRun()) setPause(false); else { drawMenu(); UI.show('menu'); } }
  else if (a === 'settings') { UI.pause(S, false); UI.show('pause'); }
  else if (a === 'mute' || a === 'music' || a === 'quality') { if (a === 'mute') S.mute = !S.mute; else if (a === 'music') S.music = S.music === false; else { S.quality = S.quality === 'low' ? 'high' : 'low'; S.autoQ = false; setQuality(S.quality); updateGlow(); } A.apply(); persist(); UI.pause(S, inRun()); }
  else if (a === 'menu') { if (inRun()) { missions(); bank(); } toMenu(); }
  else if (a === 'home') goHome();
  else if (a === 'tab') { tab = v; drawMenu(); }
  else if (a === 'step') { const L = tab === 'sled' ? SLEDS : CHARACTERS; view[tab] = (view[tab] + +v + L.length) % L.length; const it = L[view[tab]]; if (it.price === 0 || S.owned.includes(it.id)) { S[tab === 'sled' ? 'sled' : 'char'] = it.id; persist(); } dress(view.rider, view.sled); spin = 0.9; drawMenu(); }
  else if (a === 'buy') { const L = tab === 'sled' ? SLEDS : CHARACTERS, it = L[view[tab]]; if (S.coins >= it.price && !S.owned.includes(it.id)) { S.coins -= it.price; S.owned.push(it.id); S[tab === 'sled' ? 'sled' : 'char'] = it.id; persist(); A.sfx('buy'); fx.burst(0, 1.4, -6, 50, GOLD, 6, 0.2, 0.9); drawMenu(); } }
  else if (a === 'revive' && S.coins >= cost()) { S.coins -= cost(); persist(); game.revive(); player.rotation.set(0, 0, 0); rig.root.position.set(0, 0, 0); rig.root.rotation.set(0, 0, 0); sled.rotation.set(0, 0, 0); sled.position.set(0, 0, 0); Y.d = 9; slow = 1; UI.show(null); UI.hud(true); A.music(true, 126); }
});
let spin = 0;

// ---- input: a swipe fires as soon as it is long enough, and one drag can chain several ----
let sw = null; const TH = 24;
addEventListener('pointerdown', (e) => { A.unlock(); sw = { x: e.clientX, y: e.clientY, id: e.pointerId }; });
addEventListener('pointermove', (e) => {
  if (!sw || e.pointerId !== sw.id || !live()) return; const dx = e.clientX - sw.x, dy = e.clientY - sw.y; if (Math.max(Math.abs(dx), Math.abs(dy)) < TH) return;
  if (Math.abs(dx) > Math.abs(dy)) game.move(Math.sign(dx)); else if (dy < 0) game.jump(); else game.dive(); sw.x = e.clientX; sw.y = e.clientY;
});
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { sw = null; });
const live = () => game.mode === 'play' && !paused;
addEventListener('keydown', (e) => {
  if (e.repeat) return; A.unlock(); const k = e.key;
  if (k === 'Escape' || k === 'p') { if (paused) setPause(false); else setPause(true); return; }
  if ((k === 'Enter' || k === ' ') && (game.mode === 'menu' || game.mode === 'over') && document.activeElement?.tagName !== 'BUTTON') { start(); return; }
  if (!live()) return; if (k === 'ArrowLeft' || k === 'a') game.move(-1); else if (k === 'ArrowRight' || k === 'd') game.move(1); else if (k === 'ArrowUp' || k === 'w' || k === ' ') game.jump(); else if (k === 'ArrowDown' || k === 's') game.dive();
});
onBack(() => { if (paused) { setPause(false); return true; } if (inRun()) { setPause(true); return true; } if (document.querySelector('#pause.on')) { drawMenu(); UI.show('menu'); return true; } if (game.mode === 'over') { toMenu(); return true; } return false; });
onPauseResume(() => { if (!paused && inRun() && !Q.auto) setPause(true); A.suspend(true); }, () => A.suspend(false));
addEventListener('resize', resize);

// ---- frame ----
const cam = R.camera, look = new THREE.Vector3(), v3 = new THREE.Vector3();
function rebase() { if (game.z > -REBASE) return; const d = REBASE; game.z += d; game.pat.cursor += d; for (const h of game.pat.hints) h.z += d; for (const k in world.pf) world.pf[k].shift(d); world.shift(d); obstacles.shift(d); for (const o of obstacles.list) if (o.kz !== undefined) o.kz += d; fx.shift(d); cam.position.z += d; for (const p of rig.tailPts) p.z += d; }
function simulate(dt) { if (Q.auto) for (let t = dt; t > 1e-6; t -= 1 / 60) { game.bot(); game.tick(Math.min(t, 1 / 60)); } else game.tick(dt); if (inRun()) { world.update(game.z); rebase(); } }
function drawRun(dt) {
  const g = game, crash = g.mode !== 'play', tx = LANES[g.lane]; if (paused) dt = 0;
  lean = damp(lean, Math.max(-1, Math.min(1, (tx - g.x) * 0.9)), 14, dt); squash = damp(squash, 0, 9, dt);
  player.position.set(g.x, g.y + (g.air ? 0 : Math.sin(tNow * 31) * 0.012), g.z);
  if (!crash) { player.rotation.set(g.air ? Math.max(-0.3, Math.min(0.32, g.vy * 0.028)) : ramp() , -lean * 0.3, -lean * 0.2); player.scale.set(1 + squash * 0.12, 1 - squash * 0.16, 1 + squash * 0.06); }
  else { const k = g.crashT; rig.root.position.set(0.5 * k, Math.max(0, 3.6 * k - 5.5 * k * k), -2.4 * Math.min(1, k)); rig.root.rotation.set(-Math.min(1, k * 1.6) * 5.6, 0, k * 0.6); sled.position.set(-0.6 * Math.min(1, k), 0, 0.5 * Math.min(1, k)); sled.rotation.set(0, k * 1.6, Math.min(0.5, k)); }
  rig.root.visible = sled.visible = !(g.invuln > 0 && g.kite <= 0 && !crash && Math.sin(tNow * 34) > 0.55);
  poseRider(rig, { t: tNow, lean, air: g.air, vy: g.vy, duck: Math.min(1, g.duck / DUCK_TIME * 2.2), speed: g.speed, kite: g.kite > 0, stumble: g.bumpT > 0 || crash }, dt);
  // pursuer: on your heels at the start and after a stumble, otherwise out of frame behind the camera
  const near = crash ? 1.3 : g.stumbleT > 0 ? 2.1 + (1 - Math.min(1, g.stumbleT / 2.5)) * 5 : g.time < 1.8 ? 2.3 : 10; Y.d = damp(Y.d, near, near < Y.d ? 5 : 1.3, dt); Y.x = damp(Y.x, g.x + (g.x > 0.5 ? -1.9 : 1.9) * (crash ? 0.45 : 1), 4, dt);
  yeti.root.visible = Y.d < 7; yeti.root.position.set(Y.x, 0, g.z + Y.d); poseYeti(yeti, { t: tNow * 0.9, run: crash ? 0.35 : 1, grab: crash, roar: crash || g.stumbleT > 6.6 }, dt);
  // camera
  shake = damp(shake, 0, 6, dt); const sp = (g.speed - SPEED0) / (SPEEDMAX - SPEED0), tun = inTunnel(g.z + 5), kite = g.kite > 0, k = Math.min(1, dt * 7), ty = tun ? 4.35 : Math.max(4.4 + g.y * 0.62, kite ? g.y + 2 : 0);
  cam.position.x += (g.x * 0.62 - cam.position.x) * k; cam.position.y += (ty - cam.position.y) * Math.min(1, dt * 5); cam.position.z = g.z + 6.4 - (crash ? Math.min(1.4, g.crashT * 1.8) : 0);
  look.set(g.x * 0.72, 0.9 + g.y * 0.55, g.z - 7); const sx = (Math.random() - 0.5) * shake * 0.5, sy = (Math.random() - 0.5) * shake * 0.5; cam.position.x += sx; cam.position.y += sy; cam.lookAt(look); cam.rotation.z += -lean * 0.012;
  const fov = R.baseFov + sp * 7 + (kite ? 4 : 0); if (Math.abs(cam.fov - fov) > 0.05) { cam.fov = damp(cam.fov, fov, 3, dt); cam.updateProjectionMatrix(); }
  CURVE.uCurve.value.x = Math.sin(g.dist * 0.0042) * 0.00055;
  followShadow(g.x, g.z);
  const gy = g.ground(); fx.blob.visible = !tun || true; fx.blob.position.set(g.x, gy + 0.05, g.z); fx.blob.material.opacity = Math.max(0.12, (R.quality === 'low' ? 0.9 : 0.5) - (g.y - gy) * 0.14); if (gy > 0) fx.blob.position.y += 0.12;
  fx.shield.visible = g.shield; fx.shield.position.set(g.x, g.y + 0.95, g.z); fx.kite.visible = kite; fx.kite.position.set(g.x + Math.sin(tNow * 2) * 0.15, g.y + 2.75, g.z - 0.5); fx.kite.rotation.set(-0.9, 0, Math.sin(tNow * 2.4) * 0.15);
  if (!g.air && !crash && !paused) fx.spray(g.x, g.y, g.z, lean, g.speed, dt);
  // oncoming locomotive warning, pinned to its lane
  if (horn && (horn.z > g.z - 12 || horn.dead || crash)) horn = null; if (horn && !paused) { const d = Math.max(0, cam.position.z - horn.z); v3.set(horn.x + d * d * CURVE.uCurve.value.x, 3.9 - d * d * CURVE.uCurve.value.y, horn.z).project(cam); UI.warn((v3.x * 0.5 + 0.5) * innerWidth, Math.max(120, (0.5 - v3.y * 0.5) * innerHeight)); } else UI.warn(null);
  if (hintT > 0 && (hintT -= dt) <= 0) UI.hint(null);
  if (!paused && !crash) { A.slide(g.speed, !g.air); A.setTempo(126 + sp * 26); UI.hudUpdate(g, POWER_TIME); if ((uiT += dt) > 0.4) { uiT = 0; missions(); if (g.tutorial && g.dist > 175) { g.tutorial = false; S.tutorial = 1; persist(); UI.pop("You're off!", '#ffcb3d'); } } }
}
function ramp() { for (const o of obstacles.list) if (o.pass === 'ramp' && Math.abs(o.x - game.x) < 1 && game.z < o.z && game.z > o.z - o.len && game.y > 0.05) return 0.42; return 0; }
function drawMenuScene(dt) {
  const narrow = innerWidth < innerHeight; spin = damp(spin, 0, 4, dt); player.scale.setScalar(1); player.position.set(0, 0, -6); player.rotation.set(0, Math.PI - 0.55 + Math.sin(tNow * 0.5) * 0.12 + spin * 6.28, 0); rig.root.visible = sled.visible = true;
  poseRider(rig, { t: tNow, lean: 0, speed: 3, idle: true, wave: Math.sin(tNow * 0.8) > 0.55 }, dt || 0.016); yeti.root.visible = false; fx.shield.visible = fx.kite.visible = false; fx.blob.visible = true; fx.blob.position.set(0, 0.05, -6); fx.blob.material.opacity = 0.6;
  cam.fov = 42; cam.updateProjectionMatrix(); cam.position.set(Math.sin(tNow * 0.22) * 0.35, 1.9, narrow ? 1.1 : -0.4); cam.lookAt(0, narrow ? 0.75 : 1.1, -6); CURVE.uCurve.value.x = 0; followShadow(0, -2);
}
// adaptive resolution: drop pixels first, then effects, and only if the player has not chosen a quality
const perf = { t: 0, n: 0, skip: 90 };
function adapt(ms) { if (Q.auto || Q.fixed || document.hidden || paused) return; if (perf.skip > 0) { perf.skip--; return; } perf.t += ms; if (++perf.n < 75) return; const avg = perf.t / perf.n; perf.t = perf.n = 0; if (avg < 21) return; if (R.pr > 1.05) { R.pr = Math.max(1, R.pr - 0.35); R.renderer.setPixelRatio(R.pr); resize(); perf.skip = 40; } else if (R.quality !== 'low' && S.autoQ !== false && avg > 24) { S.quality = 'low'; persist(); setQuality('low'); updateGlow(); perf.skip = 120; } }
let last = performance.now(), fpsN = 0, fpsT = 0;
function frame(now) {
  requestAnimationFrame(frame); const raw = Math.max(0, now - last); last = now; fpsN++; fpsT += raw; if (fpsT > 1000) { window.__fps = Math.round(fpsN * 1000 / fpsT); fpsN = fpsT = 0; }
  adapt(raw); advance(Q.fixed ? 1 / 60 : Math.min(raw / 1000, 1 / 20), true);
}
function advance(dt, draw) {
  if (paused) { if (resumeT > 0) { const b = Math.ceil(resumeT * 2); resumeT -= dt; const a = Math.ceil(resumeT * 2); if (b !== a || !resumeT0) { resumeT0 = true; if (resumeT > 0) { UI.pop(String(Math.max(1, a))); A.sfx('tick'); } } if (resumeT <= 0) { paused = false; resumeT0 = false; } } }
  if (!paused) { slow = damp(slow, 1, 3, dt); tNow += dt * slow; if (inRun()) simulate(dt * slow); }
  if (game.mode === 'menu') drawMenuScene(dt); else if (game.mode !== 'over') drawRun(paused ? 0 : dt * slow);
  fx.update(paused ? 0 : dt, cam); if (draw) renderFrame(paused ? 0 : dt);
}
let resumeT0 = false;
window.__game = { /** dev: run frames without waiting for the screen, until `sec` pass or test() is true */
  run(sec, test) { for (let t = 0; t < sec; t += 1 / 60) { advance(1 / 60, false); if (test?.()) return true; } return false; },
  draw() { renderFrame(0); }, get mode() { return game.mode; }, get score() { return game.score; }, get z() { return game.z; }, get speed() { return game.speed; }, get lane() { return game.lane; }, game, R, world, obstacles, start, toMenu,
  /** dev: play `runs` whole games with the bot and no drawing; reports how far it gets */
  fairness(runs = 20, secs = 180) { const out = []; silent = true; for (let i = 0; i < runs; i++) { world.reset(i + 1); world.update(0); game.reset(i * 77 + 5, false); let hits = 0, prev = 0, why = []; for (let t = 0; t < secs && game.mode === 'play'; t += 1 / 60) { game.bot(); game.tick(1 / 60); world.update(game.z); if (game.stumbleT > prev) { hits++; why.push(+game.time.toFixed(1)); } prev = game.stumbleT; } out.push({ seed: i * 77 + 5, t: Math.round(game.time), hits, why, over: game.mode !== 'play' }); } silent = false; toMenu(); return out; } };
window.__fps = 60;
toMenu();
if (Q.auto || Q.scene === 'play' || Q.scene === 'over') { start(); if (Q.warp || Q.scene === 'over') { silent = true; const a = Q.auto; Q.auto = true; for (let t = 0; t < (Q.warp || 40); t += 1 / 20) { simulate(1 / 20); if (!inRun()) { silentOver = false; world.reset(9); world.update(0); game.reset(9 + t | 0, false, baseMult()); } } Q.auto = a; silent = false; cam.position.set(game.x, 4.4 + game.y * 0.6, game.z + 6.4); Y.d = 9; if (Q.scene === 'over') { game.mode = 'over'; finish(); } } }
requestAnimationFrame((t) => { last = t; frame(t); });
