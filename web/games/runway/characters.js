import { storyCast } from '../fashionlife/story/roster.js';
import { hire, WOMAN } from '../fashionlife/real.js';

// The three crowd rigs have fixed costumes. Give them compatible studio doubles.
const guests = {
  rosa: [{ face: 'european', skin: 'light', mane: 'bun', hair: 0x392521, age: 0.55, cheeks: 0.4 }, { waist: 0.4, hips: 0.35 }],
  dot: [{ face: 'arab', skin: 'olive', mane: 'bobbangs', hair: 0x211916, age: 0.4 }, { hips: 0.7, thighs: 0.6 }],
  paloma: [{ face: 'nordic', skin: 'fair', mane: 'hazel', hair: 0xbb9355, age: 0.5 }, { bust: 0.6, waist: 0.55 }],
};
export const characters = {};
for (const [id, c] of Object.entries(storyCast)) {
  if (c.kind !== 'model' && c.sex !== 'f') continue;
  const hero = c.hero ?? 'studio_' + id;
  if (!c.hero) hire(hero, c.n, c.role, ...guests[id]);
  characters[id] = { ...c, hero, look: WOMAN(hero)?.look };
}
// A character's story outfits are optional so switching models keeps the chosen clothes.
export function storyWardrobe(id) {
  const c = characters[id];
  if (c?.outfit) return [{ set: { id: 'a_' + c.outfit.replace(/^\*_/, '') }, shoes: { id: 'heels' } }];
  return (c?.wears ?? []).map(outfit => Object.fromEntries(Object.entries(outfit).filter(([, piece]) => piece).map(([slot, piece]) => {
    const [id, color, material] = [].concat(piece);
    return [slot, { id, c: color, m: material }];
  })));
}
export const characterName = (look) => characters[look.character]?.n;
