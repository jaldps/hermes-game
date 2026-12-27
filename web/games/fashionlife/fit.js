// Tailored clothes: garments from the MakeHuman community (see CREDITS.md), fitted on the three heroines by tools/body/Dress.java.
// They join the figure's own mesh, so poses, body sliders, shadows and dyes work as for everything else; their pictures travel in one texture array.
import * as THREE from 'three';
import { guardOf } from '../runway/girl.js';
import { BONES } from '../archer/characters/rig.js';
import { REAL_GLSL } from './real.js';
import { unpack } from './unpack.js';

const HERO = { vela: 0, nyx: 1, sahra: 2 }, K = 2.6 / 32000, PX = 512, MAXL = 8;
export const FIT = await (await fetch(new URL('./fit/fit.json', import.meta.url))).json();
const files = new Map(), nBody = 13774, LIMB = new Set(BONES.map((b, i) => (/arm|hand|elbow|wrist/i.test(b) ? i : -1)));
const pic = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = new URL(u, import.meta.url); });
async function load(id) {
  const m = FIT[id], [buf, img, al] = await Promise.all([unpack(new URL(`./fit/${id}.bin`, import.meta.url)), m.tex ? pic(`./fit/${id}.jpg`) : null, m.holes ? pic(`./fit/${id}_a.jpg`) : null]);
  const h = new Uint32Array(buf, 0, 2), n = h[0], t = h[1]; let o = 8; const pos = [0, 1, 2, 3].map(() => { const a = new Int16Array(buf, o, n * 3); o += n * 6; return a; }), uv = new Int16Array(buf, o, n * 2); o += n * 4; o += n * 2; const idx = new Uint16Array(buf, o, t * 3); o += t * 6;
  const si = new Uint8Array(buf, o, n * 4); o += n * 4; const sw = new Uint8Array(buf, o, n * 4); o += n * 4; const hb = (nBody + 7) >> 3, hide = [0, 1, 2, 3].map((k) => new Uint8Array(buf, o + k * hb, hb));
  let px = null; if (img) { const c = document.createElement('canvas'); c.width = c.height = PX; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, PX, PX); px = g.getImageData(0, 0, PX, PX).data; if (al) { g.drawImage(al, 0, 0, PX, PX); const a = g.getImageData(0, 0, PX, PX).data; for (let i = 0; i < a.length; i += 4) px[i + 3] = a[i]; } }
  return round(finer({ id, n, t, pos, uv, idx, si, sw, hide, px, m }));
}
/** Garments with few triangles get up to four times as many: long edges are cut in two and the new points follow the round of the cloth, on each of the four bodies. */
function finer(f, E = 0.014 / K, chest = false) {
  if (f.t > 6500 && !chest) return f; const { n, idx } = f, uv = Array.from(f.uv), si = Array.from(f.si), sw = Array.from(f.sw), out = [], mid = new Map(), pair = [], L = f.pos[3];
  const far = (P, a, b) => Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2]), one = new Uint32Array(n), first = new Map(), short = chest ? (a, b) => (a = one[a], b = one[b], a > b && ([a, b] = [b, a]), !f.pos.some((P) => onBust(P, a) && onBust(P, b) && far(P, a, b) >= E)) : (a, b) => far(L, a, b) < E;
  for (let i = 0; i < n; i++) { const k = L[i * 3] + ',' + L[i * 3 + 1] + ',' + L[i * 3 + 2]; if (!first.has(k)) first.set(k, i); one[i] = first.get(k); }   // both sides of a seam are cut alike, or it would open
  const cut = (a, b) => { if (short(a, b)) return -1; const k = a < b ? a * 65536 + b : b * 65536 + a, had = mid.get(k); if (had !== undefined) return had; const v = n + pair.length; mid.set(k, v); pair.push([a, b]); return v; };
  for (let t = 0; t < idx.length; t += 3) {
    const v = [idx[t], idx[t + 1], idx[t + 2]], e = [cut(v[0], v[1]), cut(v[1], v[2]), cut(v[2], v[0])], c = (e[0] >= 0) + (e[1] >= 0) + (e[2] >= 0); if (!c) { out.push(...v); continue; }
    if (c === 3) { out.push(v[0], e[0], e[2], e[0], v[1], e[1], e[2], e[1], v[2], e[0], e[1], e[2]); continue; } const r = c === 1 ? e.findIndex((x) => x >= 0) : (e.findIndex((x) => x < 0) + 1) % 3, [a, b, d] = [v[r], v[(r + 1) % 3], v[(r + 2) % 3]], p = e[r], q = e[(r + 1) % 3]; if (c === 1) out.push(a, p, d, p, b, d); else out.push(a, p, d, p, q, d, p, b, q);
  }
  for (const [a, b] of pair) { for (let c = 0; c < 2; c++) uv.push((uv[a * 2 + c] + uv[b * 2 + c]) / 2); const w = new Map(); for (const v of [a, b]) for (let e = 0; e < 4; e++) if (sw[v * 4 + e]) w.set(si[v * 4 + e], (w.get(si[v * 4 + e]) ?? 0) + sw[v * 4 + e]); const l = [...w].sort((x, y) => y[1] - x[1]).slice(0, 4), s = l.reduce((x, y) => x + y[1], 0) || 1; for (let e = 0; e < 4; e++) { si.push(l[e]?.[0] ?? 0); sw.push(Math.round((l[e]?.[1] ?? 0) / s * 255)); } }
  const N = n + pair.length; if (N * 2 > 65535 || N > 30000) return f; const pos = f.pos.map((P) => {
    const key = new Map(), at = new Uint32Array(n), nor = new Float32Array(n * 3), sum = new Float32Array(n), side = new Map(), rim = new Uint8Array(n); for (let i = 0; i < n; i++) { const k = P[i * 3] + ',' + P[i * 3 + 1] + ',' + P[i * 3 + 2]; if (!key.has(k)) key.set(k, i); at[i] = key.get(k); }
    for (let k = 0; k < idx.length; k += 3) for (let e = 0; e < 3; e++) { const a = at[idx[k + e]], b = at[idx[k + (e + 1) % 3]], q = a < b ? a * 65536 + b : b * 65536 + a; side.set(q, (side.get(q) ?? 0) + 1); } for (const [q, c] of side) if (c === 1) { rim[Math.floor(q / 65536)] = 1; rim[q % 65536] = 1; }
    for (let k = 0; k < idx.length; k += 3) { const a = idx[k] * 3, b = idx[k + 1] * 3, c = idx[k + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], q = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; for (const i of [a, b, c]) { sum[at[i / 3]] += Math.hypot(...q); for (let e = 0; e < 3; e++) nor[at[i / 3] * 3 + e] += q[e]; } }
    for (let i = 0; i < n * 3; i += 3) { const l = Math.hypot(nor[i], nor[i + 1], nor[i + 2]) || 1; if (l < 0.9 * sum[i / 3]) rim[i / 3] = 1; nor[i] /= l; nor[i + 1] /= l; nor[i + 2] /= l; }
    const Q = new Int16Array(N * 3); Q.set(P); pair.forEach(([a, b], j) => { const A = at[a] * 3, B = at[b] * 3; let da = 0, db = 0; if (!rim[at[a]] && !rim[at[b]]) for (let e = 0; e < 3; e++) { const h = (P[b * 3 + e] - P[a * 3 + e]) / 2;   /* hems and folds stay as they were cut */ da += h * nor[A + e]; db -= h * nor[B + e]; } const o = [0, 1, 2].map((e) => 0.36 * (da * nor[A + e] + db * nor[B + e])), g = chest ? Math.min(1, 0.05 * far(P, a, b) / (Math.hypot(...o) || 1)) : 1; for (let e = 0; e < 3; e++) Q[(n + j) * 3 + e] = Math.round((P[a * 3 + e] + P[b * 3 + e]) / 2 - g * o[e]); }); return Q;
  });
  return { ...f, n: N, t: out.length / 3, pos, uv, idx: out, si, sw };
}
/** Over the chest the triangles must stay small on the fullest of the four bodies too, or its outline shows corners. */
const onBust = (P, v) => P[v * 3 + 2] * K > 0.03 && P[v * 3 + 1] * K > 1.4 && P[v * 3 + 1] * K < 1.82 && Math.abs(P[v * 3]) * K < 0.27;
function round(f) { for (let k = 0; k < 2; k++) f = finer(f, 0.017 / K, true); return f; }
/** Fetch what a list of garment ids needs; dress() itself is synchronous. */
export const fetchFits = (ids) => Promise.all(ids.filter(id => id !== 'bikinislip').map(async (id) => { if (!files.get(id)?.n) { const p = files.get(id) ?? load(id); files.set(id, p); files.set(id, await p); } }));

/** Cut a garment open along a clean line: [kind, x or half width, height, slope]. 1 = slit in the skirt from height down, 2 = low neckline, 3 = open back.
 *  [4, 0, 0, 0] = a net: its holes stay open everywhere, so it is only ever listed together with closed pieces worn under it. */
const openAt = (cut, x, y, z) => cut && (cut[0] === 1 ? z > -0.04 && y < cut[2] && Math.abs(x - cut[1]) < (cut[2] - y) * cut[3] + 0.01 : (cut[0] === 2 ? z > 0 : z < 0) && y > cut[2] && Math.abs(x) < cut[1] + (y - cut[2]) * cut[3]);
/** Add a garment to the figure being built. o: lift (cm further out), c (colour instead of its own), rough, metal, sheer, cut */
/** distance of every point of a garment from the nearest skin point */
function standoff(P, n, B) { const d = new Float32Array(n), m = B.length / 3; for (let i = 0; i < n; i++) { const x = P[i * 3] * K, y = P[i * 3 + 1] * K, z = P[i * 3 + 2] * K; let b = 9; for (let j = 0; j < m; j++) { const dy = B[j * 3 + 1] - y; if (dy > 0.06 || dy < -0.06) continue; const q = (B[j * 3] - x) ** 2 + dy * dy + (B[j * 3 + 2] - z) ** 2; if (q < b) b = q; } d[i] = Math.sqrt(b); } return d; }
// Use fit asset IDs here (some differ from the menu IDs). The lining and
// the seated cloth solver must agree about which pieces are skirts.
export const FLOWS = new Set([
  'pleatmini', 'jeanskirt', 'miniskirt', 'bodymini', 'skater', 'tieredmini',
  'polkaskirt', 'asymskirt', 'fullskirt', 'sarong', 'skating', 'haltermini',
  'haltermidi', 'frillparty', 'slitgown', 'goddess', 'qipao', 'minitube',
  'tubedress', 'mfmini', 'cocktail', 'keyhole', 'haltertwo', 'leopardmini',
  'longsleeve', 'ballet', 'evening', 'ballgown',
]);
export function sewOn(ctx, hero, id, o = {}) {
  if (id === 'bikinislip') return o.close ? ctx.skirtBrief() : ctx.onyxBrief();   // close: worn under a dress
  if (!FLOWS.has(id) || o.sheer) return sew(ctx, hero, id, o); const was = ctx.covered.slice(), g = sew(ctx, hero, id, o), P = g.attributes.position.array, T = ctx.real.J.thighL[1]; let bot = 9, a = 9, b = -9; for (let i = 0; i < P.length; i += 3) { bot = Math.min(bot, P[i + 1]); if (Math.abs(P[i + 1] - T + 0.15) < 0.05) { a = Math.min(a, P[i + 2]); b = Math.max(b, P[i + 2]); } }
  if (b > a) { g.userData.shell = { top: T + 0.12, bot, zc: (a + b) / 2 }; ctx.loose ??= new Uint8Array(was.length); for (let i = 0; i < was.length; i++) if (ctx.covered[i] && !was[i]) ctx.loose[i] = 1; } return g;
}
// Clip the five imported crop tops in rest space, before doubling the lining.
// Each crossing gets a shared vertex with interpolated UVs and bone weights.
const cropTops = new Set(['retrotop','tubetop','croptank','sportbra','highcrop']);
function shortFront(f, body, amount, hip, hem) {
  const P = f.pos[body], edge = (x,y,z) => {
    const a = Math.min(1, Math.max(0, (z+.045)/.12));
    const front = a*a*(3-2*a);
    return y - hip - hem(x,z,.025 + .294*amount - .22*(1-front) - .05*Math.max(0,Math.abs(x)-.12));
  };
  const dist = Array.from({length:f.n}, (_,i)=>edge(P[3*i]*K,P[3*i+1]*K,P[3*i+2]*K));
  const p=[], uv=[], si=[], sw=[], idx=[], seen=new Map();
  function point(a,b=a) {
    if (a>b) [a,b]=[b,a];
    const key=a*f.n+b;
    if (seen.has(key)) return seen.get(key);
    const v=p.length/3, t=a===b ? 0 : dist[a]/(dist[a]-dist[b]);
    seen.set(key,v);
    for (const [src,out,n] of [[P,p,3],[f.uv,uv,2]])
      for(let j=0;j<n;j++) out.push(src[n*a+j]*(1-t)+src[n*b+j]*t);
    const weights=new Map();
    for (const [i,w] of [[a,1-t],[b,t]]) for(let j=4*i;j<4*i+4;j++)
      weights.set(f.si[j],(weights.get(f.si[j])??0)+w*f.sw[j]);
    const best=[...weights].sort((a,b)=>b[1]-a[1]);
    for(let k=0;k<4;k++){si.push(best[k]?.[0]??0);sw.push(best[k]?.[1]??0);}
    return v;
  }
  for(let i=0;i<f.idx.length;i+=3) {
    const face=[];
    for(let j=0;j<3;j++) {
      const a=f.idx[i+j], b=f.idx[i+(j+1)%3];
      if(dist[a]>=0) face.push(point(a));
      if(dist[a]*dist[b]<0) face.push(point(a,b));
    }
    for(let j=2;j<face.length;j++) idx.push(face[0],face[j-1],face[j]);
  }
  const pos=f.pos.slice(); pos[body]=p;
  return {...f, pos, uv, si, sw, idx, n:p.length/3, t:idx.length/3, edge};
}
function sew(ctx, hero, id, o = {}) {
  let f = files.get(id); if (!f?.n) throw new Error('not loaded: ' + id);
  const body = HERO[hero] ?? 3;
  if (ctx.crop && cropTops.has(id)) f = shortFront(f,body,ctx.crop,ctx.real.J.hips[1],ctx.hem);
  const n = f.n, P = f.pos[body], pos = new Array(n * 6), nor = new Float32Array(n * 3), lift = (o.lift ?? 0) / 100;
  const key = new Map(), w = new Uint32Array(n); for (let i = 0; i < n; i++) { const k = P[i * 3] + ',' + P[i * 3 + 1] + ',' + P[i * 3 + 2]; if (!key.has(k)) key.set(k, i); w[i] = key.get(k); }   // smooth across the seams of the picture
  for (let k = 0; k < f.idx.length; k += 3) { const a = f.idx[k] * 3, b = f.idx[k + 1] * 3, c = f.idx[k + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], q = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; for (const i of [a, b, c]) { const j = w[i / 3] * 3; for (let e = 0; e < 3; e++) nor[j + e] += q[e]; } }
  // Leave ease for the waistband, fading to the original cut at the hem
  // and upper torso. Use the same offset on both sides of the fabric.
  const skirt = FLOWS.has(id), hip = ctx.real.J.hips[1];
  const N2 = new Array(n * 6); for (let i = 0; i < n; i++) { const j = w[i] * 3, room = skirt ? 0.009 * Math.exp(-(((P[i*3+1]*K - hip + 0.045)/0.107)**2)) : 0, l = Math.hypot(nor[j], nor[j + 1], nor[j + 2]) || 1; for (let e = 0; e < 3; e++) { const v = nor[j + e] / l, p = P[i * 3 + e] * K + v * (lift + room); N2[i * 3 + e] = v; N2[(n + i) * 3 + e] = -v; pos[i * 3 + e] = p; pos[(n + i) * 3 + e] = p - v * 0.0025; } }
  let idx = Array.from(f.idx); if (o.close) { const far = (f.far ??= {}); far[body] ??= standoff(P, n, ctx.real.P); idx = idx.filter((_, k) => { const t = k - k % 3; return !(far[body][f.idx[t]] > o.close || far[body][f.idx[t + 1]] > o.close || far[body][f.idx[t + 2]] > o.close); }); }   /* worn under a dress: no bows and loops */ const t = idx.length; for (let k = 0; k < t; k += 3) idx.push(n + idx[k], n + idx[k + 2], n + idx[k + 1]); const sw = Array.from(f.sw), si = Array.from(f.si); for (let i = 0; i < n * 4; i += 4) { const s = sw[i] + sw[i + 1] + sw[i + 2] + sw[i + 3] || 1; for (let e = 0; e < 4; e++) sw[i + e] /= s; }   // the stored shares are rounded: made to add up to one again, or every point strays by some millimetres
  const g = ctx.rig.addSkinned({ pos, nor: N2, idx, si: [...si, ...si], sw: [...sw, ...sw] }, 0xffffff, { rough: o.rough ?? 0.8, metal: o.metal ?? 0, outline: 0, sheer: !!o.sheer }), C = g.attributes.color.array, col = o.c != null ? new THREE.Color(o.c) : new THREE.Color().setRGB(...f.m.avg, THREE.SRGBColorSpace);
  for (let i = 0; i < n * 2; i++) { const s = i < n ? 1 : 0.6; C[i * 3] = col.r * s; C[i * 3 + 1] = col.g * s; C[i * 3 + 2] = col.b * s; }
  g.userData.fit = { f, own: o.c == null, cut: o.cut }; const B = ctx.real.P, H = f.hide[body], open = (x,y,z) => (f.edge && f.edge(x,y,z)<.028) || openAt(o.cut,x,y,z), main = (S, W, i) => { let m = 0; for (let e = 1; e < 4; e++) if (W[i * 4 + e] > W[i * 4 + m]) m = e; return S[i * 4 + m]; }, worn = new Set(); for (let i = 0; i < n; i++) worn.add(main(f.si, f.sw, i)); /* a wrist that rests beside the hip is not inside the shorts */ if (!o.sheer) for (let i = 0; i < nBody; i++) if (H[i >> 3] >> (i & 7) & 1 && (!LIMB.has(main(ctx.real.SI, ctx.real.SW, i)) || worn.has(main(ctx.real.SI, ctx.real.SW, i))) && !open(B[i * 3], B[i * 3 + 1], B[i * 3 + 2])) ctx.covered[i] = 1; if (!o.sheer) behind(ctx, f, pos, (i) => open(B[i * 3], B[i * 3 + 1], B[i * 3 + 2])); return g;
}
const LEGS = new Set(['jeans', 'bootcut', 'skinny', 'cargo', 'denimshorts', 'palazzo', 'ruffleflare', 'romper']);   // closed between the legs
/** The triangles of a garment around a height, in steps of two centimetres. */
function around(all, y) { const m = (all.by ??= new Map()), k = Math.floor(y / 0.02); if (!m.has(k)) m.set(k, all.filter(([, a, b]) => b > k * 0.02 - 0.09 && a < k * 0.02 + 0.11).map((t) => t[0])); return m.get(k); }
/** Skin with cloth hanging in front of it, on the lower chest and around the hips, is hidden too: a fuller figure or a step would push it through. */
function behind(ctx, f, pos, open) {
  const { P, N: Q, SI, SW, J } = ctx.real, H = J.hips[1], all = []; let hem = 9; for (let i = 0; i < f.n; i++) hem = Math.min(hem, pos[i * 3 + 1]); const lo = Math.max(H - 0.24, hem + 0.06);
  for (let k = 0; k < f.idx.length; k += 3) { const v = [f.idx[k] * 3, f.idx[k + 1] * 3, f.idx[k + 2] * 3], y = v.map((i) => pos[i + 1]), a = Math.min(...y), b = Math.max(...y); if (b > lo - 0.1 && a < 1.7) all.push([v, a, b]); } if (!all.length) return;
  for (let i = 0; i < nBody; i++) {
    if (ctx.covered[i]) continue; const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], chest = ctx.def?.real && y > 1.45 && y < 1.6 && z > 0.02 && Math.abs(x) < 0.2; if ((!chest && !(y > lo && y < H + 0.1)) || open(i)) continue; if (LEGS.has(f.id) && y < H - 0.03 && Math.abs(x) < 0.07) { ctx.covered[i] = 1; continue; } const T = around(all, y); let arm = 0; for (let e = 0; e < 4; e++) if (LIMB.has(SI[i * 4 + e])) arm += SW[i * 4 + e]; if (arm > 120) continue; const dx = Q[i * 3], dy = Q[i * 3 + 1], dz = Q[i * 3 + 2];
    for (const [a, b, c] of T) {
      const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2], px = dy * vz - dz * vy, py = dz * vx - dx * vz, pz = dx * vy - dy * vx, det = ux * px + uy * py + uz * pz; if (Math.abs(det) < 1e-10) continue;
      const tx = x - pos[a], ty = y - pos[a + 1], tz = z - pos[a + 2], s = (tx * px + ty * py + tz * pz) / det; if (s < 0 || s > 1) continue; const qx = ty * uz - tz * uy, qy = tz * ux - tx * uz, qz = tx * uy - ty * ux, t = (dx * qx + dy * qy + dz * qz) / det; if (t < 0 || s + t > 1) continue; const h = (vx * qx + vy * qy + vz * qz) / det; if (h > -0.012 && h < 0.09) { ctx.covered[i] = 1; break; }
    }
  }
}

const HEAD = `varying vec4 vUv4;
uniform mediump sampler2DArray uTex; uniform vec3 uAvg[${MAXL}]; uniform vec4 uCut[${MAXL}];
float hs(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }`;
const BODY = `
if (vUv4.z > -.5) {
  int ly = int(vUv4.z + .5); vec4 ct = uCut[ly]; float dy = step(1.5, vUv4.w), gd = vUv4.w - 2. * dy;
  if (ct.x > .5) { bool op = ct.x < 1.5 ? (vBind.z > -.04 && vBind.y < ct.z && abs(vBind.x - ct.y) < (ct.z - vBind.y) * ct.w) : vBind.y > ct.z && (ct.x < 2.5 ? vBind.z > 0. : vBind.z < 0.) && abs(vBind.x) < ct.y + (vBind.y - ct.z) * ct.w; if (op) discard; }
  vec4 tx = texture(uTex, vec3(vUv4.xy, vUv4.z)); float th = .5; if (ct.x > 3.5) th = mix(.5, fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))), smoothstep(.012, .04, length(fwidth(vUv4.xy)))); if (max(tx.a, smoothstep(.2, .6, gd)) < th) discard;
  vec3 a = uAvg[ly]; vec3 r = (tx.rgb + .015) / (a + .015); float l = pow(dot(r, vec3(.3, .6, .1)), .75); diffuseColor.rgb *= clamp(mix(r, mix(vec3(l), r, .12), dy), 0., 3.2);
}
if (kd > 20) {   // printed cloth, drawn around the body
  int mk2 = kd - 20; float cx = vBind.y > 1.32 && abs(vBind.x) > .2 ? sign(vBind.x) * .19 : 0.; float an = atan(vBind.x - cx, vBind.z) / 6.28318; vec3 c0 = diffuseColor.rgb;
  if (mk2 == 1) { vec2 q = vec2(an * 14., vBind.y * 14.), f = fract(q); float b = (step(.5, f.x) + step(.5, f.y)) * .5, tw = .5 + .5 * sin((q.x + q.y) * 90.); c0 *= mix(.3, 1.35, b) * (.92 + .1 * tw); vec2 ln = smoothstep(.035, .015, abs(f - .25)) + .6 * smoothstep(.03, .012, abs(f - .75)); diffuseColor.rgb = mix(c0, vec3(.72, .66, .55), clamp(ln.x + ln.y, 0., 1.) * .5); }
  else if (mk2 == 2) { vec2 q = vec2(an * 26., vBind.y * 26.), id = floor(q); float m = 9., h = 0.; vec2 dv = vec2(0.); for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) { vec2 g = id + vec2(i, j), s = vec2(mod(g.x + 13., 26.), g.y); vec2 p = g + .5 + (vec2(hs(s), hs(s + 5.)) - .5) * .6 - q; float d = length(p * vec2(1., .8 + .5 * hs(s + 9.))); if (d < m) { m = d; h = hs(s + 3.); dv = p; } } float a2 = atan(dv.y, dv.x), rg = smoothstep(.47, .4, m + .05 * sin(a2 * 3. + h * 6.)), inr = smoothstep(.27, .21, m), gap = smoothstep(.55, .8, sin(a2 * 2. + h * 9.)); diffuseColor.rgb = mix(c0, c0 * .42, inr); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.012, .008, .006), rg * (1. - inr) * (1. - gap)); }
  else if (mk2 == 3) { vec2 q = vec2(an * 12., vBind.y * 12.), id = floor(q); for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) { vec2 g = id + vec2(i, j), s = vec2(mod(g.x + 12., 12.), g.y); vec2 p = q - g - .5 - (vec2(hs(s), hs(s + 4.)) - .5) * .5; float r = length(p), t = atan(p.y, p.x) + hs(s + 2.) * 6., pe = .2 + .08 * cos(t * 5.), k = hs(s + 7.); vec3 fc = k < .4 ? vec3(.75, .08, .06) : k < .75 ? vec3(.8, .3, .12) : vec3(.75, .16, .3); vec2 lf = (p - vec2(.26, -.2)) * mat2(.8, .6, -1.4, 1.9); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.09, .2, .06), smoothstep(.02, .0, length(lf) - .12)); diffuseColor.rgb = mix(diffuseColor.rgb, fc * (.7 + 1.6 * r), smoothstep(.02, .0, r - pe)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.8, .5, .06), smoothstep(.02, 0., r - .06)); } }
  else if (mk2 == 4) { vec2 q = vec2(an * 24., vBind.y * 24.); q.x += .5 * mod(floor(q.y), 2.); float d = length(fract(q) - .5); diffuseColor.rgb = mix(c0, dot(c0, vec3(.3, .6, .1)) > .3 ? vec3(.015) : vec3(.86), smoothstep(.24, .2, d)); }
}
`;
/** After the figure is built: give its material the pictures and the prints. */
export function pictures(g, parts, B, J, real) {
  const fits = parts.filter((p) => p.userData.fit && !p.userData.sheer), n = g.mesh.geometry.attributes.position.count, U = new Float32Array(n * 4); for (let i = 0; i < n; i++) U[i * 4 + 2] = -1;
  const list = [], guard = guardOf(B, J), avg = Array.from({ length: MAXL }, () => new THREE.Vector3(1, 1, 1)), cut = Array.from({ length: MAXL }, () => new THREE.Vector4());
  for (const p of fits) {
    if (list.length >= MAXL) break; const { f, cut: q } = p.userData.fit, at = p.userData.at[1], pos = p.attributes.position.array, ly = (p.userData.fit.ly = list.length), c = new THREE.Color().setRGB(...f.m.avg, THREE.SRGBColorSpace); list.push(f); if (q) cut[ly].set(...q); avg[ly].set(c.r, c.g, c.b);
    for (let i = 0; i < f.n * 2; i++) { const s = i % f.n, k = (at + i) * 4; U[k] = f.uv[s * 2] / 4096; U[k + 1] = f.uv[s * 2 + 1] / 4096; U[k + 2] = ly; U[k + 3] = f.m.holes && q?.[0] !== 4 ? Math.min(1, guard(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2], 0)) : 0; }
  }
  if (real) for (const p of parts) { const q = p.userData.face, a = p.userData.at?.[1]; if (!q || q.kind === -1) continue; const c = p.attributes.position.count, k = q.kind === -2 ? 32000 : 16000; for (let i = 0; i < c; i++) { const s = i % q.n; U[(a + i) * 4] = q.uv[s * 2] / k; U[(a + i) * 4 + 1] = q.uv[s * 2 + 1] / k; U[(a + i) * 4 + 2] = q.kind; } }
  const L = Math.max(1, list.length), size = list.some((f) => f.px) ? PX : 1, data = new Uint8Array(size * size * 4 * L).fill(255);
  list.forEach((f, i) => { const o = i * size * size; if (!f.px) { for (let k = 0; k < size * size; k++) for (let e = 0; e < 3; e++) data[(o + k) * 4 + e] = f.m.avg[e] * 255; return; } for (let y = 0; y < size; y++) data.set(f.px.subarray((size - 1 - y) * size * 4, (size - y) * size * 4), (o + y * size) * 4); });
  const T = new THREE.DataArrayTexture(data, size, size, L); T.format = THREE.RGBAFormat; T.colorSpace = THREE.SRGBColorSpace; T.wrapS = T.wrapT = THREE.RepeatWrapping; T.magFilter = THREE.LinearFilter; T.minFilter = THREE.LinearMipmapLinearFilter; T.generateMipmaps = true; T.anisotropy = 4; T.needsUpdate = true;
  const at = new THREE.BufferAttribute(U, 4); g.mesh.geometry.setAttribute('aUv', at); const m = g.mesh.material, base = m.onBeforeCompile, k0 = m.customProgramCacheKey();
  m.onBeforeCompile = (s, r) => {
    base.call(m, s, r); Object.assign(s.uniforms, { uTex: { value: T }, uAvg: { value: avg }, uCut: { value: cut } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aUv; varying vec4 vUv4;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvUv4 = aUv;');
    if (real) { Object.assign(s.uniforms, { uSkin: { value: real.skin }, uHair: { value: real.hair }, uBrowT: { value: real.brow }, uLash: { value: real.lash }, uSkinAvg: { value: real.avg }, uRoot: { value: real.root }, uAge: { value: real.age ?? 0 }, uLipK: { value: real.lipK }, uDeep: { value: real.deep } }); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uSkin, uHair, uBrowT, uLash; uniform vec3 uSkinAvg, uRoot; uniform float uLipK, uDeep, uAge; float skL = 1.;').replace('if (kd == 1) { ', REAL_GLSL + 'if (kd == 1) { ').replace('outgoingLight += uRim * fr * uRimAmt;', 'float hr = vUv4.z < -2.5 ? 1. : 0.; outgoingLight *= mix(1., mix(.35, 1., smoothstep(-.35, .35, dot(normalize(vNormal), normalize(vViewPosition)))), hr); outgoingLight += uRim * fr * uRimAmt * (1. - hr) * mix(1., .35, skinK);').replace('float roughnessFactor =', 'if (skinK > .5) { bmpH = skL; bmpK = .0010 * (1. - .97 * smoothstep(.07,.15,vBind.z) * (1. - smoothstep(.19,.26,abs(vBind.y-1.56)))) * (.2 + .8 * uDeep) * clamp(1.5 - px * 200., 0., 1.); }\nfloat roughnessFactor ='); }
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + HEAD).replace('float laceK = 0.;', BODY + 'float laceK = 0.;').replace('if (kd > 10)', 'if (kd > 10 && kd < 21)');
  };
  if (real) { m.alphaToCoverage = true; m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.ZeroFactor; m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneFactor;   /* soft edges by coverage; the picture itself stays opaque */ g.mesh.children.forEach((o) => { if (o.material?.side === THREE.BackSide) o.visible = false; }); }
  m.customProgramCacheKey = () => k0 + '-fit1' + (real ? 'r' : ''); m.needsUpdate = true; const old = g.dispose?.bind(g); g.dispose = () => { T.dispose(); old?.(); };
  /** Dyed cloth keeps its folds and seams, not its old hue. */
  g.tone = (p, dyed) => { const q = p.userData.fit; if (q?.ly == null) return; const a = p.userData.at[1]; for (let i = 0; i < q.f.n * 2; i++) { const k = (a + i) * 4 + 3, v = U[k] >= 1.5 ? U[k] - 2 : U[k]; U[k] = v + (dyed || !q.own ? 2 : 0); } at.needsUpdate = true; };
}
