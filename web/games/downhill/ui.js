// DOM interface: race HUD and touch controls, menu (race / rider / motorcycle / tuning), pause and results.
import { UPGRADES, UP_COST, UP_MAX, POS_NAMES } from './config.js';
const P = (d, f = 'currentColor', x = '') => `<svg viewBox="0 0 24 24"><path d="${d}" fill="${f}" ${x}/></svg>`;
export const ICON = {
  coin: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#d9860b"/><circle cx="12" cy="11.200" r="9.400" fill="#ffc933"/><path d="M5.500 15.500l4.200-7 2.800 4 1.700-2.300 4.300 5.300z" fill="#d9860b"/></svg>',
  pause: P('M6 4h4v16H6zM14 4h4v16h-4z'), gear: P('M10 2h4l.6 2.800 1.900.8L19 4l2.600 2.800-1.500 2.400.8 1.900 2.600.9-2.600.9-.8 1.900 1.500 2.400L19 20l-2.500-1.600-1.900.8L14 22h-4l-.6-2.800-1.900-.8L5 20l-2.600-2.800 1.500-2.400-.8-1.900L.5 12l2.600-.9.800-1.900L2.400 6.800 5 4l2.500 1.600 1.900-.8zM12 8.500a3.500 3.500 0 100 7 3.500 3.500 0 000-7z', 'currentColor', 'fill-rule="evenodd"'),
  home: P('M12 2.500L1.500 12H5v9h5v-6h4v6h5v-9h3.500z'), left: P('M16 3L6 12l10 9z'), right: P('M8 3l10 9-10 9z'), lock: P('M6 10V7a6 6 0 0112 0v3h2v12H4V10zM9 10h6V7a3 3 0 00-6 0z', 'currentColor', 'fill-rule="evenodd"'),
  star: P('M12 1.500l3.200 6.800 7.300 1-5.300 5.200 1.300 7.400L12 18.300l-6.500 3.600 1.300-7.400L1.500 9.300l7.300-1z'), bolt: P('M14 1L4 14h6l-2 9L20 9h-7z'), jump: P('M12 2l9 10h-5.500v5h-7v-5H3zM5 19.500h14v2.500H5z'), heart: P('M12 21.500C4 15.500 1.500 12 1.500 8A5.500 5.500 0 0112 5.500 5.500 5.500 0 0122.500 8c0 4-2.500 7.500-10.500 13.500z'),
  fist: P('M5 9.500V7a2 2 0 013.500-1.300A2 2 0 0112 5.300a2 2 0 013.500.4A2 2 0 0119 7v6.500c0 4-2.500 7.500-7 7.500-3.800 0-6-2-7-5.500L4 12a1.800 1.800 0 011-2.500zM8.300 8.500v3.200M12 8.200v3.500M15.600 8.500v3.200', 'currentColor', 'stroke="#101a2c" stroke-width="1.300"'),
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
  <div class="row"><div class="bars"><div class="bar hp">${ICON.heart}<i><u id="hp"></u></i></div><div class="bar pw">${ICON.bolt}<i><u id="pw"></u><s></s></i></div><div class="bar fi" id="fiB">${ICON.fist}<i><u id="fi"></u></i></div></div><div class="rt"><div class="time" id="time">0:00.00</div><div class="mu" id="mult"></div></div></div>
  <canvas id="map" width="200" height="200"></canvas>
  <div class="turn" id="turn">${ICON.turn}</div><div class="pop" id="pop"></div><div class="big" id="count"></div><div class="hint" id="hint"></div><div class="goal" id="goal"></div><div class="line" id="line"></div>
  <div class="pad rest" id="pad"><i id="knob"></i></div><div class="guide" id="guide"><p class="gs"><b>Left thumb</b>steers</p><p class="gb"><b>Right thumb</b>buttons</p><p class="g1"><b>One hand?</b>Flick up: jump. Pull down: brake. Double tap: hit or nitro.</p></div>
  <div class="foe" id="foe"><b id="foeN"></b><i><u id="foeB"></u></i></div><div class="rear" id="rear"><b id="rearN"></b><i></i></div><div class="warn" id="warnL">!</div><div class="warn r" id="warnR">!</div><div class="bust" id="bust"><b>Getting busted</b><i><u id="bustB"></u></i></div><div class="pow" id="pow"></div>
  <button class="cb hit" id="bHit">${ICON.fist}<span id="hl">Punch</span></button><button class="cb brake" id="bBrake">${ICON.brake}<span id="bl">Brake</span></button><button class="cb boost" id="bBoost">${ICON.bolt}<span>Nitro</span></button><button class="cb jump" id="bJump">${ICON.jump}<span id="jl">Jump</span></button></div>
  <div class="scr" id="menu"></div><div class="scr dim" id="pause"></div><div class="scr dim" id="over"></div><div class="scr" id="win"></div><div class="veil" id="veil"><b>Ridgeline</b><small>Building the road…</small></div>`;
  root.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b) act(b.dataset.a, b.dataset.v); });
  root.addEventListener('change', (e) => { if (e.target.dataset.k) act('slide', e.target.dataset.k + ':' + e.target.value); });
}
const HIT = { punch: 'Punch', kick: 'Kick', grab: 'Grab!' };
let foeAt = null, fx = 0, fy = 0;
/** everything about the fight: own strength, who is in reach (the name and strength float over their bike), what the hit button does, the patrol, and who is coming from behind.
 *  over(r): where the space above a rider is on the screen, or null. Returns true at the moment somebody new shows up behind. */
export function fight(race, W, over) {
  const p = race.player, a = race.aim, w = p.weapon, live = race.go && !race.over, h = innerHeight, box = $('#hud').getBoundingClientRect();
  const foe = !live ? null : a.at ?? race.all.filter((r) => r !== p && !r.out && r.crashT <= 0 && r.s > p.s - 2.5 && r.s < p.s + 15).sort((x, y) => Math.abs(x.s - p.s) - Math.abs(y.s - p.s))[0];
  css('fi', 'transform', `scaleX(${Math.max(0, p.st / 100).toFixed(2)})`); $('#fiB').classList.toggle('idle', p.st >= 99 && !(foe && Math.abs(foe.s - p.s) < 9)); set('hl', a.kind === 'swing' && w ? `${W[w.id].name.split(' ').pop().replace(/^./, (x) => x.toUpperCase())} ${w.uses}` : HIT[a.kind] ?? 'Punch');
  const b = $('#bHit').classList; b.toggle('ready', !!a.at); b.toggle('grab', a.kind === 'grab');
  const at = foe && over(foe), f = $('#foe').classList; f.toggle('on', !!at);
  if (at) {
    const x = Math.min(box.width - 62, Math.max(62, at[0] - box.left)), y = Math.min(h * 0.56, Math.max(216, at[1])), k = foeAt === foe ? 0.45 : 1; foeAt = foe; fx += (x - fx) * k; fy += (y - fy) * k; css('foe', 'transform', `translate(${fx.toFixed(1)}px,${fy.toFixed(1)}px)`);
    set('foeN', foe.name + (foe.weapon ? ' · ' + W[foe.weapon.id].name : '')); css('foeB', 'transform', `scaleX(${Math.max(0, foe.st / 100).toFixed(2)})`); f.toggle('mad', foe.foe === p);
  } else foeAt = null;
  const c = race.cop?.on && live ? race.cop : null, held = !!c && (race.bust > 0.01 || Math.abs(c.s - p.s) < 14); $('#bust').classList.toggle('on', held); if (held) css('bustB', 'transform', `scaleX(${race.bust.toFixed(2)})`);
  // somebody is coming from behind: the patrol, or a rival who is after the player
  let who = null, d = 1e9; if (live && p.crashT <= 0) for (const r of race.all) { const g = p.s - r.s; if (r === p || r.out || r.crashT > 0 || g < 3 || g > (r.cop ? 70 : 32) || !(r.cop || r.foe === p) || (!r.cop && r.v < p.v - 3) || g >= d) continue; d = g; who = r; }
  const e = $('#rear'), was = last.rear; last.rear = who; e.classList.toggle('on', !!who); if (who) { set('rearN', `${who.name} ${Math.round(d)} m`); e.classList.toggle('cop', !!who.cop); css('rear', 'transform', `translateX(${Math.max(-90, Math.min(90, (who.u - p.u) * 24)).toFixed(0)}px)`); }
  return !!who && who !== was;
}
/** a rival is winding up on that side */
export function warn(side) { const e = $(side > 0 ? '#warnR' : '#warnL'); e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
export function pow(t) { const e = $('#pow'); e.textContent = t; e.classList.remove('on'); void e.offsetWidth; e.style.left = 30 + Math.random() * 30 + '%'; e.classList.add('on'); }
export const el = (id) => $('#' + id);
export function show(n) { for (const k of ['menu', 'pause', 'over', 'win']) $('#' + k).classList.toggle('on', k === n); }
/** the picture of the controls, on the first ride with them */
export function guide(on) { const e = $('#guide'); if (e.classList.contains('on') !== on) e.classList.toggle('on', on); }
export function hud(on, mode = 'race', lefty) { if (lefty !== undefined) { $('#hud').classList.toggle('lefty', !!lefty); $('#guide .gs b').textContent = lefty ? 'Right thumb' : 'Left thumb'; $('#guide .gb b').textContent = lefty ? 'Left thumb' : 'Right thumb'; } $('#hud').classList.toggle('on', on); $('#hud').classList.toggle('show', mode === 'show'); if (!on) { guide(false); hint(null); turn(0); $('#vig').style.opacity = 0; } }
export function veil(on) { $('#veil').classList.toggle('on', on); }
export function hudUpdate(race) {
  const p = race.player; set('speed', String(Math.round(p.speedKmh))); const show = race.mode === 'show'; set('place', show ? fmt(race.score) : String(race.place)); set('of', show ? 'points' : '/' + race.racers.filter((r) => !r.out).length); set('mult', race.mult > 1 ? 'x' + race.mult : ''); goal(race); set('time', clock(race.time));
  css('hp', 'width', Math.round(p.hp) + '%'); css('hp', 'background', p.hp > 50 ? '#3fdc7a' : p.hp > 25 ? '#ffc933' : '#ff4a3d'); css('pw', 'width', Math.round(p.power * 20) + '%');
  $('#bBoost').classList.toggle('ready', p.power >= 1); set('jl', p.air ? 'Trick' : 'Jump'); set('bl', p.drifting || (!p.air && p.v > 9 && Math.abs(p.steerIn) > 0.35) ? 'Drift' : 'Brake'); $('#bJump').classList.toggle('air', p.air);
}
export function turn(dir, hot) { const e = $('#turn'), k = dir ? (dir < 0 ? 'on l' : 'on') + (hot ? ' hot' : '') : ''; if (last.turn !== k) { last.turn = k; e.className = 'turn ' + k; } }
export function pop(t, sub = '', col = '#fff') { const e = $('#pop'); e.innerHTML = `${t}${sub && `<small>${sub}</small>`}`; e.style.color = col; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
export function count(t) { const e = $('#count'); e.textContent = t; e.classList.remove('on'); void e.offsetWidth; if (t) e.classList.add('on'); }
export function hint(t, side) { const e = $('#hint'); if (last.hint === t) return; last.hint = t; e.className = 'hint' + (t ? ' on ' + (side || '') : ''); if (t) e.innerHTML = (side === 'steer' ? ICON.hand : '') + `<span>${t}</span>`; for (const [k, b] of [['jump', 'bJump'], ['boost', 'bBoost'], ['brake', 'bBrake']]) $('#' + b).classList.toggle('call', !!t && side === k); }
/** the side goal of this race with its count: there at the start and whenever it moves on, then out of the way */
export function goal(race) {
  const g = race.goal, n = Math.min(g.n, g.get(race)), t = race.goalDone ? '\u2713 ' + g.name : g.n > 1 ? `${g.name} ${n}/${g.n}` : g.name, e = $('#goal').classList;
  if (last.goalR !== race || last.goal !== t) { last.goalT = race.clock + (race.goalDone ? 2.5 : last.goalR !== race ? 6 : 4); last.goalR = race; set('goal', t); e.toggle('ok', race.goalDone); } const off = race.clock > last.goalT; if (last.goalOff !== off) { last.goalOff = off; e.toggle('off', off); }
}
/** names on the grid before the start */
export function lineup(race) { const e = $('#line'); e.classList.toggle('on', !!race); $('#hud').classList.toggle('pre', !!race); if (race) e.innerHTML = `<small>${race.racers.length > 1 ? 'Today against' : 'Trick show'}</small>${race.racers.length > 1 ? race.racers.slice(1).map((r) => `<b><i style="background:${r.col}"></i>${r.name}</b>`).join('') : ''}<span>Goal: ${race.goal.name}</span>`; }
export function hurt() { const v = $('#vig'); v.style.transition = 'none'; v.style.opacity = 1; void v.offsetWidth; v.style.transition = 'opacity .7s'; v.style.opacity = 0; }
export function pad(x, y, v, br) {   // resting on the steering side when nobody steers
  const e = $('#pad'), k = $('#knob'); e.classList.toggle('rest', x == null); e.classList.toggle('br', !!br); if (x == null) { e.style.left = e.style.top = k.style.transform = ''; return; }
  const w = innerWidth, o = $('#hud').getBoundingClientRect(); e.style.left = Math.min(w - 78, Math.max(78, x)) - o.left + 'px'; e.style.top = Math.min(y, innerHeight - 34) + 'px'; k.style.transform = `translateX(${v * 44}px)`;
}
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
  for (const r of [...race.all].reverse()) { if (r.out) continue; const [x, y] = M(r.s); g.beginPath(); g.arc(x, y, r.isPlayer ? 11 : 8, 0, 7); g.fillStyle = r.isPlayer ? '#ff6a1a' : r.cop ? '#2f6bff' : r.col; g.fill(); g.lineWidth = 3; g.strokeStyle = r.isPlayer ? '#fff' : '#101a2c'; g.stroke(); }
}
// ---- screens ----
const TABS = [['race', 'Race'], ['body', 'Body'], ['wear', 'Wear'], ['bike', 'Moto'], ['up', 'Tune']];
const hex = (c) => '#' + c.toString(16).padStart(6, '0');
const chips = (a, list, cur) => `<div class="chips">${list.map(([k, n]) => `<button data-a="${a}" data-v="${k}" class="${cur === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
const strip = (id, inner) => `<div class="strip" id="${id}">${inner}</div>`;
const dots = (a, list, cur) => strip('s-' + a, list.map((c, i) => `<button class="dot ${cur === i ? 'on' : ''}" data-a="${a}" data-v="${i}" style="background:${c === 'natural' ? 'none' : Array.isArray(c) ? `linear-gradient(135deg,${hex(c[1])} 50%,${hex(c[2])} 50%)` : hex(c)}" aria-label="${c === 'natural' ? 'Natural' : Array.isArray(c) && c[0] ? c[0] : 'Colour ' + (i + 1)}">${c === 'natural' ? '<svg viewBox="0 0 24 24"><path d="M5 19L19 5" stroke="#fff" stroke-width="2.500"/></svg>' : ''}</button>`).join(''));
const opts = (a, list, cur) => strip('s-' + a, list.map((n, i) => `<button class="opt ${cur === i ? 'on' : ''}" data-a="${a}" data-v="${i}">${n}</button>`).join(''));
/** Woman or Man, then four pages: the figure, the face, the mouth, the hair. Whatever does not fit scrolls. */
function bodyPanel(b) {
  const top = `<div class="gen">${[['f', 'Woman'], ['m', 'Man']].map(([k, n]) => `<button data-a="gender" data-v="${k}" class="${b.g === k ? 'on' : ''}">${n}</button>`).join('')}<u></u>${[['shape', 'Shape'], ['face', 'Face'], ['mouth', 'Mouth'], ['hair', 'Hair']].map(([k, n]) => `<button data-a="part" data-v="${k}" class="pt ${b.part === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  const more = { shape: '', face: opts('face', b.faces, b.face) + dots('skin', b.skins, b.skin), mouth: dots('lips', b.paints, b.lips), hair: opts('hair', b.hairs, b.hair) + dots('color', b.colors, b.color) }[b.part];
  return top + `<div class="scroll" id="page-${b.part}">${more}<div class="sl duo">${b.sliders.map(([k, n, v]) => `<label><span>${n}</span><input type="range" min="0" max="1" step="0.05" value="${v}" data-k="${k}" aria-label="${n}"></label>`).join('')}</div></div><div class="chips lo">${b.presets.map((n, i) => `<button data-a="shape" data-v="${i}">${n}</button>`).join('')}</div>`;
}
function wearPanel(w, coins) {
  return chips('part', w.slots, w.slot) + strip('s-' + w.slot, w.list.map((p) => `<button class="it ${p.on ? 'on' : ''}" data-a="try" data-v="${p.id}"><i style="background:linear-gradient(135deg,${hex(p.sw[0])} 50%,${hex(p.sw[1])} 50%)"></i><b>${p.name}</b><em>${p.owned ? (p.on ? 'Wearing' : 'Owned') : ICON.coin + fmt(p.cost)}</em></button>`).join('')) + `<div class="dye">${dots('dye', w.dyes, w.dye)}</div>`
    + (w.pay ? `<button class="btn sm buy ${coins < w.pay ? 'off' : ''}" data-a="pay">${coins < w.pay ? 'You need ' : 'Buy what you try on '}${ICON.coin}${fmt(w.pay)}</button>` : '<p class="tip">Tap to try on. Drag the rider to turn.</p>');
}
/** the sponsor's line under the course, and the list to choose from */
const dealLine = (d) => `<button class="deal" data-a="deals"><i style="background:${d ? d.col[0] : '#ffffff2e'};color:${d ? d.col[1] : '#fff'}">${d ? d.name[0] : '+'}</i><span><b>${d ? d.name : 'Choose a sponsor'}</b><small>${d ? `${d.goal} ${d.have}/${d.n}` : 'They pay for goals and give a perk'}</small></span><em>${d ? ICON.coin + fmt(d.pay) : ''}</em></button>`;
const dealPanel = (l) => `<div class="deals">${l.map((d) => `<button class="deal ${d.on ? 'on' : ''}" data-a="sign" data-v="${d.id}"><i style="background:${d.col[0]};color:${d.col[1]}">${d.name[0]}</i><span><b>${d.name}</b><small>${d.perk}</small><small>${d.goal} ${d.have}/${d.n}</small></span><em>${ICON.coin}${fmt(d.pay)}</em></button>`).join('')}</div><button class="btn sm" data-a="deals">Back</button>`;
export function menu(s) {
  const c = s.course; let body = ''; const keep = {}; for (const e of root.querySelectorAll('#menu .strip')) keep[e.id] = e.scrollLeft; for (const e of root.querySelectorAll('#menu .scroll')) keep[e.id] = e.scrollTop;
  const picker = (inner) => `<div class="sel"><button class="ib" data-a="step" data-v="-1" aria-label="Previous">${ICON.left}</button><div class="n">${inner}</div><button class="ib" data-a="step" data-v="1" aria-label="Next">${ICON.right}</button></div>`;
  if (s.tab === 'race' && s.deals.open) body = dealPanel(s.deals.list);
  else if (s.tab === 'race') body = chips('mode', s.modes.map((m) => [m.id, m.name]), s.mode) + picker(`<b>${c.name}</b><small>${c.locked ? `Finish top 3 on ${c.prev} to unlock` : `${s.modes.find((m) => m.id === s.mode).sub}`}</small>${c.locked ? '' : stars(c.stars)}<small>${c.best ? 'Best ' + clock(c.best) : `${c.sub} · ${(c.len / 1000).toFixed(1)} km`}${c.level && !c.locked ? ` · Rivals level ${c.level}` : ''}</small>`) + `<div class="dots">${s.dots.map((d) => `<i class="${d}"></i>`).join('')}</div>` + dealLine(s.deals.list.find((d) => d.on));
  else if (s.tab === 'up') body = `<div class="ups">${UPGRADES.map((u) => { const l = s.up[u.id], full = l >= UP_MAX; return `<div><span><b>${u.name}</b><small>${u.desc}</small></span><em>${[0, 1, 2, 3, 4].map((i) => `<i class="${i < l ? 'on' : ''}"></i>`).join('')}</em><button class="btn sm ${full || s.coins < UP_COST[l] ? 'off' : ''}" data-a="upgrade" data-v="${u.id}" ${full ? 'disabled' : ''}>${full ? 'Max' : ICON.coin + UP_COST[l]}</button></div>`; }).join('')}</div>`;
  else if (s.tab === 'body') body = bodyPanel(s.body); else if (s.tab === 'wear') body = wearPanel(s.wear, s.coins);
  else body = picker(`<b>${s.item.name}</b>${s.item.owned ? '<small>Equipped</small>' : `<button class="btn sm ${s.coins < s.item.cost ? 'off' : ''}" data-a="buy">${ICON.coin}${fmt(s.item.cost)}</button>`}`);
  const dressing = s.tab === 'body' || s.tab === 'wear';
  $('#menu').innerHTML = `<div class="mbar"><div><button class="ib" data-a="home" aria-label="All games">${ICON.home}</button><button class="ib" data-a="settings" aria-label="Settings">${ICON.gear}</button></div><div><span class="pill stp">${ICON.star}${s.stars}/${s.dots.length * 3}</span><span class="pill">${ICON.coin}${fmt(s.coins)}</span></div></div>
  ${dressing ? '' : '<div class="logo">RIDGE<em>LINE</em></div>'}<div class="gap"></div>
  <div class="panel"><div class="tabs">${TABS.map(([k, n]) => `<button data-a="tab" data-v="${k}" class="${s.tab === k ? 'on' : ''}">${n}</button>`).join('')}</div>${body}</div>
  <button class="btn go ${dressing ? 'mini' : ''}" data-a="play" ${c.locked ? 'disabled' : ''}>${c.locked ? ICON.lock + 'Locked' : 'Race'}</button>`;
  for (const e of root.querySelectorAll('#menu .strip')) { if (keep[e.id] != null) e.scrollLeft = keep[e.id]; else e.querySelector('.on')?.scrollIntoView({ block: 'nearest', inline: 'center' }); }
  for (const e of root.querySelectorAll('#menu .scroll')) e.scrollTop = keep[e.id] ?? 0;
}
/** the title over the winner's scene; a touch anywhere goes on to the results */
export function win(title) { $('#win').innerHTML = `<h1>${title}</h1><small>Tap to continue</small>`; show('win'); }
const STEER = ['calm', 'normal', 'quick'];
export function pause(s, inRace) {
  $('#pause').innerHTML = `<div class="card"><h1>${inRace ? 'Paused' : 'Settings'}</h1><button class="btn go" data-a="resume">${inRace ? 'Resume' : 'Done'}</button><div class="two"><button class="btn ${s.sound ? '' : 'off'}" data-a="sound">Sound ${s.sound ? 'on' : 'off'}</button><button class="btn ${s.music ? '' : 'off'}" data-a="music">Music ${s.music ? 'on' : 'off'}</button></div><button class="btn" data-a="steer">Steering: ${STEER[s.steer] ?? STEER[1]}</button><button class="btn" data-a="lefty">Buttons: ${s.lefty ? 'left' : 'right'} side</button><button class="btn" data-a="quality">Graphics: ${s.quality === 'low' ? 'light' : 'full'}</button>${inRace ? '<div class="two"><button class="btn" data-a="play">Restart</button><button class="btn red" data-a="menu">Quit</button></div>' : ''}<p class="one">One hand: flick up to jump, pull down to brake, double tap to hit or boost.</p></div>`;
}
export function over(s) {
  const title = s.wrecked ? 'Moto wrecked' : s.out ? 'Knocked out' : s.bust ? 'Busted' : s.show ? fmt(s.score) + ' points' : s.place === 1 ? 'You win!' : POS_NAMES[s.place - 1].toLowerCase() + ' place';
  $('#over').innerHTML = `<div class="card"><h1>${title}</h1>${s.wrecked ? '<p>Too many crashes. Checkpoints repair the motorcycle.</p>' : s.out ? '<p>You were last through the checkpoint.</p>' : s.bust ? '<p>The patrol got you. Keep moving, or knock them down.</p>' : stars(s.stars, 'lg')}
  ${s.show && !s.wrecked && s.stars < 3 ? `<p>Next star at ${fmt(s.need[s.stars])}</p>` : ''}${s.record ? '<div class="nb">New best time</div>' : ''}${s.unlocked ? `<div class="nb un">Unlocked: ${s.unlocked}</div>` : ''}
  ${s.wrecked || s.show ? '' : `<ol>${s.table.map((r) => `<li class="${r.me ? 'me' : ''}"><i style="background:${r.col}"></i><b>${r.name}</b><span>${r.t}</span></li>`).join('')}</ol>`}
  <div class="gr ${s.goal.done ? 'ok' : ''}">${ICON.star}<span>${s.goal.name}</span><b>${s.goal.done ? '+' + s.goal.pay : 'Missed'}</b></div>
  ${s.deal ? `<div class="gr ${s.deal.paid ? 'ok' : ''}">${ICON.star}<span>${s.deal.name}: ${s.deal.goal.toLowerCase()} ${s.deal.have}/${s.deal.n}</span><b>${s.deal.paid ? '+' + s.deal.paid : ''}</b></div>` : ''}
  ${s.level && s.level[0] !== s.level[1] ? `<p>Rivals ${s.level[1] > s.level[0] ? 'move up' : 'ease off'} to level ${s.level[1]}</p>` : ''}<div class="st"><div><b>${s.hits}</b>Hits landed</div><div><b>${s.tricks}</b>Tricks</div>${s.show ? '' : `<div><b>${s.downs}</b>Rivals down</div>`}<div><b>${s.crashes}</b>Crashes</div></div><div class="earn">${ICON.coin}+${s.coins}</div>${s.cost ? `<p>${[s.repairs && `Repairs −${s.repairs}`, s.fine && `Fine −${s.fine}`].filter(Boolean).join(' · ')}</p>` : ''}
  ${s.next ? '<button class="btn go" data-a="next">Next race</button>' : ''}<button class="btn ${s.next ? '' : 'go'}" data-a="play">${s.wrecked || s.out ? 'Try again' : 'Race again'}</button><button class="btn off" data-a="menu">Menu</button></div>`;
}
