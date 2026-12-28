// Packs Ridgeline's riders: the realistic women (body, figure steps and faces that Brawl Girls: Modeling used) and the men of Bake.java.
// Usage: java tools/body/Bake.java <MakeHuman dir> <tmp> riders
//        node tools/body/riders.mjs <tmp> <dir with real.bin and real.json> web/games/downhill/riders
// The women's files left the project with that game: git show 3eabd05:web/games/fashionlife/real/real.bin (and real.json).
import fs from 'fs'; import zlib from 'zlib';
const [bake, real, out] = process.argv.slice(2), K = 2.6 / 32000, U = 1e-5, buf = (b) => b.buffer.slice(b.byteOffset, b.byteOffset + b.length);
const mj = JSON.parse(fs.readFileSync(bake + '/riders.json')), mb = buf(fs.readFileSync(bake + '/riders.bin')), R = JSON.parse(fs.readFileSync(real + '/real.json')), rb = buf(zlib.gunzipSync(fs.readFileSync(real + '/real.bin')));
const N = mj.verts, M0 = R.n * 6 + R.m * 6 + R.t * 6, man = (id) => Float32Array.from(new Int16Array(mb, mj.chars[id].off, N * 3), (v) => v * K);
const old = (k) => { const e = R.morphs[k], i = new Uint16Array(rb.slice(M0 + e.at, M0 + e.at + e.n * 2)), d = new Int16Array(rb.slice(M0 + e.at + e.n * 2, M0 + e.at + e.n * 8)), o = new Float32Array(N * 3); for (let q = 0; q < e.n; q++) for (let c = 0; c < 3; c++) o[i[q] * 3 + c] = d[q * 3 + c] * U; return o; };
const parts = []; let at = 0; const put = (a) => { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength), r = at; parts.push(b); at += b.length; if (at % 4) { parts.push(Buffer.alloc(4 - at % 4)); at += 4 - at % 4; } return r; };
const whole = (P) => put(Int16Array.from(P, (v) => Math.round(v / K)));
/** only the points that move: their numbers, then how far */
const step = (d, J) => { const i = [], v = []; for (let k = 0; k < N; k++) { const q = [0, 1, 2].map((c) => Math.round(d[k * 3 + c] / U)); if (q.some((x) => Math.abs(x) > 2)) { if (q.some((x) => Math.abs(x) > 32767)) throw new Error('step too long'); i.push(k); v.push(...q); } } const e = { n: i.length, i: put(Uint16Array.from(i)), d: put(Int16Array.from(v)) }; if (J) e.J = J; return e; };
const sub = (a, b) => a.map((v, i) => v - b[i]), jd = (a, b) => { const o = {}; for (const k in a) { const d = a[k].map((v, c) => +(v - b[k][c]).toFixed(5)); if (d.some((x) => Math.abs(x) > 1e-4)) o[k] = d; } return o; };
const fix = (J) => Object.fromEntries(Object.entries(J).map(([k, v]) => [k, v.map((x) => +x.toFixed(4))]));
const res = { verts: N, k: K, u: U, f: { steps: {}, faces: {} }, m: { steps: {}, faces: {} } };
// women: her body was made for high heels; the difference between f5 and f6 of the bake puts it on flat feet
const flat = sub(man('f6'), man('f5')), P0 = Float32Array.from(new Int16Array(rb, 0, N * 3), (v) => v * K), Jf = {}, a5 = mj.chars.f5.J, a6 = mj.chars.f6.J;
for (const k in R.J) Jf[k] = R.J[k].map((v, c) => v + a6[k][c] - a5[k][c]); res.f.at = whole(P0.map((v, i) => v + flat[i])); res.f.J = fix(Jf);
for (const k of ['bust', 'waist', 'hips', 'glutes', 'thighs', 'calves', 'arms']) for (const s of '+-') res.f.steps[k + s] = step(old(k + s)); for (const k of ['shoulders+', 'tone+']) res.f.steps[k] = step(old(k));
for (const k of ['natural', 'noelle', 'anna', 'alina', 'walking', 'kira', 'amara']) res.f.faces[k] = { ...step(old('f_' + k)), eye: R.morphs['f_' + k].eye };
// men
const m = ['m0', 'm1', 'm2', 'm3', 'm4', 'm5'].map(man), J = (id) => mj.chars[id].J; res.m.at = whole(m[0]); res.m.J = fix(J('m0'));
['muscle', 'shoulders', 'arms', 'waist', 'legs'].forEach((k, i) => { res.m.steps[k] = step(sub(m[i + 1], m[i]), jd(J('m' + (i + 1)), J('m' + i))); });
const head = fs.readFileSync(out + '/base/bodies/bodies.bin'), T = JSON.parse(fs.readFileSync(out + '/base/bodies/bodies.json')).tris * 6, HEAD = 5, hw = Float32Array.from({ length: N }, (_, i) => { let s = 0; for (let c = 0; c < 4; c++) if (head[T + i * 4 + c] === HEAD) s += head[T + N * 4 + i * 4 + c]; return s / 255; });
res.m.faces.plain = { n: 0, i: 0, d: 0, eye: [0, 0, 0] };
for (let h = 1; h < 6; h++) { const P = man('h' + h), A = J('h' + h).head, B = J('m0').head, d = new Float32Array(N * 3); for (let i = 0; i < N; i++) if (hw[i] > 0.01) for (let c = 0; c < 3; c++) d[i * 3 + c] = hw[i] * (P[i * 3 + c] - A[c] - m[0][i * 3 + c] + B[c]); res.m.faces['h' + h] = { ...step(d), eye: J('h' + h).eyeL.map((v, c) => +(v - A[c] - J('m0').eyeL[c] + B[c]).toFixed(5)) }; }
fs.writeFileSync(out + '/riders.bin', Buffer.concat(parts)); fs.writeFileSync(out + '/riders.json', JSON.stringify(res)); console.log('riders.bin', at, 'json', JSON.stringify(res).length);
