// Frostline Dash — ties the rules (game.js) to world, characters, camera, effects, sound and interface.
import * as THREE from 'three';
import { setOrientation, onBack, onPauseResume, goHome, params, vibrate } from '../../shared/platform.js';
import { initRender, renderFrame, R, CURVE, applyTod, followShadow, setQuality, resize, flash } from './render.js';
import { initMaterials, updateGlow } from './materials.js';
import { World } from './world.js';
import { Obstacles } from './obstacles.js';
import { buildRider, buildSled, poseRider, buildYeti, poseYeti } from './character.js';
import { CHARACTERS, SLEDS, LANES, DUCK_TIME, REBASE, SPEED0, SPEEDMAX, UP_COST, POWERS, DOOR_OPEN, DOOR_LATE } from './config.js';
import { DEF } from './field.js';
import { autopilot } from './planner.js';
import * as P from './progress.js';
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
let paused = false, resumeT = 0, uiT = 0, shake = 0, slow = 1, banked = 0, open = false, tab = 'rider', view = { rider: 0, sled: 0 }, wasBest = 0, wasFar = 0, tNow = 0, lean = 0;

// ---- rider ----
const player = new THREE.Group(); scene.add(player); let rig, sled;
function dress(ci, si) {
  if (rig) { player.remove(rig.root, sled); for (const o of [rig.root, sled]) o.traverse((m) => m.geometry?.dispose()); }
  rig = buildRider(CHARACTERS[ci]); sled = buildSled(SLEDS[si]); player.add(sled, rig.root); poseRider(rig, { t: 0, lean: 0, speed: 0, idle: true, reset: true }, 0.016);
}
const idx = (list, id) => Math.max(0, list.findIndex((c) => c.id === id));
const wear = () => { view = { rider: idx(CHARACTERS, S.char), sled: idx(SLEDS, S.sled) }; dress(view.rider, view.sled); };
const yeti = buildYeti(); scene.add(yeti.root); const Y = { t: 9, side: 1, growl: 0 };

// ---- missions and today's challenges (progress.js) ----
P.upgrade(S); P.today(S); let seen = {};
const tell = (head, text, pay) => { UI.toast(head, text, pay); A.sfx('buy'); };
const goals = () => P.track(S, game, seen, tell);

// ---- what the rules report ----
let teach = false, lights = 0, glow = 0;      // lights: how much of the valley this run has lit
const horns = [null, null]; let rumbleT = -9;
/** the yeti shows itself on the side with more room */
const chase = () => { Y.t = 0; Y.growl = 2; Y.side = game.x > 0.5 ? -1 : 1; };
const EV = {
  lane: () => { A.sfx('lane'); UI.hint(null); }, jump: (b) => { A.sfx('jump', b); UI.hint(null); fx.burst(game.x, game.y + 0.1, game.z + 0.4, b ? 16 : 8, b ? ICE : SNOW, 2.4, 0.16, 0.4, -game.speed * 0.5); }, duck: () => { A.sfx('duck'); UI.hint(null); },
  land: (v) => { A.sfx('land'); fx.burst(game.x, game.y + 0.1, game.z, v < -12 ? 18 : 9, SNOW, 2.8, 0.2, 0.45, -game.speed * 0.6); if (v < -15) shake = Math.max(shake, 0.12); squash = 1; },
  coin: (c) => { A.sfx('coin', game.chain - 1); fx.burst(c.x, c.y, c.z - 0.6, 4, GOLD, 2.6, 0.12, 0.3, -game.speed * 0.8); if (game.chain === 25) UI.pop('Coin streak!', '#ffcb3d'); },
  power: (p) => { A.sfx('power'); fx.burst(p.x, p.y, p.z, 22, ICE, 5, 0.2, 0.5, -game.speed * 0.8); UI.pop({ magnet: 'Magnet!', kite: 'Kite glide!', x2: 'Double score!', shield: 'Ice shield!', boots: 'Super jump!' }[p.kind], '#bfeaff'); buzz(25); },
  under() {}, kiteEnd() {}, hint: (k) => { UI.hint(k); hintT = 2.6; },
  loco: (o) => { A.sfx('horn'); const i = horns[0] ? 1 : 0; horns[i] = o; }, roll: () => { if (tNow - rumbleT > 0.5) { rumbleT = tNow; A.sfx('rumble'); } },
  crack: (o) => { if (Math.abs(o.x - game.x) < 3) A.sfx('crack'); fx.burst(o.x, 0.2, o.z - 1.4, 8, ICE, 3, 0.14, 0.5); },
  skill: (e) => { A.sfx('skill', e.flow); UI.skill(`${{ close: 'Close call', hop: 'Jump chain', drift: 'Drift' }[e.k]} +${e.p}${e.flow > 1 ? `  Flow x${e.flow}` : ''}`); if (e.k === 'drift') fx.burst(game.x, game.y + 0.1, game.z + 0.5, 26, SNOW, 4.5, 0.2, 0.55, -game.speed * 0.4); },
  ask: (o) => { A.sfx('ask'); if (S.taught < 1) { UI.hint(o.side < 0 ? 'outl' : 'outr'); hintT = 3.9; teach = true; } }, early: () => UI.skill('Wait for the golden edge'), late: () => UI.skill('Just missed it'), edge() {},
  deliver: (e) => { A.sfx('toss'); UI.skill(`Delivered! +${e.pay} coins${e.n > 1 ? `  x${e.n} in a row` : ''}`); buzz(20); if (teach) { teach = false; UI.hint(null); S.taught = 1; persist(); } },
  lit: (o) => { lights = Math.min(1, game.stats.delivered / 6); A.sfx('home', game.parcels); fx.burst(o.side * 5.4, 2.4, o.z, 26, GOLD, 5, 0.2, 0.8); fx.burst(o.side * 5.8, 4, o.z, 16, ICE, 4, 0.18, 0.7); },
  rest: () => A.mood('rest'), tension: () => A.mood(''), moment: (name) => { A.mood('moment'); A.sfx('horn'); UI.pop(name, '#ffb45e'); }, momentEnd: () => A.mood(''),
  momentClear: () => { A.sfx('win'); UI.pop('Clean run! +25', '#8df0b4'); fx.burst(game.x, game.y + 1.4, game.z - 1, 40, GOLD, 6, 0.18, 0.8, -game.speed * 0.9); buzz(30); },
  stumble: (o) => { A.sfx('stumble'); A.sfx('roar'); shake = 0.5; slow = 0.45; buzz(60); fx.burst(o.x, 1, Math.min(o.z, game.z) - 0.4, 34, SNOW, 6, 0.3, 0.7, -game.speed * 0.5); UI.hint(null); UI.pop('Watch out!', '#ff8a78'); if (o.pass === 'pit') { A.sfx('splash'); fx.burst(o.x, 0.3, game.z - 0.5, 30, ICE, 5.5, 0.22, 0.6, -game.speed * 0.6); } if (game.tutorial) game.stumbleT = 0; else chase(); },
  shieldBreak: (o) => { A.sfx('shield'); shake = 0.3; buzz(40); fx.burst(game.x, 1.2, game.z, 40, ICE, 6, 0.24, 0.7, -game.speed * 0.6); fx.burst(o.x, 1, game.z - 1, 20, SNOW, 5, 0.28, 0.6, -game.speed * 0.5); UI.pop('Saved!', '#8fe3ff'); },
  crash: () => { chase(); UI.hint(null); A.sfx('crash'); A.music(false); A.slide(0); shake = 0.9; slow = 0.35; buzz(160); fx.burst(game.x, 0.8, game.z - 0.6, 60, SNOW, 7, 0.34, 0.9); },
  over: finish,
};
let squash = 0, hintT = 0, silent = false; const buzz = (ms) => { if (!Q.auto) vibrate(ms); };
const game = new Game(obstacles, (e, d) => { if (!silent) EV[e]?.(d); });

// ---- flow ----
const TOD = ['golden', 'day', 'night'];
let daily = false;
function start(today = false) {
  settle(); const day = P.dayOf(); P.today(S, day); daily = today;      // whatever the last run earned is safe before a new one begins
  const seed = today ? P.daySeed(day) : Q.seed ?? (Math.random() * 1e6 | 0), first = !S.tutorial && !Q.auto && !today; if (view.rider !== idx(CHARACTERS, S.char) || view.sled !== idx(SLEDS, S.sled)) wear();
  setTod(Q.tod || TOD[(today ? day : S.runs || 0) % 3]); begin(seed, first);
  UI.hint(null); S.runs = (S.runs || 0) + 1; persist(); seen = {}; open = true;
  banked = 0; wasBest = S.best || 0; wasFar = S.bestDist || 0; paused = false; resumeT = 0; shake = 0; slow = 1; horns[0] = horns[1] = null; Y.t = 0; Y.side = 1; lean = 0; stand();
  if (wasFar > 0) fx.gateText(`BEST ${Math.floor(wasFar).toLocaleString('en-US')} m`);
  R.camera.position.set(0, 4.4, 6.4); UI.show(null); UI.hud(true); A.mood(''); A.music(true, 126);
}
/** the daily run is the same for everybody: no multiplier, no upgrades, every sled rides like the toboggan */
function begin(seed, tutorial) { world.reset(seed, P.village(S).look); lights = 0; world.update(0); game.reset(seed, daily ? { daily: true } : { tutorial, base: P.baseMult(S), sled: SLEDS[idx(SLEDS, S.sled)], up: S.up }); }
function stand() { player.rotation.set(0, 0, 0); rig.root.position.set(0, 0, 0); rig.root.rotation.set(0, 0, 0); sled.position.set(0, 0, 0); sled.rotation.set(0, 0, 0); }
let todNow = ''; function setTod(n) { if (todNow === n) return; todNow = n; applyTod(n); updateGlow(glow); }
/** Put what this run has earned so far into the save. Safe to call at any time and as often as you like: only the difference counts. */
function settle() {
  if (!open) return; goals(); S.coins += game.coins - banked; banked = game.coins; if (!daily) S.best = Math.max(S.best, Math.floor(game.score)); S.bestDist = Math.max(S.bestDist || 0, Math.floor(game.dist));
  if (game.dist > 100) { const s = P.stamp(S, S.daily.day); if (s) tell(s.n > 1 ? `Day streak: ${s.n}` : 'First ride of the day', 'Welcome back to the valley', `+${s.pay} coins`); }
  if (game.dist > 160 && game.tutorial) S.tutorial = 1; persist();
}
const cost = () => 50 * 2 ** game.revives;
function finish() {
  settle(); if (Q.auto && Q.scene !== 'over') { start(); return; }
  const g = game, a = DEF[g.slip], b = DEF[g.end], why = !b ? 'The yeti got you.' : a ? (a === b ? `You hit ${a.name}, then another one, and the yeti caught up.` : `You hit ${a.name}, then ${b.name}, and the yeti caught up.`) : `You hit ${b.name} with the yeti right behind.`, c = cost();
  const revive = { show: true, cost: c, ok: !daily && g.revives < 3 && S.coins >= c, text: daily ? 'The daily run gives no second chances, but you can try again all day.' : g.revives >= 3 ? 'No more second chances in this run.' : `Keep going costs ${c} coins. You have ${S.coins}.` };
  UI.hud(false); UI.over({ daily, why, revive, score: g.score, dist: g.dist, coins: g.coins, best: daily ? S.daily.best : S.best, newBest: !daily && g.score > wasBest && wasBest > 0 ? 'New best score!' : g.dist > wasFar && wasFar > 0 ? 'Longest run yet!' : '', missions: P.missionList(S), dailyGoals: P.dailyList(S), village: P.village(S), delivered: g.stats.delivered, close: g.stats.close, hops: g.stats.hops, moments: g.stats.moments }); UI.show('over');
}
function toMenu() { settle(); open = false; daily = false; game.mode = 'menu'; paused = false; obstacles.reset(); P.today(S); setTod(Q.tod || 'golden'); world.reset(4, P.village(S).look); lights = P.village(S).v / P.village(S).need; world.update(-6); wear(); tab = 'rider'; UI.hud(false); drawMenu(); UI.show('menu'); A.mood('rest'); A.music(true, 108); A.slide(0); player.position.set(0, 0, -6); rig.root.position.set(0, 0, 0); }
const shelf = () => (tab === 'sled' ? SLEDS : CHARACTERS);
function drawMenu() { const it = shelf()[view[tab] ?? 0]; UI.menu({ tab, coins: S.coins, best: S.best, mult: P.baseMult(S), up: S.up, village: P.village(S), missions: P.missionList(S), missionsDone: P.missionsDone(S), missionsAll: P.missionsAll, daily: P.dailyList(S), item: { ...it, owned: it.price === 0 || S.owned.includes(it.id) } }); }
function drawDaily() { P.today(S); UI.daily({ streak: S.streak, day: S.daily, daily: P.dailyList(S) }); UI.show('daily'); }
function setPause(on) { if (on) { if (game.mode !== 'play' && game.mode !== 'crash') return; paused = true; resumeT = 0; UI.pause(S, true); UI.show('pause'); A.music(false); A.slide(0); } else { UI.show(null); resumeT = 1.5; A.music(true); } }
const inRun = () => game.mode === 'play' || game.mode === 'crash';
UI.initUI((a, v) => {
  A.unlock(); A.sfx('click');
  if (a === 'play') start();
  else if (a === 'restart') start(daily); else if (a === 'playdaily') start(true); else if (a === 'daily') drawDaily(); else if (a === 'close') { drawMenu(); UI.show('menu'); }
  else if (a === 'pause') setPause(true);
  else if (a === 'resume') { if (inRun()) setPause(false); else { drawMenu(); UI.show('menu'); } }
  else if (a === 'settings') { UI.pause(S, false); UI.show('pause'); }
  else if (a === 'mute' || a === 'music' || a === 'quality') { if (a === 'mute') S.mute = !S.mute; else if (a === 'music') S.music = S.music === false; else { S.quality = S.quality === 'low' ? 'high' : 'low'; S.autoQ = false; setQuality(S.quality); updateGlow(glow); } A.apply(); persist(); UI.pause(S, inRun()); }
  else if (a === 'menu') toMenu();
  else if (a === 'home') goHome();
  else if (a === 'tab') { tab = v; drawMenu(); }
  else if (a === 'step') { const L = shelf(); view[tab] = (view[tab] + +v + L.length) % L.length; const it = L[view[tab]]; if (it.price === 0 || S.owned.includes(it.id)) { S[tab === 'sled' ? 'sled' : 'char'] = it.id; persist(); } dress(view.rider, view.sled); spin = 0.9; drawMenu(); }
  else if (a === 'buy') { const it = shelf()[view[tab]]; if (S.coins >= it.price && !S.owned.includes(it.id)) { S.coins -= it.price; S.owned.push(it.id); S[tab === 'sled' ? 'sled' : 'char'] = it.id; persist(); A.sfx('buy'); fx.burst(0, 1.4, -6, 50, GOLD, 6, 0.2, 0.9); drawMenu(); } }
  else if (a === 'upgrade') { const l = S.up[v] || 0, c = UP_COST[l]; if (c && S.coins >= c && POWERS.some((p) => p.id === v)) { S.coins -= c; S.up[v] = l + 1; persist(); A.sfx('buy'); drawMenu(); } }
  else if (a === 'revive' && game.mode === 'over' && !daily && game.revives < 3 && S.coins >= cost()) { S.coins -= cost(); persist(); game.revive(); stand(); Y.t = 9; slow = 1; UI.show(null); UI.hud(true); A.music(true, 126); }
});
let spin = 0;

// ---- input: one gesture, one move. It fires as soon as it is long enough; to ask for another, lift the finger or turn back ----
let sw = null; const TH = 24, TURN = 34, FLICK = 15;
const swipe = (horizontal, sign) => { sw.axis = horizontal ? 'x' : 'y'; sw.sign = sign; sw.far = horizontal ? sw.cx : sw.cy; sw.side = horizontal ? sw.cy : sw.cx; if (horizontal) game.move(sign); else if (sign < 0) game.jump(); else game.dive(); };
function drag(e, min) {
  sw.cx = e.clientX; sw.cy = e.clientY; if (!live()) { sw.x = sw.cx; sw.y = sw.cy; sw.axis = ''; return; }
  if (!sw.axis) { const dx = sw.cx - sw.x, dy = sw.cy - sw.y, h = Math.abs(dx) > Math.abs(dy); if (Math.max(Math.abs(dx), Math.abs(dy)) >= min) swipe(h, Math.sign(h ? dx : dy)); return; }
  // the finger is still down: only a clear turn back along the same line counts as a new move
  const h = sw.axis === 'x', p = h ? sw.cx : sw.cy, q = h ? sw.cy : sw.cx; if ((p - sw.far) * sw.sign > 0) { sw.far = p; sw.side = q; return; }
  const back = Math.abs(p - sw.far); if (back >= TURN && back > Math.abs(q - sw.side)) swipe(h, -sw.sign);
}
addEventListener('pointerdown', (e) => { A.unlock(); sw = { id: e.pointerId, x: e.clientX, y: e.clientY, cx: e.clientX, cy: e.clientY, axis: '', sign: 0, far: 0, side: 0 }; });
addEventListener('pointermove', (e) => { if (sw && e.pointerId === sw.id) drag(e, TH); });
addEventListener('pointerup', (e) => { if (sw && e.pointerId === sw.id) { if (!sw.axis) drag(e, FLICK); sw = null; } });      // a very quick flick may end before it was long enough
addEventListener('pointercancel', (e) => { if (sw && e.pointerId === sw.id) sw = null; });
const live = () => game.mode === 'play' && !paused;
addEventListener('keydown', (e) => {
  if (e.repeat) return; A.unlock(); const k = e.key;
  if (k === 'Escape' || k === 'p') { if (paused) setPause(false); else setPause(true); return; }
  if ((k === 'Enter' || k === ' ') && (game.mode === 'menu' || game.mode === 'over') && document.activeElement?.tagName !== 'BUTTON') { start(); return; }
  if (!live()) return; if (k === 'ArrowLeft' || k === 'a') game.move(-1); else if (k === 'ArrowRight' || k === 'd') game.move(1); else if (k === 'ArrowUp' || k === 'w' || k === ' ') game.jump(); else if (k === 'ArrowDown' || k === 's') game.dive();
});
onBack(() => { if (paused) { setPause(false); return true; } if (inRun()) { setPause(true); return true; } if (document.querySelector('#pause.on, #daily.on')) { drawMenu(); UI.show('menu'); return true; } if (game.mode === 'over') { toMenu(); return true; } return false; });
onPauseResume(() => { if ((!paused || resumeT > 0) && inRun() && !Q.auto) setPause(true); settle(); A.suspend(true); }, () => A.suspend(false));
addEventListener('resize', resize);

// ---- frame ----
const cam = R.camera, look = new THREE.Vector3(), v3 = new THREE.Vector3();
function rebase() { if (game.z > -REBASE) return; const d = REBASE; game.z += d; game.pat.shift(d); for (const k in world.pf) world.pf[k].shift(d); world.shift(d); obstacles.shift(d); fx.shift(d); cam.position.z += d; for (const p of rig.tailPts) p.z += d; }
function simulate(dt) { if (Q.auto) for (let t = dt; t > 1e-6; t -= 1 / 60) { autopilot(game, 1 / 60); game.tick(Math.min(t, 1 / 60)); } else game.tick(dt); if (inRun()) { world.update(game.z); rebase(); } }
function drawRun(dt) {
  const g = game, crash = g.mode !== 'play', tx = LANES[g.lane]; if (paused) dt = 0;
  lean = damp(lean, Math.max(-1, Math.min(1, (tx - g.x) * 0.9)), 14, dt); squash = damp(squash, 0, 9, dt);
  player.position.set(g.x, g.y + (g.air ? 0 : Math.sin(tNow * 31) * 0.012), g.z);
  if (!crash) { player.rotation.set(g.air ? Math.max(-0.3, Math.min(0.32, g.vy * 0.028)) : ramp() , -lean * 0.3 - g.driftDir * Math.sin(g.driftT * 6.28) * 0.75, -lean * 0.2 - g.driftDir * g.driftT * 0.3); player.scale.set(1 + squash * 0.12, 1 - squash * 0.16, 1 + squash * 0.06); }
  else { const k = g.crashT; rig.root.position.set(0.5 * k, Math.max(0, 3.6 * k - 5.5 * k * k), -2.4 * Math.min(1, k)); rig.root.rotation.set(-Math.min(1, k * 1.6) * 5.6, 0, k * 0.6); sled.position.set(-0.6 * Math.min(1, k), 0, 0.5 * Math.min(1, k)); sled.rotation.set(0, k * 1.6, Math.min(0.5, k)); }
  rig.root.visible = sled.visible = !(g.invuln > 0 && g.kite <= 0 && !crash && Math.sin(tNow * 34) > 0.55);
  poseRider(rig, { t: tNow, lean, air: g.air, vy: g.vy, duck: Math.min(1, g.duck / DUCK_TIME * 2.2), speed: g.speed, kite: g.kite > 0, stumble: g.bumpT > 0 || crash }, dt);
  // pursuer: a close look for one second at the start and after a slip, then only its shadow and its growl beside you
  Y.t += dt; const near = crash ? 1.3 : 2.5, out = crash ? 0.9 : 1.9 + Math.max(0, Y.t - 0.65) * 15; yeti.root.visible = crash || Y.t < 1.1; if (yeti.root.visible) { yeti.root.position.set(g.x + Y.side * out, crash ? 0 : -0.25, g.z + near + Math.max(0, 0.25 - Y.t) * 5); poseYeti(yeti, { t: tNow * 0.9, run: crash ? 0.35 : 1, grab: crash, roar: crash || Y.t < 0.8 }, dt); }
  const stalk = !crash && g.stumbleT > 0 && Y.t > 0.9 && g.y < 1.2; fx.shade.visible = stalk; if (stalk) { const e = Math.min(1, (Y.t - 0.9) * 3, g.stumbleT * 1.5), s = g.x > 0.5 ? -1 : g.x < -0.5 ? 1 : Y.side; Y.sx = damp(Y.t < 1 ? g.x + s * 1.15 : Y.sx, g.x + s * 1.15, 6, dt); fx.shade.position.set(Y.sx, 0.07, g.z + 1 + Math.sin(tNow * 9) * 0.12); fx.shade.material.opacity = 0.5 * e; if ((Y.growl -= dt) < 0) { Y.growl = 2.3; A.sfx('growl'); } }
  // camera
  shake = damp(shake, 0, 6, dt); const sp = (g.speed - SPEED0) / (SPEEDMAX - SPEED0), tun = g.inTunnel(g.z + 5), kite = g.kite > 0, k = Math.min(1, dt * 7), ty = tun ? 4.35 : Math.max(4.4 + g.y * 0.62, kite ? g.y + 2 : 0);
  cam.position.x += (g.x * 0.62 - cam.position.x) * k; cam.position.y += (ty - cam.position.y) * Math.min(1, dt * 5); cam.position.z = g.z + 6.4 - (crash ? Math.min(1.4, g.crashT * 1.8) : 0);
  look.set(g.x * 0.72, 0.9 + g.y * 0.55, g.z - 7); const sx = (Math.random() - 0.5) * shake * 0.5, sy = (Math.random() - 0.5) * shake * 0.5; cam.position.x += sx; cam.position.y += sy; cam.lookAt(look); cam.rotation.z += -lean * 0.012;
  const fov = R.baseFov + sp * 7 + (kite ? 4 : 0); if (Math.abs(cam.fov - fov) > 0.05) { cam.fov = damp(cam.fov, fov, 3, dt); cam.updateProjectionMatrix(); }
  CURVE.uCurve.value.x = Math.sin(g.dist * 0.0042) * 0.00055;
  followShadow(g.x, g.z);
  const gy = g.ground(); fx.blob.visible = !tun || true; fx.blob.position.set(g.x, gy + 0.05, g.z); fx.blob.material.opacity = Math.max(0.12, (R.quality === 'low' ? 0.9 : 0.5) - (g.y - gy) * 0.14); if (gy > 0) fx.blob.position.y += 0.12;
  fx.shield.visible = g.shield; fx.shield.position.set(g.x, g.y + 0.95, g.z); fx.kite.visible = kite; fx.kite.position.set(g.x + Math.sin(tNow * 2) * 0.15, g.y + 2.75, g.z - 0.5); fx.kite.rotation.set(-0.9, 0, Math.sin(tNow * 2.4) * 0.15);
  if (!g.air && !crash && !paused) fx.spray(g.x, g.y, g.z, lean, g.speed, dt);
  // the snow train's warning: a badge on top of it pointing down, and arrows along its lane
  for (let i = 0; i < 2; i++) {
    const h = horns[i], on = h && h.z < g.z - 4 && !h.dead && !crash; if (!on) horns[i] = null; fx.lanes[i].visible = !!on; if (!on || paused) { UI.warn(i); continue; }
    fx.lanes[i].position.set(h.x, 0, g.z - 1.5); const d = Math.max(0, cam.position.z - h.z); v3.set(h.x + d * d * CURVE.uCurve.value.x, 3.3 - d * d * CURVE.uCurve.value.y, h.z).project(cam); UI.warn(i, (v3.x * 0.5 + 0.5) * innerWidth, (0.5 - v3.y * 0.5) * innerHeight);
  }
  // whoever waits for a parcel: a bubble on that side, and the golden edge of the lane from where it can be thrown
  const o = crash ? null : g.door; UI.ask(o ? o.side : 0, !!o?.open); fx.edge.visible = !!o;
  if (o) { const a = o.z + DOOR_OPEN * g.speed, L = (DOOR_OPEN - DOOR_LATE) * g.speed; fx.edge.position.set(o.side * 3.42, 0.06, a); fx.edge.scale.set(o.side, 1, L); fx.edgeTex.repeat.y = Math.round(L / 1.1); fx.edge.material.opacity = o.open ? 0.95 : 0.6; }
  // the record gate stands where the longest run ended
  const toGo = wasFar - g.dist; fx.gate.visible = wasFar > 0 && toGo < 230 && toGo > -12; if (fx.gate.visible) { fx.gate.position.set(0, 0, g.z - toGo); if (toGo <= 0 && !passed) { passed = true; A.sfx('win'); UI.pop('New record!', '#ffcb3d'); fx.burst(g.x, g.y + 1.5, g.z - 2, 50, GOLD, 7, 0.2, 0.9, -g.speed * 0.9); } } else if (toGo > 0) passed = false;
  if (hintT > 0 && (hintT -= dt) <= 0) UI.hint(null);
  if (!paused && !crash) { A.slide(g.speed, !g.air); A.setTempo(126 + sp * 26); UI.hudUpdate(g, g.ptime, wasFar); if ((uiT += dt) > 0.4) { uiT = 0; goals(); if (g.tutorial && g.dist > 175) { g.tutorial = false; S.tutorial = 1; persist(); UI.pop("You're off!", '#ffcb3d'); } } }
}
let passed = false;
function ramp() { for (const o of obstacles.list) if (o.pass === 'ramp' && Math.abs(o.x - game.x) < 1 && game.z < o.z && game.z > o.z - o.len && game.y > 0.05) return 0.42; return 0; }
function drawMenuScene(dt) {
  const narrow = innerWidth < innerHeight; spin = damp(spin, 0, 4, dt); player.scale.setScalar(1); player.position.set(0, 0, -6); player.rotation.set(0, Math.PI - 0.55 + Math.sin(tNow * 0.5) * 0.12 + spin * 6.28, 0); rig.root.visible = sled.visible = true;
  poseRider(rig, { t: tNow, lean: 0, speed: 3, idle: true, wave: Math.sin(tNow * 0.8) > 0.55 }, dt || 0.016); yeti.root.visible = fx.shade.visible = fx.gate.visible = fx.lanes[0].visible = fx.lanes[1].visible = fx.edge.visible = false; fx.shield.visible = fx.kite.visible = false; fx.blob.visible = true; fx.blob.position.set(0, 0.05, -6); fx.blob.material.opacity = 0.6;
  cam.fov = 42; cam.updateProjectionMatrix(); cam.position.set(Math.sin(tNow * 0.22) * 0.35, 1.9, narrow ? 1.1 : -0.4); cam.lookAt(0, narrow ? 0.75 : 1.1, -6); CURVE.uCurve.value.x = 0; followShadow(0, -2);
}
// adaptive resolution: drop pixels first, then effects, and only if the player has not chosen a quality
const perf = { t: 0, n: 0, skip: 90 };
function adapt(ms) { if (Q.auto || Q.fixed || document.hidden || paused) return; if (perf.skip > 0) { perf.skip--; return; } perf.t += ms; if (++perf.n < 75) return; const avg = perf.t / perf.n; perf.t = perf.n = 0; if (avg < 21) return; if (R.pr > 1.05) { R.pr = Math.max(1, R.pr - 0.35); R.renderer.setPixelRatio(R.pr); resize(); perf.skip = 40; } else if (R.quality !== 'low' && S.autoQ !== false && avg > 24) { S.quality = 'low'; persist(); setQuality('low'); updateGlow(glow); perf.skip = 120; } }
let last = performance.now(), fpsN = 0, fpsT = 0;
function frame(now) {
  requestAnimationFrame(frame); const raw = Math.max(0, now - last); last = now; fpsN++; fpsT += raw; if (fpsT > 1000) { window.__fps = Math.round(fpsN * 1000 / fpsT); fpsN = fpsT = 0; }
  adapt(raw); advance(Q.fixed ? 1 / 60 : Math.min(raw / 1000, 1 / 20), true);
}
function advance(dt, draw) {
  if (paused) { if (resumeT > 0) { const b = Math.ceil(resumeT * 2); resumeT -= dt; const a = Math.ceil(resumeT * 2); if (b !== a || !resumeT0) { resumeT0 = true; if (resumeT > 0) { UI.pop(String(Math.max(1, a))); A.sfx('tick'); } } if (resumeT <= 0) { paused = false; resumeT0 = false; } } }
  if (!paused) { slow = damp(slow, 1, 3, dt); tNow += dt * slow; if (inRun()) simulate(dt * slow); }
  if (game.mode === 'menu') drawMenuScene(dt); else if (game.mode !== 'over') drawRun(paused ? 0 : dt * slow);
  if (Math.abs(lights - glow) > 0.004) { glow = damp(glow, lights, 3, dt); updateGlow(glow); }
  fx.update(paused ? 0 : dt, cam); if (draw) renderFrame(paused ? 0 : dt);
}
let resumeT0 = false;
window.__game = { /** dev: run frames without waiting for the screen, until `sec` pass or test() is true */
  run(sec, test) { for (let t = 0; t < sec; t += 1 / 60) { advance(1 / 60, false); if (test?.()) return true; } return false; },
  draw() { renderFrame(0); }, get mode() { return game.mode; }, get score() { return game.score; }, get z() { return game.z; }, get speed() { return game.speed; }, get lane() { return game.lane; }, game, R, world, obstacles, fx, yeti, S, start, toMenu, settle,
  /** dev: play `runs` whole games with the bot and no drawing; reports how far it gets */
  fairness(runs = 20, secs = 180) { const out = []; silent = true; for (let i = 0; i < runs; i++) { world.reset(i * 77 + 5); world.update(0); game.reset(i * 77 + 5); let hits = 0, prev = 0, why = []; for (let t = 0; t < secs && game.mode === 'play'; t += 1 / 60) { autopilot(game, 1 / 60); game.tick(1 / 60); world.update(game.z); if (game.stumbleT > prev) { hits++; why.push(+game.time.toFixed(1)); } prev = game.stumbleT; } out.push({ seed: i * 77 + 5, t: Math.round(game.time), hits, why, over: game.mode !== 'play' }); } silent = false; toMenu(); return out; } };
window.__fps = 60;
toMenu();
if (Q.auto || Q.scene === 'play' || Q.scene === 'over') { start(); if (Q.warp || Q.scene === 'over') { silent = true; const a = Q.auto; Q.auto = true; for (let t = 0; t < (Q.warp || 40); t += 1 / 20) { simulate(1 / 20); if (!inRun()) begin(9 + t | 0, false); } Q.auto = a; silent = false; cam.position.set(game.x, 4.4 + game.y * 0.6, game.z + 6.4); Y.t = 9; if (Q.scene === 'over') { game.mode = 'over'; finish(); } } }
requestAnimationFrame((t) => { last = t; frame(t); });
