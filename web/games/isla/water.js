// Everything about looking through water: the sea floor shape, the tint shared by all that is submerged, and the surface.
import * as THREE from 'three';
import { ISLAND } from './config.js';
import { shore } from './sim.js';

export const U = { uTime: { value: 0 }, uCaustic: { value: null }, uWave: { value: null }, uSun: { value: new THREE.Vector3(-0.45, 0.72, -0.52).normalize() }, uNight: { value: 0 }, uDusk: { value: 0 }, uCloud: { value: 0 }, uRain: { value: 0 }, uGlow: { value: new THREE.Vector3() } };
/** Height of the sand for a given distance to the shoreline (positive = out at sea). */
export function bedOf(s) { return s < 0 ? Math.min(2.1, 0.02 - s * 0.19 - Math.min(0, s + 6) * 0.03) : -(0.16 * s + 1.9 * (1 - Math.exp(-s * 0.13))); }
export function bedAt(x, d) { const s = shore(x, d); return bedOf(s) + (Math.sin(x * 0.55 + d * 0.3) * Math.cos(d * 0.47 - x * 0.2)) * 0.16 * Math.min(1, Math.abs(s) / 5); }

const canvas = (n) => { const c = document.createElement('canvas'); c.width = c.height = n; return c; };
function tile(c, srgb) { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; }
/** Tiling web of light, like sun through ripples. */
function causticTexture(rng) {
  const n = 256, c = canvas(n), g = c.getContext('2d'), im = g.createImageData(n, n), K = 7, P = [];
  for (let i = 0; i < K * K; i++) P.push(((i % K) + 0.15 + rng() * 0.7) / K, (Math.floor(i / K) + 0.15 + rng() * 0.7) / K);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const wx = x / n + Math.sin(y / n * Math.PI * 4) * 0.018, wy = y / n + Math.sin(x / n * Math.PI * 4) * 0.018; let a = 9, b = 9; const cx = Math.floor(wx * K), cy = Math.floor(wy * K);
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const q = (((cy + j + K) % K) * K + ((cx + i + K) % K)) * 2; let dx = Math.abs(P[q] - wx), dy = Math.abs(P[q + 1] - wy); if (dx > 0.5) dx = 1 - dx; if (dy > 0.5) dy = 1 - dy; const h = Math.hypot(dx, dy); if (h < a) { b = a; a = h; } else if (h < b) b = h; }
    const v = Math.pow(Math.max(0, 1 - (b - a) * K * 1.5), 3.2) * 255, k = (y * n + x) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = v; im.data[k + 3] = 255;
  }
  g.putImageData(im, 0, 0); return tile(c);
}
/** Tiling normal map of small wind ripples: a sum of waves that fit the tile exactly. */
function waveTexture(rng) {
  const n = 256, c = canvas(n), g = c.getContext('2d'), im = g.createImageData(n, n), W = [];
  for (let i = 0; i < 26; i++) { const k = 2 + Math.floor(rng() * 13), a = rng() * 6.283; const fx = Math.round(Math.cos(a) * k), fy = Math.round(Math.sin(a) * k); if (fx || fy) W.push([fx * 6.2832 / n, fy * 6.2832 / n, rng() * 6.28, 0.9 / Math.hypot(fx, fy)]); }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let nx = 0, ny = 0; for (const w of W) { const q = Math.cos(w[0] * x + w[1] * y + w[2]) * w[3] * n / 6.28; nx += q * w[0]; ny += q * w[1]; } const k = (y * n + x) * 4; im.data[k] = 128 + nx * 42; im.data[k + 1] = 128 + ny * 42; im.data[k + 2] = 255; im.data[k + 3] = 255; }
  g.putImageData(im, 0, 0); return tile(c);
}
export function initWater(rng) { U.uCaustic.value = causticTexture(rng); U.uWave.value = waveTexture(rng); }

export const SHORE_GLSL = `float shoreD(vec2 p){ vec2 q=p-vec2(${ISLAND.cx.toFixed(1)},${ISLAND.cd.toFixed(1)}); float a=atan(q.x,q.y); return length(q)-${ISLAND.r.toFixed(1)}-sin(a*3.+.6)*.9-sin(a*7.)*.35; }\n`;
const DEEP_GLSL = `vec3 deepCol(float s){ vec3 c=mix(vec3(.045,.42,.44),vec3(.012,.19,.30),smoothstep(3.,26.,s)); return mix(c,vec3(.004,.045,.10),smoothstep(22.,74.,s)); }\n`;
/** what the hour and the clouds do to the colour of anything that is not lit by the lamps of the scene */
export const GRADE_GLSL = `uniform float uNight,uDusk,uCloud,uRain; uniform vec3 uGlow; vec3 grade(vec3 c){ c=mix(c,vec3(dot(c,vec3(.33)))*vec3(.84,.95,1.),uCloud*.6)*(1.-.3*uCloud); c*=mix(vec3(1.),vec3(1.12,.74,.62),uDusk*.8); return c*mix(vec3(1.),vec3(.05,.085,.17),uNight); }\n`;
const TINT_U = { uTime: U.uTime, uCaustic: U.uCaustic, uNight: U.uNight, uDusk: U.uDusk, uCloud: U.uCloud, uRain: U.uRain, uGlow: U.uGlow };
const TINT_GLSL = SHORE_GLSL + DEEP_GLSL + GRADE_GLSL + `uniform float uTime; uniform sampler2D uCaustic; varying vec3 vWP;
vec3 underwater(vec3 c){ float dep=-vWP.y; if(dep<=0.) return c; float s=shoreD(vec2(vWP.x,-vWP.z));
  vec2 p=vWP.xz+vWP.y*vec2(.5,.6); float k=min(texture2D(uCaustic,p*.16+uTime*vec2(.018,.011)).r,texture2D(uCaustic,p*.13-uTime*vec2(.013,.02)+.37).r);
  c*=1.+k*2.6*(1.-uNight)*(1.-.8*uCloud)*exp(-dep*.28)*smoothstep(.02,.5,dep);
  float vy=normalize(cameraPosition-vWP).y, path=dep/max(vy,.3); vec3 dc=mix(vec3(.035,.30,.38),deepCol(s),smoothstep(.16,.5,vy)); dc=grade(dc)+vec3(.0,.10,.15)*uGlow.z*exp(-dot(vWP.xz-uGlow.xy,vWP.xz-uGlow.xy)*.09);
  return c*exp(-path*vec3(.19,.06,.05))+dc*(1.-exp(-path*mix(.12,.25,smoothstep(8.,50.,s)))); }\n`;
/** Makes a material look submerged below y = 0. wiggle: GLSL that bends `transformed` (fish, sharks, weeds). */
export function submerge(mat, wiggle = '', uniforms = {}) {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, TINT_U, uniforms);
    const decl = 'varying vec3 vWP; uniform float uTime;\n' + Object.keys(uniforms).map((u) => `uniform float ${u};\n`).join('');
    sh.vertexShader = decl + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + wiggle)
      .replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 w=vec4(transformed,1.);\n#ifdef USE_INSTANCING\n w=instanceMatrix*w;\n#endif\n vWP=(modelMatrix*w).xyz; }');
    sh.fragmentShader = TINT_GLSL + sh.fragmentShader.replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb=underwater(gl_FragColor.rgb);\n#include <tonemapping_fragment>');
  };
  mat.customProgramCacheKey = () => 'sub' + wiggle + Object.keys(uniforms).join(); return mat;
}
/** The same tint on a material that already changes its own shader (the castaway). */
export function alsoSubmerge(mat) {
  const base = mat.onBeforeCompile, key = mat.customProgramCacheKey;
  mat.onBeforeCompile = (sh) => { base(sh); Object.assign(sh.uniforms, TINT_U);
    sh.vertexShader = 'varying vec3 vWP;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader = TINT_GLSL + sh.fragmentShader.replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb=underwater(gl_FragColor.rgb);\n#include <tonemapping_fragment>'); };
  mat.customProgramCacheKey = () => key() + 'sub'; return mat;
}
/** The surface itself: mostly clear from above, mirror-like far away, with foam where it meets the sand. */
export function makeSurface() {
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...U },
    vertexShader: `varying vec3 vP; uniform float uTime; void main(){ vec4 w=modelMatrix*vec4(position,1.); w.y+=sin(w.x*.35+uTime*.9)*.05+sin(w.z*.28-uTime*.7+w.x*.12)*.07; vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: SHORE_GLSL + DEEP_GLSL + GRADE_GLSL + `varying vec3 vP; uniform float uTime; uniform sampler2D uWave,uCaustic; uniform vec3 uSun;
    void main(){ float s=shoreD(vec2(vP.x,-vP.z)); vec2 p=vP.xz; vec3 E=cameraPosition-vP; float far=length(E); vec3 V=E/far;
      float low=1.-smoothstep(.1,.44,V.y); vec2 n=(texture2D(uWave,p*.11+uTime*vec2(.022,.014)).xy+texture2D(uWave,p*.043-uTime*vec2(.009,.016)).xy-1.)*mix(1.,.06,smoothstep(12.,75.,far));
      vec2 fine=(texture2D(uWave,p*.37+uTime*vec2(-.05,.04)).xy+texture2D(uWave,p*.61+uTime*vec2(.06,.03)).xy-1.)*(1.-smoothstep(10.,45.,far)); n=(n*.55+fine*.5)*(1.-.8*low); vec3 N=normalize(vec3(n.x*.34,1.,n.y*.34)); float f=.02+.98*pow(1.-max(dot(N,V),0.),5.); f=mix(f,.62+n.y*.5,low*.85);
      vec3 R=reflect(-V,N); R.y=abs(R.y); float az=pow(max(dot(normalize(R.xz),normalize(uSun.xz)),0.),10.); vec3 sky=mix(mix(vec3(.36,.68,.78),vec3(1.,.78,.55),az*.8),vec3(.26,.56,.78),smoothstep(0.,.55,R.y));
      float sun=pow(max(dot(R,uSun),0.),900.)*7.*(1.-.5*smoothstep(30.,120.,far))+pow(max(dot(R,uSun),0.),36.)*.16;
      // foam: a wash that runs up the sand and back, plus a broken line behind it
      float w=texture2D(uWave,p*.07+uTime*.01).x, run=sin(uTime*.75+p.x*.13)*.5+.5, edge=s+run*.55-.35;
      float web=texture2D(uCaustic,p*.19+uTime*.012).r, foam=(1.-smoothstep(.0,.55+w*.5,abs(edge-.25)))*(.55+.45*web);
      foam+=smoothstep(.55,.95,sin(s*1.35-uTime*.9+w*5.))*web*(1.-smoothstep(1.,6.5,s))*.75;
      float a=clamp(.1+f*.95+smoothstep(14.,90.,far)*.75,0.,1.); vec3 c=mix(mix(deepCol(s)*1.25+vec3(.02,.09,.10)*smoothstep(14.,60.,far),sky,clamp(f*1.1,0.,1.)),sky,.12);
      c=mix(c,vec3(.05,.36,.47)+sky*.3+n.y*.45,low*.8); sun*=1.-.85*uCloud; a=max(a,low*.93*smoothstep(4.,16.,s)); a=max(a,min(1.,sun)); c=mix(c,vec3(.97,.99,1.),clamp(foam,0.,1.)*.92); c=grade(c)+mix(vec3(1.,.9,.72),vec3(.42,.58,.85),uNight)*sun*mix(1.,.55,uNight);
      if(uRain>.01){ vec2 q=p*1.7,i=floor(q),u=fract(q)-.5; float h=fract(sin(dot(i,vec2(41.3,289.1)))*43758.5),t=fract(uTime*1.3+h*7.),r=length(u-vec2(h-.5,fract(h*13.)-.5)*.5); c+=vec3(.5,.58,.62)*smoothstep(.05,0.,abs(r-t*.42))*(1.-t)*uRain*(1.-smoothstep(12.,40.,far))*(1.-.8*uNight); }
      float gd=length(p-uGlow.xy), sp=texture2D(uCaustic,p*.34+n*.05+uTime*.02).r; float gl=uGlow.z*(exp(-gd*gd*.42)*(.18+1.1*sp)+exp(-gd*gd*.05)*sp*.22)+uNight*clamp(foam,0.,1.)*.1; c+=vec3(.06,.62,.9)*gl; a=max(a,min(.8,gl*1.1)); a=max(a,clamp(foam,0.,1.)*.9); a*=smoothstep(-1.1,-.15,s+run*.55);
      gl_FragColor=vec4(c,a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(900, 900, 70, 70).rotateX(-Math.PI / 2), m); mesh.position.set(0, 0, -60); mesh.renderOrder = 5; mesh.frustumCulled = false; return mesh;
}
