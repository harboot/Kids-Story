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
import { metadata } from './metadata.js';
import { createMiller } from './miller.js';
import { MUSIC } from './music.js';
import { createOrchard, orchardGround } from './orchard.js';
import { createPerson } from './people.js';
import { approach, arc, createInstances, createReaction, lambert, lerp } from './props.js';
import { addSky } from './sky.js';

// Scene 6, "The Falling Apple": Isaac reads on the bench under the tree. Plop! An apple
// drops beside him. He picks it up and looks up at the tree, and little lights pour down
// from the branches: everything is pulled to the ground. Every other tap on Isaac: one more apple falls.
export const APPLE_LAYOUT = Object.freeze({
  seat: Object.freeze([0, -.3]), pick: Object.freeze([1, .65]), ground: Object.freeze([1.45, .13, 1.05]),
  branch: Object.freeze([.05, 3.15, -1.4]), branch2: Object.freeze([-.45, 3.2, -1.1]), ground2: Object.freeze([-.95, .13, .85]),
  onBench: Object.freeze([.95, .6, -.35]), miller: Object.freeze({ x: -1.35, z: .75, yaw: .7 }),
});
const L = APPLE_LAYOUT;
export const APPLE_STEPS = Object.freeze({ wobble: 3, fall: [3.8, 4.55], look: 5, stand: [5.3, 6.1], walk: [6.1, 7.2], stoop: [7.1, 8.4], take: 7.7, tree: [8.5, 9.7], wonder: [9.7, 12], lights: [10.1, 11.6], back: [12, 13], sit: [13, 13.8], settle: 14 });
const S = APPLE_STEPS;
export const appleGround = orchardGround;
export const APPLE_POSE = isaacPose([L.seat[0], 1.1, L.seat[1]], { orbitGround: appleGround });
export const APPLE_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [.1, 1.4, -.6], angle: .1, distance: 5.6, height: 1.2 }, // reading
    { t: 3.2, look: [.1, 2.6, -1.2], angle: -.1, distance: 6, height: .2 }, // up in the branches
    { t: 4.8, look: [1, .5, .8], angle: .12, distance: 4.4, height: 1.7 }, // plop
    { t: 7.8, look: [1.1, 1, .7], angle: .25, distance: 4.6, height: 1.4 },
    { t: 10.8, look: [-.2, 2.2, -1], angle: -.2, distance: 6.8, height: .6 }, // why always down?
    { t: 13.2, look: [0, 1.2, -.2], angle: .05, distance: 5.6, height: 1.8 },
  ],
});
export const PLOP_STORY = Object.freeze({ end: 8.5, fall: [1.2, 1.95], look: [2.1, 4], wonder: [3.6, 6.2], lights: [3.9, 5.4], gone: [5.6, 6.4], grow: [6.8, 7.8] });
export const PLOP_CINEMATIC = Object.freeze({ duration: 8.5, fromPose: true, absolute: true,
  keys: [{ t: 1, look: [-.4, 2.4, -1], angle: .15, distance: 6, height: .3 }, { t: 2.4, look: [-.6, .5, .6], angle: .2, distance: 4.8, height: 1.7 }, { t: 5, look: [-.2, 2.2, -1], angle: -.2, distance: 6.8, height: .6 }, { t: 7.6, look: [-.2, 2.2, -1], angle: .05, distance: 6.4, height: .8 }] });

export function createAppleScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'apple'), ...APPLE_POSE, renderScene: scene, intro: APPLE_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x8c88c0, fog: [44, 108], fogColor: 0xd89a98, hemisphere: [0xd8d0f8, 0x5a6a4a, 1.9], sun: { color: 0xffb478, intensity: 1.8, position: [-8, 6, 7] } });
  const sound = createStorySound(audio), sky = addSky(THREE, scene, { top: 0x3c4a86, mid: 0x9a7ab0, horizon: 0xffb489, sun: { direction: [-.8, .08, -.35], color: 0xff9a5a, size: 7 }, cloud: 0xffc8b0, shade: 0x8a6a96 });
  const orchard = createOrchard(THREE, scene, kit, { sound });
  const isaac = createPerson(THREE, scene, kit, 'home', { x: L.seat[0], z: L.seat[1], sound });
  const miller = createMiller(THREE, scene, kit, { ...L.miller, sound });
  const { mesh, box, round, matte } = kit, red = matte(0xe04a38, { emissive: 0x301008 });

  const makeApple = (name, id) => {
    const object = addGroup(THREE, scene, name), body = addGroup(THREE, object, `${name} body`), react = createReaction(() => sound('plop'));
    mesh(round, red, 0, 0, 0, .14, .13, .14, body); mesh(box, matte(0x4e3424), 0, .15, 0, .02, .09, .02, body); mesh(round, matte(0x5e9c4a), .06, .17, 0, .07, .015, .045, body);
    let time = 0;
    return { id, object, hit: createHitBox(THREE, object, { y: 0, radius: .4, name: `${name} hit area` }), onTap: react.onTap,
      update(dt) { const amount = react.step(dt); time += dt; body.position.y = .35 * amount * Math.abs(Math.sin(time * 5)); body.rotation.z = .5 * amount * Math.sin(time * 6); },
      reset() { react.reset(); time = 0; this.update(0); } };
  };
  const apple = makeApple('Fallen apple', 'apple'), second = makeApple('Second apple', 'second-apple');
  const book = addGroup(THREE, isaac.object, 'Book');
  for (const s of [-1, 1]) { const half = addGroup(THREE, book, 'Book half'); half.rotation.z = s * .22; mesh(box, matte(0x6a3a2a), s * .16, -.02, 0, .34, .035, .42, half); mesh(box, matte(0xfdf6e0), s * .155, .012, 0, .3, .035, .38, half); }
  // Little lights that stream down from the branches to the grass: the pull of the Earth.
  const DOTS = 36, path = createInstances(THREE, scene, 'Falling lights', new THREE.OctahedronGeometry(1, 0), lambert(THREE, 0xfff2b0, { emissive: 0xd0a840 }), DOTS);
  let shine = 0, time = 0, flow = 0;
  const draw = () => { for (let i = 0; i < DOTS; i++) { const a = i * 2.4, r = .5 + 1.9 * ((i * .618) % 1), u = (flow + i * .381) % 1, on = smooth(Math.max(0, Math.min(1, shine))); path.put(i, [-.3 + Math.sin(a) * r, 3.4 * (1 - u * u) + .15, -.6 + Math.cos(a) * r * .7], on * Math.sin(Math.PI * u) * .075 + .0001, [0, a, 0]); } };

  const sparkles = createSparkles(THREE, scene, { count: 60 }), point = { x: 0, y: 0, z: 0 }, left = new THREE.Vector3(), right = new THREE.Vector3();
  const sparkle = (x, y, z, tint, amount = 10) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: 1, tint });
  const way = (a, b) => createPathMover([[a[0], 0, a[1]], [(a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2 + .2], [b[0], 0, b[1]]]);
  const paths = { there: way(L.seat, L.pick), back: way(L.pick, L.seat) };
  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !isaac.busy || reducedMotion(), onSettle() { rest(); } });
  const again = createActionClock(PLOP_STORY.end, { onEnd() { rest(); } });
  const story = createStoryTap({ plan: PLOP_CINEMATIC, ready: () => clock.settled && !again.active && !isaac.busy, playing: () => again.active,
    start: () => again.start(), react: () => isaac.onTap() });
  let heading = 0, holding = false, held = 0, arms = 0;

  /** As play goes on: Isaac on the bench again, thinking, the apple beside him. */
  function rest() {
    resetTravel(isaac.travel); miller.cheer = 0; heading = 0; shine = 0;
    if (!clock.settled) return;
    Object.assign(isaac.travel, { weight: 1, x: L.seat[0], z: L.seat[1], yaw: 0, sit: 1 });
    holding = false; arms = held = 0;
  }
  function walk(path, t, [a, b], dt, then) {
    const at = path.progress(smooth(span(t, [a, b])));
    heading = turnToward(heading, t > a && t < b - .2 ? at.yaw : then, dt, 4.5);
    Object.assign(isaac.travel, { x: at.position[0], z: at.position[2], yaw: heading, walk: hold(t, [a, b - .05], .3) });
  }
  /** How far an apple has fallen: it speeds up, bounces once and lies still. */
  const drop = (object, a, b, t, [start, end]) => {
    const u = Math.max(0, Math.min(1, span(t, [start, end]))), k = u * u;
    object.position.set(lerp(a[0], b[0], u), lerp(a[1], b[1], k) + arc(span(t, [end, end + .35]), .22), lerp(a[2], b[2], u));
  };

  function opening(t, dt) {
    const T = isaac.travel;
    Object.assign(T, { weight: 1, sit: 1 - smooth(span(t, S.stand)) * (1 - smooth(span(t, S.sit))), read: 1 - smooth((t - S.look) / .6), lean: hold(t, S.stoop, .5),
      gaze: hold(t, [S.tree[0], S.wonder[1]], .7), think: hold(t, [S.wonder[0] + .3, S.wonder[1]], .7) });
    if (t < S.back[0]) walk(paths.there, t, S.walk, dt, t < S.tree[0] ? .7 : t < S.wonder[0] ? -2.2 : .2);
    else walk(paths.back, t, S.back, dt, 0);
    holding = t >= S.take && t < S.sit[0];
    T.carry = smooth(arms = approach(arms, holding && (t < S.wonder[0] || t > S.back[0]) ? 1 : 0, 3 * dt));
    shine = span(t, S.lights) * (1 - smooth(span(t, [S.back[0], S.back[1]])));
    miller.cheer = hold(t, [4.4, 6.5], .5) + hold(t, [10.5, 13], .7);
    if (clock.passed(S.wobble)) sound('leaves');
    if (clock.passed(S.fall[1])) { sound('plop'); sparkle(L.ground[0], .3, L.ground[2], 0xffe07a); }
    if (clock.passed(S.walk[0])) sound('steps');
    if (clock.passed(S.take)) sound('page');
    if (clock.passed(S.wonder[0])) sound('hoot');
    if (clock.passed(S.lights[0])) sound('wonder');
    if (clock.passed(S.lights[1])) sparkle(L.ground[0], .4, L.ground[2], 0xfff0b0, 16);
  }

  function work(n, dt) {
    const W = PLOP_STORY, T = isaac.travel;
    Object.assign(T, { weight: 1, x: L.seat[0], z: L.seat[1], yaw: heading = turnToward(heading, n > W.wonder[0] && n < W.wonder[1] ? -.7 : 0, dt, 4.5),
      sit: 1 - hold(n, [W.wonder[0] - .5, W.wonder[1] + .5], .5), gaze: hold(n, [.3, W.fall[0]], .6) + hold(n, [W.wonder[0], W.wonder[1]], .7),
      think: hold(n, W.wonder, .7), wave: hold(n, W.look, .6) });
    shine = span(n, W.lights) * (1 - smooth(span(n, W.gone)));
    miller.cheer = hold(n, [1.8, 7], .6);
    if (again.passed(.2)) sound('leaves');
    if (again.passed(W.fall[1])) { sound('plop'); sparkle(L.ground2[0], .3, L.ground2[2], 0xffe07a); }
    if (again.passed(W.lights[0])) sound('wonder');
    if (again.passed(W.grow[0])) sparkle(L.branch2[0], L.branch2[1], L.branch2[2] + .4, 0xfff0b0, 8);
  }

  /** The apples and the book. */
  function place(t, n, dt) {
    isaac.object.updateWorldMatrix(true, true);
    isaac.joint('leftWrist').getWorldPosition(left); isaac.joint('rightWrist').getWorldPosition(right); left.add(right).multiplyScalar(.5);
    // The first apple: on its branch, falling, on the grass, in his hands, then on the bench.
    const spot = clock.settled || t >= S.sit[0] ? L.onBench : L.ground;
    if (!clock.settled && t < S.take) drop(apple.object, L.branch, L.ground, t, S.fall);
    else {
      held = approach(held, holding ? 1 : 0, 3 * dt); const e = smooth(held);
      apple.object.position.set(lerp(spot[0], left.x, e), lerp(spot[1], left.y, e), lerp(spot[2], left.z, e));
    }
    if (!clock.settled && t > S.wobble && t < S.fall[0]) apple.object.position.x += .03 * Math.sin((t - S.wobble) * 22);
    // The second apple hangs on its branch until a tap; afterwards a new one grows there.
    const W = PLOP_STORY;
    if (again.active && n < W.gone[1]) drop(second.object, L.branch2, L.ground2, n, W.fall); else second.object.position.set(...L.branch2);
    second.object.scale.setScalar(!again.active ? 1 : n < W.gone[0] ? 1 : n < W.gone[1] ? 1 - smooth(span(n, W.gone)) : smooth(span(n, W.grow)));
    book.position.copy(isaac.object.worldToLocal(left)); book.position.y += .02; book.position.z += .08; book.rotation.x = -.6;
    book.visible = isaac.travel.read > .4;
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    let n = 0;
    if (!clock.settled) opening(t, step);
    else { n = again.update(step); if (again.active) work(n, step); else rest(); }
    for (const thing of [isaac, miller, orchard, sky, sparkles, apple, second]) thing.update(step);
    place(t, n, step);
    time += step; flow += step * .45; draw();
  }
  function reset() {
    for (const thing of [clock, again, story, isaac, miller, orchard, sky, apple, second]) thing.reset();
    sparkles.clear(); holding = false; held = arms = heading = shine = time = flow = 0; rest();
    Object.assign(isaac.travel, { weight: 1, x: L.seat[0], z: L.seat[1], yaw: 0, sit: 1, read: 1 });
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.apple, tapTargets: [
    { ...targetOf(isaac), id: 'isaac', cinematic: story.cinematic, onTap: story.onTap },
    ...[miller, apple, second, ...orchard.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
