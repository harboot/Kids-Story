import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { createWalkCycle } from '../../core/story-travel.js';
import { createStorySound, music } from './audio.js';
import { createValleyCharacter } from './characters.js';
import { createRiceParcel } from './lunch-props.js';
import { metadata } from './metadata.js';
import { terraceGround } from './rice-terraces.js';
import { createFieldLife } from './field-life.js';
import { createValley, hillHeight, valley } from './valley.js';

const [treeX, treeZ] = valley.restTree;
const stoneX = treeX - .69, stoneZ = treeZ + .19;
const start = [-4.42, 0, -.63], rest = [-2.72, 0, 2.43], father = [-4.25, 0, 4.86];
const meet = [-3.09, 0, 4.68], homeward = [-2.77, 0, 1.12];
const toTree = createPathMover([start, [-2.72, 0, .47], rest]);
const toFather = createPathMover([rest, [-2.52, 0, 3.7], meet]);
const goHome = createPathMover([meet, [-2.27, 0, 3.28], homeward]);
const fromHome = createPathMover([homeward, rest]);
const settle = 13.75;
const bites = [2.65, 3.52, 4.39];

export const BROKEN_POSE = { position: [1.18, 3.38, 6.35], target: [-3.05, .88, 2.95] };
export const BROKEN_INTRO = {
  duration: settle, absolute: true,
  keys: [
    { t: 0, look: [-8.4, 2.20, -2.5], angle: .61, distance: 12.65, height: 7.1 },
    { t: 2.52, look: [stoneX - .14, .88, stoneZ], angle: .24, distance: 3.92, height: 1.55 },
    { t: 4.75, look: [stoneX - .22, .88, stoneZ], angle: .10, distance: 3.53, height: 1.48 },
    { t: 8.55, look: [-3.67, .94, 4.78], angle: .23, distance: 4.22, height: 1.43 },
    { t: 10.1, look: [-3.66, 1.12, 4.8], angle: .14, distance: 3.64, height: 1.49 },
    { t: 11.95, look: [-2.69, 1.03, 2.22], angle: .63, distance: 4.85, height: 1.75 },
  ],
};
export const BITE_REPLAY = {
  duration: 5.7, fromPose: true, absolute: true,
  keys: [
    { t: 1.35, look: [stoneX - .24, .87, stoneZ], angle: .25, distance: 3.69, height: 1.45 },
    { t: 3.95, look: [stoneX - .24, .88, stoneZ], angle: .12, distance: 3.61, height: 1.46 },
  ],
};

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

function createDragonfly(THREE, scene, kit) {
  const { mesh, matte, round } = kit;
  const object = addGroup(THREE, scene, 'Blue dragonfly');
  const perch = new THREE.Vector3(treeX + .44, .92, treeZ - .87);
  mesh(round, matte(0x497a4b), perch.x, .43, perch.z, .041, .48, .045);
  mesh(round, matte(0x479c9e), 0, 0, -.095, .045, .048, .20, object);
  mesh(round, matte(0x376d76), 0, .017, .09, .071, .06, .069, object);
  const wings = [-1, 1].map(side => {
    const joint = addGroup(THREE, object, 'Dragonfly wing');
    for (const z of [-.09, .018]) {
      mesh(round, matte(0xbaddce), side * .147, .015, z, .155, .013, .047, joint).rotation.y = side * z;
    }
    return joint;
  });
  return {
    object, perch,
    pose(time, flight) {
      const wiggle = Math.sin(time * 26);
      wings.forEach((wing, i) => { wing.rotation.z = (i ? 1 : -1) * (.075 + .24 * flight * wiggle); });
    },
  };
}

export function createBrokenPromiseScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, round, matte } = kit;
  const sound = createStorySound(audio);
  const { sun } = createValley(THREE, scene, kit, { detailedFields: true, lowerRiver: true, fieldLandscape: true });
  sun.color.setHex(0xffdaa7);
  const fieldLife = createFieldLife(THREE, scene, kit, sound, reducedMotion);
  createFieldProps(THREE, scene, kit);
  const samosir = createValleyCharacter(THREE, scene, kit, { id: 'samosir', x: start[0], z: start[2], yaw: 1.02, animateFace: true });
  const toba = createValleyCharacter(THREE, scene, kit, { id: 'toba', x: father[0], z: father[2], yaw: 1.12, animateFace: true });
  const parcel = createRiceParcel(THREE, scene, kit);
  const dragonfly = createDragonfly(THREE, scene, kit);
  const headbandPoint = new THREE.Vector3(), carryPoint = new THREE.Vector3();
  const stonePoint = new THREE.Vector3(stoneX, .39, stoneZ);
  const warmup = createStoryClock({ settle, reducedMotion });
  const replay = createActionClock(BITE_REPLAY.duration);
  const dragonTap = createActionClock(2.6), childWave = createActionClock(2.2), fatherWave = createActionClock(2.2);
  const nibble = createActionClock(2.2);
  const gait = createWalkCycle({ rate: 8 });
  const storyTap = createStoryTap({
    plan: BITE_REPLAY,
    ready: () => warmup.settled && !replay.active && !nibble.active,
    playing: () => replay.active,
    start() { replay.start(); },
    react() { if (warmup.settled && !replay.active && !nibble.active) { nibble.start(); sound('bite'); } },
  });

  function update(dt) {
    fieldLife.update(dt);
    const time = warmup.update(dt);
    const flightTime = dragonTap.update(dt);
    const replayTime = replay.update(dt), nibbleTime = nibble.update(dt);
    const snackTime = warmup.settled ? replayTime + 1.33 : time;
    if (!reducedMotion()) {
      for (const bite of bites) {
        if (warmup.passed(bite) || replay.passed(bite - 1.33)) sound('bite');
      }
      if (warmup.passed(9.56)) sound('outburst');
    }
    const bitesTaken = bites.reduce((total, bite) => total + smooth(span(snackTime, [bite, bite + .27])), 0);
    const settled = warmup.settled;
    const replaying = replay.active;
    const leaving = smooth(span(time, [10.67, 12.77]));
    const run = hold(time, [10.68, 12.41], .34);
    const returnToRock = hold(replayTime, [0, 4.48], 1.05);
    const eat = !settled || replaying
      ? Math.max(...bites.map(bite => hold(snackTime, [bite - .33, bite + .04], .26))) : 0;
    const tell = hold(time, [9.52, 10.21], .34) * (settled ? 0 : 1);
    const dropped = smooth(span(time, [11.28, 11.66]));
    let place, yaw;
    if (settled) {
      place = fromHome.progress(returnToRock);
      const faceRock = smooth(span(replayTime, [0, .9]));
      const faceHome = smooth(span(replayTime, [4.55, 5.55]));
      yaw = 2.93 - 2.1 * faceRock + 2.1 * faceHome;
    } else if (time >= 10.67) {
      place = goHome.progress(leaving);
      yaw = -1.39 - 3.97 * smooth(span(time, [10.67, 11.49])) + 2.007 * smooth(span(time, [11.93, 12.76]));
    } else if (time >= 5.12) {
      place = toFather.progress(smooth(span(time, [5.12, 8.38])));
      yaw = .86 - 1.02 * smooth(span(time, [5.12, 6.10])) - 1.23 * smooth(span(time, [7.02, 8.38]));
    } else {
      place = toTree.progress(smooth(span(time, [0, 2.10])));
      yaw = 1.02 - .16 * smooth(span(time, [1.3, 2.16]));
    }

    const returnWalk = hold(replayTime, [0, .6], .32) + hold(replayTime, [4.51, 5.20], .35);
    const shuffle = settled ? hold(flightTime, [.76, 1.32], .47) * (1 - returnToRock) : 0;
    const walk = settled ? Math.max(returnWalk, .51 * shuffle) : hold(time, [0, 1.75], .32) + hold(time, [5.12, 7.98], .37) + run;
    samosir.object.position.set(...place.position);
    samosir.object.position.z -= .39 * shuffle;
    samosir.object.rotation.y = yaw;
    samosir.pose(time, {
      dt, walk, stride: gait.update(dt, walk, 5.5 * run), eat,
      carry: settled ? 0 : .88 * (1 - Math.max(eat, dropped)),
      crouch: !settled || replaying ? .56 * hold(snackTime, [2.07, 4.73], .41) : 0,
      sad: .65 * smooth(span(time, [10, 10.7])) * (1 - returnToRock),
      surprise: .8 * hold(time, [9.55, 9.83], .34) + .31 * shuffle, wave: pulse(childWave.update(dt), 2.2),
      expression: !replaying && time > 10.1 ? 'sad' : undefined,
    });
    const offer = hold(time, [8.36, 9.23], .52);
    toba.pose(time, {
      dt, point: tell, pack: .43 * offer, sad: .52 * smooth(span(time, [10.49, 11.62])),
      wave: pulse(fatherWave.update(dt), 2.2), expression: tell > .34 ? 'angry' : time > 10.7 ? 'sad' : undefined,
      talking: tell > .48,
    });

    samosir.object.updateMatrixWorld(true);
    samosir.object.localToWorld(carryPoint.set(.015, .72 - .19 * hold(snackTime, [2.15, 4.60], .38), .32));
    parcel.object.position.copy(carryPoint).lerp(stonePoint, settled ? 1 : dropped);
    parcel.object.rotation.y = settled ? .57 : yaw + Math.atan2(Math.sin(.57 - yaw), Math.cos(.57 - yaw)) * dropped;
    const open = settled
      ? 1 - .63 * pulse(nibbleTime, 2.2)
      : Math.max(hold(time, [2.14, 4.63], .38) * (1 - .28 * eat), hold(time, [8.3, 10.23], .45), dropped);
    parcel.fold(1 - open);
    parcel.portion(settled && !replaying ? 0 : 1 - bitesTaken / bites.length);

    samosir.headwear.getWorldPosition(headbandPoint);
    headbandPoint.y += .075;
    const approachHat = hold(flightTime, [0, 1.55], .74);
    const flutter = Math.sin(Math.PI * approachHat);
    dragonfly.object.position.copy(dragonfly.perch).lerp(headbandPoint, approachHat);
    dragonfly.object.position.y += flutter * .69;
    dragonfly.object.position.x += flutter * .32 * Math.sin(flightTime * 8);
    dragonfly.pose(time, flutter);
  }

  function reset() {
    fieldLife.reset();
    for (const action of [warmup, replay, dragonTap, childWave, fatherWave, nibble, gait, storyTap]) action.reset();
    samosir.resetFace();
    toba.resetFace();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'broken-promise'), ...BROKEN_POSE, renderScene: scene, intro: BROKEN_INTRO }).complete({
    music, update, reset,
    tapTargets: [
      { id: 'field-parcel', object: parcel.object, hit: createHitBox(THREE, parcel.object, { radius: .36, y: .13 }), ...storyTap },
      { id: 'dragonfly', object: dragonfly.object, hit: createHitBox(THREE, dragonfly.object, { radius: .37 }),
        onTap() { if (!dragonTap.active) { dragonTap.start(); sound('dragonfly'); } } },
      ...fieldLife.targets,
      { ...samosir, onTap() { if (!childWave.active) { childWave.start(); sound('greet'); } } },
      { ...toba, onTap() { if (!fatherWave.active) { fatherWave.start(); sound('greet'); } } },
    ].map(toTapTarget),
  });
}

const pulse = (time, duration) => time < 0 ? 0 : Math.sin(Math.PI * time / duration) ** 2;
