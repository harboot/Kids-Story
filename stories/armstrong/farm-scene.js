import { createFarmFilm } from './farm-watch.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { neilPose } from './camera.js';
import { createCrowd, crowdGround } from './crowd.js';
import { FARM_PLACES, createFarmFriends, farmFriendsGround } from './farm-friends.js';
import { createDusk, createFarm } from './farm.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson, townLook } from './people.js';
import { shapesOf } from './props.js';
import { FARM_FOLK } from './visitors.js';

// Scene 10, "Good Night, Moon Friend" (the 1970s): on his farm in Ohio Neil walks to his students,
// throws a paper plane round them, and looks up at the Moon, which winks. Every tap on Neil is the
// next game: the paper plane again, a story about the Moon, or a cloud of fireflies.
const clamp = u => Math.max(0, Math.min(1, u));
export const FARM_STEPS = Object.freeze({ walk: [.4, 3.6], hello: [3.6, 4.8], fly: [5, 9.4], cheer: [8.4, 10], look: [9.6, 12.2], settle: 13.2 });
const S = FARM_STEPS, FROM = Object.freeze([-.4, -7]);
/** The paper plane's loop from Neil's hand (`u` 0..1) and back to it. */
export function planeAt(u) {
  const a = smooth(clamp(u)) * Math.PI * 2;
  return { x: 1.15 + 2.8 * Math.sin(a), y: 1.05 + 2.7 * Math.sin(a / 2) ** 2, z: .4 - 3 * (1 - Math.cos(a)) / 2, yaw: Math.atan2(2.8 * Math.cos(a), -1.5 * Math.sin(a)) };
}
const folkGround = crowdGround(FARM_FOLK);
export const openFarmGround = (x, z) => Math.max(farmFriendsGround(x, z), folkGround(x, z));
export const FARM_POSE = neilPose([0, 0, 0], { orbitGround: openFarmGround });
export const FARM_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-6, 3, -18], angle: .2, distance: 17, height: 2.4 }, // the farm in the evening
    { t: 3.4, look: [0, 1.4, -.6], angle: .15, distance: 7.6, height: 1.4 }, // Neil comes to his students
    { t: 6, look: [0, 2, -.8], angle: -.3, distance: 8, height: 1.4 }, { t: 8.4, look: [0, 2.2, -1], angle: .3, distance: 8.4, height: 1.6 }, // the paper plane
    { t: 11, look: [-2.6, 4.2, -8], angle: .24, distance: 12, height: -1.6 }, // the Moon is still there
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['plane', 'story', 'fireflies']),
  plane: Object.freeze({ end: 8, throw: [.6, 2], fly: [1, 5.8], cheer: [5.2, 6.4] }),
  story: Object.freeze({ end: 8, point: [.6, 4], wink: [2.2, 5.2], cheer: [4.8, 6] }),
  fireflies: Object.freeze({ end: 8, wave: [.8, 3.4], glow: [1.4, 5.4], cheer: [4.8, 6] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  plane: view(8.2, { t: 1.8, look: [0, 2.2, -.8], angle: .35, distance: 8.4, height: 1.4 }, { t: 5.4, look: [0, 2.2, -.8], angle: -.3, distance: 8.6, height: 1.6 }),
  story: view(8.2, { t: 2, look: [-2.6, 4, -8], angle: .26, distance: 12, height: -1.5 }, { t: 5.2, look: [-3, 4.4, -8], angle: .22, distance: 12.4, height: -1.7 }),
  fireflies: view(8.2, { t: 2, look: [0, 2.2, -1], angle: -.4, distance: 9.4, height: 1.8 }, { t: 5.4, look: [0, 2.6, -1], angle: .35, distance: 9.8, height: 2 }),
});

export function createFarmScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'farm'), ...FARM_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x2a3060, fog: [70, 190], fogColor: 0x7a5a8a, hemisphere: [0xd8d0ff, 0x4a5a38, 1.9], sun: { color: 0xffc890, intensity: 2, position: [-7, 8, 9] } });
  const sound = createStorySound(audio);
  createDusk(THREE, scene);
  createFarm(THREE, scene, kit, { keep: [...Object.values(FARM_PLACES).map(([x, z]) => [x, z, 1.4]), ...FARM_FOLK.flatMap(entry => (entry.path ?? [entry.at]).map(([x, z]) => [x, z, .8]))] });
  const friends = createFarmFriends(THREE, scene, kit, { sound });
  const neil = createPerson(THREE, scene, kit, 'astronaut', { x: 0, z: 0, yaw: .1, sound, look: townLook('man', 0, '#3f6a9a', { name: 'Neil', height: 2.06, headSize: 1.22, hair: '#c89a48', eye: '#3f86c8' }) });
  const crowd = createCrowd(THREE, scene, kit, FARM_FOLK, { sound }), sparkles = createSparkles(THREE, scene, { count: 60, fog: false });
  // The paper plane.
  const plane = addGroup(THREE, scene, 'Paper plane'), fold = shapesOf(THREE, kit)(addGroup(THREE, plane, 'Folded paper'));
  for (const s of [-1, 1]) fold.box(0xfff4dc, s * .26, .04, -.05, .52, .025, .62).rotation.set(0, -s * .45, s * .18);
  fold.box(0xe8d8b8, 0, -.07, 0, .04, .18, .85); fold.cone(0xd8452e, 0, 0, .47, .06, .18, 6).rotation.x = Math.PI / 2;
  const hit = createHitBox(THREE, plane, { y: 0, radius: .9, name: 'Paper plane hit area' });

  let storyTime = 0, passed = () => false;
  const film = createFarmFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => !film.playing && !trick.active;
  let next = 0, now = TRICKS.order[0], heading = 0, toss = 0;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint });
  /** The plane along its loop; outside (0, 1) it rests in Neil's hand. */
  function fly(u) { const at = planeAt(u); plane.position.set(at.x, at.y, at.z); plane.rotation.y = u > 0 && u < 1 ? at.yaw : Math.PI / 2; plane.scale.setScalar(1 + .6 * Math.sin(Math.PI * clamp(u))); } // small in his hand, never before his face
  function calm() {
    fly(0); resetTravel(neil.travel); neil.update(0); heading = .1; toss = 0;
    Object.assign(friends.state, { moon: 0, glow: 0 });
  }

  function opening(t, dt) {
    const w = smooth(clamp(span(t, S.walk))), u = clamp(span(t, S.fly));
    heading = turnToward(heading, t < S.walk[1] ? Math.atan2(-FROM[0], -FROM[1]) : .1, dt, 3);
    Object.assign(neil.travel, { weight: 1, x: FROM[0] * (1 - w), z: FROM[1] * (1 - w), yaw: heading, walk: .8 * hold(t, [.3, S.walk[1] - .6], .6), wave: hold(t, S.hello, .7) + hold(t, [10, 11.2], .8), point: hold(t, [S.fly[0] - .2, 6], .9) });
    if (t < S.walk[1]) { plane.position.set(neil.travel.x + 1.15, 1.05, neil.travel.z + .4); plane.rotation.y = Math.PI / 2; plane.scale.setScalar(1); } else fly(u);
    friends.state.moon = hold(t, [10.2, 12], .6); friends.state.glow = hold(t, [9.8, 11.8], 1);
    if (passed(.4)) sound('steps');
    if (passed(S.hello[0])) sound('hello');
    if (passed(S.fly[0])) sound('whoosh');
    if (passed(S.cheer[0])) { sound('cheer'); crowd.targets.forEach((entry, i) => { if (i < 6 && i % 2 === 0) entry.onTap(); }); }
    if (passed(S.look[0])) sound('moon');
    if (passed(10.4)) sparkle(0, 2.9, 0, 0xfff4b8, 20);
  }

  function work(n) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now];
    Object.assign(neil.travel, { weight: 1, x: 0, z: 0, yaw: .1 });
    if (now === 'plane') {
      neil.travel.point = hold(n, I.throw, .9); fly(clamp(span(n, I.fly))); neil.travel.cheer = hold(n, I.cheer, 1.2);
      if (trick.passed(I.fly[0])) sound('whoosh');
    } else if (now === 'story') { // look up there: that is where I walked
      neil.travel.point = hold(n, I.point, 1.1); friends.state.moon = hold(n, I.wink, .7); neil.travel.cheer = hold(n, I.cheer, 1.2);
      if (trick.passed(I.point[0])) sound('hello');
      if (trick.passed(I.wink[0])) sound('moon');
    } else {
      neil.travel.wave = hold(n, I.wave, .8); friends.state.glow = hold(n, I.glow, 1.2); neil.travel.cheer = hold(n, I.cheer, 1.2);
      if (trick.passed(I.glow[0])) sound('twinkle');
    }
    if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.9, 0, 0xffd23a); crowd.targets.forEach((entry, i) => { if (i < 6 && i % 2) entry.onTap(); }); }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = storyTime;
    if (film.playing) opening(t, step);
    else if (trick.update(step) >= 0 && trick.active) work(trick.t);
    else if (toss > 0) { toss = Math.max(0, toss - step); fly(1 - toss / 4); }
    passed = () => false;
    for (const thing of [neil, crowd, friends, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [ trick, neil, crowd, friends]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; calm(); heading = 0; update(0);
  }
  function reset() { film.reset(); resetPose(); }
  calm(); mergeColoredParts(THREE, scene);
  reset();
  return Object.assign(template.complete({ update, reset, music: MUSIC.farm, tapTargets: [
    { id: 'neil', object: neil.object, hit: neil.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...[{ id: 'paper-plane', object: plane, hit, onTap: () => { if (ready() && !toss) { toss = 4; sound('whoosh'); } } }, ...crowd.targets, ...friends.targets].map(({ id, object, hit: box, onTap }) => ({ id, object, hit: box, onTap })),
  ].map(toTapTarget) }), { watch: film });
}
