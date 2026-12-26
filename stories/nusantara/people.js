import { addGroup } from '../../core/geometry.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { createTravel, createTravelMover, createWalkCycle, resetTravel, walkPose, wavePose } from '../../core/story-travel.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { modelAngklung, swingTubes } from './angklung.js';
import { approach, lambert } from './props.js';

// Nara, Bimo and the people they meet (Universal Humanoid, original designs).
//
// Pose channels, blended 0..1 by a scene through `travel` or by a tap reaction:
//   walk, wave (left hand), clap, cheer (arms up), hop (little jumps), gaze (head tipped back),
//   gasp (both hands to the cheeks), carry (both hands in front), shake (they swing from side
//   to side, with an angklung in them), point (right arm out), sit (on a seat about .45 high),
//   kneel (sitting on the heels), bend (leaning forward to sniff), wide (both arms spread),
//   pinch (a hand on the nose, the other fanning), drum (beating a big drum in front),
//   ride (astride a saddle).
// `sarong: color` gives a person a sarong round the shoulders against the cold (`person.sarong`).
//   For the Saman dance (saman.js), on top of kneel: `rise` 0..1 (up on the knees), the hands on the
//   thighs (`pat`), crossed on the chest (`breast`) or together (`meet`), `sway` and `nod` -1..1.
//   `travel.rush` 0..1 makes the steps of `walk` quicker.
export const POSES = Object.freeze(['walk', 'wave', 'clap', 'cheer', 'hop', 'gaze', 'gasp', 'carry', 'shake', 'point', 'sit', 'kneel', 'bend', 'wide', 'pinch', 'drum', 'ride']);
const SAMAN = ['rise', 'pat', 'breast', 'meet', 'sway', 'nod'];
// The arms of the Saman dance: shoulder forward, turned in, tilted in, and the bend of the elbow.
const PINCH = Object.freeze([1.96, 1.3, -.2, 1.06]); // the right hand just at the nose
const ARMS = Object.freeze({ pat: [.23, .56, .06, 1.36], breast: [.78, .65, .41, 2], meet: [1.24, .7, .31, 1.14] });
const REACTION = 2.4, SPEED = 2.4;
const css = color => `#${color.toString(16).padStart(6, '0')}`;

// `kind`: child (T-shirt with shorts, or a skirt), pangsi (the loose dark suit of West Java,
// with a sash and an iket, a folded headcloth), kebaya (with a long batik skirt), farmer
// (rolled shirt and a wide bamboo hat) or saman (black, embroidered with Gayo diamonds, with
// a headband); any other kind is a plain shirt with trousers. `scarf` is a headscarf, `shawl` a black shawl with the same embroidery.
export const LOOKS = Object.freeze({
  nara: { name: 'Nara', kind: 'child', height: 1.92, headSize: 1.42, skin: '#c98d62', hair: '#2a1a16', hairStyle: 'short', pigtails: 0xf2c03a, eyes: '#3a2418', top: 0xf4793b, stripe: 0xfff0d8, skirt: 0x2a9a9a, bottom: 0x2a7a82, bag: 0xf2c03a, reactions: ['wave', 'cheer'] },
  bimo: { name: 'Bimo', kind: 'child', height: 1.52, headSize: 1.58, skin: '#d09a70', hair: '#241612', hairStyle: 'short', eyes: '#3a2418', top: 0x5ab850, stripe: 0xfaf4c8, bottom: 0x3a5aa0, cap: 0xd8403a, reactions: ['hop', 'wave'] },
  asep: { name: 'Asep', kind: 'pangsi', height: 1.8, headSize: 1.4, skin: '#b87a50', hair: '#201410', hairStyle: 'short', eyes: '#2e1c14', top: 0x35343f, bottom: 0x35343f, sash: 0xc8443a, iket: 0x8a4a2a, reactions: ['shake'] },
  euis: { name: 'Euis', kind: 'kebaya', height: 1.74, headSize: 1.42, skin: '#cc9066', hair: '#241612', hairStyle: 'bun', eyes: '#33201a', top: 0xf08aa8, batik: 0x7a4a2c, sash: 0xf2c84a, flower: 0xffffff, reactions: ['shake'] },
  ujang: { name: 'Ujang', kind: 'pangsi', height: 1.7, headSize: 1.44, skin: '#a86a44', hair: '#1c120e', hairStyle: 'buzz_cut', eyes: '#2e1c14', top: 0x3a3a48, bottom: 0x3a3a48, sash: 0xe8a83a, iket: 0x3f5a8a, reactions: ['shake'] },
  neng: { name: 'Neng', kind: 'kebaya', height: 1.68, headSize: 1.44, skin: '#d29a70', hair: '#2a1a16', hairStyle: 'bun', eyes: '#33201a', top: 0x6ac0b0, batik: 0x5a3a5a, sash: 0xe87a4a, flower: 0xffd84a, reactions: ['shake'] },
  dadang: { name: 'Dadang', kind: 'pangsi', height: 1.82, headSize: 1.38, skin: '#c08458', hair: '#201410', hairStyle: 'side_parted', eyes: '#2e1c14', top: 0x33323c, bottom: 0x33323c, sash: 0x4aa06a, iket: 0x6a2e3a, reactions: ['shake'] },
  teacher: { name: 'Angklung teacher', kind: 'kebaya', height: 2.2, headSize: 1.16, skin: '#c48a60', hair: '#241612', hairStyle: 'bun', eyes: '#33201a', top: 0x8a6ac8, batik: 0x6a4028, sash: 0xf2d06a, flower: 0xf8a0b8, reactions: ['clap', 'wave'] },
  grandma: { name: 'Grandma', kind: 'kebaya', height: 2.04, headSize: 1.18, skin: '#b87e58', hair: '#d8d2cc', hairStyle: 'bun', eyes: '#3a2a24', top: 0x7ab06a, batik: 0x8a5a34, sash: 0xe8d8a8, reactions: ['wave', 'clap'] },
  farmer: { name: 'Farmer', kind: 'farmer', height: 2.2, headSize: 1.18, skin: '#a06a44', hair: '#241612', hairStyle: 'short', eyes: '#2e1c14', top: 0x4a7ac0, bottom: 0x5a4a40, reactions: ['wave', 'cheer'] },
  wulan: { name: 'Wulan', kind: 'child', height: 1.66, headSize: 1.46, skin: '#d6a078', hair: '#33201a', hairStyle: 'ponytail', eyes: '#3a2418', top: 0xf4d04a, stripe: 0xffffff, skirt: 0xd85a7a, bottom: 0xd85a7a, reactions: ['clap', 'hop'] },
  // Scene 2, the highlands of Gayo in Aceh: a dancer (LOOKS.dancer is varied for each in the row) and the people of the village.
  dancer: { name: 'Saman dancer', kind: 'saman', height: 2.28, headSize: 1.2, skin: '#b87a50', hair: '#201410', hairStyle: 'short', eyes: '#2e1c14', top: 0x2a262e, bottom: 0x2a262e, sash: 0xd8302e, reactions: ['clap'] },
  aunt: { name: 'Coffee aunt', kind: 'kebaya', height: 2.12, headSize: 1.16, skin: '#c48a60', hair: '#241612', hairStyle: 'short', eyes: '#33201a', top: 0xd86a4a, batik: 0x4a3a5a, sash: 0xf2d06a, scarf: 0xf6e0b0, shawl: true, reactions: ['wave', 'clap'] },
  mother: { name: 'Village mother', kind: 'kebaya', height: 2.1, headSize: 1.16, skin: '#cc9066', hair: '#241612', hairStyle: 'short', eyes: '#33201a', top: 0x4a9a9a, batik: 0x6a3a3a, sash: 0xf0a0b0, scarf: 0x8ac8c0, shawl: true, reactions: ['clap', 'wave'] },
  picker: { name: 'Coffee picker', kind: 'farmer', height: 2.2, headSize: 1.18, skin: '#b07850', hair: '#241612', hairStyle: 'short', eyes: '#2e1c14', top: 0xe8a83a, bottom: 0x4a5a6a, reactions: ['wave', 'cheer'] },
  grandpa: { name: 'Grandpa', kind: 'pangsi', height: 2.12, headSize: 1.18, skin: '#a8704a', hair: '#e0dad2', hairStyle: 'short', eyes: '#3a2a24', top: 0x6a5a4a, bottom: 0x4a4440, sash: 0xf2c03a, iket: 0x2a262e, reactions: ['clap', 'wave'] },
  aman: { name: 'Aman', kind: 'child', height: 1.7, headSize: 1.44, skin: '#b87a50', hair: '#1c120e', hairStyle: 'buzz_cut', eyes: '#2e1c14', top: 0xd8503e, stripe: 0xf2c03a, bottom: 0x3a4a6a, reactions: ['cheer', 'hop'] },
  sari: { name: 'Sari', kind: 'child', height: 1.62, headSize: 1.46, skin: '#d29a70', hair: '#2a1a16', hairStyle: 'long', eyes: '#33201a', top: 0x9a7ad0, stripe: 0xfff0d8, skirt: 0xf2a03a, bottom: 0x7a5ab0, reactions: ['clap', 'hop'] },
  // Scene 3, the rainforest of Bengkulu: a forest guide, a scientist, two dol drummers and children.
  guide: { name: 'Forest guide', kind: 'farmer', height: 2.26, headSize: 1.16, skin: '#a86a44', hair: '#201410', hairStyle: 'short', eyes: '#2e1c14', top: 0x6a8a3a, bottom: 0x6a5238, bag: 0xc87a34, reactions: ['wave', 'point'] },
  scientist: { name: 'Flower scientist', kind: 'ranger', height: 2.14, headSize: 1.16, skin: '#cc9066', hair: '#241612', hairStyle: 'short', eyes: '#33201a', top: 0xf2dca8, bottom: 0x4a6a8a, scarf: 0x7a5ac0, bag: 0x4aa06a, reactions: ['point', 'clap'] },
  rafi: { name: 'Drummer Rafi', kind: 'ranger', height: 2.2, headSize: 1.2, skin: '#b0764c', hair: '#1c120e', hairStyle: 'buzz_cut', eyes: '#2e1c14', top: 0xd8402e, bottom: 0x35343f, iket: 0xf2c03a, reactions: ['drum'] },
  yoga: { name: 'Drummer Yoga', kind: 'ranger', height: 2.12, headSize: 1.22, skin: '#c08458', hair: '#201410', hairStyle: 'side_parted', eyes: '#2e1c14', top: 0xf2a03a, bottom: 0x35343f, iket: 0xd8402e, reactions: ['drum'] },
  bunda: { name: 'Mother with a besurek skirt', kind: 'kebaya', height: 2.1, headSize: 1.16, skin: '#c48a60', hair: '#241612', hairStyle: 'short', eyes: '#33201a', top: 0xe8c06a, batik: 0xa83a30, sash: 0x3a5a8a, scarf: 0xd8604a, reactions: ['wave', 'clap'] },
  dika: { name: 'Dika', kind: 'child', height: 1.66, headSize: 1.46, skin: '#b0764c', hair: '#1c120e', hairStyle: 'short', eyes: '#2e1c14', top: 0x4ab0c8, stripe: 0xfff4c8, bottom: 0x7a5a3a, reactions: ['pinch', 'hop'] },
  ayu: { name: 'Ayu', kind: 'child', height: 1.6, headSize: 1.48, skin: '#d29a70', hair: '#2a1a16', hairStyle: 'ponytail', eyes: '#33201a', top: 0xf08aa8, stripe: 0xffffff, skirt: 0x7ac060, bottom: 0x5a9a48, reactions: ['clap', 'pinch'] },
  // Scene 4, the sand sea of Bromo: Tengger horse guides and two visitors.
  horseman: { name: 'Horse guide', kind: 'pangsi', height: 2.16, headSize: 1.18, skin: '#a86a44', hair: '#201410', hairStyle: 'short', eyes: '#2e1c14', top: 0x4a4038, bottom: 0x35343f, sash: 0xe8a83a, iket: 0x5a3a7a, reactions: ['wave', 'point'] },
  horsewoman: { name: 'Tengger aunt', kind: 'kebaya', height: 2.08, headSize: 1.18, skin: '#c48a60', hair: '#241612', hairStyle: 'short', eyes: '#33201a', top: 0x3a6a8a, batik: 0x5a3a2a, sash: 0xd8402e, scarf: 0xe8a83a, reactions: ['clap', 'wave'] },
  maya: { name: 'Maya', kind: 'child', height: 1.62, headSize: 1.46, skin: '#d29a70', hair: '#2a1a16', hairStyle: 'long', eyes: '#33201a', top: 0x6a5ac0, stripe: 0xffffff, bottom: 0x3a5a7a, cap: 0xf2a03a, reactions: ['clap', 'hop'] },
  photographer: { name: 'Photographer', kind: 'ranger', height: 2.14, headSize: 1.16, skin: '#cc9066', hair: '#1c120e', hairStyle: 'side_parted', eyes: '#2e1c14', top: 0x4a8a5a, bottom: 0x4a4440, bag: 0x35343f, reactions: ['point', 'wave'] },
  // Scene 5, the river of Central Kalimantan: the boatman and the people on the landing.
  boatman: { name: 'Boatman', kind: 'farmer', height: 2.18, headSize: 1.18, skin: '#a86a44', hair: '#201410', hairStyle: 'short', eyes: '#2e1c14', top: 0xd8502e, bottom: 0x35343f, reactions: ['wave', 'point'] },
  keeper: { name: 'Forest keeper', kind: 'ranger', height: 2.16, headSize: 1.16, skin: '#cc9066', hair: '#241612', hairStyle: 'short', eyes: '#33201a', top: 0x5a8a4a, bottom: 0x6a5238, iket: 0xd8402e, bag: 0x35343f, reactions: ['point', 'wave'] },
  riveraunt: { name: 'River aunt', kind: 'kebaya', height: 2.08, headSize: 1.18, skin: '#c48a60', hair: '#241612', hairStyle: 'bun', eyes: '#33201a', top: 0x35343f, batik: 0xa83a30, sash: 0xf2c03a, flower: 0xf2c03a, reactions: ['clap', 'wave'] },
  lintang: { name: 'Lintang', kind: 'child', height: 1.64, headSize: 1.46, skin: '#d29a70', hair: '#2a1a16', hairStyle: 'ponytail', eyes: '#33201a', top: 0x2aa0a0, stripe: 0xfff0d8, skirt: 0xd8402e, bottom: 0xa83a30, reactions: ['clap', 'hop'] },
  // Scene 6, the temple terrace in Bali: people in kebaya, and the temple priest in white.
  balinese: { name: 'Balinese aunt', kind: 'kebaya', height: 2.08, headSize: 1.18, skin: '#c48a60', hair: '#241612', hairStyle: 'bun', eyes: '#33201a', top: 0xfff0d8, batik: 0x8a3a6a, sash: 0xf2c03a, flower: 0xffffff, reactions: ['clap', 'wave'] },
  pemangku: { name: 'Temple priest', kind: 'pangsi', height: 2.16, headSize: 1.18, skin: '#a8704a', hair: '#e0dad2', hairStyle: 'short', eyes: '#3a2a24', top: 0xfaf6ee, bottom: 0xfaf6ee, sash: 0xf2c03a, iket: 0xfaf6ee, reactions: ['wave', 'clap'] },
  made: { name: 'Made', kind: 'child', height: 1.68, headSize: 1.44, skin: '#b87a50', hair: '#1c120e', hairStyle: 'short', eyes: '#2e1c14', top: 0xfaf6ee, stripe: 0xf2c03a, bottom: 0x8a3a6a, reactions: ['cheer', 'clap'] },
  komang: { name: 'Komang', kind: 'child', height: 1.62, headSize: 1.46, skin: '#d29a70', hair: '#2a1a16', hairStyle: 'ponytail', eyes: '#33201a', top: 0xf08aa8, stripe: 0xffffff, skirt: 0xf2c03a, bottom: 0xd8882a, reactions: ['clap', 'hop'] },
  // Scene 7, the boatbuilding beach in South Sulawesi: the master builder, his crew and neighbours.
  daeng: { name: 'Master shipbuilder', kind: 'pangsi', height: 2.16, headSize: 1.3, skin: '#a86a44', hair: '#d8d2cc', hairStyle: 'short', eyes: '#2e1c14', top: 0x2a5a8a, bottom: 0x3a3440, sash: 0xf2c03a, iket: 0x26242c, reactions: ['wave', 'clap'] },
  rahman: { name: 'Rahman', kind: 'pangsi', height: 2.1, headSize: 1.3, skin: '#a06a44', hair: '#201410', hairStyle: 'short', eyes: '#2e1c14', top: 0xd8603a, bottom: 0x3a3440, sash: 0x3f9a50, iket: 0x8a2a2a, reactions: ['wave', 'cheer'] },
  sule: { name: 'Sule', kind: 'pangsi', height: 2.0, headSize: 1.3, skin: '#b87a50', hair: '#201410', hairStyle: 'short', eyes: '#2e1c14', top: 0x4a9a60, bottom: 0x3a3440, sash: 0xf2c03a, iket: 0x2a4a7a, reactions: ['wave', 'cheer'] },
  ansar: { name: 'Ansar', kind: 'pangsi', height: 2.04, headSize: 1.3, skin: '#b0764c', hair: '#201410', hairStyle: 'short', eyes: '#2e1c14', top: 0xe8a83a, bottom: 0x3a3440, sash: 0x2a6a9a, iket: 0x6a2e3a, reactions: ['wave', 'cheer'] },
  bugis: { name: 'Bugis aunt', kind: 'kebaya', height: 2.04, headSize: 1.2, skin: '#c48a60', hair: '#241612', hairStyle: 'bun', eyes: '#33201a', top: 0xe84a8a, batik: 0x5a2a6a, sash: 0xf2c03a, flower: 0xffd84a, reactions: ['clap', 'wave'] },
  andi: { name: 'Andi', kind: 'child', height: 1.66, headSize: 1.44, skin: '#b87a50', hair: '#1c120e', hairStyle: 'short', eyes: '#2e1c14', top: 0x3ab0a0, stripe: 0xfaf4c8, bottom: 0xd8603a, reactions: ['hop', 'cheer'] },
  // Scene 8, Komodo island: the park ranger with a forked stick and neighbours in woven ikat.
  komodoranger: { name: 'Komodo ranger', kind: 'ranger', height: 2.2, headSize: 1.16, skin: '#8a5a3a', hair: '#1c120e', hairStyle: 'short', eyes: '#2e1c14', top: 0x4a7a40, bottom: 0x6a5238, iket: 0x3a5a30, reactions: ['wave', 'clap'] },
  floresaunt: { name: 'Flores aunt', kind: 'kebaya', height: 2.02, headSize: 1.2, skin: '#8e5c3c', hair: '#1c120e', hairStyle: 'bun', eyes: '#2e1c14', top: 0x2a2a3a, batik: 0x8a2a2a, sash: 0xf2a83a, flower: 0xffffff, reactions: ['clap', 'wave'] },
  flo: { name: 'Flo', kind: 'child', height: 1.66, headSize: 1.44, skin: '#94603e', hair: '#1c120e', hairStyle: 'ponytail', eyes: '#2e1c14', top: 0xf2a83a, stripe: 0x2a2a3a, skirt: 0x8a2a2a, bottom: 0x8a2a2a, reactions: ['hop', 'cheer'] },
  // Scene 9, a spice island in Maluku: the tifa drummer and neighbours.
  tifaman: { name: 'Tifa drummer', kind: 'pangsi', height: 2.14, headSize: 1.2, skin: '#8a5436', hair: '#1c120e', hairStyle: 'short', eyes: '#2e1c14', top: 0xd8402e, bottom: 0x2a2a34, sash: 0xf2c03a, iket: 0xd8402e, reactions: ['wave', 'clap'] },
  nyong: { name: 'Maluku aunt', kind: 'kebaya', height: 2.04, headSize: 1.2, skin: '#9a6040', hair: '#1c120e', hairStyle: 'bun', eyes: '#2e1c14', top: 0xfaf4e4, batik: 0x8a1a2a, sash: 0xd8402e, flower: 0xf8a0b8, reactions: ['clap', 'wave'] },
  tete: { name: 'Spice grandpa', kind: 'farmer', height: 2.14, headSize: 1.18, skin: '#8e5838', hair: '#d8d2cc', hairStyle: 'short', eyes: '#3a2a24', top: 0x4a8a70, bottom: 0x4a3a30, reactions: ['wave', 'cheer'] },
  nona: { name: 'Nona', kind: 'child', height: 1.66, headSize: 1.44, skin: '#9a6440', hair: '#1c120e', hairStyle: 'ponytail', eyes: '#2e1c14', top: 0x4ab0d8, stripe: 0xffffff, skirt: 0xf080a0, bottom: 0xf080a0, reactions: ['hop', 'cheer'] },
  // Scene 10, a beach in Raja Ampat: the family who welcome them; Mama carries a woven noken bag.
  mama: { name: 'Mama', kind: 'kebaya', height: 2.06, headSize: 1.2, skin: '#6e4530', hair: '#140e0c', hairStyle: 'bun', eyes: '#241812', top: 0xf2a83a, batik: 0x2a4a7a, sash: 0xd8402e, flower: 0xffffff, bag: 0xc8a060, reactions: ['clap', 'wave'] },
  bapa: { name: 'Bapa', kind: 'farmer', height: 2.18, headSize: 1.18, skin: '#643e2a', hair: '#140e0c', hairStyle: 'buzz_cut', eyes: '#241812', top: 0x2a8a9a, bottom: 0x4a3a30, reactions: ['wave', 'cheer'] },
  yakob: { name: 'Yakob', kind: 'child', height: 1.68, headSize: 1.44, skin: '#74482e', hair: '#140e0c', hairStyle: 'buzz_cut', eyes: '#241812', top: 0xd8402e, stripe: 0xfaf4c8, bottom: 0x2a5a8a, reactions: ['hop', 'cheer'] },
  tono: { name: 'Tono', kind: 'child', height: 1.72, headSize: 1.42, skin: '#b0764c', hair: '#1c120e', hairStyle: 'short', eyes: '#2e1c14', top: 0x4a90d8, stripe: 0xffffff, bottom: 0xa86a3a, reactions: ['cheer', 'clap'] },
});

/** `vary` changes entries of the look. `cue`: the sound of a tap. `angklung`: a ribbon colour; the figure then holds an angklung (`person.instrument`). */
export function createPerson(THREE, parent, kit, who, { x = 0, y = 0, z = 0, yaw = 0, id = who, vary = {}, cue = 'hello', angklung = null, sitting = false, kneeling = false, sarong = null, sound = () => {} } = {}) {
  const look = LOOKS[who] && { ...LOOKS[who], ...vary };
  if (!look) throw new TypeError(`Unknown person in Nara’s journey: ${who}`);
  const { kind, height, headSize } = look, k = height / 1.82, s = k * headSize, girl = Boolean(look.skirt || look.batik), child = kind === 'child';
  const rig = createHumanoidCharacter({
    version: 1, id, body: { height, preset: girl ? 'female' : 'normal', headSize },
    face: { preset: 'round', expression: 'smile', noseShape: 'button', eyeSize: 1.22, eyeColor: look.eyes },
    skin: { color: look.skin }, hair: { style: look.hairStyle, color: look.hair },
    clothing: { top: { style: child ? 't_shirt' : 'long_sleeve_shirt', color: css(look.top) }, bottom: { style: child ? 'shorts' : 'trousers', color: css(look.bottom ?? look.batik) }, footwear: { style: 'sandals', color: '#7a4a2c' } },
  });
  const object = addGroup(THREE, parent, look.name, x, y, z, yaw), body = addGroup(THREE, object, `${look.name} body`);
  body.add(rig.root);
  const joint = name => rig.joints.get(name), { mesh, round, box, matte } = kit, cloth = tint => lambert(THREE, tint, { side: THREE.DoubleSide });
  const chest = joint('chest'), hips = joint('hips'), head = joint('head');
  const tube = (tint, top, bottom, length, at, group, depth = .88) => mesh(new THREE.CylinderGeometry(top * k, bottom * k, length * k, 16, 1, true), cloth(tint), 0, at * k, 0, 1, 1, depth, group);
  const band = (tint, r, thick, at, group, depth = .86) => mesh(new THREE.TorusGeometry(r * k, thick * k, 5, 20).rotateX(Math.PI / 2), matte(tint), 0, at * k, 0, 1, 1, depth, group);
  if (child) { for (const at of [.02, -.07]) band(look.stripe, .158, .014, at, chest); band(look.stripe, .07, .014, .205, chest); }
  if (look.skirt) { tube(look.skirt, .165, .27, .27, -.07, hips); band(look.stripe, .268, .015, -.2, hips, .88); }
  if (look.pigtails) for (const side of [-1, 1]) { mesh(round, matte(look.pigtails), side * .135 * s, .15 * s, -.05 * s, .034 * s, .034 * s, .034 * s, head); mesh(round, lambert(THREE, look.hair), side * .185 * s, .07 * s, -.055 * s, .05 * s, .095 * s, .05 * s, head).rotation.z = side * .4; }
  if (look.bag) { mesh(box, matte(look.bag), 0, .01 * k, -.2 * k, .24 * k, .3 * k, .13 * k, chest); mesh(box, matte(0xd8503e), 0, -.05 * k, -.275 * k, .17 * k, .12 * k, .03 * k, chest); for (const side of [-1, 1]) mesh(box, matte(look.bag), side * .1 * k, .05 * k, .135 * k, .035 * k, .26 * k, .02 * k, chest); }
  if (look.cap) { mesh(round, matte(look.cap), 0, .215 * s, -.005 * s, .138 * s, .075 * s, .135 * s, head); mesh(round, matte(look.cap), 0, .19 * s, .14 * s, .09 * s, .014 * s, .08 * s, head); mesh(round, matte(0xfff0d8), 0, .29 * s, 0, .02 * s, .014 * s, .02 * s, head); }
  if (kind === 'pangsi') { tube(look.top, .172, .2, .3, -.1, chest); band(look.sash, .168, .035, .03, hips); mesh(box, matte(look.sash), .1 * k, -.1 * k, .16 * k, .07 * k, .22 * k, .025 * k, hips); for (let i = 0; i < 3; i++) mesh(round, matte(0xe8d8a8), 0, (.12 - i * .08) * k, .15 * k, .013 * k, .013 * k, .01 * k, chest); }
  if (look.iket) { const wrap = addGroup(THREE, head, 'Iket', 0, .195 * s, -.004 * s); mesh(new THREE.CylinderGeometry(.128 * s, .134 * s, .06 * s, 14), matte(look.iket), 0, 0, 0, 1, 1, .95, wrap); mesh(new THREE.ConeGeometry(.075 * s, .12 * s, 4), matte(look.iket), 0, .055 * s, .098 * s, 1, 1, .5, wrap); for (const side of [-1, 1]) mesh(round, matte(look.iket), side * .045 * s, -.01 * s, -.145 * s, .045 * s, .026 * s, .02 * s, wrap).rotation.z = side * .5; for (let i = 0; i < 5; i++) mesh(round, matte(0xf2d06a), Math.sin((i - 2) * .5) * .132 * s, 0, Math.cos((i - 2) * .5) * .127 * s, .012 * s, .012 * s, .008 * s, wrap); }
  if (kind === 'kebaya') {
    band(look.sash, .165, .03, .03, hips); tube(look.top, .17, .2, .12, -.02, hips); for (const side of [-1, 1]) mesh(box, matte(0xfff0d8), side * .04 * k, .06 * k, .14 * k, .022 * k, .24 * k, .012 * k, chest).rotation.z = -side * .18;
    const skirt = addGroup(THREE, hips, 'Batik skirt', 0, .04 * k, 0);
    if (sitting) { const lap = addGroup(THREE, skirt, 'Lap', 0, -.02 * k, 0); lap.rotation.x = -Math.PI / 2 - .04; tube(look.batik, .19, .17, .44, -.22, lap); const fall = addGroup(THREE, skirt, 'Skirt fall', 0, -.04 * k, .4 * k); tube(look.batik, .17, .19, .36, -.16, fall); }
    else { tube(look.batik, .172, .225, .74, -.38, skirt); for (let i = 0; i < 18; i++) { const a = i * 2.4, at = -.12 - (i % 6) * .11, r = (.172 + .053 * -at / .74 + .004) * k; mesh(round, matte(0xe8c07a), Math.sin(a) * r, at * k, Math.cos(a) * r * .88, .02 * k, .026 * k, .02 * k, skirt); } }
  }
  if (look.flower !== undefined) for (let i = 0; i < 5; i++) mesh(round, matte(look.flower), (.1 + Math.sin(i / 5 * 6.28) * .03) * s, (.2 + Math.cos(i / 5 * 6.28) * .03) * s, -.05 * s, .022 * s, .022 * s, .018 * s, head);
  if (kind === 'farmer') { mesh(new THREE.ConeGeometry(.3 * s, .17 * s, 14), matte(0xe8c878), 0, .27 * s, 0, 1, 1, 1, head); mesh(new THREE.TorusGeometry(.29 * s, .012 * s, 5, 18).rotateX(Math.PI / 2), matte(0xb8883e), 0, .19 * s, 0, 1, 1, 1, head); tube(0xe8d8b0, .172, .182, .1, 0, hips); }

  if (kind === 'saman') { // black, with rows of bright diamonds and bands on the sleeves, the hem and the headband
    const diamonds = (r, at, group, n, depth, tints) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; mesh(box, matte(tints[i % tints.length]), Math.sin(a) * r * k, at * k, Math.cos(a) * r * depth * k, .034 * k, .034 * k, .034 * k, group).rotation.set(0, a, Math.PI / 4, 'YXZ'); } }, bright = [0xd8302e, 0xf2c03a, 0x3f9a50, 0xfff4e0];
    tube(look.top, .166, .178, .34, -.02, chest); diamonds(.172, .05, chest, 12, .88, bright); diamonds(.176, -.1, chest, 12, .88, [0xf2c03a, 0xd8302e]); for (const at of [.1, 0, -.15]) band(at ? 0xd8302e : 0x3f9a50, .172, .009, at, chest, .88);
    for (const side of ['left', 'right']) { band(0xf2c03a, .064, .012, -.12, joint(`${side}Shoulder`), 1); band(0xd8302e, .06, .014, -.2, joint(`${side}Elbow`), 1); band(0x3f9a50, .058, .01, -.16, joint(`${side}Elbow`), 1); }
    band(look.sash, .165, .032, .02, hips); mesh(new THREE.CylinderGeometry(.127 * s, .13 * s, .045 * s, 14), matte(look.sash), 0, .185 * s, -.004 * s, 1, 1, .95, head); for (let i = 0; i < 7; i++) mesh(box, matte(bright[i % 4]), Math.sin((i - 3) * .36) * .13 * s, .185 * s, Math.cos((i - 3) * .36) * .125 * s, .022 * s, .022 * s, .012 * s, head).rotation.set(0, (i - 3) * .36, Math.PI / 4, 'YXZ');
    for (const [side, tilt] of [[.1, -.35], [.12, -.7]]) mesh(round, matte(0x4aa050), side * s, .25 * s, .02 * s, .02 * s, .075 * s, .012 * s, head).rotation.z = tilt; // green leaves tucked in it
  }
  if (look.scarf) { mesh(round, matte(look.scarf), 0, .125 * s, -.052 * s, .146 * s, .16 * s, .128 * s, head); tube(look.scarf, .09 * headSize, .185, .15, .15, chest); }
  if (look.shawl) { tube(0x2a262e, .16, .235, .2, .08, chest, .95); band(0xd8302e, .232, .012, -.01, chest, .95); band(0xf2c03a, .216, .008, .03, chest, .95); }

  let wrap = null;
  if (sarong !== null) {
    wrap = addGroup(THREE, chest, 'Sarong');
    tube(sarong, .15, .27, .34, .03, wrap, .95); for (const [at, r] of [[.12, .175], [.02, .215], [-.08, .25]]) band(0xfff0d8, r, .009, at, wrap, .95); band(0x3a3440, .268, .018, -.13, wrap, .95); band(sarong, .1, .045, .18, wrap);
  }

  // An angklung in front of the chest, between the hands of the `carry` pose.
  let instrument = null;
  if (angklung !== null) {
    const holder = addGroup(THREE, body, 'Angklung', 0, .74 * k, .47 * k), swing = addGroup(THREE, holder, 'Angklung frame');
    instrument = { holder, swing, tubes: modelAngklung(THREE, swing, kit, { size: .6 * k, ribbon: angklung }) };
  }
  const turn = createRigRotator(rig), face = createNpcFace(rig, { initialPhase: x * 1.7 + z });
  const travel = createTravel({ x, z, yaw }, [...POSES, ...SAMAN, 'rush']), mover = createTravelMover(object, { x, z, yaw }), gait = createWalkCycle({ rate: 7 });
  const hit = createHitBox(THREE, object, { radius: height * .32, y: height * (kneeling ? .34 : sitting ? .45 : .55), name: `${look.name} hit area` });
  const wanted = Object.fromEntries(POSES.map(name => [name, 0])), shown = { ...wanted };
  const tap = createTapReaction({ duration: REACTION, variations: look.reactions.length,
    apply(t, v) { for (const name of POSES) wanted[name] = name === look.reactions[v] ? hold(t * REACTION, [.05, 1.6], .7) : 0; },
    rest() { for (const name of POSES) wanted[name] = 0; } });
  let time = x + z, swing = 0;

  const person = {
    id, name: look.name, object, body, rig, joint, hit, travel, height, instrument, sarong: wrap,
    get busy() { return tap.active || POSES.some(name => shown[name] > .03); },
    onTap() { tap.trigger(); sound(cue); },
    update(dt) {
      const step = dt > 0 ? dt : 0;
      time += step; swing += step * 6;
      tap.update(step);
      for (const name of POSES) shown[name] = approach(shown[name], wanted[name], SPEED * step);
      const p = name => Math.max(travel[name], shown[name]), { sin, min, max } = Math;
      const walk = travel.walk, wave = p('wave'), clap = p('clap'), cheer = p('cheer'), gasp = p('gasp'), shake = p('shake'), carry = max(p('carry'), shake), point = p('point'), sit = sitting ? 1 : p('sit'), kneel = kneeling ? 1 : p('kneel'), rise = travel.rise * kneel;
      const bend = p('bend'), wide = p('wide'), pinch = p('pinch'), drum = p('drum'), free = 1 - min(1, carry + clap + cheer + gasp + wide + pinch + drum), side1 = shake * sin(swing * 1.7);
      rig.reset(); mover.update(travel);
      body.position.y = walkPose(turn, gait.update(step, walk, 4 * travel.rush), walk, { hip: .42, knee: .4, arm: .28, armFree: free }) + .008 * sin(time * 2.1) - .389 * k * sit + (.1 + .389 * Math.cos(1.45 * (1 - rise)) - .872) * k * kneel + .2 * p('hop') * (1 - .5 * kneel) * Math.abs(sin(swing * .9));
      body.position.z = .386 * k * kneel * (Math.sin(1.45) - Math.sin(1.45 * (1 - rise))); // the knees stay where they are
      const dance = kneel * (1 - min(1, wave + clap + cheer + gasp + carry)), rest = sit * (1 - min(1, wave + clap + cheer + carry));
      turn('chest', .02 * sin(time * 2.1), .06 * side1); turn('head', .03 * sin(time * 1.3) - .4 * p('gaze') + .06 * sit, .08 * sin(time * .7), .05 * sin(time * .9) + .08 * side1);
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        turn(`${side}Hip`, -1.45 * sit); turn(`${side}Knee`, 1.45 * sit);
        turn(`${side}Hip`, -1.45 * (1 - rise) * kneel); if (kneel) { joint(`${side}Knee`).rotation.x = (2.95 - 1.4 * rise) * kneel; joint(`${side}Ankle`).rotation.x = 1.3 * kneel; } // folded further than the limits of the rig
        for (const [name, [forward, turned, tilted, bent]] of Object.entries(ARMS)) { const amount = travel[name] * dance; turn(`${side}Shoulder`, -forward * amount, -sign * turned * amount, -sign * tilted * amount); turn(`${side}Elbow`, -bent * amount); }
        turn(`${side}Shoulder`, -.35 * rest, 0, sign * (.08 * free - .12 * rest)); turn(`${side}Elbow`, -.95 * rest);
        turn(`${side}Shoulder`, -.45 * carry, -.32 * sign * carry, (-.08 * sign + .13 * side1) * carry); turn(`${side}Elbow`, -1.3 * carry);
        turn(`${side}Shoulder`, -1.05 * clap, 0, sign * clap * (.2 - .12 * sin(swing * 1.2))); turn(`${side}Elbow`, -.85 * clap);
        turn(`${side}Shoulder`, -.3 * cheer, 0, sign * (2.3 + .2 * sin(swing * 1.2)) * cheer); turn(`${side}Elbow`, -.35 * cheer);
        turn(`${side}Shoulder`, -.15 * wide, 0, sign * (1.42 + .05 * sin(swing)) * wide);
        turn(`${side}Shoulder`, (-.75 + .3 * sign * sin(swing * 1.7)) * drum, 0, .1 * sign * drum); turn(`${side}Elbow`, (-.85 + .25 * sign * sin(swing * 1.7)) * drum);
        turn(`${side}Shoulder`, -.95 * gasp, -.3 * sign * gasp, .12 * sign * gasp); turn(`${side}Elbow`, -2.05 * gasp);
      }
      turn('spine', .3 * travel.nod, 0, .38 * travel.sway); turn('head', .3 * travel.nod, 0, .3 * travel.sway);
      const ride = p('ride');
      if (ride) for (const [side, sign] of [['left', 1], ['right', -1]]) { turn(`${side}Hip`, -1.05 * ride, 0, sign * .5 * ride); turn(`${side}Knee`, 1.1 * ride); turn(`${side}Shoulder`, -.6 * ride, 0, -sign * .08 * ride); turn(`${side}Elbow`, -.9 * ride); }
      turn('spine', .42 * bend); turn('chest', .3 * bend - .1 * pinch); turn('head', .1 * bend - .12 * pinch, .22 * pinch * sin(swing * .5));
      turn('rightShoulder', -PINCH[0] * pinch, PINCH[1] * pinch, PINCH[2] * pinch); turn('rightElbow', -PINCH[3] * pinch);
      turn('leftShoulder', -.95 * pinch, 0, (.25 + .22 * sin(swing * 1.4)) * pinch); turn('leftElbow', -1.15 * pinch);
      wavePose(turn, wave, swing);
      turn('rightShoulder', -1.35 * point, 0, -.25 * point); turn('rightElbow', -.1 * point);
      if (instrument) { instrument.swing.rotation.z = .16 * side1; instrument.swing.position.x = .05 * k * side1; swingTubes(instrument.tubes, shake, swing * 1.7 + 1); }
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
