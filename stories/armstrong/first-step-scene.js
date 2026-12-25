import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { neilPose } from './camera.js';
import { createEagleFriends, eagleFriendsGround } from './eagle-friends.js';
import { EAGLE, createEagle } from './eagle.js';
import { createSpaceSky } from './gemini.js';
import { metadata } from './metadata.js';
import { createMoonscape, moonscapeGround } from './moonscape.js';
import { MUSIC } from './music.js';
import { createPerson, townLook } from './people.js';
import { shapesOf } from './props.js';
import { createSurfaceFriends, surfaceGround } from './surface-friends.js';

// Scene 9, "One Small Step" (20 July 1969): Neil waves from the Eagle's porch, climbs down the
// ladder, hops into the grey dust and walks out, leaving footprints. Buzz watches from above.
// Every tap on Neil is the next game: slow Moon hops, a look at the footprint, a wave to the Earth.
export const STEP_LAYOUT = Object.freeze({ eagle: Object.freeze([-2.4, -4]), yaw: .35 });
const L = STEP_LAYOUT, F = EAGLE.floor;
/** A spot given in the lander's own frame, in the world. */
const onLander = (x, z) => [L.eagle[0] + x * Math.cos(L.yaw) + z * Math.sin(L.yaw), L.eagle[1] - x * Math.sin(L.yaw) + z * Math.cos(L.yaw)];
const PORCH = onLander(0, 1.55), FOOT = onLander(0, 2.9);
export const STEP_STEPS = Object.freeze({ hello: [.3, 1.6], climb: [1.6, 5], step: [5.8, 6.8], walk: [7, 9.6], wave: [10, 11.2], cheer: [11.4, 12.4], settle: 13.2 });
const S = STEP_STEPS;
const clamp = u => Math.max(0, Math.min(1, u));
/** Where Neil is at `t`: porch, ladder, a little hop into the dust, then out to [0, 0]. */
export function stepAt(t) {
  const c = smooth(span(t, S.climb)), h = clamp(span(t, S.step)), w = smooth(span(t, S.walk));
  const low = [FOOT[0] * (1 - w), FOOT[1] * (1 - w)];
  return { x: PORCH[0] + (low[0] - PORCH[0]) * (t < S.walk[0] ? c : 1), z: PORCH[1] + (low[1] - PORCH[1]) * (t < S.walk[0] ? c : 1), y: F - (F - .35) * c - .35 * smooth(h) + .4 * Math.sin(Math.PI * h) };
}
export const openStepGround = (x, z) => Math.max(moonscapeGround(x, z), eagleFriendsGround(x, z), surfaceGround(x, z));
export const STEP_POSE = neilPose([0, 0, 0], { orbitGround: openStepGround });
const near = (t, angle, distance, height, up = 1.2) => { const p = stepAt(t); return Object.freeze({ t, look: Object.freeze([p.x, p.y + up, p.z]), angle, distance, height }); };
export const STEP_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    near(0, .5, 10, 1), near(1.6, .55, 7, .8), // hello from the porch
    near(3.4, .9, 6.4, 1), near(5.6, .7, 6, .9), // down the ladder
    near(6.8, .25, 5, 1.8, .5), // one small step
    near(8.6, .1, 6.4, 1.4), near(10.4, 0, 6.8, 1), near(12.4, .1, 6, 1.4),
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['hop', 'print', 'earth']),
  hop: Object.freeze({ end: 8, jumps: [.6, 5.4], cheer: [5.4, 6.4] }),
  print: Object.freeze({ end: 8, go: [.4, 2.6], point: [2.8, 4], back: [4.6, 6.8] }),
  earth: Object.freeze({ end: 8, wave: [1, 3.6], wink: [2.4, 5.2], cheer: [4.8, 6] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  hop: view(8.2, { t: 1.8, look: [0, 1.6, 0], angle: .4, distance: 6.6, height: .6 }, { t: 5.4, look: [0, 1.6, 0], angle: -.3, distance: 6.8, height: .8 }),
  print: view(8.2, { t: 2, look: [1.6, .7, 1.2], angle: .2, distance: 5.6, height: 2.6 }, { t: 5, look: [1.6, .7, 1.2], angle: -.2, distance: 5.8, height: 2.4 }),
  earth: view(8.2, { t: 2, look: [6, 5.4, -12], angle: -.42, distance: 17, height: -2.6 }, { t: 5.4, look: [6.4, 5.8, -12], angle: -.46, distance: 17.4, height: -2.8 }),
});
const [PX, PZ] = [2.6, 2.2];
/** Where Neil stands to look at the big footprint. */
const BY_PRINT = [1.2, 1.3];

export function createFirstStepScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'first-step'), ...STEP_POSE, renderScene: scene, intro: STEP_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x070c22, hemisphere: [0xf4f8ff, 0x5a6488, 1.8], sun: { color: 0xfff0d0, intensity: 2.3, position: [8, 9, 9] } });
  const sound = createStorySound(audio);
  createSpaceSky(THREE, scene); createMoonscape(THREE, scene, kit);
  const friends = createEagleFriends(THREE, scene, kit, { sound }), gear = createSurfaceFriends(THREE, scene, kit, { sound }), eagle = createEagle(THREE, scene, kit);
  eagle.object.position.set(L.eagle[0], 0, L.eagle[1]); eagle.object.rotation.y = L.yaw;
  // The porch and the ladder down the front leg.
  const deck = shapesOf(THREE, kit)(addGroup(THREE, eagle.object, 'Ladder')); deck.box(0xaab6c4, 0, F - .12, 1.55, 1.3, .1, .9); const run = 1.35;
  for (const s of [-1, 1]) deck.pipe(0xd4dce4, s * .45, (F - .1) / 2 + .1, 2.45, .05, .05, Math.hypot(F - .3, run - .4), 8).rotation.x = -Math.atan2(run - .4, F - .3);
  for (let i = 0; i < 6; i++) deck.box(0xd4dce4, 0, .3 + i * .3, 2.92 - i * .187, .95, .06, .12);
  const neil = createPerson(THREE, scene, kit, 'astronaut', { x: 0, z: 0, yaw: .1, sound });
  const cabin = addGroup(THREE, eagle.object, 'Eagle cabin', .9, F, -.2);
  const buzz = createPerson(THREE, cabin, kit, 'buzz', { yaw: .1, sound, look: townLook('man', 0, '#eef2f8', { name: 'Buzz', dress: 'pressure', hair: '#c8a870', height: 1.74, headSize: 1.2 }) });
  const sparkles = createSparkles(THREE, scene, { count: 60, fog: false });
  // The trail of prints from the foot of the ladder, one for every step.
  const prints = Array.from({ length: 7 }, (_, i) => { const u = (i + .5) / 7, one = addGroup(THREE, scene, 'Step print', FOOT[0] * (1 - u) + (i % 2 ? .22 : -.22), 0, FOOT[1] * (1 - u)), o = shapesOf(THREE, kit)(one); one.rotation.y = Math.atan2(-FOOT[0], -FOOT[1]); o.ball(0x6a6f7a, 0, .02, 0, .14, .03, .25); for (let k = -1; k <= 1; k++) o.box(0x565b66, 0, .055, k * .12, .2, .01, .04); return one; });

  const clock = createStoryClock({ settle: S.settle, reducedMotion, onSettle: calm });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => clock.settled && !trick.active;
  let next = 0, now = TRICKS.order[0], heading = Math.PI, walked = 0;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint });
  const show = n => prints.forEach((one, i) => { one.visible = i < n; });
  function calm() {
    show(7); resetTravel(neil.travel); resetTravel(buzz.travel); neil.object.position.y = 0; heading = .1; walked = 0;
    for (const person of [neil, buzz]) person.update(0);
    Object.assign(friends.state, { moon: 0, cheer: 0 }); gear.state.print = 0;
  }

  function opening(t, dt) {
    const at = stepAt(t), w = clamp(span(t, S.walk)), climbing = t > S.climb[0] && t < S.climb[1];
    // Down the ladder he faces the lander, as the astronauts did.
    heading = turnToward(heading, t < S.climb[0] - .3 ? L.yaw : t < S.step[1] ? L.yaw + Math.PI : w < 1 ? Math.atan2(-FOOT[0], -FOOT[1]) : .1, dt, 4);
    Object.assign(neil.travel, { weight: 1, x: at.x, z: at.z, yaw: heading, walk: climbing ? hold(t, [S.climb[0], S.climb[1] - .4], .4) : hold(t, [S.walk[0], S.walk[1] - .4], .4), wave: hold(t, S.hello, .5) + hold(t, S.wave, .6), cheer: hold(t, S.cheer, .7) });
    neil.object.position.y = at.y;
    Object.assign(buzz.travel, { weight: 1, x: 0, z: 0, yaw: .1, wave: hold(t, [3, 4.6], .6), cheer: hold(t, [9.6, 11.4], .9) });
    show(t < S.walk[0] ? (t >= S.step[1] ? 1 : 0) : 1 + Math.floor(w * 6));
    friends.state.cheer = hold(t, [S.step[1], S.settle - 1], .6); friends.state.moon = hold(t, [10.4, 12], .5);
    if (clock.passed(S.hello[0])) sound('hello');
    for (let i = 0; i < 4; i++) if (clock.passed(S.climb[0] + i * .85)) sound('count');
    if (clock.passed(S.step[1])) { sound('pop'); sparkle(FOOT[0], .4, FOOT[1], 0xfff4d8, 22); }
    if (clock.passed(S.walk[0] + .2)) sound('steps');
    if (clock.passed(S.cheer[0])) sound('cheer');
  }

  function work(n, dt) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now];
    Object.assign(neil.travel, { weight: 1, x: 0, z: 0, yaw: .1 }); Object.assign(buzz.travel, { weight: 1, x: 0, z: 0, yaw: .1 });
    if (now === 'hop') { // three long, slow jumps: everything weighs little on the Moon
      const u = clamp(span(n, I.jumps)); neil.object.position.y = .9 * Math.abs(Math.sin(u * Math.PI * 3)); neil.travel.fly = .5 * hold(n, [I.jumps[0], I.jumps[1] - .6], .6);
      neil.travel.cheer = hold(n, I.cheer, 1.2); buzz.travel.cheer = neil.travel.cheer;
      for (let i = 0; i < 3; i++) if (trick.passed(I.jumps[0] + i * 1.6)) sound('puff');
    } else if (now === 'print') {
      const go = smooth(span(n, I.go)) - smooth(span(n, I.back)), moving = .7 * (hold(n, [I.go[0], I.go[1] - .6], .6) + hold(n, [I.back[0], I.back[1] - .6], .6));
      const to = n < I.go[1] ? Math.atan2(...BY_PRINT) : n < I.back[0] ? Math.atan2(PX - BY_PRINT[0], PZ - BY_PRINT[1]) : n < I.back[1] ? Math.atan2(-BY_PRINT[0], -BY_PRINT[1]) : .1;
      walked = turnToward(walked, to, dt, 5);
      Object.assign(neil.travel, { x: BY_PRINT[0] * go, z: BY_PRINT[1] * go, yaw: walked, walk: moving, point: hold(n, I.point, .9) }); gear.state.print = hold(n, [I.point[0], I.back[0]], .5);
      if (trick.passed(I.go[0])) sound('steps');
      if (trick.passed(I.point[0])) sound('twinkle');
    } else {
      neil.travel.wave = hold(n, I.wave, .8); neil.travel.cheer = hold(n, I.cheer, 1.2); buzz.travel.cheer = neil.travel.cheer; friends.state.moon = hold(n, I.wink, .7);
      if (trick.passed(I.wave[0])) friends.targets.find(entry => entry.id === 'earth').onTap();
      if (trick.passed(I.wink[0])) sound('moon');
    }
    if (trick.passed(I.cheer?.[0] ?? I.point[0])) sparkle(0, 2.8, 0, 0xffd23a);
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step);
    else if (trick.update(step) >= 0 && trick.active) work(trick.t, step);
    else walked = .1;
    for (const thing of [eagle, neil, buzz, friends, gear, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, trick, neil, buzz, eagle, friends, gear]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; calm(); heading = L.yaw; update(0);
  }
  calm(); mergeColoredParts(THREE, scene);
  reset();
  return template.complete({ update, reset, music: MUSIC['first-step'], tapTargets: [
    { id: 'neil', object: neil.object, hit: neil.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...[buzz, { id: 'eagle', object: eagle.object, hit: eagle.hit, onTap: () => { sound('puff'); } }, ...gear.targets, ...friends.targets].map(({ id, object, hit, onTap }) => ({ id, object, hit, onTap })),
  ].map(toTapTarget) });
}
