// DOM interface: HUD, menu with rider/sled/mission tabs, pause, results.
const P = (d, f = '#fff', x = '') => `<svg viewBox="0 0 24 24"><path d="${d}" fill="${f}" ${x}/></svg>`;
export const ICON = {
  coin: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#e58f0c"/><circle cx="12" cy="11.2" r="9.6" fill="#ffcb3d"/><path d="M12 5v12.4M6.6 8.1l10.8 6.2M17.4 8.1L6.6 14.3" stroke="#e58f0c" stroke-width="2" stroke-linecap="round"/></svg>',
  pause: P('M6 4h4v16H6zM14 4h4v16h-4z'), gear: P('M10 2h4l.6 2.8 1.9.8L19 4l2.6 2.8-1.500 2.400.8 1.900L23.500 12l-2.600.900-.8 1.900 1.500 2.400L19 20l-2.500-1.600-1.900.8L14 22h-4l-.6-2.800-1.900-.8L5 20l-2.600-2.800 1.500-2.400-.8-1.900L.5 12l2.600-.900.8-1.900L2.400 6.800 5 4l2.500 1.600 1.900-.8zM12 8.500a3.500 3.500 0 100 7 3.500 3.500 0 000-7z', '#fff', 'fill-rule="evenodd"'),
  home: P('M12 2.500L1.500 12H5v9h5v-6h4v6h5v-9h3.500z'), left: P('M16 3L6 12l10 9z'), right: P('M8 3l10 9-10 9z'),
  magnet: '<svg viewBox="0 0 24 24"><path d="M5 3v9a7 7 0 0014 0V3" fill="none" stroke="#f0503f" stroke-width="5"/><path d="M2.500 3h5v3.500h-5zM16.500 3h5v3.500h-5z" fill="#e9eef5"/></svg>',
  kite: '<svg viewBox="0 0 24 24"><path d="M12 1l7 8-7 10-7-10z" fill="#ff4f7b"/><path d="M12 1l7 8h-7zM12 19L5 9h7z" fill="#ffd23f"/><path d="M12 19q4 2 0 4" stroke="#fff" fill="none" stroke-width="1.500"/></svg>',
  x2: '<svg viewBox="0 0 24 24"><text x="12" y="18" text-anchor="middle" font-family="Lilita One" font-size="17" fill="#ffcb3d">2×</text></svg>',
  shield: P('M12 1.500l9 3.500v7c0 5.500-4 9-9 11-5-2-9-5.500-9-11V5z', '#7fdcff'), boots: P('M7 2h7v10l6 3c2 1 2 3 2 5H6zM5 21.500h17V23H5z', '#5fc6ff'),
  hand: '<svg viewBox="0 0 24 24"><path d="M9 11V4a2 2 0 014 0v6l5.500 1.500c1.500.5 2 1.500 1.800 3L19.500 20c-.3 1.500-1 2-2.500 2h-5c-1 0-2-.5-2.500-1.300L5 15c-1-1.500 1-3 2.300-1.900z" fill="#fff" stroke="#14264d" stroke-width="1.500" stroke-linejoin="round"/></svg>',
  warn: '<svg viewBox="0 0 24 24"><path d="M12 1.500L23 21.500H1z" fill="#ffcb3d" stroke="#14264d" stroke-width="1.500" stroke-linejoin="round"/><path d="M11 8h2l-.4 7h-1.200zM11 16.500h2v2h-2z" fill="#14264d"/></svg>',
};
const fmt = (n) => Math.floor(n).toLocaleString('en-US');
const root = document.getElementById('ui'); const $ = (s) => root.querySelector(s);
const coinPill = (n, id = '') => `<div class="pill">${ICON.coin}<span ${id && `id="${id}"`}>${fmt(n)}</span></div>`;
let act = () => {};
export function initUI(handler) {
  act = handler;
  root.innerHTML = `<div class="danger" id="danger"></div><div id="hud"><div class="top"><button class="ib" data-a="pause" aria-label="Pause">${ICON.pause}</button><div class="score"><b class="lil out" id="score">0</b><div class="r">${coinPill(0, 'coins')}<div class="mult lil" id="mult">x1</div></div></div></div>
  <div class="chips" id="chips"></div><div class="toast" id="toast"></div><div class="pop lil out" id="pop"></div><div class="hint lil out" id="hint"></div><div class="warn" id="warn">${ICON.warn}</div></div>
  <div class="scr" id="menu"></div><div class="scr dimbg" id="pause"></div><div class="scr dimbg" id="over"></div>`;
  $('#chips').innerHTML = ['shield', 'magnet', 'kite', 'x2', 'boots'].map((k) => `<div class="chip" id="c-${k}" style="display:none"><i>${ICON[k]}</i></div>`).join('');
  root.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b) act(b.dataset.a, b.dataset.v); });
}
export function show(name) { for (const n of ['menu', 'pause', 'over']) $('#' + n).classList.toggle('on', n === name); }
export function hud(on) { $('#hud').classList.toggle('on', on); if (!on) { $('#danger').style.opacity = 0; $('#warn').style.display = 'none'; hint(null); } }
const last = {};
const set = (id, v) => { if (last[id] !== v) { last[id] = v; $('#' + id).textContent = v; } };
export function hudUpdate(g, times) {
  set('score', fmt(g.score)); set('coins', fmt(g.coins)); set('mult', 'x' + g.mult); $('#mult').classList.toggle('x2', g.x2 > 0);
  for (const k of ['shield', 'magnet', 'kite', 'x2', 'boots']) { const v = k === 'shield' ? (g.shield ? 100 : 0) : Math.ceil(g[k] / times[k] * 50) * 2; if (last['c' + k] !== v) { last['c' + k] = v; const e = $('#c-' + k); e.style.display = v > 0 ? '' : 'none'; e.style.setProperty('--k', v + '%'); } }
  const d = g.stumbleT > 0 ? 0.35 + 0.45 * Math.min(1, g.stumbleT / 5) : 0, dq = Math.round(d * 10) / 10; if (last.d !== dq) { last.d = dq; $('#danger').style.opacity = dq; }
}
let tT; export function toast(t, sub) { const e = $('#toast'); e.innerHTML = `${t}<small>${sub}</small>`; e.classList.add('on'); clearTimeout(tT); tT = setTimeout(() => e.classList.remove('on'), 2600); }
export function pop(t, col = '#fff') { const e = $('#pop'); e.textContent = t; e.style.color = col; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
export function hint(k) { const e = $('#hint'); e.className = 'hint lil out' + (k ? ' on ' + k : ''); if (k) e.innerHTML = ICON.hand + { side: 'Swipe to dodge', up: 'Swipe up to jump', down: 'Swipe down to duck' }[k]; }
export function warn(x, y) { const e = $('#warn'); if (x == null) { e.style.display = 'none'; return; } e.style.display = 'block'; e.style.left = x - root.offsetLeft + 'px'; e.style.top = y + 'px'; }
const misHtml = (l) => `<div class="mis">${l.map((m) => `<div>${m.t}<i><u style="width:${Math.min(100, m.v / m.n * 100)}%"></u></i></div>`).join('') || '<div>Every mission complete. Legend!</div>'}</div>`;
export function menu(s) {
  const t = s.tab, it = s.item;
  $('#menu').innerHTML = `<div class="bar"><div class="l"><button class="ib" data-a="home" aria-label="All games">${ICON.home}</button><button class="ib" data-a="settings" aria-label="Settings">${ICON.gear}</button></div>${coinPill(s.coins)}</div>
  <div class="logo lil"><span class="a out">Frostline</span><span class="b out">Dash</span></div><div class="sp"></div>
  <div class="pick"><div class="tabs">${[['rider', 'Rider'], ['sled', 'Sled'], ['missions', 'Missions']].map(([k, n]) => `<button data-a="tab" data-v="${k}" class="${t === k ? 'on' : ''}">${n}</button>`).join('')}</div>
  ${t === 'missions' ? misHtml(s.missions) : `<div class="sel"><button class="ib" data-a="step" data-v="-1" aria-label="Previous">${ICON.left}</button><div class="n"><b class="lil">${it.name}</b>${it.owned ? '<small>Ready to ride</small>' : `<button class="btn ${s.coins >= it.price ? '' : 'dim'}" data-a="buy">${ICON.coin}${fmt(it.price)}</button>`}</div><button class="ib" data-a="step" data-v="1" aria-label="Next">${ICON.right}</button></div>`}</div>
  <button class="btn go wide" data-a="play">Play</button><div style="margin-top:13px;font-weight:600;text-shadow:0 2px 4px #0009">Best ${fmt(s.best)} &nbsp;•&nbsp; Score multiplier x${s.mult}</div>`;
}
export function pause(s, inRun) {
  $('#pause').innerHTML = `<div class="card"><h1 class="lil">${inRun ? 'Paused' : 'Settings'}</h1><button class="btn go" data-a="resume">${inRun ? 'Resume' : 'Done'}</button><div class="two"><button class="btn ${s.mute ? 'dim' : ''}" data-a="mute">Sound ${s.mute ? 'off' : 'on'}</button><button class="btn ${s.music === false ? 'dim' : ''}" data-a="music">Music ${s.music === false ? 'off' : 'on'}</button></div><button class="btn" data-a="quality">Quality: ${s.quality === 'low' ? 'low' : 'high'}</button>${inRun ? '<div class="two"><button class="btn" data-a="play">Restart</button><button class="btn red" data-a="menu">Quit</button></div>' : ''}</div>`;
}
export function over(s) {
  $('#over').innerHTML = `<div class="card"><h1 class="lil">Caught!</h1>${s.newBest ? '<div class="nb lil">New best!</div>' : ''}<div class="big lil">${fmt(s.score)}</div><div class="st"><div><b class="lil">${fmt(s.dist)} m</b>Distance</div><div><b class="lil">${fmt(s.coins)}</b>Coins</div><div><b class="lil">${fmt(s.best)}</b>Best</div></div>${misHtml(s.missions)}
  ${s.canRevive ? `<button class="btn" data-a="revive">Keep going ${ICON.coin}${s.cost}</button>` : ''}<button class="btn go" data-a="play">Play again</button><button class="btn dim" data-a="menu">Menu</button></div>`;
}
