import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { isaacPose } from './camera.js';
import { metadata } from './metadata.js';
import { createModelMill } from './mill.js';
import { createMiller } from './miller.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { arc, lerp } from './props.js';
import { createRooftop, roofGround } from './rooftop.js';
import { addSky } from './sky.js';

// Scene 2, "The Little Windmill": on a roof in Grantham the sails of Isaac's model spin in
// the wind. The wind drops and they stop. Isaac thinks, points, and Miller hops into the
// treadwheel and runs: round go the sails again. Every other tap on Isaac shows it again.
export const WINDMILL_LAYOUT = Object.freeze({
  isaac: Object.freeze({ x: 0, z: .5, yaw: .05 }), mill: Object.freeze({ x: -2.35, z: -.55, yaw: .2 }),
  wheel: Object.freeze([2.3, -.2]), waiting: Object.freeze([1.15, 2]),
});
const L = WINDMILL_LAYOUT, IN_WHEEL = Object.freeze([L.wheel[0] - .05, .22, L.wheel[1]]);
export const WINDMILL_STEPS = Object.freeze({ wave: [1.6, 3.2], still: 4.2, think: [4.8, 6.2], point: [6.1, 7.2], hop: [6.8, 8.6], run: [8.7, 13], cheer: [10.4, 12.6], settle: 13.8 });
const S = WINDMILL_STEPS;
export const windmillGround = (x, z) => Math.max(roofGround(x, z),
  Math.hypot(x - L.mill.x, z - L.mill.z) < 1.5 ? 3.3 : Math.hypot(x - L.wheel[0], z - L.wheel[1]) < 1.4 ? 2.8 : 0);
export const WINDMILL_POSE = isaacPose([L.isaac.x, 1.25, L.isaac.z], { orbitGround: windmillGround });
export const WINDMILL_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-2.2, 1.9, -.5], angle: .35, distance: 5, height: .5 }, // round and round
    { t: 2.4, look: [-.6, 1.35, .3], angle: .1, distance: 4.6, height: .9 }, // the boy who built it
    { t: 4.6, look: [-1.9, 1.8, -.4], angle: .05, distance: 4.6, height: .6 }, // it stops
    { t: 6.3, look: [0, 1.4, .5], angle: -.05, distance: 3.8, height: .6 }, // hmm
    { t: 8.4, look: [1.7, 1, .4], angle: -.3, distance: 4.4, height: 1.3 }, // in you go, Miller
    { t: 10.4, look: [.2, 1.5, -.2], angle: -.05, distance: 6.4, height: 1.6 }, // and round they go
    { t: 12.4, look: [0, 1.5, -.2], angle: .1, distance: 6, height: 1.5 },
  ],
});
export const WIND_STORY = Object.freeze({ end: 7.4, still: [0, 5.6], think: [.5, 1.6], point: [1.5, 2.4], run: [2.2, 6], cheer: [3.6, 5.6] });
export const WIND_CINEMATIC = Object.freeze({ duration: 7.6, fromPose: true, absolute: true,
  keys: [{ t: 1.2, look: [0, 1.5, .4], angle: .1, distance: 4.4, height: .7 }, { t: 3.4, look: [1.4, 1.3, 0], angle: -.28, distance: 5, height: 1.2 }, { t: 6, look: [0, 1.6, -.2], angle: .12, distance: 6.2, height: 1.4 }] });

export function createWindmillScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'windmill'), ...WINDMILL_POSE, renderScene: scene, intro: WINDMILL_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xbfe2f8, fog: [42, 108], fogColor: 0xdcecf8, hemisphere: [0xf4faff, 0x9a8a6a, 2.1], sun: { color: 0xfff0d0, intensity: 2, position: [6, 10, 8] } });
  const sound = createStorySound(audio), sky = addSky(THREE, scene, { top: 0x5a9ce0, mid: 0xa8d4f4, horizon: 0xeef6fc, sun: { direction: [-.6, .5, -.6], color: 0xfff6c8, size: 5 }, cloud: 0xffffff, shade: 0x9098a8 });
  const roof = createRooftop(THREE, scene, kit, { sound });
  const mill = createModelMill(THREE, scene, kit, { ...L.mill, wheelAt: L.wheel, sound });
  const isaac = createPerson(THREE, scene, kit, 'isaac', { ...L.isaac, sound }), miller = createMiller(THREE, scene, kit, { x: L.waiting[0], z: L.waiting[1], yaw: -.5, sound });
  const sparkles = createSparkles(THREE, scene, { count: 60 });
  const way = createPathMover([[L.waiting[0], 0, L.waiting[1]], [L.wheel[0] - .3, 0, 1.1], [IN_WHEEL[0], 0, IN_WHEEL[2]]]);
  const point = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 12) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: 1.2, tint });
  const top = [L.mill.x, 2.6, L.mill.z + .6];

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !isaac.busy || reducedMotion(), onSettle() { resetTravel(isaac.travel); home(); } });
  const windStory = createActionClock(WIND_STORY.end, { onEnd() { resetTravel(isaac.travel); miller.run = miller.cheer = 0; roof.wind.strength = 1; } });
  const story = createStoryTap({ plan: WIND_CINEMATIC, ready: () => clock.settled && !windStory.active && !isaac.busy, playing: () => windStory.active,
    start: () => windStory.start(), react: () => isaac.onTap() });
  let heading = L.isaac.yaw;

  /** Miller's place in the wheel, where he stays once play starts. */
  function home() {
    miller.object.position.set(...IN_WHEEL); miller.object.rotation.y = Math.PI / 2; miller.inWheel = true; miller.run = miller.cheer = 0; roof.wind.strength = 1;
  }

  function opening(t, dt) {
    const T = isaac.travel;
    // Turns to the windmill, then to the wheel.
    const want = t < S.wave[0] ? -1.1 : t < S.still ? L.isaac.yaw : t < S.think[0] + .2 ? -1.1 : t < S.point[0] ? L.isaac.yaw : t < S.cheer[0] ? 1.2 : L.isaac.yaw;
    heading = t < .05 ? -1.1 : turnToward(heading, want, dt, 2.8);
    Object.assign(T, { weight: 1, ...L.isaac, yaw: heading, wave: hold(t, S.wave, .7), think: hold(t, S.think, .7), point: hold(t, S.point, .6), clap: hold(t, [8.9, 10.2], .7), cheer: hold(t, S.cheer, .7) });
    roof.wind.strength = 1 - smooth((t - S.still) / .8) * (1 - smooth((t - 12.8) / 1));
    const u = Math.max(0, Math.min(1, span(t, S.hop))), place = way.progress(smooth(u));
    miller.inWheel = u >= 1;
    miller.object.position.set(place.position[0], lerp(0, IN_WHEEL[1], smooth((u - .7) / .3)) + arc((u - .65) / .35, .35), place.position[2]);
    miller.object.rotation.y = u <= 0 ? -.5 : u < .86 ? place.yaw : lerp(place.yaw, Math.PI / 2, smooth((u - .86) / .14));
    miller.run = u > 0 && u < .9 ? .7 : hold(t, S.run, .7);
    miller.cheer = hold(t, [S.still + .6, S.hop[0] - .4], .5);
    if (clock.passed(.1)) sound('whirl');
    if (clock.passed(S.wave[0])) sound('hello');
    if (clock.passed(S.still + .2)) sound('stop');
    if (clock.passed(S.point[0])) sound('idea');
    if (clock.passed(S.hop[0])) sound('squeak');
    if (clock.passed(S.run[0])) { sound('wheel'); sparkle(L.wheel[0], 1.4, L.wheel[1] + .5, 0xffe07a); }
    if (clock.passed(S.run[0] + .8)) { sound('whirl'); sparkle(...top, 0xfff0b0, 16); }
    if (clock.passed(S.cheer[0])) sound('cheer');
  }

  function work(n, dt) {
    const T = isaac.travel, W = WIND_STORY;
    heading = turnToward(heading, n < W.think[0] ? -1.1 : n < W.point[0] ? L.isaac.yaw : n < W.cheer[0] ? 1.2 : L.isaac.yaw, dt, 2.8);
    Object.assign(T, { weight: 1, ...L.isaac, yaw: heading, think: hold(n, W.think, .7), point: hold(n, W.point, .6), cheer: hold(n, W.cheer, .7) });
    roof.wind.strength = 1 - hold(n, W.still, .9);
    miller.run = hold(n, W.run, .7);
    if (windStory.passed(.3)) sound('stop');
    if (windStory.passed(W.point[0])) sound('idea');
    if (windStory.passed(W.run[0])) { sound('wheel'); sound('squeak'); }
    if (windStory.passed(W.run[0] + .9)) { sound('whirl'); sparkle(...top, 0xfff0b0, 16); }
    if (windStory.passed(W.cheer[0])) sound('cheer');
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step);
    else { const n = windStory.update(step); if (windStory.active) work(n, step); }
    for (const thing of [isaac, miller, roof, sky, sparkles]) thing.update(step);
    mill.update(step, { wind: roof.wind.strength * .55 + (clock.settled ? 0 : .45 * roof.wind.strength), run: miller.inWheel ? miller.speed : 0 });
  }
  function reset() {
    for (const thing of [clock, windStory, story, isaac, miller, roof, mill, sky]) thing.reset();
    sparkles.clear(); heading = -1.1; miller.inWheel = false; miller.object.position.set(L.waiting[0], 0, L.waiting[1]); miller.object.rotation.y = -.5; update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.windmill, tapTargets: [
    { ...targetOf(isaac), id: 'isaac', cinematic: story.cinematic, onTap: story.onTap },
    ...[miller, mill.target, ...roof.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
