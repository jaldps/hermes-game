// Procedural canvas textures (tileable where needed). All generated once per biome and cached.
import * as THREE from 'three';
import { mulberry, makeNoise } from './rng.js';
import { packMap, heightOf } from './surface.js';

const cache = new Map();
function mk(key, w, h, fn, { repeat = true, srgb = true, mip = true } = {}) {
  if (cache.has(key)) return cache.get(key);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); fn(g, w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (!mip) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; }
  cache.set(key, t);
  return t;
}
export const canvasTex = (w, h, fn, opts) => { const t = mk('once', w, h, fn, opts); cache.delete('once'); return t; };

function wrapDraw(w, h, x, y, r, fn) {
  for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) {
    const px = x + ox * w, py = y + oy * h;
    if (px + r < 0 || px - r > w || py + r < 0 || py - r > h) continue;
    fn(px, py);
  }
}
const C = new THREE.Color();
function shade(c, k) { C.set(c); C.r = Math.min(1, C.r * k); C.g = Math.min(1, C.g * k); C.b = Math.min(1, C.b * k); return '#' + C.getHexString(); }
function rgb(c) { const n = parseInt((c.length === 4 ? '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3] : c).slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }

/** seamless multi-octave noise field written into ImageData, colouring by palette ramp */
function noiseFill(g0, W0, H0, seed, pal, scale = 4, oct = 5, contrast = 1.0) {
  // computed at half resolution then upscaled (noise is low-frequency anyway)
  const w = W0 >> 1, h = H0 >> 1; const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d');
  const N = makeNoise(seed); const img = g.createImageData(w, h); const d = img.data;
  const P = pal.map(rgb);
  const f = (x, y) => N.fbm(x / w * scale, y / h * scale, oct);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    // seamless blend of four offset samples
    const a = f(x, y), b = f(x - w, y), c = f(x, y - h), e = f(x - w, y - h);
    const fx = x / w, fy = y / h;
    let v = a * (1 - fx) * (1 - fy) + b * fx * (1 - fy) + c * (1 - fx) * fy + e * fx * fy;
    v = Math.max(0, Math.min(0.9999, 0.5 + v * 0.9 * contrast));
    const t = v * (P.length - 1), i = Math.floor(t), q = t - i;
    const p0 = P[i], p1 = P[i + 1] || p0; const k = (y * w + x) * 4;
    d[k] = p0[0] + (p1[0] - p0[0]) * q; d[k + 1] = p0[1] + (p1[1] - p0[1]) * q; d[k + 2] = p0[2] + (p1[2] - p0[2]) * q; d[k + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  g0.imageSmoothingEnabled = true; g0.drawImage(cv, 0, 0, W0, H0);
}
function speckle(g, w, h, R, cols, n, sz, alpha = [0.25, 0.75]) {
  for (let i = 0; i < n; i++) {
    const x = R() * w, y = R() * h, r = sz * (0.4 + R());
    g.fillStyle = shade(cols[Math.floor(R() * cols.length)], 0.8 + R() * 0.4);
    g.globalAlpha = alpha[0] + R() * (alpha[1] - alpha[0]);
    wrapDraw(w, h, x, y, r, (px, py) => { g.beginPath(); g.ellipse(px, py, r, r * (0.6 + R() * 0.4), R() * 3, 0, 7); g.fill(); });
  }
  g.globalAlpha = 1;
}
function pebbles(g, w, h, R, cols, n, r0, r1) {
  for (let i = 0; i < n; i++) {
    const x = R() * w, y = R() * h, r = r0 + R() * (r1 - r0), rot = R() * 3, el = 0.6 + R() * 0.4;
    const c = cols[Math.floor(R() * cols.length)];
    wrapDraw(w, h, x, y, r * 2, (px, py) => {
      g.globalAlpha = 0.45; g.fillStyle = 'rgba(0,0,0,0.6)';
      g.beginPath(); g.ellipse(px + r * 0.25, py + r * 0.3, r, r * el, rot, 0, 7); g.fill();
      g.globalAlpha = 1;
      const gr = g.createRadialGradient(px - r * 0.3, py - r * 0.35, r * 0.1, px, py, r * 1.1);
      gr.addColorStop(0, shade(c, 1.35)); gr.addColorStop(0.6, c); gr.addColorStop(1, shade(c, 0.6));
      g.fillStyle = gr; g.beginPath(); g.ellipse(px, py, r, r * el, rot, 0, 7); g.fill();
    });
  }
  g.globalAlpha = 1;
}
function blades(g, w, h, R, cols, n, l0, l1, wd = 1.3) {
  g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = R() * w, y = R() * h, l = l0 + R() * (l1 - l0), a = R() * Math.PI * 2;
    g.strokeStyle = shade(cols[Math.floor(R() * cols.length)], 0.8 + R() * 0.45); g.globalAlpha = 0.5 + R() * 0.5; g.lineWidth = wd * (0.6 + R() * 0.8);
    const cx = Math.cos(a) * l, cy = Math.sin(a) * l, bend = (R() - 0.5) * l * 0.6;
    wrapDraw(w, h, x, y, l, (px, py) => { g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + cx * 0.5 - cy * bend / l, py + cy * 0.5 + cx * bend / l, px + cx, py + cy); g.stroke(); });
  }
  g.globalAlpha = 1;
}
function leaves(g, w, h, R, cols, n, s0, s1) {
  for (let i = 0; i < n; i++) {
    const x = R() * w, y = R() * h, s = s0 + R() * (s1 - s0), a = R() * 7;
    const c = cols[Math.floor(R() * cols.length)];
    wrapDraw(w, h, x, y, s * 2, (px, py) => {
      g.save(); g.translate(px, py); g.rotate(a);
      g.fillStyle = 'rgba(30,15,5,0.35)'; g.beginPath(); g.ellipse(s * 0.2, s * 0.25, s, s * 0.5, 0, 0, 7); g.fill();
      g.fillStyle = shade(c, 0.85 + R() * 0.3); g.beginPath();
      g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * 0.75, s, 0); g.quadraticCurveTo(0, s * 0.75, -s, 0); g.fill();
      g.strokeStyle = shade(c, 0.6); g.lineWidth = 0.8; g.beginPath(); g.moveTo(-s, 0); g.lineTo(s, 0); g.stroke();
      g.restore();
    });
  }
}

// ------------------------------------------------------------------ ground (off-trail)
export function groundTexture(b, id) {
  return mk('ground_' + id, 512, 512, (g, w, h) => {
    const R = mulberry(17 + id.length * 7);
    noiseFill(g, w, h, 5 + id.length, [shade(b.grass[4], 0.9), b.grass[1], b.grass[0], b.grass[2], b.grass[3]], 5, 5, 1.3);
    if (id === 'desert') {
      speckle(g, w, h, R, b.dirt, 2500, 2.5, [0.15, 0.45]);
      // wind ripples
      g.strokeStyle = 'rgba(120,50,20,0.10)'; g.lineWidth = 2;
      for (let k = 0; k < 26; k++) { const y0 = R() * h; for (const oy of [-h, 0, h]) { g.beginPath(); for (let x = 0; x <= w; x += 8) { const y = y0 + oy + Math.sin(x * 0.03 + k) * 6; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } }
      pebbles(g, w, h, R, b.rock, 160, 1.5, 4.5);
      blades(g, w, h, R, b.blade, 260, 4, 10, 1.1);
    } else if (id === 'autumn') {
      speckle(g, w, h, R, b.grass, 1400, 5, [0.2, 0.6]);
      blades(g, w, h, R, b.blade, 1600, 4, 10);
      leaves(g, w, h, R, ['#d0661e', '#e09a2a', '#b4401c', '#c9a23a', '#8a4a1e', '#e2b84a', '#9a2e14'], 900, 4, 8);
    } else if (id === 'village') {
      speckle(g, w, h, R, b.grass, 1600, 4, [0.2, 0.6]);
      blades(g, w, h, R, b.blade, 2600, 4, 11);
      pebbles(g, w, h, R, b.rock, 140, 2, 6);
    } else {
      speckle(g, w, h, R, b.grass, 1500, 5, [0.2, 0.55]);
      blades(g, w, h, R, b.blade, 5200, 4, 11);
      // clover / moss blobs
      speckle(g, w, h, R, ['#5d8a2a', '#77a03a', '#3d6a1e'], 260, 6, [0.25, 0.5]);
      pebbles(g, w, h, R, ['#8a7a66', '#a39484'], 40, 1.5, 3.5);
    }
  });
}

// ------------------------------------------------------------------ trail surface
export function trailTexture(b, id) {
  return mk('trail_' + b.trail + id, 512, 512, (g, w, h) => {
    const R = mulberry(91 + id.length * 3);
    if (b.trail === 'cobble') {
      noiseFill(g, w, h, 33, ['#9d978c', '#b5aea2', '#c4bdb0'], 6, 3);
      // staggered rounded setts
      const rows = 8, cols = 7, cw = w / cols, ch = h / rows;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols + 1; c++) {
        const x = (c + (r % 2) * 0.5) * cw + (R() - 0.5) * 6, y = (r + 0.5) * ch + (R() - 0.5) * 5;
        const rw = cw * (0.40 + R() * 0.06), rh = ch * (0.38 + R() * 0.06);
        const base = b.dirt[Math.floor(R() * b.dirt.length)];
        wrapDraw(w, h, x, y, cw, (px, py) => {
          g.fillStyle = 'rgba(60,55,45,0.35)'; g.beginPath(); g.roundRect(px - rw + 3, py - rh + 4, rw * 2, rh * 2, rh * 0.8); g.fill();
          const gr = g.createRadialGradient(px - rw * 0.3, py - rh * 0.4, 2, px, py, rw * 1.3);
          gr.addColorStop(0, shade(base, 1.18)); gr.addColorStop(0.65, base); gr.addColorStop(1, shade(base, 0.72));
          g.fillStyle = gr; g.beginPath(); g.roundRect(px - rw, py - rh, rw * 2, rh * 2, rh * 0.8); g.fill();
        });
      }
      speckle(g, w, h, R, ['#7d776c', '#e8e2d6'], 900, 1.6, [0.1, 0.35]);
      return;
    }
    if (b.trail === 'road') {   // asphalt for the light version; the full one is drawn from roadMap()
      const c = id === 'desert' ? ['#5f5955', '#645e5a', '#69635e'] : ['#58595a', '#5e5e5f', '#646463']; noiseFill(g, w, h, 27, c, 6, 4, 0.7); speckle(g, w, h, R, ['#7c7975', '#474543', '#73716d', '#504e4c'], 9000, 1.5, [0.3, 0.65]); return;
    }
    noiseFill(g, w, h, 21 + id.length, [shade(b.dirt[3], 0.85), b.dirt[1], b.dirt[0], b.dirt[2], b.dirt[4] || b.dirt[2]], 6, 5, 1.2);
    speckle(g, w, h, R, b.dirt, 2600, 3.5, [0.15, 0.55]);
    if (id === 'desert') {
      pebbles(g, w, h, R, ['#e8b890', '#a85a34', '#f0d0b0', '#8a4224', '#c47a4a'], 380, 1.5, 5);
    } else {
      const st = b.dirt.map((c, i) => '#' + new THREE.Color(c).lerp(new THREE.Color(b.rock[i % b.rock.length]), 0.45).getHexString()); // stones share the colour of the soil
      pebbles(g, w, h, R, st, 260, 1.2, 4); pebbles(g, w, h, R, st, 9, 5, 8);
    }
    // dry cracks
    g.strokeStyle = 'rgba(40,20,10,0.25)'; g.lineWidth = 1.2;
    for (let k = 0; k < 18; k++) { let x = R() * w, y = R() * h; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 6; s++) { x += (R() - 0.5) * 30; y += (R() - 0.5) * 30; g.lineTo(x, y); } g.stroke(); }
    if (id === 'autumn') leaves(g, w, h, R, ['#c0561a', '#d89a2a', '#9a3014', '#6a3a14'], 120, 3, 6);
  });
}


/** a field of numbers that repeats, from a few octaves of value noise */
function field(w, h, seed, fx, fy, oct = 4, gain = 0.5) {
  const R = mulberry(seed), H = new Float32Array(w * h); let amp = 1, sum = 0;
  for (let o = 0; o < oct; o++, fx *= 2, fy *= 2, amp *= gain) {
    if (fx > w / 2 || fy > h / 2) break; const G = Float32Array.from({ length: fx * fy }, () => R()); sum += amp;
    for (let y = 0; y < h; y++) { const v = y / h * fy, j = Math.floor(v), t = v - j, ty = t * t * (3 - 2 * t), a = j * fx, b = ((j + 1) % fy) * fx; for (let x = 0; x < w; x++) { const u = x / w * fx, i = Math.floor(u), q = u - i, tx = q * q * (3 - 2 * q), i1 = (i + 1) % fx, p = G[a + i], r = G[b + i]; const top = p + (G[a + i1] - p) * tx; H[y * w + x] += amp * (top + (r + (G[b + i1] - r) * tx - top) * ty); } }
  }
  for (let i = 0; i < H.length; i++) H[i] /= sum; return H;
}
const keep = (key, fn) => { if (!cache.has(key)) cache.set(key, fn()); return cache.get(key); };
/** rounded stones pressed into a field: H gets the height, B (optional) the shade of each stone */
function stones(H, B, w, h, R, n, r0, r1, lift, shadeOf) {
  for (let k = 0; k < n; k++) {
    const cx = R() * w, cy = R() * h, r = r0 + R() * R() * (r1 - r0), e = 0.7 + R() * 0.6, a = R() * 3.14, ca = Math.cos(a), sa = Math.sin(a), up = lift * (0.45 + R() * 0.55), tone = shadeOf(R()), q = Math.ceil(r * 1.3);
    for (let y = -q; y <= q; y++) for (let x = -q; x <= q; x++) { const u = (x * ca + y * sa) / r * e, v = (y * ca - x * sa) / r / e, d = u * u + v * v; if (d >= 1) continue; const i = ((Math.floor(cy) + y + h) % h) * w + (Math.floor(cx) + x + w) % w, z = up * Math.sqrt(1 - d * 0.85); if (z > H[i]) { H[i] = z; if (B) B[i] = tone; } }
  }
}
/** asphalt, 2.4 m wide: normal, shade of the grit (around 0.5), how deep between the stones */
export function roadMap() {
  return keep('roadmap', () => {
    const w = 512, h = 512, R = mulberry(4), H = field(w, h, 8, 32, 32, 3).map((v) => v * 0.28), B = new Float32Array(w * h).fill(0.4), soft = field(w, h, 9, 6, 6, 4);
    stones(H, B, w, h, R, 15000, 1.6, 4.4, 0.8, (r) => 0.42 + r * 0.2 + (r > 0.93 ? 0.1 : 0)); for (let i = 0; i < B.length; i++) B[i] = B[i] * (0.82 + 0.36 * soft[i]);
    return packMap(H, w, h, 1.5, B, H);
  });
}
/** what lies on the road: R tyre marks, G oil and drips, B cracks, A tar over repaired cracks. Three sheets side by side, each repeats along the road */
export function roadMarks() {
  return keep('roadmarks', () => {
    const w = 256, h = 512, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }), R = mulberry(12), D = new Uint8Array(w * h * 4), N = field(w, h, 5, 16, 8, 5, 0.6), S = field(w, h, 6, 64, 4, 3, 0.6);
    const sheet = (k, fn, mix) => { g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.strokeStyle = g.fillStyle = '#fff'; g.globalAlpha = 1; fn(); const d = g.getImageData(0, 0, w, h).data; for (let i = 0; i < w * h; i++) D[i * 4 + k] = Math.max(0, Math.min(255, mix(d[i * 4], i))); };
    const line = (x, y, n, sx, sy) => { g.beginPath(); g.moveTo(x, y); for (let q = 0; q < n; q++) { x += (R() - 0.5) * sx; y += sy * (0.5 + R()); g.lineTo(x, y); } g.stroke(); return [x, y]; };
    sheet(0, () => { for (const [x, y0, y1, bend, wd] of [[60, 40, 470, 30, 15], [150, 40, 440, 34, 15], [215, 200, 500, -16, 9], [25, 10, 190, 8, 8]]) for (let i = 0; i < 90; i++) { const t = i / 90, f = Math.sin(Math.min(1, t * 1.6) * 1.57) * (1 - Math.max(0, t - 0.75) * 4); g.globalAlpha = 0.9 * f; g.fillRect(x + bend * t * t - wd / 2, h - y0 - (y1 - y0) * t, wd, (y1 - y0) / 90 + 1); } }, (v, i) => v * (0.35 + 1.1 * S[i]));
    sheet(1, () => { for (let k = 0; k < 9; k++) { const x = 30 + R() * 196, y = 40 + R() * 430, r = 6 + R() * R() * 42, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); } g.fillStyle = '#fff'; for (let k = 0; k < 60; k++) { g.globalAlpha = 0.3 + R() * 0.6; g.beginPath(); g.ellipse(128 + (R() - 0.5) * 60, R() * h, 1 + R() * 3, 1.5 + R() * 5, 0, 0, 7); g.fill(); } }, (v, i) => v * (0.2 + 1.5 * N[i]));
    sheet(2, () => { g.lineCap = 'round'; for (let k = 0; k < 4; k++) { g.globalAlpha = 0.75; g.lineWidth = 0.9; let p = [20 + R() * 216, 30 + R() * 200]; p = line(...p, 34, 9, 6); g.globalAlpha = 0.5; for (let j = 0; j < 3; j++) { g.lineWidth = 0.7; line(p[0] + (R() - 0.5) * 30, p[1] - R() * 190, 9, 14, 3.5); } } g.globalAlpha = 0.6; for (let j = 0; j < 60; j++) { const a = R() * 6.3, r = R() * 34; g.lineWidth = 0.8; line(178 + Math.cos(a) * r, 380 + Math.sin(a) * r * 1.5, 3, 13, (R() - 0.5) * 12); } }, (v) => v);
    sheet(3, () => { g.lineCap = 'round'; for (const x0 of [64, 196]) { g.lineWidth = 2.6 + R(); line(x0, -10, 62, 10, 8.5); } g.lineWidth = 2.8; for (const y of [170, 400]) { g.beginPath(); g.moveTo(-5, y); for (let x = 0; x <= 260; x += 9) g.lineTo(x, y + (R() - 0.5) * 7); g.stroke(); } }, (v) => v);
    const t = new THREE.DataTexture(D, w, h, THREE.RGBAFormat); t.wrapS = THREE.ClampToEdgeWrapping; t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
  });
}
/** normal + height of the ground cover, read from its own picture */
export const groundMap = (b, id) => keep('groundmap_' + id, () => { const c = groundTexture(b, id).image; return packMap(heightOf(c), c.width, c.height, id === 'desert' ? 2.2 : 3); });
const rockH = {};
/** normal, height and roughness of the rock; made together with its colours */
export const rockMap = (b, id) => { rockTexture(b, id); return keep('rockmap_' + id, () => packMap(rockH[id], 512, 512, id === 'desert' ? 9 : 11)); };

// ------------------------------------------------------------------ rock faces
export function rockTexture(b, id) {
  return mk('rock_' + id, 512, 512, (g, w, h) => {
    const layered = id === 'desert', R = mulberry(55 + id.length), H = rockH[id] = new Float32Array(w * h), warp = field(w, h, 21, 4, 4, 5, 0.55), grain = field(w, h, 22, 64, 64, 3, 0.7), big = field(w, h, 23, 5, 5, 6, 0.55), img = g.createImageData(w, h), d = img.data;
    if (layered) {   // sandstone: beds of uneven thickness, each with its own hardness, cut by upright joints
      const beds = []; let y = 0; while (y < h) { const t = 7 + R() * R() * 62; beds.push({ y, t: Math.min(t, h - y), hard: R(), c: R() }); y += t; }
      const bedAt = new Uint8Array(h); beds.forEach((q, i) => { for (let j = Math.floor(q.y); j < Math.min(h, q.y + q.t); j++) bedAt[j] = i; });
      const joint = field(w, h, 31, 9, 2, 4, 0.6), side = field(w, h, 32, 20, 10, 4, 0.6), P = ['#a9603c', '#c17a50', '#cf9166', '#b56a44', '#dcae86', '#96502f'].map(rgb);
      for (let yy = 0; yy < h; yy++) for (let x = 0; x < w; x++) {
        const k = yy * w + x, yw = ((yy + (warp[k] - 0.5) * 46) % h + h) % h, q = beds[bedAt[Math.floor(yw)]], t = (yw - q.y) / q.t, lip = Math.min(1, t * q.t / 3.5) * Math.min(1, (1 - t) * q.t / 5), jn = Math.abs(joint[k] - 0.5), cut = Math.min(1, jn * 26);
        const z = 0.25 + 0.5 * q.hard * lip + 0.3 * (side[k] - 0.5) + 0.16 * (grain[k] - 0.5) - 0.28 * (1 - cut) * (0.4 + q.hard); H[(h - 1 - yy) * w + x] = z;
        const c = P[Math.floor(q.c * 5.99)], c2 = P[2], n = (0.62 + 0.5 * big[k] + 0.32 * (grain[k] - 0.5)) * (0.72 + 0.28 * lip) * (0.8 + 0.2 * cut), m = 0.45; const o = k * 4;
        for (let j = 0; j < 3; j++) d[o + j] = (c[j] * (1 - m) + c2[j] * m) * n * 1.12; d[o + 3] = 255;
      }
    } else {   // broken stone: tilted blocks with sharp edges, cracks between them
      const pts = Array.from({ length: 46 }, () => [R() * w, R() * h, R() * 0.5, (R() - 0.5) * 0.006, (R() - 0.5) * 0.008, R()]), P = b.rock.map(rgb);
      const near = new Int16Array(w * h), edge = new Float32Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = y * w + x, wx = x + (warp[k] - 0.5) * 90, wy = (y + (warp[(k + 7001) % warp.length] - 0.5) * 90) * 1.5; let a = 1e9, c = 1e9, n = 0; for (let i = 0; i < pts.length; i++) { let dx = Math.abs(wx - pts[i][0]) % w, dy = Math.abs(wy - pts[i][1] * 1.5) % (h * 1.5); if (dx > w / 2) dx = w - dx; if (dy > h * 0.75) dy = h * 1.5 - dy; const q = dx * dx + dy * dy; if (q < a) { c = a; a = q; n = i; } else if (q < c) c = q; } near[k] = n; edge[k] = Math.sqrt(c) - Math.sqrt(a); }
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = y * w + x, p = pts[near[k]], e = Math.min(1, edge[k] / 9); const z = 0.2 + p[2] * e + 0.5 * (big[k] - 0.5) + 0.22 * (grain[k] - 0.5) - 0.2 * (1 - e); H[(h - 1 - y) * w + x] = z; const c = P[Math.floor(p[5] * 3.99)], m = (0.6 + 0.6 * big[k] + 0.34 * (grain[k] - 0.5)) * (0.72 + 0.28 * e), o = k * 4; for (let j = 0; j < 3; j++) d[o + j] = (c[j] * 0.45 + P[0][j] * 0.55) * m; d[o + 3] = 255; }
    }
    g.putImageData(img, 0, 0); if (id === 'pine' || id === 'autumn') speckle(g, w, h, R, ['#7f8a4a', '#a8a878', '#6a7a3a'], 260, 7, [0.1, 0.3]); // lichen
  });
}

export function noiseTexture() {
  return mk('noise', 256, 256, (g, w, h) => noiseFill(g, w, h, 3, ['#000000', '#808080', '#ffffff'], 4, 5, 1.6), { srgb: false });
}

// ------------------------------------------------------------------ bark
export function barkTexture(kind) {
  return mk('bark_' + kind, 128, 256, (g, w, h) => {
    const R = mulberry(kind.length * 13), birch = kind === 'birch', img = g.createImageData(w, h), d = img.data, H = barkH[kind] = new Float32Array(w * h);
    const warp = field(w, h, 41, 4, 3, 4), ridge = field(w, h, 42, birch ? 3 : kind === 'pine' ? 12 : 16, birch ? 20 : kind === 'pine' ? 9 : 4, 4, 0.6), fine = field(w, h, 43, 32, 32, 2), tone = field(w, h, 44, 3, 5, 4);
    const P = (birch ? ['#8f8a80', '#dedad0'] : kind === 'pine' ? ['#3a2a20', '#8a6a52'] : kind === 'olive' ? ['#3e3a33', '#8f887a'] : ['#2e2720', '#7d6c5b']).map(rgb);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = y * w + x, x1 = (Math.floor(x + (warp[k] - 0.5) * 30) % w + w) % w, r = ridge[y * w + x1], f = birch ? 0.75 + 0.3 * (r - 0.5) + 0.12 * (fine[k] - 0.5) : Math.min(1, Math.abs(r - 0.5) * 7) * 0.75 + 0.35 * (fine[k] - 0.3); H[(h - 1 - y) * w + x] = f; const m = Math.max(0, Math.min(1, f * (0.7 + 0.6 * tone[k]))); for (let j = 0; j < 3; j++) d[k * 4 + j] = P[0][j] + (P[1][j] - P[0][j]) * m; d[k * 4 + 3] = 255; }
    g.putImageData(img, 0, 0); if (!birch) return;
    for (let i = 0; i < 46; i++) { const y = R() * h, x = R() * w, l = 5 + R() * 24; g.fillStyle = `rgba(38,32,27,${0.35 + R() * 0.45})`; for (const o of [0, -w]) { g.beginPath(); g.ellipse(x + o + l / 2, y, l / 2, 0.8 + R() * R() * 4, 0, 0, 7); g.fill(); } }
  });
}
const barkH = {};
export const barkMap = (kind) => { barkTexture(kind); return keep('barkmap_' + kind, () => packMap(barkH[kind], 128, 256, kind === 'birch' ? 2 : 3.5)); };

// ------------------------------------------------------------------ foliage cards (alpha)
/** one half of a hanging bough: the stem runs along the top edge, twigs full of needles hang from it, longest near the trunk */
export function pineBranchTexture() {
  return mk('pinebranch', 256, 256, (g, w, h) => {
    const R = mulberry(5); g.clearRect(0, 0, w, h); g.lineCap = 'round';
    const cols = ['#24401f', '#2f5228', '#3d6632', '#4b763a', '#2a4a2a', '#5c8446'];
    const sprig = (x0, y0, ang, len, k0) => {   // a twig with needles on both sides, drawn from the dark inside out
      const n = Math.max(4, Math.floor(len / 2)), bend = (R() - 0.5) * 0.35 + 0.25; let x = x0, y = y0, a = ang; g.strokeStyle = '#3b2a1c'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); const P = [];
      for (let i = 0; i < n; i++) { x += Math.cos(a) * len / n; y += Math.sin(a) * len / n; a += bend / n; P.push([x, y, a]); g.lineTo(x, y); } g.stroke();
      P.forEach(([px, py, pa], i) => { const t = i / n, nl = (5.5 + R() * 4) * (1 - t * 0.45); for (const q of [-1, 1]) { const b = pa + q * (0.55 + R() * 0.5); g.strokeStyle = shade(cols[Math.floor(R() * cols.length)], k0 * (0.72 + 0.5 * t + R() * 0.25)); g.lineWidth = 1.1 + R() * 0.8; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(b) * nl, py + Math.sin(b) * nl); g.stroke(); } });
    };
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < 34; i++) { const t = i / 34, x = 2 + t * (w - 26), L = (h - 22) * Math.pow(1 - t, 0.62) * (0.62 + R() * 0.38) * (pass ? 0.72 : 1) + 12, a = 1.32 - t * 0.55 + (R() - 0.5) * 0.3; sprig(x, 5, a, L, pass ? 1.25 : 0.8); for (let j = 0; j < 4; j++) { const f = 0.25 + j * 0.18; sprig(x + Math.cos(a) * L * f, 5 + Math.sin(a) * L * f, a + (j % 2 ? 0.75 : -0.75), L * (0.34 - f * 0.18) + 6, pass ? 1.3 : 0.85); } }
    g.strokeStyle = '#3b2a1c'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 3); g.lineTo(w * 0.86, 4); g.stroke();
  }, { repeat: false });
}
export function leafClusterTexture(kind) {
  return mk('leaf_' + kind, 256, 256, (g, w, h) => {
    const R = mulberry(kind.length * 31), olive = kind === 'olive', maple = kind === 'autumn', boug = kind === 'bougain'; g.clearRect(0, 0, w, h);
    const cols = olive ? ['#5f6e45', '#7c8a5c', '#4b5a38', '#98a478', '#6c7a50'] : kind === 'bush' ? ['#4a6e2c', '#5b7f34', '#3a5c24', '#718f42', '#86984e'] : boug ? ['#c42a6c', '#d8488c', '#a81e58', '#e06aa0', '#4a6a2a'] : ['#ffffff', '#f6ead2', '#e6d2b4', '#fff2d0', '#d9c8a0', '#e8dcb0'];
    // short twigs lying every which way carry their leaves on both sides: the outline is ragged and light falls through the gaps
    const leaf = (x, y, a, s, k) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(1, 0.55 + R() * 0.45); g.fillStyle = shade(cols[Math.floor(R() * cols.length)], k); g.beginPath();
      if (maple) { for (let q = 0; q <= 8; q++) { const b = -2.3 + q / 8 * 4.6, l = q % 2 ? 0.55 : 0.8 + 0.25 * Math.cos(b); g.lineTo(Math.cos(b) * s * l, Math.sin(b) * s * l); } g.lineTo(-s * 0.35, 0); } else { const t = olive ? 0.2 : boug ? 0.55 : 0.42; g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * t * 2, s, 0); g.quadraticCurveTo(0, s * t * 2, -s, 0); } g.fill();
      g.strokeStyle = 'rgba(40,24,8,.22)'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(-s * 0.6, 0); g.lineTo(s * 0.7, 0); g.stroke(); g.restore(); };
    const n = olive ? 46 : 40;
    for (let pass = 0; pass < 3; pass++) for (let i = 0; i < n; i++) {
      const a0 = R() * 6.283, r0 = Math.sqrt(R()) * w * 0.3, L = w * (0.14 + 0.14 * R()); let x = w / 2 + Math.cos(a0) * r0, y = h / 2 + Math.sin(a0) * r0, a = a0 + (R() - 0.5) * 3.4; const m = 7; g.strokeStyle = 'rgba(66,48,32,.9)'; g.lineWidth = 1.5;
      for (let q = 0; q < m; q++) { const nx = x + Math.cos(a) * L / m, ny = y + Math.sin(a) * L / m; g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke(); x = nx; y = ny; a += (R() - 0.5) * 0.3; const s = (olive ? 5 : maple ? 6.5 : 5.5) * (0.75 + R() * 0.5); if (x < s || y < s || x > w - s || y > h - s) break; for (const k of [-1, 1]) leaf(x + Math.cos(a + k * 1.3) * s * 0.8, y + Math.sin(a + k * 1.3) * s * 0.8, a + k * (0.7 + R() * 0.6), s, (0.58 + pass * 0.17) + 0.25 * (q / m) + R() * 0.12); }
    }
  }, { repeat: false });
}
export function grassCardTexture(kind) {
  return mk('grass_' + kind, 256, 128, (g, w, h) => {
    const R = mulberry(kind.length * 7 + 3);
    g.clearRect(0, 0, w, h);
    const cols = { green: ['#4f7a24', '#6a9a30', '#86b04a', '#3e6a1e', '#9abb5a'], dry: ['#a8a060', '#c2b878', '#8a8a48', '#d0c48a', '#9a9050'], sage: ['#8a9a6a', '#a2ae80', '#6a7a50', '#b8bc90'], fern: ['#7a8a30', '#9a8a2a', '#b07a26', '#5e6a26', '#c49a3a'] }[kind];
    g.lineCap = 'round';
    const n = kind === 'fern' ? 26 : 120;
    for (let i = 0; i < n; i++) {
      const x0 = w * (0.08 + R() * 0.84), hh = h * (0.45 + R() * 0.52), lean = (R() - 0.5) * 50;
      const c = cols[Math.floor(R() * cols.length)];
      const gr = g.createLinearGradient(0, h, 0, h - hh); gr.addColorStop(0, shade(c, 0.45)); gr.addColorStop(1, shade(c, 1.15));
      if (kind === 'fern') {
        g.strokeStyle = gr; g.lineWidth = 2;
        g.beginPath(); g.moveTo(x0, h); g.quadraticCurveTo(x0 + lean * 0.4, h - hh * 0.6, x0 + lean, h - hh); g.stroke();
        for (let k = 1; k < 12; k++) { const t = k / 12, px = x0 + lean * t * t, py = h - hh * t; const l = (1 - t) * 16 + 3; g.lineWidth = 2.5; g.beginPath(); g.moveTo(px, py); g.lineTo(px - l, py - l * 0.3); g.moveTo(px, py); g.lineTo(px + l, py - l * 0.3); g.stroke(); }
      } else {
        g.strokeStyle = gr; g.lineWidth = 1.5 + R() * 2.2;
        g.beginPath(); g.moveTo(x0, h); g.quadraticCurveTo(x0 + lean * 0.3, h - hh * 0.6, x0 + lean, h - hh); g.stroke();
      }
    }
    if (kind === 'green' || kind === 'dry') {
      const fc = kind === 'green' ? ['#ffffff', '#ffe14a', '#c58aff', '#ff8ab0'] : ['#ffffff', '#ffd23a'];
      for (let i = 0; i < 9; i++) { const x = w * (0.1 + R() * 0.8), y = h * (0.15 + R() * 0.4); g.fillStyle = fc[Math.floor(R() * fc.length)]; for (let k = 0; k < 5; k++) { const a = k * 1.256; g.beginPath(); g.arc(x + Math.cos(a) * 3, y + Math.sin(a) * 3, 2.6, 0, 7); g.fill(); } g.fillStyle = '#e8a020'; g.beginPath(); g.arc(x, y, 1.8, 0, 7); g.fill(); }
    }
  }, { repeat: false });
}

// ------------------------------------------------------------------ wood / props
export function woodTexture() {
  return mk('wood', 256, 256, (g, w, h) => {
    const R = mulberry(77);
    const planks = 4, ph = h / planks;
    for (let p = 0; p < planks; p++) {
      const base = ['#8a5e36', '#9a6a3e', '#7a5230', '#a87444'][p % 4];
      g.fillStyle = base; g.fillRect(0, p * ph, w, ph);
      for (let i = 0; i < 40; i++) { g.strokeStyle = shade(base, 0.7 + R() * 0.5); g.globalAlpha = 0.5; g.lineWidth = 1 + R() * 1.5; const y = p * ph + R() * ph; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x * 0.03 + i) * 2); g.stroke(); }
      g.globalAlpha = 1;
      g.fillStyle = 'rgba(20,10,4,0.65)'; g.fillRect(0, p * ph, w, 2.5); g.fillStyle = 'rgba(255,230,190,0.15)'; g.fillRect(0, p * ph + 2.5, w, 2);
      for (const nx of [12, w - 12]) { g.fillStyle = '#2a2a2a'; g.beginPath(); g.arc(nx, p * ph + ph * 0.3, 2.2, 0, 7); g.arc(nx, p * ph + ph * 0.7, 2.2, 0, 7); g.fill(); }
    }
  });
}
export const woodMap = () => keep('woodmap', () => { const c = woodTexture().image; return packMap(heightOf(c), c.width, c.height, 2.4); });
export function tapeTexture() {
  return mk('tape', 128, 16, (g, w, h) => {
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#1a1a1a' : '#ffd21a'; g.beginPath(); g.moveTo(i * 16, 0); g.lineTo(i * 16 + 16, 0); g.lineTo(i * 16 + 8, h); g.lineTo(i * 16 - 8, h); g.fill(); }
    g.fillStyle = '#ffd21a'; g.beginPath(); g.moveTo(128, 0); g.lineTo(136, 0); g.lineTo(128, h); g.lineTo(120, h); g.fill();
  });
}
export function bannerTexture(text, bg = '#ff5a1a', fg = '#ffffff', w = 1024, h = 128) {
  return mk('banner_' + text + bg, w, h, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, shade(bg, 1.15)); gr.addColorStop(1, shade(bg, 0.8));
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, h - 10, w, 10); g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(0, 0, w, 6);
    g.font = `${Math.round(h * 0.62)}px "Russo One", "Bungee", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const reps = Math.max(1, Math.round(w / (h * 6)));
    for (let i = 0; i < reps; i++) {
      const x = (i + 0.5) * w / reps;
      g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillText(text, x + 4, h / 2 + 5);
      g.fillStyle = fg; g.fillText(text, x, h / 2 + 2);
    }
  }, { repeat: true });
}
export function flagTexture() {
  return mk('flag', 64, 64, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); });
}

// ------------------------------------------------------------------ white-washed house facade atlas (4 variants, 1 unit = 3 m tile)
const HS = 1024;
function facade(relief) {   // relief: the same drawing as a height picture
  return (g, w, h) => {
    const R = mulberry(303), N = 2, cw = w / N, ch = h / N, f = w / 512, hc = (c, z) => (relief ? `rgb(${z},${z},${z})` : c);
    if (relief) { g.fillStyle = 'rgb(128,128,128)'; g.fillRect(0, 0, w, h); }
    for (let vy = 0; vy < N; vy++) for (let vx = 0; vx < N; vx++) {
      const x0 = vx * cw, y0 = vy * ch, v = vy * N + vx; g.save(); g.beginPath(); g.rect(x0, y0, cw, ch); g.clip();
      if (!relief) {
        g.fillStyle = ['#f3efe6', '#efe9dc', '#f4f0e9', '#ece4d4'][v]; g.fillRect(x0, y0, cw, ch);
const Q = mulberry(9 + v);
        for (let i = 0; i < 260; i++) { const r = (4 + Q() * Q() * 70) * f, x = x0 + Q() * cw, y = y0 + Q() * ch, gr = g.createRadialGradient(x, y, 0, x, y, r), a = 0.03 + Q() * 0.07; gr.addColorStop(0, Q() < 0.35 ? `rgba(255,255,255,${a * 1.6})` : `rgba(150,132,104,${a})`); gr.addColorStop(1, 'rgba(150,132,104,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
        for (let i = 0; i < 16; i++) { const x = x0 + Q() * cw, l = (30 + Q() * 130) * f, gr = g.createLinearGradient(0, y0, 0, y0 + l); gr.addColorStop(0, `rgba(120,104,82,${0.1 + Q() * 0.12})`); gr.addColorStop(1, 'rgba(120,104,82,0)'); g.fillStyle = gr; g.fillRect(x, y0, (1.5 + Q() * 6) * f, l); }   // rain streaks
      }
      // bare stones where the plaster has come off, and a stone foot
      const stone = (x, y, a, b) => { const z = 96 + R() * 60; g.fillStyle = hc(shade(['#b9a98c', '#a8997e', '#c6b89c', '#978a72'][Math.floor(R() * 4)], 0.85 + R() * 0.25), z); g.beginPath(); g.roundRect(x, y, a, b, 3 * f); g.fill(); };
      for (let i = 0; i < 2; i++) { const px = x0 + (0.06 + R() * 0.2 + (i ? 0.62 : 0)) * cw, py = y0 + (0.05 + R() * 0.35) * ch; if (R() < 0.45) continue; g.save(); g.beginPath(); for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283, r = (16 + R() * 20) * f; g.lineTo(px + Math.cos(a) * r * 1.3, py + Math.sin(a) * r); } g.clip(); g.fillStyle = hc('#8d8068', 84); g.fillRect(px - 60 * f, py - 60 * f, 120 * f, 120 * f); for (let yy = -40; yy < 40; yy += 11) for (let xx = -50 + R() * 12; xx < 50; xx += 19) stone(px + xx * f, py + yy * f, 17 * f, 9.5 * f); g.restore(); }
      for (let yy = 0; yy < 2; yy++) for (let xx = -R() * 20; xx < 256; ) { const l = 20 + R() * 22; stone(x0 + xx * f, y0 + ch - (26 - yy * 13) * f, (l - 2) * f, 11.5 * f); xx += l; }
      g.strokeStyle = hc('rgba(96,84,66,.5)', 88); for (let i = 0; i < 5; i++) { g.lineWidth = (0.6 + R() * 0.7) * f; let x = x0 + R() * cw, y = y0 + R() * ch * 0.8; g.beginPath(); g.moveTo(x, y); for (let q = 0; q < 9; q++) { x += (R() - 0.5) * 18 * f; y += R() * 12 * f; g.lineTo(x, y); } g.stroke(); }
      const blue = ['#2f5f9e', '#3a6fa8', '#28508a', '#4a7fb0'][v], B = (x, y, a, b, c, z) => { g.fillStyle = hc(c, z); g.fillRect(x, y, a, b); };
      const under = (x, y, a, b, k = 0.4) => { if (relief) return; const gr = g.createLinearGradient(0, y, 0, y + b); gr.addColorStop(0, `rgba(40,34,26,${k})`); gr.addColorStop(1, 'rgba(40,34,26,0)'); g.fillStyle = gr; g.fillRect(x, y, a, b); };
      const glass = (x, y, a, b) => { B(x, y, a, b, '#141b24', 40); if (!relief) { const gr = g.createLinearGradient(x, y, x + a, y + b); gr.addColorStop(0, 'rgba(150,185,215,.55)'); gr.addColorStop(0.45, 'rgba(90,120,150,.15)'); gr.addColorStop(1, 'rgba(170,190,200,.3)'); g.fillStyle = gr; g.fillRect(x, y, a, b); } under(x, y, a, b * 0.35, 0.75); };
      if (v === 0 || v === 2) {
        const ww = cw * 0.28, wh = ch * 0.36, wx = x0 + cw * 0.36, wy = y0 + ch * 0.26; B(wx - 7 * f, wy - 7 * f, ww + 14 * f, wh + 12 * f, '#ddd5c4', 150); glass(wx, wy, ww, wh); B(wx + ww / 2 - 2.5 * f, wy, 5 * f, wh, '#e9e5da', 120); B(wx, wy + wh * 0.36, ww, 4 * f, '#e9e5da', 118);
        for (const sx of [wx - ww * 0.56, wx + ww * 1.06]) { const sw = ww * 0.5; if (!relief) { g.fillStyle = 'rgba(40,34,26,.3)'; g.fillRect(sx + 4 * f, wy + 5 * f, sw, wh); } B(sx, wy - 2 * f, sw, wh + 4 * f, blue, 182); B(sx + 5 * f, wy + 4 * f, sw - 10 * f, wh - 8 * f, shade(blue, 0.7), 150); for (let k = 0; k < 15; k++) { B(sx + 5 * f, wy + (4 + k * (wh / f - 8) / 15) * f, sw - 10 * f, 3.2 * f, shade(blue, 1 + (k % 3) * 0.06), 190); } }
        B(wx - 10 * f, wy + wh + 3 * f, ww + 20 * f, 9 * f, '#cfc6b3', 215); under(wx - 10 * f, wy + wh + 12 * f, ww + 20 * f, 16 * f);
      } else if (v === 1) {
        const dw = cw * 0.3, dh = ch * 0.62, dx = x0 + cw * 0.35, dy = y0 + ch - dh; g.fillStyle = hc('#d6cbb6', 165); g.beginPath(); g.roundRect(dx - 10 * f, dy - 10 * f, dw + 20 * f, dh + 20 * f, [dw / 2 + 10 * f, dw / 2 + 10 * f, 0, 0]); g.fill(); g.fillStyle = hc(shade(blue, 0.85), 92); g.beginPath(); g.roundRect(dx, dy, dw, dh, [dw / 2, dw / 2, 0, 0]); g.fill();
        for (let k = 0; k < 6; k++) B(dx + (k + 0.08) * dw / 6, dy + dh * 0.3, dw / 6 * 0.84, dh * 0.7, shade(blue, 0.92 + (k * 7 % 4) * 0.06), 112); B(dx, dy + dh * 0.42, dw, 7 * f, shade(blue, 0.7), 130); B(dx, dy + dh * 0.8, dw, 7 * f, shade(blue, 0.7), 130); under(dx, dy, dw, dh * 0.4, 0.5);
        g.fillStyle = hc('#a88a4a', 220); g.beginPath(); g.arc(dx + dw * 0.84, dy + dh * 0.62, 3.4 * f, 0, 7); g.fill(); B(dx - 14 * f, y0 + ch - 7 * f, dw + 28 * f, 7 * f, '#c9bfa9', 200);
      } else {
        const ww = cw * 0.2, wh = ch * 0.27, wx = x0 + cw * 0.4, wy = y0 + ch * 0.3; g.fillStyle = hc('#d9d0be', 160); g.beginPath(); g.roundRect(wx - 8 * f, wy - 8 * f, ww + 16 * f, wh + 12 * f, [ww / 2 + 8 * f, ww / 2 + 8 * f, 0, 0]); g.fill(); g.save(); g.beginPath(); g.roundRect(wx, wy, ww, wh, [ww / 2, ww / 2, 0, 0]); g.clip(); glass(wx, wy, ww, wh); g.restore(); for (let k = 1; k < 4; k++) B(wx + ww * k / 4 - 1.5 * f, wy, 3 * f, wh, '#3a3a3c', 130); B(wx - 10 * f, wy + wh + 2 * f, ww + 20 * f, 8 * f, '#cfc6b3', 210); under(wx - 10 * f, wy + wh + 10 * f, ww + 20 * f, 14 * f);
      }
      const gb = g.createLinearGradient(0, y0 + ch * 0.72, 0, y0 + ch); gb.addColorStop(0, 'rgba(110,98,76,0)'); gb.addColorStop(1, 'rgba(110,98,76,.34)'); if (!relief) { g.fillStyle = gb; g.fillRect(x0, y0 + ch * 0.72, cw, ch * 0.28); } g.restore();
    }
  };
}
export const houseTexture = () => mk('house', HS, HS, facade(false));
export const houseMap = () => keep('housemap', () => { const c = document.createElement('canvas'); c.width = c.height = HS / 2; facade(true)(c.getContext('2d', { willReadFrequently: true }), HS / 2, HS / 2); const H = heightOf(c), n = HS / 2, P = field(n, n, 61, 24, 24, 4, 0.6), q = field(n, n, 62, 5, 5, 3); for (let i = 0; i < H.length; i++) H[i] = H[i] * 1.3 + P[i] * 0.16 + q[i] * 0.3; return packMap(H, n, n, 2.6); });
/** hand-trowelled plaster for the low walls: grey picture (multiplied by the colour) and relief */
export const plasterTexture = () => mk('plaster', 256, 256, (g, w, h) => { const A = field(w, h, 71, 3, 3, 5), B = field(w, h, 72, 40, 3, 3), img = g.createImageData(w, h), d = img.data; for (let i = 0; i < w * h; i++) { const y = Math.floor(i / w) / h, v = 214 + 44 * (A[i] - 0.5) * 2 - 34 * Math.max(0, B[i] - 0.52) * 2 * (1 - y) - 30 * Math.pow(y, 6); d[i * 4] = v + 3; d[i * 4 + 1] = v; d[i * 4 + 2] = v - 9 - 14 * (0.5 - A[i]); d[i * 4 + 3] = 255; } g.putImageData(img, 0, 0); });
export const plasterMap = () => keep('plastermap', () => { const a = field(256, 256, 73, 12, 12, 5, 0.6); return packMap(a, 256, 256, 3.2); });
export function domeTexture() {
  return mk('dome', 64, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3f74b4'); gr.addColorStop(1, '#2a5590'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
}
export function cactusTexture() {
  return mk('cactus', 128, 128, (g, w, h) => {
    const R = mulberry(8);
    for (let x = 0; x < w; x++) { const t = (x % 16) / 16; const k = 0.7 + 0.45 * Math.sin(t * Math.PI); g.fillStyle = shade('#5f8a3a', k); g.fillRect(x, 0, 1, h); }
    for (let i = 0; i < 260; i++) { g.fillStyle = 'rgba(240,230,200,0.7)'; const x = Math.floor(R() * 8) * 16 + 8, y = R() * h; g.fillRect(x - 0.5, y, 1.2, 1.2); }
  });
}
