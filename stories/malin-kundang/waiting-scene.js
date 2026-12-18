import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createCueSound } from '../../core/story-sound.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { SOUNDS } from './audio.js';
import { createVillager } from './characters.js';
import { createHeadland, headlandGround, SEA_LEVEL, WATCH_SPOT } from './headland.js';
import { metadata } from './metadata.js';
import { createBoat } from './village.js';

// Scene 4: back home, Ibu walks out to the headland at sunset, shades her eyes and
// watches a sail go by. She waves, hoping, but it is not Malin, and she lowers her head.
export const WAITING_STEPS = Object.freeze({
  walk: [.6, 3.8], look: [4.2, 6.6], wave: [6.8, 8], sad: [8.4, 11.6], settle: 11.8,
});
const S = WAITING_STEPS;
const walk = createPathMover([[-2.7, 0, -4.2], [-2.5, 0, -1.2], [-1.2, 0, 1.6], WATCH_SPOT]);
export const WAITING_POSE = {
  position: [-2.3, 1.7, -.6],
  target: [.4, 1.2, 3.4],
  framing: { verticalFov: 55, maxDistanceScale: 1 },
  rotateInPlace: true,
  lookUpLimit: 75,
};
export const WAITING_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 1, 6], angle: .2, distance: 14, height: 4.5 },
    { t: 2.6, look: [-1.4, 1.2, .6], angle: -.9, distance: 5, height: 1.3 },
    { t: 5.2, look: [.3, 1.4, 3.3], angle: .35, distance: 3.6, height: .35 },
    { t: 7.4, look: [1.5, 1, 7], angle: -2.75, distance: 6.4, height: 1.1 },
    { t: 9.5, look: [.3, 1.3, 3.3], angle: -.4, distance: 3.2, height: .25 },
  ],
});
export const LOOK = Object.freeze({ end: 4.4 });
export const LOOK_CINEMATIC = Object.freeze({
  duration: 5, fromPose: true, absolute: true,
  keys: [{ t: 1.2, look: [.3, 1.45, 3.3], angle: .35, distance: 3.4, height: .35 }, { t: 3.6, look: [.3, 1.45, 3.3], angle: .15, distance: 3.6, height: .4 }],
});
export const waitingGround = headlandGround;

function createGulls(THREE, scene, kit, sound) {
  const { mesh, matte, round, box } = kit;
  const flock = addGroup(THREE, scene, 'Sea gulls', 1.2, 3.6, 6);
  const white = matte(0xf2efe8), grey = matte(0x9aa0a6);
  const birds = [0, 1, 2].map(i => {
    const bird = addGroup(THREE, flock, 'Gull', 0, 0, 0);
    mesh(round, white, 0, 0, 0, .18, .09, .09, bird);
    const wings = [-1, 1].map(side => {
      const wing = addGroup(THREE, bird, 'Gull wing', 0, .03, side * .05);
      mesh(box, grey, 0, 0, side * .24, .16, .02, .46, wing);
      return wing;
    });
    bird.userData = { i, wings };
    return bird;
  });
  const action = createActionClock(2.4);
  let time = 0;
  return {
    id: 'sea-gulls', object: flock, hit: createHitBox(THREE, flock, { radius: 1.4, y: 0 }),
    onTap() { action.start(); sound('gullHat'); },
    update(dt) {
      time += dt;
      const t = action.update(dt), swoop = t < 0 ? 0 : Math.sin(Math.PI * t / 2.4);
      birds.forEach(bird => {
        const { i, wings } = bird.userData, a = time * .5 + i * 2.1;
        bird.position.set(1.6 * Math.cos(a), .3 * Math.sin(a * 2) - 1.2 * swoop, 1.2 * Math.sin(a));
        bird.rotation.y = -a;
        wings.forEach((wing, k) => { wing.rotation.x = (k ? 1 : -1) * (.3 + .35 * Math.sin(time * 5 + i)); });
      });
    },
    reset() { action.reset(); time = 0; this.update(0); },
  };
}

function createRockCrab(THREE, scene, kit, sound) {
  const { mesh, matte, round, box } = kit;
  const spot = addGroup(THREE, scene, 'Rock crab spot', -2.2, .55, 2.2);
  const crab = addGroup(THREE, spot, 'Rock crab');
  const shell = matte(0xc0573c);
  mesh(round, shell, 0, .07, 0, .16, .07, .12, crab);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) mesh(box, shell, side * .15, .04, -.05 + .05 * i, .13, .025, .03, crab).rotation.z = side * .2;
    mesh(round, shell, side * .17, .09, .11, .06, .05, .06, crab);
    mesh(round, matte(0x2f2a2a), side * .05, .14, .09, .02, .03, .02, crab);
  }
  const action = createActionClock(2);
  return {
    id: 'rock-crab', object: spot, hit: createHitBox(THREE, spot, { radius: .6, y: .1 }),
    onTap() { action.start(); sound('teapotScuttle'); },
    update(dt) {
      const t = action.update(dt), run = t < 0 ? 0 : Math.sin(Math.PI * t / 2);
      crab.position.x = .55 * run;
      crab.rotation.z = .1 * run * Math.sin(Math.max(0, t) * 18);
    },
    reset() { action.reset(); this.update(0); },
  };
}

export function createWaitingScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'waiting'), renderScene: scene, ...WAITING_POSE, intro: WAITING_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const sound = createCueSound(audio, SOUNDS);
  const { fronds, sun } = createHeadland(THREE, scene, kit, { mood: 'dusk' });
  const mother = createVillager(THREE, scene, kit, 'mother', -2.7, -4.2, 0, sound);
  const { boat, sail: canvas } = createBoat(THREE, scene, kit);
  boat.name = 'Passing fishing boat';
  boat.scale.setScalar(.7);
  const gulls = createGulls(THREE, scene, kit, sound);
  const crab = createRockCrab(THREE, scene, kit, sound);
  const look = createActionClock(LOOK.end), sailTap = createActionClock(2.2);
  const clock = createStoryClock({ settle: S.settle, reducedMotion });
  const story = createStoryTap({
    plan: LOOK_CINEMATIC, ready: () => clock.settled && !look.active,
    playing: () => look.active, start: () => { look.start(); sound('parting'); }, react: () => mother.onTap(),
  });
  let time = 0;

  function update(dt) {
    time += dt;
    const t = clock.update(dt), again = look.update(dt);
    const going = smooth(span(t, S.walk)), step = walk.progress(going);
    mother.object.position.set(...step.position);
    mother.object.rotation.y = going < 1 ? step.yaw : .1 * Math.sin(time * .4) - .25 * hold(t, S.wave, .5);
    const searching = Math.max(hold(t, S.look, .7), again < 0 ? 0 : hold(again, [.4, 3.6], .7));
    mother.pose(dt, {
      walk: hold(t, [S.walk[0], S.walk[1] - .3], .34), shade: searching,
      wave: .8 * hold(t, S.wave, .7), lowered: Math.max(.75 * hold(t, [S.sad[0], 30], .9), again < 0 ? 0 : .4 * hold(again, [3.4, 4.4], .4)),
    });
    // A passing sail crosses the sea while she watches: not Malin's.
    const x = ((16 - 2 * t + 60) % 120 + 120) % 120 - 60;
    boat.position.set(x, SEA_LEVEL + .2 + .04 * Math.sin(time * 1.6), 14 + .02 * x);
    boat.rotation.y = Math.PI + .06 * Math.sin(time * .9);
    const gust = sailTap.update(dt);
    canvas.scale.y = 1 + (gust < 0 ? 0 : .15 * Math.sin(Math.PI * gust / 2.2));
    canvas.rotation.y = .1 * Math.sin(time * 1.4);
    sun.position.y = 5.2 - 1.6 * smooth(span(t, [0, S.settle]));
    fronds.forEach((crown, i) => { crown.rotation.z = .04 * Math.sin(time * .8 + i); });
    gulls.update(dt);
    crab.update(dt);
    if (clock.active && clock.passed(S.wave[0])) sound('greet');
    if (clock.active && clock.passed(S.sad[0])) sound('parting');
  }
  function reset() {
    time = 0;
    clock.reset();
    look.reset();
    story.reset();
    sailTap.reset();
    mother.reset();
    gulls.reset();
    crab.reset();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({
    update, reset,
    tapTargets: [
      { ...mother, cinematic: story.cinematic, onTap: story.onTap }, gulls, crab,
      { id: 'passing-boat', object: boat, onTap() { sailTap.start(); sound('sail'); } },
    ].map(toTapTarget),
  });
}
