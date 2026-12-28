import { createPromiseFilm, promiseStoryAt } from './promise-watch.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createCueSound } from '../../core/story-sound.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { heroPose } from './camera.js';
import { SOUNDS } from './audio.js';
import { MUSIC } from './music.js';
import { createVillager } from './characters.js';
import { createParcel } from './parcel.js';
import { createHomeSet, DOOR, homeGround, HOUSE, PORCH } from './home.js';
import { metadata } from './metadata.js';
import { createChickens } from './chickens.js';

// Scene 1: Malin opens the door of Ibu's little house and comes down the stairs. She
// watches him come; he kisses her hand and takes the rice parcel she wrapped, then walks
// off down the path toward the sea, turns and waves (scene 2 starts on that beach).
const porchFront = HOUSE.z + HOUSE.depth / 2 + PORCH.depth;
const stairsFoot = porchFront + PORCH.steps * .3;
export const PROMISE_STEPS = Object.freeze({
  door: [.3, 1.1], stairs: [1, 3.6], kiss: [4, 6], parcel: [6.3, 7.9], leave: [8.2, 10.4], wave: [10.5, 12.3], settle: 12.6,
});
export const PROMISE_LAYOUT = Object.freeze({
  malin: [-.35, 0, 1.05], mother: [-1, 0, 1.75], leave: [.55, 0, 3.45], hen: [2.3, 0, 1.6], rack: [-2.6, 0, 1.4],
});
const doorX = HOUSE.x + DOOR.x, inside = HOUSE.z + HOUSE.depth / 2 - .32;
const stairs = createPathMover([
  [doorX, HOUSE.floor, inside], [doorX, HOUSE.floor, porchFront - .1], [doorX, 0, stairsFoot + .1], [-.4, 0, .75], PROMISE_LAYOUT.malin,
]);
const leave = createPathMover([PROMISE_LAYOUT.malin, [-.1, 0, 1.9], [.35, 0, 2.7], PROMISE_LAYOUT.leave]);

export const PROMISE_POSE = heroPose({ hero: [.55, 0, 3.45], angle: 2.2, ground: homeGround });
export const GOODBYE = Object.freeze({ end: 3.8 });
export const GOODBYE_CINEMATIC = Object.freeze({
  duration: 4.6, fromPose: true, absolute: true,
  keys: [{ t: 1.1, look: [-.2, 1.25, 2.6], angle: 1.5, distance: 4.4, height: .4 }, { t: 3.4, look: [-.2, 1.25, 2.6], angle: 1.3, distance: 4.5, height: .45 }],
});
export const promiseGround = homeGround;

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

export function createPromiseScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'promise'), renderScene: scene, ...PROMISE_POSE });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const sound = createCueSound(audio, SOUNDS);
  const { bananas, door } = createHomeSet(THREE, scene, kit);
  const malin = createVillager(THREE, scene, kit, 'malin', PROMISE_LAYOUT.malin[0], PROMISE_LAYOUT.malin[2], Math.PI, sound);
  const mother = createVillager(THREE, scene, kit, 'mother', PROMISE_LAYOUT.mother[0], PROMISE_LAYOUT.mother[2], Math.PI, sound);
  const hen = createChickens(THREE, scene, kit, sound, PROMISE_LAYOUT.hen);
  const rack = createFishRack(THREE, scene, kit, sound);
  const parcel = createParcel(THREE, scene, kit);
  const motherHand = mother.object.getObjectByName('rightWrist'), malinHand = malin.object.getObjectByName('rightWrist');
  const from = new THREE.Vector3(), to = new THREE.Vector3();
  const S = PROMISE_STEPS;

  // Malin and Ibu face each other at the foot of the stairs; at the end he looks back at her.
  const at = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
  const facing = at(PROMISE_LAYOUT.malin, PROMISE_LAYOUT.mother), lookBack = at(PROMISE_LAYOUT.leave, PROMISE_LAYOUT.mother);
  const clock = createStoryClock({ settle: S.settle, reducedMotion });
  const goodbye = createActionClock(GOODBYE.end);
  const story = createStoryTap({
    plan: GOODBYE_CINEMATIC, ready: () => clock.settled && !goodbye.active,
    playing: () => goodbye.active, start: () => { goodbye.start(); sound('parting'); }, react: () => mother.onTap(),
  });
  const bananaTap = createActionClock(2.2);
  let time = 0, motherYaw = Math.PI, malinYaw = Math.PI;

  // The story, played by the film (promise-watch.js); at rest it is already over.
  let filmAt = 0, storyAt = 0, was = 0;

  function update(dt) {
    was = storyAt;
    if (film.playing) storyAt = promiseStoryAt(filmAt);
    time += dt;
    const t = film.playing ? storyAt : clock.update(dt), again = goodbye.update(dt);
    const passed = film.playing ? step => was < step && storyAt >= step : clock.passed;
    door.rotation.y = 1.6 * smooth(span(t, S.door)) * (1 - smooth(span(t, [S.stairs[0] + 1.4, S.stairs[0] + 2.2])) * .85);
    const walking = smooth(span(t, S.stairs)), going = smooth(span(t, S.leave));
    const step = going > 0 ? leave.progress(going) : stairs.progress(walking);
    malin.object.position.set(...step.position);
    const heading = going > 0 ? (going < 1 ? step.yaw : lookBack) : walking < 1 ? step.yaw : facing;
    malinYaw = dt > 0 ? turnToward(malinYaw, heading, dt, 3.2) : heading;
    malin.object.rotation.y = malinYaw;
    const bow = hold(t, S.kiss, .6), taking = hold(t, S.parcel, .5);
    const waving = Math.max(hold(t, S.wave, .7), again < 0 ? 0 : hold(again, [.2, 3.4], .7));
    malin.pose(dt, { walk: Math.max(hold(t, [S.stairs[0], S.stairs[1] - .3], .3), hold(t, [S.leave[0], S.leave[1] - .3], .34)),
      farewell: Math.max(bow, .7 * taking), wave: .85 * waving });
    // Ibu watches Malin all the time: as he comes down, and as he goes.
    const toMalin = Math.atan2(malin.object.position.x - PROMISE_LAYOUT.mother[0], malin.object.position.z - PROMISE_LAYOUT.mother[2]);
    motherYaw = dt > 0 ? turnToward(motherYaw, toMalin, dt, 2.2) : toMalin;
    mother.object.rotation.y = motherYaw;
    mother.pose(dt, { farewell: .3 * bow, reach: Math.max(.45 * bow, .8 * taking), wave: waving, lowered: .4 * hold(t, [S.leave[0] + .6, S.wave[0]], .6) });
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
    if (!reducedMotion() && passed(S.door[0])) sound('lantern');
    if (!reducedMotion() && passed(S.kiss[0] + .3)) sound('parting');
    if (!reducedMotion() && passed(S.parcel[0] + .4)) sound('greet');
    if (!reducedMotion() && passed(S.wave[0])) sound('parting');
  }
  function rewind() {
    filmAt = storyAt = was = 0;
    time = 0;
    clock.reset();
    goodbye.reset();
    motherYaw = malinYaw = Math.PI;
    story.reset();
    bananaTap.reset();
    malin.reset();
    mother.reset();
    hen.reset();
    rack.reset();
  }
  const film = createPromiseFilm({ at: value => { filmAt = value; }, start() { rewind(); update(0); } });
  function reset() {
    film.reset();
    rewind();
    clock.update(S.settle);
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return Object.assign(template.complete({
    update, reset, music: MUSIC.promise,
    tapTargets: [
      malin, { ...mother, cinematic: story.cinematic, onTap: story.onTap }, hen, rack,
      { id: 'banana-plant', object: bananas[0].plant, hit: createHitBox(THREE, bananas[0].plant, { radius: .9, y: 1.6 }), onTap() { bananaTap.start(); sound('fish'); } },
    ].map(toTapTarget),
  }), { watch: film });
}
