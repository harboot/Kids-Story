import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { FAR } from '../../core/outside.js';
import { createStorySound } from './audio.js';
import { leonardoPose } from './camera.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { shapesOf } from './props.js';
import { createRico } from './rico.js';
import { STUDY, STUDY_PLACES, createNotebook, createStudy, createStudyFriends } from './study.js';

// Scene 7, "The Backwards Writing": a night in Milan by the oil lamps. Leonardo, who is
// left-handed, fills a page from right to left; in the looking glass it reads the right
// way. Then he looks at the sky and wonders why it is blue. Every tap on him is the next:
// he reads in the glass, he wonders about the water, questions float round him.
export const NOTEBOOKS_LAYOUT = Object.freeze({
  leonardo: Object.freeze({ x: 0, z: 0, yaw: .15 }), rico: Object.freeze({ x: -1.8, y: .46, z: .6, yaw: .7 }),
  book: Object.freeze({ x: 1.85, z: -1, yaw: -.35 }), mirror: Object.freeze({ x: -2.3, z: -1.5, yaw: .45 }),
});
const L = NOTEBOOKS_LAYOUT;
/** Where he stands to write: beside the book, facing it. */
const DESK = Object.freeze({ x: .7, z: -.3, yaw: 2.2 });
export const NOTEBOOKS_STEPS = Object.freeze({ write: [1, 6.2], step: [6.4, 8], read: [7.4, 10], wonder: [9.6, 11.6], cheer: [11.8, 13], settle: 13.8 });
const S = NOTEBOOKS_STEPS;
export const notebooksGround = (x, z) => Math.max(
  Math.abs(x) > STUDY.half - .5 || z < STUDY.back + 1 ? STUDY.height : 0,
  Math.hypot(x - L.book.x, z - L.book.z) < 1.3 ? 2.7 : 0, Math.hypot(x - L.mirror.x, z - L.mirror.z) < 1.2 ? 3.1 : 0,
  Math.hypot(x - STUDY_PLACES.woodpecker[0], z - STUDY_PLACES.woodpecker[1]) < 1.2 ? 2.5 : 0, Math.hypot(x - STUDY_PLACES.basin[0], z - STUDY_PLACES.basin[1]) < 1 ? 1.8 : 0,
  Math.hypot(x - STUDY_PLACES.gears[0], z - STUDY_PLACES.gears[1]) < 1.1 ? 2 : 0);
export const NOTEBOOKS_POSE = leonardoPose([0, .1, 0], { orbitGround: notebooksGround, turnLimit: .75 });
export const NOTEBOOKS_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-2.2, 4, -7], angle: .15, distance: 8, height: -.4 }, // the moon in the window
    { t: 2.2, look: [1.5, 1.8, -.9], angle: -.35, distance: 4.2, height: .7 }, // from right to left
    { t: 5.6, look: [1.7, 1.8, -1], angle: -.25, distance: 3.6, height: .5 },
    { t: 7.8, look: [-2.1, 1.8, -1.4], angle: .35, distance: 4.4, height: .5 }, // in the looking glass
    { t: 10.4, look: [-.8, 2.6, -2.4], angle: .1, distance: 6.4, height: -.2 }, // why is the sky blue?
    { t: 12.4, look: [0, 1.6, -.4], angle: .1, distance: 5.4, height: 1 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['mirror', 'wheels', 'why']),
  mirror: Object.freeze({ end: 8, turn: [.2, 5.8], point: [1, 4.6], read: [1, 5.6], cheer: [6.2, 7.2] }),
  wheels: Object.freeze({ end: 8, write: [.4, 5.4], spin: [1, 5.8], cheer: [6.2, 7.2] }),
  why: Object.freeze({ end: 8, ask: [.6, 5.8], gaze: [.4, 4.8], cheer: [5.8, 7.2] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  mirror: view(8.2, { t: 1.8, look: [-1.8, 1.8, -1.2], angle: .3, distance: 4.8, height: .6 }, { t: 5.6, look: [-1.8, 1.8, -1.2], angle: .1, distance: 4.6, height: .6 }),
  wheels: view(8.2, { t: 1.8, look: [.8, 1.6, -.6], angle: -.4, distance: 4.8, height: 1.2 }, { t: 5.6, look: [1.6, 1.5, -1], angle: -.1, distance: 5.2, height: 1 }),
  why: view(8.2, { t: 1.8, look: [-.4, 2.4, -.6], angle: .2, distance: 6, height: .4 }, { t: 5.6, look: [-.4, 2.4, -.6], angle: -.25, distance: 6, height: .8 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
const DOT = [[-.13, .22], [-.04, .31], [.09, .3], [.15, .19], [.09, .09], [0, .02], [0, -.08], [0, -.26]];

/** His quill, and the question marks of blue light. */
function createBits(THREE, scene, kit) {
  const own = shapesOf(THREE, kit), quill = addGroup(THREE, scene, 'Quill'), q = own(quill);
  q.pipe(0xd8c4a0, 0, 0, .1, .014, .014, .36, 5).rotation.x = Math.PI / 2; q.ball(0xffffff, 0, .03, -.14, .03, .1, .17);
  const marks = Array.from({ length: 5 }, () => { const mark = addGroup(THREE, scene, 'Question mark'), m = own(mark); DOT.forEach(([x, y], i) => m.ball(0x7ac4ff, x, y, 0, i === DOT.length - 1 ? .07 : .055)); return mark; });
  const hide = () => { quill.visible = false; for (const mark of marks) mark.visible = false; };
  hide();
  /** `amount` 0..1 lifts them in a ring round his head. */
  const ask = (amount, n) => marks.forEach((mark, i) => {
    const a = (i - 2) * .62 + .12 * Math.sin(n * 1.4 + i);
    mark.visible = amount > .02; mark.position.set(Math.sin(a) * 1.5, 1.6 + 1.25 * amount + .15 * Math.sin(n * 2 + i * 2), -.2 - .2 * Math.cos(a)); mark.scale.setScalar(.001 + .999 * amount);
  });
  return { quill, ask, hide };
}

export function createNotebooksScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'notebooks'), ...NOTEBOOKS_POSE, framing: { far: FAR }, renderScene: scene, intro: NOTEBOOKS_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x22305c, fog: [45, 110], fogColor: 0x22305c, hemisphere: [0xffe8c8, 0x5a4a6a, 1.6], sun: { color: 0xffc488, intensity: 1.4, position: [-4, 7, 8] } });
  const sound = createStorySound(audio);
  createStudy(THREE, scene, kit);
  const notebook = createNotebook(THREE, scene, kit, { at: L.book, mirrorAt: L.mirror, sound }), friends = createStudyFriends(THREE, scene, kit, { sound });
  const man = createPerson(THREE, scene, kit, 'maestro', { ...L.leonardo, sound });
  const stool = shapesOf(THREE, kit)(addGroup(THREE, scene, 'Stool', L.rico.x, 0, L.rico.z));
  stool.pipe(0x9a6a40, 0, .4, 0, .48, .48, .1, 14); for (let i = 0; i < 3; i++) stool.pipe(0x7a5030, .3 * Math.sin(i * 2.1), .18, .3 * Math.cos(i * 2.1), .06, .07, .38, 6);
  // Oil lamps on stands at both sides.
  for (const x of [-3.9, 3.4]) { const lamp = shapesOf(THREE, kit)(addGroup(THREE, scene, 'Oil lamp', x, 0, -4)); lamp.pipe(0x5a5a62, 0, .9, 0, .05, .09, 1.8, 7); lamp.pipe(0x5a5a62, 0, .05, 0, .3, .35, .1, 10); lamp.pipe(0xc4673f, 0, 1.86, 0, .26, .14, .16, 10); lamp.ball(0xffb52e, 0, 2.08, 0, .09, .17, .09); lamp.ball(0xfff2a8, 0, 2.04, .04, .045, .09, .045); }
  const rico = createRico(THREE, scene, kit, { ...L.rico, sound });
  const bits = createBits(THREE, scene, kit), sparkles = createSparkles(THREE, scene, { count: 70 });
  const stepOut = createPathMover([[DESK.x, 0, DESK.z], [.4, 0, .3], [0, 0, 0]]);

  const clock = createStoryClock({ settle: S.settle, reducedMotion, onSettle: calm });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => clock.settled && !trick.active;
  let next = 0, now = TRICKS.order[0], heading = DESK.yaw;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint });
  const onGlass = () => sparkle(L.mirror.x, 2.2, L.mirror.z + .5, 0xfff2a8, 18);
  function calm() {
    bits.hide(); notebook.written = 1; notebook.read = 0; friends.state.turn = 0; rico.look = rico.hop = rico.copy = 0;
    Object.assign(man.travel, { weight: 0, walk: 0, paint: 0, point: 0, cheer: 0, wave: 0, nod: 0, gaze: 0 }); man.update(0);
  }
  /** The quill in front of his writing hand. */
  function holdQuill(amount) {
    const yaw = man.travel.weight ? man.travel.yaw : L.leonardo.yaw;
    bits.quill.visible = amount > .1;
    bits.quill.position.set(man.object.position.x + Math.sin(yaw) * .66 - Math.cos(yaw) * .3, 1.5 + .06 * Math.sin(man.travel.paint * 9), man.object.position.z + Math.cos(yaw) * .66 + Math.sin(yaw) * .3);
    bits.quill.rotation.set(0, yaw, 0); bits.quill.scale.setScalar(.001 + .999 * amount);
  }
  const stand = more => Object.assign(man.travel, { weight: 1, x: man.travel.x, z: man.travel.z, ...more });

  function opening(t, dt) {
    const write = hold(t, [S.write[0], S.write[1] - .6], .6), way = stepOut.progress(smooth(part(t, S.step)));
    heading = t < S.step[0] ? DESK.yaw : turnToward(heading, t < S.step[1] - .4 ? way.yaw : L.leonardo.yaw, dt);
    // At the glass he looks left, then up at the night sky.
    const toGlass = smooth(part(t, [8, 9])) - smooth(part(t, [9.8, 10.8])), toSky = smooth(part(t, [9.8, 10.8])) - smooth(part(t, [11.6, 12.6]));
    stand({ x: way.position[0], z: way.position[2], yaw: heading - 1.9 * toGlass - 2.5 * toSky, walk: hold(t, [S.step[0], S.step[1] - .3], .4),
      paint: write, point: hold(t, [8.6, 9.4], .6), gaze: hold(t, S.wonder, .6), cheer: hold(t, S.cheer, .7) });
    holdQuill(write);
    notebook.written = smooth(part(t, S.write)); notebook.read = smooth(part(t, S.read));
    bits.ask(hold(t, [10.2, 12], .7), t);
    friends.state.turn = hold(t, [2, 6], .8);
    rico.look = hold(t, [2, 11.4], .7); rico.hop = hold(t, [9, 10.2], .5); rico.copy = hold(t, S.cheer, .6);
    if (clock.passed(.1)) sound('evening');
    if (clock.passed(S.write[0]) || clock.passed(2.6) || clock.passed(4.4)) sound('quill');
    if (clock.passed(S.step[0])) sound('steps');
    if (clock.passed(S.read[0] + 1)) { sound('magic'); onGlass(); }
    if (clock.passed(S.wonder[0])) sound('angel');
    if (clock.passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2.8, 0, 0xffd23a); }
  }

  function work(n, dt) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], cheer = hold(n, I.cheer, .7);
    stand({ x: 0, z: 0, yaw: L.leonardo.yaw, cheer, walk: 0 });
    if (now === 'mirror') { // he turns to the glass and reads it the right way round
      const turned = smooth(part(n, [I.turn[0], I.turn[0] + 1.2])) - smooth(part(n, [I.turn[1], I.turn[1] + 1.2]));
      man.travel.yaw = L.leonardo.yaw - 1.9 * turned; man.travel.point = hold(n, I.point, .7);
      notebook.read = hold(n, I.read, .9); rico.look = turned;
      if (trick.passed(I.read[0])) sound('paper');
      if (trick.passed(2.4)) { sound('magic'); onGlass(); }
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else if (now === 'wheels') { // he writes down how the wheels turn
      const turned = smooth(part(n, [.2, 1.4])) - smooth(part(n, [5.4, 6.6])), write = hold(n, I.write, .6);
      man.travel.yaw = L.leonardo.yaw + 1.75 * turned; man.travel.paint = write; holdQuill(write);
      friends.state.turn = hold(n, I.spin, .8); rico.look = write; rico.hop = cheer;
      if (trick.passed(I.write[0]) || trick.passed(2.6)) sound('quill');
      if (trick.passed(I.spin[0])) sound('creak');
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else { // why is the sky blue? why, why, why?
      man.travel.gaze = hold(n, I.gaze, .8); bits.ask(hold(n, I.ask, .9), n); rico.look = man.travel.gaze; rico.copy = cheer;
      if (trick.passed(I.ask[0])) sound('angel');
      if (trick.passed(2.8)) { sound('magic'); sparkle(0, 3.4, 0, 0x9ad4ff, 18); }
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.8, 0, 0xffd23a, 18); }
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step);
    else if (trick.update(step) >= 0 && trick.active) work(trick.t, step);
    for (const thing of [man, notebook, friends, rico, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, trick, man, notebook, friends, rico]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; heading = DESK.yaw; calm(); update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.notebooks, tapTargets: [
    { ...targetOf(man), cinematic: story.cinematic, onTap: story.onTap },
    ...[...notebook.targets, rico, ...friends.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
