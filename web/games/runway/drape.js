// Loose skirts in the studio. A skirt is sewn round a standing body; when she sits, squats or lies down its cloth would turn with her legs like
// cardboard. Here a coarse net of the skirt falls once per pose, rests on her legs, the seat and the floor, and the real cloth follows the net.
const COLS = 44;
const rot = (q, x, y, z, o) => { const a = q.y * z - q.z * y + q.w * x, b = q.z * x - q.x * z + q.w * y, c = q.x * y - q.y * x + q.w * z; o[0] = x + 2 * (q.y * c - q.z * b); o[1] = y + 2 * (q.z * a - q.x * c); o[2] = z + 2 * (q.x * b - q.y * a); return o; };
const back = (q, x, y, z, o) => rot({ x: -q.x, y: -q.y, z: -q.z, w: q.w }, x, y, z, o), _o = [0, 0, 0], _r = [0, 0, 0];

/** What a figure needs to be draped: her skirts as nets, and the skin under them (kept small while she stands, so that it never shows through). */
export function drapery(girl, names, loose) {
  const T = girl.J.thighL[1], attr = (p) => (p.userData.at[0] ? girl.veil : girl.mesh).geometry.attributes, skirts = [], pts = [], slim = [];
  for (const p of girl.parts) {
    const tag = p.userData.tag, [, o] = p.userData.at, A = attr(p), n = p.attributes.position.count, s = p.userData.shell;
    if (s && s.bot < T - 0.08 && tag.phase === 'outfit') { skirts.push(net(p, s, A, o, n, girl)); continue; }
    if (tag.phase === 'hair') continue;
    const si = A.skinIndex.array, st = Math.max(1, Math.floor(n / 9000)); for (let i = 0; i < n; i += st) { const b = si[(o + i) * 4]; if (b === 1 || b === 2 || b >= 12) pts.push([A, o + i]); }
    if (tag.phase === 'skin' && loose) for (let i = 0; i < n; i++) { const b = si[(o + i) * 4]; if (b >= 12 && loose(p.attributes.position.array, i)) slim.push([A, o + i, b]); }
  }
  if (!skirts.length) return null; const J = names.map((k) => girl.J[k]), keep = pts.length > 9000 ? pts.filter((_, i) => i % Math.ceil(pts.length / 9000) === 0) : pts;
  const D = { skirts, J, on: false, skin: keep.map(([A, i]) => [A.position.array.slice(i * 3, i * 3 + 3), A.normal.array.slice(i * 3, i * 3 + 3), A.skinIndex.array.slice(i * 4, i * 4 + 4), A.skinWeight.array.slice(i * 4, i * 4 + 4)]) };
  D.slim = slim.map(([A, i, b]) => { const P = A.position.array, up = b >= 15 ? 15 : 12, j = b >= up + 1 ? up + 1 : up, a = J[j], c = J[j + 1], y = P[i * 3 + 1], t = Math.min(1, Math.max(0, (a[1] - y) / (a[1] - c[1]))), x = a[0] + (c[0] - a[0]) * t, z = a[2] + (c[2] - a[2]) * t, p = [P[i * 3], y, P[i * 3 + 2]]; return [A, i, p, [x + (p[0] - x) * 0.6, y, z + (p[2] - z) * 0.6]]; });
  thin(D, true); return D;
}
const thin = (D, on) => { for (const [A, i, p, q] of D.slim) A.position.array.set(on ? q : p, i * 3); for (const A of new Set(D.slim.map((s) => s[0]))) A.position.needsUpdate = true; };
function net(part, s, A, o, n, girl) {
  const P0 = part.attributes.position.array, P = A.position.array, N = A.normal.array, rows = Math.min(20, Math.max(4, Math.round((s.top - s.bot) / 0.045))), st = (s.top - s.bot) / rows, C = COLS, M = (rows + 1) * C, node = new Int32Array(M).fill(-1), best = new Float32Array(M).fill(9), U = new Float32Array(n), Vv = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const u = (Math.atan2(P0[i * 3], P0[i * 3 + 2] - s.zc) / (2 * Math.PI) + 1) % 1 * C, v = Math.min(rows, Math.max(0, (s.top - P0[i * 3 + 1]) / st)); U[i] = u; Vv[i] = v; if (i & 1) continue;
    const c = Math.round(u) % C, r = Math.round(v), du = Math.abs(u - Math.round(u)), e = Math.hypot(du, v - r), k = r * C + c, q = e * 0.25 - Math.hypot(P0[i * 3], P0[i * 3 + 2] - s.zc) * 12; if (e < 0.6 && q < best[k]) { best[k] = q; node[k] = i; }   /* the outer layer leads, a lining follows */
  }
  const at = (k) => node[k] >= 0, rest = new Float32Array(M * 3), free = new Float32Array(M), edges = [], y0 = girl.J.thighL[1] + 0.03; for (let k = 0; k < M; k++) if (at(k)) { for (let e = 0; e < 3; e++) rest[k * 3 + e] = P[(o + node[k]) * 3 + e]; free[k] = k >= C * 2 && P0[node[k] * 3 + 1] < y0 ? 1 : 0; }
  // a cell exists where there is cloth: slits stay open
  const cell = new Uint8Array(rows * C); for (let i = 0; i < n; i++) cell[Math.min(rows - 1, Math.floor(Vv[i])) * C + Math.floor(U[i]) % C] = 1;
  const link = (a, b, w, slack) => { if (!at(a) || !at(b) || (!free[a] && !free[b])) return; const d = Math.hypot(rest[a * 3] - rest[b * 3], rest[a * 3 + 1] - rest[b * 3 + 1], rest[a * 3 + 2] - rest[b * 3 + 2]); edges.push([a, b, d, w, slack]); }, has = (r, c) => r >= 0 && r < rows && cell[r * C + (c + C) % C];
  for (let r = 0; r <= rows; r++) for (let c = 0; c < C; c++) {
    const k = r * C + c, d = (c + 1) % C; if (has(r, c) || has(r - 1, c)) link(k, r * C + d, 1, 0); if (r < rows && (has(r, c) || has(r, c - 1))) link(k, k + C, 1, 0); if (has(r, c)) { link(k, (r + 1) * C + d, 0.35, 0); link(r * C + d, k + C, 0.35, 0); }
    if (r + 1 < rows && (has(r, c) || has(r, c - 1))) link(k, k + 2 * C, 0.12, 1); if ((has(r, c) || has(r - 1, c)) && (has(r, c + 1) || has(r - 1, c + 1))) link(k, r * C + (c + 2) % C, 0.12, 1);
  }
  const S = { A, o, n, rows, node, rest, free, edges, M, at, top: s.top }, F = frames(S, rest), map = new Int32Array(n * 4), wt = new Float32Array(n * 4), loc = new Float32Array(n * 6), f = new Float32Array(9);
  for (let i = 0; i < n; i++) {
    const c = Math.floor(U[i]) % C, d = (c + 1) % C, r = Math.min(rows - 1, Math.floor(Vv[i])), a = U[i] - Math.floor(U[i]), b = Vv[i] - r; let sum = 0; [[r * C + c, (1 - a) * (1 - b)], [r * C + d, a * (1 - b)], [(r + 1) * C + c, (1 - a) * b], [(r + 1) * C + d, a * b]].forEach(([k, w], e) => { map[i * 4 + e] = k; wt[i * 4 + e] = at(k) ? w + 1e-6 : 0; sum += wt[i * 4 + e]; }); for (let e = 0; e < 4; e++) wt[i * 4 + e] /= sum || 1;
    blend(i, map, wt, rest, F, f); const x = P[(o + i) * 3] - _o[0], y = P[(o + i) * 3 + 1] - _o[1], z = P[(o + i) * 3 + 2] - _o[2], nx = N[(o + i) * 3], ny = N[(o + i) * 3 + 1], nz = N[(o + i) * 3 + 2]; for (let e = 0; e < 3; e++) { loc[i * 6 + e] = x * f[e * 3] + y * f[e * 3 + 1] + z * f[e * 3 + 2]; loc[i * 6 + 3 + e] = nx * f[e * 3] + ny * f[e * 3 + 1] + nz * f[e * 3 + 2]; }
  }
  const cut = (a, k) => a.array.slice(o * k, (o + n) * k); return Object.assign(S, { map, wt, loc, own: { p: cut(A.position, 3), n: cut(A.normal, 3), i: cut(A.skinIndex, 4), w: cut(A.skinWeight, 4) } });
}
/** Round, down and out at every node of the net. */
function frames(S, X) {
  const C = COLS, F = new Float32Array(S.M * 9), pick = (a, b, k) => (S.at(a) ? a : S.at(b) ? b : k);
  for (let r = 0; r <= S.rows; r++) for (let c = 0; c < C; c++) {
    const k = r * C + c; if (!S.at(k)) continue; const a = pick(r * C + (c + 1) % C, k, k), b = pick(r * C + (c + C - 1) % C, k, k), d = r < S.rows ? pick(k + C, k, k) : k, u = r ? pick(k - C, k, k) : k;
    let tx = X[a * 3] - X[b * 3], ty = X[a * 3 + 1] - X[b * 3 + 1], tz = X[a * 3 + 2] - X[b * 3 + 2], l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l; let vx = X[d * 3] - X[u * 3], vy = X[d * 3 + 1] - X[u * 3 + 1], vz = X[d * 3 + 2] - X[u * 3 + 2]; l = vx * tx + vy * ty + vz * tz; vx -= l * tx; vy -= l * ty; vz -= l * tz; l = Math.hypot(vx, vy, vz) || 1; vx /= l; vy /= l; vz /= l;
    F.set([tx, ty, tz, vx, vy, vz, vy * tz - vz * ty, vz * tx - vx * tz, vx * ty - vy * tx], k * 9);
  }
  return F;
}
/** Point (_o) and frame (f) of the net under one vertex of the cloth. */
function blend(i, map, wt, X, F, f) {
  _o[0] = _o[1] = _o[2] = 0; f.fill(0); for (let e = 0; e < 4; e++) { const w = wt[i * 4 + e], k = map[i * 4 + e]; if (!w) continue; for (let j = 0; j < 3; j++) _o[j] += X[k * 3 + j] * w; for (let j = 0; j < 9; j++) f[j] += F[k * 9 + j] * w; }
  for (let e = 0; e < 9; e += 3) { const l = Math.hypot(f[e], f[e + 1], f[e + 2]) || 1; f[e] /= l; f[e + 1] /= l; f[e + 2] /= l; }
}
/** Does this pose need it? Upright on nearly straight legs the cloth already hangs as it was sewn. */
export function bends(girl) {
  const P = girl.P, q = girl.Q[1]; if (rot(q, 0, 1, 0, _o)[1] < 0.8) return true; for (const i of [12, 15]) { const x = P[i + 1].x - P[i].x, y = P[i + 1].y - P[i].y, z = P[i + 1].z - P[i].z; if (-y / Math.hypot(x, y, z) < 0.8) return true; } return false;
}
/** Back to the standing cut. */
export function hang(D) {
  if (!D.on) return; D.on = false; for (const S of D.skirts) { const { A, o, own } = S; A.position.array.set(own.p, o * 3); A.normal.array.set(own.n, o * 3); A.skinIndex.array.set(own.i, o * 4); A.skinWeight.array.set(own.w, o * 4); for (const k of ['position', 'normal', 'skinIndex', 'skinWeight']) A[k].needsUpdate = true; } thin(D, true);
}
/** seat: { y, x, z, w, d, a } = the top of what she sits on, in her own space; or null. */
export function drape(girl, D, seat) {
  const { Q, P, ground } = girl, { J } = D; if (!D.on) thin(D, false); D.on = true;
  const pose = (p, n, si, sw, at, out, no) => { let x = 0, y = 0, z = 0, a = 0, b = 0, c = 0; for (let e = 0; e < 4; e++) { const w = sw[at + e]; if (!w) continue; const j = si[at + e], q = Q[j]; rot(q, p[0] - J[j][0], p[1] - J[j][1], p[2] - J[j][2], _r); x += (_r[0] + P[j].x) * w; y += (_r[1] + P[j].y) * w; z += (_r[2] + P[j].z) * w; if (n) { rot(q, n[0], n[1], n[2], _r); a += _r[0] * w; b += _r[1] * w; c += _r[2] * w; } } out[0] = x; out[1] = y; out[2] = z; if (n) { const l = Math.hypot(a, b, c) || 1; no[0] = a / l; no[1] = b / l; no[2] = c / l; } };
  // her skin as posed, in small boxes
  const G = 0.045, NS = D.skin.length, SP = new Float32Array(NS * 6), n3 = [0, 0, 0], p3 = [0, 0, 0], lo = [9, 9, 9], hi = [-9, -9, -9];
  D.skin.forEach(([p, n, si, sw], i) => { pose(p, n, si, sw, 0, p3, n3); SP.set(p3, i * 6); SP.set(n3, i * 6 + 3); for (let e = 0; e < 3; e++) { lo[e] = Math.min(lo[e], p3[e]); hi[e] = Math.max(hi[e], p3[e]); } });
  const NX = Math.floor((hi[0] - lo[0]) / G) + 1, NY = Math.floor((hi[1] - lo[1]) / G) + 1, NZ = Math.floor((hi[2] - lo[2]) / G) + 1, first = new Int32Array(NX * NY * NZ).fill(-1), next = new Int32Array(NS); for (let i = 0; i < NS; i++) { const c = (Math.floor((SP[i * 6] - lo[0]) / G) * NY + Math.floor((SP[i * 6 + 1] - lo[1]) / G)) * NZ + Math.floor((SP[i * 6 + 2] - lo[2]) / G); next[i] = first[c]; first[c] = i; }
  const near = (x, y, z) => {
    const i0 = Math.floor((x - lo[0]) / G), j0 = Math.floor((y - lo[1]) / G), k0 = Math.floor((z - lo[2]) / G); if (i0 < -1 || i0 > NX || j0 < -1 || j0 > NY || k0 < -1 || k0 > NZ) return -1; let b = -1, m = G * G;
    for (let i = Math.max(0, i0 - 1); i <= i0 + 1 && i < NX; i++) for (let j = Math.max(0, j0 - 1); j <= j0 + 1 && j < NY; j++) for (let k = Math.max(0, k0 - 1); k <= k0 + 1 && k < NZ; k++) for (let s = first[(i * NY + j) * NZ + k]; s >= 0; s = next[s]) { const q = s * 6, a = SP[q] - x, c = SP[q + 1] - y, e = SP[q + 2] - z, d = a * a + c * c + e * e; if (d < m) { m = d; b = s; } } return b;
  };
  const out = (X, k, s, pad) => { const q = k * 3, d = (X[q] - SP[s * 6]) * SP[s * 6 + 3] + (X[q + 1] - SP[s * 6 + 1]) * SP[s * 6 + 4] + (X[q + 2] - SP[s * 6 + 2]) * SP[s * 6 + 5]; if (d >= pad) return false; const m = Math.min(0.05, pad - d); X[q] += SP[s * 6 + 3] * m; X[q + 1] += SP[s * 6 + 4] * m; X[q + 2] += SP[s * 6 + 5] * m; return true; };
  const wide = (s, t) => girl.bare.T[Math.min(girl.bare.LT - 1, Math.floor(t * girl.bare.LT)) + s * girl.bare.LT], bones = [[12, 13], [13, 14], [15, 16], [16, 17]].map(([a, b]) => { const s = a < 15 ? 0 : 1, r = a === 12 || a === 15 ? [0.15, 0.35, 0.55, 0.75, 0.95].map((t) => Math.min(0.13, wide(s, t)) * 0.86) : [0.042, 0.046, 0.044, 0.036, 0.034]; const A = P[a], B = P[b], x = B.x - A.x, y = B.y - A.y, z = B.z - A.z; return [A.x, A.y, A.z, x, y, z, x * x + y * y + z * z, r]; }), ca = seat ? Math.cos(seat.a) : 1, sa = seat ? Math.sin(seat.a) : 0;
  const rests = (X, k, lift) => {   // floor and seat
    const q = k * 3; let hit = false; if (X[q + 1] < ground + lift) { X[q + 1] = ground + lift; hit = true; } if (!seat) return hit; const dx = X[q] - seat.x, dz = X[q + 2] - seat.z, u = ca * dx - sa * dz, v = sa * dx + ca * dz, eu = seat.w + lift - Math.abs(u), ev = seat.d + lift - Math.abs(v), ey = seat.y + lift - X[q + 1]; if (eu <= 0 || ev <= 0 || ey <= 0) return hit; if (seat.thin && ey > seat.thin) return hit;
    if (ey < 0.05 || (ey < eu && ey < ev)) X[q + 1] += Math.min(ey, 0.03); else { let mu = 0, mv = 0; if (eu < ev) mu = Math.sign(u) * Math.min(eu, 0.03); else mv = Math.sign(v) * Math.min(ev, 0.03); X[q] += ca * mu + sa * mv; X[q + 2] += -sa * mu + ca * mv; } return true;
  };
  const limbs = (X, q) => {
    let hit = false; for (let b = 0; b < 4; b++) {
      const B = bones[b], h = Math.min(1, Math.max(0.14, ((X[q] - B[0]) * B[3] + (X[q + 1] - B[1]) * B[4] + (X[q + 2] - B[2]) * B[5]) / B[6])), x = X[q] - B[0] - B[3] * h, y = X[q + 1] - B[1] - B[4] * h, z = X[q + 2] - B[2] - B[5] * h, d = x * x + y * y + z * z, r = B[7][Math.min(4, Math.floor(h * 5))];
      if (d < r * r) { const l = Math.sqrt(d) || 1e-4, m = (r - l) / l; X[q] += x * m; X[q + 1] += y * m; X[q + 2] += z * m; hit = true; }
    } return hit;
  }, inSeat = (x, z, pad) => { const dx = x - seat.x, dz = z - seat.z; return Math.abs(ca * dx - sa * dz) < seat.w + pad && Math.abs(sa * dx + ca * dz) < seat.d + pad; };

  for (const S of D.skirts) {
    const { A, o, n, node, free, edges, M, own, map, wt, loc } = S, X = new Float32Array(M * 3), Y = new Float32Array(M * 3), close = new Int32Array(M).fill(-1), under = new Uint8Array(M), live = []; for (let k = 0; k < M; k++) if (node[k] >= 0) { const i = node[k]; pose(own.p.subarray(i * 3, i * 3 + 3), null, own.i, own.w, i * 4, p3); X.set(p3, k * 3); if (free[k]) live.push(k); } Y.set(X);
    S.net ??= { a: Int32Array.from(edges, (e) => e[0] * 3), b: Int32Array.from(edges, (e) => e[1] * 3), d: Float32Array.from(edges, (e) => e[2]), i: Float32Array.from(edges, (e) => e[3] * free[e[0]] / (free[e[0]] + free[e[1]])), j: Float32Array.from(edges, (e) => e[3] * free[e[1]] / (free[e[0]] + free[e[1]])), s: Uint8Array.from(edges, (e) => e[4]) };
    const { a: Ea, b: Eb, d: Ed, i: Ei, j: Ej, s: Es } = S.net, EN = Ea.length, STEPS = 76, H3 = [0, 0, 0], g = -9.8 / 2500;
    if (seat) for (const k of live) { const q = k * 3; if (X[q + 1] < seat.y + 0.05 && inSeat(X[q], X[q + 2], 0)) under[k] = 1; }   // cloth she sits on stays where it is, pressed flat
    for (const k of live) if (under[k]) { X[k * 3 + 1] = Y[k * 3 + 1] = seat.y + 0.006; }
    const move = live.filter((k) => !under[k]);
    for (let t = 0; t < STEPS; t++) {
      const damp = t < 54 ? 0.94 : 0.7; for (const k of move) for (let q = k * 3; q < k * 3 + 3; q++) { let v = (X[q] - Y[q]) * damp + (q % 3 === 1 ? g : 0); if (v > 0.022) v = 0.022; else if (v < -0.022) v = -0.022; Y[q] = X[q]; X[q] += v; }
      for (let it = 0; it < 5; it++) {
        for (let e = 0; e < EN; e++) { const p = Ea[e], q = Eb[e], x = X[q] - X[p], y = X[q + 1] - X[p + 1], z = X[q + 2] - X[p + 2], l = Math.sqrt(x * x + y * y + z * z) || 1e-5; if (Es[e] && l > Ed[e] * 0.8) continue; const f = (l - Ed[e]) / l, i = f * (under[p / 3] ? 0 : Ei[e]), j = f * (under[q / 3] ? 0 : Ej[e]); X[p] += x * i; X[p + 1] += y * i; X[p + 2] += z * i; X[q] -= x * j; X[q + 1] -= y * j; X[q + 2] -= z * j; }
        for (const k of move) limbs(X, k * 3);
        for (let e = 0; e < EN; e++) {   // and the cloth between two knots: or it would open like a zip round her shins
          if (Es[e]) continue; const p = Ea[e], q = Eb[e]; if (under[p / 3] && under[q / 3]) continue; H3[0] = (X[p] + X[q]) / 2; H3[1] = (X[p + 1] + X[q + 1]) / 2; H3[2] = (X[p + 2] + X[q + 2]) / 2; const x = H3[0], y = H3[1], z = H3[2]; if (!limbs(H3, 0)) continue; const i = under[p / 3] || !free[p / 3] ? 0 : 1, j = under[q / 3] || !free[q / 3] ? 0 : 1; X[p] += (H3[0] - x) * i; X[p + 1] += (H3[1] - y) * i; X[p + 2] += (H3[2] - z) * i; X[q] += (H3[0] - x) * j; X[q + 1] += (H3[1] - y) * j; X[q + 2] += (H3[2] - z) * j;
        }
      }
      for (const k of move) {
        const q = k * 3, vx = X[q] - Y[q], vy = X[q + 1] - Y[q + 1], vz = X[q + 2] - Y[q + 2]; let hit = limbs(X, q); if (((t + k) & 1) === 0 || close[k] >= 0) close[k] = near(X[q], X[q + 1], X[q + 2]); if (close[k] >= 0 && out(X, k, close[k], 0.013)) hit = true; if (rests(X, k, 0.012)) hit = true;
        if (hit) { const s = close[k], a = s < 0 ? 0 : SP[s * 6 + 3], b = s < 0 ? 1 : SP[s * 6 + 4], c = s < 0 ? 0 : SP[s * 6 + 5], h = vx * a + vy * b + vz * c; X[q] -= (vx - h * a) * 0.45; X[q + 1] -= (vy - h * b) * 0.45; X[q + 2] -= (vz - h * c) * 0.45; Y[q] = X[q] - vx * 0.25; Y[q + 1] = X[q + 1] - vy * 0.25; Y[q + 2] = X[q + 2] - vz * 0.25; }   // cloth grips what it lies on
      }
    }
    const F = frames(S, X), f = new Float32Array(9), pos = A.position.array, nor = A.normal.array, si = A.skinIndex.array, sw = A.skinWeight.array, one = new Float32Array(3), H = J[1];
    for (let i = 0; i < n; i++) {
      const v = o + i; let live = 0; for (let e = 0; e < 4; e++) live += wt[i * 4 + e] * free[map[i * 4 + e]]; if (live < 1e-4) continue; blend(i, map, wt, X, F, f); const c = i * 6; for (let e = 0; e < 3; e++) one[e] = _o[e] + loc[c] * f[e] + loc[c + 1] * f[3 + e] + loc[c + 2] * f[6 + e];
      const s = near(one[0], one[1], one[2]); const lay = Math.min(0.018, Math.max(0, loc[c + 2] * 1.4 + 0.012)); if (s >= 0) out(one, 0, s, 0.002 + lay); rests(one, 0, 0.002 + lay * 0.6); let nx = loc[c + 3] * f[0] + loc[c + 4] * f[3] + loc[c + 5] * f[6], ny = loc[c + 3] * f[1] + loc[c + 4] * f[4] + loc[c + 5] * f[7], nz = loc[c + 3] * f[2] + loc[c + 4] * f[5] + loc[c + 5] * f[8];
      back(Q[1], one[0] - P[1].x, one[1] - P[1].y, one[2] - P[1].z, _r); pos[v * 3] = _r[0] + H[0]; pos[v * 3 + 1] = _r[1] + H[1]; pos[v * 3 + 2] = _r[2] + H[2]; back(Q[1], nx, ny, nz, _r); nor[v * 3] = _r[0]; nor[v * 3 + 1] = _r[1]; nor[v * 3 + 2] = _r[2]; for (let e = 0; e < 4; e++) { si[v * 4 + e] = 1; sw[v * 4 + e] = e ? 0 : 1; }
    }
    for (const k of ['position', 'normal', 'skinIndex', 'skinWeight']) A[k].needsUpdate = true;
  }
}
/** Everything as it was built, before her figure is changed. */
export function loosen(D) { hang(D); thin(D, false); }
