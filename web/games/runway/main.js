// Brawl Girls Modeling: boot, camera, runway (endless or show) and photo session.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { params, vibrate, onBack, onPauseResume, goHome, setOrientation } from '../../shared/platform.js';
import { make, REAL, isReal, ownFigure } from './women.js';
import { MODELS } from './girl.js';
import { windowRoom } from '../fashionlife/film.js';
import { detail } from '../fashionlife/real.js';
import { STAND, STOPS, sideOf } from './poses.js';
import { peopleIn, flows, arrange } from './book.js';
import { BOOK, performanceFor } from './performances.js';
import { danceTo } from './dances.js';
import { profile, save, randomLook, canSave } from './store.js';
import { createHall, createStudio, VENUES, LIGHTS } from './stage.js';
import * as audio from './audio.js';
import { createUI } from './ui.js';

const S = profile.set, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), PI = Math.PI, wrap = (a) => { a = (a + PI) % (2 * PI); return (a < 0 ? a + 2 * PI : a) - PI; }, sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
let seed = +(params.get('seed') ?? 0) || (Math.random() * 1e9 | 0); const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
if (params.has('scene') || params.has('autoplay')) canSave.on = false;
setOrientation('portrait');

const canvas = document.getElementById('view'), R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); R.toneMapping = THREE.ACESFilmicToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, 0.1, 140), pm = new THREE.PMREMGenerator(R); const HALL_ENV = pm.fromScene(new RoomEnvironment(), 0.04).texture, ROOM_ENV = pm.fromScene(windowRoom(), 0.03).texture; scene.environment = HALL_ENV; scene.background = new THREE.Color(0); scene.fog = new THREE.Fog(0, 18, 46);
const hemi = new THREE.HemisphereLight(0xffffff, 0x8a8088, 1), key = new THREE.DirectionalLight(0xffffff, 3), rim = new THREE.DirectionalLight(0xffffff, 2), pop = new THREE.PointLight(0xffffff, 0, 30, 1.2), aim = new THREE.Object3D(); scene.add(hemi, key, rim, pop, aim); key.target = rim.target = aim; key.castShadow = true; Object.assign(key.shadow.camera, { left: -3.4, right: 3.4, top: 3.6, bottom: -2.4, near: 1, far: 24 }); key.shadow.normalBias = 0.03; key.shadow.bias = -0.0006; key.shadow.radius = 4;
const hall = createHall(), studio = createStudio(); scene.add(hall.root, studio.root);

const app = { mode: 'home', people: [null, null, null], who: 0, walkers: [], models: [], props: [], shots: [], fam: 0, idx: 0, mirror: false, autoShoot: false, paused: false, S, t: 0 };
const paint = () => new Promise((r) => { let done = false; const f = () => { if (!done) { done = true; r(); } }; requestAnimationFrame(() => requestAnimationFrame(f)); setTimeout(f, 120); });

// ---------------------------------------------------------------- models
function drop(g) { if (!g) return; scene.remove(g.root); g.dispose(); }
/** The girl of place i, built if her look changed. */
async function person(i, soft) { if (app.people[i]) return app.people[i]; ui.load(i ? 'Dressing your friend…' : 'Getting dressed…', 0.5, soft); await paint(); const g = await make(profile.people[i]); app.people[i] = g; scene.add(g.root); return g; }
app.dirty = (i) => { drop(app.people[i]); app.people[i] = null; };
function show(list) { app.models = list; grade(); for (const g of app.people) if (g) g.root.visible = list.includes(g); for (const w of app.guests ?? []) w.root.visible = list.includes(w); }
let performanceAct;
function clearProps() { performanceAct?.stop(); performanceAct = null; for (const p of app.props) { scene.remove(p); p.userData.dispose(); } app.props = []; }

// ---------------------------------------------------------------- walking
const ONSTAGE = ['snake', 'arms', 'rumba', 'booty', 'twerk', 'belly'];   // the pole stays in the studio
class Walker {
  constructor(g, o = {}) { Object.assign(this, { g, x: 0, z: 0, dir: 0, state: 'walk', t: 0, hold: 0, stop: -1, heel: 0, lane: 0, me: false }, o); this.hd = this.dir; g.walk(0); g.heading = this.hd; g.root.position.set(this.x, 0, this.z); g.gaze = null; }
  pose(i) { this.stop = i ?? (this.stop + 1) % STOPS.length; this.state = 'pose'; this.t = 0; this.g.strike(STOPS[this.stop], 0.55); audio.sfx.swish(); if (hall.flash < 1) this.burst = 1.6; }
  walk() { this.state = 'walk'; this.g.walk(0.45); }
  /** Dances on the spot, a different dance every time, until she is told something else. */
  dance() { this.stop = 0; this.state = 'pose'; this.t = 0; this.nd = ((this.nd ?? -1) + 1) % ONSTAGE.length; const d = danceTo(ONSTAGE[this.nd]); this.g.strike(d, 0.5); ui.toast('DANCE', d.n); audio.sfx.swish(); this.burst = 1.6; }
  turn() { this.dir = wrap(this.dir + PI) > 0 ? wrap(this.dir + PI) : wrap(this.dir + PI) + 2 * PI; this.spin = 1; if (this.state === 'pose') { this.state = 'pivot'; this.t = 0; this.g.walk(0.3); } audio.sfx.swish(); }
  update(dt) {
    const g = this.g; this.t += dt; const want = this.dir + (this.state === 'pose' ? STOPS[this.stop].ry ?? 0 : 0); let d = wrap(want - this.hd); if (Math.abs(Math.abs(d) - PI) < 0.05) d = PI; const step = clamp(d, -3.1 * dt, 3.1 * dt); this.hd = wrap(this.hd + step); g.heading = this.hd; const face = Math.max(0, Math.cos(d));
    if (this.state === 'pivot' && Math.abs(d) < 0.04) { this.state = 'pose'; this.t = 0; g.strike(STOPS[this.stop], 0.45); }
    g.pace = this.state === 'pivot' ? 0.75 : S.tempo * (0.55 + 0.45 * face);
    if (this.state === 'walk') { const v = g.speed * face * dt; this.x += Math.sin(this.hd) * v; this.z += Math.cos(this.hd) * v; this.x = damp(this.x, this.lane * -Math.cos(this.dir), 1.1, dt); }
    g.root.position.set(this.x, 0, this.z); if (g.mode === 'strut') { const n = Math.floor(g.walkPhase / PI); if (n !== this.heel) { this.heel = n; if (this.state === 'walk') audio.sfx.heel(this.me ? 1 : 0.4); } }
  }
}
const me = () => app.walkers.find((w) => w.me);
app.cmd = (c) => {   // player's orders on the runway
  const w = me(); if (!w || w.state === 'gone') return; vibrate(12);
  if (c === 'pose') { w.manual = true; w.pose(); } else if (c === 'dance') { w.manual = true; app.auto = false; w.dance(); } else if (c === 'turn') { w.turn(); } else if (c === 'walk') { if (w.state !== 'walk') { w.manual = false; if (app.mode === 'show' && Math.cos(w.dir) > 0 && w.z > hall.z1 - 1.4) w.dir = PI; w.walk(); } else { w.manual = true; w.pose(); } } ui.sync();
};

app.home = async () => { await runway('home'); };
app.endless = async () => { await runway('endless'); };
app.show = async () => { await runway('show'); };
async function runway(mode) {
  leave(); app.mode = 'load'; ui.screen(null); await person(0); const g = app.people[0], my = [g]; let line = [];
  detail.fine = mode !== 'show';
  if (mode === 'show') {
    if (S.friends) { my.push(await person(1), await person(2)); } const n = S.quality === 'low' ? Math.min(S.guests, 4) : S.guests; app.guests = [];
    const seen = new Set(my.map((q) => q.look.hero)); let photo = S.quality === 'low' ? 1 : 3;   /* each realistic woman brings her own pictures: a few per show, never the same one twice */
    for (let i = 0; i < n; i++) { ui.load(`Backstage: model ${i + 1} of ${n}`, (i + 1) / (n + 1)); await paint(); const free = REAL.filter((w) => !seen.has(w.id)), l = randomLook(rnd, { from: photo > 0 && i % 2 === 0 && free.length ? free : MODELS }); if (isReal(l.hero)) { seen.add(l.hero); photo--; } const q = await make(l); q.repaint = null; q.pieces = null; scene.add(q.root); q.root.visible = false; app.guests.push(q); }
    line = [...app.guests]; line.splice(Math.min(2, line.length), 0, ...my);
  }
  hall.setVenue(S.venue); hall.setMode(mode !== 'show'); place('hall'); show(mode === 'show' ? [] : [g]); app.mode = mode; app.auto = mode === 'home'; app.autoT = 5;
  if (mode === 'show') { app.line = line; app.next = 0; app.walkers = []; app.finale = 0; enter(); C.view = 'front'; } else { app.walkers = [new Walker(g, { me: true })]; C.view = mode === 'home' ? 'auto' : 'front'; }
  Object.assign(C, { zoom: 1, z: 1, pan: 0, az: 0, a: 0, el: 0.05, e: 0.05, cut: 1 }); hall.flash = mode === 'show' ? 0.9 : 0.4; ui.load(null); ui.screen(mode); if (mode !== 'home') audio.music.start();
}
function enter() {   // next model through the door
  const g = app.line[app.next]; if (!g) return; const mine = app.people.includes(g), w = new Walker(g, { z: hall.z0, lane: 0.72, x: -0.72, me: g === app.people[0], mine }); app.walkers.push(w); app.next++; g.root.visible = true; app.focus = w; ui.toast(mine ? (w.me ? 'YOUR MODEL' : 'YOUR FRIEND') : `LOOK ${app.next} OF ${app.line.length}`, g.look.name ?? g.outfit.name); if (w.me) audio.sfx.applause(1.6); ui.sync();
}
function showStep(dt) {
  for (const w of app.walkers) {
    if (w.state === 'gone') continue; const out = Math.cos(w.dir) > 0;
    if (w.state === 'walk' && out && w.z > hall.z1 - 1.1) { w.lane = 0.72; w.end = 0; w.x = damp(w.x, 0, 3, dt); if (w.z > hall.z1 - 0.2) { w.pose(Math.floor(rnd() * STOPS.length)); w.auto = w.call = true; } }
    if (w.call && w.t > 0.9) { w.call = false; if (app.next < app.line.length) { enter(); break; } }
    if (w.state === 'pose' && w.auto && !w.manual && w.t > 2.1) { w.end++; if (w.end < 3) w.pose(); else { w.auto = false; w.dir = PI; w.walk(); } }
    if (w.state === 'pose' && w.manual && w.t > 9) { w.manual = false; if (w.z > hall.z1 - 1.4) w.dir = PI; w.auto = false; w.walk(); ui.sync(); }
    if (w.state === 'walk' && !out && w.z < hall.z0 + 0.4) { w.state = 'gone'; w.g.root.visible = false; ui.sync(); }
  }
  const f = app.focus; if (f?.state === 'gone' || (f && Math.cos(f.dir) < 0 && f.z < 4)) app.focus = app.walkers.filter((w) => w.state !== 'gone').at(-1) ?? f;
  if (!app.finale && app.next >= app.line.length && app.walkers.every((w) => w.state === 'gone')) finale();
}
function finale() {
  app.finale = 1; const n = S.quality === 'low' ? 4 : app.line.length, L = app.line.filter((g) => app.people.includes(g)).concat(app.line.filter((g) => !app.people.includes(g))).slice(0, n); ui.toast('FINALE', 'All the looks together'); audio.sfx.applause(5); hall.flash = 2.2;
  app.walkers = L.map((g, i) => { const row = Math.floor((i + 1) / 2), s = i % 2 ? 1 : -1; const w = new Walker(g, { me: g === app.people[0], mine: app.people.includes(g), z: hall.z1 - 0.6 - row * 1.35, x: i ? s * 0.92 : 0 }); g.root.visible = true; w.pose(i ? (i * 3) % STOPS.length : 2); w.manual = true; w.t = 0; return w; }); app.focus = app.walkers[0]; app.finale = 2; C.view = 'front'; Object.assign(C, { az: 0, a: 0, zoom: 0.74 }); ui.sync();
}

// ---------------------------------------------------------------- studio
function place(where) {
  const st = where === 'studio'; app.where = where; hall.root.visible = !st; studio.root.visible = st;
  if (st) { const b = studio.set(S.backdrop); scene.background.set(b); scene.fog.far = 90; scene.fog.near = 60; }
  else { const v = VENUES[S.venue % VENUES.length], light = v.hall > 0x808080; scene.background.set(v.hall); scene.fog.color.set(v.fog); scene.fog.near = 16; scene.fog.far = 44; hemi.color.set(v.key); hemi.intensity = light ? 1.2 : 0.55; scene.environmentIntensity = light ? 0.6 : 0.4; key.color.set(v.key); key.intensity = light ? 2.4 : 3.2; key.userData.off = new THREE.Vector3(-2.2, 7, 6); rim.color.set(v.rim); rim.intensity = 2.6; rim.userData.off = new THREE.Vector3(3, 5, -6); }
  grade();
}
/** Realistic women are lit and developed like a photograph; the stylised heroines keep the light they were drawn for. */
const PHOTO = [{ hemi: 0.22, env: 0.62, key: [0xffe6cc, 2.9, -4.6, 4.6, 5], rim: [0xffe9d6, 0.9, 5, 4.5, -5] }];
function grade() {
  const st = app.where === 'studio', g = st ? app.models[0] : app.people[0], real = !!g?.real; R.toneMapping = real ? THREE.AgXToneMapping : THREE.ACESFilmicToneMapping; R.toneMappingExposure = real ? (st ? 1.2 : 0.88) : 1; scene.environment = st && real ? ROOM_ENV : HALL_ENV; if (!st) return;
  const i = S.light % LIGHTS.length, l = (real && PHOTO[i]) || LIGHTS[i]; hemi.intensity = l.hemi; hemi.color.set(0xffffff); scene.environmentIntensity = l.env; for (const [L, a] of [[key, l.key], [rim, l.rim]]) { L.color.set(a[0]); L.intensity = a[1]; L.userData.off = new THREE.Vector3(a[2], a[3], a[4]); }
}
app.restage = () => { if (app.where === 'hall') hall.setVenue(S.venue); place(app.where); save(); };
app.studio = async (i) => {   // the dressing room
  const back = app.mode; leave(); app.mode = 'load'; ui.screen(null); app.who = i ?? app.who; const g = await person(app.who, back === 'edit'); place('studio'); show([g]); app.mode = 'edit'; app.stand ??= 0; stand(g, 0); if (back !== 'edit') Object.assign(C, { zoom: 1, z: 1, pan: 0, az: 0.25, a: 0.25, el: 0.05, e: 0.05, cut: 1, view: 'free' }); C.cut = 1; ui.load(null); ui.screen('edit');
};
function stand(g, t) { g.root.position.set(0, 0, 0); const p = STAND[app.stand % STAND.length]; g.heading = p.ry ?? 0; g.strike(p, t); }
app.stroll = () => { const g = app.people[app.who]; if (app.mode !== 'edit' || !g) return; g.walk(0.4); g.heading = 0.35; clearTimeout(app.strollT); app.strollT = setTimeout(() => { if (app.mode === 'edit' && app.people[app.who] === g && g.mode === 'strut') stand(g, 0.6); }, 7000); };   // she shows her walk on the spot
app.nextStand = () => { app.stand = (app.stand + 1) % STAND.length; stand(app.people[app.who], 0.5); };
let bT = 0, bN = 0, live = false, again = false, pend = null;
/** Sew her again and put her in the old one's place, unless something newer is already on its way. */
async function resew(i) { const n0 = ++bN, l = profile.people[i], n = await make(l); if (n0 !== bN || app.mode !== 'edit' || app.who !== i) { n.dispose(); return false; } n.belly.value = l.pregnant ? 1 : 0; n.t = app.people[i]?.t ?? 0; drop(app.people[i]); app.people[i] = n; scene.add(n.root); n.bustWas = l.shape.bust; pend = null; show([n]); stand(n, 0); return true; }
/** A slider of a realistic face while the finger is still on it. */
app.quick = async () => { save(); pend = app.who; if (live) { again = true; return; } live = true; do { again = false; try { await resew(app.who); } catch (e) { console.error(e); } await new Promise((r) => setTimeout(r, 30)); } while (again && app.mode === 'edit'); live = false; };
/** kind: paint (colours, fabric, opacity), shape, makeup, bow, build */
app.edit = (kind, last = true) => {
  const i = app.who, g = app.people[i], l = profile.people[i]; save(); if (!g) return;
  if (kind === 'shape') { g.reshape(g.real ? { ...ownFigure(l.hero), ...l.shape } : l.shape); if (last && l.shape.drop !== undefined && l.shape.drop !== g.dropWas) { g.dropWas = l.shape.drop; kind = 'build'; } if (last && g.outfit && l.shape.bust !== undefined && g.bustWas !== l.shape.bust) { g.bustWas = l.shape.bust; if (l.fixedTop || g.cut || l.shape.bust > 1) kind = 'build'; } if (kind === 'shape') return; }
  if (kind === 'makeup') { if (!g.real) g.makeup(l.colors); g.setSmile(l.smile); return; } if (kind === 'bow') { g.armed(l); return; } if (kind === 'paint' && g.repaint?.(l)) return;
  pend = i; clearTimeout(bT); bT = setTimeout(async () => { ui.load('Sewing…', 0.7, true); await paint(); let ok = true; try { ok = await resew(i); } catch (e) { console.error(e); } if (ok) { ui.load(null); ui.built(); } }, kind === 'build' ? 60 : 160);
};
app.photo = async () => { leave(); app.mode = 'load'; ui.screen(null); await person(0); place('studio'); app.mode = 'photo'; app.near = 1; await setPose(0); Object.assign(C, { zoom: app.near, z: app.near, pan: 0, az: 0, a: 0, el: 0.04, e: 0.04, cut: 1, view: 'free' }); ui.load(null); ui.screen('photo'); audio.music.start(); };
/** Show pose `idx` of the open family; brings in the friends it needs. */
async function setPose(step = 0, fam = app.fam) {
  const same = fam === app.fam && !app.props.length; app.fam = fam; const list = BOOK[fam][2]; app.idx = (app.idx + step + list.length) % list.length; const base = list[app.idx], need = peopleIn(base), miss = [0, 1, 2].slice(0, need).filter((i) => !app.people[i]);
  if (miss.length) { for (const i of miss) await person(i, true); ui.load(null); } clearProps(); const G = [0, 1, 2].slice(0, need).map((i) => app.people[i]);
  app.props = arrange(scene, G, base, app.mirror, same && flows(BOOK[fam][0], base) ? 0.55 : 0); const near = base.crop ? 2 : 1; if (near !== app.near) { C.zoom = near; C.pan = 0; app.near = near; } { const e = base.el ?? 0; if (e !== (app.elev ?? 0)) { C.el = e || 0.04; C.az = 0; } app.elev = e; const sd = sideOf(app.people[0], base, app.mirror); if (sd !== (app.sided ?? 0)) C.az = sd; app.sided = sd; }   // half-length poses are framed from the waist up
  performanceAct = performanceFor(scene, G, base, app.mirror);
  show(G); app.poseName = base.n; app.poseN = list.length; C.fit = 0; ui.sync();
}
app.setPose = setPose; app.flipPose = () => { app.mirror = !app.mirror; setPose(0); };
app.snap = () => {
  audio.sfx.shutter(); vibrate(25); const f = document.getElementById('flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); const fr = C.fr; app.full = true; C.fr = null; camera(0); draw(); app.full = false; C.fr = fr;   // the photo is framed on its own, not around the buttons
  canvas.toBlob((b) => { if (!b) return; app.shots.unshift({ url: URL.createObjectURL(b), n: `${app.poseName ?? 'Runway'}` }); while (app.shots.length > 24) URL.revokeObjectURL(app.shots.pop().url); ui.sync(); }, 'image/jpeg', 0.92);
};
function leave() { if (pend != null) { clearTimeout(bT); bN++; app.dirty(pend); pend = null; }   /* left before the last change was sewn: she is built again on the way */ app.walkers = []; app.line = null; app.finale = 0; app.focus = null; app.autoShoot = false; clearProps(); for (const g of app.guests ?? []) drop(g); app.guests = null; for (const g of app.people) if (g) { g.gaze = null; g.pace = 1; } audio.music.stop(); }

// ---------------------------------------------------------------- camera
const C = { az: 0, a: 0, el: 0.05, e: 0.05, zoom: 1, z: 1, pan: 0, p: 0, view: 'free', at: new THREE.Vector3(0, 1.4, 0), H: 3.1, W: 1.7, cut: 1, fr: null, autoT: 0, drift: 0 }; app.C = C;
app.view = (v) => { C.view = v; C.autoT = 0; C.pan = 0; if (v !== 'auto' && v !== 'pit') { const w = app.focus ?? me(); C.az = (w ? w.dir : 0) + { front: 0.0, side: 1.35, back: PI, free: 0 }[v]; C.zoom = v === 'side' ? 1.1 : 1; } if (v === 'pit') { C.az = 0; C.zoom = 1; } ui.sync(); };
app.zoom = (k) => { C.zoom = clamp(C.zoom * k, 0.6, 6); if (C.zoom <= 1) C.pan = 0; if (C.view === 'auto') C.view = 'free'; ui.sync(); };
app.focusOn = (n) => { C.pan = 0; C.zoom = { full: 1, half: 2.1, face: 5 }[n]; };
const ptr = new Map(); let gap = 0, midY = 0;
canvas.addEventListener('pointerdown', (e) => { audio.unlock(); ptr.set(e.pointerId, { x: e.clientX, y: e.clientY, b: e.button }); try { canvas.setPointerCapture(e.pointerId); } catch (x) { /* gone already */ } if (ptr.size === 2) { const [a, b] = [...ptr.values()]; gap = Math.hypot(a.x - b.x, a.y - b.y); midY = (a.y + b.y) / 2; } });
canvas.addEventListener('pointermove', (e) => {
  const q = ptr.get(e.pointerId); if (!q) return; const dx = e.clientX - q.x, dy = e.clientY - q.y; q.x = e.clientX; q.y = e.clientY; if (C.view === 'auto' && app.mode !== 'home') { C.view = 'free'; ui.sync(); } const per = C.H / innerHeight * 1.15 / C.z;
  if (ptr.size === 1) { if (C.view === 'pit') { C.pan += dy * per; return; } C.az -= dx * 0.0085; if (C.zoom > 1.35 && q.b !== 2) C.pan += dy * per; else C.el = clamp(C.el + dy * 0.004, -0.04, 1.1); }
  else if (ptr.size === 2) { const [a, b] = [...ptr.values()], g = Math.hypot(a.x - b.x, a.y - b.y), m = (a.y + b.y) / 2; if (gap > 8) app.zoom(g / gap); C.pan += (m - midY) * per; gap = g; midY = m; }
});
for (const k of ['pointerup', 'pointercancel']) canvas.addEventListener(k, (e) => ptr.delete(e.pointerId)); canvas.addEventListener('contextmenu', (e) => e.preventDefault()); canvas.addEventListener('wheel', (e) => { e.preventDefault(); app.zoom(Math.exp(-e.deltaY * 0.0012)); }, { passive: false });
const _v = new THREE.Vector3(), _h = new THREE.Vector3(), lo = new THREE.Vector3(), hi = new THREE.Vector3(), ctr = new THREE.Vector3(0, 1.4, 0), head = new THREE.Vector3(0, 2.4, 0);
function camera(dt) {
  const f = app.full ? { x: 0, y: innerHeight * 0.03, w: innerWidth, h: innerHeight * 0.94 } : ui.free(), k = C.cut ? 1 : 1 - Math.exp(-7 * dt), W = innerWidth, H = innerHeight; C.fr ??= { ...f }; for (const q of ['x', 'y', 'w', 'h']) C.fr[q] += (f[q] - C.fr[q]) * k; const r = C.fr, asp = r.w / r.h, on = app.where === 'hall';
  const list = on ? app.focus ? [app.focus.g] : app.walkers[0] ? [app.walkers[0].g] : [] : app.models; let fw = 1.7, fh = 3.15;
  if (list.length) {
    const g0 = list[0]; g0.boneList[5].getWorldPosition(_h); if (on) { ctr.set(g0.root.position.x * 0.6, 1.5, g0.root.position.z); if (app.finale) ctr.set(0, 1.45, hall.z1 - 2.2); _h.y += 0.1; }
    else { lo.set(9, 0, 9); hi.set(-9, 0, -9); const cs = Math.cos(C.a), sn = Math.sin(C.a); let xl = 9, xr = -9, zl = 9, zr = -9, top = 0; for (const g of list) for (let i = 1; i < 18; i++) { g.boneList[i].getWorldPosition(_v); const x = _v.x * cs - _v.z * sn; xl = Math.min(xl, x); xr = Math.max(xr, x); const z = _v.x * sn + _v.z * cs; zl = Math.min(zl, z); zr = Math.max(zr, z); top = Math.max(top, _v.y); lo.min(_v); hi.max(_v); } const t = top + 0.42; fw = Math.max(1.5, xr - xl + 0.75); fh = Math.max(1.55, t + 0.22, (zr - zl + 0.7) * Math.sin(C.e) + t * Math.cos(C.e)); ctr.set((lo.x + hi.x) / 2, t / 2 - 0.02, (lo.z + hi.z) / 2); const mid = (xl + xr) / 2 - (ctr.x * cs - ctr.z * sn); ctr.x += mid * cs; ctr.z -= mid * sn; if (list.length > 1) _h.set(ctr.x, top + 0.1, ctr.z); else _h.y += 0.1; }
    head.lerp(_h, C.cut ? 1 : 1 - Math.exp(-14 * dt)); if (C.cut) head.copy(_h);
  }
  const calm = !on && list[0]?.mode === 'pose' && list[0].pose?.clip; if (calm) { fh = Math.max(fh, 3.0); fw += 0.35; } const kk = calm && !C.cut ? 1 - Math.exp(-1.4 * dt) : k;   // dancers move inside the picture, the picture stays
  C.H += (fh - C.H) * kk; C.W += (fw - C.W) * kk; C.z = Math.exp(damp(Math.log(C.z), Math.log(C.zoom), C.cut ? 99 : 7, C.cut ? 1 : dt)); C.pan = clamp(C.pan, -2.4, 1); C.p += (C.pan - C.p) * (C.cut ? 1 : 1 - Math.exp(-12 * dt));
  if (C.view === 'auto') { C.autoT -= dt; C.az += C.drift * dt; if (C.autoT <= 0) { const w = app.focus ?? app.walkers[0], n = Math.floor(rnd() * 6); C.autoT = 4.5 + rnd() * 2.5; C.drift = (rnd() - 0.5) * 0.14; C.az = (w?.dir ?? 0) + [0, 0.55, -0.6, 1.25, -1.2, PI - 0.4][n]; C.zoom = [1, 1.35, 1.9, 1, 1.15, 1][n]; C.el = [0.04, 0.02, 0.05, 0.22, 0.2, 0.1][n]; C.a = C.az - 0.05; C.e = C.el; C.z = C.zoom; } }
  C.a += wrap(C.az - C.a) * (C.cut ? 1 : 1 - Math.exp(-9 * dt)); const elMin = on ? 0.3 * Math.abs(Math.sin(C.a)) ** 2 : -0.04; C.e += (Math.max(C.el, elMin) - C.e) * (C.cut ? 1 : 1 - Math.exp(-9 * dt));
  const tn = Math.tan(cam.fov * PI / 360), t = sm(1, 3.6, C.z), D0 = Math.max(C.H / (2 * tn), C.W / (2 * tn * asp)) + 0.35, dist = Math.max(0.95, D0 / C.z); _v.copy(ctr).lerp(head, t); _v.y = Math.max(0.35, _v.y + C.p); C.at.lerp(_v, C.cut ? 1 : 1 - Math.exp(-(on ? 9 : calm ? 1.8 + 5 * t : 8) * dt)); if (on) C.at.z = _v.z; C.cut = 0;
  if (C.view === 'pit' && on) { cam.position.set(0, 1.75, hall.endless ? C.at.z + 9 : hall.z1 + 4.4); const d = cam.position.distanceTo(C.at); cam.userData.fov = clamp(2 * Math.atan(C.H / 2 / d / C.z) * 180 / PI, 6, 60); }
  else { cam.userData.fov = 28; const ce = Math.cos(C.e); cam.position.set(C.at.x + Math.sin(C.a) * ce * dist, Math.max(0.42, C.at.y + Math.sin(C.e) * dist), C.at.z + Math.cos(C.a) * ce * dist); }
  const fov = cam.userData.fov; if (Math.abs(cam.fov - fov) > 0.01) cam.fov = C.view === 'pit' ? damp(cam.fov, fov, 5, dt) : 28; cam.aspect = asp; cam.setViewOffset(r.w, r.h, -r.x, -r.y, W, H); cam.lookAt(C.at); cam.updateMatrixWorld();
  aim.position.set(C.at.x, 1, C.at.z); const off = (L, turn) => { _v.copy(L.userData.off); if (turn) _v.applyAxisAngle(_h.set(0, 1, 0), C.a); L.position.copy(aim.position).add(_v); }; off(key, true); off(rim, true); if (!on) studio.face(C.a); aim.updateMatrixWorld();
}

// ---------------------------------------------------------------- frame
function tick(dt) {
  app.t += dt; const run = app.where === 'hall' && app.mode !== 'load';
  if (run) {
    for (const w of app.walkers) if (w.state !== 'gone') w.update(dt); if (app.mode === 'show' && !app.finale) showStep(dt);
    if (app.auto && app.walkers[0]) { app.autoT -= dt; const w = app.walkers[0]; if (app.autoT < 0) { const n = rnd(); if (w.state === 'pose') { if (n < 0.35) { w.pose(); app.autoT = 2.6; } else { w.walk(); app.autoT = 5 + rnd() * 4; } } else if (n < 0.7) { w.pose(Math.floor(rnd() * STOPS.length)); app.autoT = 2.6; } else { w.turn(); app.autoT = 4 + rnd() * 3; } ui.sync(); } }
    const f = app.focus ?? app.walkers[0]; if (f) { cam.getWorldDirection(_h); hall.update(dt, f.z, cam.position.z, _h.z, f.x); hall.crowd.press.visible = cam.position.z < hall.crowd.press.position.z - 0.4; }
    if (f?.burst > 0) { f.burst -= dt; if (rnd() < dt * 9) { pop.intensity = 26; pop.position.set((rnd() - 0.5) * 5, 2.2, f.z + 4); audio.sfx.flash(); } }
  } pop.intensity *= Math.exp(-dt * 22);
  if (app.mode === 'photo' && app.autoShoot) { app.shootT = (app.shootT ?? 2.5) - dt; if (app.shootT <= 0) { app.shootT = 2.6; app.snap(); setTimeout(() => app.autoShoot && app.mode === 'photo' && setPose(1), 450); } }
  performanceAct?.tick(dt);
  const act = app.where === 'hall' ? app.walkers.filter((w) => w.state !== 'gone').map((w) => w.g) : app.models; for (const g of act) { if (g.mode === 'pose') g.gaze = cam.position; else g.gaze = null; g.outline.visible = !g.real && S.quality !== 'low' && act.length < 5; g.begin(dt); } for (const g of act) g.end(app.models.length > 1 && app.mode === 'photo' ? app.models : act);
  performanceAct?.carry();
  camera(dt);
}
const draw = () => R.render(scene, cam);
function size() { const low = S.quality === 'low'; R.setPixelRatio(Math.min(devicePixelRatio || 1, low ? 1.25 : 2)); R.setSize(innerWidth, innerHeight, false); key.shadow.mapSize.setScalar(low ? 768 : 1536); key.shadow.map?.dispose(); key.shadow.map = null; hall.setLow(low); hall.setPx(R.getPixelRatio()); C.fr = null; } app.size = size; addEventListener('resize', size); size();
let last = 0, frames = 0, ft = 0; window.__fps = 0; const fixed = params.get('fixedstep') === '1';
function loop(now) { requestAnimationFrame(loop); let dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; if (fixed) dt = 1 / 60; frames++; if (now - ft > 1000) { window.__fps = Math.round(frames * 1000 / (now - ft)); frames = 0; ft = now; } if (app.paused || app.mode === 'load') return; for (let i = +(params.get('warp') ?? 1) || 1; i > 0; i--) tick(dt); draw(); }
onPauseResume(() => { app.paused = true; audio.pause(); }, () => { app.paused = false; last = performance.now(); audio.resume(); });
const ui = createUI(app, { audio, goHome }); app.ui = ui; onBack(() => ui.back());
window.__game = { app, C, R, scene, cam, tick, draw, get state() { return { mode: app.mode, pose: app.poseName, calls: R.info.render.calls, tris: R.info.render.triangles, walkers: app.walkers.map((w) => [w.state, +w.z.toFixed(1), +w.hd.toFixed(2)]) }; } };
await document.fonts?.load?.("40px 'Bungee'").catch?.(() => 0); requestAnimationFrame(loop);
const sc = params.get('scene'); await (params.has('autoplay') || sc === 'play' ? app.endless() : app[{ show: 'show', photo: 'photo', edit: 'studio', endless: 'endless', over: 'show' }[sc] ?? 'home']()); if (params.has('autoplay')) app.auto = true; document.documentElement.dataset.ready = 1;
