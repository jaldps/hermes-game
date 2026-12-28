// Fingers on the glass. Every finger has its own job, so steering, jumping, boosting and braking can happen together:
//  - a finger on the steering side (or the only finger, anywhere) steers from where it lands;
//  - a finger on a button works that button and may slide on to the next one without lifting;
//  - any further finger on empty glass works the nearest button, so a near miss still counts.
// With one hand, the steering finger does it all: flick up = jump / trick, pull down = brake / drift, double tap = hit whoever is in reach, otherwise boost.
const SLOP = 14, STAY = 40, PULL = 58, FLICK = 34, WINDOW = 90;

/** o: { input, buttons: { jump, boost, brake, hit } elements, double(): what a double tap does now, live(): riding now?, first(): a touch before the ride starts, span(): finger travel for a full lean, lefty(), pad(x, y, v, braking) / pad(null), curve(v) } */
export function touch(o) {
  const F = new Map(), I = o.input, B = Object.entries(o.buttons); let lag = 0, tap = null;
  const now = () => performance.now(), steerer = () => { for (const f of F.values()) if (f.job === 'steer') return f; return null; };
  const near = (el, x, y) => { const r = el.getBoundingClientRect(); return r.width ? Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2) - r.width / 2 : 1e9; };
  const hit = (x, y, slop) => { let k = null, m = slop; for (const [n, el] of B) { const d = near(el, x, y); if (d < m) { m = d; k = n; } } return k; };
  const lit = (k, on) => { const el = o.buttons[k]; if (on) el.classList.add('dn'); else if (![...F.values()].some((f) => f.on === k)) el.classList.remove('dn'); };
  const flash = (k) => { lit(k, true); setTimeout(() => lit(k, false), 160); };
  const fire = (k) => { if (k === 'jump') I.jump = 0.14; else if (k === 'boost') I.boost = 0.4; else if (k === 'hit') I.hit = 0.25; };
  const brakes = () => { I.brake = now() < lag || [...F.values()].some((f) => f.on === 'brake'); };
  /** the brake lets go a moment late, so brake then jump in one slide still counts as both */
  const off = (f) => { const k = f.on; f.on = null; if (!k) return; lit(k, false); if (k === 'brake') { lag = now() + 140; setTimeout(brakes, 150); } brakes(); };
  const set = (f, k) => { if (f.on === k) return; off(f); f.on = k; if (k) { lit(k, true); fire(k); } brakes(); };

  function begin(f, t) {   // starts steering from where the finger is now
    f.job = 'steer'; f.x0 = f.x; f.y0 = f.y; f.log = [[t, f.x, f.y]]; f.armed = true; f.t = t; I.steer = 0; o.pad(f.x, f.y, 0, false);
  }
  function down(e, quiet) {
    const last = tap; if (e.isPrimary && !quiet) release();   // the first finger of a new touch: nothing else can still be down
    const t = e.timeStamp, x = e.clientX, y = e.clientY, f = { id: e.pointerId, x, y, sx: x, sy: y, at: t, job: 'spare', on: null, home: o.lefty() ? x > innerWidth / 2 : x < innerWidth / 2 }, k = hit(x, y, SLOP), s = steerer(); F.set(f.id, f);
    if (k) { f.job = 'button'; if (!quiet) set(f, k); return; }
    if (!s || (f.home && !s.home)) {
      if (s) { off(s); s.job = 'spare'; } begin(f, t);
      if (!quiet && last && t - last.t < 300 && Math.hypot(x - last.x, y - last.y) < 70) { const w = o.double(); fire(w); flash(w); tap = null; }
    } else if (!quiet) { const w = hit(x, y, 170) ?? 'jump'; if (w === 'brake') { f.job = 'button'; set(f, w); } else { fire(w); flash(w); } }
  }
  function move(e) {
    const f = F.get(e.pointerId); if (!f) { if (e.buttons && !e.target.closest?.('[data-a]')) down(e, true); return; }   // still down after a pause: it goes on from here
    f.x = e.clientX; f.y = e.clientY; const t = e.timeStamp;   // the time of the stroke itself, so a slow frame does not turn a flick into a drag
    if (f.job === 'button') { const k = hit(f.x, f.y, 0); if (k) set(f, k); else if (f.on && near(o.buttons[f.on], f.x, f.y) > STAY) off(f); return; }
    if (f.job !== 'steer') return;
    // sideways: how far from where it landed; near the edge of the glass less travel is needed, and the centre follows a finger that goes too far
    const S = o.span(), room = Math.max(44, Math.min(S, f.x < f.x0 ? f.x0 - 8 : innerWidth - 8 - f.x0)); let d = f.x - f.x0; if (Math.abs(d) > room) { if (room === S) f.x0 = f.x - Math.sign(d) * S; d = Math.sign(d) * room; } const v = d / room; I.steer = o.curve(v);
    // up and down
    // the browser hands over a whole frame's strokes at once: look at each of them, and count a finger that lay still as having been there until just now
    const part = e.getCoalescedEvents?.() ?? [], first = part[0]?.timeStamp || t, z = f.log[f.log.length - 1]; if (first - z[0] > WINDOW) z[0] = first - 16; for (const c of part.slice(0, -1)) f.log.push([c.timeStamp || t, c.clientX, c.clientY]);
    f.log.push([t, f.x, f.y]); while (f.log.length > 1 && t - f.log[0][0] > WINDOW) f.log.shift();
    let rise = 0, side = 0; for (const [, x, y] of f.log) if (y - f.y > rise) { rise = y - f.y; side = Math.abs(x - f.x); }
    if (f.armed && rise > FLICK && rise > side * 1.3) { f.armed = false; if (f.on) off(f); fire('jump'); flash('jump'); } else if (!f.armed && rise < 6) f.armed = true;
    const dy = f.y - f.y0; if (f.on === 'brake' ? dy < PULL * 0.6 : dy > PULL && dy > Math.abs(f.x - f.sx) * 0.35) { if (f.on) off(f); else set(f, 'brake'); }
    if (!f.on) f.y0 += dy * (1 - Math.exp(-(t - f.t) / 1100)); f.t = t; o.pad(f.x0, f.y0, v, f.on === 'brake');   // a thumb that slowly sinks is not a brake
  }
  function up(e) {
    const f = F.get(e.pointerId); if (!f) return; F.delete(f.id); off(f); if (f.job !== 'steer') return;
    tap = e.type === 'pointerup' && e.timeStamp - f.at < 200 && Math.hypot(f.x - f.sx, f.y - f.sy) < 16 ? { t: e.timeStamp, x: f.x, y: f.y } : null; I.steer = 0;
    const next = [...F.values()].reverse().find((q) => q.job === 'spare'); if (next) begin(next, e.timeStamp); else o.pad(null);
  }
  /** lets go of everything: pause, end of the race, a call coming in */
  function release() { F.clear(); lag = 0; tap = null; I.steer = 0; I.brake = false; I.jump = I.boost = I.hit = 0; for (const [, el] of B) el.classList.remove('dn'); o.pad(null); }
  addEventListener('pointerdown', (e) => { if (e.target.closest?.('[data-a]')) return; o.first(); if (o.live()) down(e); });
  addEventListener('pointermove', (e) => { if (o.live()) move(e); });
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, up);
  addEventListener('blur', release);
  return { release, steering: () => !!steerer(), fingers: F };
}
