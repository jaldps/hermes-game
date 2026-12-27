// The two places: a runway hall (endless or with a front) and a photo studio. Everything is generated.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { createPeople, BENCH } from './people.js';
import { createSitter } from './sitter.js';
export const VENUES = [
  { n: 'Noir & Gold', hall: 0x07070b, fog: 0x07070b, floor: 0x17161b, slab: 0x1c1a20, strip: 0xffc65c, beam: 0xffe2a8, arch: 0xd8a848, key: 0xfff0d8, rim: 0xffb060, people: 0x24222b },
  { n: 'Neon Club', hall: 0x0a0418, fog: 0x12062a, floor: 0x140a26, slab: 0x1a1030, strip: 0xff3fae, beam: 0x7a5cff, arch: 0x2de2ff, key: 0xffe8f4, rim: 0x40c8ff, people: 0x241640 },
  { n: 'White Gallery', hall: 0xcfd2d8, fog: 0xdadde2, floor: 0xb8bcc4, slab: 0xf4f4f2, strip: 0xffffff, beam: 0xffffff, arch: 0xe6e8ec, key: 0xffffff, rim: 0xffffff, people: 0x53565f },
  { n: 'Rooftop Sunset', hall: 0xe88a5a, fog: 0xf0a070, floor: 0x5a3a48, slab: 0xe8d8c8, strip: 0xffe0a0, beam: 0xffc090, arch: 0x8a3a5a, key: 0xffd8a8, rim: 0xff6a7a, people: 0x4a2c3c },
  { n: 'Emerald Garden', hall: 0x04140f, fog: 0x062018, floor: 0x0c2a20, slab: 0x0f3428, strip: 0x7dffb8, beam: 0xc8ffd8, arch: 0x2a8a5a, key: 0xf4ffe8, rim: 0x60e0a0, people: 0x183a2c },
];
export const BACKDROPS = [['Pearl', 0xdedbd8, 0xb9b4b2], ['Blush', 0xf0b8c4, 0xc98494], ['Sky', 0x9cc8ee, 0x5a8cc0], ['Scarlet', 0xc02840, 0x6a1020], ['Charcoal', 0x3c3e46, 0x17181c], ['Lilac', 0xb49af0, 0x6a4cb8], ['Sand', 0xe2c49a, 0xa8804c], ['Emerald', 0x1f8a6a, 0x0b4030]];
export const LIGHTS = [
  { n: 'Beauty', hemi: 1.0, env: 0.55, key: [0xfff2e4, 3.0, -2.5, 6, 6], rim: [0xffffff, 1.4, 4, 5, -6] },
  { n: 'Drama', hemi: 0.18, env: 0.16, key: [0xfff0e0, 4.6, -6, 5, 2.5], rim: [0xa8c4ff, 3.2, 5, 4, -5] },
  { n: 'Golden hour', hemi: 0.55, env: 0.4, key: [0xffb468, 4.0, -6, 3, 5], rim: [0xff7a5a, 2.6, 5, 4, -5] },
  { n: 'Neon', hemi: 0.35, env: 0.22, key: [0xff5ab4, 3.4, -5, 4, 4], rim: [0x35c8ff, 5.0, 5, 4, -2] },
];
const L = 12, SLAB = 1.9, H = 0.5;
const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z), plain = (l) => mergeGeometries(l.map((g) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); return g; }));
const rnd = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
export function createHall({ sub = 'MODELING' } = {}) {
  const root = new THREE.Group(), M = { slab: new THREE.MeshStandardMaterial({ roughness: 0.16, metalness: 0.25 }), strip: new THREE.MeshBasicMaterial({ toneMapped: false }), arch: new THREE.MeshStandardMaterial({ roughness: 0.3, metalness: 0.7 }), lamp: new THREE.MeshBasicMaterial({ toneMapped: false }), bench: new THREE.MeshStandardMaterial({ roughness: 0.7 }), floor: new THREE.MeshStandardMaterial({ roughness: 0.6 }), beam: new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, vertexColors: true, fog: false }) };
  M.beam.onBeforeCompile = (s) => {   // thin near the camera, gone far away: many beams in a row must not add up to a white wall
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vD;').replace('#include <project_vertex>', '#include <project_vertex>\nvD = -mvPosition.z;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vD;').replace('#include <opaque_fragment>', 'diffuseColor.a *= smoothstep(4., 11., vD) * smoothstep(34., 12., vD);\n#include <opaque_fragment>');
  };
  const G = { slab: box(SLAB * 2, H, L, 0, -H / 2, 0).toNonIndexed(), strip: plain([box(0.05, 0.05, L, SLAB - 0.02, -0.02, 0), box(0.05, 0.05, L, -SLAB + 0.02, -0.02, 0), box(0.03, 0.1, L, SLAB + 0.01, -H + 0.08, 0), box(0.03, 0.1, L, -SLAB - 0.01, -H + 0.08, 0)]) }, r = rnd(77), W = 6.4, TOP = 6.6;
  G.arch = plain([box(0.16, TOP + H, 0.16, W, (TOP - H) / 2, 0), box(0.16, TOP + H, 0.16, -W, (TOP - H) / 2, 0), box(W * 2 + 0.16, 0.16, 0.16, 0, TOP, 0), box(W * 2 + 0.16, 0.1, 0.1, 0, TOP - 0.45, 0), ...Array.from({ length: 13 }, (_, i) => box(0.05, 0.45, 0.05, -W + i * W / 6, TOP - 0.22, 0)), box(0.1, 0.1, L, 2.6, TOP, L / 2), box(0.1, 0.1, L, -2.6, TOP, L / 2)]);
  const lamps = [], beams = []; for (const x of [2.6, -2.6]) for (const z of [0, L / 3, L * 2 / 3]) { lamps.push(new THREE.CylinderGeometry(0.16, 0.2, 0.12, 14).translate(x, TOP - 0.18, z)); const h = TOP - 0.2, c = new THREE.CylinderGeometry(0.14, 1.0, h, 18, 1, true).translate(0, -h / 2, 0).rotateZ(-Math.sign(x) * 0.28).translate(x, TOP - 0.2, z).toNonIndexed(), p = c.attributes.position, a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) a.fill(0.13 * Math.max(0, p.getY(i) / TOP) ** 1.7, i * 3, i * 3 + 3); c.setAttribute('color', new THREE.BufferAttribute(a, 3)); c.deleteAttribute('uv'); beams.push(c); }
  G.lamp = plain(lamps); G.beam = mergeGeometries(beams);
  G.bench = plain([1, -1].flatMap((s) => [box(0.5, 0.09, L - 0.3, s * 3.17, -H + BENCH - 0.045, 0), ...[-5, -2.5, 0, 2.5, 5].map((z) => box(0.4, BENCH - 0.09, 0.08, s * 3.17, -H + (BENCH - 0.09) / 2, z))])); const crowd = createPeople(H); root.add(crowd.root); const sitter = createSitter(); root.add(sitter.root);
  const seg = (parts) => { const g = new THREE.Group(); for (const k of parts) { const m = new THREE.Mesh(G[k], M[k]); m.receiveShadow = k === 'slab'; if (k === 'beam') { m.renderOrder = 5; m.name = 'beam'; } g.add(m); } root.add(g); return g; };
  const segs = Array.from({ length: 6 }, () => seg(['slab', 'strip', 'bench', 'arch', 'lamp', 'beam'])), floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 120).rotateX(-Math.PI / 2).translate(0, -H, 0), M.floor); root.add(floor);
  // the front of a real show: rounded end, press pit, wall with the name and a door
  const front = new THREE.Group(), end = new THREE.Mesh(new THREE.CylinderGeometry(SLAB, SLAB, H, 40, 1, false, -Math.PI / 2, Math.PI).translate(0, -H / 2, 0), M.slab), ring = new THREE.Mesh(new THREE.TorusGeometry(SLAB - 0.02, 0.028, 8, 40, Math.PI).rotateX(Math.PI / 2).translate(0, -0.015, 0), M.strip), cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; end.receiveShadow = true;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; const wall = new THREE.Mesh(new THREE.PlaneGeometry(13, 6.5).translate(0, 2.75, 0), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, fog: false })), press = crowd.press; front.add(end, ring, wall, press); root.add(front);
  // camera flashes in the audience
  const nF = 90, fp = new Float32Array(nF * 3), fs = new Float32Array(nF); for (let i = 0; i < nF; i++) { const s = i % 2 ? 1 : -1; fp.set([s * (2.9 + r() * 1.5), 0.55 + r() * 0.5, (r() - 0.5) * L * 4], i * 3); fs[i] = r() * 97; }
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(fp, 3)); fg.setAttribute('seed', new THREE.BufferAttribute(fs, 1)); const fm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, amt: { value: 0.35 }, px: { value: 1 } }, vertexShader: 'attribute float seed; uniform float t, amt, px; varying float k; float h(float x){return fract(sin(x*127.1)*43758.5);} void main(){ float c = t * 1.6 + seed; float w = floor(c), f = fract(c); k = step(1. - amt * .22, h(w + seed)) * exp(-f * 16.); vec4 p = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * p; gl_PointSize = k > .02 ? min(150., px * 900. / -p.z) * (.4 + .6 * k) : 0.; }', fragmentShader: 'varying float k; void main(){ vec2 d = gl_PointCoord - .5; float r = length(d) * 2.; float s = exp(-r * r * 14.) * 1.6 + exp(-r * r * 3.) * .22 + max(0., 1. - abs(d.x) * 60.) * max(0., 1. - r) * .5 + max(0., 1. - abs(d.y) * 60.) * max(0., 1. - r) * .5; gl_FragColor = vec4(vec3(1., .98, .94) * s * k * smoothstep(1., .7, r), 1.); }' }), flashes = new THREE.Points(fg, fm); flashes.frustumCulled = false; flashes.renderOrder = 6; root.add(flashes);
  function logo(v) {
    const c = cv.getContext('2d'), css = (h) => '#' + h.toString(16).padStart(6, '0'), g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, css(v.hall)); g.addColorStop(1, css(v.slab)); c.fillStyle = g; c.fillRect(0, 0, 1024, 512); const light = v.hall > 0x808080; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.shadowColor = css(v.strip); c.shadowBlur = light ? 0 : 34; c.fillStyle = css(light ? v.people : v.strip); c.font = "118px 'Bungee', sans-serif"; c.fillText('BRAWL GIRLS', 512, 120, 940); c.shadowBlur = light ? 0 : 16; c.fillStyle = css(light ? v.arch === 0xe6e8ec ? 0x9a7a3a : v.arch : 0xffffff); c.font = "600 46px 'Fredoka', sans-serif"; try { c.letterSpacing = '26px'; } catch (e) { /* older engines */ } c.fillText(sub, 525, 205, 900); try { c.letterSpacing = '0px'; } catch (e) { /* idem */ }
    c.shadowBlur = 0; c.fillStyle = '#05050a'; c.fillRect(400, 268, 224, 244); c.strokeStyle = css(v.strip); c.lineWidth = 7; c.strokeRect(400, 268, 224, 260); tex.needsUpdate = true;
  }
  const at = new THREE.Vector3();
  return {
    root, L, H, SLAB, z0: -11, z1: 11, venue: null,
    setVenue(i) { const v = VENUES[i % VENUES.length]; this.venue = v; M.slab.color.set(v.slab); M.strip.color.set(v.strip); M.arch.color.set(v.arch); M.lamp.color.set(v.beam); crowd.color.set(v.people).lerp(new THREE.Color(0xffffff), v.hall > 0x808080 ? 0.9 : 0.5); M.bench.color.set(v.slab).multiplyScalar(0.6); M.floor.color.set(v.floor); M.beam.color.set(v.beam); M.beam.opacity = v.hall > 0x808080 ? 0.12 : 0.5; logo(v); return v; },
    setMode(endless) { this.endless = endless; front.visible = !endless; if (!endless) { const n = 2; segs.forEach((g, i) => { g.visible = i < n; g.position.z = (i - (n - 1) / 2) * L; }); end.position.z = ring.position.z = n * L / 2; wall.position.z = -n * L / 2 - 0.02; press.position.z = n * L / 2 + 4.6; press.rotation.y = 0; floor.position.z = 0; } else segs.forEach((g) => (g.visible = true)); },
    crowd, sitter, update(dt, z, camZ, look = 0, x = 0) { crowd.update(dt, at.set(x, 1.4, z), camZ + look * 8, this.endless); sitter.update(dt, camZ, this.endless); fm.uniforms.t.value += dt; if (this.endless) { const c = Math.round((z * 0.55 + camZ * 0.45) / L); segs.forEach((g, i) => { g.position.z = (c + i - Math.floor(segs.length / 2)) * L; }); flashes.position.z = c * L; floor.position.z = c * L; } else flashes.position.z = 0; },
    set flash(k) { fm.uniforms.amt.value = k; }, get flash() { return fm.uniforms.amt.value; }, setPx(p) { fm.uniforms.px.value = p; }, setLow(low) { root.traverse((o) => { if (o.name === 'beam') o.visible = !low; }); },
  };
}
export function createStudio() {
  const root = new THREE.Group(), R = 2.6, D = 5.2, pts = []; for (let i = 0; i <= 10; i++) pts.push([0, D + 9 - i * 1.65]); const s = []; s.push([14, 0]); s.push([-D + R, 0]); for (let i = 1; i <= 14; i++) { const a = i / 14 * Math.PI / 2; s.push([-D + R - Math.sin(a) * R, R - Math.cos(a) * R]); } s.push([-D, 12]);
  const pos = [], idx = []; s.forEach(([z, y]) => pos.push(-22, y, z, 22, y, z)); for (let i = 0; i < s.length - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ roughness: 0.92, side: THREE.DoubleSide }), sweep = new THREE.Mesh(g, m); sweep.receiveShadow = true; root.add(sweep); const lo = new THREE.Color();
  m.onBeforeCompile = (sh) => { sh.uniforms.uLo = { value: lo }; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = position;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform vec3 uLo;').replace('#include <color_fragment>', 'float gd = length(vec2(vW.x, (vW.y - 2.2) * 1.15 + min(0., vW.z + 2.) * .2)); diffuseColor.rgb = mix(diffuseColor.rgb, uLo, smoothstep(1.2, 9., gd));'); };
  return { root, sweep, set(i) { const [, a, b] = BACKDROPS[i % BACKDROPS.length]; m.color.set(a); lo.set(b); return b; }, /** the sweep turns with the camera, so there is always backdrop behind the models */ face(az) { root.rotation.y = az; } };
}
