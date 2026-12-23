// Ridgeline: joins the course, the race rules, camera, effects, sound and interface.
import { setOrientation, vibrate, goHome, onBack, onPauseResume, params } from '../../shared/platform.js';
import * as THREE from 'three';
import { BIOMES, COURSES, KITS, PAINTS, UP_COST, UP_MAX } from './config.js';
import { clamp, damp, seedRng } from './rng.js';
import { buildTrack, lerpArr } from './track.js';
import { initTerrain, makeTerrainMaterial, makeTrailMaterial, buildTerrain, buildTrail, clearOccluders, U } from './terrain.js';
import { foliageSet } from './foliage.js';
import { planScenery, buildScenery, planTape } from './scenery.js';
import { initRender, applyBiome, updateAtmosphere, updateSun, setSeaLevel, renderFrame, resize, adaptResolution, R } from './render.js';
import { Race } from './race.js';
import { store as S, save, noSave, totalStars } from './store.js';
import * as Cam from './camera.js';
import * as Fx from './fx.js';
import * as UI from './ui.js';
import * as A from './audio.js';

setOrientation('portrait');
const Q = { auto: params.get('autoplay') === '1', scene: params.get('scene'), fixed: params.get('fixedstep') === '1', warp: parseFloat(params.get('warp') || '0') || 0, seed: params.has('seed') ? parseInt(params.get('seed'), 10) || 0 : null };
if (Q.auto || Q.scene) noSave();
const quality = params.get('quality') || S.autoQ || S.quality;
initRender(document.getElementById('cv'), quality);
const world = new THREE.Group(); R.scene.add(world); Fx.initFx(R.scene);

let T = null, sel = clamp(params.has('course') ? +params.get('course') : S.sel, 0, COURSES.length - 1), built = -1, race = null, tape = [], chunks = [], dustCol = new THREE.Color();
let mode = 'menu', paused = false, tab = 'race', look = { kit: S.kit, paint: S.paint }, clock = 0, resumeT = 0;
const input = { steer: 0, brake: false, jump: 0, boost: 0 };

// ------------------------------------------------------------------ world
function buildWorld(i) {
  if (built === i) return;
  world.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); [].concat(o.material).forEach((m) => m.dispose()); if (o.isInstancedMesh) o.dispose(); } }); world.clear(); clearOccluders();
  const c = COURSES[i], bio = BIOMES[c.biome]; T = buildTrack(c); initTerrain(T, bio, c.seed);
  const plan = planScenery(T, bio, c.biome, c.seed, quality); T.obstacles = plan.obstacles;
  buildTerrain(world, makeTerrainMaterial(bio, c.biome, quality), quality); buildTrail(world, makeTrailMaterial(bio, c.biome, quality));
  buildScenery(world, T, bio, c.biome, foliageSet(c.biome, bio), plan, c.seed); tape = planTape(T, bio, c.seed);
  applyBiome(bio, c.seed); if (bio.mountains === 'sea') setSeaLevel(T.Y[T.N - 1] - 9);
  world.updateMatrixWorld(true); chunks = []; world.children.forEach((m) => { if (m.isMesh) { const s = m.boundingSphere || m.geometry.boundingSphere || (m.geometry.computeBoundingSphere(), m.geometry.boundingSphere); if (s.radius < 260) chunks.push([m, s.center, s.radius + bio.fogFar * (quality === 'low' ? 0.5 : m.userData.small ? 0.42 : 0.92), m.castShadow, s.radius + 30]); } });
  dustCol.set(bio.dirt[2]).multiplyScalar(0.8); UI.buildMap(T); built = i; race && race.dispose(R.scene); race = null;
}
function newRace(kit = S.kit, paint = S.paint) {
  if (race) race.dispose(R.scene);
  seedRng(Q.seed ?? (Math.random() * 1e9) | 0);
  race = new Race({ T, course: COURSES[built], scene: R.scene, quality, kit: KITS[kit], paint: PAINTS[paint], up: S.up, tapeRuns: tape, on });
  race.racers.forEach((r) => { for (const m of [...r.bike.mats, ...r.rider.mats]) { m.envMap = R.env || null; m.envMapIntensity *= 0.6; } r.pose(1 / 60, 0); }); Fx.clearFx(); Cam.snap();
}
let cullT = 0;
function cull(dt) { cullT -= dt; if (cullT > 0) return; cullT = 0.2; const p = R.camera.position; const q = race ? race.player.world : p; // only what stands near the player can drop a shadow inside the shadow map
  for (const [m, c, r, sh, sr] of chunks) { m.visible = p.distanceToSquared(c) < r * r; if (sh) m.castShadow = q.distanceToSquared(c) < sr * sr; } }

// ------------------------------------------------------------------ flow
const busy = (fn) => { UI.veil(true); setTimeout(() => { try { fn(); } finally { UI.veil(false); last = performance.now(); } }, 40); };
const open = (i) => i === 0 || (S.stars[COURSES[i - 1].id] | 0) > 0;
function start() {
  const go = () => { buildWorld(sel); newRace(); mode = 'play'; paused = false; UI.show(null); UI.hud(true); UI.count('3'); A.setCalm(false); A.music(true); A.sfx('count'); lesson = S.tutorial || Q.auto ? 9 : 0; lessonT = 0; UI.hint(null); };
  built === sel ? go() : busy(go);
}
function toMenu(t = 'race') {
  tab = t; const go = () => { buildWorld(sel); newRace(look.kit = S.kit, look.paint = S.paint); mode = 'menu'; paused = false; solo(); UI.hud(false); UI.show('menu'); drawMenu(); A.setCalm(true); A.music(true); A.ride(null); R.fx.speed = R.fx.blur = 0; };
  built === sel ? go() : busy(go);
}
const solo = () => race.racers.forEach((r) => { if (!r.isPlayer) r.bikeRoot.visible = r.riderRoot.visible = false; });
function drawMenu() {
  const c = COURSES[sel], K = tab === 'bike' ? PAINTS : KITS, k = tab === 'bike' ? look.paint : look.kit;
  UI.menu({ tab, coins: S.coins, stars: totalStars(), up: S.up, course: { ...c, locked: !open(sel), prev: sel ? COURSES[sel - 1].name : '', stars: S.stars[c.id] | 0, best: S.best[c.id] }, dots: COURSES.map((d, i) => (S.stars[d.id] ? 'done' : open(i) ? 'open' : '') + (i === sel ? ' cur' : '')), item: { ...K[k], owned: (tab === 'bike' ? S.ownedPaints : S.ownedKits).includes(k) } });
}
function pauseOn() { if (mode !== 'play' || paused || race.over) return; paused = true; resumeT = 0; release(); UI.pause(S, true); UI.show('pause'); A.ride(null); A.music(false); }
function pauseOff() { UI.show(null); if (mode !== 'play') { UI.show('menu'); return; } A.music(true); if (race.go) { resumeT = 2.4; UI.count('3'); A.sfx('count'); } else paused = false; }
function results(wrecked) {
  const c = COURSES[built], p = race.player, place = race.place, st = wrecked ? 0 : Math.max(0, 4 - place), nextOpen = sel + 1 < COURSES.length && open(sel + 1);
  const coins = wrecked ? 20 + race.cp * 10 : [300, 210, 150, 90, 60][place - 1] + race.stats.tricks * 8 + (p.crashes ? 0 : 50);
  const record = !wrecked && (!S.best[c.id] || p.finishTime < S.best[c.id]); if (record) S.best[c.id] = p.finishTime;
  S.stars[c.id] = Math.max(S.stars[c.id] | 0, st); S.coins += coins; S.races++; S.tutorial = true; save();
  const canNext = sel + 1 < COURSES.length && open(sel + 1);
  const est = (r) => r.finished ? r.finishTime : race.clock + (T.finish - r.s) / 14;
  UI.over({ wrecked, place, stars: st, record, coins, unlocked: canNext && !nextOpen ? COURSES[sel + 1].name : '', next: !wrecked && canNext && st > 0, top: Math.round(p.topSpeed), tricks: race.stats.tricks, crashes: p.crashes, table: race.order.map((r) => ({ name: r.name, me: r === p, col: r.kit.jersey, t: UI.clock(est(r)) })) });
  mode = 'over'; UI.hud(false); UI.show('over'); A.ride(null); A.setCalm(true); A.sfx(st ? 'win' : 'lose');
}
function act(a, v) {
  A.unlock(); if (a !== 'upgrade' && a !== 'buy') A.sfx('click');
  if (a === 'play') { if (open(sel)) start(); } else if (a === 'next') { sel++; S.sel = sel; save(); start(); } else if (a === 'menu') toMenu(); else if (a === 'home') goHome(); else if (a === 'pause') pauseOn(); else if (a === 'resume') pauseOff();
  else if (a === 'settings') { UI.pause(S, false); UI.show('pause'); }
  else if (a === 'sound' || a === 'music') { S[a] = !S[a]; save(); A.apply(); UI.pause(S, mode === 'play'); }
  else if (a === 'quality') { S.quality = S.quality === 'low' ? 'high' : 'low'; S.autoQ = ''; save(); location.reload(); }
  else if (a === 'tab') { tab = v; if (look.kit !== S.kit || look.paint !== S.paint) { newRace(look.kit = S.kit, look.paint = S.paint); solo(); } drawMenu(); }
  else if (a === 'step') {
    if (tab === 'race') { sel = (sel + +v + COURSES.length) % COURSES.length; if (open(sel)) { S.sel = sel; save(); } const same = COURSES[sel].biome === COURSES[built].biome; if (same) drawMenu(); else busy(() => { buildWorld(sel); newRace(); solo(); drawMenu(); }); return; }
    const [K, k, own] = tab === 'bike' ? [PAINTS, 'paint', 'ownedPaints'] : [KITS, 'kit', 'ownedKits']; look[k] = (look[k] + +v + K.length) % K.length; if (S[own].includes(look[k])) { S[k] = look[k]; save(); } newRace(look.kit, look.paint); solo(); drawMenu();
  } else if (a === 'buy') {
    const [K, k, own] = tab === 'bike' ? [PAINTS, 'paint', 'ownedPaints'] : [KITS, 'kit', 'ownedKits'], c = K[look[k]].cost; if (S.coins < c) { A.sfx('no'); return; } S.coins -= c; S[own].push(look[k]); S[k] = look[k]; save(); A.sfx('buy'); drawMenu();
  } else if (a === 'upgrade') { const l = S.up[v]; if (l >= UP_MAX || S.coins < UP_COST[l]) { A.sfx('no'); return; } S.coins -= UP_COST[l]; S.up[v]++; save(); A.sfx('buy'); drawMenu(); }
}

// ------------------------------------------------------------------ race events
const near = (r) => Math.abs(r.s - race.player.s) < 45;
function on(t, e, r) {
  const me = r === race?.player;
  if (t === 'count') { UI.count(String(e)); A.sfx('count'); } else if (t === 'go') { UI.count('GO!'); A.sfx('go'); if (!Q.auto) vibrate(25); }
  else if (t === 'place') { UI.pop(e.to < e.from ? 'Overtake!' : 'Passed', '', e.to < e.from ? '#7dffa8' : '#ff9d8f'); A.sfx(e.to < e.from ? 'up' : 'down'); }
  else if (t === 'checkpoint') { UI.pop('Checkpoint', 'Bike repaired'); A.sfx('checkpoint'); } else if (t === 'draft') { UI.pop('Slipstream', '', '#9fdcff'); A.sfx('draft'); }
  else if (t === 'bump') { A.sfx('bump'); Cam.shake(0.45); } else if (t === 'finish') { UI.pop('Finish!', '', '#ffc933'); A.sfx('checkpoint'); Fx.confetti(race.player.world); UI.hint(null); UI.turn(0); } else if (t === 'wrecked') UI.hint(null);
  else if (t === 'crash') { if (near(r)) Fx.burst(r.world, dustCol, 14, 3); if (me) { A.sfx('crash'); Cam.shake(1); UI.hurt(); UI.turn(0); UI.hint(null); if (!Q.auto) vibrate(90); } }
  else if (t === 'land' || t === 'hard') { if (near(r)) Fx.dust(r, dustCol, me ? 9 : 4, 1.3); if (me) { A.sfx('land', clamp(e.impact / 10, 0, 1)); Cam.shake(clamp(e.impact / 16, 0.15, 0.7)); } }
  else if (!me) return;
  else if (t === 'boost') { A.sfx('boost'); if (!Q.auto) vibrate(30); } else if (t === 'trick') { UI.pop(e.name, '+ Boost', '#ffc933'); A.sfx('trick'); } else if (t === 'pop') { UI.pop('Perfect jump', '', '#7dffa8'); A.sfx('pop'); } else if (t === 'hop' || t === 'trickStart') A.sfx(t); else if (t === 'tape' || t === 'wall' || t === 'rail' || t === 'edge') { A.sfx('wall'); Cam.shake(0.3); }
}

// ------------------------------------------------------------------ first race lesson, taught when each thing matters
let lesson = 9, lessonT = 0;
const LESSON = [['Drag left or right to steer', 'steer', () => race.go && lessonT > 4], ['Tap Jump right at the lip of a ramp', 'jump', (p) => p.air && p.airT > 0.25, (p) => T.feats.some((f) => f.lip > p.s + 4 && f.lip < p.s + 34)], ['Tap again in the air for a trick', 'jump', (p) => race.stats.tricks > 0 || !p.air, (p) => p.air && p.predictAir() > 0.5], ['Tricks fill the bar. Tap Boost!', 'boost', (p) => p.boostT > 0, (p) => p.power >= 1 && !p.air], ['Hold Brake when the sign turns red', 'brake', (p) => p.braking, (p) => hotTurn]];
function teach(dt) {
  if (lesson >= LESSON.length || race.over) return; const p = race.player, L = LESSON[lesson];
  if (L.on !== race) { if (!L[3] || L[3](p)) { L.on = race; lessonT = 0; UI.hint(L[0], L[1]); } return; }
  lessonT += dt; if (L[2](p) || lessonT > 9) { const missed = lesson === 2 && !race.stats.tricks && lessonT <= 9; if (missed) L.on = null; else lesson++; UI.hint(null); lessonT = 0; }
}
let hotTurn = false;
function pace(p) { // corner signs: when the safe speed ahead is well below the current speed
  let dir = 0, hot = false; if (!p.air && p.crashT <= 0 && race.go && !race.over) for (let d = 4; d < 12 + p.v * 1.5; d += 3) { const k = lerpArr(T.K, p.s + d); if (Math.abs(k) > 0.032) { const vs = Math.sqrt(8.2 / Math.abs(k) + 0); dir = -Math.sign(k); hot = p.v > lerpArr(T.VS, p.s + d) * 1.04 && d < 6 + p.v * 0.9; void vs; break; } }
  hotTurn = hot; UI.turn(dir, hot);
}

// ------------------------------------------------------------------ frame
let hudT = 0;
function tick(dt) {
  if (paused) { if (resumeT > 0) { const b = Math.ceil(resumeT / 0.8); resumeT -= dt; const n = Math.ceil(resumeT / 0.8); if (n !== b && n > 0) { UI.count(String(n)); A.sfx('count'); } if (resumeT <= 0) { paused = false; UI.count(''); } } return; }
  clock += dt; U.uTime.value = clock;
  if (!race) return; const p = race.player;
  if (mode === 'menu') { race.racers.forEach((r) => r.isPlayer && r.pose(dt, clock)); return; }
  keys(dt); const n = Math.max(1, Math.ceil(dt * 60 - 0.05)), h = dt / n; let fired = false;
  for (let i = 0; i < n; i++) { const inp = Q.auto || mode === 'over' ? null : { steer: input.steer, brake: input.brake, jump: input.jump > 0, boost: input.boost > 0 }; const was = p.air, tr = p.trick; race.tick(h, inp); if (input.jump > 0 && ((!was && p.air) || p.trick !== tr)) { input.jump = 0; fired = true; } input.jump -= h; if (p.boostT > 1.9) input.boost = 0; input.boost -= h; } void fired;
  for (const r of race.racers) { r.pose(dt, clock); if (!r.isPlayer) { const d = p.s - r.s; r.setFade(mode === 'play' && d > 0.4 && d < 9 && Math.abs(r.u - p.u) < 1.7 ? 0.18 : 1); if (mode === 'play' && R.camera.position.distanceToSquared(r.world) < 9) r.bikeRoot.visible = r.riderRoot.visible = false; } if (r.v > 5 && !r.air && r.crashT <= 0 && near(r) && Math.random() < dt * (r.isPlayer ? 26 : 12) * (0.4 + r.skid * 1.6 + (r.braking ? 1 : 0) + (r.offTrail ? 0.8 : 0) + r.v / 40)) Fx.dust(r, dustCol, 1, 0.75 + r.skid * 0.5); }
  if (p.boostT > 0 && Math.random() < dt * 40) Fx.emit(p.world.x, p.world.y + 0.35, p.world.z, 0, 0.3, 0, 0.35, 0.35, BOOST);
  if (mode === 'play') { pace(p); teach(dt); hudT -= dt; UI.hudUpdate(race); UI.el('hud').classList.toggle('end', race.over); if (hudT <= 0) { hudT = 0.1; UI.mapUpdate(race); } A.ride(p, dt); if (race.over && race.overT > (p.dnf ? 1.6 : 2.6)) results(p.dnf); }
  R.fx.speed = damp(R.fx.speed, p.crashT > 0 ? 0 : clamp((p.v - 17) / 12, 0, 0.55) + (p.boostT > 0 ? 0.6 : 0), 6, dt); R.fx.blur = damp(R.fx.blur, p.boostT > 0 ? 1 : 0, 7, dt); R.fx.flash = 0;
}
const BOOST = new THREE.Color('#ff9a2e'), focus = new THREE.Vector3();
function draw(dt) {
  if (!race) return; const p = race.player;
  if (mode === 'menu') Cam.orbit(R.camera, T, p, clock, tab === 'bike' ? { base: 1.3, swing: 0.3, dist: 1.12, y: 0.2 } : tab === 'up' ? { y: 0.05, dist: 1.08 } : { y: 0.3 }); else if (race.over && !p.dnf && race.overT > 0.35) Cam.orbit(R.camera, T, p, clock, { base: 0.35, swing: 0.45, dist: 1.35 }); else Cam.chase(R.camera, T, p, dt, clock);
  if (!paused) Fx.updateFx(dt, race.racers, R.renderer.domElement.height);
  R.camera.getWorldDirection(focus).multiplyScalar(mode === 'menu' ? 4 : 15).add(R.camera.position); focus.y = p.world.y; updateSun(focus); updateAtmosphere(R.camera, clock); cull(dt); renderFrame(clock);
}
let last = performance.now(), fN = 0, fT = 0, slow = 0; window.__fps = 0;
function loop(now) {
  requestAnimationFrame(loop); let raw = (now - last) / 1000; last = now; const dt = Q.fixed ? 1 / 60 : clamp(raw, 0, 0.05);
  fN++; fT += raw; if (fT >= 1) { window.__fps = Math.round(fN / fT); if (mode === 'play' && !paused && !document.hidden && race?.go) { slow = window.__fps < 27 && R.prScale <= 0.62 ? slow + 1 : 0; if (slow > 7 && quality !== 'low') { S.autoQ = 'low'; save(); slow = -1e9; } } fN = fT = 0; }
  if (!document.hidden && raw < 0.2) adaptResolution(raw, Q.fixed); tick(dt); draw(dt);
}

// ------------------------------------------------------------------ input: drag anywhere to steer, round buttons for the rest
let sid = null, sx = 0; const cv = document.getElementById('cv'), SPAN = 62;
const release = () => { sid = null; input.steer = 0; input.brake = false; UI.pad(null); };
cv.addEventListener('pointerdown', (e) => { A.unlock(); if (mode !== 'play' || paused || sid !== null) return; sid = e.pointerId; sx = e.clientX; try { cv.setPointerCapture(sid); } catch (x) {} const o = UI.el('hud').getBoundingClientRect(); UI.pad(clamp(e.clientX - o.left, 80, o.width - 80), Math.min(e.clientY, innerHeight - 40), 0); });
cv.addEventListener('pointermove', (e) => { if (e.pointerId !== sid) return; let d = e.clientX - sx; if (Math.abs(d) > SPAN) { sx = e.clientX - Math.sign(d) * SPAN; d = Math.sign(d) * SPAN; } const v = d / SPAN; input.steer = Math.sign(v) * Math.pow(Math.max(0, Math.abs(v) - 0.05) / 0.95, 1.25); UI.el('knob').style.transform = `translateX(${v * 44}px)`; });
for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, (e) => { if (e.pointerId === sid) { sid = null; input.steer = 0; UI.pad(null); } });
UI.initUI(act);
const hold = (id, dn, up) => { const b = UI.el(id); b.addEventListener('pointerdown', (e) => { e.preventDefault(); A.unlock(); b.classList.add('dn'); dn(); }); for (const t of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(t, () => { b.classList.remove('dn'); up && up(); }); };
hold('bJump', () => { input.jump = 0.14; }); hold('bBoost', () => { input.boost = 0.4; }); hold('bBrake', () => { input.brake = true; }, () => { input.brake = false; });
const K = {}; let keySteer = 0, keyBrake = false;
addEventListener('keydown', (e) => { if (e.repeat) return; K[e.code] = true; A.unlock(); if (mode === 'play') { if (e.code === 'Space') { input.jump = 0.14; e.preventDefault(); } if (e.code === 'ShiftLeft' || e.code === 'KeyX' || e.code === 'ArrowUp') input.boost = 0.4; } if (e.code === 'Escape') back(); }); addEventListener('keyup', (e) => { K[e.code] = false; });
function keys(dt) { const d = (K.ArrowRight || K.KeyD ? 1 : 0) - (K.ArrowLeft || K.KeyA ? 1 : 0), b = !!(K.ArrowDown || K.KeyS); if (d || keySteer) { keySteer = d ? damp(keySteer, d, 9, dt) : 0; if (sid === null) input.steer = keySteer; } if (b !== keyBrake) { keyBrake = b; input.brake = b; } }
function back() { if (mode === 'play') { paused && !resumeT ? pauseOff() : pauseOn(); return true; } if (mode === 'over') { toMenu(); return true; } if (UI.el('pause').classList.contains('on')) { UI.show('menu'); return true; } return false; }
onBack(back); onPauseResume(() => { pauseOn(); A.suspend(true); }, () => { A.suspend(false); last = performance.now(); }); addEventListener('resize', resize); addEventListener('contextmenu', (e) => e.preventDefault());

// ------------------------------------------------------------------ tests: advance without the browser clock, and headless balance runs
window.__game = {
  get mode() { return mode; }, get race() { return race; }, get T() { return T; }, get input() { return input; }, calls() { const i = R.renderer.info; i.autoReset = false; i.reset(); cullT = 0; draw(0); const o = { calls: i.render.calls, tris: i.render.triangles, tex: i.memory.textures, geo: i.memory.geometries }; i.autoReset = true; return o; }, Q, S, act, R,
  run(sec, test) { const h = 1 / 60; let t = 0; while (t < sec) { tick(h); if (race && mode === 'play') Cam.chase(R.camera, T, race.player, h, clock); if (test && test(race)) break; t += h; } cullT = 0; draw(h); return t; },
  /** simulate whole races with the bot (or a given control function) riding for the player */
  balance(list = COURSES.map((_, i) => i), runs = 3, ctl = null, up = null) {
    const out = []; const keepT = T, kb = built;
    for (const i of list) { const c = COURSES[i], bio = BIOMES[c.biome], t = buildTrack(c); initTerrain(t, bio, c.seed); const plan = planScenery(t, bio, c.biome, c.seed, quality); t.obstacles = plan.obstacles; const scr = planTape(t, bio, c.seed);
      for (let k = 0; k < runs; k++) { seedRng(1000 + k * 77 + i); const g = new Race({ T: t, course: c, scene: null, kit: KITS[0], paint: PAINTS[0], up: up || { speed: 0, grip: 0, armor: 0, boost: 0 }, tapeRuns: scr, on: (e, d, r) => { if (e === 'crash') why.push([d.kind, Math.round(r.s), +r.u.toFixed(1), t.feats[t.FI[Math.floor(r.s)]]?.type || '-']); } }); const why = []; let n = 0; while (!g.over && n < 60 * 400) { g.tick(1 / 60, ctl ? ctl(g, n) : null); n++; } out.push({ c: c.id, place: g.place, t: +g.time.toFixed(1), crash: g.racers.map((r) => r.crashes), dnf: g.player.dnf, why, tricks: g.stats.tricks, top: Math.round(g.player.topSpeed), order: g.order.map((r) => r.name[0]).join('') }); } }
    clearOccluders(); initTerrain(keepT, BIOMES[COURSES[kb].biome], COURSES[kb].seed); return out;
  },
};

// ------------------------------------------------------------------ boot
UI.veil(true);
document.fonts.ready.then(() => setTimeout(() => {
  buildWorld(sel);
  if (Q.auto || Q.scene === 'play' || Q.scene === 'over') {
    start(); if (Q.warp) { for (let t = 0; t < Q.warp && !race.over; t += 1 / 60) race.tick(1 / 60, null); race.racers.forEach((r) => r.pose(1 / 60, 0)); Cam.snap(); UI.count(''); }
    if (Q.scene === 'over') { while (!race.over) race.tick(1 / 60, null); race.racers.forEach((r) => r.pose(1 / 60, 0)); results(false); }
  } else toMenu();
  UI.veil(false); last = performance.now(); requestAnimationFrame(loop);
}, 30));
