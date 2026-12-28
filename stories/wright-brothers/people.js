import { addGroup } from '../../core/geometry.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { createTravel, createTravelMover, createWalkCycle, resetTravel, walkPose, wavePose } from '../../core/story-travel.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { BIKE } from './bicycle.js';
import { approach, lambert } from './props.js';

// The Wright family (Universal Humanoid, original designs; no likeness of any photograph), in
// the clothes of an American town in 1878.
//
// Pose channels, blended 0..1 by a scene through `travel` or by a tap reaction:
//   walk, carry (both hands hold something in front), lean (bend forward), reach (the left
//   hand held out), heart (left hand on the heart), wave (left hand), clap, think (right hand on
//   the chin), point (right arm out), cheer (arms up), sit (on a seat about .45 high),
//   gaze (head tipped back), hop (little jumps), pump (both hands down and up), work (bent over,
//   the right hand turning a wrench), ride (on a bicycle: `travel.pedal` is the angle of its pedals),
//   prone (flat on the ground, arms over the head), haul (leaning back on a rope in both hands). `travel.twist` -1..1 moves the hands of `carry` against each other
export const POSES = Object.freeze(['walk', 'carry', 'lean', 'reach', 'heart', 'wave', 'clap', 'think', 'point', 'cheer', 'sit', 'gaze', 'hop', 'pump', 'work', 'ride', 'prone', 'haul']);
/** The two angles that bring the end of a limb (lengths a, b) to (dy, dz) from its root; `bend` 1 a knee, -1 an elbow. */
function reachFor(dy, dz, a, b, bend) {
  const d = Math.min(a + b - .002, Math.max(.05, Math.hypot(dy, dz))), way = -Math.atan2(dz, -dy);
  return [way - bend * Math.acos((a * a + d * d - b * b) / (2 * a * d)), bend * (Math.PI - Math.acos(Math.max(-1, (a * a + b * b - d * d) / (2 * a * b))))];
}
const LIMBS = Object.freeze({ hip: .872, thigh: .389, shin: .388, spine: 1.049, shoulder: .322, arm: .285, forearm: .262, ankle: .11 }); // of a figure 1.82 tall
const REACTION = 2.4, SPEED = 2.4;
const css = color => `#${color.toString(16).padStart(6, '0')}`;

// `kind`: boy (shirt, braces, knee breeches and stockings), man (coat, waistcoat and bow tie),
// woman (long dress) or girl (short dress with a white pinafore and a bow in her hair).
export const LOOKS = Object.freeze({
  wilbur: { name: 'Wilbur', kind: 'boy', height: 1.9, headSize: 1.36, skin: '#f0c2a0', hair: '#5a3a24', hairStyle: 'short', eyes: '#4a6a8a', top: 0xf4ead4, bottom: 0x4a5a78, socks: 0x2e2c38, braces: 0x8a4a2e, tie: 0x3f6a9a, reactions: ['wave', 'cheer'] },
  orville: { name: 'Orville', kind: 'boy', height: 1.68, headSize: 1.46, skin: '#f4c8a6', hair: '#8a4f2a', hairStyle: 'side_parted', eyes: '#4a7a9a', top: 0xe8b04a, bottom: 0x6a4a34, socks: 0x7a2e2e, braces: 0x4a2e1e, tie: 0xc2463a, reactions: ['cheer', 'wave'] },
  father: { name: 'Father', kind: 'man', height: 2.32, headSize: 1.18, skin: '#eab695', hair: '#6a5a4e', hairStyle: 'side_parted', eyes: '#3a5a6a', beard: '#7a6a5e', top: 0x2f3444, bottom: 0x2a2c36, vest: 0x7a3a3e, tie: 0x1e1c24, reactions: ['wave', 'clap'] },
  mother: { name: 'Mother', kind: 'woman', height: 2.04, headSize: 1.18, skin: '#f2c4a4', hair: '#4e3222', hairStyle: 'bun', eyes: '#4a6a5a', top: 0x3f7a78, bottom: 0x2e5a5a, reactions: ['heart', 'clap'] },
  katharine: { name: 'Katharine', kind: 'girl', height: 1.6, headSize: 1.5, skin: '#f6ccac', hair: '#5e3a26', hairStyle: 'long', eyes: '#4a6a9a', top: 0xd8687a, bottom: 0x4a3a44, reactions: ['clap', 'wave'] },
  // Scene 2, about 1882: Orville eleven, Wilbur fifteen, Katharine eight, and their neighbours.
  maker: { name: 'Orville', kind: 'boy', height: 1.86, headSize: 1.36, skin: '#f4c8a6', hair: '#8a4f2a', hairStyle: 'side_parted', eyes: '#4a7a9a', top: 0xe8b04a, bottom: 0x6a4a34, socks: 0x7a2e2e, braces: 0x4a2e1e, tie: 0xc2463a, reactions: ['wave', 'hop'] },
  reader: { name: 'Wilbur', kind: 'boy', height: 2.1, headSize: 1.26, skin: '#f0c2a0', hair: '#5a3a24', hairStyle: 'short', eyes: '#4a6a8a', top: 0xf4ead4, bottom: 0x4a5a78, socks: 0x2e2c38, braces: 0x8a4a2e, tie: 0x3f6a9a, reactions: ['wave', 'gaze'] },
  sister: { name: 'Katharine', kind: 'girl', height: 1.66, headSize: 1.42, skin: '#f6ccac', hair: '#5e3a26', hairStyle: 'long', eyes: '#4a6a9a', top: 0xd8687a, bottom: 0x4a3a44, reactions: ['wave', 'hop'] },
  rose: { name: 'Rose', kind: 'girl', height: 1.7, headSize: 1.4, skin: '#8a5a3c', hair: '#241814', hairStyle: 'bun', eyes: '#3a2418', top: 0xe8a83a, bottom: 0x5a3a2a, reactions: ['hop', 'wave'] },
  sam: { name: 'Sam', kind: 'boy', height: 1.74, headSize: 1.4, skin: '#f2c8a8', hair: '#d8a050', hairStyle: 'short', eyes: '#4a80a0', top: 0x7ab0d0, bottom: 0x5a5a40, socks: 0x3a3a44, braces: 0x5a3a24, tie: 0x8a5a9a, hat: 0xe8c878, reactions: ['wave', 'hop'] },
  tom: { name: 'Tom', kind: 'boy', height: 1.7, headSize: 1.42, skin: '#c98e66', hair: '#2e1e18', hairStyle: 'short', eyes: '#3a2a1e', top: 0xd86a4a, bottom: 0x3f5a6a, socks: 0x4a3a34, braces: 0x3a2a20, tie: 0xe8c040, hat: 0x8a5a3a, reactions: ['hop', 'wave'] },
  neighbour: { name: 'Neighbour', kind: 'woman', height: 2.1, headSize: 1.16, skin: '#f0c0a0', hair: '#a86a3a', hairStyle: 'bun', eyes: '#4a7a5a', top: 0x7a6ab0, bottom: 0x5a4a8a, reactions: ['wave', 'clap'] },
  grandpa: { name: 'Grandfather', kind: 'man', height: 2.2, headSize: 1.16, skin: '#eab898', hair: '#e8e4dc', hairStyle: 'side_parted', eyes: '#4a6a8a', beard: '#efebe2', top: 0x5a6a4a, bottom: 0x4a4038, vest: 0xb88a4a, tie: 0x8a3a34, hat: 0x5a4636, reactions: ['wave', 'clap'] },
  // Scene 3, about 1896: the brothers grown up (from here on in every scene), and the people of Dayton.
  mechanic: { name: 'Orville', kind: 'worker', height: 2.26, headSize: 1.2, skin: '#f0c2a0', hair: '#7a4528', hairStyle: 'side_parted', mustache: '#7a4528', eyes: '#4a7a9a', top: 0xfaf4e6, bottom: 0x5a4a44, vest: 0x8a5a3a, tie: 0xb8403a, apron: 0xd8c49a, reactions: ['wave', 'cheer'] },
  builder: { name: 'Wilbur', kind: 'worker', height: 2.36, headSize: 1.18, skin: '#eebd9a', hair: '#4e3222', hairStyle: 'buzz_cut', eyes: '#4a6a8a', top: 0xf4f0ea, bottom: 0x3a4250, vest: 0x4a5a78, tie: 0x2f4a7a, apron: 0xb8a88a, reactions: ['wave', 'think'] },
  student: { name: 'Katharine', kind: 'woman', height: 2.06, headSize: 1.18, skin: '#f6ccac', hair: '#5e3a26', hairStyle: 'bun', eyes: '#4a6a9a', top: 0xd8687a, bottom: 0x8a3a4e, hat: 0xf0dca8, tie: 0x4a8ac8, reactions: ['wave', 'heart'] },
  postman: { name: 'Postman', kind: 'man', height: 2.18, headSize: 1.18, skin: '#8a5a3c', hair: '#241814', hairStyle: 'buzz_cut', mustache: '#241814', eyes: '#3a2418', top: 0x4a5a8a, bottom: 0x3a4468, vest: 0x5a6a9a, tie: 0x2a3050, cap: 0x3a4670, bag: 0x9a6238, reactions: ['wave', 'clap'] },
  girl: { name: 'Little girl', kind: 'girl', height: 1.56, headSize: 1.46, skin: '#f2c8a8', hair: '#d89a48', hairStyle: 'ponytail', eyes: '#4a80a0', top: 0x5aa0a0, bottom: 0x3a5a5a, reactions: ['hop', 'wave'] },
  newsboy: { name: 'Newspaper boy', kind: 'boy', height: 1.7, headSize: 1.42, skin: '#c98e66', hair: '#2e1e18', hairStyle: 'short', eyes: '#3a2a1e', top: 0xe8dcc0, bottom: 0x6a5a44, socks: 0x3a3a3a, braces: 0x3a2a20, tie: 0x5a8a5a, cap: 0x7a6a52, reactions: ['hop', 'gaze'] },
  lady: { name: 'Lady in town', kind: 'woman', height: 2.06, headSize: 1.16, skin: '#f0c0a0', hair: '#8a4a2a', hairStyle: 'bun', eyes: '#4a7a5a', top: 0x5a7ab8, bottom: 0x3a4a80, hat: 0xf4ecd8, tie: 0xb84a6a, reactions: ['wave', 'heart'] },
  gentleman: { name: 'Gentleman in town', kind: 'man', height: 2.22, headSize: 1.16, skin: '#e8b494', hair: '#8a8078', hairStyle: 'short', beard: '#a49a90', eyes: '#4a5a6a', top: 0x5a4a3a, bottom: 0x4a4440, vest: 0xb89a5a, tie: 0x2a2a30, hat: 0x2e2a2c, reactions: ['wave', 'clap'] },
  // Scene 4, summer 1899: Wilbur without his apron, boys of the neighbourhood and a farmer.
  inventor: { name: 'Wilbur', kind: 'worker', height: 2.36, headSize: 1.18, skin: '#eebd9a', hair: '#4e3222', hairStyle: 'buzz_cut', eyes: '#4a6a8a', top: 0xf4f0ea, bottom: 0x3a4250, vest: 0x4a5a78, tie: 0x2f4a7a, reactions: ['gaze', 'hop'] },
  ben: { name: 'Ben', kind: 'boy', height: 1.76, headSize: 1.4, skin: '#8a5a3c', hair: '#241814', hairStyle: 'buzz_cut', eyes: '#3a2418', top: 0xf0c050, bottom: 0x4a5a78, socks: 0x3a3a44, braces: 0x7a3a2a, tie: 0x3f7a6a, reactions: ['hop', 'wave'] },
  joe: { name: 'Joe', kind: 'boy', height: 1.62, headSize: 1.46, skin: '#f2c8a8', hair: '#b8683a', hairStyle: 'short', eyes: '#4a7a5a', top: 0x7ab0a0, bottom: 0x7a5a40, socks: 0x5a3a3a, braces: 0x3a2a20, tie: 0xd8604a, reactions: ['wave', 'hop'] },
  farmer: { name: 'Farmer', kind: 'worker', height: 2.24, headSize: 1.18, skin: '#d8a07a', hair: '#9a8a78', hairStyle: 'short', beard: '#b0a08c', eyes: '#4a5a4a', top: 0xb8583e, bottom: 0x4a628a, vest: 0x4a628a, apron: 0x4a628a, tie: 0xe8c060, hat: 0xe0bc6c, reactions: ['wave', 'clap'] },
  // Scene 5, October 1900: the brothers at the seaside (in shirt, tie and cap, as always), and the people of Kitty Hawk.
  camper: { name: 'Wilbur', kind: 'worker', height: 2.36, headSize: 1.18, skin: '#eebd9a', hair: '#4e3222', hairStyle: 'buzz_cut', eyes: '#4a6a8a', top: 0xf4f0ea, bottom: 0x3a4250, vest: 0x4a5a78, tie: 0x2f4a7a, cap: 0x4a5264, reactions: ['wave', 'gaze'] },
  mate: { name: 'Orville', kind: 'worker', height: 2.26, headSize: 1.2, skin: '#f0c2a0', hair: '#7a4528', hairStyle: 'side_parted', mustache: '#7a4528', eyes: '#4a7a9a', top: 0xfaf4e6, bottom: 0x5a4a44, vest: 0x8a5a3a, tie: 0xb8403a, cap: 0x8a6a4a, reactions: ['wave', 'gaze'] },
  tate: { name: 'Tom Tate', kind: 'boy', height: 1.62, headSize: 1.44, skin: '#eebb92', hair: '#d8a850', hairStyle: 'short', eyes: '#3f7fa0', top: 0xe88a4a, bottom: 0x4a628a, socks: 0x4a628a, braces: 0x5a3a24, tie: 0x3f8a7a, reactions: ['wave'] },
  bill: { name: 'Bill Tate', kind: 'man', height: 2.28, headSize: 1.16, skin: '#dca47e', hair: '#5a3a26', hairStyle: 'side_parted', mustache: '#5a3a26', eyes: '#4a6a7a', top: 0x4a6a7a, bottom: 0x4a4440, vest: 0xc89a5a, tie: 0x8a3a34, hat: 0x6a4a34, reactions: ['wave', 'clap'] },
  addie: { name: 'Addie Tate', kind: 'woman', height: 2.04, headSize: 1.18, skin: '#f0c0a0', hair: '#6a4026', hairStyle: 'bun', eyes: '#4a7a5a', top: 0x5a8a6a, bottom: 0x3a5a48, reactions: ['wave', 'heart'] },
  irene: { name: 'Irene', kind: 'girl', height: 1.54, headSize: 1.46, skin: '#f4caa8', hair: '#c88a44', hairStyle: 'long', eyes: '#3f7fa0', top: 0xe8a0a8, bottom: 0x7a4a3a, reactions: ['hop', 'wave'] },
  pauline: { name: 'Pauline', kind: 'girl', height: 1.44, headSize: 1.5, skin: '#f4caa8', hair: '#e0b060', hairStyle: 'ponytail', eyes: '#3f7fa0', top: 0x8ab0dc, bottom: 0x7a4a3a, reactions: ['wave', 'hop'] },
  surfman: { name: 'Lifeboat man', kind: 'man', height: 2.26, headSize: 1.16, skin: '#8a5a3c', hair: '#241814', hairStyle: 'buzz_cut', beard: '#3a2a22', eyes: '#3a2418', top: 0xf0c040, bottom: 0x3a4a68, vest: 0xf4f0e6, tie: 0x2f4a7a, cap: 0xf4f0e6, reactions: ['wave', 'clap'] },
  // Scene 6, autumn 1901, in the workroom: Orville, their mechanic Charlie Taylor, and Katharine, now a teacher.
  tester: { name: 'Orville', kind: 'worker', height: 2.26, headSize: 1.2, skin: '#f0c2a0', hair: '#7a4528', hairStyle: 'side_parted', mustache: '#7a4528', eyes: '#4a7a9a', top: 0xfaf4e6, bottom: 0x5a4a44, vest: 0x8a5a3a, tie: 0xb8403a, reactions: ['wave', 'hop'] },
  charlie: { name: 'Charlie Taylor', kind: 'worker', height: 2.2, headSize: 1.2, skin: '#e8b08a', hair: '#3a2a20', hairStyle: 'short', mustache: '#3a2a20', eyes: '#5a4a3a', top: 0x6a8ab0, bottom: 0x3a4458, vest: 0x5a4a3e, tie: 0xe0b04a, apron: 0x5a6a5a, cap: 0x5a4a3e, reactions: ['wave', 'clap'] },
  teacher: { name: 'Katharine', kind: 'woman', height: 2.06, headSize: 1.18, skin: '#f6ccac', hair: '#5e3a26', hairStyle: 'bun', eyes: '#4a6a9a', top: 0xd8687a, bottom: 0x8a3a4e, reactions: ['gaze', 'hop'] },
  // Scene 7, 17 December 1903: Orville in his suit, the three life-saving men, a buyer of timber and a boy.
  pilot: { name: 'Orville', kind: 'worker', height: 2.26, headSize: 1.2, skin: '#f0c2a0', hair: '#7a4528', hairStyle: 'side_parted', mustache: '#7a4528', eyes: '#4a7a9a', top: 0xf4f0ea, bottom: 0x2f3444, vest: 0x3a4464, tie: 0xb8403a, cap: 0x4a5264, reactions: ['wave', 'hop'] },
  daniels: { name: 'John Daniels', kind: 'man', height: 2.3, headSize: 1.16, skin: '#e8b08a', hair: '#4a3022', hairStyle: 'short', mustache: '#4a3022', eyes: '#4a6a7a', top: 0x2f4a6a, bottom: 0x2a3448, vest: 0xc8a860, tie: 0x1e2434, cap: 0x2f4a6a, reactions: ['wave', 'clap'] },
  adam: { name: 'Adam Etheridge', kind: 'man', height: 2.26, headSize: 1.16, skin: '#dca47e', hair: '#2e1e18', hairStyle: 'side_parted', beard: '#3a2a22', eyes: '#3a2a1e', top: 0x3a5a4a, bottom: 0x2e3a34, vest: 0x9a6a4a, tie: 0x8a3a34, hat: 0x4a3a30, reactions: ['clap', 'wave'] },
  will: { name: 'Will Dough', kind: 'man', height: 2.2, headSize: 1.18, skin: '#f0c0a0', hair: '#a8683a', hairStyle: 'short', eyes: '#4a7a5a', top: 0x7a3a3a, bottom: 0x3a3440, vest: 0x5a5a6a, tie: 0xe0b04a, cap: 0x6a5a44, reactions: ['wave', 'hop'] },
  brinkley: { name: 'W. C. Brinkley', kind: 'man', height: 2.24, headSize: 1.16, skin: '#e8b494', hair: '#8a8078', hairStyle: 'buzz_cut', mustache: '#8a8078', eyes: '#4a5a6a', top: 0x5a4a3a, bottom: 0x4a4440, vest: 0x8a7a50, tie: 0x2a2a30, hat: 0x6a4a34, reactions: ['wave', 'clap'] },
  // Scene 8, 1904, Huffman Prairie: Amos Root, who kept bees and wrote about the flight.
  root: { name: 'Amos Root', kind: 'man', height: 2.18, headSize: 1.18, skin: '#eab898', hair: '#d8d4cc', hairStyle: 'side_parted', beard: '#e8e4da', eyes: '#4a6a8a', top: 0x6a5a40, bottom: 0x4e4a40, vest: 0xd8a848, tie: 0x4a6a3a, hat: 0xc8a868, reactions: ['wave', 'clap'] },
  // Scene 10, 25 May 1910: Father, now 81, gets his only ride, beside Orville.
  elder: { name: 'Father', kind: 'man', height: 2.26, headSize: 1.2, skin: '#eab695', hair: '#e8e4dc', hairStyle: 'side_parted', eyes: '#3a5a6a', beard: '#f0ece4', top: 0x2f3444, bottom: 0x2a2c36, vest: 0x7a3a3e, tie: 0x1e1c24, cap: 0x4a4650, reactions: ['wave', 'gaze'] },
  // Scene 9, August 1908, the racecourse near Le Mans.
  baker: { name: 'Baker', kind: 'worker', height: 2.2, headSize: 1.2, skin: '#f0c0a0', hair: '#3a2a20', hairStyle: 'short', mustache: '#3a2a20', eyes: '#5a4a3a', top: 0xfaf6ea, bottom: 0x6a6a72, vest: 0xf4f0e6, tie: 0xc8463a, apron: 0xf8f4ea, hat: 0xfaf8f2, reactions: ['wave', 'clap'] },
  player: { name: 'Accordion player', kind: 'man', height: 2.2, headSize: 1.18, skin: '#e8b494', hair: '#241814', hairStyle: 'side_parted', mustache: '#241814', eyes: '#3a2418', top: 0x3a5a8a, bottom: 0x4a4440, vest: 0xf0dca8, tie: 0xc8463a, cap: 0x2a2a34, reactions: ['wave', 'hop'] },
  johnny: { name: 'Johnny Moore', kind: 'boy', height: 1.7, headSize: 1.42, skin: '#f2c8a8', hair: '#d8a050', hairStyle: 'short', eyes: '#4a80a0', top: 0x5a8a5a, bottom: 0x5a4a3a, socks: 0x3a3a44, braces: 0x5a3a24, tie: 0xc8483a, cap: 0x8a5a3a, reactions: ['hop', 'wave'] },
});

export function createPerson(THREE, parent, kit, who, { x = 0, z = 0, yaw = 0, id = who, sitting = false, lying = false, sound = () => {} } = {}) {
  const look = LOOKS[who];
  if (!look) throw new TypeError(`Unknown person in The Wright Brothers: ${who}`);
  const { kind, height, headSize } = look, k = height / 1.82, s = k * headSize, male = ['boy', 'man', 'worker'].includes(kind);
  const rig = createHumanoidCharacter({
    version: 1, id: who, body: { height, preset: male ? 'normal' : 'female', headSize },
    face: { preset: 'round', expression: 'smile', noseShape: 'button', eyeSize: 1.2, eyeColor: look.eyes, ...(look.beard || look.mustache ? { facialHair: look.beard ? 'beard' : 'mustache', facialHairColor: look.beard ?? look.mustache } : {}) },
    skin: { color: look.skin }, hair: { style: look.hairStyle, color: look.hair },
    clothing: { top: { style: 'long_sleeve_shirt', color: css(look.top) }, bottom: { style: 'trousers', color: css(look.socks ?? look.bottom) }, footwear: { style: kind === 'boy' ? 'boots' : 'shoes', color: '#3a2820' } },
  });
  const object = addGroup(THREE, parent, look.name, x, 0, z, yaw), body = addGroup(THREE, object, `${look.name} body`);
  body.add(rig.root);
  const joint = name => rig.joints.get(name), { mesh, round, matte } = kit, cloth = tint => lambert(THREE, tint, { side: THREE.DoubleSide }), linen = matte(0xfdf6e8);
  const chest = joint('chest'), hips = joint('hips');
  const tube = (tint, top, bottom, length, y, parentGroup, depth = .88) => mesh(new THREE.CylinderGeometry(top * k, bottom * k, length * k, 16, 1, true), cloth(tint), 0, y * k, 0, 1, 1, depth, parentGroup);
  if (male) { // a white collar and a bow tie
    for (const side of [-1, 1]) { mesh(kit.box, linen, side * .055 * k, .185 * k, .115 * k, .1 * k, .06 * k, .03 * k, chest).rotation.z = side * .35; mesh(round, matte(look.tie), side * .045 * k, .15 * k, .14 * k, .046 * k, .032 * k, .018 * k, chest).rotation.z = side * .25; }
    mesh(round, matte(look.tie), 0, .15 * k, .148 * k, .018 * k, .02 * k, .018 * k, chest);
  }
  if (kind === 'boy') { // braces, and breeches to the knee over long stockings
    for (const side of [-1, 1]) { mesh(kit.box, matte(look.braces), side * .078 * k, .02 * k, .132 * k, .028 * k, .3 * k, .014 * k, chest); mesh(round, matte(0xe0b84a), side * .078 * k, -.11 * k, .142 * k, .016 * k, .016 * k, .01 * k, chest); }
    tube(look.bottom, .17, .178, .14, .02, hips);
    for (const side of ['left', 'right']) { tube(look.bottom, .098, .1, .36, -.19, joint(`${side}Hip`), 1); mesh(new THREE.TorusGeometry(.094 * k, .014 * k, 5, 14).rotateX(Math.PI / 2), matte(look.bottom), 0, -.37 * k, 0, 1, 1, 1, joint(`${side}Hip`)); }
  } else if (kind === 'worker') { // a waistcoat, sleeve bands and a long canvas apron
    tube(look.vest, .163, .176, .34, -.02, chest); for (const side of ['left', 'right']) mesh(new THREE.TorusGeometry(.068 * k, .014 * k, 5, 12).rotateX(Math.PI / 2), matte(look.tie), 0, -.2 * k, 0, 1, 1, 1, joint(`${side}Shoulder`));
    if (look.apron) mesh(new THREE.CylinderGeometry(.19 * k, .215 * k, .52 * k, 12, 1, true, -.85, 1.7), cloth(look.apron), 0, -.16 * k, .012 * k, 1, 1, .92, hips); if (look.apron) mesh(kit.box, matte(look.apron), 0, .0, .158 * k, .2 * k, .22 * k, .014 * k, chest); mesh(kit.box, matte(look.vest), 0, -.12 * k, .205 * k, .16 * k, .1 * k, .012 * k, hips);
  } else if (kind === 'man') { // a long open coat over a waistcoat with a watch chain
    tube(look.vest, .163, .172, .34, -.02, chest);
    mesh(new THREE.CylinderGeometry(.176 * k, .25 * k, .62 * k, 16, 1, true, .5, Math.PI * 2 - 1), cloth(look.top), 0, -.14 * k, -.005 * k, 1, 1, .86, chest);
    for (let i = 0; i < 4; i++) mesh(round, matte(0xe0b84a), 0, (.07 - i * .07) * k, .148 * k, .014 * k, .014 * k, .01 * k, chest);
    for (let i = 0; i < 6; i++) mesh(round, matte(0xe0b84a), (.02 + i * .016) * k, (-.06 - .03 * Math.sin(i / 5 * Math.PI)) * k, .152 * k, .008 * k, .008 * k, .006 * k, chest);
  } else {
    const girl = kind === 'girl', skirt = addGroup(THREE, hips, 'Skirt', 0, .06 * k, 0), long = girl ? .46 : .78, wide = girl ? .33 : .37;
    if (sitting) { // seated, the skirt falls over the lap and the knees
      tube(look.top, .175, .3, .2, -.1, skirt);
      const lap = addGroup(THREE, skirt, 'Lap', 0, -.1 * k, 0); lap.rotation.x = -Math.PI / 2 - .06; tube(look.top, .27, .23, .45, -.225, lap);
      const fall = addGroup(THREE, skirt, 'Skirt fall', 0, -.09 * k, .41 * k), drop = girl ? .22 : .4; tube(look.top, .22, .28, drop, -drop / 2, fall);
      mesh(new THREE.TorusGeometry(.275 * k, .022 * k, 5, 20).rotateX(Math.PI / 2), girl ? linen : matte(look.bottom), 0, -drop * k, 0, 1, 1, .88, fall);
      if (girl) { const white = addGroup(THREE, skirt, 'Pinafore', 0, -.1 * k, 0); white.rotation.x = -Math.PI / 2 - .06; mesh(new THREE.CylinderGeometry(.282 * k, .242 * k, .4 * k, 12, 1, true, -.9 + Math.PI, 1.8), cloth(0xfdf6e8), 0, -.2 * k, 0, 1, 1, .9, white); }
    } else {
      tube(look.top, .175, wide, long, -long / 2, skirt); mesh(new THREE.TorusGeometry(wide * k, .024 * k, 5, 22).rotateX(Math.PI / 2), girl ? linen : matte(look.bottom), 0, -long * k, 0, 1, 1, .88, skirt);
    }
    // A ruffled collar; a brooch for her, a white bib and a big bow for the little one.
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; mesh(round, linen, Math.sin(a) * .085 * k, .195 * k, Math.cos(a) * .08 * k, .032 * k, .024 * k, .03 * k, chest); }
    if (girl) {
      mesh(kit.box, linen, 0, .03 * k, .122 * k, .19 * k, .22 * k, .025 * k, chest);
      for (const side of [-1, 1]) mesh(round, matte(0x4a8ac8), side * .07 * s, .235 * s, -.02 * s, .07 * s, .045 * s, .03 * s, joint('head')).rotation.z = side * .4;
      mesh(round, matte(0x3a6aa8), 0, .235 * s, -.01 * s, .025 * s, .03 * s, .03 * s, joint('head'));
    } else { mesh(round, matte(0xe0b84a), 0, .16 * k, .13 * k, .026 * k, .03 * k, .016 * k, chest); for (let i = 0; i < 5; i++) mesh(round, matte(look.bottom), 0, (.1 - i * .055) * k, .136 * k, .013 * k, .013 * k, .01 * k, chest); }
  }
  if (look.hat) { // a round straw or felt hat with a band
    const hat = addGroup(THREE, joint('head'), 'Hat', 0, .22 * s, -.01 * s); mesh(new THREE.CylinderGeometry(.215 * s, .215 * s, .02 * s, 18), matte(look.hat), 0, 0, 0, 1, 1, 1, hat); mesh(new THREE.CylinderGeometry(.105 * s, .13 * s, .11 * s, 14), matte(look.hat), 0, .06 * s, 0, 1, 1, 1, hat); mesh(new THREE.CylinderGeometry(.128 * s, .134 * s, .03 * s, 14), matte(look.tie), 0, .025 * s, 0, 1, 1, 1, hat);
  }
  if (look.cap) { // a soft cap with a peak
    const cap = addGroup(THREE, joint('head'), 'Cap', 0, .19 * s, -.015 * s); mesh(round, matte(look.cap), 0, .03 * s, 0, .148 * s, .075 * s, .15 * s, cap); mesh(new THREE.CylinderGeometry(.13 * s, .135 * s, .035 * s, 14), matte(look.cap), 0, 0, 0, 1, 1, 1, cap); mesh(round, matte(look.tie), 0, 0, .14 * s, .1 * s, .012 * s, .075 * s, cap); mesh(round, matte(0xe0b84a), 0, .02 * s, .135 * s, .02 * s, .02 * s, .01 * s, cap);
  }
  if (look.bag) { // a letter bag on a strap across the chest
    const strap = mesh(new THREE.TorusGeometry(.215 * k, .016 * k, 5, 22), matte(look.bag), 0, -.02 * k, 0, 1, 1.25, .8, chest); strap.rotation.set(0, Math.PI / 2, 0); strap.rotation.order = 'YXZ'; mesh(kit.box, matte(look.bag), -.21 * k, -.34 * k, .03 * k, .09 * k, .2 * k, .26 * k, chest); mesh(kit.box, matte(0xfaf4e4), -.21 * k, -.23 * k, .03 * k, .05 * k, .08 * k, .2 * k, chest);
  }
  const turn = createRigRotator(rig), face = createNpcFace(rig, { initialPhase: x * 1.7 + z });
  const travel = createTravel({ x, z, yaw }, [...POSES, 'pedal', 'twist']), mover = createTravelMover(object, { x, z, yaw }), gait = createWalkCycle({ rate: 7 });
  const hit = createHitBox(THREE, object, { radius: height * .32, y: height * (sitting ? .45 : .55), name: `${look.name} hit area` });
  if (lying) hit.position.set(0, .2 * k, height * .5);
  const wanted = Object.fromEntries(POSES.map(name => [name, 0])), shown = { ...wanted };
  const tap = createTapReaction({ duration: REACTION, variations: look.reactions.length,
    apply(t, v) { for (const name of POSES) wanted[name] = name === look.reactions[v] ? hold(t * REACTION, [.05, 1.6], .7) : 0; },
    rest() { for (const name of POSES) wanted[name] = 0; } });
  let time = x + z, swing = 0;
  body.rotation.order = 'YXZ';

  const person = {
    id, pumping: 0, name: look.name, object, body, rig, joint, hit, travel, height,
    get busy() { return tap.active || POSES.some(name => shown[name] > .03); },
    onTap() { tap.trigger(); sound('hello'); },
    update(dt) {
      const step = dt > 0 ? dt : 0;
      time += step; swing += step * 6;
      tap.update(step);
      for (const name of POSES) shown[name] = approach(shown[name], wanted[name], SPEED * step);
      const p = name => Math.max(travel[name], shown[name]), { sin, min } = Math;
      const think = p('think'), point = p('point'), cheer = p('cheer');
      const walk = travel.walk, carry = p('carry'), lean = p('lean'), reach = p('reach'), heart = p('heart'), wave = p('wave'), clap = p('clap'), sit = sitting ? 1 : p('sit');
      rig.reset(); mover.update(travel);
      body.position.y = walkPose(turn, gait.update(step, walk), walk, { hip: .42, knee: .4, armFree: 0 }) + .008 * sin(time * 2.1) - .389 * k * sit + .2 * p('hop') * Math.abs(sin(swing * .9));
      for (const side of ['left', 'right']) { turn(`${side}Hip`, -1.45 * sit); turn(`${side}Knee`, 1.45 * sit); }
      const ride = travel.ride, pump = p('pump'), work = p('work'), free = 1 - min(1, carry + clap + cheer + ride + p('haul'));
      turn('leftShoulder', .25 * sin(gait.phase) * walk * free, 0, .1); turn('rightShoulder', -.25 * sin(gait.phase) * walk * free, 0, -.1);
      turn('chest', .02 * sin(time * 2.1) + .3 * lean); turn('head', .03 * sin(time * 1.3) + .2 * lean + .14 * sit, .08 * sin(time * .7), .05 * sin(time * .9) + .14 * heart);
      // Seated, her hands rest on her lap until a pose moves them.
      const rest = sit * (1 - min(1, reach + heart + wave + clap + think + point + cheer + carry));
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        turn(`${side}Shoulder`, -.35 * rest, 0, -.12 * sign * rest); turn(`${side}Elbow`, -.95 * rest);
        turn(`${side}Shoulder`, -.45 * carry - 1.05 * clap, -.32 * sign * carry, .2 * sign * clap - .08 * sign * carry); turn(`${side}Elbow`, -1.3 * carry - .85 * clap - .32 * sign * travel.twist * carry);
      }
      turn('head', -.42 * p('gaze')); turn('chest', -.06 * p('gaze'));
      // Pumping a tyre, and turning a wrench: `pumping` lets a pump follow the hands.
      person.pumping = swing * .75; const push = sin(person.pumping);
      turn('spine', (.42 - .14 * push) * pump + .5 * work); turn('head', .1 * pump + .15 * work);
      for (const [side, sign] of [['left', 1], ['right', -1]]) { turn(`${side}Shoulder`, (-.72 - .2 * push) * pump, -.3 * sign * pump); turn(`${side}Elbow`, (-.55 - .25 * push) * pump); }
      turn('rightShoulder', -.85 * work, 0, .1 * work); turn('rightElbow', (-.7 + .3 * sin(swing * .8)) * work); turn('leftShoulder', -.75 * work, 0, -.05 * work); turn('leftElbow', -.5 * work);
      body.position.z = 0;
      const prone = lying ? 1 : p('prone'), haul = p('haul'), tug = haul * (1 + .16 * sin(swing * .5)); body.rotation.x = 1.5 * prone - .2 * tug; turn('head', .12 * haul);
      for (const [side, sign] of [['left', 1], ['right', -1]]) { turn(`${side}Shoulder`, -1.25 * tug, -.3 * sign * haul); turn(`${side}Elbow`, -.5 * haul); turn(`${side}Hip`, (sign > 0 ? -.42 : .12) * haul); turn(`${side}Knee`, (sign > 0 ? .3 : .12) * haul); } body.position.y += .13 * k * prone; turn('head', -.45 * prone);
      for (const [side, sign] of [['left', 1], ['right', -1]]) { turn(`${side}Shoulder`, -2.3 * prone, 0, .35 * sign * prone); turn(`${side}Elbow`, -.9 * prone); turn(`${side}Knee`, (sign > 0 ? .5 : .15) * prone); }
      if (ride > 0) { // on the saddle, feet on the pedals and hands on the grips
        const M = LIMBS, lean = .3, hipY = BIKE.saddle[0] + .07, [cy, cz] = BIKE.crank, [gy, gz] = BIKE.grip, saddleZ = BIKE.saddle[1];
        body.position.y += (hipY - M.hip * k) * ride; body.position.z = saddleZ * ride;
        for (const [side, sign] of [['left', 1], ['right', -1]]) {
          const foot = travel.pedal, py = cy + sign * BIKE.pedal * Math.cos(foot) + M.ankle * k, pz = cz + sign * BIKE.pedal * sin(foot), [hip, knee] = reachFor(py - hipY, pz - saddleZ - .04, M.thigh * k, M.shin * k, 1);
          turn(`${side}Hip`, hip * ride); turn(`${side}Knee`, knee * ride); turn(`${side}Ankle`, -(hip + knee) * ride);
          const sy = hipY + (M.spine - M.hip + M.shoulder * Math.cos(lean)) * k, sz = saddleZ + M.shoulder * sin(lean) * k, [arm, elbow] = reachFor(gy + .03 - sy, gz - sz, M.arm * k, M.forearm * k, -1);
          turn(`${side}Shoulder`, (arm - lean) * ride); turn(`${side}Elbow`, elbow * ride);
        }
        turn('spine', lean * ride); turn('head', -.2 * ride);
      }
      wavePose(turn, wave, swing, { side: 'left' });
      turn('rightShoulder', -.55 * think - 1.35 * point, -.25 * think, .12 * think - .25 * point); turn('rightElbow', -2.15 * think - .1 * point); turn('head', .12 * think, 0, -.16 * think);
      for (const [side, sign] of [['left', 1], ['right', -1]]) { turn(`${side}Shoulder`, -.3 * cheer, 0, sign * (2.3 + .2 * sin(swing * 1.2)) * cheer); turn(`${side}Elbow`, -.35 * cheer); }
      turn('leftShoulder', -.95 * reach, 0, .1 * reach); turn('leftElbow', -.4 * reach);
      turn('leftShoulder', -.2 * heart, -.6 * heart, -.15 * heart); turn('leftElbow', -1.8 * heart);
      const beat = .12 * clap * sin(swing * 1.2); turn('leftShoulder', 0, 0, -beat); turn('rightShoulder', 0, 0, beat);
      face.update(step, { expression: 'smile', talking: false });
    },
    reset() {
      tap.reset(); resetTravel(travel); mover.reset(); gait.reset(); face.reset();
      for (const name of POSES) shown[name] = wanted[name] = 0;
      time = x + z; swing = 0;
      person.update(0);
    },
  };
  person.update(0);
  return person;
}
