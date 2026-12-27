// Who is shown pregnant. The player's choice for every woman of the game, one by one or all together: in the atelier, on the runway, in poses,
// dances, covers and in the story. It only changes how she looks; what happens in the story is written in the story.
import { S, save } from './store.js';

const mine = () => (S.two ??= {});
/** ids: the model herself, and the name she has in the story. */
export const isTwo = (...ids) => { const m = mine(); return ids.some((id) => id && m[id]) || !!(m.all && !ids.some((id) => id && m[id] === 0)); };
export function setTwo(id, on) { const m = mine(); if (id === 'all') { for (const k of Object.keys(m)) if (!m[k]) delete m[k]; } if (on) m[id] = 1; else if (m.all && id !== 'all') m[id] = 0; else delete m[id]; save(); }
export const allTwo = () => !!mine().all;
/** The figure is already there; only the size of the belly changes, so nothing has to be sewn again. */
export function carry(g, ...ids) { if (g?.belly) g.belly.value = isTwo(...ids) ? 1 : 0; return g; }

/** The women of the story who are not among the models: [hero id, name, role, first look]. Read when they are asked for. */
export const GUESTS = {};
let had = null;
export const loadGuests = () => (had ??= (async () => {
  const [{ characters, storyWardrobe }, { HEROES }, { hire, isReal, WOMAN, figureOf }] = await Promise.all([import('../runway/characters.js'), import('./story.js'), import('./real.js')]);
  for (const [id, c] of Object.entries(characters)) {
    let hero = c.hero; if (HEROES[hero]) { if (!isReal(hero)) continue; hire('s_' + id, c.n, c.role, WOMAN(hero).look, { ...figureOf(hero), ...(c.shape ?? {}) }); hero = 's_' + id; }
    GUESTS[hero] = { n: c.n, role: c.role ?? '', c: '#b08a5a', like: [1, 1, 1, 1, 1], moods: [], wear: storyWardrobe(id)[0] ?? { set: { id: 'cocktail' }, shoes: { id: 'heels' } } };
  }
  return GUESTS;
})().catch((e) => { had = null; throw e; }));
