import { addGroup } from '../../core/geometry.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { carryPose, createWalkCycle, walkPose, wavePose } from '../../core/story-travel.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';

const people = {
  malin: ['Malin', 1.61, '#b57b54', '#b36b43', '#424a47', 'short'],
  adult: ['Malin', 1.87, '#b57b54', '#a55b43', '#443c49', 'short'],
  wife: ['Malin’s wife', 1.77, '#c98f68', '#836193', '#544769', 'bun'],
  mother: ['Ibu', 1.67, '#a97150', '#8f4b65', '#533c58', 'bun'],
  fisher: ['Fisher', 1.83, '#9f694b', '#52727b', '#44464f', 'short'],
  vendor: ['Fish seller', 1.70, '#b67b56', '#3d8276', '#554645', 'bun'],
  captain: ['Captain', 1.9, '#a56d4b', '#2f5d73', '#3d3a44', 'short'],
  sailor: ['Boat crew', 1.79, '#ab7350', '#8d6746', '#4b5358', 'short'],
};

export function createVillager(THREE, scene, kit, id, x, z, yaw, sound) {
  const [name, height, skin, top, bottom, hair] = people[id];
  const elder = id === 'mother';
  const rig = createHumanoidCharacter({
    version: 1, id,
    body: { preset: 'slim', height, headSize: id === 'malin' ? 1.36 : 1.09 },
    face: { preset: 'round', expression: 'smile', noseShape: 'button', facialHair: id === 'fisher' ? 'mustache' : id === 'captain' ? 'beard' : 'none',
      ...(elder ? { eyeSize: .9, eyebrowColor: '#c4beb4', noseShape: 'straight' } : {}) },
    skin: { color: skin }, hair: { style: hair, color: elder ? '#f2f0e8' : '#302529' },
    clothing: { top: { style: 'long_sleeve_shirt', color: top }, bottom: { style: 'trousers', color: bottom }, footwear: { style: 'shoes', color: '#564334' } },
  });
  const root = addGroup(THREE, scene, name, x, 0, z, yaw);
  root.add(rig.root);
  const { mesh, matte, box, round, facet } = kit;
  const head = rig.joints.get('head'), hips = rig.joints.get('hips'), chest = rig.joints.get('chest');
  if (id === 'mother' || id === 'vendor' || id === 'wife') {
    const fabric = matte(id === 'mother' ? 0x764960 : id === 'wife' ? 0x86619c : 0x3e6d65);
    if (elder) {
      mesh(round, fabric, 0, -.018, -.092, .138, .064, .082, chest);
      const crease = matte(0x8d5b49);
      for (const side of [-1, 1]) {
        mesh(round, crease, side * .096, .096, .099, .018, .0038, .004, head).rotation.y = side * -.39;
        mesh(round, crease, side * .062, .049, .104, .0043, .019, .004, head).rotation.z = side * .43;
      }
    } else {
      mesh(round, fabric, 0, .16, -.041, .136, .12, .132, head);
      mesh(box, fabric, -.111, .008, -.025, .055, .251, .13, head).rotation.z = -.12;
    }
    mesh(new THREE.CylinderGeometry(.139, .211, .4, 9), matte(top), 0, -.119, 0, 1, 1, .69, hips);
    mesh(box, matte(0xdbb571), 0, -.303, .091, .276, .025, .024, hips);
  }
  if (id === 'fisher' || id === 'sailor') {
    const cloth = matte(id === 'fisher' ? 0x503838 : 0x3c5358);
    mesh(round, cloth, 0, .208, -.006, .147, .072, .143, head);
    mesh(facet, cloth, -.061, .263, .042, .107, .083, .086, head).rotation.z = -.28;
    mesh(box, matte(0xc59054), 0, .203, .131, .197, .024, .028, head);
  }
  if (id === 'captain') {
    // A wrapped red headcloth, a gold sash and a broad belt.
    const cloth = matte(0xa63f36), gold = matte(0xe0b04f);
    mesh(round, cloth, 0, .2, -.006, .155, .082, .15, head);
    mesh(facet, cloth, .09, .255, .03, .09, .07, .08, head);
    mesh(box, gold, 0, .195, .137, .21, .026, .026, head);
    mesh(box, gold, 0, -.045, .125, .07, .36, .027, chest).rotation.z = .61;
    mesh(box, matte(0x5a3b2c), 0, .03, .1, .3, .06, .03, hips);
    mesh(box, gold, 0, .03, .12, .07, .07, .02, hips);
  }
  if (id === 'malin') {
    mesh(box, matte(0xc59a63), .019, -.054, .108, .03, .35, .022, chest).rotation.z = -.61;
    mesh(round, matte(0xa97a49), -.127, -.168, -.115, .12, .135, .059, chest);
  }
  if (id === 'adult' || id === 'wife') {
    mesh(box, matte(0xddaf61), 0, -.045, .125, .06, .35, .027, chest).rotation.z = -.61;
    mesh(facet, matte(0xffcf78), .062, .097, .147, .032, .043, .018, chest);
  }
  const turn = createRigRotator(rig), gait = createWalkCycle({ rate: 8 });
  let time = 0, tapWave = 0;
  const reaction = createTapReaction({ duration: 2.25, apply(t) { tapWave = pulse(t) ** 2; }, rest() { tapWave = 0; } });
  return {
    id, object: root, hit: createHitBox(THREE, root, { radius: .46, y: .77 }),
    onTap() { reaction.trigger(); sound('greet'); },
    reset() { time = 0; gait.reset(); reaction.reset(); },
    pose(dt, { walk = 0, wave = 0, farewell = 0, reach = 0, refuse = 0, lowered = 0, kneel = 0, shade = 0, pray = 0,
      carry = 0, mop = 0, haul = 0, climb = 0, stir = 0, stroke = 0 } = {}) {
      time += dt;
      reaction.update(dt);
      rig.reset();
      rig.root.position.y += walkPose(turn, gait.update(dt, walk), walk, { armFree: 1 - Math.max(carry, mop, haul, climb) });
      // Everyone waves with the right hand (user, 2026-12-28); the waving arm lets go of
      // whatever else it was doing, so poses never add up on it.
      const waving = Math.max(wave, tapWave), free = 1 - waving;
      turn('chest', .29 * farewell + (elder ? .085 : 0) + .018 * Math.sin(time * 2.15));
      rig.root.position.y -= .47 * kneel;
      for (const side of ['left', 'right']) {
        turn(`${side}Hip`, -.24 * kneel);
        turn(`${side}Knee`, 1.84 * kneel);
        turn(`${side}Ankle`, -.26 * kneel);
        turn(`${side}Shoulder`, -.81 * kneel);
        turn(`${side}Elbow`, -.69 * kneel);
      }
      turn('chest', .57 * kneel);
      turn('head', .41 * kneel);
      turn('head', .34 * farewell + .34 * lowered, -.43 * refuse);
      turn('rightShoulder', (-.94 * reach - .67 * refuse) * free, -.33 * refuse * free);
      turn('rightElbow', (-.55 * reach - 1.01 * refuse) * free);
      turn('rightWrist', -.43 * refuse * free);
      turn('rightShoulder', -.86 * farewell * free);
      turn('rightElbow', -.47 * farewell * free);
      // shade: a hand over the eyes to look far out to sea; pray: both hands together.
      turn('rightShoulder', -1.3 * shade * free, .3 * shade * free);
      turn('rightElbow', -1.75 * shade * free);
      turn('head', -.12 * shade);
      for (const side of ['left', 'right']) {
        const arm = side === 'right' ? free : 1;
        turn(`${side}Shoulder`, -.62 * pray * arm, (side === 'left' ? -.38 : .38) * pray * arm);
        turn(`${side}Elbow`, -1.45 * pray * arm);
      }
      turn('head', .3 * pray);
      // Work (scenes 3 and 7). `stroke` is the scene's own phase clock (radians).
      const beat = Math.sin(stroke);
      if (carry > 0) {
        carryPose(turn, carry * free);
        turn('leftShoulder', -carry * waving, 0, -.15 * carry * waving);
        turn('leftElbow', -.9 * carry * waving);
      }
      turn('chest', .26 * mop + .1 * haul, .16 * mop * beat);
      turn('head', .16 * mop - .32 * haul - .2 * climb + .22 * stir);
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        const arm = side === 'right' ? free : 1;
        turn(`${side}Shoulder`, ((-.78 + .16 * beat) * mop + (-1.95 + sign * .4 * beat) * haul + (-2.15 + sign * .3 * beat) * climb) * arm, 0, -sign * (.32 * mop + .34 * haul + .24 * climb) * arm);
        turn(`${side}Elbow`, (-.62 * mop - (.75 + sign * .35 * beat) * haul - .6 * climb) * arm);
        turn(`${side}Hip`, (-.95 - sign * .3 * beat) * climb);
        turn(`${side}Knee`, (1.45 + sign * .3 * beat) * climb);
      }
      turn('rightShoulder', (-.95 + .1 * Math.cos(stroke)) * stir * free, .16 * beat * stir * free);
      turn('rightElbow', -.6 * stir * free);
      wavePose(turn, waving, time * 5.3, { side: 'right' });
      return waving;
    },
  };
}
