import * as THREE from 'three';
import { setOrientation, vibrate, goHome, onBack, onPauseResume, params } from '../../shared/platform.js';
import { UPGRADES, FISH, SEA, MEAT, NEED, DAY, price, statsOf } from './config.js';
import { Sim, shore } from './sim.js';
import { Bot, shop as botShop } from './bot.js';
import { makeRng } from './rng.js';
import { U, initWater, makeSurface, bedAt } from './water.js';
import { buildWorld } from './world.js';
import { FishView, SharkView, fishPictures } from './creatures.js';
import { Castaway, lookOf, skinsReady } from './castaway.js';
import { LookUI } from './lookui.js';
import { Camp } from './camp.js';
import { Sky } from './sky.js';
import { Driftwood } from './creatures.js';
import { Fx } from './fx.js';
import { UI, ICON } from './ui.js';
import { t } from './i18n.js';
import * as snd from './audio.js';
import * as store from './store.js';

setOrientation('portrait');
const auto = params.has('autoplay'), sceneArg = params.get('scene'), demo = auto || sceneArg, fixed = params.has('fixedstep'), seed = +(params.get('seed') || 0) || (demo ? 7 : (Math.random() * 1e9) | 0);
const S = demo && !params.has('keep') ? store.fresh() : store.load(); if (params.get('who') === 'f') S.who = 'f'; const persist = () => { S.camp.t = Date.now(); if (!demo) store.save(S); };
if (auto || sceneArg === 'play' || sceneArg === 'over') { Object.assign(S.levels, { arms: 3, legs: 3, lungs: 2, bag: 3, knife: 2, eyes: 2 }); S.coins = 84; S.best = 41; S.trips = 20; S.streak = 6; S.seen = { swim: 1, slow: 1, back: 1, fight: 1, fast: 1, bait: 1, smell: 1, tired: 1, wood: 1, isle: 1 }; }
const camp = new Camp(S.camp), total = () => Object.values(S.levels).reduce((a, b) => a + b, 0); if (S.camp.t && !demo) camp.drip((Date.now() - S.camp.t) / 1000);
for (const k of ['hour', 'day', 'still', 'catcher', 'fire', 'hut', 'wood', 'food', 'water', 'meat', 'rainAt']) if (demo && params.has(k)) S.camp[k] = +params.get(k); if (demo && params.has('rainAt')) S.camp.rainFor = 4;

// ------------------------------------------------------------------ scene
const canvas = document.getElementById('gl'), gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.02; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(46, 1, 0.3, 900), look = new THREE.Vector3(), rng = makeRng(20260101); initWater(rng);
const sky = new Sky(scene), sun = sky.sun;
const W = buildWorld(scene, rng), surface = makeSurface(); scene.add(surface);
let sim = new Sim({ seed, levels: S.levels, mood: S.mood, world: camp.world() }); const driftV = new Driftwood(scene); W.camp.set(S.camp); const fishV = new FishView(scene, sim), sharkV = new SharkView(scene), man = new Castaway(scene), fx = new Fx(scene), pics = fishPictures(gl, fishV);
const dress = () => man.build(S.looks[S.who], S.levels.arms / UPGRADES[0].max, S.levels.legs / UPGRADES[1].max); for (const g of ['f', 'm']) S.looks[g] = lookOf(g, S.looks[g]); dress();
let ratio = 1, W0 = 1, H0 = 1;
function resize() { W0 = innerWidth; H0 = innerHeight; gl.setPixelRatio(ratio); gl.setSize(W0, H0, false); cam.aspect = W0 / H0; cam.fov = W0 > H0 ? 40 : 46; cam.updateProjectionMatrix(); fx.mat.uniforms.uH.value = H0 * ratio / (2 * Math.tan(cam.fov * Math.PI / 360)); }
function quality() { ratio = Math.min(devicePixelRatio || 1, S.quality === 'low' ? 1 : 2); sun.castShadow = S.quality !== 'low'; resize(); } addEventListener('resize', resize); quality();

// ------------------------------------------------------------------ state
let mode = 'menu', paused = false, time = 0, danger = 0, shake = 0, stroke = 0, cut = 0, scent = 0, overT = 0, hintT = 0, zoom = 0, autoT = 0; const inp = { x: 0, d: 0 }, keys = new Set(); let drag = null;
const bot = new Bot(sim, +(params.get('skill') || 0.8), makeRng(seed + 1));
const ui = new UI({ now: () => time,
  start() { snd.start(); snd.setMuted(S.mute); snd.sfx.tap(); if (S.trips) toShop(); else toSea(); }, sea() { snd.start(); toSea(); }, look: toLook, tab() { snd.sfx.tap(); ui.shop(S, camp, ''); }, sleep: toBed,
  care(k) { const c = S.camp, ok = camp[k](); if (!ok) { snd.sfx.no(); return; } S.seen['c_' + k] = 1; if (k === 'eat' || k === 'cook') snd.sfx.eat(); else if (k === 'drink') snd.sfx.bait(); else { snd.sfx.buy(); for (let i = 0; i < 14; i++) fx.add(1.45 + (Math.random() - 0.5) * 0.4, 1.3, 4.9, { vy: 1 + Math.random(), vx: (Math.random() - 0.5) * 0.6, life: 1.3, s0: 0.05, s1: 0.02, r: 1, gg: 0.6, b: 0.2 }); } vibrate(12); W.camp.set(c); coach(); persist(); ui.shop(S, camp, ''); },
  make(id) { const n = camp.build(id, S.coins); if (!n) { snd.sfx.no(); return; } S.coins -= n; snd.sfx.buy(); vibrate(30); W.camp.set(S.camp); W.camp.pop(id); coach(); persist(); ui.shop(S, camp, id); },
  buy(id) { const u = UPGRADES.find((q) => q.id === id), l = S.levels[id], p = price(u, l); if (l >= u.max || S.coins < p) { snd.sfx.no(); return; } S.coins -= p; S.levels[id]++; sim.setLevels(S.levels); dress(); snd.sfx.buy(); vibrate(18); fx.glint(0, 1.2, -3.4, 14); coach(); persist(); ui.shop(S, camp, id); },
  cut(b) { S.coins += b.coins; S.caught[FISH[b.kind].id] = (S.caught[FISH[b.kind].id] || 0) + 1; snd.sfx.open(); const n = Math.min(8, b.coins); for (let i = 0; i < n; i++) setTimeout(() => snd.sfx.coin(i), 90 + i * 55); if (b.lucky) setTimeout(snd.sfx.lucky, 200); vibrate(b.lucky ? 50 : 22); persist(); },
  wake() { snd.sfx.tap(); sim.wake(); sim.world = camp.world(); toShop(); }, pause, resume, exit() { persist(); goHome(); }, bait() { if (sim.dropBait()) { S.seen.bait = 1; } }, eat() { sim.eat(); },
  set(k, v) { S[k] = v; if (k === 'mute') snd.setMuted(v); if (k === 'quality') quality(); if (k === 'who') dress(); if (k === 'mood') sim.mood = new Sim({ seed: 1, levels: S.levels, mood: v }).mood; persist(); },
}, pics);
function pause() { if (paused) return; paused = true; drag = null; snd.suspend(); ui.pause(S, sim.place === 'water'); } function resume() { paused = false; ui.unpause(); snd.resume(); snd.setMuted(S.mute); last = 0; }
function toMenu() { mode = 'menu'; ui.menu(S); } 
/** the one thing worth knowing now at the camp; each is shown until it has been done once */
function coach() { const s = S.seen, c = S.camp; if (c.wood > 1) s.fire = 1; const T = camp.canDrink && c.water < 70 && !s.c_drink ? 'c_drink' : camp.canEat && c.food < 70 && !s.c_eat ? 'c_eat' : camp.night && !s.night ? 'c_night' : c.wood > 1 && camp.canCook && !s.c_cook ? 'c_cook' : c.wood > 1 && camp.canStoke && !s.c_stoke && s.c_drink ? 'c_stoke' : S.trips > 3 && !s.isle ? 'c_isle' : ''; if (T === 'c_isle') s.isle = 1; ui.tip = T ? t(T) : c.water < NEED.low ? t('thirsty') : c.food < NEED.low ? t('hungry') : ''; }
function toShop() { mode = 'shop'; danger = 0; W.camp.set(S.camp); man.detail(0); coach(); ui.shop(S, camp); autoT = 0; }
let bed = null; function toBed() { snd.sfx.tap(); mode = 'sleep'; autoT = 0; bed = { t: 0, from: S.camp.hour, day: S.camp.day, done: false }; ui.sleep(() => { if (bed?.done && bed.t > 4.2) { bed = null; toShop(); } else if (bed && !bed.done) bed.t = Math.max(bed.t, 3); }); }
/** the night goes by in three seconds, then what it left */
function night(dt) {
  bed.t += dt; if (bed.t < 3.2 || bed.done) return; const c = S.camp; bed.done = true; camp.sleep(total()); const rec = c.day > S.bestDay; S.bestDay = Math.max(S.bestDay, c.day); sim.world = camp.world(); persist(); snd.sfx.goal(); vibrate(40);
  ui.morning(c.day - 1, [rec && c.day > 2 ? t('newBest') : S.bestDay > c.day ? t('bestDay', { n: S.bestDay - 1 }) : '', c.rested ? t('rested') : '', c.rotten > 3 ? t('rotten') : '', c.rainAt < 20 ? t('rainToday') : ''].filter(Boolean));
}
let lookT = 0, lookPg = 'who', spin = 0, back = 'menu', quick = 0, lookUI = null;
function toLook() { snd.sfx.tap(); back = mode; mode = 'look'; spin = 0; man.detail(0); ui.clear(); lookUI = new LookUI(ui.r, S, { change(q) { if (q) { quick = quick || 0.14; } else { quick = 0; dress(); persist(); } }, who(g) { S.who = g; dress(); persist(); }, tab(k) { lookPg = k; snd.sfx.tap(); }, done() { snd.sfx.tap(); quick = 0; dress(); persist(); lookUI = null; if (back === 'menu') toMenu(); else toShop(); } }); }
function toSea() { S.trips++; persist(); mode = 'play'; if (camp.night) S.seen.night = 1; late = camp.night || S.camp.hour > DAY.warn; sim.world = camp.world(); sim.setLevels(S.levels, camp.condition()); man.detail(1); sim.events.length = 0; sim.enter(); bot.reset(); drag = null; ui.hud(sim.stats.bag); hintT = 0; }
let late = false; onBack(() => { if (mode === 'look') { ui.r.querySelector('#ok').click(); return true; } if (mode === 'sleep') return true; if (paused) { resume(); return true; } if (mode === 'menu') return false; pause(); return true; });
onPauseResume(() => { persist(); if (mode === 'play' && !paused && !auto) pause(); else snd.suspend(); }, () => { if (!paused) { snd.resume(); last = 0; } });

// ------------------------------------------------------------------ input: the thumb anywhere on the water
const R = 46; canvas.addEventListener('pointerdown', (e) => { if (mode === 'look' && !drag) { canvas.setPointerCapture?.(e.pointerId); drag = { id: e.pointerId, lx: e.clientX }; return; } if (mode !== 'play' || paused || auto || drag) return; canvas.setPointerCapture?.(e.pointerId); drag = { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: 0, y: 0 }; });
canvas.addEventListener('pointermove', (e) => { if (!drag || e.pointerId !== drag.id) return; if (mode === 'look') { spin += (e.clientX - drag.lx) * 0.012; drag.lx = e.clientX; return; } let x = e.clientX - drag.ox, y = e.clientY - drag.oy; const l = Math.hypot(x, y); if (l > R * 1.35) { const k = 1 - R * 1.35 / l; drag.ox += x * k; drag.oy += y * k; x = e.clientX - drag.ox; y = e.clientY - drag.oy; } drag.x = x; drag.y = y; });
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
    case 'bait': snd.sfx.bait(); ui.bag(sim.bag); fx.splash(m.x, m.d, 0.7); break; case 'wood': { const got = camp.addWood(); S.wood++; snd.sfx.bait(); vibrate(14); fx.splash(m.x, m.d, 0.5); ui.say(t(got ? 'gotWood' : 'woodFull'), S.seen.wood ? '' : t('c_wood'), false, S.seen.wood ? 1 : 2.4); S.seen.wood = 1; break; }
    case 'eat': S.camp.food = Math.min(100, S.camp.food + MEAT[FISH[e.item.kind].id]); snd.sfx.eat(); ui.bag(sim.bag); vibrate(15); break;
    case 'fin': snd.sfx.fin(); vibrate(60); ui.say(t('fin'), t('fin2'), true, 2); break;
    case 'sink': snd.sfx.sink(); vibrate(140); ui.say(t('sink'), t('sink2'), true, 1.9); break; case 'charge': snd.sfx.charge(); break;
    case 'dodge': snd.sfx.dodge(); ui.say(t('dodge'), '', false, 1.2); fx.splash(sim.shark.x, sim.shark.d, 2); shake = 0.25; vibrate(70); break;
    case 'distracted': ui.say(t('distracted'), '', false, 1.4); break; case 'ateBait': fx.splash(e.x, e.d, 2.2); snd.sfx.splash(); break;
    case 'goal': if (!S.goal) { S.goal = true; persist(); } snd.sfx.goal(); ui.say(t('goal'), t('goal2'), false, 3.2); fx.glint(0, 1.8, W.buoyD, 24); break;
    case 'ashore': {
      S.best = Math.max(S.best, e.out.far); S.streak++; S.bestStreak = Math.max(S.bestStreak, S.streak); for (const b of e.bag) camp.store(b.kind); if (e.bag.length) S.seen.back = 1; persist(); snd.sfx.safe(); vibrate(30); danger = 0; mode = 'open'; autoT = 0; fx.splash(m.x, m.d, 1.2); inp.x = inp.d = 0;
      if (e.bag.length) ui.openCatch(e.bag, e.chased ? t('close') : t('home'), toShop); else { toShop(); } break;
    }
    case 'eaten': snd.sfx.bite(); vibrate(400); shake = 1; fx.splash(m.x, m.d, 4.5); for (let i = 0; i < 40; i++) fx.add(m.x + (Math.random() - 0.5) * 1.6, -0.5 - Math.random(), -m.d + (Math.random() - 0.5) * 1.6, { vy: 0.6 + Math.random(), life: 1 + Math.random(), s0: 0.1, s1: 0.28, a: 0.7 }); mode = 'over'; overT = 1.5; autoT = 0; ui.hudOn && ui.hint('');
      over = { ...e, streak: S.streak, days: camp.lose(), tip: e.fish >= 3 ? 'tip_smell' : e.fish && !S.seen.bait ? 'tip_bait' : e.land > 15 ? 'tip_far' : 'tip_dodge' }; S.best = Math.max(S.best, sim.out.far); S.streak = 0; S.deaths++; persist(); break;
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
  } else if (mode === 'menu') { p = [0.5 + Math.sin(time * 0.12) * 0.25, 2.3, -2.9]; l = [0.45, H0 > W0 ? 2.0 : 1.3, 6]; }
  else if (mode === 'look') { const f = lookPg === 'face' || lookPg === 'hair', b = bedAt(-0.3, -3.2), h = man.p.J.eyeL[1] * man.p.s + b, wide = W0 > H0, D = f ? (lookPg === 'hair' ? 1.9 : 1.25) : wide ? 3.3 : 4.5, off = wide ? -D * 0.36 : 0; p = [-0.3 + off, f ? h : b + 1.0, 3.2 - D]; l = [-0.3 + off, f ? h - (wide ? 0.05 : D * 0.19) : b + (wide ? 0.88 : 0.16), 3.2]; }
  else if (mode === 'sleep') { p = [0.3, 2.3, -4.5]; l = [0.2, 3.6, 8]; } else { p = [0.55 + Math.sin(time * 0.15) * 0.25, 3.0, -7.4]; l = [0.5, H0 > W0 ? -1.55 : 0.7, 6]; }
  if (W0 > H0 && (mode === 'shop' || mode === 'open')) { p[0] -= 3; l[0] -= 3; } camP.x += (p[0] - camP.x) * k; camP.y += (p[1] - camP.y) * k; camP.z += (p[2] - camP.z) * k; look.x += (l[0] - look.x) * k; look.y += (l[1] - look.y) * k; look.z += (l[2] - look.z) * k; shake = Math.max(0, shake - dt * 1.6); cam.position.copy(camP); if (shake > 0) { cam.position.x += Math.sin(time * 61) * shake * 0.28; cam.position.y += Math.cos(time * 53) * shake * 0.22; } cam.lookAt(look);
}
function draw(dt, snap) {
  const m = sim.me, s = sim.shark, wet = sim.place === 'water'; U.uTime.value = time; camera(dt, snap);
  const C = S.camp, hr = mode === 'sleep' && bed ? (bed.done ? DAY.start + 0.3 : bed.from + (24 + DAY.start - bed.from) * Math.min(1, bed.t / 3.2)) : C.hour, sleepC = mode === 'sleep'; sky.set(hr, sleepC ? 0 : camp.clouds, sleepC ? 0 : camp.raining ? 1 : 0); gl.toneMappingExposure = 1.02 + sky.night * 0.35;
  W.flame.scale.setScalar(1.15 + C.fire * 0.16); W.flame.position.set(0, 0, -0.32); W.fire.distance = 7 + sky.night * 9; W.fire.intensity = (4.5 + sky.night * 22) * (1 + C.fire * 0.12) + Math.sin(time * 11) * 0.8 + Math.sin(time * 23) * 0.6; W.buoy.position.y = Math.sin(time * 1.1) * 0.09; W.buoy.rotation.set(Math.sin(time * 0.8) * 0.1, 0, Math.cos(time * 0.95) * 0.12);
  const fo = mode === 'play' || mode === 'over' ? [m.x, -m.d - 2] : [0, 2]; sky.follow(fo[0], fo[1]); driftV.update(sim, time); W.camp.update(dt);
  man.root.visible = sim.place !== 'eaten'; if (wet) man.update(dt, 'swim', { v: m.speed, x: m.x, d: m.d, y: 0, dir: m.dir, sprint: m.sprint, fight: !!sim.fight, tired: m.tired, t: time }); else if (sim.place === 'shore') { const sd = -3.2; man.update(dt, 'stand', { x: -0.3, y: bedAt(-0.3, sd), d: sd, dir: mode === 'look' ? -spin : 0.12, t: time }); man.root.visible = !(mode === 'sleep'); }
  sky.update(cam, { x: m.x, z: -m.d }, wet ? 0.45 + Math.min(1, m.speed / 3) * 0.55 : 0);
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
  if (wet && dt > 0 && sky.night > 0.4) for (const o of s.state === 'none' ? [] : [s]) if (Math.random() < dt * 30) fx.add(o.x + (Math.random() - 0.5) * 0.7, -0.05, -o.d + (Math.random() - 0.5) * 0.7, { life: 1.5, s0: 0.5, s1: 0.1, a: 0.5 * sky.night, r: 0.15, gg: 0.85, b: 1 });      // at night whatever swims leaves a trail of light
  if (mode !== 'play' && mode !== 'over') { if (Math.random() < dt * 5) fx.add(1.45 + (Math.random() - 0.5) * 0.3, 1.5, 4.9 + (Math.random() - 0.5) * 0.3, { vy: 0.9, vx: 0.15, life: 1.6, s0: 0.04, s1: 0.02, r: 1, gg: 0.6, b: 0.2 }); }
  fx.update(dt); gl.render(scene, cam);
}
function hudFrame() {
  const m = sim.me, s = sim.shark, [px, py] = project(m.x, 0, m.d); let eye = null; const known = danger > 0 || (s.state === 'curious' && s.dist < sim.stats.sight);
  if (known && s.state !== 'none' && s.state !== 'leave') { const [x, y, z] = project(s.x, 0, s.d), out = z > 1 || x < 10 || x > W0 - 10 || y < 60 || y > H0 - 20; if (out) { let dx = x - W0 / 2, dy = y - H0 / 2; if (z > 1) { dx = -dx; dy = Math.abs(dy); } const q = Math.min((W0 / 2 - 36) / Math.max(1, Math.abs(dx)), (H0 / 2 - (dy < 0 ? 112 : 44)) / Math.max(1, Math.abs(dy))); eye = { x: W0 / 2 + dx * q, y: H0 / 2 + dy * q }; } }
  const C = S.camp, hh = Math.floor(C.hour) % 24; ui.frame({ clock: `${ICON[camp.raining ? 'rain' : camp.night ? 'moon' : 'sun']}${hh}:${Math.floor((C.hour % 1) * 6)}0${C.water < NEED.low ? `<span class="bad">${ICON.water}</span>` : ''}${C.food < NEED.low ? `<span class="bad">${ICON.food}</span>` : ''}`, land: sim.land, best: S.best, px, py, breath: m.breath / sim.stats.breath, tired: m.tired, fight: sim.fight, current: sim.current.a, canEat: sim.bag.length && m.breath < sim.stats.breath * 0.6 && !sim.fight, canBait: sim.bag.length && !sim.fight, danger, eye });
  const fast = Math.hypot(inp.x, inp.d) > 0.92; if (drag) { const l = Math.hypot(drag.x, drag.y), k = l > R ? R / l : 1; ui.stick(true, drag.ox, drag.oy, drag.x * k, drag.y * k, fast); } else ui.stick(false);
  document.documentElement.style.setProperty('--dg', (danger >= 2 ? 0.55 + Math.sin(time * 9) * 0.2 : danger ? 0.25 : 0).toFixed(2));
}

// ------------------------------------------------------------------ loop
let condT = 0; const STEP = 1 / 60; let acc = 0, last = 0, fps = 60, slow = 0;
function tick(dt) {
  time += dt; if (mode === 'play') { readInput(dt); } sim.step(dt, inp); camp.drip(dt); if (quick > 0) { quick -= dt; if (quick <= 0) { quick = 0; dress(); } } if (mode === 'sleep' && bed) night(dt);
  if (mode === 'play' && sim.place === 'water') {
    const wasRain = camp.raining, e = camp.sea(dt, total()); if (e) { sim.world = camp.world(); snd.sfx.goal(); } if (e === 'dusk') ui.say(t('dusk'), t('dusk2'), false, 2.4); if (e === 'dawn') { S.bestDay = Math.max(S.bestDay, S.camp.day); ui.say(t('dawn'), t('day', { n: S.camp.day }), false, 2.4); } if (!wasRain && camp.raining) hint('rain', 3);
    if (!late && S.camp.hour > DAY.warn) { late = true; hint('late', 3); } condT -= dt; if (condT <= 0) { condT = 2; const b = sim.me.breath / sim.stats.breath; sim.setLevels(S.levels, camp.condition()); sim.me.breath = b * sim.stats.breath; }
  }
  const s = sim.shark; danger = sim.place !== 'water' ? 0 : s.state === 'charge' ? 3 : s.state === 'sink' ? 2 : s.state === 'stalk' ? 1 : 0; if (sim.events.length) events(); if (mode === 'play' && sim.place === 'water') teach(dt);
  if (mode === 'over' && overT > 0) { overT -= dt; if (overT <= 0) ui.over(S, over); }
  if (auto && mode !== 'play') { autoT += dt; if (mode === 'open' && autoT > 0.9) { autoT = 0; ui.tapOpen(); } else if (mode === 'sleep' && autoT > 6) { bed = null; toShop(); } else if (mode === 'shop' && autoT > 2) { camp.drink(); camp.eat(); if (camp.night) { toBed(); return; } for (const b of ['still', 'catcher', 'fire', 'hut']) S.coins -= camp.build(b, S.coins); S.coins -= botShop(S.levels, S.coins); sim.setLevels(S.levels); if (S.levels.legs > 6) Object.assign(S.levels, { arms: 3, legs: 3, lungs: 2, bag: 3, knife: 2, eyes: 2 }); dress(); toSea(); } else if (mode === 'over' && autoT > 4) { sim.wake(); toShop(); } }
}
function frame(now) {
  requestAnimationFrame(frame); const raw = last ? Math.min(0.25, (now - last) / 1000) : STEP; last = now; fps += (1 / Math.max(0.001, raw) - fps) * 0.05; window.__fps = fps; if (paused) return;
  const dt = fixed ? STEP : Math.min(raw, 1 / 15); acc += dt; while (acc >= STEP - 1e-6) { tick(STEP); acc -= STEP; } draw(dt); if (mode === 'play') hudFrame(); else document.documentElement.style.setProperty('--dg', '0');
  snd.ambience(dt, { land: mode === 'play' ? sim.land : 0, aware: sim.aware, danger, wet: sim.place === 'water' });
  // a phone that cannot keep up gets fewer pixels, never fewer animals
  if (!fixed && !navigator.webdriver) { slow = fps < 46 ? slow + raw : 0; if (slow > 3 && ratio > 1) { ratio = Math.max(1, ratio - 0.35); slow = 0; resize(); } }
}
window.__game = { man, camp, cam, sky, ui, toLook, toBed, look: () => lookUI, scene, sim: () => sim, S, shore, gl, tick, draw, get mode() { return mode; }, get danger() { return danger; }, toSea, toShop, hud: () => hudFrame(), stats: () => statsOf(S.levels), SEA };
await Promise.all([document.fonts.ready, skinsReady()]); snd.setMuted(S.mute);
if (auto || sceneArg === 'play') toSea(); else if (sceneArg === 'shop') { S.coins = 40; S.trips = 3; S.seen.wood = 1; toShop(); if (params.has('isle')) { ui.tab = 'isle'; ui.shop(S, camp, ''); } } else if (sceneArg === 'look') { toMenu(); toLook(); } else if (sceneArg === 'over') { mode = 'over'; sim.enter(); sim.me.d = 31; sim.place = 'eaten'; ui.over(S, { land: 31, fish: 4, lost: 58, streak: 6, tip: 'tip_smell' }); } else toMenu();
for (let i = 0, n = (+(params.get('warp') || 0)) * 60; i < n; i++) tick(STEP);
camera(0, true); draw(0, true); window.__ready = true; requestAnimationFrame(frame);
