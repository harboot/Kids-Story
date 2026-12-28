import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, createHitBox, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { cloudStoryAt, createCloudFilm } from './above-clouds-watch.js';
import { createPerson } from './characters.js';
import { BRIDGE_HEIGHT, CLOUD_GATE_Z, createCloudCastle, SKY_VINE } from './cloud-castle.js';
import { createCloudGags } from './cloud-gags.js';
import { reactiveProp } from './farm-activities.js';
import { metadata } from './metadata.js';
import { createSkyVine } from './sky-vine.js';

const home = { x: -.25, z: .46, yaw: Math.PI };
const climbBase = { x: -1.93, z: 2.75, yaw: -1.79 };
const bridgePath = createPathMover([[-1.93, BRIDGE_HEIGHT, 2.75], [-.78, BRIDGE_HEIGHT, 2.12], [home.x, BRIDGE_HEIGHT, home.z]]);
export const CLOUD_POSE = { position: [5.6, 9.5, 14.25], target: [0, 6.23, -3.0] };
export const CLOUD_STEPS = { climb: [.5, 5.05], brush: [5.25, 6.5], reveal: 6.42, walk: [7.15, 10.5], settle: 13 };
const S = CLOUD_STEPS;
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
  const vine = createSkyVine(THREE, scene, kit, sound);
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
    cloud, cloudTap, leafTap: vine.leafTap,
    update(dt, time) {
      puffs.update(dt);
      vine.update(time);
    },
    reset() { puffs.clear(); },
  };
}

export function createAboveCloudsScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes[3], ...CLOUD_POSE, renderScene: scene });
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
  // The story, played by the film (above-clouds-watch.js); at rest he is on the bridge.
  let time = 0, filmAt = 0, storyAt = 0, was = 0;

  function update(dt) {
    time += dt;
    was = storyAt;
    if (film.playing) storyAt = cloudStoryAt(filmAt);
    const t = film.playing ? storyAt : clock.update(dt);
    const before = was, passed = film.playing ? step => before < step && t >= step : clock.passed;
    const settled = !film.playing && clock.settled;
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
      weight: 1, x: settled ? home.x : step.position[0], z: settled ? home.z : step.position[2],
      yaw: settled ? home.yaw : yaw, climb: activeClimb,
      toss: clock.active ? hold(t, [5.2, 6.16], .38) : 0,
      walk: clock.active ? hold(t, [S.walk[0], 10.07], .43) : 0,
      gaze: clock.active ? -.62 * sweep : examining < 0 ? -.58 : -1.55 * hold(examining, [0, 2.15], .65),
    });
    jack.object.position.y = .29 + (BRIDGE_HEIGHT - .29) * climbProgress;
    jack.update(dt);
    climb.cloud.position.set(-.7 + 2.55 * sweep, 4.46 + .28 * sweep + .07 * Math.sin(time * 1.1), 2.15 - .3 * sweep);
    if (clock.active && passed(1.16)) sound('skyLeaf');
    if (clock.active && passed(5.79)) sound('skyPuff');
    if (clock.active && passed(S.reveal)) sound('skyReveal');
    for (const prop of props) prop.update(dt);
    climb.update(dt, time);
    animateCastle(time);
    gags.update(dt, settled);
  }
  function rewind() {
    time = 0; filmAt = storyAt = was = 0;
    clock.reset();
    look.reset();
    sceneTap.reset();
    climb.reset();
    gags.reset();
    jack.reset();
    for (const prop of props) prop.reset();
  }

  const film = createCloudFilm({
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
    tapTargets: [{ ...jack, onTap: sceneTap.onTap, cinematic: () => (film.playing ? null : sceneTap.cinematic()) }, ...props, ...gags.props].map(toTapTarget),
    update, reset, music: MUSIC.aboveClouds,
  }), { watch: film });
}
