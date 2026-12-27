// Brawl Girls Fashion Life: boot, camera, and the way of a commission: brief, atelier, runway or photo shoot, verdict.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { params, vibrate, onBack, onPauseResume, goHome, setOrientation } from '../../shared/platform.js';
import { profile as RP, canSave as RC } from '../runway/store.js';
import { createHall, createStudio, VENUES, LIGHTS } from '../runway/stage.js';
import { STAND, TRIO, sideOf } from '../runway/poses.js';
import { makeProp } from '../runway/props.js';
import { peopleIn, arrange } from '../runway/book.js';
import { BOOK, performanceFor } from '../runway/performances.js';
import { speaking } from './story/people.js';
import { facedown } from './story/poses7.js';
import { isTwo, setTwo, carry, GUESTS, loadGuests } from './expecting.js';
import * as audio from '../runway/audio.js';
import { dress, need } from './look.js';
import { isReal, detail } from './real.js';
import { windowRoom } from './film.js';
import { S, save, canSave, copy } from './store.js';
import { PIECE, LOOKS } from './pieces.js';
import { judgeLook, judgePlay, meets, fingerprint, total, stars } from './score.js';
import { MOODS, HEROES, BRIEFS, CHAPTERS, wishOf, openCall, herIdea, chapterOf, FABRIC_KEY, MEDAL_AT } from './story.js';
import { createUI } from './ui.js';

RC.on = false;   // the runway game keeps its own settings; here its sound follows this game's
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), PI = Math.PI, wrap = (a) => { a = (a + PI) % (2 * PI); return (a < 0 ? a + 2 * PI : a) - PI; }, sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
let seed = +(params.get('seed') ?? 0) || (Math.random() * 1e9 | 0); const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
if (params.has('scene') || params.has('autoplay')) canSave.on = false;
setOrientation(S.set.turn || 'any');   // the phone may stand or lie, in every scene

const canvas = document.getElementById('view'), R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); R.toneMapping = THREE.ACESFilmicToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, 0.1, 140), pm = new THREE.PMREMGenerator(R); const HALL_ENV = pm.fromScene(new RoomEnvironment(), 0.04).texture, ROOM_ENV = pm.fromScene(windowRoom(), 0.03).texture; scene.environment = ROOM_ENV; scene.background = new THREE.Color(0); scene.fog = new THREE.Fog(0, 18, 46);
const hemi = new THREE.HemisphereLight(0xffffff, 0x8a8088, 1), key = new THREE.DirectionalLight(0xffffff, 3), rim = new THREE.DirectionalLight(0xffffff, 2), pop = new THREE.PointLight(0xffffff, 0, 30, 1.2), aim = new THREE.Object3D(); scene.add(hemi, key, rim, pop, aim); key.target = rim.target = aim; key.castShadow = true; Object.assign(key.shadow.camera, { left: -3.4, right: 3.4, top: 3.6, bottom: -2.4, near: 1, far: 24 }); key.shadow.normalBias = 0.03; key.shadow.bias = -0.0006; key.shadow.radius = 4;
let hall = null; const studio = createStudio(); scene.add(studio.root); const getHall = () => { if (!hall) { hall = createHall({ sub: 'FASHION LIFE' }); hall.setMode(false); hall.setLow(S.set.quality === 'low'); hall.setPx(R.getPixelRatio()); scene.add(hall.root); } return hall; };

const app = { mode: 'load', S, brief: null, hero: 'elena', design: null, girls: new Map(), models: [], props: [], pals: [], fam: 0, idx: 0, mirror: false, shots: [], paused: false, t: 0, where: 'studio', backdrop: 6, light: 0, get rnd() { return rnd; } };
const paint = () => new Promise((r) => { let done = false; const f = () => { if (!done) { done = true; r(); } }; requestAnimationFrame(() => requestAnimationFrame(f)); setTimeout(f, 120); });
app.sound = () => { Object.assign(RP.set, { music: S.set.music, sound: S.set.sound, mute: S.set.mute }); audio.volume(); save(); }; app.sound();

// ---------------------------------------------------------------- models
const lookOf = (id) => copy(LOOKS.find((l) => l.id === id).wear), START = { sofia: { top: { id: 'knotcrop' }, bottom: { id: 'lowshorts' }, neck: { id: 'chain' }, shoes: { id: 'heels' } }, joy: lookOf('l12'), hana: lookOf('l20'), isabella: lookOf('l9'), emily: lookOf('l21'), lilith: lookOf('l16'), asia: lookOf('l3'), julia: lookOf('l10'), alyssia: lookOf('l8'), elena: lookOf('l1'), astrid_r: lookOf('l2'), camila: lookOf('l11'), zuri: lookOf('l16'), mei: lookOf('l5'), layla: lookOf('l30'), priya: lookOf('l24'), lexi: lookOf('l31'), alina: lookOf('l5'), anna: lookOf('l11'), afrique: lookOf('l24'), asila: lookOf('l10'), walking: lookOf('l20'), adriana: lookOf('l12'), arianna: lookOf('l1'), angelica: lookOf('l30'), dove: lookOf('l2'), kira: lookOf('l21'), desiree: lookOf('l3'), noelle: lookOf('l8'), amara: lookOf('l16'), tessa: lookOf('l9'), selene: lookOf('l12'), jeans: lookOf('l8'), leather: lookOf('l21'), vela: { top: { id: 'sweater', c: 0xd9a34a }, bottom: { id: 'pleat', c: 0x3d5a45 }, legs: { id: 'boots' }, shoes: { id: 'heels', c: 0x3a2016 } }, nyx: { set: { id: 'column', c: 0x2a1238 }, neck: { id: 'ruff' }, hands: { id: 'opera' }, shoes: { id: 'heels' } }, sahra: { top: { id: 'tank', c: 0xf0a82e }, bottom: { id: 'track', c: 0x17303a }, outer: { id: 'bomber', c: 0x0f6b5c }, neck: { id: 'medal' }, shoes: { id: 'heels', c: 0xf4f2ee } } };
delete START.joy.head;   // no sunglasses the first time you meet her
for (const h in START) START[h].shoes ??= { id: 'heels' }; app.start = START; const blank = (hero) => ({ hero, wear: copy(START[hero] ?? GUESTS[hero]?.wear ?? START.elena), hair: 'own', colors: {} }); app.blank = blank;
/** Everybody's name: the models and the women of the story. */
app.nameOf = (h) => HEROES[h]?.n ?? GUESTS[h]?.n ?? S.book.find((e) => e.hero === h)?.who ?? 'She'; app.guests = loadGuests;
/** Pregnant or not: h = one woman, or 'all'. */
app.two = (h, on) => { setTwo(h, on); for (const g of new Set([...app.models, ...app.pals])) { if (!g) continue; carry(g, g.hero); gaitOf(g); } if (app.mode === 'free' && app.girl) app.setPose(0); ui.sync(); };
const gaitOf = (g) => { if (!g.own) g.gait(S.walk?.[g.hero] ?? (isTwo(g.hero) ? 'bump' : null)); };
/** Skirts that fall to the floor or stand off the body: no wide or seated poses in them. */
const LONG = new Set(['gala', 'petal', 'column', 'slitgown', 'goddess', 'plunge', 'backless', 'haltermidi', 'buttondress', 'sundress', 'shirtdress', 'qipao', 'ballet', 'knitdress', 'maxi', 'pleat', 'polkaskirt', 'asymskirt']), longIn = (w) => LONG.has(w.set ? w.set.id : w.bottom?.id), poseFor = (M, w, sit) => (longIn(w) ? M.stand.filter((q) => q !== STAND[1]) : sit ? [...M.stand, ...M.sit] : M.stand);
const drop = (g) => { if (g) { scene.remove(g.root); g.dispose(); } };
const make = async (d) => { const q = { ...d, fixedTop: d.fixedTop ?? S.fixedTop?.[d.hero], shape: d.own ? d.shape ?? {} : S.shape[d.hero] ?? {}, model: d.own ? d.look ?? {} : S.model[d.hero] }; if (isReal(d.hero)) { q.hair = 'own'; q.colors = {}; } await need(q); const g = dress(q); g.hero = d.hero; g.own = d.own; speaking(g, true); carry(g, d.hero); if (d.own) g.gait(null); else gaitOf(g); g.root.traverse((o) => { if (o.isMesh) o.castShadow = true; }); scene.add(g.root); return g; };
function show(list) { for (const g of app.models) if (!list.includes(g) && !app.pals.includes(g)) drop(g); for (const g of app.pals) g.root.visible = list.includes(g); app.models = list; app.girl = list[0]; grade(); }
/** Realistic women are lit and developed like a photograph; the stylised heroines keep the light they were drawn for. */
const PHOTO = [{ hemi: 0.22, env: 0.62, key: [0xffe6cc, 2.9, -4.6, 4.6, 5], rim: [0xffe9d6, 0.9, 5, 4.5, -5] }];
function grade() {
  const real = app.models.length > 0 && isReal(app.models[0].hero), st = app.where === 'studio'; R.toneMapping = real ? THREE.AgXToneMapping : THREE.ACESFilmicToneMapping; R.toneMappingExposure = real ? (st ? 1.2 : 1.35) : 1; if (!st) { scene.environment = HALL_ENV; scene.environmentRotation.y = 0; return; }
  scene.environment = real ? ROOM_ENV : HALL_ENV; const i = app.light % LIGHTS.length, l = (real && PHOTO[i]) || LIGHTS[i]; hemi.intensity = l.hemi; hemi.color.set(0xffffff); scene.environmentIntensity = l.env; for (const [L, a] of [[key, l.key], [rim, l.rim]]) { L.color.set(a[0]); L.intensity = a[1]; L.userData.off = new THREE.Vector3(a[2], a[3], a[4]); }
}
let act = null;   // a dance, a duet or something held, from the story
const clearProps = () => { act?.stop(); act = null; for (const p of app.props) { scene.remove(p); p.userData.dispose(); } app.props = []; };
function stand(g, pose, t = 0) { clearProps(); g.root.position.set(0, 0, 0); g.heading = pose.ry ?? 0; g.strike(pose, t); if (pose.prop) { const m = makeProp(pose.prop, g.k); m.position.copy(g.root.position); m.userData.set(pose, g); scene.add(m); app.props.push(m); } app.pose = pose; }

// ---------------------------------------------------------------- places
function place(where, v = 0, light = 0) {
  const st = where === 'studio'; app.where = where; if (!st) getHall(); if (hall) hall.root.visible = !st; studio.root.visible = st;

  if (st) { const b = studio.set(v); scene.background.set(b); scene.fog.far = 90; scene.fog.near = 60; const l = LIGHTS[light % LIGHTS.length]; hemi.intensity = l.hemi; hemi.color.set(0xffffff); scene.environmentIntensity = l.env; for (const [L, a] of [[key, l.key], [rim, l.rim]]) { L.color.set(a[0]); L.intensity = a[1]; L.userData.off = new THREE.Vector3(a[2], a[3], a[4]); } grade(); }
  else { hall.setVenue(v); const q = VENUES[v % VENUES.length], bright = q.hall > 0x808080; scene.background.set(q.hall); scene.fog.color.set(q.fog); scene.fog.near = 16; scene.fog.far = 44; hemi.color.set(q.key); hemi.intensity = bright ? 1.2 : 0.55; scene.environmentIntensity = bright ? 0.6 : 0.4; key.color.set(q.key); key.intensity = bright ? 2.4 : 3.2; key.userData.off = new THREE.Vector3(-2.2, 7, 6); rim.color.set(q.rim); rim.intensity = 2.6; rim.userData.off = new THREE.Vector3(3, 5, -6); grade(); }
}
app.setPlace = (b, l) => { if (b != null) app.backdrop = b; if (l != null) app.light = l; place('studio', app.backdrop, app.light); };

// ---------------------------------------------------------------- flow
async function put(d, pose, load = 'Getting dressed…', soft) { ui.load(load, soft); await paint(); let g; try { g = await make(d); } catch (e) { console.error(e); ui.load(null); ui.toast('That piece did not fit', 'Try another one'); return null; } show([g]); stand(g, pose, 0); C.cut = 1; ui.load(null); return g; }
app.home = async () => { wideShadow(3.4); cam.fov = 28; cam.updateProjectionMatrix(); leave(); app.mode = 'load'; app.brief = null; const h = Object.keys(START)[S.book.length % Object.keys(START).length], last = [...S.book].reverse().find((b) => b.hero === h); place('studio', [6, 5, 2][S.book.length % 3], 0); await put(last && last.score >= 60 ? { hero: h, wear: last.wear, hair: last.hair, colors: last.colors } : { hero: h, wear: START[h], colors: {} }, STAND[0]); view({ zoom: 1, az: 0.12 }); C.idle = 1; app.mode = 'home'; ui.screen('home'); };
app.career = () => { app.mode = 'menu'; ui.screen('career'); }; app.portfolio = () => { app.mode = 'menu'; ui.screen('portfolio'); }; app.people = () => { app.mode = 'menu'; ui.screen('people'); };
app.openBrief = (b) => { app.brief = b; app.hero = b.hero ?? app.hero; app.mode = 'menu'; ui.screen('brief'); };
app.call = () => app.openBrief(openCall(S.calls));
/** The atelier. */
app.atelier = async (hero, design) => { audio.unlock(); if (!HEROES[hero] && !GUESTS[hero]) await loadGuests(); leave(); app.hero = hero; app.mode = 'load'; ui.screen(null); app.design = design ? copy(design) : app.design?.hero === hero && app.design.brief === app.brief?.id ? app.design : blank(hero); app.design.hero = hero; app.design.brief = app.brief?.id; app.undo = []; app.standN = 0; place('studio', app.backdrop, 0); if (!await put(app.design, STAND[1])) { app.design = { ...blank(hero), wear: { top: { id: 'tee' }, bottom: { id: 'slim' }, shoes: { id: 'heels' } }, brief: app.brief?.id }; await put(app.design, STAND[1]); } view({ zoom: 1, az: 0.2 }); app.mode = 'edit'; ui.screen('edit'); audio.music.start(); };
let bT = 0, busy = false, again = false;
async function rebuild() { if (busy) { again = true; return; } busy = true; do { again = false; const pose = app.pose, old = app.girl; ui.load('Sewing…', true); await paint(); if (app.mode !== 'edit') break; try { const g = await make(app.design); if (app.mode !== 'edit') { drop(g); break; } g.t = old?.t ?? 0; show([g]); stand(g, pose, 0); } catch (e) { console.error(e); ui.toast('That piece did not fit', 'Try another one'); app.back(); } } while (again); ui.load(null); busy = false; if (app.mode === 'edit') ui.sync(); }
app.rebuild = () => { clearTimeout(bT); bT = setTimeout(rebuild, 60); };
/** While a slider moves: the same work without the curtain. */
app.gait = (id) => { (S.walk ??= {})[app.hero] = id; save(); const g = app.girl; if (!g) return; clearProps(); g.gait(id); g.walk(0.4); g.heading = 0.35; clearTimeout(app.strollT); app.strollT = setTimeout(() => { if (app.mode === 'edit' && app.girl === g && g.mode === 'strut') stand(g, app.pose, 0.6); }, 7000); ui.sync(); };   // she shows it on the spot
let qB = false, qA = false; app.quick = async () => { if (qB) { qA = true; return; } qB = true; do { qA = false; try { const pose = app.pose, old = app.girl, g = await make(app.design); if (app.mode !== 'edit' || busy) { drop(g); break; } g.t = old?.t ?? 0; show([g]); stand(g, pose, 0); } catch (e) { console.error(e); } await new Promise((r) => setTimeout(r, 30)); } while (qA); qB = false; };
/** Her own features (realistic women only); null = as she is. They stay the same in every commission. */
app.model = (o, live) => { const m = (S.model[app.hero] ??= {}); for (const k in o) if (o[k] == null) delete m[k]; else m[k] = o[k]; save(); if (live) app.quick(); else app.rebuild(); };
app.look = (id) => { app.mark(); app.design.wear = { ...lookOf(id), shoes: app.design.wear.shoes ?? { id: 'heels' } }; audio.sfx.swish(); app.rebuild(); };
/** A whole outfit of Brawl Girls Modeling. */
app.archive = (id) => { app.mark(); app.design.wear = { set: { id }, shoes: app.design.wear.shoes ?? { id: 'heels' } }; audio.sfx.swish(); app.rebuild(); };
app.mark = () => { app.undo.push(copy({ wear: app.design.wear, hair: app.design.hair, colors: app.design.colors })); if (app.undo.length > 30) app.undo.shift(); };
app.back = () => { const u = app.undo.pop(); if (!u) return; Object.assign(app.design, u); app.rebuild(); };
app.wear = (slot, id) => { app.mark(); const w = app.design.wear; if (!id && slot === 'bottom') { w.bottom = { id: 'briefs' }; } else if (!id || w[slot]?.id === id) { if (['top', 'bottom', 'shoes'].includes(slot) || (slot === 'set' && !id)) { if (slot === 'set') { delete w.set; w.top ??= { id: 'bra' }; w.bottom ??= { id: 'briefs' }; } else return; } else if (slot === 'set') { delete w.set; w.top ??= { id: 'bra' }; w.bottom ??= { id: 'briefs' }; } else delete w[slot]; } else { w[slot] = { id }; if (slot === 'top' || slot === 'bottom') { delete w.set; w.top ??= { id: 'bra' }; w.bottom ??= { id: 'briefs' }; } } audio.sfx.swish(); app.rebuild(); };
app.dye = (slot, v, live) => { if (!live) app.mark(); const w = app.design.wear[slot]; if (!w) return; Object.assign(w, v); for (const k of ['c', 'm']) if (w[k] == null || w[k] === 0 && k === 'm') delete w[k]; if ('a' in v || slot === 'shoes' || !app.girl?.redye(slot, w)) app.rebuild(); };
app.idea = () => { app.mark(); app.design.wear = herIdea(app.hero, S, rnd); app.rebuild(); };
app.judge = () => judgeLook(app.design.wear, app.brief, S.book.slice(-12).reverse().map((b) => b.print));
app.turn = () => { app.standN = (app.standN + 1) % 6; stand(app.girl, STAND[[1, 0, 4, 5, 6, 8][app.standN]], 0.5); };

// ---------------------------------------------------------------- the performance
const P = { on: false }; app.P = P;
app.ready = async () => {
  if (app.storyEdit) { app.storyEdit.done(); return; } const b = app.brief, run = b?.kind !== 'shoot'; if (!b) return app.freeShoot(); app.lookScore = app.judge(); app.wish = wishOf(b, app.hero); app.wishOk = app.wish ? meets(app.wish[1], app.lookScore.profile) : true; Object.assign(P, { on: true, run, n: 0, N: run ? 3 : 4, list: [], state: 'go', t: 0, arc: b.arc }); clearShots(); app.mode = 'load'; ui.screen(null); ui.load(run ? 'Backstage…' : 'Setting the lights…'); await paint();
  const g = app.girl; if (run) { place('hall', b.place); hall.flash = 0.9; clearProps(); g.walk(0); g.root.position.set(0, 0, hall.z0 + 4.5); g.heading = 0; P.z = hall.z0 + 4.5; P.marks = [-1.6, 4.2, hall.z1 - 0.5]; C.view = 'front'; Object.assign(C, { az: 0.05, a: 0.05, zoom: 0.84, el: 0.03 }); } else { place('studio', b.alt ?? app.backdropFor(b), b.light); stand(g, STAND[0], 0); view({ zoom: 1, az: 0 }); }
  C.cut = 1; C.idle = 0; app.mode = 'play'; ui.load(null); ui.screen('play'); audio.music.start(); if (run) audio.sfx.applause(1.5); else deal();
};
app.backdropFor = (b) => [4, 1, 2, 3, 5][b.place % 5];
/** Four cards; the feeling the brief wants now is always among them. */
function deal() { const want = P.arc[Math.min(P.arc.length - 1, P.n)], rest = Object.keys(MOODS).filter((m) => m !== want).sort(() => rnd() - 0.5).slice(0, 3); P.cards = [want, ...rest].sort(() => rnd() - 0.5); P.state = 'cards'; P.t = 0; P.pick = null; ui.sync(); }
app.pick = (m) => { if (P.state !== 'cards') return; vibrate(12); audio.sfx.click(); P.pick = m; if (!P.run || P.at) hit(); else { P.state = 'wait'; ui.sync(); } };
function hit() {
  const m = P.pick ?? HEROES[app.hero].moods[P.n % 2], M = MOODS[m], w = app.design.wear, bank = poseFor(M, w, !P.run), left = bank.filter((q) => !P.list.some((x) => x.pose === q.n)), pose = (left.length ? left : bank)[Math.floor(rnd() * (left.length || bank.length))]; P.mood = m; P.free = !P.pick;
  const g = app.girl; if (P.run) { clearProps(); g.strike(pose, 0.5); P.head = pose.ry ?? 0; } else stand(g, pose, pose.prop || app.props.length ? 0 : 0.55); g.setSmile(M.smile); audio.sfx.swish(); if (hall) P.burst = 1.4; P.poseN = pose.n; P.state = 'ring'; P.t = 0; P.ring = 1.5; if (!P.run) { C.zoom = [1, 1.9, 4.2, 1.15][P.n]; C.az = [0, 0.3, -0.12, -0.35][P.n]; } ui.sync();
}
app.tap = () => { if (P.state !== 'ring') return; const e = Math.abs(P.ring - P.t); finish(S.set.assist ? 1 : clamp(1.08 - e / 0.42, 0, 1)); };
function finish(time) { if (P.free) time *= 0.5; const ask = P.arc[Math.min(P.arc.length - 1, P.n)]; P.told = P.mood === ask ? 'That was the feeling.' : `The moment asked for ${MOODS[ask].n.toLowerCase()}.`; P.list.push({ mood: P.mood, time, pose: P.poseN }); P.last = time; vibrate(time > 0.8 ? 30 : 12); snap(MOODS[P.mood].n); P.state = 'after'; P.t = 0; ui.sync(); }
function playStep(dt) {
  P.t += dt; const g = app.girl;
  if (P.run) {
    const mark = P.marks[P.n]; if (P.state === 'go' && mark - P.z < 3.2) deal();
    if (g.mode === 'strut') { const v = g.speed * dt; g.pace = 1.18; if (P.state === 'end') { P.head = PI; P.z -= Math.max(0, -Math.cos(g.heading)) * v; } else { P.head = 0; if (P.z < mark) P.z += v; else if (!P.at) { P.at = 1; if (P.pick) hit(); else { g.strike(STAND[0], 0.45); P.wait = 0; } } } const n = Math.floor(g.walkPhase / PI); if (n !== P.heel) { P.heel = n; audio.sfx.heel(1); } }
    if (P.at && P.state === 'cards') { P.wait += dt; if (P.wait > 3.5) hit(); } g.heading += clamp(wrap((P.head ?? 0) - g.heading), -3 * dt, 3 * dt); g.root.position.set(0, 0, P.z);
  }
  if (P.state === 'ring' && P.t > P.ring + 0.5) finish(S.set.assist ? 1 : 0.15);
  if (P.state === 'after' && P.t > 1.5) { P.n++; P.at = 0; if (P.n >= P.N) { P.state = 'end'; P.t = 0; if (P.run) { g.walk(0.45); audio.sfx.applause(4); } ui.sync(); } else if (P.run) { P.state = 'go'; g.walk(0.45); g.setSmile(0.35); ui.sync(); } else deal(); }
  if (P.state === 'end' && P.t > (P.run ? 2.6 : 0.6)) verdict();
}
function verdict() {
  P.on = false; const b = app.brief, r = { ...app.lookScore, expression: judgePlay(P.list, b.arc, HEROES[app.hero], app.wishOk) }, t = total(r), st = stars(t), before = { ch: chapterOf(S), fab: Object.keys(FABRIC_KEY).filter((m) => S.medals[FABRIC_KEY[m][0]] >= FABRIC_KEY[m][1]) }, first = !S.done[b.id], news = [];
  app.result = { r, t, st, news, first, wish: app.wishOk && app.wish, cover: 0 };
  if (st) {
    for (const k in MEDAL_AT) if (r[k][0] >= MEDAL_AT[k]) { S.medals[k]++; news.push(['medal', k]); } for (const m of Object.keys(FABRIC_KEY)) if (!before.fab.includes(m) && S.medals[FABRIC_KEY[m][0]] >= FABRIC_KEY[m][1]) news.push(['fabric', +m]);
    if (b.call != null) S.calls++; else S.done[b.id] = Math.max(S.done[b.id] ?? 0, st); const ch = chapterOf(S); if (ch > before.ch) news.push(['chapter', ch]); const was = S.bond[app.hero]; S.bond[app.hero] += 1 + (app.wishOk ? 1 : 0); for (const [i, n] of [2, 6, 11].entries()) if (was < n && S.bond[app.hero] >= n) news.push(['talk', i]);
    app.entry = { id: Date.now(), hero: app.hero, wear: copy(app.design.wear), hair: app.design.hair, colors: copy(app.design.colors), title: b.title, score: t, print: fingerprint(app.design.wear) }; S.book.push(app.entry); if (S.book.length > 40) S.book.shift(); app.cover(0); if (b.call == null && BRIEFS.every((q) => S.done[q.id]) && !S.seen.end) news.push(['end', 0]); save(true);
  }
  app.mode = 'menu'; ui.screen('verdict'); if (st >= 2) audio.sfx.applause(3);
}
app.next = () => { const b = app.brief; if (b?.call == null && !S.seen.end && BRIEFS.every((q) => S.done[q.id])) app.finale(); else app.career(); };
app.finale = async (cast) => { if (!cast) { S.seen.end = 1; save(true); } leave(); app.mode = 'load'; ui.screen(null); place('hall', 0); detail.fine = false; const gs = []; for (const [i, h] of (cast ? Object.keys(cast) : ['vela', 'nyx', 'sahra']).entries()) { ui.load(`The last walk: ${HEROES[h].n}`); await paint(); const e = cast ? { hero: h, wear: { ...lookOf(cast[h]), shoes: { id: 'heels' } }, colors: {} } : S.book.filter((x) => x.hero === h).sort((a, b) => b.score - a.score)[0]; gs.push(await make(e ? { hero: h, wear: e.wear, hair: e.hair, colors: e.colors } : { hero: h, wear: START[h], colors: {} })); } show(gs); const q = TRIO[7].g; gs.forEach((g, i) => { g.root.position.set(q[i].at[0] * g.S * 1.45, 0, hall.z1 - 1.8 + q[i].at[1] * g.S); g.heading = q[i].ry ?? 0; g.strike(q[i], 0); g.setSmile(0.9); }); detail.fine = true; hall.flash = 2; Object.assign(C, { view: 'front', az: 0, a: 0, zoom: 1, z: 1, cut: 1 }); ui.load(null); app.mode = 'end'; ui.screen('end'); audio.music.start(); audio.sfx.applause(6); };

// ---------------------------------------------------------------- free shoot
app.freeShoot = () => { app.mode = 'free'; clearShots(); app.moodN = 'serene'; app.near = 1; app.idx = 0; app.mirror = false; ui.screen('free'); app.setPose(0, 0); };
app.freePose = (m) => { app.moodN = m; for (const g of app.models) g.setSmile(MOODS[m].smile); ui.sync(); };
/** The friends of a pose for two or three: the latest look of each in the portfolio, or the one she came with. */
const kin = (h, i) => { const l = Object.keys(START).filter((x) => isReal(x) === isReal(h) && x !== h); return l[((S.pal ?? 0) + i) % l.length]; };
async function friend(i) { const h = kin(app.hero, i); if (app.pals[i]?.hero === h) return; ui.load(`Calling ${HEROES[h].n}…`); await paint(); const e = [...S.book].reverse().find((b) => b.hero === h), g = await make(e ? { hero: h, wear: e.wear, hair: e.hair, colors: e.colors } : blank(h)), old = app.pals[i]; app.pals[i] = g; if (old) drop(old); }
let posing = false; const elevate = (p) => { const e = p.el ?? 0; if (e !== (app.elev ?? 0)) { C.el = e || 0.05; C.az = 0; } app.elev = e; const sd = sideOf(app.girl, p, app.mirror); if (sd !== (app.sided ?? 0)) C.az = sd; app.sided = sd; };   // poses seen from above bring their own camera height
app.setPose = async (step = 0, fam = app.fam) => {
  if (posing || app.mode !== 'free') return; posing = true; if (fam !== app.fam) app.idx = 0; app.fam = fam; const all = BOOK[fam][2], list = isTwo(app.hero) ? all.filter((p) => !facedown(p)) : all; app.idx = (app.idx + step + list.length) % list.length; const base = list[app.idx], me = app.girl;
  try { for (let i = 0; i < peopleIn(base) - 1; i++) await friend(i); } finally { ui.load(null); posing = false; } if (app.mode !== 'free' || app.girl !== me) { if (app.mode !== 'free') dropPals(); return; }
  clearProps(); const G = [me, ...app.pals].slice(0, peopleIn(base)); app.props = arrange(scene, G, base, app.mirror); act = performanceFor(scene, G, base, app.mirror); show(G); app.poseName = base.n; app.poseN = list.length; app.pose = base; const near = base.crop ? 1.8 : 1; if (near !== app.near) { C.zoom = near; C.pan = 0; app.near = near; } elevate(base); C.cut = 1; app.freePose(app.moodN);
};
app.flipPose = () => { app.mirror = !app.mirror; app.setPose(0); }; app.nextPal = () => { S.pal = (S.pal ?? 0) + 1; save(); app.setPose(0); };
const dropPals = () => { const l = app.pals; app.pals = []; for (const g of l) { app.models = app.models.filter((x) => x !== g); drop(g); } };
app.shoot = () => { snap(app.poseName ?? MOODS[app.moodN].n); };
app.keep = () => { app.entry = { id: Date.now(), hero: app.hero, who: app.nameOf(app.hero), wear: copy(app.design.wear), hair: app.design.hair, colors: copy(app.design.colors), title: 'Studio day', score: 0, print: [] }; S.book.push(app.entry); if (S.book.length > 40) S.book.shift(); app.cover(app.shots.length - 1); save(true); ui.toast('Saved', 'It is in your portfolio'); };
const clearShots = () => { app.shots = []; };
/** The picture for a magazine: what is on the set now, large and without the buttons. */
app.sitting = () => { clearTimeout(app.strollT); return picture(900, 1200); };
function picture(w, h) {
  const fr = C.fr, a = C.at.clone(), H = C.H, W = C.W; app.full = true; C.fr = null; C.cut = 1; camera(0); draw(); app.full = false; C.fr = fr; C.at.copy(a); C.H = H; C.W = W;
  const c = document.createElement('canvas'); c.width = w; c.height = h; const k = canvas.width / innerWidth, ch = innerHeight * k * 0.98, cw = Math.min(canvas.width, ch * w / h), sh = cw * h / w, x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(canvas, (canvas.width - cw) / 2, (canvas.height - sh) / 2, cw, sh, 0, 0, w, h); return c;
}
app.cover0 = () => { if (posing || app.mode !== 'free') return; audio.sfx.shutter(); const c = app.sitting(); app.issue = { c, hero: app.hero, name: app.nameOf(app.hero) }; app.mode = 'menu'; ui.screen('covers'); };
app.freeBack = () => { app.mode = 'free'; ui.screen('free'); };
/** To print: into the album under Covers, and into her portfolio. */
app.print = async (cv, title, mag) => { const [{ album }] = await Promise.all([import('./story/album.js')]), img = cv.toDataURL('image/jpeg', 0.9), i = app.issue; const ok = await album.put('photos', { img, title, day: 1, name: i.name, run: 0, hero: i.hero, who: ['me'], kind: 'cover', mag, studio: 1 }); app.entry = { id: Date.now(), hero: i.hero, who: i.name, wear: copy(app.design.wear), hair: app.design.hair, colors: copy(app.design.colors), title, score: 0, print: [] }; S.book.push(app.entry); if (S.book.length > 40) S.book.shift(); const c = document.createElement('canvas'); c.width = 210; c.height = 280; c.getContext('2d').drawImage(cv, 0, 0, 210, 280); app.entry.img = c.toDataURL('image/jpeg', 0.78); save(true); ui.toast(ok ? 'Printed' : 'In her portfolio', ok ? 'In the album under Covers, and in her portfolio' : 'The album is full'); };
function snap(n) {
  audio.sfx.shutter(); const f = document.getElementById('flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); const fr = C.fr, a = C.at.clone(), H = C.H, W = C.W; app.full = true; C.fr = null; C.cut = 1; camera(0); draw(); app.full = false; C.fr = fr; C.at.copy(a); C.H = H; C.W = W;
  const w = 540, h = 720, c = document.createElement('canvas'); c.width = w; c.height = h; const k = canvas.width / innerWidth, ch = innerHeight * k * 0.98, cw = Math.min(canvas.width, ch * w / h), sh = cw * h / w; c.getContext('2d').drawImage(canvas, (canvas.width - cw) / 2, (canvas.height - sh) / 2, cw, sh, 0, 0, w, h); app.shots.push({ url: c.toDataURL('image/jpeg', 0.86), n, c }); if (app.shots.length > 12) app.shots.shift(); ui.sync();
}
app.cover = (i) => { const s = app.shots[i]; if (!s || !app.entry) return; app.result && (app.result.cover = i); const c = document.createElement('canvas'); c.width = 210; c.height = 280; c.getContext('2d').drawImage(s.c, 0, 0, 210, 280); app.entry.img = c.toDataURL('image/jpeg', 0.72); save(); };
function leave() { P.on = false; clearProps(); dropPals(); audio.music.stop(); if (app.girl) { app.girl.gaze = null; app.girl.pace = 1; } }

// ---------------------------------------------------------------- camera
const C = { az: 0, a: 0, el: 0.05, e: 0.05, zoom: 1, z: 1, pan: 0, p: 0, at: new THREE.Vector3(0, 1.4, 0), H: 3.1, W: 1.7, cut: 1, fr: null, idle: 0 }; app.C = C;
const view = (o) => Object.assign(C, { zoom: 1, z: o.zoom ?? 1, az: 0, a: o.az ?? 0, el: 0.05, e: 0.05, pan: 0, p: 0, cut: 1, view: 'free', idle: 0 }, o);
app.zoom = (k) => { C.zoom = clamp(C.zoom * k, 0.7, 6); if (C.zoom <= 1) C.pan = 0; };
app.focusOn = (n) => { C.pan = 0; C.zoom = { full: 1, half: 1.9, face: 5.2 }[n]; C.az = n === 'full' ? 0.2 : 0; };
const ptr = new Map(); let gap = 0, midY = 0; const may = () => ['home', 'edit', 'free', 'end'].includes(app.mode);
canvas.addEventListener('pointerdown', (e) => { audio.unlock(); if (app.mode === 'play') { app.tap(); return; } ptr.set(e.pointerId, { x: e.clientX, y: e.clientY, b: e.button }); try { canvas.setPointerCapture(e.pointerId); } catch (x) { /* gone already */ } if (ptr.size === 2) { const [a, b] = [...ptr.values()]; gap = Math.hypot(a.x - b.x, a.y - b.y); midY = (a.y + b.y) / 2; } });
canvas.addEventListener('pointermove', (e) => { const q = ptr.get(e.pointerId); if (!q || !may()) return; const dx = e.clientX - q.x, dy = e.clientY - q.y; q.x = e.clientX; q.y = e.clientY; C.idle = 0; const per = C.H / innerHeight * 1.15 / C.z; if (ptr.size === 1) { C.az -= dx * 0.0085; if (C.zoom > 1.35) C.pan += dy * per; else C.el = clamp(C.el + dy * 0.004, -0.04, 1); } else if (ptr.size === 2) { const [a, b] = [...ptr.values()], g = Math.hypot(a.x - b.x, a.y - b.y), m = (a.y + b.y) / 2; if (gap > 8) app.zoom(g / gap); C.pan += (m - midY) * per; gap = g; midY = m; } });
for (const k of ['pointerup', 'pointercancel']) canvas.addEventListener(k, (e) => ptr.delete(e.pointerId)); canvas.addEventListener('contextmenu', (e) => e.preventDefault()); canvas.addEventListener('wheel', (e) => { e.preventDefault(); if (may()) app.zoom(Math.exp(-e.deltaY * 0.0012)); }, { passive: false });
const _v = new THREE.Vector3(), _h = new THREE.Vector3(), lo = new THREE.Vector3(), hi = new THREE.Vector3(), ctr = new THREE.Vector3(0, 1.4, 0), head = new THREE.Vector3(0, 2.4, 0);
function camera(dt) {
  const f = app.full ? { x: 0, y: 0, w: innerWidth, h: innerHeight } : ui.free(), k = C.cut ? 1 : 1 - Math.exp(-7 * dt), on = app.where === 'hall'; C.fr ??= { ...f }; for (const q of ['x', 'y', 'w', 'h']) C.fr[q] += (f[q] - C.fr[q]) * k; const r = C.fr, asp = r.w / r.h, list = app.models; let fw = 1.7, fh = 3.15;
  if (list.length) {
    lo.set(99, 0, 99); hi.set(-99, 0, -99); const cs = Math.cos(C.a), sn = Math.sin(C.a); let xl = 99, xr = -99, zl = 99, zr = -99, top = 0; for (const g of list) for (let i = 1; i < 18; i++) { g.boneList[i].getWorldPosition(_v); const x = _v.x * cs - _v.z * sn; xl = Math.min(xl, x); xr = Math.max(xr, x); const z = _v.x * sn + _v.z * cs; zl = Math.min(zl, z); zr = Math.max(zr, z); top = Math.max(top, _v.y); lo.min(_v); hi.max(_v); } const t = top + 0.42; list[0].boneList[5].getWorldPosition(_h); _h.y += 0.08;
    if (on && list.length === 1) { ctr.set(0, 1.5, list[0].root.position.z); } else { fw = Math.max(1.5, xr - xl + 0.75); fh = Math.max(1.55, t + 0.22, (zr - zl + 0.7) * Math.sin(C.e) + t * Math.cos(C.e)); ctr.set((lo.x + hi.x) / 2, t / 2 - 0.02, (lo.z + hi.z) / 2); const mid = (xl + xr) / 2 - (ctr.x * cs - ctr.z * sn); ctr.x += mid * cs; ctr.z -= mid * sn; if (list.length > 1) _h.set(ctr.x, top, ctr.z); } if (app.full) { fw = Math.max(1.5, fw - 0.2); fh *= 0.98; } head.lerp(_h, C.cut ? 1 : 1 - Math.exp(-14 * dt));
  }
  const calm = !on && list[0]?.mode === 'pose' && list[0].pose?.clip; if (calm && !app.full) { fh = Math.max(fh, 3.0); fw += 0.35; } const kk = calm && !C.cut ? 1 - Math.exp(-1.4 * dt) : k;   // dancers move inside the picture, the picture stays
  C.H += (fh - C.H) * kk; C.W += (fw - C.W) * kk; C.z = Math.exp(damp(Math.log(C.z), Math.log(C.zoom), C.cut ? 99 : 6, C.cut ? 1 : dt)); C.pan = clamp(C.pan, -2.4, 1); C.p += (C.pan - C.p) * (C.cut ? 1 : 1 - Math.exp(-12 * dt)); if (C.idle) C.az = 0.12 + 0.35 * Math.sin(app.t * 0.22);
  C.a += wrap(C.az - C.a) * (C.cut ? 1 : 1 - Math.exp(-9 * dt)); C.e += (C.el - C.e) * (C.cut ? 1 : 1 - Math.exp(-9 * dt));
  const tn = Math.tan(cam.fov * PI / 360), photo = app.full ? Math.min(asp, 0.75) : asp, crop = app.full ? Math.min(1, asp / 0.75) : 1, D0 = Math.max(C.H / (2 * tn * crop), C.W / (2 * tn * photo)) + 0.35, dist = Math.max(0.95, D0 / C.z); _v.copy(ctr).lerp(head, sm(1, 3.4, C.z)); if (list.length === 1 && C.z > 1.2) _v.y = Math.max(_v.y, head.y + 0.27 - (dist - 0.1) * tn * crop); /* her head never leaves the picture */ _v.y = Math.max(0.35, _v.y + C.p); C.at.lerp(_v, C.cut ? 1 : 1 - Math.exp(-(calm ? 1.8 + 6 * sm(1, 3.4, C.z) : 9) * dt)); if (on) C.at.z = _v.z; C.cut = 0;
  const ce = Math.cos(C.e); cam.position.set(C.at.x + Math.sin(C.a) * ce * dist, Math.max(0.42, C.at.y + Math.sin(C.e) * dist), C.at.z + Math.cos(C.a) * ce * dist); cam.aspect = asp; cam.setViewOffset(r.w, r.h, -r.x, -r.y, innerWidth, innerHeight); cam.lookAt(C.at); cam.updateMatrixWorld();
  aim.position.set(C.at.x, 1, C.at.z); for (const L of [key, rim]) { _v.copy(L.userData.off).applyAxisAngle(_h.set(0, 1, 0), C.a); L.position.copy(aim.position).add(_v); } if (!on) { studio.face(C.a); scene.environmentRotation.y = scene.environment === ROOM_ENV ? C.a : 0; } aim.updateMatrixWorld();
}

/** Where her face is on the screen: the timing ring sits there. */
const _f = new THREE.Vector3(); app.facePx = () => { app.girl.boneList[5].getWorldPosition(_f); _f.y += 0.1; _f.project(cam); return [(_f.x + 1) / 2 * innerWidth, (1 - _f.y) / 2 * innerHeight]; };
// ---------------------------------------------------------------- frame
function tick(dt) {
  app.t += dt; if (app.mode === "story") { if (app.where === "hall" && hall) { cam.getWorldDirection(_h); hall.update(dt, cam.position.z - 4, cam.position.z, _h.z, 0); hall.crowd.press.visible = cam.position.z < hall.crowd.press.position.z - 0.4; } tale?.tick(dt); return; } act?.tick(dt); if (P.on && app.mode === 'play') playStep(dt); if (app.where === 'hall' && hall) { cam.getWorldDirection(_h); hall.update(dt, app.girl?.root.position.z ?? 0, cam.position.z, _h.z, 0); hall.crowd.press.visible = cam.position.z < hall.crowd.press.position.z - 0.4; /* the last picture is taken from among them */ if (P.burst > 0) { P.burst -= dt; if (rnd() < dt * 9) { pop.intensity = 26; pop.position.set((rnd() - 0.5) * 5, 2.2, (app.girl?.root.position.z ?? 0) + 4); audio.sfx.flash(); } } } pop.intensity *= Math.exp(-dt * 22);
  for (const g of app.models) { g.gaze = g.mode === 'pose' ? cam.position : null; g.outline.visible = S.set.quality !== 'low'; g.begin(dt); } for (const g of app.models) g.end(app.models); act?.carry(); camera(dt); if (app.mode === 'play') ui.ring();
}
const draw = () => R.render(scene, cam);
function size() { const low = S.set.quality === 'low'; R.setPixelRatio(Math.min(devicePixelRatio || 1, low ? 1.25 : 2)); R.setSize(innerWidth, innerHeight, false); key.shadow.mapSize.setScalar(low ? 768 : 1536); key.shadow.map?.dispose(); key.shadow.map = null; hall?.setLow(low); hall?.setPx(R.getPixelRatio()); C.fr = null; } app.size = size; addEventListener('resize', size); size();
let last = 0, frames = 0, ft = 0; window.__fps = 0; const fixed = params.get('fixedstep') === '1';
function loop(now) { requestAnimationFrame(loop); let dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; if (fixed) dt = 1 / 60; frames++; if (now - ft > 1000) { window.__fps = Math.round(frames * 1000 / (now - ft)); frames = 0; ft = now; } if (app.paused || app.mode === 'load') return; for (let i = +(params.get('warp') ?? 1) || 1; i > 0; i--) tick(dt); draw(); }
onPauseResume(() => { app.paused = true; audio.pause(); save(true); }, () => { app.paused = false; last = performance.now(); audio.resume(); });
const ui = createUI(app, { audio, goHome }); app.ui = ui; onBack(() => (app.mode === "story" ? tale?.back() : ui.back()));
// ---------------------------------------------------------------- story mode (story/): loaded when it is opened
let tale = null; const KS = key.shadow.camera, wideShadow = (w) => { KS.left = -w; KS.right = w; KS.top = w; KS.bottom = -2.6; KS.updateProjectionMatrix(); };
const photoLight = () => { R.toneMapping = THREE.AgXToneMapping; R.toneMappingExposure = 1.3; };
app.leaveEdit = () => { clearProps(); show([]); studio.root.visible = false; photoLight(); };
app.tale = async () => { if (tale) return tale; ui.load("Opening the first page…"); await paint(); const { createStory } = await import("./story/game.js"); tale = createStory(app, { scene, cam, R, lights: { hemi, key, rim, pop, aim }, env: ROOM_ENV, audio, S, save, make, draw, flashes: (k) => { if (hall) hall.flash = k; }, hall: (v) => { studio.root.visible = false; if (v < 0) { if (hall) hall.root.visible = false; app.where = "story"; } else place("hall", v); photoLight(); } }); ui.load(null); return tale; };
app.story = async (me, name) => { const t = await app.tale(); leave(); app.mode = "load"; ui.screen(null); app.leaveEdit(); wideShadow(5.2); app.brief = null; if (me) await t.begin(me, name); else if (t.saved) await t.enter(); else app.storyMenu(); };
app.storyMenu = async () => { await app.tale(); ui.screen("story"); };
app.album = async () => { const t = await app.tale(); leave(); ui.screen(null); app.leaveEdit(); wideShadow(5.2); t.openAlbum(); };
window.__game = { app, get tale() { return tale; }, C, R, scene, cam, tick, draw, get state() { return { mode: app.mode, play: P.on && [P.state, P.n, +(P.z ?? 0).toFixed(1)], calls: R.info.render.calls, tris: R.info.render.triangles, brief: app.brief?.id, hero: app.hero }; } };
await document.fonts?.load?.("40px 'Bungee'").catch?.(() => 0); requestAnimationFrame(loop);
const sc = params.get('scene'), at = BRIEFS.find((b) => b.id === params.get('brief')) ?? BRIEFS[0];
if (sc === 'edit' || sc === 'play' || params.has('autoplay')) { app.brief = at; const h = at.hero ?? params.get('hero') ?? 'elena'; if (sc === 'edit' && params.has('free')) app.brief = null; await app.atelier(h, blank(h)); if (sc !== 'edit') { await app.ready(); if (params.has('autoplay')) setInterval(() => { if (P.state === 'cards') app.pick(P.cards.find((c) => c === P.arc[P.n]) ?? P.cards[0]); else if (P.state === 'ring' && P.t > P.ring - 0.05) app.tap(); }, 30); } }
else await app.home(); if (['career', 'portfolio', 'people'].includes(sc)) app[sc](); document.documentElement.dataset.ready = 1;
