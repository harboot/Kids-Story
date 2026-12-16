import { addGroup } from '../../core/geometry.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { walkPose, wavePose } from '../../core/story-travel.js';

export function createValleyCharacter(THREE, scene, kit, { id, x, z, yaw, animateFace = false }) {
  const toba = id === 'toba';
  const design = CAST[id];
  const rig = createHumanoidCharacter({
    version: 1, id, body: design.body,
    face: { expression: 'smile', eyeColor: '#47332d', ...design.face },
    skin: { color: design.skin },
    hair: { style: design.hair, color: '#3a2b25' },
    clothing: {
      top: { style: id === 'samosir' ? 't_shirt' : 'long_sleeve_shirt', color: design.top },
      bottom: { style: 'shorts', color: design.bottom },
      footwear: { style: 'barefoot' },
    },
  });
  const object = addGroup(THREE, scene, design.name, x, 0, z, yaw);
  object.add(rig.root);
  const headwear = addCostume(THREE, rig, kit, id, design);
  const turn = createRigRotator(rig);
  const face = animateFace ? createNpcFace(rig) : null;
  return {
    id, object, headwear, hand: rig.joints.get('rightHand') ?? rig.joints.get('rightWrist'),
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

const CAST = {
  toba: {
    name: 'Toba', top: '#91ad77', bottom: '#697e56', skin: '#aa7554', hair: 'ponytail',
    body: { preset: 'normal', height: 1.94, shoulderWidth: .47, waistWidth: .94, headSize: 1.06 },
    face: { preset: 'square', noseShape: 'straight', eyeSize: .91, eyebrowShape: 'straight' },
  },
  woman: {
    name: 'The woman from the golden fish', top: '#81527b', bottom: '#654263', skin: '#bf8660', hair: 'long',
    body: { preset: 'slim', height: 1.70, shoulderWidth: .37, hipWidth: .33, waistWidth: .89, headSize: 1.09 },
    face: { preset: 'oval', cheekShape: 'soft', noseShape: 'straight', eyeSize: .99, eyebrowShape: 'arched' },
  },
  samosir: {
    name: 'Samosir', top: '#4c8e79', bottom: '#355e4b', skin: '#b7805b', hair: 'side_parted',
    body: { preset: 'slim', height: 1.43, shoulderWidth: .30, legLength: .96, headSize: 1.39, handSize: .91 },
    face: { preset: 'round', noseShape: 'button', eyeSize: 1.12, noseSize: .91 },
  },
};

function addCostume(THREE, rig, { mesh, matte, box, round }, id, design) {
  const chest = rig.joints.get('chest'), hips = rig.joints.get('hips'), head = rig.joints.get('head');
  const mother = id === 'woman', child = id === 'samosir';
  const trim = matte(mother ? 0xe5bf79 : child ? 0x83ad8c : 0xd6b174);
  const cloth = matte(mother ? 0xb478a1 : child ? 0x326659 : 0xb1c793);
  // A shallow collar follows the chest joint through the existing gestures.
  for (const side of [-1, 1]) {
    const collar = mesh(box, mother ? trim : cloth, side * (child ? .036 : .049), child ? .091 : .115,
      child ? .082 : .103, child ? .017 : .024, child ? .109 : .143, .021, chest);
    collar.rotation.z = -side * .55;
    collar.rotation.x = -.27;
  }
  const sash = addGroup(THREE, hips, child ? 'Samosir’s waist tie' : mother ? 'Ibu’s woven sash' : 'Toba’s woven waistcloth');
  const radius = child ? .125 : mother ? .185 : .205;
  const belt = matte(mother ? 0xbb9258 : child ? 0x76543d : 0x90653d);
  const depth = child ? .69 : .67;
  mesh(new THREE.CylinderGeometry(radius * .96, radius, .062, 12), belt, 0, .083, 0, 1, 1, depth, sash);
  if (!child) {
    const length = mother ? .64 : .30;
    const wrap = matte(mother ? design.bottom : 0xa5966b);
    mesh(new THREE.CylinderGeometry(radius, radius * (mother ? 1.43 : 1.18), length, 12),
      wrap, 0, .049 - length / 2, 0, 1, 1, depth, sash);
    mesh(new THREE.CylinderGeometry(radius * (mother ? 1.40 : 1.16), radius * (mother ? 1.43 : 1.18), .033, 12),
      trim, 0, .066 - length, 0, 1, 1, depth, sash);
    const panel = mesh(box, trim, mother ? .061 : -.012, mother ? -.186 : -.087, radius * depth + .018,
      mother ? .074 : .20, mother ? .454 : .044, .022, sash);
    panel.rotation.z = mother ? -.10 : .03;
    for (let i = -2; i <= 2; i++) {
      mesh(box, belt, (mother ? .071 : -.012) + i * (mother ? .010 : .036), mother ? -.19 : -.086,
        radius * depth + .032, mother ? .011 : .018, .017, .008, sash).rotation.z = Math.PI / 4;
    }
  }
  if (mother) {
    // Separate swept front locks make the long hair readable from both sides.
    const hair = matte(0x3a2b25), lock = matte(0x47342a);
    mesh(round, hair, -.135, .073, .057, .058, .139, .077, head).rotation.z = -.19;
    mesh(round, hair, .145, .017, .038, .054, .149, .07, head).rotation.z = .21;
    mesh(round, lock, .134, .008, .092, .025, .106, .023, head).rotation.z = .18;
    return undefined;
  }

  const band = addGroup(THREE, head, child ? 'Samosir’s green headband' : 'Toba’s ochre headband',
    0, child ? .247 : .302, .006, 0);
  band.rotation.z = child ? -.095 : .035;
  const bandRadius = child ? .172 : .197;
  const bandColor = matte(child ? 0x315e50 : 0xb18349);
  mesh(new THREE.CylinderGeometry(bandRadius * .984, bandRadius, .038, 14, 1, true), bandColor, 0, 0, 0, 1, 1, .79, band);
  for (let i = -2; i <= 2; i++) {
    const angle = i * .245;
    const diamond = mesh(box, trim, Math.sin(angle) * bandRadius, 0,
      Math.cos(angle) * bandRadius * .79 + .004, .014, .014, .009, band);
    diamond.rotation.y = angle;
    diamond.rotation.z = Math.PI / 4;
  }
  mesh(round, bandColor, -.13, -.008, -.085, .057, .029, .037, band);
  if (child) mesh(round, bandColor, -.159, -.049, -.096, .025, .064, .023, band).rotation.z = -.32;
  return band;
}
