import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createWalkCycle } from '../../core/story-travel.js';
import { createStorySound, music } from './audio.js';
import { createValleyCharacter } from './characters.js';
import { createLakeWildlife } from './lake-wildlife.js';
import { createLakeTransformation, DIVE_START, WATER_ENTRY } from './lake-transformation.js';
import { createLakeWeather, lakeLevel } from './lake-weather.js';
import { metadata } from './metadata.js';
import { createValley, hillContourPoint, hillHeight, riverCenter, valley, valleyGround } from './valley.js';

const [hx, hz] = valley.hill, [houseX, houseZ] = valley.houses[0];
const bridgeZ = -3.59, bridgeX = riverCenter(bridgeZ);
const safeX = hx - 1.14, safeZ = hz + .69, safeY = hillHeight(safeX, safeZ);
const houseFrontZ = houseZ + 3.65;
const settle = 14;
const toMother = createPathMover([[-2.96, 0, .88], [-3.89, 0, -1.57], [-4.65, 0, houseFrontZ + .28]]);
const toSummit = createPathMover([
  [-4.65, 0, houseFrontZ + .28], [-1.55, 0, -3.47], [bridgeX - 1.88, .205, bridgeZ],
  [bridgeX + 1.98, .205, bridgeZ], [6.2, 0, -5.29], [8.45, 0, -7.92], [10.82, 0, -10.8], [safeX, 0, safeZ],
]);
const motherSummit = [hx - .72, 0, hz + 1.40];
const motherPath = createPathMover([
  [houseX + .24, 0, houseFrontZ], [-1.55, 0, -3.72], [bridgeX - 1.88, .205, bridgeZ - .19],
  [bridgeX + 1.98, .205, bridgeZ - .19], [6.34, 0, -5.13], [8.72, 0, -7.65], [11.32, 0, -10.16], motherSummit,
]);
const launchX = hx - 3.49, launchZ = hz + 2.12;
const entryX = hx - 5.32, entryZ = hz + 2.96;
const launchY = hillHeight(launchX, launchZ);
const diveYaw = Math.atan2(entryX - launchX, entryZ - launchZ);

export const LAKE_POSE = { position: [17.76, 10.86, -7.97], target: [safeX, safeY + .72, safeZ - .39] };
export const LAKE_INTRO = {
  duration: settle, absolute: true,
  keys: [
    { t: 0, look: [-5.13, 1.24, -2.69], angle: .56, distance: 5.72, height: 1.77 },
    { t: 2.42, look: [-5.25, 1.08, -3.20], angle: .38, distance: 4.62, height: 1.50 },
    { t: 4.78, look: [1.29, 1.03, -3.60], angle: .18, distance: 4.53, height: 2.38 },
    { t: 6.59, look: [7.5, 2.25, -6.93], angle: -.15, distance: 5.92, height: 3.03 },
    { t: 8.51, look: [safeX, safeY + .71, safeZ], angle: -.26, distance: 6.43, height: 2.06 },
    { t: 9.78, look: [safeX - .26, safeY + .70, safeZ + .43], angle: .12, distance: 6.40, height: 2.13 },
    { t: 11.01, look: [launchX + .45, launchY + .66, launchZ], angle: .27, distance: 7.0, height: 2.87 },
    { t: 12.35, look: [entryX + .35, lakeLevel + .59, entryZ], angle: .30, distance: 7.64, height: 3.62 },
    { t: 13.13, look: [entryX + .84, lakeLevel + 1.24, entryZ - .11], angle: .45, distance: 7.34, height: 3.60 },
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
  const cane = [0x9b9456, 0xb3a967, 0xa29c65].map(matte);
  const knots = matte(0xbca674), wood = matte(0x78684a), rope = matte(0xcdb787);
  const slat = new THREE.CylinderGeometry(.075, .08, 1.16, 9);
  const joint = new THREE.TorusGeometry(.078, .009, 4, 9);
  for (const z of [-.47, .47]) {
    mesh(box, wood, 0, .098, z, 4.45, .125, .11, bridge);
    for (const side of [-1, 1]) {
      mesh(new THREE.CylinderGeometry(.061, .069, .99, 9), cane[1], side * 1.76, .30, z * 1.27, 1, 1, 1, bridge);
      mesh(new THREE.TorusGeometry(.064, .013, 4, 10), rope, side * 1.76, .697, z * 1.27,
        1, 1, 1, bridge).rotation.x = Math.PI / 2;
      for (let i = 0; i < 4; i++) {
        mesh(box, rope, side * (.24 + i * .49), .67 + i * .021, z * 1.27, .53, .023, .024, bridge).rotation.z = side * .079;
      }
    }
  }
  for (let i = -12; i <= 12; i++) {
    const x = i * .177, y = .131 - Math.max(0, Math.abs(i) - 10) * .021;
    mesh(slat, cane[(i + 12) % cane.length], x, y, 0, 1, 1, 1, bridge).rotation.x = Math.PI / 2;
    for (const side of [-1, 1]) {
      const binding = mesh(joint, i % 2 ? rope : knots, x, y, side * (.36 + .045 * (Math.abs(i) % 3)), 1, 1, 1, bridge);
      binding.rotation.z = .10 * side;
    }
  }
}

function buildSummit(THREE, scene, kit) {
  const { mesh, box, round, facet, matte } = kit;
  const px = safeX + .46, pz = safeZ + .74;
  const puddle = addGroup(THREE, scene, 'Summit puddle', px, hillHeight(px, pz) + .026, pz);
  mesh(new THREE.CylinderGeometry(.43, .41, .023, 14), matte(0x77acad), 0, 0, 0, 1, 1, .76, puddle);
  const rings = Array.from({ length: 3 }, () => {
    const ring = mesh(new THREE.RingGeometry(.925, 1, 24).rotateX(-Math.PI / 2), matte(0xc7e1cf), 0, .016, 0, 1, 1, .76, puddle);
    ring.name = 'Puddle ripple';
    return ring;
  });
  for (let i = 0; i < 17; i++) {
    const angle = i * 2.39996;
    const radius = .37 + i % 4 * .072;
    const [x, z] = hillContourPoint(angle, radius);
    if (x < hx - 1.65 && z > hz) continue; // Keep the climb and the dive approach open.
    const y = hillHeight(x, z);
    mesh(facet, matte(i % 2 ? 0x9a9679 : 0x7e855d), x, y - .05, z,
      .30 + i % 3 * .18, .19 + i % 4 * .05, .25 + i % 2 * .23).rotation.y = angle;
    if (i % 3 === 0) {
      mesh(round, matte(0x6f8e50), x + .26, y + .10, z, .25, .22, .23);
    }
  }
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
  const lights = createValley(THREE, scene, kit, { lakeLandscape: true });
  buildBridge(THREE, scene, kit);
  const weather = createLakeWeather(THREE, scene, kit, lights);
  const transformation = createLakeTransformation(THREE, scene, kit, [entryX, entryZ]);
  const summit = buildSummit(THREE, scene, kit);
  const wildlife = createLakeWildlife(THREE, scene, kit, sound, reducedMotion);
  const mother = createValleyCharacter(THREE, scene, kit, {
    id: 'woman', x: houseX + .24, z: houseFrontZ, yaw: .62, animateFace: true,
  });
  const samosir = createValleyCharacter(THREE, scene, kit, { id: 'samosir', x: -2.96, z: .88, yaw: -2.68, animateFace: true });
  const clock = createStoryClock({ settle, reducedMotion });
  const ripple = createActionClock(2.08), bird = createActionClock(2.28), island = createActionClock(ISLAND_VIEW.duration);
  const rainAgain = createActionClock(5.8);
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
      if (clock.passed(WATER_ENTRY)) sound('splash');
      if (clock.passed(WATER_ENTRY + .17)) sound('magic');
      if (clock.passed(13.48)) sound('clearSky');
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

    const climb = motherPath.progress(smooth(span(storyTime, [3.12, 8.86])));
    const approach = smooth(span(storyTime, [10.10, DIVE_START]));
    const jump = smooth(span(storyTime, [DIVE_START, WATER_ENTRY]));
    const mx = climb.position[0] + (launchX - motherSummit[0]) * approach + (entryX - launchX) * jump;
    const mz = climb.position[2] + (launchZ - motherSummit[2]) * approach + (entryZ - launchZ) * jump;
    const leapHeight = launchY + (lakeLevel - launchY) * jump + 1.02 * Math.sin(jump * Math.PI);
    mother.object.position.set(mx, storyTime >= DIVE_START ? leapHeight : Math.max(hillHeight(mx, mz), bridgeDeck(mx, mz)), mz);
    const climbing = hold(storyTime, [3.12, 8.38], .45);
    const motherWalk = climbing + .78 * hold(storyTime, [10.10, 10.77], .39);
    const direction = storyTime >= 10.10 ? diveYaw : climbing > .10 ? climb.yaw : .74;
    motherHeading = turnToward(motherHeading, direction, dt);
    mother.object.rotation.y = motherHeading;
    mother.object.visible = storyTime < WATER_ENTRY;
    mother.pose(time, { dt, walk: motherWalk, stride: motherGait.update(dt, motherWalk, 4.1 * climbing),
      sad: .57 * (1 - jump), expression: 'sad', talking: storyTime >= 2.13 && storyTime < 3.06,
      wave: .46 * hold(storyTime, [9.1, 9.56], .43), lift: .81 * hold(storyTime, [DIVE_START, 11.69], .30),
      point: .92 * hold(storyTime, [2.04, 3.00], .39) });
    transformation.update(storyTime);

    island.update(dt);
    const rainTime = rainAgain.update(dt);
    const repeatStorm = hold(rainTime, [0, 4.35], .84);
    weather.update(storyTime, time, reducedMotion(), repeatStorm);
    wildlife.update(dt, smooth(span(storyTime, [11.36, 13.15])) * (1 - repeatStorm));
    const puddleTime = ripple.update(dt), leafTime = bird.update(dt);
    summit.update(storyTime > 10.72, puddleTime, leafTime, reducedMotion() ? 0 : time);
  }

  function reset() {
    wildlife.reset();
    for (const action of [clock, ripple, bird, island, wave, gait, motherGait, puddleTap, rainAgain]) action.reset();
    heading = -2.68;
    motherHeading = .62;
    samosir.resetFace();
    mother.resetFace();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'lake'), ...LAKE_POSE, intro: LAKE_INTRO, renderScene: scene }).complete({
    music, update, reset,
    tapTargets: [
      { id: 'rain-cloud', object: weather.cloud, hit: createHitBox(THREE, weather.cloud, { radius: 2.45, y: .41 }),
        onTap() {
          if (!clock.settled || rainAgain.active) return;
          sound('storm');
          rainAgain.start();
        } },
      ...wildlife.targets,
      { id: 'summit-puddle', object: summit.puddle, hit: createHitBox(THREE, summit.puddle, { radius: .43, y: .12 }), ...puddleTap },
      { id: 'wet-leaves', object: summit.leaves, hit: createHitBox(THREE, summit.leaves, { radius: .42 }),
        onTap() { if (clock.settled && !bird.active) { bird.start(); sound('bird'); } } },
      { ...samosir, onTap() { if (clock.settled && !wave.active) { wave.start(); sound('greet'); } } },
    ].map(toTapTarget),
  });
}

const pulse = time => time < 0 ? 0 : Math.sin(Math.PI * time / 2.18) ** 2;
