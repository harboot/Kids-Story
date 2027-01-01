// The beanstalk in AR, opened from the last scene (The Complete Story): a tall stalk
// out of a round patch of soil, its top hidden in a cloud, and Jack dangling from two
// hanging vines halfway up. He swings, kicks, waves and pulls himself up. Silent and
// automatic (no taps). Stalk, leaves, cloud and Jack are the story's own.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { smooth } from '../../core/story-timeline.js';
import { beanstalkPoint, createBeanstalk, createStalkCloudBank } from './beanstalk.js';
import { createPerson } from './characters.js';

export const AR_BEANSTALK_HEIGHT = 1.6; // meters, from the surface to the top of the cloud
export const AR_JACK_CYCLE = 24; // seconds until Jack's program starts again
// Jack's program: from-to in seconds. In between he dangles and sways gently.
export const AR_JACK_STEPS = Object.freeze({ swing: [1, 7.5], kick: [8.5, 11.8], wave: [13, 17], pullUp: [18.4, 22] });

// Story units (about 22 cm each).
const SOIL = { radius: 1.3, height: .16 };
const STALK = 6.6; // the stalk; its last part is inside the cloud
const BRANCH = { y: 5.05, yaw: .17, out: 1.42 }; // away from the leaves at Jack's height
const GRIP = { side: .38, down: 1.2 }; // where his hands hold the vines, from the branch
const EDGE = .7;
const during = (t, [a, b]) => smooth((t - a) / EDGE) * smooth((b - t) / EDGE);

function buildSoil(THREE, kit, parent) {
  const { mesh, matte, round } = kit, soil = addGroup(THREE, parent, 'AR soil', 0, 0, 0);
  mesh(new THREE.CylinderGeometry(SOIL.radius * .95, SOIL.radius, SOIL.height, 32), matte(0x7a5236), 0, SOIL.height / 2, 0, 1, 1, 1, soil);
  mesh(new THREE.CylinderGeometry(SOIL.radius * .88, SOIL.radius * .93, .03, 32), matte(0x8d6040), 0, SOIL.height + .01, 0, 1, 1, 1, soil);
  for (let i = 0; i < 18; i++) { // clods and a few pebbles
    const a = i * 2.4, r = .5 + .64 * ((i * .37) % 1), size = .05 + .045 * ((i * .61) % 1);
    mesh(round, matte([0x6b4630, 0x9a6b47, 0xb7aa98][i % 3]), Math.cos(a) * r, SOIL.height + .03, Math.sin(a) * r, size * 1.3, size * .7, size, soil);
  }
}

function buildBranch(THREE, kit, parent) {
  const { mesh, matte } = kit, green = matte(0x59883c), light = matte(0x94b655);
  const start = beanstalkPoint(THREE, BRANCH.y);
  const branch = addGroup(THREE, parent, 'AR branch', start.x, start.y, start.z, BRANCH.yaw);
  const tube = (points, radius, material, target) =>
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), 24, radius, 7, false), material, 0, 0, 0, 1, 1, 1, target);
  const x = BRANCH.out;
  tube([[0, -.45, 0], [-.4, -.1, 0], [-x + GRIP.side, 0, 0], [-x - GRIP.side, 0, 0], [-x - .75, -.08, .04], [-x - .95, -.34, .1]], .075, green, branch);
  const swing = addGroup(THREE, branch, 'AR swing', -x, 0, 0);
  const vines = [-1, 1].map(side => {
    const vine = addGroup(THREE, swing, 'AR vine', side * GRIP.side, 0, 0);
    tube([[0, .04, 0], [0, -.5, 0], [0, -GRIP.down, 0], [side * .02, -1.5, .02], [side * .1, -1.72, .06], [side * .2, -1.66, .06], [side * .19, -1.56, .05]], .034, light, vine);
    mesh(new THREE.TorusGeometry(.085, .03, 5, 10).rotateY(Math.PI / 2), light, 0, 0, 0, 1, 1, 1, vine); // tied round the branch
    return vine;
  });
  return { swing, looseVine: vines[0] };
}

export function createBeanstalkAR({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group();
  object.name = 'AR Beanstalk';
  const kit = createSceneKit(THREE, object, { flatShading: true });
  buildSoil(THREE, kit, object);
  const plant = addGroup(THREE, object, 'AR plant', 0, SOIL.height, 0);
  const bean = createBeanstalk(THREE, plant, kit, 0, 0, { height: STALK, leafCount: 6, leafGap: .98 });
  const cloud = createStalkCloudBank(THREE, plant, kit), top = beanstalkPoint(THREE, STALK);
  cloud.scale.setScalar(.56);
  cloud.position.set(top.x, STALK - .1, top.z);
  const { swing, looseVine } = buildBranch(THREE, kit, bean.stalk);
  const jack = createPerson({ THREE, scene: swing, kit, sound() {} }, 'jack', { x: 0, z: 0, yaw: 0 });
  // The invisible story tap targets must not affect the AR size.
  for (const { hit } of [bean, jack]) {
    hit.removeFromParent();
    hit.geometry.dispose();
    hit.material.dispose();
  }
  const turn = createRigRotator(jack.rig), held = new THREE.Vector3();
  const cloudX = cloud.position.x;
  let clock = 0, time = 0, sway = 0, kicking = 0;

  function update(dt) {
    clock = (clock + dt) % AR_JACK_CYCLE;
    time += dt;
    const calm = reducedMotion() ? .3 : 1;
    const big = during(clock, AR_JACK_STEPS.swing), kick = during(clock, AR_JACK_STEPS.kick);
    const wave = during(clock, AR_JACK_STEPS.wave), pull = during(clock, AR_JACK_STEPS.pullUp);
    sway += dt * 2.3;
    kicking += dt * 7;
    const amount = (.07 + .25 * big) * calm;
    swing.rotation.x = Math.sin(sway) * amount;
    looseVine.rotation.x = Math.sin(sway - .5) * .12 * wave * calm;

    jack.update(dt);
    // Arms up to the vines; elbows bend as he pulls himself up. His right hand lets go to wave.
    const hanging = 1 - wave, tug = pull * (.85 + .15 * Math.sin(time * 2.6) * calm);
    const flap = Math.sin(time * 6) * wave;
    turn('leftShoulder', -2.7 + 1.4 * tug, .8 * tug, .3 - .3 * tug);
    turn('leftElbow', -.05 - 1.75 * tug);
    turn('rightShoulder', (-2.7 + 1.4 * tug) * hanging - 2.5 * wave, -.8 * tug - .4 * wave, (-.3 + .3 * tug) * hanging - .75 * wave - .2 * flap);
    turn('rightElbow', (-.05 - 1.75 * tug) * hanging - .4 * wave - .3 * flap);
    // Legs trail behind the swing, pedal in the air, or tuck up.
    const trail = Math.cos(sway) * amount * 1.5, pedal = Math.sin(kicking) * kick * calm;
    turn('leftHip', -.12 - trail - .45 * kick - .6 * pedal - .9 * tug, 0, .06); turn('rightHip', -.2 - trail - .45 * kick + .6 * pedal - .9 * tug, 0, -.06);
    turn('leftKnee', .25 + .5 * kick + .5 * pedal + 1.2 * tug); turn('rightKnee', .4 + .5 * kick - .5 * pedal + 1.2 * tug);
    turn('head', .06 - .1 * big - .1 * tug, Math.sin(time * .7) * .22 * calm - .15 * wave, .1 * wave);
    // He hangs from his left hand, whatever the arms do: the hand stays on its vine.
    jack.object.rotation.z = .1 * wave;
    jack.object.position.set(0, 0, 0);
    jack.object.updateWorldMatrix(true, true);
    swing.worldToLocal(jack.hand.getWorldPosition(held));
    jack.object.position.set(GRIP.side, -GRIP.down, 0).sub(held);

    bean.pose(1, time, .25 * big);
    cloud.position.x = cloudX + .09 * Math.sin(time * .5) * calm;
  }
  update(0);
  mergeColoredParts(THREE, object);

  object.updateMatrixWorld(true);
  const bounds = new THREE.Box3();
  object.traverseVisible(node => { if (node.isMesh) bounds.expandByObject(node, true); });
  const scale = AR_BEANSTALK_HEIGHT / bounds.max.y;
  object.scale.setScalar(scale);
  // Soft shadows: a wide one under the patch of soil on the real surface, and Jack's on the soil.
  createSoftShadow(THREE, object, { radius: 2.1, opacity: .65, y: .004 / scale });
  object.updateMatrixWorld(true);
  const under = object.worldToLocal(jack.rig.joints.get('hips').getWorldPosition(new THREE.Vector3()));
  createSoftShadow(THREE, object, { radius: .42, opacity: .3, x: under.x, y: SOIL.height + .1, z: under.z, name: 'Jack’s shadow' });
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update };
}
