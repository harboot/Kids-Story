import { createTrainFilm } from './train-watch.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { FAR } from '../../core/outside.js';
import { createStorySound } from './audio.js';
import { thomasPose } from './camera.js';
import { createGlim } from './glim.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { createKit } from './props.js';
import { CAR, carGround, createCar, createLine, createPress } from './train.js';

// Scene 3, "The Newsboy on the Train": about 1860, in the baggage car. Al prints his newspaper,
// takes one to a passenger, gets a coin and shows the next one to us. Every other tap on him
// prints a new one.
export const TRAIN_LAYOUT = Object.freeze({
  start: Object.freeze({ x: -1.25, z: -.35, yaw: -1.3 }),
  buyer: Object.freeze({ x: 1.05, z: .05, yaw: 1.5 }),
  al: Object.freeze({ x: -.15, z: .75, yaw: .12 }),
  gentleman: Object.freeze({ x: CAR.seat[0], z: CAR.seat[1], yaw: -1.05 }),
  lady: Object.freeze({ x: 3.95, z: -1.7, yaw: -.8 }),
  glim: Object.freeze([-1.1, 2.9, -1.4]),
});
const L = TRAIN_LAYOUT;
export const TRAIN_STEPS = Object.freeze({ print: [.8, 4.6], take: 4.8, walk: [5.2, 7], give: 7.8, back: [9, 10.6], settle: 12.6 });
const S = TRAIN_STEPS;
export const trainGround = (x, z) => Math.max(carGround(x, z), ...[[L.al, 2.3], [L.gentleman, 2.2], [L.lady, 2.3]].map(([who, tall]) => (Math.hypot(x - who.x, z - who.z) < .65 ? tall : 0)));
export const TRAIN_POSE = thomasPose([-.1, 1.25, .5], { orbitGround: trainGround, turnLimit: .8 });
export const TRAIN_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 2.3, -3.2], angle: .12, distance: 6.6, height: .2 }, // the country going by
    { t: 2.4, look: [-2.1, 1.3, -.5], angle: .22, distance: 4.4, height: 1.1 }, // the little press
    { t: 4.6, look: [-1.6, 1.5, -.4], angle: .08, distance: 4.3, height: 1 }, // a new paper
    { t: 7.4, look: [1.4, 1.4, 0], angle: -.14, distance: 4.5, height: 1.1 }, // the passenger buys one
    { t: 9.2, look: [1.2, 1.4, .1], angle: -.1, distance: 4.4, height: 1.1 },
    { t: 11, look: [0, 1.4, .4], angle: .05, distance: 5.6, height: 1.3 },
  ],
});
export const PRINT = Object.freeze({ end: 4.6 });
export const PRINT_CINEMATIC = Object.freeze({ duration: 5.2, fromPose: true, absolute: true,
  keys: [{ t: 1.5, look: [-1.8, 1.4, -.2], angle: .2, distance: 4, height: 1.1 }, { t: 3.6, look: [-.5, 1.6, .5], angle: -.06, distance: 3.9, height: .9 }] });

export function createTrainScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'train'), ...TRAIN_POSE, framing: { far: FAR }, renderScene: scene });
  const kit = createKit(THREE, scene), sound = createStorySound(audio);
  setupSceneLighting(THREE, scene, { sky: 0x9ad0f4, fog: [42, 100], fogColor: 0xd8ecf8, hemisphere: [0xfff6e8, 0x9a7a5a, 2.1], sun: { color: 0xfff0cc, intensity: 1.7, position: [4, 8, 9] } });
  const line = createLine(THREE, scene, kit), car = createCar(THREE, scene, kit, { sound }), press = createPress(THREE, scene, kit, { sound });
  seats(THREE, scene, kit);
  const person = (who, options) => createPerson(THREE, scene, kit, who, { ...options, sound });
  const al = person('newsboy', L.al), gentleman = person('gentleman', { ...L.gentleman, sitting: true }), lady = person('lady', L.lady), family = [al, gentleman, lady];
  const held = newspaper(THREE, al.object, kit, 'Al newspaper', [0, 1.22, .46]), bought = newspaper(THREE, gentleman.object, kit, 'Sold newspaper', [0, 1.28, .62]);
  const glim = createGlim(THREE, scene, kit, { x: L.glim[0], y: L.glim[1], z: L.glim[2], sound });
  const sparkles = createSparkles(THREE, scene, { count: 50 }), point = { x: 0, y: 0, z: 0 };
  const sparkle = (x, y, z, tint, amount = 10) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: 1, tint });
  const spot = who => [who.x, 0, who.z];
  const there = createPathMover([spot(L.start), [0, 0, .25], spot(L.buyer)]), back = createPathMover([spot(L.buyer), [.45, 0, .7], spot(L.al)]);

  let storyTime = 0, passed = () => false;
  const film = createTrainFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const print = createActionClock(PRINT.end, { onEnd: calm });
  const story = createStoryTap({ plan: PRINT_CINEMATIC, ready: () => !film.playing && !print.active && !al.busy, playing: () => print.active, start: () => print.start(), react: () => al.onTap() });
  let heading = L.start.yaw;

  /** Where play starts: Al in the middle with the next paper, the gentleman reading his. */
  function calm() {
    for (const who of family) resetTravel(who.travel);
    al.travel.book = 1; gentleman.travel.book = 1; press.run = 0; glim.bright = 0;
    held.visible = bought.visible = true;
  }
  function opening(t, dt) {
    const out = t < S.back[0], path = out ? there : back, window = out ? S.walk : S.back, way = path.progress(smooth(span(t, window)));
    const want = t < window[0] ? (out ? L.start.yaw : L.buyer.yaw) : t < window[1] - .4 ? way.yaw : (out ? L.buyer.yaw : L.al.yaw);
    heading = t < .05 ? L.start.yaw : turnToward(heading, want, dt, 3);
    const has = smooth(span(t, [S.take, S.take + .4]));
    Object.assign(al.travel, { weight: 1, x: way.position[0], z: way.position[2], yaw: heading, walk: Math.max(hold(t, [S.walk[0], S.walk[1] - .1], .3), hold(t, [S.back[0], S.back[1] - .1], .3)),
      mix: hold(t, S.print, .7), book: has });
    held.visible = t > S.take && (t < S.give || t > S.back[0] + .4);
    bought.visible = t >= S.give;
    Object.assign(gentleman.travel, { book: smooth(span(t, [S.give - .6, S.give])), wave: hold(t, [5.6, 7], .7), think: hold(t, [1.6, 3.6], .7) });
    Object.assign(lady.travel, { clap: hold(t, [8.2, 10], .7), wave: hold(t, [10.4, 11.8], .7) });
    press.run = hold(t, S.print, .8); glim.bright = hold(t, [3.6, 5.2], .5);
    if (passed(.2)) sound('whistle');
    if (passed(.5)) sound('chug');
    if (passed(S.print[0] + .2)) sound('press');
    if (passed(2.6)) sound('press');
    if (passed(S.take)) { sound('page'); sparkle(L.start.x - .5, 1.5, L.start.z, 0xfff6d0, 12); }
    if (passed(S.walk[0])) sound('steps');
    if (passed(S.give)) { sound('coin'); sparkle(1.7, 1.6, 0, 0xffe07a, 14); }
    if (passed(S.back[0])) sound('chug');
    if (passed(11)) sound('giggle');
  }
  /** Al turns to the press, prints a new paper and holds it up. */
  function printing(n) {
    const away = hold(n, [.1, 3], .7);
    Object.assign(al.travel, { weight: 1, x: L.al.x - .55 * away, z: L.al.z - .55 * away, yaw: L.al.yaw - 1.9 * away, mix: hold(n, [.5, 2.4], .6), book: 1 - hold(n, [.2, 2.6], .6), cheer: 0 });
    held.visible = al.travel.book > .5;
    press.run = hold(n, [.6, 2.8], .6); glim.bright = hold(n, [2.6, 4], .6);
    lady.travel.clap = hold(n, [2.3, 3.7], .7); gentleman.travel.wave = hold(n, [2.4, 3.8], .7);
    if (print.passed(.8)) sound('press');
    if (print.passed(2.8)) { sound('page'); sparkle(L.al.x, 1.7, L.al.z + .4, 0xfff6d0, 12); }
    if (print.passed(3.6)) sound('giggle');
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = storyTime;
    if (film.playing) opening(t, step);
    else { const n = print.update(step); if (print.active) printing(n); }
    passed = () => false;
    for (const thing of [...family, press, glim, car, line, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [ print, story, ...family, press, glim, car, line]) thing.reset();
    heading = L.start.yaw; sparkles.clear(); calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return Object.assign(template.complete({ update, reset, music: MUSIC.train, tapTargets: [
    { ...targetOf(al), cinematic: story.cinematic, onTap: story.onTap },
    ...[gentleman, lady, press, glim, ...car.targets].map(targetOf),
  ].map(toTapTarget) }), { watch: film });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });

/** An open newspaper held in front of `parent`. */
function newspaper(THREE, parent, kit, name, [x, y, z]) {
  const { mesh, box, matte } = kit, paper = addGroup(THREE, parent, name, x, y, z);
  paper.rotation.x = -.35;
  mesh(box, matte(0xfaf6ea), 0, 0, 0, .62, .46, .02, paper); mesh(box, matte(0x3c3a44), 0, .16, .015, .46, .06, .008, paper);
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) mesh(box, matte(0x6a6872), s * .15, .06 - i * .07, .014, .22, .018, .006, paper);
  return paper;
}
/** The gentleman's trunk to sit on. */
function seats(THREE, scene, kit) {
  const { mesh, box, matte } = kit, trunk = addGroup(THREE, scene, 'Trunk seat', CAR.seat[0], 0, CAR.seat[1], L.gentleman.yaw);
  mesh(box, matte(0x3f6478), 0, .25, -.1, 1, .5, .7, trunk); for (const x of [-.3, .3]) mesh(box, matte(0xd8a848), x, .25, -.1, .08, .52, .72, trunk);
}
