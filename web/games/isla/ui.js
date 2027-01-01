// Every screen and every label. The game tells it what happened; it never decides anything.
import { UPGRADES, FISH, price } from './config.js';
import { t } from './i18n.js';
const S = (d, x = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${x}>${d}</svg>`;
export const ICON = {
  coin: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.5" fill="#c97a12"/><circle cx="12" cy="11" r="10" fill="#ffc94d"/><circle cx="12" cy="11" r="7" fill="none" stroke="#e0951f" stroke-width="1.6"/><path d="M8.2 11.4c2-2.9 4.800-2.900 6.600-.6l1.700-1.500v4.200l-1.700-1.400c-1.800 2.200-4.600 2.200-6.600-.7z" fill="#b96d0c"/></svg>',
  pause: S('<path d="M8 5v14M16 5v14" stroke-width="3.4"/>'), gear: S('<circle cx="12" cy="12" r="3.2"/><path d="M12 2.800v3M12 18.200v3M2.800 12h3M18.200 12h3M5.500 5.500l2.100 2.100M16.400 16.400l2.100 2.100M18.500 5.500l-2.100 2.100M7.600 16.400l-2.100 2.100"/>'),
  arms: S('<path d="M4 15c0-5 1-9 4-10l3 1-1 3-2 0 0 3c2-2 6-2.500 8-1 3 2 3 7-1 8-4 1-8 1-11-.5z" fill="currentColor" fill-opacity=".2"/>', 'class="i"'), legs: S('<path d="M9 3c0 5-1 7-1 10l-4 6c2 2 6 2 7-1l2-6M13 3c1 4 1 6 1 9l6 4c0 3-3 4-5 3l-5-3" fill="currentColor" fill-opacity=".2"/>', 'class="i"'),
  lungs: S('<path d="M12 3v8M12 11l-3 2M12 11l3 2M8.500 7C5 9 3.500 14 4 18.500c2.500 1.500 5 .5 5-2V9c0-1 0-2-.5-2zM15.500 7c3.500 2 5 7 4.500 11.500-2.500 1.500-5 .5-5-2V9c0-1 0-2 .5-2z" fill="currentColor" fill-opacity=".2"/>', 'class="i"'), bag: S('<path d="M5 9h14l1.500 11h-17zM8.500 9c0-7 7-7 7 0M5 13h14M8 9l1 11M16 9l-1 11M12 9v11" fill="currentColor" fill-opacity=".14"/>', 'class="i"'),
  knife: S('<path d="M4 20l5-5M9 15l-2-2L17 3c3 2 4 6 2 8l-6 6z" fill="currentColor" fill-opacity=".2"/>', 'class="i"'), eyes: S('<path d="M2.500 12c4-7 15-7 19 0-4 7-15 7-19 0z" fill="currentColor" fill-opacity=".16"/><circle cx="12" cy="12" r="3.200"/>', 'class="i"'),
  bait: S('<path d="M3 9c3-4 8-4 11 0l3-2.500v5L14 9c-3 4-8 4-11 0z" fill="currentColor" fill-opacity=".3"/><path d="M12 15v5m-3-2.500l3 3 3-3"/>'), eat: S('<path d="M7 3v7M4.500 3v4c0 3 5 3 5 0V3M7 10v11M16 21V3c4 1 4 9 0 10"/>'),
  fin: '<svg viewBox="0 0 54 54"><circle cx="27" cy="27" r="25" fill="#06202a" fill-opacity=".85" stroke="#ff5140" stroke-width="3"/><path d="M14 37c3-12 9-20 20-23-3 7-2 15 4 23z" fill="#dfe9ec"/><path d="M11 40c5-4 8 3 13 0s8 3 13 0 4 0 6 0" stroke="#7fd0dc" stroke-width="3" fill="none" stroke-linecap="round"/></svg>',
};
const $ = (q) => document.querySelector(q), money = (n) => Math.floor(n).toLocaleString();
export class UI {
  constructor(act, pics) { this.a = act; this.pics = pics; this.r = $('#ui'); this.sayN = 0; this.text = {}; }
  clear() { this.r.innerHTML = ''; this.hudOn = false; }
  on(q, f) { const e = this.r.querySelector(q); e.addEventListener('click', f); return e; }
  menu(s) {
    this.clear(); this.r.innerHTML = `<div id="menu"><div><h1>${t('title')}</h1><p>${t('sub')}</p></div><div class="foot"><div class="seg" id="who"><button data-k="m" class="${s.who === 'm' ? 'on' : ''}">${t('who_m')}</button><button data-k="f" class="${s.who === 'f' ? 'on' : ''}">${t('who_f')}</button></div><button class="go" id="go">${s.trips ? t('cont') : t('start')}</button></div></div><div id="corner"><button class="ic" id="set" aria-label="${t('pause')}">${ICON.gear}</button></div>`;
    this.on('#go', this.a.start); this.on('#set', this.a.pause); this.r.querySelectorAll('#who button').forEach((b) => b.addEventListener('click', () => { this.a.set('who', b.dataset.k); this.r.querySelectorAll('#who button').forEach((x) => x.classList.toggle('on', x === b)); }));
  }
  shop(s, popped) {
    this.clear(); const e = document.createElement('div'); e.className = 'sheet'; if (popped) e.style.animation = 'none';
    e.innerHTML = `<div class="hd"><h2>${t('camp')}</h2><span class="money">${ICON.coin}<span id="cash">${money(s.coins)}</span></span></div><div class="ups">${UPGRADES.map((u) => { const l = s.levels[u.id], full = l >= u.max, p = price(u, l); return `<button class="up ${!full && s.coins >= p ? 'can' : ''} ${popped === u.id ? 'pop' : ''}" data-k="${u.id}">${ICON[u.id]}<b>${t(u.id)}</b><small>${t('d_' + u.id)}</small><div class="pr"><span>${full ? t('max') : ICON.coin + money(p)}</span><span class="pips">${Array.from({ length: u.max }, (_, i) => `<i class="${i < l ? 'on' : ''}"></i>`).join('')}</span></div></button>`; }).join('')}</div><div class="row"><div class="st">${s.streak > 1 ? `${t('streak')}<b>${s.streak}</b>` : `${t('record')}<b>${Math.floor(s.best)} ${t('m')}</b>`}</div><button class="go" id="sea">${t('sea')}</button></div>`;
    this.r.append(e); const c = document.createElement('div'); c.id = 'corner'; c.innerHTML = `<button class="ic" id="set" aria-label="${t('pause')}">${ICON.pause}</button>`; this.r.append(c); this.on('#set', this.a.pause); this.on('#sea', this.a.sea); e.querySelectorAll('.up').forEach((b) => b.addEventListener('click', () => this.a.buy(b.dataset.k)));
  }
  /** Opens the catch one fish at a time; done() when the last one is empty. */
  openCatch(bag, head, done, auto) {
    this.clear(); const e = document.createElement('div'); e.className = 'sheet tap'; e.id = 'open'; let i = 0, cut = false, sum = 0, busy = 0;
    e.innerHTML = `<h2>${head}</h2><div class="fish"></div><div class="val"></div><div class="dots">${bag.length > 1 ? bag.map((b) => `<img src="${this.pics[FISH[b.kind].id]}" alt="">`).join('') : ''}</div><button class="go" hidden>${t('go_shop')}</button>`; this.r.append(e);
    const F = e.querySelector('.fish'), V = e.querySelector('.val'), dots = e.querySelectorAll('.dots img');
    const show = () => { cut = false; const b = bag[i]; F.className = 'fish'; F.innerHTML = `<img src="${this.pics[FISH[b.kind].id]}" alt="">`; V.innerHTML = `<small>${t(FISH[b.kind].id)} · ${t('open')}</small>`; dots[i]?.classList.add('on'); };
    const tap = () => {
      if (this.a.now() < busy) return; const b = bag[i];
      if (!cut) { cut = true; busy = this.a.now() + 0.26; F.classList.add('cut'); const n = Math.min(12, b.coins); for (let k = 0; k < n; k++) { const c = document.createElement('div'); c.className = 'c'; const a = (k + 0.5) / n * 3.14 - 3.14; c.style.cssText = `--x:${Math.cos(a) * (50 + 60 * ((k * 7) % 5) / 5)}px;--y:${Math.sin(a) * (26 + 44 * ((k * 3) % 4) / 4)}px;--w:${k * 28}ms`; c.innerHTML = ICON.coin; F.append(c); } sum += b.coins; V.innerHTML = `+${money(b.coins)}<small>${b.lucky ? t('lucky') : t('inside')}</small>`; this.a.cut(b); if (i === bag.length - 1) { e.querySelector('.go').hidden = false; } return; }
      if (i < bag.length - 1) { i++; show(); } else { e.removeEventListener('pointerdown', tap); done(); }
    };
    show(); e.addEventListener('pointerdown', tap); this.tapOpen = tap; if (auto) return;
  }
  over(s, info) {
    this.clear(); const e = document.createElement('div'); e.id = 'over'; const lost = info.fish ? t(info.fish > 1 ? 'lost' : 'lost1', { n: info.fish, c: money(info.lost) }) : t('lost0');
    e.innerHTML = `<h1>${t('dead')}</h1><div class="far">${t('dead_far', { m: Math.max(1, Math.round(info.land)) })}</div><p>${lost}${info.streak > 1 ? `<br>${t('streakWas', { n: info.streak })}` : ''}</p><p class="tip">${t(info.tip)}</p><p class="keep">${t('keep')}</p><button class="go" id="wake">${t('wake')}</button>`; this.r.append(e); this.on('#wake', this.a.wake);
  }
  pause(s, atSea) {
    const e = document.createElement('div'); e.id = 'pause'; const seg = (k, list) => `<div class="opt">${t(k === 'who' ? 'body' : k === 'mute' ? 'sound' : k)}<div class="seg" data-o="${k}">${list.map(([v, n]) => `<button data-v="${v}" class="${String(s[k]) === String(v) ? 'on' : ''}">${t(n)}</button>`).join('')}</div></div>`;
    e.innerHTML = `<h1>${t('pause')}</h1><button class="go" id="res">${t('resume')}</button>${seg('mood', [['calm', 'calm'], ['normal', 'normal'], ['fierce', 'fierce']])}${seg('who', [['m', 'who_m'], ['f', 'who_f']])}${seg('quality', [['high', 'high'], ['low', 'low']])}${seg('mute', [['false', 'on'], ['true', 'off']])}<button class="ghost" id="exit">${t('exit')}</button>${atSea ? `<p class="warn">${t('leave')}</p>` : ''}`;
    this.r.append(e); this.on('#res', this.a.resume); this.on('#exit', this.a.exit); e.querySelectorAll('.seg button').forEach((b) => b.addEventListener('click', () => { const k = b.parentElement.dataset.o, v = b.dataset.v; this.a.set(k, k === 'mute' ? v === 'true' : v); b.parentElement.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); }));
  }
  unpause() { $('#pause')?.remove(); }
  hud(size) {
    this.clear(); this.hudOn = true; this.text = {};
    this.r.innerHTML = `<div id="hud"><div id="stick"><i></i></div><div id="air"><svg viewBox="0 0 58 58"><circle cx="29" cy="29" r="24" stroke="rgba(0,24,32,.4)"/><circle class="v" cx="29" cy="29" r="24" pathLength="100" stroke-dasharray="100 100" transform="rotate(-90 29 29)"/></svg></div>
    <div id="fight"><svg viewBox="0 0 150 150"><circle cx="75" cy="75" r="56" stroke="rgba(0,24,32,.5)"/><circle class="v" cx="75" cy="75" r="56" pathLength="100" stroke-dasharray="0 100" transform="rotate(-90 75 75)"/><path class="arw" d="M75 2l16 20H82v15H68V22H59z" fill="#fff" stroke="#06202a" stroke-width="3"/></svg></div>
    <div id="dist"><b>0</b><i>${t('m')}</i><small></small></div><div id="bag">${'<span></span>'.repeat(size)}</div><div id="corner"><button class="ic" id="set" aria-label="${t('pause')}">${ICON.pause}</button></div>
    <div id="smell"><svg viewBox="0 0 40 40" role="img" aria-label="${t('current')}"><circle cx="20" cy="20" r="18.500" fill="#06202a" fill-opacity=".55" stroke="#fff" stroke-opacity=".2" stroke-width="2"/><path class="arw" d="M20 7l7 9h-4.500v4c0 5-5 4-5 9v3h-4v-4c0-6 5-5 5-9v-3H13z" fill="#8fe6ee"/></svg></div>
    <div id="eye">${ICON.fin}</div><div id="say"></div><div id="hint"></div><div id="acts"><button id="eat" class="off">${ICON.eat}${t('eat')}</button><button id="bait" class="off">${ICON.bait}${t('bait')}</button></div></div>`;
    this.on('#set', this.a.pause); for (const k of ['eat', 'bait']) { const b = this.r.querySelector('#' + k); b.addEventListener('pointerdown', (e) => { e.stopPropagation(); this.a[k](); }); }
    const q = (s) => this.r.querySelector(s); this.e = { dist: q('#dist b'), rec: q('#dist small'), bag: q('#bag'), air: q('#air'), airV: q('#air .v'), fight: q('#fight'), fightV: q('#fight .v'), fightA: q('#fight .arw'), eye: q('#eye'), cur: q('#smell .arw'), eat: q('#eat'), bait: q('#bait'), hint: q('#hint'), stick: q('#stick'), knob: q('#stick i'), say: q('#say') };
  }
  _t(k, el, v) { if (this.text[k] !== v) { this.text[k] = v; el.textContent = v; } }
  bag(list) { [...this.e.bag.children].forEach((c, i) => { const b = list[i]; c.className = b ? 'on' : ''; c.innerHTML = b ? `<img src="${this.pics[FISH[b.kind].id]}" alt="">` : ''; }); this.e.bag.classList.toggle('full', list.length >= this.e.bag.children.length); }
  hint(s) { if (!this.hudOn || this.hintText === s && this.e.hint.classList.contains('on') === !!s) return; this.hintText = s; if (s) this.e.hint.textContent = s; this.e.hint.classList.toggle('on', !!s); }
  say(a, b = '', bad = false, time = 1.8) { if (!this.hudOn) return; this.e.say.innerHTML = `<div class="on ${bad ? 'bad' : ''}" style="--t:${time}s"><b>${a}</b>${b ? `<small>${b}</small>` : ''}</div>`; }
  /** p: player on screen, f: fraction values. Runs every frame, so it only touches what changed. */
  frame(v) {
    const e = this.e; if (!this.hudOn) return; this._t('d', e.dist, String(Math.max(0, Math.round(v.land)))); this._t('r', e.rec, v.best > 1 ? `${t('record')} ${Math.floor(v.best)} ${t('m')}` : '');
    e.air.style.left = e.fight.style.left = v.px + 'px'; e.air.style.top = e.fight.style.top = v.py + 'px'; e.air.classList.toggle('on', v.breath < 0.97 && !v.fight); e.air.classList.toggle('low', v.breath < 0.3 || v.tired); e.airV.setAttribute('stroke-dasharray', `${Math.round(v.breath * 100)} 100`);
    e.fight.classList.toggle('on', !!v.fight); if (v.fight) { e.fightV.setAttribute('stroke-dasharray', `${Math.round(Math.max(0, Math.min(1, v.fight.p)) * 100)} 100`); e.fightA.setAttribute('transform', `rotate(${v.fight.dir * 57.3 + 180} 75 75)`); e.fight.classList.toggle('good', v.fight.against > 0.2); }
    e.cur.setAttribute('transform', `rotate(${v.current * 57.3} 20 20)`); e.eat.classList.toggle('off', !v.canEat); e.bait.classList.toggle('off', !v.canBait); e.bait.classList.toggle('hot', v.danger >= 2);
    e.eye.classList.toggle('on', !!v.eye); e.eye.classList.toggle('hot', v.danger >= 2); if (v.eye) { e.eye.style.left = v.eye.x + 'px'; e.eye.style.top = v.eye.y + 'px'; }
  }
  stick(on, x, y, kx, ky, fast) { if (!this.hudOn) return; const s = this.e.stick; s.classList.toggle('on', on); if (on) { s.style.left = x + 'px'; s.style.top = y + 'px'; this.e.knob.style.transform = `translate(${kx}px,${ky}px)`; s.classList.toggle('fast', fast); } }
}
