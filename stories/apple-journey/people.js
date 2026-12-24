import { addGroup } from '../../core/geometry.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { createTravel, createTravelMover, createWalkCycle, resetTravel, walkPose, wavePose } from '../../core/story-travel.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { appleGeometry } from './pipo.js';

// Raka, the child who eats the apple (Universal Humanoid). He holds things in his left hand.
//
// Pose channels, blended 0..1 by a scene through `travel` or by a tap reaction:
//   walk, wave (right arm), cheer (both arms up), pick (the left hand reaches up high),
//   dip (bending down, the left hand low in front), bite (the left hand at the mouth)
export const POSES = Object.freeze(['walk', 'wave', 'cheer', 'pick', 'dip', 'bite']);
const REACTION = 2.4, SPEED = 2.4, HEIGHT = 1.9, HEAD = 1.55;

/** Big shiny eyes in place of the plain ones, and rosy cheeks. Returns the two eyes. */
function brightFace(THREE, { mesh, round, matte }, head, s) {
  const face = addGroup(THREE, head, 'Raka face'), ball = new THREE.SphereGeometry(1, 14, 10); face.scale.setScalar(s);
  for (const part of head.children) if (part.isMesh && ['eye', 'iris', 'cream'].includes(part.name)) part.visible = false;
  const eyes = [-1, 1].map(side => {
    const eye = addGroup(THREE, face, 'Raka eye', side * .051, .112, .1, side * .3), put = (material, x, y, z, a, b, c) => mesh(ball, material, x, y, z, a, b, c, eye);
    put(matte(0xfffdf8), 0, 0, 0, .028, .03, .012); put(matte(0x5a3420), -side * .002, -.001, .006, .021, .025, .011); put(matte(0x1a1214), -side * .002, 0, .012, .0135, .0175, .0085); put(new THREE.MeshBasicMaterial({ color: 0xffffff }), .005, .009, .02, .006, .007, .003);
    return eye;
  });
  for (const side of [-1, 1]) mesh(round, matte(0xe88a6e), side * .082, .067, .077, .019, .012, .008, face).rotation.y = side * .75;
  return eyes;
}

/** Tufts of hair, a striped shirt with an apple on it, turned-up shorts, socks. */
function dress(THREE, { mesh, round, matte }, joint, k, s) {
  const hair = matte(0x3a2620), white = matte(0xffffff), sky = matte(0x3f8fd8), red = matte(0xe5402f), leaf = matte(0x5cb344), chest = joint('chest'), head = joint('head');
  for (const [x, y, z, a, tilt] of [[0, .285, .05, .05, .2], [.06, .275, .035, .045, -.4], [-.06, .275, .035, .045, .6], [.02, .3, -.03, .05, -.2], [-.05, .29, -.05, .045, .5]]) mesh(round, hair, x * s, y * s, z * s, a * s, .035 * s, .055 * s, head).rotation.z = tilt;
  const band = (parent, material, y, top, bottom, h, deep = 1) => mesh(new THREE.CylinderGeometry(top * k, bottom * k, h * k, 16, 1, true), material, 0, y * k, 0, 1, 1, deep, parent);
  for (const side of ['left', 'right']) { band(joint(`${side}Shoulder`), white, -.15, .088, .09, .022); band(joint(`${side}Knee`), white, -.25, .066, .063, .07); band(joint(`${side}Knee`), sky, -.225, .069, .068, .018); }
  for (const x of [-.022, .022]) mesh(round, red, x * k, .04 * k, .134 * k, .038 * k, .045 * k, .012 * k, chest);
  mesh(round, leaf, .03 * k, .098 * k, .136 * k, .028 * k, .013 * k, .008 * k, chest).rotation.z = .5;
}

export function createRaka(THREE, parent, kit, { x = 0, z = 0, yaw = 0, sound = () => {} } = {}) {
  const k = HEIGHT / 1.82, s = k * HEAD, { mesh, matte } = kit;
  const rig = createHumanoidCharacter({
    version: 1, id: 'raka', body: { height: HEIGHT, preset: 'normal', headSize: HEAD, armThickness: .95 },
    face: { preset: 'round', expression: 'smile', noseShape: 'button', noseSize: .8, eyeSize: 1.15 },
    skin: { color: '#c98f66' }, hair: { style: 'short', color: '#3a2620' },
    clothing: { top: { style: 't_shirt', color: '#ffd23f' }, bottom: { style: 'shorts', color: '#3f8fd8' }, footwear: { style: 'shoes', color: '#e5402f' } },
  });
  const object = addGroup(THREE, parent, 'Raka', x, 0, z, yaw), body = addGroup(THREE, object, 'Raka body'), joint = name => rig.joints.get(name);
  body.add(rig.root); dress(THREE, kit, joint, k, s);
  const eyes = brightFace(THREE, kit, joint('head'), s);

  // The apple in his hand: whole, or with a bite taken out on the side of his mouth.
  const held = addGroup(THREE, joint('leftWrist'), 'Held apple', 0, -.13 * k, .05 * k), whole = addGroup(THREE, held, 'Whole apple'), bitten = addGroup(THREE, held, 'Bitten apple'), peel = new THREE.MeshPhongMaterial({ color: 0xe5322d, specular: 0x6a5048, shininess: 60 });
  held.scale.setScalar(.2);
  mesh(appleGeometry(THREE, { sides: 18 }), peel, 0, -.76, 0, 1, 1, 1, whole).name = 'Apple';
  mesh(appleGeometry(THREE, { sides: 18, front: .35 }), peel, 0, -.76, 0, 1, 1, 1, bitten).name = 'Apple'; mesh(appleGeometry(THREE, { sides: 18, front: .5, back: .8, size: .88 }), new THREE.MeshPhongMaterial({ color: 0xfff0c4, specular: 0x403830, shininess: 20 }), 0, -.76, 0, 1, 1, 1, bitten).name = 'Apple flesh';
  mesh(new THREE.CylinderGeometry(.05, .07, .5, 6), matte(0x7a4e2c), 0, .72, 0, 1, 1, 1, held);

  const turn = createRigRotator(rig), face = createNpcFace(rig, { initialPhase: 1 }), travel = createTravel({ x, z, yaw }, POSES), mover = createTravelMover(object, { x, z, yaw }), walk = createWalkCycle({ rate: 11 });
  const hit = createHitBox(THREE, object, { radius: HEIGHT * .36, y: HEIGHT * .55, name: 'Raka hit area' });
  const reactions = ['wave', 'cheer'], wanted = Object.fromEntries(POSES.map(name => [name, 0])), shown = { ...wanted };
  const tap = createTapReaction({ duration: REACTION, variations: reactions.length,
    apply(t, v) { for (const name of POSES) wanted[name] = name === reactions[v] ? hold(t * REACTION, [.05, 1.6], .7) : 0; },
    rest() { for (const name of POSES) wanted[name] = 0; } });
  const up = new THREE.Vector3(0, 1, 0), upright = new THREE.Quaternion(), about = new THREE.Quaternion(), wrist = new THREE.Quaternion();
  let time = 0, swing = 0;
  const raka = {
    id: 'raka', object, hit, travel, joint, held,
    /** What he holds: 'nothing', 'whole' or 'bitten'. */
    holding: 'whole', surprised: false,
    get busy() { return tap.active || POSES.some(name => shown[name] > .03); },
    onTap() { sound(tap.trigger() ? 'cheer' : 'hello'); },
    update(dt) {
      time += dt; swing += dt * 6; tap.update(dt);
      for (const name of POSES) shown[name] += Math.max(-SPEED * dt, Math.min(SPEED * dt, wanted[name] - shown[name])); // a second tap blends over
      const p = name => Math.max(travel[name], shown[name]), cheer = p('cheer'), pick = p('pick'), dip = p('dip'), bite = p('bite'), still = 1 - Math.min(1, travel.walk);
      rig.reset(); mover.update(travel);
      body.position.y = walkPose(turn, walk.update(dt, travel.walk), travel.walk, { hip: .65, knee: .8, armFree: 1 - Math.min(1, cheer + pick + dip + bite) }) + .012 * Math.sin(time * 2.1) * still + .1 * cheer * Math.sin(swing) ** 2 - .1 * dip;
      turn('chest', .025 * Math.sin(time * 2.1)); turn('head', .03 * Math.sin(time * 1.3) - .35 * pick + .1 * bite, .14 * Math.sin(time * .7) * still * (1 - Math.max(pick, dip, bite)));
      turn('leftShoulder', 0, 0, .07); turn('rightShoulder', 0, 0, -.07);
      wavePose(turn, p('wave'), swing, { side: 'right' });
      for (const [side, sign] of [['left', 1], ['right', -1]]) { turn(`${side}Shoulder`, -2.5 * cheer, 0, sign * (.42 + .12 * Math.sin(swing)) * cheer); turn(`${side}Elbow`, -.3 * cheer); turn(`${side}Hip`, -.45 * dip); turn(`${side}Knee`, .7 * dip); }
      turn('leftShoulder', -2.8 * pick, 0, .1 * pick);
      turn('spine', .4 * dip); turn('chest', .3 * dip); turn('leftShoulder', -.85 * dip, 0, -.05 * dip); turn('leftElbow', -.15 * dip);
      turn('leftShoulder', -1.1 * bite, -.5 * bite, -.07 * bite); turn('leftElbow', -1.4 * bite);
      // The apple stays upright whatever his arm does, and turns to his mouth for the bite.
      object.getWorldQuaternion(upright).multiply(about.setFromAxisAngle(up, Math.PI * bite)); held.quaternion.copy(joint('leftWrist').getWorldQuaternion(wrist).invert().multiply(upright));
      face.update(dt, { expression: raka.surprised || cheer > .5 ? 'surprised' : 'smile', closed: false, talking: false });
      const u = time % 3.7, blink = u < .18 ? Math.sin(u / .18 * Math.PI) : 0; for (const eye of eyes) eye.scale.y = 1 - .92 * blink;
      held.visible = raka.holding !== 'nothing'; whole.visible = raka.holding === 'whole'; bitten.visible = raka.holding === 'bitten';
    },
    reset() {
      tap.reset(); resetTravel(travel); mover.reset(); walk.reset(); face.reset(); for (const name of POSES) shown[name] = 0;
      time = 1; swing = 0; raka.holding = 'whole'; raka.surprised = false; raka.update(0);
    },
  };
  raka.update(0);
  return raka;
}
