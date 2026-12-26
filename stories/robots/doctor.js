import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { wavePose } from '../../core/story-travel.js';

// The clinic's doctor (original design): a white coat, a bun and a stethoscope.
const HEIGHT = 2.1;
export function createDoctor(THREE, parent, kit, { x = 0, z = 0, yaw = 0 } = {}) {
  const { group, mesh, matte, round } = kit, k = HEIGHT / 1.82, s = k * 1.3, hair = '#3a2620';
  const rig = createHumanoidCharacter({
    version: 1, id: 'doctor', body: { height: HEIGHT, preset: 'normal', headSize: 1.3 },
    face: { preset: 'round', expression: 'smile', noseShape: 'button', noseSize: .8, eyeSize: 1.1 },
    skin: { color: '#b97f56' }, hair: { style: 'short', color: hair },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#f6f7fa' }, bottom: { style: 'shorts', color: '#2f6fb0' }, footwear: { style: 'shoes', color: '#333b49' } },
  });
  const object = group(parent, 'Doctor', x, 0, z, yaw), body = group(object, 'Doctor body'), joint = id => rig.joints.get(id);
  body.add(rig.root);
  const chest = joint('chest'), head = joint('head');
  mesh(new THREE.TorusGeometry(.09 * k, .012 * k, 6, 18), matte(0x333b49), 0, .14 * k, .12 * k, 1, 1.3, 1, chest); mesh(round, matte(0xb4c0d0), .05 * k, .0, .165 * k, .035 * k, .035 * k, .015 * k, chest);
  mesh(kit.box, matte(0x3fb0a8), -.08 * k, .1 * k, .145 * k, .07 * k, .05 * k, .012 * k, chest);
  mesh(round, matte(hair), 0, .24 * s, -.11 * s, .075 * s, .075 * s, .075 * s, head);
  const turn = createRigRotator(rig), face = createNpcFace(rig, { initialPhase: 3 });
  const hit = createHitBox(THREE, object, { radius: HEIGHT * .42, y: HEIGHT * .55, name: 'Doctor hit area' });
  const pose = { wave: 0, cheer: 0 }, shown = { wave: 0, cheer: 0 };
  let time = 0, swing = 0;
  return {
    id: 'doctor', object, hit,
    set(channels) { Object.assign(pose, { wave: 0, cheer: 0 }, channels); },
    update(dt) {
      time += dt; swing += dt * 6;
      for (const key in shown) shown[key] += Math.max(-dt * 2.2, Math.min(dt * 2.2, pose[key] - shown[key]));
      const { wave, cheer } = shown;
      rig.reset();
      body.position.y = .012 * Math.sin(time * 2);
      turn('chest', .02 * Math.sin(time * 2)); turn('head', .03 * Math.sin(time * 1.2), .15 * Math.sin(time * .6));
      turn('leftShoulder', 0, 0, .07); turn('rightShoulder', 0, 0, -.07);
      wavePose(turn, wave * (1 - cheer), swing, { side: 'right' });
      for (const [side, sign] of [['left', 1], ['right', -1]]) { turn(`${side}Shoulder`, -2.4 * cheer, 0, sign * .42 * cheer); turn(`${side}Elbow`, -.3 * cheer); }
      face.update(dt, { expression: 'smile', closed: false, talking: false });
    },
    reset() { time = swing = 0; face.reset(); Object.assign(pose, { wave: 0, cheer: 0 }); Object.assign(shown, pose); },
  };
}
