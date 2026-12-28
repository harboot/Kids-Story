import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, createHitBox, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createSingingFilm, singingStoryAt } from './singing-harp-watch.js';
import { createPerson } from './characters.js';
import { reactiveProp } from './farm-activities.js';
import { createKitchenSet, KITCHEN_LAYOUT } from './giant-kitchen-set.js';
import { KITCHEN_JACK_HOME, KITCHEN_POSE, kitchenGround } from './giant-kitchen-scene.js';
import { createKitchenTreasures } from './kitchen-treasures.js';
import { createSingingGags } from './escape-gags.js';
import { metadata } from './metadata.js';

const L = KITCHEN_LAYOUT;
const catchSpot = [1.01, .66, .71];
const exitSpot = { x: 3.29, z: 1.74, yaw: 2.03 };
const approach = createPathMover([[KITCHEN_JACK_HOME.x, 0, KITCHEN_JACK_HOME.z], [-5.45, 0, 3.65], [-2.77, 0, 3.65], [.5, 0, 1.53], catchSpot]);
const retreat = createPathMover([catchSpot, [1.75, 0, 1.42], [exitSpot.x, 0, exitSpot.z]]);
export const SINGING_POSE = KITCHEN_POSE;
export const SINGING_STEPS = {
  run: [1.21, 4.14], fall: [4.03, 5.36], catch: 5.36,
  bump: 6.62, song: [6.66, 11.02], wake: [8.43, 10.31], retreat: [9.48, 12.15], settle: 13.5,
};
const S = SINGING_STEPS;

export const SINGING_LOOK = {
  duration: 6.3, absolute: true, fromPose: true,
  keys: [
    { t: 2.3, look: [1.48, 3, -.18], angle: .29, distance: 5.16, height: .26 },
    { t: 4.08, look: [.54, 3.26, -2.27], angle: .29, distance: 7.51, height: .45 },
  ],
};

export function singingGround(x, z) {
  if (Math.abs(x - catchSpot[0]) < .55 && Math.abs(z - catchSpot[2]) < .43) return catchSpot[1];
  return kitchenGround(x, z);
}

export function createEscapeDoor(THREE, scene, kit, sound, { x = 9.21, y = 0, z = -1.75, yaw = -Math.PI / 2 } = {}) {
  const root = addGroup(THREE, scene, 'Kitchen escape door', x, y, z, yaw);
  const wood = kit.matte(0x745343), light = kit.matte(0xa17a55), iron = kit.matte(0x5d5e68);
  const arch = new THREE.Shape().moveTo(-.97, 0).lineTo(.97, 0).lineTo(.97, 2.47)
    .quadraticCurveTo(.97, 3.38, 0, 3.43).quadraticCurveTo(-.97, 3.38, -.97, 2.47).closePath();
  const door = new THREE.ShapeGeometry(arch, 10);
  kit.mesh(door, iron, 0, 0, 0, 1.19, 1.05, 1, root);
  kit.mesh(door, wood, 0, .02, .021, 1, 1, 1, root);
  for (let i = -2; i <= 2; i++) kit.mesh(kit.box, i % 2 ? light : wood, i * .374, 1.18, .031, .353, 2.32, .056, root);
  for (const y of [.49, 2.03]) kit.mesh(kit.box, iron, 0, y, .07, 1.91, .092, .043, root);
  const latch = addGroup(THREE, root, 'Kitchen door latch', .6, 1.36, .102);
  kit.mesh(kit.box, iron, -.14, 0, 0, .35, .091, .104, latch);
  return reactiveProp('escape-door', root, createHitBox(THREE, root, { radius: .88, y: 1.46 }),
    () => sound('kitchenLatch'), (weight, t) => { latch.rotation.z = .3 * weight * Math.sin(t * 11); },
    () => { latch.rotation.z = 0; });
}

export function createSingingHarpScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes[5], ...SINGING_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: 0xe4cbb5, fog: [24, 62], fogColor: 0xe9d4c4,
    hemisphere: [0xffe9cb, 0xa794a0, 1.73],
    sun: { color: 0xffdeb7, intensity: 1.95, position: [-6, 10, 7] },
  });
  const sound = createStorySound(audio);
  createKitchenSet(THREE, scene, kit);
  const treasures = createKitchenTreasures(THREE, scene, kit, sound, L);
  const jack = createPerson({ THREE, scene, kit, sound }, 'jack', exitSpot);
  const giant = createPerson({ THREE, scene, kit, sound }, 'giant', { ...L.chair, yaw: 0 });
  giant.object.scale.setScalar(2.65);
  const [, eggTap, harpTap] = treasures.props;
  const door = createEscapeDoor(THREE, scene, kit, sound);
  const stool = addGroup(THREE, scene, 'Jack’s kitchen step', catchSpot[0], 0, catchSpot[2]);
  kit.mesh(kit.box, kit.matte(0x9e7355), 0, .604, 0, .92, .112, .71, stool);
  for (const x of [-.35, .35]) for (const z of [-.27, .27]) {
    kit.mesh(kit.box, kit.matte(0x785746), x, .29, z, .126, .58, .12, stool);
  }
  const gags = createSingingGags({ THREE, scene, kit, sound });
  const clock = createStoryClock({ settle: S.settle, reducedMotion });
  const reprise = createActionClock(4.15);
  const stir = createActionClock(2.5);
  const storyHarp = createStoryTap({ plan: SINGING_LOOK, ready: () => clock.settled && !reprise.active,
    playing: () => reprise.active, react: harpTap.onTap, start() { reprise.start(); sound('harpAlarm'); } });
  const palm = new THREE.Vector3(), grip = new THREE.Vector3();
  const henStart = new THREE.Vector3(L.hen.x, L.hen.y, L.hen.z);
  const edge = new THREE.Vector3(.93, L.hen.y, .13);
  const walkYaw = Math.atan2(edge.x - henStart.x, edge.z - henStart.z);
  // The story, played by the film (singing-harp-watch.js); at rest he is at the door.
  let time = 0, filmAt = 0, storyAt = 0, was = 0;

  function update(dt) {
    time += dt;
    was = storyAt;
    if (film.playing) storyAt = singingStoryAt(filmAt);
    const t = film.playing ? storyAt : clock.update(dt);
    const before = was, passed = film.playing ? step => before < step && t >= step : clock.passed;
    const settled = !film.playing && clock.settled;
    const dash = smooth(span(t, S.run)), leave = smooth(span(t, S.retreat));
    const arriving = approach.progress(dash), backing = retreat.progress(leave);
    const path = t < S.retreat[0] ? arriving : backing;
    const catching = smooth(span(t, [4.63, S.catch]));
    const nudge = hold(t, [6.08, 6.78], .46);
    const facing = t < S.retreat[0]
      ? 2.84 + (1.76 - 2.84) * hold(t, [1.36, 2.5], .64)
      : 2.84 + (exitSpot.yaw - 2.84) * smooth(span(t, [9.48, 11.24]));
    Object.assign(jack.travel, {
      weight: 1, x: path.position[0] + .18 * nudge, z: path.position[2] - .1 * nudge,
      yaw: facing, carry: catching, nudgeHarp: nudge,
      walk: hold(t, [S.run[0], 3.73], .39) + hold(t, [S.retreat[0], 11.76], .40),
    });
    jack.object.position.y = path.position[1];
    jack.update(dt);
    const alarm = reprise.update(dt);
    const awake = Math.max(smooth(span(t, S.wake)), alarm < 0 ? 0 : hold(alarm, [.4, 3.5], .47));
    const tapped = stir.update(dt);
    const startled = Math.max(hold(t, [S.wake[0], 8.94], .29), hold(alarm, [.4, .89], .29), hold(tapped, [0, .52], .29));
    const searching = Math.max(hold(t, [8.85, 11.62], .47), hold(alarm, [.78, 3.15], .45), hold(tapped, [.36, 1.87], .43));
    Object.assign(giant.travel, { weight: 1, ...L.chair, yaw: 0, seat: 1,
      drowse: 1 - .12 * awake - .45 * startled, oneEye: Math.max(awake, startled, searching), startled, searching });
    giant.object.position.y = -.89 + .09 * startled;
    giant.update(dt);

    jack.palm.getWorldPosition(palm).lerp(jack.hand.getWorldPosition(grip), .5);
    palm.y += .08;
    const slipping = smooth(span(t, S.fall));
    // She walks to the edge, slips off, and is hugged against his chest, not on his head.
    const along = smooth(span(t, [1.43, S.fall[0]])), walking = hold(t, [1.43, S.fall[0] - .25], .25);
    const stride = along * 26;
    palm.y -= .4;
    palm.x += .1 * Math.sin(facing); palm.z += .1 * Math.cos(facing);
    treasures.hen.position.copy(henStart).lerp(edge, along).lerp(palm, slipping);
    treasures.hen.position.y += .12 * Math.sin(Math.PI * slipping) + .04 * Math.abs(Math.sin(stride)) * walking;
    const headed = .36 + (walkYaw - .36) * smooth(span(t, [1.05, 1.6]));
    treasures.hen.rotation.y = headed + (facing - headed) * slipping;
    treasures.hen.scale.setScalar(1 - .45 * slipping);
    treasures.step(stride, walking);
    const slide = smooth(span(t, [2.83, 4.09]));
    treasures.harp.position.set(L.harp.x - .17 * slide, L.harp.y, L.harp.z + .65 * slide);
    treasures.harp.rotation.z = .18 * nudge;
    treasures.egg.visible = true;
    if (clock.active && passed(2.7)) sound('goldHen');
    if (clock.active && passed(S.catch)) sound('henCatch');
    if (clock.active && passed(S.bump)) sound('harpAlarm');
    if (clock.active && passed(S.wake[0])) sound('giantStir');
    const music = Math.max(hold(t, S.song, .45), alarm < 0 ? 0 : hold(alarm, [0, 3.63], .36));
    treasures.update(dt, time, music, -1);
    door.update(dt);
    gags.update(dt, settled);
  }

  function rewind() {
    time = filmAt = storyAt = was = 0;
    clock.reset();
    gags.reset();
    reprise.reset();
    stir.reset();
    storyHarp.reset();
    jack.reset();
    giant.reset();
    door.reset();
    treasures.props.forEach(target => target.reset());
  }

  const film = createSingingFilm({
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
    tapTargets: [jack, { ...giant, onTap() { stir.start(); sound('giantStir'); } }, treasures.props[0], eggTap,
      { ...harpTap, onTap: storyHarp.onTap, cinematic: () => (film.playing ? null : storyHarp.cinematic()) }, door, ...gags.props].map(toTapTarget),
    update, reset, music: MUSIC.singingHarp,
  }), { watch: film });
}
