import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts, mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { christopherPose } from './camera.js';
import { createCrowd, crowdGround } from './crowd.js';
import { createIsland } from './island.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { createRain, createUnfairFriends, friendsGround } from './unfair-friends.js';
import { UNFAIR_FOLK } from './townsfolk.js';

// Scene 9, "What Was Not Fair": the same village years later, grey and quiet in a soft rain.
// Many ships lie far out. People carry heavy loads and do not smile; a child walks to the
// mother and they hold each other. No violence is shown, and no tap is a joke: every tap on
// the child is the next of three quiet moments, a hug, a look at the sky, a seed in the earth.
export const UNFAIR_LAYOUT = Object.freeze({ child: Object.freeze({ x: 0, z: 0, yaw: .1 }), start: Object.freeze({ x: .8, z: -4 }), mother: Object.freeze({ x: -1.15, z: -.3 }) });
const L = UNFAIR_LAYOUT;
export const UNFAIR_STEPS = Object.freeze({ watch: [0, 4], walk: [4, 7.6], open: [6.8, 12.6], hug: [8, 12.4], settle: 13.8 });
const S = UNFAIR_STEPS;
const folkGround = crowdGround(UNFAIR_FOLK);
export const unfairGround = (x, z) => Math.max(friendsGround(x, z), folkGround(x, z), Math.hypot(x - L.mother.x, z - L.mother.z) < .8 ? 2.3 : -1);
export const UNFAIR_POSE = christopherPose([0, 0, 0], { orbitGround: unfairGround });
export const UNFAIR_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [3, 3, -18], angle: -.2, distance: 14, height: 2.6 }, // many ships
    { t: 4, look: [.6, 1.2, -3.4], angle: .4, distance: 6, height: 2.6 }, // the child watches
    { t: 8, look: [-.5, 1.4, -.2], angle: -.3, distance: 5.4, height: 2.2 }, // to mother
    { t: 11, look: [-.6, 1.4, -.2], angle: .3, distance: 4.6, height: 1.6 }, // they hold each other
    { t: 12.8, look: [-.3, 1.3, 0], angle: .1, distance: 5.6, height: 2.2 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['hug', 'sky', 'seed']),
  hug: Object.freeze({ end: 7.6, step: [.4, 6.4], hug: [1.6, 6] }),
  sky: Object.freeze({ end: 7.8, lift: [.8, 5.8], lull: [1.4, 6.2] }),
  seed: Object.freeze({ end: 7.8, walk: [.4, 6.6], bow: [1.8, 4.6] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  hug: view(7.8, { t: 2.2, look: [-.6, 1.4, -.2], angle: .25, distance: 4.6, height: 1.4 }, { t: 5.2, look: [-.6, 1.5, -.2], angle: -.3, distance: 5, height: 1.8 }),
  sky: view(8, { t: 2.2, look: [0, 2.6, -3], angle: .1, distance: 6, height: .9 }, { t: 5.4, look: [1, 3.4, -10], angle: -.2, distance: 9, height: 1.2 }),
  seed: view(8, { t: 2, look: [2, .8, 1.4], angle: -.6, distance: 4.8, height: 2.6 }, { t: 5.4, look: [2.4, .9, 1.6], angle: -.2, distance: 4.6, height: 2.4 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
const face = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);

export function createUnfairScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'unfair'), ...UNFAIR_POSE, renderScene: scene, intro: UNFAIR_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x9aa6b4, fog: [30, 100], hemisphere: [0xd0dcea, 0x7a7064, 2.1], sun: { color: 0xc8d4e4, intensity: 1.2, position: [4, 9, 4] } });
  const sound = createStorySound(audio), gently = name => sound(name === 'cheer' || name === 'hello' ? 'soft' : name);
  const { sea } = createIsland(THREE, scene, kit), rain = createRain(THREE, scene);
  const friends = createUnfairFriends(THREE, scene, kit, { sound });
  const child = createPerson(THREE, scene, kit, 'taino', { ...L.child, sound: gently });
  const family = addGroup(THREE, scene, 'Family', L.mother.x, 0, L.mother.z);
  const mother = createPerson(THREE, family, kit, 'mother', { yaw: face(L.mother, L.child), sound: gently, look: UNFAIR_FOLK.mother });
  mergeColoredParts(THREE, mother.object);
  const familyHit = createHitBox(THREE, family, { y: 1.1, radius: .8, name: 'Family hit area' });
  const crowd = createCrowd(THREE, scene, kit, UNFAIR_FOLK, { sound: gently });
  const sparkles = createSparkles(THREE, scene, { count: 40 });
  const walk = createPathMover([[L.start.x, 0, L.start.z], [1, 0, -1.6], [0, 0, 0]]);
  const sad = [child, mother, ...crowd.targets];
  for (const person of sad) person.mood = 'sad';

  const clock = createStoryClock({ settle: S.settle, reducedMotion, onSettle: calm });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => clock.settled && !trick.active;
  let next = 0, now = TRICKS.order[0], heading = Math.PI;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { gently('soft'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 10) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: .9, tint });
  function calm() {
    resetTravel(child.travel); resetTravel(mother.travel); rain.set(1);
    child.update(0); mother.update(0);
  }

  function opening(t, dt) {
    const way = walk.progress(smooth(part(t, S.walk))), walking = hold(t, [S.walk[0], S.walk[1] - .3], .5);
    const facing = walking > .05 ? way.yaw : t < S.walk[0] ? Math.PI : t < S.hug[1] ? face(L.child, L.mother) : L.child.yaw;
    heading = turnToward(heading, facing, dt);
    Object.assign(child.travel, { weight: 1, x: way.position[0], z: way.position[2], yaw: heading, walk: .7 * walking, hug: hold(t, S.hug, 1) });
    Object.assign(mother.travel, { hug: hold(t, S.open, 1.1), bow: .25 * hold(t, S.hug, 1) });
    if (clock.passed(.1)) sound('rain');
    if (clock.passed(S.walk[0])) sound('soft');
    if (clock.passed(S.hug[0] + .4)) sparkle(-.6, 2.2, -.2, 0xffd0a0);
  }

  function work(time) {
    if (time >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], travel = child.travel;
    Object.assign(travel, { weight: 1, x: 0, z: 0, yaw: L.child.yaw });
    if (now === 'hug') { // held close
      const near = hold(time, I.step, 1.1);
      Object.assign(travel, { x: -.35 * near, z: -.1 * near, yaw: L.child.yaw + (face(L.child, L.mother) - L.child.yaw) * near, hug: hold(time, I.hug, 1) });
      Object.assign(mother.travel, { hug: hold(time, I.hug, 1), bow: .25 * hold(time, I.hug, 1) });
      if (trick.passed(I.hug[0])) { sound('soft'); sparkle(-.6, 2.2, -.2, 0xffd0a0); }
    } else if (now === 'sky') { // the rain rests for a moment, and there is a little light
      travel.yaw = L.child.yaw + 2.9 * hold(time, I.lift, 1.2); travel.lift = .3 * hold(time, I.lift, 1);
      rain.set(1 - .85 * hold(time, I.lull, 1.4));
      if (trick.passed(I.lull[0])) sound('soft');
      if (trick.passed(I.lull[0] + 1.6)) sparkle(.4, 3, -2, 0xfff0c0, 14);
    } else { // one seed, for tomorrow
      const there = hold(time, I.walk, 1.4), [gx, gz] = [2.3, 1.7], to = Math.atan2(gx, gz), going = Math.max(hold(time, [I.walk[0], I.walk[0] + 1.1], .4), hold(time, [I.walk[1] - 1.2, I.walk[1]], .4));
      Object.assign(travel, { x: gx * there, z: gz * there, yaw: turnToward(travel.yaw, time < I.walk[1] - 1.3 ? (time < I.walk[0] + 1.3 ? to : 1.0) : L.child.yaw, 10), walk: .7 * going, bow: .9 * hold(time, I.bow, .8) });
      if (trick.passed(I.bow[0] + .6)) { friends.targets.find(entry => entry.id === 'garden').onTap(); sparkle(3.6, .9, 2.6, 0x9aff9a, 14); }
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step);
    else if (trick.update(step) >= 0 && trick.active) work(trick.t);
    for (const thing of [child, mother, crowd, friends, rain, sea, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, trick, child, mother, crowd, friends, rain, sea]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; heading = Math.PI; calm(); update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  const plain = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
  return template.complete({ update, reset, music: MUSIC.unfair, tapTargets: [
    { id: 'child', object: child.object, hit: child.hit, cinematic: story.cinematic, onTap: story.onTap },
    { id: 'family', object: family, hit: familyHit, onTap: () => mother.onTap() },
    ...[...crowd.targets, ...friends.targets].map(plain),
  ].map(toTapTarget) });
}
