import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { isaacPose } from './camera.js';
import { courtGround, createCourt } from './court.js';
import { createCrowd, crowdGround } from './crowd.js';
import { metadata } from './metadata.js';
import { createMiller } from './miller.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { approach, createReaction, lerp } from './props.js';
import { addSky } from './sky.js';

// Scene 5, "Off to Cambridge": eighteen-year-old Isaac walks in through the great gate with
// his books, serves a master his dinner to pay his way, then sits down to read. Every other
// tap on Isaac: the bell calls him, he fetches the master another plate, and reads again.
export const CAMBRIDGE_LAYOUT = Object.freeze({
  seat: Object.freeze([0, .4]), gate: Object.freeze([0, -11]), kitchen: Object.freeze([-2.3, -.35]), serve: Object.freeze([2.4, -.25]),
  master: Object.freeze({ x: 4.45, z: -.5, yaw: -1.4 }), miller: Object.freeze({ x: -1.25, z: 1.2, yaw: .6 }),
  books: Object.freeze([1.05, .48, .28]), trayOut: Object.freeze([-3.2, .87, -.5]), trayIn: Object.freeze([3.05, .89, -.4]),
});
const L = CAMBRIDGE_LAYOUT;
export const CAMBRIDGE_STEPS = Object.freeze({ enter: [.4, 4.6], drop: 5.1, fetch: [5.3, 6.9], take: 7.1, serve: [7.4, 9.6], give: 9.8, back: [10.2, 12], sit: [12.1, 13], settle: 13.8 });
const S = CAMBRIDGE_STEPS;
export const cambridgeGround = (x, z) => Math.max(courtGround(x, z), crowdGround(x, z), Math.hypot(x - L.master.x, z - L.master.z) < .8 ? 2.3 : 0);
export const CAMBRIDGE_POSE = isaacPose([L.seat[0], 1.1, L.seat[1]], { orbitGround: cambridgeGround });
export const CAMBRIDGE_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 4.2, -14], angle: .08, distance: 12, height: 0 }, // the great gate
    { t: 2.6, look: [0, 1.6, -7], angle: -.12, distance: 8, height: 1.8 },
    { t: 5.2, look: [.3, 1.1, -.4], angle: .14, distance: 5.2, height: 1.5 }, // the books go down
    { t: 7.2, look: [-2.2, 1.1, -.5], angle: .3, distance: 5, height: 1.7 },
    { t: 9.8, look: [2.8, 1.2, -.5], angle: -.3, distance: 5, height: 1.7 }, // dinner is served
    { t: 12.6, look: [0, 1.1, .2], angle: .06, distance: 5.6, height: 1.9 },
  ],
});
export const DINNER_STORY = Object.freeze({ end: 11, stand: [.3, 9.6], go: [.9, 2.6], take: 2.7, fetch: [3, 4.9], fill: 5.1, serve: [5.5, 7.4], give: 7.6, back: [8, 9.5] });
export const DINNER_CINEMATIC = Object.freeze({ duration: 11, fromPose: true, absolute: true,
  keys: [{ t: 1.4, look: [1.2, 1.2, 0], angle: -.15, distance: 5.6, height: 1.8 }, { t: 4.2, look: [-1.4, 1.1, -.3], angle: .2, distance: 6, height: 2 }, { t: 7.2, look: [1.6, 1.1, -.3], angle: -.2, distance: 5.8, height: 1.9 }, { t: 10, look: [0, 1.1, .3], angle: .05, distance: 5.2, height: 1.7 }] });

export function createCambridgeScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'cambridge'), ...CAMBRIDGE_POSE, renderScene: scene, intro: CAMBRIDGE_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xd0e8f8, fog: [60, 130], fogColor: 0xf4e8d4, hemisphere: [0xfff8ee, 0x9a8a62, 2.1], sun: { color: 0xffdca0, intensity: 2.1, position: [-7, 9, 8] } });
  const sound = createStorySound(audio), sky = addSky(THREE, scene, { top: 0x70a8dc, mid: 0xc4def2, horizon: 0xfbe8c4, sun: { direction: [.7, .34, -.5], color: 0xffe090, size: 6 }, cloud: 0xfff8ee, shade: 0xb0a0a0 });
  const court = createCourt(THREE, scene, kit, { sound });
  const isaac = createPerson(THREE, scene, kit, 'student', { x: L.seat[0], z: L.seat[1], sound });
  const master = createPerson(THREE, scene, kit, 'master', { ...L.master, sound });
  const crowd = createCrowd(THREE, scene, kit, { sound });
  const miller = createMiller(THREE, scene, kit, { ...L.miller, sound });
  const { mesh, box, round, matte } = kit, drum = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n);

  // Things he carries, each tappable once it is put down.
  const thing = (id, name, cue, y, radius, build) => {
    const object = addGroup(THREE, scene, name), body = addGroup(THREE, object, `${name} parts`), react = createReaction(() => sound(cue));
    const parts = build(body);
    let time = 0;
    return { id, object, hit: createHitBox(THREE, object, { y, radius, name: `${name} hit area` }), onTap: react.onTap, parts,
      update(dt) { const amount = react.step(dt); time += dt; body.position.y = .12 * amount * Math.abs(Math.sin(time * 5)); body.rotation.y = .3 * amount * Math.sin(time * 4); },
      reset() { react.reset(); time = 0; this.update(0); } };
  };
  const books = thing('books', 'Books', 'page', .25, .5, body => [[0x8a3a34, .5, 0], [0x3a5a7a, .44, .12], [0x5a7a3a, .46, -.1], [0xa87a30, .38, .2]].forEach(([tint, w, turn], i) => { const book = addGroup(THREE, body, 'Stacked book', 0, .05 + i * .1, 0, turn); mesh(box, matte(tint), 0, 0, 0, w, .09, .34, book); mesh(box, matte(0xfdf6e0), .012, 0, .012, w - .02, .065, .33, book); }));
  const tray = thing('tray', 'Food tray', 'plates', .2, .55, body => {
    mesh(box, matte(0x9a6c40), 0, 0, 0, .74, .045, .46, body);
    const food = addGroup(THREE, body, 'Food');
    mesh(drum(.16, .12, .04), matte(0xfaf4e6), -.17, .045, 0, 1, 1, 1, food); mesh(round, matte(0xd8964a), -.19, .11, -.02, .1, .065, .075, food); mesh(round, matte(0x7ab04a), -.1, .08, .07, .05, .035, .05, food);
    mesh(drum(.11, .07, .09), matte(0xc0603c), .14, .07, -.07, 1, 1, 1, food); mesh(drum(.075, .075, .012), matte(0xf0b848), .14, .116, -.07, 1, 1, 1, food);
    mesh(drum(.06, .052, .15, 10), matte(0x8a8e96), .24, .1, .11, 1, 1, 1, food);
    return food;
  });
  const book = addGroup(THREE, isaac.object, 'Book');
  for (const s of [-1, 1]) { const half = addGroup(THREE, book, 'Book half'); half.rotation.z = s * .22; mesh(box, matte(0x6a2e4a), s * .16, -.02, 0, .34, .035, .42, half); mesh(box, matte(0xfdf6e0), s * .155, .012, 0, .3, .035, .38, half); }

  const way = (from, to, bend = 1.2) => createPathMover([[from[0], 0, from[1]], [(from[0] + to[0]) / 2, 0, (from[1] + to[1]) / 2 + bend], [to[0], 0, to[1]]]);
  const paths = { enter: way(L.gate, L.seat, 0), fetch: way(L.seat, L.kitchen, .7), serve: way(L.kitchen, L.serve, 1.5), back: way(L.serve, L.seat, .8), go: way(L.seat, L.serve, .8), again: way(L.serve, L.kitchen, 1.5) };
  const sparkles = createSparkles(THREE, scene, { count: 50 }), point = { x: 0, y: 0, z: 0 }, left = new THREE.Vector3(), right = new THREE.Vector3();
  const sparkle = (x, y, z, tint, amount = 10) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: 1, tint });

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !isaac.busy && !master.busy || reducedMotion(), onSettle() { rest(); } });
  const dinner = createActionClock(DINNER_STORY.end, { onEnd() { rest(); } });
  const story = createStoryTap({ plan: DINNER_CINEMATIC, ready: () => clock.settled && !dinner.active && !isaac.busy, playing: () => dinner.active,
    start: () => dinner.start(), react: () => isaac.onTap() });
  const held = { books: 0, tray: 0 };
  let heading = 0, hands = null, full = true, arms = 0;
  const carry = dt => smooth(arms = approach(arms, hands ? 1 : 0, 3 * dt));

  /** As play goes on: Isaac on the bench with a book, the master at his dinner. */
  function rest() {
    resetTravel(isaac.travel); resetTravel(master.travel); miller.cheer = 0; heading = 0;
    Object.assign(master.travel, { weight: 1, ...L.master, sit: 1 });
    if (!clock.settled) return;
    Object.assign(isaac.travel, { weight: 1, x: L.seat[0], z: L.seat[1], yaw: 0, sit: 1, read: 1 });
    hands = null; full = true; arms = 0;
  }
  /** Isaac on `path` between the times `[a, b]`, turning calmly to where he goes. */
  function walk(path, t, [a, b], dt, then) {
    const at = path.progress(smooth(span(t, [a, b])));
    heading = turnToward(heading, t < b - .2 ? at.yaw : then, dt, 4.5);
    Object.assign(isaac.travel, { x: at.position[0], z: at.position[2], yaw: heading, walk: hold(t, [a, b - .1], .3) });
  }

  function opening(t, dt) {
    const T = isaac.travel;
    Object.assign(T, { weight: 1, sit: smooth(span(t, S.sit)), read: smooth(span(t, [S.sit[1] - .3, S.settle])) });
    if (t < S.fetch[0]) walk(paths.enter, t, S.enter, dt, .9);
    else if (t < S.serve[0]) walk(paths.fetch, t, S.fetch, dt, -1.9);
    else if (t < S.back[0]) walk(paths.serve, t, S.serve, dt, 1.75);
    else walk(paths.back, t, S.back, dt, 0);
    hands = t < S.drop ? 'books' : t >= S.take && t < S.give ? 'tray' : null;
    T.carry = carry(dt);
    full = true;
    master.travel.clap = hold(t, [S.give, S.give + 2], .6);
    miller.cheer = hold(t, [2, 5], .7) + hold(t, [12, 13.6], .5);
    if (clock.passed(S.enter[0])) sound('steps');
    if (clock.passed(2.2)) sound('bell');
    if (clock.passed(S.drop)) sound('page');
    if (clock.passed(S.take)) sound('plates');
    if (clock.passed(S.serve[0])) sound('steps');
    if (clock.passed(S.give)) { sound('plates'); sparkle(L.trayIn[0], 1.3, L.trayIn[2], 0xffe07a); }
    if (clock.passed(S.sit[1])) sound('page');
  }

  function work(n, dt) {
    const W = DINNER_STORY, T = isaac.travel, up = hold(n, W.stand, .6);
    Object.assign(T, { weight: 1, sit: 1 - up, read: 1 - up });
    if (n < W.fetch[0]) walk(paths.go, n, W.go, dt, 1.75);
    else if (n < W.serve[0]) walk(paths.again, n, W.fetch, dt, -1.9);
    else if (n < W.back[0]) walk(paths.serve, n, W.serve, dt, 1.75);
    else walk(paths.back, n, W.back, dt, 0);
    hands = n >= W.take && n < W.give ? 'tray' : null;
    T.carry = carry(dt);
    full = n < W.take || n >= W.fill;
    master.travel.clap = hold(n, [W.give, W.give + 2], .6); miller.cheer = hold(n, [1, 9], .7);
    if (dinner.passed(.1)) sound('bell');
    if (dinner.passed(W.take) || dinner.passed(W.fill)) sound('plates');
    if (dinner.passed(W.go[0]) || dinner.passed(W.serve[0])) sound('steps');
    if (dinner.passed(W.give)) { sound('cheer'); sparkle(L.trayIn[0], 1.3, L.trayIn[2], 0xffe07a); }
  }

  /** Where the books and the tray are: in his hands, put down, or gliding between the two. */
  function carried(t, dt) {
    isaac.object.updateWorldMatrix(true, true);
    isaac.joint('leftWrist').getWorldPosition(left); isaac.joint('rightWrist').getWorldPosition(right); left.add(right).multiplyScalar(.5);
    const place = (item, name, [x, y, z], lift) => {
      const object = item.object, k = held[name] = approach(held[name], hands === name ? 1 : 0, 4 * dt), e = smooth(k);
      object.position.set(lerp(x, left.x, e), lerp(y, left.y + lift, e), lerp(z, left.z, e));
      if (hands === name) object.rotation.y = turnToward(object.rotation.y, isaac.object.rotation.y, dt, 6);
    };
    place(books, 'books', L.books, -.08);
    place(tray, 'tray', !clock.settled && t < S.give - .5 ? L.trayOut : L.trayIn, 0);
    tray.parts.visible = full;
    book.position.copy(isaac.object.worldToLocal(left)); book.position.y += .02; book.position.z += .08; book.rotation.x = -.6;
    book.visible = isaac.travel.read > .4;
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step);
    else { const n = dinner.update(step); if (dinner.active) work(n, step); else rest(); }
    for (const each of [isaac, master, miller, crowd, court, sky, sparkles, books, tray]) each.update(step);
    carried(t, step);
  }
  function reset() {
    for (const each of [clock, dinner, story, isaac, master, miller, crowd, court, sky, books, tray]) each.reset();
    sparkles.clear(); hands = 'books'; full = true; heading = 0; rest();
    held.books = 1; held.tray = 0; books.object.rotation.y = 0; tray.object.rotation.y = -1.9;
    Object.assign(isaac.travel, { weight: 1, x: L.gate[0], z: L.gate[1], yaw: 0, carry: 1 });
    arms = 1;
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.cambridge, tapTargets: [
    { ...targetOf(isaac), id: 'isaac', cinematic: story.cinematic, onTap: story.onTap },
    ...[master, miller, books, tray, ...crowd.people, ...court.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
