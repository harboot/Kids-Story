import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { wavePose } from '../../core/story-travel.js';
import { TAU } from './props.js';

// Raka, 6 (Universal Humanoid, original design): a red striped shirt, blue shorts, a tuft of hair.
/** Pose channels 0..1. */
export const RAKA_REST = Object.freeze({ wave: 0, cheer: 0, give: 0, point: 0, giggle: 0 });
const HEIGHT = 1.9, HEAD = 1.5;

/** A tap on Raka: the camera comes to him, in front of his face, and goes back again. */
export function rakaView({ x, y = 0, z, yaw = 0 }, { pace = 1 } = {}) { // `pace` > 1: a longer way
  const key = (t, turn) => Object.freeze({ t, look: [x, y + 1.15, z], angle: yaw + turn, distance: 4.6, height: 2.9 });
  return Object.freeze({ duration: 3.4 * pace, fromPose: true, absolute: true, keys: [key(.9 * pace, .06), key(2.5 * pace, -.06)] });
}

export function createRaka(THREE, parent, kit, { x = 0, z = 0, yaw = 0, helmet = false } = {}) {
  const { group, mesh, matte, round } = kit, k = HEIGHT / 1.82, s = k * HEAD, hair = '#2b1c18';
  const rig = createHumanoidCharacter({
    version: 1, id: 'raka', body: { height: HEIGHT, preset: 'normal', headSize: HEAD },
    face: { preset: 'round', expression: 'smile', noseShape: 'button', noseSize: .8, eyeSize: 1.2 },
    skin: { color: '#c98d62' }, hair: { style: 'short', color: hair },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#e8604c' }, bottom: { style: 'shorts', color: '#3f6fb8' }, footwear: { style: 'shoes', color: '#ffd45a' } },
  });
  const object = group(parent, 'Raka', x, 0, z, yaw), body = group(object, 'Raka body'), joint = id => rig.joints.get(id);
  body.add(rig.root);
  // White stripes, a pocket with a screwdriver, and a tuft that stands up.
  const chest = joint('chest'), head = joint('head');
  for (const y of [-.06, .05]) mesh(new THREE.CylinderGeometry(.168 * k, .168 * k, .035 * k, 16, 1, true), matte(0xfff6e4), 0, y * k, 0, 1, 1, .84, chest);
  mesh(kit.box, matte(0x3f6fb8), .075 * k, .1 * k, .14 * k, .09 * k, .08 * k, .025 * k, chest);
  mesh(kit.box, matte(0xffd45a), .06 * k, .17 * k, .15 * k, .02 * k, .07 * k, .02 * k, chest); mesh(kit.box, matte(0xa8b4c4), .06 * k, .22 * k, .15 * k, .01 * k, .04 * k, .01 * k, chest);
  for (const [dx, h, tilt] of [[-.03, .085, .5], [0, .11, .1], [.032, .08, -.45]]) mesh(new THREE.ConeGeometry(.028 * s, h * s, 6), matte(hair), dx * s, .29 * s, .045 * s, 1, 1, 1, head).rotation.z = tilt;
  for (const side of [-1, 1]) mesh(round, matte(0xe87c68), side * .082 * s, .067 * s, .08 * s, .019 * s, .012 * s, .008 * s, head).rotation.y = side * .75;
  if (helmet) { // a hard hat and safety goggles
    mesh(round, matte(0xffd23a), 0, .275 * s, -.005 * s, .16 * s, .085 * s, .16 * s, head);
    mesh(new THREE.CylinderGeometry(.185 * s, .185 * s, .018 * s, 20), matte(0xf2b020), 0, .262 * s, .012 * s, 1, 1, 1, head);
    mesh(kit.box, matte(0xf2b020), 0, .34 * s, -.005 * s, .035 * s, .04 * s, .24 * s, head);
    for (const side of [-1, 1]) mesh(new THREE.TorusGeometry(.038 * s, .008 * s, 5, 14), matte(0x3f6fb8), side * .052 * s, .112 * s, .128 * s, 1, 1, 1, head);
    mesh(kit.box, matte(0x3f6fb8), 0, .112 * s, .13 * s, .03 * s, .01 * s, .01 * s, head);
  }
  const turn = createRigRotator(rig), face = createNpcFace(rig, { initialPhase: 1 });
  const hit = createHitBox(THREE, object, { radius: HEIGHT * .4, y: HEIGHT * .55, name: 'Raka hit area' });
  const pose = { ...RAKA_REST }, shown = { ...RAKA_REST }; // the arms follow `pose` calmly, so nothing jumps
  let time = 0, swing = 0;
  const raka = {
    id: 'raka', object, hit, pose, mood: 'smile',
    set(channels) { Object.assign(pose, RAKA_REST, channels); },
    update(dt) {
      time += dt; swing += dt * 6;
      for (const key in shown) shown[key] += Math.max(-dt * 2.2, Math.min(dt * 2.2, pose[key] - shown[key]));
      const { cheer, give, point, giggle, wave } = shown;
      rig.reset();
      body.position.y = .012 * Math.sin(time * 2.1) + .12 * cheer * Math.sin(swing) ** 2;
      turn('chest', .025 * Math.sin(time * 2.1) + .05 * giggle * Math.sin(swing * 1.5)); turn('head', .03 * Math.sin(time * 1.3) + .1 * giggle + .12 * give, .12 * Math.sin(time * .7), .1 * giggle);
      turn('leftShoulder', 0, 0, .07); turn('rightShoulder', 0, 0, -.07);
      wavePose(turn, wave * (1 - cheer), swing, { side: 'right' });
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        turn(`${side}Shoulder`, -2.5 * cheer, 0, sign * (.42 + .12 * Math.sin(swing)) * cheer); turn(`${side}Elbow`, -.3 * cheer);
      }
      turn('rightShoulder', -1.1 * give - 1.5 * point - 1.05 * giggle, .3 * giggle, .1 * giggle); turn('rightElbow', -.45 * give - 1.75 * giggle);
      face.update(dt, { expression: raka.mood, closed: false, talking: false });
    },
    reset() { time = swing = 0; raka.mood = 'smile'; face.reset(); Object.assign(pose, RAKA_REST); Object.assign(shown, RAKA_REST); },
  };
  return raka;
}
