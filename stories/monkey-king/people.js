import { addGroup } from '../../core/geometry.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { createTapReaction } from '../../core/tap-reactions.js';

// The people of the mountain temple (scene 3): wise Master Subodhi and his young
// students. Original designs, Universal Humanoids with clothes of their own on the
// rig's joints (like the heroes in characters.js).
const lambert = (THREE, color) => new THREE.MeshLambertMaterial({ color, flatShading: true });

/**
 * Master Subodhi: a kind old sage with a long white beard and eyebrows, a white topknot
 * with a jade pin, a blue robe with white trim and a feather fan. Channels set by the
 * scene each frame in `act` (0..1): nod, stroke (strokes his beard), fan (waves the fan),
 * palms (returns a bow), lookUp. Tap: strokes his beard and nods, then waves the fan with
 * a smile (two variations).
 */
export function createSubodhi(THREE, scene, kit, { x = 0, z = 0, yaw = 0, sound = () => {} } = {}) {
  const { mesh, round, box } = kit;
  const height = 1.74, k = height / 1.82;
  const rig = createHumanoidCharacter({
    version: 1, id: 'subodhi',
    body: { preset: 'slim', height, headSize: 1.14 },
    face: { preset: 'round', expression: 'smile', noseShape: 'button', eyebrowShape: 'natural', eyeSize: .95,
      facialHair: 'beard', facialHairColor: '#f4f2ee' },
    skin: { color: '#eec6a2' }, hair: { style: 'bald', color: '#f4f2ee' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#f1ece0' }, bottom: { style: 'trousers', color: '#3f6aa0' },
      footwear: { style: 'shoes', color: '#2a2a32' } },
  });
  const object = addGroup(THREE, scene, 'Master Subodhi', x, 0, z, yaw);
  object.add(rig.root);
  const joint = name => rig.joints.get(name);
  const head = joint('head'), hips = joint('hips'), chest = joint('chest');
  const white = lambert(THREE, 0xf6f4ee), blue = lambert(THREE, 0x3f6aa0), blue2 = lambert(THREE, 0x2f5585), jade = lambert(THREE, 0x3f9a7a), wood = lambert(THREE, 0x8a5a2a);
  // A long robe to the ankles with a white hem, a white collar crossing over the chest, wide sleeves.
  mesh(new THREE.CylinderGeometry(.2 * k, .36 * k, .9 * k, 12), blue, 0, -.38 * k, 0, 1, 1, .82, hips);
  mesh(new THREE.CylinderGeometry(.365 * k, .37 * k, .07, 12), white, 0, -.82 * k, 0, 1, 1, .82, hips);
  mesh(new THREE.CylinderGeometry(.2 * k, .2 * k, .08, 12), blue2, 0, .02, 0, 1, 1, .85, hips);
  mesh(box, blue, 0, -.05, .01, .42, .44, .29, chest);
  for (const s of [-1, 1]) mesh(box, white, s * .05, -.02, .15, .05, .36, .02, chest).rotation.z = s * .45;
  for (const side of ['left', 'right']) {
    mesh(new THREE.CylinderGeometry(.08, .15, .26, 8), blue, 0, -.16, 0, 1, 1, 1, joint(`${side}Elbow`));
    mesh(new THREE.CylinderGeometry(.151, .152, .035, 8), white, 0, -.29, 0, 1, 1, 1, joint(`${side}Elbow`));
  }
  // A long white beard (it sways), long eyebrows and a topknot with a jade pin.
  const beard = addGroup(THREE, head, 'Master’s beard', 0, -.02, .09);
  mesh(new THREE.ConeGeometry(.075, .34, 6), white, 0, -.2, 0, 1, 1, .7, beard).rotation.x = Math.PI;
  mesh(round, white, 0, -.04, .005, .07, .05, .045, beard);
  for (const s of [-1, 1]) mesh(round, white, s * .055, .07, .1, .04, .014, .02, head).rotation.z = s * -.35;
  mesh(round, white, 0, .2, -.04, .07, .07, .07, head);
  mesh(box, jade, 0, .21, -.04, .2, .02, .02, head);
  mesh(round, white, 0, .1, -.06, .14, .1, .12, head);
  // The feather fan in his right hand: a wooden handle and a fan of white feathers.
  const grip = addGroup(THREE, joint('rightWrist'), 'Master’s hand', 0, -.08, .03);
  const fan = addGroup(THREE, grip, 'Feather fan');
  fan.rotation.x = -1.2;
  mesh(new THREE.CylinderGeometry(.012, .014, .2, 6), wood, 0, .02, 0, 1, 1, 1, fan);
  for (let i = 0; i < 7; i++) {
    const a = (i - 3) * .22;
    const feather = mesh(round, i % 2 ? white : lambert(THREE, 0xe8e2d2), Math.sin(a) * .12, .22 + Math.cos(a) * .08, 0, .035, .14, .01, fan);
    feather.rotation.z = -a;
  }
  const turn = createRigRotator(rig), face = createNpcFace(rig);
  const act = { nod: 0, stroke: 0, fan: 0, palms: 0, lookUp: 0 };
  let idle = x, fanning = 0, nodding = 0, reaction = 0, variation = -1, pending = false;
  const tap = createTapReaction({ duration: 2.4, variations: 2,
    apply(p, v) { reaction = hold(p, [.04, .62], .3); variation = v; }, rest() { reaction = 0; variation = -1; } });
  const subodhi = {
    id: 'master-subodhi', name: 'Master Subodhi', object, rig, head, height, act,
    hit: createHitBox(THREE, object, { y: height * .55, radius: .5, name: 'Master Subodhi hit area' }),
    get busy() { return tap.active || pending; },
    // A tap during a reaction queues the other variation (a restart would snap the arms).
    onTap() { if (tap.active) { pending = true; return; } const v = tap.trigger(); sound(v ? 'chime' : 'bow'); },
    reset() {
      idle = x; fanning = 0; nodding = 0; tap.reset(); face.reset(); pending = false;
      for (const key of Object.keys(act)) act[key] = 0;
      subodhi.update(0);
    },
    update(dt) {
      const step = dt > 0 ? dt : 0;
      idle += step; fanning += step * 5; nodding += step * 4;
      tap.update(step);
      if (pending && !tap.active) { pending = false; const v = tap.trigger(); sound(v ? 'chime' : 'bow'); }
      rig.reset();
      const stroke = Math.max(act.stroke, variation === 0 ? reaction : 0);
      const fanOut = Math.max(act.fan, variation === 1 ? reaction : 0);
      const nod = Math.max(act.nod, variation === 0 ? reaction : 0);
      const breathe = Math.sin(idle * 1.3);
      turn('chest', .03 * breathe + .3 * act.palms);
      turn('head', .18 * nod * (.5 + .5 * Math.sin(nodding)) + .15 * act.palms - .35 * act.lookUp, .1 * Math.sin(idle * .4), 0);
      // Left hand to the beard (strokes it), right hand fans.
      turn('leftShoulder', -1.1 * stroke - 1.2 * act.palms, .5 * stroke + .6 * act.palms, -.2 * act.palms);
      turn('leftElbow', -1.9 * stroke - 1.6 * act.palms);
      turn('leftWrist', .25 * stroke * Math.sin(nodding * .8));
      turn('rightShoulder', -.5 - .7 * fanOut - .7 * act.palms, -.6 * act.palms, -.15 + .2 * act.palms);
      turn('rightElbow', -1.1 - .4 * fanOut * (.5 + .5 * Math.sin(fanning)) - .5 * act.palms);
      beard.rotation.x = .05 * Math.sin(idle * 1.1) - .12 * stroke;
      face.update(step, { expression: 'smile', closed: nod > .5 && Math.sin(nodding) > .7, talking: false });
    },
  };
  subodhi.update(0);
  return subodhi;
}

/**
 * Young students practising kung fu, as one tap target `id` (a group is larger than
 * 1.4): `members` are { dx, dz, yaw, color } relative to (x, z). They punch in turn
 * from their own phase clocks; a tap makes them bow together and then all kick high.
 */
export function createStudents(THREE, scene, kit, { id, x = 0, z = 0, yaw = 0, members, sound = () => {}, name = 'Students' }) {
  const { mesh, round } = kit;
  const object = addGroup(THREE, scene, name, x, 0, z, yaw);
  const kids = members.map((m, i) => {
    const height = 1.28;
    const rig = createHumanoidCharacter({
      version: 1, id: `student-${id}-${i}`,
      body: { preset: 'slim', height, headSize: 1.32 },
      face: { preset: 'round', expression: 'smile', noseShape: 'button', eyebrowShape: 'natural', eyeSize: 1.15 },
      skin: { color: ['#eec6a2', '#d9a47e', '#f2d0b0'][i % 3] }, hair: { style: 'bald', color: '#2a1a14' },
      clothing: { top: { style: 'long_sleeve_shirt', color: m.color ?? '#e8963a' }, bottom: { style: 'trousers', color: '#f1e2c2' },
        footwear: { style: 'shoes', color: '#2a2a32' } },
    });
    const kid = addGroup(THREE, object, 'Student', m.dx, 0, m.dz, m.yaw ?? 0);
    const body = addGroup(THREE, kid, 'Student body');
    body.add(rig.root);
    // A sash belt and a little topknot.
    mesh(new THREE.CylinderGeometry(.13, .13, .05, 10), lambert(THREE, 0x2a2a32), 0, .02, 0, 1, 1, .85, rig.joints.get('hips'));
    mesh(round, lambert(THREE, 0x2a1a14), 0, .16, -.02, .04, .04, .04, rig.joints.get('head'));
    return { rig, body, turn: createRigRotator(rig), face: createNpcFace(rig), phase: i * 1.7 + x };
  });
  let clock = 0, bow = 0, kick = 0, pending = false;
  const tap = createTapReaction({ duration: 2.8,
    apply(p) { bow = hold(p, [.03, .36], .24); kick = hold(p, [.46, .76], .22); }, rest() { bow = 0; kick = 0; } });
  const spread = Math.max(...members.map(m => Math.hypot(m.dx, m.dz))) + .45;
  const group = {
    id, object, name,
    hit: createHitBox(THREE, object, { y: .7, radius: spread, name: `${name} hit area` }),
    get busy() { return tap.active || pending; },
    // A tap during the bow and kick plays them again right after (never a snap back).
    onTap() { if (tap.active) { pending = true; return; } tap.trigger(); sound('hiya'); },
    reset() { clock = 0; tap.reset(); bow = kick = 0; pending = false; for (const kidState of kids) kidState.face.reset(); group.update(0); },
    update(dt) {
      const step = dt > 0 ? dt : 0;
      clock += step;
      tap.update(step);
      if (pending && !tap.active) { pending = false; tap.trigger(); sound('hiya'); }
      const drill = 1 - Math.max(bow, kick);
      for (const kidState of kids) {
        const { rig, body, turn, face, phase } = kidState;
        rig.reset();
        const t = clock * 2.2 + phase, left = Math.max(0, Math.sin(t)), right = Math.max(0, -Math.sin(t));
        // Horse stance and alternating punches (the drill), a bow, a high kick.
        for (const [side, sign] of [['left', 1], ['right', -1]]) {
          turn(`${side}Hip`, -.5 * drill, 0, sign * .3 * drill);
          turn(`${side}Knee`, .8 * drill);
        }
        body.position.y = -.08 * drill + .12 * kick;
        turn('leftShoulder', (-.6 - 1 * left) * drill - .8 * bow, .5 * bow, 0);
        turn('leftElbow', (-1.8 + 1.6 * left) * drill - 1.5 * bow);
        turn('rightShoulder', (-.6 - 1 * right) * drill - .8 * bow - .4 * kick, -.5 * bow, -.6 * kick);
        turn('rightElbow', (-1.8 + 1.6 * right) * drill - 1.5 * bow);
        turn('leftShoulder', -.4 * kick, 0, .6 * kick);
        turn('chest', .4 * bow);
        turn('head', .3 * bow);
        turn('rightHip', -1.4 * kick);
        turn('rightKnee', .2 * kick);
        face.update(step, { expression: 'smile', closed: false, talking: false });
      }
    },
  };
  group.update(0);
  return group;
}
