// Sinkhole City — game orchestration (menu / play / results), loop, input, hooks.
import * as THREE from 'three';
import { setOrientation, onBack, onPauseResume, goHome, params, vibrate as hostVibrate } from '../../shared/platform.js';
import { ROUND_TIME, SKINS, BOT_NAMES, BOT_COLORS, NUM_BOTS, CITY, BOOST, HOLE, TIDE, MODES, TEMPO, FEAST, LEAGUES } from './config.js';
import { seed as seedRng, rand, range, pick } from './rng.js';
import { initRender, frameCamera, resize, R, viewBounds, setupGrade, renderFrame, warmUp } from './render.js';
import { U } from './materials.js';
import { buildCity, P, city, spinWheel } from './city.js';
import { objects, writeObject, updateVisibility } from './objects.js';
import { updateCars, updatePeds, respawnLife } from './traffic.js';
import { Hole, holes, events, RULES, updateHoles, updateUniforms, clearHoles, setRimSkin, updateOccluders } from './holes.js';
import { makeBrain, updateBrain } from './bots.js';
import { initBoosts, resetBoosts, updateBoosts, rescueBoosts, drawBoosts, pads } from './boost.js';
import { TD, initTide, resetTide, updateTide, drawTide, dryHalf, nextSiren, ringOf } from './tide.js';
import { demolish, openSites, updateSites } from './sites.js';
import { initFeast, drawFeast, nextPiece, sizeNeeded, pieceName } from './feast.js';
import { roundCoins, addXp, LEVEL_COINS, leagueIndex, leagueResult, reportJobs, jobs, xpNeed } from './progress.js';
import { initFx, updateFx, spark, puff, sparkleRing, burst, resetFx, stars, splash, thump } from './fx.js';
import * as A from './audio.js';
import * as H from './hud.js';
import { store } from './store.js';
import { countBuildings, matchEndReason, rankMatchHoles } from './match-rules.js';

const Q = {
  autoplay: params.get('autoplay') === '1', scene: params.get('scene'), seed: parseInt(params.get('seed') || '0', 10) || (Date.now() % 100000),
  fixed: params.get('fixedstep') === '1', warp: parseFloat(params.get('warp') || '0') || 0,
  league: parseInt(params.get('league') || '0', 10) || 0,   // test hook: 1-5
};
const headless = navigator.webdriver === true;
let userGesture = false;
const DURATIONS = [60, 90, 120, 180];
function selectedMode() { return Object.hasOwn(MODES, store.matchMode) ? store.matchMode : 'classic'; }
function selectedDuration() { return DURATIONS.includes(Number(store.matchDuration)) ? Number(store.matchDuration) : 120; }
const vibrate = ms => { if (userGesture && !Q.autoplay) hostVibrate(ms); };
for (const ev of ['pointerdown', 'keydown']) window.addEventListener(ev, () => { userGesture = true; }, { capture: true });
setOrientation('portrait');

const G = { mode: 'boot', time: 0, roundT: ROUND_TIME, paused: false, player: null, countdown: 0, round: 0, sorted: [], popAcc: 0, popT: 0, lastTick: 99, menuCam: null, autoRestart: 0, overT: 0, lead: null, rules: 'classic', duration: 120, lastBiteWinner: null, resultReason: '', clock: 0, left: 0, outT: 0, slow: 0, feast: false, spectate: false, stats: null, pay: null, rank: 0 };
const $ = id => document.getElementById(id);

// ---------------- world ----------------
function disposeWorld() {
  for (const k in P) { const m = P[k].mesh; if (m) { R.scene.remove(m); m.geometry.dispose(); m.dispose(); } }
  clearHoles(R.scene); H.clearLabels(); H.clearPopups(); resetFx();
}
const league = () => (Q.league ? Math.max(0, Math.min(LEAGUES.length - 1, Q.league - 1)) : leagueIndex());
function currentSkin() { return SKINS.find(s => s.id === store.skin) || SKINS[0]; }

function spawnSpots(n) {
  const spots = [city.spawn]; let tries = 0;   // the player: beside a plaza, with snacks around
  const lim = CITY.SPAN * 0.44;
  while (spots.length < n && tries < 600) {
    tries++;
    // spawn on road intersections / sidewalks so the hole starts with snacks nearby
    const i = Math.floor(rand() * (CITY.NX + 1)), j = Math.floor(rand() * (CITY.NX + 1));
    const x = CITY.X0 + i * CITY.PITCH + CITY.ROAD / 2 + range(-3, 3), z = CITY.X0 + j * CITY.PITCH + CITY.ROAD / 2 + range(-3, 3);
    if (Math.abs(x) > lim || Math.abs(z) > lim) continue;
    if (spots.every(s => Math.hypot(s[0] - x, s[1] - z) > 42 - tries * 0.05)) spots.push([x, z]);
  }
  while (spots.length < n) spots.push([range(-lim, lim), range(-lim, lim)]);
  return spots;
}

function buildWorld(withPlayer) {
  disposeWorld();
  seedRng(Q.seed + G.round * 7919);
  buildCity(R.scene);
  const nb = withPlayer ? NUM_BOTS : NUM_BOTS + 1, lg = LEAGUES[league()];
  RULES.botGrow = lg.grow; RULES.bite = withPlayer && G.rules === 'bite'; RULES.closed = false; RULES.tempo = (withPlayer ? TEMPO[G.duration] : 1) * (RULES.bite ? 1.35 : 1); RULES.eatRatio = withPlayer && G.rules === 'standing' ? 1.15 : HOLE.EAT_HOLE_RATIO;
  const spots = spawnSpots(nb + 1);
  const names = [...BOT_NAMES].sort(() => rand() - 0.5);
  if (withPlayer) {
    const s = spots[0];
    G.player = new Hole(R.scene, { name: 'You', isPlayer: true, skin: currentSkin(), x: s[0], z: s[1] });
    holes.push(G.player);
  } else G.player = null;
  for (let k = 0; k < nb; k++) {
    const s = spots[k + 1]; const c = BOT_COLORS[k % BOT_COLORS.length];
    const h = new Hole(R.scene, { name: names[k], skin: { a: c, b: '#ffffff', style: 0 }, x: s[0], z: s[1] });
    h.ai = makeBrain(range(lg.skill[0], lg.skill[1]), lg.hunt);
    holes.push(h);
  }
  if (G.player && Q.autoplay) G.player.ai = makeBrain(1.0);
  resetTide(withPlayer, G.rules, G.duration);
  resetBoosts(G.player); H.setBoost(0); boostWas = 0;
  updateUniforms();
}

// ---------------- simulation ----------------
let respawnClock = 0, realDt = 0, boostWas = 0;
function sim(dt, fx = true) {
  window.__dbg && window.__dbg.sims++;
  G.time += dt; U.uTime.value = G.time;
  updateCars(dt); updatePeds(dt);
  const play = G.mode === 'play', frozen = play && G.countdown > 0;
  for (const h of holes) {
    if (h.ai) updateBrain(h, dt);
    if (frozen) { h.input.x = 0; h.input.z = 0; }
  }
  if (G.player && !G.player.ai) { const go = play && !frozen; G.player.input.x = go ? inp.x : 0; G.player.input.z = go ? inp.z : 0; }
  updateHoles(dt, G.time);
  if (!frozen) {
    G.clock += dt;
    updateTide(dt, city.movers, holes, events, G.roundT);
    updateBoosts(dt); updateSites(dt, holes, events);
    if (play && !G.feast && G.clock >= FEAST[G.duration]) { G.feast = true; openSites(city.blocks, city.buildings); if (city.feast.some(o => o.state === 0)) events.push({ type: 'feast', hole: null }); }
  }
  respawnClock -= dt; if (respawnClock <= 0) { respawnClock = 0.4; respawnLife(holes); }
  for (const e of events) tally(e);
  if (fx) handleEvents(); else for (const e of events) if (e.type === 'respawn' && e.hole === G.player) H.show('respawn', false);
  events.length = 0;
  if (play && !frozen) {
    G.left = countBuildings(city.buildings);
    if (G.outT > 0) { G.outT -= dt; if (G.outT <= 0 && !G.spectate) endRound(fx, 'eliminated'); }
    const reason = G.mode === 'play' && matchEndReason({ mode: G.rules, aliveCount: aliveHoles(), staticLeft: G.left, lastEater: G.lastBiteWinner, clockExpired: false });
    if (reason) endRound(fx, reason);
  }
  for (const o of objects) if (o.dirty && o.vis && o.state !== 2) writeObject(o);   // what is off screen is written when it comes into view
  for (const h of holes) h.updateVisual();
  updateUniforms();
  if (G.mode === 'play') {
    if (G.countdown > 0) {
      const before = Math.ceil(G.countdown / 0.8); G.countdown -= fx ? Math.max(dt, realDt) : dt; const after = Math.ceil(G.countdown / 0.8);
      if (fx && after !== before) { if (after > 0) { H.countPop(String(after)); A.sTick(false); } }
      if (G.countdown <= 0 && fx) { H.countPop('GO!'); A.sTick(true); }
    } else {
      G.roundT -= dt;
      const s = Math.ceil(G.roundT);
      if (fx && s <= 10 && s !== G.lastTick && s > 0) { G.lastTick = s; A.sTick(s <= 3); }
      if (G.roundT <= 0) { G.roundT = 0; endRound(fx); }
    }
  }
}
function aliveHoles() { let n = 0; for (const h of holes) if (h.alive) n++; return n; }

const SITE = { roadblock: 1, rubble: 1, pipes: 1, digger: 1, mixer: 1, crane: 1 }, TREES = { tree: 1, conifer: 1, palm: 1, bush: 1 };
/** What an event means for the rules and the player's numbers. Runs with and without effects, so a simulated round counts the same. */
function tally(e) {
  const mine = e.hole && e.hole === G.player, st = G.stats;
  if (e.type === 'eat') {
    const o = e.obj;
    if (o.kind === 'building') { if (G.rules === 'bite') G.lastBiteWinner = e.hole; demolish(o); }
    if (!mine || !st) return;
    if (o.kind === 'person') st.people++; else if (o.kind === 'car' || o.type === 'car' || o.type === 'van') st.cars++; else if (o.kind === 'building') { st.buildings++; if (o.great) st.great++; } else if (TREES[o.type]) st.trees++; else if (SITE[o.type]) st.sites++;
  } else if (e.type === 'eatHole' || e.type === 'swept') {
    const out = e.victim || e.hole; out.outAt = G.time;
    if (mine && e.victim && st) st.holes++;
    if (out === G.player && G.rules === 'standing' && G.mode === 'play') G.outT = 1.8;
  } else if (!mine || !st) { if (e.type === 'siren') rescueBoosts(holes); } else if (e.type === 'boost') st.pads++; else if (e.type === 'wet') st.wet++;
}

function visibleNear(x, z) { const c = R.camTarget; return Math.hypot(x - c.x, z - c.z) < R.camD * 0.9; }
function handleEvents() {
  const me = G.player, play = G.mode === 'play';
  for (const e of events) {
    const h = e.hole;
    if (e.type === 'eat') {
      const o = e.obj;
      if (visibleNear(o.x, o.z)) { puff(h.x + (o.x - h.x) * 0.6, h.z + (o.z - h.z) * 0.6, Math.min(h.r * 0.6, 3), o.size); if (o.kind === 'building') thump(h.x, h.z, h.r, o.size); }
      if (h === me) {
        A.sEat(o.size, h.combo);
        if (o.size > 0.8 || Math.random() < 0.3) stars(h.x, h.z, h.r, Math.min(8, 1 + Math.floor(o.size * 1.5)));
        G.popAcc += e.pts;
        if (o.size > 2.5) { R.shake = Math.min(1, R.shake + o.size * 0.08); vibrate(o.size > 5 ? 40 : 18); }
        if (o.great) { G.slow = 0.5; R.shake = 1; burst(h.x, h.z, h.r, '#ffd23f'); A.sGreat(); vibrate(90); H.banner(pieceName(o) + ' SWALLOWED!', '#ffe14a'); }
        if (h.combo >= 5) { H.showCombo(h.combo); if (h.combo % 5 === 0) A.sCombo(h.combo); }
      } else if (visibleNear(h.x, h.z) && o.size > 1.5) A.sEat(o.size * 0.6, 0);
      if (h !== me && o.great && play) H.feed(`<span style="color:${h.color}">${h.name}</span> swallowed the ${pieceName(o).toLowerCase()}`);
    } else if (e.type === 'level') {
      if (h === me) { if (G.slow <= 0) H.banner('SIZE UP!', '#ffe14a'); A.sLevel(); sparkleRing(h.x, h.z, h.targetR, h.color); vibrate(25); R.shake = Math.min(1, R.shake + 0.25); }
    } else if (e.type === 'boost') {
      if (visibleNear(e.x, e.z)) burst(e.x, e.z, 1.2, '#ffd21f');
      if (h === me) { H.banner('SPEED BOOST!', '#ffe14a'); A.sBoost(); vibrate(35); R.shake = Math.min(1, R.shake + 0.2); }
    } else if (e.type === 'splash') {
      if (visibleNear(e.x, e.z)) splash(e.x, e.z, e.s);
    } else if (e.type === 'land') {
      if (visibleNear(e.x, e.z)) { puff(e.x, e.z, e.s * 0.8, 1.5); A.sThump(); }
    } else if (e.type === 'siren') {
      if (!play) continue;
      A.sSiren(); vibrate(60); H.banner(ringOf(me.x, me.z) > dryHalf() ? 'TIDE COMING! GET INLAND!' : 'THE TIDE IS COMING!', '#8fe6ff');
    } else if (e.type === 'flood') { if (play) A.sFlood();
    } else if (e.type === 'king') { A.sSiren(); A.sFlood(); H.banner('KING TIDE! THE SMALLEST GO FIRST', '#8fe6ff');
    } else if (e.type === 'feast') { if (play) { H.banner('FINAL FEAST!', '#ffe14a'); A.sFeast(); }
    } else if (e.type === 'wet') { if (h === me && play) { A.sFlood(); vibrate(40); H.banner('GET OUT OF THE WATER!', '#8fe6ff'); }
    } else if (e.type === 'shrink') {
      if (h === me && play) { A.sShrink(); vibrate(50); R.shake = Math.min(1, R.shake + 0.3); splash(h.x, h.z, h.r); H.popup('SIZE -1', h.x, 0.5, h.z, R.camera, 'bad'); }
    } else if (e.type === 'eatHole') {
      if (visibleNear(e.victim.x, e.victim.z)) burst(e.victim.x, e.victim.z, e.victim.r, e.victim.color);
      if (h === me) { H.banner('GULP!', '#7ef0ff'); H.feed(`You swallowed <span style="color:${e.victim.color}">${e.victim.name}</span> +${e.pts}`); A.sEatHole(); R.shake = 1; vibrate(60); G.popAcc += e.pts; }
      else if (e.victim === me) { A.sEaten(); vibrate(120); H.showOut(`by <span style="color:${h.color}">${h.name}</span>`, G.rules === 'standing', play); }
      else H.feed(`<span style="color:${h.color}">${h.name}</span> swallowed <span style="color:${e.victim.color}">${e.victim.name}</span>`);
    } else if (e.type === 'swept') {
      splash(h.x, h.z, h.r * 1.5);
      if (h === me) { A.sEaten(); vibrate(120); H.showOut('by the tide', true, play); } else H.feed(`<span style="color:${h.color}">${h.name}</span> was swept away`);
    } else if (e.type === 'respawn') {
      if (h === me) H.show('respawn', false);
    }
  }
}

/** What the arrow points at: dry land first, then the last buildings of Last Bite, then the great pieces. */
const aim = { on: false, x: 0, y: 0, z: 0, text: '', cls: '' };
function updateAim() {
  const p = G.player; aim.on = false;
  if (G.mode !== 'play' || G.countdown > 0 || !p.alive) return aim;
  const half = dryHalf(), m = ringOf(p.x, p.z);
  if (m > half - 1 && (TD.warnT > 0 || m > TD.to)) {
    const k = Math.max(3, half - p.r - 3);
    aim.on = true; aim.x = Math.max(-k, Math.min(k, p.x)); aim.y = 0; aim.z = Math.max(-k, Math.min(k, p.z)); aim.cls = 'tide'; aim.text = 'DRY LAND'; return aim;
  }
  let o = null;
  if (G.rules === 'bite' && G.left <= 12) { let bd = 1e9; for (const b of city.buildings) if (b.state === 0) { const d = Math.hypot(b.x - p.x, b.z - p.z) + (b.size > p.r * HOLE.FIT ? 400 : 0); if (d < bd) { bd = d; o = b; } } }
  if (!o && G.feast) o = nextPiece(p);
  if (!o) return aim;
  const fits = o.size < p.r * HOLE.FIT;
  aim.on = true; aim.x = o.x; aim.z = o.z; aim.y = Math.min(o.h, p.r * 2.2 + 4); aim.cls = fits ? 'go' : 'wait'; aim.text = fits ? (o.great ? pieceName(o) : 'SWALLOW IT!') : `NEEDS SIZE ${sizeNeeded(o)}`;
  return aim;
}

// ---------------- flow ----------------
function fade(on) { $('fade').classList.toggle('on', on); }
function showMenu() {
  G.mode = 'menu'; G.paused = false;
  H.show('hud', false); H.show('over', false); H.show('pause', false); H.show('skins', false); H.show('menu', true);
  $('bestTxt').textContent = store.best; H.setCoins(); H.setProfile(store.player, xpNeed(store.player.lv), LEAGUES[league()], store.league.pts); H.renderJobs(jobs());
  syncMatchSetup();
  G.feast = false; buildWorld(false);
  frameCamera(holes[0].x, holes[0].z, 3.2, 0, true); G.forceCull = true;
}
function startRound(opts = {}) {
  G.round++;
  G.rules = selectedMode(); G.duration = selectedDuration(); G.lastBiteWinner = null; G.resultReason = '';
  respawnClock = 0; inp.active = false; inp.x = inp.z = 0; inp.keys.clear(); 
  Object.assign(G, { clock: 0, outT: 0, slow: 0, feast: false, pay: null, stats: { people: 0, cars: 0, trees: 0, buildings: 0, great: 0, pads: 0, holes: 0, sites: 0, wet: 0, size: 0, podium: 0, dry: 0, rounds: 1 } });
  buildWorld(true);
  G.left = countBuildings(city.buildings);
  for (const h of holes) h.noRespawn = G.rules === 'standing';
  G.mode = 'play'; G.paused = false; G.roundT = G.duration; G.lastTick = 99; G.sorted = []; G.popAcc = 0; G.popT = 0; G.autoRestart = 0;
  H.resetResults(); H.clearPopups(); H.clearLabels();
  G.countdown = (Q.autoplay || opts.instant) ? 0 : 2.4;
  H.show('menu', false); H.show('over', false); H.show('pause', false); H.show('skins', false); H.show('respawn', false); H.show('hud', true);
  $('hint').style.opacity = Q.autoplay ? '0' : '1'; hintShown = !Q.autoplay;
  frameCamera(G.player.x, G.player.z, G.player.r, 0, true); G.forceCull = true;
  H.setTimer(G.roundT);
  H.setObjective(G.rules, G.left, aliveHoles()); H.setTide(0, 0);
  if (store.played < 3 && !Q.autoplay) H.feed('Roll over a <b style="color:#ffd21f">lightning pad</b> for a speed boost');
  A.startMusic();
}
function endRound(fx, reason = 'timeout') {
  if (G.mode !== 'play') return;
  G.mode = 'over'; G.overT = 0; G.resultReason = reason; RULES.closed = true;   // the scores on the board are final
  const sorted = rankMatchHoles(holes, G.rules, reason, G.lastBiteWinner), p = G.player, st = G.stats; G.sorted = sorted;
  const rank = G.rank = sorted.indexOf(p) + 1;
  st.size = p.maxLevel; st.podium = rank <= 3 ? 1 : 0; st.dry = st.wet ? 0 : 1;
  const coins = roundCoins({ rank, score: p.score, eaten: p.eaten, great: st.great, duration: G.duration, league: league() });
  G.coinsEarned = coins;
  if (Q.autoplay) { G.autoRestart = 3; if (fx) H.banner("TIME'S UP!", '#fff'); return; }
  const pay = G.pay = { coins, ups: 0, jobs: [], league: null, total: coins };
  if (!G.testScene) {
    pay.jobs = reportJobs(st); for (const j of pay.jobs) pay.total += j.pay;
    pay.ups = addXp(coins); pay.total += pay.ups * LEVEL_COINS;
    pay.league = leagueResult(rank);
    store.coins = store.coins + pay.total; store.best = Math.max(store.best, p.score);
  }
  store.played = store.played + 1;
  if (fx) { H.banner(reason === 'last-bite' ? 'LAST BITE!' : reason === 'last-standing' ? 'LAST ONE!' : reason === 'eliminated' ? `OUT IN PLACE ${rank}` : reason === 'empty' ? 'NO HOLES LEFT!' : reason === 'timeout' && G.rules === 'bite' ? 'TIME UP! SCORE WINS' : "TIME'S UP!", '#fff'); A.sFanfare(rank <= 3); }
  const resultRound = G.round;
  setTimeout(() => {
    if (G.mode !== 'over' || G.round !== resultRound) return;
    H.show('hud', false); H.show('respawn', false); H.show('over', true);
    H.showResults(sorted, p, pay, () => { A.sCoin(); }, { title: MODES[G.rules], reason, winner: G.lastBiteWinner, leagues: LEAGUES });
    H.setCoins();
  }, fx ? 1400 : 0);
}

// ---------------- input ----------------
const inp = { glide: 0, x: 0, z: 0, active: false, ox: 0, oy: 0, id: -1, keys: new Set() };
let hintShown = false;
const JR = 52;
function onDown(e) {
  A.unlock(); if (G.mode === 'play') A.startMusic();
  if (G.mode !== 'play' || G.paused) return;
  inp.active = true; inp.id = e.pointerId; inp.ox = e.clientX; inp.oy = e.clientY; inp.x = inp.z = 0;
  const j = $('joy'); j.style.transform = `translate(${inp.ox}px,${inp.oy}px)`; j.querySelector('.knob').style.transform = ''; j.classList.add('on');
  if (hintShown) { hintShown = false; $('hint').style.opacity = '0'; }
}
function onMove(e) {
  if (!inp.active || e.pointerId !== inp.id) return;
  let dx = e.clientX - inp.ox, dy = e.clientY - inp.oy; const d = Math.hypot(dx, dy);
  if (d > JR) { // drag the joystick base along (relative joystick)
    inp.ox += dx / d * (d - JR); inp.oy += dy / d * (d - JR); dx = e.clientX - inp.ox; dy = e.clientY - inp.oy;
    $('joy').style.transform = `translate(${inp.ox}px,${inp.oy}px)`;
  }
  const dd = Math.hypot(dx, dy);
  const mag = dd < 5 ? 0 : Math.min(1, (dd - 5) / (JR * 0.6 - 5));
  inp.x = dd > 0 ? dx / dd * mag : 0; inp.z = dd > 0 ? dy / dd * mag : 0;
  $('joy').querySelector('.knob').style.transform = `translate(${dx}px,${dy}px)`;
}
function onUp(e) { if (e.pointerId !== inp.id) return; inp.active = false; inp.glide = 0.25; $('joy').classList.remove('on'); }
const touch = $('touch');
touch.addEventListener('pointerdown', onDown); window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp); window.addEventListener('pointercancel', onUp);
function keyInput(dt) {
  if (inp.active) return;
  if (inp.glide > 0) { inp.glide -= dt; if (inp.glide <= 0) { inp.x = inp.z = 0; } return; }
  const k = inp.keys; let x = 0, z = 0;
  if (k.has('ArrowLeft') || k.has('KeyA')) x -= 1; if (k.has('ArrowRight') || k.has('KeyD')) x += 1;
  if (k.has('ArrowUp') || k.has('KeyW')) z -= 1; if (k.has('ArrowDown') || k.has('KeyS')) z += 1;
  const l = Math.hypot(x, z); inp.x = l ? x / l : 0; inp.z = l ? z / l : 0;
  if (l && hintShown) { hintShown = false; $('hint').style.opacity = '0'; }
}
window.addEventListener('keydown', e => { A.unlock(); inp.keys.add(e.code); if (e.code === 'Escape' || e.code === 'KeyP') backPressed(); });
window.addEventListener('keyup', e => inp.keys.delete(e.code));

// ---------------- UI wiring ----------------
const click = (id, fn) => $(id).addEventListener('click', (e) => { A.unlock(); A.sClick(); fn(e); });
click('btnPlay', () => { fade(true); setTimeout(() => { startRound(); fade(false); }, 300); });
click('btnHome', () => goHome());
click('btnSkins', () => { openSkins(); });
click('btnSkinsBack', () => { H.show('skins', false); });
click('btnJobs', () => { H.renderJobs(jobs()); H.show('jobs'); });
click('btnJobsBack', () => { H.show('jobs', false); });
click('btnPause', () => openPause());
click('btnResume', () => closePause());
click('btnSettings', () => openPause(true));
click('btnSound', () => { A.setMuted(!A.isMuted()); syncSettings(); });
click('btnQuality', () => { store.quality = store.quality === 'high' ? 'low' : 'high'; applyQuality(); syncSettings(); });
click('btnQuit', () => { closePause(); A.stopMusic(); fade(true); setTimeout(() => { showMenu(); fade(false); }, 300); });
click('btnAgain', () => { fade(true); setTimeout(() => { startRound(); fade(false); }, 300); });
click('btnMenu2', () => { A.stopMusic(); fade(true); setTimeout(() => { showMenu(); fade(false); }, 300); });

function syncSettings() { $('btnSound').textContent = 'SOUND: ' + (A.isMuted() ? 'OFF' : 'ON'); $('btnQuality').textContent = 'QUALITY: ' + store.quality.toUpperCase(); }
function syncMatchSetup() {
  const mode = selectedMode(), duration = selectedDuration();
  for (const b of document.querySelectorAll('.modeChoice')) b.classList.toggle('selected', b.dataset.mode === mode);
  for (const b of document.querySelectorAll('[data-duration]')) b.classList.toggle('selected', Number(b.dataset.duration) === duration);
  $('setupSummary').textContent = `${MODES[mode]} · ${duration}s · VS BOTS`;
}
for (const b of document.querySelectorAll('.modeChoice')) b.addEventListener('click', () => { store.matchMode = b.dataset.mode; syncMatchSetup(); A.sClick(); });
for (const b of document.querySelectorAll('[data-duration]')) b.addEventListener('click', () => { store.matchDuration = Number(b.dataset.duration); syncMatchSetup(); A.sClick(); });
function openPause(settingsOnly = false) {
  if (G.mode === 'play') G.paused = true;
  $('pauseTitle').textContent = settingsOnly ? 'SETTINGS' : 'PAUSED';
  $('btnResume').textContent = settingsOnly ? 'CLOSE' : 'RESUME';
  $('btnQuit').classList.toggle('hidden', settingsOnly);
  syncSettings(); H.show('pause', true);
  inp.active = false; inp.x = inp.z = 0; $('joy').classList.remove('on');
}
function closePause() { H.show('pause', false); G.paused = false; }
function openSkins() {
  H.setCoins();
  const pickSkin = (s) => {
    const owned = store.owned;
    if (owned.includes(s.id)) { store.skin = s.id; A.sClick(); }
    else if (store.coins >= s.price) { store.coins = store.coins - s.price; store.owned = [...owned, s.id]; store.skin = s.id; A.sCoin(); A.sCoin(1); A.sCoin(2); H.setCoins(); }
    else { A.sTick(false); return; }
    if (G.player) setRimSkin(G.player, currentSkin());
    H.renderSkins(pickSkin);
  };
  H.renderSkins(pickSkin); H.show('skins', true);
}
let maxPR = 2;
function applyQuality() {
  const q = store.quality; maxPR = Math.min(window.devicePixelRatio || 1, q === 'low' ? 1.25 : 2);
  R.pr = maxPR; R.renderer.setPixelRatio(R.pr); resize();
  const sm = q === 'low' ? 1024 : 2048; const sh = R.sun.shadow;
  setupGrade(q !== 'low');
  if (sh.mapSize.x !== sm) { sh.mapSize.set(sm, sm); if (sh.map) { sh.map.dispose(); sh.map = null; } }
}
function backPressed() {
  if (!$('skins').classList.contains('hidden')) { H.show('skins', false); return true; }
  if (!$('jobs').classList.contains('hidden')) { H.show('jobs', false); return true; }
  if (!$('pause').classList.contains('hidden')) { closePause(); return true; }
  if (G.mode === 'play') { openPause(); return true; }
  if (G.mode === 'over') { A.stopMusic(); showMenu(); return true; }
  return false;
}
onBack(backPressed);
onPauseResume(() => { if (G.mode === 'play' && !G.paused) openPause(); A.pauseAudio(); }, () => { A.resumeAudio(); });
window.addEventListener('resize', () => { resize(); H.hudResize(); });

// ---------------- loop ----------------
let last = performance.now(), fpsAcc = 0, fpsN = 0, frameMs = 16, adaptT = 0;
let boardT = 0, cullN = 99; const VB = {};
window.__dbg = { frames: 0, sims: 0, board: 0 };
function frame(now) {
  requestAnimationFrame(frame); window.__dbg.frames++;
  const raw = Math.max(0, (now - last) / 1000); last = now;
  fpsAcc += raw; fpsN++; if (fpsAcc > 0.5) { window.__fps = Math.round(fpsN / fpsAcc); fpsAcc = 0; fpsN = 0; }
  frameMs += (raw * 1000 - frameMs) * 0.05;
  let dt = Q.fixed ? 1 / 60 : Math.min(raw, 1 / 30); realDt = Math.min(raw, 0.5);
  keyInput(G.paused ? 1 : dt);
  if (G.slow > 0 && !G.paused) { G.slow -= dt; dt *= 0.3; }   // a great piece goes down: half a second in slow motion
  if (!G.paused) sim(dt);
  if (G.player) updateOccluders(G.player, dt || 1 / 30);
  if (++cullN >= 8 || G.forceCull) { cullN = 0; G.forceCull = false; updateVisibility(viewBounds(VB)); for (const o of objects) if (o.dirty && o.vis) writeObject(o); for (const k in P) P[k].compact(); }
  for (const k in P) P[k].flush();
  // speed boost: sparks behind every boosted hole in view, countdown bar for the player
  if (!G.paused) for (const h of holes) if (h.boostT > 0 && h.alive && Math.random() < dt * 40 && visibleNear(h.x, h.z)) spark(h.x, h.z, h.r, h.vx, h.vz);
  drawBoosts(G.time, G.player ? G.player.r : 2); drawTide(); spinWheel(G.time); drawFeast(G.time, G.feast && G.mode === 'play');
  if (G.player) { const b = G.player.alive ? G.player.boostT : 0; H.setBoost(G.mode === 'play' ? b / BOOST.TIME : 0); if (b <= 0 && boostWas > 0 && G.mode === 'play') A.sBoostEnd(); boostWas = b; }
  updateFx(G.paused ? 0 : dt);
  // camera
  if (G.mode === 'menu') {
    const t = holes.reduce((a, b) => (b.alive && b.r > a.r ? b : a), holes[0]);
    frameCamera(t.x, t.z, Math.max(3.4, t.r), dt);
  } else if (G.player) {
    let cameraHole = G.player;
    if (G.rules === 'standing' && !G.player.alive) cameraHole = holes.filter(h => h.alive).sort((a, b) => b.score - a.score)[0] || G.player;
    frameCamera(cameraHole.x, cameraHole.z, cameraHole.r, dt);
  }
  // HUD
  const lead = holes.reduce((a, b) => (b.score > a.score ? b : a), holes[0]);
  document.getElementById('labels').style.display = G.mode === 'menu' ? 'none' : '';
  if (G.mode !== 'menu') H.updateLabels(holes, R.camera, lead.score > 0 ? lead : null, G.player, RULES.eatRatio);
  H.updatePopups(G.paused ? 0 : dt); H.tickCombo(dt);
  if (G.mode === 'play' || G.mode === 'over') {
    boardT -= dt; if (boardT <= 0) { boardT = 0.25; window.__dbg.board++; G.sorted = H.updateBoard(holes, G.player, G.rules, G.left === 0 ? G.lastBiteWinner : null); H.setObjective(G.rules, G.left, aliveHoles()); }
    H.setTimer(G.roundT); H.setScore(G.player.score); H.setSize(G.player.level, G.player.progress);
    H.setTide(G.mode === 'play' ? TD.warnT : 0, G.mode !== 'play' ? -1 : TD.kingUp ? 0 : TD.line > TD.to ? 0 : nextSiren(), ringOf(G.player.x, G.player.z) > dryHalf());
    H.setWet(G.mode === 'play' && G.player.inWater ? Math.max(0.01, G.player.wet) : 0, TD.standing ? TIDE.DROWN : 0);
    H.setAim(updateAim(), G.player, R.camera);
    G.popT -= dt;
    if (G.popAcc > 0 && G.popT <= 0) {
      const p = G.player; const n = G.popAcc; G.popAcc = 0; G.popT = 0.14;
      H.popup('+' + n, p.x + range(-0.3, 0.3) * p.r, 0.5, p.z - p.r * 0.2, R.camera, n >= 100 ? 'huge' : n >= 20 ? 'big' : '');
    }
  }
  if (G.mode === 'over' && Q.autoplay) { G.autoRestart -= dt; if (G.autoRestart <= 0) startRound({ instant: true }); }
  // adaptive resolution (real devices only)
  adaptT += raw;
  if (!headless && adaptT > 2) {
    adaptT = 0;
    if (frameMs > 24 && R.pr > 1) { R.pr = Math.max(1, R.pr - 0.15); R.renderer.setPixelRatio(R.pr); resize(); }
    else if (frameMs < 13 && R.pr < maxPR) { R.pr = Math.min(maxPR, R.pr + 0.1); R.renderer.setPixelRatio(R.pr); resize(); }
  }
  renderFrame();
}

window.__game = {
  get mode() { return G.mode; }, get rules() { return G.rules; }, get duration() { return G.duration; }, get resultReason() { return G.resultReason; }, get lastBiteWinner() { return G.lastBiteWinner && G.lastBiteWinner.name; }, get time() { return G.time; }, get roundT() { return G.roundT; },
  get player() { const p = G.player; return p && { x: p.x, z: p.z, r: p.r, level: p.level, score: p.score, eaten: p.eaten, alive: p.alive, boost: +p.boostT.toFixed(2), speed: +Math.hypot(p.vx, p.vz).toFixed(2) }; },
  get tide() { return { line: +TD.line.toFixed(1), dry: dryHalf(), warn: +TD.warnT.toFixed(1), next: +nextSiren().toFixed(1), level: +TD.level.toFixed(2), king: TD.kingUp, clock: +TD.clock.toFixed(1) }; },
  get feast() { return city.feast.map(o => ({ type: o.type, needs: sizeNeeded(o), x: o.x, z: o.z, left: o.state === 0 })); },
  get buildingsLeft() { return countBuildings(city.buildings); }, get league() { return league() + 1; }, get pay() { return G.pay; }, get stats() { return G.stats; }, get rank() { return G.rank; },
  set spectate(v) { G.spectate = v; },
  get boosts() { return pads.filter(p => !p.off).map(p => ({ x: p.x, z: p.z, ready: p.t <= 0 })); },
  get holes() { return holes.map(h => ({ name: h.name, level: h.level, r: +h.r.toFixed(2), score: h.score, alive: h.alive })); },
  get objectsLeft() { return objects.filter(o => o.state === 0).length; },
  get drawCalls() { return R.renderer.info.render.calls; },
  start: () => startRound({ instant: true }), end: () => endRound(true),
  brain() { const p = G.player; return p && { x: +p.x.toFixed(1), z: +p.z.toFixed(1), tx: +p.ai.tx.toFixed(1), tz: +p.ai.tz.toFixed(1), ix: +p.input.x.toFixed(2), iz: +p.input.z.toFixed(2), r: p.r }; },
  simulate(sec) { const st = 1 / 30; for (let t = 0; t < sec; t += st) sim(st, false); return this.holes; },
};

// ---------------- boot ----------------
async function boot() {
  try { await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]); } catch (e) {}
  initRender($('gl'), store.quality); maxPR = R.pr; setupGrade(store.quality !== 'low');
  initFx(R.scene); initBoosts(R.scene); initTide(R.scene); initFeast(R.scene);
  H.hudResize();
  if (Q.autoplay || Q.scene === 'play') startRound({ instant: Q.autoplay });
  else if (Q.scene === 'over') { startRound({ instant: true }); G.player.ai = makeBrain(0.95); G.testScene = true; for (let t = 0; t < 70; t += 1 / 20) sim(1 / 20, false); G.roundT = 0.01; sim(0.02, false); }
  else showMenu();
  if (Q.warp > 0) { const st = 1 / 30; for (let t = 0; t < Q.warp; t += st) sim(st, false); }
  if (G.player) frameCamera(G.player.x, G.player.z, G.player.r, 0, true);
  await warmUp();
  last = performance.now();
  requestAnimationFrame(frame);
}
boot();
