import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, createHitBox, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { createStorySound, music } from './audio.js';
import { createPerson } from './characters.js';
import { BRIDGE_HEIGHT, CLOUD_GATE_Z, createCloudCastle, SKY_VINE } from './cloud-castle.js';
import { createCloudGags } from './cloud-gags.js';
import { reactiveProp } from './farm-activities.js';
import { metadata } from './metadata.js';

const home = { x: -.25, z: .46, yaw: Math.PI };
const climbBase = { x: -1.93, z: 2.75, yaw: -1.79 };
const bridgePath = createPathMover([[-1.93, BRIDGE_HEIGHT, 2.75], [-.78, BRIDGE_HEIGHT, 2.12], [home.x, BRIDGE_HEIGHT, home.z]]);
export const CLOUD_POSE = { position: [5.6, 9.5, 14.25], target: [0, 6.23, -3.0] };
export const CLOUD_STEPS = { climb: [.5, 5.05], brush: [5.25, 6.5], reveal: 6.42, walk: [7.15, 10.5], settle: 13 };
const S = CLOUD_STEPS;
export const CLOUD_INTRO = {
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-1.93, 1.29, 2.7], angle: .63, distance: 5.03, height: 1.72 },
    { t: 3.6, look: [-1.72, 2.99, 2.5], angle: .75, distance: 5.7, height: 2.58 },
    { t: 6.15, look: [-1.27, 4.47, 1.73], angle: .68, distance: 6.18, height: 2.1 },
    { t: 8.86, look: [-.12, 5.16, -2.13], angle: .45, distance: 9.8, height: 3.04 },
    { t: 11.15, look: [0, 6.39, -4.19], angle: .34, distance: 14.2, height: 3.3 },
  ],
};
export const CASTLE_LOOK = {
  duration: 7.1, fromPose: true, absolute: true,
  keys: [
    { t: 2.7, look: [0, 5.24, CLOUD_GATE_Z], angle: .27, distance: 8.57, height: 2.39 },
    { t: 4.52, look: [.05, 6.1, -6.01], angle: .36, distance: 9.62, height: 2.25 },
  ],
};

export function cloudGround(x, z) {
  if (Math.abs(x) < 5.68 && Math.abs(z + 7.85) < 2.45) return 12.85;
  if (Math.abs(x + .18) < 1.37 && Math.abs(z + 1.61) < 4.23) return 3.82;
  if (Math.hypot(x - SKY_VINE.x, z - SKY_VINE.z) < 1) return 5.4;
  return .15;
}

function createCloudClimb(THREE, scene, kit, sound) {
  const { mesh, matte, round } = kit;
  const vine = addGroup(THREE, scene, 'Beanstalk over the cloud bank', SKY_VINE.x, 0, SKY_VINE.z);
  for (const [offset, width, color] of [[0, .267, 0x638e47], [Math.PI, .121, 0xa1ba59]]) {
    const path = new THREE.CatmullRomCurve3(Array.from({ length: 24 }, (_, i) => {
      const y = -.95 + i * .269;
      return new THREE.Vector3(.18 * Math.sin(y * 2.25 + offset), y, .17 * Math.cos(y * 2.25 + offset));
    }));
    mesh(new THREE.TubeGeometry(path, 48, width, 8, false), matte(color), 0, 0, 0, 1, 1, 1, vine);
  }
  const leaves = [];
  for (const [y, yaw, size] of [[.6, -.28, .83], [1.58, 1.28, .98], [2.64, -.77, 1.11], [3.18, .22, 1.12], [4.56, 2.08, .88]]) {
    const axis = addGroup(THREE, vine, 'Climbing leaf anchor', 0, y, 0, yaw);
    const leaf = addGroup(THREE, axis, 'Broad climbing leaf', .61 * size, 0, 0);
    mesh(round, matte(0x85ad52), 0, 0, 0, .72 * size, .07, .38 * size, leaf);
    mesh(kit.box, matte(0xc0ce79), -.05, .057, 0, 1.2 * size, .018, .028, leaf);
    leaves.push({ axis, leaf });
  }
  const top = leaves[3].leaf;
  const leafTap = reactiveProp('wide-leaf', top, createHitBox(THREE, top, { radius: .57, y: .05 }),
    () => sound('skyLeaf'), (weight, t) => { top.rotation.z = .26 * weight * Math.sin(12 * t); },
    () => { top.rotation.z = 0; });

  const cloud = addGroup(THREE, scene, 'Jack’s face cloud', -.68, 4.45, 2.14);
  const pale = matte(0xf9f5ee);
  for (const [x, y, r] of [[-.5, -.08, .54], [-.11, .09, .69], [.47, -.04, .52]]) {
    mesh(round, pale, x, y, 0, r, .61 * r, .72 * r, cloud);
  }
  const puffs = createSparkles(THREE, scene, { count: 26, name: 'Cloud flecks' });
  const puffPoint = new THREE.Vector3();
  const cloudTap = reactiveProp('cloud-puff', cloud, createHitBox(THREE, cloud, { radius: .7, y: .01 }),
    () => {
      cloud.getWorldPosition(puffPoint);
      puffs.emit(puffPoint, { amount: 9, spread: .66, size: .083, life: .9, speed: .47, tint: 0xf9f5ee });
      sound('skyPuff');
    },
    weight => { cloud.scale.set(1 + .24 * weight, 1 - .26 * weight, 1 + .12 * weight); },
    () => { cloud.scale.setScalar(1); });
  return {
    cloud, cloudTap, leafTap,
    update(dt, time) {
      puffs.update(dt);
      leaves.forEach(({ axis }, i) => { axis.rotation.x = .057 * Math.sin(time * 2 + i * .78); });
    },
    reset() { puffs.clear(); },
  };
}

export function createAboveCloudsScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes[3], ...CLOUD_POSE, renderScene: scene, intro: CLOUD_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: 0xa8d6ef, fog: [24, 72], fogColor: 0xc6e0ef,
    hemisphere: [0xfff4e2, 0xacbcc7, 1.78],
    sun: { color: 0xffe8bf, intensity: 2.2, position: [-7, 13, 9] },
  });
  const sound = createStorySound(audio);
  const { doorTap, update: animateCastle } = createCloudCastle(THREE, scene, kit, sound);
  const climb = createCloudClimb(THREE, scene, kit, sound);
  const jack = createPerson({ THREE, scene, kit, sound }, 'jack', home);
  const props = [climb.leafTap, climb.cloudTap, doorTap];
  const gags = createCloudGags(THREE, scene, kit, sound);
  const clock = createStoryClock({ settle: S.settle, reducedMotion });
  const look = createActionClock(3.1);
  const sceneTap = createStoryTap({ plan: CASTLE_LOOK, ready: () => clock.settled && !look.active && !jack.busy,
    playing: () => look.active, react: jack.onTap, start() { look.start(); sound('skyReveal'); } });
  let time = 0;

  function update(dt) {
    time += dt;
    const t = clock.update(dt);
    const climbProgress = smooth(span(t, S.climb));
    const sweep = smooth(span(t, S.brush));
    const walking = smooth(span(t, S.walk));
    const examining = look.update(dt);
    const step = bridgePath.progress(walking);
    const activeClimb = clock.active ? hold(t, [S.climb[0], 4.58], .46) : 0;
    const facingVine = climbBase.yaw - .94 * sweep;
    const facingBridge = step.yaw + .33 * smooth(span(t, [10.02, 11.28]));
    const turn = Math.atan2(Math.sin(facingBridge - facingVine), Math.cos(facingBridge - facingVine));
    const yaw = facingVine + turn * smooth(span(t, [6.67, 7.64]));
    Object.assign(jack.travel, {
      weight: 1, x: clock.settled ? home.x : step.position[0], z: clock.settled ? home.z : step.position[2],
      yaw: clock.settled ? home.yaw : yaw, climb: activeClimb,
      toss: clock.active ? hold(t, [5.2, 6.16], .38) : 0,
      walk: clock.active ? hold(t, [S.walk[0], 10.07], .43) : 0,
      gaze: clock.active ? -.62 * sweep : examining < 0 ? -.58 : -1.55 * hold(examining, [0, 2.15], .65),
    });
    jack.object.position.y = .29 + (BRIDGE_HEIGHT - .29) * climbProgress;
    jack.update(dt);
    climb.cloud.position.set(-.7 + 2.55 * sweep, 4.46 + .28 * sweep + .07 * Math.sin(time * 1.1), 2.15 - .3 * sweep);
    if (clock.active && clock.passed(1.16)) sound('skyLeaf');
    if (clock.active && clock.passed(5.79)) sound('skyPuff');
    if (clock.active && clock.passed(S.reveal)) sound('skyReveal');
    for (const prop of props) prop.update(dt);
    climb.update(dt, time);
    animateCastle(time);
    gags.update(dt, clock.settled);
  }
  function reset() {
    time = 0;
    clock.reset();
    look.reset();
    sceneTap.reset();
    climb.reset();
    gags.reset();
    jack.reset();
    for (const prop of props) prop.reset();
    update(0);
  }

  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({
    tapTargets: [{ ...jack, onTap: sceneTap.onTap, cinematic: sceneTap.cinematic }, ...props, ...gags.props].map(toTapTarget),
    update, reset, music,
  });
}
