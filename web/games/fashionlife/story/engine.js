// The director: plays the scenes of script.js with living people. Beats move, turn and gesture the cast, place the camera and wait for the reader.
import * as THREE from 'three';
import { furnish, buildSet, HALLSPOTS, HALLSEATS } from './sets.js';
import { poses, isSit, isDance, PAIRS } from './gestures.js';
import { buildGuest, speaking } from './people.js';
import { danceTo } from '../../runway/dances.js';
import { BOUDOIR } from '../../runway/poses_more.js';
import { HEEL_UP, flip, inTrousers } from '../../runway/poses.js';
import { makeProp } from '../../runway/props.js';
import { held, carry } from './held.js';
import { BELLY } from './moves7.js';
import { swell, WALK7 } from './poses7.js';

const PI = Math.PI, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), wrap = (a) => { a = (a + PI) % (2 * PI); return (a < 0 ? a + 2 * PI : a) - PI; }, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
/** Friends who make themselves at home when they sit down to talk to you: one foot up, a hand behind the neck. Only in trousers. */
const AT_HOME = new Set(['paz', 'lola', 'cass', 'vesna', 'yuna', 'dot', 'marlowe', 'perpetua', 'rosa', 'rei', 'bianca']), CALM = new Set(['sit', 'sit_cross', 'sit_lean']);
const BRIEF = ["look_back", "shrug", "point", "surprise", "wave", "nod", "shake_head", "cheers", "angry", "plead", "applaud", "laugh"];
const TALK = ['talk', 'talk2', 'explain'], ROLES = { whisper: 1, cheek_kiss: 1, behind: 1 };   // in these the one who does it is the second of the two bodies
const _a = V(), _b = V(), _c = V();

export class Director {
  /** ctx: { scene, cam, R, lights: {hemi, key, rim, pop, aim}, env, audio, ui, cast, scenes, state, hall(venue) , makeModel(def), makeHero(), low() } */
  constructor(ctx) { Object.assign(this, ctx); this.pool = new Map(); this.on = new Map(); this.props = []; this.sheet = []; this.shot = { k: 'wide', id: null }; this.t = 0; this.look = V(0, 1.4, 0); this.eye = V(0, 1.7, 8); this.cut = 1; this.fade = 0; this.fadeTo = 0; this.shake = 0; this.spot = 0; this.tokens = 0; this.disco = 0; this.held = 0; this.turn = 0; }

  // ---------------------------------------------------------------- the cast
  /** Everybody a scene can show, choices included. */
  static people(beats, out = new Set()) { for (const b of beats ?? []) { const [k, a, c, d] = b; if (['enter', 'put', 'walk', 'exit', 'do', 'say'].includes(k)) { out.add(a); if (k === 'do' && PAIRS[c] && d) out.add(d); } else if (k === 'choice') for (const o of a) Director.people(o.beats, out); else if (k === 'if') { Director.people(c, out); Director.people(d, out); } } return out; }
  async load(id) {
    const old = this.pool.get(id); if (old && !(id === 'me' && this.heroDirty)) return old; if (old) { this.drop(old); this.pool.delete(id); } const c = this.cast[id]; if (id !== 'me' && !c) throw new Error('unknown character ' + id);
    const g = id === 'me' ? await this.makeHero() : c.kind === 'guest' ? buildGuest(c.look) : await this.makeModel(c); if (id === 'me') this.heroDirty = false; speaking(g, !g.guest); g.root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } }); if (g.outline) g.outline.visible = false;
    const a = { id, g, sex: g.sex ?? 'f', x: 0, z: 0, h: 0, list: null, i: 0, gt: 0, name: '', mood: 0.3, mouth: 0, seed: id.length * 1.7 + (id.charCodeAt(0) % 7) }; if (id !== 'me' && c.walk) g.gait(c.walk === 'catwalk' ? 'soft' : c.walk); g.root.visible = false; this.scene.add(g.root); this.pool.set(id, a); return a;
  }
  drop(a) { this.unhold(a); this.scene.remove(a.g.root); a.g.dispose?.(); }
  trim(keep) { for (const [id, a] of [...this.pool]) if (!keep.has(id) && !this.on.has(id) && this.pool.size > (this.low() ? 4 : 7)) { this.drop(a); this.pool.delete(id); } }

  // ---------------------------------------------------------------- a scene
  setPlace(name, time) {
    if (name === "villa") furnish(this.trophies ?? []); const key = name + time + (name === "villa" ? (this.trophies ?? []).join() : ""); if (this.placeKey === key) return; this.clearPlace(); this.placeKey = key; const hall = name === 'hall'; this.hallOn = hall; this.hall(hall ? this.venue ?? 0 : -1); this.venue = null; const s = hall ? null : buildSet(name, time); this.set = s; if (s) { this.scene.add(s.root); if (s.name === 'club' || s.disco) this.disco = 1; }
    this.spots = s?.spots ?? HALLSPOTS; this.seats = s?.seats ?? HALLSEATS; if (!s) return; const { hemi, key: K, rim, pop } = this.lights, l = s.light; hemi.color.set(l.hemi[0]); hemi.groundColor.set(l.hemi[1]); hemi.intensity = l.hemi[2]; this.scene.environment = this.env; this.scene.environmentRotation.y = 0; this.scene.environmentIntensity = l.env; for (const [L, q] of [[K, l.key], [rim, l.rim]]) { L.color.set(q[0]); L.intensity = q[1]; L.userData.off = V(q[2], q[3], q[4]); } this.base = { hemi: l.hemi[2], key: l.key[1], env: l.env }; if (s.pop) { pop.color.set(s.pop[0]); pop.position.set(s.pop[2], s.pop[3], s.pop[4]); } else pop.intensity = 0; this.scene.background.set(s.bg); this.scene.fog.color.set(s.bg); this.scene.fog.near = 60; this.scene.fog.far = 90;
  }
  clearPlace() { for (const a of this.extras ?? []) this.drop(a); this.extras = []; if (this.set) { this.scene.remove(this.set.root); this.set.dispose(); this.set = null; } this.placeKey = null; this.disco = 0; this.clearProps(); }
  clearProps() { for (const p of this.props) { this.scene.remove(p); p.userData.dispose?.(); } this.props = []; }
  /** A few people who live in the place. */
  crowd() { if (this.low() || !this.set) return; const used = new Set([...this.pool.values()].map((a) => this.cast[a.id]?.look)), max = this.on.size > 3 ? 1 : 2; for (const [x, z, ry, what, look] of this.set.crowd) { if (this.extras.length >= max) break; if (used.has(look)) continue; const g = buildGuest(look), a = { id: 'x' + look, g, sex: g.sex, x, z, h: ry, i: 0, gt: 0, mood: 0.4, mouth: 0, seed: look, extra: 1 }; g.root.traverse((o) => { if (o.isMesh) o.castShadow = true; }); this.scene.add(g.root); this.pose(a, what, 0); g.pace = 0.9 + (look % 5) * 0.05; this.extras.push(a); used.add(look); } }

  async play(id) {
    const sc = this.scenes[id]; if (!sc) { console.warn('no scene', id); return null; } const token = ++this.tokens; this.sceneId = id; this.exchange = null; const alive = () => token === this.tokens; this.playing = true; this.skip = false; this.dead = () => !alive();
    const names = Director.people(sc.beats); names.add('me'); const need = [...names].filter((n) => !this.pool.has(n) || (n === 'me' && this.heroDirty)); const newPlace = this.placeKey !== sc.set + (sc.time ?? 'day');
    if (newPlace || need.length) { this.fadeTo = 1; await this.wait(0.35, true); } for (const a of this.on.values()) this.hide(a); this.on.clear(); this.clearProps(); this.ui.loading(true);
    await new Promise((r) => setTimeout(r, 30)); if (!alive()) return null; this.setPlace(sc.set, sc.time ?? 'day'); this.trim(names); for (const n of need) { await this.load(n); await new Promise((r) => setTimeout(r, 0)); if (!alive()) return null; }
    this.shot = { k: 'wide', id: null }; this.held = 2; this.cut = 1; this.count = 0; const stage = []; for (const b of sc.beats) { if (b[0] === 'put') stage.push(b); else if (['say', 'enter', 'think', 'choice'].includes(b[0])) break; } for (const b of stage) this.place(b[1], b[2], b[3]); if (sc.empty) { for (const a of this.extras ?? []) this.drop(a); this.extras = []; } else if (newPlace) this.crowd(); this.lead = 'me'; this.ui.loading(false); this.fadeTo = 0; this.update(0.016);
    const r = await this.run(sc.beats, alive, new Set(stage)); if (!alive()) return null; this.ui.say(null); this.playing = false; return { go: r?.go ?? null };
  }
  stop() { this.ui.encoreControl?.(); this.tokens++; this.playing = false; this.ui.say(null); this.ui.choices(null); this.resume?.(); }
  end() { this.stop(); for (const a of this.pool.values()) this.drop(a); this.pool.clear(); this.on.clear(); this.clearPlace(); this.hall(-1); this.fade = this.fadeTo = 0; this.lights.pop.intensity = 0; }

  async run(beats, alive, done) {
    let encoreReply = null;
    for (const b of beats) {
      if (!alive()) return; if (done?.has(b)) continue; const [k, a, c, d, e] = b;
      // Finish the current line before switching. Keep the final stage reset
      // even if the button was first pressed during the very last pause.
      if (encoreReply?.motion?.started) {
        if (!encoreReply.played) {
          encoreReply.played = true;
          await this.run(encoreReply.lines, alive);
          if (!alive()) return;
        }
        if (k !== 'encore') continue;
      }
      if (k === 'say' && a !== 'me' && this.hello) { const h = this.hello(a, this.sceneId); if (h && (await this.run(h, alive))?.go) return; if (!alive()) return; }
      if (k !== "say" && k !== "think" && k !== "narr") this.ui.hush?.(); if (k === 'put') this.place(a, c, d); else if (k === 'enter') { this.enter(a, c, d); await this.wait(0.5); }
      else if (k === 'walk') { this.walk(a, c); await this.wait(0.7); } else if (k === 'exit') { this.exit(a, c); await this.wait(0.35); }
      else if (k === 'dance_end') {
        for (const actor of this.on.values()) {
          const pair = actor.pair;
          if (pair?.dance && pair.who[0] === actor) this.together(actor, pair.who[1], 'dance_part');
        }
        await this.wait(.85);
      }
      else if (k === 'changeForNight') {
        this.release_();
        await this.fx('fade');
        if (!alive()) return;
        for (const id of a) {
          const actor = this.on.get(id);
          if (!actor) continue;
          this.release(actor);
          this.hide(actor);
          this.on.delete(id);
          this.privateWear(id);
          await this.load(id);
          if (!alive()) return;
          this.place(id,id === 'me' ? 'mid' : 'left','idle');
        }
        this.fadeTo = 0;
        this.camera('wide');
      }
      else if (k === 'bedPose') this.bedPose(a,c,d);
      else if (k === 'roomReset') {
        for (const actor of this.on.values()) this.hide(actor);
        this.on.clear();
        this.fadeTo = 0;
      }
      else if (k === 'encore') {
        if (a) {
          this.encore(a,c);
          if (d && [a,c].every(id => ['me','paz','mum'].includes(id))) {
            encoreReply = {motion:this.on.get(c)?.encoreHand, lines:d, played:false};
          }
        } else {
          encoreReply = null;
          this.ui.encoreControl?.();
          this.exchange = null;
          for (const actor of this.on.values()) if (actor.what === 'encore') {
            actor.encoreHand = null;
            this.unchair(actor);
            actor.seat = false;
            this.pose(actor,'idle',.45);
          }
        }
      }
      else if (k === 'exchange') this.exchange = a && c ? { [a]: c, [c]: a } : null;
      else if (k === 'do') {
        this.act(a, c, d);
        const pair = this.on.get(a)?.pair;
        await this.wait(pair?.dance && pair.n === 2 ? .9 : PAIRS[c] ? 1.7 : 1.0);
        // Let a client finish crossing the room before the next hand position.
        if (pair?.dance) for (let i = 0; i < 35 && pair.n < 2 && alive(); i++) await this.wait(.1);
      }
      else if (k === 'say') await this.say(a, c, d); else if (k === 'think' || k === 'narr') await this.tell(k, a);
      else if (k === 'cam') { this.camera(a, c); } else if (k === 'fx') await this.fx(a); else if (k === 'music') this.audio.music.mood?.(a); else if (k === 'wait') await this.wait(a);
      else if (k === 'set') this.state.apply(a); else if (k === 'if') { const r = await this.run(this.state.test(a) ? c ?? [] : d ?? [], alive); if (r?.go) return r; }
      else if (k === 'go') return { go: a };
      else if (k === 'choice') { const open = a.filter((o) => !o.if || this.state.test(o.if)), list = open.length ? open : [a[a.length - 1]]; this.skip = false; const i = await this.choose(list); this.onPick?.(list[i], list); if (!alive()) return; const o = list[i]; if (o.fx) this.state.apply(o.fx); const r = await this.run(o.beats ?? [], alive); if (r?.go) return r; if (o.go) return { go: o.go }; }
    }
  }
  /** Which answer; the story may remember it, or give the one it remembers. */
  choose(list) { return this.ui.choices(list.map((o) => o.t)); }
  wait(s, always) { if (this.skip && !always) return Promise.resolve(); return new Promise((r) => { this.waits ??= []; this.waits.push({ t: s, r }); }); }

  // ---------------------------------------------------------------- moving people
  hide(a) {
    if (a.encoreHand) this.ui.encoreControl?.();
    a.encoreHand = null;
    a.bedY = 0; a.bedMove = null;
    a.g.root.visible = false; this.unhold(a); a.path = a.pair = a.slide = null; if (a.chair) { this.scene.remove(a.chair); a.chair.userData.dispose(); a.chair = null; } a.seat = null; }
  free(x, z, who, r = 0.92) { for (const o of this.on.values()) if (o !== who && Math.hypot((o.path?.x ?? o.x) - x, (o.path?.z ?? o.z) - z) < r) return false; return true; }
  target(id, spot) {
    const a = this.pool.get(id), s = this.seats[{ seatA: 'A', seatB: 'B', seatC: 'C' }[spot]]; if (s) { const f = 0.3; let [x, z, ry] = s; if (!this.free(x + Math.sin(ry) * f, z + Math.cos(ry) * f, a, 0.55)) { x += Math.cos(ry) * 0.85; z -= Math.sin(ry) * 0.85; } return { x: x + Math.sin(ry) * f, z: z + Math.cos(ry) * f, ry, seat: 1 }; }
    let [x, z] = this.spots[spot] ?? this.spots.mid; const s0 = Math.sign(x) || 1; if (!spot?.startsWith?.('off')) for (const [dx, dz] of [[0, 0], [0.95 * s0, -0.25], [-0.95 * s0, -0.35], [0.5 * s0, -1.25], [1.7 * s0, -0.7]]) if (this.free(x + dx, z + dz, a)) { x += dx; z += dz; break; } return { x, z, ry: null };
  }
  face(a) {   // three quarters to the one she is with, never her back to the reader
    if (a.seat || a.what === 'encore') return a.h; const o = this.partner(a), t = o ? Math.atan2(o.x - a.x, o.z - a.z) : -a.x * 0.12; return clamp(wrap(t) * 0.66, -1.05, 1.05);
  }
  partner(a) { let b = this.on.get(a.with); if (b && b !== a && !b.leaving) return b; b = this.on.get(this.lead); if (b && b !== a && !b.leaving) return b; let d = 9e9, r = null; for (const o of this.on.values()) if (o !== a && !o.leaving) { const q = Math.hypot(o.x - a.x, o.z - a.z); if (q < d) { d = q; r = o; } } return r; }
  show(id) { const a = this.pool.get(id); if (!a) return null; if (!this.on.has(id)) { this.on.set(id, a); a.leaving = false; a.with = null; a.g.setSmile(a.mood = 0.3); } a.g.root.visible = true; return a; }
  place(id, spot, what = 'idle') { const a = this.show(id); if (!a) return; this.release(a); const t = this.target(id, spot); a.path = a.slide = null; Object.assign(a, { x: t.x, z: t.z, h: t.ry ?? 0, seat: !!t.seat }); a.h = this.face(a); a.want = a.h; this.pose(a, a.seat && !isSit(what) && what === 'idle' ? 'sit' : what, 0); }
  enter(id, spot = 'mid', from = 'offL') { const had = this.on.has(id), a = this.show(id); if (!a) return; if (!had) { const [x, z] = this.spots[from] ?? this.spots.offL; Object.assign(a, { x, z, h: x < 0 ? PI / 2 : -PI / 2, seat: false }); a.g.walk(0); } this.walk(id, spot); }
  walk(id, spot) { const a = this.show(id); if (!a) return; this.release(a); a.slide = null; this.unhold(a); const t = this.target(id, spot); this.go(a, t); }
  go(a, t, then) { if (a.chair) { this.scene.remove(a.chair); a.chair.userData.dispose(); a.chair = null; } a.seat = false; if (Math.hypot(t.x - a.x, t.z - a.z) < 0.25) { a.x = t.x; a.z = t.z; this.arrive(a, t, then); return; }
    const pts = [], dx = t.x - a.x, dz = t.z - a.z, L = Math.hypot(dx, dz); for (const o of this.on.values()) { if (o === a || o.path) continue; const k = clamp(((o.x - a.x) * dx + (o.z - a.z) * dz) / (L * L), 0, 1), d = Math.hypot(a.x + dx * k - o.x, a.z + dz * k - o.z); if (d < 0.6 && k > 0.08 && k < 0.92) { pts.push([o.x, o.z + (o.z > 1.2 ? -0.95 : 0.95)]); break; } }
    a.path = { ...t, pts, then }; a.list = null; a.g.walk(0.35); }
  arrive(a, t, then) { a.path = null; a.seat = !!t.seat; if (t.ry != null) { a.h = a.seat ? a.h : t.ry; a.want = t.ry; } if (then) { then(); return; } this.pose(a, a.seat ? 'sit' : 'idle', 0.45); if (a.leaving) { this.on.delete(a.id); this.hide(a); } }
  exit(id, to = 'offR') { const a = this.on.get(id); if (!a) return; this.release(a); this.unhold(a); a.leaving = true; const [x, z] = this.spots[to] ?? this.spots.offR; this.go(a, { x, z, ry: null }); }
  /** A gesture, alone or together with somebody. */
  act(id, what, other) {
    const a = this.show(id); if (!a) return; if (PAIRS[what]) { const b = other && this.show(other) || this.partner(a); if (b) return this.together(a, b, what); what = 'idle'; } if (other) a.with = other; if (a.path) { a.after = what; return; } this.release(a);
    if (isSit(what) && !a.seat) { a.seat = true; const m = makeProp(CALM.has(what) && this.atHome(a) ? 'bench' : 'cube', a.g.k); a.chair = m; } else if (a.seat && (isDance(what) || ['look_back', 'kneel_ring', 'hip', 'proud', 'belly', 'wave'].includes(what))) { a.seat = false; const f = 0.45; this.unchair(a); this.go(a, { x: a.x + Math.sin(a.h) * f, z: a.z + Math.cos(a.h) * f + 0.2, ry: null }, () => this.pose(a, what, 0.5)); return; }
    this.pose(a, what, 0.5);
  }
  // Keep both performers in the normal dialogue loop for speech, gaze and
  // blinking. Attach each prop to its actor so hide() also clears an interrupted cue.
  encore(dancer, watcher) {
    const lead = this.on.get(dancer), seated = this.on.get(watcher);
    if (!lead || !seated) return;
    const clip = danceTo('pole', { from:this.t });
    const poses = [0,1,0,-1].map(s => ({
      ...HEEL_UP, prop:'chair', propZ:.08,
      sp:[.02+.035*s,.02,.02], ch:[.1+.045*s,.02+.035*s,.02],
      hd:[-.12-.07*s,.08+.055*s,.06+.04*s]
    }));
    const set = (a,x,z,h,list) => {
      this.release(a);
      this.unhold(a);
      this.unchair(a);
      Object.assign(a,{ x,z,h,want:h,seat:a===seated,what:'encore',list,
        gt:0,i:0,turnBy:0,slide:null,path:null,mood:.75 });
      a.g.heading = h;
      a.g.strike(list[0],.35);
      const prop = a.chair = makeProp(list[0].prop,a.g.k);
      prop.position.set(x,0,z);
      prop.userData.set(list[0],a.g);
      this.scene.add(prop);
    };
    set(lead,-.94,.75,1.05,[clip]);
    set(seated,1.14,.9,-1.12,Object.assign(poses,{t:1.15}));
    // Only edit private copies. The source pose is shared with photo mode.
    for (const p of poses) p.ls = poses[0].L;
    seated.encoreHand = { active:false, phase:0 };
    this.ui.encoreControl?.(this.nameOf(watcher), on => {
      const motion = seated.encoreHand;
      if (!motion) return;
      if (on && !motion.started) {
        motion.started = true;
        this.state.apply({ sis_watcher: watcher });
      }
      motion.active = on;
      for (const p of poses) p.aR = on
        ? { on:'hips', a:[-.045,-.025,.16], k:[-1,-.6,.1], h:[.16,-.32,.38] }
        : HEEL_UP.aR;
      seated.gt = 0;
      seated.g.strike(poses[seated.i], .65);
    });
    this.exchange = { [dancer]:watcher, [watcher]:dancer };
  }
  bedPose(id, mode, offset) {
    const a = this.show(id);
    this.release(a);
    this.unchair(a);
    const sit = mode === 'sit';
    const base = BOUDOIR.find(p => p.n === (sit ? 'Edge of the bed' : 'Lying back on the bed'));
    const pose = sit ? { ...base, seat:.68/(a.g.k*a.g.S),
      L:{...base.L,a:[.33,0,.32],k:[.43,.7,1]},
      R:{...base.R,a:[-.33,0,.32],k:[-.43,.7,1]} } : {
      ...base, hd:[.1,offset > 0 ? -.18 : .18,0], aL:{...base.aL,a:[.135,.08,.03]}
    };
    const x = -.9+offset, z = sit ? -1.16 : -2.48, y = sit ? 0 : .68;
    a.bedMove = {time:0,x0:a.x,z0:a.z,y0:a.bedY ?? 0,x,z,y};
    Object.assign(a,{
      h:0,want:0,path:null,slide:null,seat:true,what:'bedPose',list:[pose],i:0,gt:0});
    a.g.strike(pose,.85);
    if (this.shot.k !== 'bed') this.camera('bed',id);
  }
  unchair(a) { if (a.chair) { this.scene.remove(a.chair); a.chair.userData.dispose(); a.chair = null; } }
  atHome(a) { return !a.g.guest && AT_HOME.has(a.id) && !(a.g.belly?.value > 0.15) && !this.carries?.(a.id); }
  pose(a, what, t = 0.5) {
    const home = a.seat && this.atHome(a) && (inTrousers(a.g) ? 'deep' : 'deep2'); if (home && CALM.has(what)) what = 'sit_' + home;
    let list = poses(what, { sit: a.seat && !isSit(what) ? home || 'close' : null, sex: a.sex }); if (list[0].clip) { const each = what === 'dance', n = Math.floor(each ? a.seed : (this.sceneId?.length ?? 0) + what.length) % list.length; list = Object.assign([{ ...list[n], from: this.t + (each ? a.seed * 1.3 : 0) }], { t: list.t, smile: list.smile }); } a.what = what; a.list = list; a.i = 0; a.gt = 0; a.g.strike(list[0], t); a.turnBy = list.turn ?? 0; a.mood = list.smile ?? 0.3; this.unhold(a); if (list.prop) this.hold(a, ...list.prop); if (a.chair && !a.chair.parent) { a.chair.position.set(a.x, 0, a.z); a.g.heading = a.h; a.chair.userData.set(list[0], a.g); this.scene.add(a.chair); }
  }
  hold(a, kind, side) { this.unhold(a); const m = held(kind), o = m.parent && [...this.pool.values()].find((q) => q.held === m); let g = m; if (o) { if (kind === 'glass') g = m.clone(); else o.held = null; } a.held = g; a.hand = side === 'L' ? 8 : 11; this.scene.add(g); g.visible = true; }
  unhold(a) { if (a.held) { a.held.parent?.remove(a.held); a.held = null; } }
  release(a) { if (!a.pair) return; const p = a.pair; for (const q of p.who) { q.pair = null; this.unhold(q); if (q !== a && !q.path) this.pose(q, 'idle', 0.6); } const [l, r] = p.who; if (!p.apart) { const [L, Rr] = l.x <= r.x ? [l, r] : [r, l], m = clamp((L.x + Rr.x) / 2, -2, 2); L.slide = { x: m - 0.56, z: L.z }; Rr.slide = { x: m + 0.56, z: Rr.z }; } }
  together(a, b, what) {
    if (a === b) return;
    const def = PAIRS[what](), current = a.pair;
    if (def.dance && current?.dance && current.n === 2 && current.who[0] === a && current.who[1] === b) {
      current.what = what;
      current.list = def.g.map((p, i) => ({ ...(current.mirror ? flip(p) : p), at: current.list[i].at }));
      current.who.forEach((q, i) => { q.what = what; q.g.strike({ ...current.list[i] }, .8); });
      return;
    }
    for (const q of [a, b]) { this.release(q); if (def.dance) q.slide = null; this.unhold(q); this.unchair(q); } const was = [a, b].map((q) => q.seat); a.with = b.id; b.with = a.id; let list = def.g; const who = ROLES[what] ? [b, a] : [a, b], mirror = who[0].x > who[1].x; if (mirror) { list = list.map((p) => { const q = flip(p); q.at = [-(p.at?.[0] ?? 0), p.at?.[1] ?? 0]; return q; }); }
    let mx = clamp((a.x + b.x) / 2, -1.6, 1.6), mz = Math.max(0.55, (a.z + b.z) / 2); if (was[0] || was[1]) mz = Math.max(mz, 0.9); for (const o of this.on.values()) if (o !== a && o !== b && Math.hypot(o.x - mx, o.z - mz) < 1.05) mx += o.x > mx ? -0.7 : 0.7;
    if (def.hug) { const [p, q] = list, [wa, wb, more] = def.hug, dx = q.at[0] - p.at[0], dz = q.at[1] - p.at[1], d = Math.hypot(dx, dz), f = (wa * who[0].g.size.bust + wb * who[1].g.size.bust + more) / d / 2, cx = (p.at[0] + q.at[0]) / 2, cz = (p.at[1] + q.at[1]) / 2; list = [{ ...p, at: [cx - dx * f, cz - dz * f] }, { ...q, at: [cx + dx * f, cz + dz * f] }]; }
    const pair = { who, list, mirror, dance: def.dance, n: 0, prop: def.prop, what, s: def.s ?? 0.5 }; who.forEach((q, i) => { q.pair = pair; q.seat = false; const p = list[i], t = { x: mx + (p.at?.[0] ?? 0) * q.g.S, z: mz + (p.at?.[1] ?? 0) * q.g.S, ry: p.ry ?? 0 }, done = () => { q.path = null; q.x = t.x; q.z = t.z; q.want = t.ry; if (++pair.n === 2) who.forEach((w, j) => { w.list = null; w.what = what; w.g.strike({ ...list[j] }, 0.55); w.mood = pair.s; if (def.prop?.[j * 2]) this.hold(w, def.prop[j * 2], def.prop[j * 2 + 1]); }); else this.pose(q, 'idle', 0.3); }; if (Math.hypot(t.x - q.x, t.z - q.z) < 0.55) { q.slide = { x: t.x, z: t.z }; q.want = t.ry; done(); } else this.go(q, t, done); });
  }

  // ---------------------------------------------------------------- words
  async say(id, text, what) {
    const a = this.show(id); if (!a) return; if (a.x === 0 && a.z === 0 && !a.list && !a.path && !a.pair) this.place(id, 'right'); const b = id === 'me' ? this.on.get(this.last) ?? this.partner(a) : this.on.get('me') ?? this.partner(a); if (b && b !== a) { a.with = b.id; if (!b.pair) b.with = a.id; } this.last = id === 'me' ? this.last : id; this.speaker = a; this.count++;
    if (what && !(a.pair && a.pair.what === what)) { if (PAIRS[what]) this.act(id, what); else if (a.pair) a.mood = 0.6; else this.act(id, what); } else if (!a.pair && !a.path && (!a.what || ['idle', 'sit', 'nod', ...TALK].includes(a.what))) this.pose(a, TALK[(this.turn++ + Math.floor(a.seed)) % 3], 0.4); else if (a.path && !what) a.after = 'talk';
    for (const o of this.on.values()) if (o !== a && !o.pair && !o.path && (TALK.includes(o.what) || (o.gt > 1.6 && BRIEF.includes(o.what)))) this.pose(o, o.seat ? 'sit' : 'idle', 0.6);
    this.auto(a); const voice = { f: a.sex === 'm' ? 118 + (a.seed % 3) * 14 : 205 + (a.seed % 5) * 16 }; a.speaking = true; await this.ui.say({ id, who: this.nameOf(id), text: this.fill(text), voice, skip: () => this.skip }); a.speaking = false;
  }
  async tell(kind, text) { this.speaker = null; await this.ui.say({ kind, who: kind === 'think' ? this.nameOf('me') : '', text: this.fill(text), skip: () => this.skip }); }
  nameOf(id) { return id === 'me' ? this.state.name : this.cast[id]?.n ?? id; }
  fill(t) { return String(t).replace(/\{(\w+)\}/g, (m, k) => (k === 'name' ? this.state.name : this.state.flag(k) || m)); }

  // ---------------------------------------------------------------- camera
  /** The player takes the camera: from here on it goes round what it was looking at, until it is given back. */
  grab() { if (this.mine || !this.on.size) return this.mine; const d = _c.copy(this.eye).sub(this.look), r = Math.max(0.6, d.length()); return (this.mine = { at: this.look.clone(), az: Math.atan2(d.x, d.z), el: Math.asin(clamp(d.y / r, -1, 1)), r, x: 0, y: 0, s: null }); }
  drag(dx, dy) { const m = this.grab(); if (!m) return; const max = this.hallOn ? 9 : this.set?.open ? 1.15 : 1.45; m.az = clamp(m.az - dx * 0.0075, -max, max); m.el = clamp(m.el + dy * 0.005, -0.16, 0.85); }
  zoomBy(k) { const m = this.grab(); if (m) m.r = clamp(m.r / k, 0.75, 9); }
  slideBy(dx, dy) { const m = this.grab(); if (!m) return; const u = m.r / innerHeight * 0.62; m.at.x = clamp(m.at.x - Math.cos(m.az) * dx * u, -4, 4); m.at.z += Math.sin(m.az) * dx * u; m.at.y = clamp(m.at.y + dy * u, 0.35, 2.6); }
  release_() { this.mine = null; this.cut = 1; }
  camera(k, id) { this.shot = { k, id: id ?? this.shot.id, t0: this.t, side: ((this.side = (this.side ?? 1) * -1)) }; this.held = 2; this.cut = 1; }
  /** Between the shots of the script the camera follows the talk by itself. */
  auto(a) { if (this.held-- > 0) return; const n = this.on.size, cyc = n > 1 ? ['two', 'close', 'over', 'close', 'two', 'orbit'] : ['close', 'low', 'orbit']; this.cyc = ((this.cyc ?? -1) + 1) % cyc.length; const k = cyc[this.cyc]; if (this.shot.k === k && this.shot.id === a.id) return; this.shot = { k, id: a.id, t0: this.t, side: ((this.side = (this.side ?? 1) * -1)) }; this.cut = 1; this.held = k === 'two' ? 1 : 0; }
  headOf(a, out) { a.g.boneList[5].getWorldPosition(out); out.y += 0.06; return out; }
  frame(dt) {
    const { cam } = this, W = innerWidth, H = innerHeight, r = this.ui.free(), asp = r.w / r.h, port = H > W; cam.fov = port ? 36 : 29; const tn = Math.tan(cam.fov * PI / 360); let sh = this.shot, a = this.on.get(sh.id) ?? this.on.get('me') ?? [...this.on.values()][0]; const t = this.t - (sh.t0 ?? 0), list = [...this.on.values()].filter((o) => !o.leaving && Math.abs(o.x) < 4.2);
    if (sh.k === "over" && a?.path) sh = { ...sh, k: "low" };
    let T = _a.set(0, 1.35, 0), hh = 2.9, ww = 3, az = 0, el = 0.05; const max = this.set?.open ? 0.75 : 1.05;
    if (!a) sh = { k: 'wide' }; if (sh.k === 'close' && a) { this.headOf(a, T); const two = a.id === 'me' ? clamp((a.g.belly?.value ?? 0) * 1.6 - 0.4, 0, 1) : 0; T.y -= 0.14 + two * 0.2; hh = 1.0 + two * 0.5; ww = 0.85; az = clamp(a.g.heading * 0.72, -max, max) + 0.05 * Math.sin(t * 0.3); el = 0.02; hh *= 1 - Math.min(0.12, t * 0.012); }
    else if (sh.k === 'two' && a) { const b = this.partner(a) ?? a; this.headOf(a, T); this.headOf(b, _b); const d = Math.abs(T.x - _b.x), dz = Math.abs(T.z - _b.z), dy = Math.abs(T.y - _b.y); T.add(_b).multiplyScalar(0.5); T.y = Math.min(T.y, 2.3) - 0.34; ww = Math.max(1.15, d + 0.95); hh = 1.55 + dz * 0.2 + dy * 1.25; az = 0.1 * Math.sin(t * 0.22) + (sh.side ?? 1) * 0.12; el = 0.03; }
    else if (sh.k === 'low' && a) { T.set(a.x, this.headY(a) * 0.56, a.z); hh = 2.75; ww = 1.3; az = clamp(a.g.heading * 0.5, -0.6, 0.6) + (sh.side ?? 1) * (0.28 - t * 0.02); el = -0.11; }
    else if (sh.k === 'orbit' && a) { T.set(a.x, this.headY(a) * 0.62, a.z); hh = 2.2; ww = 1.3; az = clamp((sh.side ?? 1) * (0.75 - t * 0.13), -0.75, 0.75); el = 0.07; }
    else if (sh.k === 'over' && a) { const b = this.partner(a); if (b) { this.headOf(b, T); T.y -= 0.2; this.headOf(a, _b); const dx = _b.x - T.x, dz = _b.z - T.z; az = clamp(Math.atan2(dx, dz + 1.1), -max, max) ; ww = 1.25; hh = 1.45; el = 0.05; const s = Math.sign(dx) || 1; az -= s * 0.16; } else { this.headOf(a, T); hh = 1.3; ww = 1; } }
    else if (sh.k === "home" && a) { T.set(a.x, 1.42, a.z); hh = 2.95; ww = port ? 1.7 : sh.wide ? 4.6 : 3; az = 0.1 * Math.sin(t * 0.2); el = 0.04; }
    else if (sh.k === 'bed') { T.set(-.9,1.12,-2.12); hh=3.35; ww=3.45; az=.11; el=.51; }
    else if (sh.k === "track" && a) { T.set(a.x, 1.38, a.z); hh = 3.0; ww = 1.5; az = (sh.back ? 0.35 : 0.14) * (sh.side ?? 1); el = sh.back ? 0.12 : 0.03; }
    else if (sh.k === "pose" && a) { T.set(a.x, 1.38, a.z); hh = 2.95 - Math.min(0.25, t * 0.06); ww = 1.5; az = 0.16 * (sh.side ?? 1); el = 0.03; }
    else if (sh.k === "fit" && this.group) { let l = 9, q = -9, u = 0, dn = 9, zz = 0, n = 0; for (const o of this.group) for (let i = 1; i < 18; i++) { o.g.boneList[i].getWorldPosition(_b); l = Math.min(l, _b.x); q = Math.max(q, _b.x); u = Math.max(u, _b.y); dn = Math.min(dn, _b.y); zz += _b.z; n++; } el = Math.max(0.05, sh.el || 0); if (sh.crop) { dn = u - 0.95; } T.set((l + q) / 2, (u + 0.35 + Math.max(0, dn - 0.2)) / 2, zz / n); ww = q - l + 0.8; hh = Math.max(1.25, u + 0.6 - Math.max(0, dn - 0.2) + (sh.el || 0) * 1.4); }
    else { if (list.length) { let l = 9, q = -9, zz = 0; for (const o of list) { l = Math.min(l, o.x); q = Math.max(q, o.x); zz += o.z; } T.set((l + q) / 2, 1.32, zz / list.length); ww = Math.max(2.4, q - l + 1.5); if (port) ww = Math.min(ww, 4.4); } hh = 2.95; az = 0.13 * Math.sin(t * 0.16 + 0.6); el = 0.045; }
    const wantOff = sh.k === 'bed' ? 0 : this.clear(a, sh, T, az, max); sh.off = this.cut || sh.off == null ? wantOff : sh.off + (wantOff - sh.off) * Math.min(1, dt * 2); az += sh.off;
    const dist = Math.max(hh / (2 * tn), ww / (2 * tn * asp)) + 0.15; if (el > 0.2 && this.set && !this.set.open) el = Math.min(el, Math.asin(clamp((3.95 - T.y) / dist, 0.05, 1))); const ce = Math.cos(el); _c.set(T.x + Math.sin(az) * ce * dist, T.y + Math.sin(el) * dist, T.z + Math.cos(az) * ce * dist); const lim = this.set?.open ? 9 : this.hallOn ? 8 : 5.9; _c.x = clamp(_c.x, -lim, lim); _c.y = Math.max(0.28, _c.y);
    const M = this.mine; if (M) { if (this.hallOn && a) { M.at.z += a.z - (M.z0 ?? a.z); M.z0 = a.z; } const c = Math.cos(M.el); T.copy(M.at); let r = M.r; if (this.set && !this.set.open && M.el > 0.05) r = Math.min(r, Math.max(0.75, (4.1 - T.y) / Math.sin(M.el))); _c.set(T.x + Math.sin(M.az) * c * r, Math.max(0.2, T.y + Math.sin(M.el) * r), T.z + Math.cos(M.az) * c * r); _c.x = clamp(_c.x, -lim, lim); }
    const k = this.cut ? 1 : 1 - Math.exp(-(M ? 16 : sh.k === "track" ? 9 : 3.2) * dt); this.look.lerp(T, k); this.eye.lerp(_c, k); this.cut = 0; cam.position.copy(this.eye); if (this.shake > 0) { this.shake -= dt; const s = this.shake * 0.06; cam.position.x += Math.sin(this.t * 61) * s; cam.position.y += Math.sin(this.t * 47) * s; }
    if (this.set?.dark && this.set.light) { const q = clamp((Math.atan2(this.eye.x - this.look.x, this.eye.z - this.look.z) - 0.75) / 0.6, 0, 1); this.scene.environmentIntensity = this.set.light.env * (1 - 0.85 * q); } /* from far to the right a polished floor would mirror a window that isn't there */
    cam.aspect = asp; cam.setViewOffset(r.w, r.h, -r.x, -r.y, W, H); cam.near = 0.1; cam.lookAt(this.look); if (this.sway) cam.rotateZ(Math.sin(this.t * 1.15) * 0.07 * this.sway + Math.sin(this.t * 0.7) * 0.03 * this.sway); cam.updateMatrixWorld(); const { key, rim, aim } = this.lights; aim.position.set(clamp(this.look.x, -1.5, 1.5), 1, clamp(this.look.z, -1, 1)); for (const L of [key, rim]) L.position.copy(aim.position).add(L.userData.off); aim.updateMatrixWorld();
  }
  /** Step aside when somebody stands between the lens and the one we look at. */
  clear(a, sh, T, az, max) {
    if (!a || !["close", "two", "low", "orbit", "over"].includes(sh.k)) return 0; const b = sh.k === "two" || sh.k === "over" ? this.partner(a) : null, wide = sh.k === "close" ? 0.42 : 0.62; let best = 0, low = 9;
    for (const o of [0, 0.3, -0.3, 0.6, -0.6, 0.9, -0.9]) { const q = az + o; if (Math.abs(q) > max + 0.25) continue; const sx = Math.sin(q), sz = Math.cos(q); let bad = Math.abs(o) * 0.35 + (Math.abs(o - (sh.off ?? 0)) > 0.05 ? 0.12 : 0); for (const p of this.on.values()) { if (p === a || p === b || (p.seat && sh.k !== "low")) continue; const dx = p.x - T.x, dz = p.z - T.z, along = dx * sx + dz * sz, off = Math.abs(dx * sz - dz * sx); if (along > 0.15 && off < wide) bad += 1.4 * (1 - off / wide) + 0.4; } if (bad < low) { low = bad; best = o; } }
    return best;
  }
  headY(a) { this.headOf(a, _b); return _b.y; }

  // ---------------------------------------------------------------- effects
  async fx(k) {
    const A = this.audio.sfx; if (k === 'flash') { this.ui.flash(); A.shutter(); await this.wait(0.35); } else if (k === 'fade') { this.fadeTo = 1; await this.wait(0.6, true); } else if (k === 'shake') { this.shake = 0.6; await this.wait(0.3); } else if (k === 'spotlight') { this.spot = 5; A.applause(1.2); } else if (k === 'phones') { this.ui.burst('phones'); for (let i = 0; i < 5; i++) setTimeout(() => A.flash(), i * 170); await this.wait(0.7); } else this.ui.burst(k);
  }

  // ---------------------------------------------------------------- every frame
  update(dt) {
    this.t += dt; if (this.waits?.length) { const l = this.waits; this.waits = []; for (const w of l) { w.t -= this.skip ? 9 : dt; if (w.t <= 0) w.r(); else this.waits.push(w); } }
    this.fade = this.fade + clamp(this.fadeTo - this.fade, -dt * 2.6, dt * 3.2); this.ui.dark(this.fade); const all = [...this.on.values()]; for (const a of all) this.live(a, dt); for (const a of all) a.g.begin(dt);
    const done = new Set(); if (this.group) { const G = this.group.map((a) => a.g); for (const a of this.group) { a.g.end(G); done.add(a); } } for (const a of all) { if (done.has(a)) continue; if (a.pair && a.pair.n === 2) { const [p, q] = a.pair.who; p.g.end([p.g, q.g]); q.g.end([p.g, q.g]); done.add(p).add(q); } else { a.g.end([a.g]); done.add(a); } }
    this.odd = !this.odd; for (const [i, x] of (this.extras ?? []).entries()) { x.acc = (x.acc ?? 0) + dt; if ((i % 2 === 0) === this.odd) { this.live(x, x.acc); x.g.begin(x.acc); x.g.end([x.g]); x.acc = 0; } }
    for (const a of [...all, ...(this.extras ?? [])]) if (a.held) carry(a); const { hemi, key, pop } = this.lights; this.spot = Math.max(0, this.spot - dt); if (this.set && this.base) { const k = this.spot > 0 ? Math.min(1, this.spot, (5 - this.spot) * 2) : 0; hemi.intensity = this.base.hemi * (1 - 0.7 * k); key.intensity = this.base.key * (1 + 0.7 * k); this.scene.environmentIntensity = this.base.env * (1 - 0.55 * k); if (this.set.pop) { pop.intensity = this.set.pop[1]; if (this.disco) { pop.color.setHSL((this.t * 0.16) % 1, 0.85, 0.6); pop.position.x = Math.sin(this.t * 1.7) * 2.6; pop.intensity *= 0.75 + 0.5 * Math.max(0, Math.sin(this.t * 12.5)); } } else pop.intensity = 0; }
    this.frame(dt);
  }
  live(a, dt) {
    if (a.bedMove) {
      const m = a.bedMove;
      const u = Math.min(1,(m.time += dt)/.85), blend = u*u*(3-2*u);
      a.x = m.x0 + (m.x-m.x0)*blend;
      a.z = m.z0 + (m.z-m.z0)*blend;
      a.bedY = m.y0 + (m.y-m.y0)*blend;
      if (u===1) a.bedMove=null;
    }
    if (a.encoreHand?.active) {
      const m = a.encoreHand;
      m.phase += dt * 2.15;
      const pos = a.list[a.i].aR.a;
      pos[0] = -.032 + .012 * Math.sin(m.phase);
      pos[1] = -.026 + .024 * Math.cos(m.phase);
      pos[2] = .146 + .012 * Math.sin(m.phase + .6);
    }
    const g = a.g; if (a.id !== 'me' && g.belly) { const v = this.carries?.(a.id) ? 1 : 0; if (a.manual) g.belly.value = v; if (v) { swell.k = BELLY.value = v; } } if (g.belly && !a.extra) { const two = g.belly.value > 0.3; if (two && g.way !== WALK7) { a.way = g.way; g.way = WALK7; } else if (!two && a.way) { g.way = a.way; a.way = null; } }
    if (a.manual && !a.path) { if (g.belly && a.id === 'me') { g.belly.value = this.bump?.() ?? 0; swell.k = BELLY.value = g.belly.value || 0.6; } g.root.position.set(a.x, a.y ?? 0, a.z); g.heading = a.h; g.gaze = this.cam.position; a.sm = damp(a.sm ?? 0.3, a.mood, 5, dt); g.setSmile(a.sm); if (g.talk) g.talk.value = 0; return; }
    if (a.path) {
      const p = a.path, q = p.pts?.[0], tx = q ? q[0] : p.x, tz = q ? q[1] : p.z, dx = tx - a.x, dz = tz - a.z, d = Math.hypot(dx, dz), th = Math.atan2(dx, dz), turn = wrap(th - a.h); a.h += clamp(turn, -5.5 * dt, 5.5 * dt); g.pace = 1.15; const v = g.speed * dt * Math.max(0, Math.cos(turn)) * (g.blend ?? 1); a.x += Math.sin(th) * Math.min(v, d); a.z += Math.cos(th) * Math.min(v, d); const n = Math.floor(g.walkPhase / PI); if (n !== a.heel) { a.heel = n; if (!a.extra) this.audio.sfx.heel(a.sex === 'm' ? 0.35 : 0.8); }
      if (d - v < 0.05) { if (q) p.pts.shift(); else { g.pace = 1; this.arrive(a, p, p.then); if (a.after && !a.leaving && !a.pair) { this.act(a.id, a.after); } a.after = null; } }
    } else {
      if (a.slide) { a.x = damp(a.x, a.slide.x, 7, dt); a.z = damp(a.z, a.slide.z, 7, dt); if (Math.hypot(a.x - a.slide.x, a.z - a.slide.z) < 0.004) a.slide = null; } if (!a.pair && !a.extra) { if (!a.seat) a.want = this.face(a) + (a.turnBy ?? 0) * (this.face(a) < 0 ? -1 : 1); a.h += wrap((a.want ?? a.h) - a.h) * (1 - Math.exp(-(isDance(a.what) ? 8 : 4.5) * dt)); } else if (a.pair) a.h += wrap((a.want ?? a.h) - a.h) * (1 - Math.exp(-7 * dt));
      if (a.list && a.list.length > 1) { a.gt += dt; const quick = a.speaking || !TALK.includes(a.what); if (a.gt > a.list.t * (0.82 + 0.4 * Math.abs(Math.sin(a.i * 2.3 + a.seed))) && quick) { a.gt = 0; a.i = (a.i + 1) % a.list.length; g.strike(a.list[a.i], Math.min(0.7, a.list.t * 0.72)); } }
    }
    g.root.position.set(a.x, a.bedY ?? 0, a.z); g.heading = a.h; const o = a.extra ? null : this.on.get(this.exchange?.[a.id]) ?? (this.speaker && this.speaker !== a ? this.speaker : this.partner(a)); if (!a.path && !a.extra) { const e = (a.eyes ??= V(a.x, 2, a.z + 3)); if (o) this.headOf(o, _b); else _b.copy(this.cam.position); if (a.what === 'look_back' || a.what === 'camera') _b.copy(this.cam.position); const w = Math.sin(this.t * 0.31 + a.seed * 3); if (w > 0.94) _b.x += 0.7; e.lerp(_b, 1 - Math.exp(-6 * dt)); g.gaze = e; } else g.gaze = null;
    a.mouth = damp(a.mouth, a.speaking && this.ui.typing?.() ? 0.25 + 0.75 * Math.abs(Math.sin(this.t * 13 + a.seed) * Math.sin(this.t * 7.3)) : 0, 22, dt); if (g.talk) g.talk.value = a.mouth; a.sm = damp(a.sm ?? a.mood, a.mood * (a.speaking ? 0.75 : 1), 5, dt); g.setSmile(a.sm); if (g.belly && a.id === 'me') BELLY.value = swell.k = g.belly.value > 0.15 ? g.belly.value : 0.6; if (g.belly) g.belly.value = damp(g.belly.value, a.id === 'me' ? this.bump?.() ?? (this.state.flag('pregnant') ? 1 : 0) : this.carries?.(a.id) ? 1 : 0, 9, dt);
  }

}
