import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createTidyFilm } from './tidy-watch.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { FAR } from '../../core/outside.js';
import { createStorySound } from './audio.js';
import { momoPose } from './camera.js';
import { metadata } from './metadata.js';
import { createMomo } from './momo.js';
import { MUSIC } from './music.js';
import { PEOPLE, createPerson } from './people.js';
import { createPlayroomFriends, playroomGround } from './playroom-friends.js';
import { createPlayroom } from './playroom.js';
import { TAU, arc, createKit, lerp } from './props.js';
import { createRoute } from './slide.js';
import { AT_BOX, HOMES, ROUND, createToys } from './toys.js';

// Scene 9, "Toys Go Home": it rains, the floor is full of toys and Momo trips over a block. Kirana
// shows each toy its home: balls in the basket, bears on the shelf, and the train takes the blocks
// to the box. Every tap on Momo is the next game: a train ride for the blocks, a bouncing game with
// the balls and a parade of bears. After each one the toys go home again.
const point = (x, y, z) => Object.freeze([x, y, z]);
export const TIDY_LAYOUT = Object.freeze({
  momo: Object.freeze([0, 0]), kirana: Object.freeze([1.9, .3]), start: Object.freeze([-1.7, 0, .5]),
  blocks: Object.freeze([point(-.85, .16, .65), point(-2, .16, 1.9), point(1.3, .16, 2.3), point(-3.2, .16, -1.5), point(.3, .16, 2.4), point(3.3, .16, 1.5)]),
  balls: Object.freeze([point(-1.6, .27, -1), point(2.5, .27, 2.1), point(-3, .27, 2)]),
  bears: Object.freeze([point(-2.2, 0, -.4), point(1, 0, -1.3), point(3.6, 0, .6)]),
});
const L = TIDY_LAYOUT;
export const TIDY_STEPS = Object.freeze({ walk: [.3, 1.2], trip: [1.2, 2.1], homes: [2.6, 3.8], balls: [3.9, 5.6], bears: [5.2, 7.4], load: [6.8, 8.3], drive: [8.4, 10.6], unload: [10.7, 12], bloom: [12.1, 12.8], cheer: [12.7, 13.2], settle: 13.95 });
const S = TIDY_STEPS;
export const tidyGround = (x, z) => Math.max(playroomGround(x, z), Math.hypot(x - L.kirana[0], z - L.kirana[1]) < .7 ? 1.9 : 0, Math.abs(x - HOMES.shelf[0]) < 2 && Math.abs(z - HOMES.shelf[1]) < .6 ? 2.3 : 0);
export const TIDY_POSE = momoPose([0, 0, 0], { orbitGround: tidyGround, turnLimit: .7 });
export const TIDY_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-.8, .8, .5], angle: .1, distance: 6.6, height: 2 }, // toys everywhere
    { t: 1.6, look: [-.3, 1, .4], angle: -.05, distance: 5.2, height: 1.2 }, // oops
    { t: 3.2, look: [.3, 1.2, -.5], angle: 0, distance: 8, height: 2 }, // three homes
    { t: 6, look: [1, 1, -1.2], angle: -.1, distance: 7.2, height: 1.8 }, // up on the shelf
    { t: 9.2, look: [-1.2, .6, 0], angle: .15, distance: 7.2, height: 2.3 }, // choo-choo
    { t: 11.3, look: [-2.6, .7, .2], angle: .2, distance: 5.8, height: 1.7 }, // into the box
    { t: 12.8, look: [0, 1.6, 0], angle: .08, distance: 4.9, height: .8 }, // his ninth flower
  ],
});
export const TIDY_GAMES = Object.freeze({ order: Object.freeze(['train', 'balls', 'bears']),
  train: Object.freeze({ end: 8.6, out: [.3, 1.9], ride: [2.1, 6.1], back: [6.3, 7.9], cheer: [7.4, 8] }),
  balls: Object.freeze({ end: 7.8, out: [.3, 1.4], bounce: [1.4, 5], back: [5, 6.4], cheer: [6.5, 7.1] }),
  bears: Object.freeze({ end: 8.6, out: [.4, 1.9], march: [1.9, 6.1], back: [6.2, 7.8], cheer: [7.4, 8] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TIDY_GAME_CINEMATICS = Object.freeze({
  train: view(8.7, { t: 1.6, look: [-2, .8, .2], angle: .15, distance: 6.4, height: 2 }, { t: 4.2, look: [0, .7, 0], angle: 0, distance: 8.2, height: 3 }),
  balls: view(7.9, { t: 1.6, look: [.3, 1.6, .2], angle: -.1, distance: 7, height: 1.4 }, { t: 5.2, look: [1, 1.2, 0], angle: .08, distance: 7.2, height: 1.6 }),
  bears: view(8.7, { t: 1.9, look: [0, .9, 1], angle: .08, distance: 6, height: 1.5 }, { t: 5.6, look: [.3, .9, .9], angle: -.1, distance: 6.4, height: 1.6 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
/** Toy i of `count`, one after another across the window. */
const turnOf = (t, [from, to], i, count) => { const long = (to - from) * .55, at = from + (to - from - long) * i / Math.max(1, count - 1); return part(t, [at, at + long]); };
const WALK = createRoute([{ at: S.walk, path: [[...L.start], [-1, 0, .6]], hops: 2 }, { at: S.trip, path: [[-1, 0, .6], [0, 0, 0]], hops: 1, high: .7 }]);

export function createTidyScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'tidy'), ...TIDY_POSE, framing: { far: FAR }, renderScene: scene });
  const kit = createKit(THREE, scene);
  setupSceneLighting(THREE, scene, { sky: 0x9ab4cc, hemisphere: [0xfffaf0, 0xb89870, 2.2], sun: { color: 0xffe8c8, intensity: 1.9, position: [4, 9, 7] } });
  const sound = createStorySound(audio);
  const room = createPlayroom(THREE, scene, kit), toys = createToys(THREE, scene, kit), friends = createPlayroomFriends(THREE, scene, kit, { sound }), sparkles = createSparkles(THREE, scene, { count: 100 });
  const momo = createMomo(THREE, scene, kit, { sound }), kirana = createPerson(THREE, scene, kit, 'kirana', { x: L.kirana[0], z: L.kirana[1], yaw: -.35, sound, look: PEOPLE['kirana-day'] });

  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createTidyFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...TIDY_GAMES.order.map(key => TIDY_GAMES[key].end)), { onEnd: calm });
  const ready = () => !film.playing && !trick.active;
  let next = 0, now = TIDY_GAMES.order[0], turned = .1, time = 0;
  const story = {
    cinematic: () => (ready() ? TIDY_GAME_CINEMATICS[TIDY_GAMES.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TIDY_GAMES.order[next]; next = (next + 1) % TIDY_GAMES.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14, options = {}) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint, ...options });
  const rest = (toy, at, yaw = 0) => { toy.position.set(at[0], at[1], at[2]); toy.rotation.set(0, yaw, 0); };
  function calm() {
    momo.set({ x: 0, z: 0, yaw: .1, flowers: 9 }); momo.update(0); resetTravel(kirana.travel); kirana.update(0);
    toys.train(AT_BOX, 0); toys.blocks.forEach((one, i) => rest(one, toys.boxSlot(i))); toys.balls.forEach((one, i) => rest(one, toys.basketSlot(i))); toys.bears.forEach((one, i) => rest(one, toys.shelfSlot(i)));
  }

  function opening(t, dt) {
    const w = WALK.at(t), joy = hold(t, S.cheer, .4), dizzy = hold(t, [2.1, 2.8], .3), trip = hold(t, S.trip, .3);
    turned = turnToward(turned, t < S.trip[1] ? 1.2 : t > 3.9 && t < 5.4 ? .8 : t > 8.4 && t < 12 ? -.9 : .1, dt, 4);
    momo.set({ flowers: 8 + smooth(part(t, S.bloom)), x: w.x, y: w.y, z: w.z, yaw: turned, lean: .45 * trip, roll: .12 * dizzy * Math.sin(t * 9), step: w.moving ? 1 : 0, left: Math.max(joy, .7 * trip), right: Math.max(joy, .7 * trip, .5 * hold(t, [4, 5.4], .5)),
      squash: .14 * hold(t, [2.05, 2.3], .2), joy: Math.max(joy, hold(t, [4.4, 6.4], .3), hold(t, [11.6, 12.4], .3)), open: Math.max(.6 * joy, .8 * trip, .4 * hold(t, [8.6, 10], .4)) });
    Object.assign(kirana.travel, { weight: 1, x: L.kirana[0], z: L.kirana[1], yaw: turnToward(kirana.travel.yaw, t < 2.6 ? -1 : t > 8.4 ? -.9 : -.1, dt, 3), wave: hold(t, [.6, 1.4], .6), point: hold(t, [2.8, 4], .7) + hold(t, [6.9, 8], .6), cheer: hold(t, [12.6, 13.1], .5), weave: hold(t, [4.6, 6.2], .6) });
    // Balls fly to the basket, bears hop up to the shelf, blocks ride the train to the box.
    toys.balls.forEach((one, i) => toys.fly(one, L.balls[i], toys.basketSlot(i), turnOf(t, S.balls, i, 3), 2));
    toys.bears.forEach((one, i) => { const u = turnOf(t, S.bears, i, 3); toys.fly(one, L.bears[i], toys.shelfSlot(i), u, 1.4); one.rotation.set(0, 0, u > 0 && u < 1 ? .25 * Math.sin(u * TAU) : 0); });
    const d = smooth(part(t, S.drive)); toys.train(AT_BOX - ROUND * .5 * (1 - d), time, hold(t, S.drive, .4));
    toys.blocks.forEach((one, i) => {
      const load = turnOf(t, S.load, i, 6), unload = turnOf(t, S.unload, i, 6), seat = toys.wagonSeat(i);
      if (unload > 0) toys.fly(one, seat, toys.boxSlot(i), unload, 1); else toys.fly(one, L.blocks[i], seat, load, 1.3);
      one.rotation.set(0, (i * 1.3 + .4) * (1 - smooth(load)), 0);
    });
    const flung = part(t, [1.25, 2]); if (flung > 0 && t < S.load[0]) { toys.blocks[0].position.set(L.blocks[0][0] - .5 * flung, L.blocks[0][1] + arc(flung, 1.3), L.blocks[0][2] + .9 * flung); }
    if (t >= S.load[0] && turnOf(t, S.load, 0, 6) < 1 && turnOf(t, S.unload, 0, 6) === 0) toys.fly(toys.blocks[0], [L.blocks[0][0] - .5, L.blocks[0][1], L.blocks[0][2] + .9], toys.wagonSeat(0), turnOf(t, S.load, 0, 6), 1.3);

    if (passed(.1)) sound('hello');
    if (passed(S.walk[0])) sound('steps');
    if (passed(S.trip[0])) { sound('uhoh'); sound('tumble'); }
    if (passed(2.3)) sound('giggle');
    if (passed(S.homes[0] + .4)) for (const [x, z] of Object.values(HOMES)) sparkle(x, 1.6, z, 0xffd24a, 12, { spread: .8 });
    if (passed(S.homes[0] + .4)) sound('shine');
    for (let i = 0; i < 3; i++) if (passed(S.balls[0] + i * .38)) sound('hop');
    if (passed(S.bears[0] + .1)) sound('squeak');
    if (passed(S.load[0])) sound('pop');
    if (passed(S.drive[0])) { sound('toot'); sound('chug'); }
    if (passed(S.unload[0] + .3)) sound('thump');
    if (passed(S.bloom[0] + .1)) { sound('bloom'); sparkle(0, 2, .5, 0xa98af0, 22); }
    if (passed(S.cheer[0])) sound('cheer');
  }

  function work(n) {
    if (n >= TIDY_GAMES[now].end) { trick.stop(); return; }
    const I = TIDY_GAMES[now], joy = hold(n, I.cheer, .5), pose = { x: 0, z: 0, yaw: .1, flowers: 9, left: joy, right: joy, joy, open: .7 * joy };
    if (now === 'train') { // the blocks go for a ride all round the room
      const d = smooth(part(n, I.ride)); toys.train(AT_BOX + ROUND * d, time, hold(n, I.ride, .5));
      toys.blocks.forEach((one, i) => { const out = turnOf(n, I.out, i, 6), back = turnOf(n, I.back, i, 6), seat = toys.wagonSeat(i); if (back > 0) toys.fly(one, seat, toys.boxSlot(i), back, 1); else toys.fly(one, toys.boxSlot(i), seat, out, 1); });
      const riding = hold(n, I.ride, .5); pose.yaw = .1 - .5 * hold(n, [.6, 2], .8); pose.left = Math.max(joy, riding * (.5 + .4 * Math.sin(n * 6))); pose.right = Math.max(joy, riding * (.5 - .4 * Math.sin(n * 6))); pose.joy = Math.max(joy, riding); pose.open = Math.max(pose.open, .4 * riding); kirana.travel.wave = hold(n, [2.4, 5.6], .7);
      if (trick.passed(I.out[0]) || trick.passed(I.back[0])) sound('pop'); if (trick.passed(I.ride[0])) { sound('toot'); sound('chug'); } if (trick.passed(4.1)) sound('chug'); if (trick.passed(I.ride[1] - .1)) sound('toot');
    } else if (now === 'balls') { // bouncing round Momo, one on his head
      const places = [[-1.8, .27, 1], [0, 2.9, .1], [1.1, .27, 2.2]], play = part(n, I.bounce);
      toys.balls.forEach((one, i) => {
        const out = turnOf(n, I.out, i, 3), back = turnOf(n, I.back, i, 3), [x, y, z] = places[i], up = hold(n, I.bounce, .3) * Math.abs(Math.sin(Math.PI * (play * (i === 1 ? 4 : 5) + (i === 1 ? 0 : i * .25)))) * (i === 1 ? .8 : 1.5);
        if (back > 0) toys.fly(one, places[i], toys.basketSlot(i), back, 1.6); else toys.fly(one, toys.basketSlot(i), [x, y, z], out, 1.6);
        if (out >= 1 && back === 0) one.position.y = y + up;
      });
      const game = hold(n, I.bounce, .5); pose.squash = .1 * game * Math.max(0, Math.sin(play * 8 * Math.PI)); pose.joy = Math.max(joy, game); pose.open = Math.max(pose.open, .5 * game); pose.left = pose.right = Math.max(joy, .4 * game); kirana.travel.cheer = hold(n, [2.2, 4.4], .7);
      if (trick.passed(I.out[0]) || trick.passed(I.back[0])) sound('hop'); for (let i = 1; i <= 4; i++) if (trick.passed(I.bounce[0] + i * (I.bounce[1] - I.bounce[0]) / 4 - .1)) sound('boing'); if (trick.passed(I.back[1])) { sound('thump'); sparkle(HOMES.basket[0], 1, HOMES.basket[1], 0xffd24a, 14); }
    } else { // the bears march past in a row
      const parade = hold(n, I.march, .5), along = part(n, I.march);
      toys.bears.forEach((one, i) => {
        const out = turnOf(n, I.out, i, 3), back = turnOf(n, I.back, i, 3), line = [-1.2 + i * 1.1, 0, 2.15], x = line[0] + 1.2 * Math.sin(along * TAU);
        if (back > 0) toys.fly(one, line, toys.shelfSlot(i), back, 1.4); else toys.fly(one, toys.shelfSlot(i), line, out, 1.4);
        if (out >= 1 && back === 0) { one.position.x = x; one.position.y = .14 * parade * Math.abs(Math.sin(n * 7 + i)); }
        one.rotation.set(0, .7 * parade * Math.cos(along * TAU), .18 * parade * Math.sin(n * 7 + i));
      });
      pose.step = parade; pose.roll = .09 * parade * Math.sin(n * 7); pose.left = Math.max(joy, parade * (.4 + .35 * Math.sin(n * 3.5))); pose.right = Math.max(joy, parade * (.4 - .35 * Math.sin(n * 3.5))); pose.joy = Math.max(joy, parade); kirana.travel.weave = hold(n, [2, 6], .8);
      if (trick.passed(I.out[0]) || trick.passed(I.back[0])) sound('squeak'); for (const at of [2.2, 3.5, 4.8]) if (trick.passed(at)) sound('drum');
    }
    momo.set(pose);
    if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.6, 0, 0xffd24a); }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = film.playing ? storyTime : (elapsed += step); time += step;
    if (film.playing) opening(t, step);
    else if (trick.update(step) >= 0 && trick.active) work(trick.t);
    passed = () => false;
    for (const thing of [momo, kirana, friends, room, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    for (const thing of [trick, momo, kirana, friends, room]) thing.reset();
    sparkles.clear(); next = time = 0; now = TIDY_GAMES.order[0]; turned = 1.2; calm(); kirana.travel.yaw = -1; update(0);
  }
  function reset() { film.reset(); resetPose(); }
  calm(); momo.set({ yaw: .1, flowers: 10, wrap: .5, foam: 1, grin: 1, mud: 1, suds: 1 }); momo.update(0); toys.train(AT_BOX, .3, 1);
  mergeColoredParts(THREE, scene); // while everything is shown
  reset();
  return { ...template.complete({ update, reset, music: MUSIC.tidy, tapTargets: [
    { id: 'momo', object: momo.object, hit: momo.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...[kirana, ...friends.targets].map(({ id, object, hit, onTap }) => ({ id, object, hit, onTap })),
  ].map(toTapTarget) }), watch: film };
}
