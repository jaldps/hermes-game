// DOM interface: race HUD and touch controls, menu (race / rider / bike / upgrades), pause and results.
import { UPGRADES, UP_COST, UP_MAX, POS_NAMES } from './config.js';
const P = (d, f = 'currentColor', x = '') => `<svg viewBox="0 0 24 24"><path d="${d}" fill="${f}" ${x}/></svg>`;
export const ICON = {
  coin: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#d9860b"/><circle cx="12" cy="11.200" r="9.400" fill="#ffc933"/><path d="M5.500 15.500l4.200-7 2.800 4 1.700-2.300 4.300 5.300z" fill="#d9860b"/></svg>',
  pause: P('M6 4h4v16H6zM14 4h4v16h-4z'), gear: P('M10 2h4l.6 2.800 1.900.8L19 4l2.600 2.800-1.500 2.400.8 1.900 2.600.9-2.600.9-.8 1.900 1.500 2.400L19 20l-2.500-1.600-1.900.8L14 22h-4l-.6-2.800-1.900-.8L5 20l-2.600-2.800 1.500-2.400-.8-1.900L.5 12l2.600-.9.800-1.900L2.400 6.800 5 4l2.500 1.600 1.900-.8zM12 8.500a3.500 3.500 0 100 7 3.500 3.500 0 000-7z', 'currentColor', 'fill-rule="evenodd"'),
  home: P('M12 2.500L1.500 12H5v9h5v-6h4v6h5v-9h3.500z'), left: P('M16 3L6 12l10 9z'), right: P('M8 3l10 9-10 9z'), lock: P('M6 10V7a6 6 0 0112 0v3h2v12H4V10zM9 10h6V7a3 3 0 00-6 0z', 'currentColor', 'fill-rule="evenodd"'),
  star: P('M12 1.500l3.200 6.800 7.300 1-5.300 5.200 1.300 7.400L12 18.300l-6.500 3.600 1.300-7.400L1.500 9.300l7.300-1z'), bolt: P('M14 1L4 14h6l-2 9L20 9h-7z'), jump: P('M12 2l9 10h-5.500v5h-7v-5H3zM5 19.500h14v2.500H5z'), heart: P('M12 21.500C4 15.500 1.500 12 1.500 8A5.500 5.500 0 0112 5.500 5.500 5.500 0 0122.500 8c0 4-2.500 7.500-10.500 13.500z'),
  brake: P('M7.500 1.500h9l6 6v9l-6 6h-9l-6-6v-9zM6 10.500v3h12v-3z', 'currentColor', 'fill-rule="evenodd"'),
  turn: '<svg viewBox="0 0 48 48"><path d="M15 43V25q0-9 9-9h6" fill="none" stroke="currentColor" stroke-width="8.500" stroke-linecap="square"/><path d="M28 4l17 12-17 12z" fill="currentColor"/></svg>',
  hand: '<svg viewBox="0 0 24 24"><path d="M9 11V4a2 2 0 014 0v6l5.500 1.500c1.500.5 2 1.500 1.800 3L19.500 20c-.3 1.500-1 2-2.500 2h-5c-1 0-2-.5-2.500-1.300L5 15c-1-1.500 1-3 2.300-1.900z" fill="#fff" stroke="#101a2c" stroke-width="1.500" stroke-linejoin="round"/></svg>',
};
const fmt = (n) => Math.floor(n).toLocaleString('en-US');
export const clock = (t) => { t = Math.floor(t * 100 + 0.5) / 100; const m = Math.floor(t / 60); return m + ':' + (t - m * 60).toFixed(2).padStart(5, '0'); };
const root = document.getElementById('ui'), $ = (s) => root.querySelector(s);
const last = {}; const set = (id, v) => { if (last[id] !== v) { last[id] = v; $('#' + id).textContent = v; } };
const css = (id, p, v) => { const k = id + p; if (last[k] !== v) { last[k] = v; $('#' + id).style.setProperty(p, v); } };
const stars = (n, cls = '') => `<span class="stars ${cls}">${[1, 2, 3].map((i) => `<i class="${i <= n ? 'on' : ''}">${ICON.star}</i>`).join('')}</span>`;
let act = () => {};
export function initUI(handler) {
  act = handler;
  root.innerHTML = `<div class="vig" id="vig"></div><div id="hud">
  <div class="top"><button class="ib" data-a="pause" aria-label="Pause">${ICON.pause}</button><div class="spd"><b id="speed">0</b><small>km/h</small></div><div class="place"><b id="place">1</b><small id="of">/5</small></div></div>
  <div class="row"><div class="bars"><div class="bar hp">${ICON.heart}<i><u id="hp"></u></i></div><div class="bar pw">${ICON.bolt}<i><u id="pw"></u><s></s></i></div></div><div class="time" id="time">0:00.00</div></div>
  <canvas id="map" width="200" height="200"></canvas>
  <div class="turn" id="turn">${ICON.turn}</div><div class="pop" id="pop"></div><div class="big" id="count"></div><div class="hint" id="hint"></div>
  <div class="pad" id="pad"><i id="knob"></i></div>
  <button class="cb brake" id="bBrake">${ICON.brake}<span>Brake</span></button><button class="cb boost" id="bBoost">${ICON.bolt}<span>Boost</span></button><button class="cb jump" id="bJump">${ICON.jump}<span id="jl">Jump</span></button></div>
  <div class="scr" id="menu"></div><div class="scr dim" id="pause"></div><div class="scr dim" id="over"></div><div class="veil" id="veil"><b>Ridgeline</b><small>Building the trail…</small></div>`;
  root.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b) act(b.dataset.a, b.dataset.v); });
}
export const el = (id) => $('#' + id);
export function show(n) { for (const k of ['menu', 'pause', 'over']) $('#' + k).classList.toggle('on', k === n); }
export function hud(on) { $('#hud').classList.toggle('on', on); if (!on) { hint(null); turn(0); $('#vig').style.opacity = 0; } }
export function veil(on) { $('#veil').classList.toggle('on', on); }
export function hudUpdate(race) {
  const p = race.player; set('speed', String(Math.round(p.speedKmh))); set('place', String(race.place)); set('time', clock(race.time));
  css('hp', 'width', Math.round(p.hp) + '%'); css('hp', 'background', p.hp > 50 ? '#3fdc7a' : p.hp > 25 ? '#ffc933' : '#ff4a3d'); css('pw', 'width', Math.round(p.power * 20) + '%');
  $('#bBoost').classList.toggle('ready', p.power >= 1); set('jl', p.air ? 'Trick' : 'Jump'); $('#bJump').classList.toggle('air', p.air);
}
export function turn(dir, hot) { const e = $('#turn'), k = dir ? (dir < 0 ? 'on l' : 'on') + (hot ? ' hot' : '') : ''; if (last.turn !== k) { last.turn = k; e.className = 'turn ' + k; } }
export function pop(t, sub = '', col = '#fff') { const e = $('#pop'); e.innerHTML = `${t}${sub && `<small>${sub}</small>`}`; e.style.color = col; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
export function count(t) { const e = $('#count'); e.textContent = t; e.classList.remove('on'); void e.offsetWidth; if (t) e.classList.add('on'); }
export function hint(t, side) { const e = $('#hint'); if (last.hint === t) return; last.hint = t; e.className = 'hint' + (t ? ' on ' + (side || '') : ''); if (t) e.innerHTML = (side === 'steer' ? ICON.hand : '') + `<span>${t}</span>`; for (const [k, b] of [['jump', 'bJump'], ['boost', 'bBoost'], ['brake', 'bBrake']]) $('#' + b).classList.toggle('call', !!t && side === k); }
export function hurt() { const v = $('#vig'); v.style.transition = 'none'; v.style.opacity = 1; void v.offsetWidth; v.style.transition = 'opacity .7s'; v.style.opacity = 0; }
export function pad(x, y, v) { const e = $('#pad'); if (x == null) { e.classList.remove('on'); return; } e.classList.add('on'); e.style.left = x + 'px'; e.style.top = y + 'px'; $('#knob').style.transform = `translateX(${v * 44}px)`; }
// ---- minimap: the course is drawn once, only the riders move ----
let base = null, M = null;
export function buildMap(T) {
  const S = 200, pad = 16; const k = (S - pad * 2) / Math.max(T.maxX - T.minX, T.maxZ - T.minZ), ox = (S - (T.maxX - T.minX) * k) / 2, oz = (S - (T.maxZ - T.minZ) * k) / 2;
  M = (s) => { const i = Math.max(0, Math.min(T.N - 1, Math.round(s))); return [S - ((T.X[i] - T.minX) * k + ox), S - ((T.Z[i] - T.minZ) * k + oz)]; };
  base = document.createElement('canvas'); base.width = base.height = S; const g = base.getContext('2d'); g.lineJoin = g.lineCap = 'round';
  for (const [w, c] of [[13, 'rgba(8,16,30,.75)'], [6, '#fff']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); for (let s = 0; s < T.N; s += 5) { const [x, y] = M(s); s ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  const [fx, fy] = M(T.finish); g.fillStyle = '#ff4a3d'; g.beginPath(); g.arc(fx, fy, 9, 0, 7); g.fill();
}
export function mapUpdate(race) {
  const g = $('#map').getContext('2d'); g.clearRect(0, 0, 200, 200); g.drawImage(base, 0, 0);
  for (const r of [...race.racers].reverse()) { const [x, y] = M(r.s); g.beginPath(); g.arc(x, y, r.isPlayer ? 11 : 8, 0, 7); g.fillStyle = r.isPlayer ? '#ff6a1a' : r.kit.jersey; g.fill(); g.lineWidth = 3; g.strokeStyle = r.isPlayer ? '#fff' : '#101a2c'; g.stroke(); }
}
// ---- screens ----
const TABS = [['race', 'Race'], ['rider', 'Rider'], ['bike', 'Bike'], ['up', 'Upgrades']];
export function menu(s) {
  const c = s.course; let body = '';
  const picker = (inner) => `<div class="sel"><button class="ib" data-a="step" data-v="-1" aria-label="Previous">${ICON.left}</button><div class="n">${inner}</div><button class="ib" data-a="step" data-v="1" aria-label="Next">${ICON.right}</button></div>`;
  if (s.tab === 'race') body = picker(`<b>${c.name}</b><small>${c.locked ? `Finish top 3 on ${c.prev} to unlock` : `${c.sub} · ${(c.len / 1000).toFixed(1)} km`}</small>${c.locked ? '' : stars(c.stars)}<small>${c.best ? 'Best ' + clock(c.best) : '&nbsp;'}</small>`) + `<div class="dots">${s.dots.map((d) => `<i class="${d}"></i>`).join('')}</div>`;
  else if (s.tab === 'up') body = `<div class="ups">${UPGRADES.map((u) => { const l = s.up[u.id], full = l >= UP_MAX; return `<div><span><b>${u.name}</b><small>${u.desc}</small></span><em>${[0, 1, 2, 3, 4].map((i) => `<i class="${i < l ? 'on' : ''}"></i>`).join('')}</em><button class="btn sm ${full || s.coins < UP_COST[l] ? 'off' : ''}" data-a="upgrade" data-v="${u.id}" ${full ? 'disabled' : ''}>${full ? 'Max' : ICON.coin + UP_COST[l]}</button></div>`; }).join('')}</div>`;
  else body = picker(`<b>${s.item.name}</b>${s.item.owned ? '<small>Equipped</small>' : `<button class="btn sm ${s.coins < s.item.cost ? 'off' : ''}" data-a="buy">${ICON.coin}${fmt(s.item.cost)}</button>`}`);
  $('#menu').innerHTML = `<div class="mbar"><div><button class="ib" data-a="home" aria-label="All games">${ICON.home}</button><button class="ib" data-a="settings" aria-label="Settings">${ICON.gear}</button></div><div><span class="pill stp">${ICON.star}${s.stars}/24</span><span class="pill">${ICON.coin}${fmt(s.coins)}</span></div></div>
  <div class="logo">RIDGE<em>LINE</em></div><div class="gap"></div>
  <div class="panel"><div class="tabs">${TABS.map(([k, n]) => `<button data-a="tab" data-v="${k}" class="${s.tab === k ? 'on' : ''}">${n}</button>`).join('')}</div>${body}</div>
  <button class="btn go" data-a="play" ${c.locked ? 'disabled' : ''}>${c.locked ? ICON.lock + 'Locked' : 'Race'}</button>`;
}
export function pause(s, inRace) {
  $('#pause').innerHTML = `<div class="card"><h1>${inRace ? 'Paused' : 'Settings'}</h1><button class="btn go" data-a="resume">${inRace ? 'Resume' : 'Done'}</button><div class="two"><button class="btn ${s.sound ? '' : 'off'}" data-a="sound">Sound ${s.sound ? 'on' : 'off'}</button><button class="btn ${s.music ? '' : 'off'}" data-a="music">Music ${s.music ? 'on' : 'off'}</button></div><button class="btn" data-a="quality">Graphics: ${s.quality === 'low' ? 'light' : 'full'}</button>${inRace ? '<div class="two"><button class="btn" data-a="play">Restart</button><button class="btn red" data-a="menu">Quit</button></div>' : ''}</div>`;
}
export function over(s) {
  $('#over').innerHTML = `<div class="card"><h1>${s.wrecked ? 'Bike wrecked' : s.place === 1 ? 'You win!' : POS_NAMES[s.place - 1].toLowerCase() + ' place'}</h1>${s.wrecked ? '<p>Too many crashes. Checkpoints repair the bike.</p>' : stars(s.stars, 'lg')}
  ${s.record ? '<div class="nb">New best time</div>' : ''}${s.unlocked ? `<div class="nb un">Unlocked: ${s.unlocked}</div>` : ''}
  ${s.wrecked ? '' : `<ol>${s.table.map((r) => `<li class="${r.me ? 'me' : ''}"><i style="background:${r.col}"></i><b>${r.name}</b><span>${r.t}</span></li>`).join('')}</ol>`}
  <div class="st"><div><b>${s.top}</b>Top km/h</div><div><b>${s.tricks}</b>Tricks</div><div><b>${s.crashes}</b>Crashes</div></div><div class="earn">${ICON.coin}+${s.coins}</div>
  ${s.next ? '<button class="btn go" data-a="next">Next race</button>' : ''}<button class="btn ${s.next ? '' : 'go'}" data-a="play">${s.wrecked ? 'Try again' : 'Race again'}</button><button class="btn off" data-a="menu">Menu</button></div>`;
}
