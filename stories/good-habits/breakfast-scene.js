import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createBreakfastFilm } from './breakfast-watch.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { FAR } from '../../core/outside.js';
import { createStorySound } from './audio.js';
import { momoPose } from './camera.js';
import { ROWS, createTreats } from './food.js';
import { createKitchenFriends, kitchenGround } from './kitchen-friends.js';
import { TABLE, createKitchen } from './kitchen.js';
import { metadata } from './metadata.js';
import { createMomo } from './momo.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { TAU, arc, createKit, hopSquash, lerp, shapesOf } from './props.js';

// Scene 2, "A Rainbow Breakfast": Kirana holds up some broccoli, and Momo hides behind the
// vegetable basket with a pot on his head. She lays a rainbow on the table, row by row; he comes to
// look, takes one tiny bite, and all the colours run through his wool. Every tap on Momo is the
// next taste: a carrot (orange, and he hops), broccoli (green, and his sprout shoots up), dragon
// fruit (pink, and he floats like a balloon).
export const BREAKFAST_LAYOUT = Object.freeze({ momo: Object.freeze({ x: 0, z: 0, yaw: .1 }), kirana: Object.freeze({ x: 2.3, z: .7, yaw: -.35 }), hide: Object.freeze([-3.6, -3.4]), pan: Object.freeze([-1.75, -2.9]), counter: Object.freeze([2.3, -3.4]) });
const L = BREAKFAST_LAYOUT;
export const BREAKFAST_STEPS = Object.freeze({ offer: [.2, 2.4], peek: [2.7, 3.7], walk: [3, 4.8], lay: [5, 7.7], drop: [7.5, 8.1], come: [7.7, 9.1], bite: [9.3, 10.5], colours: [10.3, 12.3], bloom: [12.2, 13], cheer: [12.5, 13.3], settle: 13.95 });
const S = BREAKFAST_STEPS;
export const breakfastGround = (x, z) => Math.max(kitchenGround(x, z), Math.hypot(x - L.kirana.x, z - L.kirana.z) < .7 ? 1.9 : 0);
export const BREAKFAST_POSE = momoPose([0, 0, 0], { orbitGround: breakfastGround, turnLimit: .7 });
export const BREAKFAST_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [2.1, 1.7, -3.6], angle: -.12, distance: 5, height: .9 }, // "look, broccoli!"
    { t: 2.4, look: [-3.2, 1.3, -2.6], angle: .25, distance: 5, height: 1.2 }, // who is hiding there?
    { t: 3.8, look: [-3.2, 1.3, -2.6], angle: .2, distance: 4.7, height: 1.2 },
    { t: 5.8, look: [.4, .9, 1.4], angle: .05, distance: 4.4, height: 1.9 }, // red, orange, yellow, green …
    { t: 7.6, look: [.2, 1, 1.2], angle: -.1, distance: 4.4, height: 1.8 },
    { t: 9.4, look: [0, 1.2, .3], angle: .05, distance: 4.9, height: 1 }, // one tiny bite
    { t: 12.6, look: [0, 1.6, 0], angle: .08, distance: 4.9, height: .8 }, // his second flower
  ],
});
/** The three tastes: what he eats, the colour of his wool, and what he does (`act`). */
export const TASTES = Object.freeze({ order: Object.freeze(['carrot', 'broccoli', 'dragonfruit']), tints: Object.freeze({ carrot: 0xff9a3c, broccoli: 0x58c04e, dragonfruit: 0xff6fae }),
  end: 8.3, fetch: [.1, 1.1], bites: Object.freeze([1.3, 1.9, 2.5]), dye: [2.4, 6.4], act: [3, 6.3], cheer: [6.7, 7.4] });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TASTE_CINEMATICS = Object.freeze({
  carrot: view(8.4, { t: 1.6, look: [0, 1.2, .3], angle: .15, distance: 5, height: .9 }, { t: 5.8, look: [0, 1.5, 0], angle: -.15, distance: 5.8, height: .8 }),
  broccoli: view(8.4, { t: 1.6, look: [0, 1.2, .3], angle: -.1, distance: 5, height: .9 }, { t: 5.4, look: [0, 1.9, 0], angle: .1, distance: 6, height: .4 }),
  dragonfruit: view(8.4, { t: 1.6, look: [0, 1.2, .3], angle: .15, distance: 5, height: .9 }, { t: 5, look: [0, 2.3, 0], angle: -.1, distance: 6.6, height: .2 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
const HAND = [.42, .98, 1.28], BOARD = [.1, TABLE.y + .3, TABLE.z]; // beside his mouth; on the table
const BRIM = 1.5; // how high the pot sits on his head
const toBoard = Math.atan2(-L.kirana.x, TABLE.z + .3 - L.kirana.z);

export function createBreakfastScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'breakfast'), ...BREAKFAST_POSE, framing: { far: FAR }, renderScene: scene });
  const kit = createKit(THREE, scene);
  setupSceneLighting(THREE, scene, { sky: 0xcdeeff, hemisphere: [0xfffaf0, 0xd0a888, 2.25], sun: { color: 0xffeecc, intensity: 1.9, position: [4, 8, 7] } });
  const sound = createStorySound(audio);
  createKitchen(THREE, scene, kit);
  const friends = createKitchenFriends(THREE, scene, kit, { sound }), treats = createTreats(THREE, scene, kit);
  const momo = createMomo(THREE, scene, kit, { sound }), kirana = createPerson(THREE, scene, kit, 'kirana', { ...L.kirana, sound }), sparkles = createSparkles(THREE, scene, { count: 80 });
  // The pot that is a very good hat; afterwards it lies on the floor.
  const hat = addGroup(THREE, scene, 'Pot hat'); { const { pipe } = shapesOf(THREE, kit)(hat); pipe(0x58b4d8, 0, .25, 0, .56, .66, .5, 18); pipe(0xfffaf0, 0, .04, 0, .68, .68, .08, 18); pipe(0x33211c, .85, .12, 0, .05, .05, .5, 7).rotation.z = Math.PI / 2; }
  const way = createPathMover([[L.counter[0], 0, L.counter[1]], [2.9, 0, -1.6], [L.kirana.x, 0, L.kirana.z]]), come = createPathMover([[L.hide[0], 0, L.hide[1]], [-1.7, 0, -3.1], [-.5, 0, -1.2], [0, 0, 0]]);

  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createBreakfastFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const taste = createActionClock(TASTES.end, { onEnd: calm });
  const ready = () => !film.playing && !taste.active;
  let next = 0, now = TASTES.order[0], turned = 0, heading = .5, beat = 0;
  const story = {
    cinematic: () => (ready() ? TASTE_CINEMATICS[TASTES.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TASTES.order[next]; next = (next + 1) % TASTES.order.length; beat = 0; taste.start(); },
  };
  const colour = new THREE.Color(), spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14, options = {}) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint, ...options });
  /** True once for each whole number that `value` passes. */
  const counted = value => { if (Math.floor(value) <= beat) return false; beat = Math.floor(value); return true; };
  /** Shows one treat (or none) at [x, y, z]. */
  function treat(name, [x, y, z] = HAND, size = 1, turn = 0) { for (const [key, object] of Object.entries(treats)) { object.visible = key === name && size > .02; if (object.visible) { object.position.set(x, y, z); object.scale.setScalar(size); object.rotation.set(0, turn, .15); } } }
  /** From the table to his mouth, and smaller with every bite. */
  function eat(name, t, fetch, bites, size) {
    const k = smooth(part(t, fetch)), left = bites.reduce((rest, at) => rest - smooth((t - at) / .16) / bites.length, 1);
    treat(name, [lerp(BOARD[0], HAND[0], k), lerp(BOARD[1], HAND[1], k) + arc(k, .8), lerp(BOARD[2], HAND[2], k)], size * smooth(t / .2) * left, 2 * (1 - k));
  }
  const gape = (t, bites) => Math.max(...bites.map(at => hold(t, [at - .3, at], .18))), chew = (t, [a, b]) => .05 * hold(t, [a, b], .2) * Math.sin((t - a) * 13);
  function calm() {
    momo.set({ ...L.momo, flowers: 2 }); momo.update(0); resetTravel(kirana.travel); kirana.update(0); treat(null);
    hat.position.set(L.pan[0], 0, L.pan[1]); hat.rotation.set(0, .6, 0); Object.assign(friends.state, { rows: ROWS, ripple: 0 });
  }

  function opening(t, dt) {
    const pose = { flowers: 1 + smooth(part(t, S.bloom)) }, joy = hold(t, S.cheer, .4), [hx, hz] = L.hide;
    if (t < S.come[0]) { // ducking behind the basket, one look, and down again
      const up = hold(t, S.peek, .3), scared = 1 - up;
      Object.assign(pose, { x: hx, z: hz, yaw: .55, y: .35 * up, squash: .36 - .3 * up + .015 * scared * Math.sin(t * 9), sprout: -1, open: .4 * up });
      hat.position.set(hx, pose.y + BRIM * (1 - pose.squash), hz); hat.rotation.set(0, .55, .05 * Math.sin(t * 5));
      const off = part(t, S.drop); pose.sprout = -1 + smooth(off); if (off > 0) hat.position.set(lerp(hx, L.pan[0], off), BRIM * (1 - pose.squash) * (1 - off * off) + arc(off, .7), lerp(hz, L.pan[1], off));
      turned = .55;
    } else {
      const u = part(t, S.come), place = come.progress(smooth(u)), hop = u * 3 % 1, off = part(t, S.drop);
      turned = turnToward(turned, u < .85 ? place.yaw : L.momo.yaw, dt, 6);
      Object.assign(pose, { x: place.position[0], z: place.position[2], yaw: turned, y: u < 1 ? arc(hop, .45) : 0, squash: hopSquash(hop, t, S.come) + .36 * (1 - smooth((t - S.come[0]) / .25)) });
      pose.sprout = -1 + smooth(off); hat.position.set(lerp(hx, L.pan[0], off), BRIM * .64 * (1 - off * off) + arc(off, .7), lerp(hz, L.pan[1], off)); hat.rotation.set(0, .6, 0);
      const bites = [S.bite[0] + .8]; pose.open = Math.max(gape(t, bites), .8 * joy); pose.squash += chew(t, [bites[0] + .1, S.colours[0] + .5]);
      pose.dye = hold(t, S.colours, .35); pose.tint = colour.setHSL((.02 + .85 * part(t, S.colours)) % 1, .8, .62).getHex();
      Object.assign(pose, { left: joy, right: Math.max(joy, .3 * hold(t, S.bite, .3)), joy: Math.max(joy, hold(t, [S.colours[0], S.colours[1]], .2)) });
    }
    momo.set(pose);
    // Kirana: "look, broccoli!", round the counter, and the rainbow row by row.
    const place = way.progress(smooth(part(t, S.walk))), walking = t > S.walk[0] && t < S.walk[1] - .2;
    heading = turnToward(heading, t < S.walk[0] ? -.35 : walking ? place.yaw : t < S.lay[1] ? toBoard : L.kirana.yaw, dt, 5);
    Object.assign(kirana.travel, { weight: 1, x: place.position[0], z: place.position[2], yaw: heading, walk: hold(t, [S.walk[0], S.walk[1] - .3], .3), lift: hold(t, [S.offer[0] - .7, S.offer[1]], .6), weave: Math.max(hold(t, [S.offer[1] + .2, S.walk[1]], .4), hold(t, S.lay, .3)), giggle: hold(t, [10.5, 12], .5), cheer: hold(t, [12.5, 13.1], .5) });
    if (t < S.lay[0] + .3) { const { x, z, yaw, lift } = kirana.travel, away = part(t, [S.lay[0] - .2, S.lay[0] + .3]), k = smooth(away); treat('broccoli', [lerp(x + Math.sin(yaw) * .5, BOARD[0], k), lerp(1.12 + .72 * lift, BOARD[1], k), lerp(z + Math.cos(yaw) * .5, BOARD[2], k)], 1 - k, yaw); }
    else if (t > S.bite[0] - .1) eat('broccoli', t - S.bite[0] + .1, [0, .6], [.9], .5); else treat(null);
    friends.state.rows = part(t, S.lay) * ROWS; friends.state.ripple = hold(t, [10.6, 12], .5);

    if (passed(.2)) sound('hello');
    if (passed(2.3)) sound('uhoh');
    if (passed(S.walk[0])) sound('steps');
    if (t > S.lay[0] && t < S.lay[1] && counted(friends.state.rows + .6)) { sound('pop'); sparkle(0, 1, TABLE.z, [0xf0483e, 0xff8f2e, 0xffd24a, 0x58c04e, 0x4a6ae0, 0x9a4fd0][Math.min(5, beat - 1)], 9); }
    if (passed(S.drop[0] + .55)) sound('clank');
    if (passed(S.come[0]) || passed(8.3)) sound('hop');
    if (passed(S.bite[0] + .8)) { sound('crunch'); sparkle(.3, 1, 1.3, 0x7fcb54, 8); }
    if (passed(S.colours[0] + .1)) { sound('xylophone'); sparkle(0, 1.4, .3, 0xffffff, 20, { spread: 2 }); }
    if (passed(S.bloom[0] + .1)) { sound('bloom'); sparkle(0, 2, .5, 0xffd24a, 22); }
    if (passed(S.cheer[0] + .3)) sound('cheer');
  }

  function work(n) {
    if (n >= TASTES.end) { taste.stop(); return; }
    const T = TASTES, joy = hold(n, T.cheer, .5), act = hold(n, T.act, .9), pose = { ...L.momo, flowers: 2, tint: T.tints[now], dye: hold(n, T.dye, .9), left: joy, right: Math.max(joy, .3 * hold(n, [.6, 2.6], .4)), joy: Math.max(joy, hold(n, [3, 6], .3)), open: Math.max(.7 * joy, gape(n, T.bites)), squash: chew(n, [T.bites[0], 3]) };
    eat(now, n, T.fetch, T.bites, 1);
    if (now === 'carrot') { // hop, hop, hop, like a rabbit
      const u = part(n, T.act) * 5 % 1, hopping = n > T.act[0] && n < T.act[1]; pose.y = hopping ? arc(u, .7) : 0; pose.squash += hopSquash(u, n, T.act); pose.left = Math.max(pose.left, .6 * act); pose.right = Math.max(pose.right, .6 * act);
      if (hopping && counted(part(n, T.act) * 5 + .98)) sound('hop');
      kirana.travel.cheer = hold(n, [3.4, 5.4], 1);
    } else if (now === 'broccoli') { // the sprout on his head shoots up
      pose.sprout = act; pose.squash -= .12 * act; pose.roll = .05 * act * Math.sin(n * 3); kirana.travel.point = hold(n, [3.4, 5.6], .7);
      if (taste.passed(T.act[0])) sound('grow');
      if (taste.passed(T.act[0] + 1)) sparkle(0, 3.2, 0, 0x7fcb54, 18);
    } else { // as round and light as a balloon
      const float = hold(n, [T.act[0], T.act[1] - .9], 1.4); Object.assign(pose, { y: 1.35 * float + .08 * float * Math.sin(n * 2.4), size: 1 + .22 * float, roll: .08 * float * Math.sin(n * 1.8), yaw: L.momo.yaw + .3 * float * Math.sin(n * 1.2), step: .7 * float }); pose.left = Math.max(pose.left, .5 * float); pose.right = Math.max(pose.right, .5 * float); kirana.travel.lift = hold(n, [3.6, 5.6], .7);
      if (taste.passed(T.act[0])) sound('balloon');
    }
    momo.set(pose); friends.state.ripple = .5 * hold(n, T.act, .6);
    for (const at of T.bites) if (taste.passed(at)) { sound('crunch'); sparkle(HAND[0], HAND[1], HAND[2], T.tints[now], 6, { spread: .5 }); }
    if (taste.passed(2.7)) sound('munch');
    if (taste.passed(T.cheer[0])) { sound('cheer'); sparkle(0, 2.6, 0, 0xffd24a); }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = film.playing ? storyTime : (elapsed += step);
    if (film.playing) opening(t, step);
    else if (taste.update(step) >= 0 && taste.active) work(taste.t);
    passed = () => false;
    for (const thing of [momo, kirana, friends, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    for (const thing of [taste, momo, kirana, friends]) thing.reset();
    sparkles.clear(); next = beat = 0; now = TASTES.order[0]; heading = -.35; turned = .55; calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  calm(); momo.set({ ...L.momo, flowers: 10, wrap: 1 }); momo.update(0); for (const object of Object.values(treats)) object.visible = true; friends.update(0);
  mergeColoredParts(THREE, scene); // while everything is shown
  reset();
  return { ...template.complete({ update, reset, music: MUSIC.breakfast, tapTargets: [
    { id: 'momo', object: momo.object, hit: momo.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...[kirana, ...friends.targets].map(({ id, object, hit, onTap }) => ({ id, object, hit, onTap })),
  ].map(toTapTarget) }), watch: film };
}
