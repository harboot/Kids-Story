import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, createHitBox, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { pulse } from '../../core/tap-reactions.js';
import { createStorySound, music } from './audio.js';
import { createPerson } from './characters.js';
import { reactiveProp } from './farm-activities.js';
import { createKitchenSet, KITCHEN_LAYOUT } from './giant-kitchen-set.js';
import { createKitchenGags } from './kitchen-gags.js';
import { createKitchenTreasures } from './kitchen-treasures.js';
import { metadata } from './metadata.js';

const L = KITCHEN_LAYOUT;
const jackHome = { x: -3.57, z: 1.82, yaw: 2.84 };
const giantHome = { ...L.chair, yaw: 0 };
const giantPath = createPathMover([[3.32, 0, -4.31], [1.86, 0, -4.15], [L.chair.x, 0, L.chair.z]]);
export const KITCHEN_POSE = { position: [.34, 6.6, 13.4], target: [0, 2.15, -.93], turnLimit: .67 };
export const KITCHEN_STEPS = {
  arrive: [.65, 3.09], lower: [3.28, 4.95], seat: [4.43, 5.53],
  lay: [5.5, 6.44], egg: 6.02, harp: 7.04, sleep: [8.49, 11.1], settle: 13.45,
};
const S = KITCHEN_STEPS;
export const KITCHEN_INTRO = {
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-2.61, 1.11, 1.78], angle: .30, distance: 5.35, height: 1.66 },
    { t: 2.78, look: [.17, 3.01, -2.02], angle: .23, distance: 8.05, height: 2.11 },
    { t: 5.99, look: [-1.02, 2.79, -.69], angle: .18, distance: 6.17, height: 1.6 },
    { t: 7.6, look: [.71, 2.94, -.86], angle: .22, distance: 6.51, height: 1.74 },
    { t: 10.73, look: [.53, 3.02, -2.35], angle: .36, distance: 8.7, height: 1.91 },
  ],
};
export const HARP_LOOK = {
  duration: 6.7, fromPose: true, absolute: true,
  keys: [
    { t: 2.62, look: [1.37, 3.12, -.67], angle: .22, distance: 5.66, height: 1.35 },
    { t: 4.42, look: [.91, 3.27, -1.48], angle: .22, distance: 6.62, height: 1.45 },
  ],
};

export function kitchenGround(x, z) {
  if (z < -5.57 && Math.abs(x) < 7.42) return 6.32;
  if (Math.abs(x) > 6.95 && Math.abs(x) < 7.35 && z < 1.6 && z > -5.9) return 5.1;
  if (Math.abs(x) < 3.31 && Math.abs(z - L.table.z) < 1.53) return 2.32;
  if (Math.hypot(x - L.kettle.x, z - L.kettle.z) < 1.42) return 2.08;
  if (Math.hypot(x - L.chair.x, z - L.chair.z) < 1.38) return 3.43;
  for (const [cx, cz] of [[-4.64, 3.58], [4.76, 2.31], [3.99, 4.35]]) {
    if (Math.hypot(x - cx, z - cz) < 1.15) return 1.33;
  }
  return 0;
}

export function createGiantKitchenScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes[4], ...KITCHEN_POSE, renderScene: scene, intro: KITCHEN_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: 0xe4cbb5, fog: [24, 62], fogColor: 0xe9d4c4,
    hemisphere: [0xffe9cb, 0xa794a0, 1.73],
    sun: { color: 0xffdeb7, intensity: 1.95, position: [-6, 10, 7] },
  });
  const sound = createStorySound(audio);
  const context = { THREE, scene, kit, sound };
  const { kettle, lid } = createKitchenSet(THREE, scene, kit);
  const treasures = createKitchenTreasures(THREE, scene, kit, sound, L);
  const giant = createPerson(context, 'giant', giantHome);
  giant.object.scale.setScalar(2.65);
  const jack = createPerson(context, 'jack', jackHome);
  const sparkles = createSparkles(THREE, scene, { count: 32, name: 'Kitchen steam and glints' });
  const steamAt = new THREE.Vector3();
  const kettleTap = reactiveProp('giant-teapot', kettle, createHitBox(THREE, kettle, { radius: .92, y: 1.19 }), () => {
    kettle.getWorldPosition(steamAt);
    steamAt.x += 1.28;
    steamAt.y += 1.62;
    sparkles.emit(steamAt, { amount: 10, size: .12, tint: 0xffedcf });
    sound('teaSteam');
  }, (weight, t) => { lid.position.y = 1.81 + weight * .15 * Math.sin(t * 13) ** 2; },
    () => { lid.position.y = 1.81; });
  const gags = createKitchenGags(THREE, scene, kit, sound);
  const clock = createStoryClock({ settle: S.settle, reducedMotion });
  const reprise = createActionClock(4.6);
  const nod = createActionClock(2.3);
  const harpTap = treasures.props.find(target => target.id === 'golden-harp');
  const storyHarp = createStoryTap({ plan: HARP_LOOK, ready: () => clock.settled && !reprise.active,
    playing: () => reprise.active, react: harpTap.onTap, start() { reprise.start(); sound('goldHarp'); } });
  const henRest = new THREE.Vector3(L.hen.x, L.hen.y, L.hen.z);
  const harpRest = new THREE.Vector3(L.harp.x, L.harp.y, L.harp.z);
  const eggRest = treasures.egg.position.clone();
  let time = 0;

  function update(dt) {
    time += dt;
    const t = clock.update(dt);
    const arrived = smooth(span(t, S.arrive)), placed = smooth(span(t, S.lower));
    const seated = smooth(span(t, S.seat)), sleepy = smooth(span(t, S.sleep));
    const dozing = nod.update(dt);
    const nodding = dozing < 0 ? 0 : .36 * pulse(dozing / 2.3) ** 2;
    const fromPath = giantPath.progress(arrived);
    const turn = smooth(span(t, [2.41, 3.4]));
    Object.assign(giant.travel, {
      weight: 1, x: fromPath.position[0], z: fromPath.position[2], yaw: fromPath.yaw * (1 - turn),
      walk: hold(t, [S.arrive[0], 2.72], .37), carry: 1 - placed, seat: seated, drowse: sleepy + nodding,
    });
    giant.object.position.y = -.89 * seated;
    giant.update(dt);
    const peek = smooth(span(t, [1.0, 3.37]));
    Object.assign(jack.travel, { weight: 1, x: -2.77 - .80 * peek, z: jackHome.z + .28 * (1 - peek),
      yaw: jackHome.yaw - .48 * (1 - peek), gaze: -.91 * peek });
    jack.update(dt);

    giant.palm.getWorldPosition(treasures.hen.position).lerp(henRest, placed);
    giant.hand.getWorldPosition(treasures.harp.position).lerp(harpRest, placed);
    treasures.hen.rotation.y = .36 + .4 * (1 - placed);
    treasures.harp.rotation.z = -.16 * (1 - placed);
    const eggDrop = smooth(span(t, [S.egg, S.egg + .48]));
    treasures.egg.visible = t >= S.egg;
    treasures.egg.position.copy(eggRest);
    treasures.egg.position.x += .34 * (1 - eggDrop);
    treasures.egg.position.y += .26 * Math.sin(Math.PI * eggDrop);
    if (clock.active && clock.passed(S.egg)) {
      sparkles.emit(eggRest, { amount: 12, size: .079, tint: 0xffe199 });
      sound('goldEgg');
    }
    if (clock.active && clock.passed(S.harp)) sound('goldHarp');
    if (clock.active && clock.passed(11.15)) sound('giantSnore');
    const replayTime = reprise.update(dt);
    const orchestra = Math.max(hold(t, [S.harp, 11.05], .61), replayTime < 0 ? 0 : hold(replayTime, [0, 3.88], .42));
    treasures.update(dt, time, orchestra, span(t, S.lay));
    kettleTap.update(dt);
    gags.update(dt, clock.settled);
    sparkles.update(dt);
  }

  function reset() {
    time = 0;
    clock.reset();
    reprise.reset();
    nod.reset();
    storyHarp.reset();
    giant.reset();
    jack.reset();
    kettleTap.reset();
    gags.reset();
    treasures.props.forEach(target => target.reset());
    sparkles.clear();
    update(0);
  }

  reset();
  mergeRigidParts(THREE, scene);
  const [hen, egg] = treasures.props;
  return template.complete({
    tapTargets: [jack, { ...giant, onTap() {
      if (!clock.settled) { giant.onTap(); return; }
      nod.start();
      sound('giantSnore');
    } }, hen, egg, { ...harpTap, onTap: storyHarp.onTap, cinematic: storyHarp.cinematic }, kettleTap, ...gags.props].map(toTapTarget),
    update, reset, music,
  });
}
