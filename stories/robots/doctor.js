import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { wavePose } from '../../core/story-travel.js';

// A grown-up (original design): the clinic's doctor, a white coat, a bun and a stethoscope;
// or, with `captain`, the boat's captain in a blue jacket and a white cap.
const HEIGHT = 2.1;
export function createDoctor(THREE, parent, kit, { x = 0, z = 0, yaw = 0, captain = false, rescuer = false } = {}) {
  const name = captain ? 'Captain' : rescuer ? 'Rescuer' : 'Doctor';
  const { group, mesh, matte, round } = kit, k = HEIGHT / 1.82, s = k * 1.3, hair = '#3a2620';
  const rig = createHumanoidCharacter({
    version: 1, id: 'doctor', body: { height: HEIGHT, preset: 'normal', headSize: 1.3 },
    face: { preset: 'round', expression: 'smile', noseShape: 'button', noseSize: .8, eyeSize: 1.1 },
    skin: { color: '#b97f56' }, hair: { style: 'short', color: hair },
    clothing: { top: { style: 'long_sleeve_shirt', color: captain ? '#27407a' : rescuer ? '#e8702a' : '#f6f7fa' }, bottom: { style: 'shorts', color: '#2f6fb0' }, footwear: { style: 'shoes', color: '#333b49' } },
  });
  const object = group(parent, name, x, 0, z, yaw), body = group(object, `${name} body`), joint = id => rig.joints.get(id);
  body.add(rig.root);
  const chest = joint('chest'), head = joint('head');
  if (captain) { mesh(round, matte(0xffffff), 0, .27 * s, 0, .15 * s, .07 * s, .15 * s, head); mesh(kit.box, matte(0x1d2a4a), 0, .24 * s, .13 * s, .2 * s, .025 * s, .08 * s, head); for (const x2 of [-.05, .05]) mesh(round, matte(0xffd23a), x2 * k, .1 * k, .145 * k, .018 * k, .018 * k, .012 * k, chest); }
  else if (rescuer) { mesh(round, matte(0xffd23a), 0, .27 * s, 0, .16 * s, .09 * s, .16 * s, head); mesh(new THREE.CylinderGeometry(.18 * s, .18 * s, .018 * s, 20), matte(0xf2b020), 0, .255 * s, .01 * s, 1, 1, 1, head); for (const y of [-.02, .1]) mesh(new THREE.CylinderGeometry(.17 * k, .17 * k, .025 * k, 16, 1, true), matte(0xfff2a0), 0, y * k, 0, 1, 1, .84, chest); }
  else {
  mesh(new THREE.TorusGeometry(.09 * k, .012 * k, 6, 18), matte(0x333b49), 0, .14 * k, .12 * k, 1, 1.3, 1, chest); mesh(round, matte(0xb4c0d0), .05 * k, .0, .165 * k, .035 * k, .035 * k, .015 * k, chest);
  mesh(kit.box, matte(0x3fb0a8), -.08 * k, .1 * k, .145 * k, .07 * k, .05 * k, .012 * k, chest);
  mesh(round, matte(hair), 0, .24 * s, -.11 * s, .075 * s, .075 * s, .075 * s, head);
  }
  const turn = createRigRotator(rig), face = createNpcFace(rig, { initialPhase: 3 });
  const hit = createHitBox(THREE, object, { radius: HEIGHT * .42, y: HEIGHT * .55, name: `${name} hit area` });
  const pose = { wave: 0, cheer: 0 }, shown = { wave: 0, cheer: 0 };
  let time = 0, swing = 0;
  return {
    id: name.toLowerCase(), object, hit,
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
