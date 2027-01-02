// MURMUR — boot, game state, input, loop, test hooks.
import { setOrientation, vibrate as hostVibrate, goHome, onBack, onPauseResume, params } from '../../shared/platform.js';
import { mulberry32, clamp, lerp } from './util.js';
import { LEGS, LEG_LEN, updatePalette, P } from './palette.js';
import { LV, resetLevel, spawnAhead, updateLevel, difficulty, WATER_Y } from './level.js';
import { F, resetFlock, updateFlock, addBirds, startSplit, endSplit, setTraits, beginRoost, updateRoost, endRoost, HAWKS, resetHawks, spawnHawk, updateHawks } from './flock.js';
import { initRender, resize, adaptResolution, drawFrame, V, setSpecies, setRibbon } from './render.js';
import { resetFx, updateFx, feathers, sparks, splash, ring } from './fx.js';
import * as A from './audio.js';
import { botThink, resetBot } from './bot.js';
import { perchAt } from './trees.js';
import { S, persist, SPECIES, grantSpecies, RIBBONS, skyStars, legStarsFor, flightStars } from './store.js';
import * as UI from './ui.js';

const Q = {
  autoplay: params.get('autoplay') === '1', scene: params.get('scene'), fixed: params.get('fixedstep') === '1',
  warp: parseFloat(params.get('warp') || '0') || 0, seed: params.has('seed') ? (parseInt(params.get('seed'), 10) || 0) : null,
  leg: params.has('leg') ? clamp(parseInt(params.get('leg'), 10) || 0, 0, 4) : null,
};
setOrientation('landscape');

const G = {
  mode: 'boot', t: 0, camX: 0, speed: 30, score: 0, dist: 0, startX: 0, mult: 1, streak: 0, light: 0, strays: 0, threads: 0, deterred: 0,
  flash: 0, hurt: 0, shake: 0, touching: false, hawkT: 8, overT: 0, legSeen: 0, arrived: false, rng: mulberry32(1), bot: false, paused: false,
  deathSfxT: 0, vibT: 0, autoRestart: 0, menuBot: true, lastLegIdx: 0, kind: 'journey', lamp: 0.5, twins: 0, echoes: 0, home: 0, arrT: 0,
};
window.__game = G; G.F = F; G.LV = LV; G.V = V; G.HAWKS = HAWKS; // test hooks (G.step is added at boot)

const vibrate = ms => { if (S.haptics && !G.bot && userGesture) hostVibrate(ms); };
let userGesture = false;

// ---------------- run control ----------------
const TODAY = (() => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); })();
const todayName = () => new Date(Math.floor(TODAY / 10000), Math.floor(TODAY / 100) % 100 - 1, TODAY % 100).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
if (!['journey', 'zen', 'daily'].includes(S.mode)) S.mode = 'journey';
const startOf = mode => (mode === 'daily' ? 0 : S.startLeg);
function newRun(opts = {}) {
  G.kind = opts.kind || 'journey';
  const seed = Q.seed !== null ? Q.seed : G.kind === 'daily' ? TODAY : (Date.now() % 100000);
  const leg = opts.leg !== undefined ? opts.leg : S.startLeg;
  G.rng = mulberry32(seed + 1);
  G.camX = leg * LEG_LEN + (leg > 0 ? 40 : 0); G.startX = G.camX;
  G.score = 0; G.dist = 0; G.mult = 1; G.streak = 0; G.light = 0; G.strays = 0; G.threads = 0; G.deterred = 0;
  G.flash = 0; G.hurt = 0; G.shake = 0; G.hawkT = 9; G.overT = 0; G.arrived = false; G.lastLegIdx = leg; G.t = 0;
  G.legsFlown = 0; G.legs0 = S.legs; G.stars0 = skyStars();
  G.speed = speedAt(G.camX);
  resetLevel(seed, G.camX); resetFx(); resetHawks(); resetBot();
  resetFlock(opts.birds || (24 + leg * 4 + F.tr.start), G.camX, G.rng);
  F.invuln = !!opts.invuln || G.kind === 'zen'; G.lamp = 0.5; G.twins = 0; G.echoes = 0; G.home = 0; G.arrT = 0; G.bot = !!opts.bot;
  A.setLeg(leg);
  UI.resetHud();
  spawnAhead(G.camX, V.W);
}
function speedAt(x) { const li = Math.floor(x / LEG_LEN); return 30 + Math.min(li, 4) * 3.5 + Math.max(0, li - 4) * 2 + (x / LEG_LEN - li) * 2.5; }

function startPlay(leg, kind = 'journey') {
  newRun({ leg, bot: Q.autoplay, kind });
  G.mode = 'play';
  UI.show('menu', false); UI.show('over', false); UI.show('arrive', false); UI.hudKind(G.kind); UI.show('pause', false); UI.show('species', false); UI.show('hud', true);
  const L = LEGS[leg % 5];
  UI.banner(L.roman, L.name, G.kind === 'zen' ? 'no dangers · fly as long as you like' : G.kind === 'daily' ? "today's sky · " + todayName() : leg === 0 ? 'bring the flock to the great tree' : 'the flock flies on');
  A.sLeg();
  if (!G.bot) {
    if (S.seenDrag < 3) setTimeout(() => { if (G.mode === 'play' && G.t < 4) { UI.hint('drag', 'Drag anywhere to guide the flock', 4200); S.seenDrag++; persist('seenDrag'); } }, 900);
  }
}
function toMenu() {
  newRun({ leg: startOf(S.mode), bot: true, invuln: true, birds: 46 });
  G.mode = 'menu'; refreshMode();
  UI.show('hud', false); UI.show('over', false); UI.show('arrive', false); UI.show('pause', false); UI.show('species', false); UI.show('menu', true);
  UI.$('lightTxt').textContent = S.light.toLocaleString('en-US');
  UI.refreshLegCards(); UI.refreshSpecies();
}
function endRun() {
  G.mode = 'over';
  const legReached = Math.floor(G.camX / LEG_LEN);
  const score = Math.floor(G.score + G.dist);
  const stars = G.testScene ? 2 : flightStars(G.legsFlown, G.home);
  let newBest = false, unlock = '';
  if (!G.bot && !G.testScene && G.kind !== 'zen') {
    if (G.kind === 'daily') { const old = S.daily && S.daily.d === TODAY ? S.daily.best : 0; if (score > old) { S.daily = { d: TODAY, best: score }; newBest = true; } if (score > S.best) S.best = score; }
    else if (score > S.best) { S.best = score; newBest = true; }
    S.light += G.light;
    const got = grantSpecies(), ribbons = RIBBONS.filter(r => r.need > G.stars0 && r.need <= skyStars()).pop();
    const news = []; if (got) news.push(SPECIES[got].name); if (ribbons) news.push(ribbons.name + ' ribbon'); if (S.legs > G.legs0) news.push('Start from ' + LEGS[S.legs].name);
    if (news.length) unlock = 'Unlocked · ' + news.join(' · ');
    if (stars > S.stars) S.stars = stars;
    persist('best', 'light', 'stars', 'daily');
  } else if (G.testScene) { newBest = true; unlock = 'Unlocked · Swallows'; }
  UI.results({ kind: G.kind, today: todayName(), arrived: G.arrived, home: G.home, leg: legReached, stars, score, newBest, dist: G.dist, light: G.light, strays: G.strays, maxFlock: F.maxAlive, threads: G.threads, deterred: G.deterred, twins: G.twins, unlock });
  UI.show('hud', false); UI.show('over', true);
  A.sOver();
}

// ---------------- arrival at the Great Tree ----------------
function startArrival(tree) {
  G.mode = 'arrive'; G.arrT = 0; G.tree = tree; G.askShown = false; G.landed = 0;
  resetHawks(); ptrs.clear(); G.touching = false; beginRoost();
  G.arrived = true; G.home = Math.max(G.home, F.alive); G.score += F.alive * 50; A.sLeg();
  if (!G.bot && G.kind !== 'zen') { S.home += F.alive; persist('home'); }
  UI.show('hud', false);
}
const perch = (i, out) => perchAt(G.tree, i, out);
const roostCb = { onLand(b) { G.landed++; A.sLand(b.y); sparks(b.x, b.y, 3, 0.5); } };
function simArrival(dt) {
  const T = G.tree, stop = T.x - V.W * (V.W > 100 ? 0.68 : 0.5) + (G.camX - frameX());
  G.speed = clamp((stop - G.camX) * 1.2, 0, Math.max(G.speed, 12)); G.camX += G.speed * dt; G.arrT += dt;
  spawnAhead(G.camX, V.W);
  updateRoost(dt, G.t, T.x, T.y - T.H * 0.62, perch, roostCb);
  T.glow = lerp(T.glow, F.alive ? G.landed / F.alive : 0, dt * 2);
  F.ribbonLen = lerp(F.ribbonLen || 0, 20, dt);
  updateFx(dt, 0); G.flash = G.hurt = G.shake = 0;
  if (!G.askShown && G.arrT > 3.4) { G.askShown = true; if (!G.bot) UI.arrival({ birds: F.alive, lost: F.lost, zen: G.kind === 'zen', stars: flightStars(G.legsFlown, G.home) }); }
  if (G.bot && G.arrT > 11) flyOn();
}
function flyOn() {
  if (G.mode !== 'arrive') return;
  endRoost(30); G.mode = 'play'; G.speed = 14; G.tree = null;
  for (let g = 0; g < 2; g++) { const a = F.anchors[g], T = F.targets[g]; a.x = T.x = clamp(F.cx - G.camX, 18, V.W * 0.62); a.y = T.y = clamp(F.cy, 14, 60); a.vx = a.vy = 0; }
  UI.show('arrive', false); UI.resetHud(); UI.show('hud', true);
  UI.banner('∞', LEGS[0].name, 'a new day · the sky is faster now'); A.sLeg();
}

// ---------------- simulation ----------------
const cb = {
  onDeath(b, cause) {
    feathers(b.x, b.y, b.vx, 6);
    if (cause === 'water') splash(b.x, WATER_Y);
    if (G.deathSfxT <= 0) { A.sHit(); G.deathSfxT = 0.07; }
    if (G.vibT <= 0) { vibrate(18); G.vibT = 0.12; }
    G.shake = Math.min(1.2, G.shake + 0.35); G.hurt = Math.min(0.6, G.hurt + 0.18);
    // multiplier drops one tier
    if (G.mode === 'play') { G.streak = Math.max(0, (G.mult - 2) * 8); G.mult = 1 + Math.min(4, Math.floor(G.streak / 8)); }
    if (cause === 'hawk') popupWorld('TAKEN', b.x, b.y - 4, 'bad');
  },
  onGraze(b) { feathers(b.x, b.y, b.vx, 3); if (G.deathSfxT <= 0) { A.sHit(); G.deathSfxT = 0.07; } G.shake = Math.min(1, G.shake + 0.15); },
  hawkScreech() { A.sScreech(); },
  hawkDeterred(h) {
    G.deterred++; G.score += 150; A.sDeter(); popupWorld('HAWK SCATTERED  +150', h.x, h.y - 5, 'gold');
  },
};
// Render-only framing: keeps the flock near the visual centre. Everything placed on screen must use it.
function frameX() { return G.camX - (G.mode === 'menu' && V.W > 100 ? V.W * 0.36 : Math.min(22, V.W * 0.13)); }
function popupWorld(text, x, y, cls) {
  if (G.mode !== 'play') return;
  UI.popup(text, clamp((x - frameX()) / V.W, 0.1, 0.9), clamp(y / 100, 0.12, 0.9), cls);
}

// short lessons, each told once and never over another message
const TOLD = { split: 1, thermal: 2, echo: 4, gust: 8, wash: 16, dark: 32 };
function tell(key, kind, text) {
  if (G.mode !== 'play' || G.bot || (S.told & TOLD[key]) || UI.hintBusy()) return;
  UI.hint(kind, text, 4600); S.told |= TOLD[key]; persist('told');
}

function sim(dt) {
  G.t += dt; V.t = G.t;
  G.deathSfxT -= dt; G.vibT -= dt;
  if (G.mode === 'arrive') { simArrival(dt); return; }
  const playing = G.mode === 'play' || G.mode === 'menu';
  if (!playing && G.mode !== 'dying') return;
  const menu = G.mode === 'menu';
  G.speed = lerp(G.speed, speedAt(G.camX) * (menu ? 0.7 : 1), dt * 0.5);
  G.camX += G.speed * dt;
  if (G.mode === 'play') G.dist += G.speed * dt;
  spawnAhead(G.camX, V.W);
  updateLevel(dt, G.t, G.camX, V.W, G.speed, A.audio);
  if (G.bot) { botThink(dt, G.camX, V.W, G.speed); if (menu) F.targets[0].y = V.W > 100 ? clamp(F.targets[0].y, 20, 42) : clamp(F.targets[0].y, 78, 84); }
  else keyboardTick(dt);
  updateFlock(dt, G.t, G.camX, G.speed, V.W, cb);
  // hawks
  const li = Math.floor(G.camX / LEG_LEN), leg = LEGS[li % 5];
  if (leg.hawks && G.mode === 'play' && G.kind !== 'zen') {
    G.hawkT -= dt;
    if (G.hawkT <= 0 && HAWKS.length === 0 && (G.camX / LEG_LEN - li) > 0.06 && (G.camX / LEG_LEN - li) < 0.9) {
      spawnHawk(G.camX, V.W, G.rng); G.hawkT = lerp(13, 7, Math.min(1, difficulty(G.camX))) + G.rng() * 5;
      if (!S.seenHawk && !G.bot) { UI.hint('hawk', 'Hawks hunt stragglers — keep the flock tight', 4200); S.seenHawk = true; persist('seenHawk'); }
    }
  }
  updateHawks(dt, G.camX, G.speed, V.W, cb);
  // motes
  if (F.alive) {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const b of F.birds) if (b.alive) { if (b.x < x0) x0 = b.x; if (b.x > x1) x1 = b.x; if (b.y < y0) y0 = b.y; if (b.y > y1) y1 = b.y; }
    const reach = F.tr.reach;
    for (const m of LV.motes) {
      if (reach && m.alive && !(m.echo && !m.echo.awake)) { // moths: light drifts to the flock
        const dx = F.cx - m.x, dy = F.cy - m.y, d = Math.hypot(dx, dy); if (d < reach + F.radius && d > 1) { const v = 34 * dt / d; m.x += dx * v; m.y += dy * v; }
      }
      if (!m.alive || (m.echo && !m.echo.awake) || m.x < x0 - 3 || m.x > x1 + 3 || m.y < y0 - 3 || m.y > y1 + 3) continue;
      for (const b of F.birds) {
        if (!b.alive) continue; const dx = b.x - m.x, dy = b.y - m.y;
        if (dx * dx + dy * dy < 7.5) { collectMote(m); break; }
      }
    }
    // strays
    for (const s of LV.strays) {
      if (s.taken) { s.t += dt; continue; }
      if (s.x < x0 - 10 || s.x > x1 + 10) continue;
      for (const b of F.birds) {
        if (!b.alive) continue; const dx = b.x - s.x, dy = b.y - s.y;
        if (dx * dx + dy * dy < 90) {
          s.taken = true; s.t = 0; addBirds(s.n, s.x, s.y, G.rng, G.speed);
          if (G.mode === 'play') { G.strays += s.n; G.score += 25 * s.n; A.sChirp(Math.min(5, s.n)); popupWorld('+' + s.n + ' JOINED', s.x, s.y - 6, 'gold'); ring(s.x, s.y - 1, [255, 255, 255]); vibrate(10); }
          break;
        }
      }
    }
    // perfect thread through arches
    for (const o of LV.obs) {
      if (o.kind !== 'arch' || o.threaded === true || o.failed) continue;
      const lx = F.lead ? F.lead.x : F.cx;
      if (o.lost0 === undefined && lx > o.hole.x0 - 2) o.lost0 = F.lost;
      if (o.lost0 !== undefined && F.cx > o.hole.x1 + 7) {
        const inHole = F.cy > o.hole.y0 && F.cy < o.hole.y1;
        if (inHole && F.lost === o.lost0 && F.alive >= 3) {
          o.threaded = true; if (G.mode === 'play') { G.threads++; G.score += 200 * G.mult; A.sPerfect(); popupWorld('PERFECT THREAD  +' + 200 * G.mult, (o.hole.x0 + o.hole.x1) / 2, o.hole.y0 - 4, 'big gold'); vibrate(12); }
        } else o.failed = true;
      }
    }
    ringsTick(dt);
    lessons();
  }
  G.lamp = Math.max(0, G.lamp - dt * 0.05);
  // legs
  const legIdx = Math.floor(G.camX / LEG_LEN);
  if (legIdx > G.lastLegIdx) {
    const flown = (legIdx - 1) % 5, ls = legStarsFor(F.alive); G.lastLegIdx = legIdx;
    if (G.mode === 'play' && F.alive) { G.legsFlown++; if (!G.bot && G.kind !== 'zen' && ls > S.legStars[flown]) { S.legStars[flown] = ls; persist('legStars'); } }
    A.setLeg(legIdx);
    if (G.mode === 'play') {
      const L = LEGS[legIdx % 5];
      const way = LV.trees.find(q => q.leg === legIdx - 1); if (way && !way.great) way.lamps = ls;
      G.score += F.alive * 20;
      if (!G.bot && G.kind !== 'zen' && Math.min(4, legIdx) > S.legs) { S.legs = Math.min(4, legIdx); persist('legs'); }
      if (way && way.great && F.alive) { startArrival(way); return; }
      UI.banner(legIdx >= 5 ? '∞' : L.roman, L.name, G.kind === 'zen' ? F.alive + ' birds fly on' : ['the flock fades…', 'one lantern lit · ', 'two lanterns lit · ', 'three lanterns lit · '][ls] + F.alive + ' birds fly on'); A.sLeg();
    }
  }
  // death of the flock
  if (G.mode === 'play' && F.alive === 0) { G.mode = 'dying'; G.overT = 0; }
  if (G.mode === 'dying') { G.overT += dt; if (G.overT > 1.4) { if (G.bot) { G.autoRestart = 0; newRun({ leg: (Math.floor(G.camX / LEG_LEN) + 1) % 5, bot: true }); G.mode = 'play'; } else endRun(); } }
  updateFx(dt, G.speed * 0);
  G.flash = Math.max(0, G.flash - dt * 2.5); G.hurt = Math.max(0, G.hurt - dt * 1.6); G.shake = Math.max(0, G.shake - dt * 3);
  for (const b of LV.bolts) if (b.st === 2 && b.t < dt * 1.5) { G.flash = 0.9; G.shake = Math.max(G.shake, 0.6); }
  // lightning: first-time lesson, and a reward for every strike the flock slips past
  for (const b of LV.bolts) {
    if (b.st === 0 && b.lesson && !b.told && b.x - G.camX < V.W * 0.95) { b.told = true; if (G.mode === 'play' && !G.bot && S.seenBolt < 3) { UI.hint('bolt', 'Lightning strikes the mast — hold back or rush past it', 5200); S.seenBolt++; persist('seenBolt'); } }
    if (b.st <= 1) b.lost0 = F.lost;
    else if (b.st === 3 && !b.paid) { b.paid = true; if (G.mode === 'play' && F.lost === b.lost0) { G.score += 100; popupWorld('STORM DODGED  +100', b.x, 70, 'gold'); A.sDeter(); } }
  }
  // ribbon grows with multiplier
  F.ribbonLen = lerp(F.ribbonLen || 0, (G.mult - 1) * 5 + 4, dt * 2);
  // menu flock never dies
  if (menu && F.alive < 30) addBirds(4, G.camX + 40, 40, G.rng, G.speed);
}
// Linked rings: both must be crossed almost together, which only a split flock can do.
const RING_WINDOW = 0.75;
function ringsTick(dt) {
  for (const r of LV.rings) {
    if (r.done || r.x - G.camX > V.W * 0.8) continue;
    for (let k = 0; k < 2; k++) {
      if (r.hit[k] > 0) r.hit[k] -= dt;
      if (r.got[k]) continue;
      let n = 0; for (const b of F.birds) if (b.alive && Math.abs(b.x - r.x) < 2.5 && Math.abs(b.y - r.ys[k]) < r.r) n++;
      if (n >= Math.min(3, F.alive)) { r.got[k] = true; r.hit[k] = RING_WINDOW; if (G.mode === 'play') { sparks(r.x, r.ys[k], 8, 1); A.sRing(k); } }
    }
    if (r.got[0] && r.got[1] && r.hit[0] > 0 && r.hit[1] > 0) {
      r.done = 1;
      if (G.mode === 'play') {
        G.twins++; const pts = 400 * G.mult; G.score += pts; G.light += 5; G.streak += 8; addBirds(5, r.x, 47, G.rng, G.speed);
        popupWorld('TWIN RINGS  +' + pts, r.x, 47, 'big gold'); A.sPerfect(); vibrate(20); for (const y of r.ys) ring(r.x, y, null);
      }
    } else if (F.cx > r.x + 14) { r.done = 2; if (G.mode === 'play' && (r.got[0] || r.got[1])) { G.score += 40; popupWorld('ONE RING  +40', r.x + 14, r.got[0] ? r.ys[0] : r.ys[1], ''); } }
  }
}
function lessons() {
  if (G.mode !== 'play' || G.bot || G.t < 5) return;
  for (const r of LV.rings) { const d = r.x - G.camX; if (d < V.W * 1.15 && d > V.W * 0.6) tell('split', 'split', 'Two fingers split the flock — cross both rings'); }
  for (const a of LV.air) { const d = a.x0 - G.camX; if (d < V.W * 0.95 && d > V.W * 0.3) { if (a.kind === 'thermal') tell('thermal', 'air', 'Warm air lifts the flock'); else if (a.kind === 'gust') tell('gust', 'air', 'Storm wind pushes the flock — lean against it'); else tell('wash', 'air', 'The sails push the air behind them'); } }
  for (const m of LV.motes) if (m.call) { const d = m.x - G.camX; if (d < V.W * 0.9 && d > V.W * 0.4) { tell('echo', 'note', 'Catch the first lights and the canyon answers'); break; } }
  if (P.moon > 0.9) tell('dark', 'note', 'Every light you catch keeps the dark away');
}
function collectMote(m) {
  m.alive = false;
  if (G.mode !== 'play') { sparks(m.x, m.y, 3, 0.6); return; }
  const worth = m.echo ? 2 : 1;
  if (m.call && ++m.call.got === m.call.need) { m.call.awake = true; G.echoes++; A.sEcho(); popupWorld('ECHO ×2', m.call.x, m.call.y - 9, 'gold'); ring(m.call.x, m.call.y, null); }
  G.lamp = Math.min(1, G.lamp + 0.07);
  G.light += worth; G.streak++; const nm = 1 + Math.min(4, Math.floor(G.streak / 8));
  if (nm > G.mult) { popupWorld('×' + nm, m.x, m.y - 5, 'big gold'); }
  G.mult = nm; G.score += 10 * G.mult * worth;
  sparks(m.x, m.y, 5, 1); A.sMote(m.y);
}

// ---------------- input ----------------
const ptrs = new Map(); // id -> {x,y,g}
const touchEl = document.getElementById('touch');
const SENS = 1.25;
function unitPerPx() { return 100 / innerHeight; }
touchEl.addEventListener('pointerdown', e => {
  e.preventDefault(); firstGesture();
  if (G.mode !== 'play') return;
  touchEl.setPointerCapture?.(e.pointerId);
  const g = ptrs.size === 0 ? 0 : 1;
  if (g === 1 && [...ptrs.values()].some(p => p.g === 1)) return; // max two
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY, g });
  if (g === 1) { let first = null; for (const q of ptrs.values()) if (q.g === 0) first = q; startSplit(first && e.clientY < first.y ? -1 : 1); A.sSplit(); vibrate(8); }
  G.touching = true; UI.hideHint();
});
touchEl.addEventListener('pointermove', e => {
  const p = ptrs.get(e.pointerId); if (!p || G.mode !== 'play' || G.bot) return;
  const k = unitPerPx() * SENS; const T = F.targets[F.split ? p.g : 0];
  T.x += (e.clientX - p.x) * k; T.y += (e.clientY - p.y) * k;
  T.x = clamp(T.x, 18, V.W * 0.62); T.y = clamp(T.y, 6, 92);
  p.x = e.clientX; p.y = e.clientY;
});
function ptrUp(e) {
  const p = ptrs.get(e.pointerId); if (!p) return; ptrs.delete(e.pointerId);
  if (F.split) {
    if (p.g === 1) endSplit(0);
    else { endSplit(1); for (const q of ptrs.values()) q.g = 0; }
  }
  G.touching = ptrs.size > 0;
}
touchEl.addEventListener('pointerup', ptrUp); touchEl.addEventListener('pointercancel', ptrUp);
// keyboard
const keys = new Set();
addEventListener('keydown', e => {
  keys.add(e.code); firstGesture();
  if (e.code === 'Escape' || e.code === 'KeyP') { if (G.mode === 'play') pause(); else if (G.mode === 'paused') resume(); }
  if ((e.code === 'Enter') && G.mode === 'menu') startPlay(startOf(S.mode), S.mode);
  if (e.code === 'Space' && G.mode === 'play' && !F.split) { startSplit(); A.sSplit(); }
});
addEventListener('keyup', e => { keys.delete(e.code); if (e.code === 'Space' && F.split && ptrs.size < 2) endSplit(0); });
function keyboardTick(dt) {
  if (G.mode !== 'play') return;
  let dx = 0, dy = 0;
  if (keys.has('ArrowUp') || keys.has('KeyW')) dy -= 1; if (keys.has('ArrowDown') || keys.has('KeyS')) dy += 1;
  if (keys.has('ArrowLeft') || keys.has('KeyA')) dx -= 1; if (keys.has('ArrowRight') || keys.has('KeyD')) dx += 1;
  if (!dx && !dy && !keys.has('Space')) return;
  const T0 = F.targets[0]; T0.x += dx * 70 * dt; T0.y += dy * 70 * dt;
  if (F.split && keys.has('Space')) { const T1 = F.targets[1]; T1.x = T0.x; T1.y = T0.y + 26; T0.y = clamp(T0.y, 6, 66); }
}
function firstGesture() {
  if (!userGesture) { userGesture = true; A.initAudio(); A.setMuted(!S.sound); A.setMusic(S.music); }
  A.startAudio();
}

// ---------------- menus ----------------
function pause() { if (G.mode !== 'play' && G.mode !== 'arrive') return; G.was = G.mode; G.mode = 'paused'; UI.$('pauseTitle').textContent = 'PAUSED'; UI.$('btnResume').classList.remove('hidden'); UI.$('btnQuit').classList.remove('hidden'); UI.refreshToggles(); UI.show('pause', true); A.suspendAudio(); }
function resume() { if (G.mode !== 'paused') return; G.mode = G.was || 'play'; UI.show('pause', false); A.resumeAudio(); ptrs.clear(); endSplit(0); G.touching = false; }
function settingsFromMenu() { G.settingsFromMenu = true; UI.$('pauseTitle').textContent = 'SETTINGS'; UI.$('btnResume').classList.add('hidden'); UI.$('btnQuit').classList.add('hidden'); UI.refreshToggles(); UI.show('pause', true); }
const tap = (id, fn) => UI.$(id).addEventListener('click', e => { firstGesture(); A.sUI(); fn(e); });
tap('btnPlay', () => fade(() => startPlay(startOf(S.mode), S.mode)));
tap('btnPause', pause);
tap('btnResume', resume);
const closePanel = () => { if (G.mode === 'paused') resume(); else { UI.show('pause', false); G.settingsFromMenu = false; } };
tap('btnPauseClose', closePanel);
tap('btnQuit', () => { UI.show('pause', false); fade(toMenu); });
tap('btnAgain', () => fade(() => startPlay(startOf(S.mode), S.mode)));
tap('btnMenu2', () => fade(toMenu));
tap('btnHome', () => goHome());
tap('btnRest', () => { if (G.mode !== 'arrive') return; UI.show('arrive', false); endRun(); });
tap('btnFlyOn', flyOn);
function refreshMode() {
  const daily = S.daily && S.daily.d === TODAY ? S.daily.best : 0;
  UI.modes(S.mode, { day: todayName(), best: S.mode === 'daily' ? daily : S.best, home: S.home });
}
for (const m of ['journey', 'zen', 'daily']) tap('m_' + m, () => { if (S.mode === m) return; const was = startOf(S.mode); S.mode = m; persist('mode'); refreshMode(); if (startOf(m) !== was) toMenuKeep(); });
tap('btnSettings', settingsFromMenu);
tap('btnSpecies', () => { UI.refreshSpecies(); UI.show('species', true); });
tap('btnSpeciesBack', () => UI.show('species', false));
UI.$('pause').addEventListener('click', e => { if (e.target.id === 'pause' && G.mode === 'menu') closePanel(); });
tap('tSound', () => { S.sound = !S.sound; A.setMuted(!S.sound); persist('sound'); UI.refreshToggles(); });
tap('tMusic', () => { S.music = !S.music; A.setMusic(S.music); persist('music'); UI.refreshToggles(); });
tap('tHaptics', () => { S.haptics = !S.haptics; persist('haptics'); UI.refreshToggles(); });
tap('tQuality', () => { S.quality = S.quality ? 0 : 1; V.quality = S.quality; V.res = 1; persist('quality'); resize(); UI.refreshToggles(); });
UI.buildLegCards(i => { if (S.mode === 'daily') return; if (i > S.legs) { UI.popup('Reach ' + LEGS[i].name + ' to start here', 0.75, 0.62); return; } S.startLeg = i; persist('startLeg'); UI.refreshLegCards(); A.sUI(); toMenuKeep(); });
UI.buildSpecies(i => { if (!S.owned.includes(i)) return; S.species = i; persist('species'); setSpecies(i); setTraits(i); UI.refreshSpecies(); A.sUI(); if (G.mode === 'menu') toMenuKeep(); });
UI.buildRibbons(i => { if (skyStars() < RIBBONS[i].need) return; S.ribbon = i; persist('ribbon'); setRibbon(RIBBONS[i].col); UI.refreshSpecies(); A.sUI(); });
function toMenuKeep() { newRun({ leg: startOf(S.mode), bot: true, invuln: true, birds: 46 }); }
function fade(fn) { const f = UI.$('fade'); f.classList.add('on'); setTimeout(() => { fn(); f.classList.remove('on'); }, 360); }

onBack(() => {
  if (G.mode === 'play' || G.mode === 'arrive') { pause(); return true; }
  if (G.mode === 'paused') { resume(); return true; }
  if (!UI.$('species').classList.contains('hidden')) { UI.show('species', false); return true; }
  if (!UI.$('pause').classList.contains('hidden')) { UI.show('pause', false); return true; }
  if (G.mode === 'over') { fade(toMenu); return true; }
  return false;
});
onPauseResume(() => { if (G.mode === 'play' || G.mode === 'arrive') pause(); A.suspendAudio(); G.bg = true; }, () => { G.bg = false; if (G.mode !== 'paused') A.resumeAudio(); });
addEventListener('resize', () => resize());

// ---------------- loop ----------------
let last = performance.now(), fpsAcc = 0, fpsN = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const raw = Math.max(0, (now - last) / 1000); last = now;
  fpsAcc += raw; fpsN++; if (fpsAcc > 0.5) { window.__fps = Math.round(fpsN / fpsAcc); fpsAcc = 0; fpsN = 0; }
  if (G.bg) return;
  if (!Q.fixed && !Q.autoplay && (G.mode === 'play' || G.mode === 'menu')) adaptResolution(raw);
  const dt = Q.fixed ? 1 / 60 : Math.min(raw, 1 / 30);
  if (G.mode !== 'paused' && G.mode !== 'over') sim(dt);
  else if (G.mode === 'over') { G.t += dt * 0.3; V.t = G.t; }
  // camera + shake
  V.camX = frameX(); V.speed = G.speed;
  const sh = G.shake * G.shake * 0.8; V.shakeX = (Math.random() - 0.5) * sh; V.shakeY = (Math.random() - 0.5) * sh;
  updatePalette(G.camX + V.W * 0.25, G.flash);
  const t0 = performance.now(); drawFrame(P, G); window.__drawMs = Math.round(performance.now() - t0);
  if (G.mode === 'play' || G.mode === 'dying') UI.hud(G, F, P);
  A.tickAudio(dt, G.speed, G.mode === 'play' || (G.mode === 'arrive' && G.landed < F.alive), F.alive, -F.anchors[0].vy);
}

// ---------------- boot ----------------
V.quality = S.quality; setSpecies(S.species); setTraits(S.species); setRibbon(RIBBONS[S.ribbon].col);
initRender(document.getElementById('cv'));
await document.fonts.ready.catch(() => {});
if (Q.autoplay) {
  const leg = Q.leg !== null ? Q.leg : (Q.seed !== null ? Q.seed % 5 : 1);
  newRun({ leg, bot: true, birds: 44 + leg * 4 }); G.mode = 'play';
  UI.show('hud', true);
} else if (Q.scene === 'play') { startPlay(Q.leg !== null ? Q.leg : S.startLeg, params.get('mode') || 'journey'); }
else if (Q.scene === 'over') {
  newRun({ leg: Q.leg !== null ? Q.leg : 1, bot: true, birds: 40 }); G.mode = 'play'; G.testScene = true;
  for (let t = 0; t < 30; t += 1 / 30) sim(1 / 30);
  G.score += 1800; G.light += 64; G.strays += 17; G.deterred += 1;
  endRun();
} else { toMenu(); }
if (Q.warp > 0) { const st = 1 / 30; for (let t = 0; t < Q.warp; t += st) sim(st); }
G.step = sim;
requestAnimationFrame(frame);
