// The people and their work: moods, the three models, fifteen commissions in five chapters, open calls without end.
import { STAND, SIT, FLOOR, BACK, flip } from '../runway/poses.js';
import { PIECES, LOOKS } from './pieces.js';
import { CAST, ownWish } from './cast.js';
import { NEED } from './score.js';

/** What a face and a body can say. stand = also possible on the runway. cue: what the room feels like when the story wants it. */
export const MOODS = {
  serene: { cue: 'The room goes quiet.', n: 'Serene', c: '#8fd3c8', smile: 0.4, line: 'Slow breath, soft shoulders.', stand: [STAND[0], flip(STAND[7])], sit: [SIT[0], SIT[1]] },
  fierce: { cue: 'The drums come in.', n: 'Fierce', c: '#ff6a4d', smile: 0.05, line: 'Chin down, eyes up.', stand: [STAND[1], STAND[9]], sit: [SIT[7]] },
  playful: { cue: 'Somebody in row three is grinning.', n: 'Playful', c: '#ffd35c', smile: 0.85, line: 'As if someone just told a joke.', stand: [STAND[2], flip(STAND[2])], sit: [SIT[4], SIT[9]] },
  mysterious: { cue: 'The light drops by half.', n: 'Mysterious', c: '#a98bff', smile: 0.15, line: 'Give them half of it.', stand: [STAND[4], BACK[0]], sit: [SIT[5], BACK[5]] },
  dreamy: { cue: 'The music drifts out of the window.', n: 'Dreamy', c: '#9cc4ff', smile: 0.3, line: 'Already somewhere else.', stand: [STAND[7], STAND[8]], sit: [SIT[3], FLOOR[2]] },
  joyful: { cue: 'The whole band plays at once.', n: 'Joyful', c: '#ff9ec4', smile: 1, line: 'Let it out.', stand: [STAND[5], STAND[6]], sit: [STAND[6]] },
};
const N = (o) => Object.entries(o).map(([k, v]) => ({ [k]: v }));

export const HEROES = {
  vela: {
    n: 'Vela', c: '#ff7a4d', moods: ['serene', 'joyful'], like: [0.8, 0.6, 0.3, 0.3, 2], hair: 'own', role: 'Archer, dyer, keeper of a very old sewing machine',
    bio: 'Vela grew up in a forest village where every coat had been somebody else’s first. She dyes her own wool, names her needles and cannot throw a button away. In front of a camera she is calm. In front of a bad seam she is not.', dream: 'A label where every piece can be mended.',
    talk: ['“My grandmother’s rule: if you can’t repair it, you don’t own it. You’re renting it from the rubbish heap.”', '“I used to think a runway was a place to be looked at. Now I think it’s a place to say something and leave before they interrupt.”', '“I bought back the village mill. It has no roof. It has eleven looms. Come and see it when we’re done?”'],
  },
  nyx: {
    n: 'Nyx', c: '#a98bff', moods: ['mysterious', 'fierce'], like: [1.4, 0, 1.8, 1, 0], hair: 'own', role: 'Costume maker, reader of ghost stories',
    bio: 'Nyx made costumes for a travelling theatre until the theatre stopped travelling. Everything she wears is a character. Few people know that she counts to nine before every entrance, because at eight she still wants to run.', dream: 'A show with a plot, and no exit until the last act.',
    talk: ['“Black isn’t sad. Black is a stage before the lights go up.”', '“Eight. That’s where I always want to run. You started talking to me at seven tonight. Don’t think I didn’t notice.”', '“I wrote it. The show with the plot. There’s a part for you: the one who stays in the wings and holds the pins.”'],
  },
  sahra: {
    n: 'Sahra', c: '#ffcf6b', moods: ['playful', 'fierce'], like: [0.2, 2.4, 0.8, 0.4, 0.8], hair: 'own', role: 'Desert guide, sprinter, breaker of zips',
    bio: 'Sahra guided caravans before she ran for medals, and she judges clothes by one question: can I run in it? She laughs in fittings, gives honest answers and has opinions about pockets.', dream: 'Sportswear for girls who were told to sit down.',
    talk: ['“First race, I wore my brother’s shorts with a rope for a belt. Won. Kept the rope.”', '“People say I make it look easy. I’d like it to look hard, once. It was hard.”', '“Forty girls signed up for the desert track club. Forty! I told them the kit is by us. It is by us, right?”'],
  },
};

Object.assign(HEROES, CAST);

/** want: elegant, sporty, extravagant, sensual, casual.  arc: feelings, in order.  wish: what she would love to wear for this one. */
const J = (id, ch, title, who, kind, place, light, want, need, arc, text, wish, o = {}) => ({ id, ch, title, who, kind, place, light, want, need: N(need), arc, text, wish, ...o });
export const CHAPTERS = [
  { n: 'A room with one mirror', t: 'You rent two rooms over a noodle bar. One mirror, one lamp, twenty friends who say yes too quickly.' },
  { n: 'People start asking', t: 'The noodle bar now takes messages for you. The cook reads them aloud.' },
  { n: 'Everybody has an opinion', t: 'A newspaper calls your work “difficult to ignore”. Nyx frames it. Nobody is sure it was praise.' },
  { n: 'Bigger rooms', t: 'There are people whose job is to open doors for you. Sahra still climbs in through the window.' },
  { n: 'Your own name on the wall', t: 'Three invitations, one season. This time nobody tells you what they want. They ask what you have to say.' },
];
export const BRIEFS = [
  J('noodle', 1, 'The Noodle Bar Uniform', 'Mr. Oda, landlord and cook', 'shoot', 1, 0, [0.2, 0.7, 0, 0, 2.6], { move: 2.3, color: 'warm' }, ['joyful', 'playful', 'serene'], 'My waiters wear whatever is clean. Make me one look they would fight over. They carry soup, so: no sleeves in the soup.',
    { vela: ['Something cotton. It breathes, it washes, it lasts.', { fabric: 1 }], nyx: ['Something black, please. Soup stains are a genre.', { color: 'black' }], sahra: ['A cap! Every good team has a cap.', { piece: ['cap'] }] }),
  J('recital', 1, 'First Row, Left Side', 'Ines, cellist', 'runway', 2, 0, [2.6, 0, 0, 0.7, 0.4], { formal: 1.7 }, ['serene', 'dreamy', 'joyful'], 'I play sitting down, so people look at the cello. Before the concert I walk on alone. Those eleven steps are mine. Dress them.',
    { vela: ['Pearls, like my grandmother on Sundays.', { piece: ['pearls'] }], nyx: ['Gloves. Hands should have an entrance too.', { slot: 'hands' }], sahra: ['If it’s long, let it move. I don’t do statues.', { move: 1.6 }] }),
  J('track', 1, 'Night Run', 'City Runners’ Club', 'runway', 1, 0, [0, 2.8, 0.4, 0, 0.8], { move: 2.6 }, ['fierce', 'fierce', 'joyful'], 'Four hundred people run through the city at midnight. Half of them have never run before. The look should tell them: you can start today.',
    { vela: ['Socks. Proper ones. Blisters end more careers than age.', { piece: ['socks'] }], nyx: ['Midnight colours. We are running at midnight, are we not?', { color: 'cool' }], sahra: ['A medal! Everyone who finishes gets one. Even the last. Especially the last.', { piece: ['medal'] }] }),

  J('rain', 2, 'Forty Days of Rain', 'Harbour Weather Office', 'shoot', 2, 2, [1.6, 0.4, 0, 0.2, 1.8], { warm: 1.9, slot: 'outer' }, ['serene', 'playful', 'dreamy', 'joyful'], 'Tourism is down because of the forecast. We cannot change the forecast. Show us somebody who is having a wonderful time in it.',
    { vela: ['Wool or knit somewhere. Rain and wool are old friends.', { fabric: 10 }], nyx: ['A coat with a story. Trench, obviously.', { piece: ['trench'] }], sahra: ['Yellow or orange! You should be able to find me in fog.', { color: 'warm' }] }),
  J('dinner', 2, 'The Eleven O’Clock Table', 'Bar Lumen', 'shoot', 3, 1, [1.7, 0, 0.2, 2.6, 0], { formal: 1.4 }, ['mysterious', 'serene', 'mysterious', 'playful'], 'Low light, late guests, good conversation. We want somebody you would remember a week later without being able to say what she wore, only how it moved.',
    { vela: ['Velvet or satin. Something you notice with your hands.', { fabric: 5 }], nyx: ['Opera gloves. I will take one off, slowly, to eat an olive.', { piece: ['opera'] }], sahra: ['I want to dance in this. So nothing I have to hold up.', { move: 1.5 }] }, { alt: 6 }),
  J('campus', 2, 'Monday, Eight in the Morning', 'Student Union', 'runway', 2, 0, [0.9, 0.5, 0.2, 0, 2.6], { relaxed: 1.3, slot: 'outer' }, ['playful', 'dreamy', 'joyful'], 'We share four jackets between nine flats. Show what one good jacket can do with things people already have.',
    { vela: ['Denim. It gets better the more people borrow it.', { fabric: 2 }], nyx: ['A beret. For lectures, and for sleeping in lectures.', { piece: ['beret'] }], sahra: ['Hoodie. Don’t argue. Hoodie.', { piece: ['hoodie'] }] }),

  J('museum', 3, 'Please Do Not Touch', 'Museum of Modern Things', 'runway', 2, 1, [0.9, 0, 3, 0, 0], { own: 2 }, ['mysterious', 'fierce', 'playful'], 'We are hanging a dress next to a mobile by a very famous man. The famous man is nervous. Please keep him nervous.',
    { vela: ['One thing by hand, in a colour that didn’t exist this morning.', { own: 3 }], nyx: ['A ruff. The museum has nine portraits with ruffs and none of them can walk.', { piece: ['ruff'] }], sahra: ['Stripes on the legs, so that I’m a painting that runs away.', { piece: ['stripes'] }] }, { mix: 1 }),
  J('tango', 3, 'Last Tango at the Depot', 'Tram Workers’ Dance Night', 'runway', 0, 1, [1.4, 0.2, 0.5, 2.6, 0], { color: 'red', move: 1.6 }, ['fierce', 'mysterious', 'joyful'], 'Once a month we move the trams out and the orchestra in. Tango is a conversation between two people who both want the last word. Dress somebody who gets it.',
    { vela: ['A skirt that finishes the turn after I do.', { piece: ['maxi', 'pleat', 'slip', 'tulle', 'column'] }], nyx: ['Something at the waist. It’s where the argument happens.', { slot: 'waist' }], sahra: ['Trousers! Let me lead.', { piece: ['wide', 'slim', 'jumpsuit', 'track'] }] }),
  J('summit', 3, 'Minus Twenty', 'Summit Rescue', 'shoot', 2, 0, [0.1, 2.6, 1, 0, 1], { warm: 2.4, color: 'warm' }, ['fierce', 'serene', 'joyful', 'fierce'], 'Our calendar has been photographs of dogs for sixteen years. The dogs are wonderful. This year we want the people as well.',
    { vela: ['A scarf. A long one. You can splint a leg with it.', { piece: ['scarf'] }], nyx: ['Gloves. I intend to keep all ten.', { slot: 'hands' }], sahra: ['Sun goggles, shades, anything. Snow is just cold desert.', { piece: ['shades'] }] }),

  J('gala', 4, 'The Lighthouse Gala', 'Coast Foundation', 'runway', 3, 2, [3, 0, 1, 0.8, 0], { formal: 2.4 }, ['serene', 'mysterious', 'joyful'], 'We raise money to keep a lighthouse burning that no ship has needed since 1974. People come anyway. Give them a reason to look up.',
    { vela: ['Blue, like the hour when the lamp comes on.', { color: 'blue' }], nyx: ['A cape. One must be able to leave dramatically.', { piece: ['cape', 'duster'] }], sahra: ['Gold. I am the lighthouse.', { color: 'gold' }] }),
  J('opera', 4, 'Understudy', 'Opera House, stage door', 'shoot', 3, 1, [1.6, 0, 2.6, 0.8, 0], { color: 'jewel', slot: 'head' }, ['dreamy', 'mysterious', 'fierce', 'joyful'], 'She has known every line for six years and has never been on. Tonight the lead has lost her voice. We need the picture for the foyer in an hour.',
    { vela: ['Something borrowed from the wardrobe. A hat with a past.', { piece: ['hat', 'crown', 'beret'] }], nyx: ['Velvet. I have waited six years for velvet.', { fabric: 6 }], sahra: ['A crown. Go big. She waited six years.', { piece: ['crown'] }] }),
  J('school', 4, 'Forty Girls and a Track', 'Desert Track Club', 'runway', 3, 2, [0, 2.6, 0.9, 0, 1.4], { move: 2.5, own: 2 }, ['joyful', 'fierce', 'joyful'], 'They voted. The kit must be “fast, not boring, and nobody’s old one”. One of them wrote: “please ask the lady if there can be colours”.',
    { vela: ['Dye it ourselves. All forty. I have a big pot.', { own: 3 }], nyx: ['One stripe of something shiny. They will never admit it, but they want it.', { fabric: 8 }], sahra: ['Warm-up layer. The desert is freezing at six.', { slot: 'outer' }] }),

  J('mill', 5, 'Mended', 'Vela', 'runway', 2, 2, [1.6, 0.3, 0.6, 0.4, 2.2], { color: 'earth', own: 2 }, ['serene', 'dreamy', 'joyful'], 'The mill has a roof. Eleven looms run. I want to open it with one look that says: this will still be worth wearing when we are old. And I’d like you to design it, because you never rush me.',
    { vela: ['Knit. The first metres from our own looms.', { fabric: 10 }] }, { hero: 'vela' }),
  J('play', 5, 'No Exit Until the Last Act', 'Nyx', 'runway', 0, 1, [1.5, 0, 2.4, 1.4, 0], { color: 'black', formal: 1.8 }, ['mysterious', 'dreamy', 'fierce'], 'Act one, she is a rumour. Act two, she is afraid. Act three, she stays. It is not autobiographical. Stop smiling. I need one costume that can hold all three.',
    { nyx: ['Something on my shoulders for act one. I will know when to need it less.', { slot: 'outer' }] }, { hero: 'nyx', mix: 1 }),
  J('desert', 5, 'Run It in the Sand', 'Sahra', 'runway', 3, 2, [0.2, 2.6, 1.8, 0.3, 0.6], { move: 2.4, color: 'gold' }, ['fierce', 'playful', 'joyful'], 'No hall this time. The runway is the old caravan road and everyone walks it after me. I want them to see a champion, and I want the little ones to see that she’s laughing.',
    { sahra: ['Side stripes. Speed you can see.', { piece: ['track', 'leggings', 'tracksuit', 'tank'] }] }, { hero: 'sahra' }),
];
export const wishOf = (b, hero) => b?.wish?.[hero] ?? ownWish(b, hero);
export const chapterOf = (S) => { let c = 1; while (c < 5 && BRIEFS.filter((b) => b.ch <= c && S.done[b.id]).length >= c * 3 - 1) c++; return c; };   // two of three briefs open the next chapter
const LOOKED = new Set(LOOKS.flatMap((l) => Object.values(l.wear).map((w) => w.id)));
/** Pieces open with the chapters; whatever is part of a complete look is there from the first day, and the free studio has everything. */
export const free = (p, S, studio) => studio || p.ch <= chapterOf(S) || LOOKED.has(p.id);
/** Fabrics are earned with good parts of a verdict, whatever the look was. */
export const FABRIC_KEY = { 6: ['coherence', 1, 'Coherence 16+ once'], 9: ['fit', 2, 'Brief 21+ twice'], 7: ['color', 2, 'Colour 13+ twice'], 8: ['creativity', 1, 'Creativity 14+ once'], 4: ['expression', 2, 'Expression 16+ twice'] };
export const MEDAL_AT = { fit: 21, coherence: 16, color: 13, creativity: 14, expression: 16 };
export const fabricFree = (m, S, studio) => studio || !FABRIC_KEY[m] || S.medals[FABRIC_KEY[m][0]] >= FABRIC_KEY[m][1];

// ---- open calls: put together from parts, the same number always gives the same call
const pick = (a, r) => a[Math.floor(r() * a.length)];
const WHO = ['A bakery', 'Radio Tower 9', 'The Night Library', 'A retired acrobat', 'Ferry Line 4', 'The Chess Federation', 'A jazz quartet', 'The Botanic Garden', 'Two rival florists', 'A deep-sea lab', 'The Tailors’ Guild', 'A roller disco', 'The Observatory', 'A lemonade empire'];
const WHAT = [['an anniversary', [2.2, 0, 0.8, 0.4, 0.4]], ['a midnight opening', [1.2, 0, 0.8, 2.4, 0]], ['a street festival', [0, 0.6, 1.8, 0, 1.8]], ['a charity match', [0, 2.8, 0.4, 0, 0.8]], ['an album cover', [0.4, 0, 2.6, 1, 0.2]], ['a Sunday campaign', [0.6, 0.2, 0, 0, 2.8]], ['a gallery night', [1.6, 0, 2.4, 0.3, 0]], ['a state dinner', [3, 0, 0.3, 0.6, 0]], ['a morning show', [1, 0.4, 0.4, 0, 2]], ['a dance hall', [0.8, 0.4, 0.8, 2.4, 0]]];
const ASK = [{ warm: 1.8 }, { move: 2.3 }, { color: 'warm' }, { color: 'cool' }, { color: 'neutral' }, { color: 'pastel' }, { color: 'jewel' }, { color: 'earth' }, { color: 'green' }, { color: 'purple' }, { color: 'pink' }, { slot: 'outer' }, { slot: 'head' }, { slot: 'neck' }, { slot: 'waist' }, { slot: 'legs' }, { own: 2 }, { fabric: 10 }, { fabric: 2 }, { fabric: 5 }];
export function openCall(n) {
  let s = n * 7919 + 13; const r = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; r(); const who = pick(WHO, r), [what, want] = pick(WHAT, r), a = pick(ASK, r); let b = pick(ASK, r); while (Object.keys(b)[0] === Object.keys(a)[0]) b = pick(ASK, r); const kind = r() < 0.5 ? 'runway' : 'shoot', M = Object.keys(MOODS), arc = Array.from({ length: kind === 'shoot' ? 4 : 3 }, () => pick(M, r)), hero = Object.fromEntries(Object.keys(HEROES).map((h) => { const q = pick(ASK, r); return [h, [`${NEED(q)}, if it were up to me.`, q]]; }));
  return { id: 'call' + n, call: n, ch: 0, title: `Open call ${n + 1}`, who, kind, place: Math.floor(r() * 5), light: Math.floor(r() * 3), want, need: [a, b], arc, wish: hero, text: `${who} needs a look for ${what}. The rest is up to you.`, mix: want[2] > 2 ? 1 : 0 };
}
/** She puts something together herself: her taste, the brief, and what is in the wardrobe. */
export function herIdea(hero, S, r = Math.random) {
  const like = HEROES[hero]?.like ?? [1, 1, 1, 1, 1], sc = (p) => { const d = p.st.reduce((s, v, i) => s + v * like[i], 0) / (Math.hypot(...p.st) || 1) / Math.hypot(...like); return d + r() * 0.35; }, best = (slot) => PIECES.filter((p) => p.slot === slot && free(p, S) && (!p.archive || p.archive.startsWith('*') || p.archive.startsWith(hero))).sort((a, b) => sc(b) - sc(a))[0], wear = {};
  if (r() < 0.45) wear.set = { id: best('set').id }; else { wear.top = { id: best('top').id }; wear.bottom = { id: best('bottom').id }; } const extra = ['outer', 'head', 'neck', 'waist', 'bag', 'hands', 'legs'].sort(() => r() - 0.5).slice(0, 2); for (const s of extra) { const p = best(s); if (p) wear[s] = { id: p.id }; } wear.shoes = { id: 'heels' }; return wear;
}
