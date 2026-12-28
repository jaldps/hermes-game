// Tank registry (public API for the core, meta and dev tools).
// Contract: CHARACTERS (tanks) + OUTFITS (their kits) registries, getCharacter/getOutfit/outfitsFor/defaultOutfit,
// PERK_TYPES, computeStats, createCharacter. Pure data + factories, no global state. A new tank = one entry in
// roster.js and one model in models.js.
import { Tank } from './tank.js';
import { CHARACTERS, OUTFITS } from './roster.js';

export { Tank } from './tank.js';
export { PERK_TYPES, computeStats } from './perks.js';
export { CHARACTERS, OUTFITS };

const charMap = new Map(CHARACTERS.map((c) => [c.id, c])), kitMap = new Map(OUTFITS.map((o) => [o.id, o]));
export const getCharacter = (id) => charMap.get(id) ?? CHARACTERS[0];
export const getOutfit = (id) => kitMap.get(id) ?? null;
export const outfitsFor = (charId) => OUTFITS.filter((o) => o.char === charId);
export const defaultOutfit = (charId) => outfitsFor(charId)[0] ?? null;
export const createCharacter = (def, kit) => new Tank(def, kit ?? defaultOutfit(def.id));
