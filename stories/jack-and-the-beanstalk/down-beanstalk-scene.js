import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span } from '../../core/story-timeline.js';
import { pulse } from '../../core/tap-reactions.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createDescentFilm, descentStoryAt } from './down-beanstalk-watch.js';
import { BEAN_PATCH, beanstalkPoint, createBeanstalk, createStalkCloudBank } from './beanstalk.js';
import { BEAN_FARM_LAYOUT, growthGround } from './beanstalk-scene.js';
import { createPerson } from './characters.js';
import { createFarmSet } from './farm.js';
import { createFarmProps } from './farm-props.js';
import { createGoldenHen } from './kitchen-treasures.js';
import { createDescentGags } from './escape-gags.js';
import { metadata } from './metadata.js';
import { createCastShadows } from './outdoor-cast.js';

const patch = BEAN_PATCH;
const jackHome = { x: .72, z: 1.21, yaw: -1.28 };
const motherHome = { x: -1.14, z: .72, yaw: 1.31 };
const landing = [2.14, 0, .18];
const wayHome = createPathMover([landing, [1.57, 0, .86], [jackHome.x, 0, jackHome.z]]);
export const DESCENT_POSE = { position: [2.85, 3.54, 10.02], target: [.49, 1.47, .06] };
export const DESCENT_STEPS = {
  grip: [1.08, 5.35], climb: [1.02, 8.89], hop: [8.89, 9.62], walk: [9.6, 11.93], settle: 13.6,
};
const S = DESCENT_STEPS;
export const descentGround = growthGround;

function createGiantGrip(THREE, scene, kit, clouds) {
  const arm = addGroup(THREE, scene, 'Giant hand above the clouds');
  const { mesh, matte, round } = kit;
  const skin = matte(0xd89d7a), cuff = matte(0x9d4939), trim = matte(0x743027);
  // A limb is a unit-high tube laid from one point to another, with a ball at each end.
  const up = new THREE.Vector3(0, 1, 0), axis = new THREE.Vector3();
  const tube = (from, to) => new THREE.CylinderGeometry(to, from, 1, 10);
  const lay = (part, a, b) => {
    axis.copy(b).sub(a);
    part.position.copy(a).addScaledVector(axis, .5);
    part.scale.set(1, Math.max(.01, axis.length()), 1);
    part.quaternion.setFromUnitVectors(up, axis.normalize());
  };
  const limb = (parent, from, to, a, b, material) => {
    lay(mesh(tube(from, to), material, 0, 0, 0, 1, 1, 1, parent), a, b);
    mesh(round, material, b.x, b.y, b.z, to, to, to, parent);
  };
  const v = (x, y, z) => new THREE.Vector3(x, y, z);
  const wrist = v(1.02, .2, -.04), elbow = new THREE.Vector3(), shoulderAt = new THREE.Vector3();
  const forearm = mesh(tube(.24, .33), skin, 0, 0, 0, 1, 1, 1, arm);
  const elbowBall = mesh(round, cuff, 0, 0, 0, .41, .41, .41, arm);
  forearm.name = 'Giant forearm';
  elbowBall.name = 'Giant elbow';
  const sleeve = mesh(tube(.39, .48), cuff, 0, 0, 0, 1, 1, 1, arm);
  sleeve.name = 'Giant sleeve';
  const shoulder = mesh(round, cuff, 0, 0, 0, .66, .66, .66, arm);
  shoulder.name = 'Giant shoulder';
  mesh(round, trim, wrist.x + .05, wrist.y, wrist.z, .14, .33, .33, arm); // the cuff at the wrist
  limb(arm, .3, .24, v(.3, .1, -.02), wrist, skin);
  mesh(round, skin, .48, .06, .02, .42, .36, .24, arm); // the palm, behind the fingers
  const fingers = [];
  for (let i = 0; i < 4; i++) {
    const finger = addGroup(THREE, arm, 'Giant gripping finger', .3, .3 - i * .17, .1);
    const knuckle = v(0, 0, 0), middle = v(-.34, -.01, .12), tip = v(-.58, -.04, -.1);
    mesh(round, skin, 0, 0, 0, .1, .1, .1, finger);
    limb(finger, .098, .088, knuckle, middle, skin);
    limb(finger, .088, .072, middle, tip, skin);
    fingers.push(finger);
  }
  const thumb = addGroup(THREE, arm, 'Giant thumb', .34, -.18, -.14);
  mesh(round, skin, 0, 0, 0, .14, .14, .14, thumb);
  limb(thumb, .13, .11, v(0, 0, 0), v(-.3, -.16, -.2), skin);
  limb(thumb, .11, .085, v(-.3, -.16, -.2), v(-.56, -.12, -.16), skin);
  return {
    pose(at, amount, time) {
      arm.visible = amount > .01;
      arm.position.copy(at);
      arm.position.x += 1.8 * (1 - amount);
      arm.position.y += .12 + 1.08 * (1 - amount);
      arm.position.z += .41;
      // The shoulder stays anchored inside the cloud while the hand follows the vine.
      shoulderAt.set(clouds.position.x + 2.67, clouds.position.y - .26, clouds.position.z - .26).sub(arm.position);
      shoulder.position.copy(shoulderAt);
      elbow.copy(wrist).lerp(shoulderAt, .48);
      elbow.x += .45;
      lay(forearm, wrist, elbow);
      elbowBall.position.copy(elbow);
      lay(sleeve, elbow, shoulderAt);
      fingers.forEach((finger, i) => { finger.rotation.y = -.5 * (1 - amount) + .07 * Math.sin(time * 3.4 + i); });
      thumb.rotation.y = .3 * (1 - amount);
    },
  };
}

export function createDownBeanstalkScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(scene => scene.id === 'down-beanstalk'), ...DESCENT_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: 0xd4e3ef, fog: [23, 61], fogColor: 0xe2e9e0,
    hemisphere: [0xffe5cc, 0x8b9e78, 1.73],
    sun: { color: 0xffe1ab, intensity: 1.92, position: [8, 12, 6] },
  });
  const sound = createStorySound(audio);
  const context = { THREE, scene, kit, sound };
  const { cottage, pail, tree } = createFarmSet(context, BEAN_FARM_LAYOUT);
  const props = [cottage, pail, tree, ...createFarmProps(context, BEAN_FARM_LAYOUT)];
  const bean = createBeanstalk(THREE, scene, kit, patch.x, patch.z);
  const clouds = createStalkCloudBank(THREE, scene, kit);
  const cloudHeight = clouds.position.y;
  const hand = createGiantGrip(THREE, scene, kit, clouds);
  const jack = createPerson(context, 'jack', jackHome);
  const mother = createPerson(context, 'mother', motherHome);
  const { hen, henTap } = createGoldenHen(THREE, scene, kit, sound, { x: 0, y: 0, z: 0 });
  jack.pocket.add(hen);
  hen.scale.setScalar(.46);
  hen.position.set(-.036, -.39, -.17);
  hen.rotation.y = Math.PI;
  const shadows = createCastShadows(THREE, scene, [[mother, .41, .34]]);
  const gags = createDescentGags({ THREE, scene, kit, sound });
  const clock = createStoryClock({ settle: S.settle, reducedMotion });
  const leafTap = createActionClock(2.45);
  // The story, played by the film (down-beanstalk-watch.js); at rest he is home.
  let time = 0, filmAt = 0, storyAt = 0, was = 0;

  function update(dt) {
    time += dt;
    was = storyAt;
    if (film.playing) storyAt = descentStoryAt(filmAt);
    const t = film.playing ? storyAt : clock.update(dt);
    const before = was, passed = film.playing ? step => before < step && t >= step : clock.passed;
    const settled = !film.playing && clock.settled;
    const gripping = clock.active ? hold(t, S.grip, .95) : 0;
    const tapping = leafTap.update(dt);
    const wave = Math.max(gripping, tapping < 0 ? 0 : pulse(tapping / 2.45) ** 2);
    bean.pose(1, time, wave);
    bean.stalk.rotation.z = .035 * wave * Math.sin(time * 4.6);
    bean.stalk.rotation.x = .014 * wave * Math.sin(time * 3.8);
    clouds.position.x = patch.x + .22 * Math.sin(time * .19);
    clouds.position.y = cloudHeight + (film.playing ? 2 : 0); // the film looks under the bank at him
    hand.pose(bean.stalk.localToWorld(beanstalkPoint(THREE, 10.94)), gripping, time);

    const progress = smooth(span(t, S.climb));
    const branch = beanstalkPoint(THREE, 11.98 - progress * 11.15);
    branch.z += .43;
    bean.stalk.localToWorld(branch);
    const land = smooth(span(t, S.hop)), done = t >= S.hop[1];
    const walk = wayHome.progress(smooth(span(t, S.walk)));
    const arrival = smooth(span(t, [11.04, 12.58]));
    const pivot = smooth(span(t, [8.43, 9.62]));
    const turnFromVine = Math.atan2(Math.sin(walk.yaw - Math.PI), Math.cos(walk.yaw - Math.PI));
    Object.assign(jack.travel, {
      weight: 1, x: done ? walk.position[0] : branch.x + (landing[0] - branch.x) * land,
      z: done ? walk.position[2] : branch.z + (landing[2] - branch.z) * land,
      yaw: done ? walk.yaw + (jackHome.yaw - walk.yaw) * arrival : Math.PI + turnFromVine * pivot,
      climb: clock.active ? hold(t, [.53, 8.39], .5) : 0,
      walk: clock.active ? hold(t, [S.walk[0], 11.46], .46) : 0,
    });
    if (settled) Object.assign(jack.travel, jackHome);
    jack.object.position.y = done ? 0 : branch.y * (1 - land) + .29 * Math.sin(Math.PI * land);
    Object.assign(mother.travel, { weight: 1, point: .43 * hold(t, [8.47, 10.7], .51),
      wave: .63 * hold(t, [10.13, 11.92], .75), gaze: -.8 * hold(t, [0, 8.09], .68) });
    jack.update(dt);
    mother.update(dt);
    shadows();
    if (clock.active && passed(1.37)) sound('stalkCreak');
    if (clock.active && passed(5.12)) henTap.onTap();
    if (clock.active && passed(S.hop[1])) sound('yardLanding');
    for (const prop of props) prop.update(dt);
    henTap.update(dt);
    gags.update(dt, settled);
  }

  function rewind() {
    time = filmAt = storyAt = was = 0;
    clock.reset();
    gags.reset();
    leafTap.reset();
    jack.reset();
    mother.reset();
    henTap.reset();
    for (const prop of props) prop.reset();
  }

  const film = createDescentFilm({
    at: seconds => { filmAt = seconds; },
    start() { rewind(); update(0); },
  });

  function reset() {
    film.reset();
    rewind();
    clock.update(S.settle);
    update(0);
  }

  reset();
  mergeRigidParts(THREE, scene);
  return Object.assign(template.complete({
    tapTargets: [jack, mother, henTap, { ...bean, onTap() { leafTap.start(); sound('stalkCreak'); } }, ...props, ...gags.props].map(toTapTarget),
    update, reset, music: MUSIC.downBeanstalk,
  }), { watch: film });
}
