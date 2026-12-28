import { createWaitingFilm, waitingStoryAt } from './waiting-watch.js';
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
import { createGulls } from './gulls.js';
import { createHeadland, headlandGround, SEA_LEVEL, WATCH_SPOT } from './headland.js';
import { metadata } from './metadata.js';
import { createBoat } from './village.js';

// Scene 5: back home, Ibu walks out to the headland at sunset, shades her eyes and
// watches a sail go by. She waves, hoping, but it is not Malin, and she lowers her head.
export const WAITING_STEPS = Object.freeze({
  walk: [.6, 3.8], look: [4.2, 6.6], wave: [6.8, 8], sad: [8.4, 11.6], settle: 11.8,
});
const S = WAITING_STEPS;
const walk = createPathMover([[-2.7, 0, -4.2], [-2.5, 0, -1.2], [-1.2, 0, 1.6], WATCH_SPOT]);
export const WAITING_POSE = heroPose({ hero: WATCH_SPOT, angle: -2.1 });
export const LOOK = Object.freeze({ end: 4.4 });
export const LOOK_CINEMATIC = Object.freeze({
  duration: 5, fromPose: true, absolute: true,
  keys: [{ t: 1.2, look: [.3, 1.45, 3.3], angle: .35, distance: 3.4, height: .35 }, { t: 3.6, look: [.3, 1.45, 3.3], angle: .15, distance: 3.6, height: .4 }],
});
export const waitingGround = headlandGround;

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
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'waiting'), renderScene: scene, ...WAITING_POSE });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const sound = createCueSound(audio, SOUNDS);
  const { fronds, sun, sky } = createHeadland(THREE, scene, kit, { mood: 'dusk' });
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

  let motherYaw = 0;
  // The story, played by the film (waiting-watch.js); at rest it is already over.
  let filmAt = 0, storyAt = 0, was = 0;

  function update(dt) {
    was = storyAt;
    if (film.playing) storyAt = waitingStoryAt(filmAt);
    time += dt;
    sky(reducedMotion() ? 0 : time);
    const t = film.playing ? storyAt : clock.update(dt), again = look.update(dt);
    const passed = film.playing ? step => was < step && storyAt >= step : clock.passed;
    const going = smooth(span(t, S.walk)), step = walk.progress(going);
    mother.object.position.set(...step.position);
    const heading = going < 1 ? step.yaw : .1 * Math.sin(time * .4) - .25 * hold(t, S.wave, .5);
    motherYaw = dt > 0 ? turnToward(motherYaw, heading, dt, 3) : heading;
    mother.object.rotation.y = motherYaw;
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
    if (!reducedMotion() && passed(S.wave[0])) sound('greet');
    if (!reducedMotion() && passed(S.sad[0])) sound('parting');
  }
  function rewind() {
    filmAt = storyAt = was = 0;
    time = 0;
    clock.reset();
    look.reset();
    story.reset();
    sailTap.reset();
    mother.reset();
    gulls.reset();
    crab.reset();
  }
  const film = createWaitingFilm({ at: value => { filmAt = value; }, start() { rewind(); update(0); } });
  function reset() {
    film.reset();
    rewind();
    clock.update(S.settle);
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return Object.assign(template.complete({
    update, reset, music: MUSIC.waiting,
    tapTargets: [
      { ...mother, cinematic: story.cinematic, onTap: story.onTap }, gulls, crab,
      { id: 'passing-boat', object: boat, onTap() { sailTap.start(); sound('sail'); } },
    ].map(toTapTarget),
  }), { watch: film });
}
