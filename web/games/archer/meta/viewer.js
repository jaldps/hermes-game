// Tank viewer: close look at a tank with finger controls, shared by tank select, shop, and the winner's scene.
// Drag turns the tank (and moves the view up / down once zoomed in), pinch / wheel / buttons zoom, PARKED / DRIVE switches the animation.
// It only fills `match.view` (read by Match._viewCam every frame) and turns the tank's root.
import { clamp, damp } from '../core/util.js';

const MAX = 5;
const I = {
  stand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M9.5 17V7.5h3.4a2.9 2.9 0 0 1 0 5.8H9.5" stroke-linejoin="round"/></svg>',
  walk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="12" width="19" height="7" rx="3.5"/><path d="M6 12V8h8v4M14 9l7-2.5"/><circle cx="7" cy="15.5" r=".6"/><circle cx="12" cy="15.5" r=".6"/><circle cx="17" cy="15.5" r=".6"/></svg>',
  full: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
};

/** o: { match(), hero(match) -> Character, frac (its place across the screen, 0..1), top, bottom (screen fractions kept above and below),
 *       base: { H, feet } | null (start from this framing), yaw, spin (slow turn until the first touch), walk, solo(on) | null, click } */
export function createViewer(o) {
  const v = { zoom: 1, pan: 0, frac: o.frac ?? 0.5, top: o.top ?? 0.07, bottom: o.bottom ?? 0.86, base: o.base ?? null, anim: 'pose', rate: 5 };
  const p = new Map(); let node = null, raf = 0, last = 0, yaw = o.yaw ?? -0.42, vel = 0, touched = false, gap = 0, solo = false;
  const touch = () => { if (!touched) { touched = true; node?.classList.add('used'); } v.rate = 14; };
  /** zoom about a height on the screen (0 top .. 1 bottom): what is there stays there */
  const zoomTo = (z, f = 0.34) => { if (v.base) f = Math.min(f, 0.36);   // from the wide winner shot: towards the turret, not the ground
    z = clamp(z, 1, MAX); const H = v.H ?? 3; v.pan += (f - 0.5) * (H / z - H / v.zoom); v.zoom = z; if (z === 1) v.pan = 0; };
  const bar = document.createElement('div'); bar.className = 'viewbar';
  bar.innerHTML = `${o.walk ? `<span class="seg"><button data-v="pose" class="on">${I.stand}PARKED</button><button data-v="walk">${I.walk}DRIVE</button></span>` : ''}<span class="seg"><button data-v="out" aria-label="Zoom out">−</button><button data-v="in" aria-label="Zoom in">+</button></span>${o.solo ? `<span class="seg"><button data-v="solo" aria-label="Full view">${I.full}</button></span>` : ''}`;
  bar.addEventListener('click', (e) => {
    const b = e.target.closest('[data-v]'); if (!b) return; const k = b.dataset.v; touch(); o.click?.();
    if (k === 'in' || k === 'out') zoomTo(v.zoom * (k === 'in' ? 1.45 : 1 / 1.45));
    else if (k === 'solo') { solo = !solo; b.classList.toggle('on', solo); o.solo(solo); v.frac = solo ? 0.5 : o.frac ?? 0.5; v.bottom = solo ? 0.85 : o.bottom ?? 0.86; v.rate = 6; }
    else { v.anim = k; bar.querySelectorAll('[data-v=pose],[data-v=walk]').forEach((x) => x.classList.toggle('on', x === b)); }
  });
  const spread = () => { const [a, b] = [...p.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  const down = (e) => {
    if (e.target.closest('button, .hero-panel, .shop-panel, .shop-inspect, .topbar, .viewbar, .res-wrap')) return;
    p.set(e.pointerId, { x: e.clientX, y: e.clientY }); touch(); vel = 0; if (p.size === 2) gap = spread();
    try { node.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ }
  };
  const move = (e) => {
    const q = p.get(e.pointerId); if (!q) return; const dx = e.clientX - q.x, dy = e.clientY - q.y; q.x = e.clientX; q.y = e.clientY;
    if (p.size === 1) { yaw += dx * 0.011; vel = dx * 0.33; if (v.zoom > 1) v.pan += dy / window.innerHeight * (v.H ?? 3) / v.zoom; }
    else if (p.size === 2) { const g = spread(), [a, b] = [...p.values()]; if (gap > 8) zoomTo(v.zoom * g / gap, (a.y + b.y) / 2 / window.innerHeight); gap = g; }
  };
  const up = (e) => { p.delete(e.pointerId); if (p.size === 2) gap = spread(); };
  const wheel = (e) => { if (e.target.closest('.hero-panel, .shop-panel, .res-wrap')) return; e.preventDefault(); touch(); zoomTo(v.zoom * Math.exp(-e.deltaY * 0.0014), e.clientY / window.innerHeight); };
  const loop = (now) => {
    raf = requestAnimationFrame(loop); const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!p.size) { vel = damp(vel, touched || !o.spin ? 0 : 0.45, 2.5, dt); yaw += vel * dt; }
    const m = o.match(), c = m && o.hero(m); if (!c) return; if (m.view !== v) m.view = v; c.root.rotation.y = yaw;
  };
  return {
    view: v, bar, get touched() { return touched; },
    mount(n) {
      node = n; n.style.touchAction = 'none'; n.addEventListener('pointerdown', down); n.addEventListener('pointermove', move); n.addEventListener('wheel', wheel, { passive: false });
      for (const k of ['pointerup', 'pointercancel']) n.addEventListener(k, up); last = performance.now(); raf = requestAnimationFrame(loop);
    },
    stop() {
      cancelAnimationFrame(raf); bar.remove(); const m = o.match(); if (m?.view === v) { m.view = null; const c = o.hero(m); if (c) c.root.rotation.y = 0; }
      if (node) { node.removeEventListener('pointerdown', down); node.removeEventListener('pointermove', move); node.removeEventListener('wheel', wheel); for (const k of ['pointerup', 'pointercancel']) node.removeEventListener(k, up); }
    },
  };
}
