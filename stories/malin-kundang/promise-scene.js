import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createCueSound } from '../../core/story-sound.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { SOUNDS } from './audio.js';
import { createVillager } from './characters.js';
import { createHomeSet, homeGround, HOUSE, PORCH } from './home.js';
import { metadata } from './metadata.js';

// Scene 1: Malin comes down the stairs of Ibu's little house, kisses her hand and
// takes the rice parcel she wrapped for his journey. One beat, unhurried.
const porchFront = HOUSE.z + HOUSE.depth / 2 + PORCH.depth;
const stairsFoot = porchFront + PORCH.steps * .3;
export const PROMISE_STEPS = Object.freeze({
  stairs: [.6, 3.4], kiss: [4, 6.1], parcel: [6.5, 8.3], wave: [8.6, 10.4], settle: 10.8,
});
export const PROMISE_LAYOUT = Object.freeze({
  malin: [-.35, 0, 1.05], mother: [-1, 0, 1.75], hen: [2.3, 0, 1.6], rack: [-2.6, 0, 1.4],
});
const stairs = createPathMover([
  [-.55, HOUSE.floor, HOUSE.z + HOUSE.depth / 2 + .2], [-.55, HOUSE.floor, porchFront - .1], [-.55, 0, stairsFoot + .1], [-.4, 0, .75], PROMISE_LAYOUT.malin,
]);

export const PROMISE_POSE = {
  position: [3.4, 1.7, 4.6],
  target: [-.5, 1.25, .9],
  framing: { verticalFov: 55, maxDistanceScale: 1 },
  rotateInPlace: true,
  lookUpLimit: 75,
};
export const PROMISE_INTRO = Object.freeze({
  duration: PROMISE_STEPS.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 2.2, -2.2], angle: .35, distance: 14, height: 5.6 },
    { t: 2.6, look: [-.45, 1.5, -.2], angle: .5, distance: 6.2, height: 1.3 },
    { t: 4.9, look: [-.68, 1.25, 1.4], angle: 1.25, distance: 3.4, height: .35 },
    { t: 7.4, look: [-.68, 1.15, 1.4], angle: .6, distance: 3.3, height: .3 },
  ],
});
export const KISS = Object.freeze({ end: 4.2 });
export const KISS_CINEMATIC = Object.freeze({
  duration: 4.8, fromPose: true, absolute: true,
  keys: [{ t: 1.1, look: [-.68, 1.2, 1.4], angle: 1.3, distance: 3.2, height: .3 }, { t: 3.5, look: [-.68, 1.2, 1.4], angle: 1.15, distance: 3.3, height: .35 }],
});
export const promiseGround = homeGround;

function createChickens(THREE, scene, kit, sound) {
  const { mesh, matte, round, facet, box } = kit;
  const [x, , z] = PROMISE_LAYOUT.hen;
  const flock = addGroup(THREE, scene, 'Yard chickens', x, 0, z);
  const hen = addGroup(THREE, flock, 'Hen', 0, 0, 0, -.8);
  const feather = matte(0xa8643e), comb = matte(0xc8423a), beak = matte(0xe2a743);
  mesh(round, feather, 0, .3, 0, .2, .19, .26, hen);
  mesh(round, matte(0x8a4c30), 0, .4, -.22, .09, .16, .07, hen).rotation.x = -.5;
  const head = addGroup(THREE, hen, 'Hen head', 0, .52, .2);
  mesh(round, feather, 0, 0, 0, .1, .11, .1, head);
  mesh(facet, comb, 0, .1, 0, .03, .06, .07, head);
  mesh(facet, beak, 0, -.01, .11, .03, .025, .05, head);
  for (const side of [-1, 1]) {
    mesh(round, matte(0x2c2522), side * .07, .03, .07, .018, .018, .018, head);
    mesh(box, beak, side * .07, .07, 0, .03, .15, .03, hen);
  }
  const chicks = [[.45, .3], [-.38, .42], [.15, -.45]].map(([cx, cz], i) => {
    const chick = addGroup(THREE, flock, 'Chick', cx, 0, cz, i * 2);
    mesh(round, matte(0xf0cf62), 0, .1, 0, .09, .085, .1, chick);
    mesh(round, matte(0xf0cf62), 0, .2, .06, .06, .06, .06, chick);
    mesh(facet, beak, 0, .2, .12, .02, .015, .03, chick);
    return chick;
  });
  const action = createActionClock(2.3);
  let phase = 0;
  return {
    id: 'yard-hen', object: flock, hit: createHitBox(THREE, flock, { radius: .75, y: .3 }),
    onTap() { action.start(); sound('hen'); },
    update(dt) {
      const t = action.update(dt);
      phase += dt * (t >= 0 ? 7 : 2.2);
      const run = t < 0 ? 0 : Math.sin(Math.PI * t / 2.3);
      hen.position.set(.55 * Math.sin(Math.PI * 2 * Math.max(0, t) / 2.3), .08 * run * Math.abs(Math.sin(phase)), .3 * run);
      hen.rotation.y = -.8 + 2.2 * run;
      head.rotation.x = .25 * Math.max(0, Math.sin(phase)) * (1 - run) + .3 * run;
      chicks.forEach((chick, i) => {
        chick.position.y = .05 * run * Math.abs(Math.sin(phase + i));
        chick.rotation.y = i * 2 + .8 * run;
      });
    },
    reset() { action.reset(); phase = 0; this.update(0); },
  };
}

function createFishRack(THREE, scene, kit, sound) {
  const { mesh, matte, box, facet } = kit;
  const [x, , z] = PROMISE_LAYOUT.rack;
  const rack = addGroup(THREE, scene, 'Fish drying rack', x, 0, z, .5);
  const wood = matte(0x94664a), slat = matte(0xb18358);
  for (const px of [-.62, .62]) for (const pz of [-.32, .32]) mesh(box, wood, px, .36, pz, .09, .72, .09, rack);
  for (let i = -4; i <= 4; i++) mesh(box, slat, i * .146, .73, 0, .1, .05, .75, rack);
  const line = addGroup(THREE, rack, 'Hanging fish line', 0, 1.25, 0);
  mesh(box, wood, 0, 0, 0, 1.4, .04, .04, line);
  const fish = [-.45, -.15, .15, .45].map((fx, i) => {
    const hang = addGroup(THREE, line, 'Hanging fish', fx, -.02, 0);
    mesh(facet, matte(0x94a8a3), 0, -.17, 0, .05, .14, .03, hang);
    mesh(facet, matte(0x6b8c87), 0, -.32, 0, .05, .04, .02, hang);
    hang.userData.phase = i;
    return hang;
  });
  const action = createActionClock(2.1);
  let time = 0;
  return {
    id: 'fish-line', object: rack, hit: createHitBox(THREE, rack, { radius: .8, y: .8 }),
    onTap() { action.start(); sound('fish'); },
    update(dt) {
      time += dt;
      const t = action.update(dt), swing = t < 0 ? 0 : Math.sin(Math.PI * t / 2.1);
      fish.forEach((hang, i) => { hang.rotation.x = (.05 + .5 * swing) * Math.sin(time * 2 + i * 1.3); });
    },
    reset() { action.reset(); time = 0; this.update(0); },
  };
}

function createParcel(THREE, scene, kit) {
  const { mesh, matte, round, box } = kit;
  const parcel = addGroup(THREE, scene, 'Rice parcel in a banana leaf');
  mesh(round, matte(0x5f9a45), 0, 0, 0, .13, .08, .1, parcel);
  mesh(box, matte(0xc9a66b), 0, .02, 0, .27, .02, .025, parcel);
  return parcel;
}

export function createPromiseScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'promise'), renderScene: scene, ...PROMISE_POSE, intro: PROMISE_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const sound = createCueSound(audio, SOUNDS);
  const { bananas } = createHomeSet(THREE, scene, kit);
  const malin = createVillager(THREE, scene, kit, 'malin', PROMISE_LAYOUT.malin[0], PROMISE_LAYOUT.malin[2], Math.PI, sound);
  const mother = createVillager(THREE, scene, kit, 'mother', PROMISE_LAYOUT.mother[0], PROMISE_LAYOUT.mother[2], Math.PI, sound);
  const hen = createChickens(THREE, scene, kit, sound);
  const rack = createFishRack(THREE, scene, kit, sound);
  const parcel = createParcel(THREE, scene, kit);
  const motherHand = mother.object.getObjectByName('rightWrist'), malinHand = malin.object.getObjectByName('rightWrist');
  const from = new THREE.Vector3(), to = new THREE.Vector3();
  const S = PROMISE_STEPS;

  // Malin and Ibu face each other at the foot of the stairs.
  const facing = Math.atan2(PROMISE_LAYOUT.mother[0] - PROMISE_LAYOUT.malin[0], PROMISE_LAYOUT.mother[2] - PROMISE_LAYOUT.malin[2]);
  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !malin.busy && !mother.busy });
  const kiss = createActionClock(KISS.end);
  const story = createStoryTap({
    plan: KISS_CINEMATIC, ready: () => clock.settled && !kiss.active,
    playing: () => kiss.active, start: () => { kiss.start(); sound('parting'); }, react: () => mother.onTap(),
  });
  const bananaTap = createActionClock(2.2);
  let time = 0;

  function update(dt) {
    time += dt;
    const t = clock.update(dt), again = kiss.update(dt);
    const walking = smooth(span(t, S.stairs));
    const step = stairs.progress(walking);
    malin.object.position.set(...step.position);
    malin.object.rotation.y = walking < 1 ? step.yaw : facing;
    if (walking >= 1) malin.object.rotation.y = facing - .2 * hold(t, S.wave, .7);
    const bow = Math.max(hold(t, S.kiss, .6), again < 0 ? 0 : hold(again, [.4, 3.4], .6));
    const taking = hold(t, S.parcel, .5);
    malin.pose(dt, { walk: hold(t, [S.stairs[0], S.stairs[1] - .3], .3), farewell: Math.max(bow, .7 * taking) });
    mother.object.rotation.y = facing + Math.PI;
    mother.pose(dt, { farewell: .3 * bow, reach: Math.max(.45 * bow, .8 * taking), wave: hold(t, S.wave, .7) });
    // The parcel waits in Ibu's hand until she gives it; Malin keeps it.
    const handOver = smooth(span(t, [S.parcel[0] + .4, S.parcel[1] - .4]));
    scene.updateMatrixWorld();
    motherHand.getWorldPosition(from);
    malinHand.getWorldPosition(to);
    parcel.position.copy(from).lerp(to, handOver);
    parcel.position.y -= .06;
    parcel.rotation.y = malin.object.rotation.y;
    const shake = bananaTap.update(dt), sway = shake < 0 ? 0 : Math.sin(Math.PI * shake / 2.2);
    bananas.forEach(({ plant, bunch }, i) => {
      plant.rotation.z = .02 * Math.sin(time * .9 + i) + (i === 0 ? .08 * sway * Math.sin(shake * 6) : 0);
      bunch.rotation.x = i === 0 ? .4 * sway * Math.sin(shake * 5) : 0;
    });
    hen.update(dt);
    rack.update(dt);
    if (clock.active && clock.passed(S.kiss[0] + .3)) sound('parting');
    if (clock.active && clock.passed(S.parcel[0] + .4)) sound('greet');
  }
  function reset() {
    time = 0;
    clock.reset();
    kiss.reset();
    story.reset();
    bananaTap.reset();
    malin.reset();
    mother.reset();
    hen.reset();
    rack.reset();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({
    update, reset,
    tapTargets: [
      malin, { ...mother, cinematic: story.cinematic, onTap: story.onTap }, hen, rack,
      { id: 'banana-plant', object: bananas[0].plant, hit: createHitBox(THREE, bananas[0].plant, { radius: .9, y: 1.6 }), onTap() { bananaTap.start(); sound('fish'); } },
    ].map(toTapTarget),
  });
}
