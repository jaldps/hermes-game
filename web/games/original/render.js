// Frame composition: backdrop -> gameplay layer (floor, obstacles w/ sun rim light, motes, strays,
// birds, ribbon, hawks) -> glow -> weather -> blurred foreground -> grade/vignette/grain.
import { css, mix, hash1, clamp, lerp, fbm1 } from './util.js';
import { drawSky, drawClouds, drawLayer, drawHaze } from './backdrop.js';
import { glowPush, glowFlush, glowClear } from './glow.js';
import { LV, floorY, WATER_Y, isWaterAt, BOLT_TELE, BOLT_SHOW, BOLT_LIVE, BOLT_HW } from './level.js';
import { F, HAWKS } from './flock.js';
import { drawTree } from './trees.js';
import { drawFx, drawWeather, LANT } from './fx.js';

let cv, c, fgCv, fgC, vigCv, grainPat, grainCv;
export const V = { w: 0, h: 0, s: 1, camX: 0, t: 0, W: 200, dpr: 1, shakeX: 0, shakeY: 0, quality: 1, res: 1 };

export function initRender(canvas) {
  cv = canvas; c = cv.getContext('2d', { alpha: false });
  fgCv = document.createElement('canvas'); fgC = fgCv.getContext('2d');
  grainCv = document.createElement('canvas'); grainCv.width = grainCv.height = 128;
  const g = grainCv.getContext('2d'); const id = g.createImageData(128, 128);
  for (let i = 0; i < id.data.length; i += 4) { const v = Math.random() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
  g.putImageData(id, 0, 0); grainPat = c.createPattern(grainCv, 'repeat');
  resize();
}
export function resize() {
  const cap = Math.min(window.devicePixelRatio || 1, V.quality ? 2 : 1.25), dpr = Math.max(Math.min(1, cap), cap * V.res);
  const w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr);
  cv.width = w; cv.height = h; V.w = w; V.h = h; V.dpr = dpr;
  // world: 100 units tall; in portrait we still show 100 units tall (narrow view) so gameplay is the same vertically
  V.s = h / 100; V.W = w / V.s;
  fgCv.width = Math.max(2, w >> 2); fgCv.height = Math.max(2, h >> 2);
  vigCv = document.createElement('canvas'); vigCv.width = 256; vigCv.height = 256;
  const vg = vigCv.getContext('2d'); const rg = vg.createRadialGradient(128, 128, 60, 128, 128, 182);
  rg.addColorStop(0, 'rgba(0,0,0,0)'); rg.addColorStop(1, 'rgba(10,0,25,0.42)'); vg.fillStyle = rg; vg.fillRect(0, 0, 256, 256);
  grainPat = c.createPattern(grainCv, 'repeat');
}

// If frames keep arriving late, lower the drawing resolution a step (never below one pixel per CSS pixel).
let slowT = 0, slowN = 0;
export function adaptResolution(raw) {
  if (raw > 0.25) return; slowT += raw; slowN++;
  if (slowT < 1.5) return;
  const ms = slowT / slowN * 1000; slowT = slowN = 0;
  if (ms > 21 && V.res > 0.5 && V.dpr > 1) { V.res -= 0.15; resize(); }
}

const _a = [0, 0, 0], _b = [0, 0, 0], _d = [0, 0, 0], _e = [0, 0, 0];
const BALLOON = [[226, 92, 84], [244, 186, 82], [96, 160, 196], [180, 98, 170]];

export function drawFrame(P, G) {
  const { w, h, s } = V; const t = V.t;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  glowClear();
  drawSky(c, V, P);
  drawClouds(c, V, P, 0);
  drawLayer(c, V, P, 0);
  drawLayer(c, V, P, 1);
  drawHaze(c, V, P, 52, 76, 0.35);
  drawLayer(c, V, P, 2);
  drawClouds(c, V, P, 1);
  drawLayer(c, V, P, 3);
  drawHaze(c, V, P, 66, 90, 0.28);
  drawLayer(c, V, P, 4);
  if (V.quality) drawLayer(c, V, P, 5);
  drawHaze(c, V, P, 74, 100, 0.22);
  mix(P.glow, LANT, P.lantern, _e);
  glowFlush(c, s, _e);

  // ---- gameplay layer (with screen shake) ----
  c.setTransform(1, 0, 0, 1, V.shakeX * s, V.shakeY * s);
  const camX = V.camX;
  for (const o of LV.trees) drawTree(c, V, P, o, camX);
  for (const o of LV.obs) drawObstacle(o, P, camX);
  drawFloor(P, camX);
  drawBolts(P, camX, 0);
  drawAir(P, camX);
  drawStrays(P, camX);
  if (P.moon > 0.02) drawDark(P, camX, G);
  drawRings(P, camX);
  drawMotes(P, camX);
  drawTouchRings(P, G);
  drawRibbon(P, camX);
  drawBirds(P, camX);
  drawHawks(P, camX);
  drawFx(c, s, camX, P);
  drawBolts(P, camX, 1);
  glowFlush(c, s, P.mote);
  c.setTransform(1, 0, 0, 1, 0, 0);
  drawWeather(c, V, P, V.quality);
  glowFlush(c, s, LANT);
  if (V.quality) drawForeground(P);
  // grade: vignette + grain + flash
  c.drawImage(vigCv, 0, 0, w, h);
  if (V.quality && grainPat) { c.globalAlpha = 0.045; c.globalCompositeOperation = 'overlay'; c.save(); c.translate((t * 977) % 128, (t * 613) % 128); c.fillStyle = grainPat; c.fillRect(-128, -128, w + 256, h + 256); c.restore(); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
  if (G.flash > 0) { c.fillStyle = `rgba(235,245,255,${Math.min(0.55, G.flash).toFixed(3)})`; c.fillRect(0, 0, w, h); }
  if (G.hurt > 0) { const rg = c.createRadialGradient(w / 2, h / 2, h * 0.4, w / 2, h / 2, h * 1.1); rg.addColorStop(0, 'rgba(120,10,30,0)'); rg.addColorStop(1, `rgba(120,10,30,${(G.hurt * 0.5).toFixed(3)})`); c.fillStyle = rg; c.fillRect(0, 0, w, h); }
}

// ---------- floor / water ----------
function drawFloor(P, camX) {
  const { w, h, s, t } = V;
  const step = Math.max(4, w / 160);
  const water = isWaterAt(camX + V.W * 0.5) || isWaterAt(camX) || isWaterAt(camX + V.W);
  // ground silhouette
  mix(P.near, P.rim, 0.16, _a); mix(P.near, P.fog, 0.25, _b);
  c.beginPath(); c.moveTo(-step, h + 10);
  let minY = 1e9;
  for (let x = -step; x <= w + step; x += step) { const wx = camX + x / s; let y = floorY(wx); if (isWaterAt(wx)) y = WATER_Y + 4; y *= s; if (y < minY) minY = y; c.lineTo(x, y); }
  c.lineTo(w + step, h + 10); c.closePath();
  // ground props in same path
  const cw = 7, i0 = Math.floor((camX - 10) / cw), i1 = Math.floor((camX + V.W + 10) / cw);
  for (let i = i0; i <= i1; i++) {
    const hh = hash1(i, 900); const wx = (i + hash1(i, 901)) * cw; if (isWaterAt(wx)) continue;
    const st = styleAtX(wx); const y = floorY(wx) * s + 0.4 * s, x = (wx - camX) * s, k = hash1(i, 902);
    if (hh < 0.45) grass(x, y, s * (0.7 + k * 0.6), k, t);
    else if (hh < 0.6) groundProp(st, x, y, s, k, t);
  }
  const g = c.createLinearGradient(0, minY, 0, h);
  g.addColorStop(0, css(_a)); g.addColorStop(0.35, css(P.near)); g.addColorStop(1, css(P.near));
  c.fillStyle = g; c.fill();
  if (water) drawWater(P, camX);
}
function styleAtX(x) { const li = Math.floor(x / 2000); return ['dunes', 'canyon', 'coast', 'valley', 'peaks'][((li % 5) + 5) % 5]; }
function grass(x, y, s, k, t) {
  const n = 3 + ((k * 4) | 0);
  for (let j = 0; j < n; j++) {
    const bx = x + (j - n / 2) * 0.35 * s, hgt = (1.2 + hash1(j, k * 1000) * 1.6) * s, sway = Math.sin(t * 1.6 + x * 0.01 + j) * 0.3 * s;
    c.moveTo(bx - 0.14 * s, y); c.quadraticCurveTo(bx + sway * 0.4, y - hgt * 0.6, bx + sway, y - hgt); c.quadraticCurveTo(bx + sway * 0.4 + 0.1 * s, y - hgt * 0.5, bx + 0.14 * s, y); c.closePath();
  }
}
function groundProp(st, x, y, s, k, t) {
  if (st === 'dunes' || st === 'canyon') { // cactus / rock
    if (k < 0.5) { const hh = (2.5 + k * 3) * s, ww = 0.55 * s; c.moveTo(x - ww, y); c.lineTo(x - ww, y - hh); c.arc(x, y - hh, ww, Math.PI, 0); c.lineTo(x + ww, y); c.closePath(); c.moveTo(x + ww, y - hh * 0.5); c.lineTo(x + 1.5 * ww, y - hh * 0.5); c.lineTo(x + 1.5 * ww, y - hh * 0.8); c.arc(x + 1.9 * ww, y - hh * 0.8, 0.4 * ww, Math.PI, 0); c.lineTo(x + 2.3 * ww, y - hh * 0.35); c.lineTo(x + ww, y - hh * 0.35); c.closePath(); }
    else { c.moveTo(x + 1.6 * s, y); c.ellipse(x, y, 1.6 * s * (0.6 + k), 1.0 * s, 0, Math.PI, 0); }
  } else if (st === 'peaks' || st === 'coast') { // pine
    const hh = (3 + k * 4) * s;
    for (let j = 0; j < 3; j++) { const yy = y - j * hh * 0.28, ww = (1.4 - j * 0.32) * s; c.moveTo(x - ww, yy); c.lineTo(x, yy - hh * 0.45); c.lineTo(x + ww, yy); c.closePath(); }
  } else if (st === 'valley') { // lantern post / bush
    if (k < 0.4) { c.rect(x - 0.12 * s, y - 3.6 * s, 0.24 * s, 3.6 * s); c.rect(x - 0.45 * s, y - 4.3 * s, 0.9 * s, 0.8 * s); glowPush(x / s, (y / s) - 3.9, 1.2, 0.85, LANT); }
    else { c.moveTo(x + 1.3 * s, y); c.arc(x, y - 0.6 * s, 1.3 * s, 0, Math.PI, true); }
  }
}
function drawWater(P, camX) {
  const { w, h, s, t } = V;
  const wy = WATER_Y * s;
  // only where water is: compute x-range
  let x0 = 1e9, x1 = -1e9; const step = 8 * V.dpr;
  for (let x = 0; x <= w; x += step) if (isWaterAt(camX + x / s)) { if (x < x0) x0 = x; if (x > x1) x1 = x; }
  if (x0 > x1) return; x0 = Math.max(0, x0 - step); x1 = Math.min(w, x1 + step);
  const g = c.createLinearGradient(0, wy, 0, h);
  mix(P.water, P.skyLow, 0.35, _a); mix(P.water, P.near, 0.55, _b);
  g.addColorStop(0, css(_a)); g.addColorStop(1, css(_b));
  c.fillStyle = g;
  c.beginPath(); c.moveTo(x0, h);
  for (let x = x0; x <= x1 + 1; x += step) c.lineTo(x, wy + Math.sin((camX * s + x) * 0.02 / V.dpr + t * 2) * 0.25 * s);
  c.lineTo(x1, h); c.closePath(); c.fill();
  // sun glitter column + wave lines
  const sx = P.sunX * w;
  c.fillStyle = css(P.sun, 0.5);
  for (let i = 0; i < 26; i++) {
    const yy = wy + (0.6 + i * 0.32) * s; if (yy > h) break;
    const ww = (1.5 + hash1(i, 33) * 5) * s * (1 + i * 0.05), xx = sx + (hash1(i, 34) - 0.5) * 7 * s + Math.sin(t * 1.5 + i) * s;
    if (xx > x0 && xx < x1) c.fillRect(xx - ww / 2, yy, ww, Math.max(1, s * 0.16));
  }
  c.fillStyle = css(P.cap, 0.18);
  for (let i = 0; i < 40; i++) {
    const yy = wy + (1 + hash1(i, 35) * 7) * s, ww = (2 + hash1(i, 36) * 6) * s;
    const xx = ((hash1(i, 37) * w * 1.2 - (camX * s * (0.8 + (yy - wy) / s * 0.06))) % (w * 1.2) + w * 1.2) % (w * 1.2) - w * 0.1;
    if (xx > x0 && xx < x1) c.fillRect(xx, yy, ww, Math.max(1, s * 0.12));
  }
}

// ---------- obstacles ----------
function tracePoly(o, camX, dx = 0, dy = 0) { tracePts(o.pts, camX, dx, dy); }
function tracePts(p, camX, dx, dy) {
  const s = V.s; c.moveTo((p[0] - camX) * s + dx, p[1] * s + dy);
  for (let i = 2; i < p.length; i += 2) c.lineTo((p[i] - camX) * s + dx, p[i + 1] * s + dy);
  c.closePath();
}
function drawObstacle(o, P, camX) {
  const { s, w, h } = V;
  const sx0 = (o.minX - camX) * s, sx1 = (o.maxX - camX) * s;
  if (sx1 < -50 || sx0 > w + 50) return;
  if (o.type === 'poly') {
    if (o.legs) drawArchLegs(o, P, camX);
    // sun-facing rim: fill with rim colour, then body shifted away from the sun, clipped
    const cxp = (sx0 + sx1) / 2, cyp = (o.minY + o.maxY) / 2 * s;
    let dx = P.sunX * w - cxp, dy = P.sunY * h - cyp; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const rw = (o.kind === 'pole' || o.kind === 'tower' ? 0.25 : 0.55) * s;
    mix(P.near, P.rim, 0.55 - P.rain * 0.2, _a);
    c.save();
    c.beginPath(); tracePoly(o, camX); c.fillStyle = css(_a); c.fill(); c.clip();
    mix(P.near, P.fog, o.kind === 'hang' ? 0.12 : 0.05, _b); mix(P.near, P.fog, 0.32, _d);
    const g = c.createLinearGradient(0, o.minY * s, 0, Math.min(o.maxY, 100) * s);
    if (o.kind === 'hang') { g.addColorStop(0, css(_d)); g.addColorStop(1, css(_b)); }
    else { g.addColorStop(0, css(_b)); g.addColorStop(0.7, css(P.near)); g.addColorStop(1, css(_d)); }
    c.beginPath(); tracePoly(o, camX, -dx * rw, -dy * rw); c.fillStyle = g; c.fill();
    // strata bands (sandstone / rock layering)
    if (o.kind !== 'pole' && o.kind !== 'tower') {
      mix(P.near, P.rim, 0.07, _d); c.fillStyle = css(_d, 0.55); c.beginPath();
      const step = o.st === 'canyon' ? 3.2 : o.st === 'dunes' ? 4 : 6;
      for (let y = o.minY + 3; y < o.maxY; y += step) {
        const y0 = y * s; c.moveTo(sx0 - 10, y0);
        for (let x = sx0 - 10; x <= sx1 + 10; x += 6 * V.dpr) c.lineTo(x, y0 + Math.sin(x * 0.03 / V.dpr + y) * 0.35 * s);
        c.lineTo(sx1 + 10, y0 + 0.55 * s); c.lineTo(sx0 - 10, y0 + 0.55 * s); c.closePath();
      }
      c.fill();
    }
    // caps (snow on peaks, grass on islands)
    if (o.capTop !== undefined && (o.st === 'peaks' || o.kind === 'island' || o.st === 'valley')) {
      const snow = o.st === 'peaks';
      if (snow) mix(P.cap, P.rim, 0.2, _d); else mix(P.near, [90, 140, 90], 0.22, _d);
      c.fillStyle = css(_d, snow ? 0.95 : 0.9); c.beginPath();
      const cy = o.capTop + (snow ? 4.5 : 1.6);
      c.moveTo(sx0 - 5, (o.minY - 3) * s);
      for (let x = sx0 - 5; x <= sx1 + 5; x += 4 * V.dpr) c.lineTo(x, (cy + Math.sin(x * 0.11 / V.dpr) * (snow ? 1.2 : 0.4) + hash1((x / 4) | 0, 5) * (snow ? 0.6 : 0.2)) * s);
      c.lineTo(sx1 + 5, (o.minY - 3) * s); c.closePath(); c.fill();
    }
    c.restore();
    // decorations (trees on top, vines below)
    if (o.deco.length) drawDeco(o, P, camX);
    // arch: perfect-thread hint glow inside the hole
    if (o.kind === 'arch' && o.hole && !o.threaded) {
      const hx = ((o.hole.x0 + o.hole.x1) / 2 - camX), hy = (o.hole.y0 + o.hole.y1) / 2;
      glowPush(hx, hy, 3.5, 0.12 + 0.06 * Math.sin(V.t * 3));
    }
  } else if (o.type === 'circle') drawBalloon(o, P, camX);
  else if (o.type === 'blade') drawBlades(o, P, camX);
  else if (o.type === 'line') drawString(o, P, camX);
}
// Arch legs belong to a farther plane: hazy, light and dissolving into the ground mist, so they read as
// scenery the flock passes in front of (they have no collision).
function drawArchLegs(o, P, camX) {
  const s = V.s, g = c.createLinearGradient(0, (o.legTop - 2) * s, 0, o.legBase * s);
  mix(P.near, P.fog, 0.5, _a); mix(P.near, P.fog, 0.8, _b);
  g.addColorStop(0, css(_a, 0.85)); g.addColorStop(0.35, css(_b, 0.6)); g.addColorStop(1, css(P.fog, 0.22));
  c.fillStyle = g; c.beginPath(); tracePts(o.legs[0], camX, 0, 0); tracePts(o.legs[1], camX, 0, 0); c.fill();
}
function drawDeco(o, P, camX) {
  const s = V.s, t = V.t;
  mix(P.near, P.fog, 0.02, _a); c.fillStyle = css(_a); c.beginPath();
  for (const d of o.deco) {
    const x = (d.x - camX) * s, y = d.y * s, k = d.s || 1;
    if (d.k === 'pine') { const hh = 5 * s * k; for (let j = 0; j < 4; j++) { const yy = y - j * hh * 0.22, ww = (1.6 - j * 0.33) * s * k; c.moveTo(x - ww, yy); c.lineTo(x, yy - hh * 0.4); c.lineTo(x + ww, yy); c.closePath(); } }
    else if (d.k === 'round') { c.rect(x - 0.2 * s * k, y - 2.5 * s * k, 0.4 * s * k, 2.6 * s * k); c.moveTo(x + 1.8 * s * k, y - 3.4 * s * k); c.arc(x, y - 3.4 * s * k, 1.8 * s * k, 0, 6.283); c.moveTo(x + 1.3 * s * k + 1.1 * s * k, y - 4.5 * s * k); c.arc(x + 1.1 * s * k, y - 4.5 * s * k, 1.3 * s * k, 0, 6.283); }
    else if (d.k === 'palm') { const hh = 6 * s * k; c.moveTo(x - 0.2 * s, y); c.quadraticCurveTo(x + 0.5 * s, y - hh * 0.6, x + 1.2 * s * k, y - hh); c.lineTo(x + 1.5 * s * k, y - hh); c.quadraticCurveTo(x + 0.8 * s, y - hh * 0.6, x + 0.25 * s, y); c.closePath(); const tx = x + 1.35 * s * k, ty = y - hh; for (let j = 0; j < 5; j++) { const a = -2.9 + j * 0.62, L = 2.8 * s * k; c.moveTo(tx, ty); c.quadraticCurveTo(tx + Math.cos(a) * L * 0.5, ty + Math.sin(a) * L * 0.5 - 0.5 * s, tx + Math.cos(a) * L, ty + Math.sin(a) * L * 0.4 + L * 0.35); c.quadraticCurveTo(tx + Math.cos(a) * L * 0.5, ty + Math.sin(a) * L * 0.5, tx, ty + 0.25 * s); } }
    else if (d.k === 'cactus') { const hh = 3.5 * s * k, ww = 0.5 * s * k; c.moveTo(x - ww, y); c.lineTo(x - ww, y - hh); c.arc(x, y - hh, ww, Math.PI, 0); c.lineTo(x + ww, y); c.closePath(); }
    else if (d.k === 'vine') { const L = d.l * s, sw = Math.sin(t * 1.2 + d.x) * 0.5 * s; c.moveTo(x - 0.12 * s, y - 1 * s); c.quadraticCurveTo(x + sw, y + L * 0.6, x + sw * 1.5, y + L); c.lineTo(x + sw * 1.5 + 0.18 * s, y + L); c.quadraticCurveTo(x + sw + 0.2 * s, y + L * 0.6, x + 0.12 * s, y - 1 * s); c.closePath(); }
  }
  c.fill();
}
function drawBalloon(o, P, camX) {
  const s = V.s, x = (o.x - camX) * s, y = o.y * s, r = o.r * s;
  const hue = BALLOON[o.col % 4];
  mix(P.near, hue, 0.5 * (1 - P.stars * 0.5), _a); mix(_a, P.rim, 0.35, _b); mix(P.near, hue, 0.22, _d);
  // ropes
  c.strokeStyle = css(P.near, 0.9); c.lineWidth = Math.max(1, 0.15 * s);
  c.beginPath(); c.moveTo(x - r * 0.55, y + r * 0.95); c.lineTo(x - r * 0.22, y + r * 1.42); c.moveTo(x + r * 0.55, y + r * 0.95); c.lineTo(x + r * 0.22, y + r * 1.42); c.stroke();
  // envelope with lit side
  const env = () => { c.beginPath(); c.moveTo(x + r, y); c.arc(x, y, r, 0, Math.PI, true); c.quadraticCurveTo(x - r, y + r * 0.75, x - r * 0.35, y + r * 1.05); c.lineTo(x + r * 0.35, y + r * 1.05); c.quadraticCurveTo(x + r, y + r * 0.75, x + r, y); c.closePath(); };
  c.save(); env(); c.fillStyle = css(_b); c.fill(); c.clip();
  let dx = P.sunX * V.w - x, dy = P.sunY * V.h - y; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
  c.beginPath(); c.arc(x - dx * r * 0.35, y - dy * r * 0.35, r * 1.02, 0, 6.283); c.fillStyle = css(_a); c.fill();
  // vertical gores
  c.fillStyle = css(_d, 0.7);
  for (let k = -2; k <= 2; k += 2) { c.beginPath(); c.ellipse(x + k * r * 0.33, y + r * 0.1, r * 0.12, r * 1.1, 0, 0, 6.283); c.fill(); }
  c.restore();
  c.fillStyle = css(P.near); c.fillRect(x - r * 0.24, y + r * 1.45, r * 0.48, r * 0.38);
  if (P.lantern > 0.2 || P.stars > 0.3) glowPush(o.x - camX, o.y + o.r * 1.2, 1.4, 0.7, LANT);
}
function drawBlades(o, P, camX) {
  const s = V.s, x = (o.x - camX) * s, y = o.y * s;
  mix(P.near, P.rim, 0.12, _a);
  c.fillStyle = css(_a); c.strokeStyle = css(_a); c.lineWidth = Math.max(1, 0.35 * s);
  c.beginPath();
  for (let k = 0; k < o.n; k++) {
    const a = o.ang + k * 6.2832 / o.n, ca = Math.cos(a), sa = Math.sin(a), px = -sa, py = ca;
    const r0 = 1.5 * s, r1 = o.r * s, wd = 1.5 * s;
    c.moveTo(x + ca * 0.5 * s, y + sa * 0.5 * s); c.lineTo(x + ca * r1, y + sa * r1);
    // sail
    c.moveTo(x + ca * r0, y + sa * r0); c.lineTo(x + ca * r1, y + sa * r1); c.lineTo(x + ca * r1 + px * wd, y + sa * r1 + py * wd); c.lineTo(x + ca * r0 + px * wd * 0.7, y + sa * r0 + py * wd * 0.7); c.closePath();
  }
  c.stroke(); c.fill();
  // lattice lines on sails
  mix(P.near, P.fog, 0.3, _b); c.strokeStyle = css(_b, 0.6); c.lineWidth = Math.max(1, 0.12 * s); c.beginPath();
  for (let k = 0; k < o.n; k++) {
    const a = o.ang + k * 6.2832 / o.n, ca = Math.cos(a), sa = Math.sin(a), px = -sa, py = ca;
    for (let j = 1; j < 5; j++) { const rr = (1.5 + (o.r - 1.5) * j / 5) * s, wd = 1.5 * s * (0.7 + 0.3 * j / 5); c.moveTo(x + ca * rr, y + sa * rr); c.lineTo(x + ca * rr + px * wd, y + sa * rr + py * wd); }
  }
  c.stroke();
  c.fillStyle = css(P.near); c.beginPath(); c.arc(x, y, 1.1 * s, 0, 6.283); c.fill();
}
function drawString(o, P, camX) {
  const s = V.s, p = o.pts, t = V.t;
  c.strokeStyle = css(P.near); c.lineWidth = Math.max(1.5, o.thick * 1.2 * s);
  c.beginPath(); c.moveTo((p[0] - camX) * s, p[1] * s);
  for (let i = 2; i < p.length; i += 2) c.lineTo((p[i] - camX) * s, p[i + 1] * s);
  c.stroke();
  for (const i of o.lant) {
    const x = (p[i * 2] - camX) * s, y = p[i * 2 + 1] * s + 1.4 * s, sw = Math.sin(t * 2 + i) * 0.2 * s;
    c.strokeStyle = css(P.near); c.lineWidth = Math.max(1, 0.1 * s); c.beginPath(); c.moveTo(x, y - 1.4 * s); c.lineTo(x + sw, y - 0.8 * s); c.stroke();
    c.fillStyle = i % 3 === 0 ? '#ff7a4a' : i % 3 === 1 ? '#ffb24a' : '#ff5a5a';
    c.beginPath(); c.ellipse(x + sw, y, 0.75 * s, 0.95 * s, 0, 0, 6.283); c.fill();
    c.fillStyle = css(P.near); c.fillRect(x + sw - 0.45 * s, y - 1.05 * s, 0.9 * s, 0.25 * s); c.fillRect(x + sw - 0.45 * s, y + 0.82 * s, 0.9 * s, 0.25 * s);
    glowPush(p[i * 2] - camX + sw / s, p[i * 2 + 1] + 1.4, 1.9, 0.9, LANT);
  }
}
function drawBolts(P, camX, pass) {
  const s = V.s, h = V.h;
  for (const b of LV.bolts) {
    const x = (b.x - camX) * s; if (x < -60 || x > V.w + 60) continue;
    if (pass === 0) {
      const ch = b.st === 1 ? b.t / BOLT_TELE : 0;
      if (b.st === 1) { // telegraph: the exact column that will be struck, brighter as it charges
        const a = 0.1 + 0.3 * ch + 0.12 * Math.abs(Math.sin(b.t * 30)) * ch, hw = BOLT_HW * s;
        const g = c.createLinearGradient(x - hw, 0, x + hw, 0);
        g.addColorStop(0, 'rgba(200,230,255,0)'); g.addColorStop(0.18, `rgba(220,240,255,${(a * 0.7).toFixed(3)})`); g.addColorStop(0.5, `rgba(235,246,255,${a.toFixed(3)})`); g.addColorStop(0.82, `rgba(220,240,255,${(a * 0.7).toFixed(3)})`); g.addColorStop(1, 'rgba(200,230,255,0)');
        c.fillStyle = g; c.fillRect(x - hw, 0, hw * 2, h);
      }
      drawMast(b, P, x, ch);
    } else if (b.st === 2) {
      const fade = b.t < BOLT_LIVE ? 1 : 1 - (b.t - BOLT_LIVE) / (BOLT_SHOW - BOLT_LIVE);
      c.strokeStyle = `rgba(255,255,255,${(0.95 * fade * fade).toFixed(3)})`; c.lineWidth = Math.max(1, 0.6 * s * fade); c.lineJoin = 'round';
      c.beginPath(); let px = x, py = 0; c.moveTo(px, py); const end = (MAST_Y - 8) * s;
      const seed = b.seed + ((b.t * 20) | 0);
      for (let i = 1; i <= 14; i++) { py = i / 14 * end; px = i === 14 ? x + 0.5 * s : x + (hash1(i, seed) - 0.5) * 4 * s; c.lineTo(px, py); if (i === 6 || i === 10) { c.moveTo(px, py); c.lineTo(px + (hash1(i, seed + 1) - 0.5) * 10 * s, py + 6 * s); c.moveTo(px, py); } }
      c.stroke();
      for (let i = 0; i < 6; i++) glowPush(b.x - camX + (hash1(i, seed) - 0.5) * 3, i / 5 * MAST_Y, 5, 0.8 * fade, BOLT_COL);
    }
  }
}
// The mark: a storm-bent mast on a rock, visible long before the strike. Rings close in on it as it charges.
const MAST_Y = 91, BOLT_COL = [190, 220, 255];
function drawMast(b, P, x, ch) {
  const s = V.s, y = MAST_Y * s, t = V.t;
  if (b.st <= 1) { // landing rings on the water
    for (let k = 0; k < 2; k++) {
      const q = b.st === 1 ? 1 - ch : 1, r = (BOLT_HW + (k ? 7 : 3.5) * q) * s;
      c.strokeStyle = css(P.cap, (b.st === 1 ? 0.5 + 0.45 * ch : 0.3 + 0.1 * Math.sin(t * 3 + k)) * (k ? 0.6 : 1)); c.lineWidth = Math.max(1, 0.28 * s);
      c.beginPath(); c.ellipse(x, y + 1.6 * s, r, r * 0.2, 0, 0, 6.283); c.stroke();
    }
  }
  mix(P.near, P.rim, 0.1, _a); c.fillStyle = css(_a); c.beginPath();
  c.moveTo(x - 4.6 * s, y + 3.4 * s); c.lineTo(x - 3.3 * s, y + 0.9 * s); c.lineTo(x - 1.7 * s, y + 0.1 * s); c.lineTo(x - 0.4 * s, y - 0.9 * s); c.lineTo(x + 1.5 * s, y - 0.3 * s); c.lineTo(x + 2.5 * s, y + 1.1 * s); c.lineTo(x + 4.4 * s, y + 3.4 * s); c.closePath();
  // mast, cross-tree and torn pennant
  c.moveTo(x - 0.35 * s, y); c.quadraticCurveTo(x - 0.25 * s, y - 5 * s, x + 0.38 * s, y - 8.6 * s); c.lineTo(x + 0.66 * s, y - 8.6 * s); c.quadraticCurveTo(x + 0.2 * s, y - 4.6 * s, x + 0.4 * s, y); c.closePath();
  c.moveTo(x - 1.5 * s, y - 6.1 * s); c.lineTo(x + 1.9 * s, y - 6.5 * s); c.lineTo(x + 1.9 * s, y - 6.15 * s); c.lineTo(x - 1.5 * s, y - 5.75 * s); c.closePath();
  const wv = Math.sin(t * 7 + b.x) * 0.35 * s;
  c.moveTo(x + 0.35 * s, y - 8.2 * s); c.lineTo(x - 1.5 * s, y - 7.9 * s + wv); c.lineTo(x - 2.9 * s, y - 7.3 * s - wv); c.lineTo(x - 1.4 * s, y - 7.1 * s + wv * 0.5); c.lineTo(x + 0.2 * s, y - 7.2 * s); c.closePath();
  c.fill();
  if (b.st <= 1) glowPush(b.x - V.camX + 0.5, MAST_Y - 8.9, b.st === 1 ? 1.6 + 2.6 * ch : 1.2 + 0.3 * Math.sin(t * 5), b.st === 1 ? 0.95 : 0.6, BOLT_COL);
}

// ---------- motes, strays ----------
function drawMotes(P, camX) {
  const s = V.s, t = V.t;
  let asleep = false;
  c.fillStyle = '#fffdf2';
  c.beginPath();
  for (const m of LV.motes) {
    if (!m.alive) continue;
    const x = m.x - camX; if (x < -5 || x > V.W + 5) continue;
    if (m.echo && !m.echo.awake) { asleep = true; continue; }
    const y = m.y + Math.sin(t * 2 + m.ph) * 0.6, pu = 0.8 + 0.2 * Math.sin(t * 5 + m.ph);
    glowPush(x, y, (m.echo ? 2.5 : 1.7) * pu, 0.95);
    const r = (m.echo ? 0.62 : 0.42) * s * pu; c.moveTo(x * s + r, y * s); c.arc(x * s, y * s, r, 0, 6.283);
  }
  c.fill();
  if (!asleep) return; // echoes not answered yet: empty rings
  c.strokeStyle = css(P.mote, 0.6); c.lineWidth = Math.max(1, 0.2 * s); c.beginPath();
  for (const m of LV.motes) if (m.alive && m.echo && !m.echo.awake) { const x = (m.x - camX) * s, y = m.y * s, r = (0.95 + 0.12 * Math.sin(t * 3 + m.ph)) * s; c.moveTo(x + r, y); c.arc(x, y, r, 0, 6.283); }
  c.stroke();
}
// Moving air, drawn as streaks that travel with it: rising over the dunes, sideways in a squall, curling behind a mill.
function streak(x0, y0, x1, y1, bend, k, w) { // one tapered stroke, k = life 0..1
  const s = V.s, mx = (x0 + x1) / 2 + bend * (y1 - y0) * 0.5, my = (y0 + y1) / 2 - bend * (x1 - x0) * 0.5;
  let nx = -(y1 - y0), ny = x1 - x0; const l = Math.hypot(nx, ny) || 1, h = w * Math.sin(k * Math.PI); nx = nx / l * h; ny = ny / l * h;
  c.moveTo(x0 * s, y0 * s); c.quadraticCurveTo((mx + nx) * s, (my + ny) * s, x1 * s, y1 * s); c.quadraticCurveTo((mx - nx) * s, (my - ny) * s, x0 * s, y0 * s);
}
function drawAir(P, camX) {
  const t = V.t;
  for (const a of LV.air) {
    const x0 = a.x0 - camX, x1 = a.x1 - camX; if (x1 < 0 || x0 > V.W) continue;
    if (a.kind === 'thermal') {
      const g = c.createLinearGradient(x0 * V.s, 0, x1 * V.s, 0);
      g.addColorStop(0, css(P.sun, 0)); g.addColorStop(0.5, css(P.sun, 0.17)); g.addColorStop(1, css(P.sun, 0)); c.fillStyle = g; c.fillRect(x0 * V.s, 0, (x1 - x0) * V.s, V.h);
    }
    c.fillStyle = css(a.kind === 'gust' ? P.cap : P.sun, a.kind === 'gust' ? 0.85 : 0.55); c.beginPath();
    const n = a.kind === 'gust' ? 26 : a.kind === 'thermal' ? 12 : 11;
    for (let i = 0; i < n; i++) {
      const r0 = hash1(i, a.seed), r1 = hash1(i, a.seed + 1), k = (t * (a.kind === 'gust' ? 0.9 : 0.5) * (0.8 + r1 * 0.5) + r0) % 1;
      if (a.kind === 'thermal') { const x = x0 + 4 + r1 * (x1 - x0 - 8) + Math.sin(t * 0.9 + i) * 1.2, y = 88 - k * 84; streak(x, y, x + Math.sin(i + t) * 2, y - 13, (i % 2 ? 0.3 : -0.3), k, 0.42); }
      else if (a.kind === 'gust') { const x = x0 + r1 * (x1 - x0) + a.dir * k * 40 - a.dir * 20, y = 8 + hash1(i, a.seed + 2) * 78, e = clamp((x - x0) / 14, 0, 1) * clamp((x1 - x) / 14, 0, 1); streak(x, y, x + a.dir * 19 * e, y + Math.sin(i) * 2, 0.08, k, 0.5 * e); }
      else { const x = x0 + 3 + r1 * (x1 - x0 - 8), y = a.cy + (r0 - 0.5) * a.r * 1.4 + a.dir * (k - 0.5) * 20; streak(x, y, x + 2.5, y + a.dir * 9, 0.35 * a.dir, k, 0.4); }
    }
    c.fill();
  }
}
// Linked rings: hoops of light, a thread between them. They brighten as they are crossed.
function drawRings(P, camX) {
  const s = V.s, t = V.t;
  for (const r of LV.rings) {
    const x = r.x - camX; if (x < -12 || x > V.W + 12 || r.done === 2) continue;
    const X = x * s, lit = r.done === 1;
    c.lineCap = 'round';
    c.strokeStyle = css(P.mote, lit ? 0.5 : 0.28); c.lineWidth = Math.max(1, 0.2 * s); c.beginPath();
    for (let y = r.ys[0] + r.r + 1; y < r.ys[1] - r.r; y += 2.6) { const q = (y + t * 5) % 2.6, yy = y - q + 2.6, w = Math.sin(yy * 0.2 + t) * 0.6; c.moveTo((x + w) * s, yy * s); c.lineTo((x + w) * s, (yy + 1) * s); }
    c.stroke();
    for (let k = 0; k < 2; k++) {
      const y = r.ys[k], on = lit || r.got[k], pu = 1 + 0.04 * Math.sin(t * 4 + k * 3), ry = r.r * pu * s, rx = ry * 0.34;
      c.strokeStyle = css(P.near, 0.55); c.lineWidth = 1.5 * s; c.beginPath(); c.ellipse(X, y * s, rx, ry, 0, 0, 6.283); c.stroke();
      c.strokeStyle = on ? '#fffdf2' : css(P.mote, 0.95); c.lineWidth = (on ? 1.05 : 0.8) * s; c.beginPath(); c.ellipse(X, y * s, rx, ry, 0, 0, 6.283); c.stroke();
      for (let i = 0; i < 8; i++) { const a = i * 0.7854 + t * 0.9 * (k ? -1 : 1); glowPush(x + Math.cos(a) * rx / s, y + Math.sin(a) * ry / s, on ? 2.3 : 1.35, on ? 0.9 : 0.6); }
    }
  }
}
// Night on the peaks: the dark closes in, and every light (caught or not) opens it again.
let dkCv = null, dkC = null, holeSpr = null;
function hole(x, y, r, a) { const k = dkCv.height / 100, R = r * k; dkC.globalAlpha = a; dkC.drawImage(holeSpr, x * k - R, y * k - R, R * 2, R * 2); }
function drawDark(P, camX, G) {
  if (!dkCv) {
    dkCv = document.createElement('canvas'); dkC = dkCv.getContext('2d');
    holeSpr = document.createElement('canvas'); holeSpr.width = holeSpr.height = 64; const g = holeSpr.getContext('2d'), rg = g.createRadialGradient(32, 32, 4, 32, 32, 32);
    rg.addColorStop(0, '#000'); rg.addColorStop(0.45, 'rgba(0,0,0,.85)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(0, 0, 64, 64);
  }
  const dw = Math.max(2, V.w >> 3), dh = Math.max(2, V.h >> 3); if (dkCv.width !== dw || dkCv.height !== dh) { dkCv.width = dw; dkCv.height = dh; }
  dkC.globalCompositeOperation = 'source-over'; dkC.globalAlpha = 1; dkC.clearRect(0, 0, dw, dh); dkC.fillStyle = 'rgba(3,6,22,1)'; dkC.fillRect(0, 0, dw, dh);
  dkC.globalCompositeOperation = 'destination-out';
  const r = 34 + 40 * (G.lamp || 0);
  if (F.split) for (let g = 0; g < 2; g++) { const a = F.anchors[g]; hole(a.x + G.camX - camX + 6, a.y, r * 0.85, 1); } else hole(F.cx - camX + 10, F.cy, r, 1);
  for (const m of LV.motes) { if (!m.alive) continue; const x = m.x - camX; if (x > -10 && x < V.W + 10) hole(x, m.y, 15, 0.62); }
  for (const q of LV.rings) { const x = q.x - camX; if (x > -20 && x < V.W + 20) { hole(x, q.ys[0], 22, 0.8); hole(x, q.ys[1], 22, 0.8); } }
  hole(P.sunX * V.W, P.sunY * 100, 30, 0.6);
  c.globalAlpha = 0.64 * P.moon; c.imageSmoothingEnabled = true; c.drawImage(dkCv, 0, 0, V.w, V.h); c.globalAlpha = 1;
}
function drawStrays(P, camX) {
  const s = V.s, t = V.t;
  c.fillStyle = css(P.bird); c.beginPath();
  for (const g of LV.strays) {
    if (g.taken) continue;
    for (let i = 0; i < g.n; i++) {
      const x = (g.x - camX + (i - g.n / 2) * 1.5) * s, y = g.y * s, bob = Math.max(0, Math.sin(t * 3 + i * 1.7 + g.ph)) * 0.25 * s;
      const dir = (i % 2) ? 1 : -1;
      c.moveTo(x + 0.6 * s, y - 0.55 * s); c.ellipse(x, y - 0.55 * s, 0.62 * s, 0.42 * s, 0, 0, 6.283);
      c.moveTo(x + dir * 0.5 * s + 0.32 * s, y - 1.0 * s - bob); c.arc(x + dir * 0.5 * s, y - 1.0 * s - bob, 0.32 * s, 0, 6.283);
      c.moveTo(x - dir * 0.4 * s, y - 0.5 * s); c.lineTo(x - dir * 1.3 * s, y - 0.2 * s); c.lineTo(x - dir * 0.5 * s, y - 0.2 * s); c.closePath();
    }
  }
  c.fill();
  // little "call" notes above perched groups to signal them
  for (const g of LV.strays) if (!g.taken) { const x = g.x - camX; if (x > -5 && x < V.W + 5) glowPush(x, g.y - 3 + Math.sin(t * 2 + g.ph) * 0.4, 1.1, 0.35 + 0.25 * Math.sin(t * 4 + g.ph)); }
}

// ---------- birds ----------
let _x = 0, _y = 0, _ca = 1, _sa = 0, _L = 1, _m = 1; // _m = -1 mirrors vertically (flying left)
function M(lx, ly) { ly *= _m; c.moveTo(_x + (lx * _ca - ly * _sa) * _L, _y + (lx * _sa + ly * _ca) * _L); }
function T(lx, ly) { ly *= _m; c.lineTo(_x + (lx * _ca - ly * _sa) * _L, _y + (lx * _sa + ly * _ca) * _L); }
function birdPath(x, y, ang, wing, L) {
  _x = x; _y = y; _ca = Math.cos(ang); _sa = Math.sin(ang); _L = L; _m = _ca < 0 ? -1 : 1;
  const wy = -1.25 * wing, wx = -0.25 + Math.abs(wing) * 0.05;
  if (SPECIES === 1) { // swallow: sickle wings, long forked tail
    M(0.95, 0.0); T(0.62, -0.17); T(0.3, -0.13); T(0.22, wy * 0.5 - 0.06); T(-0.2, wy * 0.95); T(-0.85, wy * 1.22); T(-0.38, wy * 0.72); T(-0.16, wy * 0.3 - 0.03); T(-0.2, -0.07);
    T(-0.72, -0.1); T(-1.75, -0.44); T(-0.96, 0.02); T(-1.7, 0.36); T(-0.62, 0.12); T(0.3, 0.17);
  } else if (SPECIES === 2) { // paper crane: folded neck, straight creased wings, pointed tail
    M(1.5, -0.42); T(1.12, -0.56); T(0.98, -0.5); T(0.42, -0.06); T(0.34, wy * 0.5 - 0.08); T(0.06, wy * 1.18); T(-0.44, wy * 1.1); T(-0.34, -0.08); T(-1.42, -0.5); T(-0.56, 0.16); T(0.02, 0.34); T(0.5, 0.18); T(1.06, -0.34);
  } else if (SPECIES === 3) { // moth: two broad scalloped wings above, two small below, feathered antennae
    const w = 0.55 + 0.45 * wing, h = -1.5 * w, l = 0.85 * (0.7 + 0.3 * w);
    M(0.62, 0.0); T(1.02, -0.42); T(0.94, -0.46); T(0.48, -0.16); T(0.3, -0.16); T(0.62, h * 0.55 - 0.1); T(0.7, h * 0.95 - 0.1); T(0.42, h - 0.14); T(-0.1, h * 0.92 - 0.1); T(-0.58, h * 0.66 - 0.06); T(-0.66, h * 0.42); T(-0.16, -0.08);
    T(-0.95, h * 0.16 + 0.02); T(-1.12, 0.16); T(-1.04, l * 0.55); T(-0.7, l * 0.86); T(-0.34, l * 0.7); T(-0.06, 0.16); T(0.36, 0.14);
  } else {
    M(1.0, 0.02); T(0.62, -0.2); T(0.2, -0.14); T(wx + 0.1, wy * 0.6 - 0.1); T(wx - 0.25, wy); T(-0.22, -0.08);
    T(-0.72, -0.1); T(-1.08, -0.3); T(-0.86, 0.02); T(-1.08, 0.26); T(-0.6, 0.14); T(0.3, 0.2);
  }
  c.closePath();
}
const ICON_COL = ['#2a1433', '#22306b', '#f6f1e8', '#ffcf8a'];
// species portrait for the flock panel, drawn with the very shapes that fly
export function speciesIcon(canvas, i) {
  const g = canvas.getContext('2d'), c0 = c, s0 = SPECIES; c = g; SPECIES = i;
  if (i === 3) { g.shadowColor = '#ffb050'; g.shadowBlur = 18; }
  const P5 = [[108, 62, 38, -0.12, 0.8], [46, 34, 21, -0.2, -0.5], [164, 30, 20, -0.05, 0.5], [40, 88, 17, -0.1, 0.9], [170, 90, 18, -0.22, -0.7]];
  for (const q of P5) { g.fillStyle = ICON_COL[i]; g.globalAlpha = q[2] > 30 ? 1 : 0.62; g.beginPath(); birdPath(q[0], q[1], q[3], q[4], q[2]); g.strokeStyle = 'rgba(255,240,220,.55)'; g.lineWidth = 2.4; g.lineJoin = 'round'; g.stroke(); g.fill(); }
  c = c0; SPECIES = s0;
}
// a bird at rest: upright, folded wing, tail down; now and then it bobs its head
function perchPath(x, y, L, ph) {
  const d = Math.sin(ph * 3.1) > 0 ? 1 : -1, bob = Math.max(0, Math.sin(V.t * 2.2 + ph)) * 0.05;
  _x = x; _y = y; _ca = 1; _sa = 0; _L = L * 0.72; _m = 1;
  M(0.62 * d, -0.92 - bob); T(0.4 * d, -1.04 - bob); T(0.2 * d, -1.0 - bob); T(0.04 * d, -0.78); T(-0.16 * d, -0.44); T(-0.5 * d, 0.0); T(-0.86 * d, 0.5);
  T(-0.7 * d, 0.56); T(-0.3 * d, 0.2); T(0.06 * d, 0.1); T(0.3 * d, -0.14); T(0.4 * d, -0.5); T(0.4 * d, -0.8 - bob);
  c.closePath();
}
function wingOf(b) { const w = Math.sin(b.ph); return b.glide > 0.5 ? lerp(w, 0.15, b.glide) : w; }
function angOf(b) { return b.perch >= 0 ? Math.atan2(b.vy, b.vx) : clamp(Math.atan2(b.vy, Math.max(10, b.vx)), -0.8, 0.8); }

let SPECIES = 0; export function setSpecies(i) { SPECIES = i; }
let ribbonCol = [232, 72, 60]; export function setRibbon(col) { ribbonCol = col; }
function drawBirds(P, camX) {
  const s = V.s;
  const night = P.stars > 0.6;
  // A restrained atmospheric lift separates the flock from similarly toned terrain.
  // Keep it broad and faint so it reads as air, not a gameplay marker.
  if (F.alive > 0) {
    const x = (F.cx - camX) * s, y = F.cy * s, r = 22 * s;
    const halo = c.createRadialGradient(x, y, 0, x, y, r);
    halo.addColorStop(0, css(P.glow, 0.09)); halo.addColorStop(0.52, css(P.glow, 0.035)); halo.addColorStop(1, css(P.glow, 0));
    c.fillStyle = halo; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // species tint
  let col = P.bird;
  if (SPECIES === 2) { mix(P.bird, [255, 251, 243], 0.9, _a); col = _a; }
  else if (SPECIES === 3) { mix(P.bird, [255, 206, 130], 0.85, _a); col = _a; }
  else if (SPECIES === 1) { mix(P.bird, [30, 40, 90], 0.35, _a); col = _a; }
  // Depth: a third of the flock flies a little farther away (small, hazy), the rest near (larger, crisp).
  // Positions are never altered: every bird is drawn exactly where it can collide.
  const big = SPECIES === 2 ? 1.08 : SPECIES === 3 ? 0.86 : 1, lw = Math.max(0.8, 0.2 * s);
  const pale = col[0] + col[1] + col[2] > 420, edge = pale ? P.near : P.rim; // pale birds get a dark edge, dark birds a lit one
  mix(col, P.fog, pale ? 0.45 : 0.34, _d);
  for (let far = 1; far >= 0; far--) {
    c.fillStyle = far ? css(_d) : css(col);
    c.strokeStyle = css(edge, far ? 0.3 : pale ? 0.75 : 0.6); c.lineWidth = lw; c.lineJoin = 'round';
    c.beginPath(); let q = 0;
    for (const b of F.birds) {
      if (b.isLead || !b.alive || (b.sz < 0.95 ? 1 : 0) !== far) continue;
      const x = (b.x - camX) * s, y = b.y * s;
      if (x < -20 || x > V.w + 20) continue;
      const L = (far ? 2.35 : 3.0) * s * b.sz * big;
      // small batches, so overlapping birds keep their own outline and can be counted
      if (++q > 6) { q = 1; c.stroke(); c.fill(); c.beginPath(); }
      if (b.landed) { perchPath(x, y, L, b.ph); continue; }
      birdPath(x, y, angOf(b), wingOf(b), L);
      if ((night || SPECIES === 3) && (b.ox * 7 | 0) % 3 === 0) glowPush(b.x - camX, b.y, 0.9, 0.35, SPECIES === 3 ? LANT : null);
    }
    // A fine sun-side edge keeps the swarm legible across both bright skies and dark silhouettes.
    c.stroke(); c.fill();
  }
  // fallen birds fade on their own; the living never do
  c.fillStyle = css(col);
  for (const b of F.birds) {
    if (b.alive || b.die > 1.2) continue;
    const x = (b.x - camX) * s; if (x < -20 || x > V.w + 20) continue;
    c.globalAlpha = 1 - b.die / 1.2; c.beginPath(); birdPath(x, b.y * s, b.rot, 0.3, 2.8 * s * b.sz * big); c.fill();
  }
  c.globalAlpha = 1;
  // lead bird: pale with a warm rim
  const Lb = F.lead;
  if (Lb && Lb.alive) {
    const x = (Lb.x - camX) * s, y = Lb.y * s;
    mix([255, 247, 236], P.rim, 0.25, _b);
    c.fillStyle = css(_b); c.beginPath(); if (Lb.landed) perchPath(x, y, 3.7 * s, Lb.ph); else birdPath(x, y, angOf(Lb), wingOf(Lb), 3.7 * s);
    c.strokeStyle = css(P.rim, 0.78); c.lineWidth = Math.max(1, 0.3 * s); c.lineJoin = 'round'; c.stroke(); c.fill();
    glowPush(Lb.x - camX, Lb.y, 3.0, 0.42);
  }
}
function drawRibbon(P, camX) {
  const R = F.ribbon, s = V.s, t = V.t; if (!F.lead || !F.lead.alive || R.length < 2) return;
  const len = Math.min(R.length, Math.round(10 + (F.ribbonLen || 0)));
  c.fillStyle = css(ribbonCol);
  c.beginPath();
  // two edges of a tapered strip with flutter
  for (let pass = 0; pass < 2; pass++) {
    const sign = pass ? -1 : 1;
    for (let k = 0; k < len; k++) {
      const i = pass ? len - 1 - k : k; const p = R[i], q = R[Math.max(0, i - 1)], r2 = R[Math.min(len - 1, i + 1)];
      let nx = -(r2.y - q.y), ny = r2.x - q.x; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const wdt = 0.42 * (1 - i / len) + 0.06, fl = Math.sin(t * 9 - i * 0.55) * 0.35 * (i / len);
      const x = (p.x - camX + nx * (fl + sign * wdt)) * s, y = (p.y + ny * (fl + sign * wdt)) * s;
      if (k === 0 && pass === 0) c.moveTo(x, y); else c.lineTo(x, y);
    }
  }
  c.closePath(); c.fill();
  if (P.stars > 0.5 || P.lantern > 0.5) for (let i = 0; i < len; i += 4) glowPush(R[i].x - camX, R[i].y, 0.9, 0.25, ribbonCol);
}
const HAWK_L = 6.8; // body half-length in world units: well over twice a flock bird
function hawkAt(x, y, ang, L) { _x = x; _y = y; _ca = Math.cos(ang); _sa = Math.sin(ang); _L = L; _m = _ca < 0 ? -1 : 1; }
// one broad wing with fingered primaries; w = lift (-1..1), k = size, ox = root offset
function hawkWing(w, k, ox) {
  const Y = -1.55 * w * k, r = v => ox + v * k;
  M(r(0.42), -0.08); T(r(0.5), Y * 0.34 - 0.06); T(r(0.34), Y * 0.66); T(r(0.02), Y * 0.9); T(r(-0.5), Y * 1.02);
  T(r(-0.34), Y * 0.88); T(r(-0.72), Y * 0.9); T(r(-0.48), Y * 0.74); T(r(-0.82), Y * 0.7); T(r(-0.54), Y * 0.56); T(r(-0.74), Y * 0.46); T(r(-0.46), Y * 0.3 - 0.04); T(r(-0.4), -0.04);
  c.closePath();
}
function hawkBody() { // hooked head, deep chest, trailing legs, fanned tail
  M(1.02, -0.02); T(0.9, -0.2); T(0.7, -0.26); T(0.48, -0.2); T(0.1, -0.2); T(-0.5, -0.12); T(-1.15, -0.34); T(-1.28, -0.16); T(-1.22, 0.0); T(-1.3, 0.14); T(-1.12, 0.26);
  T(-0.5, 0.12); T(-0.28, 0.2); T(-0.46, 0.36); T(-0.3, 0.34); T(-0.26, 0.44); T(-0.08, 0.26); T(0.3, 0.24); T(0.7, 0.12); T(0.86, 0.1); T(0.98, 0.2); c.closePath();
}
function drawHawks(P, camX) {
  const s = V.s, t = V.t;
  for (const h of HAWKS) {
    const x = (h.x - camX) * s, y = h.y * s;
    if (h.st === 'warn') {
      // its shadow sweeps across the sky ahead of the dive
      const k = clamp(h.t / 1.3, 0, 1), sh = Math.sin(k * Math.PI);
      hawkAt(V.w * (1.08 - 0.72 * k), (h.y * 0.5 + 16 + 10 * k) * s, Math.PI - 0.12, (11 + 4 * k) * s);
      c.fillStyle = css(P.near, 0.34 * sh); c.beginPath(); hawkWing(0.8 + 0.1 * Math.sin(t * 5), 1, 0); hawkWing(-0.5, 0.8, 0.1); hawkBody(); c.fill();
      // edge warning badge
      const bx = V.w - 5.5 * s, by = clamp(y, 24 * s, V.h - 10 * s), pu = 1 + 0.15 * Math.sin(t * 14);
      c.fillStyle = `rgba(255,80,60,${(0.3 + 0.2 * Math.sin(t * 14)).toFixed(3)})`; c.beginPath(); c.arc(bx, by, 4.8 * s * pu, 0, 6.283); c.fill();
      c.fillStyle = 'rgba(255,245,235,0.95)'; c.beginPath(); c.arc(bx, by, 3.6 * s, 0, 6.283); c.fill();
      hawkAt(bx - 0.2 * s, by + 0.9 * s, Math.PI, 2.2 * s); c.fillStyle = '#3a1020'; c.beginPath(); hawkWing(0.75 + 0.35 * Math.sin(t * 10), 1, 0); hawkBody(); c.fill();
      continue;
    }
    const wing = h.st === 'dive' ? 0.62 + 0.14 * Math.sin(h.ph * 2) : 0.25 + Math.sin(h.ph) * 0.75;
    hawkAt(x, y, Math.atan2(h.vy, h.vx - (V.speed || 30)), HAWK_L * s);
    mix(P.near, [0, 0, 0], 0.35, _a); mix(_a, P.fog, 0.3, _b); mix(_a, P.fog, 0.45, _d);
    c.strokeStyle = css(P.rim, 0.55); c.lineWidth = Math.max(1, 0.3 * s); c.lineJoin = 'round';
    c.fillStyle = css(_b); c.beginPath(); hawkWing(wing * 0.9 + 0.08, 0.86, 0.2); c.fill(); // far wing
    c.fillStyle = css(_a); c.beginPath(); hawkBody(); hawkWing(wing, 1, 0); c.stroke(); c.fill();
    // barred tail, wing coverts
    c.fillStyle = css(_d); c.beginPath();
    M(-0.92, -0.25); T(-1.0, -0.28); T(-0.98, 0.2); T(-0.9, 0.17); c.closePath(); M(-0.72, -0.18); T(-0.78, -0.2); T(-0.77, 0.15); T(-0.71, 0.14); c.closePath();
    const Y = -1.55 * wing; M(0.3, Y * 0.3 - 0.06); T(0.2, Y * 0.58); T(-0.3, Y * 0.8); T(-0.28, Y * 0.68); T(0.08, Y * 0.48); T(0.16, Y * 0.28 - 0.06); c.closePath(); c.fill();
    c.fillStyle = '#ffcf6a'; c.beginPath(); M(0.9, -0.08); T(1.06, 0.0); T(1.0, 0.18); T(0.88, 0.07); c.closePath(); M(0.76, -0.19); T(0.84, -0.12); T(0.74, -0.1); c.closePath(); c.fill();
  }
}
function drawTouchRings(P, G) {
  if (!G.touching) return;
  const s = V.s; const n = F.split ? 2 : 1;
  for (let g = 0; g < n; g++) {
    const a = F.anchors[g]; c.strokeStyle = css(P.mote, 0.22); c.lineWidth = Math.max(1, 0.2 * s);
    c.beginPath(); c.arc((a.x + G.camX - V.camX) * s, a.y * s, (F.radius * (F.split ? 0.8 : 1.2)) * s, 0, 6.283); c.stroke();
  }
}

// ---------- blurred foreground silhouettes (fake depth of field) ----------
function drawForeground(P) {
  const fw = fgCv.width, fh = fgCv.height, k = fh / 100;
  fgC.clearRect(0, 0, fw, fh);
  mix(P.near, [0, 0, 0], 0.35, _a); fgC.fillStyle = css(_a);
  const par = 1.7, u0 = V.camX * par, cw = 150;
  let any = false;
  fgC.beginPath();
  for (let ci = Math.floor(u0 / cw); ci <= Math.floor((u0 + fw / k) / cw); ci++) {
    if (hash1(ci, 77) > 0.42) continue;
    any = true;
    const ux = (ci + hash1(ci, 78)) * cw, x = (ux - u0) * k, typ = hash1(ci, 79);
    if (typ < 0.6) { // tall grass clump bottom
      for (let j = 0; j < 9; j++) {
        const bx = x + (j - 4) * 1.6 * k, hh = (8 + hash1(j, ci) * 16) * k, sw = Math.sin(V.t * 1.3 + j + ci) * 2 * k;
        fgC.moveTo(bx - 0.9 * k, fh + 2); fgC.quadraticCurveTo(bx + sw * 0.4, fh - hh * 0.6, bx + sw + (j - 4) * 0.8 * k, fh - hh); fgC.quadraticCurveTo(bx + sw * 0.4 + 0.6 * k, fh - hh * 0.5, bx + 0.9 * k, fh + 2); fgC.closePath();
      }
    } else { // overhanging branch from top
      const yy = -2 * k; fgC.moveTo(x - 30 * k, yy); fgC.quadraticCurveTo(x, yy + 9 * k, x + 22 * k, yy + 5 * k); fgC.lineTo(x + 22 * k, yy + 6.5 * k); fgC.quadraticCurveTo(x, yy + 11 * k, x - 30 * k, yy + 3 * k); fgC.closePath();
      for (let j = 0; j < 8; j++) { const lx = x - 24 * k + j * 6 * k, ly = yy + 6 * k + Math.sin(j) * 2 * k + Math.sin(V.t + j) * 0.6 * k; fgC.moveTo(lx + 3 * k, ly + 2 * k); fgC.ellipse(lx, ly + 2 * k, 3 * k, 1.4 * k, 0.6 + j * 0.2, 0, 6.283); }
    }
  }
  if (!any) return;
  fgC.fill();
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.globalAlpha = 0.9; c.drawImage(fgCv, 0, 0, V.w, V.h); c.globalAlpha = 1;
}
