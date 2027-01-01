// Renderer, lights, sky dome (gradient + sun + clouds), distant mountain rings, sea, post grade pass.
import * as THREE from 'three';
import './surface.js';   // first: it changes the fog of every material
import { noiseTexture } from './textures.js';
import { makeNoise } from './rng.js';

export const R = { renderer: null, scene: null, camera: null, sun: null, hemi: null, quality: 'high', shiny: [], closeUp: false, basePR: 1, prScale: 1, sky: null, mountains: [], sea: null, sunDir: new THREE.Vector3(), post: null, fx: { speed: 0, blur: 0, flash: 0, sat: 1.12, con: 1.06, warm: new THREE.Vector3(1.03, 1, 0.96), vig: 0.32 } };

export function initRender(canvas, quality) {
  R.quality = quality;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
  // Keep low-quality rendering GPU-bound work proportional to a small device
  // framebuffer. A quarter-pixel-count target is a large gain on mobile GPUs.
  R.basePR = Math.min(window.devicePixelRatio || 1, quality === 'low' ? 0.8 : 1.75);
  renderer.setPixelRatio(R.basePR);
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = quality !== 'low';
  renderer.shadowMap.type = THREE.PCFShadowMap;
  R.renderer = renderer;
  R.scene = new THREE.Scene();
  R.camera = new THREE.PerspectiveCamera(66, window.innerWidth / window.innerHeight, 0.15, 5000);
  R.hemi = new THREE.HemisphereLight('#cfe4ff', '#5a6b3a', 1.0); R.scene.add(R.hemi);
  const sun = new THREE.DirectionalLight('#fff0d8', 3.4);
  sun.castShadow = quality !== 'low';
  const sm = quality === 'low' ? 1024 : 1536; sun.shadow.mapSize.set(sm, sm);
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.035; sun.shadow.radius = 3;
  const sc = sun.shadow.camera; sc.near = 1; sc.far = 260; sc.left = -26; sc.right = 26; sc.top = 26; sc.bottom = -26;
  R.scene.add(sun); R.scene.add(sun.target); R.sun = sun;
  renderer.shadowMap.autoUpdate = false;   // drawn every other frame, see renderFrame
  setupPost();
  return R;
}

// ------------------------------------------------------------------ biome atmosphere
export function applyBiome(b, seed) {
  const s = R.scene;
  const fog = new THREE.Color(b.fog);
  s.fog = new THREE.Fog(fog, b.fogNear, b.fogFar);
  s.background = fog.clone();
  R.hemi.color.set(b.hemiSky); R.hemi.groundColor.set(b.hemiGnd); R.hemi.intensity = b.hemiI * 1.45;
  R.sun.color.set(b.sun); R.sun.intensity = b.sunI;
  const el = THREE.MathUtils.degToRad(b.sunEl), az = THREE.MathUtils.degToRad(b.sunAz);
  R.sunDir.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).normalize();
  R.renderer.toneMappingExposure = b.exposure;
  // what glossy things mirror: the same sky, over ground in the colours of the place
  if (R.quality !== 'low') {
    if (R.envRT) R.envRT.dispose();
    const pm = new THREE.PMREMGenerator(R.renderer);
    const es = new THREE.Scene(), ball = new THREE.Mesh(new THREE.SphereGeometry(10, 48, 24), skyMaterial(b, true)); es.add(ball);
    R.envRT = pm.fromScene(es, 0.015); R.env = R.envRT.texture; pm.dispose(); ball.geometry.dispose(); ball.material.dispose();
  } else R.env = null;
  for (const m of R.shiny) { m.envMap = R.env; m.needsUpdate = true; }
  // Low quality draws a plain gradient instead of shading a full-screen
  // procedural sky and several horizon rings every frame.
  if (R.sky) { s.remove(R.sky); R.sky.geometry.dispose(); R.sky.material.dispose(); }
  R.sky = null;
  if (R.quality !== 'low') {
    R.sky = new THREE.Mesh(new THREE.SphereGeometry(4000, 48, 24), skyMaterial(b, false));
    R.sky.renderOrder = -10; R.sky.frustumCulled = false; s.add(R.sky);
  } else {   // light version: a plain gradient worked out at the corners of a coarse dome
    const g = new THREE.SphereGeometry(3000, 16, 12), p = g.attributes.position, col = new Float32Array(p.count * 3), top = new THREE.Color(b.skyTop).lerp(fog, 0.18), q = new THREE.Color(); for (let i = 0; i < p.count; i++) q.copy(fog).lerp(top, Math.pow(THREE.MathUtils.clamp(p.getY(i) / 3000, 0, 1), 0.7)).toArray(col, i * 3); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    R.sky = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false })); R.sky.renderOrder = -10; R.sky.frustumCulled = false; s.add(R.sky);
  }
  // mountains
  for (const m of R.mountains) { s.remove(m); m.geometry.dispose(); m.material.dispose(); }
  R.mountains = R.quality === 'low' ? [] : buildMountains(b, seed);
  R.mountains.forEach(m => s.add(m));
  if (R.sea) { s.remove(R.sea); R.sea = null; }
  if (b.mountains === 'sea' && R.quality !== 'low') { R.sea = buildSea(b); s.add(R.sea); }
  R.fx.sat = b.mountains === 'mesa' ? 0.96 : b.mountains === 'hills' ? 1.0 : 1.06; R.fx.con = 1.08;
  R.fx.warm.set(...(b.mountains === 'mesa' ? [1.02, 1.0, 0.97] : b.mountains === 'hills' ? [1.03, 1.0, 0.97] : b.mountains === 'sea' ? [1.0, 1.0, 1.01] : [1.02, 1.0, 0.98]));
  if (R.post) { const u = R.post.mat.uniforms; u.uSat.value = R.fx.sat; u.uCon.value = R.fx.con; u.uWarm.value.copy(R.fx.warm); }
}

/** the sky: scattering that thickens towards the horizon and glows around the sun, and clouds lit from the sun's side. env: the version that is mirrored, with ground below */
function skyMaterial(b, env) {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, defines: env ? { ENV: 1 } : {},
    uniforms: { uTop: { value: new THREE.Color(b.skyTop) }, uHor: { value: new THREE.Color(b.skyHor) }, uGnd: { value: new THREE.Color(b.fog) }, uLand: { value: new THREE.Color(b.hemiGnd).multiplyScalar(0.55) }, uSun: { value: R.sunDir.clone() }, uSunCol: { value: new THREE.Color(b.sun) }, uClouds: { value: b.clouds }, tNoise: { value: noiseTexture() }, uTime: { value: 0 } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); vec4 p = modelViewMatrix*vec4(position,1.0); gl_Position = projectionMatrix*p; gl_Position.z = gl_Position.w*0.99999; }',
    fragmentShader: `uniform vec3 uTop, uHor, uGnd, uLand, uSun, uSunCol; uniform float uClouds, uTime; uniform sampler2D tNoise; varying vec3 vD;
      float cover(vec2 p) { return texture2D(tNoise, p).r * 0.55 + texture2D(tNoise, p * 2.7 + 0.3).r * 0.29 + texture2D(tNoise, p * 7.1 + 0.6).r * 0.16; }
      void main(){
        vec3 d = normalize(vD); float h = max(d.y, 0.0), mu = dot(d, uSun), sd = max(mu, 0.0);
        float air = exp(-h * 3.4), thick = exp(-h * 9.0);                                     // how much air the view goes through
        vec3 c = mix(uTop * (0.62 + 0.38 * air), uHor, pow(air, 1.35));
        c *= 0.86 + 0.14 * mu * mu;                                                          // blue light spreads to both sides of the sun
        float g = 0.78, mie = (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * mu, 1.5);          // dust throws it forward
        c += uSunCol * (min(mie, 14.0) * (0.022 + 0.05 * thick) + 0.1 * thick * sd * sd);
        c = mix(c, uGnd * (0.92 + 0.16 * sd), thick * 0.45);
        #ifdef ENV
          float land = smoothstep(0.09, 0.02, d.y + 0.05 * (texture2D(tNoise, vec2(atan(d.x, d.z) * 0.9, 0.2)).r - 0.3)); c = mix(c, uLand * (0.7 + 0.9 * max(0.0, -d.y)), land); c += uSunCol * pow(sd, 350.0) * 18.0;
        #else
          if (uClouds > 0.0 && d.y > 0.0) {
            vec2 p = d.xz / (h + 0.16) * 0.15 + vec2(uTime * 0.0016, 0.0); p += (texture2D(tNoise, p * 0.9 + 0.17).rg - 0.5) * 0.05; vec2 q = uSun.xz * 0.02;
            float n = cover(p), n2 = cover(p + q), lo = 0.66 - uClouds * 0.24, cl = smoothstep(lo, lo + 0.22, n) * smoothstep(0.02, 0.22, h), body = clamp((n2 - lo) * 3.2, 0.0, 1.0);
            vec3 lit = mix(vec3(1.0), uSunCol, 0.35) * 1.12, dark = mix(uHor, uTop, 0.35) * 0.66; vec3 cc = mix(lit, dark, body * 0.75); cc += uSunCol * pow(sd, 10.0) * (1.0 - body) * 0.7;   // thin edges shine next to the sun
            c = mix(c, mix(cc, c, thick * 0.6), cl * 0.9);
          }
          c += uSunCol * (pow(sd, 1800.0) * 14.0 + pow(sd, 90.0) * 0.25);
        #endif
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
}

function buildMountains(b, seed) {
  const N = makeNoise(seed * 5 + 9); const out = [];
  const layers = b.mountains === 'sea' ? [[2600, 0.9, 120]] : [[1500, 0.55, 1], [2200, 0.75, 1], [3100, 0.88, 1]];
  layers.forEach(([rad, haze], li) => {
    const seg = 320, g = new THREE.BufferGeometry(); const pos = [], hf = [], idx = [];
    for (let i = 0; i <= seg; i++) {
      const a = i / seg * Math.PI * 2; const cx = Math.cos(a) * 3, cz = Math.sin(a) * 3;
      let h;
      if (b.mountains === 'alpine') h = 230 + 470 * Math.pow(N.ridge(cx * 0.9 + li * 7, cz * 0.9, 4), 1.7) * (0.72 + 0.28 * N.n2(cx * 0.5 + li, cz * 0.5));
      else if (b.mountains === 'mesa') { const v = N.fbm(cx * 1.3 + li * 5, cz * 1.3, 4); h = 70 + 260 * (v > 0.05 ? 0.75 + 0.1 * N.n2(cx * 5, cz * 5) : Math.max(0, (v + 0.25) * 2.2) * 0.75); }
      else if (b.mountains === 'hills') h = 130 + 260 * (0.5 + 0.5 * N.fbm(cx * 0.9 + li * 3, cz * 0.9, 4));
      else h = Math.max(0, N.fbm(cx * 2.2, cz * 2.2, 4) - 0.18) * 520;
      h *= rad / 2200;
      pos.push(Math.cos(a) * rad, -500, Math.sin(a) * rad, Math.cos(a) * rad, h, Math.sin(a) * rad);
      hf.push(0, h / (rad / 2200) / 700, 0, h / (rad / 2200) / 700);
      if (i < seg) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('hf', new THREE.Float32BufferAttribute(hf, 2)); g.setIndex(idx);
    const rock = b.mountains === 'mesa' ? '#b65a34' : b.mountains === 'hills' ? '#7a6a48' : b.mountains === 'sea' ? '#8a8a70' : '#5a6a7a';
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
      fog: false, side: THREE.DoubleSide, depthWrite: true,
      uniforms: { uSunC: { value: new THREE.Color(b.sun) }, uRock: { value: new THREE.Color(rock) }, uHaze: { value: new THREE.Color(b.skyHor) }, uFog: { value: new THREE.Color(b.fog) }, uK: { value: haze }, uSnow: { value: b.mountains === 'alpine' ? 1 : 0 }, uMesa: { value: b.mountains === 'mesa' ? 1 : 0 }, uSun: { value: R.sunDir.clone() }, tNoise: { value: noiseTexture() } },
      vertexShader: 'attribute vec2 hf; varying float vH; varying float vY; varying vec3 vP; void main(){ vH = hf.y; vec4 w = modelMatrix*vec4(position,1.0); vP = position; vY = position.y; vec4 p = viewMatrix*w; gl_Position = projectionMatrix*p; gl_Position.z = min(gl_Position.z, gl_Position.w*0.99998); }',
      fragmentShader: `uniform vec3 uRock, uHaze, uFog, uSun, uSunC; uniform float uK, uSnow, uMesa; uniform sampler2D tNoise; varying float vH; varying float vY; varying vec3 vP;
        void main(){
          // gullies run down the slopes; the side that faces the sun is lighter
          float ang = atan(vP.z, vP.x) * 12.0, yy = vY * 0.0016; vec2 q = vec2(ang * 0.5, yy); float n = texture2D(tNoise, q).r; vec2 p = vec2(ang * 1.1 + n * 0.35, yy * 1.7 + n * 0.2), e = vec2(0.012, 0.0);
          float n2 = texture2D(tNoise, p).r * 0.65 + texture2D(tNoise, p * vec2(2.7, 2.1) + 0.3).r * 0.35, ridge = n2 - 0.5; vec3 dir = normalize(vec3(vP.x, 0.0, vP.z)), sl = normalize(vec3(uSun.x, 0.0, uSun.z));
          float way = dot(cross(dir, vec3(0.0, 1.0, 0.0)), sl), face = (texture2D(tNoise, p + e).r - texture2D(tNoise, p - e).r) * way;
          vec3 c = uRock * (0.72 + 0.55 * n2) * clamp(0.92 - 0.25 * dot(dir, sl) + face * 2.6, 0.4, 1.5);
          if (uSnow > 0.5) { float sn = smoothstep(0.5, 0.6, vH + (n - 0.5) * 0.3 + ridge * 0.45); c = mix(c, vec3(0.93, 0.95, 1.0) * clamp(0.86 + face * 1.8, 0.55, 1.1), sn); }
          if (uMesa > 0.5) { float band = fract(vY * 0.025 + n * 0.3); c *= 0.85 + 0.25 * smoothstep(0.3, 0.6, band); }
          float hz = clamp(uK + (1.0 - uK) * (1.0 - smoothstep(-40.0, 240.0, vY)) * 0.9, 0.0, 1.0);
          float sg = max(dot(normalize(vP), uSun), 0.0); vec3 hc = uHaze + uSunC * (0.1 * sg * sg + 0.32 * pow(sg, 9.0)); c = mix(c, hc, hz);
          c = mix(c, uFog, smoothstep(30.0, -120.0, vY));
          gl_FragColor = vec4(c, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }));
    m.frustumCulled = false; m.renderOrder = -5 + li; m.userData.layer = li;
    out.push(m);
  });
  return out;
}

function buildSea(b) {
  const g = new THREE.PlaneGeometry(9000, 9000, 1, 1); g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    fog: false,
    uniforms: { uTime: { value: 0 }, uFog: { value: new THREE.Color(b.skyHor) }, uTop: { value: new THREE.Color(b.skyTop) }, uCam: { value: new THREE.Vector3() }, uSun: { value: R.sunDir.clone() }, tNoise: { value: noiseTexture() } },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
    fragmentShader: `uniform float uTime; uniform vec3 uFog, uTop, uCam, uSun; uniform sampler2D tNoise; varying vec3 vW;
      void main(){
        vec2 p = vW.xz;
        float d = length(vW.xz - uCam.xz), fine = 1.0 / (1.0 + d * 0.012);
        vec2 s1 = texture2D(tNoise, p * 0.004 + vec2(uTime * 0.004, 0.0)).rg, e = vec2(0.006, 0.0); float a0 = texture2D(tNoise, p * 0.021 - vec2(0.0, uTime * 0.01)).r, ax = texture2D(tNoise, p * 0.021 - vec2(0.0, uTime * 0.01) + e).r, ay = texture2D(tNoise, p * 0.021 - vec2(0.0, uTime * 0.01) + e.yx).r;
        vec3 n = normalize(vec3((a0 - ax) * 2.4 * fine + (s1.r - 0.5) * 0.08, 1.0, (a0 - ay) * 2.4 * fine)), v = normalize(vW - uCam), r = reflect(v, n); float fr = 0.03 + 0.97 * pow(1.0 - max(dot(-v, n), 0.0), 5.0);
        vec3 c = mix(vec3(0.012, 0.085, 0.15), vec3(0.03, 0.2, 0.25), s1.r * 0.7 + a0 * 0.3); c = mix(c, mix(uFog, uTop, clamp(r.y * 1.6, 0.0, 1.0)), fr * 0.85);
        c += vec3(1.0, 0.92, 0.78) * pow(max(dot(r, uSun), 0.0), 220.0) * 9.0;
        c = mix(c, uFog, smoothstep(500.0, 3600.0, d));
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  m.frustumCulled = false; m.renderOrder = -4;
  return m;
}

export function updateAtmosphere(cam, t) {
  if (R.sky) { R.sky.position.copy(cam.position); if (R.sky.material.uniforms) R.sky.material.uniforms.uTime.value = t; }
  for (const m of R.mountains) m.position.set(cam.position.x, cam.position.y - 160 - m.userData.layer * 40, cam.position.z);
  if (R.sea) { R.sea.material.uniforms.uTime.value = t; R.sea.material.uniforms.uCam.value.copy(cam.position); }
}
export function setSeaLevel(y) { if (R.sea) R.sea.position.y = y; }

/** keep the sun's shadow frustum tight around the focus point */
export function updateSun(focus) {
  const s = R.sun;
  s.target.position.copy(focus);
  s.position.copy(focus).addScaledVector(R.sunDir, 120);
  s.target.updateMatrixWorld();
}

// ------------------------------------------------------------------ post: MSAA HDR picture -> glow of what is brighter than white (a quarter of the size, two small passes) -> speed blur, grade, vignette -> ACES -> sRGB
const FULL = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
function setupPost() {
  const sz = new THREE.Vector2(); R.renderer.getDrawingBufferSize(sz);
  const rt = new THREE.WebGLRenderTarget(sz.x, sz.y, { type: THREE.HalfFloatType, samples: R.quality === 'low' ? 0 : 2 }), small = () => new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false }), b1 = small(), b2 = small();
  const pass = (fragmentShader, uniforms) => new THREE.ShaderMaterial({ uniforms, vertexShader: FULL, fragmentShader, depthTest: false, depthWrite: false, toneMapped: false });
  const pick = pass(`uniform sampler2D t; uniform vec2 px; varying vec2 vUv; vec3 s(vec2 o) { vec3 c = min(texture2D(t, vUv + o * px).rgb, vec3(12.0)); float m = max(c.r, max(c.g, c.b)); return c * smoothstep(1.25, 2.6, m) / (1.0 + 0.25 * m); } void main() { gl_FragColor = vec4((s(vec2(-1.0, -1.0)) + s(vec2(1.0, -1.0)) + s(vec2(-1.0, 1.0)) + s(vec2(1.0, 1.0))) * 0.25, 1.0); }`, { t: { value: rt.texture }, px: { value: new THREE.Vector2() } });
  const blur = pass(`uniform sampler2D t; uniform vec2 px; varying vec2 vUv; void main() { vec3 c = texture2D(t, vUv).rgb * 0.2; for (int i = 1; i < 5; i++) { float o = float(i) * 2.0 - 0.5, w = 0.19 * exp(-float(i * i) * 0.13); c += (texture2D(t, vUv + px * o).rgb + texture2D(t, vUv - px * o).rgb) * w; } gl_FragColor = vec4(c, 1.0); }`, { t: { value: null }, px: { value: new THREE.Vector2() } });
  const mat = new THREE.ShaderMaterial({
    uniforms: { tDiffuse: { value: rt.texture }, tGlow: { value: b1.texture }, uSat: { value: 1.12 }, uCon: { value: 1.06 }, uWarm: { value: new THREE.Vector3(1.03, 1, 0.96) }, uVig: { value: 0.32 }, uSpeed: { value: 0 }, uBlur: { value: 0 }, uFlash: { value: 0 }, uTime: { value: 0 }, uAspect: { value: 1 }, uFlashCol: { value: new THREE.Color(1, 1, 1) } },
    vertexShader: FULL,
    fragmentShader: `uniform sampler2D tDiffuse, tGlow; uniform float uSat, uCon, uVig, uSpeed, uBlur, uFlash, uTime, uAspect; uniform vec3 uWarm, uFlashCol; varying vec2 vUv;
      float h1(float n){ return fract(sin(n) * 43758.5453); }
      void main(){
        vec2 cc = vec2(0.5, 0.56); vec2 dv = vUv - cc;
        vec3 c = texture2D(tDiffuse, vUv).rgb;
        if (uBlur > 0.001) {   // the edges of the picture streak away from the point you ride towards; the rider stays sharp
          float r = length(dv * vec2(uAspect, 0.9)), keep = smoothstep(0.12, 0.3, length((vUv - vec2(0.5, 0.38)) * vec2(uAspect * 1.25, 0.8))), k = uBlur * smoothstep(0.16, 0.7, r) * keep * 0.05;
          if (k > 0.0004) { float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5; c += texture2D(tDiffuse, vUv - dv * k * (1.0 + j)).rgb + texture2D(tDiffuse, vUv - dv * k * (2.0 + j)).rgb + texture2D(tDiffuse, vUv - dv * k * (3.0 + j)).rgb; c *= 0.25; }
        }
        c += texture2D(tGlow, vUv).rgb * 0.55;
        float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
        c = mix(vec3(l), c, uSat * (1.0 - 0.25 * smoothstep(1.2, 4.0, l)));   // very bright things lose their colour, as on film
        c = max(vec3(0.0), (c - 0.18) * uCon + 0.18);
        c *= mix(mix(vec3(1.0), vec3(0.95, 0.99, 1.06), 0.7), uWarm, smoothstep(0.02, 0.5, l));   // cool shadows, warm light
        // speed lines
        if (uSpeed > 0.001) {
          vec2 p = dv * vec2(uAspect, 1.0); float ang = atan(p.y, p.x); float rad = length(p);
          float seg = floor(ang * 38.0); float rnd = h1(seg + floor(uTime * 14.0) * 7.13);
          float line = step(0.82, rnd) * smoothstep(0.38, 0.8, rad) * (1.0 - smoothstep(0.3, 0.5, abs(fract(ang * 38.0) - 0.5)));
          c = mix(c, vec3(1.0), line * uSpeed * 0.07);
        }
        float v = length(dv * vec2(uAspect * 0.9, 1.0));
        c *= 1.0 - uVig * smoothstep(0.35, 0.95, v);
        c = mix(c, uFlashCol, uFlash);
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    depthTest: false, depthWrite: false,
  });
  mat.toneMapped = true;
  const scene = new THREE.Scene(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); quad.frustumCulled = false; scene.add(quad);
  R.post = { rt, mat, scene, quad, pick, blur, b1, b2, cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1) };
}
/** riders throw their shadow with a much lighter version of their mesh (points closer than a few centimetres are joined; fewer of them when the camera is close) */
export function cheapShadow(rider) {
  const m = rider?.mesh; if (!m || m.userData.cheap) return; m.userData.cheap = true; let was = null, light = null, fine = null, of = null;
  m.onBeforeShadow = () => { const g = m.geometry; if (!g.index || !g.attributes.skinIndex) return; if (of !== g) { of = g; light = fine = null; } was = g.index; g.index = R.closeUp ? fine ||= joined(g, 0.022) : light ||= joined(g, 0.05); };
  m.onAfterShadow = () => { if (was) { m.geometry.index = was; was = null; } };
}
function joined(g, cell) {
  const p = g.attributes.position.array, si = g.attributes.skinIndex.array, ix = g.index.array, seen = new Map(), rep = new Uint32Array(p.length / 3), out = [], done = new Set(), q = (v) => (Math.round(v / cell) + 128) & 255;
  for (let i = 0; i < rep.length; i++) { const k = ((q(p[i * 3]) * 256 + q(p[i * 3 + 1])) * 256 + q(p[i * 3 + 2])) * 64 + (si[i * 4] & 63), r = seen.get(k); if (r === undefined) { seen.set(k, i); rep[i] = i; } else rep[i] = r; }
  for (let i = 0; i < ix.length; i += 3) { const a = rep[ix[i]], b = rep[ix[i + 1]], c = rep[ix[i + 2]]; if (a === b || b === c || a === c) continue; const lo = Math.min(a, b, c), hi = Math.max(a, b, c), key = (lo * 262144 + (a + b + c - lo - hi)) * 32768 + hi % 32768; if (!done.has(key)) { done.add(key); out.push(a, b, c); } }
  return new THREE.BufferAttribute(new Uint32Array(out), 1);
}
/** cars are one mesh coloured point by point; the colours tell lacquer, glass, tyres, wheel trims and lamps apart */
export function dressCar(m) {
  m.roughness = 1; m.envMapIntensity = 1.7; m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec3 cc = vColor.rgb; float isHead = step(0.95, cc.r), isTail = 1.0 - step(0.035, distance(cc, vec3(0.7454, 0.0232, 0.0130))), isGlass = 1.0 - step(0.006, distance(cc, vec3(0.0116, 0.0185, 0.0296))), isTyre = 1.0 - step(0.004, distance(cc, vec3(0.0086, 0.0091, 0.0110))), isRim = 1.0 - step(0.03, distance(cc, vec3(0.4851, 0.5149, 0.5647)));`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(mix(mix(0.24, 0.05, isGlass), 0.92, isTyre), 0.3, isRim);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = max(0.12 * (1.0 - isGlass) * (1.0 - isTyre), isRim * 0.9);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(1.0, 0.88, 0.66) * 2.6 * isHead + vec3(1.0, 0.03, 0.012) * 1.5 * isTail;')
      .replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\n#if defined(USE_ENVMAP) && defined(RE_IndirectDiffuse)\n iblIrradiance *= 0.3;\n#endif');
  }; m.customProgramCacheKey = () => 'car'; m.needsUpdate = true;
}
const _sz = new THREE.Vector2();
let frameN = 0;
export function renderFrame(t) {
  const r = R.renderer, P = R.post; if (++frameN % 2 || R.quality !== 'low' && R.prScale === 1) r.shadowMap.needsUpdate = true;
  if (R.quality === 'low') { r.setRenderTarget(null); r.render(R.scene, R.camera); return; }
  r.getDrawingBufferSize(_sz); const w = _sz.x, h = _sz.y, gw = Math.max(8, w >> 2), gh = Math.max(8, h >> 2);
  if (P.rt.width !== w || P.rt.height !== h) P.rt.setSize(w, h); if (P.b1.width !== gw || P.b1.height !== gh) { P.b1.setSize(gw, gh); P.b2.setSize(gw, gh); }
  const u = P.mat.uniforms; u.uSpeed.value = R.fx.speed; u.uBlur.value = Math.max(R.fx.blur, Math.min(0.42, R.fx.speed * 0.55)); u.uFlash.value = R.fx.flash; u.uTime.value = t; u.uAspect.value = w / h; u.uVig.value = R.fx.vig;
  r.setRenderTarget(P.rt); r.render(R.scene, R.camera); const sh = r.shadowMap.needsUpdate; r.shadowMap.needsUpdate = false;
  const go = (m, to) => { P.quad.material = m; r.setRenderTarget(to); r.render(P.scene, P.cam); };
  P.pick.uniforms.px.value.set(1 / w, 1 / h); go(P.pick, P.b1); const B = P.blur.uniforms; B.t.value = P.b1.texture; B.px.value.set(1 / gw, 0); go(P.blur, P.b2); B.t.value = P.b2.texture; B.px.value.set(0, 1 / gh); go(P.blur, P.b1);
  go(P.mat, null); r.shadowMap.needsUpdate = sh;
}
export function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  R.renderer.setPixelRatio(R.basePR * R.prScale);
  R.renderer.setSize(w, h, false); R.camera.aspect = w / h; R.camera.updateProjectionMatrix();
}
// adaptive resolution
let ftAcc = 0, ftN = 0, calm = 0;
export function adaptResolution(dt, headless) {
  if (headless) return;
  ftAcc += dt; ftN++;
  if (ftN >= 24) {
    const ft = ftAcc / ftN; ftAcc = 0; ftN = 0;
    let s = R.prScale;
    if (ft > 1 / 50 && s > 0.55) s = Math.max(0.55, s - (ft > 1 / 32 ? 0.2 : 0.08)); else if (ft < 1 / 58 && s < 1 && ++calm > 12) { calm = 0; s = Math.min(1, s + 0.05); }
    if (s !== R.prScale) { R.prScale = s; resize(); }
  }
}
