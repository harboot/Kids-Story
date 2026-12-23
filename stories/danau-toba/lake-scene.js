import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createWalkCycle } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createValleyCharacter } from './characters.js';
import { createLakeWildlife } from './lake-wildlife.js';
import { createLakeTransformation, DIVE_START, FAREWELL_LEAP, WATER_ENTRY } from './lake-transformation.js';
import { createLakeWeather, lakeLevel } from './lake-weather.js';
import { metadata } from './metadata.js';
import { bridgeDeck } from './bridge.js';
import { createValley, hillContourPoint, hillHeight, valley, valleyGround } from './valley.js';


const [hx, hz] = valley.hill;
const safeX = hx - 1.14, safeZ = hz + .69, safeY = hillHeight(safeX, safeZ);
// Scene 9: on the hilltop, as the water fills the valley and the rain eases, Ibu looks
// at Samosir and waves goodbye (±2.8 s, both faces toward the camera), walks to the edge,
// leaps, and becomes a golden fish again. The sky clears, the fish leaps once more, and
// Samosir smiles and waves at it.
export const LAKE_STEPS = Object.freeze({ rise: [0, 2.6], wave: [2.6, 5.4], approach: [5.4, DIVE_START], clear: [7.4, 9.8], settle: 10.8 });
const S = LAKE_STEPS;
const settle = S.settle;
export const LAKE_SCENE_TIMELINE = Object.freeze({ storm: [-1, 0], calm: [5.6, 8.6], flood: S.rise, clear: S.clear, from: 3.4, to: lakeLevel });
const motherSummit = [hx - .72, 0, hz + 1.40];
const CHILD_WAVE_YAW = -.2, MOTHER_WAVE_YAW = -1.9, CHILD_WATCH_YAW = -1.0, CHILD_END_YAW = -.45;
const launchX = hx - 3.49, launchZ = hz + 2.12;
const entryX = hx - 5.32, entryZ = hz + 2.96;
const launchY = hillHeight(launchX, launchZ);
const diveYaw = Math.atan2(entryX - launchX, entryZ - launchZ);

export const LAKE_POSE = { position: [safeX - 3.1, safeY + 2.6, safeZ + 5.7], target: [safeX, safeY + .72, safeZ - .39] };
const midX = (safeX + motherSummit[0]) / 2, midZ = (safeZ + motherSummit[2]) / 2;
export const LAKE_INTRO = Object.freeze({
  duration: settle, absolute: true,
  keys: [
    { t: 0, look: [safeX - .5, safeY + .3, safeZ + .5], angle: -1.0, distance: 9, height: 3.5 },
    { t: 2.8, look: [midX, safeY + .75, midZ], angle: -1.03, distance: 3.6, height: .5 },
    // Close on Ibu's face as she waves goodbye.
    { t: 4.4, look: [motherSummit[0], safeY + .85, motherSummit[2]], angle: -1.5, distance: 2.6, height: .4 },
    { t: 6.3, look: [launchX, launchY + .6, launchZ], angle: -.6, distance: 5.5, height: 1.8 },
    { t: 7.6, look: [entryX + .3, lakeLevel + .5, entryZ], angle: -.4, distance: 6, height: 2.4 },
    // Samosir on the hill and the fish's farewell leap in one frame.
    { t: 9.0, look: [10.06, 7.4, -10.4], angle: .55, distance: 7.5, height: 1.3 },
  ],
});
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
  const weather = createLakeWeather(THREE, scene, kit, lights, LAKE_SCENE_TIMELINE);
  const transformation = createLakeTransformation(THREE, scene, kit, [entryX, entryZ]);
  const summit = buildSummit(THREE, scene, kit);
  const wildlife = createLakeWildlife(THREE, scene, kit, sound, reducedMotion);
  const mother = createValleyCharacter(THREE, scene, kit, {
    id: 'woman', x: motherSummit[0], z: motherSummit[2], yaw: MOTHER_WAVE_YAW, animateFace: true,
  });
  const samosir = createValleyCharacter(THREE, scene, kit, { id: 'samosir', x: safeX, z: safeZ, yaw: CHILD_WAVE_YAW, animateFace: true });
  const clock = createStoryClock({ settle, reducedMotion });
  const ripple = createActionClock(2.08), bird = createActionClock(2.28), island = createActionClock(ISLAND_VIEW.duration);
  const rainAgain = createActionClock(5.8);
  const wave = createActionClock(2.18), motherGait = createWalkCycle({ rate: 8.2 });
  let heading = CHILD_WAVE_YAW, motherHeading = MOTHER_WAVE_YAW;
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
      if (clock.passed(.3)) sound('flood');
      if (clock.passed(S.wave[0])) sound('greet');
      if (clock.passed(WATER_ENTRY)) sound('splash');
      if (clock.passed(WATER_ENTRY + .17)) sound('magic');
      if (clock.passed(S.clear[0] + .8)) sound('clearSky');
    }

    // Samosir stays on the summit: he faces Ibu, watches her dive, then smiles at the lake.
    const desired = storyTime >= S.clear[0] + .6 ? CHILD_END_YAW : storyTime >= S.approach[0] ? CHILD_WATCH_YAW : CHILD_WAVE_YAW;
    heading = clock.settled ? CHILD_END_YAW : turnToward(heading, desired, dt, 3.4);
    samosir.object.position.set(safeX, safeY, safeZ);
    samosir.object.rotation.y = heading;
    samosir.pose(time, { dt, sad: .6 * hold(storyTime, [-1, S.approach[1] + .5], .6),
      surprise: .56 * hold(storyTime, [DIVE_START, WATER_ENTRY + 1], .5), wave: Math.max(.55 * hold(storyTime, [S.wave[0] + .6, S.wave[1]], .7), .6 * hold(storyTime, [FAREWELL_LEAP[0] - .1, FAREWELL_LEAP[1] + .3], .5), pulse(wave.update(dt))),
      expression: storyTime < WATER_ENTRY + .6 ? 'sad' : 'smile' });

    const approach = smooth(span(storyTime, S.approach));
    const jump = smooth(span(storyTime, [DIVE_START, WATER_ENTRY]));
    const mx = motherSummit[0] + (launchX - motherSummit[0]) * approach + (entryX - launchX) * jump;
    const mz = motherSummit[2] + (launchZ - motherSummit[2]) * approach + (entryZ - launchZ) * jump;
    const leapHeight = launchY + (lakeLevel - launchY) * jump + 1.02 * Math.sin(jump * Math.PI);
    mother.object.position.set(mx, storyTime >= DIVE_START ? leapHeight : hillHeight(mx, mz), mz);
    const motherWalk = .8 * hold(storyTime, [S.approach[0], S.approach[1] - .1], .3);
    motherHeading = clock.settled ? diveYaw : turnToward(motherHeading, storyTime >= S.approach[0] - .3 ? diveYaw : MOTHER_WAVE_YAW, dt, 3.6);
    mother.object.rotation.y = motherHeading;
    mother.object.visible = storyTime < WATER_ENTRY;
    mother.pose(time, { dt, walk: motherWalk, stride: motherGait.update(dt, motherWalk, 3.6),
      sad: .57 * (1 - jump), expression: storyTime < S.wave[0] + 1.4 ? 'sad' : 'smile', talking: storyTime >= S.wave[0] && storyTime < S.wave[0] + 1,
      wave: .9 * hold(storyTime, S.wave, .7), lift: .81 * hold(storyTime, [DIVE_START, DIVE_START + .5], .30) });
    transformation.update(storyTime);

    island.update(dt);
    const rainTime = rainAgain.update(dt);
    const repeatStorm = hold(rainTime, [0, 4.35], .84);
    weather.update(storyTime, time, reducedMotion(), repeatStorm);
    wildlife.update(dt, smooth(span(storyTime, [S.clear[0] + .3, S.clear[1] + .3])) * (1 - repeatStorm));
    const puddleTime = ripple.update(dt), leafTime = bird.update(dt);
    summit.update(storyTime > S.clear[0], puddleTime, leafTime, reducedMotion() ? 0 : time);
  }

  function reset() {
    wildlife.reset();
    for (const action of [clock, ripple, bird, island, wave, motherGait, puddleTap, rainAgain]) action.reset();
    heading = CHILD_WAVE_YAW;
    motherHeading = MOTHER_WAVE_YAW;
    samosir.resetFace();
    mother.resetFace();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'lake'), ...LAKE_POSE, intro: LAKE_INTRO, renderScene: scene }).complete({
    music: MUSIC.lake, update, reset,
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
