// Mob Rush — orchestration: menu / play / results, loop, input, hooks.
// URL options: autoplay, scene, seed, warp, fixedstep, city, mode (classic, last, trial),
// challenge (1-24) and lite=1 — the real game at Low quality, 0.6x resolution and
// without antialiasing, for screenshot runs on machines without a GPU. Nothing is switched on by guessing the browser.
import * as THREE from 'three';
import { setOrientation, onBack, onPauseResume, goHome, params, vibrate as hostVibrate } from '../../shared/platform.js';
import { ROUND_TIME, SKINS, HATS, CITIES, POWERS, MODES } from './config.js';
import { range } from './rng.js';
import { initRender, frameCamera, resize, R, viewBounds, setupGrade, renderFrame, applyCityLook } from './render.js';
import { U, setPalette } from './materials.js';
import { buildCity } from './citymesh.js';
import { A, teams, S, seedFollowers, standings, crowdRadius } from './sim.js';
import { RD, setupRound, tickWorld, tickRound, goalValue } from './round.js';
import { initPeople, updatePeople, setupHats } from './people.js';
import { initOverlay, resizeOverlay, drawOverlay, addPop, clearPops } from './overlay.js';
import { initFx, updateFx, sparkle, confetti, ring, resetFx } from './fx.js';
import { initLive, updateLive } from './live.js';
import * as AU from './audio.js';
import * as H from './hud.js';
import { svg } from './icons.js';
import { store } from './store.js';
import { CHALLENGES, goalText, goalLabel, readMissions, applyMissions, missionText } from './quests.js';

const $ = H.$;
const Q = {
  autoplay: params.get('autoplay') === '1', scene: params.get('scene'), seed: parseInt(params.get('seed') || '0', 10) || (Date.now() % 100000),
  fixed: params.get('fixedstep') === '1', warp: parseFloat(params.get('warp') || '0') || 0, city: params.get('city'),
  mode: MODES.some(m => m.id === params.get('mode')) ? params.get('mode') : null, challenge: CHALLENGES[parseInt(params.get('challenge') || '0', 10) - 1] || null, lite: params.get('lite') === '1',
};
let userGesture = false;
const vibrate = ms => { if (userGesture && !Q.autoplay) hostVibrate(ms); };
for (const ev of ['pointerdown', 'keydown']) window.addEventListener(ev, () => { userGesture = true; AU.unlock(); }, { capture: true });
setOrientation('portrait');

const G = { mode: 'boot', roundT: ROUND_TIME, paused: false, player: null, countdown: 0, round: 0, cityIdx: 0, menuCity: 0, lastTick: 99, overT: 0, deadT: 0, streak: 0, streakT: 0, popAcc: 0, popT: 0, milestone: 0, autoRestart: 0, stats: null, slow: 0, sorted: [], lastRank: 1 };
window.__game = G;
const MILESTONES = [25, 50, 100, 200, 300, 500, 750, 1000, 1500, 2000];

// ---------------- world ----------------
function city() { return CITIES[G.cityIdx]; }
function playerSkin() { return SKINS.find(s => s.id === store.skin) || SKINS[0]; }
function buildRound(withPlayer, cityIdx, challenge = null) {
  G.cityIdx = cityIdx;
  const P = city();
  setupRound({ city: cityIdx, mode: withPlayer ? Q.mode || store.mode : 'classic', challenge, seed: Q.seed + G.round * 7919, lead: playerSkin().color, player: withPlayer ? { hex: playerSkin().color, hat: store.hat, bot: Q.autoplay } : null });
  G.player = RD.player;
  buildCity(R.scene, P);
  applyCityLook(P); setPalette(P);
  resetFx(); clearPops(); H.resetBoard(); H.clearFeed();
  setupHats(R.scene); H.show('board', teams.length > 1);
  G.roundT = RD.left; G.lastTick = 99; G.streak = 0; G.milestone = 0; G.deadT = 0; G.popAcc = 0;
  G.round++;
}

// ---------------- input ----------------
const inp = { x: 0, z: 0, active: false, ox: 0, oy: 0, id: -1 }, keys = {};
const touch = $('touch'), joy = $('joy'), knob = joy.querySelector('.knob');
touch.addEventListener('pointerdown', e => {
  if (G.mode !== 'play' || G.paused) return;
  inp.active = true; inp.id = e.pointerId; inp.ox = e.clientX; inp.oy = e.clientY; inp.x = 0; inp.z = 0;
  joy.style.left = e.clientX + 'px'; joy.style.top = e.clientY + 'px'; joy.classList.add('on'); knob.style.transform = '';
  hideHint();
});
window.addEventListener('pointermove', e => {
  if (!inp.active || e.pointerId !== inp.id) return;
  let dx = e.clientX - inp.ox, dy = e.clientY - inp.oy; const l = Math.hypot(dx, dy); const max = 46;
  if (l > max) { inp.ox += dx * (1 - max / l) * 0.5; inp.oy += dy * (1 - max / l) * 0.5; joy.style.left = inp.ox + 'px'; joy.style.top = inp.oy + 'px'; dx = e.clientX - inp.ox; dy = e.clientY - inp.oy; }
  const ll = Math.hypot(dx, dy); const k = ll < 4 ? 0 : Math.min(1, ll / 26);
  inp.x = ll > 0 ? dx / ll * k : 0; inp.z = ll > 0 ? dy / ll * k : 0;
  const kl = Math.min(ll, max); knob.style.transform = `translate(${ll ? dx / ll * kl : 0}px,${ll ? dy / ll * kl : 0}px)`;
});
const endTouch = e => { if (e.pointerId !== inp.id) return; inp.active = false; inp.id = -1; inp.x = 0; inp.z = 0; joy.classList.remove('on'); };
window.addEventListener('pointerup', endTouch); window.addEventListener('pointercancel', endTouch);
window.addEventListener('keydown', e => { keys[e.code] = true; if (e.code === 'Escape' || e.code === 'KeyP') togglePause(); if (G.mode === 'play') hideHint(); });
window.addEventListener('keyup', e => { keys[e.code] = false; });
function keyInput() {
  let x = 0, z = 0;
  if (keys.KeyA || keys.ArrowLeft) x -= 1; if (keys.KeyD || keys.ArrowRight) x += 1;
  if (keys.KeyW || keys.ArrowUp) z -= 1; if (keys.KeyS || keys.ArrowDown) z += 1;
  const l = Math.hypot(x, z); return l ? [x / l, z / l] : null;
}
let hintShown = false;
function hideHint() { if (!hintShown) return; hintShown = false; $('hint').style.opacity = '0'; setTimeout(() => H.show('hint', false), 500); }

// ---------------- simulation ----------------
function simStep(dt, fx) {
  U.uTime.value += dt;
  const frozen = G.mode === 'play' && G.countdown > 0;
  S.frozen = frozen;
  if (G.player && !G.player.ai && G.player.alive) {
    let x = inp.x, z = inp.z; const k = keyInput(); if (k) [x, z] = k;
    // screen-space drag -> world (camera yaw = 0: screen up = -z)
    G.player.inX = x; G.player.inZ = z;
    if (G.mode !== 'play') { G.player.inX = 0; G.player.inZ = 0; }
  }
  const live = G.mode === 'play' && !frozen && G.deadT <= 0, over = live ? tickRound(dt) : (tickWorld(dt), false);
  G.roundT = RD.left;
  handleEvents(fx);
  if (G.mode === 'play' && !G.paused) {
    if (G.countdown > 0) {
      const before = Math.ceil(G.countdown / 0.8); G.countdown -= dt; const after = Math.ceil(G.countdown / 0.8);
      if (fx && after !== before) { if (after > 0) { H.countPop(String(after)); AU.sTick(false); } }
      if (G.countdown <= 0 && fx) { H.countPop('GO!'); AU.sWhistle(); }
    } else if (G.deadT <= 0) {
      const s = Math.ceil(G.roundT);
      if (fx && RD.mode.id !== 'trial' && s <= 10 && s !== G.lastTick && s > 0) { G.lastTick = s; AU.sTick(s <= 3); }
      if (over) { if (!RD.result.died) endRound(fx, false); else if (!fx) endRound(fx, true); else if (G.deadT <= 0) G.deadT = 2.4; }
    }
    if (G.deadT > 0) { G.deadT -= dt; if (G.deadT <= 0) endRound(fx, true); }
  }
}

function inView(x, z) { const c = R.camTarget; return Math.abs(x - c.x) < R.camD * 0.6 && Math.abs(z - c.z) < R.camD * 0.9; }
function handleEvents(fx) {
  const ev = S.events;
  if (!fx) { ev.length = 0; return; }
  const P = G.player;
  let gained = 0, gx = 0, gz = 0, gy = 0;
  for (const e of ev) {
    if (e.type === 'join') {
      const t = teams[e.team];
      if (P && e.team === P.id) {
        gained++; gx = e.x; gz = e.z; gy = e.y;
        G.streak++; G.streakT = 0.6;
        if (e.from === -1) AU.sRecruit(G.streak); else AU.sAbsorb();
        if (Math.random() < 0.5) sparkle(e.x, e.y, e.z, t.hex);
      } else if (P && e.from === P.id) { AU.sLose(); if (Math.random() < 0.4) addPop(e.x, e.y, e.z, '-1', '#ff5d6c'); }
      else if (inView(e.x, e.z) && Math.random() < 0.15) sparkle(e.x, e.y, e.z, t.hex);
    } else if (e.type === 'clash') {
      const mine = P && (e.a === P.id || e.b === P.id);
      if (mine) { AU.sClash(); vibrate(30); R.shake = Math.min(1, R.shake + 0.45); }
      if (mine || inView(e.x, e.z)) ring(e.x, e.y + 0.1, e.z, '#ffffff', mine ? 9 : 6, 0.5);
    } else if (e.type === 'drop') {
      if (P) { const p = POWERS[e.kind]; H.toast(e.kind, p.name + ' ON THE MAP', 'Follow the marker and get there first', p.color); AU.sDrop(); }
    } else if (e.type === 'power') {
      const t = teams[e.team], p = POWERS[e.kind];
      if (inView(e.x, e.z)) { confetti(e.x, e.y, e.z, p.color, 40); ring(e.x, e.y, e.z, p.color, e.kind === 'whistle' ? 20 : 8, 0.9); }
      if (P && e.team === P.id) { AU.sPower(e.kind); vibrate(40); H.toast(e.kind, p.name + '!', p.tag, p.color); P.pulse = 1; }
      else H.feed(`<i style="background:${t.hex}"></i>${t.name} <span style="opacity:.7">got the</span> ${p.name}`);
    } else if (e.type === 'crash') {
      const mine = P && e.team === P.id;
      if (mine || inView(e.x, e.z)) AU.sHonk(mine);
      if (mine) { vibrate(50); R.shake = Math.min(1.2, R.shake + 0.6); addPop(e.x, e.y + 1, e.z, 'CRASH!', '#ffb21f', true); ring(e.x, 0.1, e.z, '#ffb21f', 6, 0.5); }
    } else if (e.type === 'cut') {
      const t = teams[e.team]; AU.sCut(); if (inView(e.x, e.z)) { confetti(e.x, 0.3, e.z, t.hex, 60); ring(e.x, 0.2, e.z, t.hex, 14); }
      if (P && e.team === P.id) { vibrate(200); R.shake = 1.5; $('deadHead').textContent = 'YOU ARE OUT!'; $('deadBy').textContent = 'Yours was the smallest mob'; H.show('dead', true); }
      else H.feed(`<i style="background:${t.hex}"></i>${t.name} <span style="opacity:.7">was last and is</span> OUT`);
    } else if (e.type === 'elim') {
      const dead = teams[e.team], by = teams[e.by];
      if (inView(e.x, e.z)) { confetti(e.x, 0.3, e.z, by.hex, P && e.by === P.id ? 120 : 50); ring(e.x, 0.2, e.z, by.hex, 14); R.shake = Math.min(1.2, R.shake + 0.6); }
      if (P && e.by === P.id) {
        AU.sElim(true); vibrate(60);
        H.banner(`<span style="color:${dead.hex}">${dead.name.toUpperCase()}</span><small>ELIMINATED!</small>`);
        H.setKills(P.kills);
        by.pulse = 1; if (!Q.fixed) G.slow = 0.45;
      } else if (P && e.team === P.id) {
        AU.sDeath(); vibrate(200); R.shake = 1.5;
        $('deadHead').textContent = 'ABSORBED!'; $('deadBy').innerHTML = `Swallowed by <span style="color:${by.hex}">${by.name}</span>'s mob`;
        H.show('dead', true);
      } else { AU.sElim(false); }
      H.feed(`<i style="background:${by.hex}"></i>${by.isPlayer ? 'You' : by.name} <span style="opacity:.7">KO'd</span> <i style="background:${dead.hex}"></i>${dead.isPlayer ? 'You' : dead.name}`);
    }
  }
  ev.length = 0;
  fightFx(P);
  if (P && gained) {
    G.popAcc += gained;
    G.popT -= 1;
    if (G.popAcc >= 1 && G.popT <= 0) {
      // aggregate: one popup per few frames
      addPop(gx, gy, gz, '+' + G.popAcc, P.hex, G.popAcc >= 5);
      G.popAcc = 0; G.popT = 3;
    }
    P.pulse = Math.min(1, (P.pulse || 0) + 0.15);
  }
  if (P) {
    const next = MILESTONES[G.milestone];
    if (next && P.count >= next) {
      G.milestone++;
      if (G.mode === 'play') { H.milestone(`${next} MOB!`, P.hex); AU.sMilestone(); R.shake = Math.min(1, R.shake + 0.3); }
    }
  }
}

// sparks and drums along the front for as long as two mobs push each other
let sparkT = 0, auraT = 0;
function fightFx(P) {
  if (S.time < sparkT - 1) sparkT = auraT = 0;     // the clock restarted
  const spark = S.time > sparkT; if (spark) sparkT = S.time + 0.07;
  for (const t of teams) {
    if (!t.alive || S.time - t.fightT > 0.12 || t.foe < 0) continue;
    const o = teams[t.foe]; if (o.foe === t.id && o.id < t.id) continue;      // each pair once
    const mine = t === P || o === P;
    if (spark && (mine || inView(t.fightX, t.fightZ))) sparkle(t.fightX, 0, t.fightZ, Math.random() < 0.5 ? t.hex : o.hex);
    if (mine) { R.shake = Math.max(R.shake, 0.22); AU.sBattle(P.pow / (t.pow + o.pow)); }
  }
  if (S.time > auraT) {
    auraT = S.time + 0.55;
    for (const t of teams) if (t.alive && inView(A.x[t.leader], A.z[t.leader])) for (const k in POWERS) if (t[k] > 0) ring(A.x[t.leader], A.y[t.leader] + 0.1, A.z[t.leader], POWERS[k].color, crowdRadius(t.count) + (k === 'whistle' ? 9 : 2.5), 0.6);
  }
}
function duelHud(P) {
  const on = P && P.alive && P.foe >= 0 && S.time - P.fightT < 0.9 && teams[P.foe].alive, foe = on ? teams[P.foe] : null;
  H.setDuel(P, foe, foe ? P.pow / (P.pow + foe.pow) : 0);
}

// ---------------- flow ----------------
function setScreen(name) {
  for (const s of ['menu', 'skins', 'goals', 'pause', 'over']) H.show(s, s === name);
  H.show('hud', G.mode === 'play' && name !== 'menu' && name !== 'over' && name !== 'skins' && name !== 'goals');
}
function startMenu() {
  G.mode = 'menu'; G.paused = false;
  G.menuCity = Math.max(0, CITIES.findIndex(c => c.id === store.city));
  buildRound(false, G.menuCity);
  // give bots a head start so the backdrop shows crowds
  for (const t of teams) seedFollowers(t, Math.floor(range(30, 140)));
  warp(4);
  setScreen('menu'); refreshMenu(); placeMenuMob();
  AU.stopMusic();
}
function refreshMenu() {
  const c = CITIES[G.menuCity]; const owned = store.cities.includes(c.id);
  const mode = Q.mode || store.mode;
  H.cityCard(c, owned, store.coins, mode); H.setCoins(store.coins);
  H.modeTabs(mode, id => { AU.sClick(); Q.mode = null; store.mode = id; refreshMenu(); });
  $('modeTag').textContent = MODES.find(m => m.id === mode).tag;
  $('bestLbl').textContent = mode === 'last' ? 'WINS' : mode === 'trial' ? 'BEST TIME' : 'BEST';
  $('bestTxt').textContent = mode === 'last' ? store.bestLast : mode === 'trial' ? (store.bestTrial ? clock(store.bestTrial) : '--') : store.best;
}
function switchMenuCity(d) {
  AU.sClick();
  G.menuCity = (G.menuCity + d + CITIES.length) % CITIES.length;
  const c = CITIES[G.menuCity];
  if (store.cities.includes(c.id)) store.city = c.id;
  fade(() => { buildRound(false, G.menuCity); for (const t of teams) seedFollowers(t, Math.floor(range(30, 140))); warp(3); refreshMenu(); });
}
const clock = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
function startPlay() {
  const c = CITIES[G.menuCity];
  if (!store.cities.includes(c.id)) {
    if (store.coins >= c.price) { store.coins -= c.price; store.cities = [...store.cities, c.id]; store.city = c.id; AU.sCoin(); AU.sCoin(1); refreshMenu(); }
    else { AU.sLose(); return; }
    return;
  }
  startRound(G.menuCity, null);
}
let starting = false;
function startRound(cityIdx, challenge) {
  if (starting) return; starting = true;
  AU.sClick();
  fade(() => {
    starting = false;
    G.mode = 'play'; G.paused = false;
    buildRound(true, cityIdx, challenge);
    G.countdown = Q.autoplay || Q.scene === 'play' ? 0 : 2.4;
    setScreen('hud'); H.show('hud', true); H.show('dead', false);
    hintShown = !Q.autoplay && !challenge && RD.mode.id === 'classic'; H.show('hint', hintShown); $('hint').style.opacity = '1';
    H.setKills(0); goalHud();
    if (challenge) H.toast('goal', challenge.name.toUpperCase(), goalText(challenge), '#ffd23f');
    else if (RD.mode.id !== 'classic') H.toast('goal', RD.mode.name, RD.mode.tag, '#ffd23f');
    AU.startMusic();
    frameNow(true);
  });
}
// the pill under the clock: challenge progress, who is about to drop out, or the time trial target
let goalT = -1;
function goalHud() {
  if (S.time >= goalT && S.time < goalT + 0.1 && S.time > 0) return; goalT = S.time;      // ten times a second is plenty
  const ch = RD.challenge, P = G.player; if (!P) return;
  if (RD.mode.id === 'last') { const l = RD.last, me = l === P && P.alive; H.setGoal('goal', me ? 'YOU ARE LAST!' : l ? `LAST: ${l.name} ${l.count}` : 'LAST ONE WINS', me); }
  else if (RD.mode.id === 'trial') H.setGoal('goal', `GATHER ${Math.min(P.maxCount, RD.mode.target)}/${RD.mode.target}`);
  else if (ch) H.setGoal('goal', ch.n ? `${goalLabel(ch)} ${Math.min(goalValue(), ch.n)}/${ch.n}` : goalLabel(ch), ch.goal === 'rank' && RD.t > 8 && P.rank > ch.top);
  else H.setGoal('goal', '');
}
function endRound(fx, died) {
  if (G.mode !== 'play') return;
  G.mode = 'over';
  const list = standings(); const P = G.player;
  G.sorted = list;
  const rank = P.rank, alive = P.alive;
  const mode = RD.mode.id, ch = RD.challenge, won = !!RD.result && RD.result.win && !died;
  const stars = !alive ? (rank <= 3 ? 1 : 0) : rank === 1 ? 3 : rank <= 3 ? 2 : rank <= 5 ? 1 : 0;
  const idx = ch ? CHALLENGES.indexOf(ch) : -1, first = won && idx >= store.challenges;
  let coins;
  if (ch) coins = won ? (first ? ch.reward : 15) : Math.floor(P.maxCount / 20);
  else if (mode === 'trial') coins = won ? 40 + Math.max(0, Math.round((120 - RD.t) / 2)) : Math.floor(P.maxCount / 10);
  else coins = Math.floor(P.maxCount / 10) + [80, 50, 35, 20, 12, 8, 5, 3, 2, 1][rank - 1] + P.kills * 10;
  G.stats = { rank, stars, coins, crowd: alive ? P.count : 0, max: P.maxCount, rec: P.recruits, kills: P.kills, died, won, mode, ch, first, time: RD.t, record: false, missions: [] };
  H.show('duel', false);
  if (Q.autoplay) { G.autoRestart = 3.5; H.show('dead', false); return; }
  // records, one per mode; challenges keep their own progress
  if (first) { store.challenges = idx + 1; store.chMiss = 0; } else if (ch && !won && idx === store.challenges) store.chMiss = Math.min(3, store.chMiss + 1);
  if (!ch && mode === 'classic' && P.maxCount > store.best) { G.stats.record = store.best > 0; store.best = P.maxCount; }
  if (!ch && mode === 'last' && won) store.bestLast += 1;
  if (!ch && mode === 'trial' && won && (!store.bestTrial || RD.t < store.bestTrial)) { G.stats.record = store.bestTrial > 0; store.bestTrial = Math.round(RD.t * 10) / 10; }
  const ms = readMissions(store.missions), podium = !ch && mode !== 'trial' && alive && rank <= 3;
  G.stats.missions = applyMissions(ms, { recruit: P.recruits, ko: P.kills, power: P.powers, peak: P.maxCount, steal: P.absorbed, podium: podium ? 1 : 0, whole: alive ? 1 : 0 });
  store.missions = ms;
  let paid = 0; for (const m of G.stats.missions) if (m.done) paid += m.pay;
  store.coins += coins + paid; store.played += 1; if (rank === 1 && alive && mode !== 'trial') store.wins += 1;
  AU.stopMusic();
  setTimeout(() => showResults(), died ? 200 : 900);
  if (!died && fx) H.banner(ch ? (won ? 'GOAL!' : "TIME'S UP!") : mode === 'trial' ? (won ? 'DONE!' : "TIME'S UP!") : mode === 'last' ? (won ? 'LAST ONE STANDING!' : '') : rank === 1 ? 'YOU WIN!' : "TIME'S UP!");
}
function showResults() {
  const st = G.stats; const P = G.player, ch = st.ch, trial = st.mode === 'trial';
  H.show('dead', false);
  $('overHead').textContent = ch ? (st.won ? 'CHALLENGE COMPLETE!' : st.died ? 'ABSORBED!' : 'NOT THIS TIME') : trial ? (st.won ? 'TIME TRIAL' : "TIME'S UP!") : st.mode === 'last' ? (st.won ? 'LAST ONE STANDING!' : 'YOU ARE OUT!') : st.died ? 'ABSORBED!' : (st.rank === 1 ? 'VICTORY!' : "TIME'S UP!");
  $('medal').innerHTML = ch || trial ? H.medalSVG(st.won ? 1 : 4, ch ? CHALLENGES.indexOf(ch) + 1 : '') : H.medalSVG(st.rank);
  $('rRank').textContent = ch ? (st.won ? 'DONE!' : ch.n ? `${Math.min(goalValue(), ch.n)}/${ch.n}` : '#' + st.rank) : trial ? clock(st.time) : '#' + st.rank;
  $('rSub').textContent = ch ? goalText(ch) : trial ? (st.record ? 'NEW RECORD!' : st.won ? 'BEST ' + clock(store.bestTrial || st.time) : `${st.max} of ${RD.mode.target} people`) : st.record ? 'BIGGEST MOB EVER!' : st.rank === 1 ? (st.died ? 'SO CLOSE!' : 'CHAMPION!') : st.rank <= 3 ? 'GREAT RUN!' : st.died ? 'TRY AGAIN!' : 'NICE TRY!';
  H.show('stars', !ch && !trial);
  for (let k = 1; k <= 3; k++) { const el = $('st' + k); el.classList.remove('on'); if (k <= st.stars && !ch && !trial) setTimeout(() => { el.classList.add('on'); AU.sCoin(k); }, 300 + k * 260); }
  // top four, or top three and the player
  const row = t => `<div class="s${t === P ? ' me' : ''}${t.alive ? '' : ' dead'}"><span class="n">${t.rank}</span><span class="d" style="background:${t.hex}"></span><span class="nm">${t.isPlayer ? 'You' : t.name}</span><span class="sc">${t.alive ? t.count : 'OUT'}</span></div>`;
  const top = G.sorted.slice(0, 4); if (!top.includes(P)) top[3] = P;
  $('standings').innerHTML = trial ? '' : top.map(row).join('');
  $('rsCrowd').textContent = st.crowd; $('rsMax').textContent = st.max; $('rsRec').textContent = st.rec; $('rsKills').textContent = st.kills;
  H.missionRows($('rMissions'), st.missions); if (st.missions.some(m => m.done)) setTimeout(() => AU.sMilestone(), 1000);
  // count-up coins
  const el = $('rsCoins'); let v = 0; const tgt = st.coins; const t0 = performance.now();
  const tick = () => { const u = Math.min(1, (performance.now() - t0) / 900); v = Math.round(tgt * (1 - Math.pow(1 - u, 3))); el.textContent = v; if (u < 1) requestAnimationFrame(tick); };
  tick();
  // next unlock
  const next = [...SKINS.map(s => ({ ...s, kind: 'color', own: store.owned.includes(s.id) })), ...HATS.map(s => ({ ...s, kind: 'hat', own: store.hats.includes(s.id) })), ...CITIES.map(c => ({ ...c, kind: 'city', own: store.cities.includes(c.id) }))]
    .filter(s => !s.own).sort((a, b) => a.price - b.price)[0];
  if (next) { const pct = Math.min(100, store.coins / next.price * 100); $('nextUnlock').innerHTML = `${store.coins >= next.price ? 'READY TO UNLOCK' : 'NEXT UNLOCK'}: ${next.name.toUpperCase()} ${next.kind === 'city' ? '(CITY)' : next.kind === 'hat' ? '(HAT)' : '(COLOR)'} · ${store.coins}/${next.price}<div class="bar"><i style="width:${pct}%"></i></div>`; }
  else $('nextUnlock').textContent = 'EVERYTHING UNLOCKED!';
  $('btnAgain').textContent = ch ? (st.won ? (CHALLENGES.indexOf(ch) + 1 < CHALLENGES.length ? 'NEXT' : 'GOALS') : 'RETRY') : 'PLAY AGAIN';
  setScreen('over'); H.show('hud', false);
  AU.sFanfare(ch || trial ? st.won : st.rank <= 3 && !st.died);
  if ((ch || trial ? st.won : st.rank === 1) && !st.died) confetti(A.x[P.leader], 0, A.z[P.leader], P.hex, 150);
}
function togglePause(force) {
  if (G.mode !== 'play') return;
  G.paused = force ?? !G.paused;
  H.show('pause', G.paused);
  pauseInfo(G.paused);
  if (G.paused) { AU.stopMusic(); inp.active = false; joy.classList.remove('on'); } else AU.startMusic();
  refreshPause();
}
function pauseInfo(on) {
  const el = $('pauseInfo'); if (!on) { el.innerHTML = ''; return; }
  const ch = RD.challenge; el.innerHTML = `<div class="note">${ch ? goalText(ch) : RD.mode.tag}</div><div class="missions"></div>`;
  H.missionRows(el.lastChild, readMissions(store.missions).list.map(m => ({ text: missionText(m), before: m.have, have: m.have, goal: m.goal })));
}
function refreshPause() { $('btnSound').textContent = 'SOUND: ' + (AU.isMuted() ? 'OFF' : 'ON'); $('btnQuality').textContent = 'QUALITY: ' + store.quality.toUpperCase(); }
function fade(fn) { const f = $('fade'); f.classList.add('on'); setTimeout(() => { fn(); requestAnimationFrame(() => f.classList.remove('on')); }, Q.lite ? 0 : 340); }

// ---------------- skins ----------------
let skinTab = 'color';
function openSkins() { AU.sClick(); renderSkins(); setScreen('skins'); }
function renderSkins() {
  $('tabCol').classList.toggle('on', skinTab === 'color'); $('tabHat').classList.toggle('on', skinTab === 'hat');
  const coins = store.coins; let h = '';
  if (skinTab === 'color') {
    const owned = store.owned;
    for (const s of SKINS) { const own = owned.includes(s.id), sel = store.skin === s.id; h += `<button class="sk${sel ? ' sel' : ''}${own ? '' : ' locked'}${!own && coins < s.price ? ' cant' : ''}" data-id="${s.id}">${H.personSVG(s.color, sel ? store.hat : null)}<span>${s.name}</span>${own ? (sel ? '<span class="eq">✓</span>' : '<span class="pr">OWNED</span>') : `<span class="pr"><span class="coin"></span>${s.price}</span>`}</button>`; }
  } else {
    const owned = store.hats; const col = playerSkin().color;
    for (const s of HATS) { const own = owned.includes(s.id), sel = store.hat === s.id; h += `<button class="sk${sel ? ' sel' : ''}${own ? '' : ' locked'}${!own && coins < s.price ? ' cant' : ''}" data-id="${s.id}">${H.personSVG(col, s.id)}<span>${s.name}</span>${own ? (sel ? '<span class="eq">✓</span>' : '<span class="pr">OWNED</span>') : `<span class="pr"><span class="coin"></span>${s.price}</span>`}</button>`; }
  }
  $('skinGrid').innerHTML = h; H.setCoins(store.coins);
  for (const b of $('skinGrid').querySelectorAll('.sk')) b.onclick = () => pickSkin(b.dataset.id);
}
function pickSkin(id) {
  const isCol = skinTab === 'color'; const list = isCol ? SKINS : HATS; const s = list.find(q => q.id === id);
  const owned = isCol ? store.owned : store.hats;
  if (owned.includes(id)) { if (isCol) store.skin = id; else store.hat = id; AU.sClick(); }
  else if (store.coins >= s.price) { store.coins -= s.price; if (isCol) { store.owned = [...owned, id]; store.skin = id; } else { store.hats = [...owned, id]; store.hat = id; } AU.sCoin(); AU.sCoin(1); }
  else { AU.sLose(); return; }
  renderSkins();
}

// ---------------- goals ----------------
let chSel = 0;
/** last challenge that can be played: after three misses the next one opens too, so a hard one never blocks the way */
const reach = () => store.challenges + (store.chMiss >= 3 ? 1 : 0);
function openGoals(tab = 'ch') { AU.sClick(); chSel = Math.min(store.challenges, CHALLENGES.length - 1); renderGoals(tab); setScreen('goals'); }
function renderGoals(tab) {
  H.setCoins(store.coins); $('tabCh').classList.toggle('on', tab === 'ch'); $('tabMi').classList.toggle('on', tab === 'mi'); H.show('chPane', tab === 'ch'); H.show('miPane', tab === 'mi');
  if (tab === 'mi') {
    $('miPane').innerHTML = readMissions(store.missions).list.map(m => `<div class="big"><div class="t"><span>${missionText(m)}</span><em><span class="coin"></span>${m.pay}</em></div><div class="mi"><i style="transform:scaleX(${m.have / m.goal})"></i><span></span><b>${m.have}/${m.goal}</b></div></div>`).join('') + '<div class="note">Every round counts, in any mode and city.</div>';
    return;
  }
  const beaten = store.challenges;
  $('chGrid').innerHTML = CHALLENGES.map((c, i) => `<button data-i="${i}" class="${i < beaten ? 'done' : i <= reach() ? 'now' : ''}${i === chSel ? ' sel' : ''}">${i < beaten ? svg('check') : i > reach() ? svg('lock') : i + 1}</button>`).join('');
  for (const b of $('chGrid').children) b.onclick = () => { AU.sClick(); chSel = +b.dataset.i; renderGoals('ch'); };
  const c = CHALLENGES[chSel];
  $('chCard').innerHTML = `<div class="n"><span>${chSel + 1}. ${c.name}</span><em><span class="coin"></span>${chSel < beaten ? 15 : c.reward}</em></div><div class="g">${goalText(c)}</div><div class="c">${CITIES[c.city].name}${c.start ? ` · you start with ${c.start}` : ''}</div>`;
  const open = chSel <= reach(); $('btnChPlay').textContent = open ? 'PLAY' : `BEAT No. ${beaten + 1} FIRST`; $('btnChPlay').style.opacity = open ? '' : '.55';
}

// ---------------- buttons ----------------
const tap = (id, fn) => $(id).addEventListener('click', e => { e.stopPropagation(); fn(); });
tap('btnPlay', startPlay);
tap('cityPrev', () => switchMenuCity(-1)); tap('cityNext', () => switchMenuCity(1));
tap('btnSkins', openSkins);
tap('btnSkinsBack', () => { AU.sClick(); setScreen('menu'); refreshMenu(); });
tap('tabCol', () => { skinTab = 'color'; AU.sClick(); renderSkins(); }); tap('tabHat', () => { skinTab = 'hat'; AU.sClick(); renderSkins(); });
tap('btnGoals', () => openGoals()); tap('btnGoalsBack', () => { AU.sClick(); setScreen('menu'); refreshMenu(); });
tap('tabCh', () => { AU.sClick(); renderGoals('ch'); }); tap('tabMi', () => { AU.sClick(); renderGoals('mi'); });
tap('btnChPlay', () => { if (chSel > reach()) { AU.sLose(); return; } startRound(CHALLENGES[chSel].city, CHALLENGES[chSel]); });
tap('btnHome', () => goHome());
tap('btnSettings', () => { AU.sClick(); G.paused = false; H.show('pause', true); $('pauseTitle').textContent = 'SETTINGS'; $('btnResume').textContent = 'CLOSE'; H.show('btnQuit', false); pauseInfo(false); refreshPause(); });
tap('btnPause', () => { AU.sClick(); $('pauseTitle').textContent = 'PAUSED'; $('btnResume').textContent = 'RESUME'; H.show('btnQuit', true); togglePause(true); });
tap('btnResume', () => { AU.sClick(); if (G.mode === 'play') togglePause(false); else H.show('pause', false); });
tap('btnSound', () => { AU.setMuted(!AU.isMuted()); AU.sClick(); refreshPause(); });
tap('btnQuality', () => { store.quality = store.quality === 'high' ? 'low' : 'high'; applyQuality(); refreshPause(); AU.sClick(); });
tap('btnQuit', () => { AU.sClick(); G.paused = false; H.show('pause', false); fade(startMenu); });
tap('btnMenu2', () => { AU.sClick(); fade(startMenu); });
tap('btnAgain', () => {
  const st = G.stats, ch = st && st.ch;
  if (!ch) { startRound(G.cityIdx, null); return; }
  const next = CHALLENGES[CHALLENGES.indexOf(ch) + (st.won ? 1 : 0)];
  if (next) startRound(next.city, next); else fade(() => { startMenu(); openGoals(); });
});
onBack(() => {
  if (!$('pause').classList.contains('hidden')) { if (G.mode === 'play') togglePause(false); else H.show('pause', false); return true; }
  if (G.mode === 'play') { $('pauseTitle').textContent = 'PAUSED'; $('btnResume').textContent = 'RESUME'; H.show('btnQuit', true); togglePause(true); return true; }
  if (!$('goals').classList.contains('hidden')) { setScreen('menu'); refreshMenu(); return true; }
  if (!$('skins').classList.contains('hidden')) { setScreen('menu'); refreshMenu(); return true; }
  if (G.mode === 'over') { fade(startMenu); return true; }
  return false;
});
let bgPaused = false;
onPauseResume(() => { bgPaused = true; AU.pauseAudio(); if (G.mode === 'play' && !G.paused && !Q.autoplay) togglePause(true); }, () => { bgPaused = false; AU.resumeAudio(); });

const LITE_PR = 0.6;
function applyQuality() {
  const q = Q.lite ? 'low' : store.quality; R.quality = q;
  R.pr = Q.lite ? LITE_PR : Math.min(window.devicePixelRatio || 1, q === 'low' ? 1.25 : 2); R.renderer.setPixelRatio(R.pr); resize();
  setupGrade(q === 'high');
}

// ---------------- camera ----------------
const vb = { x0: 0, x1: 0, z0: 0, z1: 0 };
let menuYaw = 0, menuShift = 0.1;
// how far above the mob to aim so that it lands between the tag line and the mode tabs on any screen
function placeMenuMob() { const a = $('modeTag').getBoundingClientRect().bottom, b = $('modes').getBoundingClientRect().top; if (b > a) menuShift = ((a * 0.35 + b * 0.65) / window.innerHeight - 0.5) * 0.96; }
function frameNow(snap, dt = 1 / 60) {
  if (G.mode === 'menu') {
    // follow the biggest crowd with a slow orbit
    let big = teams[0]; for (const t of teams) if (t.alive && t.count > big.count) big = t;
    const L = big.leader; menuYaw += dt * 0.06; R.yaw = Math.sin(menuYaw) * 0.5; R.pitch = 46;
    frameCamera(A.x[L], 0, A.z[L] - R.camD * menuShift, 30        // the mob sits in the gap between the logo and the buttons
      + crowdRadius(big.count) * 2.2, dt, snap);
    return;
  }
  R.yaw = 0; R.pitch = 52;
  const P = G.player || teams[0]; const L = P.leader;
  let want = 24 + crowdRadius(P.count) * 2.9;
  if (G.mode === 'over' && G.stats) want *= 1.15;
  frameCamera(A.x[L], A.y[L] > 2 ? A.y[L] * 0.6 : 0, A.z[L], want, dt, snap);
}

// Keep the player and the closest rivals visible behind buildings (menu: the biggest crowds).
const _near = [];
function updateSee() {
  const see = U.uSee.value, c = R.camTarget, P = G.player; let n = 0;
  _near.length = 0;
  for (const t of teams) if (t.alive) { t.camD = t === P ? -1 : Math.hypot(A.x[t.leader] - c.x, A.z[t.leader] - c.z); if (t.camD < R.camD * 0.7) _near.push(t); }
  _near.sort(byCamD);
  for (; n < see.length && n < _near.length; n++) { const L = _near[n].leader; see[n].set(A.x[L], A.y[L], A.z[L], crowdRadius(_near[n].count) * 1.15 + 2.2); }
  for (; n < see.length; n++) see[n].w = 0;
}
const byCamD = (a, b) => a.camD - b.camD;

// ---------------- loop ----------------
function warp(sec) { const n = Math.round(sec * 30); for (let k = 0; k < n; k++) simStep(1 / 30, false); }
let last = performance.now(), fpsAcc = 0, fpsN = 0, slowT = 0;
window.__fps = 0;
function loop(now) {
  requestAnimationFrame(loop);
  let realDt = Math.min(0.1, (now - last) / 1000); last = now;
  fpsAcc += realDt; fpsN++; if (fpsAcc > 0.5) { window.__fps = Math.round(fpsN / fpsAcc); fpsAcc = 0; fpsN = 0; }
  if (bgPaused) return;
  let dt = Q.fixed ? 1 / 60 : Math.min(realDt, 1 / 30);
  const running = !(G.mode === 'play' && G.paused);
  if (running && dt > 0) {
    if (G.slow > 0) { G.slow -= realDt; dt *= 0.3; }      // a beat of slow motion on a knock-out
    if (dt > 1 / 45) { simStep(dt / 2, true); simStep(dt / 2, true); } else simStep(dt, true);
  }
  if (G.streakT > 0) { G.streakT -= realDt; if (G.streakT <= 0) G.streak = 0; }
  if (G.mode === 'over' && Q.autoplay) { G.autoRestart -= realDt; if (G.autoRestart <= 0) { G.mode = 'play'; buildRound(true, G.cityIdx, Q.challenge); G.countdown = 0; warp(20); H.show('dead', false); frameNow(true); } }
  frameNow(false, realDt);
  viewBounds(vb, 2); updateSee();
  updatePeople(vb, U.uTime.value);
  updateLive(vb, U.uTime.value); updateFx(realDt);
  // HUD
  if (G.mode === 'play' || (G.mode === 'over' && Q.autoplay)) {
    const list = standings(); const P = G.player;
    H.updateBoard(list, P); H.setTime(G.roundT);
    if (P) H.setCount(P.alive ? P.count : 0, P.rank, P.hex);
    duelHud(P); goalHud(); H.setPowers(P && P.alive ? P : null);
  }
  drawOverlay(realDt, { labels: G.mode !== 'boot', powers: G.mode === 'play', safeTop: G.mode === 'menu' ? 40 : 150, safeBot: G.mode === 'menu' ? 260 : 90 });
  renderFrame();
  // adaptive resolution (real devices only)
  if (!Q.lite && store.quality === 'high') {
    if (realDt > 0.026) slowT += realDt; else slowT = Math.max(0, slowT - realDt * 0.5);
    if (slowT > 2.5 && R.pr > 1.1) { R.pr = Math.max(1, R.pr - 0.25); R.renderer.setPixelRatio(R.pr); resize(); setupGrade(true); slowT = 0; }
  }
}

// ---------------- boot ----------------
async function boot() {
  const bootQuality = Q.lite ? 'low' : store.quality;
  window.__crowdPerf = [];
  const mark = (label, start) => window.__crowdPerf.push({ label, ms: Math.round(performance.now() - start) });
  let t = performance.now();
  initRender($('gl'), bootQuality, !Q.lite);
  if (Q.lite) { R.pr = LITE_PR; R.renderer.setPixelRatio(R.pr); resize(); }
  mark('init-render', t);
  t = performance.now(); setupGrade(bootQuality === 'high'); mark('setup-grade', t);
  t = performance.now(); initOverlay($('ov')); initPeople(R.scene, bootQuality === 'low'); mark('init-people', t);
  t = performance.now(); initFx(R.scene); initLive(R.scene); mark('init-fx', t);
  window.addEventListener('resize', () => { resize(); resizeOverlay(); if (G.mode === 'menu') placeMenuMob(); if (R.grade) setupGrade(true); });
  try { await document.fonts.ready; } catch (e) {}
  H.setCoins(store.coins); AU.setMuted(AU.isMuted());
  if (Q.city) { const i = CITIES.findIndex(c => c.id === Q.city); if (i >= 0) { store.city = CITIES[i].id; } }
  const sc = Q.autoplay ? 'play' : Q.scene;
  if (sc === 'play' || sc === 'over') {
    G.menuCity = Math.max(0, CITIES.findIndex(c => c.id === (Q.city || store.city)));
    if (!store.cities.includes(CITIES[G.menuCity].id)) G.menuCity = Q.city ? G.menuCity : 0;
    if (Q.challenge) G.menuCity = Q.challenge.city;
    const auto = Q.autoplay; if (sc === 'over') Q.autoplay = true;       // results preview: a bot plays and nothing is saved
    G.mode = 'play'; buildRound(true, G.menuCity, Q.challenge); G.countdown = 0;
    setScreen('hud'); H.show('hud', true); H.setKills(0);
    hintShown = false; H.show('hint', false);
    const w = Q.warp || (sc === "over" ? 70 : Q.autoplay ? 20 : 0);
    if (w) warp(Math.min(w, ROUND_TIME - 1));
    if (sc === 'over') { endRoundPreview(); Q.autoplay = auto; }
  } else startMenu();
  frameNow(true);
  requestAnimationFrame(t => { last = t; loop(t); });
}
function endRoundPreview() {
  if (!RD.result) RD.result = { win: G.player.alive && standings()[0] === G.player, died: !G.player.alive };
  G.mode = 'play'; endRound(false, RD.result.died);
  G.stats.missions = applyMissions(readMissions(null), { recruit: G.stats.rec, ko: G.stats.kills, power: G.player.powers });
  showResults();
}
boot();
