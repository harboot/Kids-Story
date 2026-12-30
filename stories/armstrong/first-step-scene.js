import { createFirstStepFilm } from './first-step-watch.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { neilPose } from './camera.js';
import { createSkyEarth } from './earth.js';
import { createEagleFriends } from './eagle-friends.js';
import { EAGLE, createEagle } from './eagle.js';
import { createFlag } from './flag.js';
import { createSpaceSky } from './gemini.js';
import { metadata } from './metadata.js';
import { createMoonscape, moonscapeGround } from './moonscape.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { shapesOf } from './props.js';

// Scene 9, "One Small Step" (20 July 1969): Neil waves from the Eagle's porch, climbs down the
// ladder, hops into the grey dust, walks out leaving footprints and plants the flag. Nothing else
// is on the Moon yet. Every tap on Neil is the next game: slow Moon hops, the flag, the Earth.
export const STEP_LAYOUT = Object.freeze({ eagle: Object.freeze([-2.4, -4]), yaw: .35 });
const L = STEP_LAYOUT, F = EAGLE.floor;
/** A spot given in the lander's own frame, in the world. */
const onLander = (x, z) => [L.eagle[0] + x * Math.cos(L.yaw) + z * Math.sin(L.yaw), L.eagle[1] - x * Math.sin(L.yaw) + z * Math.cos(L.yaw)];
const PORCH = onLander(0, 1.75), FOOT = onLander(0, 2.9);
export const STEP_STEPS = Object.freeze({ hello: [.3, 1.6], climb: [1.6, 5], step: [5.8, 6.8], walk: [7, 9.4], plant: [9.6, 11], wave: [11, 12.1], cheer: [12, 13], settle: 13.6 });
const S = STEP_STEPS;
const clamp = u => Math.max(0, Math.min(1, u));
/** Where Neil is at `t`: porch, ladder, a little hop into the dust, then out to [0, 0]. */
export function stepAt(t) {
  const c = smooth(span(t, S.climb)), h = clamp(span(t, S.step)), w = smooth(span(t, S.walk));
  const low = [FOOT[0] * (1 - w), FOOT[1] * (1 - w)];
  return { x: PORCH[0] + (low[0] - PORCH[0]) * (t < S.walk[0] ? c : 1), z: PORCH[1] + (low[1] - PORCH[1]) * (t < S.walk[0] ? c : 1), y: F - (F - .35) * c - .35 * smooth(h) + .4 * Math.sin(Math.PI * h) };
}
export const FLAG = Object.freeze([1.15, -.35]);
export const openStepGround = (x, z) => Math.max(moonscapeGround(x, z), Math.hypot(x - FLAG[0], z - FLAG[1]) < .8 ? 3.3 : 0);
export const STEP_POSE = neilPose([0, 0, 0], { orbitGround: openStepGround });
const near = (t, angle, distance, height, up = 1.2) => { const p = stepAt(t); return Object.freeze({ t, look: Object.freeze([p.x, p.y + up, p.z]), angle, distance, height }); };
export const STEP_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    near(0, .5, 10, 1), near(1.6, .55, 7, .8), // hello from the porch
    near(3.4, .9, 6.4, 1), near(5.6, .7, 6, .9), // down the ladder
    near(6.8, .25, 5, 1.8, .5), // one small step
    near(8.6, .1, 6.4, 1.4), near(10.4, 0, 7.4, 1.2), near(12.6, .1, 6.8, 1.4),
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['hop', 'flag', 'earth']),
  hop: Object.freeze({ end: 8, jumps: [.6, 5.4], cheer: [5.4, 6.4] }),
  flag: Object.freeze({ end: 8, point: [.8, 3.6], ripple: [1.2, 5], cheer: [4.8, 6] }),
  earth: Object.freeze({ end: 8, wave: [1, 3.6], cheer: [4.8, 6] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  hop: view(8.2, { t: 1.8, look: [0, 1.6, 0], angle: .4, distance: 6.6, height: .6 }, { t: 5.4, look: [0, 1.6, 0], angle: -.3, distance: 6.8, height: .8 }),
  flag: view(8.2, { t: 2, look: [.6, 2, -.2], angle: .3, distance: 6.8, height: .8 }, { t: 5, look: [.6, 2, -.2], angle: -.25, distance: 7, height: 1 }),
  earth: view(8.2, { t: 2, look: [-1.4, 6.6, -6.8], angle: .08, distance: 16.8, height: -2.6 }, { t: 5.4, look: [-1.5, 6.9, -7], angle: .16, distance: 17, height: -2.8 }),
});

export function createFirstStepScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'first-step'), ...STEP_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x070c22, hemisphere: [0xf4f8ff, 0x5a6488, 1.8], sun: { color: 0xfff0d0, intensity: 2.3, position: [8, 9, 9] } });
  const sound = createStorySound(audio);
  createSpaceSky(THREE, scene); createMoonscape(THREE, scene, kit);
  const friends = createEagleFriends(THREE, scene, kit, { sound }), earth = createSkyEarth(THREE, scene, { sound }), eagle = createEagle(THREE, scene, kit);
  eagle.object.position.set(L.eagle[0], 0, L.eagle[1]); eagle.object.rotation.y = L.yaw;
  const neil = createPerson(THREE, scene, kit, 'astronaut', { x: 0, z: 0, yaw: .1, sound });
  const flag = createFlag(THREE, scene, kit, { sound });
  const sparkles = createSparkles(THREE, scene, { count: 60, fog: false });
  // The trail of prints from the foot of the ladder, one for every step.
  const prints = Array.from({ length: 7 }, (_, i) => { const u = (i + .5) / 7, one = addGroup(THREE, scene, 'Step print', FOOT[0] * (1 - u) + (i % 2 ? .22 : -.22), 0, FOOT[1] * (1 - u)), o = shapesOf(THREE, kit)(one); one.rotation.y = Math.atan2(-FOOT[0], -FOOT[1]); o.ball(0x6a6f7a, 0, .02, 0, .14, .03, .25); for (let k = -1; k <= 1; k++) o.box(0x565b66, 0, .055, k * .12, .2, .01, .04); return one; });

  let storyTime = 0, passed = () => false;
  const film = createFirstStepFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => !film.playing && !trick.active;
  let next = 0, now = TRICKS.order[0], heading = Math.PI;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint });
  const show = n => prints.forEach((one, i) => { one.visible = i < n; });
  /** The flag: not there at first, carried out in Neil's hand, then pushed into the dust (`u` 0..1). */
  function carry(held, u) {
    flag.object.visible = held;
    const [x, , z] = [neil.travel.x ?? 0, 0, neil.travel.z ?? 0], v = smooth(u);
    flag.object.position.set((x + .62) * (1 - v) + FLAG[0] * v, .55 * (1 - v) + .25 * Math.sin(Math.PI * v), (z + .2) * (1 - v) + FLAG[1] * v);
  }
  function calm() {
    show(7); resetTravel(neil.travel); neil.object.position.y = 0; neil.update(0); heading = .1; carry(true, 1); flag.ripple = 0;
  }

  function opening(t, dt) {
    const at = stepAt(t), w = clamp(span(t, S.walk)), climbing = t > S.climb[0] && t < S.climb[1];
    // Down the ladder he faces the lander, as the astronauts did.
    heading = turnToward(heading, t < S.climb[0] - .3 ? L.yaw : t < S.step[1] ? L.yaw + Math.PI : w < 1 ? Math.atan2(-FOOT[0], -FOOT[1]) : .1, dt, 4);
    Object.assign(neil.travel, { weight: 1, x: at.x, z: at.z, yaw: heading, walk: climbing ? hold(t, [S.climb[0], S.climb[1] - .4], .4) : hold(t, [S.walk[0], S.walk[1] - .4], .4), wave: hold(t, S.hello, .5) + hold(t, S.wave, .5), point: hold(t, S.plant, .5), cheer: hold(t, S.cheer, .5) });
    neil.object.position.y = at.y;
    carry(t >= S.walk[0], clamp(span(t, S.plant))); flag.ripple = hold(t, [S.plant[1], S.cheer[1] - .4], .4);
    show(t < S.walk[0] ? (t >= S.step[1] ? 1 : 0) : 1 + Math.floor(w * 6));
    if (passed(S.hello[0])) sound('hello');
    for (let i = 0; i < 4; i++) if (passed(S.climb[0] + i * .85)) sound('count');
    if (passed(S.step[1])) { sound('pop'); sparkle(FOOT[0], .4, FOOT[1], 0xfff4d8, 22); }
    if (passed(S.walk[0] + .2)) sound('steps');
    if (passed(S.plant[1])) { sound('rustle'); sparkle(FLAG[0], .4, FLAG[1], 0xfff4d8, 18); }
    if (passed(S.cheer[0])) sound('cheer');
  }

  function work(n) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now];
    Object.assign(neil.travel, { weight: 1, x: 0, z: 0, yaw: .1 });
    if (now === 'hop') { // three long, slow jumps: everything weighs little on the Moon
      const u = clamp(span(n, I.jumps)); neil.object.position.y = .9 * Math.abs(Math.sin(u * Math.PI * 3)); neil.travel.fly = .5 * hold(n, [I.jumps[0], I.jumps[1] - .6], .6);
      for (let i = 0; i < 3; i++) if (trick.passed(I.jumps[0] + i * 1.6)) sound('puff');
    } else if (now === 'flag') {
      neil.travel.point = hold(n, I.point, 1.1); neil.travel.yaw = .1 + .9 * hold(n, I.point, 1.1); flag.ripple = hold(n, I.ripple, .9);
      if (trick.passed(I.point[0])) sound('rustle');
    } else {
      neil.travel.wave = hold(n, I.wave, .8);
      if (trick.passed(I.wave[0])) earth.target.onTap();
    }
    neil.travel.cheer = hold(n, I.cheer, 1.2);
    if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.8, 0, 0xffd23a); }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = storyTime;
    if (film.playing) opening(t, step);
    else if (trick.update(step) >= 0 && trick.active) work(trick.t);
    passed = () => false;
    for (const thing of [eagle, neil, flag, friends, earth, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [ trick, neil, flag, eagle, friends, earth]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; calm(); heading = L.yaw; update(0);
  }
  function reset() { film.reset(); resetPose(); }
  calm(); mergeColoredParts(THREE, scene);
  reset();
  return Object.assign(template.complete({ update, reset, music: MUSIC['first-step'], tapTargets: [
    { id: 'neil', object: neil.object, hit: neil.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...[{ id: 'flag', object: flag.object, hit: flag.hit, onTap: () => flag.tap() }, { id: 'eagle', object: eagle.object, hit: eagle.hit, onTap: () => { sound('puff'); } }, ...friends.targets, earth.target].map(({ id, object, hit, onTap }) => ({ id, object, hit, onTap })),
  ].map(toTapTarget) }), { watch: film });
}
