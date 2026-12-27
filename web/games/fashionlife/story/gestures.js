// What the cast can do while they talk: a gesture is a short round of poses for back, head and arms, put on standing or seated legs.
// Pairs: two bodies solved together. Same pose space as runway/poses.js.
import { HP, HG, CK, BROW, at, XA, PR, CL, TUM, TH, LEG, FREE, RAW, REL, TOG, APART, X, POP, WALK, FS, HALF, S2, SX, SLANT, flipLegs } from '../../runway/poses_ref.js';
import { BOOK } from '../../runway/book.js';
import { danceTo } from '../../runway/dances.js';
import { HEEL_UP } from '../../runway/poses.js';

const PI = Math.PI, hd = (s, x, y, z, k, h = [0, 0, 0.2]) => ({ on: 'head', a: [s * x, y, z], k, h }), REST = 'rest';
const B = (sp, ch, h, hr) => ({ sp, ch, hd: h, ...(hr && { hr }) }), up = (s) => at(s * 0.2, 0.02, 0.33, [s, -0.8, -0.3], [-0.3, 0, -0.35]), out = (s) => at(s * 0.3, 0.05, 0.3, [s * 0.8, -0.8, -0.4], [-0.35, 0, -0.5]), inn = (s) => at(s * 0.1, 0.1, 0.33, [s, -0.6, -0.2], [-0.2, 0, -0.3]);
const EAR = (s) => hd(s, 0.125, -0.05, 0.03, [s * 0.8, -1, 0.2], [0, 0, 0.35]), LIPS = (s) => hd(s, 0.03, -0.13, 0.16, [s * 0.6, -1, 0.3]), CHIN = (s) => hd(s, 0.03, -0.17, 0.14, [s * 0.35, -1, 0.5], [-0.3, 0, 0.2]), FACE = (s) => hd(s, 0.06, -0.03, 0.14, [s * 0.6, -1, 0.3], [0.1, 0, 0.3]), HAIR = (s) => hd(s, 0.13, 0.03, -0.02, [s, 0.1, 0.1], [0.3, 0, 0.5]);
/** Each entry: seconds per pose, poses [left arm, right arm, back / head], smile. `one` = played once, then stays in the last pose. */
const G = {
  idle: { t: 4.6, s: 0.35, p: [[REST, REST, B([-0.03, 0, 0], [-0.03, 0, 0], [0, 0, 0.03])], [REST, 'hip', B([-0.03, 0.04, -0.03], [-0.04, 0.05, -0.02], [0, 0, -0.05])]] },
  talk: { t: 1.05, s: 0.35, p: [[REST, up(-1), B([-0.02, 0.02, 0], [-0.03, 0.04, 0], [0.02, 0, 0.05])], [REST, out(-1), B([0, 0.03, 0.02], [-0.02, 0.06, 0], [-0.03, 0, -0.04])], ['hip', inn(-1), B([-0.03, 0, 0], [-0.03, -0.03, 0], [0.05, 0, 0.02])]] },
  talk2: { t: 1.1, s: 0.4, p: [[up(1), REST, B([-0.02, -0.02, 0], [-0.03, -0.05, 0], [0.02, 0, -0.05])], [out(1), up(-1), B([0, -0.02, 0], [-0.02, 0, 0], [-0.03, 0, 0.04])], [inn(1), 'hip', B([-0.03, 0, 0], [-0.03, 0.03, 0], [0.05, 0, 0])]] },
  explain: { t: 0.95, s: 0.3, p: [[up(1), up(-1), B([0.02, 0, 0], [0, 0, 0], [0.04, 0, 0])], [out(1), out(-1), B([-0.02, 0, 0], [-0.04, 0, 0], [-0.04, 0, 0.03])], [inn(1), at(-0.04, 0.2, 0.36, [-1, -0.7, 0], [-0.3, 0, 0]), B([0.03, 0, 0], [0.02, 0, 0], [0.06, 0, -0.03])]] },
  hip: { t: 3.4, s: 0.3, legs: 'pop', p: [['hip', REST, B([-0.03, 0, 0.05], [-0.05, 0, 0.03], [0, 0, 0.08])], ['hip', 'hip', B([-0.05, 0, 0.02], [-0.06, 0, 0], [-0.03, 0, 0.02])]] },
  crossed: { t: 3.6, s: 0.1, p: [[XA(1), XA(-1), B([-0.04, 0, 0], [-0.05, 0, 0], [0.02, 0, 0.05])], [XA(1), XA(-1), B([-0.05, 0.05, 0.03], [-0.06, 0.04, 0], [-0.05, 0, -0.06])]] },
  laugh: { t: 0.5, s: 1, p: [[REST, LIPS(-1), B([-0.08, 0, 0], [-0.08, 0, 0.03], [-0.16, 0, 0.08])], [TUM(1), LIPS(-1), B([0.08, 0, 0.02], [0.06, 0, 0], [0.06, 0, 0.12])], [TUM(1), at(-0.05, 0.24, 0.2, [-1, -0.8, 0.2]), B([-0.02, 0, 0], [-0.04, 0, 0], [-0.12, 0, 0.04])]] },
  think: { t: 2.6, s: 0.1, p: [[at(-0.08, 0.02, 0.27, [1, -0.6, 0]), CHIN(-1), B([0, 0, 0.02], [0, 0, 0], [0.04, 0, 0.12])], [at(-0.08, 0.02, 0.27, [1, -0.6, 0]), CK(-1), B([0, 0.03, 0], [-0.02, 0.05, 0], [-0.08, 0, -0.06])]], look: 0.35 },
  shy: { t: 2.2, s: 0.5, legs: 'tog', p: [[at(0.05, -0.22, 0.24, [1, -0.3, -0.4]), at(-0.05, -0.22, 0.25, [-1, -0.3, -0.4]), B([0.04, 0, 0], [0.05, 0, 0], [0.16, 0, 0.12])], [REST, EAR(-1), B([0.02, 0.05, 0], [0.02, 0.06, 0], [0.12, 0, -0.1])]], look: 0.6 },
  proud: { t: 2.8, s: 0.6, legs: 'apart', p: [['hip', 'hip', B([-0.08, 0, 0], [-0.1, 0, 0], [-0.08, 0, 0])], ['hip', at(-0.06, 0.24, 0.21, [-1, -0.8, 0.2]), B([-0.07, 0, 0], [-0.08, 0, 0], [-0.05, 0, 0.06])]] },
  angry: { t: 0.62, s: 0, legs: 'apart', p: [['hip', at(-0.12, 0.3, 0.5, [-1, -0.6, 0], [-0.2, 0, 0]), B([0.08, 0, 0], [0.06, 0.05, 0], [0.04, 0, 0])], ['hip', at(-0.18, 0.12, 0.44, [-1, -0.6, 0], [0.1, 0, 0]), B([0.04, 0, 0], [0.02, -0.03, 0], [0.08, 0, 0.03])], [out(1), out(-1), B([-0.02, 0, 0], [-0.04, 0, 0], [-0.06, 0, 0])]] },
  point: { t: 1.7, s: 0.3, p: [['hip', at(-0.4, 0.4, 0.42, [-0.5, -1, 0], [0, 0, 0]), B([-0.02, 0.05, 0], [-0.03, 0.1, 0], [0, 0, 0])], ['hip', at(-0.34, 0.34, 0.46, [-0.5, -1, 0], [0, 0, 0]), B([0, 0.02, 0], [-0.02, 0.06, 0], [0.03, 0, 0.04])]] },
  shrug: { t: 1.3, s: 0.2, p: [[at(0.34, 0.02, 0.24, [0.4, -1, -0.5], [-0.6, 0, -0.7]), at(-0.34, 0.02, 0.24, [-0.4, -1, -0.5], [-0.6, 0, -0.7]), B([0.02, 0, 0], [0.04, 0, 0], [0.02, 0, 0.16])], [REST, REST, B([0, 0, 0], [0, 0, 0], [0.03, 0, 0.05])]] },
  phone: { t: 2.4, s: 0.2, look: 0.15, prop: ['phone', 'R'], p: [[at(-0.06, 0.0, 0.26, [1, -0.6, 0]), at(-0.06, 0.12, 0.34, [-1, -0.8, 0], [-0.5, 0, 0]), B([0.03, 0, 0], [0.05, 0, 0], [0.3, 0, 0])], [at(0.06, 0.12, 0.35, [1, -0.8, 0], [-0.3, 0, 0]), at(-0.06, 0.12, 0.34, [-1, -0.8, 0], [-0.5, 0, 0]), B([0.04, 0, 0], [0.05, 0, 0], [0.32, 0, 0.05])]] },
  call: { t: 2.6, s: 0.25, prop: ['phone', 'R'], p: [['hip', hd(-1, 0.13, -0.05, 0.05, [-0.7, -1, 0.2], [0, 0, 0.2]), B([-0.02, 0, 0], [-0.03, 0, 0], [0, 0, 0.12])], [up(1), hd(-1, 0.13, -0.05, 0.05, [-0.7, -1, 0.2], [0, 0, 0.2]), B([0, 0.05, 0], [-0.02, 0.05, 0], [0.04, 0, 0.1])]] },
  wave: { t: 0.32, s: 0.8, p: [['hip', hd(-1, 0.4, 0.02, 0.18, [-0.6, -1, 0], [0, 0, 0.35]), B([-0.03, 0, 0], [-0.03, 0, 0], [0, 0, 0.08])], ['hip', hd(-1, 0.3, 0.06, 0.18, [-0.6, -1, 0], [0, 0, -0.35]), B([-0.03, 0, 0], [-0.03, 0, 0], [0, 0, 0.06])]] },
  cry: { t: 1.1, s: 0, legs: 'tog', look: 0.2, p: [[FACE(1), FACE(-1), B([0.12, 0, 0], [0.12, 0, 0], [0.3, 0, 0])], [FACE(1), FACE(-1), B([0.08, 0, 0], [0.08, 0, 0], [0.24, 0, 0.05])]] },
  surprise: { t: 1.4, s: 0.6, legs: 'tog', p: [[LIPS(1), LIPS(-1), B([-0.06, 0, 0], [-0.06, 0, 0], [-0.08, 0, 0])], [CK(1), CK(-1), B([-0.03, 0, 0], [-0.03, 0, 0], [-0.03, 0, 0.05])]] },
  plead: { t: 1.3, s: 0.1, legs: 'tog', p: [[PR(1), PR(-1), B([0.05, 0, 0], [0.05, 0, 0], [0.02, 0, 0.1])], [CL(1), CL(-1), B([0.08, 0, 0], [0.06, 0, 0], [-0.02, 0, 0.14])]] },
  cheers: { t: 1.9, s: 0.7, prop: ['glass', 'R'], p: [['hip', at(-0.16, 0.28, 0.42, [-0.8, -1, 0], [0, 0, 0]), B([-0.03, 0, 0], [-0.04, 0, 0], [0, 0, 0.06])], ['hip', at(-0.16, 0.36, 0.44, [-0.8, -1, 0], [0, 0, 0]), B([-0.04, 0, 0], [-0.05, 0, 0], [-0.05, 0, 0.03])]] },
  drink: { t: 2.8, s: 0.3, prop: ['glass', 'R'], p: [['hip', at(-0.17, 0.04, 0.32, [-1, -0.8, -0.2], [0, 0, 0]), B([-0.03, 0, 0], [-0.04, 0, 0], [0, 0, 0.05])], ['hip', hd(-1, 0.05, -0.16, 0.2, [-0.7, -1, 0.2], [0, 0, 0]), B([-0.04, 0, 0], [-0.05, 0, 0], [-0.1, 0, 0])]] },
  flirt: { t: 1.9, s: 0.65, legs: 'pop', p: [['hip', EAR(-1), B([-0.04, 0.03, 0.06], [-0.05, 0.05, 0.05], [0.05, 0, 0.16])], [at(-0.05, 0.27, 0.2, [1, -0.8, 0.2]), 'hip', B([-0.06, -0.05, -0.05], [-0.08, -0.08, -0.05], [0.08, 0, -0.14])], ['hip', HAIR(-1), B([-0.08, 0.02, 0.05], [-0.1, 0.03, 0.03], [-0.05, 0, 0.12])]] },
  look_back: { t: 2.4, s: 0.5, turn: PI - 0.5, p: [['hip', REST, B([-0.03, 0.2, 0.05], [-0.04, 0.26, 0.04], [0, 0, 0])], ['hip', HAIR(-1), B([-0.04, 0.2, 0.05], [-0.05, 0.28, 0.04], [0, 0, 0.06])]] },
  nod: { t: 0.42, s: 0.4, p: [[REST, REST, B([-0.02, 0, 0], [-0.02, 0, 0], [0.16, 0, 0])], [REST, REST, B([-0.02, 0, 0], [-0.02, 0, 0], [-0.03, 0, 0])]] },
  shake_head: { t: 0.42, s: 0, p: [[REST, up(-1), B([-0.02, 0, 0], [-0.02, 0.05, 0], [0.04, 0.3, 0])], [REST, out(-1), B([-0.02, 0, 0], [-0.02, -0.05, 0], [0.04, -0.3, 0])]], look: 0.6 },
  applaud: { t: 0.2, s: 0.8, p: [[at(0.035, 0.18, 0.34, [1, -0.7, 0], [-0.2, 0, -0.5]), at(-0.035, 0.2, 0.34, [-1, -0.7, 0], [-0.2, 0, -0.5]), B([-0.02, 0, 0], [-0.02, 0, 0], [0, 0, 0.05])], [at(0.13, 0.17, 0.33, [1, -0.7, 0], [-0.2, 0, -0.4]), at(-0.13, 0.21, 0.33, [-1, -0.7, 0], [-0.2, 0, -0.4]), B([-0.02, 0, 0], [-0.02, 0, 0], [0, 0, 0.05])]] },
  camera: { t: 1.7, s: 0.1, look: 1, prop: ['camera', 'R'], legs: 'apart', p: [[hd(1, 0.05, -0.12, 0.25, [1, -0.8, 0], [-0.4, 0, 0]), hd(-1, 0.08, -0.06, 0.2, [-1, -0.7, 0], [0, 0, 0]), B([0.04, 0, 0], [0.06, 0, 0], [0.02, 0, 0.04])], [hd(1, 0.05, -0.12, 0.25, [1, -0.8, 0], [-0.4, 0, 0]), hd(-1, 0.08, -0.06, 0.2, [-1, -0.7, 0], [0, 0, 0]), B([0.12, 0.05, 0.05], [0.1, 0.05, 0.04], [0.02, 0, -0.08])]] },
  write: { t: 0.7, s: 0.2, look: 0.1, prop: ['pad', 'L'], p: [[at(0.04, 0.0, 0.32, [1, -0.5, 0], [-0.5, 0, -0.5]), at(-0.03, 0.08, 0.36, [-1, -0.6, 0], [0.2, 0, 0.2]), B([0.03, 0, 0], [0.04, 0, 0], [0.26, 0, 0])], [at(0.04, 0.0, 0.32, [1, -0.5, 0], [-0.5, 0, -0.5]), at(0.03, 0.07, 0.36, [-1, -0.6, 0], [0.2, 0, 0.2]), B([0.03, 0, 0], [0.04, 0, 0], [0.24, 0, 0.03])]] },
  dance: { t: 0.5, s: 0.8, clips: ['arms', 'rumba', 'snake'] },
  belly: { t: 2.8, s: 0.6, p: [[{ on: 'hips', a: [0.04, 0.19, 0.3], k: [1, 0, -0.2], h: [0.2, 0, 0.4] }, { on: 'hips', a: [-0.02, 0.05, 0.29], k: [-1, 0, -0.3], h: [0.3, 0, 0.3] }, B([-0.05, 0, 0], [-0.04, 0, 0], [0.16, 0, 0.08])], [{ on: 'hips', a: [0.04, 0.17, 0.3], k: [1, 0, -0.2], h: [0.2, 0, 0.4] }, { on: 'hips', a: [-0.12, 0.14, -0.16], k: [-1, 0, -0.6], h: [0.3, 0, 0.3] }, B([-0.08, 0, 0], [-0.06, 0, 0], [0, 0, 0.05])]] },
  baby: { t: 3, s: 0.6, look: 0.4, prop: ['baby', 'L'], p: [[at(-0.12, 0.02, 0.3, [1, -0.6, 0], [0, 0, 0.3]), at(0.08, -0.04, 0.33, [-1, -0.6, 0], [0, 0, 0.3]), B([-0.05, 0, 0.03], [-0.04, 0, 0.03], [0.22, 0.05, 0.08])], [at(-0.12, 0.04, 0.3, [1, -0.6, 0], [0, 0, 0.3]), at(0.08, -0.02, 0.33, [-1, -0.6, 0], [0, 0, 0.3]), B([-0.05, 0, -0.03], [-0.04, 0, -0.03], [0.2, 0.08, -0.04])]] },
  kneel_ring: { t: 3, s: 0.5, legs: 'knee', prop: ['ring', 'R'], p: [[at(0.05, 0.22, 0.42, [0.8, -1, 0], [-0.3, 0, 0]), at(-0.05, 0.22, 0.42, [-0.8, -1, 0], [-0.3, 0, 0]), B([-0.02, 0, 0], [-0.03, 0, 0], [-0.12, 0, 0])]] },
  hold_dress: { t: 2.2, s: 0.35, legs: 'tog', p: [[at(-0.11, 0.2, 0.22, [1, -0.7, 0.1], [0, 0, 0.3]), at(0.1, 0.12, 0.25, [-1, -0.6, 0.1], [0, 0, 0.3]), B([-0.05, 0.03, 0], [-0.06, 0.05, 0], [-0.04, 0, 0.08])], [at(-0.11, 0.21, 0.22, [1, -0.7, 0.1], [0, 0, 0.3]), at(0.1, 0.13, 0.25, [-1, -0.6, 0.1], [0, 0, 0.3]), B([-0.07, -0.04, 0], [-0.08, -0.06, 0], [-0.1, 0, -0.06])]] },
  // ---- dances: recorded ones (runway/dances.js). Whoever dances the same one in a scene dances it together.
  dance_club: { t: 0.5, s: 0.85, clips: ['snake', 'arms', 'booty', 'twerk'] }, dance_bar: { t: 0.52, s: 0.95, clips: ['rumba', 'booty', 'arms'] }, dance_stage: { t: 0.56, s: 0.6, clips: ['snake', 'belly', 'arms'] }, dance_show: { t: 0.72, s: 0.6, clips: ['belly', 'rumba', 'snake'] }, dance_pole: { t: 0.8, s: 0.5, clips: ['pole'] },
  dance_lambada: { t: 0.5, s: 0.8, clips: ['lambada', 'whirl'] }, dance_ballet: { t: 0.7, s: 0.4, clips: ['modern', 'pirouette', 'whirl'] }, dance_temple: { t: 0.6, s: 0.4, clips: ['temple', 'lotus'] }, dance_charleston: { t: 0.4, s: 1, clips: ['charleston'] },
  think_down: { t: 3, s: 0.05, look: 0, p: [[REST, REST, B([0.05, 0, 0], [0.06, 0, 0], [0.22, 0.12, 0.05])], [REST, at(-0.05, 0.24, 0.2, [-1, -0.8, 0.2]), B([0.05, 0, 0], [0.06, 0, 0], [0.2, -0.12, -0.05])]] },
};
// deep: the whole posture of HEEL_UP, on whatever is there; deep2: the same in a skirt, with her legs crossed
const SITTING = { sit_deep: 'deep', sit_deep2: 'deep2', sit: 'close', sit_cross: 'cross', sit_lean: 'back', sit_sad: 'sad' };
/** The four moves of every dance: name, what it looks like, and where it is in the recordings (dance, second). */
export const MOVES = {
  dance_club: [['Arms', 'shoulders and elbows', 'arms', 0.6], ['Snake', 'from head to heel', 'snake', 0.6], ['Step up', 'knees high', 'booty', 2.2], ['Get low', 'and stay there', 'twerk', 3.6]],
  dance_bar: [['Rumba', 'small steps', 'rumba', 0], ['Hips', 'side to side', 'belly', 6.6], ['Arms', 'mind the glasses', 'arms', 8.9], ['Step up', 'knees high', 'booty', 0.3]],
  dance_stage: [['Reach', 'to the back row', 'arms', 10.9], ['Snake', 'from head to heel', 'snake', 0.6], ['Whirl', 'all the way round', 'belly', 3.2], ['Get low', 'and stay there', 'twerk', 3.6]],
  dance_show: [['Arms up', 'slowly', 'belly', 0.8], ['Rumba', 'big hips', 'rumba', 0], ['Turn', 'make them wait', 'belly', 3.2], ['Hair', 'both hands', 'snake', 4.4]],
  dance_samba: [['Step up', 'knees first', 'booty', 0.3], ['Hips', 'both of them', 'rumba', 0], ['Get low', 'let go of your knees', 'twerk', 3.6], ['Whirl', 'feathers and all', 'belly', 3.2]],
  dance_belly: [['Arms up', 'slowly', 'belly', 0.8], ['Whirl', 'once round the room', 'belly', 3.2], ['Hips', 'side to side', 'belly', 6.6], ['Snake', 'from head to heel', 'snake', 0.6]],
  dance_low: [['Shake', 'knees apart', 'twerk', 0], ['Get low', 'and stay there', 'twerk', 3.6], ['Step up', 'knees high', 'booty', 2.2], ['Bounce', 'on the spot', 'booty', 0.3]],
  dance_lambada: [['Close', 'hold the air', 'lambada', 0], ['Side', 'and back again', 'lambada', 3], ['Turn', 'under your own arm', 'whirl', 2], ['Lean', 'further than is wise', 'lambada', 8]],
  dance_ballet: [['Prepare', 'arms first', 'pirouette', 0.3], ['Hold', 'on one leg', 'pirouette', 3], ['Reach', 'one long breath', 'modern', 0.6], ['Across', 'the whole floor', 'whirl', 6]],
  dance_temple: [['Sit into it', 'bent knees', 'temple', 0.3], ['Hands', 'every finger means it', 'temple', 5], ['Lift', 'one foot, no wobble', 'lotus', 1], ['Look', 'only the eyes move', 'lotus', 6.5]],
  dance_charleston: [['Kick', 'front', 'charleston', 0.2], ['Back', 'and swing the arms', 'charleston', 1], ['Kick', 'higher', 'charleston', 1.8], ['Knees', 'in, out, in', 'charleston', 2.4]],
  dance_pole: [['Down', 'one hand on the brass', 'pole', 0], ['Sway', 'low', 'pole', 1.4], ['Rise', 'not too fast', 'pole', 2.8], ['Lean back', 'trust the arm', 'pole', 3.9]],
};
/** Move k of a dance as a pose; mir = the other way round. */
export const moveOf = (style, k, mir = false) => { const [, , id, from, pace] = MOVES[style][k]; return danceTo(id, { from, ...(pace && { sp: pace }), ...(mir && { mir: 1 }) }); };
/** What the player may choose from. */
export const STYLES = { dance_pole: ['Pole', 'One hand on the brass'], dance_show: ['Slow and sure', 'Make them wait'], dance_belly: ['Belly dance', 'Arms up, once round the room'], dance_low: ['Low and loud', 'Twerk, and stay there'], dance_samba: ['Samba', 'Let go of your knees'], dance_club: ['Club steps', 'Shoulders and elbows'], dance_bar: ['Bar twist', 'Mind the glasses'], dance_stage: ['Stage dance', 'To the back row'], dance_lambada: ['Lambada', 'Closer than that'], dance_ballet: ['Ballet, more or less', 'One long breath'], dance_temple: ['Temple dance', 'Bent knees, clear hands'], dance_charleston: ['Charleston', 'Kicks, 1926'] };
export const isDance = (n) => n === 'dance' || !!MOVES[n];
const LEGS = { pop: { hr: [0.02, 0, 0.12], ...POP }, tog: { hr: [0.01, 0, 0.02], ...TOG }, rel: { hr: [0.02, 0, 0.06], ...REL }, x: { hr: [0.02, 0, 0.08], ...X }, apart: { hr: [0, 0, 0], ...APART(0.15) }, dance: { hr: [0.03, 0, 0], L: LEG(0.14, 0.02, { y: 0.3, k: [0.12, 0, 1] }), R: LEG(-0.14, 0, { y: -0.3, k: [-0.12, 0, 1] }) }, knee: { hr: [0.02, 0, 0], ...HALF }, man: { hr: [0, 0, 0.02], ...APART(0.13) }, man2: { hr: [0, 0, 0.05], L: LEG(0.09, 0, { y: 0.12 }), R: FREE(-0.17, 0.1, { k: [-0.12, 0, 1], y: -0.3 }) } };
const seat = (o) => ({ seat: 0.6, hip: [0, null, -0.18], hr: [0.03, 0, 0], ...o }), SEATS = { close: { f: seat(SLANT(-1)), m: seat(S2(0.17, 0.34)) }, cross: { f: seat(SX), m: seat({ L: LEG(0.1, 0.34, { k: [0.1, 0.6, 1] }), R: RAW(0.15, 0.62, 0.24, [-0.9, 0.4, 0.8], 0.2) }) }, back: { f: seat({ ...flipLegs(SX), hr: [-0.16, 0, 0], hip: [0, null, -0.1] }), m: seat({ ...S2(0.2, 0.4), hr: [-0.16, 0, 0], hip: [0, null, -0.1] }) }, sad: { f: seat({ ...S2(0.06, 0.28), hr: [0.16, 0, 0] }), m: seat({ ...S2(0.16, 0.3), hr: [0.22, 0, 0] }) } };
const { n: _n, prop: _p, aL: _a, aR: PROPPED, look: _l, ...DEEP } = HEEL_UP; SEATS.deep = { f: DEEP, m: SEATS.close.m }; SEATS.deep2 = { f: { ...SEATS.cross.f, hr: [-0.14, 0.02, 0] }, m: SEATS.close.m }; const BEHIND = { on: 'head', a: [0.1, -0.05, -0.09], k: [1, 0.35, 0.1], h: [0.2, 0, 0.6] }, LOLL = { sp: DEEP.sp, ch: DEEP.ch, nk: DEEP.nk, hd: DEEP.hd };
const TOP = { sit_sad: [[{ on: 'thighL', a: [0, -0.32, 0.12], k: [1, 0, -0.4], h: [0.2, 0, 0] }, { on: 'thighR', a: [0, -0.32, 0.12], k: [-1, 0, -0.4], h: [0.2, 0, 0] }, B([0.14, 0, 0], [0.12, 0, 0], [0.24, 0, 0.05])]], sit_lean: [[TH(1, -0.2), { on: 'side', a: [0.12, 0.02, -0.12], k: [-0.6, 0, -1], h: [-0.6, 0, 0] }, B([-0.02, 0, 0], [-0.02, 0, 0], [0.08, 0, 0.06])]] };
const cache = new Map();
/** The poses of a gesture for somebody: { sit: null | 'close' | 'cross' | 'back' | 'sad', high: bar stool, sex, big: her size makes the hands go further out }. */
export function poses(name, { sit = null, high = 0, sex = 'f' } = {}) {
  if (SITTING[name]) { sit = SITTING[name]; } const id = `${name}|${sit}|${high}|${sex}`; if (cache.has(id)) return cache.get(id);
  if (G[name]?.clips) { const g = G[name], l = g.clips.map((c) => danceTo(c)); l.t = g.t; l.smile = g.s; l.turn = 0; cache.set(id, l); return l; }
  const g = G[name] ?? G.idle, base = sit ? SEATS[sit][sex] : LEGS[sex === 'm' ? (g.legs === 'knee' || g.legs === 'dance' ? g.legs : g.legs === 'pop' ? 'man2' : 'man') : g.legs ?? 'rel'], top = TOP[name] ?? g.p;
  const list = top.map(([L, R, b, lg, tb], i) => {
    const arm = (a, s) => (a === REST || a === 'hip' && sit ? (sit ? TH(s, -0.18 - 0.05 * i) : HG(s)) : a === 'hip' ? HP(s) : a);
    const p = { n: `${name} ${i}`, clear: 1, ...(lg && !sit ? LEGS[lg] : base), ...b, look: g.look ?? 1, aL: arm(L, 1), aR: arm(R, -1) }; if (sit?.startsWith('deep') && sex === 'f') { if (sit === 'deep2' && SITTING[name]) Object.assign(p, LOLL); p.aL = BEHIND; if (R === REST || R === 'hip') p.aR = PROPPED; } if (b.hr && !sit) p.hr = b.hr; else if (base.hr) p.hr = base.hr; p.ls = `${sit ?? lg ?? g.legs ?? "rel"}|${sex}|${high}`; if (tb && !sit) p.tb = tb; if (!sit && g.turn) p.ry = g.turn;
    if (high) { p.seat = 0.86; p.L = { ...p.L, a: [p.L.a[0], p.L.raw ? p.L.a[1] + 0.26 : 0.26, p.L.a[2]] }; p.R = { ...p.R, a: [p.R.a[0], p.R.raw ? p.R.a[1] + 0.26 : (p.R.a[1] || 0) + 0.26, p.R.a[2]] }; } return p;
  }); list.t = g.t; list.smile = g.s; list.prop = g.prop; list.turn = g.turn ?? 0; cache.set(id, list); return list;
}
export const isSit = (n) => SITTING[n]; export const has = (n) => !!(G[n] || SITTING[n] || PAIRS[n]);

// ---------------------------------------------------------------------------------------------- two together
const byR = (r) => { for (const f of BOOK) { const p = f[2].find((q) => q.r === r); if (p) return p; } }, byN = (n) => { for (const f of BOOK) { const p = f[2].find((q) => q.n === n); if (p) return p; } };
const m = (legs, a, ry, aL, aR, o = {}) => ({ clear: 1, look: 0, ...legs, at: a, ry, aL, aR, ...o }), W = PI / 2, face = (x) => ({ hr: [0.03 + x * 0.4, 0, 0], sp: [x * 0.6, 0, 0], ch: [x * 0.6, 0, 0] });
// a hand that lies along the other one's back: the arm goes round, the wrist follows the body
const flat = (o, s, y, x = 0.13) => ({ of: o, on: 'chest', a: [-s * x, y, -0.155], k: [s, -0.55, 0.1], h: [0.1, -0.5, 1.15] }), waist = (o, s) => ({ of: o, on: 'hips', a: [-s * 0.13, 0.24, -0.11], k: [s, -0.4, 0], h: [0.1, -0.4, 1.0] }), shoulder = (o, s) => ({ of: o, on: 'chest', a: [-s * 0.15, 0.4, -0.02], k: [s, -0.6, 0], h: [0.35, 0, 0.35] });
// Shared footprints keep the couple in place as the lead guides the dance.
// Side targets follow the fitted hip width, including mirrored pairs.
function guidedDance(step) {
  const [lead, guest] = byN('Hug from behind').g;
  const side = (s, y, z, inset = 0) => ({
    of: 0, on: 'side', sd: s, a: [inset, y, z], k: [s, -.45, -.35], h: [.05, -.18, .32],
  });
  const guide = (s, y, z) => ({ on: 'side', a: [.035, y, z], k: [s, -.6, -.35], h: [.12, -.25, .6] });
  const [tilt, turn, left, right, handL, handR] = {
    invite: [.02, .12, guide(1,.14,.12), guide(-1,.14,.12), side(1,.12,.08,.055), side(-1,.12,.08,.055)],
    hip: [-.09, -.13, HP(1), { on: 'chest', a: [-.115,.395,.135], k: [-1,-.8,-.2] }, side(1,-.01,-.065,-.006), side(-1,.145,.045,-.04)],
    guide: [.065, .08, { on: 'chest', a: [.135,.39,.125], k: [1,-.65,-.1] }, guide(-1,.265,.04), side(1,.125,.025,-.03), side(-1,.235,.055,-.06)],
    close: [.025,.04,
      {on:'chest',a:[.12,.31,.225],k:[1,-.55,-.25],h:[.1,-.22,.52]},
      guide(-1,.12,.08),
      {of:0,on:'chest',a:[.12,.31,.19],k:[1,-.55,-.3],h:[.12,-.22,.48]},
      side(-1,.13,.07,-.04)],
    lower: [-.035,.055,
      {on:'hips',a:[.04,.012,.19],k:[1,-.6,-.25],h:[.08,-.3,.24]},
      guide(-1,.21,.07),
      {of:0,on:'hips',a:[.04,.012,.15],k:[1,-.65,-.25],h:[.08,-.3,.24]},
      side(-1,.14,.065,-.045)],
    part: [-.025, .22, guide(1,.035,.04), guide(-1,.055,.055), side(1,.11,-.15,.11), side(-1,.11,-.15,.11)],
  }[step];
  return { dance: true, s: .62, g: [
    { ...lead, at: [-.085,.21], ry: 0, look: 1, hr: [0,-turn*.45,tilt], sp: [0,turn*.55,-tilt*.6],
      ch: [-.035,turn,-tilt*.35], hd: [0,0,tilt*.6], aL: left, aR: right },
    { ...guest, at: [.195,-.185], ry: -.38, hr: [.04,0,-tilt*.55], hd: [.09,-.12,.08],
      aL: handL, aR: handR },
  ] };
}
export const PAIRS = {
  dance_invite: () => guidedDance('invite'),
  dance_hip: () => guidedDance('hip'),
  guide_close: () => guidedDance('close'),
  guide_lower: () => guidedDance('lower'),
  dance_guide: () => guidedDance('guide'),
  dance_part: () => guidedDance('part'),
  hug: () => ({ hug: [1, 1, 0.1], s: 0.6, g: [m({ ...face(0.09), ...TOG }, [-0.3, 0], W, waist(1, 1), flat(1, -1, 0.16), { hd: [0.04, 0.05, -0.16] }), m({ ...face(0.07), ...TOG }, [0.3, 0], -W, shoulder(0, 1), flat(0, -1, 0.24), { hd: [0.02, 0, -0.14] })] }),
  kiss: () => ({ hug: [1, 1, 0.12], s: 0.3, g: [m({ ...face(0.1), ...TOG }, [-0.31, 0], W, waist(1, 1), { of: 1, on: 'head', a: [0.11, -0.08, 0.06], k: [-0.8, -1, 0], h: [0.1, 0, 0.3] }, { nk: [0.1, 0, 0], hd: [0.12, 0.04, 0.2] }), m({ ...face(0.1), ...TOG }, [0.31, 0], -W, shoulder(0, 1), shoulder(0, -1), { nk: [0.06, 0, 0], hd: [0.02, -0.04, 0.2] })] }),
  cheek_kiss: () => byN('Kiss on the cheek'), hold_hands: () => byN('Hand in hand'), whisper: () => byN('Whisper'), link_arms: () => byR('o007'), selfie: () => byR('o016'), handshake: () => byR('o002'), high_five: () => byN('High five'), salsa: () => byN('Salsa for two'), slow_dance: () => byN('Slow dance'), dip: () => byR('d002'), carry: () => byR('d009'), side_hug: () => byR('o015'), fore: () => byN('Forehead to forehead'), behind: () => byN('Hug from behind'),
  toast: () => ({ s: 0.8, prop: ['glass', 'R', 'glass', 'L'], g: [m({ hr: [0.02, 0, 0.05], sp: [-0.03, 0, 0], ch: [-0.04, 0, 0], ...REL }, [-0.5, 0], 0.7, HP(1), at(0.02, 0.32, 0.48, [-1, -1, 0], [0, 0, 0]), { look: 0.6, hd: [0, 0, 0.06] }), m({ hr: [0.02, 0, -0.05], sp: [-0.03, 0, 0], ch: [-0.04, 0, 0], ...flipLegs(REL) }, [0.5, 0], -0.7, at(-0.02, 0.32, 0.48, [1, -1, 0], [0, 0, 0]), HP(-1), { look: 0.6, hd: [0, 0, -0.06] })] }),
  face_off: () => ({ s: 0, g: [m({ ...face(0.06), ...APART(0.13) }, [-0.42, 0], W, HP(1), at(-0.1, 0.3, 0.42, [-1, -0.6, 0], [-0.2, 0, 0]), { hd: [0.04, 0, 0] }), m({ ...face(0.02), ...APART(0.12) }, [0.42, 0], -W, XA(1), XA(-1), { hd: [-0.06, 0, 0.04] })] }),
  slap_air: () => ({ s: 0, g: [m({ hr: [0, 0, 0], sp: [-0.04, 0.3, 0], ch: [-0.04, 0.4, 0], ...APART(0.12) }, [-0.5, 0], W - 0.7, at(0.3, 0.2, 0.3, [1, -0.6, 0]), hd(-1, 0.3, 0.1, 0.35, [-1, -0.4, 0], [0, 0, 0]), { hd: [0, 0.3, 0] }), m({ hr: [-0.04, 0, 0], sp: [-0.06, 0, 0], ch: [-0.06, 0, 0], ...APART(0.1) }, [0.5, 0], -W, LIPS(1), at(-0.2, 0.05, 0.3, [-1, -0.6, 0]), { hd: [-0.1, 0, 0] })] }),
};
/** Movements written elsewhere (moves7.js) are learnt here, once, before the story starts. */
export function learn({ gestures = {}, pairs = {}, moves = {}, styles = {}, sits = {} }) { Object.assign(SITTING, sits); Object.assign(G, gestures); Object.assign(PAIRS, pairs); Object.assign(MOVES, moves); Object.assign(STYLES, styles); cache.clear(); }
export const gestureNames = () => [...new Set([...Object.keys(G), ...Object.keys(SITTING)])];
