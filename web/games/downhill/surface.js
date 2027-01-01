// Shared surface shading for the landscape: packed detail maps (normal, height, roughness), a cheap sun highlight, light through leaves,
// and the haze (distance + height fog that glows towards the sun). Everything here is generated, nothing is loaded.
import * as THREE from 'three';

// ------------------------------------------------------------------ haze: replaces the plain fog of every material that is drawn into the HDR picture
const C = THREE.ShaderChunk;
C.fog_pars_vertex = '#ifdef USE_FOG\n varying vec3 vFogV;\n#endif';
C.fog_vertex = '#ifdef USE_FOG\n vFogV = mvPosition.xyz;\n#endif';
C.fog_pars_fragment = '#ifdef USE_FOG\n uniform vec3 fogColor; varying vec3 vFogV; uniform float fogNear; uniform float fogFar;\n#endif';
C.fog_fragment = `#ifdef USE_FOG
  float fogD = length(vFogV), fogFactor = smoothstep(fogNear, fogFar, fogD); vec3 fogC = fogColor;
  #if !defined(TONE_MAPPING) && (defined(LAMBERT) || defined(STANDARD)) && NUM_DIR_LIGHTS > 0
    vec3 fogDir = vFogV / max(fogD, 1e-3); float fogY = (vec4(vFogV, 0.0) * viewMatrix).y;
    float fogSun = max(dot(fogDir, directionalLights[0].direction), 0.0); fogSun = 0.16 * fogSun * fogSun + 0.5 * pow(fogSun, 9.0);   // dust lights up towards the sun
    float fogH = (1.0 - exp(-fogD * 0.9 / fogFar)) * clamp(0.62 - fogY * 0.02, 0.12, 1.0) * 0.5;   // and lies thicker in the hollows
    fogFactor = 1.0 - (1.0 - fogFactor) * (1.0 - fogH); fogC += directionalLights[0].color * 0.16 * fogSun;
  #endif
  gl_FragColor.rgb = mix(gl_FragColor.rgb, fogC, fogFactor);
#endif`;

// our maps keep the height where others keep z, so z is worked out from the other two
C.normal_fragment_maps = C.normal_fragment_maps.replace('mapN.xy *= normalScale;', 'mapN = vec3(mapN.xy * normalScale, sqrt(max(0.05, 1.0 - dot(mapN.xy, mapN.xy))));');

// soft shadow edge from four fixed samples; the built-in five are turned differently in each pixel, which shows as a fine grid on paint and skin
C.shadowmap_pars_fragment = C.shadowmap_pars_fragment.replace(/float phi = interleavedGradientNoise\([^;]*;\s*shadow = \([\s\S]*?\) \* 0\.2;/, `float q = radius * 0.36;
      shadow = ( texture( shadowMap, vec3( shadowCoord.xy + vec2( - q, - q ), shadowCoord.z ) ) + texture( shadowMap, vec3( shadowCoord.xy + vec2( q, - q ), shadowCoord.z ) )
        + texture( shadowMap, vec3( shadowCoord.xy + vec2( - q, q ), shadowCoord.z ) ) + texture( shadowMap, vec3( shadowCoord.xy + vec2( q, q ), shadowCoord.z ) ) ) * 0.25;`);

// ------------------------------------------------------------------ lighting: a Lambert base with an optional highlight (gRough, gSpec) and leaves that let light through (gTrans)
const LIT = C.lights_lambert_pars_fragment.replace(/void RE_Direct_Lambert[\s\S]*?\n\}/, `void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
    float nl = dot(geometryNormal, directLight.direction), d = saturate(nl);
    #ifdef LEAF
      float through = saturate(0.35 - nl * 0.65) * 0.42 + 0.95 * pow(saturate(-dot(geometryViewDir, directLight.direction)), 5.0);
      reflectedLight.directDiffuse += directLight.color * BRDF_Lambert(material.diffuseColor) * (d + gTrans * through * (0.35 + material.diffuseColor * 2.2));
      float fr = pow(1.0 - saturate(dot(geometryNormal, geometryViewDir)), 4.0); reflectedLight.directDiffuse += directLight.color * material.diffuseColor * fr * gTrans * 0.12;
    #else
      reflectedLight.directDiffuse += d * directLight.color * BRDF_Lambert(material.diffuseColor);
      vec3 hv = normalize(directLight.direction + geometryViewDir); float nh = saturate(dot(geometryNormal, hv)), lh = saturate(dot(directLight.direction, hv)), a = gRough * gRough, a2 = a * a, q = nh * nh * (a2 - 1.0) + 1.0;
      reflectedLight.directDiffuse += d * directLight.color * gSpec * min(6.0, a2 / (q * q) * 0.25 / (max(0.1, lh * lh) * (gRough + 0.5))) * 0.3183;
    #endif
  }`);
export const FRAME = `mat3 frameOf(vec3 p, vec3 n, vec2 uv) { vec3 a = dFdx(p), b = dFdy(p); vec2 s = dFdx(uv), t = dFdy(uv); vec3 bp = cross(b, n), ap = cross(n, a), T = bp * s.x + ap * t.x, B = bp * s.y + ap * t.y; float k = inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-12)); return mat3(T * k, B * k, n); }
  vec3 unpackN(vec4 t, float k) { vec2 q = (t.xy * 2.0 - 1.0) * k; return vec3(q, sqrt(max(0.05, 1.0 - dot(q, q)))); }`;
/** adds the shared lighting to a Lambert shader that is being compiled */
export function litSurface(sh, { leaf = false, pars = '' } = {}) {
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\n${leaf ? '#define LEAF\n' : ''}float gRough = 0.95, gSpec = 0.0, gTrans = 1.0;\n${FRAME}\n${pars}`).replace('#include <lights_lambert_pars_fragment>', LIT);
  return sh;
}

// ------------------------------------------------------------------ packed maps
/** height field (values around 0..1, tileable) -> texture with normal x, normal y, a free channel (default: height) and another (default: 1) */
export function packMap(H, w, h, strength, b = null, a = null) {
  const D = new Uint8Array(w * h * 4), q = (v) => Math.max(0, Math.min(255, v));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, l = H[y * w + (x + w - 1) % w], r = H[y * w + (x + 1) % w], u = H[((y + h - 1) % h) * w + x], d = H[((y + 1) % h) * w + x]; let nx = (l - r) * strength, ny = (u - d) * strength; const k = 1 / Math.hypot(nx, ny, 1);
    D[i * 4] = q(127.5 + 127.5 * nx * k); D[i * 4 + 1] = q(127.5 + 127.5 * ny * k); D[i * 4 + 2] = q(255 * (b ? b[i] : H[i])); D[i * 4 + 3] = q(255 * (a ? a[i] : 1));
  }
  const t = new THREE.DataTexture(D, w, h, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}
/** brightness of a canvas as a height field, rows from the bottom up as textures are read */
export function heightOf(canvas, gain = 1) {
  const w = canvas.width, h = canvas.height, d = canvas.getContext('2d').getImageData(0, 0, w, h).data, H = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = ((h - 1 - y) * w + x) * 4; H[y * w + x] = (d[k] * 0.3 + d[k + 1] * 0.59 + d[k + 2] * 0.11) / 255 * gain; } return H;
}
/** texture for cut-out leaves: smaller versions keep as much leaf as the full picture, so trees do not thin out with distance; empty pixels take the colour of their surroundings */
export function cutout(data, w, h, test = 0.45) {
  const cover = (a, k) => { let n = 0; for (let i = 3; i < a.length; i += 4) if (a[i] * k > test * 255) n++; return n / (a.length / 4); }, want = cover(data, 1), mips = []; let cur = data, cw = w, ch = h;
  for (;;) {
    mips.push({ data: cur, width: cw, height: ch }); if (cw === 1 && ch === 1) break; const nw = Math.max(1, cw >> 1), nh = Math.max(1, ch >> 1), n = new Uint8ClampedArray(nw * nh * 4), sx = cw > 1 ? 1 : 0, sy = ch > 1 ? cw : 0;
    for (let y = 0; y < nh; y++) for (let x = 0; x < nw; x++) { const o = (y * 2 * sy + x * (sx ? 2 : 1)) * 4, p = [o, o + sx * 4, o + sy * 4, o + (sy + sx) * 4], q = (y * nw + x) * 4; let r = 0, g = 0, b = 0, a = 0, r0 = 0, g0 = 0, b0 = 0; for (const i of p) { const k = cur[i + 3]; r += cur[i] * k; g += cur[i + 1] * k; b += cur[i + 2] * k; a += k; r0 += cur[i]; g0 += cur[i + 1]; b0 += cur[i + 2]; } if (a > 0) { n[q] = r / a; n[q + 1] = g / a; n[q + 2] = b / a; } else { n[q] = r0 / 4; n[q + 1] = g0 / 4; n[q + 2] = b0 / 4; } n[q + 3] = a / 4; }
    if (nw >= 4) { let lo = 0.5, hi = 4; for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; if (cover(n, m) < want) lo = m; else hi = m; } for (let i = 3; i < n.length; i += 4) n[i] = n[i] * hi; }
    cur = n; cw = nw; ch = nh;
  }
  for (let m = mips.length - 2; m >= 0; m--) { const A = mips[m], B = mips[m + 1], a = A.data, b = B.data; for (let y = 0; y < A.height; y++) for (let x = 0; x < A.width; x++) { const i = (y * A.width + x) * 4; if (a[i + 3] < 8) { const j = (Math.min(B.height - 1, y >> 1) * B.width + Math.min(B.width - 1, x >> 1)) * 4; a[i] = b[j]; a[i + 1] = b[j + 1]; a[i + 2] = b[j + 2]; } } }
  const t = new THREE.DataTexture(mips[0].data, w, h, THREE.RGBAFormat); t.mipmaps = mips; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t;
}
/** the same from a drawn canvas */
export function cutoutCanvas(c, test) { const w = c.width, h = c.height, s = c.getContext('2d').getImageData(0, 0, w, h).data, d = new Uint8ClampedArray(s.length); for (let y = 0; y < h; y++) d.set(s.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4); return cutout(d, w, h, test); }
