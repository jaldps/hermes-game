// The people of the bigger world: faces, figures and clothes. Everybody in this story is a grown woman or a grown man.
// Women get a photographic face of their own through hire(); the men are guests with a face shape each (people.js, WARP).
import { hire } from '../real.js';
import { CAST7 as NEW7 } from './script7.js';
import { CAST8 as NEW8 } from './script8.js';

// ---------------------------------------------------------------- figures (the sliders end at 1.4; a hired figure may go on)
const SLIM = { bust: 0.06, waist: 0.35, hips: 0.06, glutes: 0.06, thighs: 0, calves: 0, arms: 0 }, TRIM = { bust: 0.45, waist: 0.6, hips: 0.4, glutes: 0.45, thighs: 0.15 }, CURVY = { bust: 0.95, waist: 0.95, hips: 0.9, glutes: 0.95, thighs: 0.45, calves: 0.3 }, FULL = { bust: 1.3, waist: 1.05, hips: 1.1, glutes: 1.25, thighs: 0.6, calves: 0.35 };
/** Mum: nothing in the shop goes this far. */
export const GRAND = { bust: 1.72, drop: 1, waist: 1.3, hips: 1.4, glutes: 1.85, thighs: 1.4, legs: 1.4, calves: 1, arms: 0.4 };

const HERS = { lipK: 0.2, brow: 'none' };   // her own brows are in her skin
// id: [face, skin, mane, hair, iris, lips, figure, age, more]
const FACE = {
  mum: ['ruby', 'ruby', 'mane_ruby', 0x943a10, 0x4a5a38, 0xb0383c, GRAND, 0.35, { lipK: 0.2, brow: 'none', lash: 'lash_full' }],
  paz: ['latina', 'olive', 'keylth', 0x3a2016, 0x5a3a1c, 0xc05058, { ...CURVY, bust: 0.75, glutes: 0.9 }, 0, { eyes: 0.3, lips: 0.2, nose: -0.2 }],
  quist: ['minim', 'minim', 'bobbangs', 0xb0b2b8, 0x5a7a90, 0xa03a44, TRIM, 0.45, HERS],
  ottilie: ['tina', 'tina', 'bun', 0x6a6468, 0x5a6a60, 0x8a1a28, { ...TRIM, bust: 0.35 }, 0.7, HERS],
  // the scout, the reporter and the lady with the yacht
  rosa: ['noelle', 'noelle', 'bun', 0x392521, 0x5a4a30, 0xa84a4c, { ...TRIM, bust: 0.35 }, 0.5, HERS],
  dot: ['anna', 'anna', 'bobbangs', 0x211916, 0x3a2414, 0xa8504c, { ...TRIM, hips: 0.7, thighs: 0.6 }, 0.35, HERS],
  paloma: ['arianna', 'arianna', 'hazel', 0xbb9355, 0x4a3a28, 0xb04a50, { ...TRIM, bust: 0.6 }, 0.45, HERS],
  // the travels: one row for each city
  irina: ['julia', 'fair', 'updo', 0x8a7a68, 0x7a9ab8, 0x9a2434, CURVY, 0.7, { cheeks: 0.7, slant: 0.35 }], katya: ['nordic', 'fair', 'mane_isabella', 0xf0dca0, 0x6aa8d8, 0xc84a5c, { ...TRIM, bust: 0.7 }, 0, { slant: 0.4, lips: 0.4 }], anya: ['alyssia', 'freckles', 'braid', 0x9a4a24, 0x5a8a5a, 0xc0605c, CURVY, 0, { eyes: 0.2 }], vera: ['adriana', 'adriana', 'mane_joy', 0x2a1c18, 0x8a98a0, 0xa04a50, TRIM, 0.55, HERS],
  rei: ['asian', 'fair', 'mane_alyssia', 0x101014, 0x2a1810, 0xa81a2a, SLIM, 0.65, { cheeks: 0.5, eyes: -0.2 }], miyu: ['hana', 'asian', 'buns', 0xe08ab0, 0x8a5ac0, 0xe06a88, { ...TRIM, bust: 0.55 }, 0, { eyes: 0.6 }], sora: ['asian', 'light', 'bobbangs', 0x2a1710, 0x3a2214, 0xb85a5c, TRIM, 0, { mouth: 0.3 }], mori: ['alina', 'alina', 'bun', 0x1a1412, 0x2a1a12, 0xb05a5c, TRIM, 0.45, HERS],
  brandi: ['bimbo', 'bronze', 'daisy', 0xf0dca0, 0x3aa0d0, 0xf05a90, { ...FULL, bust: 1.4 }, 0, { lips: 1.2, lipK: 0.85, lash: 'lash_full' }], marlowe: ['amara', 'amara', 'rows', 0x17100d, 0x4a2a14, 0x8a3a3c, { ...CURVY, bust: 0.6 }, 0.35, HERS], skye: ['emily', 'bronze', 'ashley', 0xd8b878, 0x5a9ac0, 0xd06a78, FULL, 0.3, { lips: 0.9, cheeks: 0.8 }],
  itzel: ['indian', 'bronze', 'braid', 0x8a8480, 0x3a2010, 0x7a2430, { ...CURVY, bust: 0.8 }, 1, { nose: 0.4, cheeks: 0.6 }], ximena: ['isabella', 'bronze', 'mane_lilith', 0x14100f, 0x6a4a1a, 0xa81a34, FULL, 0, { slant: 0.4, lips: 0.4 }], lucia: ['latina', 'light', 'wavybob', 0x4a2c1c, 0x6a4a2a, 0xb8485a, CURVY, 0, { eyes: 0.2, mouth: 0.4 }],
  thais: ['afro', 'bronze', 'ashley', 0x3a2016, 0x5a3a1c, 0xb03a4c, { ...FULL, bust: 1.1, glutes: 1.4 }, 0.6, { lips: 0.3 }], jussara: ['afro', 'deep', 'mane_lilith', 0x1a100c, 0x4a2a12, 0x9a2440, { ...FULL, glutes: 1.4 }, 0, { cheeks: 0.4, lips: 0.4 }], bia: ['latina', 'bronze', 'ashley', 0xb8884a, 0x7a9a4a, 0xd05a68, { ...FULL, bust: 1.05 }, 0, { eyes: 0.3, mouth: 0.4 }], luana: ['indian', 'olive', 'mane_isabella', 0x17100d, 0x3a2010, 0xc0405c, { ...FULL, bust: 1.0, glutes: 1.35 }, 0, { lips: 0.5 }], moura: ['isabella', 'bronze', 'updo', 0x2a1710, 0x4a3018, 0xb04a58, FULL, 0.5, { cheeks: 0.4 }],
  bianca: ['arab', 'fair', 'mane_joy', 0xd8d8dc, 0x6a7a80, 0x8a1424, TRIM, 0.85, { cheeks: 0.8, mouth: -0.2 }], sloane: ['european', 'fair', 'adrienne', 0x8a1016, 0x5a9a7a, 0xb01c34, CURVY, 0, { slant: 0.5, cheeks: 0.4 }], june: ['natural', 'freckles', 'mane_emily', 0x9a4a24, 0x6a8a4a, 0xb8605c, TRIM, 0, { mouth: 0.4 }], adler: ['afrique', 'afrique', 'updo', 0x3a3030, 0x3a2010, 0x8a2c3c, CURVY, 0.6, HERS],
  lin: ['asian', 'asian', 'bun', 0x6a6460, 0x2a1810, 0xa0242c, SLIM, 1, { cheeks: 0.5, nose: 0.2 }], xiaoyu: ['asian', 'fair', 'mane_hana', 0x14100f, 0x3a2214, 0xd05a6a, SLIM, 0, { eyes: 0.4, jaw: -0.4 }], lan: ['hana', 'asian', 'keylth', 0x1a1210, 0x3a2414, 0xc0505c, { ...SLIM, bust: 0.16 }, 0, { mouth: 0.3, jaw: -0.2 }], zhao: ['mei', 'light', 'bobbangs', 0x201814, 0x2a1a12, 0xb0505a, SLIM, 0.4, { eyes: -0.1, jaw: 0.2 }],
  // private clients: the perfumer, the dealer and the contessa
  carla: ['latina', 'olive', 'mane_isabella', 0x2a1710, 0x4a3018, 0xb01c34, CURVY, 0.35, { slant: 0.3, nose: 0.2 }], ilse: ['nordic', 'fair', 'bun', 0x9a4a24, 0x6a8a78, 0x9a2434, TRIM, 0.5, { cheeks: 0.5 }], maren: ['european', 'fair', 'wavybob', 0xd8b878, 0x5a86a8, 0xb8605c, { ...TRIM, bust: 0.7 }, 0.3, { mouth: 0.3 }], ines: ['afro', 'brown', 'rows', 0x17100d, 0x4a2a14, 0x9a2a3c, CURVY, 0.3, { lips: 0.3 }],
  noor: ['arab', 'olive', 'mane_lilith', 0x1a1210, 0x5a4a20, 0x9a2a3c, CURVY, 0.4, { eyes: 0.3, lips: 0.4 }], sabine: ['european', 'fair', 'bobbangs', 0xc8c4bc, 0x6a8a98, 0xa02a3a, SLIM, 0.65, { cheeks: 0.7, slant: 0.2 }], valentina: ['latina', 'olive', 'updo', 0xd8d4d0, 0x4a5a3a, 0xa81426, FULL, 1, { cheeks: 0.6, nose: 0.3 }],
  // two at once: the sculptor, the midwife and the lady with the tights
  perpetua: ['arab', 'olive', 'bobbangs', 0x8a8c90, 0x6a4a2a, 0x8a4a40, { ...TRIM, bust: 0.7, hips: 0.6 }, 1, { nose: 0.7, cheeks: 0.6, jaw: 0.4 }], midge: ['natural', 'freckles', 'braid', 0x9a6a4a, 0x6a8a6a, 0xb8605c, { ...TRIM, bust: 0.6 }, 0.85, { cheeks: 0.3, mouth: 0.3 }], delphine: ['nordic', 'fair', 'bun', 0xe8dcc0, 0x7a92a8, 0xa86a68, SLIM, 0.7, { cheeks: 0.7, lips: -0.3 }],
};
for (const [id, [face, skin, mane, hair, iris, lipC, figure, age, more]] of Object.entries(FACE)) hire('x_' + id, id, '', { face: face === 'mei' ? 'asian' : face, skin, mane, hair, iris, lipC, age, ...more }, figure);
export const FIGURES = Object.fromEntries(Object.entries(FACE).map(([id, f]) => [id, f[6]]));

// what they put on: a list is worn in turn, one look a day. [piece, colour, cloth]
const W = (o) => ({ shoes: ['heels', 0x17171c], ...o });
const DOC = (dress, coat = 0xf4f6f6) => W({ set: dress, outer: ['blazer', coat] });
const person = (id, n, role, walk, wears, more) => ({ n, kind: 'model', hero: 'x_' + id, wears, walk, role, ...more });
/** The family, and the two who now have a face like everybody else. */
export const CAST5 = {
  mum: person('mum', 'Mum', 'seamstress, mother, the most looked-at woman in Port Amparo', 'sway', [W({ set: ['plunge', 0x7a0f24] }), W({ set: ['a_silk', 0x1a1a20] }), W({ set: ['mod', 0xb01228] }), W({ set: ['a_astrid', 0xb5122f] }), W({ set: ['a_karma', 0x202024] }), W({ set: ['leopardmini'] }), W({ set: ['haltermini', 0x8a1428], neck: 'pearls' })]),
  paz: person('paz', 'Paz', 'your little sister, twenty-two, between two jobs and one dream', 'soft', [W({ top: ['croptank', 0xf2ede2], bottom: 'denimshorts' }), W({ set: ['romper', 0xf0655c] }), W({ top: ['offshoulder', 0xf4c4b8], bottom: ['jeanskirt'] }), W({ set: ['minitube', 0x23b8b0] })]),
  quist: person('quist', 'Dr. Quist', 'plastic surgeon', 'brisk', [DOC(['cocktail', 0x2a3444]), DOC(['bodymini', 0x23252f])].map((w) => (w.set[0] === 'bodymini' ? { ...w, set: undefined, top: ['turtle', 0xe8e4dc], bottom: ['bodymini', 0x23252f], head: 'specs' } : { ...w, head: 'specs' }))),
  ottilie: person('ottilie', 'Ottilie Vane', 'famous designer', 'brisk', [W({ set: ['column', 0x141418], neck: 'pearls' }), W({ top: ['turtle', 0x141418], bottom: ['wide', 0x1c1c22], outer: ['duster', 0x5a0f1c] }), W({ set: ['haltermidi', 0x3a0f1c] })]),
  rosa: person('rosa', 'Rosa Quill', 'talent scout', 'brisk', [W({ top: ['turtle', 0xf2efe8], bottom: ['slim', 0x1d1e26], outer: ['blazer', 0x23242c] }), W({ top: ['blouse', 0xe8dcc8], bottom: ['bodymini', 0x3a2430], outer: ['blazer', 0x5a2a34] })]),
  dot: person('dot', 'Dot Finch', 'journalist with a very long memory', 'brisk', [W({ top: ['vneck', 0x246a62], bottom: ['jeans'], head: 'specs' }), W({ top: ['shirt', 0xf0ece4], bottom: ['slim', 0x2c2c34], outer: ['blazer', 0x246a62], head: 'specs' })]),
  paloma: person('paloma', 'Paloma Serrat', 'owner of a yacht and of a weak stomach', 'sway', [W({ set: ['cocktail', 0x2a2a30], neck: 'pearls' }), W({ set: ['backless', 0x2a4a6a], neck: 'pearls' })]),
  nico: { n: 'Nico Valdemar', kind: 'guest', sex: 'm', look: 17, role: "your sister's boyfriend. His family owns the harbour cranes." },
  holt: { n: 'Casimir Holt', kind: 'guest', sex: 'm', look: 18, role: 'a private client. He buys whole evenings.' },
  varga: { n: 'Mr. Varga', kind: 'guest', sex: 'm', look: 19, role: 'a private client with a list of rules' },
  odile: person('irina', 'Odile Sarr', 'a private client. Collects pictures, and the people in them.', 'sway', [W({ set: ['backless', 0x2f6a5a], neck: 'pearls' })], { hero: 'x_adler' }),
};
/** By city: boss, rival, loves, client, doctor. */
export const CAST6 = {
  // Moscow
  irina: person('irina', 'Irina Volkova', 'runs the Winter House in Moscow', 'catwalk', [W({ set: ['column', 0x1a2a4a], outer: ['cape', 0x10182a], neck: 'pearls' }), W({ set: ['haltermidi', 0x5a1020] })]), katya: person('katya', 'Katya Sorokina', 'face of the Winter House, and your problem', 'catwalk', [W({ set: ['skating'] }), W({ set: ['a_mercury'] })]), anya: person('anya', 'Anya', 'keeps the bar at the Blue Samovar', 'sway', [W({ top: ['corset', 0x7a1424], bottom: ['skater', 0x2a1a1c] })]), vera: person('vera', 'Dr. Vera Orlova', 'surgeon in Moscow, never raises her voice', 'brisk', [DOC(['cocktail', 0x3a1a2a])]),
  maxim: { n: 'Maxim', kind: 'guest', sex: 'm', look: 20, role: 'photographs snow, and now you' }, viktor: { n: 'Viktor Baranov', kind: 'guest', sex: 'm', look: 21, role: 'owner of a country house and of the last word' },
  // Tokyo
  rei: person('rei', 'Rei Kanda', 'designer. Eleven stitches to the centimetre.', 'brisk', [W({ top: ['turtle', 0x101014], bottom: ['asymskirt', 0x18181a], outer: ['duster', 0x101014] })]), miyu: person('miyu', 'Miyu', 'idol, number one for nine weeks', 'soft', [W({ top: ['halter', 0xf08ab0], bottom: ['tulle', 0xf4c4d8], head: ['hairbow', 0xf07aa8] }), W({ set: ['a_halo'] })]), sora: person('sora', 'Sora', 'repairs arcade machines at night', 'brisk', [W({ top: ['croptank', 0x23252f], bottom: ['cargo', 0x2a2a30], outer: ['bomber', 0x1f3a78] })]), mori: person('mori', 'Dr. Mori', 'surgeon in Tokyo, works to the millimetre', 'soft', [DOC(['cocktail', 0x6a7a80])]),
  kenji: { n: 'Kenji', kind: 'guest', sex: 'm', look: 22, role: 'drives the last taxi of the night' }, tanabe: { n: 'Mr. Tanabe', kind: 'guest', sex: 'm', look: 23, role: 'collects silence, and one evening a year breaks it' },
  // Los Angeles
  marlowe: person('marlowe', 'Marlowe Reed', 'film director, third take and not one more', 'akimbo', [W({ top: ['tank', 0x2a2a2e], bottom: ['slim', 0x4a3a2a], outer: ['offjacket', 0x3a2a1c], head: 'shades' })]), brandi: person('brandi', 'Brandi Skye', 'leading lady, according to Brandi Skye', 'sway', [W({ set: ['a_lame'] }), W({ set: ['mfmini', 0xf05a90] })]), skye: person('skye', 'Dr. Skye Lang', 'surgeon with her own television hour', 'sway', [DOC(['mod', 0xf08a9a], 0xfafafa)]),
  jax: { n: 'Jax', kind: 'guest', sex: 'm', look: 24, role: 'stuntman. Falls for a living.' }, sterling: { n: 'Sterling Pike', kind: 'guest', sex: 'm', look: 25, role: 'producer with a pool shaped like himself' },
  // Mexico
  itzel: person('itzel', 'Doña Itzel', 'sells candles, dresses and wishes in the old market', 'soft', [W({ top: ['blouse', 0xf4ead8], bottom: ['maxi', 0x7a1a4a], neck: ['chain'] })]), ximena: person('ximena', 'Ximena Luna', 'dancer. Her shadow is always a little late.', 'sway', [W({ set: ['slitgown', 0x5a0f3a] }), W({ set: ['a_silvana'] })]), lucia: person('lucia', 'Lucía', 'paints walls eleven metres high', 'soft', [W({ top: ['tieshirt', 0xf0c868], bottom: ['denimshorts'] })]),
  rafael: { n: 'Rafael', kind: 'guest', sex: 'm', look: 26, role: 'sings under balconies, by appointment' }, aurelio: { n: 'Don Aurelio', kind: 'guest', sex: 'm', look: 27, role: 'owns a hacienda with one locked room' },
  // Rio
  thais: person('thais', 'Thaís Moreira', 'queen of the Morro Azul samba school', 'sway', [W({ set: ['a_tide'] }), W({ top: ['tubetop', 0xffc42a], bottom: ['miniskirt', 0x1a8a5a] })]), jussara: person('jussara', 'Jussara', 'first dancer of the float in front of yours', 'sway', [W({ set: ['bikini', 0xffc42a] }), W({ set: ['a_lame'] })]), bia: person('bia', 'Bia', 'beach volleyball, blonde by sun', 'sway', [W({ set: ['a_lemon'] })]), luana: person('luana', 'Luana', 'sings at the kiosk until the ice runs out', 'sway', [W({ set: ['sarong'] })]), moura: person('moura', 'Dr. Moura', 'surgeon in Rio, booked until the next Carnival', 'sway', [DOC(['keyholefix', 0])]),
  caio: { n: 'Caio', kind: 'guest', sex: 'm', look: 28, role: 'gives surfing lessons to people who cannot swim' }, davi: { n: 'Davi', kind: 'guest', sex: 'm', look: 29, role: 'first drum of the Morro Azul' }, americo: { n: 'Seu Américo', kind: 'guest', sex: 'm', look: 30, role: 'pays for the feathers. All of them.' },
  // New York
  bianca: person('bianca', 'Bianca Voss', 'editor of Fifth & Vanity. People stand up when her shoes come in.', 'catwalk', [W({ set: ['cocktail', 0xf4f2ee], outer: ['blazer', 0x141418], head: 'shades' })]), sloane: person('sloane', 'Sloane', 'has had the cover four years running', 'catwalk', [W({ set: ['a_astrid'] }), W({ set: ['jumpsuit', 0x1f4a3a] })]), june: person('june', 'June', 'changes the posters over the Avenue, forty metres up', 'brisk', [W({ top: ['croptee', 0xe8e4dc], bottom: ['jeans'], outer: ['overshirt'] })]), adler: person('adler', 'Dr. Adler', 'surgeon in New York, talks people out of it', 'brisk', [DOC(['column', 0x23252f])]),
  theo: { n: 'Theo', kind: 'guest', sex: 'm', look: 31, role: 'plays the piano in a hotel lobby, badly paid, very well' }, harlan: { n: 'Harlan Crewe', kind: 'guest', sex: 'm', look: 32, role: 'owns the lift, and the building round it' },
  // Shanghai
  lin: person('lin', 'Madame Lin', 'tailor. She measures with her eyes, then apologises to the tape.', 'soft', [W({ set: ['qipao', 0x1a3a4a] })]), xiaoyu: person('xiaoyu', 'Xiao Yu', 'the thinnest line on the Bund', 'catwalk', [W({ set: ['qipao'] }), W({ set: ['minitube', 0xf0f0ed] })]), lan: person('lan', 'Lan', 'flies kites off the roof where she lives', 'soft', [W({ top: ['highcrop'], bottom: ['pleatmini', 0x3a4668] })]), zhao: person('zhao', 'Dr. Zhao', 'surgeon in Shanghai, draws first, talks later', 'soft', [DOC(['cocktail', 0x3a4a5a])]),
  wei: { n: 'Wei', kind: 'guest', sex: 'm', look: 33, role: 'captain of a river boat with a jazz band on it' }, gu: { n: 'Mr. Gu', kind: 'guest', sex: 'm', look: 34, role: 'a client who has never been told no in any language' },
};
CAST6.moura.wears = [DOC(['mod', 0x2a8a7a])];
/** Book seven: names and characters are in script7.js, the bodies here. */
const LOOK7 = { gabe: 35, aldous: 36, basil: 37 }, WEAR7 = {
  perpetua: ['akimbo', [W({ top: ['blouse', 0x1a1a1e], bottom: ['wide', 0x26262c] })]], midge: ['brisk', [W({ top: ['turtle', 0x243258], bottom: ['wide', 0x4a4238] })]],
  delphine: ['catwalk', [W({ set: ['column', 0xb8bcc2], neck: 'pearls' }), W({ set: ['cocktail', 0xa8acb4] })]],
};
export const CAST7 = Object.fromEntries(Object.entries(NEW7).map(([id, c]) => [id, WEAR7[id] ? person(id, c.n, c.role, ...WEAR7[id]) : { n: c.n, role: c.role, kind: 'guest', sex: c.sex, look: LOOK7[id] }]));
/** The clients of script8.js. */
const LOOK8 = { bastian: 38, dorian: 39, rocco: 40, lucan: 41, emeric: 42 }, WEAR8 = { noor: ['sway', [W({ set: ['slitgown', 0x5a2a12] }), W({ set: ['backless', 0x3a1a3a] })]], carla: ['akimbo', [W({ set: ['jumpsuit', 0x7a1424] })]], ilse: ['brisk', [W({ set: ['cocktail', 0x2a3a34], neck: 'pearls' })]], maren: ['soft', [W({ set: ['backless', 0x2a4a6a] })]], ines: ['sway', [W({ set: ['haltermini', 0x4a2a6a] })]], sabine: ['catwalk', [W({ set: ['column', 0x141418] }), W({ top: ['turtle', 0xf2f0ea], bottom: ['wide', 0x1c1c22] })]], valentina: ['sway', [W({ set: ['plunge', 0x1a4a3a], neck: 'pearls' }), W({ set: ['haltermidi', 0x5a0f1c], neck: 'pearls' })]] };
export const CAST8 = Object.fromEntries(Object.entries(NEW8).map(([id, c]) => [id, WEAR8[id] ? person(id, c.n, c.role, ...WEAR8[id]) : { ...c, kind: 'guest', sex: 'm', look: LOOK8[id] }]));
