import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { addGroup } from '../../core/geometry.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { addPainted, grainTexture, leafGeometry, loftGeometry, rowsOf, shellGeometry, strandGeometry } from './finish.js';

// The characters of "Pinocchio", all original designs in this story's low poly style:
// Pinocchio (one child rig: a wooden puppet, later a real boy; only materials and
// details swap), Geppetto, Chirp the cricket, Stella the star fairy, Bruno the bear
// and Big Blue the whale. Humans and the bear use the Universal Humanoid body and
// rig; Pinocchio and Bruno wear a head of their own on the head joint (a carved
// puppet head, a bear head), the documented exception of this story.
const TAU = Math.PI * 2;
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const hold = (t, a, b, edge = .2) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));
/** Eases a weight toward its target, so a restarted reaction never jumps. */
const ease = (value, target, dt, rate = 7, speed = 2.4) => value + Math.max(-dt * speed, Math.min(dt * speed, (target - value) * Math.min(1, dt * rate))); // never faster than `speed` per second
const lambert = (THREE, color, extra = {}) => new THREE.MeshLambertMaterial({ color, ...extra });
const glow = (THREE, color, intensity = .9) => new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: intensity });
const part = (THREE, parent, geometry, material, [x, y, z] = [0, 0, 0], [sx, sy, sz] = [1, 1, 1], [rx, ry, rz] = [0, 0, 0], name = '') => {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z); mesh.scale.set(sx, sy, sz); mesh.rotation.set(rx, ry, rz);
  if (name) mesh.name = name;
  parent.add(mesh);
  return mesh;
};

export const LOOKS = Object.freeze({
  pinocchio: Object.freeze({ height: 1.3, wood: 0xe8c48e, woodDark: 0xb8895a, skin: 0xf6cfae, hat: 0x7f8a3a, band: 0xe98a2e, leaf: 0x5fa84a,
    bow: 0xe2b23a, shirt: '#f4ecd8', vest: 0x5fae4a, shorts: '#c25a32', patch: 0xe0a060, shoes: '#7a4a2a', eyes: 0x3f8fd8, cheek: 0xff7a6a, carvedHair: 0x2a2220, curls: 0x7a4a26 }),
  geppetto: Object.freeze({ height: 2, skin: '#f0c4a0', hair: '#f2f0ea', shirt: '#efe2c2', vest: 0x6a7a44, apron: 0x8a5a34, trousers: '#55565e', shoes: '#4a3424', beret: 0x6a4428 }),
  bruno: Object.freeze({ height: 2.25, fur: 0x8a5a36, muzzle: 0xd9b48a, shirt: '#f2e6cc', vest: 0xc0392b, trousers: '#3f4a6a', shoes: '#3a2a20', bow: 0xf2c84a }),
  stella: Object.freeze({ height: 1.36, skin: '#d9fbf4', dress: 0x8fe8d8, light: 0xc8fff4, hair: 0xe8fff8, star: 0xffe27a }),
});

/** White cartoon gloves over both hands (Pinocchio's puppet hands): three round fingers, a thumb and a rolled cuff. */
function addGloves(THREE, character, size) {
  const white = lambert(THREE, 0xffffff, { flatShading: false }), ball = new THREE.IcosahedronGeometry(1, 2), finger = new THREE.CapsuleGeometry(1, 1.5, 3, 7), cuffShape = new THREE.TorusGeometry(1, .34, 5, 12).rotateX(Math.PI / 2);
  return ['left', 'right'].map(side => {
    const hand = character.joints.get(`${side}Wrist`), glove = addGroup(THREE, hand, 'Glove'), inward = side === 'left' ? -1 : 1;
    part(THREE, glove, ball, white, [0, -size * .55, 0], [size * 1.05, size * 1.15, size * .8]);
    for (let k = 0; k < 3; k++) part(THREE, glove, finger, white, [(k - 1) * size * .62, -size * 1.5, size * .1], [size * .33, size * .36, size * .33], [-.22, 0, (k - 1) * .2]);
    part(THREE, glove, finger, white, [inward * size * .98, -size * .72, size * .42], [size * .31, size * .32, size * .31], [-.5, 0, inward * .75]); // the thumb
    part(THREE, glove, cuffShape, white, [0, size * .3, 0], [size * .8, size * .8, size * .8]);
    return glove;
  });
}

/** Pinocchio's carved head: a ball with full cheeks and a small chin; `grain` paints fine rings of pine on it. */
function carvedFace(THREE, r) {
  const geometry = new THREE.IcosahedronGeometry(r, 5), p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / r, y = p.getY(i) / r, z = p.getZ(i) / r, low = smooth((-.15 - y) / .85);
    const cheek = Math.exp(-((Math.abs(x) - .58) ** 2 + (y + .3) ** 2 + (z - .66) ** 2) / .07) * .045;
    p.setXYZ(i, r * x * (1 - .17 * low + cheek), r * (y - .05 * low), r * z * (1 + cheek * .5));
  }
  return geometry;
}

/**
 * The nose that grows: a wooden peg on a pivot at the face. `grow()` pushes it out
 * one step ("boing", with a little overshoot); at `leafAt` steps a sprig of leaves
 * sprouts and a sparrow lands on the tip; `pop()` shrinks it back short.
 */
// `lie` (scene 5): four long steps; twigs and leaves at 3, two sparrows at 4.
function createNose(THREE, parent, { r, wood, leafColor, lie = false, maxSteps = lie ? 4 : 3, leafAt = 3, birdAt = lie ? 4 : leafAt }) {
  const pivot = addGroup(THREE, parent, 'Nose', 0, -r * .05, r * .92);
  const peg = part(THREE, pivot, new THREE.CylinderGeometry(r * .095, r * .13, 1, 12, lie ? 8 : 1).rotateX(Math.PI / 2).translate(0, 0, .5), wood, [0, 0, 0], [1, 1, r * .42], [0, 0, 0], 'Nose peg');
  const tip = part(THREE, pivot, new THREE.IcosahedronGeometry(r * .1, 2), wood, [0, 0, r * .42], [1, 1, 1], [0, 0, 0], 'Nose tip');
  const sprig = addGroup(THREE, pivot, 'Nose leaves');
  const leaf = lambert(THREE, leafColor), leafShape = leafGeometry(THREE, r * .36, r * .2).rotateZ(-Math.PI / 2);
  leaf.side = THREE.DoubleSide;
  for (const [a, y] of [[.6, .05], [-.5, .08], [2.4, .02]]) part(THREE, sprig, leafShape, leaf, [Math.cos(a) * r * .1, r * .1 + y * r, 0], [1, .35, 1], [0, a, .5]);
  sprig.visible = false;
  const bird = addGroup(THREE, pivot, 'Sparrow');
  const brown = lambert(THREE, 0xa87448), leafBrown = lambert(THREE, 0x7a4e30, { side: THREE.DoubleSide }), cream = lambert(THREE, 0xf2dcb4), beak = lambert(THREE, 0xf0b030), dark = lambert(THREE, 0x222222);
  part(THREE, bird, strandGeometry(THREE, [[0, .27, -.24], [0, .2, -.12], [0, .18, .03], [0, .25, .13], [0, .34, .16]].map(p => p.map(n => n * r)), [.05, .14, .185, .15, .1].map(n => n * r), { sides: 10 }), brown); // a plump little body
  part(THREE, bird, new THREE.IcosahedronGeometry(r * .15, 2), cream, [0, r * .15, r * .1], [.85, .85, .9]);
  part(THREE, bird, new THREE.IcosahedronGeometry(r * .135, 2), brown, [0, r * .4, r * .14]);
  part(THREE, bird, new THREE.IcosahedronGeometry(r * .085, 1), cream, [0, r * .355, r * .2], [1.1, .8, .8]);
  part(THREE, bird, new THREE.ConeGeometry(r * .038, r * .11, 6).rotateX(Math.PI / 2), beak, [0, r * .39, r * .31]);
  for (const s of [-1, 1]) { part(THREE, bird, new THREE.IcosahedronGeometry(r * .028, 1), dark, [s * r * .08, r * .435, r * .24]); part(THREE, bird, new THREE.CylinderGeometry(r * .012, r * .012, r * .1, 4), beak, [s * r * .05, r * .04, r * .03]); }
  const feather = leafGeometry(THREE, r * .34, r * .17).rotateX(-Math.PI / 2 - .25), tailFeather = leafGeometry(THREE, r * .34, r * .13).rotateX(-Math.PI / 2 + .35);
  const wings = [-1, 1].map(s => part(THREE, bird, feather, leafBrown, [s * r * .15, r * .28, r * .12], [1, 1, 1], [0, 0, s * .3], 'Sparrow wing'));
  for (const s of [-1, 1]) part(THREE, bird, tailFeather, leafBrown, [0, r * .24, -r * .2], [1, 1, 1], [0, s * .16, 0]);
  bird.visible = false;
  // The lie extras: side twigs with leaves, and a second bird.
  let twigs = null, bird2 = null;
  if (lie) {
    twigs = addGroup(THREE, pivot, 'Nose twigs');
    for (const [s, a] of [[1, .7], [-1, -.6]]) {
      const twig = addGroup(THREE, twigs, 'Twig', 0, 0, 0);
      part(THREE, twig, new THREE.CylinderGeometry(r * .035, r * .05, r * .7, 5).translate(0, r * .35, 0), wood, [0, 0, 0], [1, 1, 1], [.4, 0, -s * .9]);
      for (const k of [0, 1]) part(THREE, twig, leafShape, leaf, [s * r * (.35 + k * .2), r * (.35 + k * .15), r * .1], [1, .35, 1], [0, a + k, .5]);
    }
    for (let k = 0; k < 4; k++) part(THREE, twigs, leafShape, leaf, [Math.cos(k * 1.7) * r * .12, r * .12, (k - 1.5) * r * .35], [1, .35, 1], [0, k * 1.7, .5]);
    twigs.visible = false;
    bird2 = bird.clone();
    bird2.name = 'Second sparrow';
    pivot.add(bird2);
  }
  const wings2 = bird2 ? wings.map(w => bird2.children[bird.children.indexOf(w)]) : []; // the clone's wings, at the same places
  let steps = 0, length = 0, target = 0, wobble = 0, wobbleClock = 0, leafGrow = 0, perch = 0, flap = 0, popping = 0, twigGrow = 0, perch2 = 0;
  const base = r * .42, step = lie ? r * 1.6 : r * 1.1;
  return {
    pivot, peg, tip,
    get steps() { return steps; },
    get length() { return length; },
    grow() { steps = Math.min(maxSteps, steps + 1); target = steps * step; wobble = 1; wobbleClock = 0; return steps; },
    pop() { steps = 0; target = 0; wobble = .6; wobbleClock = 0; popping = 1; },
    reset() { steps = 0; length = target = wobble = leafGrow = perch = popping = twigGrow = perch2 = 0; },
    update(dt) {
      length = ease(length, target, dt, 6);
      wobbleClock += dt * 11;
      wobble = Math.max(0, wobble - dt * 1.4);
      const boing = Math.sin(wobbleClock) * wobble * .12; // a springy overshoot, fading
      const total = base + length * (1 + boing);
      peg.scale.z = total;
      tip.position.z = total;
      const leafy = steps >= leafAt ? 1 : 0;
      leafGrow = ease(leafGrow, leafy, dt, 4);
      perch = ease(perch, steps >= birdAt ? 1 : 0, dt, 2.5);
      sprig.visible = leafGrow > .02;
      sprig.position.z = total * .8;
      sprig.scale.setScalar(Math.max(.01, leafGrow));
      bird.visible = perch > .02;
      flap += dt * 14;
      const landing = 1 - perch;
      bird.position.set(0, r * .08 + landing * r * 1.6, total * .92 - landing * r * .6);
      bird.rotation.y = Math.sin(flap * .11) * .5 * perch; bird.position.y += Math.max(0, Math.sin(flap * .23) - .8) * r * .5 * perch; // looks about, hops
      for (const [k, w] of wings.entries()) w.rotation.z = (k ? 1 : -1) * (.3 + Math.sin(flap) * .8 * landing);
      popping = Math.max(0, popping - dt * 3);
      tip.scale.setScalar(1 + Math.sin(Math.PI * popping) * .5);
      if (lie) {
        twigGrow = ease(twigGrow, steps >= leafAt ? 1 : 0, dt, 4);
        perch2 = ease(perch2, steps >= birdAt ? 1 : 0, dt, 2);
        twigs.visible = twigGrow > .02;
        twigs.position.z = total * .55;
        twigs.scale.setScalar(Math.max(.01, twigGrow));
        const away = 1 - perch2;
        bird2.visible = perch2 > .02;
        bird2.position.set(r * .2 + away * r * 1.2, r * .4 + away * r * 2, total * .55);
        bird2.rotation.y = -.5 - Math.sin(flap * .09 + 2) * .5 * perch2; bird2.position.y -= r * .2 * perch2;
        for (const [k, w] of wings2.entries()) w.rotation.z = (k ? 1 : -1) * (.3 + Math.sin(flap + 1) * .8 * away);
      }
    },
  };
}

/**
 * Pinocchio. One child rig with two looks: the wooden puppet (pine wood, ball
 * joints, carved black hair, a peg nose, white gloves) and, after `becomeBoy()`,
 * a real boy (soft skin, brown curls, a small round nose, bare hands); the clothes
 * stay the same: an olive straw hat with an orange band and a leaf, a mustard bow,
 * an ivory shirt, a leaf-green vest and brick-orange shorts with a patch.
 *
 * `alive: false` (scene 1) keeps him a still puppet: a tap tilts his head by
 * itself and he blinks once. Alive, a tap makes him jump and dance with clacking
 * joints, or wave. `noseTarget()` gives the nose its own tap target.
 */
export function createPinocchio({ THREE, scene, sound = () => {}, reducedMotion = () => false }, { x = 0, y = 0, z = 0, yaw = 0, scale = 1, alive = true, human = false, pedestal = 0, book = false, show = false, lie = false, lively = false, parent = scene } = {}) {
  const look = LOOKS.pinocchio;
  const skin = lambert(THREE, human ? look.skin : look.wood);
  skin.userData.recolors = true; // wood becomes skin (becomeBoy), also after core/merge-parts.js
  const character = createHumanoidCharacter({
    version: 1, id: 'pinocchio',
    body: { preset: 'slim', height: look.height, headSize: 1, armThickness: .78, legThickness: .8, handSize: 1.15 },
    face: { preset: 'round', expression: 'smile' },
    skin: { color: '#e8c48e' }, hair: { style: 'bald', color: '#2a2220' },
    clothing: { top: { style: 't_shirt', color: look.shirt }, bottom: { style: 'shorts', color: look.shorts }, footwear: { style: 'shoes', color: look.shoes } },
  }, { hooks: { parts: { head() {}, hair() {} }, material: role => (role === 'skin' || role === 'warm' ? skin : undefined) } });
  const root = addGroup(THREE, parent, 'Pinocchio', x, y, z, yaw);
  root.scale.setScalar(scale);
  root.add(character.root);
  const turn = createRigRotator(character), H = look.height, r = H * .17;
  let stoneStep = null;
  if (pedestal) { // a round stone step under his feet (part of him, so it turns and taps with him; it stays put when the story walks him off)
    const step = stoneStep = addGroup(THREE, root, 'Stone step', 0, 0, 0);
    part(THREE, step, new THREE.CylinderGeometry(.42, .48, pedestal, 10), lambert(THREE, 0xcdbda6), [0, pedestal / 2, 0]);
    part(THREE, step, new THREE.CylinderGeometry(.44, .44, .05, 10), lambert(THREE, 0xb8a890), [0, pedestal - .02, 0]);
  }
  const stand = pedestal;
  character.root.position.y = stand; // on the step from the start
  const wood = lambert(THREE, look.woodDark), white = lambert(THREE, 0xffffff), black = lambert(THREE, 0x1e1a1a);

  // The big round head: blue eyes with lids that blink, red cheeks, a smile, little ears.
  const head = addGroup(THREE, character.joints.get('head'), 'Pinocchio head', 0, r * .85, r * .06);
  // Fine pine grain on the puppet's face; the real boy gets the plain, soft skin.
  const grain = grainTexture(THREE, { size: 64, low: 226 });
  grain.repeat.set(1, 2); grain.rotation = Math.PI / 2;
  const pine = lambert(THREE, look.wood, { flatShading: false, map: grain }), soft = lambert(THREE, look.skin, { flatShading: false });
  const face = part(THREE, head, carvedFace(THREE, r), pine, [0, 0, 0], [1, 1, .96], [0, 0, 0], 'Face');
  const eyeWhite = lambert(THREE, 0xffffff, { flatShading: false }), iris = lambert(THREE, look.eyes, { flatShading: false });
  const eyes = [-1, 1].map(s => {
    const eye = addGroup(THREE, head, 'Eye', s * r * .36, r * .14, r * .84);
    part(THREE, eye, new THREE.IcosahedronGeometry(r * .21, 2), eyeWhite, [0, 0, 0], [1, 1.22, .55]);
    part(THREE, eye, new THREE.IcosahedronGeometry(r * .125, 2), iris, [0, -r * .02, r * .075], [1, 1.12, .5]);
    part(THREE, eye, new THREE.IcosahedronGeometry(r * .07, 1), black, [0, -r * .02, r * .115], [1, 1.1, .5]);
    part(THREE, eye, new THREE.IcosahedronGeometry(r * .032, 1), eyeWhite, [-r * .045, r * .04, r * .145]);
    part(THREE, eye, new THREE.IcosahedronGeometry(r * .016, 0), eyeWhite, [r * .04, -r * .06, r * .14]);
    return eye;
  });
  const lids = eyes.map(eye => { const lid = part(THREE, eye, new THREE.IcosahedronGeometry(r * .21, 1), skin, [0, r * .16, r * .02], [1.05, .25, .65], [0, 0, 0], 'Eyelid'); return lid; });
  // Still only a puppet: the lids are down, each with a lash line.
  const shutLines = eyes.map(eye => { const line = addGroup(THREE, eye, 'Closed eye'); part(THREE, line, new THREE.TorusGeometry(r * .14, r * .025, 4, 10, Math.PI), black, [0, 0, r * .2], [1, .55, 1], [0, 0, Math.PI]); line.visible = false; return line; });
  const brows = [], rosy = lambert(THREE, look.cheek, { flatShading: false }), lip = lambert(THREE, 0x8a2a2a);
  for (const s of [-1, 1]) {
    part(THREE, head, new THREE.IcosahedronGeometry(r * .15, 2), rosy, [s * r * .6, -r * .28, r * .72], [1, .8, .34], [0, s * .6, 0]);
    brows.push(part(THREE, head, strandGeometry(THREE, [[-r * .15, -r * .03, -r * .02], [0, r * .03, 0], [r * .15, -r * .03, -r * .02]], [r * .018, r * .036, r * .018]), black, [s * r * .36, r * .47, r * .82], [1, 1, 1], [0, s * .25, -s * .15], 'Brow'));
    part(THREE, head, new THREE.IcosahedronGeometry(r * .17, 1), skin, [s * r * .98, -r * .05, 0], [.5, 1, .8]); // ears
  }
  // The mouth: a smile line, an open laugh (talking, singing, dancing) and a small sad bow.
  const smile = part(THREE, head, new THREE.TorusGeometry(r * .24, r * .034, 5, 16, Math.PI), lip, [0, -r * .42, r * .86], [1, .8, 1], [-.3, 0, Math.PI], 'Smile');
  const laugh = addGroup(THREE, head, 'Laugh', 0, -r * .4, r * .895);
  laugh.rotation.x = -.34;
  part(THREE, laugh, new THREE.CircleGeometry(r * .23, 16, Math.PI, Math.PI), lip);
  part(THREE, laugh, new THREE.CircleGeometry(r * .12, 12), lambert(THREE, 0xe8787a), [0, -r * .14, r * .006], [1, .62, 1]);
  part(THREE, laugh, new THREE.BoxGeometry(r * .32, r * .05, r * .012), eyeWhite, [0, -r * .03, r * .006]);
  laugh.visible = false;
  const frown = part(THREE, head, new THREE.TorusGeometry(r * .15, r * .032, 5, 12, Math.PI), lip, [0, -r * .54, r * .83], [1, .7, 1], [.35, 0, 0], 'Sad mouth');
  frown.visible = false;

  // Hair: carved and painted black on the puppet; soft brown curls on the real boy.
  const carved = addGroup(THREE, head, 'Carved hair');
  part(THREE, carved, new THREE.IcosahedronGeometry(r * 1.03, 1), lambert(THREE, look.carvedHair), [0, r * .25, -r * .08], [1.02, .85, 1]);
  for (const s of [-1, 0, 1]) part(THREE, carved, new THREE.ConeGeometry(r * .14, r * .3, 4), lambert(THREE, look.carvedHair), [s * r * .3, r * .55, r * .78], [1, 1, .6], [1.2, 0, s * .3]);
  const curls = addGroup(THREE, head, 'Curls');
  const curl = lambert(THREE, look.curls), ball = new THREE.IcosahedronGeometry(r * .3, 1);
  for (let k = 0; k < 11; k++) { const a = k / 11 * TAU; part(THREE, curls, ball, curl, [Math.sin(a) * r * .78, r * .45 + Math.cos(a * 2) * r * .08, Math.cos(a) * r * .7 - r * .1]); }
  part(THREE, curls, new THREE.IcosahedronGeometry(r * 1.02, 1), curl, [0, r * .3, -r * .12], [1, .7, 1]);

  // Noses: the peg that grows (puppet) and a small round button (the real boy).
  const nose = createNose(THREE, head, { r, wood: skin, leafColor: look.leaf, lie });
  const button = part(THREE, head, new THREE.IcosahedronGeometry(r * .12, 1), skin, [0, -r * .05, r * .98], [1, .9, .9], [0, 0, 0], 'Button nose');

  // The olive-green straw hat with an orange band and a leaf (not a feather).
  const hat = addGroup(THREE, head, 'Straw hat', 0, r * .78, -r * .05);
  hat.rotation.x = -.12;
  const straw = lambert(THREE, look.hat, { flatShading: false }), lathe = (rows, n = 20) => new THREE.LatheGeometry(rows.map(([a, h]) => new THREE.Vector2(a * r, h * r)), n);
  // The brim curls up at its edge; the crown is domed, with woven rows of straw.
  part(THREE, hat, lathe([[.72, -.05], [1.15, -.07], [1.42, -.03], [1.52, .07], [1.5, .11], [1.4, .04], [1.14, .0], [.72, .02]]), straw);
  part(THREE, hat, lathe([[.9, 0], [.88, .2], [.82, .5], [.74, .66], [.55, .78], [.28, .84], [0, .85]]), straw);
  for (const [a, h] of [[.87, .34], [.83, .5], [.68, .73], [.42, .83]]) part(THREE, hat, new THREE.TorusGeometry(a * r, r * .018, 3, 18).rotateX(Math.PI / 2), straw, [0, h * r, 0]);
  for (const a of [1.02, 1.28]) part(THREE, hat, new THREE.TorusGeometry(a * r, r * .016, 3, 20).rotateX(Math.PI / 2), straw, [0, -r * .005, 0]);
  part(THREE, hat, lathe([[.91, .03], [.93, .05], [.92, .2], [.89, .22]]), lambert(THREE, look.band, { flatShading: false, side: THREE.DoubleSide }));
  part(THREE, hat, leafGeometry(THREE, r * .75, r * .34), lambert(THREE, look.leaf, { side: THREE.DoubleSide }), [r * .78, r * .12, r * .42], [1, 1, 1], [-.1, .7, -.75], 'Hat leaf');

  // A big mustard bow at the neck, a leaf-green vest, a patch on the shorts.
  const neck = character.joints.get('neck'), chest = character.joints.get('chest'), hips = character.joints.get('hips');
  const bow = lambert(THREE, look.bow);
  const loop = new THREE.IcosahedronGeometry(1, 1);
  for (const s of [-1, 1]) {
    part(THREE, neck, loop, bow, [s * H * .05, H * .004, H * .062], [H * .046, H * .034, H * .018], [0, s * .35, s * .18]);
    part(THREE, neck, strandGeometry(THREE, [[0, 0, 0], [s * H * .018, -H * .03, H * .004], [s * H * .034, -H * .066, -H * .002]], [H * .008, H * .015, H * .017], { sides: 5, flat: .35 }), bow, [0, -H * .004, H * .07]);
  }
  part(THREE, neck, new THREE.IcosahedronGeometry(H * .021, 1), bow, [0, 0, H * .075], [1, 1.1, .8]);
  // The vest follows his shirt all round, open in front, with two wooden buttons.
  const vest = lambert(THREE, look.vest, { flatShading: false, side: THREE.DoubleSide }), bodyPart = (name, joint) => character.meshes.find(m => m.name === name && m.parent === joint), spine = character.joints.get('spine');
  const chestTop = rowsOf(bodyPart('top', chest), { grow: 1.08, to: H * .115 }), middle = rowsOf(bodyPart('waist', spine), { grow: 1.1, from: -H * .01 });
  part(THREE, chest, shellGeometry(THREE, chestTop, { from: .42, to: TAU - .42, segments: 18 }), vest);
  part(THREE, spine, shellGeometry(THREE, middle, { from: .36, to: TAU - .36, segments: 18 }), vest);
  for (const h of [.055, .01]) part(THREE, chest, new THREE.CylinderGeometry(H * .012, H * .012, H * .008, 8).rotateX(Math.PI / 2), lambert(THREE, look.woodDark), [H * .068, H * h, H * .086], [1, 1, 1], [0, .55, 0]);
  part(THREE, hips, new THREE.BoxGeometry(H * .05, H * .05, H * .01), lambert(THREE, look.patch), [H * .06, -H * .05, H * .075], [1, 1, 1], [0, 0, .2]);

  // Puppet details: wooden ball joints and white gloves.
  const puppet = [];
  const joint = new THREE.IcosahedronGeometry(1, 2);
  for (const side of ['left', 'right']) for (const [id, size] of [['Shoulder', .045], ['Elbow', .036], ['Wrist', .032], ['Knee', .04], ['Ankle', .032]]) {
    const ball = part(THREE, character.joints.get(side + id), joint, wood, [0, 0, 0], [H * size, H * size, H * size], [0, 0, 0], 'Ball joint');
    puppet.push(ball);
  }
  const gloves = addGloves(THREE, character, H * .036);
  puppet.push(...gloves, carved, nose.pivot);
  const handMeshes = character.meshes.filter(m => /Wrist$/.test(m.parent?.name ?? '') && m.userData.humanoidPart === 'hand');
  let boy = false;
  const setLook = asBoy => {
    boy = asBoy;
    skin.color.setHex(asBoy ? look.skin : look.wood);
    face.material = asBoy ? soft : pine;
    for (const p of puppet) p.visible = !asBoy;
    for (const m of handMeshes) m.visible = asBoy;
    curls.visible = asBoy;
    button.visible = asBoy;
  };
  setLook(human);

  // The ABC book (scene 3): held in front with both hands; a tap and he opens it upside
  // down, blushes, turns it the right way round.
  const abc = book ? addGroup(THREE, character.joints.get('rightWrist'), 'ABC book', -.06, -.08, .08) : null;
  const blush = [];
  if (abc) {
    const cover = lambert(THREE, 0xd0403a), pages = lambert(THREE, 0xf6efdc);
    const turnOver = addGroup(THREE, abc, 'Book turn');
    part(THREE, turnOver, new THREE.BoxGeometry(.2, .26, .05), cover);
    part(THREE, turnOver, new THREE.BoxGeometry(.18, .24, .045), pages, [.012, 0, 0]);
    for (const [k, c] of [[0, 0xf2c23a], [1, 0x3a7ac0], [2, 0x5fae4a]]) part(THREE, turnOver, new THREE.BoxGeometry(.04, .045, .01), lambert(THREE, c), [-.05 + k * .05, .06 - k * .04, .03]); // painted letters A, B, C
    abc.userData.turn = turnOver;
    for (const s2 of [-1, 1]) blush.push(part(THREE, head, new THREE.IcosahedronGeometry(r * .2, 1), lambert(THREE, 0xff5a6a), [s2 * r * .58, -r * .26, r * .72], [1, .8, .4], [0, 0, 0], 'Blush'));
    for (const b of blush) b.visible = false;
  }
  const hit = createHitBox(THREE, root, { radius: H * .36, y: stand + H * .38, name: 'Pinocchio hit area' });
  const noseHit = createHitBox(THREE, head, { radius: r * 1.5, name: 'Pinocchio nose hit area' });
  noseHit.position.set(0, -r * .05, r * .9);

  // Reactions. Weights ease toward their targets so a quick second tap stays smooth.
  // Story travel (the cinematic openings): `weight` blends him from his own spot (0)
  // to the spot the scene sets each frame (x, z, yaw; 1); `walk` (0..1) a calm walk;
  // `skip` (0..1) a happy skipping hop; `carry` (0..1) both hands out in front
  // (a prop the scene hangs on `hand`); `wave` (0..1) waves the left hand high.
  // `ground` (0..1) brings him down off his stone step (the step stays where it is);
  // `hush` (0..1) stops the never-ending stage dance (scene 4) while the story moves him.
  // `tilt` (0..1) turns his head a little to his left, also as a still puppet.
  // `talk`, `joy` and `sad` (0..1) are his face: a chattering mouth, a laugh, a small sad mouth.
  // `look` (-1..1) turns his head (+ = his left), `up` (-1..1) lifts or lowers it; `marvel` (0..1)
  // both hands before his eyes, turned this way and that; `hug` (0..1) his arms round a grown-up who kneels.
  const travel = { weight: 0, x, z, yaw, walk: 0, skip: 0, carry: 0, wave: 0, ground: 0, hush: 0, talk: 0, joy: 0, sad: 0, tilt: 0, look: 0, up: 0, marvel: 0, hug: 0 };
  let walkClock = 0, travelled = false, lifted = false, waking = alive ? 1 : 0, open = 0, gloom = 0, talkClock = 0;
  let breathe = x * 1.3 + z, danceClock = 0, blinkClock = 2 + x, w = { tilt: 0, blink: 0, jump: 0, dance: 0, wave: 0, cheer: 0, read: 0, flip: 0, blush: 0, cover: 0, knees: 0, kicks: 0 }, want = { ...w }, sorryClock = -1, slumped = false, slump = 0, skipClock = 0;
  const reaction = createTapReaction({ duration: 2.4, variations: 2,
    apply(t, v) {
      want = { tilt: 0, blink: 0, jump: 0, dance: 0, wave: 0, cheer: 0, read: 0, flip: 0, blush: 0, cover: 0, knees: 0, kicks: 0 };
      if (lie && alive) { if (v === 0) want.cover = hold(t, 0, .8); else { want.wave = hold(t, .1, .75); want.cheer = hold(t, .1, .45, .15); } } // ashamed, then relieved
      else if (book && alive && v === 0) { want.read = hold(t, 0, .85); want.flip = t < .45 ? 1 : 0; want.blush = hold(t, .3, .75); }
      else if (!alive) want.blink = hold(t, .55, .65, .05); // he collapses or gets up (see onTap), then blinks
      else if (lively) { if (v === 0) want.knees = hold(t, 0, .88); else want.kicks = hold(t, 0, .88); } // a lively dance, knees up or kicks
      else if (v === 0) { want.jump = Math.sin(Math.PI * smooth(t / .35)) * (t < .35 ? 1 : 0); want.dance = hold(t, .25, .85); }
      else { want.wave = hold(t, 0, .75); want.cheer = hold(t, .05, .4, .15); }
    },
    rest() { want = { tilt: 0, blink: 0, jump: 0, dance: 0, wave: 0, cheer: 0, read: 0, flip: 0, blush: 0, cover: 0, knees: 0, kicks: 0 }; } });
  return {
    id: 'pinocchio', root, object: root, hit, character, head, nose, travel,
    /** His right hand, for a prop he carries. */
    hand: character.joints.get('rightWrist'),
    /** The ABC book he holds (scene 3), or null. */
    book: abc,
    /** True while a tap reaction plays (story cues wait for it). */
    get busy() { return reaction.active; },
    get alive() { return alive; },
    get human() { return boy; },
    setAlive(on) { alive = on; },
    /** The real-boy change (scene 10): same rig and clothes, new materials and details. */
    becomeBoy() { setLook(true); },
    becomePuppet() { setLook(false); },
    /** Not alive (scene 1): a tap and the puppet flops down in a heap; another tap and he stands up again. */
    get slumped() { return slumped; },
    /** The story raises him itself: 1 in a heap, 0 on his feet (someone lifts him). */
    setHeap(k) { slumped = k > .5; slump = k; lifted = true; },
    /** The story sets the puppet down in a heap or up on his feet (`instant`: no easing). */
    setSlumped(on, instant = false) { slumped = on; if (instant) slump = on && !alive ? 1 : 0; },
    onTap() { if (!alive) slumped = !slumped; const v = reaction.trigger(); sound(!alive ? (slumped ? 'clatter' : 'creak') : lively ? 'clack' : lie ? (v ? 'giggle' : 'sorry') : book && !v ? 'pages' : v ? 'giggle' : 'clack'); },
    /** He hides his face, ashamed ("I'm sorry, I told a lie"), for about 2.4 s. */
    sorry() { sorryClock = 0; },
    /** The nose as its own tap target: each tap grows it a step. */
    noseTarget(onTap) {
      return { id: 'pinocchio-nose', object: head, hit: noseHit, onTap: onTap ?? (() => { if (boy) { sound('sneeze'); return; } if (nose.steps >= 3) { nose.pop(); sound('pop'); } else { nose.grow(); sound('boing'); if (nose.steps >= 3) sound('sparrow'); } }) };
    },
    update(dt) {
      reaction.update(dt);
      nose.update(dt);
      if (sorryClock >= 0) { sorryClock += dt; if (sorryClock > 2.4) sorryClock = -1; }
      const sorryWant = sorryClock >= 0 ? hold(sorryClock / 2.4, 0, .85) : 0;
      for (const k of Object.keys(w)) w[k] = ease(w[k], k === 'cover' ? Math.max(want.cover, sorryWant) : want[k], dt, 9, k === 'flip' ? 1.5 : 2.4);
      const calm = reducedMotion() ? .4 : 1;
      if (!lifted) slump = ease(slump, slumped && !alive ? 1 : 0, dt, 5, 1.6);
      lifted = false;
      character.reset();
      breathe += dt * 1.5;
      blinkClock -= dt;
      waking = ease(waking, alive ? 1 : 0, dt, 5, 2.5); // he comes to life softly, never in one frame
      const life = waking;
      let blink = w.blink;
      if (alive && blinkClock < .14) blink = Math.max(blink, Math.sin(Math.PI * Math.max(0, blinkClock) / .14));
      if (blinkClock < 0) blinkClock = 3 + (Math.abs(Math.sin(breathe)) * 2);
      for (const lid of lids) { lid.position.y = r * (.16 - .14 * blink); lid.scale.set(1.05, .25 + .75 * blink, .65); }
      if (!alive) for (const lid of lids) { lid.position.y = 0; lid.scale.set(1.12, 1.2, .85); } // shut until he comes alive
      for (const line of shutLines) line.visible = !alive;
      // His face: he laughs while he dances or cheers, chatters while he talks, droops when he is sorry.
      talkClock += dt * 9;
      const glad = alive ? Math.max(travel.joy, w.dance, w.cheer, w.knees, w.kicks, w.jump, w.wave * .7) : 0, chat = alive ? travel.talk * (.35 + .65 * Math.abs(Math.sin(talkClock))) : 0;
      open = ease(open, Math.max(glad, chat) * (1 - gloom), dt, 14, 6);
      gloom = ease(gloom, alive ? Math.max(w.cover, travel.sad) : 0, dt, 7, 3);
      laugh.visible = open > .06;
      laugh.scale.set(.75 + .25 * open, Math.max(.05, open), 1);
      frown.visible = gloom > .5;
      smile.visible = !frown.visible && !laugh.visible;
      brows.forEach((brow, k) => { const s = k ? 1 : -1; brow.position.y = r * (.47 + .07 * open + .03 * gloom); brow.rotation.z = -s * (.15 - .5 * gloom); });
      // Idle: alive, a little bounce and sway; a puppet hangs still with a slight droop.
      turn('spine', Math.sin(breathe) * .02 * calm * life);
      turn('head', .12 - .17 * life + Math.sin(breathe * .6) * .04 * calm * life, Math.sin(breathe * .35) * .2 * calm * life + .5 * travel.tilt, w.tilt * .35 - .16 * travel.tilt);
      for (const [side, sign] of [['left', 1], ['right', -1]]) { turn(`${side}Shoulder`, -.05, 0, sign * (.08 + .12 * life)); turn(`${side}Elbow`, -.1 - .2 * life); }
      // Jump and dance: knees up in turn, arms swinging, joints clacking.
      danceClock += dt * 5;
      const dance = Math.max(w.dance, show && alive ? .45 * (1 - travel.hush) : 0); // on stage (scene 4) he never stops dancing
      const step = Math.sin(danceClock) * dance * calm;
      const kick = show ? Math.max(0, Math.sin(danceClock * .5)) * w.dance * calm : 0; // a cancan kick on a tap
      character.root.position.y = stand * (1 - travel.ground) + w.jump * .35 * calm + Math.abs(step) * .08; // (travel.ground: down off his step)
      turn('hips', 0, step * .25, 0);
      turn('leftHip', -.7 * Math.max(0, step)); turn('leftKnee', 1.1 * Math.max(0, step));
      turn('rightHip', -.7 * Math.max(0, -step) - 1.1 * kick); turn('rightKnee', 1.1 * Math.max(0, -step) * (1 - kick));
      turn('leftShoulder', -1.2 * dance - 1.4 * w.jump, 0, .3 * dance); turn('rightShoulder', -1.2 * dance - 1.4 * w.jump, 0, -.3 * dance);
      turn('leftElbow', -.8 * dance + step * .4); turn('rightElbow', -.8 * dance - step * .4);
      // A lively dance (scene 2): high knees with pumping arms, or kicks out in turn with little hops.
      skipClock += dt * 4;
      const beat = Math.sin(skipClock) * calm, up = Math.max(0, beat), down = Math.max(0, -beat);
      turn('leftHip', -1.25 * up * w.knees - 1 * up * w.kicks); turn('leftKnee', 1.5 * up * w.knees + .15 * w.kicks);
      turn('rightHip', -1.25 * down * w.knees - 1 * down * w.kicks); turn('rightKnee', 1.5 * down * w.knees + .15 * w.kicks);
      turn('leftShoulder', (-.4 + .9 * beat) * w.knees - 1.4 * w.kicks, 0, .2 * w.knees + .9 * w.kicks); turn('leftElbow', -1.2 * w.knees - .2 * w.kicks);
      turn('rightShoulder', (-.4 - .9 * beat) * w.knees - 1.4 * w.kicks, 0, -.2 * w.knees - .9 * w.kicks); turn('rightElbow', -1.2 * w.knees - .2 * w.kicks);
      turn('spine', -.1 * w.knees, beat * .12 * (w.knees + w.kicks), 0);
      turn('head', -.1 * (w.knees + w.kicks), beat * .15 * w.kicks, 0);
      character.root.position.y += (Math.abs(beat) * .1 * w.knees + Math.abs(Math.cos(skipClock)) * .12 * w.kicks) * calm;
      // Holding his book (scene 3): a happy little skip on the spot.
      if (abc && alive) {
        const skip = Math.sin(skipClock * .75) * .32 * calm * (1 - w.read);
        turn('leftHip', -.6 * Math.max(0, skip)); turn('leftKnee', .9 * Math.max(0, skip));
        turn('rightHip', -.6 * Math.max(0, -skip)); turn('rightKnee', .9 * Math.max(0, -skip));
        character.root.position.y += Math.abs(skip) * .1;
      }
      // Wave hello (the free left hand when he holds his book).
      if (abc) { turn('leftShoulder', -2.3 * w.wave, 0, .4 * w.wave); turn('leftElbow', -.6 * w.wave - Math.sin(danceClock * 1.2) * .3 * w.wave); }
      else { turn('rightShoulder', -2.3 * w.wave, 0, -.4 * w.wave); turn('rightElbow', -.6 * w.wave + Math.sin(danceClock * 1.2) * .3 * w.wave); }
      turn('head', -.15 * w.cheer + .4 * w.cover);
      // Ashamed: both hands up over his face, head down.
      for (const [side, sign] of [['left', 1], ['right', -1]]) { turn(`${side}Shoulder`, -1.5 * w.cover, 0, sign * -.25 * w.cover); turn(`${side}Elbow`, -2 * w.cover); }
      turn('spine', .15 * w.cover);
      if (abc) { // holding the book up in front; reading it (upside down at first)
        const holdUp = .55 + .45 * w.read;
        turn('rightShoulder', -1 * holdUp, 0, .25 * holdUp); turn('rightElbow', -1.3 * holdUp);
        const free = 1 - Math.max(w.wave, travel.wave);
        turn('leftShoulder', -1 * holdUp * free, 0, -.25 * holdUp); turn('leftElbow', -1.3 * holdUp * free);
        turn('head', .25 * w.read);
        abc.userData.turn.rotation.z = Math.PI * w.flip;
        abc.rotation.y = -.5 * w.read;
        for (const b of blush) { b.visible = w.blush > .05; b.scale.setScalar(Math.max(.01, w.blush)); }
      }
      // Story travel: walking or skipping along a path the scene sets, carrying, waving.
      const tw = travel.weight;
      if (tw > 0 || travelled) {
        root.position.x = x + (travel.x - x) * tw; root.position.z = z + (travel.z - z) * tw;
        root.rotation.y = yaw + Math.atan2(Math.sin(travel.yaw - yaw), Math.cos(travel.yaw - yaw)) * tw;
        travelled = tw > 0;
        if (stoneStep) { // the step stays on its own spot while he travels
          const dx = x - root.position.x, dz = z - root.position.z, a = -root.rotation.y;
          stoneStep.position.set(dx * Math.cos(a) + dz * Math.sin(a), 0, -dx * Math.sin(a) + dz * Math.cos(a));
          stoneStep.rotation.y = yaw - root.rotation.y;
        }
      }
      const skipping = Math.min(1, travel.skip * tw), strolling = travel.walk * tw * (1 - skipping); // a skip takes over from the walk
      if (strolling + skipping > .001) { // legs and arms swing from a phase clock; a skip adds a hop
        walkClock += dt * (6.5 + 1.5 * Math.min(1, skipping));
        const swing = Math.sin(walkClock) * calm, legs = .45 * strolling + .6 * skipping, arms = (.35 * strolling + .55 * skipping) * (1 - travel.carry);
        turn('leftHip', -legs * swing); turn('rightHip', legs * swing);
        turn('leftKnee', (.4 * strolling + .8 * skipping) * Math.max(0, swing)); turn('rightKnee', (.4 * strolling + .8 * skipping) * Math.max(0, -swing));
        turn('leftShoulder', arms * swing * (1 - travel.wave)); turn('rightShoulder', -arms * swing); // (the waving arm does not swing)
        character.root.position.y += Math.abs(Math.sin(walkClock)) * (.03 * strolling + .13 * skipping) * calm;
      }
      if (travel.carry > .001) for (const [side, sign] of [['left', 1], ['right', -1]]) { // both hands out in front, holding something
        turn(`${side}Shoulder`, -1 * travel.carry, 0, -sign * .15 * travel.carry);
        turn(`${side}Elbow`, -.9 * travel.carry);
      }
      turn('head', -.4 * travel.up + .3 * travel.marvel, .8 * travel.look + Math.sin(danceClock * .32) * .3 * travel.marvel * calm);
      if (travel.marvel > .001) for (const [side, sign] of [['left', 1], ['right', -1]]) { // his own two hands!
        const near = Math.sin(danceClock * .32) * sign * .12;
        turn(`${side}Shoulder`, (-.34 - near) * travel.marvel, -sign * .24 * travel.marvel, -sign * .33 * travel.marvel); turn(`${side}Elbow`, -1.2 * travel.marvel);
        turn(`${side}Wrist`, 0, Math.sin(danceClock * .7 + sign) * .7 * travel.marvel * calm, 0);
      }
      if (travel.hug > .001) { const k = travel.hug; turn('leftShoulder', -1.3 * k, -.16 * k, -.16 * k); turn('leftElbow', -.74 * k); turn('rightShoulder', -.7 * k, .19 * k, -.08 * k); turn('rightElbow', -1.08 * k); turn('head', .05 * k, .3 * k, .22 * k); }
      if (travel.wave > .001) { turn('leftShoulder', -2.3 * travel.wave, 0, .4 * travel.wave); turn('leftElbow', -.6 * travel.wave - Math.sin(danceClock * 1.2) * .3 * travel.wave); }
      // Collapsed (a puppet with nobody holding him): sitting in a heap, leaning over,
      // head dropped to one side, arms limp.
      if (slump > .001) {
        turn('hips', .1 * slump, 0, 0);
        turn('leftHip', -1.35 * slump, 0, .25 * slump); turn('leftKnee', 1.2 * slump);
        turn('rightHip', -1.2 * slump, 0, -.2 * slump); turn('rightKnee', 1.5 * slump);
        turn('spine', .45 * slump, 0, .15 * slump);
        turn('head', .55 * slump, .2 * slump, .4 * slump);
        for (const [side, sign] of [['left', 1], ['right', -1]]) { turn(`${side}Shoulder`, .15 * slump, 0, -sign * .12 * slump); turn(`${side}Elbow`, .25 * slump); }
        character.root.position.y -= H * .27 * slump;
        character.root.rotation.z = .18 * slump;
      } else character.root.rotation.z = 0;
    },
    reset() {
      reaction.reset(); nose.reset(); sorryClock = -1; slumped = false; slump = 0; character.root.rotation.z = 0; for (const k of Object.keys(w)) w[k] = want[k] = 0;
      Object.assign(travel, { weight: 0, walk: 0, skip: 0, carry: 0, wave: 0, ground: 0, hush: 0, talk: 0, joy: 0, sad: 0, tilt: 0, look: 0, up: 0, marvel: 0, hug: 0 }); open = gloom = 0; waking = alive ? 1 : 0;
      if (travelled) { root.position.x = x; root.position.z = z; root.rotation.y = yaw; travelled = false; }
      if (stoneStep) { stoneStep.position.set(0, 0, 0); stoneStep.rotation.y = 0; }
    },
  };
}

/**
 * Geppetto: a tall, gentle old woodcarver. White hair, white eyebrows and a curly
 * white mustache, small round glasses, a cream shirt with rolled sleeves, a moss
 * green vest, a leather apron, grey trousers, a brown beret and a pencil behind his
 * ear. `carve` keeps him busy at the bench: little chisel strokes, now and then a
 * puff to blow the shavings away. Tap: he whistles while carving, or scratches his
 * head. `scratch()` and `saw()` let a scene cue those moves.
 */
export function createGeppetto({ THREE, scene, sound = () => {}, reducedMotion = () => false, notes = null, onShave = null }, { x = 0, y = 0, z = 0, yaw = 0, carve = true, night = false, farewell = false, expressive = false, parent = scene } = {}) {
  const look = LOOKS.geppetto;
  const character = createHumanoidCharacter({
    version: 1, id: 'geppetto',
    body: { preset: 'slim', height: look.height, headSize: 1.3, armThickness: .95 },
    face: { preset: 'round', expression: 'smile', eyeSize: 1.15, noseShape: 'button', noseSize: 1.4, facialHair: 'mustache', facialHairColor: look.hair, eyebrowColor: look.hair, eyebrowShape: 'arched' },
    skin: { color: look.skin }, hair: { style: 'short', color: look.hair },
    clothing: { top: { style: 'long_sleeve_shirt', color: look.shirt }, bottom: { style: 'trousers', color: look.trousers }, footwear: { style: 'shoes', color: look.shoes } },
  });
  const root = addGroup(THREE, parent, 'Geppetto', x, y, z, yaw);
  root.add(character.root);
  const turn = createRigRotator(character), H = look.height, k = H / 1.82 * 1.3; // head scale
  const head = character.joints.get('head'), chest = character.joints.get('chest'), hips = character.joints.get('hips');
  const white = lambert(THREE, 0xf6f4ee, { flatShading: false }), frame = lambert(THREE, 0x6a5a4a), glass = lambert(THREE, 0xdff2ff, { transparent: true, opacity: .3 });
  // A full mustache that curls up at its ends, and bushy eyebrows that move with his mood.
  const bushy = [];
  for (const s of [-1, 1]) {
    part(THREE, head, strandGeometry(THREE, [[0, .066, .118], [.022, .058, .124], [.046, .05, .116], [.066, .056, .1], [.076, .071, .09], [.07, .08, .088]].map(([a, h, d]) => [s * a * k, h * k, d * k]), [.01, .0165, .0145, .01, .006, .002].map(n => n * k), { sides: 7 }), white);
    bushy.push(part(THREE, head, strandGeometry(THREE, [[-.026, -.004, -.004], [-.008, .004, .002], [.012, .003, .001], [.03, -.007, -.008]].map(([a, h, d]) => [s * a * k, h * k, d * k]), [.005, .0105, .0105, .004].map(n => n * k), { sides: 6 }), white, [s * .05 * k, .152 * k, .11 * k], [1, 1, 1], [0, 0, s * -.12], 'Bushy brow'));
    // Small round glasses (a little low on his nose).
    part(THREE, head, new THREE.TorusGeometry(.026 * k, .004 * k, 4, 14), frame, [s * .05 * k, .108 * k, .126 * k]);
    part(THREE, head, new THREE.CircleGeometry(.026 * k, 12), glass, [s * .05 * k, .108 * k, .125 * k]);
    part(THREE, head, new THREE.BoxGeometry(.004 * k, .004 * k, .1 * k), frame, [s * .077 * k, .11 * k, .08 * k]);
  }
  part(THREE, head, new THREE.BoxGeometry(.03 * k, .004 * k, .004 * k), frame, [0, .11 * k, .128 * k]);
  // Fluffy white hair puffing out at the back and the sides.
  for (const [hx, hy, hz, s] of [[0, .16, -.085, .085], [-.1, .135, -.045, .05], [.1, .135, -.045, .05], [0, .095, -.1, .066], [-.07, .1, -.085, .052], [.07, .1, -.085, .052]]) part(THREE, head, new THREE.IcosahedronGeometry(s * k, 2), white, [hx * k, hy * k, hz * k]);
  for (const s of [-1, 1]) for (const [ty, tz, out] of [[.15, -.02, .05], [.115, -.05, .058], [.08, -.075, .05]]) // tufts that stick out over his ears
    part(THREE, head, strandGeometry(THREE, [[s * .1 * k, ty * k, tz * k], [s * (.1 + out * .6) * k, (ty + .004) * k, (tz - .02) * k], [s * (.1 + out) * k, (ty + .022) * k, (tz - .03) * k]], [.026 * k, .019 * k, .002 * k], { sides: 6 }), white);
  // The brown beret, tipped a little, and a pencil behind his right ear.
  const beret = addGroup(THREE, head, 'Beret', .012 * k, .245 * k, -.01 * k);
  beret.rotation.z = -.18;
  const felt = lambert(THREE, look.beret, { flatShading: false });
  part(THREE, beret, new THREE.IcosahedronGeometry(.142 * k, 2), felt, [.008 * k, .004 * k, 0], [1.04, .34, 1]);
  part(THREE, beret, new THREE.TorusGeometry(.112 * k, .012 * k, 5, 16).rotateX(Math.PI / 2), lambert(THREE, 0x553520, { flatShading: false }), [-.004 * k, -.026 * k, 0]); // the band
  part(THREE, beret, new THREE.CylinderGeometry(.006 * k, .008 * k, .03 * k, 5), felt, [.008 * k, .055 * k, 0], [1, 1, 1], [0, 0, -.3]);
  const pencil = part(THREE, head, new THREE.CylinderGeometry(.006 * k, .006 * k, .12 * k, 6), lambert(THREE, 0xf2c23a), [-.12 * k, .11 * k, .0], [1, 1, 1], [1.3, 0, .2], 'Pencil');
  // At night (scene 2): a long striped nightcap with a pompom instead of the beret.
  const nightcap = addGroup(THREE, head, 'Nightcap', 0, .2 * k, -.01 * k);
  const capCloth = [0xf2ece0, 0x8ab0d8].map(c => lambert(THREE, c));
  for (let b = 0; b < 4; b++) part(THREE, nightcap, new THREE.CylinderGeometry(.13 * k * (1 - (b + 1) * .2), .13 * k * (1 - b * .2), .07 * k, 8), capCloth[b % 2], [b * .02 * k, b * .065 * k, -b * .02 * k], [1, 1, 1], [-.25 * b, 0, .2 * b]);
  const pompom = part(THREE, nightcap, new THREE.IcosahedronGeometry(.03 * k, 1), capCloth[0], [.1 * k, .2 * k, -.12 * k]);
  nightcap.rotation.set(-.75, 0, .2); // the long cap flops back over his hair
  nightcap.visible = night;
  beret.visible = pencil.visible = !night;
  void pompom;
  // Vest and leather apron.
  const cloth = { flatShading: false, side: THREE.DoubleSide }, vest = lambert(THREE, look.vest, cloth), leather = lambert(THREE, look.apron, cloth), stitch = lambert(THREE, 0xd8b078);
  const spine = character.joints.get('spine'), bodyPart = (name, joint) => character.meshes.find(m => m.name === name && m.parent === joint);
  const top = bodyPart('top', chest), waist = bodyPart('waist', spine), seat = bodyPart('seat', hips);
  // The moss vest follows his shirt, open in front.
  part(THREE, chest, shellGeometry(THREE, rowsOf(top, { grow: 1.1, to: H * .1 }), { from: .5, to: TAU - .5, segments: 18 }), vest);
  part(THREE, spine, shellGeometry(THREE, rowsOf(waist, { grow: 1.13, from: -H * .01 }), { from: .44, to: TAU - .44, segments: 18 }), vest);
  // The leather apron: a bib, a band tied at his back and a skirt that falls over his thighs.
  part(THREE, chest, shellGeometry(THREE, rowsOf(top, { grow: 1.15, to: H * .068 }), { from: -.62, to: .62, segments: 8 }), leather);
  const belly = rowsOf(waist, { grow: 1.18 });
  part(THREE, spine, shellGeometry(THREE, belly, { from: -.95, to: .95, segments: 10 }), leather);
  const around = rowsOf(seat, { grow: 1.2 }), [, aw, ad] = around[around.length - 1];
  part(THREE, hips, shellGeometry(THREE, [[-H * .17, aw * 1.13, ad * 1.42], [-H * .1, aw * 1.08, ad * 1.25], [-H * .03, aw * 1.05, ad * 1.1], [H * .04, aw, ad * 1.02], [H * .1, aw * .95, ad * .98]], { from: -1.05, to: 1.05, segments: 12 }), leather, [0, 0, 0], [1, 1, 1], [0, 0, 0], 'Apron');
  part(THREE, hips, new THREE.TorusGeometry(1, .045, 4, 24).rotateX(Math.PI / 2), lambert(THREE, 0x5e3b22), [0, H * .1, 0], [aw * .99, H * .11, ad * 1.02]);
  part(THREE, hips, shellGeometry(THREE, [[-H * .085, aw * 1.1, ad * 1.27], [-H * .01, aw * 1.07, ad * 1.13]], { from: -.5, to: .5, segments: 6 }), stitch); // a big pocket
  for (const s of [-1, 1]) part(THREE, chest, strandGeometry(THREE, [[s * H * .05, H * .065, H * .067], [s * H * .055, H * .105, H * .055], [s * H * .04, H * .125, H * .01], [s * H * .02, H * .118, -H * .04]], [H * .008, H * .008, H * .008, H * .008], { sides: 5, flat: .5 }), leather); // the straps over his shoulders
  for (const side of ['left', 'right']) part(THREE, character.joints.get(`${side}Elbow`), new THREE.TorusGeometry(H * .032, H * .011, 5, 12).rotateX(Math.PI / 2), lambert(THREE, 0xe4d4b0, { flatShading: false }), [0, -H * .085, 0]); // rolled sleeves
  // Tools: a chisel (right hand), a little saw (shown when he saws).
  const chisel = addGroup(THREE, character.joints.get('rightWrist'), 'Chisel', 0, -.09, .03), ash = lambert(THREE, 0xb87a4a, { flatShading: false }), steel = lambert(THREE, 0xc0c4cc);
  part(THREE, chisel, new THREE.LatheGeometry([[0, 0], [.022, .004], [.024, .03], [.016, .07], [.02, .115], [.013, .125]].map(([a, h]) => new THREE.Vector2(a, h)), 8).rotateX(Math.PI / 2), ash, [0, 0, -.09]);
  part(THREE, chisel, new THREE.BoxGeometry(.016, .01, .12), steel, [0, 0, .09]);
  chisel.rotation.set(1.63, .92, .21); // its blade meets the piece in his other hand
  // The piece of pine he is carving (a little puppet arm), in his left hand while he works.
  const blank = addGroup(THREE, character.joints.get('leftWrist'), 'Carved piece', 0, -.1, .05);
  part(THREE, blank, new THREE.LatheGeometry([[0, -.15], [.034, -.14], [.042, -.1], [.028, -.05], [.036, 0], [.03, .07], [.042, .12], [.03, .15], [0, .155]].map(([a, h]) => new THREE.Vector2(a, h)), 9).rotateZ(Math.PI / 2), lambert(THREE, LOOKS.pinocchio.wood, { flatShading: false }));
  blank.rotation.set(1.48, -.65, -.14);
  blank.visible = false;
  const saw = addGroup(THREE, character.joints.get('leftWrist'), 'Little saw', 0, -.09, .03);
  part(THREE, saw, new THREE.BoxGeometry(.03, .06, .08), lambert(THREE, 0xb87a4a), [0, 0, .02]);
  part(THREE, saw, new THREE.BoxGeometry(.006, .07, .26), lambert(THREE, 0xc0c4cc), [0, -.01, .19]);
  saw.visible = false;

  const hit = createHitBox(THREE, root, { radius: H * .32, y: H * .55, name: 'Geppetto hit area' });
  const at = new THREE.Vector3();
  // Story travel (the cinematic openings), as for Pinocchio: `weight` blends him from
  // his own spot to the one the scene sets (x, z, yaw); `walk` (0..1) a calm walk;
  // `carry` (0..1) both hands out in front; `wish` (0..1) hands clasped at his chest,
  // looking up to the sky; `wipe` (0..1) wipes a happy tear with his right hand;
  // `wave` (0..1) a big wave. Any of them puts his carving down.
  // `grip` (0..1) both hands hold something in front of him, `lift` (0..1) from his chest up to his head;
  // `reach` (0..1) his right hand stretched up and out (a pat on a tall puppet), `stroke` (0..1) moves it
  // gently up and down; `lean` (0..1) bends him forward; `look` (-1..1) turns his head (+ = his left).
  // His face: `talk`, `joy` (a smile, raised brows) and `hope` (soft, tilted brows), 0..1, where the
  // scene asks for an `expressive` face (never with a merge of `faces`).
  // `kneel` (0..1) down on both knees, `hug` (0..1) his arms round a child (spot: about .46 in front of him).
  // `sit` (0..1) down on a seat `seat` high; `sleep` (0..1) eyes shut, head nodding.
  const travel = { weight: 0, x, z, yaw, walk: 0, carry: 0, wish: 0, wipe: 0, wave: 0, sit: 0, sleep: 0, seat: .5, grip: 0, lift: 0, reach: 0, stroke: 0, lean: 0, talk: 0, joy: 0, hope: 0, look: 0, kneel: 0, hug: 0 };
  character.root.updateMatrixWorld(true);
  const hipHeight = character.joints.get('leftHip').getWorldPosition(new THREE.Vector3()).y - y, face = createNpcFace(character);
  let walkClock = 0, travelled = false, away = 0, asleep = false, shaved = false, mood = { joy: 0, hope: 0, talk: 0 };
  let clock = x * 1.7 + z, puffClock = 0, danceClock = 0, w = { whistle: 0, scratch: 0, saw: 0, blow: 0, hug: 0, rub: 0, dance: 0, wave: 0, shiver: 0 }, want = { ...w }, cue = null, noteWait = 0;
  const reaction = createTapReaction({ duration: 2.6, variations: 2,
    apply(t, v) {
      want = { whistle: 0, scratch: 0, saw: 0, blow: 0, hug: 0, rub: 0, dance: 0, wave: 0, shiver: 0 };
      if (farewell && !cue) { if (v === 0) want.wave = hold(t, 0, .8); else want.shiver = hold(t, 0, .8); }
      else if (night && !cue) { if (v === 0) want.rub = hold(t, 0, .75); else want.dance = hold(t, 0, .85); }
      else if (cue === 'saw') want.saw = hold(t, 0, .82);
      else if (cue === 'scratch' || v === 1) want.scratch = hold(t, 0, .8);
      else { want.whistle = hold(t, 0, .7); want.blow = hold(t, .7, .92, .08); }
    },
    rest() { want = { whistle: 0, scratch: 0, saw: 0, blow: 0, hug: 0, rub: 0, dance: 0, wave: 0, shiver: 0 }; cue = null; } });
  const play = name => { cue = name; reaction.trigger(); };
  return {
    id: 'geppetto', root, object: root, hit, character, head, travel,
    /** His right hand, for a prop he carries. */
    hand: character.joints.get('rightWrist'),
    /** True while a tap reaction plays (story cues wait for it). */
    get busy() { return reaction.active; },
    onTap() { cue = null; const v = reaction.trigger(); sound(farewell ? (v ? 'brr' : 'goodbye') : night ? (v ? 'happyDance' : 'yawnSmall') : v ? 'scratch' : 'whistle'); },
    /** He scratches his head, puzzled (when the puppet moves by itself). */
    scratch() { play('scratch'); sound('scratch'); },
    /** He saws a too-long nose back to size. */
    saw() { play('saw'); sound('saw'); },
    get sawing() { return w.saw > .5; },
    update(dt) {
      reaction.update(dt);
      for (const key of Object.keys(w)) w[key] = ease(w[key], want[key], dt, 8);
      const calm = reducedMotion() ? .4 : 1;
      character.reset();
      clock += dt * 1.3;
      puffClock += dt;
      away = ease(away, travel.weight > 0 ? 1 : 0, dt, 6, 2.5); // the story takes him from his bench
      const busy = carve && !farewell ? (1 - Math.max(w.scratch, w.saw)) * (1 - away) : 0; // no carving in the square
      // Idle: a slight stoop; carving, small chisel strokes with the right hand.
      turn('spine', .12 + Math.sin(clock) * .02 * calm);
      turn('head', .1 + Math.sin(clock * .5) * .05 * calm, Math.sin(clock * .3) * .12 * calm);
      for (const [side, sign] of [['left', 1], ['right', -1]]) { turn(`${side}Shoulder`, -.05, 0, sign * .12); turn(`${side}Elbow`, -.3); }
      const stroke = Math.sin(clock * 3.2) * calm;
      const push = Math.max(0, stroke) ** 2; // a firm push along the wood, a slow way back
      turn('rightShoulder', (.01 - push * .18) * busy, (.44 + push * .14) * busy, (-.08 + push * .11) * busy); turn('rightElbow', (-1.62 + push * .25) * busy);
      turn('leftShoulder', -.13 * busy, -.55 * busy, -.01 * busy); turn('leftElbow', -1.3 * busy);
      turn('head', .2 * busy); turn('spine', .05 * busy + push * .03 * busy);
      blank.visible = busy > .35;
      if (push > .9 && busy > .9) { if (!shaved && onShave) onShave(blank.getWorldPosition(at)); shaved = true; } else if (push < .2) shaved = false; // a curl flies off at each push
      // Now and then (and after a whistle) he puffs the shavings away.
      const puff = carve && away < .01 ? Math.max(hold((puffClock % 9) / 9, .86, .95, .03), w.blow) : w.blow;
      turn('spine', .1 * puff); turn('head', .15 * puff);
      // Whistling: lips pursed (head up a little), notes float out.
      turn('head', -.1 * w.whistle, 0, Math.sin(clock * 2) * .06 * w.whistle);
      noteWait -= dt;
      if (notes && w.whistle > .5 && noteWait <= 0) { noteWait = .4; notes.emit(head.localToWorld(at.set(0, .1, .25))); }
      // Scratching his head, puzzled.
      turn('rightShoulder', -2.4 * w.scratch, 0, -.55 * w.scratch); turn('rightElbow', -1.6 * w.scratch + Math.sin(clock * 9) * .15 * w.scratch);
      turn('head', 0, 0, .15 * w.scratch);
      // Sawing: the little saw in his left hand goes to and fro.
      saw.visible = w.saw > .1;
      chisel.visible = w.saw < .5 && !night && !farewell;
      turn('leftShoulder', -1.3 * w.saw + Math.sin(clock * 7) * .25 * w.saw, 0, -.25 * w.saw); turn('leftElbow', -.9 * w.saw - Math.sin(clock * 7) * .3 * w.saw);
      // Night: rubbing sleepy eyes with both hands, then a happy dance with open arms.
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        turn(`${side}Shoulder`, -1.9 * w.rub, 0, -sign * .35 * w.rub); turn(`${side}Elbow`, -2 * w.rub + Math.sin(clock * 8 + sign) * .12 * w.rub);
        turn(`${side}Shoulder`, -1.4 * w.dance, 0, sign * .7 * w.dance); turn(`${side}Elbow`, -.4 * w.dance);
      }
      turn('head', .15 * w.rub, Math.sin(clock * 3) * .2 * w.rub);
      danceClock += dt * 4;
      const step = Math.sin(danceClock) * w.dance * calm;
      turn('spine', -.12 * w.dance, step * .25, step * .08);
      turn('leftKnee', .4 * Math.max(0, step)); turn('rightKnee', .4 * Math.max(0, -step));
      character.root.position.y = Math.abs(step) * .06;
      // Farewell idle (scene 3): a proud papa, hands folded over his tummy, rocking on his
      // heels and nodding; now and then a little wave after Pinocchio.
      if (farewell) {
        const free = 1 - Math.max(w.wave, w.shiver, travel.carry, travel.wave, travel.wipe, travel.wish), rock = Math.sin(clock * 1.1) * calm;
        const little = hold((clock % 9) / 9, .68, .9, .1) * free;
        for (const [side, sign] of [['left', 1], ['right', -1]]) { turn(`${side}Shoulder`, -.35 * free, 0, -sign * .18 * free); turn(`${side}Elbow`, -1.6 * free); }
        turn('rightShoulder', -1.9 * little, 0, -.3 * little); turn('rightElbow', 1.1 * little - .5 * little + Math.sin(clock * 4) * .25 * little); // (the fold is undone as the arm goes up)
        turn('spine', -.06 * free + rock * .03, 0, 0);
        turn('head', -.06 * free + Math.sin(clock * .9) * .05 * calm, Math.sin(clock * .35) * .2 * calm);
        turn('leftKnee', Math.max(0, rock) * .08); turn('rightKnee', Math.max(0, rock) * .08);
      }
      // Farewell (scene 3, without his coat): a big wave, or a little shiver, hugging himself, then a smile.
      turn('rightShoulder', -2.4 * w.wave, 0, -.5 * w.wave); turn('rightElbow', -.5 * w.wave + Math.sin(clock * 5) * .35 * w.wave);
      turn('head', -.1 * w.wave);
      for (const [side, sign] of [['left', 1], ['right', -1]]) { turn(`${side}Shoulder`, -1.1 * w.shiver, 0, -sign * .5 * w.shiver); turn(`${side}Elbow`, -1.9 * w.shiver); }
      turn('chest', 0, Math.sin(clock * 9) * .05 * w.shiver * calm, 0);
      turn('head', .1 * w.shiver, 0, Math.sin(clock * 4) * .08 * w.shiver);
      // Story travel: walking along a path the scene sets, carrying, wishing, wiping a tear, waving.
      const tw = travel.weight;
      if (tw > 0 || travelled) {
        root.position.x = x + (travel.x - x) * tw; root.position.z = z + (travel.z - z) * tw;
        root.rotation.y = yaw + Math.atan2(Math.sin(travel.yaw - yaw), Math.cos(travel.yaw - yaw)) * tw;
        travelled = tw > 0;
      }
      const strolling = travel.walk * tw;
      if (strolling > .001) {
        walkClock += dt * 5.5;
        const swing = Math.sin(walkClock) * strolling * calm, arms = swing * (1 - Math.max(travel.carry, travel.wish));
        turn('leftHip', -.38 * swing); turn('rightHip', .38 * swing);
        turn('leftKnee', .35 * Math.max(0, swing)); turn('rightKnee', .35 * Math.max(0, -swing));
        turn('leftShoulder', .28 * arms); turn('rightShoulder', -.28 * arms);
        character.root.position.y += Math.abs(Math.sin(walkClock)) * .02 * strolling;
      }
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        turn(`${side}Shoulder`, -1 * travel.carry, 0, -sign * .12 * travel.carry); turn(`${side}Elbow`, -.85 * travel.carry);
        turn(`${side}Shoulder`, -.32 * travel.wish, -sign * .7 * travel.wish, -sign * .09 * travel.wish); turn(`${side}Elbow`, -1.86 * travel.wish); // hands clasped at the chest
      }
      // Raising the puppet, a hand stretched out to it, leaning in, looking aside.
      for (const [side, sign] of [['left', 1], ['right', -1]]) { const up = travel.lift; turn(`${side}Shoulder`, (-.97 - 1.07 * up) * travel.grip, -sign * (.44 + .1 * up) * travel.grip, -sign * (.1 + .08 * up) * travel.grip); turn(`${side}Elbow`, (-1.1 + .66 * up) * travel.grip); }
      turn('rightShoulder', (-2.45 + Math.sin(clock * 2.2) * .1 * travel.stroke) * travel.reach, 0, .4 * travel.reach); turn('rightElbow', .2 * travel.reach);
      turn('spine', .22 * travel.lean); turn('head', -.16 * travel.lean, .75 * travel.look);
      turn('spine', -.12 * travel.wish); turn('head', -.45 * travel.wish + .15 * travel.wipe);
      turn('rightShoulder', -1.85 * travel.wipe, 0, -.25 * travel.wipe); turn('rightElbow', -2.1 * travel.wipe + Math.sin(clock * 3) * .08 * travel.wipe);
      turn('rightShoulder', -2.4 * travel.wave, 0, -.5 * travel.wave); turn('rightElbow', -.5 * travel.wave + Math.sin(clock * 5) * .35 * travel.wave);
      // Down on his knees, and his arms round his boy.
      if (travel.kneel > .001) {
        const u = travel.kneel, arc = Math.sin(Math.PI * u), forward = .9 * arc, knee = 1.57 * u + .7 * arc, shin = knee - forward;
        for (const side of ['left', 'right']) { turn(`${side}Hip`, -forward); turn(`${side}Knee`, knee); turn(`${side}Ankle`, 1.3 * u ** 3 - shin * (1 - u) * .8); }
        character.root.position.y += hipHeight * (.448 * Math.cos(forward) + Math.max(.073, .448 * Math.cos(shin) + .104) - 1); // his knees or his feet on the floor, whichever is lower
      }
      if (travel.hug > .001) { const k = travel.hug, pat = Math.max(0, Math.sin(clock * 2.6)) * .1 * k * calm; turn('spine', .18 * k); turn('head', .12 * k, -.3 * k, -.2 * k); turn('leftShoulder', -.73 * k, -.86 * k, .19 * k); turn('leftElbow', -1.12 * k); turn('rightShoulder', -.63 * k, .88 * k + pat, -.02 * k); turn('rightElbow', -.75 * k); }
      // Sitting: thighs level, hands in his lap. Asleep: chin down, slow breathing.
      const sit = travel.sit, doze = travel.sleep, rest = sit * (1 - Math.max(w.rub, w.dance));
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        turn(`${side}Hip`, -1.5 * sit, 0, sign * .08 * sit); turn(`${side}Knee`, 1.5 * sit);
        turn(`${side}Shoulder`, -.4 * rest, 0, -sign * .12 * rest); turn(`${side}Elbow`, -.55 * rest);
      }
      character.root.position.y += (travel.seat + .07 - hipHeight) * sit;
      turn('spine', (.08 + Math.sin(clock * .8) * .025 * calm) * doze); turn('head', .38 * doze, 0, .14 * doze);
      for (const key in mood) mood[key] = ease(mood[key], Math.max(travel[key], key === 'joy' ? Math.max(w.dance, w.wave, w.whistle * .5) : 0), dt, 8, 3);
      bushy.forEach((brow, i) => { const s = i ? 1 : -1; brow.position.y = (.152 + .014 * mood.joy + .01 * mood.hope + .016 * w.scratch * i) * k; brow.rotation.z = s * (-.12 - .1 * mood.joy + .42 * mood.hope); });
      if (doze > .5) { face.update(0, { closed: true, still: true }); asleep = true; }
      else if (expressive) face.update(dt, { expression: 'smile', talking: mood.talk > .5, lookPitch: travel.wish * .7 - busy * .8, lookYaw: travel.look * .6 });
      else if (asleep) { face.reset(); asleep = false; }
    },
    reset() {
      reaction.reset(); cue = null; for (const key of Object.keys(w)) w[key] = want[key] = 0;
      Object.assign(travel, { weight: 0, walk: 0, carry: 0, wish: 0, wipe: 0, wave: 0, sit: 0, sleep: 0, grip: 0, lift: 0, reach: 0, stroke: 0, lean: 0, talk: 0, joy: 0, hope: 0, look: 0, kneel: 0, hug: 0 }); for (const key in mood) mood[key] = 0; away = 0; face.reset(); asleep = false;
      if (travelled) { root.position.x = x; root.position.z = z; root.rotation.y = yaw; travelled = false; }
    },
  };
}

/** Small music notes (a head and a stem) that float up and fade (whistles, songs, chirps). */
export function createMusicNotes(THREE, parent, { count = 10, color = 0x3a2f6a } = {}) {
  const material = lambert(THREE, color), headShape = new THREE.IcosahedronGeometry(.07, 0), stem = new THREE.BoxGeometry(.018, .16, .018).translate(.06, .08, 0);
  const notes = Array.from({ length: count }, (_, i) => {
    const group = addGroup(THREE, parent, 'Music note');
    group.add(new THREE.Mesh(headShape, material), new THREE.Mesh(stem, material));
    group.visible = false;
    return { group, age: 0, life: 1.6, drift: (i % 3 - 1) * .1, sway: i * 1.3 };
  });
  let cursor = 0;
  return {
    emit(point) { const n = notes[cursor]; cursor = (cursor + 1) % count; n.group.position.copy(point); n.age = 0; n.group.visible = true; },
    update(dt) {
      for (const n of notes) {
        if (!n.group.visible) continue;
        n.age += dt;
        if (n.age >= n.life) { n.group.visible = false; continue; }
        n.group.position.y += dt * .55;
        n.group.position.x += dt * (n.drift + Math.sin(n.age * 3 + n.sway) * .15);
        n.group.scale.setScalar(Math.sin(Math.PI * n.age / n.life) * 1.3 + .05);
      }
    },
    clear() { for (const n of notes) n.group.visible = false; },
  };
}

/**
 * Chirp the cricket: a small green cricket who stands upright, with round reading
 * glasses, a scarf made of a leaf and long antennae. `perch` sets him on a little
 * stack of two books (so he is easy to tap). Tap: he chirps ("cri-cri", his wings
 * rub, notes float up) and pushes up his glasses, or he jumps high with surprise.
 */
export function createChirp({ THREE, scene, sound = () => {}, reducedMotion = () => false, notes = null }, { x = 0, y = 0, z = 0, yaw = 0, perch = true, parent = scene } = {}) {
  const root = addGroup(THREE, parent, 'Chirp', x, y, z, yaw);
  const green = lambert(THREE, 0x6cc04a), light = lambert(THREE, 0xb8e07a), dark = lambert(THREE, 0x2f5a2a), white = lambert(THREE, 0xffffff), black = lambert(THREE, 0x1e1e1e);
  let top = 0;
  if (perch) {
    const books = addGroup(THREE, root, 'Book stack');
    for (const [h, c, rot] of [[.14, 0xb84a3a, .1], [.12, 0x3a6ab8, -.15]]) {
      part(THREE, books, new THREE.BoxGeometry(.62, h, .44), lambert(THREE, c), [0, top + h / 2, 0], [1, 1, 1], [0, rot, 0]);
      part(THREE, books, new THREE.BoxGeometry(.58, h * .8, .4), lambert(THREE, 0xf6efdc), [.03, top + h / 2, 0], [1, 1, 1], [0, rot, 0]);
      top += h;
    }
  }
  const body = addGroup(THREE, root, 'Cricket', 0, top, 0);
  const torso = addGroup(THREE, body, 'Cricket body', 0, .3, 0), soft = { flatShading: false };
  for (const material of [green, light, dark, white, black]) material.flatShading = false;
  const scarf = lambert(THREE, 0xd8683a, { ...soft, side: THREE.DoubleSide }), frame = lambert(THREE, 0x8a6a3a, soft);
  // A pear-shaped body with a pale, ringed tummy.
  part(THREE, torso, new THREE.LatheGeometry([[0, -.21], [.07, -.195], [.125, -.13], [.14, -.05], [.118, .05], [.082, .13], [.06, .2], [0, .22]].map(([r, h]) => new THREE.Vector2(r, h)), 14), green, [0, 0, 0], [1, 1, .92]);
  part(THREE, torso, new THREE.IcosahedronGeometry(.125, 2), light, [0, -.035, .034], [.82, 1.12, .8]);
  for (const [h, r] of [[-.1, .083], [-.04, .092], [.02, .08]]) part(THREE, torso, new THREE.TorusGeometry(r, .005, 4, 12, Math.PI), green, [0, h, .05], [1, 1, .9], [Math.PI / 2, 0, 0]);
  const wingLeaf = leafGeometry(THREE, .34, .13).rotateX(Math.PI).translate(0, .1, 0);
  const wings = [-1, 1].map(s => part(THREE, torso, wingLeaf, dark, [s * .045, .03, -.115], [1, 1, 1], [.12, 0, s * .12], 'Cricket wing'));
  dark.side = THREE.DoubleSide;
  // A knitted scarf with two loose ends.
  part(THREE, torso, new THREE.TorusGeometry(.075, .03, 6, 14).rotateX(Math.PI / 2), scarf, [0, .17, .004], [1, .85, 1]);
  for (const [s, drop] of [[.055, .15], [.09, .11]]) part(THREE, torso, strandGeometry(THREE, [[s * .6, .16, .075], [s, .13, .112], [s * 1.15, .16 - drop * .6, .128], [s * 1.2, .16 - drop, .125]], [.02, .024, .026, .022], { sides: 6, flat: .4 }), scarf);
  const head = addGroup(THREE, torso, 'Cricket head', 0, .3, .02);
  part(THREE, head, new THREE.IcosahedronGeometry(.13, 2), green, [0, .005, 0], [1.06, .96, .95]);
  part(THREE, head, new THREE.IcosahedronGeometry(.07, 2), light, [0, -.055, .075], [1.15, .62, .75]);
  const lids = [];
  for (const s of [-1, 1]) {
    part(THREE, head, new THREE.IcosahedronGeometry(.056, 2), white, [s * .056, .038, .088], [1, 1.12, .8]);
    part(THREE, head, new THREE.IcosahedronGeometry(.03, 2), black, [s * .05, .036, .118], [.9, 1.1, .6]);
    part(THREE, head, new THREE.IcosahedronGeometry(.009, 1), white, [s * .05 + .009, .05, .136]);
    lids.push(part(THREE, head, new THREE.IcosahedronGeometry(.06, 2), green, [s * .056, .085, .086], [1.04, .3, .86], [0, 0, 0], 'Cricket eyelid'));
    part(THREE, head, new THREE.TorusGeometry(.058, .006, 5, 18), frame, [s * .058, .034, .14], [1, 1.05, 1]); // reading glasses
    part(THREE, head, strandGeometry(THREE, [[s * .03, .115, .1], [s * .058, .13, .098], [s * .088, .118, .085]], [.006, .01, .004], { sides: 5 }), dark); // brows
  }
  part(THREE, head, new THREE.CylinderGeometry(.005, .005, .02, 5).rotateZ(Math.PI / 2), frame, [0, .04, .142]);
  const smile = part(THREE, head, new THREE.TorusGeometry(.036, .007, 5, 12, Math.PI), black, [0, -.045, .124], [1, 1, 1], [-.3, 0, Math.PI], 'Cricket smile');
  const mouth = part(THREE, head, new THREE.IcosahedronGeometry(.03, 1), lambert(THREE, 0x8a3a34, soft), [0, -.06, .118], [1.1, .7, .5], [0, 0, 0], 'Cricket mouth');
  mouth.visible = false;
  const feeler = strandGeometry(THREE, [[0, 0, 0], [0, .2, -.01], [0, .38, .035], [0, .48, .1], [0, .5, .16]], [.011, .009, .007, .006, .014], { sides: 5 });
  const antennae = [-1, 1].map(s => {
    const pivot = addGroup(THREE, head, 'Antenna', s * .04, .1, .04);
    part(THREE, pivot, feeler, dark);
    pivot.rotation.set(-.35, 0, -s * .35);
    return { pivot, s };
  });
  const limb = strandGeometry(THREE, [[0, 0, 0], [0, -.09, .012], [0, -.17, .05], [0, -.2, .07]], [.02, .016, .014, .024], { sides: 6 });
  const arms = [-1, 1].map(s => { const a = addGroup(THREE, torso, 'Cricket arm', s * .1, .09, .02); part(THREE, a, limb, green); a.rotation.z = s * .5; return a; });
  for (const s of [-1, 1]) {
    const leg = addGroup(THREE, body, 'Cricket leg', s * .07, .16, 0);
    part(THREE, leg, strandGeometry(THREE, [[0, 0, 0], [s * .01, -.08, .01], [s * .01, -.14, 0]], [.026, .019, .016], { sides: 6 }), green);
    part(THREE, leg, strandGeometry(THREE, [[s * .01, -.145, -.03], [s * .012, -.142, .03], [s * .016, -.146, .085]], [.018, .022, .006], { sides: 6, flat: .7 }), dark);
    // The big hind legs, folded, that make him jump: a strong thigh up and back, a thin shin down.
    part(THREE, body, strandGeometry(THREE, [[s * .1, .19, -.02], [s * .15, .25, -.07], [s * .18, .34, -.13], [s * .185, .38, -.16]], [.03, .046, .03, .018], { sides: 7 }), green);
    part(THREE, body, strandGeometry(THREE, [[s * .185, .385, -.16], [s * .19, .2, -.15], [s * .19, .03, -.12], [s * .19, .015, -.03]], [.017, .012, .012, .005], { sides: 6 }), dark);
  }
  const hit = createHitBox(THREE, root, { radius: .5, y: top + .4, name: 'Chirp hit area' });
  const at = new THREE.Vector3();
  // What the film asks of him (0..1): `talk`, `cheer` (both arms up), `look` (-1..1, + = his left).
  const act = { talk: 0, cheer: 0, look: 0 }, eased = { ...act };
  let clock = x + z, w = { chirp: 0, glasses: 0, jump: 0 }, want = { ...w }, noteWait = 0;
  const reaction = createTapReaction({ duration: 2.2, variations: 2,
    apply(t, v) {
      want = { chirp: 0, glasses: 0, jump: 0 };
      if (v === 0) { want.chirp = hold(t, 0, .7); want.glasses = hold(t, .65, .95, .1); }
      else want.jump = Math.sin(Math.PI * smooth(t / .55)) * (t < .55 ? 1 : 0);
    },
    rest() { want = { chirp: 0, glasses: 0, jump: 0 }; } });
  return {
    id: 'chirp', root, object: root, hit, act,
    onTap() { const v = reaction.trigger(); sound(v ? 'boing' : 'chirp'); },
    update(dt) {
      reaction.update(dt);
      for (const key of Object.keys(w)) w[key] = ease(w[key], want[key], dt, 9);
      const calm = reducedMotion() ? .4 : 1;
      clock += dt;
      body.position.y = top + w.jump * .9 * calm;
      body.rotation.x = -w.jump * .25;
      torso.rotation.z = Math.sin(clock * 1.4) * .04 * calm;
      for (const { pivot, s } of antennae) pivot.rotation.set(-.35 + Math.sin(clock * 2 + s) * .1 * calm - w.jump * .5, 0, -s * (.35 + w.jump * .3));
      for (const [k, wing] of wings.entries()) wing.rotation.z = (k ? 1 : -1) * (.12 + Math.abs(Math.sin(clock * 22)) * .25 * w.chirp);
      arms[1].rotation.set(-1.6 * w.glasses, 0, .5 - .3 * w.glasses);
      arms[0].rotation.set(-.6 * w.chirp, 0, -.5 - .8 * w.jump);
      for (const key in act) eased[key] = ease(eased[key], act[key], dt, 7, 3);
      arms.forEach((arm, i) => { arm.rotation.z += (i ? 1 : -1) * 1.9 * eased.cheer; });
      arms[1].rotation.x -= (.9 + Math.sin(clock * 4) * .25) * eased.talk;
      head.rotation.set(-.08 * w.chirp + Math.sin(clock * .7) * .04 * calm, Math.sin(clock * .45) * .16 * calm + .8 * eased.look, Math.sin(clock * .9) * .05 * calm);
      const chat = Math.max(eased.talk, w.chirp) * (.4 + .6 * Math.abs(Math.sin(clock * 10)));
      mouth.visible = chat > .1; mouth.scale.y = .25 + .65 * chat; smile.visible = !mouth.visible;
      const wink = (clock % 4.3) < .16 ? Math.sin(Math.PI * (clock % 4.3) / .16) : 0;
      for (const lid of lids) { lid.scale.y = .3 + .9 * wink; lid.position.y = .085 - .045 * wink; }
      noteWait -= dt;
      if (notes && w.chirp > .5 && noteWait <= 0) { noteWait = .35; notes.emit(head.localToWorld(at.set(0, .15, .1))); }
    },
    reset() { reaction.reset(); for (const key of Object.keys(w)) w[key] = want[key] = 0; for (const key in act) act[key] = eased[key] = 0; },
  };
}

/** A five-pointed star (flat, a little thick) for Stella's wand and her badges. */
export function starGeometry(THREE, outer = .12, inner = .05, depth = .03) {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + Math.PI / 2, rr = i % 2 ? inner : outer; i ? shape.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : shape.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false }).translate(0, 0, -depth / 2);
}

/**
 * Stella, the star fairy: small and softly glowing sea-green, with firefly wings,
 * hair like gentle flames of light and a twig wand with a star at its tip. She
 * floats. Tap: she twirls and sprinkles stardust (`onSparkle(point)`), or waves
 * her wand in a wide arc.
 */
export function createStella({ THREE, scene, sound = () => {}, reducedMotion = () => false, onSparkle = () => {} }, { x = 0, y = 0, z = 0, yaw = 0, float = .5, wings: wingSize = 1, expressive = false, parent = scene } = {}) {
  const look = LOOKS.stella;
  const smoothGlow = (color, intensity, extra = {}) => new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: intensity, ...extra });
  const skin = smoothGlow(0xbff2ea, .3);
  const character = createHumanoidCharacter({
    version: 1, id: 'stella',
    body: { preset: 'female', height: look.height, headSize: 1.35 },
    face: { preset: 'round', expression: 'smile', eyeSize: 1.3, eyeColor: '#2a7a8a' },
    skin: { color: look.skin }, hair: { style: 'bald', color: '#e8fff8' },
    clothing: { top: { style: 't_shirt', color: '#8fe8d8' }, bottom: { style: 'shorts', color: '#8fe8d8' }, footwear: { style: 'barefoot' } },
  }, { hooks: { material: role => (role === 'skin' || role === 'warm' ? skin : undefined) } });
  const root = addGroup(THREE, parent, 'Stella', x, y, z, yaw);
  const body = addGroup(THREE, root, 'Stella floating', 0, float, 0);
  body.add(character.root);
  const turn = createRigRotator(character), H = look.height, k = H / 1.82 * 1.35;
  const J = name => character.joints.get(name), head = J('head'), hips = J('hips'), chest = J('chest'), spine = J('spine');
  const bodyPart = (name, joint) => character.meshes.find(m => m.name === name && m.parent === joint);
  // Hair of light: a smooth cap and tapered locks that rise and curl back like a soft flame
  // (they flicker), a curl at each cheek.
  const light = smoothGlow(look.hair, .8), flames = [];
  part(THREE, head, new THREE.IcosahedronGeometry(.13 * k, 2), light, [0, .158 * k, -.03 * k], [1.07, .76, 1]);
  const lock = [1, .74].map(size => strandGeometry(THREE, [[0, -.03, 0], [0, .06, -.012], [.006, .14, -.05], [.004, .2, -.11], [-.008, .225, -.17], [-.014, .215, -.205]].map(p => p.map(n => n * k * size)), [.05, .056, .046, .03, .014, .002].map(n => n * k * size), { sides: 7, flat: .7 }));
  for (const [a, tier, lean] of [[0, 0, .15], [-.62, 0, .1], [.62, 0, .1], [-1.15, 1, .25], [1.15, 1, .25], [-1.9, 1, .5], [1.9, 1, .5], [-2.7, 1, .7], [2.7, 1, .7]]) {
    const f = part(THREE, head, lock[tier], light, [Math.sin(a) * .085 * k, (.2 - (tier ? .03 : 0)) * k, (Math.cos(a) * .05 - .035) * k], [1, 1, 1], [-lean * .6, 0, -Math.sin(a) * .55], 'Hair flame');
    flames.push({ f, a });
  }
  for (const s of [-1, 1]) part(THREE, head, strandGeometry(THREE, [[s * .108, .17, .05], [s * .134, .12, .052], [s * .136, .07, .04], [s * .12, .035, .05], [s * .104, .045, .062]].map(p => p.map(n => n * k)), [.016, .018, .014, .009, .002].map(n => n * k), { sides: 6 }), light);
  // A thin gold tiara with a star over her brow.
  const gold = smoothGlow(look.star, .55);
  part(THREE, head, new THREE.TorusGeometry(.128 * k, .006 * k, 5, 22).rotateX(Math.PI / 2), gold, [0, .185 * k, -.004 * k], [1.02, 1, .96], [-.2, 0, 0]);
  part(THREE, head, starGeometry(THREE, .034 * k, .015 * k, .012 * k), gold, [0, .212 * k, .118 * k], [1, 1, 1], [-.25, 0, 0], 'Tiara star');
  // Her dress is a flower: a fitted bodice with a leaf collar, and two rows of petals over a soft skirt.
  const petal = smoothGlow(look.dress, .32, { side: THREE.DoubleSide }), under = smoothGlow(0xd8fff4, .4, { side: THREE.DoubleSide });
  const waist = rowsOf(bodyPart('waist', spine), { grow: 1.07 }), bust = rowsOf(bodyPart('top', chest), { grow: 1.07, to: H * .085 });
  part(THREE, spine, shellGeometry(THREE, waist), petal); part(THREE, chest, shellGeometry(THREE, bust), petal);
  part(THREE, hips, new THREE.TorusGeometry(1, .07, 5, 20).rotateX(Math.PI / 2), gold, [0, H * .078, 0], [H * .077, H * .075, H * .066]); // a gold cord
  part(THREE, hips, shellGeometry(THREE, [[-H * .27, H * .17, H * .15], [-H * .2, H * .145, H * .127], [-H * .1, H * .118, H * .1], [0, H * .098, H * .08], [H * .08, H * .078, H * .064]], { segments: 16 }), under);
  const petals = (count, length, width, flare, y0, turned, material) => {
    const shape = leafGeometry(THREE, length, width).rotateZ(Math.PI).rotateX(-flare);
    for (let i = 0; i < count; i++) { const a = (i + turned) / count * TAU; part(THREE, hips, shape, material, [Math.sin(a) * H * .07, y0, Math.cos(a) * H * .058], [1, 1, 1], [0, a, 0]); }
  };
  petals(8, H * .36, H * .17, .3, H * .07, .5, petal); petals(7, H * .24, H * .15, .5, H * .08, 0, petal);
  const collar = leafGeometry(THREE, H * .11, H * .06).rotateZ(Math.PI).rotateX(-.95);
  for (let i = 0; i < 7; i++) { const a = (i - 3) * .62; part(THREE, chest, collar, under, [Math.sin(a) * H * .035, H * .118, Math.cos(a) * H * .03], [1, 1, 1], [0, a, 0]); }
  part(THREE, chest, starGeometry(THREE, H * .03, H * .013, H * .012), gold, [0, H * .062, H * .108], [1, 1, 1], [-.1, 0, 0], 'Star brooch');
  for (const side of ['left', 'right']) { // puffed sleeves, pointed slippers
    part(THREE, J(`${side}Shoulder`), new THREE.IcosahedronGeometry(H * .047, 2), petal, [0, -H * .022, 0], [1, 1.1, 1]);
    part(THREE, J(`${side}Ankle`), strandGeometry(THREE, [[0, .012, -.045], [0, -.004, .01], [0, -.012, .07], [0, -.004, .125], [0, .03, .15]], [.026, .05, .046, .022, .002], { sides: 8, flat: .72 }), petal);
  }
  // Firefly wings: four leaves of light on her back, clear in the middle and bright at the rim.
  const wingMaterial = new THREE.MeshBasicMaterial({ color: look.light, transparent: true, opacity: .75, side: THREE.DoubleSide, depthWrite: false, vertexColors: true });
  const wingShape = leafGeometry(THREE, .95, .5), tints = [];
  for (let i = 0; i < wingShape.attributes.position.count; i++) tints.push(1, 1, 1, i % 3 === 1 ? .22 : .85);
  wingShape.setAttribute('color', new THREE.Float32BufferAttribute(tints, 4));
  const wings = [];
  for (const s of [-1, 1]) for (const [tilt, size] of [[.75, .9], [2.1, .6]]) {
    const wing = new THREE.Mesh(wingShape, wingMaterial);
    wing.name = 'Firefly wing';
    wing.scale.setScalar(size * H * .5 * wingSize);
    wing.position.set(s * .04, H * .02, -H * .07);
    chest.add(wing);
    wings.push({ wing, s, tilt });
  }
  // The twig wand with a star and two little leaves (right hand).
  const wand = addGroup(THREE, J('rightWrist'), 'Wand', 0, -.08, .03), twig = lambert(THREE, 0x8a6a44, { flatShading: false });
  part(THREE, wand, strandGeometry(THREE, [[0, 0, -.08], [.006, .004, .05], [-.004, .008, .2], [.003, 0, .33], [0, 0, .42]], [.012, .014, .012, .01, .007], { sides: 6 }), twig);
  for (const [s, at] of [[1, .24], [-1, .3]]) part(THREE, wand, leafGeometry(THREE, .08, .035), lambert(THREE, 0x7ec850, { side: THREE.DoubleSide }), [0, .006, at], [1, 1, 1], [Math.PI / 3, 0, s * -.9]);
  const star = part(THREE, wand, starGeometry(THREE, .09, .04, .025), glow(THREE, look.star, 1), [0, 0, .44], [1, 1, 1], [0, 0, 0], 'Wand star');
  const hit = createHitBox(THREE, root, { radius: H * .5, y: float + H * .55, name: 'Stella hit area' });
  const at = new THREE.Vector3();
  const face = expressive ? createNpcFace(character, { initialPhase: 1.3 }) : null; // (never with a merge of `faces`)
  // What the film asks of her (0..1): `talk`, `point` (the wand stretched out before her, its star at
  // chest height), `clasp` (hands together, moved), `open` (arms wide, a welcome), `look` (-1..1, + = her left).
  const act = { talk: 0, point: 0, clasp: 0, open: 0, look: 0 }, eased = { ...act };
  let clock = x + z, w = { twirl: 0, wave: 0 }, want = { ...w }, spin = 0, sparkleWait = 0;
  const reaction = createTapReaction({ duration: 2.4, variations: 2,
    apply(t, v) { want = { twirl: v ? 0 : hold(t, 0, .85), wave: v ? hold(t, 0, .8) : 0 }; },
    rest() { want = { twirl: 0, wave: 0 }; } });
  return {
    id: 'stella', root, object: root, hit, character, wandStar: star, act,
    /** True while a tap reaction plays (story cues wait for it). */
    get busy() { return reaction.active; },
    onTap() { reaction.trigger(); sound('fairy'); },
    update(dt) {
      reaction.update(dt);
      for (const key of Object.keys(w)) w[key] = ease(w[key], want[key], dt, 8);
      const calm = reducedMotion() ? .4 : 1;
      clock += dt;
      character.reset();
      body.position.y = float + Math.sin(clock * 1.6) * .08 * calm;
      // She twirls round while twirling, then settles facing forward again (a whole number of turns).
      if (w.twirl > .3 && !reducedMotion()) spin += dt * 4.2 * w.twirl;
      else spin += Math.max(-dt * 3, Math.min(dt * 3, (Math.round(spin / TAU) * TAU - spin) * Math.min(1, dt * 3)));
      body.rotation.y = spin;
      for (const { wing, s, tilt } of wings) wing.rotation.set(0, s * (.5 + Math.sin(clock * 16) * .35 * calm), s * tilt);
      for (const { f, a } of flames) f.scale.y = 1 + Math.sin(clock * 5 + a * 3) * .18 * calm;
      turn('head', -.05, Math.sin(clock * .5) * .2 * calm);
      for (const [side, sign] of [['left', 1], ['right', -1]]) { turn(`${side}Shoulder`, -.2, 0, sign * .35); turn(`${side}Elbow`, -.5); }
      turn('hips', 0, 0, 0);
      turn('leftKnee', .5); turn('leftHip', -.25); turn('rightKnee', .25); // floating with her toes pointed
      turn('rightShoulder', -1.6 * w.wave - .8 * w.twirl, Math.sin(clock * 3) * .6 * w.wave, -.6 * w.wave - .6 * w.twirl); turn('rightElbow', -.3 * w.wave);
      turn('leftShoulder', -.6 * w.twirl, 0, .6 * w.twirl);
      for (const key in act) eased[key] = ease(eased[key], act[key], dt, 5, 2.2);
      const { point, clasp, open, talk } = eased, pose = (side, k, [a, b, c, e]) => { const s = side === 'left' ? 1 : -1; turn(`${side}Shoulder`, (a + .2) * k, b * k, (c - s * .35) * k); turn(`${side}Elbow`, (e + .5) * k); };
      pose('right', point, [-.86, .14, .2, -1.01]); turn('rightWrist', .7 * point); wand.rotation.x = .8 * point; // (its star dips toward what she points at)
      pose('left', Math.max(point * .5, talk * .6, open) * (1 - clasp), [-.35, .52, .4, -1.47]); pose('right', open * (1 - clasp) * (1 - point), [-.35, -.52, -.4, -1.47]);
      pose('left', clasp, [-.11, -.7, .21, -2.06]); pose('right', clasp * (1 - point), [-.11, .7, -.2, -2.06]);
      turn('spine', .12 * point, 0, Math.sin(clock * .9) * .03 * calm); turn('head', .06 * point + Math.sin(clock * 3.1) * .05 * talk, .7 * eased.look, .12 * clasp + Math.sin(clock * 1.7) * .05 * talk);
      face?.update(dt, { expression: 'smile', talking: act.talk > .5, lookYaw: eased.look * .6, lookPitch: -.5 * point });
      sparkleWait -= dt;
      if ((w.twirl > .4 || w.wave > .4) && sparkleWait <= 0) { sparkleWait = .12; onSparkle(star.getWorldPosition(at)); }
    },
    reset() { face?.reset(); for (const key in act) act[key] = eased[key] = 0; reaction.reset(); spin = 0; for (const key of Object.keys(w)) w[key] = want[key] = 0; },
  };
}

/**
 * Bruno: a big brown bear who runs a travelling puppet theatre. A round bear head
 * on the humanoid body, a red waistcoat with gold buttons and a yellow bow tie. He
 * has a big voice, sneezes easily and cries happy tears. Tap: a huge sneeze
 * ("HAA-CHOO!", `onSneeze(point)`), or he dabs his eyes with a giant handkerchief.
 */
export function createBruno({ THREE, scene, sound = () => {}, reducedMotion = () => false, onSneeze = () => {} }, { x = 0, y = 0, z = 0, yaw = 0, parent = scene } = {}) {
  const look = LOOKS.bruno;
  const fur = lambert(THREE, look.fur);
  const character = createHumanoidCharacter({
    version: 1, id: 'bruno',
    body: { preset: 'heavy', height: look.height, headSize: 1, handSize: 1.4 },
    face: { preset: 'round' }, skin: { color: '#8a5a36' }, hair: { style: 'bald', color: '#000000' },
    clothing: { top: { style: 'long_sleeve_shirt', color: look.shirt }, bottom: { style: 'trousers', color: look.trousers }, footwear: { style: 'boots', color: look.shoes } },
  }, { hooks: { parts: { head() {}, hair() {} }, material: role => (role === 'skin' || role === 'warm' ? fur : undefined) } });
  const root = addGroup(THREE, parent, 'Bruno', x, y, z, yaw);
  root.add(character.root);
  const turn = createRigRotator(character), H = look.height, r = H * .14;
  const J = name => character.joints.get(name), bodyPart = (name, joint) => character.meshes.find(m => m.name === name && m.parent === joint);
  const head = addGroup(THREE, J('head'), 'Bear head', 0, r * .7, r * .05), pale = lambert(THREE, look.muzzle), deep = lambert(THREE, 0x5e3a20);
  const white = lambert(THREE, 0xffffff), black = lambert(THREE, 0x1e1a18), leaf = lambert(THREE, 0x2f6a4a), ribbon = lambert(THREE, 0xc0392b);
  // A broad round head with full cheeks, a soft muzzle and round ears.
  part(THREE, head, new THREE.IcosahedronGeometry(r, 3), fur, [0, 0, 0], [1.06, .96, .98]);
  for (const s of [-1, 1]) part(THREE, head, new THREE.IcosahedronGeometry(r * .5, 2), fur, [s * r * .62, -r * .36, r * .3], [1, .85, .95]);
  part(THREE, head, strandGeometry(THREE, [[0, -r * .1, r * .55], [0, -r * .2, r * .95], [0, -r * .24, r * 1.16]], [r * .56, r * .47, r * .28], { sides: 14, flat: .82 }), pale);
  for (const s of [-1, 1]) part(THREE, head, new THREE.IcosahedronGeometry(r * .25, 2), pale, [s * r * .2, -r * .32, r * 1.02], [1, .8, .8]);
  const nose = part(THREE, head, new THREE.IcosahedronGeometry(r * .15, 2), lambert(THREE, 0x2a1e1a), [0, -r * .08, r * 1.19], [1.3, .9, 1], [0, 0, 0], 'Bear nose');
  const tears = [], brows = [], lids = [];
  for (const s of [-1, 1]) {
    part(THREE, head, new THREE.IcosahedronGeometry(r * .16, 2), white, [s * r * .36, r * .2, r * .82], [1, 1.15, .55]);
    part(THREE, head, new THREE.IcosahedronGeometry(r * .085, 2), black, [s * r * .34, r * .18, r * .9]);
    part(THREE, head, new THREE.IcosahedronGeometry(r * .026, 1), white, [s * r * .34 + r * .03, r * .225, r * .972]);
    lids.push(part(THREE, head, new THREE.IcosahedronGeometry(r * .18, 2), fur, [s * r * .36, r * .34, r * .8], [1, .3, .62], [0, 0, 0], 'Bear eyelid'));
    brows.push(part(THREE, head, strandGeometry(THREE, [[-s * r * .15, -r * .01, r * .02], [0, r * .05, r * .03], [s * r * .17, -r * .02, -r * .05]], [r * .03, r * .065, r * .025], { sides: 6 }), deep, [s * r * .36, r * .5, r * .84], [1, 1, 1], [0, 0, 0], 'Bear brow'));
    part(THREE, head, new THREE.IcosahedronGeometry(r * .32, 2), fur, [s * r * .72, r * .76, -r * .02], [1, 1, .55]); // round ears
    part(THREE, head, new THREE.IcosahedronGeometry(r * .19, 2), pale, [s * r * .73, r * .76, r * .12], [1, 1, .4]);
    const tear = part(THREE, head, new THREE.IcosahedronGeometry(r * .06, 1), lambert(THREE, 0x8fd0ff, { transparent: true, opacity: .85 }), [s * r * .4, r * .05, r * .92], [1, 1.4, 1], [0, 0, 0], 'Tear');
    tear.visible = false;
    tears.push(tear);
  }
  const smile = part(THREE, head, strandGeometry(THREE, [[-r * .3, -r * .36, r * .98], [-r * .14, -r * .47, r * 1.15], [0, -r * .4, r * 1.24], [r * .14, -r * .47, r * 1.15], [r * .3, -r * .36, r * .98]], [r * .012, r * .026, r * .022, r * .026, r * .012], { sides: 5 }), black, [0, 0, 0], [1, 1, 1], [0, 0, 0], 'Bear smile');
  const mouth = addGroup(THREE, head, 'Bear mouth', 0, -r * .5, r * 1.02);
  part(THREE, mouth, new THREE.IcosahedronGeometry(r * .24, 2), lambert(THREE, 0x7a2430), [0, 0, 0], [1, .75, .5]);
  part(THREE, mouth, new THREE.IcosahedronGeometry(r * .15, 2), lambert(THREE, 0xe8808a), [0, -r * .07, r * .05], [1, .5, .5]);
  mouth.visible = false;
  // A green hunter's hat with a dented crown, a red band and a feather, tipped to one side.
  const hat = addGroup(THREE, head, 'Bear hat', r * .05, r * .84, -r * .04);
  hat.rotation.set(-.1, 0, .13);
  part(THREE, hat, new THREE.LatheGeometry([[.4, 0], [.74, .03], [.78, .07], [.74, .075], [.45, .06], [.42, .36], [.34, .5], [.16, .44], [0, .42]].map(([a, h]) => new THREE.Vector2(a * r, h * r)), 20), leaf);
  part(THREE, hat, new THREE.CylinderGeometry(r * .44, r * .462, r * .11, 20, 1, true), ribbon, [0, r * .12, 0]);
  part(THREE, hat, leafGeometry(THREE, r * .62, r * .2), lambert(THREE, 0xf2c84a, { side: THREE.DoubleSide }), [r * .43, r * .1, r * .05], [1, 1, 1], [-.35, 0, -.3]);
  // A fitted waistcoat, open at the collar, over his big tummy, with gold buttons and a watch chain.
  const chest = J('chest'), neck = J('neck'), spine = J('spine'), vest = lambert(THREE, look.vest, { side: THREE.DoubleSide }), gold = lambert(THREE, 0xf2c84a), trim = lambert(THREE, 0x8a2a20);
  const top = rowsOf(bodyPart('top', chest), { grow: 1.07, to: H * .092 }), waist = rowsOf(bodyPart('waist', spine), { grow: 1.09 });
  part(THREE, chest, shellGeometry(THREE, top, { from: .16, to: TAU - .16, segments: 22 }), vest);
  part(THREE, spine, shellGeometry(THREE, waist.map(([y, w, d, z = 0]) => [y, w, d * 1.1, z + H * .006]), { from: .05, to: TAU - .05, segments: 22 }), vest);
  const front = top[top.length - 1][2], [, , belly] = waist[Math.floor(waist.length / 2)];
  for (const s of [-1, 1]) part(THREE, chest, strandGeometry(THREE, [[s * H * .012, -H * .035, H * .093], [s * H * .05, H * .04, H * .093], [s * H * .072, H * .1, H * .05]], [H * .004, H * .02, H * .01], { sides: 6, flat: .3 }), trim); // lapels
  for (let k = 0; k < 2; k++) part(THREE, chest, new THREE.IcosahedronGeometry(H * .0115, 1), gold, [H * .016, -H * (.008 + k * .034), H * .098]);
  for (let k = 0; k < 3; k++) part(THREE, spine, new THREE.IcosahedronGeometry(H * .0115, 1), gold, [H * .014, H * (.082 - k * .038), belly * 1.1 + H * .012]);
  part(THREE, spine, strandGeometry(THREE, [[H * .014, H * .044, belly * 1.1 + H * .016], [-H * .04, H * .01, belly * 1.08 + H * .016], [-H * .085, H * .03, belly * .98 + H * .01]], [H * .0045, H * .0045, H * .0045], { sides: 5 }), gold); // the watch chain
  void front;
  const tie = lambert(THREE, look.bow);
  for (const s of [-1, 1]) part(THREE, neck, strandGeometry(THREE, [[0, 0, H * .062], [s * H * .028, H * .006, H * .066], [s * H * .058, 0, H * .058]], [H * .006, H * .02, H * .028], { sides: 7, flat: .42 }), tie);
  part(THREE, neck, new THREE.IcosahedronGeometry(H * .013, 1), tie, [0, 0, H * .068]);
  part(THREE, J('hips'), new THREE.IcosahedronGeometry(H * .042, 2), fur, [0, H * .02, -H * .095]); // a stub of a tail
  // Big soft paws with claws, and the giant spotted handkerchief.
  for (const side of ['left', 'right']) {
    const paw = J(`${side}Wrist`);
    part(THREE, paw, new THREE.IcosahedronGeometry(H * .044, 2), fur, [0, -H * .04, 0], [1, 1.1, .9]);
    for (const s of [-1, 0, 1]) { part(THREE, paw, new THREE.IcosahedronGeometry(H * .019, 1), fur, [s * H * .025, -H * .078, H * .01], [1, 1.2, 1]); part(THREE, paw, new THREE.ConeGeometry(H * .0055, H * .018, 5), black, [s * H * .025, -H * .102, H * .014], [1, 1, 1], [Math.PI, 0, 0]); }
  }
  const hanky = part(THREE, J('leftWrist'), new THREE.PlaneGeometry(.45, .45, 6, 6), lambert(THREE, 0xffffff, { side: THREE.DoubleSide }), [0, -.12, .12], [1, 1, 1], [0, 0, .3], 'Handkerchief');
  for (let i = 0, p = hanky.geometry.attributes.position; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 16) * .02 + Math.sin(p.getY(i) * 13) * .02); // crumpled
  hanky.geometry.computeVertexNormals();
  hanky.visible = false;
  const hit = createHitBox(THREE, root, { radius: H * .38, y: H * .55, name: 'Bruno hit area' });
  const at = new THREE.Vector3();
  let clock = x + z, w = { inhale: 0, sneeze: 0, cry: 0 }, want = { ...w }, sneezed = false;
  // Story travel (the cinematic openings), as for Pinocchio and Geppetto: `weight`
  // blends him to the spot the scene sets (x, z, yaw); `walk` (0..1) a heavy, calm
  // bear walk; `offer` (0..1) both paws held out in front (giving the coins). His face and moods
  // (0..1): `talk`, `joy` (a laugh, brows up), `clap`; `look` (-1..1) turns his head (+ = his left).
  const travel = { weight: 0, x, z, yaw, walk: 0, offer: 0, talk: 0, joy: 0, clap: 0, look: 0 }, eased = { talk: 0, joy: 0, clap: 0, look: 0 };
  let walkClock = 0, travelled = false, gape = 0;
  const reaction = createTapReaction({ duration: 2.6, variations: 2,
    apply(t, v) {
      want = { inhale: 0, sneeze: 0, cry: 0 };
      if (v === 0) { want.inhale = hold(t, 0, .4, .25); want.sneeze = hold(t, .42, .68, .06); if (t < .4) sneezed = false; }
      else want.cry = hold(t, 0, .82);
    },
    rest() { want = { inhale: 0, sneeze: 0, cry: 0 }; } });
  return {
    id: 'bruno', root, object: root, hit, character, head, travel,
    /** True while a tap reaction plays (story cues wait for it). */
    get busy() { return reaction.active; },
    onTap() { const v = reaction.trigger(); sound(v ? 'sob' : 'sneeze'); if (!v) sneezed = false; },
    update(dt) {
      reaction.update(dt);
      for (const key of Object.keys(w)) w[key] = ease(w[key], want[key], dt, 9);
      const calm = reducedMotion() ? .4 : 1;
      clock += dt;
      character.reset();
      turn('spine', Math.sin(clock * 1.2) * .02 * calm - .25 * w.inhale + .3 * w.sneeze);
      turn('head', -.3 * w.inhale + .35 * w.sneeze + .15 * w.cry, Math.sin(clock * .4) * .15 * calm);
      nose.scale.set(1.3 + w.inhale * .4, .9 + w.inhale * .3, 1);
      if (w.sneeze > .6 && !sneezed) { sneezed = true; onSneeze(nose.getWorldPosition(at)); }
      for (const [side, sign] of [['left', 1], ['right', -1]]) { turn(`${side}Shoulder`, -.1, 0, sign * .3); turn(`${side}Elbow`, -.4); }
      // Crying happy tears: the handkerchief at his eyes, shoulders shaking gently with sobs.
      hanky.visible = w.cry > .1;
      for (const tear of tears) { tear.visible = w.cry > .2; tear.position.y = (.05 - ((clock * .6) % 1) * .45) * r; }
      turn('leftShoulder', -1.9 * w.cry, 0, -.2 * w.cry); turn('leftElbow', -1.7 * w.cry);
      turn('chest', Math.abs(Math.sin(clock * 5)) * .06 * w.cry * calm);
      // Story travel: a calm walk, paws out to give something.
      const tw = travel.weight;
      if (tw > 0 || travelled) {
        root.position.x = x + (travel.x - x) * tw; root.position.z = z + (travel.z - z) * tw;
        root.rotation.y = yaw + Math.atan2(Math.sin(travel.yaw - yaw), Math.cos(travel.yaw - yaw)) * tw;
        travelled = tw > 0;
      }
      const strolling = travel.walk * tw;
      if (strolling > .001) {
        walkClock += dt * 5;
        const swing = Math.sin(walkClock) * strolling * calm;
        turn('leftHip', -.35 * swing); turn('rightHip', .35 * swing);
        turn('leftKnee', .3 * Math.max(0, swing)); turn('rightKnee', .3 * Math.max(0, -swing));
        turn('leftShoulder', .25 * swing * (1 - travel.offer)); turn('rightShoulder', -.25 * swing * (1 - travel.offer));
        turn('spine', 0, 0, Math.sin(walkClock) * .04 * strolling); // a bear's sway
      }
      for (const [side, sign] of [['left', 1], ['right', -1]]) { turn(`${side}Shoulder`, -1.1 * travel.offer, 0, -sign * .2 * travel.offer); turn(`${side}Elbow`, -.6 * travel.offer); }
      turn('spine', .15 * travel.offer); turn('head', .2 * travel.offer);
      for (const key in eased) eased[key] = ease(eased[key], travel[key], dt, 7, 3);
      const beat = Math.abs(Math.sin(clock * 7)) * eased.clap; // a slow, heavy clap
      for (const [side, sign] of [['left', 1], ['right', -1]]) { turn(`${side}Shoulder`, -.85 * eased.clap, -sign * .35 * eased.clap, sign * (.16 * beat - .3 * eased.clap)); turn(`${side}Elbow`, -.75 * eased.clap); }
      turn('head', -.08 * eased.joy + Math.sin(clock * 2.6) * .05 * eased.talk, .7 * eased.look);
      // His face: the mouth opens to talk, laugh and sneeze; lids close for the sneeze and now and then a blink.
      gape = ease(gape, Math.max(w.sneeze, .55 * w.inhale, .6 * eased.joy, eased.talk * (.3 + .7 * Math.abs(Math.sin(clock * 8)))), dt, 14, 6);
      mouth.visible = gape > .08; mouth.scale.set(.7 + .3 * gape, Math.max(.05, gape), 1); smile.visible = !mouth.visible;
      const blink = Math.max(w.sneeze, .6 * w.cry, (clock % 4.7) < .18 ? Math.sin(Math.PI * (clock % 4.7) / .18) : 0);
      for (const lid of lids) { lid.scale.y = .3 + .85 * blink; lid.position.y = r * (.34 - .13 * blink); }
      brows.forEach((brow, i) => { const s = i ? 1 : -1; brow.position.y = r * (.5 + .07 * Math.max(eased.joy, w.inhale) - .05 * w.sneeze); brow.rotation.z = -s * (.35 * w.cry - .25 * w.sneeze); });
    },
    reset() {
      reaction.reset(); for (const key of Object.keys(w)) w[key] = want[key] = 0;
      Object.assign(travel, { weight: 0, walk: 0, offer: 0, talk: 0, joy: 0, clap: 0, look: 0 }); for (const key in eased) eased[key] = 0; gape = 0;
      if (travelled) { root.position.x = x; root.position.z = z; root.rotation.y = yaw; travelled = false; }
    },
  };
}

/**
 * Big Blue: a giant, friendly, sleepy blue whale with a pale belly, small sleepy
 * eyes, flippers and a wide tail. Length about 14 units at scale 1. Tap: a sparkly
 * spout of water (`onSpout(point)`), a big yawn, or a gentle slap of the tail
 * (`onSplash(point)`).
 */
export function createBigBlue({ THREE, scene, sound = () => {}, reducedMotion = () => false, onSpout = () => {}, onSplash = () => {} }, { x = 0, y = 0, z = 0, yaw = 0, scale = 1, parent = scene } = {}) {
  const root = addGroup(THREE, parent, 'Big Blue', x, y, z, yaw);
  root.scale.setScalar(scale);
  const skin = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), blend = new THREE.Color(), under = new THREE.Color();
  const shade = (from, to, t) => blend.set(from).lerp(under.set(to), Math.max(0, Math.min(1, t))).getHex();
  const mix = (name, parent_, geometry) => { const mesh = new THREE.Mesh(geometry, skin); mesh.name = name; parent_.add(mesh); return mesh; };
  // Deep blue on her back, lighter on her sides with a few pale freckles, and cream below.
  const hide = (px, py, pz) => {
    const freckle = Math.sin(px * 5.1 + pz * 3.3) * Math.sin(pz * 4.7 - py * 6.1) > .86 ? .35 : 0;
    return py > -.35 ? shade(0x4c84cf, 0x27508f, (py + .35) / 2 - freckle) : shade(0x4c84cf, 0xe6f0f8, (-.35 - py) * 2.6);
  };
  const body = addGroup(THREE, root, 'Whale body');
  mix('Whale back', body, loftGeometry(THREE, [[-7, .4, .42, .42], [-6, .6, .66, .6], [-4.6, 1.08, 1.08, 1], [-2.6, 1.75, 1.5, 1.5], [-.4, 2.25, 1.8, 1.85], [1.8, 2.42, 1.88, 1.9], [3.1, 2.38, 1.76, 1.45], [4.3, 2.2, 1.5, .62], [5.5, 1.78, 1.18, .5], [6.5, 1.18, .8, .36], [7.1, .55, .42, .2], [7.3, .05, .05, .05]], hide, { sides: 28 }));
  // Her great lower jaw, pleated like a shell, opens for a yawn; pink inside.
  const jaw = addGroup(THREE, body, 'Whale jaw', 0, -.52, 2.9);
  mix('Whale chin', jaw, loftGeometry(THREE, [[-1.6, 1.9, .2, 1.3], [0, 2.28, .22, 1.42], [1.2, 2.24, .2, 1.36], [2.4, 2, .2, 1.14], [3.4, 1.52, .18, .84], [4.1, .92, .15, .52], [4.5, .2, .08, .15]], (px, py, pz, a) => (Math.cos(a) > .2 ? 0xe88a98 : Math.cos(a) > -.12 ? 0x4c84cf : Math.round(px / .24) % 2 ? 0xb4cce4 : 0xf2f7fb), { sides: 36 }));
  addPainted(THREE, jaw, 'Whale tongue', [{ geometry: new THREE.SphereGeometry(1, 16, 10), color: 0xf0909e, low: 0xc86078, at: [0, .12, 1.7], size: [1.35, .3, 1.9] }]);
  // Kind, sleepy eyes in soft rings, a smile line that runs back from the mouth, and brows.
  const lids = [], fins = [], pupils = [];
  for (const s of [-1, 1]) {
    addPainted(THREE, body, 'Whale eye', [
      { geometry: new THREE.SphereGeometry(.46, 14, 10), color: 0x6fa2e0, at: [s * 1.93, .2, 4.1], size: [.42, 1, 1.05] }, { geometry: new THREE.SphereGeometry(.34, 14, 10), color: 0xffffff, at: [s * 2.04, .18, 4.14], size: [.45, 1, 1] },
      { geometry: strandGeometry(THREE, [[s * 1.1, -.66, 6.5], [s * 1.84, -.72, 5.3], [s * 2.27, -.62, 4.1], [s * 2.42, -.28, 3.15], [s * 2.4, .06, 2.75]], [.03, .055, .065, .06, .01], { sides: 6 }), color: 0x1f3f74 },
      { geometry: strandGeometry(THREE, [[s * 1.72, .72, 4.75], [s * 1.95, .86, 4.2], [s * 2.07, .74, 3.55]], [.03, .09, .02], { sides: 6 }), color: 0x1f3f74 },
      ...[0, 1, 2, 3, 4].map(k => ({ geometry: new THREE.SphereGeometry(.09 - (k % 2) * .03, 7, 5), color: 0x76a6e2, at: [s * (.3 + k * .17), 1.28 - k * .17, 5.6 - k * .22 + (k % 2) * .5] }))]);
    pupils.push(addPainted(THREE, body, 'Whale pupil', [{ geometry: new THREE.SphereGeometry(.2, 12, 9), color: 0x12203a, size: [.4, 1.1, 1] }, { geometry: new THREE.SphereGeometry(.06, 8, 6), color: 0xffffff, at: [s * .07, .09, .07], size: [.4, 1, 1] }]));
    pupils.at(-1).position.set(s * 2.17, .16, 4.2);
    const lid = part(THREE, body, new THREE.SphereGeometry(.4, 14, 10), lambert(THREE, 0x3c6fb8), [s * 2.03, .36, 4.14], [.5, .5, 1.05], [0, 0, 0], 'Whale eyelid');
    lids.push(lid);
    const fin = addGroup(THREE, body, 'Flipper', s * 2, -.85, 2.2);
    const line = [[0, 0, 0], [s * .8, -.15, -.35], [s * 1.7, -.35, -.95], [s * 2.4, -.5, -1.75]];
    addPainted(THREE, fin, 'Flipper shape', [{ geometry: strandGeometry(THREE, line, [.09, .1, .08, .008], { sides: 12, flat: 6 }), color: 0x3a6fbc, low: 0xc8dcf0 },
      ...[1, 2, 3].map(k => ({ geometry: new THREE.SphereGeometry(.09, 7, 5), color: 0x5a92da, at: [s * (.35 + k * .5), -.06 - k * .09, .28 - k * .3] }))]);
    fin.userData.side = s;
    fins.push(fin);
  }
  addPainted(THREE, body, 'Dorsal fin', [{ geometry: strandGeometry(THREE, [[0, 1.2, -2.7], [0, 1.72, -3.2], [0, 1.98, -3.75], [0, 1.9, -4.1]], [.45, .28, .12, .01], { sides: 9, flat: .4 }), color: 0x23477f, low: 0x35639f },
    ...[0, 1, 2, 3].map(k => ({ geometry: new THREE.SphereGeometry(.16 - k * .025, 7, 5), color: 0x23477f, at: [0, .98 - k * .15, -4.7 - k * .5], size: [.7, .8, 1.2] })), { geometry: new THREE.TorusGeometry(.26, .09, 6, 14).rotateX(Math.PI / 2), color: 0x6fa2e0, at: [0, 1.86, 2.4], size: [1, .8, 1.2] }]);
  // The tail: a stock and two wide, curved flukes, on a pivot so it can sway and slap.
  const tail = addGroup(THREE, root, 'Whale tail', 0, 0, -6.6);
  mix('Tail stock', tail, loftGeometry(THREE, [[.5, .47, .5, .46], [-.4, .36, .4, .36], [-1.1, .26, .28, .24], [-1.6, .1, .1, .1]], hide, { sides: 14 }));
  const flukes = addGroup(THREE, tail, 'Flukes', 0, 0, -1.1);
  addPainted(THREE, flukes, 'Fluke shape', [-1, 1].map(s => ({ geometry: strandGeometry(THREE, [[0, 0, .1], [s * .8, .02, -.15], [s * 1.7, .1, -.55], [s * 2.5, .22, -1.15], [s * 2.9, .3, -1.7]], [.05, .11, .09, .055, .006], { sides: 12, flat: 7 }), color: 0x2f5fa6, low: 0x5a92da })));
  // The spout: a column of drops that rises, opens and falls back (hidden when still).
  const spout = addGroup(THREE, root, 'Spout', 0, 1.9, 2.4);
  const DROPS = 54, water = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.17, 1), new THREE.MeshLambertMaterial({ color: 0xe4f6ff, emissive: 0x4a6f92, transparent: true, opacity: .85 }), DROPS), drop = new THREE.Object3D();
  water.name = 'Spout water'; water.frustumCulled = false; water.raycast = () => {};
  spout.add(water);
  spout.visible = false;
  const hit = createHitBox(THREE, root, { radius: 4.5, y: 0, name: 'Big Blue hit area' });
  hit.scale.set(.6, .45, 1.6);
  const at = new THREE.Vector3();
  // What a film asks of her: `glad` (0..1, her eyes crinkle), `look` (-1..1, her eyes: + = forward).
  const act = { glad: 0, look: 0 }, eased = { ...act };
  let clock = x * .3 + z * .2, w = { spout: 0, yawn: 0, slap: 0 }, want = { ...w }, slapped = false, sprayed = false;
  const reaction = createTapReaction({ duration: 2.6, variations: 3,
    apply(t, v) {
      want = { spout: v === 0 ? hold(t, .05, .7, .15) : 0, yawn: v === 1 ? hold(t, .05, .78, .25) : 0, slap: v === 2 ? Math.sin(Math.PI * smooth(t / .7)) * (t < .7 ? 1 : 0) : 0 };
      if (t < .1) { slapped = false; sprayed = false; }
    },
    rest() { want = { spout: 0, yawn: 0, slap: 0 }; } });
  const sounds = ['spout', 'yawn', 'tailSlap'];
  return {
    id: 'big-blue', root, object: root, hit, act,
    onTap() { const v = reaction.trigger(); sound(sounds[v]); },
    update(dt) {
      reaction.update(dt);
      for (const key of Object.keys(w)) w[key] = ease(w[key], want[key], dt, 6);
      for (const key of Object.keys(act)) eased[key] = ease(eased[key], act[key], dt, 4, 1.5);
      const calm = reducedMotion() ? .4 : 1;
      clock += dt * .5;
      body.position.y = Math.sin(clock) * .15 * calm;
      body.rotation.x = Math.sin(clock * .8) * .02 * calm - w.slap * .08;
      body.scale.set(1 + Math.sin(clock * .9) * .012 * calm, 1 + Math.sin(clock * .9) * .012 * calm, 1); // she breathes
      tail.position.y = body.position.y;
      tail.rotation.x = Math.sin(clock * 1.2) * .12 * calm - w.slap * .9;
      flukes.rotation.x = Math.sin(clock * 1.2 - .9) * .22 * calm - w.slap * .35; // the flukes follow a little late
      for (const fin of fins) fin.rotation.z = fin.userData.side * Math.sin(clock * 1.4) * .15 * calm;
      jaw.rotation.x = w.yawn * .45 + Math.sin(clock * .9) * .012 * calm;
      const blink = Math.max(0, 1 - Math.abs((clock % 2.6) - .12) / .11);
      for (const lid of lids) { const shut = Math.min(1, Math.max(blink, w.yawn * .85, .3 + eased.glad * .22 - w.spout * .15)); lid.scale.y = .42 + shut * .62; lid.position.y = .42 - shut * .24; }
      for (const pupil of pupils) pupil.position.z = 4.2 + eased.look * .12 + Math.sin(clock * .6) * .03;
      spout.visible = w.spout > .02;
      if (spout.visible) {
        for (let i = 0; i < DROPS; i++) { // each drop flies up, spreads and falls back, again and again
          const t = (clock * 1.5 + i / DROPS) % 1, a = i * 2.4, rise = 4 * t * (1 - t * .78) * 1.15, out = .12 + t * t * 1.5;
          drop.position.set(Math.sin(a) * out, Math.max(0, rise * 3.3 * w.spout), Math.cos(a) * out);
          drop.scale.setScalar((.55 + (i % 4) * .2) * Math.min(1, t * 8, (1 - t) * 5) * w.spout + .001); drop.updateMatrix();
          water.setMatrixAt(i, drop.matrix);
        }
        water.instanceMatrix.needsUpdate = true;
      }
      if (w.spout > .7 && !sprayed) { sprayed = true; onSpout(spout.localToWorld(at.set(0, 3.2, 0))); }
      if (w.slap > .9 && !slapped) { slapped = true; onSplash(tail.localToWorld(at.set(0, 0, -1.6))); }
    },
    reset() { reaction.reset(); for (const key of Object.keys(w)) w[key] = want[key] = 0; for (const key of Object.keys(act)) act[key] = eased[key] = 0; },
  };
}

/**
 * Stardust: little glowing stars drifting round a point in slow circles (Stella's
 * magic in the room). `burst()` makes them swirl faster and brighter for a moment.
 */
export function createStardust(THREE, parent, { x = 0, y = 1.5, z = 0, count = 28, radius = 2.4, color = 0xfff2a8 } = {}) {
  const root = addGroup(THREE, parent, 'Stardust', x, y, z);
  const material = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .85, depthWrite: false });
  const shape = starGeometry(THREE, .07, .03, .01);
  const motes = Array.from({ length: count }, (_, i) => {
    const mesh = new THREE.Mesh(shape, material);
    mesh.raycast = () => {};
    root.add(mesh);
    return { mesh, a: i / count * TAU, r: radius * (.55 + (i % 5) * .1), h: ((i * 7) % 11) / 11 - .5, speed: .25 + (i % 3) * .08 };
  });
  let boost = 0, want = 0, clock = 0;
  return {
    root,
    burst() { want = 1; },
    update(dt) {
      want = Math.max(0, want - dt * .5);
      boost = ease(boost, want, dt, 3);
      clock += dt;
      for (const m of motes) {
        m.a += dt * m.speed * (1 + boost * 3);
        m.mesh.position.set(Math.sin(m.a) * m.r, m.h * 1.6 + Math.sin(clock * .8 + m.a * 2) * .15, Math.cos(m.a) * m.r * .7);
        m.mesh.rotation.z = m.a * 2;
        m.mesh.scale.setScalar(1 + boost * .8);
      }
      material.opacity = .65 + boost * .35;
    },
    reset() { boost = want = 0; },
  };
}
