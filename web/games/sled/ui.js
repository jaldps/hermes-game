// DOM interface: HUD, menu with rider/sled/power/goal tabs, today's page, pause, results.
import { POWERS, UP_COST, MEDALS } from './config.js';
const P = (d, f = '#fff', x = '') => `<svg viewBox="0 0 24 24"><path d="${d}" fill="${f}" ${x}/></svg>`;
export const ICON = {
  coin: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#e58f0c"/><circle cx="12" cy="11.2" r="9.6" fill="#ffcb3d"/><path d="M12 5v12.4M6.6 8.1l10.8 6.2M17.4 8.1L6.6 14.3" stroke="#e58f0c" stroke-width="2" stroke-linecap="round"/></svg>',
  pause: P('M6 4h4v16H6zM14 4h4v16h-4z'), gear: P('M10 2h4l.6 2.8 1.9.8L19 4l2.6 2.8-1.500 2.400.8 1.900L23.500 12l-2.600.900-.8 1.900 1.500 2.400L19 20l-2.500-1.600-1.900.8L14 22h-4l-.6-2.800-1.900-.8L5 20l-2.600-2.800 1.500-2.400-.8-1.900L.5 12l2.600-.900.8-1.900L2.400 6.800 5 4l2.500 1.600 1.900-.8zM12 8.500a3.500 3.500 0 100 7 3.500 3.500 0 000-7z', '#fff', 'fill-rule="evenodd"'),
  home: P('M12 2.500L1.500 12H5v9h5v-6h4v6h5v-9h3.500z'), left: P('M16 3L6 12l10 9z'), right: P('M8 3l10 9-10 9z'),
  magnet: '<svg viewBox="0 0 24 24"><path d="M5 3v9a7 7 0 0014 0V3" fill="none" stroke="#f0503f" stroke-width="5"/><path d="M2.500 3h5v3.500h-5zM16.500 3h5v3.500h-5z" fill="#e9eef5"/></svg>',
  kite: '<svg viewBox="0 0 24 24"><path d="M12 1l7 8-7 10-7-10z" fill="#ff4f7b"/><path d="M12 1l7 8h-7zM12 19L5 9h7z" fill="#ffd23f"/><path d="M12 19q4 2 0 4" stroke="#fff" fill="none" stroke-width="1.500"/></svg>',
  x2: '<svg viewBox="0 0 24 24"><text x="12" y="18" text-anchor="middle" font-family="Lilita One" font-size="17" fill="#ffcb3d">2×</text></svg>',
  shield: P('M12 1.500l9 3.500v7c0 5.500-4 9-9 11-5-2-9-5.500-9-11V5z', '#7fdcff'), boots: P('M7 2h7v10l6 3c2 1 2 3 2 5H6zM5 21.500h17V23H5z', '#5fc6ff'),
  parcel: '<svg viewBox="0 0 24 24"><rect x="2.500" y="8" width="19" height="14" rx="2" fill="#f0503f"/><path d="M2.500 12.500h19M12 8v14" stroke="#ffe27a" stroke-width="3"/><path d="M12 8C6 8 5 2 8.500 2S12 8 12 8s0-6 3.500-6S18 8 12 8z" fill="none" stroke="#ffe27a" stroke-width="2.200"/></svg>', flag: P('M5 2h2v20H5zM8 3h12l-3.500 4.500L20 12H8z', '#ff6a55'), check: P('M9.500 17.200L4 11.700l2.300-2.300 3.200 3.200 8-8L19.800 6.900z', '#2fae62'), cal: '<svg viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="18" rx="4" fill="#fff"/><path d="M2 8a4 4 0 014-4h12a4 4 0 014 4v2H2z" fill="#f0503f"/><path d="M7 2v4M17 2v4" stroke="#14264d" stroke-width="2.400" stroke-linecap="round"/><path d="M12 11.500v8M8.500 13.500l7 4M15.500 13.500l-7 4" stroke="#2b8fe6" stroke-width="1.800" stroke-linecap="round"/></svg>',
  hand: '<svg viewBox="0 0 24 24"><path d="M9 11V4a2 2 0 014 0v6l5.500 1.500c1.500.5 2 1.500 1.800 3L19.500 20c-.3 1.500-1 2-2.500 2h-5c-1 0-2-.5-2.500-1.300L5 15c-1-1.500 1-3 2.300-1.900z" fill="#fff" stroke="#14264d" stroke-width="1.500" stroke-linejoin="round"/></svg>',
  warn: '<svg viewBox="0 0 24 24"><path d="M12 1.500L23 21.500H1z" fill="#ffcb3d" stroke="#14264d" stroke-width="1.500" stroke-linejoin="round"/><path d="M11 8h2l-.4 7h-1.200zM11 16.500h2v2h-2z" fill="#14264d"/></svg>',
};
const fmt = (n) => Math.floor(n).toLocaleString('en-US');
const root = document.getElementById('ui'); const $ = (s) => root.querySelector(s);
const coinPill = (n, id = '') => `<div class="pill">${ICON.coin}<span ${id && `id="${id}"`}>${fmt(n)}</span></div>`;
let act = () => {};
export function initUI(handler) {
  act = handler;
  root.innerHTML = `<div class="danger" id="danger"></div><div id="hud"><div class="top"><div class="lt"><button class="ib" data-a="pause" aria-label="Pause">${ICON.pause}</button><div class="dist" id="far"><b class="lil out" id="dist">0 m</b><i id="track"><u id="trackbar"></u>${ICON.flag}</i></div></div><div class="score"><b class="lil out" id="score">0</b><div class="r">${coinPill(0, 'coins')}<div class="mult lil" id="mult">x1</div></div></div></div>
  <div class="chips" id="chips"></div><div class="toast" id="toast"></div><div class="pop lil out" id="pop"></div><div class="skill lil out" id="skill"></div><div class="ask" id="ask">${ICON.parcel}<i></i></div><div class="hint lil out" id="hint"></div>${[0, 1].map((i) => `<div class="warn" id="warn${i}"><div>${ICON.warn}</div></div>`).join('')}</div>
  <div class="scr" id="menu"></div><div class="scr dimbg" id="pause"></div><div class="scr dimbg" id="over"></div><div class="scr dimbg" id="daily"></div>`;
  $('#chips').innerHTML = ['shield', 'magnet', 'kite', 'x2', 'boots'].map((k) => `<div class="chip" id="c-${k}" style="display:none"><i>${ICON[k]}</i></div>`).join('');
  root.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b) act(b.dataset.a, b.dataset.v); });
}
export function show(name) { for (const n of ['menu', 'pause', 'over', 'daily']) $('#' + n).classList.toggle('on', n === name); }
export function hud(on) { $('#hud').classList.toggle('on', on); if (!on) { $('#danger').style.opacity = 0; warn(0); warn(1); hint(null); ask(0); } }
const last = {};
const set = (id, v) => { if (last[id] !== v) { last[id] = v; $('#' + id).textContent = v; } };
/** the bar fills up to the longest run so far */
export function hudUpdate(g, times, record) {
  const r = record > 0 ? Math.min(100, Math.floor(g.dist / record * 50) * 2) : -1; if (last.r !== r) { last.r = r; $('#track').style.display = r < 0 ? 'none' : ''; $('#trackbar').style.width = r + '%'; $('#far').classList.toggle('new', r >= 100); }
  set('dist', fmt(g.dist) + ' m'); set('score', fmt(g.score)); set('coins', fmt(g.coins)); set('mult', 'x' + g.mult); $('#mult').classList.toggle('x2', g.x2 > 0);
  for (const k of ['shield', 'magnet', 'kite', 'x2', 'boots']) { const v = k === 'shield' ? (g.shield ? 100 : 0) : Math.ceil(g[k] / times[k] * 50) * 2; if (last['c' + k] !== v) { last['c' + k] = v; const e = $('#c-' + k); e.style.display = v > 0 ? '' : 'none'; e.style.setProperty('--k', v + '%'); } }
  const d = g.stumbleT > 0 ? 0.35 + 0.45 * Math.min(1, g.stumbleT / 5) : 0, dq = Math.round(d * 10) / 10; if (last.d !== dq) { last.d = dq; $('#danger').style.opacity = dq; }
}
const queue = []; let busy = 0;
function nextToast() { const q = queue.shift(), e = $('#toast'); busy = q ? 1 : 0; if (!q) return; e.innerHTML = `<small>${q[0]}</small>${q[1]}<small>${q[2]}</small>`; e.classList.add('on'); setTimeout(() => { e.classList.remove('on'); setTimeout(nextToast, 260); }, queue.length ? 1900 : 2600); }
/** one notice at a time: what happened, which one, what it paid */
export function toast(head, text, pay) { queue.push([head, text, pay]); if (!busy) nextToast(); }
export function pop(t, col = '#fff') { const e = $('#pop'); e.textContent = t; e.style.color = col; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
export function hint(k) { const e = $('#hint'); e.className = 'hint lil out' + (k ? ' on ' + k : ''); if (k) e.innerHTML = ICON.hand + { side: 'Swipe to dodge', up: 'Swipe up to jump', down: 'Swipe down to duck', outl: 'Somebody waits! Take the left lane<br>and swipe out to throw', outr: 'Somebody waits! Take the right lane<br>and swipe out to throw' }[k]; }
export function skill(t) { const e = $('#skill'); e.textContent = t; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
/** who waits for a parcel: side -1 or 1 (0 = nobody); gold and moving when it is time to throw */
export function ask(side, open) { const v = side * (open ? 2 : 1); if (last.ask === v) return; last.ask = v; $('#ask').className = 'ask' + (side ? side < 0 ? ' l' : ' r' : '') + (open ? ' now' : ''); }
const villageBar = (v, text) => `<div class="vil">${ICON.parcel}<div><p><b class="lil">${v.name}</b><span>${text}</span></p><i>${Array.from({ length: Math.min(v.need, 12) }, (_, k) => `<u class="${k < Math.floor(v.v / v.need * Math.min(v.need, 12) + 1e-6) ? 'on' : ''}"></u>`).join('')}</i></div></div>`;
/** badge i stands on top of the danger and points down at it; no position hides it */
export function warn(i, x, y) { const e = $('#warn' + i); if (x === undefined) { if (last['w' + i] !== 0) { last['w' + i] = 0; e.style.display = 'none'; } return; } if (last['w' + i] !== 1) { last['w' + i] = 1; e.style.display = 'block'; } e.style.transform = `translate(${Math.round(x - root.offsetLeft)}px,${Math.round(y)}px)`; }
const row = (m) => `<div class="${m.done ? 'done' : ''}"><p><span>${m.t}</span><em>${m.done ? ICON.check : ICON.coin}${m.done ? 'Done' : '+' + m.pay}</em></p><i><u style="width:${m.v / m.n * 100}%"></u></i><small>${fmt(m.v)}/${fmt(m.n)}</small></div>`;
const misHtml = (l) => `<div class="mis">${l.map(row).join('') || '<div>Every mission complete. Legend!</div>'}</div>`;
const sec = (v) => String(v).replace(/\.0$/, '') + ' s';
const tabBody = {
  missions: (s) => `${misHtml(s.missions)}<div class="foot">${s.missionsDone}/${s.missionsAll} missions done. Every three raise the multiplier.</div>`,
  powers: (s) => `<div class="pow">${POWERS.map((p) => { const l = s.up[p.id] || 0, c = UP_COST[l]; return `<div>${ICON[p.id]}<span><b>${p.name}</b><small>${p.does} ${sec(p.v[l])}${c ? ` <q>${sec(p.v[l + 1])}</q>` : ''}</small></span><i>${p.v.map((_, k) => `<u class="${k <= l ? 'on' : ''}"></u>`).join('')}</i>${c ? `<button class="btn ${s.coins >= c ? '' : 'dim'}" data-a="upgrade" data-v="${p.id}" aria-label="Upgrade ${p.name}">${ICON.coin}${fmt(c)}</button>` : '<em>Max</em>'}</div>`; }).join('')}</div>`,
  pick: (s) => { const it = s.item; return `<div class="sel"><button class="ib" data-a="step" data-v="-1" aria-label="Previous">${ICON.left}</button><div class="n"><b class="lil">${it.name}</b>${it.perk ? `<small>${it.perk}</small><div class="stats">${it.stats.map((t) => `<span>${t}</span>`).join('')}</div>` : ''}${it.owned ? (it.perk ? '' : '<small>Ready to ride</small>') : `<button class="btn ${s.coins >= it.price ? '' : 'dim'}" data-a="buy">${ICON.coin}${fmt(it.price)}</button>`}</div><button class="ib" data-a="step" data-v="1" aria-label="Next">${ICON.right}</button></div>`; },
};
export function menu(s) {
  const t = s.tab, todo = s.daily.filter((d) => !d.done).length;
  $('#menu').innerHTML = `<div class="bar"><div class="l"><button class="ib" data-a="home" aria-label="All games">${ICON.home}</button><button class="ib" data-a="settings" aria-label="Settings">${ICON.gear}</button></div>${coinPill(s.coins)}</div>
  <div class="logo lil"><span class="a out">Frostline</span><span class="b out">Dash</span></div><div class="sp"></div>
  ${t === 'powers' ? '' : villageBar(s.village, `${s.village.v}/${s.village.need} homes served`)}<div class="pick"><div class="tabs">${[['rider', 'Rider'], ['sled', 'Sled'], ['powers', 'Powers'], ['missions', 'Missions']].map(([k, n]) => `<button data-a="tab" data-v="${k}" class="${t === k ? 'on' : ''}">${n}</button>`).join('')}</div>${(tabBody[t] || tabBody.pick)(s)}</div>
  <div class="start"><button class="btn day" data-a="daily" aria-label="Today">${ICON.cal}<span>Today</span>${todo ? `<b>${todo}</b>` : ''}</button><button class="btn go" data-a="play">Play</button></div><div class="foot">Best ${fmt(s.best)} &nbsp;•&nbsp; Score multiplier x${s.mult}</div>`;
}
export function daily(s) {
  const n = s.streak.n, D = s.day, lit = n ? ((n - 1) % 7) + 1 : 0, next = MEDALS[D.medal];
  $('#daily').innerHTML = `<div class="card tall"><h1 class="lil">Today</h1><div class="week">${[1, 2, 3, 4, 5, 6, 7].map((i) => `<u class="${i <= lit ? 'on' : ''}"></u>`).join('')}</div><div class="note">${n ? `Day streak: <b>${n}</b>. A day off never breaks it.` : 'Ride once today to start a day streak.'}</div>
  ${misHtml(s.daily)}<div class="race"><div><b class="lil">Daily run</b><small>${D.best ? `Your best today: ${fmt(D.best)} m` : 'The same track for everyone, new every day'}</small><small>${next ? `${next.n} medal at ${fmt(next.at)} m: +${next.pay}` : 'Gold medal won!'}</small></div><div class="meds">${MEDALS.map((m, i) => `<u style="--c:${D.medal > i ? m.c : '#b9c6dc'}"></u>`).join('')}</div></div>
  <button class="btn go" data-a="playdaily">Ride today's track</button><button class="btn dim" data-a="close">Back</button></div>`;
}
export function pause(s, inRun) {
  $('#pause').innerHTML = `<div class="card"><h1 class="lil">${inRun ? 'Paused' : 'Settings'}</h1><button class="btn go" data-a="resume">${inRun ? 'Resume' : 'Done'}</button><div class="two"><button class="btn ${s.mute ? 'dim' : ''}" data-a="mute">Sound ${s.mute ? 'off' : 'on'}</button><button class="btn ${s.music === false ? 'dim' : ''}" data-a="music">Music ${s.music === false ? 'off' : 'on'}</button></div><button class="btn" data-a="quality">Quality: ${s.quality === 'low' ? 'low' : 'high'}</button>${inRun ? '<div class="two"><button class="btn" data-a="restart">Restart</button><button class="btn red" data-a="menu">Quit</button></div>' : ''}</div>`;
}
export function over(s) {
  const keep = s.revive, l = s.daily ? s.dailyGoals : s.missions;
  $('#over').innerHTML = `<div class="card"><h1 class="lil">${s.daily ? 'Daily run' : 'Caught!'}</h1>${s.newBest ? `<div class="nb lil">${s.newBest}</div>` : ''}<div class="big lil">${fmt(s.score)}</div><div class="why">${s.why}</div><div class="st"><div><b class="lil">${fmt(s.dist)} m</b>Distance</div><div><b class="lil">${fmt(s.coins)}</b>Coins</div><div><b class="lil">${fmt(s.best)}${s.daily ? ' m' : ''}</b>${s.daily ? 'Best today' : 'Best'}</div></div><div class="st thin"><div><b class="lil">${s.close}</b>Close calls</div><div><b class="lil">${s.hops}</b>Jump chains</div><div><b class="lil">${s.moments}</b>Big moments</div><div><b class="lil">${s.delivered}</b>Deliveries</div></div>${villageBar(s.village, `${s.village.v}/${s.village.need} homes served`)}${misHtml(l)}
  ${keep.show ? (keep.ok ? `<button class="btn" data-a="revive">Keep going ${ICON.coin}${keep.cost}</button>` : `<div class="note">${keep.text}</div>`) : ''}<button class="btn go" data-a="${s.daily ? 'playdaily' : 'play'}">${s.daily ? 'Try again' : 'Play again'}</button><button class="btn dim" data-a="menu">Menu</button></div>`;
}
