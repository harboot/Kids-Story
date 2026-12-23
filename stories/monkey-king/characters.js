import { addGroup } from '../../core/geometry.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold, smooth } from '../../core/story-timeline.js';
import { createTravel, createTravelMover, createWalkCycle, resetTravel, walkPose, wavePose } from '../../core/story-travel.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { createGoldenStaff } from './magic.js';

// The four heroes of "The Monkey King", built once here and used by every scene, so
// they look the same all through the story. All designs are original (not a film's,
// a TV series' or a game's look). Each is a Universal Humanoid (core/humanoid/); Sun
// Wukong and Zhu Bajie wear an animal head of their own on the head joint, like the
// pigs and the wolf of "The Three Little Pigs" (a documented exception, AGENTS.md).
//
// Every hero gives the same contract to a scene:
//   { id, name, object, body, rig, head, grip, height, hit, travel, busy, expression,
//     onTap(), update(dt), reset() }
//   travel    core/story-travel.js: weight/x/z/yaw move the figure, and the pose channels
//             below (0..1, blended by the scene) act the story beat
//   body      a group between the root and the rig: hops, flips and leaps move it, so a
//             scene that places `object` is never fought
//   grip      a group in the right hand for what the hero carries
//   expression 'smile' | 'surprised' | 'sad' | 'angry' (the humans' faces; the animal
//             heads blink and open their mouths for 'surprised')
const TAU = Math.PI * 2;
export const POSE_CHANNELS = Object.freeze(['walk', 'wave', 'bow', 'point', 'cheer', 'kungfu', 'kick', 'crouch',
  'ride', 'surf', 'hold', 'lookUp', 'look', 'carry', 'palms', 'yawn', 'leap', 'munch', 'scout']);

// name, height, body preset, colours. Wukong is as tall as the others (user, 2026-12-20).
export const CAST = Object.freeze({
  wukong: Object.freeze({ id: 'wukong', name: 'Sun Wukong', height: 1.76, preset: 'slim',
    fur: 0xc8893a, face: 0xf3d7ae, eye: 0xe9b21c, tunic: 0xf2c230, trim: 0xc8372d, trousers: '#c8372d' }),
  tang: Object.freeze({ id: 'tang', name: 'Tang Sanzang', height: 1.78, preset: 'slim',
    skin: '#efc6a0', robe: 0xb8322c, gold: 0xe0b041, inner: '#f1e2c2' }),
  bajie: Object.freeze({ id: 'bajie', name: 'Zhu Bajie', height: 1.62, preset: 'heavy',
    skin: 0xf3b3bf, snout: 0xf59aaa, cloth: '#2f3a55', sash: 0xe8862a }),
  sha: Object.freeze({ id: 'sha', name: 'Sha Wujing', height: 1.98, preset: 'muscular',
    skin: '#8fa496', beard: '#8a3d24', cloth: '#5d6f86', beads: 0x6a3a2a }),
});

const hex = n => '#' + n.toString(16).padStart(6, '0');
const lambert = (THREE, color, extra = {}) => new THREE.MeshLambertMaterial({ color, flatShading: true, ...extra });

function buildRig(look, config, animalHead) {
  return createHumanoidCharacter({ version: 1, id: look.id, ...config },
    animalHead ? { hooks: { parts: { head() {}, hair() {} } } } : undefined);
}

/** A round monkey head: a heart-shaped cream face, big golden eyes, round ears and a tuft. */
function buildMonkeyHead(THREE, kit, parent, look, r) {
  const { mesh, round, facet } = kit;
  const head = addGroup(THREE, parent, 'Monkey head', 0, r * .8, r * .04);
  const fur = lambert(THREE, look.fur), face = lambert(THREE, look.face), dark = lambert(THREE, 0x3a2418);
  const white = lambert(THREE, 0xffffff), iris = lambert(THREE, look.eye);
  mesh(round, fur, 0, 0, 0, r, r * .96, r * .94, head);
  // The heart-shaped face: two brow lobes and a muzzle.
  for (const s of [-1, 1]) mesh(round, face, s * r * .3, r * .16, r * .62, r * .36, r * .34, r * .3, head);
  mesh(round, face, 0, -r * .3, r * .66, r * .5, r * .38, r * .36, head);
  mesh(round, dark, 0, -r * .2, r * 1.01, r * .08, r * .05, r * .04, head); // nose
  const eyes = [-1, 1].map(s => {
    const eye = addGroup(THREE, head, 'Monkey eye', s * r * .3, r * .18, r * .86);
    mesh(round, white, 0, 0, 0, r * .17, r * .2, r * .1, eye);
    mesh(round, iris, 0, -r * .02, r * .07, r * .11, r * .13, r * .06, eye);
    mesh(round, dark, 0, -r * .02, r * .11, r * .055, r * .065, r * .03, eye);
    mesh(round, white, s * -r * .03, r * .04, r * .13, r * .025, r * .025, r * .01, eye);
    return eye;
  });
  // A wide smile; it opens into an "o" when surprised.
  const smile = new THREE.Mesh(new THREE.TorusGeometry(r * .2, r * .03, 4, 10, Math.PI), dark);
  smile.name = 'Monkey smile';
  smile.position.set(0, -r * .36, r * .98);
  smile.rotation.set(-.35, 0, Math.PI);
  head.add(smile);
  const mouth = mesh(round, dark, 0, -r * .42, r * .96, r * .09, r * .1, r * .05, head);
  mouth.name = 'Monkey open mouth';
  mouth.visible = false;
  const ears = [-1, 1].map(s => {
    const ear = addGroup(THREE, head, 'Monkey ear', s * r * .95, r * .1, 0);
    mesh(round, fur, 0, 0, 0, r * .24, r * .3, r * .12, ear);
    mesh(round, face, s * r * .02, 0, r * .05, r * .15, r * .2, r * .08, ear);
    return ear;
  });
  // A little tuft of fur on top.
  for (let i = 0; i < 3; i++) mesh(facet, fur, (i - 1) * r * .16, r * .92, -r * .05, r * .14, r * .26, r * .12, head).rotation.z = (1 - i) * .35;
  return { head, eyes, ears, smile, mouth };
}

/** A friendly pig head with a big snout and wide floppy ears (unlike the Three Little Pigs' pointed ears). */
function buildPigHead(THREE, kit, parent, look, r) {
  const { mesh, round } = kit;
  const head = addGroup(THREE, parent, 'Pig head', 0, r * .78, r * .05);
  const skin = lambert(THREE, look.skin), snoutMat = lambert(THREE, look.snout), dark = lambert(THREE, 0x5a2a34);
  const white = lambert(THREE, 0xffffff), black = lambert(THREE, 0x22181c);
  mesh(round, skin, 0, 0, 0, r * 1.08, r, r, head);
  const snout = new THREE.Mesh(new THREE.CylinderGeometry(r * .42, r * .48, r * .4, 12).rotateX(Math.PI / 2), snoutMat);
  snout.position.set(0, -r * .18, r * .98);
  head.add(snout);
  for (const s of [-1, 1]) mesh(round, dark, s * r * .15, -r * .18, r * 1.18, r * .08, r * .1, r * .03, head);
  const eyes = [-1, 1].map(s => {
    const eye = addGroup(THREE, head, 'Pig eye', s * r * .4, r * .3, r * .8);
    mesh(round, white, 0, 0, 0, r * .13, r * .14, r * .07, eye);
    mesh(round, black, 0, -r * .01, r * .05, r * .07, r * .08, r * .04, eye);
    return eye;
  });
  const smile = new THREE.Mesh(new THREE.TorusGeometry(r * .28, r * .035, 4, 10, Math.PI), dark);
  smile.name = 'Pig smile';
  smile.position.set(0, -r * .5, r * .86);
  smile.rotation.set(-.3, 0, Math.PI);
  head.add(smile);
  const mouth = mesh(round, dark, 0, -r * .55, r * .86, r * .14, r * .14, r * .06, head);
  mouth.name = 'Pig open mouth';
  mouth.visible = false;
  // Wide ears that hang down by the cheeks and flap.
  const ears = [-1, 1].map(s => {
    const ear = addGroup(THREE, head, 'Pig ear', s * r * .72, r * .62, r * .1);
    mesh(new THREE.ConeGeometry(r * .42, r * .8, 4), skin, 0, -r * .3, r * .08, 1, 1, .35, ear).rotation.set(Math.PI - .3, Math.PI / 4, 0);
    ear.rotation.z = s * .5;
    return ear;
  });
  return { head, eyes, ears, smile, mouth };
}

/** A long tail in named links that sway (a monkey's). */
function buildTail(THREE, kit, parent, color, length, links = 7) {
  const { mesh, round } = kit;
  const fur = lambert(THREE, color);
  const segments = [];
  let joint = addGroup(THREE, parent, 'Tail', 0, -.02, -.12);
  for (let i = 0; i < links; i++) {
    const link = addGroup(THREE, joint, 'Tail link', 0, 0, i ? -length / links : 0);
    mesh(round, fur, 0, 0, -length / links / 2, .04 * (1 - i / links * .4), .04 * (1 - i / links * .4), length / links * .62, link);
    segments.push(link);
    joint = link;
  }
  return segments;
}

/**
 * Wukong's clothes as the hero (from scene 3 on), over his plain yellow shirt and red
 * trousers: a red cloud collar with golden edges, a crossed front, a short golden-yellow
 * coat over a tiger-skin skirt (the novel's), a red sash with a golden buckle, golden
 * bracers and shin guards, a red scarf that streams behind him, and the golden headband
 * with its two curls and a ruby. Cloth that hangs free goes into `sway`.
 */
function dressWukong(THREE, kit, { cast, r, head, joint, hips, chest, neck, sway }) {
  const { mesh, round, box } = kit;
  const red = lambert(THREE, cast.trim), dark = lambert(THREE, 0x8e1f22);
  const gold = lambert(THREE, 0xf2bd3e, { emissive: 0x3a2400 }), ruby = lambert(THREE, 0xd8283a, { emissive: 0x4a0610 });
  const tiger = lambert(THREE, 0xe8902e), stripe = lambert(THREE, 0x3a2418), cream = lambert(THREE, 0xfbe9c0);
  const barrel = (top, bottom, h, n = 14) => new THREE.CylinderGeometry(top, bottom, h, n);

  // The tiger-skin skirt: a flared cone with dark stripes pointing down and a cream hem.
  const flat = .86, slope = (.252 - .165) / .34, radius = y => .165 + (.02 - y) * slope;
  mesh(barrel(.165, .252, .34), tiger, 0, -.15, 0, 1, 1, flat, hips);
  mesh(barrel(.252, .256, .025), cream, 0, -.322, 0, 1, 1, flat, hips);
  const wedge = new THREE.ConeGeometry(.02, .1, 3).rotateX(Math.PI);
  for (let i = 0; i < 20; i++) {
    const a = (i + .5) / 20 * TAU, y = i % 2 ? -.265 : -.215, out = radius(y) + .002;
    const mark = mesh(wedge, stripe, Math.sin(a) * out, y, Math.cos(a) * out * flat, 1, i % 2 ? .8 : 1, .35, hips);
    mark.rotation.set(-Math.atan(slope), a, 0, 'YXZ');
  }
  // The short coat over it, open at the front, edged with red and gold.
  const open = .5, coat = (top, bottom, h) => new THREE.CylinderGeometry(top, bottom, h, 16, 1, true, open, TAU - open * 2);
  const cloth = lambert(THREE, cast.tunic, { side: THREE.DoubleSide }), trim = lambert(THREE, cast.trim, { side: THREE.DoubleSide }), edge = lambert(THREE, 0xf2bd3e, { emissive: 0x3a2400, side: THREE.DoubleSide });
  mesh(coat(.178, .232, .19), cloth, 0, -.07, 0, 1, 1, flat, hips);
  mesh(coat(.234, .243, .03), trim, 0, -.175, 0, 1, 1, flat, hips);
  mesh(coat(.245, .247, .01), edge, 0, -.193, 0, 1, 1, flat, hips);
  // The sash, its golden buckle, and two loose ends that swing.
  mesh(barrel(.18, .182, .075), red, 0, .035, 0, 1, 1, .84, hips);
  for (const y of [-.003, .073]) mesh(barrel(.184, .184, .01), gold, 0, y, 0, 1, 1, .84, hips);
  mesh(barrel(.05, .05, .025, 8).rotateX(Math.PI / 2), gold, 0, .035, .158, 1, 1, 1, hips);
  mesh(round, ruby, 0, .035, .172, .024, .024, .012, hips);
  for (const s of [-1, 1]) {
    const end = addGroup(THREE, hips, 'Sash end', s * .045, .01, .165);
    mesh(box, s > 0 ? red : dark, 0, -.115, .02, .055, .23, .014, end);
    mesh(box, gold, 0, -.235, .02, .057, .018, .018, end);
    end.rotation.set(-.28, 0, s * .1);
    sway.push({ link: end, x: -.28, z: s * .1, phase: s, front: true });
  }
  // Parts that never move on their own go straight onto the chest, so that they merge.
  const settle = group => {
    for (const part of [...group.children]) {
      part.position.applyQuaternion(group.quaternion).add(group.position);
      part.quaternion.premultiply(group.quaternion);
      group.parent.add(part);
    }
    group.removeFromParent();
  };
  // The crossed front of his shirt: two red bands with golden edges, meeting at the sash.
  for (const s of [-1, 1]) {
    const band = addGroup(THREE, chest, 'Shirt front', s * .055, .045, .112 + (s > 0 ? .008 : 0));
    band.rotation.z = -s * .3;
    mesh(box, red, 0, 0, 0, .05, .32, .014, band);
    mesh(box, gold, -s * .029, 0, .002, .01, .32, .016, band);
    settle(band);
  }
  // The cloud collar: eight red petals with golden edges lying round his shoulders.
  for (let i = 0; i < 8; i++) {
    const a = (i + .5) / 8 * TAU, wide = 1 + .32 * Math.abs(Math.sin(a));
    const petal = addGroup(THREE, chest, 'Collar petal', Math.sin(a) * .135 * wide, .232, Math.cos(a) * .105, a);
    petal.rotation.set(.42, a, 0, 'YXZ');
    mesh(round, gold, 0, -.004, 0, .078, .013, .078, petal);
    mesh(round, i % 2 ? red : dark, 0, .003, -.004, .062, .016, .062, petal);
    mesh(round, gold, 0, .014, .02, .014, .01, .014, petal);
    settle(petal);
  }
  // Golden bracers and shin guards with red bands.
  for (const side of ['left', 'right']) {
    mesh(barrel(.063, .052, .15, 10), gold, 0, -.145, 0, 1, 1, .92, joint(`${side}Elbow`));
    for (const y of [-.075, -.215]) mesh(barrel(.066, .066, .02, 10), red, 0, y, 0, 1, 1, .92, joint(`${side}Elbow`));
    mesh(round, ruby, 0, -.145, .055, .02, .028, .012, joint(`${side}Elbow`));
    mesh(barrel(.072, .066, .13, 10), gold, 0, -.14, 0, 1, 1, 1, joint(`${side}Knee`));
    for (const y of [-.07, -.21]) mesh(barrel(.076, .076, .018, 10), red, 0, y, 0, 1, 1, 1, joint(`${side}Knee`));
  }
  // The scarf round his neck, and two long tails down his back in named links.
  mesh(new THREE.TorusGeometry(.105, .038, 6, 16).rotateX(Math.PI / 2), red, 0, .045, 0, 1.05, 1.1, 1, neck);
  mesh(round, dark, 0, .035, -.13, .05, .045, .04, neck);
  for (const s of [-1, 1]) {
    let at = addGroup(THREE, chest, 'Scarf tail', s * .035, .21, -.16);
    for (let i = 0; i < 4; i++) {
      const link = i ? addGroup(THREE, at, 'Scarf link', 0, -.135, 0) : at;
      mesh(box, i % 2 ? dark : red, 0, -.07, 0, .075 + .008 * i, .145, .012, link);
      if (i === 3) mesh(box, gold, 0, -.145, 0, .101, .016, .016, link);
      sway.push({ link, x: i ? .04 : .3, z: i ? 0 : s * .12, phase: i * .8 + s * .5 });
      at = link;
    }
  }
  // The golden headband sits above his eyes: a rope of two rings, two curls and a ruby.
  const band = addGroup(THREE, head, 'Golden headband', 0, r * .56, 0);
  band.rotation.x = -.06;
  for (const y of [-.05, .05]) mesh(new THREE.TorusGeometry(1, .055, 6, 28).rotateX(Math.PI / 2), gold, 0, r * y, 0, r * .845, r, r * .815, band);
  for (const s of [-1, 1]) {
    const curl = mesh(new THREE.TorusGeometry(r * .13, r * .045, 6, 14, Math.PI * 1.55), gold, s * r * .15, r * .15, r * .82, 1, 1, 1, band);
    curl.rotation.set(-.2, 0, s > 0 ? -Math.PI * .5 : -Math.PI * .05);
  }
  mesh(round, gold, 0, 0, r * .84, r * .13, r * .16, r * .06, band);
  mesh(round, ruby, 0, 0, r * .885, r * .08, r * .105, r * .045, band);
  // Friendly brows, rosy cheeks and tufts of fur along his cheeks.
  const fur = lambert(THREE, cast.fur), deep = lambert(THREE, 0x8a5524), blush = lambert(THREE, 0xf0aa8c);
  for (const s of [-1, 1]) {
    mesh(round, deep, s * r * .3, r * .435, r * .85, r * .15, r * .03, r * .04, head).rotation.z = s * -.18;
    mesh(round, blush, s * r * .46, -r * .1, r * .85, r * .09, r * .055, r * .03, head).rotation.y = s * .5;
    for (let i = 0; i < 3; i++) {
      const tuft = mesh(new THREE.ConeGeometry(r * .13, r * .4, 5), i === 1 ? deep : fur, s * r * (.86 - i * .1), -r * (.22 + i * .2), r * (.3 + i * .06), 1, 1, .6, head);
      tuft.rotation.z = -s * (1.95 + i * .3);
    }
  }
}

/**
 * One hero at (x, z) facing `yaw`. Options:
 *   wukong: { look: 'hero' | 'wild' (scenes 1–2: no clothes, headband or staff), staff: true }
 *   tang:   { staff: true }   bajie: { rake: true }   sha: { staff: true, luggage: true }
 * `sound(name)` plays a story sound (audio.js).
 */
export function createHero(THREE, scene, kit, id, { x = 0, z = 0, yaw = 0, sound = () => {}, look = 'hero', staff = true, rake = true, luggage = true } = {}) {
  const cast = CAST[id];
  if (!cast) throw new TypeError(`Unknown hero: ${id}`);
  const { mesh, box, round } = kit;
  const height = cast.height, k = height / 1.82;
  const wild = id === 'wukong' && look === 'wild';
  let rig;
  if (id === 'wukong') rig = buildRig(cast, {
    body: { preset: cast.preset, height, headSize: 1, armLength: 1.12, legLength: .9, handSize: 1.2, footSize: 1.25 },
    skin: { color: hex(cast.fur) }, hair: { style: 'bald', color: '#000000' },
    clothing: wild
      ? { top: { style: 'bare' }, bottom: { style: 'shorts', color: '#9a6428' }, footwear: { style: 'barefoot', color: hex(cast.fur) } }
      : { top: { style: 'long_sleeve_shirt', color: hex(cast.tunic) }, bottom: { style: 'trousers', color: cast.trousers },
        footwear: { style: 'boots', color: '#2e2630' } },
  }, true);
  else if (id === 'bajie') rig = buildRig(cast, {
    body: { preset: cast.preset, height, headSize: 1 }, skin: { color: hex(cast.skin) }, hair: { style: 'bald', color: '#000000' },
    clothing: { top: { style: 'sleeveless_vest', color: cast.cloth }, bottom: { style: 'trousers', color: cast.cloth },
      footwear: { style: 'shoes', color: '#2a2224' } },
  }, true);
  else if (id === 'tang') rig = buildRig(cast, {
    body: { preset: cast.preset, height, headSize: 1.12 },
    face: { preset: 'round', expression: 'smile', noseShape: 'button', eyebrowShape: 'natural', eyeSize: 1.1 },
    skin: { color: cast.skin }, hair: { style: 'bald', color: '#3a2a22' },
    clothing: { top: { style: 'long_sleeve_shirt', color: cast.inner }, bottom: { style: 'trousers', color: cast.inner },
      footwear: { style: 'shoes', color: '#5a3a2a' } },
  });
  else rig = buildRig(cast, {
    body: { preset: cast.preset, height, headSize: 1.08 },
    face: { preset: 'square', expression: 'smile', noseShape: 'straight', eyebrowShape: 'straight',
      facialHair: 'beard', facialHairColor: cast.beard },
    skin: { color: cast.skin }, hair: { style: 'buzz_cut', color: cast.beard },
    clothing: { top: { style: 'long_sleeve_shirt', color: cast.cloth }, bottom: { style: 'trousers', color: cast.cloth },
      footwear: { style: 'sandals', color: '#6a4a30' } },
  });

  const object = addGroup(THREE, scene, cast.name, x, 0, z, yaw);
  const body = addGroup(THREE, object, `${cast.name} body`);
  body.add(rig.root);
  const joint = name => rig.joints.get(name);
  const turn = createRigRotator(rig);
  const headJoint = joint('head'), hips = joint('hips'), chest = joint('chest'), neck = joint('neck');
  const grip = addGroup(THREE, joint('rightWrist'), `${cast.name}’s hand`, 0, -.08 * k, .03);
  const props = {};
  let animal = null, tail = [], face = null, belly = null, fist = null;
  const sway = []; // cloth that swings behind his moves: { link, x, z, phase }

  if (id === 'wukong') {
    const r = height * .21;
    animal = buildMonkeyHead(THREE, kit, headJoint, cast, r);
    tail = buildTail(THREE, kit, hips, cast.fur, .95);
    if (wild) {
      // A skirt of big green leaves round the waist.
      const leaf = lambert(THREE, 0x5f9a3a), leaf2 = lambert(THREE, 0x7cb04a);
      for (let i = 0; i < 9; i++) {
        const a = i / 9 * TAU;
        mesh(round, i % 2 ? leaf : leaf2, Math.sin(a) * .17, -.12, Math.cos(a) * .13, .07, .15, .025, hips).rotation.set(.25 * Math.cos(a), a, 0);
      }
    } else {
      dressWukong(THREE, kit, { cast, r, head: animal.head, joint, hips, chest, neck, sway });
      if (staff) {
        props.staff = createGoldenStaff(THREE, grip, { length: 1.7 });
        // In front of his palm, clear of his arm and tunic, with his fingers closed round it.
        props.staff.object.position.set(-.02, 0, .085);
        fist = addGroup(THREE, grip, 'Staff fist', -.02, 0, .085);
        const fur = lambert(THREE, cast.fur);
        for (let i = 0; i < 4; i++) mesh(round, fur, 0, .036 - i * .024, .012, .058, .017, .052, fist);
        mesh(round, fur, .03, .02, -.02, .03, .045, .05, fist);
      }
    }
  } else if (id === 'bajie') {
    const r = height * .23;
    animal = buildPigHead(THREE, kit, headJoint, cast, r);
    // A big round belly (it wobbles when he laughs), an orange sash and a curly tail.
    const skin = lambert(THREE, cast.skin);
    belly = addGroup(THREE, hips, 'Belly', 0, .12, .1);
    mesh(round, skin, 0, 0, .06, .3, .3, .26, belly);
    mesh(round, lambert(THREE, 0xc87a86), 0, -.02, .32, .02, .02, .01, belly);
    mesh(new THREE.CylinderGeometry(.3, .3, .08, 12), lambert(THREE, cast.sash), 0, .03, .04, 1, 1, .9, hips);
    mesh(box, lambert(THREE, cast.sash), .14, -.1, .22, .08, .2, .03, hips).rotation.z = .2;
    mesh(new THREE.TorusGeometry(.05, .015, 4, 10, TAU * .8), skin, 0, -.04, -.26, 1, 1, 1, hips).rotation.y = Math.PI / 2;
    if (rake) props.rake = addRake(THREE, kit, grip);
  } else if (id === 'tang') {
    face = createNpcFace(rig);
    // A long red robe with a golden patchwork sash over the left shoulder, wide sleeves,
    // and a five-petal monk's crown.
    const robe = lambert(THREE, cast.robe), gold = lambert(THREE, cast.gold), cream = lambert(THREE, 0xf1e2c2);
    mesh(new THREE.CylinderGeometry(.2 * k, .34 * k, .86 * k, 12), robe, 0, -.36 * k, 0, 1, 1, .82, hips);
    mesh(new THREE.CylinderGeometry(.345 * k, .35 * k, .06, 12), gold, 0, -.78 * k, 0, 1, 1, .82, hips);
    mesh(box, robe, 0, -.05, .015, .4, .44, .28, chest);
    const sash = addGroup(THREE, chest, 'Kasaya sash', 0, -.04, .02);
    sash.rotation.z = -.55;
    mesh(box, gold, 0, 0, .13, .12, .62, .03, sash);
    for (let i = 0; i < 4; i++) mesh(box, robe, 0, -.24 + i * .16, .145, .1, .012, .01, sash);
    for (const side of ['left', 'right']) {
      mesh(new THREE.CylinderGeometry(.07, .13, .24, 8), robe, 0, -.16, 0, 1, 1, 1, joint(`${side}Elbow`));
      mesh(new THREE.CylinderGeometry(.131, .132, .03, 8), gold, 0, -.28, 0, 1, 1, 1, joint(`${side}Elbow`));
    }
    const crown = addGroup(THREE, headJoint, 'Monk’s crown', 0, .27, .02);
    mesh(new THREE.CylinderGeometry(.14, .15, .05, 12), gold, 0, 0, 0, 1, 1, 1, crown);
    for (let i = 0; i < 5; i++) {
      const a = (i - 2) * .42;
      const petal = mesh(box, i % 2 ? cream : robe, Math.sin(a) * .13, .08, Math.cos(a) * .13, .075, .13, .015, crown);
      petal.rotation.set(-.2, a, 0);
      mesh(round, gold, Math.sin(a) * .135, .15, Math.cos(a) * .135, .025, .025, .01, crown);
    }
    if (staff) props.staff = addRingStaff(THREE, kit, grip);
  } else {
    face = createNpcFace(rig);
    // A short robe over the trousers, a necklace of big wooden beads, a rope belt.
    const cloth = lambert(THREE, 0x4c5c70), beads = lambert(THREE, cast.beads);
    mesh(new THREE.CylinderGeometry(.2 * k, .3 * k, .4 * k, 10), cloth, 0, -.15 * k, 0, 1, 1, .85, hips);
    mesh(new THREE.CylinderGeometry(.215 * k, .215 * k, .06, 10), lambert(THREE, 0xc8a46a), 0, .03, 0, 1, 1, .85, hips);
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * TAU;
      mesh(round, beads, Math.sin(a) * .15 * k, -.05 - .06 * Math.max(0, Math.cos(a)), Math.cos(a) * .13 * k, .045, .045, .045, neck);
    }
    if (staff) props.staff = addSpadeStaff(THREE, kit, grip);
    if (luggage) props.luggage = addLuggage(THREE, kit, chest);
  }

  const travel = createTravel({ x, z, yaw }, POSE_CHANNELS);
  const mover = createTravelMover(object, { x, z, yaw });
  const gait = createWalkCycle({ rate: id === 'wukong' ? 8 : 6.6 });
  // Phase clocks (radians, advanced by speed × dt): breathing and idle, waving, tail, blinking.
  let idle = x * 1.3 + z, waving = 0, swish = 0, blink = 0, flip = 0, hop = 0, extra = 0, wobble = 0;
  const tap = createTapReaction({ duration: 2.3, variations: 2,
    apply(t, variation) {
      const out = pulse(t);
      // Wukong: a back somersault, then scratching his head with a giggle.
      // Tang: a bow with palms together, then he rings his staff.
      // Bajie: rubs his belly and laughs, then a big yawn and stretch.
      // Sha: lifts the luggage high, then strokes his beard and nods.
      flip = id === 'wukong' && variation === 0 ? smooth((t - .12) / .7) : 0;
      hop = id === 'wukong' && variation === 0 ? Math.sin(Math.PI * Math.min(1, Math.max(0, (t - .08) / .78))) : out * .2;
      extra = hold(t, [.04, .62], .3); // eased in and out over .7 s: the arms swing far
      wobble = id === 'bajie' && variation === 0 ? out : 0;
    },
    rest() { flip = 0; hop = 0; extra = 0; wobble = 0; } });
  const handAt = new THREE.Vector3(), handTurn = new THREE.Quaternion(), staffTurn = new THREE.Quaternion(), staffWant = new THREE.Quaternion(), lean = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), .04);
  let pending = false;
  const play = variation => sound({ wukong: variation ? 'giggle' : 'flip', tang: variation ? 'ring' : 'bow',
    bajie: variation ? 'yawn' : 'oink', sha: variation ? 'hum' : 'heave' }[id]);
  const hero = {
    id, name: cast.name, object, body, rig, head: animal?.head ?? headJoint, grip, height, props, travel, mover,
    tail, expression: 'smile',
    hit: createHitBox(THREE, object, { y: height * .55, radius: height * .34, name: `${cast.name} hit area` }),
    get busy() { return tap.active || pending; },
    get variation() { return tap.variation; },
    // A tap during a reaction is never lost: the next variation follows as soon as this
    // one ends (a restart would snap a somersault or raised arms back mid-move).
    onTap() {
      if (tap.active) { pending = true; return; }
      play(tap.trigger());
    },
    reset() {
      idle = x * 1.3 + z; waving = 0; swish = 0; blink = 0;
      resetTravel(travel); mover.reset(); gait.reset(); tap.reset(); face?.reset(); pending = false;
      hero.expression = 'smile';
      body.position.set(0, 0, 0); body.rotation.set(0, 0, 0);
      props.staff?.reset?.();
      staffTurn.identity();
      hero.update(0);
    },
    update(dt) {
      const step = Number.isFinite(dt) && dt > 0 ? dt : 0;
      idle += step; waving += step * 6; swish += step * 1.7; blink += step;
      tap.update(step);
      if (pending && !tap.active) { pending = false; play(tap.trigger()); }
      const v = tap.active ? tap.variation : -1, act = tap.active ? extra : 0;
      rig.reset();
      const tw = mover.update(travel), c = travel;
      const walk = c.walk;
      const busyArms = Math.max(c.carry, c.hold, c.palms, c.ride, c.surf, c.kungfu, c.cheer, c.munch, c.scout);
      body.position.y = walkPose(turn, gait.update(step, walk), walk, { armFree: 1 - busyArms, hip: id === 'wukong' ? .5 : .4 });
      // Hops and the somersault (Wukong), a leap (any hero the scene lifts), and the ride seat.
      // The somersault turns round his middle (half his height), not round his feet.
      const angle = -flip * TAU, pivot = height * .5;
      body.position.y += .55 * hop * height + .8 * c.leap * height + pivot * (1 - Math.cos(angle));
      body.position.z = -pivot * Math.sin(angle);
      body.rotation.x = angle;
      // Breathing; Wukong bounces on his toes, curious.
      const breathe = Math.sin(idle * (id === 'wukong' ? 2.6 : 1.6));
      turn('chest', .02 * breathe + .3 * c.bow + .18 * c.kungfu + .2 * c.crouch + .1 * c.surf);
      turn('spine', .15 * c.bow + .1 * c.crouch);
      turn('head', .25 * c.bow - .35 * c.lookUp + .05 * breathe * (id === 'wukong' ? 1 : .3), .7 * c.look + .25 * c.kungfu, 0);
      // Knees: crouching, a kung fu horse stance, a cloud-surfer's stance, riding.
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        turn(`${side}Hip`, -1 * c.crouch - .5 * c.kungfu - .45 * c.surf * (side === 'left' ? 1.4 : .6) - 1.35 * c.ride, 0, sign * (.35 * c.kungfu + .38 * c.ride));
        turn(`${side}Knee`, 1.5 * c.crouch + .8 * c.kungfu + .6 * c.surf + 1.25 * c.ride);
        turn(`${side}Ankle`, -.4 * c.crouch - .2 * c.kungfu);
      }
      body.position.y -= (.38 * c.crouch + .14 * c.kungfu + .08 * c.surf) * k;
      // A kick: the right leg swings up in front.
      turn('rightHip', -1.5 * c.kick);
      turn('rightKnee', .3 * c.kick);
      // Arms: kung fu fists, both up to cheer, pointing, holding the staff upright, palms
      // together (a bow of greeting), carrying, riding (reins), surfing (arms out).
      turn('leftShoulder', -.9 * c.kungfu - 2.6 * c.cheer - 1.2 * c.palms - .5 * c.ride - .25 * c.carry, .6 * c.palms, .3 * c.cheer + 1.1 * c.surf - .2 * c.palms);
      turn('leftElbow', -1.6 * c.kungfu - .3 * c.cheer - 1.6 * c.palms - 1 * c.ride - 1 * c.carry);
      turn('rightShoulder', -1.6 * c.point - .5 * c.kungfu - 2.6 * c.cheer - 1.2 * c.palms - .5 * c.ride - .45 * c.hold, -.6 * c.palms, -.3 * c.cheer - 1.1 * c.surf + .2 * c.palms);
      turn('rightElbow', -.1 * c.point - 1.9 * c.kungfu - .3 * c.cheer - 1.6 * c.palms - 1 * c.ride - 1.1 * c.hold);
      // Munching (a peach): the left hand up at the mouth, the head bobbing as he chews.
      turn('leftShoulder', -1.25 * c.munch, .35 * c.munch, .15 * c.munch);
      turn('leftElbow', -2.2 * c.munch);
      turn('head', .06 * c.munch * Math.sin(waving * 1.4), 0, 0);
      // Scouting: the left hand shades his eyes while he looks far away.
      turn('leftShoulder', -1.75 * c.scout, .55 * c.scout, .2 * c.scout);
      turn('leftElbow', -1.95 * c.scout);
      wavePose(turn, c.wave, waving, { side: 'left' });
      // A yawn (Bajie): arms stretch up and the head tips back.
      const yawn = Math.max(c.yawn, v === 1 && id === 'bajie' ? act : 0);
      turn('leftShoulder', -2.4 * yawn, 0, .5 * yawn); turn('rightShoulder', -2.4 * yawn, 0, -.5 * yawn);
      turn('leftElbow', -.6 * yawn); turn('rightElbow', -.6 * yawn);
      turn('head', -.35 * yawn);
      // The tap reactions.
      if (v >= 0) {
        if (id === 'wukong' && v === 0) { turn('leftShoulder', -2.2 * act, 0, .4 * act); turn('rightShoulder', -2.2 * act, 0, -.4 * act); }
        if (id === 'wukong' && v === 1) {
          turn('leftShoulder', -2.5 * act, 0, .7 * act); turn('leftElbow', -1.9 * act);
          turn('leftWrist', .3 * act * Math.sin(waving * 1.6));
          turn('head', 0, 0, -.25 * act);
        }
        if (id === 'tang' && v === 0) {
          turn('chest', .35 * act); turn('spine', .2 * act); turn('head', .2 * act);
          turn('leftShoulder', -1.2 * act, .6 * act, -.2 * act); turn('leftElbow', -1.6 * act);
        }
        if (id === 'tang' && v === 1) { turn('rightShoulder', -1.2 * act, 0, -.25 * act); turn('rightElbow', -.4 * act); }
        if (id === 'bajie' && v === 0) {
          turn('leftShoulder', -.6 * act, 0, -.3 * act); turn('leftElbow', -1.4 * act);
          turn('rightShoulder', -.6 * act, 0, .3 * act); turn('rightElbow', -1.4 * act);
          turn('head', -.25 * act);
        }
        if (id === 'sha' && v === 0) {
          turn('leftShoulder', -2.7 * act, 0, .2 * act); turn('rightShoulder', -2.7 * act, 0, -.2 * act);
          turn('leftElbow', -.4 * act); turn('rightElbow', -.4 * act);
        }
        if (id === 'sha' && v === 1) { turn('leftShoulder', -1.3 * act, 0, -.3 * act); turn('leftElbow', -2 * act); turn('head', .12 * act * Math.sin(waving)); }
      }
      // A hero's own parts: the tail sways, the ears flick, the belly wobbles, the luggage
      // goes up with the arms.
      tail.forEach((link, i) => {
        link.rotation.x = i ? .28 + .06 * Math.sin(swish + i * .6) : -.9 + .2 * c.surf;
        link.rotation.y = .18 * Math.sin(swish * .8 + i * .5) + (v === 1 ? .2 * act * Math.sin(waving + i) : 0);
      });
      if (animal) {
        const surprised = hero.expression === 'surprised' || (id === 'bajie' && yawn > .4) || (id === 'wukong' && v === 0 && act > .4);
        animal.mouth.visible = surprised; animal.smile.visible = !surprised;
        const shut = (blink % 3.7) < .14 || hero.expression === 'sleepy';
        for (const eye of animal.eyes) eye.scale.y = shut ? .12 : 1;
        animal.ears.forEach((ear, i) => { ear.rotation.x = .12 * Math.sin(swish * 1.3 + i) * (id === 'bajie' ? 1.5 : 1); });
      }
      if (belly) belly.scale.set(1 + .06 * Math.sin(waving * 2.2) * wobble, 1 + .04 * Math.sin(waving * 2.2 + 1) * wobble, 1);
      if (props.luggage) props.luggage.rotation.z = -.1 * (v === 0 ? act : 0);
      for (const { link, x: rest, z: side, phase, front } of sway) {
        const flow = front ? .12 * walk : .35 * walk + .55 * c.surf + .5 * Math.abs(Math.sin(angle));
        link.rotation.x = rest + (front ? -flow : flow * (link.name === 'Scarf tail' ? 1 : .15)) + (.04 + .05 * walk + .06 * c.surf) * Math.sin(swish * 1.6 - phase);
        link.rotation.z = side + .05 * Math.sin(swish * 1.1 - phase);
      }
      if (fist) {
        // He holds the staff upright, its foot on the ground, unless an arm pose uses it
        // (kung fu, pointing, cheering, the somersault): then it lies along his forearm.
        const flipping = v === 0 ? act : 0, twirling = props.staff.twirling;
        const upright = Math.max(twirling, 1 - Math.max(c.kungfu, c.cheer, c.point, c.palms, c.ride, yawn, flipping));
        handTurn.identity(); handAt.set(0, 0, 0);
        for (let node = grip; node !== body; node = node.parent) {
          handAt.multiply(node.scale).applyQuaternion(node.quaternion).add(node.position);
          handTurn.premultiply(node.quaternion);
        }
        const staffObject = props.staff.object;
        // Blended by hand: slerp takes the shortest way round and would flip when his arm
        // is turned about half a turn. The sign stays the one nearest to the last frame's.
        handTurn.invert().multiply(lean);
        const sign = handTurn.dot(staffTurn) < 0 ? -1 : 1;
        staffTurn.set(handTurn.x * sign, handTurn.y * sign, handTurn.z * sign, handTurn.w * sign);
        staffWant.set(staffTurn.x * upright, staffTurn.y * upright, staffTurn.z * upright, staffTurn.w * upright + 1 - upright).normalize();
        // Never a jerk, also when two reactions move his arm at once.
        if (step) staffObject.quaternion.rotateTowards(staffWant, 6.5 * step); else staffObject.quaternion.copy(staffWant);
        props.staff.carry(Math.max(.05, handAt.y + Math.min(0, body.position.y) - .02 - .1 * walk), upright);
        fist.visible = staffObject.visible;
      }
      props.staff?.update?.(step);
      face?.update(step, { expression: hero.expression === 'sleepy' ? 'neutral' : hero.expression, closed: hero.expression === 'sleepy', talking: false });
      return tw;
    },
  };
  hero.update(0);
  return hero;
}

/** Tang Sanzang's ringed monk's staff: a gold-brown shaft with a gold loop and four rings at the top. */
function addRingStaff(THREE, kit, parent) {
  const { mesh } = kit;
  const staff = addGroup(THREE, parent, 'Ringed staff', 0, 0, 0);
  staff.rotation.x = Math.PI / 2;
  const gold = lambert(THREE, 0xe0b041), wood = lambert(THREE, 0x8a5a2a);
  mesh(new THREE.CylinderGeometry(.022, .022, 1.9, 6), wood, 0, .25, 0, 1, 1, 1, staff);
  const top = addGroup(THREE, staff, 'Staff rings', 0, 1.25, 0);
  mesh(new THREE.TorusGeometry(.13, .016, 4, 14), gold, 0, 0, 0, 1, 1.2, 1, top);
  for (const s of [-1, 1]) for (const h of [-.05, .05]) mesh(new THREE.TorusGeometry(.04, .01, 4, 10), gold, s * .13, h, 0, 1, 1, 1, top).rotation.y = Math.PI / 2;
  mesh(new THREE.ConeGeometry(.03, .1, 6), gold, 0, .19, 0, 1, 1, 1, top);
  return staff;
}

/** Zhu Bajie's nine-toothed rake, held over his shoulder. */
function addRake(THREE, kit, parent) {
  const { mesh, box } = kit;
  const rake = addGroup(THREE, parent, 'Nine-toothed rake', 0, 0, 0);
  rake.rotation.set(.15, 0, 0); // along the forearm, the teeth up by his shoulder
  const wood = lambert(THREE, 0x7a5030), steel = lambert(THREE, 0xa9b4be);
  mesh(new THREE.CylinderGeometry(.025, .025, 1.6, 6), wood, 0, .2, 0, 1, 1, 1, rake);
  mesh(box, steel, 0, 1, 0, .42, .07, .06, rake);
  for (let i = 0; i < 9; i++) mesh(new THREE.ConeGeometry(.018, .16, 4), steel, -.19 + i * .0475, 1.1, .03, 1, 1, 1, rake);
  return rake;
}

/** Sha Wujing's staff: a crescent blade at one end and a flat spade at the other. */
function addSpadeStaff(THREE, kit, parent) {
  const { mesh, box } = kit;
  const staff = addGroup(THREE, parent, 'Crescent staff', 0, 0, 0);
  const wood = lambert(THREE, 0x5a3a26), steel = lambert(THREE, 0xb7c2cc);
  mesh(new THREE.CylinderGeometry(.025, .025, 2.1, 6), wood, 0, .3, 0, 1, 1, 1, staff);
  mesh(new THREE.TorusGeometry(.14, .03, 4, 12, Math.PI), steel, 0, 1.36, 0, 1, 1, 1, staff).rotation.z = Math.PI;
  mesh(box, steel, 0, -.82, 0, .17, .22, .03, staff);
  return staff;
}

/** A carrying pole on Sha Wujing's back with two bundles and a basket (the group's luggage). */
function addLuggage(THREE, kit, parent) {
  const { mesh, round, box } = kit;
  const pack = addGroup(THREE, parent, 'Luggage', 0, .18, -.12);
  const wood = lambert(THREE, 0x8a6a3a), blue = lambert(THREE, 0x3f6aa0), ochre = lambert(THREE, 0xd09a3a), straw = lambert(THREE, 0xd8b46a);
  mesh(new THREE.CylinderGeometry(.025, .025, 1.3, 6), wood, 0, 0, 0, 1, 1, 1, pack).rotation.z = Math.PI / 2;
  mesh(round, blue, -.55, -.2, -.02, .17, .2, .15, pack);
  mesh(round, ochre, .55, -.18, -.02, .15, .17, .14, pack);
  mesh(box, straw, .02, -.24, -.14, .3, .26, .22, pack);
  for (const s of [-1, 1]) mesh(box, wood, s * .55, -.02, 0, .01, .1, .01, pack);
  return pack;
}
