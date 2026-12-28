// Everything the story shows on top of the picture: dialogue, answers, the day planner, the phone, shops, jobs and the wall of endings.
export const $ = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; }, esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const money = (n) => '$' + Math.round(n).toLocaleString('en-US');
export function createScreens({ audio, S, save, quiet }) {
  const root = $('<div id="story" hidden></div>'); document.getElementById('ui').before(root); const dark = $('<div class="s-dark"></div>'), fxc = $('<canvas class="s-fx"></canvas>'), box = $('<button class="s-say p" hidden aria-live="polite"><b></b><p></p><i>▾</i></button>'), ask = $('<div class="s-ask p" hidden></div>'), bar = $('<div class="s-bar" hidden></div>'), chips = $('<div class="s-chips"></div>'), over = $('<div class="s-over"></div>'), tap = $('<div class="s-tap p" hidden></div>'); root.append(tap, dark, fxc, box, ask, over, bar, chips);
  let typing = false, tm = 0, cur = null, parts = [], raf = 0; const sound = audio.sfx, rm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const click = (el, map) => { el.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; audio.unlock(); sound.click(); const i = b.dataset.a.indexOf(':'), k = i < 0 ? b.dataset.a : b.dataset.a.slice(0, i); map[k]?.(i < 0 ? undefined : b.dataset.a.slice(i + 1), b); }); return el; };
  const speed = () => [38, 22, 0][S.set.talk ?? 1];
  function next() { if (!cur) return; audio.unlock(); if (typing) { typing = false; clearTimeout(tm); box.querySelector('p').textContent = cur.text; box.classList.add('ok'); if (S.set.autotalk) tm = setTimeout(next, 700 + cur.text.length * 34); return; } const c = cur; cur = null; clearTimeout(tm); c.r(); }
  const still = () => performance.now() - (ui.dragged ?? -999) > 250; box.addEventListener('click', () => { if (still()) next(); }); tap.addEventListener('click', () => { if (cur && still()) next(); });
  const ui = {
    encoreControl(name, change) {
      root.querySelector('.encore-control')?.remove();
      if (!change) return;
      const button = document.createElement('button');
      button.className = 'btn encore-control';
      button.style.cssText = 'position:absolute;right:calc(10px + var(--sr));top:calc(60px + var(--st));pointer-events:auto;z-index:12';
      const display = on => {
        button.setAttribute('aria-pressed',String(on));
        button.textContent = name + ' · Hand motion ' + (on ? 'ON' : 'OFF');
        button.style.background = on ? '#992452' : '#271b2c';
        button.style.color = '#fff';
      };
      display(false);
      button.onpointerdown = e => e.stopPropagation();
      button.onclick = e => {
        e.stopPropagation();
        const on = button.getAttribute('aria-pressed') !== 'true';
        change(on);
        display(on);
      };
      root.append(button);
    },
    root, click, typing: () => typing,
    show(on) { root.hidden = !on; if (!on) { this.say(null); this.choices(null); this.clear(); bar.hidden = true; dark.style.opacity = 0; } },
    /** Where the picture may use the screen freely. */
    free() { const W = innerWidth, H = innerHeight, land = W > H; if (over.dataset.free) { const [x, y, w, h] = over.dataset.free.split(',').map(Number); return { x: W * x, y: H * y, w: W * w, h: H * h }; } if (land && H <= 460 && over.querySelector('.hub')) return { x: 0, y: 6, w: W * 0.48, h: H - 6 }; /* a phone lying down: the planner sits beside her */ const b = !box.hidden || !ask.hidden ? (land ? Math.min(150, H * 0.3) : Math.min(190, H * 0.25)) : 0; ui.k = (ui.k ?? 0) + ((b || Math.min(ui.keep || 0, H * 0.52)) - (ui.k ?? 0)) * 0.12; const top = land ? 6 : 46; return { x: 0, y: top, w: W, h: H - top - ui.k }; },
    say(o) {
      clearTimeout(tm); typing = false; if (!o) { const c = cur; cur = null; box.hidden = tap.hidden = true; c?.r(); return; } box.hidden = tap.hidden = false; root.classList.toggle('cine', true); box.className = 's-say p ' + (o.kind ?? (o.id === 'me' ? 'me' : '')); box.querySelector('b').textContent = o.who ?? ''; const p = box.querySelector('p'); p.textContent = '';
      return new Promise((r) => { if (o.skip?.()) { r(); return; } cur = { ...o, r }; typing = true; let i = 0, syl = 0; const T = o.text, step = () => { if (!typing) return; const v = speed(); if (!v) { i = T.length; } else i++; p.textContent = T.slice(0, i); if (o.voice && i % 3 === 1 && /[a-z]/i.test(T[i - 1] ?? '')) sound.voice(o.voice.f, syl++ + T.length); if (i >= T.length) { typing = false; box.classList.add('ok'); if (S.set.autotalk) tm = setTimeout(next, 900 + T.length * 34); return; } tm = setTimeout(step, /[.,!?;:]/.test(T[i - 1]) ? v * 5 : v); }; step(); });
    },
    /** The words go when the acting goes on without them. */
    hush() { if (!cur) box.hidden = tap.hidden = true; },
    choices(list, tags) { if (!list) { ask.hidden = true; ask.textContent = ''; const r = ui.ar; ui.ar = null; r?.(0); return; } box.hidden = tap.hidden = true; ask.hidden = false; ask.innerHTML = list.map((t, i) => `<button data-a="i:${i}" style="--i:${i}">${tags?.[i] ? `<small>${esc(tags[i])}</small>` : ''}${esc(t)}</button>`).join(''); return new Promise((r) => { ui.ar = r; }); },
    /** Give an answer for the player: an old scene is being watched again. */
    pick(i) { const b = ask.children[i]; if (b && ui.ar) b.click(); },
    loading(on) { root.classList.toggle('busy', on); }, dark(k) { const v = k < 0.004 ? 0 : k; if (v !== ui.dk) { ui.dk = v; dark.style.opacity = v; } },
    flash() { const f = document.getElementById('flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); },
    burst(k) { if (rm && k !== 'rain') return; const W = innerWidth, H = innerHeight, R = Math.random, n = { confetti: 110, hearts: 26, rain: 150, phones: 16 }[k]; if (!n) return; for (let i = 0; i < n; i++) parts.push(k === 'confetti' ? { k, x: R() * W, y: -R() * H * 0.7 - 10, vx: (R() - 0.5) * 60, vy: 120 + R() * 150, r: R() * 6, w: 5 + R() * 6, c: ['#ffd23f', '#ff4a6a', '#3ad0ff', '#ffffff', '#b45aff'][i % 5], t: 5 } : k === 'hearts' ? { k, x: W * (0.25 + R() * 0.5), y: H * (0.7 + R() * 0.3), vx: (R() - 0.5) * 30, vy: -50 - R() * 70, r: R() * 6, w: 12 + R() * 16, c: ['#ff4a7a', '#ff86a8', '#ffd0dc'][i % 3], t: 3.5 + R() } : k === 'rain' ? { k, x: R() * W * 1.2, y: R() * H - H, vx: -110, vy: 900 + R() * 400, w: 14 + R() * 16, c: '#cfe0ff', t: 7, loop: 1 } : { k, x: R() * W, y: H * (0.55 + R() * 0.35), vx: 0, vy: 0, w: 30 + R() * 50, c: '#ffffff', t: 0.35, d: i * 0.07 }); if (!raf) { last = performance.now(); raf = requestAnimationFrame(draw); } },
    calm() { parts = []; },
    /** The way back to the director's camera, shown while the player holds it. */
    lens(on) { ui.lensOn = on; let b = root.querySelector('.s-lens'); if (!on) { b?.remove(); return; } if (b) return; b = $('<button class="s-lens p">Give the camera back</button>'); b.addEventListener('click', () => { ui.lens(false); ui.onLens?.(); }); root.append(b); },
    /** Small notes of what changed. */
    note(t, c = '') { const e = $(`<span class="${c}">${t}</span>`); chips.append(e); while (chips.children.length > 4) chips.firstChild.remove(); setTimeout(() => e.remove(), 2600); },
    top(h, map) { bar.hidden = !h; if (h) { const n = $(`<div class="s-bar">${h}</div>`); click(n, map ?? {}); bar.replaceChildren(...n.childNodes); bar.onclick = null; bar.map = map; } },
    over(html, map = {}, free) { over.replaceChildren(); if (free) over.dataset.free = free.join(','); else delete over.dataset.free; if (!html) return null; const el = click($(`<div class="s-in">${html}</div>`), map); over.append(el); return el; },
    clear() { ui.over(null); },
    page(title, html, map = {}, back) { bar.hidden = true; return ui.over(`<div class="s-page p"><div class="bar0"><button class="btn ic" data-a="back" aria-label="Back">←</button><h2>${title}</h2></div><div class="scroll"><div class="in">${html}</div></div></div>`, { back, ...map }); },
    ring(p) { let el = root.querySelector('#s-ring'); if (!p) { el?.remove(); return; } if (!el) { el = $('<div id="s-ring"></div>'); root.append(el); } el.style.left = p.x + 'px'; el.style.top = p.y + 'px'; el.style.setProperty('--r', Math.max(0.4, p.r)); },
  };
  bar.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b) { audio.unlock(); sound.click(); bar.map?.[b.dataset.a]?.(b); } });
  ask.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || !ui.ar) return; audio.unlock(); sound.click(); const i = +b.dataset.a.slice(2), r = ui.ar; ui.ar = null; b.classList.add('on'); clearTimeout(ui.pt); setTimeout(() => { ask.hidden = true; ask.textContent = ''; r(i); }, 180); });
  addEventListener('keydown', (e) => { if (root.hidden) return; if ((e.key === ' ' || e.key === 'Enter') && cur && document.activeElement?.tagName !== 'BUTTON') { e.preventDefault(); next(); } else if (/^[1-4]$/.test(e.key) && ui.ar) ask.children[+e.key - 1]?.click(); });
  let last = 0; function draw(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; const W = innerWidth, H = innerHeight, k = Math.min(2, devicePixelRatio || 1); if (fxc.width !== Math.round(W * k) || fxc.height !== Math.round(H * k)) { fxc.width = Math.round(W * k); fxc.height = Math.round(H * k); } const c = fxc.getContext('2d'); c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, W, H);
    parts = parts.filter((p) => { if (p.d > 0) { p.d -= dt; return true; } p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.loop && p.y > H) { p.y = -20; p.x = Math.random() * W * 1.2; } c.globalAlpha = Math.min(1, Math.max(0, p.t) * (p.k === 'phones' ? 3 : 1.4)); c.fillStyle = c.strokeStyle = p.c;
      if (p.k === 'confetti') { p.r += dt * 5; c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.fillRect(-p.w / 2, -p.w / 2 * Math.abs(Math.cos(p.r * 1.3)), p.w, p.w * Math.abs(Math.cos(p.r * 1.3))); c.restore(); } else if (p.k === 'hearts') { const s = p.w, x = p.x + Math.sin(p.t * 3 + p.r) * 8, y = p.y; c.beginPath(); c.moveTo(x, y + s * 0.3); c.bezierCurveTo(x - s * 0.6, y - s * 0.15, x - s * 0.3, y - s * 0.55, x, y - s * 0.22); c.bezierCurveTo(x + s * 0.3, y - s * 0.55, x + s * 0.6, y - s * 0.15, x, y + s * 0.3); c.fill(); } else if (p.k === 'rain') { c.globalAlpha *= 0.4; c.lineWidth = 1.3; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x + 2.4, p.y - p.w); c.stroke(); } else { const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.w); g.addColorStop(0, '#fff'); g.addColorStop(1, '#ffffff00'); c.fillStyle = g; c.fillRect(p.x - p.w, p.y - p.w, p.w * 2, p.w * 2); } return p.t > 0; });
    c.globalAlpha = 1; raf = parts.length && !root.hidden ? requestAnimationFrame(draw) : (c.clearRect(0, 0, W, H), 0);
  }
  return ui;
}
