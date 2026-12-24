// Characters registry + factory (owner: Characters specialist). The core imports ONLY from this file.
//   CHARACTERS            ordered list of character defs (roster/*.js)
//   getCharacter(id)      def or the first one
//   OUTFITS / getOutfit(id) / outfitsFor(charId)
//   PERK_TYPES, computeStats(charDef, outfitDef)
//   body sliders: see shape.js
//   createCharacter(def, outfit) -> Character (see rig.js for the runtime API)
import vela from './roster/vela.js';
import brock from './roster/brock.js';
import nyx from './roster/nyx.js';
import kaito from './roster/kaito.js';
import sahra from './roster/sahra.js';
import bjorn from './roster/bjorn.js';
import { OUTFITS } from './outfits.js';
import { PERK_TYPES, computeStats } from './perks.js';
import { RigBuilder, Character, createCharacterMaterial } from './rig.js';
import { makeCtx, buildBody, buildHead, buildBow } from './body.js';
import { bodyOf, realProps, makeRealCtx, buildFootwear, buildSkin, mouthOf } from './realbody.js';
import { buildHair } from './hair.js';
import { applyShape, growOf } from './shape.js';

export const CHARACTERS = [vela, brock, nyx, kaito, sahra, bjorn];   // 3 female, 3 male; order = menu/shop order
export { OUTFITS, PERK_TYPES, computeStats };
export const getCharacter = (id) => CHARACTERS.find((c) => c.id === id) ?? CHARACTERS[0];
export const getOutfit = (id) => OUTFITS[id] ?? null;
export const outfitsFor = (charId) => Object.values(OUTFITS).filter((o) => o.char === charId);
export const defaultOutfit = (charId) => outfitsFor(charId)[0] ?? null;

/** Build a fully rigged, animated character. outfit may be null (defaults to the character's first outfit). */
export function createCharacter(def, outfit = null) {
  outfit = outfit ?? defaultOutfit(def.id);
  const hair = outfit?.hair, colors = { ...def.palette, ...(outfit?.colors ?? {}), ...(hair?.colors ?? {}) };
  const real = bodyOf(def.id), B = real ? realProps(def) : def.body, rig = new RigBuilder(B);
  if (real && def.gender === 'f') colors.platform = Math.max(colors.platform ?? 0, 0.085);   // every heroine wears high platform stilettos
  let look = null; if (colors.platform) B.lift = colors.platform;
  if (real) {
    const ctx = makeRealCtx(rig, def, colors); ctx.track = 'all'; ctx.grow = outfit?.fits ? growOf(def.id) : 0;
    outfit?.build?.(ctx); buildFootwear(ctx); buildHair(ctx, hair?.style); buildSkin(ctx);
    look = { eye: real.J.eyeL, mouth: mouthOf(def.id), iris: colors.eyes, lip: colors.lips, brow: colors.brow ?? colors.hair, shadow: colors.shadow ?? colors.lips, fem: def.gender === 'f', stubble: colors.stubble ? 0.4 : 0 };
  } else {
    const ctx = makeCtx(rig, def, colors);
    buildBody(ctx);
    buildHead(ctx, { ...def.face, lips: def.face?.lips ?? (def.gender === 'f' ? colors.lips : undefined) });
    def.build?.(ctx);
    outfit?.build?.(ctx);
  }
  const parts = rig.build(createCharacterMaterial(look));
  const bow = buildBow({ ...(def.bow ?? {}), ...(outfit?.bow ?? {}) });
  if (real) { bow.drawLen = 0.66; bow.arrowLen = 1.35; }   // longer real arms: full draw reaches the chest
  const ch = new Character(parts, B, bow, def);
  ch.outfit = outfit; ch.cut = outfit?.fits ? growOf(def.id) : 0; if (real) applyShape(ch);   // the figure chosen with the body sliders
  return ch;
}
