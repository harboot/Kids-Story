import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, createHitBox, toTapTarget } from '../../core/story-scene.js';
import { createStoryClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createStorySound, music } from './audio.js';
import { BEAN_PATCH, createBeanstalk, createStalkCloudBank } from './beanstalk.js';
import { BEAN_FARM_LAYOUT } from './beanstalk-scene.js';
import { createPerson } from './characters.js';
import { createFarmSet } from './farm.js';
import { farmGround } from './farm-scene.js';
import { reactiveProp } from './farm-activities.js';
import { createFarmProps } from './farm-props.js';
import { createGoldenHen } from './kitchen-treasures.js';
import { metadata } from './metadata.js';
import { createCastShadows } from './outdoor-cast.js';

const patch = BEAN_PATCH;
const layout = {
  ...BEAN_FARM_LAYOUT, tree: { x: 6.3, z: 2.7 }, windmill: { x: 7.3, z: -7.6 },
  garden: { x: 5, z: -5.55 }, birdhouse: { x: 3, z: -5.3 },
};
const jackHome = { x: .14, z: 1.65, yaw: .56 };
const motherHome = { x: 1.41, z: .42, yaw: -.93 };
const motherPath = createPathMover([[.1, 0, .61], [1.28, 0, .38], [1.86, 0, -.86]]);
const cutTimes = [4.56, 5.79, 7.02];
const fallStart = 7.44, impact = 10.24, settle = 13.6;

export const FALL_POSE = { position: [3.7, 4.5, 10.8], target: [1.7, 1.18, -.49] };
export const FALL_INTRO = {
  duration: settle, absolute: true,
  keys: [
    { t: 0, look: [.17, 1.19, .8], angle: .29, distance: 5.8, height: 1.8 },
    { t: 2.1, look: [.41, 1.12, .63], angle: .21, distance: 5.3, height: 1.58 },
    { t: 4.3, look: [1.98, 1.72, -1.12], angle: .08, distance: 7.1, height: 2.31 },
    { t: 7.22, look: [3.28, 5.09, -1.37], angle: .05, distance: 10.8, height: 2.72 },
    { t: 9.54, look: [7.0, 3.11, -2.03], angle: .12, distance: 12.3, height: 5.13 },
    { t: 10.38, look: [7.57, 1.09, -2.26], angle: .12, distance: 12.65, height: 5.56 },
    { t: 12.32, look: [2.14, 1.44, -.43], angle: .16, distance: 11.7, height: 3.64 },
  ],
};
export const fallGround = (x, z) => Math.hypot(x - patch.x, z - patch.z) < 1 ? 14 : farmGround(x, z, layout);

export function createFallingBeanstalkScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes[7], ...FALL_POSE, renderScene: scene, intro: FALL_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: 0xeacdbb, fog: [27, 66], fogColor: 0xe9dbc4,
    hemisphere: [0xffecd2, 0x929673, 1.65],
    sun: { color: 0xffc78d, intensity: 1.83, position: [-8, 9, 4] },
  });
  const sound = createStorySound(audio);
  const context = { THREE, scene, kit, sound };
  const farm = createFarmSet(context, layout);
  const props = [farm.cottage, farm.pail, farm.tree, ...createFarmProps(context, layout)];
  const jack = createPerson(context, 'jack', jackHome);
  const mother = createPerson(context, 'mother', motherHome);
  const { hen, henTap } = createGoldenHen(THREE, scene, kit, sound, { x: -.67, y: 0, z: 1.4 });
  hen.rotation.y = .48;
  const shadows = createCastShadows(THREE, scene, [[jack, .41, .34], [mother, .43, .36]]);
  const bean = createBeanstalk(THREE, scene, kit, patch.x, patch.z);
  const clouds = createStalkCloudBank(THREE, scene, kit);
  const hinge = addGroup(THREE, bean.object, 'Beanstalk fall pivot', 0, .49, .19, .15);
  hinge.add(bean.stalk);
  bean.stalk.position.set(0, 0, -.19);

  const { mesh, matte, box, facet } = kit;
  const stump = addGroup(THREE, bean.object, 'Cut beanstalk stump', 0, 0, .19);
  const cut = mesh(new THREE.CylinderGeometry(.33, .415, .53, 10), matte(0x62853e), 0, .265, 0, 1, 1, 1, stump);
  cut.name = 'Stump base';
  const top = addGroup(THREE, stump, 'Fresh cut', 0, .532, 0);
  const grain = new THREE.CircleGeometry(.26, 10).rotateX(-Math.PI / 2);
  mesh(grain, matte(0xe7c785), 0, 0, 0, 1, 1, 1, top);
  for (const r of [.088, .175]) {
    mesh(new THREE.RingGeometry(r, r + .014, 10).rotateX(-Math.PI / 2),
      matte(0xc09965), .012, .002, 0, 1, 1, 1, top);
  }
  const axe = addGroup(THREE, mother.palm, 'Mother’s woodcutting axe', 0, -.055, .01);
  mesh(box, matte(0x8b5d3d), 0, .25, 0, .06, .71, .062, axe);
  mesh(box, matte(0x6d7581), .102, .567, 0, .275, .176, .094, axe);
  mesh(box, matte(0xc2ccd0), .246, .566, 0, .045, .202, .087, axe);
  const grip = axe.position.clone();
  const bladeEdge = new THREE.Vector3(.25, .566, 0).normalize();
  const cutPoint = new THREE.Vector3(patch.x + .06, .56, patch.z + .49);
  const strikeDirection = new THREE.Vector3(), strikeRotation = new THREE.Quaternion();
  const leaves = addGroup(THREE, bean.object, 'Falling leaves');
  const greens = [matte(0x789942), matte(0xb4c763), matte(0x548544)];
  const leafBits = Array.from({ length: 18 }, (_, i) => {
    const bit = mesh(facet, greens[i % 3], 0, 0, 0, .15, .028, .087, leaves);
    bit.name = 'Loose bean leaf';
    return bit;
  });
  const clock = createStoryClock({ settle, reducedMotion });
  let time = 0, stumpRustle = 0, vineRustle = 0;
  const stumpTap = reactiveProp('bean-stump', stump, createHitBox(THREE, stump, { radius: .65, y: .29 }),
    () => sound('leaves'), weight => { stumpRustle = weight; }, () => { stumpRustle = 0; });
  const vineTap = reactiveProp('fallen-vine', hinge, undefined, () => sound('leaves'),
    weight => { vineRustle = weight; }, () => { vineRustle = 0; });

  function update(dt) {
    time += dt;
    const t = clock.update(dt);
    const falling = smooth(span(t, [fallStart, impact]));
    const bounce = falling < 1 ? 0 : .045 * hold(t, [impact, impact + .16], .16);
    hinge.rotation.z = -1.515 * falling + bounce;
    bean.pose(1, time, .55 * Math.max(stumpRustle, vineRustle) + .82 * hold(t, [fallStart, impact], .42));
    top.visible = t >= cutTimes[2];
    clouds.position.x = patch.x + 1.3 * falling;
    const scattered = t >= fallStart + .18 && t < impact + 1.24;
    leaves.visible = scattered;
    if (scattered) leafBits.forEach((bit, i) => {
      const drift = smooth(span(t, [fallStart + .18 + i * .045, impact + 1.24]));
      const spread = .38 + i * .31, phase = i * 2.4;
      bit.position.set(spread * falling + Math.cos(phase) * drift * 1.5,
        .16 + (2.8 + i % 5 * .65) * Math.sin(Math.PI * drift), -.16 * spread + Math.sin(phase) * drift * 1.6);
      bit.rotation.set(drift * 7 + phase, phase + 3 * drift, drift * 5);
      bit.scale.set(.15 * drift, .028 * drift, .087 * drift);
    });
    const embrace = hold(t, [.48, 1.64], .52);
    const approach = smooth(span(t, [2.14, 3.73]));
    const withdraw = smooth(span(t, [10.29, 11.74]));
    const spot = motherPath.progress(approach).position;
    const chopping = cutTimes.reduce((weight, beat) => weight + hold(t, [beat - .48, beat + .08], .28), 0);
    const swing = cutTimes.reduce((weight, beat) => weight + hold(t, [beat - .19, beat + .01], .19), 0);
    Object.assign(mother.travel, {
      weight: 1, x: spot[0] + (motherHome.x - spot[0]) * withdraw, z: spot[2] + (motherHome.z - spot[2]) * withdraw,
      yaw: .11 + 2.71 * approach - 3.75 * withdraw, embrace, chopping, swing,
      walk: hold(t, [2.14, 3.4], .33) + hold(t, [10.29, 11.43], .31),
    });
    axe.visible = t >= 3.46 && t < 10.3;
    axe.rotation.set(-.39 + .85 * swing, 0, 0);
    Object.assign(jack.travel, { weight: 1, embrace, z: jackHome.z - .37 * embrace,
      yaw: Math.PI - 2.58 * smooth(span(t, [2.08, 3.45])), gaze: -.54 * hold(t, [7.62, 10], .68) });
    jack.update(dt);
    mother.update(dt);
    if (axe.visible && swing > 0) {
      mother.palm.worldToLocal(strikeDirection.copy(cutPoint)).sub(grip).normalize();
      strikeRotation.setFromUnitVectors(bladeEdge, strikeDirection);
      axe.quaternion.slerp(strikeRotation, swing);
    }
    shadows();
    if (clock.active) {
      for (const beat of cutTimes) if (clock.passed(beat)) sound('stalkChop');
      if (clock.passed(fallStart)) sound('stalkCreak');
      if (clock.passed(impact)) { sound('stalkFall'); henTap.onTap(); }
    }
    henTap.update(dt);
    stumpTap.update(dt);
    vineTap.update(dt);
    for (const prop of props) prop.update(dt);
  }

  function reset() {
    time = 0;
    clock.reset();
    jack.reset();
    mother.reset();
    henTap.reset();
    stumpTap.reset();
    vineTap.reset();
    for (const prop of props) prop.reset();
    update(0);
  }

  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({
    tapTargets: [jack, mother, henTap, stumpTap, vineTap, ...props].map(toTapTarget),
    update, reset, music,
  });
}
