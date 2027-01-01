# Bowbrawl — module contracts (binding for specialists)

Bowbrawl is a Gunbound-style, turn-based artillery game with tanks, rendered in stylized 3D (three.js r186).
The **core** owns the engine: turn loop, terrain field + mesher, physics, camera, input, HUD, FX/audio engines.
Four specialists extend the game **only through registries** in their own folders. Adding a tank,
kit, shell, map, VFX preset, sound, screen or mode must never require editing a core file. If you believe
you need a core change, write it up in your report instead of making it.

Coordinate system: x = horizontal (left/right), y = up, z = depth (toward the camera is +z). All combatants and
projectiles live on the plane **z = 0**. Terrain is extruded from z = -2.6 (back) to z = +2.6 (front cap).
World field bounds: x ∈ [-60, 60], y ∈ [-14, 32] (`core/config.js` FIELD). A tank is about 2.6 long and 1.8 high.

---

## 1. File ownership

| Role | Owns (create/edit freely) | Must not edit |
|---|---|---|
| **Core** (lead) | `main.js`, `index.html`, `style.css`, `core/**`, `MODULES.md` | — |
| **1. Tanks & kits** | `tanks/**` | everything else |
| **2. Maps & terrain art** | `maps/**` | everything else |
| **3. Arrows, VFX & audio** | `arrows/**`, `vfx/**`, `audio/**` | everything else |
| **4. Meta** (shop, progression, modes, AI, menus/results) | `meta/**` (incl. `meta/meta.css`) | everything else |

Shared read-only helpers anyone may import: `core/util.js` (math, seeded RNG, noise), `core/config.js` (constants),
`core/terrain.js` (`MAT` ids, `Terrain` queries), `core/events.js`, `core/store.js`, and — for `audio/bindings.js`
only, to play sounds from core events — `core/audio.js` (call `audio.play`/`audio.has`; never mutate it). `meta.json`, `thumb.jpg`,
`CREDITS.md`: append-only for everyone (add your asset credits; never remove others').

Each specialist works in its own git worktree. Since folders are disjoint, merges are conflict-free **as long as you
stay inside your folder**. Cross-module imports are allowed only through each module's `index.js`.

---

## 2. Global rules

1. **No per-frame allocations** in anything called every frame (`update`, hooks, shaders' JS side): no `new`,
   no array/object literals, no closures, no `.map/.filter` in hot paths. Allocate at build time and reuse.
   Hooks that run on discrete events (impact, spawn, purchase) may allocate.
2. **Draw-call budget**: whole frame < 150. A tank is about 7 meshes. Props are instanced
   per type. Prefer merged geometry with vertex colours over many meshes. Max one extra material per new prop type.
3. **Determinism**: anything that affects gameplay uses the seeded `rng` you are given (never `Math.random()`).
   Pure visuals may use `Math.random()`.
4. **Zero console errors and zero repeated warnings.** Check `shots/archer/*-console.txt` after every screenshot run.
5. **Materials**: colours are sRGB hex numbers (`0xRRGGBB`); three converts them. Use `MeshStandardMaterial`
   (or its `onBeforeCompile` patches) so ACES tone mapping, shadows and fog stay consistent. Set
   `customProgramCacheKey` when you patch shaders.
6. **Art direction**: bright, saturated, chunky, soft-shadowed toon 3D (see `screenshots/hole/final_play-6000.png`).
   No flat untextured surfaces, no placeholder grey. The combatants are
   vehicles: no people, no gore.
7. **Persistence** only via `core/store.js` (`archer.` prefix). Only Meta writes the profile.
8. **Testing** (from repo root): `tools/shot.sh "games/archer/index.html?autoplay=1&warp=20&seed=3" shots/archer/<you>/x --landscape --times 3000`
   then LOOK at the PNG and read the console file. Hooks: `?autoplay=1 ?scene=menu|play|over|shop ?seed=N ?warp=N
   ?fixedstep=1 ?map=<id> ?char=<id> ?outfit=<id> ?quality=low|high ?hud=0`. `window.__game` exposes state.

---

## 3. Tanks & kits (`tanks/`)

Every combatant is an artillery tank. In code a tank is still a "character" and a kit an "outfit" (save data and match
configs use those words). Core imports only from `tanks/index.js`:

```js
CHARACTERS: TankDef[]               // order = menu/shop order
getCharacter(id) -> TankDef         // falls back to the first
OUTFITS: KitDef[], getOutfit(id), outfitsFor(charId), defaultOutfit(charId)
PERK_TYPES: { armor | optics | engine | gunnery: { icon: svgString, label, color } }
computeStats(tankDef, kitDef) -> Stats             // the ONLY stats the core reads
createCharacter(tankDef, kitDef|null) -> Tank
```
- `roster.js`: names, stats, prices, and per kit the perk (`mods`, see `perks.js`) and paint
  (`look: { a, b, c, pattern: plain|blotch|splinter|tiger|digital|racing, trim, seed }`). Ids are save data: never rename one.
- `models.js`: one entry per tank: running gear (wheels, track or tyres), pivots of turret and gun, barrel length, hit areas, and
  functions that place the plates. `addModules()` bolts on what a kit adds (armour bricks, range finder and radar, engine
  drums, muzzle brake and machine gun), so the perk can be seen on the tank.
- `kit.js`: geometry helpers, the parts collector (one mesh per moving node) and the paint shader.
- `tank.js`: runtime.

Axes at rest: +x forward, +y up, +z towards the camera, ground at y = 0. Stats: `{ maxHp, moveGauge, windResist (0..0.8),
drawTime (s for 0→100 power), knockbackMult, previewLen, delayMult, headshotMult (turret hits), directMult }`.

### Runtime API (`Tank`): what the core calls
```js
t.root, t.S, t.height, t.viewH      // Object3D (position = ground point), scale, height, height to frame in the viewer
t.update(dt)
t.setFacing(±1)                     // a mirror
t.setAnim(name)                     // 'idle'|'pose'|'walk'|'aim'|'release'|'fall'|'victory'|'defeat'|'dead'|'cover'
t.setAim(worldAngleRad, load0to1)   t.setGround(slopeRad, lift)   t.hit(strength)
t.muzzle(angle, x, y, slope, facing, out, back?)   // end of the barrel; Actor.muzzleAt uses it for shots, aim guide and AI
t.hitShapes                         // { hx,hy,hr (turret = "head"), ax,ay,bx,by,br (hull capsule) } in WORLD
t.dispose()
```
**A new tank:** one entry in `roster.js` with its kits and one model in `models.js`. Shop, menus, AI and `?char=` pick it up.

---

## 4. Maps & terrain art (`maps/`)

Core imports only from `maps/index.js`: `MAPS`, `getMap(id)`, `terrainMaterialFor(def)`, `PROP_TYPES`, `createPropMaterial(emissive)`.

### MapDef
```js
{ id, name, subtitle, music: 'battle' /* audio/music.js track id */,
  killY: -9.5,                     // falling below = death (into the sea / void)
  waterY?: -9,                     // visual sea level (backdrop)
  fallVfx?: 'splash', fallSfx?: 'splash', // effect + sound for falling below killY; ids from vfx/presets.js and
                                   // audio/sfx.js. Unregistered ids fall back to 'splash'.
  bounds: { minX, maxX, minY, maxY },   // camera limits + minimap extent
  palette: { grass, grass2, dirt, rock, rock2, deep, brick, brick2, mortar, wood, wood2, ice, sand, metal, snow: 0|1, bump },
  lighting: { sun, sunIntensity, sunDir:[x,y,z], hemiSky, hemiGround, hemiIntensity, fill, fillIntensity,
              fog, fogNear, fogFar, exposure, saturation, contrast, warmth:[r,g,b], envIntensity },
  generate(T, rng) -> { spawns: [{ x }, { x }, ...], ...anything you need later },
  decorate?(ctx),                  // place props; ctx = { terrain, rng, props, gen /*generate()'s return*/, MAT }
  buildBackdrop?(ctx) -> { group: Object3D, update(dt, time, cam /*{x,y,h}*/, wind /*-1..1*/) },
  createTerrainMaterial?(palette) -> Material,  // optional override of maps/terrainMaterial.js
}
```
**Spawn rules (brief):** combatants spawn far apart (≥ 30 units), on separate islands/platforms at **different
heights** (|Δy| ≥ 2.5) with gaps/obstacles between; never face to face on the same flat ground; seeded variation.
`spawns[i]` is used for player slot i (0 = left team). The core drops each actor onto the highest surface at `x`,
so never put a spawn x under a tower roof or overhang.

### Terrain field API (`core/terrain.js`, used inside `generate`)
`T.union(sdf, x0,y0,x1,y1, MAT.X)`, `T.subtract(sdf, ...)`, `T.paint(sdf, ..., MAT.X)` where `sdf(x,y)` ≈ signed distance
(negative inside). Helpers in `maps/shapes.js`: `floatingIsland, groundMass, rect, circle, ellipse, polygon, tower, wall`
and `stamp(T, shape, mat, 'union'|'subtract'|'paint')`. Queries: `T.solid(x,y)`, `T.density(x,y)`, `T.topAt(x)`,
`T.groundBelow(x, y, maxDrop)`, `T.normal(x,y,out)`, `T.raycast(...)`, `T.matAt(x,y)`.
Material ids `MAT`: `ROCK 0, BRICK 1, WOOD 2, ICE 3, METAL 4, SAND 5` (the shader decides how each looks; grass/snow
drape only grows on ROCK/SAND/ICE tops). Explosions carve every material.

### Terrain mesh → shader contract
`core/terrainMesh.js` emits world-space geometry with `position`, `normal` and `aInfo = (kind, depthOrV, materialId)`:
kind 0 = front cap (depth below the surface, clamped to 3), 1 = extruded wall (top/side/underside by normal),
2 = grass/snow drape (v 0 top → 1 tip). Write any look you like in `maps/terrainMaterial.js` as long as you consume
those attributes. Keep it one material (one draw call per chunk).

### Props
`PROP_TYPES[id] = () => ({ geo /*BufferGeometry with color + aSway attributes, origin at the base*/, emissive?, shadow? })`.
Build with `build([[geometry, colour | fn, sway | fn(y)], ...])` from `maps/props.js`. Place in `decorate` with
`ctx.props.add(typeId, x, y, { z, scale, rotY })`; keep z ≤ -0.6 for anything taller than ~1 unit (behind the
tanks) and small tufts/flowers in front. The core instances each type, sways foliage with the wind and drops/flings
props when their ground is blasted.

### Backdrop kit (`maps/sky.js`, `maps/weather.js`)
`skyDome, cloudField, sea, farIslands, richIslands, mountains, ridge, castle`, `createWeather({ kind: 'snow'|'motes'|'petals'|'embers' })`.

**Example — new map:** `maps/lavaforge.js` exporting a MapDef (generate islands over lava with `floatingIsland`,
props via `decorate`, backdrop via `buildBackdrop` with `createWeather({kind:'embers'})`), then add it to `MAPS` in
`maps/index.js`. Quick match, autoplay rotation and `?map=lavaforge` pick it up; Meta adds it to the campaign.

---

## 5. Shells (`ARROWS` in code), VFX & audio (`arrows/`, `vfx/`, `audio/`)

Core imports `ARROWS`, `getArrow(id)`, `trayArrows()` from `arrows/index.js`; `VFX` from `vfx/presets.js`;
`SFX` from `audio/sfx.js`; `createMusic` from `audio/music.js`.

### ArrowDef
```js
{ id, name, desc, icon /*inline svg*/, color /*css accent*/, price, uses /*per match, Infinity*/, delay /*extra turn delay*/,
  hidden? /*not in the tray (spawned children)*/,
  ai?: { weight, minTargetHp },                     // AI selection hints (Meta's AI reads these)
  physics: { mass, drag, windFactor, gravityScale },    // heavier = less wind drift; the AI simulates the same values
  damage:  { base, radius, crater, knockback },          // used by the default impact
  trail:   { color, width, length (≤32), additive, alpha, puff?: Emitter, puffEvery? },
  sfx: { launch, impact, body }, vfx: { impact, body }, // ids in SFX / VFX
  stick?: true,                                          // leave the model stuck in terrain
  createModel() -> Object3D,                             // tip at origin, body along -X; use models.js instance() caching
  onLaunch?(p, api), onUpdate?(p, dt, api) -> false to skip default integration this substep,
  onImpact?(p, hit, api) -> 'remove' | 'keep' }          // default: api.explode(...) with def.damage, then remove
```
`p` (projectile): `{ def, x, y, vx, vy, px, py, age, alive, owner, data /*scratch object, cleared on spawn*/, bounces,
damageScale, phys, windResist, mesh }`. Set `p.alive = false` to end it. Hooks run at the 1/240 s substep.
`hit`: `{ kind: 'terrain'|'actor'|'void', x, y, nx, ny (surface normal), actor, part: 'head'|'body'|null }`.

### `api` (given to every hook)
```js
api.explode(x, y, { base, radius, crater, knockback, owner, direct /*actor*/, part, vfx, sfx, arrow })
api.spawn(id, x, y, vx, vy, { owner?, parent?, data?, damageScale? })   // children (splitters, clusters...)
api.carve(x, y, r)            api.fx(presetId, x, y, opts)      api.emitParticles(emitter, x, y, opts)
api.sfx(id, opts)             api.shake(amount)                 api.slowmo(scale, seconds)
api.callout(text, kind)       api.emit(eventName, a, b)
api.terrain  api.wind {x,y,strength,angle}  api.actors  api.rng  api.match
```
Damage model (core): falloff `(1 - d/radius)^1.15` from the capsule surface; direct hit ×1.25 × owner.directMult;
turret ×1.6 × owner.headshotMult; knockback scaled by the victim's knockbackMult. Headshot/direct trigger freeze-frame
callouts automatically.

### VFX preset schema (`vfx/presets.js`, pure data)
`{ emitters?: Emitter[], debris?: { count, speed, size, life, color|'terrain', dir, spread }, ring?: { radius, color, life },
flash?: { color, intensity, radius, life }, shake? }`. Emitter fields: `count, shape ('glow'|'puff'|'streak'|'star'|'ring'),
blend ('add'|'alpha'), life, speed, dir (rad | 'input' | null = radial), spread, offset, size, grow, color (hex|'terrain'),
color2 (hex|'terrain'|'dark'), colorJitter, alpha:[a0,a1], gravity, drag, lift, spin, z, inherit, tintable, scaleCount`.
Ids the core plays: `impact_dirt impact_body headshot explosion splash land_dust step_dust muzzle wreck`, plus
`accent_<mapId>` (if registered) layered on every explosion on that map (embers on lava, snow powder, sand...).
Debris may set `top: 0..1` = fraction of chunks in the map's surface colour (grass/snow) instead of the rock colour. Pool: 900 particles,
140 debris — keep presets modest.

### Audio
`SFX[id] = (k /*{ ac, out, t, noise }*/, opts) => void` — synthesize with WebAudio nodes into `k.out`.
Ids the core/meta play: `ui_click ui_back select error turn_start timer_tick step land draw_start release whoosh
impact_dirt impact_body headshot explosion split splash death victory defeat coin buy`. `createMusic(k, trackId)` →
`{ stop() }`; tracks used: `menu`, `battle` (+ any id a MapDef names in `music`). Ambience beds: `audio/ambience.js`
`createAmbience(k, mapId)` (core calls `audio.playAmbience(mapId)` per match). Per-arrow hit stingers `sting_<arrowId>`
are played by `audio/bindings.js` on a damaging `impact`. The engine (`core/audio.js`) handles
unlock-on-first-touch, mute persistence, pause/resume and per-id rate limiting.

**Example — new arrow:** add to `ARROWS` in `arrows/index.js`:
`{ id: 'bouncer', name: 'Bouncer', uses: 2, physics: {...}, damage: {...}, createModel: () => instance('bouncer', ...),
onImpact(p, hit, api) { if (hit.kind === 'terrain' && p.bounces++ < 2) { const d = p.vx*hit.nx + p.vy*hit.ny;
p.vx = (p.vx - 2*d*hit.nx)*0.7; p.vy = (p.vy - 2*d*hit.ny)*0.7; p.x = hit.x + hit.nx*0.2; p.y = hit.y + hit.ny*0.2;
api.sfx('impact_dirt'); return 'keep'; } api.explode(hit.x, hit.y, { ...this.damage, owner: p.owner, direct: hit.actor,
part: hit.part, vfx: 'explosion', sfx: 'explosion' }); return 'remove'; } }`. The tray, shop and AI pick it up.

---

## 6. Meta (`meta/`)

The core calls only `createMeta(app)` from `meta/index.js` and uses the returned object:
```js
meta.showMenu() / showShop() / showResults(summary, reward) / showPause() / hidePause() / isPauseOpen()
meta.onMatchEnd(summary)          // rewards, campaign progress, results screen
meta.back() -> bool               // Android back: true if consumed (false on the main menu exits to the hub)
meta.setMode(m), meta.mode        // 'menu'|'play'|'shop'|'settings'|'results'
meta.createController(playerCfg, slot) -> Controller      // for controller === 'ai'
meta.autoplayConfig(seed, over), meta.quickConfig(seed, over) -> MatchConfig
```
`app` (provided by main.js): `startMatch(cfg)`, `endMatch()`, `showcase(charId, outfitId, view?)` (live 3D tank on the menu
backdrop; `view = { mapId, offset, zoom, feet }`), `mapThumb(id)` / `requestMapThumbs(cb)` (rendered 240×120 map frames), `restyle(charId, outfitId)`, `hud(visible)`, `setPaused(bool)`, `goHome()`, `quality()`, `toggleQuality()`,
`audio`, `rng`, `seed()`, `newSeed()`.

### MatchConfig
```js
{ mode: 'quick'|'campaign'|'hotseat'|'autoplay'|..., mapId, seed, stage?, hotseat?, fastIntro?,
  players: [{ charId, outfitId, controller: 'human'|'ai', difficulty?: 'easy'|'normal'|'hard'|'expert', name, team, ammo?: {arrowId: n} }] }
```
### Summary (passed to `onMatchEnd`)
`{ mode, mapId, seed, turns, duration, winnerTeam, won, youTeam, actors: [{ name, charId, outfitId, team, human, hp,
maxHp, alive, damage, shots, hits, headshots, kills, taken }] }`.

### Controller interface (AI and human)
`{ kind, beginTurn(actor, match), update(dt, actor, match, intent) }` — fill `intent` each act-phase frame:
`intent.move (-1|0|1)`, `aimDelta (deg)`, `aimTo (deg relative to slope | null)`, `facing (±1|0)`, `charge (bool: held;
releasing fires)`, `arrow (id|null)`, `skip (bool)`. AI planning helpers: `match.simulate(actor, angleRelDeg, power,
arrowId, target?, facing?)` (exact live integrator incl. wind, terrain and bodies; returns a SHARED result object —
copy what you need), `match.nearestFoe(a)`, `match.terrain`, `match.wind`, `match.actors`, `actor.moveLeft`, `actor.ammo`.

Prices live on registry entries (`def.price`); the shop lists every registry entry automatically. The profile is
`archer.profile` (progression.js) — migrate, never wipe, when you change its shape.

---

## 7. Events emitted by the core (`core/events.js`)

| Event | Args |
|---|---|
| `match:start` | match |
| `turn:start` | actor, turnNo |
| `turn:act` | actor (intro finished, input open) |
| `turn:end` | actor, skipped |
| `wind` | wind `{x, y, strength, angle}` (only when it changes) |
| `arrow:select` | actor, arrowId |
| `shot` | actor, arrowId, power, worldAngle |
| `projectile:spawn` | p |
| `impact` | x, y, explodeOpts, totalDamage |
| `terrain:carve` | x, y, r |
| `actor:damage` | actor, amount, fromActor, `{ direct, head, arrow }` |
| `actor:death` | actor, cause (`'hp'`/`'fell'`), fromActor |
| `actor:land` | actor (hard landing) |
| `callout` | text, kind (`headshot`/`direct`/`kill`/`info`) |
| `match:over` | winnerTeam |

Subscribe with `const off = events.on(name, fn)`; call `off()` when your screen/object is torn down.

---

## 8. Turn & physics constants (core/config.js, read-only)

Turn time 20 s · drive 3 u/s · move gauge 9 u (slopes cost +1.6 per unit climbed) · power 0→100 in 1.5 s (÷ drawSpeed) ·
gravity 24 · max launch speed 54 · wind 0–12 (any direction, vertical component halved; holds for 3 turns per tank alive, max 8 turns,
`match.windLeft` counts down), acceleration
0.34 × wind / mass × windFactor × (1 − windResist) · Gunbound delay ordering: after a turn `delay += (600 + arrow.delay +
22 × driven + 250 if timed out) × delayMult`; lowest delay acts next.
