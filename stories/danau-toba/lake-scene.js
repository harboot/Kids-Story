import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createWalkCycle } from '../../core/story-travel.js';
import { createStorySound, music } from './audio.js';
import { addFieldHat, createValleyCharacter } from './characters.js';
import { createLakeWeather } from './lake-weather.js';
import { metadata } from './metadata.js';
import { createValley, hillHeight, riverCenter, valley, valleyGround } from './valley.js';

const [hx, hz] = valley.hill, [houseX, houseZ] = valley.houses[0];
const bridgeZ = -3.59, bridgeX = riverCenter(bridgeZ);
const safeX = hx - 1.14, safeZ = hz + .69, safeY = hillHeight(safeX, safeZ);
const houseFrontZ = houseZ + 3.65;
const settle = 13.86;
const toMother = createPathMover([[-2.96, 0, .88], [-3.89, 0, -1.57], [-4.65, 0, houseFrontZ + .28]]);
const toSummit = createPathMover([
  [-4.65, 0, houseFrontZ + .28], [-1.55, 0, -3.47], [bridgeX - 1.88, .205, bridgeZ],
  [bridgeX + 1.98, .205, bridgeZ], [6.2, 0, -5.29], [8.45, 0, -7.92], [10.82, 0, -10.8], [safeX, 0, safeZ],
]);
const motherPath = createPathMover([[houseX + .24, 0, houseFrontZ], [houseX - 2.8, 0, -5.3], [-13.3, 0, -5.3]]);

export const LAKE_POSE = { position: [17.76, 10.86, -7.97], target: [safeX, safeY + .72, safeZ - .39] };
export const LAKE_INTRO = {
  duration: settle, absolute: true,
  keys: [
    { t: 0, look: [-5.13, 1.24, -2.69], angle: .56, distance: 5.72, height: 1.77 },
    { t: 2.42, look: [-5.25, 1.08, -3.20], angle: .38, distance: 4.62, height: 1.50 },
    { t: 4.78, look: [1.29, 1.03, -3.60], angle: .18, distance: 4.53, height: 2.38 },
    { t: 6.59, look: [7.5, 2.25, -6.93], angle: -.15, distance: 5.92, height: 3.03 },
    { t: 8.51, look: [safeX, safeY + .71, safeZ], angle: -.26, distance: 6.43, height: 2.06 },
    { t: 10.80, look: [safeX - .63, safeY + .52, safeZ - .63], angle: .18, distance: 7.42, height: 2.70 },
  ],
};
export const ISLAND_VIEW = {
  duration: 6, fromPose: true, absolute: true,
  keys: [
    { t: 1.65, look: [safeX - .62, safeY + .54, safeZ - .50], angle: .27, distance: 7.11, height: 2.35 },
    { t: 3.92, look: [safeX - .91, safeY + .46, safeZ - .84], angle: -.22, distance: 7.28, height: 2.37 },
  ],
};

export function lakeGround(x, z) {
  return Math.max(valleyGround(x, z), bridgeDeck(x, z));
}

function bridgeDeck(x, z) {
  if (Math.abs(z - bridgeZ) > .63) return 0;
  return .205 * Math.max(0, Math.min(1, (2.55 - Math.abs(x - bridgeX)) / .59));
}

function buildBridge(THREE, scene, { mesh, box, matte }) {
  const bridge = addGroup(THREE, scene, 'Bamboo crossing', bridgeX, 0, bridgeZ);
  const timber = matte(0x8e7551), planks = [0xb89565, 0xa88457].map(matte);
  for (const z of [-.46, .46]) {
    mesh(box, timber, 0, .094, z, 4.41, .13, .11, bridge);
    for (const x of [-1.71, 1.71]) mesh(box, timber, x, .01, z, .16, .38, .16, bridge);
  }
  for (let i = -9; i <= 9; i++) {
    mesh(box, planks[Math.abs(i) % 2], i * .24, .15 - Math.max(0, Math.abs(i) - 7) * .039, 0, .218, .106, 1.15, bridge);
  }
}

function buildSummit(THREE, scene, kit) {
  const { mesh, box, round, facet, matte } = kit;
  const px = safeX + .46, pz = safeZ + 1.0;
  const puddle = addGroup(THREE, scene, 'Summit puddle', px, hillHeight(px, pz) + .026, pz);
  mesh(new THREE.CylinderGeometry(.43, .41, .023, 14), matte(0x77acad), 0, 0, 0, 1, 1, .76, puddle);
  const rings = Array.from({ length: 3 }, () => {
    const ring = mesh(new THREE.RingGeometry(.925, 1, 24).rotateX(-Math.PI / 2), matte(0xc7e1cf), 0, .016, 0, 1, 1, .76, puddle);
    ring.name = 'Puddle ripple';
    return ring;
  });
  const leaves = addGroup(THREE, scene, 'Wet leaves', safeX - 1.15, safeY + .42, safeZ - .28);
  mesh(box, matte(0x74694a), .055, -.18, 0, .042, .51, .048, leaves).rotation.z = -.25;
  for (let i = 0; i < 5; i++) {
    const side = i % 2 ? -1 : 1;
    mesh(round, matte(i % 2 ? 0x678d45 : 0x83a951), side * .24, .038 + (i % 3) * .092, -.14 + i * .076,
      .27, .048, .089, leaves).rotation.z = side * .29;
  }
  const drops = Array.from({ length: 6 }, () => {
    const drop = mesh(round, matte(0xb6dbd1), 0, 0, 0, .027, .046, .026);
    drop.name = 'Leaf water drop';
    return drop;
  });
  const bird = addGroup(THREE, scene, 'Summit bird', leaves.position.x + .01, leaves.position.y - .10, leaves.position.z);
  mesh(round, matte(0x7a8e46), 0, 0, 0, .104, .087, .142, bird);
  mesh(round, matte(0xe0b660), 0, .067, .105, .075, .072, .081, bird);
  mesh(facet, matte(0xcd8c42), 0, .071, .171, .041, .031, .058, bird);
  const wings = [-1, 1].map(side => {
    const wing = addGroup(THREE, bird, 'Summit bird wing', side * .079, .014, -.015);
    mesh(round, matte(0x5e7443), side * .082, 0, 0, .12, .032, .081, wing);
    return wing;
  });
  for (let i = 0; i < 23; i++) {
    const angle = i * 2.4, radius = 1.5 + i % 5 * .46;
    const x = hx + Math.cos(angle) * radius, z = hz + Math.sin(angle) * radius * .88, y = hillHeight(x, z);
    if (Math.hypot(x - safeX, z - safeZ) < .64 || Math.hypot(x - px, z - pz) < .58) continue;
    mesh(facet, matte(i % 2 ? 0x809e4b : 0x698e45), x, y + .12, z, .14, .22, .13);
    if (i % 4 === 0) mesh(round, matte(i % 3 ? 0xe6bb68 : 0xe2d5a7), x, y + .28, z, .077, .052, .073);
  }
  return {
    puddle, leaves,
    update(wet, puddleTime, leafTime, phase) {
      puddle.visible = wet;
      rings.forEach((ring, i) => {
        const step = span(puddleTime - i * .19, [0, 1.43]);
        ring.visible = step >= 0 && step <= 1;
        const radius = .035 + .35 * smooth(step);
        ring.scale.set(radius, 1, radius * .76);
      });
      leaves.rotation.z = .28 * hold(leafTime, [0, .71], .39) + .032 * Math.sin(phase * 1.4);
      drops.forEach((drop, i) => {
        const step = span(leafTime - .15 - i * .092, [0, .59]);
        drop.visible = step >= 0 && step <= 1;
        drop.position.set(leaves.position.x + (i - 2.5) * .092, leaves.position.y + .19 - .55 * smooth(step),
          leaves.position.z + (i % 3 - 1) * .11);
      });
      const lift = hold(leafTime, [.40, 1.32], .48);
      bird.visible = wet && leafTime >= .34;
      bird.position.set(leaves.position.x + 1.31 * lift, leaves.position.y - .03 + .97 * lift, leaves.position.z - .68 * lift);
      bird.rotation.y = 1.27 + 1.77 * smooth(span(leafTime, [1.09, 1.66]));
      wings.forEach((wing, i) => { wing.rotation.z = (i ? 1 : -1) * .25 * lift * Math.sin(leafTime * 25); });
    },
  };
}

export function createLakeScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const sound = createStorySound(audio);
  const lights = createValley(THREE, scene, kit);
  buildBridge(THREE, scene, kit);
  const weather = createLakeWeather(THREE, scene, kit, lights);
  const summit = buildSummit(THREE, scene, kit);
  const mother = createValleyCharacter(THREE, scene, kit, {
    id: 'woman', x: houseX + .24, z: houseFrontZ, yaw: .62, animateFace: true,
  });
  const samosir = createValleyCharacter(THREE, scene, kit, { id: 'samosir', x: -2.96, z: .88, yaw: -2.68, animateFace: true });
  addFieldHat(THREE, samosir.head, kit);
  const clock = createStoryClock({ settle, reducedMotion });
  const ripple = createActionClock(2.08), bird = createActionClock(2.28), island = createActionClock(ISLAND_VIEW.duration);
  const wave = createActionClock(2.18), gait = createWalkCycle({ rate: 8.4 }), motherGait = createWalkCycle({ rate: 8.2 });
  let heading = -2.68, motherHeading = .62;
  const puddleTap = createStoryTap({
    plan: ISLAND_VIEW,
    ready: () => clock.settled && !island.active,
    playing: () => island.active,
    start() { island.start(); ripple.start(); sound('puddle'); },
    react() { if (clock.settled && !ripple.active) { ripple.start(); sound('puddle'); } },
  });

  function update(dt) {
    const time = clock.update(dt);
    const storyTime = Math.min(time, settle);
    if (!reducedMotion()) {
      if (clock.passed(2.12)) sound('warning');
      if (clock.passed(4.75)) sound('storm');
      if (clock.passed(7.78)) sound('flood');
      if (clock.passed(11.73)) sound('clearSky');
    }

    const run = hold(storyTime, [3.23, 8.29], .46);
    const towardHill = storyTime >= 3.23;
    const place = towardHill ? toSummit.progress(smooth(span(storyTime, [3.23, 8.76])))
      : toMother.progress(smooth(span(storyTime, [0, 1.77])));
    const childWalk = run + hold(storyTime, [0, 1.43], .31);
    const lookAtMother = hold(storyTime, [1.68, 2.75], .44);
    const desired = storyTime > 8.42 ? -.39 : lookAtMother > .4 ? -1.92 : place.yaw;
    heading = clock.settled && reducedMotion() ? -.39 : turnToward(heading, desired, dt, 4.3);
    const [x, , z] = place.position;
    samosir.object.position.set(x, Math.max(hillHeight(x, z), bridgeDeck(x, z)), z);
    samosir.object.rotation.y = heading;
    samosir.pose(time, { dt, walk: childWalk, stride: gait.update(dt, childWalk, 5.4 * run),
      sad: .75 * (1 - smooth(span(storyTime, [3.1, 4]))), promise: .32 * lookAtMother,
      surprise: .56 * hold(storyTime, [9.14, 10.65], .65),
      expression: storyTime < 3.3 ? 'sad' : storyTime < 11.75 ? undefined : 'smile',
      wave: pulse(wave.update(dt)) });

    const motherWalk = hold(storyTime, [3.93, 6.91], .47);
    const retreat = motherPath.progress(smooth(span(storyTime, [3.93, 7.39])));
    mother.object.position.set(...retreat.position);
    motherHeading = turnToward(motherHeading, motherWalk > .12 ? retreat.yaw : .74, dt);
    mother.object.rotation.y = motherHeading;
    mother.object.visible = storyTime < 7.43;
    mother.pose(time, { dt, walk: motherWalk, stride: motherGait.update(dt, motherWalk),
      sad: .57, expression: 'sad', talking: storyTime >= 2.13 && storyTime < 3.06,
      point: .92 * hold(storyTime, [2.04, 3.20], .39) });

    island.update(dt);
    weather.update(storyTime, time, reducedMotion());
    const puddleTime = ripple.update(dt), leafTime = bird.update(dt);
    summit.update(storyTime > 10.72, puddleTime, leafTime, reducedMotion() ? 0 : time);
  }

  function reset() {
    for (const action of [clock, ripple, bird, island, wave, gait, motherGait, puddleTap]) action.reset();
    heading = -2.68;
    motherHeading = .62;
    samosir.resetFace();
    mother.resetFace();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return createStoryScene({ ...metadata.scenes[3], ...LAKE_POSE, intro: LAKE_INTRO, renderScene: scene }).complete({
    music, update, reset,
    tapTargets: [
      { id: 'summit-puddle', object: summit.puddle, hit: createHitBox(THREE, summit.puddle, { radius: .43, y: .12 }), ...puddleTap },
      { id: 'wet-leaves', object: summit.leaves, hit: createHitBox(THREE, summit.leaves, { radius: .42 }),
        onTap() { if (clock.settled && !bird.active) { bird.start(); sound('bird'); } } },
      { ...samosir, onTap() { if (clock.settled && !wave.active) { wave.start(); sound('greet'); } } },
    ].map(toTapTarget),
  });
}

const pulse = time => time < 0 ? 0 : Math.sin(Math.PI * time / 2.18) ** 2;
