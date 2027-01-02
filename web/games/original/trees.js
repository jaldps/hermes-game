// Roost trees: one grows where each sky ends (a way-tree with three lanterns) and the Great Tree ends the
// journey. They stand in a farther plane than the rocks (pale, no collision); birds perch on their branches.
import { mulberry32, lerp, css, mix } from './util.js';
import { glowPush } from './glow.js';

const cache = new Map();
// A tree in local units: trunk base at 0,0, y up is negative.
export function treeShape(seed, H) {
  const key = seed + ':' + H; let T = cache.get(key); if (T) return T;
  const R = mulberry32(seed * 131 + 7), limbs = [], leaves = [], tips = [];
  const grow = (x, y, a, len, w, d) => {
    const bend = (R() - 0.5) * 0.5, mx = x + Math.cos(a) * len * 0.5, my = y + Math.sin(a) * len * 0.5;
    const a2 = a + bend, ex = mx + Math.cos(a2) * len * 0.5, ey = my + Math.sin(a2) * len * 0.5, w2 = w * 0.66;
    limbs.push([x, y, mx - Math.sin(a) * bend * len * 0.15, my + Math.cos(a) * bend * len * 0.15, ex, ey, w, w2, a, a2]);
    if (d <= 2) tips.push([ex, ey]);
    if (d === 0) { leaves.push([ex, ey, H * (0.045 + R() * 0.035)]); return; }
    if (d <= 2 && R() < 0.7) leaves.push([mx, my - w, H * (0.035 + R() * 0.03)]);
    const n = d > 3 ? 3 : 2;
    for (let i = 0; i < n; i++) {
      const f = n === 1 ? 0 : i / (n - 1) - 0.5;
      let na = a2 + f * (1.25 + R() * 0.45) + (R() - 0.5) * 0.22; na = lerp(na, na < -Math.PI / 2 ? -Math.PI * 0.94 : -Math.PI * 0.06, 0.1); // crowns spread sideways
      grow(ex, ey, na, len * (0.68 + R() * 0.14), w2, d - 1);
    }
  };
  grow(0, 0, -Math.PI / 2 - 0.06, H * 0.34, H * 0.052, 4);
  // perches: highest twig tips first, kept apart so landed birds can be counted
  const gap = H * 0.036, perches = [];
  tips.sort((a, b) => a[1] - b[1]);
  for (const p of tips) if (!perches.some(q => Math.abs(q[0] - p[0]) < gap && Math.abs(q[1] - p[1]) < gap)) perches.push(p);
  for (const l of limbs) for (const k of [0.35, 0.7]) { const p = [lerp(l[0], l[4], k), lerp(l[1], l[5], k) - l[6] * 0.5]; if (p[1] < -H * 0.34 && !perches.some(q => Math.abs(q[0] - p[0]) < gap && Math.abs(q[1] - p[1]) < gap)) perches.push(p); }
  let w = 0, top = 0; for (const l of leaves) { w = Math.max(w, Math.abs(l[0]) + l[2]); top = Math.min(top, l[1] - l[2]); }
  T = { limbs, leaves, perches, w, top, H }; cache.set(key, T); return T;
}

// world position of perch i
export function perchAt(t, i, out) { const T = treeShape(t.seed, t.H), p = T.perches[i % T.perches.length], k = (i / T.perches.length) | 0; out.x = t.x + p[0] + k * 1.6; out.y = t.y + p[1] - 0.6; return out; }

const _a = [0, 0, 0], _b = [0, 0, 0], _d = [0, 0, 0], LAMP = [255, 196, 110];
// t = { x, y, seed, H, lamps (0-3 lit, -1 = none hung), glow (0..1 warmth of the Great Tree) }
export function drawTree(c, V, P, t, camX) {
  const T = treeShape(t.seed, t.H), s = V.s, X = (t.x - camX) * s, Y = t.y * s;
  if (X + T.w * s < -40 || X - T.w * s > V.w + 40) return;
  const sway = Math.sin(V.t * 0.7 + t.seed) * 0.35, far = t.lamps >= 0 ? 0.42 : 0.16;
  const px = (x, y) => X + (x + sway * (y / T.H) * (y / T.H)) * s, py = y => Y + y * s;
  mix(P.near, P.fog, far, _a); mix(P.near, P.fog, far + 0.16, _b); mix(_b, P.rim, 0.3, _d);
  const big = t.lamps < 0;
  // foliage behind, limbs, foliage in front, then the sun side catches the light
  for (let pass = 0; pass < 4; pass++) {
    c.fillStyle = css(pass === 1 ? _a : pass === 3 ? _d : _b, pass === 3 ? 0.45 : 1); c.beginPath();
    if (pass === 1) {
      for (const l of T.limbs) {
        const n0x = -Math.sin(l[8]) * l[6], n0y = Math.cos(l[8]) * l[6], n1x = -Math.sin(l[9]) * l[7], n1y = Math.cos(l[9]) * l[7];
        c.moveTo(px(l[0] + n0x, l[1] + n0y), py(l[1] + n0y)); c.quadraticCurveTo(px(l[2] + (n0x + n1x) / 2, l[3]), py(l[3] + (n0y + n1y) / 2), px(l[4] + n1x, l[5] + n1y), py(l[5] + n1y));
        c.lineTo(px(l[4] - n1x, l[5] - n1y), py(l[5] - n1y)); c.quadraticCurveTo(px(l[2] - (n0x + n1x) / 2, l[3]), py(l[3] - (n0y + n1y) / 2), px(l[0] - n0x, l[1] - n0y), py(l[1] - n0y)); c.closePath();
      }
      c.fill(); c.beginPath(); // joints are filled apart, so opposite windings cannot punch holes
      for (const l of T.limbs) { const jx = px(l[4], l[5]), jy = py(l[5]), jr = l[7] * s; c.moveTo(jx + jr, jy); c.arc(jx, jy, jr, 0, 6.283); }
      c.fill(); c.beginPath();
      const r = T.H * 0.052; // buttress roots
      c.moveTo(px(-r * 2.6, 0), py(1.5)); c.quadraticCurveTo(px(-r, 0), py(-r * 0.4), px(-r * 0.9, 0), py(-r * 2.4)); c.lineTo(px(r * 0.9, 0), py(-r * 2.4)); c.quadraticCurveTo(px(r, 0), py(-r * 0.4), px(r * 2.6, 0), py(1.5)); c.closePath();
    } else {
      const sun = P.sunX * V.w > X ? 1 : -1;
      for (let i = pass === 2 ? 1 : 0; i < T.leaves.length; i += pass === 2 ? 2 : 1) { // each tuft: a flat cloud of three lobes
        const l = T.leaves[i], x = px(l[0], l[1]), y = py(l[1]), r = l[2] * s;
        if (pass === 3) { const hx = x + sun * 0.42 * r, hy = y - 0.5 * r; c.moveTo(hx + 0.72 * r, hy); c.ellipse(hx, hy, 0.72 * r, 0.3 * r, 0, 0, 6.283); continue; }
        c.moveTo(x + 1.5 * r, y); c.ellipse(x, y, 1.5 * r, 0.72 * r, 0, 0, 6.283);
        c.moveTo(x - 0.5 * r + 0.8 * r, y - 0.45 * r); c.ellipse(x - 0.5 * r, y - 0.45 * r, 0.8 * r, 0.62 * r, 0, 0, 6.283);
        c.moveTo(x + 0.55 * r + 0.7 * r, y - 0.35 * r); c.ellipse(x + 0.55 * r, y - 0.35 * r, 0.7 * r, 0.52 * r, 0, 0, 6.283);
      }
    }
    c.fill();
  }
  if (big) { // the Great Tree is dressed with small lights that warm up as the flock comes home
    for (let i = 0; i < T.leaves.length; i += 3) { const l = T.leaves[i]; glowPush((px(l[0], l[1])) / s, t.y + l[1] + l[2], 0.9 + 0.2 * Math.sin(V.t * 2 + i), 0.25 + 0.6 * t.glow, LAMP); }
    return;
  }
  // three lanterns: one lights for every star earned crossing this sky
  for (let i = 0; i < 3; i++) {
    const lx = (i - 1) * T.H * 0.3, ly = -T.H * (i === 1 ? 0.4 : 0.47), x = px(lx, ly) + Math.sin(V.t * 1.6 + i) * 0.25 * s, y = py(ly), on = i < t.lamps;
    c.strokeStyle = css(_a); c.lineWidth = Math.max(1, 0.16 * s); c.beginPath(); c.moveTo(px(lx, ly), y - T.H * 0.16 * s); c.lineTo(x, y - 1.1 * s); c.stroke();
    c.fillStyle = on ? '#ffd58a' : css(_a); c.beginPath(); c.ellipse(x, y, 0.95 * s, 1.25 * s, 0, 0, 6.283); c.fill();
    c.fillStyle = css(P.near); c.fillRect(x - 0.6 * s, y - 1.4 * s, 1.2 * s, 0.34 * s); c.fillRect(x - 0.6 * s, y + 1.1 * s, 1.2 * s, 0.34 * s);
    if (on) glowPush(x / s, y / s, 3.2, 0.95, LAMP);
  }
}
