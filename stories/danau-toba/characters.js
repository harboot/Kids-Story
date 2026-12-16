import { addGroup } from '../../core/geometry.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { walkPose, wavePose } from '../../core/story-travel.js';

export function createValleyCharacter(THREE, scene, kit, { id, x, z, yaw, animateFace = false }) {
  const toba = id === 'toba';
  const samosir = id === 'samosir';
  const name = toba ? 'Toba' : samosir ? 'Samosir' : 'The woman from the golden fish';
  const top = toba ? '#50736d' : samosir ? '#d59a47' : '#a64d45';
  const bottom = toba ? '#584c43' : samosir ? '#4a5852' : '#513d4a';
  const rig = createHumanoidCharacter({
    version: 1, id,
    body: { preset: 'slim', height: toba ? 1.94 : samosir ? 1.43 : 1.66, headSize: samosir ? 1.27 : 1.13 },
    face: { preset: 'round', expression: 'smile', noseShape: 'button', facialHair: toba ? 'mustache' : 'none' },
    skin: { color: toba ? '#a66a46' : '#bb805a' },
    hair: { style: toba || samosir ? 'short' : 'bun', color: '#302529' },
    clothing: { top: { style: 'long_sleeve_shirt', color: top }, bottom: { style: 'trousers', color: bottom },
      footwear: { style: 'shoes', color: '#4d392f' } },
  });
  const object = addGroup(THREE, scene, name, x, 0, z, yaw);
  object.add(rig.root);
  const { mesh, matte, box } = kit;
  const chest = rig.joints.get('chest'), hips = rig.joints.get('hips');
  if (!toba && !samosir) mesh(new THREE.CylinderGeometry(.156, .218, .58, 9), matte(bottom), 0, -.20, 0, 1, 1, .69, hips);
  const clothX = toba || samosir ? -.077 : .077;
  mesh(box, matte(0x61423e), clothX, -.023, .127, .122, .33, .024, chest).rotation.z = -.30;
  for (let i = -3; i <= 3; i++) {
    mesh(box, matte(i % 2 ? 0xba6854 : 0xe1b992), clothX + i * .013, -.025 + i * .043, .141, .115, .013, .009, chest).rotation.z = -.30;
  }
  const turn = createRigRotator(rig);
  const face = animateFace ? createNpcFace(rig) : null;
  return {
    id, object, head: rig.joints.get('head'), hand: rig.joints.get('rightHand') ?? rig.joints.get('rightWrist'),
    hit: createHitBox(THREE, object, { radius: .49, y: .87 }),
    resetFace() { face?.reset(); },
    pose(time, { fishing = 0, lift = 0, promise = 0, wave = 0, surprise = 0, crouch = 0, sniff = 0, pack = 0, carry = 0, walk = 0, stride = 0, eat = 0, point = 0, sad = 0, expression, talking = false, dt = 0 } = {}) {
      rig.reset();
      turn('chest', .018 * Math.sin(time * 2) + .16 * fishing - .21 * surprise);
      turn('head', .29 * fishing - .25 * surprise + .18 * promise);
      turn('rightShoulder', -.82 * fishing - .84 * lift - .61 * promise, toba ? -.23 * fishing : 0);
      turn('rightElbow', -.36 * fishing - .52 * lift - 1.03 * promise);
      rig.root.position.y += walkPose(turn, stride, walk) - .31 * crouch;
      turn('chest', .27 * crouch + .36 * sniff + .19 * pack);
      turn('head', -.20 * crouch + .12 * sniff + .26 * pack);
      for (const side of ['left', 'right']) {
        turn(`${side}Hip`, -.90 * crouch);
        turn(`${side}Knee`, 1.51 * crouch);
        turn(`${side}Ankle`, -.48 * crouch);
        turn(`${side}Shoulder`, -.76 * pack - .48 * carry);
        turn(`${side}Elbow`, -.46 * pack - .93 * carry);
      }
      turn('rightShoulder', -.92 * eat - 1.17 * point, 0, -.17 * eat);
      turn('rightElbow', -1.33 * eat - .14 * point);
      turn('head', .16 * eat + .29 * sad);
      turn('chest', .17 * point + .10 * sad);
      wavePose(turn, wave, time * 5.3, { side: 'left' });
      face?.update(dt, { expression, talking });
    },
  };
}

export function addFieldHat(THREE, head, { mesh, round, matte }) {
  const hat = addGroup(THREE, head, 'Samosir’s woven field hat', 0, .19, 0);
  const straw = matte(0xbd9b62);
  mesh(new THREE.CylinderGeometry(.145, .207, .045, 11), straw, 0, .002, 0, 1, 1, 1, hat);
  mesh(round, straw, 0, .037, -.011, .123, .08, .111, hat);
  mesh(new THREE.CylinderGeometry(.112, .134, .025, 11), matte(0x8b5945), 0, .045, -.011, 1, 1, 1, hat);
  return hat;
}
