// The eight realistic women: who they are, what they love to wear, what they say after work.
// like: elegant, sporty, extravagant, sensual, casual.  wish: her own ideas, one per commission.
const W = (n, c, moods, extra, like, role, bio, dream, talk, wish) => ({ n, c, moods, extra, like, hair: 'own', role, bio, dream, talk, wish, real: 1 });
export const CAST = {
  elena: W('Elena', '#c98a5a', ['serene', 'mysterious'], 'dreamy', [2, 0, 0.6, 1, 0.8], 'Restorer of old paintings',
    'Elena spends her days bringing varnished faces back to light. She stands still the way painters like it, and notices when a hem is two millimetres off.', 'To be painted once by somebody who asks her opinion.',
    ['“In a portrait the collar is never an accident.”', '“I found a signature under a repainted sleeve today. A woman’s. Four hundred years late.”', '“They want me to run the workshop. I said yes before I could be careful.”'],
    [['Pearls. Every good portrait has one light in it.', { piece: ['pearls'] }], ['A warm colour, like old varnish.', { color: 'warm' }], ['Satin somewhere. It catches light from the side.', { fabric: 5 }], ['Something at the waist, to draw the line.', { slot: 'waist' }]]),
  astrid_r: W('Freya', '#7fb0dd', ['serene', 'fierce'], 'joyful', [1.2, 1.4, 0.4, 0.5, 1.6], 'Sailor, winter swimmer',
    'Freya grew up on a ferry. She ties better knots than any tailor and thinks four degrees is a pleasant temperature for a swim.', 'To cross the Atlantic with a crew of women over fifty.',
    ['“My mother steered with one hand and mended with the other.”', '“A sail is only a dress that works for a living.”', '“I have a boat. It leaks. I have never been so happy.”'],
    [['Knit. Wool still keeps you warm when it is wet.', { fabric: 10 }], ['Blue. I do not own much else.', { color: 'blue' }], ['Something I can climb a mast in.', { move: 2.3 }], ['A scarf with long tails.', { piece: ['scarf'] }]]),
  camila: W('Camila', '#f0603c', ['joyful', 'playful'], 'fierce', [0.8, 0.8, 1.2, 2, 1], 'Dancer, radio host',
    'Camila hosts the late show on Radio Tower 9 and teaches salsa to people who say they cannot dance. By the second song they can.', 'An open-air ballroom with no entrance fee.',
    ['“Nobody has two left feet. They have one shy one.”', '“My grandfather called in to the show. He requested our song. On air. I cried on air.”', '“The city said yes to the square. Fridays. Bring shoes.”'],
    [['Red. You knew I was going to say red.', { color: 'red' }], ['Give me something that swings.', { move: 2.2 }], ['Big shiny links around the neck.', { piece: ['chain'] }], ['Ruffles, or a flower print!', { fabric: 13 }]]),
  zuri: W('Zuri', '#e0a52e', ['fierce', 'mysterious'], 'playful', [1.2, 0.2, 2.4, 0.8, 0.2], 'Sculptor in steel and cloth',
    'Zuri welds in the morning and drapes in the afternoon, and says it is the same job. She has strong views on shoulders.', 'A sculpture people are allowed to wear home.',
    ['“Weight is honest. It always tells you where it wants to go.”', '“A critic wrote that my work is loud. I sent flowers. Steel ones.”', '“The museum bought it. The one you can put on. They will let children try it.”'],
    [['Gold, or something that looks forged.', { fabric: 8 }], ['Cuffs. I like to feel the edges of a look.', { piece: ['cuffs'] }], ['A jewel colour. Deep, not sweet.', { color: 'jewel' }], ['A layer with real shoulders.', { slot: 'outer' }]]),
  mei: W('Mei', '#9aa4b8', ['serene', 'dreamy'], 'mysterious', [2.2, 0.6, 0.6, 0.4, 1], 'Architect of small houses',
    'Mei designs homes under thirty square metres. She takes one thing away from every drawing before she shows it, and one thing off before she leaves the house.', 'A house you can fold and post.',
    ['“If it still stands without it, it was decoration.”', '“I kept the crooked window. The client loves it. I am still thinking about it.”', '“Come and see the house. There is one room. It is enough.”'],
    [['Black, white, grey. Quiet things.', { color: 'neutral' }], ['Glasses. I would like to see who is looking.', { piece: ['specs'] }], ['One clean fabric. Cotton is fine.', { fabric: 1 }], ['Formal, but nothing that shouts.', { formal: 1.6 }]]),
  layla: W('Layla', '#c04a6a', ['mysterious', 'joyful'], 'serene', [2, 0, 1.4, 1.4, 0.2], 'Perfumer, night-market regular',
    'Layla can tell you which street a person walked down an hour ago. She mixes scents for theatres and never writes the recipes down.', 'A perfume that smells like the last hour of a party.',
    ['“Rain on hot stone. If I ever catch it I will retire.”', '“My aunt says I should write things down. My aunt has a secret drawer full of notes. Mine.”', '“I named one after this place. Noodles, thread, lamp oil. It sells terribly. I love it.”'],
    [['Velvet. It holds a scent for days.', { fabric: 6 }], ['Purple, like figs.', { color: 'purple' }], ['Fine chains at the waist.', { piece: ['waistchain'] }], ['Something for the hands. I talk with them.', { slot: 'hands' }]]),
  priya: W('Priya', '#e07a2a', ['joyful', 'dreamy'], 'fierce', [1.4, 0.4, 1.8, 0.6, 0.8], 'Dye chemist, colour collector',
    'Priya keeps eleven hundred swatches in shoeboxes and argues with all of them. She dyed her lab coat turmeric yellow and says it was an accident.', 'To name a colour nobody has seen yet.',
    ['“There is no such thing as beige. There are forty of them.”', '“Batch nine came out wrong. Batch nine is the best thing I have ever made.”', '“They accepted the name. The colour is called Second Mirror. You know why.”'],
    [['Dye it yourself. Two pieces at least.', { own: 2 }], ['Green, the loud kind.', { color: 'green' }], ['A print! Flowers, dots, I am not fussy.', { fabric: 14 }], ['Pink, and nobody apologises for it.', { color: 'pink' }]]),
  lexi: W('Lexi', '#ff6fb5', ['playful', 'joyful'], 'fierce', [0.6, 0.4, 2, 2.2, 0.8], 'Pop singer, reads contracts for fun',
    'Lexi loves pink, big hair and bigger lips, all of it on purpose. She also studied law, and three managers have learned about it too late.', 'To own every one of her songs.',
    ['“People talk slowly to me. I let them. You learn so much.”', '“Page forty, clause nine. They thought I was filing my nails.”', '“I got the masters back. All of them. First song is about a sewing machine, sorry in advance.”'],
    [['Pink. Hot, cold, I will take it.', { color: 'pink' }], ['A giant bow. Bigger. No, bigger.', { piece: ['hairbow'] }], ['Sequins or something that glitters.', { fabric: 7 }], ['Latex! It squeaks. It is part of the act.', { fabric: 4 }]]),
};
/** One of her own ideas for a commission that has no line written for her. */
export const ownWish = (b, hero) => { const l = CAST[hero]?.wish; if (!l || !b) return null; let s = 0; for (const c of b.id + hero) s = (s * 31 + c.charCodeAt(0)) >>> 0; return l[s % l.length]; };
