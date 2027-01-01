import * as THREE from 'three';
import { setOrientation, vibrate, goHome, onBack, onPauseResume, params } from '../../shared/platform.js';
import { UPGRADES, FISH, SEA, price, statsOf } from './config.js';
import { Sim, shore } from './sim.js';
import { Bot, shop as botShop } from './bot.js';
import { makeRng } from './rng.js';
import { U, initWater, makeSurface, bedAt } from './water.js';
import { buildWorld } from './world.js';
import { FishView, SharkView, Castaway, fishPictures } from './creatures.js';
import { Fx } from './fx.js';
import { UI } from './ui.js';
import { t } from './i18n.js';
import * as snd from './audio.js';
import * as store from './store.js';

setOrientation('portrait');
const auto = params.has('autoplay'), sceneArg = params.get('scene'), demo = auto || sceneArg, fixed = params.has('fixedstep'), seed = +(params.get('seed') || 0) || (demo ? 7 : (Math.random() * 1e9) | 0);
const S = demo && !params.has('keep') ? store.fresh() : store.load(); if (params.get('who') === 'f') S.who = 'f'; const persist = () => { if (!demo) store.save(S); };
if (auto || sceneArg === 'play' || sceneArg === 'over') { Object.assign(S.levels, { arms: 3, legs: 3, lungs: 2, bag: 3, knife: 2, eyes: 2 }); S.coins = 84; S.best = 41; S.trips = 20; S.streak = 6; S.seen = { swim: 1, slow: 1, back: 1, fight: 1, fast: 1, bait: 1, smell: 1, tired: 1 }; }

// ------------------------------------------------------------------ scene
const canvas = document.getElementById('gl'), gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.02; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(46, 1, 0.3, 900), look = new THREE.Vector3(), rng = makeRng(20260101); initWater(rng);
scene.add(new THREE.HemisphereLight(0xcfe6ff, 0xd0a878, 1.5)); const sun = new THREE.DirectionalLight(0xffe2b4, 3.1); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 70 }); scene.add(sun, sun.target);
const W = buildWorld(scene, rng), surface = makeSurface(); scene.add(surface);
let sim = new Sim({ seed, levels: S.levels, mood: S.mood }); const fishV = new FishView(scene, sim), sharkV = new SharkView(scene), man = new Castaway(scene), fx = new Fx(scene), pics = fishPictures(gl, fishV);
const power = () => S.levels.arms / UPGRADES[0].max; man.build(S.who, power());
let ratio = 1, W0 = 1, H0 = 1;
function resize() { W0 = innerWidth; H0 = innerHeight; gl.setPixelRatio(ratio); gl.setSize(W0, H0, false); cam.aspect = W0 / H0; cam.fov = W0 > H0 ? 40 : 46; cam.updateProjectionMatrix(); fx.mat.uniforms.uH.value = H0 * ratio / (2 * Math.tan(cam.fov * Math.PI / 360)); }
function quality() { ratio = Math.min(devicePixelRatio || 1, S.quality === 'low' ? 1 : 2); sun.castShadow = S.quality !== 'low'; resize(); } addEventListener('resize', resize); quality();

// ------------------------------------------------------------------ state
let mode = 'menu', paused = false, time = 0, danger = 0, shake = 0, stroke = 0, cut = 0, scent = 0, overT = 0, hintT = 0, zoom = 0, autoT = 0; const inp = { x: 0, d: 0 }, keys = new Set(); let drag = null;
const bot = new Bot(sim, +(params.get('skill') || 0.8), makeRng(seed + 1));
const ui = new UI({ now: () => time,
  start() { snd.start(); snd.setMuted(S.mute); snd.sfx.tap(); if (S.trips) toShop(); else toSea(); }, sea() { snd.start(); toSea(); },
  buy(id) { const u = UPGRADES.find((q) => q.id === id), l = S.levels[id], p = price(u, l); if (l >= u.max || S.coins < p) { snd.sfx.no(); return; } S.coins -= p; S.levels[id]++; sim.setLevels(S.levels); man.build(S.who, power()); snd.sfx.buy(); vibrate(18); fx.glint(0, 1.2, -3.4, 14); persist(); ui.shop(S, id); },
  cut(b) { S.coins += b.coins; S.caught[FISH[b.kind].id] = (S.caught[FISH[b.kind].id] || 0) + 1; snd.sfx.open(); const n = Math.min(8, b.coins); for (let i = 0; i < n; i++) setTimeout(() => snd.sfx.coin(i), 90 + i * 55); if (b.lucky) setTimeout(snd.sfx.lucky, 200); vibrate(b.lucky ? 50 : 22); persist(); },
  wake() { snd.sfx.tap(); sim.wake(); toShop(); }, pause, resume, exit() { persist(); goHome(); }, bait() { if (sim.dropBait()) { S.seen.bait = 1; } }, eat() { sim.eat(); },
  set(k, v) { S[k] = v; if (k === 'mute') snd.setMuted(v); if (k === 'quality') quality(); if (k === 'who') man.build(S.who, power()); if (k === 'mood') sim.mood = new Sim({ seed: 1, levels: S.levels, mood: v }).mood; persist(); },
}, pics);
function pause() { if (paused) return; paused = true; drag = null; snd.suspend(); ui.pause(S, sim.place === 'water'); } function resume() { paused = false; ui.unpause(); snd.resume(); snd.setMuted(S.mute); last = 0; }
function toMenu() { mode = 'menu'; ui.menu(S); } function toShop() { mode = 'shop'; danger = 0; ui.shop(S); autoT = 0; }
function toSea() { S.trips++; persist(); mode = 'play'; sim.events.length = 0; sim.enter(); bot.reset(); drag = null; ui.hud(sim.stats.bag); hintT = 0; }
onBack(() => { if (paused) { resume(); return true; } if (mode === 'menu') return false; pause(); return true; });
onPauseResume(() => { persist(); if (mode === 'play' && !paused && !auto) pause(); else snd.suspend(); }, () => { if (!paused) { snd.resume(); last = 0; } });

// ------------------------------------------------------------------ input: the thumb anywhere on the water
const R = 46; canvas.addEventListener('pointerdown', (e) => { if (mode !== 'play' || paused || auto || drag) return; canvas.setPointerCapture?.(e.pointerId); drag = { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: 0, y: 0 }; });
canvas.addEventListener('pointermove', (e) => { if (!drag || e.pointerId !== drag.id) return; let x = e.clientX - drag.ox, y = e.clientY - drag.oy; const l = Math.hypot(x, y); if (l > R * 1.35) { const k = 1 - R * 1.35 / l; drag.ox += x * k; drag.oy += y * k; x = e.clientX - drag.ox; y = e.clientY - drag.oy; } drag.x = x; drag.y = y; });
for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, (e) => { if (drag && e.pointerId === drag.id) drag = null; });
addEventListener('keydown', (e) => { if (e.repeat) return; keys.add(e.code); if (e.code === 'Escape') paused ? resume() : mode !== 'menu' && pause(); if (mode === 'play' && !paused) { if (e.code === 'Space') sim.dropBait(); if (e.code === 'KeyE') sim.eat(); } }); addEventListener('keyup', (e) => keys.delete(e.code));
function readInput(dt) {
  if (auto) { const b = bot.update(dt); inp.x = b.x; inp.d = b.d; return; }
  let x = 0, y = 0; if (drag) { x = drag.x / R; y = -drag.y / R; } const k = (a, b) => (keys.has(a) || keys.has(b) ? 1 : 0); x += k('ArrowRight', 'KeyD') - k('ArrowLeft', 'KeyA'); y += k('ArrowUp', 'KeyW') - k('ArrowDown', 'KeyS'); const l = Math.hypot(x, y), q = l > 1 ? 1 / l : 1; if (l < 0.12) { x = y = 0; } inp.x = x * q; inp.d = y * q;
}

// ------------------------------------------------------------------ what happened this tick
const near = (d) => Math.max(0, 1 - d / 14);
function events() {
  const m = sim.me;
  for (const e of sim.events) switch (e.type) {
    case 'enter': snd.sfx.enter(); fx.splash(m.x, m.d, 2.4); break;
    case 'hook': snd.sfx.tug(); vibrate(25); break; case 'tug': snd.sfx.tug(); vibrate(14); fx.splash(m.x, m.d, 0.7); break;
    case 'catch': snd.sfx.catch(); vibrate(35); fx.splash(e.x, e.d, 1); if (e.item.lucky) fx.glint(e.x, 0.3, e.d); ui.bag(sim.bag); if (e.full) ui.say(t('full'), '', false, 1.7); S.seen.slow = 1; break;
    case 'escaped': snd.sfx.escaped(); ui.say(t('escaped'), '', false, 1.1); fx.splash(e.x, e.d, 1.2); break;
    case 'tired': if (!S.seen.tired) { S.seen.tired = 1; hint('h_tired', 3); } break;
    case 'bait': snd.sfx.bait(); ui.bag(sim.bag); fx.splash(m.x, m.d, 0.7); break; case 'eat': snd.sfx.eat(); ui.bag(sim.bag); vibrate(15); break;
    case 'fin': snd.sfx.fin(); vibrate(60); ui.say(t('fin'), t('fin2'), true, 2); break;
    case 'sink': snd.sfx.sink(); vibrate(140); ui.say(t('sink'), t('sink2'), true, 1.9); break; case 'charge': snd.sfx.charge(); break;
    case 'dodge': snd.sfx.dodge(); ui.say(t('dodge'), '', false, 1.2); fx.splash(sim.shark.x, sim.shark.d, 2); shake = 0.25; vibrate(70); break;
    case 'distracted': ui.say(t('distracted'), '', false, 1.4); break; case 'ateBait': fx.splash(e.x, e.d, 2.2); snd.sfx.splash(); break;
    case 'goal': if (!S.goal) { S.goal = true; persist(); } snd.sfx.goal(); ui.say(t('goal'), t('goal2'), false, 3.2); fx.glint(0, 1.8, W.buoyD, 24); break;
    case 'ashore': {
      S.best = Math.max(S.best, e.out.far); S.streak++; S.bestStreak = Math.max(S.bestStreak, S.streak); if (e.bag.length) S.seen.back = 1; persist(); snd.sfx.safe(); vibrate(30); danger = 0; mode = 'open'; autoT = 0; fx.splash(m.x, m.d, 1.2); inp.x = inp.d = 0;
      if (e.bag.length) ui.openCatch(e.bag, e.chased ? t('close') : t('home'), toShop); else { toShop(); } break;
    }
    case 'eaten': snd.sfx.bite(); vibrate(400); shake = 1; fx.splash(m.x, m.d, 4.5); for (let i = 0; i < 40; i++) fx.add(m.x + (Math.random() - 0.5) * 1.6, -0.5 - Math.random(), -m.d + (Math.random() - 0.5) * 1.6, { vy: 0.6 + Math.random(), life: 1 + Math.random(), s0: 0.1, s1: 0.28, a: 0.7 }); mode = 'over'; overT = 1.5; autoT = 0; ui.hudOn && ui.hint('');
      over = { ...e, streak: S.streak, tip: e.fish >= 3 ? 'tip_smell' : e.fish && !S.seen.bait ? 'tip_bait' : e.land > 15 ? 'tip_far' : 'tip_dodge' }; S.best = Math.max(S.best, sim.out.far); S.streak = 0; S.deaths++; persist(); break;
  }
  sim.events.length = 0;
}
let over = null; function hint(k, s = 3) { ui.hint(t(k)); hintT = s; }
/** One lesson at a time, only when it is useful, and never again once learnt. */
function teach(dt) {
  const s = S.seen, o = sim.out; if (hintT > 0) { hintT -= dt; if (hintT <= 0) ui.hint(''); else return; }
  if (sim.fight) { if (!s.fight || (s.fight < 3 && sim.fight.time < 2)) ui.hint(t('h_fight')); if (sim.fight.time > 1.4 && !sim.fight.counted) { sim.fight.counted = 1; s.fight = (s.fight || 0) + 1; } return; }
  if (danger >= 2 && sim.bag.length && !s.bait) { ui.hint(t('h_bait')); return; }
  if (!s.swim) { if (o.far > 2.6) s.swim = 1; else { ui.hint(t('h_swim')); return; } }
  if (!s.slow && !sim.bag.length) { ui.hint(t('h_slow')); return; } if (!s.back && sim.bag.length) { ui.hint(t(sim.bag.length < sim.stats.bag ? 'h_back' : 'h_home')); return; }
  if (danger && !s.fast) { s.fast = 1; hint('h_fast', 3); return; } if (sim.smell > 1.8 && !s.smell) { s.smell = 1; hint('h_smell', 3.5); return; } ui.hint('');
}

// ------------------------------------------------------------------ drawing
const v3 = new THREE.Vector3(), camP = new THREE.Vector3(0, 3, 9); function project(x, y, d) { v3.set(x, y, -d).project(cam); return [(v3.x * 0.5 + 0.5) * W0, (-v3.y * 0.5 + 0.5) * H0, v3.z]; }
function camera(dt, snap) {
  const m = sim.me, k = snap ? 1 : 1 - Math.exp(-dt * 3.2), tall = H0 > W0 ? 1 : 0.8; let p, l;
  if (mode === 'play' || mode === 'over') {
    zoom += ((danger >= 2 ? 1 : danger ? 0.5 : 0) - zoom) * (snap ? 1 : Math.min(1, dt * 1.5)); const h = (15.4 + zoom * 2.2) * tall, back = Math.cos(m.dir) < -0.2 ? 1 : 0; cut += (back - cut) * (snap ? 1 : Math.min(1, dt * 1.6));
    p = [m.x * 0.94, h, -m.d + 7.6 + zoom * 0.7]; l = [m.x * 0.96, 0, -m.d - 3 + cut * 4];      // heading home: show more of what is behind you
  } else if (mode === 'menu') { p = [0.55 + Math.sin(time * 0.12) * 0.3, 3.25, 11.6]; l = [0.2, 2.0, -6]; } else { p = [0.55 + Math.sin(time * 0.15) * 0.25, 3.3, 10.2]; l = [0.35, H0 > W0 ? -1.15 : 0.6, 0]; }
  if (W0 > H0 && (mode === 'shop' || mode === 'open')) { p[0] += 2.6; l[0] += 2.6; } camP.x += (p[0] - camP.x) * k; camP.y += (p[1] - camP.y) * k; camP.z += (p[2] - camP.z) * k; look.x += (l[0] - look.x) * k; look.y += (l[1] - look.y) * k; look.z += (l[2] - look.z) * k; shake = Math.max(0, shake - dt * 1.6); cam.position.copy(camP); if (shake > 0) { cam.position.x += Math.sin(time * 61) * shake * 0.28; cam.position.y += Math.cos(time * 53) * shake * 0.22; } cam.lookAt(look);
}
function draw(dt, snap) {
  const m = sim.me, s = sim.shark, wet = sim.place === 'water'; U.uTime.value = time; camera(dt, snap);
  W.fire.intensity = 4.5 + Math.sin(time * 11) * 0.8 + Math.sin(time * 23) * 0.6; W.buoy.position.y = Math.sin(time * 1.1) * 0.09; W.buoy.rotation.set(Math.sin(time * 0.8) * 0.1, 0, Math.cos(time * 0.95) * 0.12);
  const fo = mode === 'play' || mode === 'over' ? [m.x, -m.d - 2] : [0, 2]; sun.target.position.set(Math.round(fo[0]), 0, Math.round(fo[1])); sun.position.copy(sun.target.position).addScaledVector(U.uSun.value, 32);
  man.root.visible = sim.place !== 'eaten'; if (wet) man.update(dt, 'swim', { v: m.speed, x: m.x, d: m.d, y: 0, dir: m.dir, sprint: m.sprint, fight: !!sim.fight, tired: m.tired, t: time }); else if (sim.place === 'shore') { const sx = mode === 'menu' ? -0.3 : -0.3, sd = mode === 'menu' ? -3.7 : -3.4; man.update(dt, 'stand', { x: sx, y: bedAt(sx, sd), d: sd, dir: mode === 'menu' ? 0.35 : 2.75, t: time }); }
  fishV.update(sim, time, bedAt); sharkV.update(sim, dt, bedAt);
  if (wet && dt > 0) {
    stroke -= dt * (0.6 + m.speed * 0.55); if (stroke <= 0 && m.speed > 0.5) { stroke = 1; snd.sfx.stroke(); fx.splash(m.x + Math.sin(m.dir) * 0.8, m.d + Math.cos(m.dir) * 0.8, m.sprint ? 0.55 : 0.25); }
    if (m.sprint && Math.random() < dt * 22) fx.add(m.x - Math.sin(m.dir) * 1.2, 0.04, -m.d + Math.cos(m.dir) * 1.2, { life: 0.9, s0: 0.25, s1: 0.8, a: 0.35, vx: (Math.random() - 0.5) * 0.6, vz: (Math.random() - 0.5) * 0.6 });
    // the smell of the catch, carried by the current: you can see where it is going
    scent += dt * sim.smell * 2.6; while (scent > 1) { scent--; const c = sim.current; fx.add(m.x + (Math.random() - 0.5) * 0.7, -0.12, -m.d + (Math.random() - 0.5) * 0.7, { life: 4.2, s0: 0.35, s1: 1.25, a: 0.2, r: 0.95, gg: 0.62, b: 0.42, vx: c.x * (0.95 + Math.random() * 0.35), vz: -c.d * (0.95 + Math.random() * 0.35) }); }
    if (Math.random() < dt * 5) { const c = sim.current; fx.add(m.x + (Math.random() - 0.5) * 16, 0.02, -m.d + (Math.random() - 0.62) * 22, { life: 3.5, s0: 0.07, s1: 0.11, a: 0.55, vx: c.x * 0.7, vz: -c.d * 0.7 }); }
    for (const f of sim.fish) if (f.lucky && f.gone <= 0 && Math.random() < dt * 2.5) fx.add(f.x + (Math.random() - 0.5) * 0.5, 0.05, -f.d + (Math.random() - 0.5) * 0.5, { life: 0.7, s0: 0.2, s1: 0.03, r: 1, gg: 0.86, b: 0.4, vy: 0.3 });
    if (s.state !== 'none' && s.fin > 0.5 && Math.random() < dt * 16) fx.add(s.x - Math.sin(s.dir) * 0.4, 0.05, -s.d + Math.cos(s.dir) * 0.4, { life: 1.1, s0: 0.16, s1: 0.6, a: 0.45, vx: Math.cos(s.dir) * (Math.random() - 0.5), vz: Math.sin(s.dir) * (Math.random() - 0.5) });
  }
  if (mode === 'shop' || mode === 'menu' || mode === 'open') { if (Math.random() < dt * 5) fx.add(1.45 + (Math.random() - 0.5) * 0.3, 1.5, 4.9 + (Math.random() - 0.5) * 0.3, { vy: 0.9, vx: 0.15, life: 1.6, s0: 0.04, s1: 0.02, r: 1, gg: 0.6, b: 0.2 }); }
  fx.update(dt); gl.render(scene, cam);
}
function hudFrame() {
  const m = sim.me, s = sim.shark, [px, py] = project(m.x, 0, m.d); let eye = null; const known = danger > 0 || (s.state === 'curious' && s.dist < sim.stats.sight);
  if (known && s.state !== 'none' && s.state !== 'leave') { const [x, y, z] = project(s.x, 0, s.d), out = z > 1 || x < 10 || x > W0 - 10 || y < 60 || y > H0 - 20; if (out) { let dx = x - W0 / 2, dy = y - H0 / 2; if (z > 1) { dx = -dx; dy = Math.abs(dy); } const q = Math.min((W0 / 2 - 36) / Math.max(1, Math.abs(dx)), (H0 / 2 - (dy < 0 ? 112 : 44)) / Math.max(1, Math.abs(dy))); eye = { x: W0 / 2 + dx * q, y: H0 / 2 + dy * q }; } }
  ui.frame({ land: sim.land, best: S.best, px, py, breath: m.breath / sim.stats.breath, tired: m.tired, fight: sim.fight, current: sim.current.a, canEat: sim.bag.length && m.breath < sim.stats.breath * 0.6 && !sim.fight, canBait: sim.bag.length && !sim.fight, danger, eye });
  const fast = Math.hypot(inp.x, inp.d) > 0.92; if (drag) { const l = Math.hypot(drag.x, drag.y), k = l > R ? R / l : 1; ui.stick(true, drag.ox, drag.oy, drag.x * k, drag.y * k, fast); } else ui.stick(false);
  document.documentElement.style.setProperty('--dg', (danger >= 2 ? 0.55 + Math.sin(time * 9) * 0.2 : danger ? 0.25 : 0).toFixed(2));
}

// ------------------------------------------------------------------ loop
const STEP = 1 / 60; let acc = 0, last = 0, fps = 60, slow = 0;
function tick(dt) {
  time += dt; if (mode === 'play') { readInput(dt); } sim.step(dt, inp); const s = sim.shark; danger = sim.place !== 'water' ? 0 : s.state === 'charge' ? 3 : s.state === 'sink' ? 2 : s.state === 'stalk' ? 1 : 0; if (sim.events.length) events(); if (mode === 'play' && sim.place === 'water') teach(dt);
  if (mode === 'over' && overT > 0) { overT -= dt; if (overT <= 0) ui.over(S, over); }
  if (auto && mode !== 'play') { autoT += dt; if (mode === 'open' && autoT > 0.9) { autoT = 0; ui.tapOpen(); } else if (mode === 'shop' && autoT > 2) { S.coins -= botShop(S.levels, S.coins); sim.setLevels(S.levels); if (S.levels.legs > 6) Object.assign(S.levels, { arms: 3, legs: 3, lungs: 2, bag: 3, knife: 2, eyes: 2 }); man.build(S.who, power()); toSea(); } else if (mode === 'over' && autoT > 4) { sim.wake(); toShop(); } }
}
function frame(now) {
  requestAnimationFrame(frame); const raw = last ? Math.min(0.25, (now - last) / 1000) : STEP; last = now; fps += (1 / Math.max(0.001, raw) - fps) * 0.05; window.__fps = fps; if (paused) return;
  const dt = fixed ? STEP : Math.min(raw, 1 / 15); acc += dt; while (acc >= STEP - 1e-6) { tick(STEP); acc -= STEP; } draw(dt); if (mode === 'play') hudFrame(); else document.documentElement.style.setProperty('--dg', '0');
  snd.ambience(dt, { land: mode === 'play' ? sim.land : 0, aware: sim.aware, danger, wet: sim.place === 'water' });
  // a phone that cannot keep up gets fewer pixels, never fewer animals
  if (!fixed && !navigator.webdriver) { slow = fps < 46 ? slow + raw : 0; if (slow > 3 && ratio > 1) { ratio = Math.max(1, ratio - 0.35); slow = 0; resize(); } }
}
window.__game = { scene, sim: () => sim, S, shore, gl, tick, draw, get mode() { return mode; }, get danger() { return danger; }, toSea, toShop, hud: () => hudFrame(), stats: () => statsOf(S.levels), SEA };
await document.fonts.ready; snd.setMuted(S.mute);
if (auto || sceneArg === 'play') toSea(); else if (sceneArg === 'shop') { S.coins = 40; S.trips = 3; toShop(); } else if (sceneArg === 'over') { mode = 'over'; sim.enter(); sim.me.d = 31; sim.place = 'eaten'; ui.over(S, { land: 31, fish: 4, lost: 58, streak: 6, tip: 'tip_smell' }); } else toMenu();
for (let i = 0, n = (+(params.get('warp') || 0)) * 60; i < n; i++) tick(STEP);
camera(0, true); draw(0, true); window.__ready = true; requestAnimationFrame(frame);
