import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createGoodnightFilm } from './goodnight-watch.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { FAR } from '../../core/outside.js';
import { createStorySound } from './audio.js';
import { createBedroomFriends, homeGround } from './bedroom-friends.js';
import { createBedroom } from './bedroom.js';
import { momoPose } from './camera.js';
import { metadata } from './metadata.js';
import { createMomo } from './momo.js';
import { MUSIC } from './music.js';
import { BOOK, EVENTS, arcSlot, createDreams, createFlowerLights, createNightBook } from './night-book.js';
import { createPerson } from './people.js';
import { arc, createKit, lerp } from './props.js';

// Scene 10, "Good Night, Momo": back in Kirana's room, at night. Kirana opens a book and a picture
// of each of the nine things they did today floats out; both yawn, the pictures slip back, the
// tenth flower opens and Momo snuggles into his blanket, sleepy, his crown a night light, waiting
// for the new day. Every tap on Momo is the next game: a page with one picture of the day, a
// brighter crown, and a little snore among the stars.
export const NIGHT_LAYOUT = Object.freeze({ momo: Object.freeze([0, 0]), kirana: Object.freeze([2.25, .25]) });
const L = NIGHT_LAYOUT;
export const NIGHT_STEPS = Object.freeze({ open: [1.2, 2.4], pictures: [2.6, 8.2], yawn: [8.5, 10.2], close: [10.2, 11.8], bloom: [11.6, 12.4], tuck: [12.2, 13.5], settle: 13.95 });
/** How heavy Momo's eyelids are while he waits for tomorrow. */
export const DROWSY = .68;
const S = NIGHT_STEPS;
export const nightGround = (x, z) => Math.max(homeGround(x, z), Math.hypot(x - L.kirana[0], z - L.kirana[1]) < .7 ? 1.9 : 0, Math.hypot(x - BOOK[0], z - BOOK[2]) < .7 ? .9 : 0);
export const NIGHT_POSE = momoPose([0, 0, 0], { orbitGround: nightGround, turnLimit: .7 });
export const NIGHT_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [.6, 1.2, .5], angle: -.15, distance: 6.6, height: 1.4 }, // bedtime
    { t: 2.2, look: [1, .9, 1], angle: -.1, distance: 4.6, height: 1.4 }, // the book
    { t: 4.6, look: [-.6, 2.4, -.4], angle: .05, distance: 8, height: .5 }, // the day floats up
    { t: 8, look: [0, 2.4, -.4], angle: 0, distance: 8.4, height: .5 },
    { t: 9.4, look: [.6, 1.4, .3], angle: .1, distance: 5.6, height: 1 }, // one big yawn
    { t: 12.6, look: [0, 1.8, 0], angle: .06, distance: 4.9, height: .8 }, // his tenth flower
  ],
});
export const NIGHT_GAMES = Object.freeze({ order: Object.freeze(['page', 'glow', 'snore']),
  page: Object.freeze({ end: 6, turn: [.4, 1.2], out: [1, 2.2], back: [4.2, 5.2] }),
  glow: Object.freeze({ end: 6.4, shine: [.6, 5.4] }),
  snore: Object.freeze({ end: 7.4, sleep: [.7, 5.6], wake: [5.8, 6.6] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const NIGHT_GAME_CINEMATICS = Object.freeze({
  page: view(6.1, { t: 1.4, look: [.7, 1.6, .7], angle: -.1, distance: 5.6, height: 1 }, { t: 4.2, look: [.6, 1.9, .5], angle: .06, distance: 5.8, height: .8 }),
  glow: view(6.5, { t: 1.6, look: [0, 2, 0], angle: .2, distance: 4.6, height: .9 }, { t: 4.6, look: [0, 2, 0], angle: -.2, distance: 5, height: 1.2 }),
  snore: view(7.5, { t: 1.8, look: [-.6, 2, .2], angle: .12, distance: 6, height: .8 }, { t: 5.4, look: [-.8, 2.3, .2], angle: -.06, distance: 6.6, height: .6 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
/** Where one picture of the day hangs when a page shows it alone. */
const SHOWN = Object.freeze([1.35, 2.7, 1]);

export function createGoodnightScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'good-night'), ...NIGHT_POSE, framing: { far: FAR }, renderScene: scene });
  const kit = createKit(THREE, scene);
  setupSceneLighting(THREE, scene, { sky: 0x2a3268, hemisphere: [0xc8d0ff, 0x6a5470, 1.75], sun: { color: 0xffd8a0, intensity: 1.35, position: [3, 7, 8] } });
  const sound = createStorySound(audio);
  createBedroom(THREE, scene, kit, { night: true });
  const friends = createBedroomFriends(THREE, scene, kit, { sound, night: true }), book = createNightBook(THREE, scene, kit), dreams = createDreams(THREE, scene, kit), sparkles = createSparkles(THREE, scene, { count: 100 });
  const momo = createMomo(THREE, scene, kit, { sound }), kirana = createPerson(THREE, scene, kit, 'kirana', { x: L.kirana[0], z: L.kirana[1], yaw: -.45, sound });
  const lights = createFlowerLights(THREE, scene, momo);

  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createGoodnightFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...NIGHT_GAMES.order.map(key => NIGHT_GAMES[key].end)), { onEnd: calm });
  const ready = () => !film.playing && !trick.active;
  let doze = 0, next = 0, now = NIGHT_GAMES.order[0], picture = 0, page = 0, turned = .25, time = 0, shine = 1, snoring = 0;
  const story = {
    cinematic: () => (ready() ? NIGHT_GAME_CINEMATICS[NIGHT_GAMES.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = NIGHT_GAMES.order[next]; next = (next + 1) % NIGHT_GAMES.order.length; if (now === 'page') { page = picture; picture = (picture + 1) % EVENTS; } trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14, options = {}) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint, ...options });
  function calm() {
    doze = 0; momo.set({ x: 0, z: 0, yaw: .1, flowers: 10, wrap: 1, sleepy: DROWSY }); momo.update(0); resetTravel(kirana.travel); kirana.update(0);
    book.pose(1); for (let i = 0; i < EVENTS; i++) book.put(i, BOOK, 0); shine = 1; snoring = 0;
  }

  /** Waiting for tomorrow: a small yawn, and his head nods off and comes up again. */
  function drowse(dt) {
    doze = (doze + dt) % 9;
    const yawn = hold(doze, [1.4, 2.4], .7), nod = hold(doze, [5.2, 6.6], 1.1);
    momo.set({ yaw: .1, flowers: 10, wrap: 1, sleepy: DROWSY + (1 - DROWSY) * Math.max(yawn, nod), open: .7 * yawn, squash: -.07 * yawn + .04 * nod, lean: -.08 * yawn + .16 * nod, roll: .07 * nod });
  }

  function opening(t, dt) {
    const yawn = hold(t, S.yawn, .6), tuck = smooth(part(t, S.tuck)), watch = hold(t, [2.8, 8.2], .8), open = smooth(part(t, S.open)), turns = part(t, S.pictures) * EVENTS;
    turned = turnToward(turned, t < 2.6 ? .75 : t < 8.3 ? -.1 : .1, dt, 3);
    momo.set({ flowers: 9 + smooth(part(t, S.bloom)), yaw: turned, lean: -.16 * yawn, squash: -.14 * yawn, left: .8 * yawn, right: .8 * yawn, open: Math.max(yawn, .4 * watch), joy: Math.max(yawn, hold(t, [5, 8], .3)), roll: .05 * watch * Math.sin(t * 1.6), wrap: tuck, sleepy: DROWSY * smooth(part(t, [9.6, 13.4])) });
    Object.assign(kirana.travel, { weight: 1, x: L.kirana[0], z: L.kirana[1], yaw: turnToward(kirana.travel.yaw, t < 2.6 ? -.9 : -.45, dt, 3), weave: hold(t, [.9, 2.6], .6) + hold(t, [10.2, 11.8], .6), point: hold(t, [3, 7.8], .8), giggle: hold(t, [8.9, 10.2], .7), wave: hold(t, [12.6, 13.2], .6) });
    // A page flutters for every picture; the pictures float up to their arc and later slip home.
    book.pose(open, t > S.pictures[0] && t < S.pictures[1] ? turns % 1 : 0);
    for (let i = 0; i < EVENTS; i++) {
      const step = (S.pictures[1] - S.pictures[0]) / EVENTS, up = part(t, [S.pictures[0] + i * step, S.pictures[0] + i * step + .9]), home = smooth(part(t, [S.close[0] + i * .1, S.close[0] + i * .1 + .8])), [x, y, z] = arcSlot(i), u = smooth(up) * (1 - home);
      book.put(i, [lerp(BOOK[0], x, u), lerp(BOOK[1] + .2, y, u) + arc(up, .5) + .06 * Math.sin(t * 2 + i) * u, lerp(BOOK[2], z, u)], u);
    }
    shine = .25 + .75 * smooth(part(t, [10.8, 12.6]));

    if (passed(.1)) sound('hello');
    if (passed(S.open[0])) sound('page');
    for (let i = 0; i < EVENTS; i += 2) if (passed(S.pictures[0] + i * (S.pictures[1] - S.pictures[0]) / EVENTS)) sound('pop');
    if (passed(S.yawn[0] + .1)) sound('yawn');
    if (passed(S.close[0])) sound('page');
    if (passed(S.bloom[0] + .1)) { sound('bloom'); sparkle(0, 2.1, .4, 0xffe9a0, 22); }
    if (passed(S.tuck[0])) sound('rustle');
    if (passed(S.tuck[1])) sound('yawn');
  }

  function work(n) {
    if (n >= NIGHT_GAMES[now].end) { trick.stop(); return; }
    const I = NIGHT_GAMES[now], pose = { x: 0, z: 0, yaw: .1, flowers: 10, wrap: 1, sleepy: DROWSY };
    if (now === 'page') { // one more page: a picture of the day
      const u = smooth(part(n, I.out)) * (1 - smooth(part(n, I.back))), seen = hold(n, [1.6, 4.4], .6);
      book.pose(1, part(n, I.turn));
      book.put(page, [lerp(BOOK[0], SHOWN[0], u), lerp(BOOK[1] + .2, SHOWN[1], u) + .08 * Math.sin(n * 2.4) * u, lerp(BOOK[2], SHOWN[2], u)], 1.35 * u);
      pose.yaw = .1 + .5 * seen; pose.sleepy = DROWSY * (1 - .8 * seen); pose.joy = hold(n, [2.6, 4.2], .3); pose.open = .4 * seen; kirana.travel.point = hold(n, [1.4, 4.5], 1.4);
      if (trick.passed(I.turn[0])) sound('page'); if (trick.passed(I.out[0] + .2)) sound('shine'); if (trick.passed(I.back[0] + .4)) sound('pop');
    } else if (now === 'glow') { // the crown lights up the room
      const glow = hold(n, I.shine, .8); shine = 1 + 1.4 * glow; pose.joy = glow; pose.yaw = .1 + .5 * glow * Math.sin(n * 1.5); pose.roll = .07 * glow * Math.sin(n * 3); kirana.travel.cheer = hold(n, [1.6, 4], .8);
      if (trick.passed(I.shine[0])) sound('twinkle'); if (trick.passed(3)) sound('twinkle'); for (const at of [1.2, 2.6, 4]) if (trick.passed(at)) sparkle(0, 2.6, .3, 0xffe9a0, 12, { spread: 1.4 });
    } else { // a little snore
      const sleep = hold(n, I.sleep, .9), breath = Math.sin(n * 2.8); snoring = hold(n, [1.2, 5.4], .8); shine = 1 - .4 * sleep + .2 * sleep * breath;
      pose.joy = sleep; pose.open = sleep * (.25 + .2 * breath); pose.lean = -.1 * sleep; pose.squash = .07 * sleep * breath; pose.roll = .1 * sleep; const wake = hold(n, I.wake, .35); pose.sleepy = DROWSY * (1 - .7 * wake); pose.open = Math.max(pose.open, .8 * wake); kirana.travel.giggle = hold(n, [2.2, 4.8], .8); kirana.travel.wave = hold(n, [6, 6.8], .7);
      for (const at of [1.4, 3.6]) if (trick.passed(at)) sound('snore'); if (trick.passed(I.wake[0])) sound('giggle');
    }
    momo.set(pose);
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = film.playing ? storyTime : (elapsed += step); time += step;
    if (film.playing) opening(t, step);
    else if (trick.update(step) >= 0 && trick.active) work(trick.t);
    else drowse(step);
    passed = () => false;
    for (const thing of [momo, kirana, friends, sparkles]) thing.update(step);
    lights.show(shine, time); dreams.show(snoring, time);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    for (const thing of [trick, momo, kirana, friends]) thing.reset();
    sparkles.clear(); next = time = picture = page = 0; now = NIGHT_GAMES.order[0]; turned = .75; calm(); kirana.travel.yaw = -.9; shine = film.playing ? .25 : 1; update(0);
  }
  function reset() { film.reset(); resetPose(); }
  calm(); momo.set({ flowers: 10, wrap: .5, foam: 1, grin: 1, mud: 1, suds: 1 }); momo.update(0); for (let i = 0; i < EVENTS; i++) book.put(i, arcSlot(i)); book.pose(1, .5); dreams.show(1, 1);
  mergeColoredParts(THREE, scene); // while everything is shown
  reset();
  return { ...template.complete({ update, reset, music: MUSIC['good-night'], tapTargets: [
    { id: 'momo', object: momo.object, hit: momo.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...[kirana, ...friends.targets].map(({ id, object, hit, onTap }) => ({ id, object, hit, onTap })),
  ].map(toTapTarget) }), watch: film };
}
