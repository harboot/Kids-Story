import { addGroup } from '../../core/geometry.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { createWalkCycle, walkPose, wavePose } from '../../core/story-travel.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';

// The cast of Rapunzel: original designs (not a film's look). Every figure is a
// Universal Humanoid with a dress, cloak, hat or apron of its own on the rig's joints.
//   name, height, skin, top, bottom, hair style, hair colour, dress colour (null: trousers)
// How far the upper arms turn in to fold across the body.
const CROSS_Y = -.9;
const PEOPLE = {
  rapunzel: ['Rapunzel', 1.74, '#efc29c', '#6f9a58', '#6f9a58', 'long', '#e8b84f', 0x6f9a58],
  gothel: ['Dame Gothel', 1.9, '#d9b49a', '#5b3d63', '#4a3352', 'bun', '#a7a2a6', 0x4f3558],
  prince: ['Prince', 1.86, '#d7a07c', '#2f4f7a', '#3a3a4a', 'short', '#6a4630', null],
  father: ['Father', 1.82, '#d29c78', '#8a6a46', '#5b4a3c', 'short', '#5a3f2c', null],
  mother: ['Mother', 1.72, '#e3ad89', '#b7735a', '#7d5a6a', 'bun', '#7a4a32', 0x8f6a7d],
};

/**
 * A person of the story at (x, z) facing `yaw`. `pose(dt, channels)` sets the pose for
 * one frame; channels default to 0:
 *   sit (legs out in front, as when falling on his seat), walk, bow, point (right arm straight out), cross (arms folded, stern), wag (a finger
 *   raised and shaking), crouch, reach (a hand down to the ground), climb (hands up a
 *   wall or a braid), cheek, think, open (arms wide), look (head turn), lookUp,
 *   wave (left hand), hold (the right hand up in front, holding something), ride (seated
 *   astride a horse, the reins in both hands), ear (the left hand cupped by the ear),
 *   expression ('smile' | 'sad' | 'surprised' | 'angry'), talking, closed.
 * The tap reaction (a nod and a small wave) blends on top of any pose.
 */
export function createPerson(THREE, scene, kit, id, x, z, yaw, sound, { tapSound = 'greet', hat = true } = {}) {
  const [name, height, skin, top, bottom, hair, hairColor, dress] = PEOPLE[id];
  const rig = createHumanoidCharacter({
    version: 1, id,
    body: { preset: dress ? 'female' : 'slim', height, headSize: 1.14 },
    face: { preset: id === 'gothel' ? 'oval' : 'round', expression: id === 'gothel' ? 'neutral' : 'smile',
      noseShape: id === 'gothel' ? 'aquiline' : 'button', eyebrowShape: id === 'gothel' ? 'arched' : 'natural',
      facialHair: id === 'father' ? 'beard' : 'none', facialHairColor: hairColor },
    skin: { color: skin }, hair: { style: hair, color: hairColor },
    clothing: {
      top: { style: 'long_sleeve_shirt', color: top },
      bottom: { style: 'trousers', color: bottom },
      footwear: { style: id === 'rapunzel' ? 'barefoot' : 'shoes', color: id === 'rapunzel' ? skin : '#4b3a32' },
    },
  });
  const object = addGroup(THREE, scene, name, x, 0, z, yaw);
  object.add(rig.root);
  const { mesh, matte, box, round, facet } = kit;
  const head = rig.joints.get('head'), hips = rig.joints.get('hips'), chest = rig.joints.get('chest');
  const scale = height / 1.82;
  if (dress) {
    // A long skirt from the waist to just above the ankles, with a hem band.
    const skirt = new THREE.CylinderGeometry(.19 * scale, .33 * scale, .84 * scale, 12);
    mesh(skirt, matte(dress), 0, -.36 * scale, 0, 1, 1, .82, hips);
    mesh(new THREE.CylinderGeometry(.335 * scale, .34 * scale, .06, 12), matte(id === 'gothel' ? 0x2f2236 : 0xe9dcb8),
      0, -.76 * scale, 0, 1, 1, .82, hips);
  }
  if (id === 'rapunzel') {
    // A cream apron, a laced bodice and a ribbon round the end of her hair.
    mesh(box, matte(0xf1e4c4), 0, -.32, .17, .3, .66, .03, hips).rotation.x = -.18;
    for (let i = 0; i < 3; i++) mesh(box, matte(0xd8b46a), 0, .04 - i * .07, .13, .12, .012, .012, chest);
    mesh(round, matte(0xf1e4c4), 0, .16, -.13, .05, .05, .04, head);
  } else if (id === 'gothel') {
    // A deep hood lying on her shoulders, a cloak down her back, and a silver clasp.
    const cloak = matte(0x3e2a46);
    mesh(round, cloak, 0, .02, -.1, .25, .22, .17, chest);
    mesh(box, cloak, 0, -.3, -.14, .44, .7, .05, chest).rotation.x = .08;
    mesh(new THREE.CylinderGeometry(.13, .19, .12, 10, 1, true), cloak, 0, .16, -.02, 1, 1, 1, chest);
    mesh(round, matte(0xc9cdd4), 0, .17, .12, .04, .04, .02, chest);
    mesh(round, matte(0x8c868d), 0, .21, -.1, .1, .07, .09, head);
  } else if (id === 'prince') {
    // A feathered cap (left off with `hat: false`, when a scene moves it on its own),
    // a short brick-red cape and a gold belt.
    if (hat) addPrinceHat(THREE, kit, head);
    // The cape drapes round the back as a curved half-cylinder that flares to its hem
    // (not a flat board), under a rolled collar.
    const cape = new THREE.MeshLambertMaterial({ color: 0xa4473a, flatShading: true, side: THREE.DoubleSide });
    mesh(new THREE.CylinderGeometry(.2, .26, .5, 9, 1, true, Math.PI / 2, Math.PI), cape, 0, -.17, -.05, 1, 1, .7, chest).rotation.x = .2;
    mesh(new THREE.TorusGeometry(.16, .035, 4, 10, Math.PI), matte(0x8c3a30), 0, .11, -.02, 1, 1, .75, chest).rotation.set(-Math.PI / 2, 0, Math.PI);
    mesh(box, matte(0xd6aa55), 0, .02, 0, .36, .05, .24, hips);
  } else if (id === 'father') {
    // A leather vest and a straw-coloured cap.
    mesh(box, matte(0x6a4a30), 0, -.07, .1, .32, .38, .04, chest);
    mesh(round, matte(0xc9a86a), 0, .2, -.01, .15, .07, .15, head);
  } else if (id === 'mother') {
    // A white apron and a headscarf.
    mesh(box, matte(0xf4ead6), 0, -.32, .15, .3, .6, .03, hips).rotation.x = -.15;
    mesh(round, matte(0xd8c19a), 0, .16, -.05, .16, .1, .16, head);
  }
  // Something carried in the right hand (a lantern, a bundle of leaves): scenes add to it.
  const grip = addGroup(THREE, rig.joints.get('rightWrist'), `${name}’s hand`, 0, -.09, .03);
  const turn = createRigRotator(rig), gait = createWalkCycle({ rate: 7.4 });
  // A pointing hand, shown in place of the open one while the arm points: a long
  // index finger, the other three folded into the palm and the thumb over them.
  const wrist = rig.joints.get('rightWrist');
  const openHand = wrist.children.filter(part => part.userData.humanoidPart === 'hand');
  const pointer = addGroup(THREE, wrist, 'Pointing hand');
  const flesh = openHand[0].material;
  mesh(round, flesh, 0, -.045, .004, .043, .058, .031, pointer);
  mesh(new THREE.CylinderGeometry(.0115, .0135, .085, 8), flesh, .024, -.128, .006, 1, 1, 1, pointer);
  mesh(round, flesh, .024, -.171, .006, .0115, .013, .0115, pointer);
  for (let i = 1; i < 4; i++) mesh(round, flesh, .024 - i * .018, -.092, .022, .011, .017, .022, pointer);
  mesh(round, flesh, .022, -.075, .033, .013, .03, .013, pointer).rotation.z = -.6;
  pointer.visible = false;
  const face = createNpcFace(rig);
  let time = 0, reaction = 0, waving = 0;
  const tap = createTapReaction({ duration: 2.3,
    apply(progress) { reaction = pulse(progress) ** 2; }, rest() { reaction = 0; } });
  return {
    id, object, rig, grip, head, height,
    hit: createHitBox(THREE, object, { y: height * .52, radius: height * .3 }),
    get busy() { return tap.active; },
    onTap() { tap.trigger(); sound(tapSound); },
    reset() { time = 0; waving = 0; gait.reset(); tap.reset(); face.reset(); },
    pose(dt, { walk = 0, bow = 0, point = 0, cross = 0, wag = 0, crouch = 0, reach = 0, climb = 0, cheek = 0,
      think = 0, open = 0, sit = 0, look = 0, lookUp = 0, wave = 0, hold = 0, ride = 0, ear = 0, expression, talking = false, closed = false } = {}) {
      time += dt;
      waving += dt * 6;
      tap.update(dt);
      rig.reset();
      pointer.visible = point > .4;
      openHand.forEach(part => { part.visible = !pointer.visible; });
      const nod = reaction;
      rig.root.position.y += walkPose(turn, gait.update(dt, walk), walk, { armFree: 1 - Math.max(cross, climb, hold) });
      turn('chest', .09 * bow + .25 * crouch + .3 * reach + .015 * Math.sin(time * 2.2));
      turn('spine', .12 * bow + .2 * reach);
      turn('head', .2 * bow + .1 * nod * Math.sin(waving) - .32 * lookUp - .2 * crouch + .1 * cheek, .7 * look, .14 * cheek);
      // Sitting in the air or on something soft: legs out in front, leaning back a little.
      for (const side of ['left', 'right']) {
        turn(`${side}Hip`, -1.5 * sit);
        turn(`${side}Knee`, .65 * sit);
      }
      turn('chest', -.22 * sit);
      // Crouching low, with knees bent.
      rig.root.position.y -= .42 * crouch * scale;
      for (const side of ['left', 'right']) {
        turn(`${side}Hip`, -1.05 * crouch - .5 * climb);
        turn(`${side}Knee`, 1.6 * crouch + .7 * climb);
        turn(`${side}Ankle`, -.45 * crouch);
      }
      // Arms: folded (stern), straight pointing, a finger wagging, reaching down,
      // both up a wall, wide open, hand to cheek, a finger by the chin, holding up.
      const sternLeft = cross, sternRight = Math.max(cross - point - wag, 0);
      turn('leftShoulder', -.55 * sternLeft - 2.2 * climb - 1.15 * open - 1.2 * cheek, CROSS_Y * sternLeft,
        -.2 * sternLeft + .3 * climb + .75 * open - .42 * cheek);
      turn('leftElbow', -1.75 * sternLeft - .5 * climb - .25 * open - 2.05 * cheek);
      turn('rightShoulder', -.55 * sternRight - 1.45 * point - 1.25 * wag - 1.1 * reach - 2.2 * climb - 1.15 * open
        - 1.05 * think - .95 * hold - .7 * nod, -CROSS_Y * sternRight,
        .2 * sternRight + .2 * wag + .1 * reach - .3 * climb - .75 * open + .38 * think - .2 * nod);
      turn('rightElbow', -1.75 * sternRight - .1 * point - 1.6 * wag - .2 * reach - .5 * climb - .25 * open
        - 1.95 * think - 1.2 * hold - .6 * nod);
      turn('rightWrist', .35 * wag * Math.sin(waving * 1.3) + .3 * nod * Math.sin(waving));
      // Astride a horse: thighs forward and apart, knees bent, hands low on the reins.
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        turn(`${side}Hip`, -1.35 * ride, 0, sign * .38 * ride);
        turn(`${side}Knee`, 1.25 * ride);
        turn(`${side}Shoulder`, -.55 * ride * (1 - (side === 'left' ? ear : 0)), 0, -sign * .12 * ride);
        turn(`${side}Elbow`, -1 * ride * (1 - (side === 'left' ? ear : 0)));
      }
      turn('leftShoulder', -1.75 * ear, 0, 1 * ear);
      turn('leftElbow', -2.2 * ear);
      wavePose(turn, wave, waving, { side: 'left' });
      face.update(dt, { expression, talking, closed });
    },
  };
}

/**
 * Rapunzel's long braid indoors: from the back of her head down to the floor, where it
 * lies in a big coil behind her. `cut` (a named group) is everything below her
 * shoulders, so a scene can snip it off and leave a short bob.
 */
export function addLongBraid(THREE, kit, person) {
  const { mesh, round } = kit;
  const { gold, light } = braidMaterials(THREE);
  const top = addGroup(THREE, person.object, 'Braid at her neck', 0, 1.42, -.13);
  for (let i = 0; i < 3; i++) mesh(round, i % 2 ? light : gold, 0, -i * .09, -.02, .075, .06, .07, top);
  const cut = addGroup(THREE, person.object, 'Long braid', 0, 1.16, -.17);
  const links = 11;
  for (let i = 0; i < links; i++) {
    const y = -i * 1.05 / links, z = -.02 - .3 * (i / links) ** 2;
    mesh(round, i % 2 ? light : gold, i % 2 ? .02 : -.02, y, z, .08, .07, .075, cut);
  }
  for (let ring = 0; ring < 3; ring++) {
    const coil = mesh(new THREE.TorusGeometry(.26 + ring * .14, .07, 5, 14), ring % 2 ? light : gold, 0, -1.1 + ring * .02, -.65, 1, 1, 1, cut);
    coil.rotation.x = Math.PI / 2;
  }
  return { top, cut };
}

/**
 * The ends of Rapunzel's hair after the witch has cut it: loose locks at her neck.
 * Turn a lock's group to blow it in the wind (+x lifts it behind her).
 */
export function addShortHair(THREE, kit, person) {
  const { gold, light } = braidMaterials(THREE);
  return [-.1, -.035, .035, .1].map((x, i) => {
    const lock = addGroup(THREE, person.head, 'Short lock', x, 0, -.09);
    kit.mesh(kit.round, i % 2 ? light : gold, 0, -.08, 0, .042, .1, .04, lock);
    kit.mesh(kit.round, i % 2 ? gold : light, 0, -.18, -.015, .028, .06, .028, lock);
    lock.rotation.x = .12;
    return lock;
  });
}

/** Braid gold with a little glow of its own, so it reads as golden hair in any light. */
export function braidMaterials(THREE) {
  const make = (color, emissive) => new THREE.MeshLambertMaterial({ color, emissive, flatShading: true });
  return { gold: make(0xe8b84f, 0x5a3a08), light: make(0xf3cf6e, 0x6a4a10) };
}

/** The prince's feathered cap, built on `parent` at the top of his head. */
export function addPrinceHat(THREE, kit, parent, name = 'Prince’s hat') {
  const { mesh, matte, facet } = kit;
  const cap = addGroup(THREE, parent, name, 0, .22, 0);
  mesh(new THREE.CylinderGeometry(.15, .16, .09, 10), matte(0x7a2f2a), 0, 0, 0, 1, 1, 1, cap);
  mesh(facet, matte(0xf1ead8), -.12, .08, -.05, .03, .16, .03, cap).rotation.z = .5;
  return cap;
}
