import { addGroup } from '../../core/geometry.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { createWalkCycle, walkPose } from '../../core/story-travel.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';

// The people of The Ugly Duckling (original designs): the old woman of the cottage
// (scene 5), the farmer and his child (scene 7) and two children at the park lake
// (scene 9). Each is a Universal Humanoid scaled up (`PERSON_SCALE`) so the birds keep
// the size of a child's toy beside them, with clothes of their own on the rig's joints.
export const PERSON_SCALE = 1.45;
//   name, height, skin, top, bottom, hair style, hair colour, dress colour (null: trousers)
const PEOPLE = {
  oldWoman: ['Old woman', 1.66, '#e8c0a0', '#8a6a8a', '#6a5a6a', 'bun', '#d8d4d0', 0x6a4e6e],
  farmer: ['Farmer', 1.86, '#d29c78', '#5a6a8a', '#4a4038', 'short', '#6a4a30', null],
  child: ['Farmer’s child', 1.3, '#e3ad89', '#3d7ab8', '#4a4a5a', 'short', '#8a5a30', null],
  girl: ['Girl', 1.32, '#c98e6a', '#e8a03a', '#5a6a9a', 'ponytail', '#3a2a24', 0xe8a03a],
  boy: ['Boy', 1.36, '#f0c8a8', '#5aa05a', '#3a4a6a', 'short', '#d8a040', null],
};

/**
 * A person at (x, z) facing `yaw`. pose(dt, channels), channels default to 0:
 *   walk, sit (on a chair), knit (hands working needles in front), beckon (the right
 *   hand waves him over), point (right arm out), crouch, carry (both arms hold something
 *   in front), clap, throw (the right arm tosses crumbs), look (head turn), lookUp,
 *   bow (head and chest forward), expression ('smile' | 'sad' | 'surprised'), talking.
 * The tap reaction (a nod and a little wave) blends on top.
 */
export function createPerson(THREE, scene, kit, id, x, z, yaw, sound, { tapSound = 'hello', parent = scene } = {}) {
  const [name, height, skin, top, bottom, hair, hairColor, dress] = PEOPLE[id];
  const winter = id === 'farmer' || id === 'child';
  const rig = createHumanoidCharacter({
    version: 1, id: id.toLowerCase(),
    body: { preset: dress ? 'female' : id === 'farmer' ? 'normal' : 'slim', height, headSize: id === 'child' || id === 'girl' || id === 'boy' ? 1.3 : 1.12 },
    face: { preset: 'round', expression: 'smile', noseShape: 'button', eyebrowShape: 'natural',
      facialHair: id === 'farmer' ? 'beard' : 'none', facialHairColor: hairColor },
    skin: { color: skin }, hair: { style: hair, color: hairColor },
    clothing: {
      top: { style: winter ? 'winter_jacket' : 'long_sleeve_shirt', color: top },
      bottom: { style: 'trousers', color: bottom },
      footwear: { style: winter ? 'boots' : 'shoes', color: winter ? '#4b3a32' : '#5a4a3a' },
    },
  });
  const object = addGroup(THREE, parent, name, x, 0, z, yaw);
  const body = addGroup(THREE, object, `${name} body`);
  body.scale.setScalar(PERSON_SCALE);
  body.add(rig.root);
  const { mesh, matte, box, round } = kit;
  const head = rig.joints.get('head'), hips = rig.joints.get('hips'), chest = rig.joints.get('chest');
  const s = height / 1.82;
  if (dress) {
    const skirt = new THREE.CylinderGeometry(.19 * s, .33 * s, .84 * s, 12);
    mesh(skirt, matte(dress), 0, -.36 * s, 0, 1, 1, .82, hips);
    mesh(new THREE.CylinderGeometry(.335 * s, .34 * s, .06, 12), matte(0xf4ead6), 0, -.76 * s, 0, 1, 1, .82, hips);
  }
  if (id === 'oldWoman') {
    // A knitted shawl round her shoulders, round spectacles and a white apron.
    mesh(new THREE.CylinderGeometry(.16, .26, .2, 10, 1, true), matte(0xc87a5a), 0, .14, -.01, 1, 1, .9, chest);
    mesh(box, matte(0xf4ead6), 0, -.3, .15, .3, .56, .03, hips).rotation.x = -.15;
    for (const side of [-1, 1]) mesh(new THREE.TorusGeometry(.035, .007, 4, 10), matte(0x8a7a5a), side * .045, .045, .115, 1, 1, 1, head);
  } else if (id === 'farmer') {
    // A red knitted scarf and a brown wool cap.
    mesh(new THREE.TorusGeometry(.12, .045, 5, 10), matte(0xc83a32), 0, .2, 0, 1, 1, 1, chest).rotation.x = Math.PI / 2;
    mesh(round, matte(0x7a5a3e), 0, .17, -.01, .14, .08, .14, head);
  } else if (id === 'child') {
    mesh(new THREE.TorusGeometry(.1, .04, 5, 10), matte(0xc83a32), 0, .19, 0, 1, 1, 1, chest).rotation.x = Math.PI / 2;
    mesh(round, matte(0xc83a32), 0, .16, -.01, .13, .09, .13, head);
    mesh(round, matte(0xf4ead6), 0, .27, -.02, .045, .045, .045, head);
  } else if (id === 'girl') {
    mesh(round, matte(0xe85a6a), .09, .14, -.05, .05, .03, .05, head);
  } else if (id === 'boy') {
    mesh(box, matte(0x5a8ac8), 0, .16, .02, .24, .04, .26, head);
  }
  const grip = addGroup(THREE, rig.joints.get('rightWrist'), `${name}’s hand`, 0, -.09, .03);
  const turn = createRigRotator(rig), gait = createWalkCycle({ rate: 6.8 });
  const face = createNpcFace(rig);
  let time = 0, needles = 0, waving = 0, nodTo = 0, nod = 0;
  const tap = createTapReaction({ duration: 2.3, apply(p) { nodTo = pulse(p); }, rest() { nodTo = 0; } });
  return {
    id, object, rig, grip, head, height: height * PERSON_SCALE,
    hit: createHitBox(THREE, object, { y: height * PERSON_SCALE * .5, radius: height * PERSON_SCALE * .32 }),
    get busy() { return tap.active; },
    onTap() { tap.trigger(); sound(tapSound); },
    reset() { time = needles = waving = nod = nodTo = 0; gait.reset(); tap.reset(); face.reset(); },
    pose(dt, { walk = 0, sit = 0, knit = 0, beckon = 0, point = 0, crouch = 0, carry = 0, clap = 0, throw: toss = 0,
      look = 0, lookUp = 0, bow = 0, expression, talking = false } = {}) {
      time += dt;
      needles += dt * 5;
      waving += dt * 6;
      tap.update(dt);
      nod += (nodTo - nod) * Math.min(1, dt * 8);
      rig.reset();
      rig.root.position.y += walkPose(turn, gait.update(dt, walk), walk, { armFree: 1 - Math.max(knit, carry, sit) });
      // Seated: thighs forward, knees bent, the body lowered onto the chair.
      rig.root.position.y -= (.47 * sit + .4 * crouch) * s;
      for (const side of ['left', 'right']) {
        turn(`${side}Hip`, -1.5 * sit - 1.05 * crouch);
        turn(`${side}Knee`, 1.5 * sit + 1.6 * crouch);
        turn(`${side}Ankle`, -.45 * crouch);
      }
      turn('chest', .1 * bow + .2 * crouch + .012 * Math.sin(time * 2));
      turn('spine', .1 * bow + .1 * carry);
      turn('head', .2 * bow + .12 * nod * Math.sin(waving) - .3 * lookUp + .15 * knit, .7 * look);
      // Arms: knitting in front, beckoning, pointing, carrying, clapping, tossing crumbs.
      const k = Math.sin(needles);
      turn('leftShoulder', -.75 * knit - 1.05 * carry - 1.1 * clap, 0, .2 * carry + .2 * clap * (1 - Math.abs(Math.sin(waving * 1.3))));
      turn('leftElbow', -1.35 * knit - .6 * carry - .9 * clap + .12 * knit * k);
      turn('rightShoulder', -.75 * knit - 1.05 * carry - 1.1 * clap - 1.4 * point - 1.2 * beckon - .9 * toss - .6 * nod, 0,
        -.2 * carry - .2 * clap * (1 - Math.abs(Math.sin(waving * 1.3))) - .15 * point - .2 * nod);
      turn('rightElbow', -1.35 * knit - .6 * carry - .9 * clap - .1 * point - (1.2 + .5 * Math.sin(waving)) * beckon
        - .5 * toss * (1 + Math.sin(waving * .8)) - .12 * knit * k - .5 * nod);
      turn('rightWrist', .3 * nod * Math.sin(waving));
      face.update(dt, { expression, talking });
    },
  };
}

/** Bread crumbs tossed from a child's hand over the water (toward -z): show(k), k from 0 to 1 (hidden outside). */
export function createCrumbs(THREE, kit, scene, from) {
  const group = addGroup(THREE, scene, 'Crumbs');
  const bits = Array.from({ length: 8 }, (_, i) => {
    const bit = kit.mesh(kit.round, kit.matte(0xe8c88a), 0, 0, 0, .05, .04, .05, group);
    bit.name = 'Crumb';
    return { bit, spread: (i - 3.5) * .22, far: 2.4 + (i % 3) * .6 };
  });
  return { group,
    show(at) {
      group.visible = at >= 0 && at <= 1;
      const k = Math.max(0, Math.min(1, at));
      for (const { bit, spread, far } of bits) bit.position.set(from[0] + spread * k, 1.3 + 1.2 * Math.sin(Math.PI * k) * (1 - k * .2) - 1.25 * k * k, from[2] - far * k);
    } };
}
