import { addGroup } from '../../core/geometry.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { leafGeometry, strandGeometry } from './finish.js';

// The village folk of "Pinocchio": a mix of people and animals, all original designs.
// People use the Universal Humanoid body; the goat baker wears a goat head on it (the
// story's documented exception); the goose, the ducks and the hedgehog are animals of
// their own. Everyone keeps busy while idle, and every tap plays a short reaction.
const TAU = Math.PI * 2;
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const hold = (t, a, b, edge = .2) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));
const ease = (value, target, dt, rate = 7, speed = 2.4) => value + Math.max(-dt * speed, Math.min(dt * speed, (target - value) * Math.min(1, dt * rate)));
const lambert = (THREE, color, extra = {}) => new THREE.MeshLambertMaterial({ color, ...extra });
const part = (THREE, parent, geometry, material, [x, y, z] = [0, 0, 0], [sx, sy, sz] = [1, 1, 1], [rx, ry, rz] = [0, 0, 0], name = '') => {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z); mesh.scale.set(sx, sy, sz); mesh.rotation.set(rx, ry, rz);
  if (name) mesh.name = name;
  parent.add(mesh);
  return mesh;
};
const calmOf = reducedMotion => (reducedMotion?.() ? .4 : 1);

// People of the village. `kind` picks the look and what they do.
const PEOPLE = Object.freeze({
  teacher: { name: 'Teacher', height: 1.78, preset: 'female', headSize: 1.2, skin: '#e8b48c', hair: { style: 'bun', color: '#6a4a3a' },
    top: { style: 'long_sleeve_shirt', color: '#e8e0d0' }, bottom: { style: 'trousers', color: '#5a6a9a' }, skirt: 0x5a6a9a, shoes: '#4a3424' },
  boy: { name: 'Schoolboy', height: 1.42, preset: 'normal', headSize: 1.3, skin: '#c8885a', hair: { style: 'short', color: '#2a1e18' },
    top: { style: 't_shirt', color: '#f2c23a' }, bottom: { style: 'shorts', color: '#4a6aa0' }, shoes: '#6a4a2a', hat: { type: 'cap', color: 0x3a7ac0 }, satchel: 0x8a5a34 },
  girl: { name: 'Schoolgirl', height: 1.42, preset: 'female', headSize: 1.3, skin: '#f0c8a8', hair: { style: 'ponytail', color: '#b85a2a' },
    top: { style: 't_shirt', color: '#f08aa0' }, bottom: { style: 'shorts', color: '#f08aa0' }, skirt: 0xd05a7a, shoes: '#8a3a4a', satchel: 0x5fae4a },
  grandpa: { name: 'Old fisherman', height: 1.8, preset: 'slim', headSize: 1.2, skin: '#d8a07a', hair: { style: 'short', color: '#d8d8d0' }, beard: true,
    top: { style: 'long_sleeve_shirt', color: '#3a5a8a' }, bottom: { style: 'trousers', color: '#6a5a4a' }, shoes: '#3a2a20', hat: { type: 'cap', color: 0xc84a3a } },
  woodcutter: { name: 'Woodcutter', height: 1.88, preset: 'heavy', headSize: 1.2, skin: '#d8a07a', hair: { style: 'short', color: '#8a3a1a' }, beard: true,
    top: { style: 'long_sleeve_shirt', color: '#c8403a' }, bottom: { style: 'trousers', color: '#4a5a6a' }, shoes: '#3a2a20', hat: { type: 'cap', color: 0x3a5a3a }, axe: true },
  // Children on Playtime Island (scene 6): animal kids on the same body.
  pupkid: { name: 'Puppy kid', height: 1.44, preset: 'normal', headSize: 1, animal: 'dog', fur: 0xe8c08a, skin: '#e8c08a', hair: { style: 'bald', color: '#000000' }, child: true,
    top: { style: 't_shirt', color: '#8a6ad0' }, bottom: { style: 'shorts', color: '#3a7ac0' }, shoes: '#e8404a', hat: { type: 'cap', color: 0xf2c23a } },
  chick: { name: 'Chick kid', height: 1.42, preset: 'female', headSize: 1, animal: 'hen', fur: 0xf6e07a, skin: '#f6e07a', hair: { style: 'bald', color: '#000000' }, child: true,
    top: { style: 't_shirt', color: '#5fae4a' }, bottom: { style: 'shorts', color: '#f08aa0' }, skirt: 0xf08aa0, shoes: '#f08a3a' },
  blondkid: { name: 'Party boy', height: 1.4, preset: 'normal', headSize: 1.3, skin: '#f0c8a8', hair: { style: 'short', color: '#e8c860' }, child: true,
    top: { style: 't_shirt', color: '#7bdff2' }, bottom: { style: 'shorts', color: '#e8404a' }, shoes: '#3a7ac0', hat: { type: 'party', color: 0xb69cff, band: 0xffd166 } },
  pigtails: { name: 'Party girl', height: 1.4, preset: 'female', headSize: 1.3, skin: '#8a5a3a', hair: { style: 'ponytail', color: '#1e1610' }, child: true,
    top: { style: 't_shirt', color: '#ffd166' }, bottom: { style: 'shorts', color: '#5fae4a' }, skirt: 0x5fae4a, shoes: '#e8404a', hat: { type: 'party', color: 0xff6b8a, band: 0x7bdff2 } },
  badgerkid: { name: 'Badger kid', height: 1.42, preset: 'normal', headSize: 1, animal: 'badger', fur: 0x9a9a9a, skin: '#9a9a9a', hair: { style: 'bald', color: '#000000' }, child: true,
    top: { style: 't_shirt', color: '#ff9f43' }, bottom: { style: 'shorts', color: '#5a6a9a' }, shoes: '#2a2a2a', hat: { type: 'party', color: 0x9be564, band: 0xff6b8a } },
  clown: { name: 'Juggling clown', height: 1.78, preset: 'normal', headSize: 1.25, skin: '#f6e6d8', hair: { style: 'short', color: '#e8602a' }, juggler: true,
    top: { style: 'long_sleeve_shirt', color: '#e8404a' }, bottom: { style: 'trousers', color: '#3a7ac0' }, shoes: '#ffd166', hat: { type: 'party', color: 0xffd166, band: 0x9be564 } },
  // The audience at Bruno's puppet show (scene 4): more people, and animals on the same body.
  lady: { name: 'Lady in a sun hat', height: 1.76, preset: 'female', headSize: 1.2, skin: '#f0c0a0', hair: { style: 'long', color: '#6a3a24' },
    top: { style: 'long_sleeve_shirt', color: '#8ac8f0' }, bottom: { style: 'trousers', color: '#5a8ac0' }, skirt: 0x5a8ac0, shoes: '#6a3a2a', hat: { type: 'sun', color: 0xf6e0a0, band: 0xe8404a } },
  farmer: { name: 'Farmer', height: 1.86, preset: 'normal', headSize: 1.2, skin: '#c8885a', hair: { style: 'short', color: '#3a2418' },
    top: { style: 'long_sleeve_shirt', color: '#e8e0d0' }, bottom: { style: 'trousers', color: '#7a5a3a' }, shoes: '#3a2a20', hat: { type: 'sun', color: 0xe8c870, band: 0x8a5a34 } },
  dog: { name: 'Dog in a bowler hat', height: 1.8, preset: 'normal', headSize: 1, animal: 'dog', fur: 0xc89a6a, skin: '#c89a6a', hair: { style: 'bald', color: '#000000' },
    top: { style: 'long_sleeve_shirt', color: '#4f8a5a' }, bottom: { style: 'trousers', color: '#5a5a6a' }, shoes: '#2a2a2a', hat: { type: 'bowler', color: 0x2a2a2a } },
  badger: { name: 'Grandma badger', height: 1.7, preset: 'female', headSize: 1, animal: 'badger', fur: 0x8a8a8a, skin: '#8a8a8a', hair: { style: 'bald', color: '#000000' },
    top: { style: 'long_sleeve_shirt', color: '#a85a8a' }, bottom: { style: 'trousers', color: '#7a3a6a' }, skirt: 0x7a3a6a, shoes: '#3a2a2a', hat: { type: 'bonnet', color: 0xf6ecd8 } },
  hen: { name: 'Mother hen', height: 1.66, preset: 'female', headSize: 1, animal: 'hen', fur: 0xf6f0e6, skin: '#f6f0e6', hair: { style: 'bald', color: '#000000' },
    top: { style: 'long_sleeve_shirt', color: '#f2c23a' }, bottom: { style: 'trousers', color: '#e89a3a' }, skirt: 0xe89a3a, shoes: '#e89a3a', hat: { type: 'bonnet', color: 0x8ac8f0 } },
});

/** A pleated skirt or dress hem: `top` and `hem` are its radii, `long` its length, hanging from y = 0. */
function pleatedGeometry(THREE, top, hem, long, pleats = 10) {
  const geometry = new THREE.CylinderGeometry(top, hem, long, pleats * 2, 3, true).translate(0, -long / 2, 0), p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) { const down = -p.getY(i) / long, fold = 1 + (i % (pleats * 2 + 1) % 2 ? -.1 : .06) * down; p.setX(i, p.getX(i) * fold); p.setZ(i, p.getZ(i) * fold * .86); }
  geometry.computeVertexNormals();
  return geometry;
}

/** Animal heads for villagers on the humanoid body (dog, badger, hen). Returns the hat height. */
function animalHead(THREE, head, kind, fur, r) {
  const white = lambert(THREE, 0xffffff), black = lambert(THREE, 0x1e1e1e);
  part(THREE, head, new THREE.IcosahedronGeometry(r, 3), fur, [0, 0, 0], [.95, 1, 1]);
  const eyes = (y, z, x = .38) => { for (const s of [-1, 1]) { part(THREE, head, new THREE.IcosahedronGeometry(r * .17, 2), white, [s * r * x, y, z], [1, 1.1, .5]); part(THREE, head, new THREE.IcosahedronGeometry(r * .095, 2), black, [s * r * x, y - r * .02, z + r * .07]); } };
  const whites = eyes, smile = (y, z, size = .17) => part(THREE, head, new THREE.TorusGeometry(r * size, r * .025, 5, 12, Math.PI), black, [0, y, z], [1, .8, 1], [-.3, 0, Math.PI]);
  const brows = (y, z, x) => { for (const s of [-1, 1]) part(THREE, head, strandGeometry(THREE, [[s * r * (x - .16), y, z + r * .04], [s * r * x, y + r * .07, z + r * .05], [s * r * (x + .16), y - r * .01, z - r * .04]], [r * .02, r * .045, r * .015], { sides: 5 }), black); };
  if (kind === 'dog') {
    const pale = lambert(THREE, 0xf0d8b4), ear = lambert(THREE, 0x8a5a34);
    part(THREE, head, strandGeometry(THREE, [[0, r * .05, r * .55], [0, -r * .18, r * .95], [0, -r * .26, r * 1.28]], [r * .5, r * .42, r * .27], { sides: 12, flat: .82 }), pale); // the muzzle
    for (const s of [-1, 1]) {
      part(THREE, head, new THREE.IcosahedronGeometry(r * .27, 2), pale, [s * r * .17, -r * .36, r * 1.06], [1, .8, 1]); // jowls
      part(THREE, head, strandGeometry(THREE, [[s * r * .62, r * .72, -r * .05], [s * r * 1.02, r * .6, 0], [s * r * 1.16, r * .05, r * .08], [s * r * 1.04, -r * .5, r * .14]], [r * .14, r * .25, r * .3, r * .07], { sides: 7, flat: .36 }), ear); // floppy ears
    }
    part(THREE, head, new THREE.IcosahedronGeometry(r * .16, 2), black, [0, -r * .13, r * 1.34], [1.25, .85, .9]);
    part(THREE, head, new THREE.IcosahedronGeometry(r * .15, 2), lambert(THREE, 0xe86a7a), [0, -r * .62, r * 1.06], [.95, .45, .8], [.3, 0, 0]); // a happy tongue
    whites(r * .24, r * .84); brows(r * .5, r * .86, .38);
    return r * .85;
  }
  if (kind === 'badger') {
    part(THREE, head, strandGeometry(THREE, [[0, 0, r * .45], [0, -r * .14, r * .95], [0, -r * .2, r * 1.3]], [r * .56, r * .34, r * .13], { sides: 12, flat: .85 }), white);
    part(THREE, head, new THREE.IcosahedronGeometry(r * .12, 1), black, [0, -r * .2, r * 1.3]);
    part(THREE, head, strandGeometry(THREE, [[0, -r * .05, r * .96], [0, r * .6, r * .82], [0, r * .98, r * .25], [0, r * .9, -r * .5]], [r * .2, r * .2, r * .2, r * .1], { sides: 8, flat: .5 }), white); // the white stripe
    for (const s of [-1, 1]) {
      part(THREE, head, new THREE.IcosahedronGeometry(r * .3, 1), lambert(THREE, 0x2a2a2a), [s * r * .42, r * .2, r * .72], [1, 1.4, .4], [0, 0, s * .3]); // eye stripes
      part(THREE, head, new THREE.IcosahedronGeometry(r * .22, 1), fur, [s * r * .7, r * .7, -r * .1], [1, 1, .5]);
    }
    eyes(r * .22, r * .84, .42);
    smile(-r * .46, r * .98); brows(r * .46, r * .88, .42);
    return r * .95;
  }
  // hen
  part(THREE, head, strandGeometry(THREE, [[0, 0, r * .85], [0, -r * .06, r * 1.15], [0, -r * .16, r * 1.45]], [r * .24, r * .17, r * .02], { sides: 9, flat: .85 }), lambert(THREE, 0xf0a030));
  for (const s of [-1, 1]) part(THREE, head, new THREE.IcosahedronGeometry(r * .16, 2), lambert(THREE, 0xf6a8a0), [s * r * .62, -r * .18, r * .7], [1, .8, .4]); // rosy cheeks
  part(THREE, head, new THREE.IcosahedronGeometry(r * .18, 1), lambert(THREE, 0xe8403a), [0, -r * .5, r * .9], [.7, 1.3, .6]); // wattle
  for (let k = 0; k < 3; k++) part(THREE, head, new THREE.IcosahedronGeometry(r * .2, 1), lambert(THREE, 0xe8403a), [0, r * (1 + (k === 1 ? .12 : 0)), r * (.35 - k * .3)], [.5, 1, 1]); // comb
  eyes(r * .2, r * .8, .45);
  return r * .9;
}

/** A hat on a head group at height y: cap, sun (wide brim), bowler, party cone or bonnet. */
function addHat(THREE, head, { type, color, band = 0x8a5a34 }, y, k) {
  const hat = new THREE.Group();
  hat.name = 'Hat';
  hat.position.set(0, y, 0);
  head.add(hat);
  const m = lambert(THREE, color, { side: THREE.DoubleSide }), b = lambert(THREE, band);
  if (type === 'cap') {
    part(THREE, hat, new THREE.LatheGeometry([[.128, -.03], [.132, -.005], [.122, .035], [.08, .062], [0, .072]].map(([a, h]) => new THREE.Vector2(a * k, h * k)), 14), m);
    part(THREE, hat, new THREE.CylinderGeometry(.09 * k, .095 * k, .012 * k, 14, 1, false, -Math.PI / 2, Math.PI), m, [0, -.018 * k, .1 * k], [1, 1, 1], [.18, 0, 0]);
    part(THREE, hat, new THREE.IcosahedronGeometry(.014 * k, 1), m, [0, .074 * k, 0]);
  } else if (type === 'sun') {
    part(THREE, hat, new THREE.LatheGeometry([[.11, -.012], [.19, -.022], [.27, -.045], [.272, -.052], [.19, -.032], [.11, -.022]].map(([a, h]) => new THREE.Vector2(a * k, h * k)), 20), m); // a brim that droops a little
    part(THREE, hat, new THREE.LatheGeometry([[.125, -.02], [.118, .05], [.1, .082], [.05, .092], [0, .085]].map(([a, h]) => new THREE.Vector2(a * k, h * k)), 16), m);
    part(THREE, hat, new THREE.CylinderGeometry(.123 * k, .123 * k, .03 * k, 10), b, [0, 0, 0]);
  } else if (type === 'bowler') {
    part(THREE, hat, new THREE.IcosahedronGeometry(.12 * k, 1), m, [0, .04 * k, 0], [1, .8, 1]);
    part(THREE, hat, new THREE.CylinderGeometry(.17 * k, .17 * k, .015 * k, 12), m, [0, -.02 * k, 0]);
  } else if (type === 'party') { // a striped party cone with a pompom
    part(THREE, hat, new THREE.ConeGeometry(.1 * k, .26 * k, 10), m, [0, .1 * k, 0]);
    part(THREE, hat, new THREE.TorusGeometry(.085 * k, .015 * k, 4, 12), b, [0, .04 * k, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
    part(THREE, hat, new THREE.IcosahedronGeometry(.035 * k, 1), b, [0, .24 * k, 0]);
  } else { // bonnet with a bow
    part(THREE, hat, new THREE.IcosahedronGeometry(.14 * k, 1), m, [0, 0, -.03 * k], [1.1, .8, 1.1]);
    part(THREE, hat, new THREE.TorusGeometry(.13 * k, .03 * k, 4, 12, Math.PI), m, [0, -.02 * k, .06 * k], [1, 1, 1], [-.3, 0, 0]);
    for (const s of [-1, 1]) part(THREE, hat, new THREE.ConeGeometry(.04 * k, .08 * k, 4).rotateZ(s * Math.PI / 2), lambert(THREE, 0xe8404a), [s * .04 * k, -.12 * k, .1 * k]);
  }
  return hat;
}

/**
 * A villager (person). Tap: a wave, then (second tap) their own thing: the teacher
 * rings her hand bell, the children hop and spin, the fisherman lifts his cap.
 * Idle: never still (children skip on the spot, grown-ups sway and look round).
 */
export function createVillager({ THREE, scene, sound = () => {}, reducedMotion }, kind, { id = kind, x, z, yaw = 0, audience = false, hot = false }) {
  const look = PEOPLE[kind];
  const furMaterial = look.animal ? lambert(THREE, look.fur) : null;
  const character = createHumanoidCharacter({
    version: 1, id,
    body: { preset: look.preset, height: look.height, headSize: look.headSize },
    face: { preset: 'round', expression: 'smile', eyeSize: 1.2, ...(look.beard ? { facialHair: 'beard', facialHairColor: '#d8d8d0' } : {}) },
    skin: { color: look.skin }, hair: look.hair,
    clothing: { top: look.top, bottom: look.bottom, footwear: { style: 'shoes', color: look.shoes } },
  }, look.animal ? { hooks: { parts: { head() {}, hair() {} }, material: role => (role === 'skin' || role === 'warm' ? furMaterial : undefined) } } : undefined);
  const root = addGroup(THREE, scene, look.name, x, 0, z, yaw);
  root.add(character.root);
  const turn = createRigRotator(character), H = look.height, k = H / 1.82 * look.headSize;
  const head = character.joints.get('head'), hips = character.joints.get('hips'), chest = character.joints.get('chest');
  if (look.skirt) part(THREE, hips, pleatedGeometry(THREE, H * .088, H * .2, H * .3), lambert(THREE, look.skirt, { side: THREE.DoubleSide }), [0, H * .05, 0]);
  let hatY = .21 * k, hatHead = head;
  if (look.animal) { const r = H * .12; hatHead = addGroup(THREE, head, `${look.animal} head`, 0, r * .7, r * .1); hatY = animalHead(THREE, hatHead, look.animal, lambert(THREE, look.fur), r); }
  const hat = look.hat ? addHat(THREE, hatHead, look.hat, hatY, look.animal ? H * .12 / .13 : k) : null;
  if (look.animal) for (const side of ['left', 'right']) part(THREE, character.joints.get(`${side}Wrist`), new THREE.IcosahedronGeometry(H * .03, 1), lambert(THREE, look.fur), [0, -H * .03, 0]);
  if (look.satchel) {
    part(THREE, chest, new THREE.BoxGeometry(H * .16, H * .13, H * .06), lambert(THREE, look.satchel), [0, -H * .02, -H * .1]);
    part(THREE, chest, new THREE.BoxGeometry(H * .02, H * .3, H * .1), lambert(THREE, look.satchel), [0, 0, 0], [1, 1, 1], [0, 0, .6]);
  }
  let bell = null;
  if (kind === 'teacher') { // round glasses and a little brass hand bell
    for (const s of [-1, 1]) part(THREE, head, new THREE.TorusGeometry(.022 * k, .004 * k, 4, 12), lambert(THREE, 0x4a3a2a), [s * .05 * k, .116 * k, .118 * k]);
    bell = addGroup(THREE, character.joints.get('rightWrist'), 'Hand bell', 0, -.1, .04);
    part(THREE, bell, new THREE.CylinderGeometry(.015, .015, .12, 6), lambert(THREE, 0x6a4a2a), [0, .04, 0]);
    part(THREE, bell, new THREE.ConeGeometry(.07, .1, 10, 1, true), lambert(THREE, 0xd8a840, { side: THREE.DoubleSide }), [0, -.06, 0]);
  }
  if (look.axe) { // a wood axe resting on his shoulder
    const axe = addGroup(THREE, character.joints.get('rightWrist'), 'Axe', 0, -.06, 0);
    part(THREE, axe, new THREE.CylinderGeometry(.02, .025, .75, 5), lambert(THREE, 0x8a5a34), [0, .25, 0]);
    part(THREE, axe, new THREE.BoxGeometry(.04, .16, .2), lambert(THREE, 0xb8bcc8), [0, .58, .08]);
  }
  let balls = null;
  if (look.juggler) { // a red clown nose and three juggling balls
    part(THREE, head, new THREE.IcosahedronGeometry(.03 * k, 1), lambert(THREE, 0xe8202a), [0, .085 * k, .125 * k], [1, 1, 1], [0, 0, 0], 'Clown nose');
    balls = [0xffd166, 0x7bdff2, 0x9be564].map(color => part(THREE, root, new THREE.IcosahedronGeometry(.06, 1), lambert(THREE, color), [0, H * .6, .3], [1, 1, 1], [0, 0, 0], 'Juggling ball'));
  }
  const hit = createHitBox(THREE, root, { radius: H * .35, y: H * .55, name: `${id} hit area` });
  let clock = x * 1.3 + z, w = { wave: 0, special: 0, clap: 0, toss: 0 }, want = { ...w }, spin = 0, clapClock = 0, hatSpin = 0;
  const child = kind === 'boy' || kind === 'girl' || Boolean(look.child);
  // In the audience (scene 4): a tap claps along, or throws the hat up and catches it.
  const reaction = createTapReaction({ duration: 2.4, variations: 2,
    apply(t, v) {
      want = { wave: 0, special: 0, clap: 0, toss: 0 };
      if (audience) { if (v === 0) want.clap = hold(t, 0, .85); else want.toss = hold(t, 0, .85); }
      else if (v === 0) want.wave = hold(t, 0, .8); else want.special = hold(t, 0, .85);
    },
    rest() { want = { wave: 0, special: 0, clap: 0, toss: 0 }; } });
  const sounds = { teacher: 'handBell', boy: 'hooray', girl: 'hooray', grandpa: 'goodbye', clown: 'juggle' };
  let gazeYaw = 0;
  const villager = {
    id, root, object: root, hit, character,
    /** Someone (an Object3D) this villager follows with the eyes while near, or null. */
    gaze: null,
    onTap() { const v = reaction.trigger(); sound(audience ? (v ? 'hooray' : 'clap') : v ? sounds[kind] ?? 'hooray' : 'hello'); },
    update(dt) {
      reaction.update(dt);
      for (const key of Object.keys(w)) w[key] = ease(w[key], want[key], dt);
      const calm = calmOf(reducedMotion);
      clock += dt;
      character.reset();
      // Idle: children skip on the spot; grown-ups sway and look round the square.
      const skip = child ? Math.sin(clock * 5) * calm : 0;
      character.root.position.y = Math.abs(skip) * .06;
      turn('leftHip', -.3 * Math.max(0, skip)); turn('leftKnee', .5 * Math.max(0, skip));
      turn('rightHip', -.3 * Math.max(0, -skip)); turn('rightKnee', .5 * Math.max(0, -skip));
      turn('spine', Math.sin(clock * 1.2) * .03 * calm);
      let see = 0, toward = 0;
      if (villager.gaze) {
        const dx = villager.gaze.position.x - root.position.x, dz = villager.gaze.position.z - root.position.z, a = Math.atan2(dx, dz) - root.rotation.y - character.root.rotation.y;
        toward = Math.atan2(Math.sin(a), Math.cos(a));
        see = Math.hypot(dx, dz) < 6.5 && Math.abs(toward) < 1.5 ? 1 : 0;
      }
      gazeYaw = ease(gazeYaw, see ? Math.max(-.85, Math.min(.85, toward)) : Math.sin(clock * .4) * .35 * calm, dt, 4, 1.6);
      turn('head', -.03, gazeYaw);
      for (const [side, sign] of [['left', 1], ['right', -1]]) { turn(`${side}Shoulder`, -.05 + (child ? skip * sign * .3 : 0), 0, sign * .18); turn(`${side}Elbow`, -.35); }
      // A wave.
      turn('rightShoulder', -2.4 * w.wave, 0, -.5 * w.wave); turn('rightElbow', -.5 * w.wave + Math.sin(clock * 5) * .35 * w.wave);
      // Their own thing.
      if (kind === 'teacher') { turn('rightShoulder', -1.6 * w.special, 0, -.3 * w.special); turn('rightElbow', -.6 * w.special); bell.rotation.z = Math.sin(clock * 9) * .6 * w.special; }
      if (child) { // a big hop with a spin, arms up
        character.root.position.y += Math.sin(Math.PI * w.special) * .3 * calm;
        if (w.special > .2 && !reducedMotion?.()) spin += dt * 5 * w.special;
        else spin += Math.max(-dt * 3, Math.min(dt * 3, (Math.round(spin / TAU) * TAU - spin) * Math.min(1, dt * 3)));
        character.root.rotation.y = spin;
        turn('leftShoulder', -2.6 * w.special, 0, .3 * w.special); turn('rightShoulder', -2.6 * w.special, 0, -.3 * w.special);
      }
      if (balls) { // juggling all the time; higher and faster-looking after a tap
        const up = 1 + w.wave * .6 + w.special * 1.2;
        balls.forEach((ball, i) => {
          const a = clock * 3.2 + i * TAU / 3;
          ball.position.set(Math.cos(a) * .24, H * .58 + Math.max(0, Math.sin(a)) * .42 * up * calm, .32);
        });
        const bob = Math.sin(clock * 6.4) * .12 * calm;
        turn('leftShoulder', -.9 + bob, 0, .15); turn('rightShoulder', -.9 - bob, 0, -.15);
        turn('leftElbow', -.9); turn('rightElbow', -.9);
      }
      if (kind === 'grandpa' || kind === 'woodcutter' || (look.animal && !child)) { turn('rightShoulder', -2.6 * w.special, 0, -.2 * w.special); turn('rightElbow', -1.2 * w.special); turn('spine', .15 * w.special); }
      // The audience: a gentle sway to the music, clapping, the hat thrown up high.
      if (audience) {
        clapClock += dt * 7;
        const clap = Math.abs(Math.sin(clapClock)) * w.clap;
        for (const [side, sign] of [['left', 1], ['right', -1]]) {
          turn(`${side}Shoulder`, -1.25 * w.clap - 2.5 * w.toss, 0, sign * (.35 * w.clap * clap - .3 * w.clap + .2 * w.toss));
          turn(`${side}Elbow`, -1.2 * w.clap - .3 * w.toss);
        }
        turn('spine', Math.sin(clock * 2) * .03 * calm);
        // A hot noon (scene 4): now and then fanning the face with a hand.
        const fan = hot ? hold(((clock + x) % 8) / 8, .55, .85, .08) * (1 - Math.max(w.clap, w.toss)) : 0;
        turn('rightShoulder', -1.7 * fan, 0, -.2 * fan); turn('rightElbow', -1.9 * fan + Math.sin(clock * 9) * .25 * fan * calm);
        turn('head', -.15 * fan);
        if (hat) {
          const up = w.toss; // up while the toss lasts, then back on the head
          hatSpin += dt * 6 * up * calm;
          if (up < .02) hatSpin += Math.max(-dt * 3, Math.min(dt * 3, (Math.round(hatSpin / TAU) * TAU - hatSpin) * Math.min(1, dt * 3)));
          hat.position.y = hatY + up * .9 * calm;
          hat.rotation.y = hatSpin;
        }
      }
    },
    reset() { reaction.reset(); spin = hatSpin = gazeYaw = 0; if (hat) hat.position.y = hatY; for (const key of Object.keys(w)) w[key] = want[key] = 0; },
  };
  return villager;
}

/**
 * The goat baker: a white goat with curly horns, a little beard, a tall baker's hat
 * and a flour-dusted apron, standing at his bread stall. Tap: he tosses a loaf up and
 * catches it, or juggles three rolls. Idle: kneading dough on the counter.
 */
export function createGoatBaker({ THREE, scene, sound = () => {}, reducedMotion, sparkles }, { x, z, yaw = 0 }) {
  const fur = lambert(THREE, 0xf2ece0);
  const character = createHumanoidCharacter({
    version: 1, id: 'goat-baker',
    body: { preset: 'heavy', height: 1.75, headSize: 1 },
    face: { preset: 'round' }, skin: { color: '#f2ece0' }, hair: { style: 'bald', color: '#000000' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#f6f2ea' }, bottom: { style: 'trousers', color: '#8a6a4a' }, footwear: { style: 'boots', color: '#3a2a20' } },
  }, { hooks: { parts: { head() {}, hair() {} }, material: role => (role === 'skin' || role === 'warm' ? fur : undefined) } });
  const root = addGroup(THREE, scene, 'Goat baker', x, 0, z, yaw);
  root.add(character.root);
  const turn = createRigRotator(character), H = 1.75, r = H * .12;
  const head = addGroup(THREE, character.joints.get('head'), 'Goat head', 0, r * .7, r * .1);
  part(THREE, head, new THREE.IcosahedronGeometry(r, 3), fur, [0, 0, 0], [.9, 1, 1]);
  part(THREE, head, new THREE.IcosahedronGeometry(r * .55, 1), fur, [0, -r * .35, r * .75], [.8, .7, 1]);
  part(THREE, head, new THREE.IcosahedronGeometry(r * .12, 1), lambert(THREE, 0xe89aa0), [0, -r * .28, r * 1.28], [1.3, .8, .6]);
  const dark = lambert(THREE, 0x2a2420), horn = lambert(THREE, 0xc8b89a), white = lambert(THREE, 0xffffff);
  for (const s of [-1, 1]) {
    part(THREE, head, new THREE.IcosahedronGeometry(r * .17, 1), white, [s * r * .4, r * .18, r * .78], [1, 1, .5]);
    part(THREE, head, new THREE.BoxGeometry(r * .14, r * .06, r * .04), dark, [s * r * .4, r * .17, r * .86]); // sleepy goat pupils
    part(THREE, head, new THREE.TorusGeometry(r * .3, r * .07, 4, 10, Math.PI * 1.3), horn, [s * r * .45, r * .75, -r * .1], [1, 1, 1], [0, Math.PI / 2, s * .4]);
    part(THREE, head, new THREE.ConeGeometry(r * .18, r * .6, 4), fur, [s * r * 1, r * .15, 0], [1, 1, .4], [0, 0, s * 1.8]); // floppy ears
  }
  part(THREE, head, new THREE.ConeGeometry(r * .18, r * .45, 5), fur, [0, -r * .9, r * .6], [1, 1, 1], [Math.PI, 0, 0]); // a little beard
  part(THREE, head, new THREE.TorusGeometry(r * .18, r * .03, 4, 10, Math.PI), dark, [0, -r * .55, r * 1], [1, 1, 1], [-.3, 0, Math.PI]);
  // A tall baker's hat and an apron dusted with flour.
  part(THREE, head, new THREE.CylinderGeometry(r * .6, r * .55, r * .7, 10), white, [0, r * 1.05, 0]);
  part(THREE, head, new THREE.IcosahedronGeometry(r * .75, 1), white, [0, r * 1.5, 0], [1, .6, 1]);
  part(THREE, character.joints.get('hips'), new THREE.BoxGeometry(H * .2, H * .28, H * .015), white, [0, -H * .1, H * .11], [1, 1, 1], [-.08, 0, 0]);
  for (const side of ['left', 'right']) part(THREE, character.joints.get(`${side}Wrist`), new THREE.IcosahedronGeometry(H * .03, 1), fur, [0, -H * .03, 0]);
  // The bread stall: a counter with loaves, a basket, a striped awning (scenery, not part of his tap shape).
  const stall = addGroup(THREE, addGroup(THREE, scene, 'Bread stand', x, 0, z, yaw), 'Bread stall', 0, 0, .75);
  const wood = lambert(THREE, 0x9a6a40), crust = lambert(THREE, 0xc8843a), light = lambert(THREE, 0xe8b060);
  part(THREE, stall, new THREE.BoxGeometry(1.5, .9, .6), wood, [0, .45, 0]);
  for (let k = 0; k < 5; k++) part(THREE, stall, new THREE.IcosahedronGeometry(.1, 1), k % 2 ? crust : light, [-.55 + k * .27, .95, .05], [1.5, .8, 1]);
  part(THREE, stall, new THREE.CylinderGeometry(.18, .14, .18, 8), lambert(THREE, 0xb89060), [.5, 1, -.12]);
  for (const s of [-1, 1]) part(THREE, stall, new THREE.BoxGeometry(.06, 1.4, .06), wood, [s * .72, 1.6, .25]);
  for (let k = 0; k < 6; k++) part(THREE, stall, new THREE.BoxGeometry(.25, .04, .7), lambert(THREE, k % 2 ? 0xffffff : 0xd8503a), [-.62 + k * .25, 2.3, .1], [1, 1, 1], [-.3, 0, 0]);
  // The loaf he tosses and three rolls he juggles (in his hands' space).
  const loaf = part(THREE, root, new THREE.IcosahedronGeometry(.13, 1), crust, [0, 1.2, .45], [1.6, .8, 1], [0, 0, 0], 'Tossed loaf');
  const rolls = [0, 1, 2].map(k => part(THREE, root, new THREE.IcosahedronGeometry(.08, 1), light, [0, 1.2, .45], [1, 1, 1], [0, 0, 0], 'Roll'));
  for (const roll of rolls) roll.visible = false;
  const hit = createHitBox(THREE, root, { radius: .95, y: 1.1, name: 'goat baker hit area' });
  const at = new THREE.Vector3();
  let clock = x + z, w = { toss: 0, juggle: 0 }, want = { ...w }, flight = 0, juggleClock = 0;
  const reaction = createTapReaction({ duration: 2.4, variations: 2,
    apply(t, v) { want = { toss: v ? 0 : hold(t, 0, .85), juggle: v ? hold(t, 0, .85) : 0 }; flight = v ? 0 : t; },
    rest() { want = { toss: 0, juggle: 0 }; flight = 0; } });
  return {
    id: 'goat-baker', root, object: root, hit, character,
    onTap() { const v = reaction.trigger(); sound(v ? 'juggle' : 'bleat'); sparkles?.emit(root.localToWorld(at.set(0, 1.3, .5)), { amount: 8, spread: .3, speed: .5, size: .06, life: 1.2, tint: 0xffffff }); },
    update(dt) {
      reaction.update(dt);
      for (const key of Object.keys(w)) w[key] = ease(w[key], want[key], dt);
      const calm = calmOf(reducedMotion);
      clock += dt;
      character.reset();
      // Idle: kneading dough on the counter, nodding along.
      const knead = Math.sin(clock * 3) * calm * (1 - Math.max(w.toss, w.juggle));
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        turn(`${side}Shoulder`, -.9 + knead * .12 * sign - 1.2 * w.toss - 1 * w.juggle, 0, sign * .15);
        turn(`${side}Elbow`, -.9 - 1 * w.juggle + Math.sin(juggleClock + sign) * .4 * w.juggle);
      }
      turn('spine', .15 + knead * .03 - .15 * w.toss);
      turn('head', .1 - .5 * w.toss - .3 * w.juggle, Math.sin(clock * .5) * .15 * calm);
      // The loaf flies up and comes back; the rolls go round in a circle.
      const up = Math.sin(Math.PI * smooth(flight / .8)) * w.toss;
      loaf.position.set(0, 1.2 + up * 1.4, .45);
      loaf.rotation.z = smooth(flight / .8) * TAU * w.toss;
      juggleClock += dt * 7;
      rolls.forEach((roll, k) => {
        roll.visible = w.juggle > .05;
        const a = juggleClock + k * TAU / 3;
        roll.position.set(Math.cos(a) * .3, 1.55 + Math.sin(a) * .35 * w.juggle, .45);
      });
    },
    reset() { reaction.reset(); flight = 0; for (const key of Object.keys(w)) w[key] = want[key] = 0; },
  };
}

/**
 * The goose postman: a tall white goose in a blue cap with a satchel of letters.
 * Tap: a proud honk with a letter waved high, or a flap of the wings.
 */
export function createGoosePostman({ THREE, scene, sound = () => {}, reducedMotion, sparkles }, { x, z, yaw = 0 }) {
  const root = addGroup(THREE, scene, 'Goose postman', x, 0, z, yaw);
  const white = lambert(THREE, 0xf6f4ee), orange = lambert(THREE, 0xf08a2a), black = lambert(THREE, 0x1e1e1e), blue = lambert(THREE, 0x2f5a9a), bag = lambert(THREE, 0x8a5a34), paper = lambert(THREE, 0xf6efdc);
  const bob = addGroup(THREE, root, 'Goose body', 0, 0, 0);
  for (const s of [-1, 1]) { part(THREE, bob, new THREE.CylinderGeometry(.04, .04, .4, 5), orange, [s * .14, .2, 0]); part(THREE, bob, new THREE.BoxGeometry(.18, .04, .26), orange, [s * .14, .02, .06]); }
  part(THREE, bob, strandGeometry(THREE, [[0, 1.02, -.62], [0, .86, -.45], [0, .74, -.15], [0, .72, .15], [0, .88, .36]], [.03, .22, .4, .4, .2], { sides: 14, flat: 1.06 }), white);
  const wings = [-1, 1].map(s => { const wing = addGroup(THREE, bob, 'Goose wing', s * .34, .85, -.05); part(THREE, wing, new THREE.IcosahedronGeometry(.3, 1), white, [0, -.15, 0], [.25, .8, .7]); return { wing, s }; });
  const neck = addGroup(THREE, bob, 'Goose neck', 0, 1.05, .15);
  part(THREE, neck, strandGeometry(THREE, [[0, -.14, -.04], [0, .06, .04], [0, .24, .05], [0, .42, .01], [0, .5, .03]], [.2, .13, .095, .09, .1], { sides: 10 }), white);
  const head = addGroup(THREE, neck, 'Goose head', 0, .48, .02);
  part(THREE, head, new THREE.IcosahedronGeometry(.14, 1), white);
  part(THREE, head, strandGeometry(THREE, [[0, 0, .1], [0, -.02, .2], [0, -.03, .31]], [.075, .055, .03], { sides: 8, flat: .6 }), orange);
  for (const s of [-1, 1]) part(THREE, head, new THREE.IcosahedronGeometry(.025, 0), black, [s * .09, .04, .08]);
  part(THREE, head, new THREE.CylinderGeometry(.15, .15, .08, 10), blue, [0, .12, -.01]);
  part(THREE, head, new THREE.BoxGeometry(.18, .02, .12), blue, [0, .09, .12]);
  part(THREE, bob, new THREE.BoxGeometry(.32, .26, .12), bag, [.3, .6, .25], [1, 1, 1], [0, -.4, 0]);
  part(THREE, bob, new THREE.BoxGeometry(.04, .7, .1), bag, [0, .85, .25], [1, 1, 1], [0, 0, -.7]);
  for (let k = 0; k < 3; k++) part(THREE, bob, new THREE.BoxGeometry(.2, .04, .1), paper, [.3, .76 + k * .03, .25], [1, 1, 1], [0, -.4, 0]);
  const letter = part(THREE, root, new THREE.BoxGeometry(.24, .16, .02), paper, [0, 1.6, .4], [1, 1, 1], [0, 0, 0], 'Letter');
  letter.visible = false;
  const hit = createHitBox(THREE, root, { radius: .8, y: .9, name: 'goose hit area' });
  const at = new THREE.Vector3();
  let clock = x + z, w = { honk: 0, flap: 0 }, want = { ...w }, flapClock = 0;
  const reaction = createTapReaction({ duration: 2.2, variations: 2,
    apply(t, v) { want = { honk: v ? 0 : hold(t, 0, .8), flap: v ? hold(t, 0, .8) : 0 }; },
    rest() { want = { honk: 0, flap: 0 }; } });
  return {
    id: 'goose', root, object: root, hit,
    onTap() { const v = reaction.trigger(); sound(v ? 'flap' : 'honk'); if (!v) sparkles?.emit(root.localToWorld(at.set(0, 1.8, .3)), { amount: 6, spread: .2, speed: .6, size: .06, life: 1, tint: 0xfff6d0 }); },
    update(dt) {
      reaction.update(dt);
      for (const key of Object.keys(w)) w[key] = ease(w[key], want[key], dt);
      const calm = calmOf(reducedMotion);
      clock += dt;
      flapClock += dt * 9;
      // Idle: a waddle on the spot, the head bobbing.
      bob.rotation.z = Math.sin(clock * 3) * .06 * calm;
      neck.rotation.x = Math.sin(clock * 1.5) * .1 * calm - .35 * w.honk;
      head.rotation.x = .3 * w.honk;
      for (const { wing, s } of wings) wing.rotation.z = s * (.1 + w.flap * (.9 + Math.sin(flapClock) * .5) + w.honk * .3);
      bob.position.y = Math.abs(Math.sin(flapClock)) * .12 * w.flap * calm;
      letter.visible = w.honk > .1;
      letter.position.set(.35, 1.3 + w.honk * .5, .35);
      letter.rotation.z = Math.sin(clock * 4) * .3 * w.honk;
    },
    reset() { reaction.reset(); for (const key of Object.keys(w)) w[key] = want[key] = 0; },
  };
}

/**
 * Mother duck and three ducklings in a row, walking a little loop to school. Tap:
 * they all quack and hurry along, the ducklings hopping.
 */
export function createDuckFamily({ THREE, scene, sound = () => {}, reducedMotion }, { x, z, radius = 1.1 }) {
  const root = addGroup(THREE, scene, 'Duck family', x, 0, z);
  const make = (size, body, cap) => {
    const duck = addGroup(THREE, root, 'Duck', 0, 0, 0);
    part(THREE, duck, strandGeometry(THREE, [[0, size * 1.5, -size * 1.45], [0, size * 1.15, -size * .9], [0, size * .92, -size * .1], [0, size * 1.02, size * .6], [0, size * 1.3, size * .9]], [size * .06, size * .5, size * .82, size * .62, size * .2], { sides: 12, flat: 1.05 }), lambert(THREE, body));
    for (const s of [-1, 1]) part(THREE, duck, new THREE.IcosahedronGeometry(size * .55, 2), lambert(THREE, body), [s * size * .72, size * 1.08, -size * .2], [.28, .62, 1.15], [.12, 0, 0]); // folded wings
    for (const s of [-1, 1]) part(THREE, duck, new THREE.IcosahedronGeometry(size * .22, 1), lambert(THREE, 0xf0a030), [s * size * .32, size * .08, size * .1], [.9, .3, 1.5]); // feet
    part(THREE, duck, new THREE.IcosahedronGeometry(size * .58, 2), lambert(THREE, body), [0, size * 1.82, size * .6]);
    part(THREE, duck, new THREE.ConeGeometry(size * .2, size * .5, 5).rotateX(Math.PI / 2), lambert(THREE, 0xf0a030), [0, size * 1.7, size * 1.15], [1.4, .6, 1]);
    for (const s of [-1, 1]) part(THREE, duck, new THREE.IcosahedronGeometry(size * .1, 0), lambert(THREE, 0x1e1e1e), [s * size * .3, size * 1.9, size * .95]);
    if (cap) part(THREE, duck, new THREE.CylinderGeometry(size * .5, size * .5, size * .2, 8), lambert(THREE, cap), [0, size * 2.3, size * .5]);
    return duck;
  };
  const ducks = [make(.32, 0xf6f4ee, 0x3a7ac0), make(.17, 0xf6d84a), make(.17, 0xf6d84a), make(.17, 0xf6d84a)];
  const hit = createHitBox(THREE, root, { radius: radius + .4, y: .4, name: 'ducks hit area' });
  let a = 0, w = 0, want = 0, hop = 0;
  const reaction = createTapReaction({ duration: 2.2, variations: 1, apply(t) { want = hold(t, 0, .8); }, rest() { want = 0; } });
  const family = {
    id: 'ducks', root, object: root, hit,
    onTap() { reaction.trigger(); sound('quack'); },
    update(dt) {
      reaction.update(dt);
      w = ease(w, want, dt);
      const calm = calmOf(reducedMotion);
      a += dt * (.35 + w * .5) * calm;
      hop += dt * 10;
      ducks.forEach((duck, k) => {
        const b = a - k * .55;
        duck.position.set(Math.sin(b) * radius, k ? Math.abs(Math.sin(hop + k)) * .08 * (.3 + w) : 0, Math.cos(b) * radius);
        duck.rotation.y = b + Math.PI / 2;
        duck.rotation.z = Math.sin(hop * .5 + k) * .08 * calm;
      });
    },
    reset() { reaction.reset(); w = want = 0; },
  };
  family.update(0); // in their row from the start
  return family;
}

/**
 * A hedgehog flower seller pushing a little cart of flowers. Tap: he curls into a
 * spiky ball and rolls a turn round his cart, or the flowers in the cart pop up.
 */
export function createHedgehogCart({ THREE, scene, sound = () => {}, reducedMotion, sparkles }, { x, z, yaw = 0 }) {
  const root = addGroup(THREE, scene, 'Hedgehog flower cart', x, 0, z, yaw);
  const brown = lambert(THREE, 0x6a4a30), face = lambert(THREE, 0xd8b088), wood = lambert(THREE, 0xa87a4a), black = lambert(THREE, 0x1e1e1e);
  // The cart, full of flowers.
  const cart = addGroup(THREE, root, 'Flower cart', .55, 0, 0);
  part(THREE, cart, new THREE.BoxGeometry(1.1, .4, .7), wood, [0, .55, 0]);
  for (const s of [-1, 1]) part(THREE, cart, new THREE.CylinderGeometry(.25, .25, .06, 10).rotateX(Math.PI / 2), lambert(THREE, 0x6a4a2a), [0, .25, s * .38]);
  part(THREE, cart, new THREE.BoxGeometry(.05, .05, .7), wood, [-.75, .8, 0]);
  const blooms = [];
  const colors = [0xe8404a, 0xf2c23a, 0xf08aa0, 0x8a6ad0, 0xffffff].map(c => lambert(THREE, c));
  for (let k = 0; k < 12; k++) {
    const bloom = addGroup(THREE, cart, 'Flower', -.4 + (k % 4) * .27, .78, -.2 + Math.floor(k / 4) * .2);
    part(THREE, bloom, new THREE.CylinderGeometry(.01, .01, .2, 4), lambert(THREE, 0x4f8a3a), [0, .1, 0]);
    part(THREE, bloom, new THREE.IcosahedronGeometry(.06, 0), colors[k % 5], [0, .22, 0]);
    blooms.push({ bloom, k });
  }
  // The hedgehog, upright, with a spiky back and a straw hat.
  const hog = addGroup(THREE, root, 'Hedgehog', -.35, 0, 0);
  const ball = addGroup(THREE, hog, 'Hedgehog body', 0, .42, 0);
  part(THREE, ball, new THREE.IcosahedronGeometry(.32, 1), face, [0, 0, .06], [.85, 1, .8]);
  part(THREE, ball, new THREE.IcosahedronGeometry(.3, 2), brown, [0, .01, -.06], [1, 1.04, .86]);
  const spine = new THREE.ConeGeometry(.035, .17, 5).translate(0, .07, 0), straight = new THREE.Vector3(0, 1, 0), out = new THREE.Vector3();
  for (let k = 0; k < 64; k++) { // spines all over his back, each pointing out
    const y = 1 - (k + .5) / 32, a = k * 2.39996, flat = Math.sqrt(1 - y * y), zz = Math.cos(a) * flat;
    if (zz > .25) continue;
    out.set(Math.sin(a) * flat, y, zz);
    part(THREE, ball, spine, brown, [out.x * .28, .01 + out.y * .29, -.06 + out.z * .24]).quaternion.setFromUnitVectors(straight, out.addScaledVector(straight, .25).normalize());
  }
  const snout = part(THREE, ball, new THREE.ConeGeometry(.07, .18, 6).rotateX(Math.PI / 2), face, [0, .08, .32]);
  part(THREE, ball, new THREE.IcosahedronGeometry(.03, 0), black, [0, .08, .42]);
  for (const s of [-1, 1]) part(THREE, ball, new THREE.IcosahedronGeometry(.025, 0), black, [s * .1, .17, .26]);
  part(THREE, ball, new THREE.CylinderGeometry(.22, .24, .03, 10), lambert(THREE, 0xe8c45a), [0, .33, 0]);
  part(THREE, ball, new THREE.CylinderGeometry(.11, .13, .1, 10), lambert(THREE, 0xe8c45a), [0, .38, 0]);
  for (const s of [-1, 1]) part(THREE, hog, new THREE.CylinderGeometry(.04, .04, .16, 5), face, [s * .1, .08, 0]);
  void snout;
  const hit = createHitBox(THREE, root, { radius: .85, y: .5, name: 'hedgehog hit area' });
  hit.position.x = .2;
  const at = new THREE.Vector3();
  let clock = x + z, w = { curl: 0, bloom: 0 }, want = { ...w }, roll = 0;
  const reaction = createTapReaction({ duration: 2.4, variations: 2,
    apply(t, v) { want = { curl: v ? 0 : hold(t, 0, .8), bloom: v ? hold(t, 0, .8) : 0 }; },
    rest() { want = { curl: 0, bloom: 0 }; } });
  return {
    id: 'hedgehog', root, object: root, hit,
    onTap() { const v = reaction.trigger(); sound(v ? 'blooms' : 'roll'); if (v) sparkles?.emit(cart.localToWorld(at.set(0, 1, 0)), { amount: 12, spread: .4, speed: .6, size: .06, life: 1.3, tint: 0xffb0c0 }); },
    update(dt) {
      reaction.update(dt);
      for (const key of Object.keys(w)) w[key] = ease(w[key], want[key], dt);
      const calm = calmOf(reducedMotion);
      clock += dt;
      // Idle: rocking the cart gently to and fro.
      cart.position.x = .55 + Math.sin(clock * 1.2) * .04 * calm;
      // Curl into a spiky ball and roll a little loop.
      if (w.curl > .3 && !reducedMotion?.()) roll += dt * 6 * w.curl;
      else roll += Math.max(-dt * 3, Math.min(dt * 3, (Math.round(roll / TAU) * TAU - roll) * Math.min(1, dt * 3)));
      ball.scale.set(1, 1 - w.curl * .25, 1);
      ball.rotation.x = roll;
      hog.position.set(-.35 - Math.sin(roll / 2) * .15 * w.curl, 0, 0);
      for (const { bloom, k } of blooms) bloom.scale.setScalar(1 + w.bloom * (.6 + (k % 3) * .2));
    },
    reset() { reaction.reset(); roll = 0; for (const key of Object.keys(w)) w[key] = want[key] = 0; },
  };
}
