import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createTurnFilm } from './turn-watch.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { FAR } from '../../core/outside.js';
import { createStorySound } from './audio.js';
import { momoPose } from './camera.js';
import { metadata } from './metadata.js';
import { createMomo } from './momo.js';
import { MUSIC } from './music.js';
import { PEOPLE, createPerson } from './people.js';
import { createPlayground } from './playground.js';
import { createPlaygroundFriends, playGround } from './playground-friends.js';
import { createPlaymate } from './playmates.js';
import { TAU, createKit } from './props.js';
import { CLIMB, chuteAt, createPads, createRoute, createSlide } from './slide.js';

// Scene 5, "My Turn, Your Turn": all want the slide at once and get stuck. Kirana lays round pads
// for a line; turtle, duck and bunny go one by one, and then it is Momo's turn. Every tap on Momo
// is the next game: the slide, a dance for those who wait, and a slide train with room between.
export const TURN_LAYOUT = Object.freeze({ momo: Object.freeze({ x: 0, z: 0, yaw: .1 }), kirana: Object.freeze({ x: 2.3, z: .1, yaw: -.4 }), mates: Object.freeze(['turtle', 'duck', 'bunny']),
  queue: Object.freeze([[-4.4, 1.3], [-3.1, 1.6], [-1.9, 1.9]]), off: Object.freeze([[3.7, -2.7], [2.75, -1.75], [4, -1.35]]) });
const L = TURN_LAYOUT;
export const TURN_STEPS = Object.freeze({ jam: [0, 1.4], free: 3.2, lined: 5.1, turns: [5.2, 6.2, 7.2], back: [8.3, 8.9, 9.9], climb: [8.1, 9.6], slide: [9.75, 10.85], home: [10.85, 11.8], bloom: [12, 12.7], cheer: [12.6, 13.2], settle: 13.95 });
const S = TURN_STEPS;
export const turnGround = (x, z) => Math.max(playGround(x, z), Math.hypot(x - L.kirana.x, z - L.kirana.z) < .7 ? 1.9 : 0, L.queue.some(([qx, qz]) => Math.hypot(x - qx, z - qz) < .6) ? 1.8 : 0);
export const TURN_POSE = momoPose([0, 0, 0], { orbitGround: turnGround, turnLimit: .7 });
export const TURN_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-.8, 2, -3.4], angle: .1, distance: 7.4, height: .8 }, // all at once!
    { t: 2.8, look: [-.3, 1.7, -2.9], angle: 0, distance: 6.6, height: .8 }, // stuck
    { t: 4.8, look: [-1.2, 1.1, .1], angle: .12, distance: 8, height: 1.5 }, // a line
    { t: 7.6, look: [-1, 1.6, -1.5], angle: -.05, distance: 8.4, height: 1.2 }, // one by one
    { t: 9.5, look: [-2, 2.7, -3], angle: .05, distance: 7, height: .7 }, // now Momo
    { t: 10.8, look: [.8, 1.4, -2], angle: .05, distance: 6, height: .8 }, // wheee!
    { t: 12.4, look: [0, 1.6, 0], angle: .08, distance: 4.9, height: .8 }, // his fifth flower
  ],
});
export const GAMES = Object.freeze({ order: Object.freeze(['slide', 'dance', 'train']),
  slide: Object.freeze({ end: 6.8, climb: [.4, 2.5], slide: [2.8, 4], home: [4, 5], cheer: [5.4, 6] }),
  dance: Object.freeze({ end: 7.2, sway: [.3, 5.4], spin: [2.6, 4.5], cheer: [5.8, 6.4] }),
  train: Object.freeze({ end: 10.4, climb: [.3, 2.3], slide: [2.5, 3.8], home: [3.8, 4.8], turns: [2.3, 3.4, 4.5], cheer: [9.5, 10] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const GAME_CINEMATICS = Object.freeze({
  slide: view(6.9, { t: 1.9, look: [-2, 2.2, -2.2], angle: .1, distance: 7.4, height: .9 }, { t: 3.9, look: [.8, 1.4, -1.9], angle: 0, distance: 6.4, height: .8 }),
  dance: view(7.3, { t: 1.6, look: [-1, 1.1, .5], angle: .15, distance: 7, height: 1.2 }, { t: 5.2, look: [-1, 1.1, .5], angle: -.12, distance: 7, height: 1 }),
  train: view(10.5, { t: 2.2, look: [-1.4, 1.9, -2.2], angle: .08, distance: 8.2, height: 1 }, { t: 6.4, look: [-.2, 1.4, -1.4], angle: -.05, distance: 8.4, height: 1.2 }, { t: 9, look: [-.6, 1.2, .2], angle: 0, distance: 7.4, height: 1.2 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

// Routes. A mate's turn takes 2.65 s: up the steps, down the chute, off to the side.
const flat = ([x, z]) => [x, 0, z], HOME = [0, 0, 0], [FOOT, STAIR, DECK] = CLIMB, TOP = chuteAt(0), END = chuteAt(1), LANE = [[4.1, 0, -.2], [3.3, 0, 1.7], [.9, 0, 2.45], [-1, 0, 2.6]];
const upMomo = at => ({ at, path: [HOME, FOOT, STAIR, DECK, TOP], hops: 5, high: .45 }), homeMomo = at => ({ at, path: [END, [.8, 0, -1.4], HOME], hops: 2, high: .4 });
const turn = (i, t) => [{ at: [t, t + 1.15], path: [flat(L.queue[i]), FOOT, STAIR, DECK, TOP], hops: 5 }, { at: [t + 1.2, t + 2.15], slide: [0, 1] }, { at: [t + 2.15, t + 2.65], path: [END, flat(L.off[i])], hops: 1, high: .5 }];
const back = (i, t) => ({ at: [t, t + 2.1], path: [flat(L.off[i]), ...LANE, flat(L.queue[i])], hops: 8, high: .28 });
const OPENING = Object.freeze({
  momo: createRoute([{ at: S.jam, slide: [0, .36], even: true }, { at: [3.8, 4.4], slide: [.36, 1] }, homeMomo([4.4, 5.05]), upMomo(S.climb), { at: S.slide, slide: [0, 1] }, homeMomo(S.home)]),
  turtle: createRoute([{ at: S.jam, path: [DECK, TOP], hops: 1, high: .1 }, { at: [3.5, 4.9], path: [TOP, DECK, STAIR, FOOT, flat(L.queue[0])], hops: 5 }, ...turn(0, S.turns[0]), back(0, S.back[0])]),
  duck: createRoute([{ at: S.jam, slide: [.35, .74], even: true }, { at: [3.3, 4.4], path: [chuteAt(.74), [-1.2, 0, -.9], flat(L.queue[1])], hops: 3, high: .6 }, ...turn(1, S.turns[1]), back(1, S.back[1])]),
  bunny: createRoute([{ at: [0, 1.2], slide: [1, .97], even: true }, { at: [3.2, 4.2], path: [chuteAt(.97), [.4, 0, -.8], [-1, 0, .7], flat(L.queue[2])], hops: 4 }, ...turn(2, S.turns[2]), back(2, S.back[2])]),
});
const ride = I => createRoute([upMomo(I.climb), { at: I.slide, slide: [0, 1] }, homeMomo(I.home)]);
const RIDES = Object.freeze({ slide: ride(GAMES.slide), train: ride(GAMES.train) }), TRAIN = L.mates.map((_, i) => createRoute([...turn(i, GAMES.train.turns[i]), back(i, GAMES.train.turns[i] + 2.7)]));

export function createTurnScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'my-turn'), ...TURN_POSE, framing: { far: FAR }, renderScene: scene });
  const kit = createKit(THREE, scene);
  setupSceneLighting(THREE, scene, { sky: 0x9adcfa, hemisphere: [0xf4fcff, 0xa8d088, 2.2], sun: { color: 0xfff2d0, intensity: 2, position: [5, 10, 7] } });
  const sound = createStorySound(audio);
  createPlayground(THREE, scene, kit); createSlide(THREE, scene, kit);
  const friends = createPlaygroundFriends(THREE, scene, kit, { sound }), pads = createPads(THREE, scene, kit, [...L.queue, [0, 0]]), sparkles = createSparkles(THREE, scene, { count: 90 });
  const momo = createMomo(THREE, scene, kit, { sound }), kirana = createPerson(THREE, scene, kit, 'kirana', { ...L.kirana, sound, look: PEOPLE['kirana-day'] }), mates = L.mates.map(id => createPlaymate(THREE, scene, kit, id, { sound }));
  const enter = createPathMover([[6.4, 0, 2.4], [4.4, 0, 1.4], [L.kirana.x, 0, L.kirana.z]]);

  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createTurnFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...GAMES.order.map(key => GAMES[key].end)), { onEnd: calm });
  const ready = () => !film.playing && !trick.active, WAIT = .4; // how they stand in line
  let next = 0, now = GAMES.order[0], heading = -1.4, turned = .85; const faces = [.85, .85, .85];
  const story = {
    cinematic: () => (ready() ? GAME_CINEMATICS[GAMES.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = GAMES.order[next]; next = (next + 1) % GAMES.order.length; turned = momo.object.rotation.y; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14, options = {}) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint, ...options });
  function calm() {
    momo.set({ ...L.momo, flowers: 5 }); momo.update(0); resetTravel(kirana.travel); kirana.update(0); pads.show(4); turned = L.momo.yaw;
    mates.forEach((mate, i) => { faces[i] = WAIT; mate.set({ x: L.queue[i][0], z: L.queue[i][1], yaw: WAIT }); mate.update(0); });
  }
  /** Puts Momo where his route is at time t. */
  function carry(route, t, dt, channels) {
    const w = route.at(t); turned = turnToward(turned, w.moving && !w.sliding ? w.yaw : w.sliding ? .7 : L.momo.yaw, dt, 5);
    momo.set({ ...channels, x: w.x, y: w.y, z: w.z, yaw: turned, squash: (channels.squash ?? 0) + (w.hop ? .1 * Math.cos(w.hop * TAU) * hold(w.hop, [.08, .92], .08) : 0), lean: w.sliding ? -.2 * hold(w.u, [.02, .72], .25) : 0 });
  }
  function carryMate(i, route, t, dt, channels = {}) {
    const w = route.at(t); faces[i] = turnToward(faces[i], w.moving && !w.sliding ? w.yaw : w.sliding ? .7 : w.x > 2 ? -.7 : WAIT, dt, 6);
    mates[i].set({ x: w.x, y: w.y, z: w.z, yaw: faces[i], step: w.moving && !w.sliding ? 1 : 0, arms: w.sliding && w.moving ? 1 : 0, ...channels });
  }

  function opening(t, dt) {
    const stuck = hold(t, [S.jam[1] - .2, S.free - .1], .25), joy = hold(t, S.cheer, .4), whee = hold(t, S.slide, .25), wait = hold(t, [S.lined + .2, S.climb[0] - .2], .4), wriggle = Math.sin(t * 13);
    carry(OPENING.momo, t, dt, { flowers: 4 + smooth(part(t, S.bloom)), squash: -.1 * stuck + .03 * stuck * wriggle, roll: .07 * stuck * wriggle + .07 * wait * Math.sin(t * 3.4), left: Math.max(joy, whee, .35 * stuck), right: Math.max(joy, whee, .35 * stuck), open: Math.max(.8 * stuck, whee, .7 * joy), joy: Math.max(joy, whee), step: .5 * wait });
    mates.forEach((mate, i) => { const cheer = hold(t, [S.slide[0] + .1, S.slide[1]], .3) + joy; carryMate(i, OPENING[mate.id], t, dt, stuck > 0 ? { squash: -.08 * stuck, roll: .1 * stuck * Math.sin(t * 13 + i * 2), arms: stuck } : cheer > 0 && !OPENING[mate.id].at(t).moving ? { arms: Math.min(1, cheer) } : {}); });
    pads.show(4 * part(t, [S.free, 4.4]));
    // Kirana walks in, shows them the line and cheers for each.
    const place = enter.progress(smooth(part(t, [.4, 2.6]))), walking = t > .4 && t < 2.35;
    heading = turnToward(heading, walking || t < .4 ? place.yaw : t < S.free + .4 ? -2.2 : t < S.lined ? -1.1 : t < S.slide[1] ? -1.9 : L.kirana.yaw, dt, 5);
    Object.assign(kirana.travel, { weight: 1, x: place.position[0], z: place.position[2], yaw: heading, walk: hold(t, [.4, 2.3], .3), wave: hold(t, [2.7, 3.2], .5), point: hold(t, [3.6, 4.8], .6), lift: hold(t, [6.8, 8.6], .8), cheer: hold(t, [10, 11], .7) + hold(t, [12.4, 13], .5) });

    if (passed(.05)) sound('wheee');
    if (passed(S.jam[1])) sound('squeak');
    if (passed(2.4)) sound('uhoh');
    if (passed(S.free)) sound('pop');
    if (passed(3.7) || passed(4.5)) sound('hop');
    if (passed(S.lined - .2)) sound('hello');
    for (const at of S.turns) { if (passed(at)) sound('hop'); if (passed(at + 1.2)) sound('wheee'); if (passed(at + 2.15)) sound('land'); }
    if (passed(S.climb[0] + .1)) sound('grow');
    if (passed(S.slide[0])) sound('wheee');
    if (passed(S.slide[1])) { sound('land'); sparkle(END[0], .6, END[2], 0xffe6a0, 16); }
    if (passed(S.bloom[0] + .1)) { sound('bloom'); sparkle(0, 2, .5, 0x7ac4f4, 22); }
    if (passed(S.cheer[0])) sound('cheer');
  }

  function work(n, dt) {
    if (n >= GAMES[now].end) { trick.stop(); return; }
    const I = GAMES[now], joy = hold(n, I.cheer, .5), base = { flowers: 5, left: joy, right: joy, joy, open: .7 * joy };
    if (now === 'dance') { // a little dance makes waiting short
      const sway = hold(n, I.sway, .6), hop = n * 1.5 % 1; turned = turnToward(turned, L.momo.yaw, dt, 5);
      momo.set({ ...base, yaw: turned + TAU * smooth(part(n, I.spin)), y: .22 * sway * Math.sin(Math.PI * hop) ** 2, step: sway, roll: .13 * sway * Math.sin(n * 1.5 * Math.PI), left: Math.max(joy, sway * (.5 + .4 * Math.sin(n * 4.7))), right: Math.max(joy, sway * (.5 - .4 * Math.sin(n * 4.7))), joy: Math.max(joy, sway) });
      mates.forEach((mate, i) => mate.set({ x: L.queue[i][0], z: L.queue[i][1], yaw: WAIT, y: .4 * sway * Math.max(0, Math.sin(n * 4.7 - i * 1.1)) ** 2, roll: .16 * sway * Math.sin(n * 4.7 + i), arms: sway * (.5 + .5 * Math.sin(n * 4.7 - i * 1.1)) })); kirana.travel.cheer = hold(n, [1.6, 4.6], .8);
      if (trick.passed(I.sway[0]) || trick.passed(2.6)) sound('xylophone');
      if (trick.passed(4.4)) { sound('giggle'); sparkle(0, 2.4, 0, 0xff8fb4, 18); }
    } else {
      const whee = hold(n, [I.slide[0], I.slide[1] - .3], .65); carry(RIDES[now], n, dt, { ...base, left: Math.max(joy, whee), right: Math.max(joy, whee), joy: Math.max(joy, whee), open: Math.max(.7 * joy, whee) });
      if (now === 'train') mates.forEach((_, i) => carryMate(i, TRAIN[i], n, dt)); else mates.forEach(mate => { mate.pose.arms = Math.max(whee, joy); });
      kirana.travel.cheer = now === 'train' ? hold(n, [3, 7.4], .8) : hold(n, [2.6, 4.2], .8);
      if (trick.passed(I.climb[0]) || trick.passed(I.climb[0] + 1)) sound('hop');
      if (trick.passed(I.slide[0])) sound('wheee');
      if (trick.passed(I.slide[1])) { sound('land'); sparkle(END[0], .6, END[2], 0xffe6a0, 16); }
      for (const at of I.turns ?? []) { if (trick.passed(at + 1.2)) sound('wheee'); if (trick.passed(at + 2.15)) { sound('land'); sparkle(END[0], .5, END[2], 0xffe6a0, 8); } }
    }
    if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.6, 0, 0xffd24a); }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = film.playing ? storyTime : (elapsed += step);
    if (film.playing) opening(t, step);
    else if (trick.update(step) >= 0 && trick.active) work(trick.t, step);
    passed = () => false;
    for (const thing of [momo, kirana, ...mates, friends, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    for (const thing of [trick, momo, kirana, ...mates, friends]) thing.reset();
    sparkles.clear(); next = 0; now = GAMES.order[0]; calm(); heading = -1.4; turned = .7; faces.fill(.7); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  calm(); momo.set({ ...L.momo, flowers: 10, wrap: 1, foam: 1, grin: 1 }); momo.update(0);
  mergeColoredParts(THREE, scene); // while everything is shown
  reset();
  return { ...template.complete({ update, reset, music: MUSIC['my-turn'], tapTargets: [
    { id: 'momo', object: momo.object, hit: momo.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...[kirana, ...mates, ...friends.targets].map(({ id, object, hit, onTap }) => ({ id, object, hit, onTap })),
  ].map(toTapTarget) }), watch: film };
}
