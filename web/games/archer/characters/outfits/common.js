// Common outfits (dresses + looks) for every heroine: free, no perk, owned from the start in Bowbrawl and Ridgeline.
import { dressSets } from './dresses.js';
import { lookSets } from './looks.js';

/** Night Harness: the cups take their colour from the skin; here they are built in dark leather. */
const darkCups = (o) => ({ ...o, build(ctx) { const { C } = ctx, skin = C.skin; C.skin = 0x2c2b32; try { o.build(ctx); } finally { C.skin = skin; } } });

export const commonSets = (char) => Object.fromEntries(Object.entries({ ...dressSets(char), ...lookSets(char) }).map(([id, o]) => [id, { ...(id.endsWith('_harness') ? darkCups(o) : o), common: true }]));
export const commonIds = (char) => Object.keys(commonSets(char));
