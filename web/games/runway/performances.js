import { BOOK as studio } from './book.js';
import { flip } from './poses.js';
import { WALKS } from './gaits.js';
import { gestureNames, poses, learn, PAIRS, MOVES, STYLES, moveOf, isSit } from '../fashionlife/story/gestures.js';
import { GESTURES7, PAIRS7, SITS7, BELLY } from '../fashionlife/story/moves7.js';
import { MOVES7, STYLES7, POSES7, WALK7, swell } from '../fashionlife/story/poses7.js';
import { held, carry } from '../fashionlife/story/held.js';

learn({ gestures: GESTURES7, pairs: PAIRS7, sits: SITS7, moves: MOVES7, styles: STYLES7 });
WALKS.push(WALK7);
const label = id => id[0].toUpperCase() + id.slice(1).replaceAll('_', ' ');
const actions = gestureNames().map(id => {
  const frames = poses(id);
  return { ...frames[0], n: label(id), frames, hands: frames.prop, smile: frames.smile,
    talking: id.startsWith('talk'), ...(isSit(id) && { prop: id === 'sit_deep' ? 'bench' : 'cube' }) };
});
const pairs = Object.entries(PAIRS).map(([id, make]) => {
  const { prop, s, ...pose } = make();
  return { ...pose, n: label(id), hands: prop, smile: s };
});
const routines = Object.entries(MOVES).map(([id, moves]) => {
  const frames = moves.map((_, i) => moveOf(id, i));
  frames.t = 2.5;
  return { ...frames[0], n: STYLES[id]?.[0] ?? label(id), frames };
});
// Keep the original family indices for saved links and automation.
export const BOOK = [...studio, ['routines', 'Story dances', routines], ['actions', 'Story gestures', actions],
  ['pairs', 'Story duets', pairs], POSES7];

export function performanceFor(scene, models, base, mirror) {
  const { frames, hands, smile, talking } = base;
  BELLY.value = swell.k = models[0].belly?.value || 0.6;
  if (!frames && !hands && smile == null) return;
  const props = [];
  models.forEach((g, i) => {
    if (smile != null) g.setSmile(smile);
    const kind = hands?.[2 * i];
    if (!kind) return;
    const obj = held(kind).clone();
    scene.add(obj);
    props.push({ g, held: obj, h: g.heading, hand: (hands[2 * i + 1] === 'L') !== mirror ? 8 : 11 });
  });
  let elapsed = 0, index = 0;
  return {
    tick(dt) {
      elapsed += dt;
      if (talking) models[0].talk.value = Math.abs(Math.sin(elapsed * 13) * Math.cos(elapsed * 7));
      if (frames?.length > 1 && elapsed >= frames.t) {
        elapsed = 0;
        index = (index + 1) % frames.length;
        const p = frames[index];
        models[0].strike(mirror ? flip(p) : p, Math.min(0.7, frames.t * 0.72));
      }
    },
    carry() { props.forEach(carry); },
    stop() {
      for (const p of props) scene.remove(p.held);
      for (const g of models) { g.setSmile(g.look.smile ?? 0.35); g.talk.value = 0; }
    },
  };
}
