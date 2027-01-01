// DOM HUD + screens.
import { CITIES, POWERS, MODES } from './config.js';
import { svg } from './icons.js';
const $ = id => document.getElementById(id);
export { $ };

let boardKey = '';
export function updateBoard(list, player) {
  const top = list.slice(0, 5);
  const showMe = player && !top.includes(player);
  const key = top.map(t => t.id + ':' + t.count + ':' + t.alive).join('|') + (showMe ? '|me' + player.rank + ':' + player.count : '');
  if (key === boardKey) return; boardKey = key;
  let h = '';
  const row = t => `<div class="r${t === player ? ' me' : ''}${t.alive ? '' : ' dead'}"><span class="n">${t.rank}</span><span class="d" style="background:${t.hex}"></span><span class="nm">${t.isPlayer ? 'You' : t.name}</span><span class="sc">${t.alive ? t.count : 'KO'}</span></div>`;
  for (const t of top) h += row(t);
  if (showMe) h += '<div class="sep"></div>' + row(player);
  $('board').innerHTML = h;
}
export function resetBoard() { boardKey = ''; }
let lastTime = '';
export function setTime(s) {
  const v = Math.max(0, Math.ceil(s)); const txt = Math.floor(v / 60) + ':' + String(v % 60).padStart(2, '0');
  if (txt !== lastTime) { $('timeTxt').textContent = txt; lastTime = txt; }
  $('timer').classList.toggle('low', v <= 10);
}
let lastCount = -1, bumpT = 0;
export function setCount(n, rank, color) {
  if (n !== lastCount) { $('countTxt').textContent = n; if (n > lastCount) { const el = $('countTxt'); el.classList.add('bump'); clearTimeout(bumpT); bumpT = setTimeout(() => el.classList.remove('bump'), 90); } lastCount = n; }
  $('rankTxt').textContent = '#' + rank;
  $('mycount').style.setProperty('--team', color);
}
export function setKills(n) { $('killTxt').textContent = n; }
export function banner(html) { const b = $('banner'); b.innerHTML = html; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show'); }
let msT = 0;
export function milestone(html, color) { const m = $('milestone'); m.innerHTML = html; m.style.color = color || '#fff'; m.classList.add('on'); clearTimeout(msT); msT = setTimeout(() => m.classList.remove('on'), 1400); }
export function feed(html) {
  const f = $('feed'); const d = document.createElement('div'); d.className = 'f'; d.innerHTML = html; f.prepend(d);
  while (f.children.length > 3) f.lastChild.remove();
  setTimeout(() => { d.style.transition = 'opacity .4s'; d.style.opacity = '0'; setTimeout(() => d.remove(), 450); }, 2600);
}
let toastT = 0;
export function toast(icon, title, text, color) {
  const t = $('toast'); t.innerHTML = `${svg(icon)}<div><b>${title}</b><span>${text}</span></div>`; t.style.setProperty('--c', color); t.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2200);
}
// running power-ups with a shrinking bar; the chips are rebuilt only when the set changes
let fxKey = '';
export function setPowers(t) {
  let key = ''; if (t) for (const k in POWERS) if (t[k] > 0) key += k + ' ';
  if (key !== fxKey) {
    fxKey = key; let h = ''; for (const k in POWERS) if (key.includes(k)) h += `<div class="f" style="--c:${POWERS[k].color}">${svg(k)}${POWERS[k].name}<i data-k="${k}"></i></div>`;
    $('fxbar').innerHTML = h;
  }
  if (key) for (const el of $('fxbar').getElementsByTagName('i')) el.style.transform = `scaleX(${(t[el.dataset.k] / POWERS[el.dataset.k].time).toFixed(3)})`;
}
// tug-of-war bar while the player fights
let duelKey = '';
export function setDuel(me, foe, share) {
  const key = foe ? foe.id + ':' + me.count + ':' + foe.count + ':' + Math.round(share * 50) : '';
  if (key === duelKey) return; const fresh = duelKey.split(':')[0] !== key.split(':')[0]; duelKey = key;
  if (fresh) show('duel', !!foe); if (!foe) return;
  $('duelMe').textContent = me.count; $('duelFoe').textContent = foe.count; $('duelBar').style.width = (share * 100).toFixed(0) + '%';
  const t = share > 0.62 ? 'SWALLOW THEM!' : share > 0.52 ? 'KEEP PUSHING!' : share > 0.45 ? 'CLASH!' : 'RUN!';
  if ($('duelTxt').textContent !== t) $('duelTxt').textContent = t;
  if (fresh) { $('duelMe').style.color = $('duelBar').style.background = me.hex; $('duelFoe').style.color = foe.hex; $('duelBar').parentNode.style.background = foe.hex; }
}
export function clearFeed() { $('feed').innerHTML = ''; }
export function countPop(t) { const c = $('count'); c.textContent = t; c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); }
export function show(id, on) { $(id).classList.toggle('hidden', !on); }
export function setCoins(n) { for (const el of document.querySelectorAll('.coinTxt')) el.textContent = n; }

// person icon for skin cards
export function personSVG(color, hat) {
  const hats = {
    none: '<path d="M20 9l3 4 5-5 5 5 3-4-1 8H21z" fill="#ffcc19" stroke="#1b2140" stroke-width="1.5" stroke-linejoin="round"/>',
    cap: '<path d="M19 15a9 7 0 0 1 18 0z" fill="#ff4757" stroke="#1b2140" stroke-width="1.5"/><rect x="31" y="13" width="9" height="3" rx="1.5" fill="#ff4757" stroke="#1b2140" stroke-width="1.2"/>',
    tophat: '<rect x="21" y="2" width="14" height="12" rx="1" fill="#22252e"/><rect x="17" y="13" width="22" height="3" rx="1.5" fill="#22252e"/><rect x="21" y="10" width="14" height="2.5" fill="#e03131"/>',
    party: '<path d="M22 15l6-14 6 14z" fill="#ff6bcb" stroke="#1b2140" stroke-width="1.5" stroke-linejoin="round"/><circle cx="28" cy="2" r="2.5" fill="#ffe066"/>',
    viking: '<path d="M19 16a9 8 0 0 1 18 0z" fill="#adb5bd" stroke="#1b2140" stroke-width="1.5"/><path d="M19 13l-5-7 2 9z M37 13l5-7-2 9z" fill="#fff4d6" stroke="#1b2140" stroke-width="1.2"/>',
    halo: '<ellipse cx="28" cy="5" rx="9" ry="3" fill="none" stroke="#ffd23f" stroke-width="3"/>',
  };
  return `<svg viewBox="0 0 56 56"><ellipse cx="28" cy="52" rx="12" ry="3" fill="rgba(27,33,64,.2)"/>
  <rect x="20.5" y="36" width="6" height="15" rx="3" fill="${color}" stroke="#1b2140" stroke-width="1.6" style="filter:brightness(.8)"/><rect x="29.5" y="36" width="6" height="15" rx="3" fill="${color}" stroke="#1b2140" stroke-width="1.6" style="filter:brightness(.8)"/>
  <rect x="13" y="25" width="5" height="14" rx="2.5" fill="${color}" stroke="#1b2140" stroke-width="1.6" transform="rotate(12 15 25)"/><rect x="38" y="25" width="5" height="14" rx="2.5" fill="${color}" stroke="#1b2140" stroke-width="1.6" transform="rotate(-12 41 25)"/>
  <rect x="18" y="23" width="20" height="18" rx="9" fill="${color}" stroke="#1b2140" stroke-width="1.8"/>
  <circle cx="28" cy="17" r="8" fill="${color}" stroke="#1b2140" stroke-width="1.8"/><circle cx="25" cy="15" r="2.2" fill="rgba(255,255,255,.55)"/>
  ${hat ? hats[hat] || '' : ''}</svg>`;
}
export function medalSVG(rank, label = rank) {
  const c = rank === 1 ? ['#ffe36a', '#f2a900', '#c47f00'] : rank === 2 ? ['#f1f4fa', '#b8c2d6', '#8794ad'] : rank === 3 ? ['#ffc28a', '#d9822b', '#a85a14'] : ['#dfe5f2', '#aab4c8', '#7d88a0'];
  return `<svg viewBox="0 0 96 96"><path d="M30 4h14l8 30H38z" fill="#ff5d6c"/><path d="M66 4H52l-8 30h14z" fill="#3aa0ff"/>
  <circle cx="48" cy="58" r="32" fill="${c[2]}"/><circle cx="48" cy="56" r="30" fill="${c[1]}"/><circle cx="48" cy="56" r="23" fill="${c[0]}" stroke="${c[2]}" stroke-width="2"/>
  <text x="48" y="66" text-anchor="middle" font-family="Lilita One" font-size="28" fill="${c[2]}">${label}</text>
  <path d="M30 40a24 24 0 0 1 14-8" stroke="rgba(255,255,255,.7)" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;
}
export function cityCard(city, owned, coins, mode) {
  $('cityName').textContent = city.name;
  const sel = document.querySelector('.citysel');
  sel.classList.toggle('locked', !owned);
  const who = mode === 'trial' ? 'No rivals' : `${city.bots} rivals · ${['Easy', 'Medium', 'Hard'][CITIES.indexOf(city)]}`;
  $('cityInfo').innerHTML = (owned ? `<div class="cinfo">${who}</div>` : `<div class="cinfo">LOCKED · <span class="coin"></span>${city.price}${coins >= city.price ? ' — TAP TO BUY' : ''}</div>`) + `<div class="crule">${city.ruleTxt}</div>`;
  $('btnPlay').textContent = owned ? 'PLAY' : (coins >= city.price ? 'UNLOCK' : 'LOCKED');
}
export function modeTabs(mode, pick) {
  $('modes').innerHTML = MODES.map(m => `<button data-id="${m.id}" class="${m.id === mode ? 'on' : ''}">${m.name}</button>`).join('');
  for (const b of $('modes').children) b.onclick = () => pick(b.dataset.id);
}
// small status pill next to the KO counter
let goalKey = '';
export function setGoal(icon, text, bad = false) {
  const key = text + bad; if (key === goalKey) return; goalKey = key;
  show('goal', !!text); $('goal').classList.toggle('bad', bad); if (text) $('goal').innerHTML = svg(icon) + text;
}
// rows: { text, before, have, goal, done, pay }; the bars grow from `before` to `have`
export function missionRows(el, rows) {
  el.innerHTML = rows.map(m => `<div class="mi${m.done ? ' done' : ''}"><i style="transform:scaleX(${m.before / m.goal})"></i><span>${m.text}</span><b>${m.done ? `<span class="coin"></span>+${m.pay}` : m.have + '/' + m.goal}</b></div>`).join('');
  requestAnimationFrame(() => requestAnimationFrame(() => { [...el.querySelectorAll('i')].forEach((i, k) => { i.style.transform = `scaleX(${rows[k].have / rows[k].goal})`; }); }));
}
