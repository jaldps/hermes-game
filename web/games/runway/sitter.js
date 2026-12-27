// A guest who sits on the runway itself: "Ooh I" by DENNISS75 (CC BY 4.0), lightened, given bones and five small movements in Blender.
// https://sketchfab.com/3d-models/ooh-i-dc17762fcbc34228b3e003e78b170a83 | https://creativecommons.org/licenses/by/4.0/
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const X = 1.5, SIZE = 1.2, EVERY = 40, SHOW_Z = 5, NEXT = { respira: 'mira', mira: 'escucha', escucha: 'ritmo', ritmo: 'rodillas', rodillas: 'respira' };
export function createSitter() {
  const root = new THREE.Group(); root.position.set(X, 0, SHOW_Z); root.rotation.y = -0.2; root.scale.setScalar(SIZE); let mixer, acts, now, left = 0;
  fetch(new URL('./sitter.bin', import.meta.url)).then((r) => r.arrayBuffer()).then((b) => new GLTFLoader().parseAsync(b, '')).then((g) => {
    g.scene.traverse((o) => { if (o.isMesh) { o.frustumCulled = false; o.castShadow = false; } }); root.add(g.scene); mixer = new THREE.AnimationMixer(g.scene); acts = Object.fromEntries(g.animations.map((a) => [a.name, mixer.clipAction(a)])); now = 'respira'; acts[now].play(); left = acts[now].getClip().duration * 2;
  }).catch((e) => console.warn('sitter', e));
  return { root, /** endless: she is met again every EVERY metres */ update(dt, c, endless) {
    root.position.z = endless ? Math.round((c - SHOW_Z) / EVERY) * EVERY + SHOW_Z : SHOW_Z; if (!mixer) return;
    if ((left -= dt) < 0) { const n = NEXT[now], a = acts[n]; a.reset().play(); acts[now].crossFadeTo(a, 0.5); now = n; left = a.getClip().duration * (n === 'respira' ? 1 : 2); } mixer.update(Math.min(dt, 0.1)); } };
}
