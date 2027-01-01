// Course dressing: forests / cacti / houses, grass, rocks, tape lines, flags, wooden kickers, bridges, stairs, roots,
// start / checkpoint / finish arches, spectators. Instanced or merged per 100 m chunk to keep draw calls low.
import * as THREE from 'three';
import { mergeGeometries as mergeRaw } from 'three/addons/utils/BufferGeometryUtils.js';
import { mulberry, clamp, smoothstep } from './rng.js';
import { nearest, trackY, lerpArr } from './track.js';
import { heightAt, addOccluder, U } from './terrain.js';
import { woodTexture, woodMap, tapeTexture, bannerTexture, houseTexture, houseMap, plasterTexture, plasterMap, domeTexture, barkTexture, rockTexture, rockMap, flagTexture } from './textures.js';
import { R as VIEW } from './render.js';
import { windMaterial, boardGeo } from './foliage.js';

const mergeGeometries = arr => mergeRaw(arr.map(g => g.index ? g.toNonIndexed() : g));
const CH = 100;
const _q = { i: 0, s: 0, u: 0, d: 0 };
const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _qq = new THREE.Quaternion(), _s = new THREE.Vector3(), _e = new THREE.Euler(), _c = new THREE.Color();

let fenceMat = null, fenceText = ['RIDGELINE', '#14213a', '#ffd21a'];
/** the boards along the start, the checkpoints and the finish carry the name of the player's sponsor */
export function setBoards(text = 'RIDGELINE', bg = '#14213a', fg = '#ffd21a') { if (text === fenceText[0]) return; fenceText = [text, bg, fg]; if (fenceMat) { fenceMat.map?.dispose(); fenceMat.map = bannerTexture(...fenceText, 1024, 128); fenceMat.needsUpdate = true; } }
export function planScenery(T, bio, biomeId, seed, quality = 'high') {
  const low = quality === 'low';
  const R = mulberry(seed * 31 + 5), rr = (a, b) => a + (b - a) * R();
  const P = { trees: [], grass: [], rocks: [], bushes: [], cypress: [], boug: [], houses: [], pines: [], obstacles: [] };
  const nCh = Math.ceil(T.N / CH);
  const at = (s, u, minD, maxSdiff = 25) => {
    const i = clamp(Math.round(s), 0, T.N - 1); const th = T.TH[i];
    const x = T.X[i] - Math.cos(th) * u, z = T.Z[i] + Math.sin(th) * u;
    if (!nearest(T, x, z, 200, _q)) return null;
    if (Math.abs(_q.s - s) > maxSdiff && _q.d < 30) return null; // belongs to another section
    const tw = T.W[Math.round(_q.s)] * 0.5;
    if (_q.d < tw + minD) return null;
    return { x, z, y: heightAt(x, z), s: _q.s, u: _q.u, d: _q.d, tw, ch: Math.min(nCh - 1, Math.floor(_q.s / CH)) };
  };
  const clearZone = s => s < 20 || s > T.N - 30; // start / finish plazas keep their own dressing
  const nearCP = s => T.cps.some(c => Math.abs(c - s) < 10) || Math.abs(T.finish - s) < 30;
  const obst = (p, r, kind) => { if (p.d < p.tw + 8) P.obstacles.push({ s: p.s, u: p.u, r, kind }); };
  const tw0 = bio.width * 0.5;

  // ---- trees / cacti ----
  const treeStep = (biomeId === 'desert' ? 6 : biomeId === 'village' ? 4.5 : 2.0) * (low ? 2.5 : 1) * (T.road && biomeId !== 'desert' ? 1.7 : 1);
  const bands = biomeId === 'desert' ? [[3, 10, 0.18], [10, 40, 0.3], [40, 90, 0.2]] :
    biomeId === 'village' ? [[9, 22, 0.25], [22, 60, 0.35]] :
    [[3.2, 8, 0.42], [8, 20, 0.55], [20, 45, 0.5], [45, 85, biomeId === 'autumn' ? 0.25 : 0.32]];
  for (let s = 0; s < T.N; s += treeStep) for (const side of [-1, 1]) for (const [a, b, pr] of bands) {
    if (R() > pr * (low ? 0.48 : 1)) continue;
    if (clearZone(s) && a < 6) continue;
    const u = side * (tw0 + rr(a, b));
    const p = at(s + rr(-1, 1), u, a - 0.3); if (!p) continue;
    const v = Math.floor(R() * 3); const sc = rr(0.75, 1.25) * (a < 6 ? 0.9 : 1);
    p.v = v; p.sc = sc; p.rot = R() * 6.283; p.tint = R();
    if (biomeId === 'autumn' && R() < 0.18) { P.pines.push(p); addOccluder(p.x, p.z, 2.4 * sc, 0.4); obst(p, 0.4, 'tree'); continue; }
    if (biomeId === 'village' && R() < 0.45) { P.cypress.push(p); addOccluder(p.x, p.z, 1.2 * sc, 0.3); obst(p, 0.35, 'tree'); continue; }
    P.trees.push(p);
    addOccluder(p.x, p.z, (biomeId === 'desert' ? 1.0 : biomeId === 'village' ? 2.0 : 2.6) * sc, biomeId === 'desert' ? 0.25 : 0.45);
    obst(p, biomeId === 'desert' ? 0.45 : 0.42, biomeId === 'desert' ? 'cactus' : 'tree');
  }
  // ---- houses (village) ----
  if (bio.houses) {
    for (const side of [-1, 1]) for (const row of [0, 1, 2]) {
      let s = 22 + R() * 6;
      while (s < T.N - 40) {
        const w = rr(4, 8.5), dep = rr(4, 7), gap = row === 0 ? rr(0.3, 3.5) : rr(1, 6);
        if (row === 0 && R() < 0.12) { s += rr(6, 14); continue; } // open terrace / alley
        const off = row === 0 ? rr(1.0, 1.8) : row === 1 ? rr(8.5, 11) : rr(16, 21);
        const sc = s + w / 2; const u = side * (tw0 + off + dep / 2);
        const p = at(sc, u, off + dep / 2 - 0.4, 12);
        if (p && !nearCP(sc)) {
          const i = Math.round(sc);
          const hgt = (row === 0 ? rr(3.2, 6.5) : rr(4, 9)) + (row > 0 ? row * 1.5 : 0);
          P.houses.push({ ...p, w, dep, hgt, th: T.TH[i], dome: R() < (row === 0 ? 0.12 : 0.22), side, row, vrow: Math.floor(R() * 2) });
          addOccluder(p.x, p.z, Math.max(w, dep) * 0.6, 0.35);
          if (R() < 0.35) P.boug.push({ ...at(sc, side * (tw0 + off - 0.2), 0) || p, sc: rr(0.8, 1.3), rot: R() * 6 });
        }
        s += w + gap;
      }
    }
  }
  // ---- rocks ----
  const rockStep = (biomeId === 'desert' ? 3 : 5) * (low ? 2 : 1);
  for (let s = 8; s < T.N; s += rockStep) for (const side of [-1, 1]) {
    if (R() > (biomeId === 'village' ? 0.15 : 0.55) * (low ? 0.5 : 1)) continue;
    const near = R() < 0.6; const dd = near ? rr(0.6, 4) : rr(4, 50);
    const p = at(s + rr(-2, 2), side * (tw0 + dd), dd - 0.2); if (!p) continue;
    p.v = Math.floor(R() * 3); p.sc = near ? rr(0.18, 0.5) : rr(0.5, biomeId === 'desert' ? 3.2 : 2.0) * (R() < 0.15 ? 1.8 : 1); p.rot = R() * 6.28; p.sink = 0.25;
    P.rocks.push(p); if (p.sc > 0.7) { addOccluder(p.x, p.z, p.sc * 1.3, 0.35); obst(p, p.sc * 0.85, 'rock'); }
  }
  // rock-garden obstacles on the trail
  for (const f of T.feats) if (f.type === 'rocks') for (const r of f.rocks) {
    const i = Math.round(r.s), th = T.TH[i]; const x = T.X[i] - Math.cos(th) * r.u, z = T.Z[i] + Math.sin(th) * r.u;
    const p = { x, z, y: heightAt(x, z), s: r.s, u: r.u, v: Math.floor(R() * 3), sc: r.r, rot: R() * 6, sink: 0.3, ch: Math.floor(r.s / CH) };
    P.rocks.push(p); P.obstacles.push({ s: r.s, u: r.u, r: r.r * 0.9, kind: 'rock' });
    for (let k = 0; k < 4; k++) { const q = at(r.s + rr(-3, 3), rr(-tw0 + 0.3, tw0 - 0.3), -tw0 - 1); if (q) { q.v = k % 3; q.sc = rr(0.08, 0.16); q.rot = R() * 6; q.sink = 0.3; P.rocks.push(q); } }
  }
  // ---- grass tufts / bushes ----
  const gStep = (biomeId === 'desert' ? 1.4 : 0.42) * (low ? 3.5 : 1) * (T.road ? 2 : 1);
  for (let s = 2; s < T.N; s += gStep) for (const side of [-1, 1]) {
    if (R() > (low ? 0.55 : 0.85)) continue;
    const dd = -0.35 + Math.pow(R(), 1.8) * (biomeId === 'village' ? 3 : 11);
    if (bio.houses && dd > 0.2 && dd < 1) continue;
    const p = at(s + rr(-0.3, 0.3), side * (tw0 + dd), dd - 0.05); if (!p) continue;
    p.sc = rr(0.6, 1.25) * (dd < 0.5 ? 0.75 : 1); p.rot = R() * 6.28; P.grass.push(p);
  }
  for (let s = 6; s < T.N; s += low ? 18 : 7) for (const side of [-1, 1]) {
    if (R() > 0.5) continue;
    const dd = rr(1.2, 14); const p = at(s + rr(-3, 3), side * (tw0 + dd), dd - 0.2); if (!p) continue;
    p.sc = rr(0.7, 1.5); p.rot = R() * 6.28; p.tint = R(); P.bushes.push(p);
  }
  // per-chunk bucketing
  for (const k of ['trees', 'grass', 'rocks', 'bushes', 'cypress', 'boug', 'houses', 'pines']) P[k].forEach(p => { if (p.ch === undefined) p.ch = Math.min(nCh - 1, Math.max(0, Math.floor(p.s / CH))); });
  P.obstacles.sort((a, b) => a.s - b.s);
  return P;
}

/** stretches fenced with tape, shared by the drawing and the race rules */
export function planTape(T, bio, seed) {
  const R = mulberry(seed * 13 + 9), rr = (a, b) => a + (b - a) * R(), runs = []; if (bio.houses) return runs;
  let s = 18;
  while (s < T.N - 20) {
    const len = rr(40, 110);
    const curvy = Math.abs(lerpArr(T.K, s + len / 2)) > 1 / 60 || T.feats.some(f => f.s0 > s && f.s0 < s + len && f.type !== 'roots');
    if (curvy || R() < 0.45) runs.push([s, Math.min(T.N - 20, s + len)]);
    s += len + rr(10, 50);
  }
  return runs;
}

// ------------------------------------------------------------------ instancing helpers
function inst(scene, geo, mat, items, mk, opts = {}) {
  if (!items.length || !geo) return null;
  const m = new THREE.InstancedMesh(geo, mat, items.length);
  items.forEach((p, k) => { mk(p, _m); m.setMatrixAt(k, _m); if (opts.color) { opts.color(p, _c); m.setColorAt(k, _c); } });
  m.castShadow = opts.shadow !== false; m.receiveShadow = opts.receive !== false;
  m.computeBoundingSphere(); m.matrixAutoUpdate = false; m.userData.small = !!opts.small; if (opts.lod) m.userData.lod = opts.lod;   // { c, min, max }: shown while the lens is between these distances from c
  scene.add(m); return m;
}
const place = (p, sc, rot, sink = 0, m = _m) => { _p.set(p.x, p.y - sink, p.z); _qq.setFromEuler(_e.set(0, rot, 0)); _s.set(sc, sc, sc); return m.compose(_p, _qq, _s); };

export function buildScenery(scene, T, bio, biomeId, S, P, seed) {
  const R = mulberry(seed * 7 + 3), rr = (a, b) => a + (b - a) * R();
  const nCh = Math.ceil(T.N / CH); const out = { meshes: [], spectators: [], arches: [] };
  const by = (arr, c) => arr.filter(p => p.ch === c);
  const tintAutumn = ['#d9823c', '#b9502c', '#e0aa48', '#c06a30', '#d8933c', '#a8a04a', '#dcb95a', '#8f9a4c'];
  const colTree = biomeId === 'autumn' ? (p, col) => { const k = p.tint * 97; col.set(tintAutumn[Math.floor(k) % tintAutumn.length]).offsetHSL(((k * 7) % 1 - 0.5) * 0.03, 0, ((k * 13) % 1 - 0.5) * 0.08); } : (p, col) => col.setRGB(0.84 + p.tint * 0.3, 0.86 + ((p.tint * 7) % 1) * 0.24, 0.84 + p.tint * 0.2);
  const SWAP = 125;   // metres from the middle of a stretch where its detailed trees give way to their pictures
  for (let c = 0; c < nCh; c++) {
    const i = Math.min(T.N - 1, Math.round((c + 0.5) * CH)), mid = new THREE.Vector3(T.X[i], T.Y[i], T.Z[i]), near = { c: mid, min: 0, max: SWAP }, far = { c: mid, min: SWAP, max: 1e9 };
    const grow = (p) => place(p, p.sc, p.rot, 0.15), all = by(P.trees, c), pines = by(P.pines, c), cyp = by(P.cypress, c);
    if (!S.far) { for (let k = 0; k < 2; k++) { const v = (c + k) % 2, l = all.filter((p) => p.v % 2 === k), by2 = l.filter((p) => p.d < 45); out.meshes.push(inst(scene, S.trees[v].trunk, S.cactusMat, by2, grow, { lod: near }), inst(scene, S.slim[v].trunk, S.cactusMat, by2, grow, { lod: far, shadow: false }), inst(scene, S.slim[v].trunk, S.cactusMat, l.filter((p) => p.d >= 45), grow, { shadow: false })); } }
    else {
      // detailed trees stand by the road and cast shadows; behind them, and wherever the road is still far off, stand pictures of the same trees
      const close = (p) => p.d < p.tw + 11, kind = (k) => (c + k) % S.trees.length, shots = [[], []], pic = (box, list, opts = {}) => { for (const p of list) shots[opts.lod ? 1 : 0].push({ p, box, color: opts.color || colTree }); }, sun = (p, col) => col.setScalar(0.85 + p.tint * 0.3);
      for (let k = 0; k < 2; k++) {
        const list = all.filter((p) => p.v % 2 === k), by2 = list.filter(close), tg = S.trees[kind(k)], tm = biomeId === 'autumn' && kind(k) === 1 ? S.birchMat : S.trunkMat;
        out.meshes.push(inst(scene, tg.trunk, tm, by2, grow, { lod: near }), inst(scene, tg.cards, S.cardMat, by2, grow, { lod: near, color: colTree })); pic(S.far[kind(k)], by2, { lod: far });
      }
      pic(S.far[kind(0)], all.filter((p) => !close(p) && p.v % 2 === 0)); pic(S.far[kind(1)], all.filter((p) => !close(p) && p.v % 2 === 1));
      if (S.pines) { const l = pines.filter(close); out.meshes.push(inst(scene, S.pines[0].trunk, S.trunkMat, l, grow, { lod: near }), inst(scene, S.pines[0].cards, S.pineCard, l, grow, { lod: near })); pic(S.far[S.farPine], l, { lod: far, color: sun }); pic(S.far[S.farPine], pines.filter((p) => !close(p)), { color: sun }); }
      if (S.cypress) { const v = c % 2, l = cyp.filter((p) => p.d < p.tw + 16); out.meshes.push(inst(scene, S.cypress[v].trunk, S.trunkMat, l, grow, { lod: near }), inst(scene, S.cypress[v].cards, S.cypMat, l, grow, { lod: near })); pic(S.far[S.farCyp + v], l, { lod: far, color: sun }); pic(S.far[S.farCyp + v], cyp.filter((p) => p.d >= p.tw + 16), { color: sun }); }
      shots.forEach((l, k) => { if (l.length) out.meshes.push(inst(scene, boardGeo(l.map((q) => q.box)), S.farMat, l, (q, m) => grow(q.p, m), { shadow: false, receive: false, color: (q, col) => q.color(q.p, col), lod: k ? far : undefined })); });
    }
    if (S.bougMat) out.meshes.push(inst(scene, S.bush.cards, S.bougMat, by(P.boug, c), p => place(p, p.sc * 1.3, p.rot, 0.1)));
    out.meshes.push(inst(scene, S.bush.cards, S.bushMat, by(P.bushes, c), p => place(p, p.sc, p.rot, 0.1), { small: true,
      color: (p, col) => biomeId === 'desert' ? col.set(p.tint > 0.5 ? '#e6d8b0' : '#cfcaa0') : biomeId === 'autumn' ? col.set(p.tint > 0.5 ? '#e0b070' : '#c0b070') : col.setScalar(0.85 + p.tint * 0.3) }));
    const lie = (p) => { place(p, 1, p.rot, p.sink * p.sc); _s.set(p.sc * 1.2, p.sc, p.sc); return _m.compose(_p, _qq, _s); }, big = by(P.rocks, c).filter((p) => p.sc > 0.55), lit = by(P.rocks, c).filter((p) => p.sc <= 0.55);
    out.meshes.push(inst(scene, S.rocks[c % 3], S.rockMat, big, lie, { lod: near }), inst(scene, S.pebbles[c % 3], S.rockMat, big, lie, { lod: far, shadow: false }), inst(scene, S.pebbles[(c + 1) % 3], S.rockMat, lit, lie, { small: true, shadow: false }));
    out.meshes.push(inst(scene, S.grass, S.grassMat, by(P.grass, c), p => place(p, p.sc, p.rot, 0.04), { shadow: false, small: true, color: (p, col) => col.setScalar(0.8 + (p.rot % 1) * 0.35) }));
  }
  out.meshes = out.meshes.filter(Boolean);
  buildProps(scene, T, bio, biomeId, P, R, out, seed);
  return out;
}

// ------------------------------------------------------------------ props (merged per chunk per material)
function buildProps(scene, T, bio, biomeId, P, R, out, seed) {
  const rr = (a, b) => a + (b - a) * R();
  const hi = VIEW.quality !== 'low', M = (p, map, k = 1) => { const m = new THREE.MeshStandardMaterial(p); if (hi && map) { m.normalMap = map(); m.normalScale.set(k, k); } return m; };
  const mats = {
    wood: M({ map: woodTexture(), roughness: 0.82 }, woodMap, 0.9),
    post: M({ color: '#f4f1ea', roughness: 0.6, vertexColors: true }),
    tape: M({ map: tapeTexture(), roughness: 0.6, side: THREE.DoubleSide }),
    bark: M({ map: barkTexture('pine'), roughness: 0.95 }),
    stone: M({ map: rockTexture(bio, biomeId), roughness: 0.9, color: biomeId === 'village' ? '#ffffff' : '#dddddd' }, () => rockMap(bio, biomeId)),
    plaster: M({ map: houseTexture(), roughness: 0.9 }, houseMap, 1.1),
    dome: M({ color: '#2f5f9e', roughness: 0.55 }, plasterMap, 0.6),
    white: M({ color: '#f4efe4', map: plasterTexture(), roughness: 0.92 }, plasterMap, 1),
    water: M({ color: '#3a7a8a', roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.85 }),
    arch: M({ color: '#d9481c', roughness: 0.5 }), arch2: M({ color: '#2a62b4', roughness: 0.5 }),
    metal: M({ color: '#a9adb2', roughness: 0.42, metalness: 0.85 }),
    cloth: M({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide }),
  };
  VIEW.shiny = [mats.metal, mats.water];   // these mirror the sky once it exists (render.js)
  const nCh = Math.ceil(T.N / CH);
  const G = Array.from({ length: nCh }, () => ({}));
  const add = (s, key, g) => { const c = clamp(Math.floor(s / CH), 0, nCh - 1); (G[c][key] || (G[c][key] = [])).push(g); };
  const fr = (s, u, y = null) => { // world point on track frame
    const i = clamp(Math.floor(s), 0, T.N - 2), f = s - i; const th = T.TH[i] + (T.TH[i + 1] - T.TH[i]) * f;
    const x = T.X[i] + (T.X[i + 1] - T.X[i]) * f - Math.cos(th) * u, z = T.Z[i] + (T.Z[i + 1] - T.Z[i]) * f + Math.sin(th) * u;
    return new THREE.Vector3(x, y ?? (trackY(T, s) + lerpArr(T.BANK, s) * u), z);
  };
  const box = (w, h, d, pos, th, key, s, rx = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); g.rotateY(th); g.translate(pos.x, pos.y, pos.z); add(s, key, g); return g; };
  const cyl = (r, h, pos, key, s, seg = 6) => { const g = new THREE.CylinderGeometry(r, r, h, seg); g.translate(pos.x, pos.y + h / 2, pos.z); add(s, key, g); return g; };
  const thAt = s => lerpArr(T.TH, s);

  // ---- tape lines with posts (not in village: there are walls) ----
  const tapeRuns = planTape(T, bio, seed);
  if (bio.houses) {
    // low white walls along both edges
    for (let s = 20; s < T.N - 20; s += 2) for (const side of [-1, 1]) {
      const i = Math.round(s); const tw = T.W[i] * 0.5 + 0.25; const a = fr(s, side * tw), b = fr(s + 2, side * tw);
      const ya = heightAt(a.x, a.z), yb = heightAt(b.x, b.z); const mid = a.clone().add(b).multiplyScalar(0.5); mid.y = Math.min(ya, yb) + 0.25;
      const len = a.distanceTo(b) + 0.05, tall = 0.95 + Math.abs(ya - yb), ry = Math.atan2(b.x - a.x, b.z - a.z), g = new THREE.BoxGeometry(0.32, tall, len), uv = g.attributes.uv; for (let k = 0; k < 8; k++) uv.setX(k, (uv.getX(k) * (k < 4 ? -1 : 1) + s / 2 * 1) * 0.5); g.rotateY(ry); g.translate(mid.x, mid.y, mid.z); add(s, 'white', g);
      const cap = new THREE.BoxGeometry(0.42, 0.07, len); cap.rotateY(ry); cap.translate(mid.x, mid.y + tall / 2 + 0.03, mid.z); add(s, 'white', cap);
    }
  }
  out.tapeRuns = tapeRuns;
  if (T.road && !bio.houses) {   // reflector posts on both sides and power poles further out: what flies past is what makes speed visible
    const tint = (g, f) => { const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const c = f(g.attributes.position.getY(i)); a[i * 3] = c[0]; a[i * 3 + 1] = c[1]; a[i * 3 + 2] = c[2]; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
    for (let s = 24; s < T.N - 24; s += 16) for (const side of [-1, 1]) {
      const p = fr(s, side * (T.W[s] / 2 + 0.75)), y = heightAt(p.x, p.z), th = thAt(s), at = (g) => { g.rotateY(th); g.translate(p.x, y, p.z); return g; };
      add(s, 'post', at(tint(new THREE.BoxGeometry(0.13, 1, 0.07).translate(0, 0.45, 0), () => [0.96, 0.96, 0.94]))); add(s, 'post', at(tint(new THREE.BoxGeometry(0.135, 0.2, 0.08).translate(0, 0.78, 0), () => (side > 0 ? [0.95, 0.12, 0.06] : [1, 0.72, 0.1]))));
    }
    for (let s = 40, k = 0; s < T.N - 40; s += 46, k++) {
      if (T.cps.some((c) => Math.abs(c - s) < 14)) continue; const side = Math.floor(k / 9) % 2 ? 1 : -1, p = fr(s, side * (T.W[s] / 2 + 3.4)), y = heightAt(p.x, p.z), th = thAt(s), at = (g) => { g.rotateY(th); g.translate(p.x, y - 0.4, p.z); return g; }, wood = () => [0.42, 0.29, 0.19];
      add(s, 'post', at(tint(new THREE.CylinderGeometry(0.11, 0.16, 8.4, 7).translate(0, 4.2, 0), wood))); add(s, 'post', at(tint(new THREE.BoxGeometry(2.4, 0.14, 0.14).translate(0, 7.7, 0), wood)));
      for (const x of [-1, 1]) add(s, 'post', at(tint(new THREE.CylinderGeometry(0.05, 0.07, 0.22, 6).translate(x, 7.88, 0), () => [0.75, 0.9, 0.92])));
    }
  }
  const flagItems = [];
  for (const [s0, s1] of tapeRuns) for (const side of [-1, 1]) {
    const pts = []; for (let s = s0; s <= s1; s += 3.5) { const i = Math.round(s); const u = side * (T.W[i] * 0.5 + 1.35); const p = fr(s, u); p.y = heightAt(p.x, p.z); pts.push({ p, s }); }
    for (let k = 0; k < pts.length; k++) {
      const { p, s } = pts[k];
      const g = new THREE.CylinderGeometry(0.035, 0.04, 1.1, 5); g.translate(p.x, p.y + 0.5, p.z);
      const n = g.attributes.position.count, col = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const yy = g.attributes.position.getY(i) - p.y; const red = Math.floor(yy / 0.25) % 2 === 1; col[i * 3] = 1; col[i * 3 + 1] = red ? 0.35 : 1; col[i * 3 + 2] = red ? 0.15 : 1; }
      g.setAttribute('color', new THREE.BufferAttribute(col, 3)); add(s, 'post', g);
      if (k % 5 === 2) flagItems.push({ p, s, th: thAt(s), side });
      if (k < pts.length - 1) {
        const q = pts[k + 1].p; const segs = 6; const pos = [], uv = [], idx = [];
        for (let j = 0; j <= segs; j++) { const t = j / segs; const x = p.x + (q.x - p.x) * t, z = p.z + (q.z - p.z) * t, y = p.y + (q.y - p.y) * t + 0.92 - Math.sin(t * Math.PI) * 0.09;
          pos.push(x, y + 0.04, z, x, y - 0.04, z); uv.push(t * 3.5, 1, t * 3.5, 0); if (j < segs) { const a = j * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
        const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); tg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); tg.setIndex(idx); tg.computeVertexNormals();
        add(s, 'tape', tg);
      }
    }
  }
  // ---- features ----
  for (const f of T.feats) {
    if (f.type === 'kicker') {
      const nz = 8, half = f.half; const pos = [], uv = [], idx = [];
      const top = (q, x) => { const s = f.s0 + q * f.len; const p = fr(s, f.u0 + x); p.y = trackY(T, s) + lerpArr(T.BANK, s) * (f.u0 + x) + f.H * Math.pow(q, 1.45) + 0.03; return p; };
      for (let j = 0; j <= nz; j++) { const q = j / nz; for (const x of [-half, half]) { const p = top(q, x); pos.push(p.x, p.y, p.z); uv.push(x > 0 ? 1 : 0, q * 4); } }
      for (let j = 0; j < nz; j++) { const a = j * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
      const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); dg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); dg.setIndex(idx); dg.computeVertexNormals();
      add(f.s0, 'wood', dg);
      // side skirts + lip face
      for (const x of [-half, half]) {
        const sp = [], su = [], si = [];
        for (let j = 0; j <= nz; j++) { const q = j / nz; const p = top(q, x); const g0 = p.y - f.H * Math.pow(q, 1.45) - 0.25; sp.push(p.x, p.y, p.z, p.x, g0, p.z); su.push(q, 1, q, 0); if (j < nz) { const a = j * 2; if (x < 0) si.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); else si.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
        const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); sg.setAttribute('uv', new THREE.Float32BufferAttribute(su, 2)); sg.setIndex(si); sg.computeVertexNormals(); add(f.s0, 'wood', sg);
      }
      const lp = fr(f.s1, f.u0); lp.y = trackY(T, f.s1) + f.H / 2 - 0.1;
      box(half * 2, f.H + 0.2, 0.08, lp, thAt(f.s1), 'wood', f.s1);
      for (const x of [-half + 0.08, half - 0.08]) { const pp = fr(f.s1 - 0.1, f.u0 + x); pp.y = trackY(T, f.s1) - 0.2; cyl(0.06, f.H + 0.25, pp, 'wood', f.s1, 5); }
    } else if (f.type === 'bridge') {
      const [d0, d1] = f.deck; const g0 = T.GOFF[d0 - 1] || 0, g1 = T.GOFF[Math.min(T.N - 1, d1 + 1)];
      const deckY = s => T.Y[Math.floor(s)] + (T.Y[Math.min(T.N - 1, Math.floor(s) + 1)] - T.Y[Math.floor(s)]) * (s % 1) + g0 + (g1 - g0) * (s - d0) / (d1 - d0);
      for (let s = d0; s < d1; s += 0.32) { const i = Math.round(s); const tw = T.W[i] * 0.5 + 0.35; const p = fr(s, 0); p.y = deckY(s) - 0.04; box(tw * 2, 0.07, 0.27, p, thAt(s), 'wood', s); }
      for (const side of [-1, 1]) {
        for (let s = d0; s <= d1; s += 2.2) {
          const i = Math.round(s); const u = side * (T.W[i] * 0.5 + 0.3); const p = fr(s, u); const y = deckY(s);
          const ground = heightAt(p.x, p.z); p.y = ground - 0.3; cyl(0.11, y - ground + 1.35, p, 'wood', s, 6);
        }
        // stringer + rail
        for (let s = d0; s < d1; s += 2) {
          const i = Math.round(s); const u = side * (T.W[i] * 0.5 + 0.3); const a = fr(s, u), b = fr(Math.min(d1, s + 2), u);
          a.y = deckY(s); b.y = deckY(Math.min(d1, s + 2)); const m = a.clone().add(b).multiplyScalar(0.5); const len = a.distanceTo(b);
          const th = Math.atan2(b.x - a.x, b.z - a.z), pitch = -Math.atan2(b.y - a.y, Math.hypot(b.x - a.x, b.z - a.z));
          for (const [hy, sz] of [[-0.2, [0.16, 0.3]], [1.0, [0.1, 0.12]], [0.55, [0.06, 0.08]]]) {
            const g = new THREE.BoxGeometry(sz[0], sz[1], len + 0.05); g.rotateX(pitch); g.rotateY(th); g.translate(m.x, m.y + hy, m.z); add(s, 'wood', g);
          }
        }
      }
      // creek water across the dip
      const sm = (d0 + d1) / 2; const p = fr(sm, 0); const bottom = heightAt(p.x, p.z);
      const wg = new THREE.PlaneGeometry(T.W[Math.round(sm)] + 13, Math.max(6, (d1 - d0) * 0.62)); wg.rotateX(-Math.PI / 2); wg.rotateY(thAt(sm)); wg.translate(p.x, bottom + 0.35, p.z); add(sm, 'water', wg);
      // stones along creek
    } else if (f.type === 'stairs') {
      const n = f.steps; const L = f.s1 - f.s0;
      for (let k = 0; k < n; k++) {
        const s = f.s0 + (k + 0.5) * L / n; const i = Math.round(s); const tw = T.W[i] * 0.5;
        const yTop = T.Y[Math.floor(f.s0)] + (T.Y[Math.floor(f.s1)] - T.Y[Math.floor(f.s0)]) * (k + 0.5) / n + (T.GOFF[Math.floor(f.s0)] - f.D * (k / n)) ;
        const p = fr(s, 0); p.y = yTop - 0.35; box(tw * 2 + 0.2, 0.7, L / n + 0.02, p, thAt(s), 'stone', s);
        const ed = fr(s, 0); ed.y = yTop + 0.005; box(tw * 2 + 0.2, 0.02, 0.06, fr(s - L / n / 2 + 0.03, 0, yTop + 0.01), thAt(s), 'white', s);
      }
    } else if (f.type === 'roots') {
      for (const b of f.bars) {
        const i = Math.round(b.s); const tw = T.W[i] * 0.5 + 0.8; const pts = [];
        for (let k = 0; k <= 8; k++) { const u = -tw + 2 * tw * k / 8; const s = b.s + u * Math.tan(b.a) * 0.4; const p = fr(s, u); p.y = heightAt(p.x, p.z) + 0.02 + Math.sin(k * 1.7 + b.s) * 0.03; pts.push(p); }
        const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.06 + R() * 0.05, 5); add(b.s, 'bark', g);
      }
    } else if (f.type === 'table' || f.type === 'gap' || f.type === 'drop') {
      // timber lip edging on jump faces
      const s = f.lip; const i = Math.round(s); const tw = T.W[i] * 0.5;
      const p = fr(s - 0.15, 0); p.y = trackY(T, s - 0.15) - 0.05; box(tw * 1.6, 0.14, 0.18, p, thAt(s), 'wood', s);
    }
  }
  // ---- arches: start, checkpoints, finish ----
  // a steel lattice over the road with printed cloth on both faces, each reading the right way round
  const beam = (a, b, r, s, seg = 5) => { const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r, r, d.length(), seg, 1, true); g.applyQuaternion(_qq.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); add(s, 'metal', g); };
  const arch = (s, text, key, bannerBg) => {
    const i = Math.round(s), tw = T.W[i] * 0.5 + 1.15, th = thAt(s), c = fr(s, 0), y0 = trackY(T, s), along = new THREE.Vector3(Math.sin(th), 0, Math.cos(th)), q = 0.3, hi0 = 4.55, hi1 = 5.45;
    const at = (u, z, y) => fr(s, u, 0).addScaledVector(along, z).setY(y), foot = (u) => heightAt(at(u, 0, 0).x, at(u, 0, 0).z) - 0.2;
    for (const e of [-1, 1]) { const g = foot(e * tw); for (const du of [-q, q]) for (const z of [-q, q]) beam(at(e * tw + du, z, g), at(e * tw + du, z, y0 + hi1), 0.045, s); for (let k = 0, y = g + 0.3; y < y0 + hi1 - 0.7; y += 0.78, k++) { const f = k % 2 ? 1 : -1; for (const z of [-q, q]) beam(at(e * tw - q * f, z, y), at(e * tw + q * f, z, y + 0.78), 0.02, s, 4); for (const du of [-q, q]) beam(at(e * tw + du, -q * f, y), at(e * tw + du, q * f, y + 0.78), 0.02, s, 4); } const pad = fr(s, e * tw, g + 0.2); box(1.05, 0.34, 1.05, pad, th, key, s); }
    for (const y of [hi0, hi1]) for (const z of [-q, q]) beam(at(-tw, z, y0 + y), at(tw, z, y0 + y), 0.045, s); const n = Math.round(tw * 2 / 0.95); for (let k = 0; k < n; k++) { const u0 = -tw + k * 2 * tw / n, u1 = u0 + 2 * tw / n, f = k % 2; beam(at(u0, 0, y0 + (f ? hi0 : hi1)), at(u1, 0, y0 + (f ? hi1 : hi0)), 0.022, s, 4); }
    const bm = new THREE.MeshStandardMaterial({ map: bannerTexture(text, bannerBg, '#ffffff', 1024, 128), roughness: 0.75 }), sheets = [];
    for (const f of [0, 1]) { const g = new THREE.PlaneGeometry(tw * 1.72, 1.12, 10, 1), p = g.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, 0.02 * Math.sin(p.getX(k) * 2.1 + f) * (p.getY(k) > 0 ? 0.3 : 1)); g.translate(0, 0, q + 0.06); g.rotateY(th + (f ? 0 : Math.PI)); g.translate(c.x, y0 + (hi0 + hi1) / 2, c.z); sheets.push(g); }
    const bmesh = new THREE.Mesh(mergeGeometries(sheets), bm); bmesh.castShadow = true; bmesh.receiveShadow = true; scene.add(bmesh); out.meshes.push(bmesh);
    out.arches.push({ s, text });
  };
  arch(T.start + 2, 'START', 'arch', '#1f6fe0');
  T.cps.forEach((s, k) => arch(s, 'CHECKPOINT ' + (k + 1), k % 2 ? 'arch' : 'arch2', k % 2 ? '#ff5a1a' : '#1f6fe0'));
  arch(T.finish, 'FINISH', 'arch', '#e8203a');
  // Two painted start stripes keep the dirt ribbon visible and give racers a clear grid.
  for (const [s, key] of [[T.start - 4, 'white'], [T.start - 1.2, 'arch2']]) {
    const p = fr(s, 0); p.y = trackY(T, s) + 0.035;
    box(T.W[Math.round(s)] + 0.4, 0.025, 0.12, p, thAt(s), key, s);
  }
  const bannerMat = fenceMat = new THREE.MeshStandardMaterial({ map: bannerTexture(...fenceText, 1024, 128), roughness: 0.7 });
  const banners = [];
  const fence = (s0, s1, side) => {
    for (let s = s0; s < s1; s += 3) {
      const i = Math.round(s); const u = side * (T.W[i] * 0.5 + 1.7); const a = fr(s, u), b = fr(s + 3, u); a.y = heightAt(a.x, a.z); b.y = heightAt(b.x, b.z);
      const m = a.clone().add(b).multiplyScalar(0.5); const g = new THREE.PlaneGeometry(a.distanceTo(b), 0.8); const back = g.clone(), turn = Math.atan2(b.x - a.x, b.z - a.z) + Math.PI / 2; g.rotateY(turn); back.rotateY(turn + Math.PI); for (const q of [g, back]) { q.translate(m.x, m.y + 0.62, m.z); banners.push(q); }   // the name reads the right way round from both sides
      const pp = a.clone(); pp.y -= 0.1; cyl(0.04, 1.15, pp, 'metal', s, 5);
    }
  };
  for (const side of [-1, 1]) { fence(T.finish - 50, T.finish + 12, side); fence(4, T.start + 14, side); T.cps.forEach(c => fence(c - 12, c + 6, side)); }
  if (banners.length) { const bm = new THREE.Mesh(mergeGeometries(banners), bannerMat); bm.receiveShadow = true; scene.add(bm); out.meshes.push(bm); }

  // ---- houses (village) ----
  for (const h of P.houses) {
    const th = h.th; const base = h.y - 2.2; const H = h.hgt + 2.2;
    const g = new THREE.BoxGeometry(h.w, H, h.dep);
    // world-scaled uvs: 1 tile = 3 m; pick facade row variant
    const uv = g.attributes.uv, pos = g.attributes.position, nor = g.attributes.normal;
    for (let k = 0; k < uv.count; k++) {
      const x = pos.getX(k), y = pos.getY(k), z = pos.getZ(k), ny = Math.abs(nor.getY(k));
      if (ny > 0.5) uv.setXY(k, 0.02, 0.98); // plain roof plaster
      else { const horiz = Math.abs(nor.getX(k)) > 0.5 ? z : x; uv.setXY(k, (horiz + 50) / 3 * 0.5, ((y + H / 2 - 2.2) / 3) * 0.5 + h.vrow * 0.5); }
    }
    g.rotateY(th); g.translate(h.x, base + H / 2, h.z); add(h.s, 'plaster', g);
    // things that stand out of the wall facing the road: awnings, a balcony, ledges that throw a shadow
    const o = (gg, lx, ly, lz, key) => { gg.translate(lx, ly, lz); gg.rotateY(th); gg.translate(h.x, h.y, h.z); add(h.s, key, gg); return gg; };
    if (h.row === 0) {
      const fx = h.side * h.w / 2, sg = Math.sign(fx), z0 = (R() - 0.5) * Math.max(0, h.dep - 2.6), q = R();
      if (q < 0.42) { const cl = [['#b8452e', '#efe6d6'], ['#2f5f9e', '#efe9dc'], ['#8a8f4a', '#efe6d6']][Math.floor(R() * 3)].map((c) => new THREE.Color(c)); for (let k = 0; k < 8; k++) { const gg = new THREE.PlaneGeometry(1.15, 0.27); gg.rotateX(-Math.PI / 2); gg.rotateZ(-sg * 0.5); const n = gg.attributes.position.count, col = new Float32Array(n * 3); for (let j = 0; j < n; j++) cl[k % 2].toArray(col, j * 3); gg.setAttribute('color', new THREE.BufferAttribute(col, 3)); o(gg, fx + sg * 0.5, 2.55, z0 - 0.95 + k * 0.27, 'cloth'); const v = new THREE.PlaneGeometry(0.27, 0.2); v.rotateY(Math.PI / 2); v.setAttribute('color', gg.attributes.color.clone()); o(v, fx + sg * 1.01, 2.17, z0 - 0.95 + k * 0.27, 'cloth'); } for (const e of [-1.07, 1.19]) { const r = new THREE.CylinderGeometry(0.018, 0.018, 1.05, 4); r.rotateZ(Math.PI / 2); o(r, fx + sg * 0.5, 2.27, z0 + e, 'metal'); } }
      else if (q < 0.66 && h.hgt > 5) { o(new THREE.BoxGeometry(0.95, 0.14, 2.3), fx + sg * 0.47, 2.95, z0, 'white'); for (let k = 0; k <= 10; k++) o(new THREE.BoxGeometry(0.03, 0.9, 0.03), fx + sg * 0.9, 3.45, z0 - 1.1 + k * 0.22, 'metal'); o(new THREE.BoxGeometry(0.06, 0.05, 2.26), fx + sg * 0.9, 3.92, z0, 'metal'); }
      o(new THREE.BoxGeometry(0.22, 0.16, h.dep + 0.1), fx + sg * 0.05, 2.98, 0, 'white');
    }
    // parapet
    const pg = new THREE.BoxGeometry(h.w + 0.2, 0.3, h.dep + 0.2); pg.rotateY(th); pg.translate(h.x, base + H + 0.15, h.z); add(h.s, 'white', pg);
    if (h.dome) { const dg = new THREE.SphereGeometry(Math.min(h.w, h.dep) * 0.36, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2); dg.translate(h.x, base + H + 0.3, h.z); add(h.s, 'dome', dg);
      const cg = new THREE.CylinderGeometry(0.05, 0.05, 0.9, 4); cg.translate(h.x, base + H + 0.3 + Math.min(h.w, h.dep) * 0.36 + 0.4, h.z); add(h.s, 'white', cg); }
    else if (R() < 0.4) { const cg = new THREE.BoxGeometry(0.6, 1.0, 0.6); cg.translate(h.x + rr(-1, 1), base + H + 0.5, h.z + rr(-1, 1)); add(h.s, 'white', cg); }
  }
  // merge
  for (let c = 0; c < nCh; c++) for (const key in G[c]) {
    const geo = mergeGeometries(G[c][key].map(g => { for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(a)) g.deleteAttribute(a); if (key !== 'post' && key !== 'cloth' && g.attributes.color) g.deleteAttribute('color'); return g; }));
    if (!geo) continue;
    const m = new THREE.Mesh(geo, mats[key]); m.castShadow = key !== 'water' && key !== 'tape'; m.receiveShadow = true; m.matrixAutoUpdate = false; m.userData.small = key === 'cloth' || key === 'metal' || key === 'tape';
    scene.add(m); out.meshes.push(m);
  }
  // flags
  if (flagItems.length) {
    const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0.55, 0.18, 0, 0, 0.36, 0], 3)); fg.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); fg.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0.5, 0, 1], 2));
    const fm = windMaterial({ map: flagTexture(), side: THREE.DoubleSide, roughness: 0.7 }, { sway: 0.25, flutter: 0.06, card: true, fade: 0, key: 'flag' });
    const cols = ['#ff5a1a', '#1f6fe0', '#ffd21a'];
    out.meshes.push(inst(scene, fg, fm, flagItems, p => { _p.set(p.p.x, p.p.y + 0.75, p.p.z); _qq.setFromEuler(_e.set(0, p.th + (p.side > 0 ? Math.PI : 0) + 0.3, 0)); _s.set(1, 1, 1); return _m.compose(_p, _qq, _s); }, { color: (p, col) => col.set(cols[Math.round(p.s) % 3]) }));
  }
  buildSpectators(scene, T, bio, R, out);
}

// ------------------------------------------------------------------ spectators (instanced, animated in shader)
function spectatorGeometry() {
  const parts = [];
  const add = (g, shirt, arm, col) => { const n = g.attributes.position.count; g.setAttribute('aShirt', new THREE.BufferAttribute(new Float32Array(n).fill(shirt), 1)); g.setAttribute('aArm', new THREE.BufferAttribute(new Float32Array(n).fill(arm), 1)); const c = new Float32Array(n * 3); for (let i = 0; i < n; i++) { c[i * 3] = col[0]; c[i * 3 + 1] = col[1]; c[i * 3 + 2] = col[2]; } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'aShirt', 'aArm', 'color'].includes(a)) g.deleteAttribute(a); parts.push(g.index ? g.toNonIndexed() : g); };
  const pants = [0.18, 0.2, 0.28], skin = [0.86, 0.62, 0.48];
  for (const x of [-0.11, 0.11]) { const l = new THREE.CapsuleGeometry(0.08, 0.6, 3, 6); l.translate(x, 0.42, 0); add(l, 0, 0, pants); }
  const t = new THREE.CapsuleGeometry(0.2, 0.42, 4, 8); t.scale(1, 1, 0.7); t.translate(0, 1.05, 0); add(t, 1, 0, [1, 1, 1]);
  const h = new THREE.SphereGeometry(0.13, 10, 8); h.translate(0, 1.55, 0); add(h, 0, 0, skin);
  const cap = new THREE.SphereGeometry(0.14, 10, 6, 0, Math.PI * 2, 0, 1.3); cap.translate(0, 1.58, 0); add(cap, 1, 0, [0.95, 0.95, 0.95]);
  for (const x of [-1, 1]) { const a = new THREE.CapsuleGeometry(0.06, 0.5, 3, 6); a.translate(0, 0.3, 0); a.rotateZ(-x * 0.35); a.translate(x * 0.24, 1.25, 0); add(a, 1, x, [1, 1, 1]); const hd = new THREE.SphereGeometry(0.06, 6, 5); hd.translate(x * 0.24 + x * 0.17, 1.72, 0); add(hd, 0, x, skin); }
  return mergeRaw(parts);
}
function buildSpectators(scene, T, bio, R, out) {
  const rr = (a, b) => a + (b - a) * R();
  const items = [];
  const crowd = (s0, s1, n) => { for (let k = 0; k < n; k++) { const s = rr(s0, s1); const i = Math.round(Math.min(T.N - 1, s)); const side = R() < 0.5 ? -1 : 1; const u = side * (T.W[i] * 0.5 + rr(2.1, 4.5)); const th = T.TH[i]; const x = T.X[i] - Math.cos(th) * u, z = T.Z[i] + Math.sin(th) * u; items.push({ x, z, y: heightAt(x, z), face: th + (side > 0 ? -Math.PI / 2 : Math.PI / 2) + rr(-0.5, 0.5) + Math.PI, s }); } };
  crowd(T.finish - 50, T.finish + 10, 40); crowd(2, T.start + 16, 18);
  T.cps.forEach(c => crowd(c - 12, c + 6, 14));
  for (const f of T.feats) if (['table', 'gap', 'drop', 'kicker', 'bridge'].includes(f.type) && R() < 0.75) crowd(f.s0 - 4, f.s1 + 6, 7);
  const geo = spectatorGeometry();
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 });
  mat.onBeforeCompile = sh => {
    sh.uniforms.uTime = U.uTime;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; attribute float aShirt; attribute float aArm;')
      .replace('#include <color_vertex>', `vColor = vec4(color, 1.0);
        #ifdef USE_INSTANCING_COLOR
          vColor.rgb *= mix(vec3(1.0), instanceColor.rgb, aShirt);
        #endif`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 ip = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
        float ph = fract(sin(dot(ip.xz, vec2(12.9898, 78.233))) * 43758.5453) * 6.28;
        float cheer = 0.5 + 0.5 * sin(uTime * 0.7 + ph);
        float bob = abs(sin(uTime * 6.5 + ph)) * 0.13 * cheer;
        transformed.y += bob;
        if (abs(aArm) > 0.5) { float sw = sin(uTime * 9.0 + ph) * 0.35 * cheer; transformed.x += aArm * sw * max(0.0, transformed.y - 1.3); }`);
  };
  mat.customProgramCacheKey = () => 'spectator';
  const nCh = Math.ceil(T.N / CH); const shirts = ['#e8203a', '#1f6fe0', '#ffd21a', '#20c4b0', '#ff7a1a', '#7b3cff', '#f2f2f2', '#2a2d33', '#9be81e', '#ff5fb0'];
  for (let c = 0; c < nCh; c++) {
    const list = items.filter(p => Math.floor(p.s / CH) === c); if (!list.length) continue;
    out.meshes.push(inst(scene, geo, mat, list, p => { _p.set(p.x, p.y - 0.05, p.z); _qq.setFromEuler(_e.set(0, p.face, 0)); const k = 0.9 + (p.x % 0.2); _s.set(k, k, k); return _m.compose(_p, _qq, _s); }, { color: (p, col) => col.set(shirts[Math.floor(Math.abs(p.x * 13 + p.z * 7)) % shirts.length]) }));
  }
}
