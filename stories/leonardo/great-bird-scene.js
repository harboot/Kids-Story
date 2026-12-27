import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { leonardoPose } from './camera.js';
import { HILLTOP, HILLTOP_PLACES, createHilltop, createHilltopFriends } from './hilltop.js';
import { createKiteBird } from './kite.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { shapesOf } from './props.js';
import { createRico } from './rico.js';
import { createSky } from './sky.js';

// Scene 9, "The Great Bird": a windy morning on Monte Ceceri, about 1505. Leonardo opens
// a cage, the little birds fly free, a bird of prey soars, and he draws wings while Rico
// flaps with two leaves. Every tap on him is the next: the birds swoop round again, the
// great model wing beats, the bird of prey circles him.
export const GREAT_BIRD_LAYOUT = Object.freeze({
  leonardo: Object.freeze({ x: 0, z: 0, yaw: .15 }), rico: Object.freeze({ x: -1.7, y: .5, z: .5, yaw: .7 }),
  cage: Object.freeze({ x: 2.3, z: -1.5, yaw: 2.2 }),
});
const L = GREAT_BIRD_LAYOUT;
export const GREAT_BIRD_STEPS = Object.freeze({ walk: [1.4, 3.6], free: [4.2, 7.6], back: [7.4, 9.2], soar: [6.4, 11], draw: [9.2, 11.4], cheer: [11.7, 12.9], settle: 13.8 });
const S = GREAT_BIRD_STEPS;
export const greatBirdGround = (x, z) => Math.max(
  Math.hypot(x - HILLTOP_PLACES.cage[0], z - HILLTOP_PLACES.cage[1]) < 1.2 ? 2.3 : 0,
  Math.hypot(x - HILLTOP_PLACES.wing[0], z - HILLTOP_PLACES.wing[1]) < 2 ? 3 : 0,
  Math.hypot(x - HILLTOP_PLACES.paper[0], z - HILLTOP_PLACES.paper[1]) < 1.5 ? 4.6 : 0,
  (z < 0 || Math.abs(x) > 8.5) && Math.hypot(x, z) > HILLTOP.radius - 3 ? 4 : 0);
export const GREAT_BIRD_POSE = leonardoPose([0, 0, 0], { orbitGround: greatBirdGround });
export const GREAT_BIRD_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 0, -30], angle: .1, distance: 34, height: 9 }, // Florence in the valley
    { t: 2.6, look: [2, 1.4, -1.4], angle: -.35, distance: 5.6, height: .9 }, // the little cage
    { t: 4.8, look: [2.6, 2, -2], angle: -.2, distance: 5.8, height: .6 },
    { t: 7, look: [0, 4, -5], angle: .1, distance: 10, height: -1.4 }, // up they go
    { t: 9.6, look: [-1.2, 2, -1.6], angle: .25, distance: 7, height: .8 }, // wings on paper
    { t: 12, look: [0, 1.6, 0], angle: .1, distance: 5.4, height: 1 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['birds', 'wings', 'soar']),
  birds: Object.freeze({ end: 8, call: [.2, 6.4], gaze: [.6, 5.6], point: [1, 4], cheer: [6, 7.2] }),
  wings: Object.freeze({ end: 8, flap: [.6, 5.4], draw: [.4, 3.6], glide: [4, 5.8], cheer: [6.2, 7.2] }),
  soar: Object.freeze({ end: 8, soar: [.3, 6], glide: [1, 5], cheer: [5.8, 7.2] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  birds: view(8.2, { t: 1.8, look: [1, 2.6, -3], angle: -.2, distance: 8.4, height: -.4 }, { t: 5.6, look: [0, 3, -3.5], angle: .2, distance: 9, height: -.8 }),
  wings: view(8.2, { t: 1.8, look: [-2, 1.8, -1.8], angle: .35, distance: 7, height: .8 }, { t: 5.6, look: [-2, 1.8, -1.8], angle: .1, distance: 7, height: 1 }),
  soar: view(8.2, { t: 1.8, look: [0, 3, -1.5], angle: .15, distance: 8.5, height: -.6 }, { t: 5.6, look: [0, 3, -1.5], angle: -.3, distance: 8.5, height: -.2 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
const lerp = (a, b, k) => a + (b - a) * k;

/** His little book, and the wing he draws, which floats up to be seen. */
function createSketch(THREE, scene, kit) {
  const own = shapesOf(THREE, kit), book = addGroup(THREE, scene, 'Sketch book'), b = own(book);
  b.box(0xf6e8c4, 0, 0, 0, .46, .34, .03); b.box(0x8a5a38, 0, 0, -.025, .5, .38, .02); b.box(0x5a3a2a, 0, 0, .02, .012, .32, .004);
  const page = addGroup(THREE, scene, 'Wing drawing', -1.5, 2.3, .1, .2), p = own(page), INK = 0x8a5a38;
  p.box(0xf6e8c4, 0, 0, -.03, 1.4, 1, .03); p.box(INK, 0, .18, 0, 1.15, .03, .01).rotation.z = .16; for (let i = 0; i < 6; i++) { p.ball(INK, -.45 + i * .18, .02 + i * .03, 0, .05, .24 - i * .02, .008); } p.ball(INK, -.55, .06, 0, .08, .08, .008); p.box(INK, 0, -.34, 0, .7, .014, .008); p.box(INK, .1, -.42, 0, .5, .014, .008);
  const hide = () => { book.visible = page.visible = false; };
  hide();
  return { book, page, hide, show(amount) { page.visible = amount > .02; page.scale.setScalar(.001 + .999 * amount); page.position.y = 1.8 + .5 * amount; } };
}

/** A little bird on his left hand at the cage; he lifts it and it flies away. */
function createHandBird(THREE, scene, kit, man) {
  const bird = addGroup(THREE, scene, 'Hand bird'), b = shapesOf(THREE, kit)(bird);
  b.ball(0x3f8fd8, 0, 0, 0, .1, .09, .14); b.ball(0xffd23a, 0, -.03, .05, .075, .06, .08); b.ball(0x3f8fd8, 0, .09, .11, .07); b.cone(0xff9a3a, 0, .085, .2, .025, .08, 5).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) b.ball(0x23150e, s * .05, .11, .15, .016); b.box(0x2f6aa8, 0, .01, -.17, .07, .02, .14);
  const wings = [-1, 1].map(s => { const wing = addGroup(THREE, bird, 'Hand bird wing', s * .08, .03, 0); shapesOf(THREE, kit)(wing).ball(0x2f6aa8, s * .11, 0, -.01, .13, .018, .08); return { wing, s }; });
  const from = new THREE.Vector3(), LEAVES = S.free[0] + .2, GONE = LEAVES + 2.6;
  bird.visible = false;
  return {
    hide() { bird.visible = false; },
    /** `t` is the opening's time. */
    fly(t) {
      bird.visible = t > S.walk[0] && t < GONE;
      if (!bird.visible) return;
      const u = Math.max(0, (t - LEAVES) / (GONE - LEAVES));
      if (!u) { man.joint('leftWrist').getWorldPosition(from); from.y += .08; }
      bird.position.set(from.x + 3.2 * u * u, from.y + 3.4 * u - .8 * u * u, from.z - 2.6 * u * u);
      bird.rotation.y = man.object.rotation.y + .8 * Math.min(1, u * 2);
      bird.scale.setScalar(Math.max(.001, Math.min(1, (t - S.walk[0]) * 2, (GONE - t) * 2)));
      for (const { wing, s } of wings) wing.rotation.z = s * (u ? .9 * Math.sin(t * 16) : .1 + .08 * Math.sin(t * 5));
    },
  };
}

export function createGreatBirdScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'great-bird'), ...GREAT_BIRD_POSE, renderScene: scene, intro: GREAT_BIRD_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xcfeafa, fog: [45, 125], fogColor: 0xd8ecf4, hemisphere: [0xf6fbff, 0x7a8a52, 2.1], sun: { color: 0xffedc4, intensity: 2, position: [-6, 10, 8] } });
  const sound = createStorySound(audio), sky = createSky(THREE, scene);
  createHilltop(THREE, scene, kit);
  const friends = createHilltopFriends(THREE, scene, kit, { sound });
  const man = createPerson(THREE, scene, kit, 'maestro', { ...L.leonardo, sound });
  const rock = shapesOf(THREE, kit)(addGroup(THREE, scene, 'Flat rock', L.rico.x, 0, L.rico.z, .4));
  rock.ball(0xb8b0a0, 0, .2, 0, .7, .32, .55);
  const rico = createRico(THREE, scene, kit, { ...L.rico, sound });
  // Rico's two leaf wings.
  const leaves = [-1, 1].map(s => { const leaf = addGroup(THREE, rico.object, 'Leaf wing', s * .22, .3, 0), l = shapesOf(THREE, kit)(leaf); l.ball(0x6ab83a, s * .34, 0, 0, .36, .025, .19); l.box(0x3f7a2a, s * .34, .03, 0, .62, .012, .02); return { leaf, s }; });
  const kite = createKiteBird(THREE, scene, kit, { sound });
  const handBird = createHandBird(THREE, scene, kit, man);
  const sketch = createSketch(THREE, scene, kit), sparkles = createSparkles(THREE, scene, { count: 70 });
  const go = createPathMover([[0, 0, 0], [1.4, 0, -.4], [L.cage.x, 0, L.cage.z]]), back = createPathMover([[L.cage.x, 0, L.cage.z], [1, 0, -.3], [0, 0, 0]]);

  const clock = createStoryClock({ settle: S.settle, reducedMotion, onSettle: calm });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => clock.settled && !trick.active;
  let next = 0, now = TRICKS.order[0], heading = L.leonardo.yaw, soaring = 0, flapping = 0, air = 0;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.4, tint });
  function calm() {
    handBird.hide(); sketch.hide(); friends.state.free = 1; friends.state.flap = 0; soaring = flapping = 0; rico.look = rico.hop = rico.copy = 0;
    Object.assign(man.travel, { weight: 0, walk: 0, draw: 0, point: 0, cheer: 0, wave: 0, nod: 0, gaze: 0, glide: 0, paint: 0 }); man.update(0);
  }
  function holdBook(amount) {
    const yaw = man.travel.weight ? man.travel.yaw : L.leonardo.yaw;
    sketch.book.visible = amount > .1;
    sketch.book.position.set(man.object.position.x + Math.sin(yaw) * .62, 1.24, man.object.position.z + Math.cos(yaw) * .62);
    sketch.book.rotation.set(-.6, yaw, 0, 'YXZ'); sketch.book.scale.setScalar(.001 + .999 * amount);
  }
  const stand = more => Object.assign(man.travel, { weight: 1, ...more });
  /** The bird of prey: a wide ring high up; `soaring` 0..1 brings it swooping round him. */
  function fly(dt) {
    air = (air + dt * (.32 + .5 * soaring)) % (Math.PI * 2);
    const r = lerp(9, 3, soaring), y = lerp(6.6, 3.4, soaring) + .3 * Math.sin(air * 3);
    kite.object.position.set(r * Math.sin(air), y, -3 * (1 - soaring) + r * .8 * Math.cos(air));
    kite.object.rotation.set(0, air + Math.PI / 2, -.2 * soaring);
    kite.flap = soaring;
  }
  /** Rico beats his leaves. */
  function flapLeaves(t) { for (const { leaf, s } of leaves) leaf.rotation.z = s * (.15 + .75 * flapping * Math.sin(t * 8)); }

  function opening(t, dt) {
    let at = { x: 0, z: 0 }, want = L.leonardo.yaw, moving = 0;
    if (t >= S.back[0]) { const way = back.progress(smooth(part(t, S.back))); at = { x: way.position[0], z: way.position[2] }; want = t < S.back[1] - .4 ? way.yaw : L.leonardo.yaw; moving = hold(t, [S.back[0], S.back[1] - .3], .3); }
    else if (t >= S.walk[0]) { const way = go.progress(smooth(part(t, S.walk))); at = { x: way.position[0], z: way.position[2] }; want = t < S.walk[1] - .4 ? way.yaw : L.cage.yaw; moving = hold(t, [S.walk[0], S.walk[1] - .3], .3); }
    heading = turnToward(heading, want, dt);
    const draw = hold(t, [S.draw[0], S.draw[1] - .6], .6);
    stand({ x: at.x, z: at.z, yaw: heading, walk: moving, point: hold(t, [3.4, 5.4], .5), gaze: hold(t, [5, 6.8], .7), draw, cheer: hold(t, S.cheer, .7) });
    holdBook(draw);
    sketch.show(hold(t, [10, 11.6], .7));
    friends.state.free = smooth(part(t, S.free));
    friends.state.flap = hold(t, [9.6, 11.4], .7);
    soaring = hold(t, [S.soar[0], S.soar[1] - 1], 1.2);
    flapping = hold(t, [7, 11.6], .6);
    rico.look = hold(t, [4, 10.6], .7); rico.hop = hold(t, [8, 11.4], .6); rico.copy = hold(t, [7, 12.6], .6);
    if (clock.passed(.1)) sound('wind');
    if (clock.passed(S.walk[0]) || clock.passed(S.back[0])) sound('steps');
    if (clock.passed(S.free[0])) { sound('latch'); sound('chirp'); sparkle(HILLTOP_PLACES.cage[0], 1.6, HILLTOP_PLACES.cage[1], 0xfff2a8); }
    if (clock.passed(5.4)) sound('chirp');
    if (clock.passed(S.soar[0] + .6)) sound('kite');
    if (clock.passed(S.draw[0])) sound('draw');
    if (clock.passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2.8, 0, 0xffd23a); }
  }

  function work(n, dt) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], cheer = hold(n, I.cheer, .7);
    stand({ x: 0, z: 0, yaw: L.leonardo.yaw, cheer, walk: 0 });
    if (now === 'birds') { // he calls, and the little birds swoop back past him
      man.travel.gaze = hold(n, I.gaze, .8); man.travel.point = hold(n, I.point, .7);
      friends.state.free = 1 - .8 * hold(n, [I.call[0], 3.4], 1.4);
      rico.look = man.travel.gaze; flapping = cheer; rico.copy = cheer;
      if (trick.passed(I.call[0])) sound('hello');
      if (trick.passed(1.2) || trick.passed(4.4)) sound('chirp');
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else if (now === 'wings') { // the great wing beats; he draws it, then spreads his arms
      const draw = hold(n, I.draw, .6); man.travel.draw = draw; holdBook(draw); sketch.show(hold(n, [1.4, 3.8], .7));
      man.travel.glide = hold(n, I.glide, .7); friends.state.flap = hold(n, I.flap, .9);
      flapping = friends.state.flap; rico.copy = flapping; rico.hop = cheer;
      if (trick.passed(I.draw[0])) sound('draw');
      if (trick.passed(I.flap[0]) || trick.passed(3.4)) { sound('creak'); sound('flutter'); }
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else { // the bird of prey circles round him
      soaring = hold(n, I.soar, 1.4); man.travel.glide = hold(n, I.glide, .7); man.travel.gaze = hold(n, I.glide, .7);
      flapping = man.travel.glide; rico.copy = flapping; rico.look = soaring; rico.hop = cheer;
      if (trick.passed(I.soar[0])) sound('wind');
      if (trick.passed(1.4) || trick.passed(3.8)) sound('kite');
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.8, 0, 0xffd23a, 18); }
    }
  }

  let beat = 0;
  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step);
    else if (trick.update(step) >= 0 && trick.active) work(trick.t, step);
    beat = (beat + step) % (Math.PI * 2); fly(step); flapLeaves(beat);
    for (const thing of [man, friends, rico, kite, sky, sparkles]) thing.update(step);
    if (!clock.settled) handBird.fly(t);
  }
  function reset() {
    for (const thing of [clock, trick, man, friends, rico, kite, sky]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; heading = L.leonardo.yaw; air = beat = 0; calm(); update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC['great-bird'], tapTargets: [
    { ...targetOf(man), cinematic: story.cinematic, onTap: story.onTap },
    ...[rico, kite, ...friends.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
