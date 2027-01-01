// The time of day and the weather as they look: sun, moon, colours, rain. The camp decides the hour; this only draws it.
import * as THREE from 'three';
import { U } from './water.js';
const ss = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, C = (h) => new THREE.Color(h);
const SUN = C(0xfff3e2), LOW = C(0xff9a52), MOON = C(0x9cc4ff), SKY = C(0xcfe6ff), SKYN = C(0x3a5f9a), GROUND = C(0xd6c2a6), GROUNDN = C(0x1c2a40), GREY = C(0xb9c6cf), tmp = new THREE.Color();
export class Sky {
  constructor(scene) {
    this.hemi = new THREE.HemisphereLight(0xcfe6ff, 0xd0a878, 1.5); this.sun = new THREE.DirectionalLight(0xffe2b4, 3.1); const s = this.sun; s.castShadow = true; s.shadow.mapSize.set(1536, 1536); s.shadow.bias = -0.0006; s.shadow.normalBias = 0.03; Object.assign(s.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 70 });
    this.glow = new THREE.PointLight(0x62dcff, 0, 12, 1.5); scene.add(this.hemi, s, s.target, this.glow); this.rain = rain(); scene.add(this.rain); this.night = 0;
  }
  /** hour 6..30, clouds 0..1, wet 0..1 (rain falling) */
  set(hour, clouds = 0, wet = 0) {
    const h = hour < 6.5 ? hour + 24 : hour, night = ss(18.6, 19.7, h) * (1 - ss(29.1, 30.2, h)), dusk = Math.min(1, Math.exp(-(((h - 18.5) / 0.95) ** 2)) + 0.7 * Math.exp(-(((h - 30.3) / 0.8) ** 2)) + (hour < 9 && hour >= 6.5 ? 0.35 * (1 - ss(6.5, 9, hour)) : 0)), day = Math.min(1, Math.max(0, (hour - 6) / 13));
    this.night = night; U.uNight.value = night; U.uDusk.value = dusk * (1 - clouds * 0.6); U.uCloud.value = clouds; U.uRain.value = wet;
    if (night > 0.5) U.uSun.value.set(0.34, 0.62, -0.6).normalize(); else U.uSun.value.set(-Math.cos(Math.PI * day) * 0.62, 0.34 + 0.55 * Math.sin(Math.PI * day), -0.6).normalize();
    const edge = Math.min(1, Math.abs(night - 0.5) * 4);                                                 // sun and moon swap while both are dim
    this.sun.color.copy(SUN).lerp(LOW, dusk * 0.8).lerp(MOON, night > 0.5 ? 1 : 0); this.sun.intensity = edge * (night > 0.5 ? 1.15 : 3.1 - dusk * 0.8) * (1 - clouds * 0.62);
    this.hemi.color.copy(SKY).lerp(tmp.copy(LOW), dusk * 0.28).lerp(GREY, clouds * 0.7).lerp(SKYN, night); this.hemi.groundColor.copy(GROUND).lerp(GROUNDN, night); this.hemi.intensity = (1.9 + clouds * 0.25) * (1 - night) + 0.85 * night; return this;
  }
  follow(x, z) { const s = this.sun; s.target.position.set(Math.round(x), 0, Math.round(z)); s.position.copy(s.target.position).addScaledVector(U.uSun.value, 32); }
  update(cam, glowAt, strength) { this.rain.visible = U.uRain.value > 0.02; if (this.rain.visible) this.rain.material.uniforms.uC.value.copy(cam.position); this.glow.intensity = strength * this.night * 16; this.glow.position.set(glowAt.x, 0.75, glowAt.z); U.uGlow.value.set(glowAt.x, glowAt.z, strength * this.night); }
}
function rain() {
  const N = 420, g = new THREE.BufferGeometry(), p = new Float32Array(N * 12), q = new Float32Array(N * 8), ix = [];
  for (let i = 0; i < N; i++) { const a = Math.random(), b = Math.random(), c = Math.random(); for (let k = 0; k < 4; k++) { p.set([a, b, c], i * 12 + k * 3); q.set([k & 1 ? 1 : -1, k >> 1], i * 8 + k * 2); } ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2); }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aQ', new THREE.BufferAttribute(q, 2)); g.setIndex(ix);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uTime: U.uTime, uRain: U.uRain, uNight: U.uNight, uC: { value: new THREE.Vector3() } },
    vertexShader: `attribute vec2 aQ; uniform float uTime; uniform vec3 uC; varying float vA; void main(){ vec3 B=vec3(18.,13.,24.); vec3 w=mod(position*B+vec3(0.,-uTime*(17.+position.x*5.),0.)-uC,B)-B*.5+uC; w.z-=8.; vA=1.-aQ.y; w+=vec3(.05,.62,0.)*aQ.y; vec4 v=viewMatrix*vec4(w,1.); v.x+=aQ.x*.0016*-v.z; gl_Position=projectionMatrix*v; }`,
    fragmentShader: `uniform float uRain,uNight; varying float vA; void main(){ gl_FragColor=vec4(mix(vec3(.82,.9,.96),vec3(.3,.42,.6),uNight),uRain*.5*vA); }` })); m.frustumCulled = false; m.renderOrder = 9; m.visible = false; return m;
}
