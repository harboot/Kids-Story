import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createWalkCycle } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createValleyCharacter } from './characters.js';
import { createRiceParcel } from './lunch-props.js';
import { metadata } from './metadata.js';
import { terraceGround } from './rice-terraces.js';
import { createFieldLife } from './field-life.js';
import { createValley, hillHeight, valley } from './valley.js';

const [treeX, treeZ] = valley.restTree;
const stoneX = treeX - .69, stoneZ = treeZ + .19;
const father = [-4.25, 0, 4.86], meet = [-3.09, 0, 4.68];
const toFather = createPathMover([[-2.55, 0, 2.6], [-2.6, 0, 3.9], meet]);
// Scene 6: Samosir hands the parcel to Toba in the rice terraces. Toba opens it and sees
// one grain of rice. Angry, he points and shouts "You child of a fish!" (held for ±3 s),
// and Samosir startles, then hangs his head. He runs home in the next scene.
export const BROKEN_STEPS = Object.freeze({
  walk: [0, 1.9], offer: [1.8, 3.0], open: [3.0, 3.9], look: [3.9, 5.0], shout: [5.0, 8.2], sad: [7.8, 10.3], settle: 10.8,
});
const S = BROKEN_STEPS;
const TOBA_YAW = .95, CHILD_YAW = -.95;
export const BROKEN_POSE = {
  position: [-3.67, 1.65, 8.4], target: [-3.67, 1.0, 4.77],
  framing: { verticalFov: 55, maxDistanceScale: 1 }, rotateInPlace: true, lookUpLimit: 70,
};
export const BROKEN_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-3.0, .95, 4.3], angle: .5, distance: 4.2, height: .8 },
    { t: 2.4, look: [-3.67, 1.0, 4.77], angle: .05, distance: 3.6, height: .55 },
    // A close look down at the single grain in Toba's hands.
    { t: 4.2, look: [-4.0, .95, 4.85], angle: .9, distance: 1.9, height: .55 },
    // Toba's angry face for the shout, then both of them: Samosir's startle and his sad face.
    { t: 5.6, look: [-4.15, 1.3, 4.85], angle: .95, distance: 2.6, height: .3 },
    { t: 7.2, look: [-3.67, 1.05, 4.77], angle: .05, distance: 3.2, height: .4 },
    { t: 9.0, look: [-3.0, 1.0, 4.68], angle: -.6, distance: 2.5, height: .45 },
  ],
});
// The parcel's story tap: a close look at the single grain in Toba's hands.
export const GRAIN_CINEMATIC = Object.freeze({
  duration: 4.4, fromPose: true, absolute: true,
  keys: [
    { t: 1.3, look: [-4.0, .95, 4.85], angle: .9, distance: 1.9, height: .55 },
    { t: 3, look: [-4.0, .95, 4.85], angle: .7, distance: 2.0, height: .6 },
  ],
});

export function brokenGround(x, z) {
  const distanceFromTrunk = Math.hypot(x - treeX, z - treeZ);
  return Math.max(hillHeight(x, z), terraceGround(x, z), distanceFromTrunk < 1.6 ? 4.62 : 0);
}

function createFieldProps(THREE, scene, kit) {
  const { mesh, matte, box, round, facet } = kit;
  const soil = matte(0xa68d59), rock = matte(0x999687);
  const restingStone = addGroup(THREE, scene, 'Stone under the tree', stoneX, 0, stoneZ);
  mesh(round, rock, 0, .17, 0, .49, .23, .42, restingStone);
  mesh(facet, matte(0x859551), .24, .29, .08, .23, .06, .19, restingStone);
  for (let i = 0; i < 9; i++) {
    const z = .40 + i * .55;
    mesh(box, soil, -2.65 - .16 * Math.sin(i * .7), .025, z, .81, .058, .78);
    if (i % 3 !== 1) mesh(facet, rock, -2.26, .045, z, .13, .085, .12);
  }
  for (let i = 0; i < 5; i++) {
    mesh(facet, matte(i % 2 ? 0x719447 : 0x8bab54), -1.48 + i * .23, .23, treeZ + .34 + i * .14, .15, .29, .16);
  }
  const hoe = addGroup(THREE, scene, 'Field hoe', father[0] - .57, 0, father[2] - .19);
  hoe.rotation.z = -.19;
  mesh(box, matte(0x866244), 0, .72, 0, .065, 1.39, .065, hoe);
  mesh(box, matte(0x646f69), 0, .105, .095, .255, .047, .245, hoe).rotation.x = -.36;
  const basket = addGroup(THREE, scene, 'Harvest basket', father[0] - 1.02, 0, father[2] + .07);
  mesh(new THREE.CylinderGeometry(.31, .23, .41, 12), matte(0xa87545), 0, .206, 0, 1, 1, 1, basket);
  mesh(new THREE.TorusGeometry(.302, .026, 5, 14), matte(0xd8b075), 0, .411, 0, 1, 1, 1, basket).rotation.x = Math.PI / 2;
  for (let i = 0; i < 9; i++) {
    mesh(box, matte(0xd6bc70), -.23 + i * .052, .4, 0, .038, .038, .57, basket).rotation.y = .13 * i - .51;
  }
}

export function createBrokenPromiseScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const sound = createStorySound(audio);
  const { sun } = createValley(THREE, scene, kit, { detailedFields: true, lowerRiver: true, fieldLandscape: true });
  sun.color.setHex(0xffdaa7);
  const fieldLife = createFieldLife(THREE, scene, kit, sound, reducedMotion);
  createFieldProps(THREE, scene, kit);
  const start = toFather.progress(0);
  const samosir = createValleyCharacter(THREE, scene, kit, { id: 'samosir', x: start.position[0], z: start.position[2], yaw: start.yaw, animateFace: true });
  const toba = createValleyCharacter(THREE, scene, kit, { id: 'toba', x: father[0], z: father[2], yaw: TOBA_YAW, animateFace: true });
  const parcel = createRiceParcel(THREE, scene, kit);
  parcel.portion(0);
  const childHands = new THREE.Vector3(), fatherHands = new THREE.Vector3();
  const clock = createStoryClock({ settle: S.settle, reducedMotion });
  const look = createActionClock(GRAIN_CINEMATIC.duration), flap = createActionClock(2);
  const childWave = createActionClock(2.2), fatherWave = createActionClock(2.2);
  const gait = createWalkCycle({ rate: 8 });
  const storyTap = createStoryTap({
    plan: GRAIN_CINEMATIC,
    ready: () => clock.settled && !look.active,
    playing: () => look.active,
    start() { look.start(); sound('wrap'); },
    react() { if (clock.settled && !look.active) { flap.start(); sound('wrap'); } },
  });
  let heading = start.yaw, idle = 0;

  function update(dt) {
    idle += dt;
    fieldLife.update(dt);
    const time = clock.update(dt);
    const lookTime = look.update(dt), flapTime = flap.update(dt);
    if (!reducedMotion()) {
      if (clock.passed(S.open[0])) sound('wrap');
      if (clock.passed(S.shout[0] + .1)) sound('outburst');
    }
    const going = smooth(span(time, S.walk));
    const place = toFather.progress(going);
    samosir.object.position.set(...place.position);
    samosir.object.position.x += .25 * smooth(span(time, [S.sad[0], S.sad[0] + 1]));
    heading = clock.settled ? CHILD_YAW : turnToward(heading, going < .85 ? place.yaw : CHILD_YAW, dt, 4);
    samosir.object.rotation.y = heading;
    const walk = hold(time, [S.walk[0], S.walk[1] - .2], .3) + .4 * hold(time, [S.sad[0], S.sad[0] + 1], .4);
    const handed = smooth(span(time, S.offer));
    const shout = hold(time, S.shout, .5);
    const startled = hold(time, [S.shout[0], S.shout[0] + 1.6], .4);
    const sad = smooth(span(time, [S.shout[0] + 1.6, S.sad[0] + .6]));
    samosir.pose(idle, {
      dt, walk, stride: gait.update(dt, walk), carry: .88 * (1 - handed) + .3 * hold(time, S.offer, .4),
      surprise: .8 * startled + .3 * pulse(flapTime, 2), sad: .8 * sad, wave: .5 * pulse(childWave.update(dt), 2.2),
      expression: time >= S.shout[0] + 1.6 ? 'sad' : time >= S.shout[0] ? 'surprised' : undefined,
    });
    const seeing = hold(time, [S.look[0], 99], .5);
    const peering = lookTime < 0 ? 0 : hold(lookTime, [.3, 3.8], .6);
    toba.pose(idle, {
      dt, pack: .55 * Math.max(handed * (1 - .7 * shout), peering), point: shout, sad: .3 * seeing * (1 - shout) + .3 * smooth(span(time, [S.shout[1], S.shout[1] + 1])),
      surprise: .5 * hold(time, S.look, .35) + .4 * peering, wave: pulse(fatherWave.update(dt), 2.2),
      expression: shout > .3 ? 'angry' : time >= S.look[0] ? 'sad' : undefined, talking: shout > .5,
    });

    samosir.object.updateMatrixWorld(true);
    toba.object.updateMatrixWorld(true);
    samosir.object.localToWorld(childHands.set(.015, .72, .32));
    toba.object.localToWorld(fatherHands.set(0, .92, .36));
    parcel.object.position.copy(childHands).lerp(fatherHands, handed);
    parcel.object.rotation.y = heading + (TOBA_YAW + Math.PI - heading) * handed;
    const opened = smooth(span(time, S.open)) * (1 - .6 * shout) ;
    parcel.fold(1 - Math.max(opened, peering, .6 * pulse(flapTime, 2)));
  }

  function reset() {
    idle = 0;
    heading = start.yaw;
    fieldLife.reset();
    for (const action of [clock, look, flap, childWave, fatherWave, gait, storyTap]) action.reset();
    samosir.resetFace();
    toba.resetFace();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'broken-promise'), ...BROKEN_POSE, renderScene: scene, intro: BROKEN_INTRO }).complete({
    music: MUSIC.brokenPromise, update, reset,
    tapTargets: [
      { id: 'field-parcel', object: parcel.object, hit: createHitBox(THREE, parcel.object, { radius: .36, y: .13 }), ...storyTap },
      ...fieldLife.targets,
      { ...samosir, onTap() { if (!childWave.active) { childWave.start(); sound('greet'); } } },
      { ...toba, onTap() { if (!fatherWave.active) { fatherWave.start(); sound('greet'); } } },
    ].map(toTapTarget),
  });
}

const pulse = (time, duration) => time < 0 ? 0 : Math.sin(Math.PI * time / duration) ** 2;
