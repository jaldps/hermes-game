// Ridgeline: joins the course, the race rules, camera, effects, sound and interface.
import { setOrientation, vibrate as buzz, goHome, onBack, onPauseResume, params } from '../../shared/platform.js';
import * as THREE from 'three';
import { bioOf, COURSES, PAINTS, UP_COST, UP_MAX, GOALS, MODES, SHOW, SPONSORS, LEVEL, DEAL_MAX, dealOf, COSTS, POS_NAMES } from './config.js';
import { clamp, damp, seedRng } from './rng.js';
import { buildTrack, lerpArr } from './track.js';
import { initTerrain, makeTerrainMaterial, makeTrailMaterial, buildTerrain, buildTrail, clearOccluders, U } from './terrain.js';
import { foliageSet } from './foliage.js';
import { planScenery, buildScenery, planTape, setBoards } from './scenery.js';
import { initRender, applyBiome, updateAtmosphere, updateSun, setSeaLevel, renderFrame, resize, adaptResolution, cheapShadow, dressCar, R } from './render.js';
import { Race } from './race.js';
import { planItems, planHurdles, ItemView } from './pickups.js';
import { buildRider } from './riders/rider.js';
import { randomRival } from './riders/lineup.js';
import { WARDROBE, pieceOf } from './riders/wardrobe.js';
import { PAGES, PRESETS, FACES } from './riders/body.js';
import { PEOPLE } from './riders/base/people.js';
import { skinTone } from './riders/look.js';
import { HAIR, HAIR_COLORS, LIPS, SKINS } from './riders/hair.js';
import { touch } from './touch.js';
import { TrafficView } from './traffic.js';
import { WEAPONS } from './fight.js';
import { store as S, LOOKS, save, noSave, totalStars } from './store.js';
import { winScene } from './podium.js';
import * as Cam from './camera.js';
import * as Fx from './fx.js';
import * as UI from './ui.js';
import * as A from './audio.js';

setOrientation('portrait');
const Q = { auto: params.get('autoplay') === '1', scene: params.get('scene'), fixed: params.get('fixedstep') === '1', warp: parseFloat(params.get('warp') || '0') || 0, seed: params.has('seed') ? parseInt(params.get('seed'), 10) || 0 : null };
if (Q.auto || Q.scene) noSave();
const quality = params.get('quality') || S.autoQ || S.quality;
initRender(document.getElementById('cv'), quality); R.prScale = clamp(+S.res || 1, 0.55, 1); resize();   // start with the resolution this device ran well with last time
const world = new THREE.Group(); R.scene.add(world); Fx.initFx(R.scene);

let T = null, sel = clamp(params.has('course') ? +params.get('course') : S.sel, 0, COURSES.length - 1), built = -1, race = null, tape = [], chunks = [], dustCol = new THREE.Color();
let mode = 'menu', paused = false, tab = 'race', look = structuredClone(S.looks[S.g]), paint = S.paint, part = { body: 'shape', wear: 'top' }, items = null, intro = 0, spin = 0, clock = 0, resumeT = 0;
const input = { steer: 0, brake: false, jump: 0, boost: 0, hit: 0 };

// ------------------------------------------------------------------ world
function buildWorld(i) {
  if (built === i) return;
  world.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); [].concat(o.material).forEach((m) => m.dispose()); if (o.isInstancedMesh) o.dispose(); } }); world.clear(); clearOccluders();
  const c = COURSES[i], bio = bioOf(c); T = buildTrack(c); initTerrain(T, bio, c.seed);
  const plan = planScenery(T, bio, c.biome, c.seed, quality); T.obstacles = plan.obstacles.concat(planHurdles(T, c.seed)).sort((a, b) => a.s - b.s); T.items = planItems(T, c.seed); items?.dispose(); items = new ItemView(R.scene, T);
  buildTerrain(world, makeTerrainMaterial(bio, c.biome, quality), quality); buildTrail(world, makeTrailMaterial(bio, c.biome, quality));
  buildScenery(world, T, bio, c.biome, foliageSet(c.biome, bio), plan, c.seed); tape = planTape(T, bio, c.seed);
  applyBiome(bio, c.seed); if (bio.mountains === 'sea') setSeaLevel(T.Y[T.N - 1] - 9);
  world.updateMatrixWorld(true); chunks = []; world.children.forEach((m) => { if (m.isMesh) { const s = m.boundingSphere || m.geometry.boundingSphere || (m.geometry.computeBoundingSphere(), m.geometry.boundingSphere); if (s.radius < 260) chunks.push([m, s.center, s.radius + bio.fogFar * (quality === 'low' ? 0.5 : m.userData.small ? 0.42 : 0.92), m.castShadow, s.radius + 30, m.userData.lod]); } });
  warm(); dustCol.set(bio.dirt[2]).multiplyScalar(0.8); UI.buildMap(T); built = i; race && race.dispose(R.scene); race = null;
}
/** draws the whole road once behind the curtain, so its pieces are already on the graphics chip and none has to be sent in the middle of a race */
function warm() { const k = world.children.map((m) => [m, m.frustumCulled, m.visible]); for (const [m] of k) { m.frustumCulled = false; m.visible = true; } try { renderFrame(0); } catch (e) {} for (const [m, f, v] of k) { m.frustumCulled = f; m.visible = v; } }
// Riders are kept between races: building one takes a while, so only what changed is built again.
const low = quality === 'low', rivals = []; let me = null, meKey = '', slotN = 0;
const lit = (m) => { m.envMap = R.env || null; if (!m.userData.lit) { m.userData.lit = 1; m.envMapIntensity *= 0.6; } };
function myRider() { const k = JSON.stringify(look); if (k !== meKey) { me?.dispose(); me = buildRider(look, 'me', { low }); meKey = k; } return me; }
function addRival() { const t = rivals.map((r) => r.name), n = (g) => rivals.filter((r) => r.g === g).length, r = randomRival(t, n('f'), n('m')); r.rider = buildRider(r.look, 'r' + (slotN = (slotN + 1) % 8), { low }); rivals.push(r); }
const dropRivals = (n) => rivals.splice(0, n).forEach((r) => r.rider.dispose());
/** the current sponsor, and one sponsor's deal as the menu shows it */
const sponsor = () => SPONSORS.find((s) => s.id === S.sponsor), deal = (s) => { const d = S.deals[s.id] ?? { lvl: 0, n: 0 }, q = dealOf(s, d.lvl); return { ...s, ...q, have: Math.min(d.n, q.n), on: s.id === S.sponsor }; };
/** counts this race for the sponsor; a finished deal pays and the next one asks for more */
function payDeal() { const s = sponsor(); if (!s) return null; const d = (S.deals[s.id] ??= { lvl: 0, n: 0 }), q = dealOf(s, d.lvl); d.n += s.get(race); const o = { name: s.name, goal: s.goal, n: q.n, have: Math.min(d.n, q.n), paid: d.n >= q.n ? q.pay : 0 }; if (o.paid) { d.n = 0; d.lvl = Math.min(DEAL_MAX - 1, d.lvl + 1); } return o; }
/** the patrol's rider: made up uniform, on a white and blue bike with a lamp */
let copMe = null; const COP = { frame: '#f4f6fa', acc: '#2456d8', fork: '#2456d8', rim: '#20242c' };
function copRider() { return (copMe ??= buildRider({ ...structuredClone(LOOKS.m), face: 1, hair: 0, color: 1, top: 'patrol', bottom: 'track', body: { ...structuredClone(LOOKS.m).body, build: 0.58, shoulders: 0.58, chest: 0.54, arms: 0.55 } }, 'cop', { low })); }
let cars = null, lamp = null;
function newRace(full = false) {
  podium = null; if (race) race.dispose(R.scene); cars?.dispose(); cars = null; if (full && S.mode !== 'show') while (rivals.length < 4) addRival();
  seedRng(Q.seed ?? (Math.random() * 1e9) | 0);
  const sp = sponsor(), up = { ...S.up }; for (const k in sp?.up) up[k] += sp.up[k]; if (sp) setBoards(sp.name.toUpperCase(), ...sp.col); else setBoards();
  race = new Race({ cop: full && COURSES[built].road && S.mode !== 'show' ? { rider: copRider(), paint: COP } : null, power: sp?.power, T, course: COURSES[built], scene: R.scene, quality, rider: myRider(), paint: PAINTS[paint], up, tapeRuns: tape, on, rivals: full ? rivals.slice(0, 4) : [], mode: S.mode, level: S.level, goal: goalOf() });
  if (full && race.traffic) { cars = new TrafficView(R.scene, race.traffic); lit(cars.mat); dressCar(cars.mat); }
  if (race.cop) { const c = race.cop; c.bikeRoot.visible = c.riderRoot.visible = false; lamp = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 8), new THREE.MeshBasicMaterial({ color: 0x3060ff })); lamp.position.set(0, 1.12, -0.86); c.bikeRoot.add(lamp); }
  [...race.racers, ...(race.cop ? [race.cop] : [])].forEach((r) => { [...r.bike.mats, ...r.rider.mats].forEach(lit); cheapShadow(r.rider); r.pose(1 / 60, 0); }); Fx.clearFx(); Cam.snap();
}
/** the side goal changes with every race; goals about rivals only where there are rivals */
function goalOf() { const l = GOALS.map((g, i) => i).filter((i) => { const g = GOALS[i], rd = !!COURSES[built].road; return !(g.race && S.mode === 'show') && !(g.trail && rd) && !(g.only && !rd); }); return l[(S.races + sel) % l.length]; }
const vibrate = (ms) => { if (navigator.userActivation?.hasBeenActive !== false) buzz(ms); };
let podium = null;   // the winner's scene, see podium.js
const shown = () => { mode = 'over'; UI.show('over'); };
let cullT = 0;
function cull(dt) { cullT -= dt; if (cullT > 0) return; cullT = 0.2; const p = R.camera.position; const q = race ? race.player.world : p; // only what stands near the player can drop a shadow inside the shadow map
  for (const [m, c, r, sh, sr, l] of chunks) { m.visible = p.distanceToSquared(c) < r * r; if (l) { const d = p.distanceToSquared(l.c); m.visible &&= d >= l.min * l.min && d < l.max * l.max; } if (sh) m.castShadow = q.distanceToSquared(c) < sr * sr; } }

// ------------------------------------------------------------------ flow
const busy = (fn) => { UI.veil(true); setTimeout(() => { try { fn(); } finally { UI.veil(false); last = performance.now(); } }, 40); };
const open = (i) => i <= 1 || (S.stars[COURSES[i - 1].id] | 0) > 0;
function start(now = false) {
  const go = () => { buildWorld(sel); look = structuredClone(S.looks[S.g]); paint = S.paint; newRace(true); mode = 'play'; paused = false; UI.show(null); release(); edges(true); UI.hud(true, race.mode, S.lefty); guideT = Q.auto || S.ctl ? 0 : 3.4; UI.goal(race); UI.count(''); intro = Q.auto || Q.scene ? 0 : race.racers.length > 1 ? 4.2 : 1.6; if (!intro) { UI.count('3'); A.sfx('count'); } UI.lineup(intro ? race : null); A.setCalm(false); A.music(true); lesson = Q.auto ? 99 : S.tutorial ? (S.driftTip ? 99 : LESSON.length - 1) : 1; lessonT = 0; UI.hint(null); };
  now || built === sel && (rivals.length >= 4 || S.mode === 'show') ? go() : busy(go);
}
function toMenu(t = 'race') {
  tab = t; const go = () => { buildWorld(sel); revert(); newRace(); mode = 'menu'; paused = false; intro = 0; UI.lineup(null); release(); edges(false); UI.hud(false); UI.show('menu'); drawMenu(); A.setCalm(true); A.music(true); A.ride(null); R.fx.speed = R.fx.blur = 0; };
  built === sel ? go() : busy(go);
}
/** what is tried on but not bought goes back on the hanger */
function revert() { look = structuredClone(S.looks[S.g]); paint = S.paint; }
const key = (slot, id) => look.g + ':' + slot + ':' + id, owns = (slot, p) => !p.cost || S.wear.includes(key(slot, p.id));
const SLOTS = [['top', 'Tops'], ['bottom', 'Bottoms'], ['shoes', 'Shoes']];
/** pieces worn now that still have to be paid for */
const unpaid = () => ['top', 'bottom', 'shoes'].map((s) => [s, pieceOf(look.g, s, look[s])]).filter(([s, p]) => p && !owns(s, p));
function keep() { S.g = look.g; const w = unpaid(), o = S.looks[look.g]; for (const k of ['body', 'face', 'skin', 'hair', 'color', 'lips']) o[k] = structuredClone(look[k]); if (!w.length) { for (const k of ['top', 'bottom', 'shoes']) o[k] = look[k]; o.dye = { ...look.dye }; } save(); }
let dealsOpen = false, dressT = 0; function dress(now) { clearTimeout(dressT); const go = () => { newRace(); drawMenu(); }; if (now) go(); else dressT = setTimeout(go, 60); }
function drawMenu() {
  const c = COURSES[sel], st = S.mode === 'race' ? S.stars : S.medals[S.mode] || {}, w = tab === 'wear' ? unpaid() : [], pay = w.reduce((a, [, p]) => a + p.cost, 0), g = look.g;
  const wear = tab !== 'wear' ? null : { slots: SLOTS, slot: part.wear, pay, list: WARDROBE[g][part.wear].map((p) => ({ id: p.id, name: p.name, sw: p.sw, cost: p.cost, owned: owns(part.wear, p), on: look[part.wear] === p.id })), dye: look.dye[part.wear] | 0, dyes: (({ sw, dyes }) => [['', ...sw], ...dyes])(pieceOf(g, part.wear, look[part.wear])) };
  const body = tab !== 'body' ? null : { g, part: part.body, sliders: PAGES[g][part.body].map(([k, n]) => [k, n, look.body[k]]), presets: part.body === 'shape' ? PRESETS[g].map((p) => p[0]) : ['Reset'], faces: FACES[g].map((f) => PEOPLE[f].name), face: look.face, skins: [skinTone((PEOPLE[FACES[g][look.face]] ?? PEOPLE[FACES[g][0]]).palette.skin), ...SKINS], skin: look.skin + 1, hairs: HAIR[g], hair: look.hair, colors: HAIR_COLORS.map((h) => [h[0], h[1], h[2]]), color: look.color, paints: ['natural', ...LIPS], lips: look.lips + 1 };
  UI.menu({ tab, wear, body, deals: { open: dealsOpen, list: SPONSORS.map(deal) }, modes: MODES, mode: S.mode, coins: S.coins, stars: totalStars(), up: S.up, course: { ...c, locked: !open(sel), prev: sel ? COURSES[sel - 1].name : '', level: S.mode === 'show' ? 0 : S.level, stars: st[c.id] | 0, best: S.mode === 'race' ? S.best[c.id] : 0 }, dots: COURSES.map((d, i) => (S.stars[d.id] ? 'done' : open(i) ? 'open' : '') + (i === sel ? ' cur' : '')), item: { ...PAINTS[paint], owned: S.ownedPaints.includes(paint) } });
}
function pauseOn() { if (mode !== 'play' || paused || race.over) return; if (intro > 0) { endIntro(); } paused = true; resumeT = 0; release(); edges(false); UI.pause(S, true); UI.show('pause'); A.ride(null); A.music(false); }
function pauseOff() { UI.show(null); if (mode !== 'play') { UI.show('menu'); return; } A.music(true); edges(true); if (race.go) { resumeT = 2.4; UI.count('3'); A.sfx('count'); } else paused = false; }
/** first place, or all three stars in a trick show */
const won = () => !race.player.dnf && !race.knocked && (race.mode === 'show' ? race.score >= SHOW.map((n) => Math.round(n * COURSES[built].len / 1e4) * 10)[2] : race.place === 1 && !race.busted);
function results(wrecked) {
  const c = COURSES[built], p = race.player, place = race.place, show = race.mode === 'show', out = race.knocked, bust = race.busted, road = !!race.traffic, need = SHOW.map((n) => Math.round(n * c.len / 1e4) * 10), st = wrecked || out || bust ? 0 : show ? need.filter((n) => race.score >= n).length : Math.max(0, 4 - place), nextOpen = sel + 1 < COURSES.length && open(sel + 1);
  const prize = Math.round((wrecked || out || bust ? 20 + race.cp * 10 : show ? [40, 120, 200, 300][st] : [300, 210, 150, 90, 60][place - 1]) * (sponsor()?.prize ?? 1)), dl = payDeal(), goalPay = race.goalDone ? race.goal.pay : 0, coins = prize + race.stats.hops * 10 + race.stats.tricks * 8 + race.stats.downs * (road ? COSTS.down : 25) + (wrecked || out || bust ? 0 : race.purse) + goalPay + (dl?.paid ?? 0), cost = road ? Math.min(S.coins + coins, p.crashes * COSTS.crash + (bust ? COSTS.bust : 0)) : 0;
  const record = !wrecked && !bust && race.mode === 'race' && (!S.best[c.id] || p.finishTime < S.best[c.id]); if (record) S.best[c.id] = p.finishTime;
  const book = race.mode === 'race' ? S.stars : (S.medals[race.mode] ??= {}); book[c.id] = Math.max(book[c.id] | 0, st); S.coins += coins - cost; S.races++; if (race.stats.drifts || S.tutorial && lesson > LESSON.length - 1) S.driftTip = true; S.tutorial = true; S.res = R.prScale;
  // the rivals of the next race are matched to how this one went, and that is said out loud; nothing changes in the middle of a race
  const lv = race.level; if (!show && race.racers.length > 1) { const s1 = race.racers.filter((r) => r !== p).map((r) => r.s), top = Math.max(...s1); S.level = LEVEL.after(S.level, { place: wrecked || out || bust ? 5 : place, lead: p.s - top, gap: wrecked || out || bust ? 0 : top - p.s }); } save();
  const canNext = sel + 1 < COURSES.length && open(sel + 1);
  const est = (r) => r.finished ? r.finishTime : race.clock + (T.finish - r.s) / 48;
  UI.over({ bust, cost, repairs: road ? p.crashes * COSTS.crash : 0, fine: bust ? COSTS.bust : 0, level: show ? null : [lv, S.level], deal: dl, wrecked, out, show, score: race.score, need, goal: { name: race.goal.name, done: race.goalDone, pay: race.goal.pay }, hits: race.stats.hits, downs: race.stats.downs, place, stars: st, record, coins, unlocked: canNext && !nextOpen ? COURSES[sel + 1].name : '', next: !wrecked && !bust && canNext && st > 0, top: Math.round(p.topSpeed), tricks: race.stats.tricks, crashes: p.crashes, table: race.order.map((r) => ({ name: r.name, me: r === p, col: r === p ? '#ff6a1a' : r.col, t: r.out ? 'Out' : UI.clock(est(r)) })) }); idleT = 0; fresh = true;
  release(); edges(false); UI.hud(false); if (won()) { podium = winScene(race, T); mode = 'win'; UI.win(show ? 'Three stars!' : 'You win!', p.rider.g); } else shown(); A.ride(null); A.setCalm(true); A.sfx(st ? 'win' : 'lose');
}
function act(a, v) {
  A.unlock(); idleT = 0; if (a !== 'upgrade' && a !== 'buy' && a !== 'pay') A.sfx('click');
  if (a === 'play') { if (open(sel)) start(); } else if (a === 'next') { sel++; S.sel = sel; save(); start(); } else if (a === 'menu') toMenu(); else if (a === 'home') goHome(); else if (a === 'pause') pauseOn(); else if (a === 'resume') pauseOff();
  else if (a === 'settings') { UI.pause(S, false); UI.show('pause'); }
  else if (a === 'sound' || a === 'music') { S[a] = !S[a]; save(); A.apply(); UI.pause(S, mode === 'play'); }
  else if (a === 'quality') { S.quality = S.quality === 'low' ? 'high' : 'low'; S.autoQ = ''; save(); location.reload(); }
  else if (a === 'steer') { S.steer = (S.steer + 1) % 3; save(); UI.pause(S, mode === 'play'); }
  else if (a === 'lefty') { S.lefty = !S.lefty; save(); UI.hud(mode === 'play', race.mode, S.lefty); UI.pause(S, mode === 'play'); }
  else if (a === 'deals') { dealsOpen = !dealsOpen; drawMenu(); }
  else if (a === 'sign') { S.sponsor = S.sponsor === v ? '' : v; dealsOpen = false; save(); newRace(); drawMenu(); }
  else if (a === 'mode') { S.mode = v; save(); drawMenu(); }
  else if (a === 'part') { part[tab] = v; spin = 0; drawMenu(); }
  else if (a === 'gender') { if (v !== look.g) { S.g = v; save(); revert(); dress(true); } }
  else if (a === 'face' || a === 'skin' || a === 'hair' || a === 'color' || a === 'lips') { const x = a === 'skin' || a === 'lips' ? v - 1 : +v; if (look[a] !== x) { look[a] = x;   /* skin and lips -1: the face's own */ keep(); drawMenu(); dress(); } }
  else if (a === 'slide') { const [k, x] = v.split(':'); if (look.body[k] !== +x) { look.body[k] = +x; keep(); dress(); } }
  else if (a === 'shape') { const to = part.body === 'shape' ? PRESETS[look.g][v][1] : {}; for (const [k] of PAGES[look.g][part.body]) look.body[k] = to[k] ?? 0.5; keep(); drawMenu(); dress(); }
  else if (a === 'try') { look[part.wear] = v; look.dye[part.wear] = S.tint[key(part.wear, v)] | 0; keep(); drawMenu(); dress(); }
  else if (a === 'dye') { look.dye[part.wear] = S.tint[key(part.wear, look[part.wear])] = +v; keep(); drawMenu(); dress(); }
  else if (a === 'pay') { const w = unpaid(), sum = w.reduce((n, [, p]) => n + p.cost, 0); if (S.coins < sum) { A.sfx('no'); return; } S.coins -= sum; for (const [s, p] of w) S.wear.push(key(s, p.id)); keep(); A.sfx('buy'); drawMenu(); }
  else if (a === 'tab') { tab = v; dealsOpen = false; spin = 0; const b = JSON.stringify(look), q = paint; revert(); if (q !== paint || b !== JSON.stringify(look)) newRace(); drawMenu(); }
  else if (a === 'step') {
    if (tab === 'race') { sel = (sel + +v + COURSES.length) % COURSES.length; if (open(sel)) { S.sel = sel; save(); } const same = COURSES[sel].biome === COURSES[built].biome; if (same) drawMenu(); else busy(() => { buildWorld(sel); newRace(); drawMenu(); }); return; }
    paint = (paint + +v + PAINTS.length) % PAINTS.length; if (S.ownedPaints.includes(paint)) { S.paint = paint; save(); } newRace(); drawMenu();
  } else if (a === 'buy') {
    const c = PAINTS[paint].cost; if (S.coins < c) { A.sfx('no'); return; } S.coins -= c; S.ownedPaints.push(paint); S.paint = paint; save(); A.sfx('buy'); drawMenu();
  } else if (a === 'upgrade') { const l = S.up[v]; if (l >= UP_MAX || S.coins < UP_COST[l]) { A.sfx('no'); return; } S.coins -= UP_COST[l]; S.up[v]++; save(); A.sfx('buy'); drawMenu(); }
}

// ------------------------------------------------------------------ race events
const p0 = () => race.player, HITC = new THREE.Color('#ffd84a'), near = (r) => Math.abs(r.s - race.player.s) < 45;
function on(t, e, r) {
  const me = r === race?.player;
  if (t === 'count') { UI.count(String(e)); A.sfx('count'); } else if (t === 'go') { UI.count('GO!'); A.sfx('go'); if (!Q.auto) vibrate(25); }
  else if (t === 'place') { UI.pop(e.to < e.from ? (e.close ? `Passed ${e.name}` : 'Overtake!') : e.name ? `${e.name} got past` : 'Passed', e.to < e.from && e.close ? '+ Nitro' : '', e.to < e.from ? '#7dffa8' : '#ff9d8f'); A.sfx(e.to < e.from ? 'up' : 'down'); }
  else if (t === 'checkpoint') { UI.pop(race.mode === 'race' ? `Checkpoint: ${POS_NAMES[e.place - 1].toLowerCase()}` : 'Checkpoint', [e.pay && `+${e.pay} prize`, e.clean && '+1 Nitro'].filter(Boolean).join(' · ') || 'Motorcycle repaired', e.place === 1 ? '#ffc933' : '#fff'); A.sfx('checkpoint'); } else if (t === 'slingshot') { UI.pop('Slingshot', '+ Speed', '#9fdcff'); A.sfx('whoosh'); } else if (t === 'draft') { UI.pop('Slipstream', '', '#9fdcff'); A.sfx('draft'); }
  else if (t === 'bolt') { UI.pop('Energy', '+1 Nitro', '#7fe6ff'); A.sfx('draft'); }
  else if (t === 'goal') { UI.pop('Goal done!', `+${e.pay} prize`, '#7dffa8'); A.sfx('checkpoint'); UI.goal(race); } else if (t === 'takedown') { UI.pop('Knocked off!', `${e.name} is down`, '#ffc933'); A.sfx('trick'); Cam.shake(0.5); if (!Q.auto) vibrate(50); }
  else if (t === 'out') { UI.pop(`${e.name} is out`, '', '#ff9d8f'); A.sfx('up'); } else if (t === 'knocked') { UI.hint(null); UI.turn(0); A.sfx('down'); }
  else if (t === 'bump') { A.sfx('bump'); Cam.shake(0.45); } else if (t === 'finish') { UI.pop('Finish!', '', '#ffc933'); A.sfx('checkpoint'); Fx.confetti(race.player.world); UI.hint(null); UI.turn(0); } else if (t === 'wrecked') UI.hint(null);
  else if (t === 'crash') { if (me && race.traffic && p0().hp > 0 && e.kind !== 'ko') UI.pop(e.kind === 'car' ? 'Ouch!' : 'Down!', 'Tap to run faster', '#ff9d8f'); if (near(r)) Fx.burst(r.world, dustCol, 14, 3); if (me) { A.sfx('crash'); Cam.shake(1); UI.hurt(); UI.turn(0); UI.hint(null); if (!Q.auto) vibrate(90); } }
  else if (t === 'land' || t === 'hard') { if (near(r)) Fx.dust(r, dustCol, me ? 9 : 4, 1.3); if (me) { A.sfx('land', clamp(e.impact / 10, 0, 1)); Cam.shake(clamp(e.impact / 16, 0.1, 0.7)); if (t === 'hard') { UI.pop('Hard landing', '- Speed', '#ff9d8f'); if (!Q.auto) vibrate(35); } } }
  else if (t === 'swing') { if (me || near(r)) A.sfx('swing', me ? 1 : 0.6); if (e.at === race.player) UI.warn(r.u > race.player.u ? 1 : -1); }
  else if (t === 'hit') { const mine = e.by === race.player; if (near(r)) { Fx.burst(r.world, HITC, mine || me ? 7 : 3, 2.4, true); if (me || mine) A.sfx('hit', e.kind === 'swing' ? 1 : 0.6); } if (me) { Cam.shake(0.6); UI.hurt(); if (!Q.auto) vibrate(45); } else if (mine) { Cam.shake(0.25); if (!Q.auto) vibrate(20); if (!e.soft) UI.pow(e.kind === 'kick' ? 'Boot!' : e.kind === 'swing' ? (e.weapon === 'pan' ? 'Clang!' : 'Whack!') : e.kind === 'grab' ? 'Mine!' : 'Smack!'); } }
  else if (t === 'ko') { if (e.by === race.player) { UI.pop('Knocked off!', r.cop ? 'The patrol is down' : `${r.name} is down`, '#ffc933'); A.sfx('trick'); Cam.shake(0.5); if (!Q.auto) vibrate(60); } else if (me) UI.pop('Knocked off!', `by ${e.by.name}`, '#ff9d8f'); }
  else if (t === 'grab') { if (me) { UI.pop(WEAPONS[e.id].name + '!', 'Taken', '#ffc933'); A.sfx('up'); } }
  else if (t === 'broke') { if (me) UI.pop(WEAPONS[e.id].name, 'Worn out', '#c9d6ea'); }
  else if (t === 'gang') { if (near(r)) UI.pop(`${e.name} joins in`, '', '#ff9d8f'); }
  else if (t === 'patrol') { UI.pop('Patrol!', 'Shake them off or knock them down', '#7fa8ff'); A.sfx('siren', 1); } else if (t === 'escape') { UI.pop('Patrol lost', '+ Points', '#7dffa8'); A.sfx('up'); } else if (t === 'busted') { UI.pop('Busted!', '', '#7fa8ff'); A.sfx('down'); UI.hint(null); UI.turn(0); }
  else if (t === 'mistake') { const d = r.s - race.player.s; if (!me && d > -3 && d < 16) { UI.pop(e.kind === 'late' ? `${r.name} runs wide` : `${r.name} wobbles`, 'Your chance', '#ffc933'); if (e.kind === 'late') Fx.dust(r, dustCol, 5, 1.1); } }
  else if (!me) return;
  else if (t === 'smooth') { UI.pop('Smooth landing', '+ Speed', '#7dffa8'); A.sfx('pop'); } else if (t === 'close') { UI.pop(e.car ? 'Between cars' : 'Close call', '+ Nitro', '#9fdcff'); A.sfx(e.car ? 'whoosh' : 'hop'); if (!Q.auto) vibrate(12); }
  else if (t === 'drift') A.sfx('trickStart'); else if (t === 'sling') { UI.pop('Drift!', '+ Speed', '#7dffa8'); A.sfx('pop'); Cam.shake(0.12); }
  else if (t === 'scrape') { A.sfx('wall'); Cam.shake(0.45); Fx.burst(p0().world, HITC, 8, 3, true); if (!Q.auto) vibrate(30); } else if (t === 'barrel') { A.sfx('bump'); Cam.shake(0.5); Fx.burst(p0().world, HITC, 10, 3.5, true); if (!Q.auto) vibrate(40); }
  else if (t === 'boost') { A.sfx('boost'); if (!Q.auto) vibrate(30); } else if (t === 'trick') { UI.pop(e.name, '+ Nitro', '#ffc933'); A.sfx('trick'); } else if (t === 'pop') { UI.pop('Perfect jump', '+ Height', '#7dffa8'); A.sfx('pop'); } else if (t === 'over') { UI.pop('Clean hop', '+ Nitro', '#7dffa8'); A.sfx('pop'); } else if (t === 'berm') { UI.pop('Berm!', '+ Speed', '#7dffa8'); A.sfx('pop'); } else if (t === 'hop' || t === 'trickStart') A.sfx(t); else if (t === 'wall') { A.sfx('wall'); Cam.shake(0.4); Fx.burst(p0().world, HITC, 8, 3, true); UI.pop('Mind the wall', '- Speed', '#ff9d8f'); if (!Q.auto) vibrate(25); } else if (t === 'tape' || t === 'rail' || t === 'edge') { A.sfx('wall'); Cam.shake(0.3); }
}

// ------------------------------------------------------------------ first race lesson, taught when each thing matters
let lesson = 99, lessonT = 0, guideT = 0;   // guideT: how much longer the picture of the controls stays up once the race is on
const LESSON = [['Slide your thumb to steer', 'steer', () => race.go && lessonT > 4], ['Tap Jump right at the lip of a ramp', 'jump', (p) => p.air && p.airT > 0.25, (p) => T.feats.some((f) => f.lip > p.s + 20 && f.lip < p.s + 100 && Math.abs(f.u0 - p.u) < 3)], ['Tap again in the air for a trick', 'jump', (p) => race.stats.tricks > 0 || !p.air, (p) => p.air && p.predictAir() > 0.5], ['Close passes and hits fill the bar. Tap Nitro!', 'boost', (p) => p.boostT > 0, (p) => p.power >= 1 && !p.air], ['Hold Brake when the sign turns red', 'brake', (p) => p.braking, (p) => hotTurn], ['Jump over logs, steer around the rest', 'jump', (p) => p.air, (p) => !p.air && T.obstacles.some((o) => o.low && o.s > p.s + 12 && o.s < p.s + 40)], ['In a turn, hold Brake while you steer to drift', 'brake', (p) => p.driftT > 0.6, (p) => !p.air && p.v > 20 && Math.abs(lerpArr(T.K, p.s + 30)) > 0.008]];
function teach(dt) {
  if (guideT > 0) { UI.guide(true); if (race.go) guideT -= dt; if (guideT <= 0 || race.over) { guideT = 0; UI.guide(false); S.ctl = 1; save(); } return; }
  if (lesson >= LESSON.length || race.over) return; const p = race.player, L = LESSON[lesson];
  if (L.on !== race) { if (!L[3] || L[3](p)) { L.on = race; lessonT = 0; UI.hint(L[0], L[1]); } return; }
  lessonT += dt; if (L[2](p) || lessonT > 9) { const missed = lesson === 2 && !race.stats.tricks && lessonT <= 9; if (missed) L.on = null; else lesson++; UI.hint(null); lessonT = 0; }
}
let hotTurn = false;
function pace(p) { // corner signs: when the safe speed ahead is well below the current speed
  let dir = 0, hot = false; if (!p.air && p.crashT <= 0 && race.go && !race.over) for (let d = 4; d < 12 + p.v * 1.5; d += 6) { const k = lerpArr(T.K, p.s + d); if (Math.abs(k) > 0.0085) { dir = -Math.sign(k); hot = p.v > lerpArr(T.VS, p.s + d) * 1.18 && d < 6 + p.v * 0.9; break; } }
  hotTurn = hot; UI.turn(dir, hot);
}

// ------------------------------------------------------------------ frame
let hudT = 0;
function tick(dt) {
  if (paused) { if (resumeT > 0) { const b = Math.ceil(resumeT / 0.8); resumeT -= dt; const n = Math.ceil(resumeT / 0.8); if (n !== b && n > 0) { UI.count(String(n)); A.sfx('count'); } if (resumeT <= 0) { paused = false; UI.count(''); } } return; }
  clock += dt; U.uTime.value = clock;
  if (!race) return; const p = race.player;
  if (mode === 'menu' || mode === 'over') { idleT += dt; if (fresh && idleT > 1.5) { fresh = false; race.over && race.racers.length > 1 ? (freshN = 2) : 0; } }
  if (mode === 'menu') { if (freshN) { dropRivals(freshN); freshN = 0; } if (idleT > 2.5 && rivals.length < 4 && S.mode !== 'show') { idleT = 1.6; addRival(); } stage() ? p.poseStand(dt, clock) : p.pose(dt, clock); return; }
  if (podium) { podium.update(dt, clock); if (mode === 'win' && podium.t > 6.4) shown(); items?.update(race, clock); R.fx.speed = R.fx.blur = 0; return; }
  if (intro > 0) { intro -= dt; race.racers.forEach((r) => r.pose(dt, clock)); if (intro <= 0) endIntro(); return; }
  keys(dt); const n = Math.max(1, Math.ceil(dt * 60 - 0.05)), h = dt / n; let fired = false;
  for (let i = 0; i < n; i++) { const inp = Q.auto || mode === 'over' ? null : { steer: input.steer, brake: input.brake, jump: input.jump > 0, boost: input.boost > 0, hit: input.hit > 0 }; const was = p.air, tr = p.trick; race.tick(h, inp); if (input.jump > 0 && ((!was && p.air) || p.trick !== tr)) { input.jump = 0; fired = true; } input.jump -= h; if (p.boostT > 1.9) input.boost = 0; input.boost -= h; if (p.act) input.hit = 0; input.hit -= h; } void fired;
  cars?.update(); if (race.cop) { const c = race.cop, near = c.on && c.crashT <= 0; if (!c.on) c.out = true; else c.out = false; lamp.material.color.setHex(Math.floor(clock * 7) % 2 ? 0xff2a3a : 0x2f6bff); lamp.scale.setScalar(1 + 0.5 * Math.abs(Math.sin(clock * 22))); if (near && mode === 'play' && (sirenT -= dt) <= 0) { sirenT = 0.62; A.sfx('siren', clamp(1 - Math.abs(p.s - c.s) / 60, 0.1, 1)); } }
  for (const r of race.cop ? [...race.racers, race.cop] : race.racers) { if (r.out) { r.bikeRoot.visible = r.riderRoot.visible = false; continue; } r.pose(dt, clock); const cd = R.camera.position.distanceToSquared(r.world); r.rider.setLod(r.isPlayer ? 1 : cd < 16 && !low ? 1 : 2); if (!r.isPlayer) { const d = p.s - r.s; r.setFade(mode === 'play' && d > (r.foe === p || r.cop ? 2.1 : 1.6) && d < 9 && Math.abs(r.u - p.u) < 1.5 ? 0.18 : 1); if (mode === 'play' && R.camera.position.distanceToSquared(r.world) < 9) r.bikeRoot.visible = r.riderRoot.visible = false; } if (r.v > 5 && !r.air && r.crashT <= 0 && near(r) && Math.random() < dt * (r.isPlayer ? 26 : 12) * (T.road && !r.offTrail ? 0.3 : 1) * (0.4 + (r.drifting ? 2.2 : 0) + r.skid * 1.6 + (r.braking ? 1 : 0) + (r.offTrail ? 0.8 : 0) + r.v / 70)) Fx.dust(r, dustCol, 1, 0.75 + r.skid * 0.5); }
  if (p.boostT > 0 && Math.random() < dt * 40) { const a = p.phi; Fx.emit(p.world.x - Math.sin(a) * 0.95 - Math.cos(a) * 0.23, p.world.y + 0.66, p.world.z - Math.cos(a) * 0.95 + Math.sin(a) * 0.23, Math.sin(a) * p.v * 0.8, 0.4, Math.cos(a) * p.v * 0.8, 0.3, 0.22, BOOST); }
  if (mode === 'play') { pace(p); teach(dt); hudT -= dt; UI.hudUpdate(race); if (UI.fight(race, WEAPONS, above) && clock - rearT > 3) { rearT = clock; A.sfx('no'); } UI.el('hud').classList.toggle('end', race.over); if (hudT <= 0) { hudT = 0.1; UI.mapUpdate(race); } A.ride(p, dt, race.all); if (race.over && race.overT > (p.dnf || race.busted ? 1.8 : won() ? 1.5 : 2.6)) results(p.dnf); } items?.update(race, clock);
  R.fx.speed = damp(R.fx.speed, p.crashT > 0 ? 0 : clamp((p.v - 26) / 34, 0, 0.62) + (p.boostT > 0 ? 0.6 : 0), 6, dt); R.fx.blur = damp(R.fx.blur, p.boostT > 0 ? 1 : 0, 7, dt); R.fx.flash = 0;
}
/** the spot over a rider's head, in screen pixels; null when it is behind the lens */
const _ab = new THREE.Vector3(), above = (r) => { _ab.copy(r.world); _ab.y += 1.9; _ab.project(R.camera); return _ab.z < 1 ? [(_ab.x + 1) / 2 * innerWidth, (1 - _ab.y) / 2 * innerHeight] : null; };
let rearT = -9, sirenT = 0, idleT = 0, fresh = false, freshN = 0; const stage = () => tab === 'body' || tab === 'wear';
function endIntro() { intro = 0; UI.lineup(null); UI.count('3'); A.sfx('count'); Cam.snap(); }
const BOOST = new THREE.Color('#ff9a2e'), focus = new THREE.Vector3();
function draw(dt) {
  if (!race) return; const p = race.player;
  if (podium) podium.look(R.camera, clock); else if (mode === 'menu' && stage()) Cam.stage(R.camera, p, clock, spin, tab === 'body' ? (part.body === 'shape' || part.body === 'hair' ? part.body : 'head') : part.wear === 'shoes' ? 'feet' : 'full', dt); else if (intro > 0) Cam.grid(R.camera, T, race.racers, 1 - intro / 4.2); else if (mode === 'menu') Cam.orbit(R.camera, T, p, clock, tab === 'bike' ? { base: 1.3, swing: 0.3, dist: 1.12, y: 0.2 } : tab === 'up' ? { y: 0.05, dist: 1.08 } : { y: 0.3 }); else if (race.over && !p.dnf && race.overT > 0.35) Cam.orbit(R.camera, T, p, clock, { base: 0.35, swing: 0.45, dist: 1.35 }); else Cam.chase(R.camera, T, p, dt, clock);
  if (!paused) Fx.updateFx(dt, race.cop?.on ? [...race.racers, race.cop] : race.racers, R.renderer.domElement.height, cars?.m);
  R.camera.getWorldDirection(focus).multiplyScalar(mode === 'menu' ? 4 : 15).add(R.camera.position); focus.y = p.world.y; updateSun(focus); updateAtmosphere(R.camera, clock); cull(dt); R.closeUp = mode !== 'play' || intro > 0; renderFrame(clock);
}
let last = performance.now(), fN = 0, fT = 0, slow = 0; window.__fps = 0;
function loop(now) {
  requestAnimationFrame(loop); let raw = (now - last) / 1000; last = now; const dt = Q.fixed ? 1 / 60 : clamp(raw, 0, 0.25);   // a slow phone sees fewer pictures, never a slower race
  fN++; fT += raw; if (fT >= 1) { window.__fps = Math.round(fN / fT); if (mode === 'play' && !paused && !document.hidden && race?.go) { slow = window.__fps < 34 && R.prScale <= 0.56 ? slow + 1 : 0; if (slow > 4 && quality !== 'low') { S.autoQ = 'low'; save(); slow = -1e9; } } fN = fT = 0; }
  if (!document.hidden && raw < 0.2) adaptResolution(raw, Q.fixed); tick(dt); draw(dt);
}

// ------------------------------------------------------------------ input: see touch.js for the ride; here only the menu's turntable and the keyboard
let sid = null, sx = 0; const cv = document.getElementById('cv');
cv.addEventListener('pointerdown', (e) => { A.unlock(); if (mode === 'win') { if (podium.t > 0.8) shown(); } else if (mode === 'menu' && stage()) { sid = e.pointerId; sx = e.clientX; } });
cv.addEventListener('pointermove', (e) => { if (e.pointerId === sid && mode === 'menu') { spin += (e.clientX - sx) * 0.012; sx = e.clientX; } });
for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, (e) => { if (e.pointerId === sid) sid = null; });
UI.initUI(act);
const fingers = touch({ input, buttons: { jump: UI.el('bJump'), boost: UI.el('bBoost'), brake: UI.el('bBrake'), hit: UI.el('bHit') }, double: () => (race?.aim.at ? 'hit' : 'boost'), live: () => mode === 'play' && !paused && !race.over, first: () => { A.unlock(); if (mode === 'play' && intro > 0) endIntro(); }, lefty: () => !!S.lefty,
  span: () => [118, 84, 60][S.steer] ?? 84, curve: (v) => Math.sign(v) * Math.pow(Math.max(0, Math.abs(v) - 0.03) / 0.97, 1.12), pad: UI.pad });
const release = () => fingers.release(), edges = (on) => { try { window.AndroidHost?.keepEdges?.(on); } catch (e) {} };   // while riding, a thumb near the edge must not count as the phone's back gesture
const K = {}; let keySteer = 0, keyBrake = false;
addEventListener('keydown', (e) => { if (e.repeat) return; K[e.code] = true; A.unlock(); if (mode === 'play') { if (e.code === 'KeyF' || e.code === 'Enter') input.hit = 0.25; if (e.code === 'Space') { input.jump = 0.14; e.preventDefault(); } if (e.code === 'ShiftLeft' || e.code === 'KeyX' || e.code === 'ArrowUp') input.boost = 0.4; } if (e.code === 'Escape') back(); }); addEventListener('keyup', (e) => { K[e.code] = false; });
function keys(dt) { const d = (K.ArrowRight || K.KeyD ? 1 : 0) - (K.ArrowLeft || K.KeyA ? 1 : 0), b = !!(K.ArrowDown || K.KeyS); if (d || keySteer) { keySteer = d ? damp(keySteer, d, 12, dt) : 0; if (!fingers.steering()) input.steer = keySteer; } if (b !== keyBrake) { keyBrake = b; input.brake = b; } }
function back() { if (mode === 'play') { paused && !resumeT ? pauseOff() : pauseOn(); return true; } if (mode === 'win') { shown(); return true; } if (mode === 'over') { toMenu(); return true; } if (UI.el('pause').classList.contains('on')) { UI.show('menu'); return true; } return false; }
onBack(back); onPauseResume(() => { pauseOn(); A.suspend(true); }, () => { A.suspend(false); last = performance.now(); }); addEventListener('resize', resize); addEventListener('contextmenu', (e) => e.preventDefault());

// ------------------------------------------------------------------ tests: advance without the browser clock, and headless balance runs
window.__game = {
  get mode() { return mode; }, get race() { return race; }, get T() { return T; }, get input() { return input; }, calls() { const i = R.renderer.info; i.autoReset = false; i.reset(); cullT = 0; draw(0); const o = { calls: i.render.calls, tris: i.render.triangles, tex: i.memory.textures, geo: i.memory.geometries }; i.autoReset = true; return o; }, Q, S, act, R,
  run(sec, test) { const h = 1 / 60; let t = 0; while (t < sec) { tick(h); if (race && mode === 'play') Cam.chase(R.camera, T, race.player, h, clock); if (test && test(race)) break; t += h; } cullT = 0; draw(h); return t; },
  /** simulate whole races with the bot (or a given control function) riding for the player */
  balance(list = COURSES.map((_, i) => i), runs = 3, ctl = null, up = null, balMode = 'race') {
    const out = []; const keepT = T, kb = built;
    for (const i of list) { const c = COURSES[i], bio = bioOf(c), t = buildTrack(c); initTerrain(t, bio, c.seed); const plan = planScenery(t, bio, c.biome, c.seed, quality); t.obstacles = plan.obstacles.concat(planHurdles(t, c.seed)).sort((a, b) => a.s - b.s); t.items = planItems(t, c.seed); const scr = planTape(t, bio, c.seed);
      for (let k = 0; k < runs; k++) { seedRng(1000 + k * 77 + i); const g = new Race({ T: t, course: c, scene: null, paint: PAINTS[0], mode: balMode, up: up || { speed: 0, grip: 0, armor: 0, boost: 0 }, tapeRuns: scr, on: (e, d, r) => { if (e === 'crash') why.push([d.kind, Math.round(r.s), +r.u.toFixed(1), t.feats[t.FI[Math.floor(r.s)]]?.type || '-']); } }); const why = []; let n = 0; while (!g.over && n < 60 * 400) { g.tick(1 / 60, ctl ? ctl(g, n) : null); n++; } out.push({ c: c.id, place: g.place, t: +g.time.toFixed(1), crash: g.racers.map((r) => r.crashes), dnf: g.player.dnf, why, tricks: g.stats.tricks, st: g.stats, score: g.score, len: c.len, downs: g.racers.map((r) => r.crashes), top: Math.round(g.player.topSpeed), order: g.order.map((r) => r.name[0]).join('') }); } }
    clearOccluders(); initTerrain(keepT, bioOf(COURSES[kb]), COURSES[kb].seed); return out;
  },
};

// ------------------------------------------------------------------ boot
UI.veil(true);
document.fonts.ready.then(() => setTimeout(() => {
  buildWorld(sel);
  if (Q.auto || Q.scene === 'play' || Q.scene === 'over') {
    start(true); if (Q.warp) { for (let t = 0; t < Q.warp && !race.over; t += 1 / 60) race.tick(1 / 60, null); race.racers.forEach((r) => r.pose(1 / 60, 0)); Cam.snap(); UI.count(''); }
    if (Q.scene === 'over') { while (!race.over) race.tick(1 / 60, null); race.racers.forEach((r) => r.pose(1 / 60, 0)); results(false); }
  } else toMenu();
  UI.veil(false); last = performance.now(); requestAnimationFrame(loop);
}, 30));
