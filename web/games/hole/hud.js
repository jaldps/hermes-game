// DOM HUD: hole labels, score popups, leaderboard, timer, combo, banners, results, skins.
import * as THREE from 'three';
import { SKINS, levelRadius } from './config.js';
import { store } from './store.js';

const $ = id => document.getElementById(id);
const _v = new THREE.Vector3();
const labels = new Map();
const pops = [];
let W = window.innerWidth, H = window.innerHeight;
export function hudResize() { W = window.innerWidth; H = window.innerHeight; }

const scr = { x: 0, y: 0, ok: true };
export function project(x, y, z, cam) {   // result in scr
  _v.set(x, y, z).project(cam);
  scr.x = (_v.x * 0.5 + 0.5) * W; scr.y = (-_v.y * 0.5 + 0.5) * H; scr.ok = _v.z < 1;
}

export function clearLabels() { for (const [, el] of labels) el.remove(); labels.clear(); }
export function updateLabels(holes, cam, leader, me, ratio = 1.22) {
  for (const h of holes) {
    let el = labels.get(h);
    if (!el) {
      el = document.createElement('div'); el.className = 'hl' + (h.isPlayer ? ' me' : '');
      el.innerHTML = `<div class="crown"></div><div class="lv"></div><div class="nm"></div>`;
      el.querySelector('.nm').textContent = h.name; $('labels').appendChild(el); labels.set(h, el);
      el._lv = el.querySelector('.lv'); el._lvv = -1;
    }
    el.style.setProperty('--c', h.color);
    if (!h.alive) { el.style.display = 'none'; continue; }
    project(h.x, 0.2, h.z - h.r * 1.3, cam); const sx = scr.x, sy = scr.y, vis = scr.ok;
    if (!vis || sx < -60 || sx > W + 60 || sy < (h.isPlayer ? -40 : 120) || sy > H - 60) { el.style.display = 'none'; continue; }
    el.style.display = '';
    el.style.transform = `translate3d(${sx.toFixed(1)}px,${(sy - 6).toFixed(1)}px,0) translate(-50%,-100%)`;
    if (el._lvv !== h.level) { el._lvv = h.level; el._lv.textContent = 'LV ' + h.level; }
    el.classList.toggle('lead', h === leader);
    if (me && h !== me) { const t = h.r > me.r * ratio ? 1 : me.r > h.r * ratio ? 2 : 0; if (t !== el._threat) { el._threat = t; el.classList.toggle('danger', t === 1); el.classList.toggle('prey', t === 2); } }   // red: can swallow you, green: you can swallow it
  }
}

export function popup(text, x, y, z, cam, cls = '') {
  project(x, y, z, cam); const sx = Math.max(54, Math.min(W - 54, scr.x)), sy = scr.y;
  let p = pops.find(q => !q.alive);
  if (!p) { if (pops.length > 40) return; const el = document.createElement('div'); el.className = 'pp'; $('popups').appendChild(el); p = { el, alive: false }; pops.push(p); }
  p.alive = true; p.t = 0; p.x = sx + (Math.random() - 0.5) * 30; p.y = sy; p.el.textContent = text; p.el.className = 'pp ' + cls; p.el.style.display = ''; p.el.style.opacity = '0';   // updatePopups places and shows it: never a frame in the corner
}
export function updatePopups(dt) {
  const top = innerWidth < innerHeight ? 272 : 110;   // never over the combo, the chips or the leaderboard
  for (const p of pops) {
    if (!p.alive) continue;
    p.t += dt; const t = p.t / 0.95;
    if (t >= 1) { p.alive = false; p.el.style.display = 'none'; continue; }
    const s = t < 0.15 ? 0.5 + t / 0.15 * 0.7 : (t < 0.3 ? 1.2 - (t - 0.15) / 0.15 * 0.2 : 1);
    p.el.style.transform = `translate3d(${p.x.toFixed(1)}px,${Math.max(top, p.y - t * 70).toFixed(1)}px,0) translate(-50%,-50%) scale(${s.toFixed(3)})`;
    p.el.style.opacity = t > 0.7 ? (1 - (t - 0.7) / 0.3).toFixed(2) : '1';
  }
}
export function clearPopups() { for (const p of pops) { p.alive = false; p.el.style.display = 'none'; } }

let timeV = -1;
export function setTimer(sec) {
  const s = Math.max(0, Math.ceil(sec)); const m = Math.floor(s / 60), r = s % 60;
  if (s === timeV) return; timeV = s;
  $('timeTxt').textContent = `${m}:${r < 10 ? '0' : ''}${r}`;
  $('timer').classList.toggle('low', s <= 10);
}
export function setObjective(mode, objectsLeft, survivors) {
  const el = $('objective');
  const html = mode === 'bite' ? `<b>LAST BITE</b><span>${objectsLeft === 1 ? 'Last building!' : `${objectsLeft} buildings left`}</span>` : mode === 'standing' ? `<b>LAST HOLE</b><span>${survivors} still standing</span>` : '<b>CLASSIC</b><span>Highest score wins</span>';
  if (el.dataset.objective !== html) { el.dataset.objective = html; el.innerHTML = html; }
}
let boardKey = '';
export function updateBoard(holes, player, mode = 'classic', winner = null) {
  const sorted = [...holes].sort((a, b) => {
    if (mode === 'standing' && a.alive !== b.alive) return a.alive ? -1 : 1;
    if (mode === 'bite' && winner && a === winner) return -1;
    if (mode === 'bite' && winner && b === winner) return 1;
    return b.score - a.score;
  });
  const rows = []; const top = sorted.slice(0, 5); const pi = sorted.indexOf(player);
  const row = (h, i) => `<div class="r${h === player ? ' me' : ''}"><span class="n">${i + 1}</span><span class="d" style="background:${h.color}"></span><span class="nm">${h.name}</span><span class="sc">${fmt(h.score)}</span></div>`;
  top.forEach((h, i) => rows.push(row(h, i)));
  if (player && pi >= 5) { rows.push('<div class="sep"></div>'); rows.push(row(player, pi)); }
  const html = rows.join('');
  if (html !== boardKey) { $('board').innerHTML = html; boardKey = html; }
  return sorted;
}
export function fmt(n) { return n >= 10000 ? (n / 1000).toFixed(1) + 'k' : String(n); }
let lastScore = -1;
export function setScore(n) { if (n === lastScore) return; lastScore = n; const el = $('scoreTxt'); el.textContent = fmt(n); el.style.transform = 'scale(1.18)'; clearTimeout(el._t); el._t = setTimeout(() => el.style.transform = '', 90); }
let sizeV = -1;
export function setSize(level, prog) { const v = level * 200 + Math.round(prog * 100); if (v === sizeV) return; sizeV = v; $('lvlTxt').textContent = level; $('sizeArc').style.strokeDashoffset = (113.1 * (1 - prog)).toFixed(1); }

let boostV = -1;
/** k: share of the speed boost left (0 = hidden). */
export function setBoost(k) {
  const v = Math.ceil(k * 50); if (v === boostV) return;
  if ((v > 0) !== (boostV > 0)) $('boost').classList.toggle('on', v > 0);
  boostV = v; $('boostBar').style.transform = `scaleX(${v / 50})`;
}
const COMBO = [[60, 'UNSTOPPABLE'], [35, 'MONSTER'], [20, 'MEGA'], [10, 'SUPER'], [5, 'TASTY']];
let comboT = 0, comboV = -1;
export function showCombo(n) {
  comboT = 0.9; if (n === comboV) return; comboV = n;
  const el = $('combo'); el.innerHTML = `${COMBO.find(c => n >= c[0])[1]} <b>x${n}</b>`; el.classList.add('on');
}
export function tickCombo(dt) { if (comboT > 0) { comboT -= dt; if (comboT <= 0) { const el = $('combo'); el.classList.remove('on'); } } }
export function banner(text, color = '#fff') {
  const el = $('banner'); el.textContent = text; el.style.color = color; el.style.fontSize = Math.max(22, Math.min(46, (W - 28) / (text.length * 0.56))) + 'px'; el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
}
export function feed(html) {
  const f = $('feed'); const d = document.createElement('div'); d.className = 'f'; d.innerHTML = html; f.appendChild(d);
  while (f.children.length > 3) f.firstChild.remove();
  setTimeout(() => d.remove(), 3200);
}
// ---- the tide: countdown chip, water on the glass, arrow
let tideV = '';
export function setTide(warn, next, danger = false) {
  const v = next < 0 && warn <= 0 ? '' : warn > 0 ? `${danger ? 'GET INLAND' : 'TIDE RISING'} <b>${Math.ceil(warn)}</b>` : next === 0 ? 'HIGH WATER' : `TIDE IN <b>${Math.ceil(next)}</b>`, k = v + danger + (warn > 0);
  if (k === tideV) return; tideV = k;
  const el = $('tide'); el.classList.toggle('hidden', !v); el.classList.toggle('rise', warn > 0 || next === 0); el.classList.toggle('danger', danger && (warn > 0 || next === 0)); if (v) $('tideTxt').innerHTML = v;
}
let wetV = '';
export function setWet(wet, drown) {
  const s = wet <= 0 ? '' : drown ? `SWEPT AWAY IN ${Math.max(1, Math.ceil(drown - wet))}` : 'THE WATER MAKES YOU SMALLER', k = s;
  if (k === wetV) return; wetV = k; $('wet').classList.toggle('on', !!s); if (s) $('wetTxt').textContent = s;
}
let aimT = '', aimC = '';
export function setAim(aim, p, cam) {
  const el = $('aim'); if (!aim.on) { if (aimT) { aimT = ''; el.classList.add('hidden'); } return; }
  const key = aim.text + aim.cls; if (key !== aimT) { aimT = key; el.classList.remove('hidden'); $('aimTxt').textContent = aim.text; if (aim.cls !== aimC) { aimC = aim.cls; el.className = aim.cls; } }
  project(p.x, 0, p.z, cam); const hx = scr.x, hy = scr.y;
  project(aim.x, aim.y, aim.z, cam); let x = scr.x, y = scr.y - 16, a = 0;
  const dx = aim.x - p.x, dz = aim.z - p.z, d = Math.hypot(dx, dz) || 1;
  if (aim.cls === 'tide' || !scr.ok || x < 56 || x > W - 56 || y < 250 || y > H - 120) {   // off screen: on a circle around the hole
    const rad = Math.min(W * 0.5 - 46, W * 0.3 + 20); x = hx + dx / d * rad; y = hy + dz / d * rad * 0.9; a = Math.atan2(dx, -dz) + Math.PI;
  }
  el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`; $('aimArrow').style.transform = `rotate(${(a * 57.2958).toFixed(0)}deg)`;
}
/** You are gone: for a moment, or for good in Last Hole Standing. */
export function showOut(byHtml, final, on) {
  $('respawnBy').innerHTML = byHtml; const el = $('respawn'); el.querySelector('.t1').textContent = final ? 'ELIMINATED' : 'SWALLOWED!'; el.querySelector('.t3').textContent = final ? '' : 'Respawning…'; show('respawn', on);
}

// ---- menu: player level, league, jobs
export function setProfile(pl, need, lg, pts) {
  $('plLv').textContent = pl.lv; $('plBar').style.width = Math.min(100, pl.xp / need * 100) + '%';
  const el = $('league'); el.style.setProperty('--c', lg.color); el.innerHTML = `${lg.name} LEAGUE <i>${[0, 1, 2, 3, 4, 5].map(k => `<u class="${k < pts ? 'on' : ''}"></u>`).join('')}</i>`;
}
export function renderJobs(list) {
  $('jobList').innerHTML = list.map(j => `<div class="job${j.done ? ' done' : ''}"><div class="jt">${j.text}</div><div class="jb"><i style="width:${Math.min(100, j.have / j.n * 100)}%"></i><span>${j.done ? 'DONE' : `${j.have}/${j.n}`}</span></div><div class="jp"><span class="coin"></span>${j.pay}</div></div>`).join('');
  const n = list.filter(j => !j.done).length; $('jobsDot').textContent = n || ''; $('jobsDot').classList.toggle('hidden', !n);
}

export function countPop(text) { const el = $('count'); el.textContent = text; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }

export function show(id, on = true) { $(id).classList.toggle('hidden', !on); }
export function setCoins() { for (const el of document.querySelectorAll('.coinTxt')) el.textContent = store.coins; }

// ---------- skins ----------
export function skinPreviewCSS(s) {
  switch (s.style) {
    case 1: return `conic-gradient(${s.a},${s.b},${s.a},${s.b},${s.a})`;
    case 2: return `repeating-conic-gradient(${s.a} 0 18deg,${s.b} 18deg 36deg)`;
    case 3: return `repeating-conic-gradient(${s.a} 0 15deg,${s.b} 15deg 30deg)`;
    case 4: return `radial-gradient(circle at 30% 30%,#fff 0 2px,transparent 3px),radial-gradient(circle at 70% 75%,#fff 0 2px,transparent 3px),conic-gradient(${s.a},${s.b},${s.a})`;
    case 5: return `conic-gradient(${s.a},${s.b},${s.a},${s.b},${s.a},${s.b},${s.a})`;
    case 6: return `conic-gradient(${s.a},${s.b},${s.a},${s.b},${s.a})`;
    case 7: return `conic-gradient(#ff3d6e,#ffd23f,#3ddc84,#3dd6ff,#8b6bff,#ff3d6e)`;
    default: return `radial-gradient(circle,${s.b},${s.a} 70%)`;
  }
}
export function renderSkins(onPick) {
  const g = $('skinGrid'); g.innerHTML = '';
  const owned = store.owned, cur = store.skin;
  for (const s of SKINS) {
    const own = owned.includes(s.id);
    const afford = store.coins >= s.price;
    const d = document.createElement('div'); d.className = 'sk' + (s.id === cur ? ' sel' : '') + (own ? '' : afford ? ' afford' : ' locked');
    d.innerHTML = `<div class="pv" style="background:${skinPreviewCSS(s)}"></div><div class="nm">${s.name}</div>` +
      (s.id === cur ? `<div class="eq">EQUIPPED</div>` : own ? `<div class="eq" style="background:#8fd0ff">EQUIP</div>` : `<div class="pr"><span class="coin"></span>${s.price}</div>`);
    d.onclick = () => onPick(s, d);
    g.appendChild(d);
  }
}

// ---------- results ----------
let resultCoinTimer = null;
export function resetResults() { if (resultCoinTimer) clearInterval(resultCoinTimer); resultCoinTimer = null; }
export function showResults(sorted, player, pay, onDone, info = {}) {
  const coins = pay.total;
  const rank = sorted.indexOf(player) + 1;
  $('over').querySelector('.rhead').textContent = info.reason === 'last-bite' ? 'LAST BITE!' : info.reason === 'last-standing' ? 'LAST HOLE STANDING!' : info.reason === 'eliminated' ? 'ELIMINATED' : info.reason === 'empty' ? 'NO SURVIVORS' : info.reason === 'timeout' && info.title === 'Last Bite' ? 'TIME OUT: SCORE RESULT' : `${info.title || 'ROUND'} OVER`;
  $('rankTxt').textContent = '#' + rank;
  $('rankSub').textContent = info.reason === 'last-bite' && info.winner === player ? 'YOU ATE THE LAST BUILDING!' : info.reason === 'last-standing' && player.alive ? 'LAST ONE ALIVE!' : info.reason === 'empty' ? 'SCORE DECIDES' : rank === 1 ? 'CHAMPION!' : info.reason === 'timeout' && info.title === 'Last Bite' ? 'SCORE DECIDES THE RESULT' : rank <= 3 ? 'PODIUM!' : rank <= 5 ? 'NICE ROUND!' : 'KEEP GROWING!';
  document.querySelector('.rank .crown').style.display = rank === 1 ? '' : 'none';
  const stars = rank === 1 ? 3 : rank <= 3 ? 2 : 1;
  for (let i = 1; i <= 3; i++) { const el = $('st' + i); el.classList.remove('on'); setTimeout(() => { if (i <= stars) el.classList.add('on'); }, 350 + i * 220); }
  $('standings').innerHTML = sorted.slice(0, 5).concat(rank > 5 ? [player] : []).map((h) => {
    const i = sorted.indexOf(h);
    return `<div class="r${h === player ? ' me' : ''}"><span class="n">${i + 1}</span><span class="d" style="background:${h.color}"></span><span class="nm">${h.name}</span><span class="sc">${h.score}</span></div>`;
  }).join('');
  $('rsScore').textContent = player.score; $('rsEaten').textContent = player.eaten; $('rsHoles').textContent = player.holesEaten; $('rsSize').textContent = player.maxLevel;
  // coin count-up
  const el = $('rsCoins'); let c = 0; const step = Math.max(1, Math.ceil(coins / 30));
  resetResults(); el.textContent = '0';
  resultCoinTimer = setInterval(() => { c = Math.min(coins, c + step); el.textContent = c; onDone && onDone(c === coins); if (c >= coins) { clearInterval(resultCoinTimer); resultCoinTimer = null; } }, 40);
  // league, level, jobs, next skin
  const lg = pay.league, rows = [];
  if (lg) {
    const L = info.leagues[lg.to], moved = lg.to > lg.from ? 'Promoted to ' : lg.to < lg.from ? 'Back to ' : '';
    rows.push(`<div class="lg" style="--c:${L.color}"><b>${moved}${L.name} LEAGUE</b><i>${[0, 1, 2, 3, 4, 5].map(k => `<u class="${k < lg.pts ? 'on' : ''}"></u>`).join('')}</i><em>${lg.gain > 0 ? '+' : ''}${lg.gain}</em></div>`);
  }
  for (const j of pay.jobs) rows.push(`<div class="ok">Job done: ${j.text} <b>+${j.pay}</b></div>`);
  if (pay.ups) rows.push(`<div class="ok">Player level ${store.player.lv}! <b>+${coins - pay.coins - pay.jobs.reduce((a, j) => a + j.pay, 0)}</b></div>`);
  const owned = store.owned, next = SKINS.find(s => !owned.includes(s.id)), have = store.coins;
  if (next && rows.length < 3) rows.push(have >= next.price ? `<div class="ok">${next.name} skin is ready in SKINS!</div>` : `<div class="nx">Next skin: <b>${next.name}</b> ${have}/${next.price}<div class="bar"><i style="width:${have / next.price * 100}%"></i></div></div>`);
  $('nextSkin').innerHTML = rows.join('');
  return rank;
}
