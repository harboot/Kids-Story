import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { createCircleFilm } from './circle-watch.js';
import { createButterfly } from './butterfly.js';
import { milaPose } from './camera.js';
import { addCritters, addOtto } from './critters.js';
import { createEgg } from './egg.js';
import { EVENING_KEEP, addEveningLife, createCircle, createSwarm } from './evening.js';
import { gardenGround } from './garden.js';
import { addLakeLife, createLakeside } from './lakeside.js';
import { metadata } from './metadata.js';
import { PLANT, createMilkweed, onStep, underAt } from './milkweed.js';
import { MUSIC } from './music.js';
import { chance, createInstances, createPropSet, createReaction, shapeOf } from './props.js';
import { addSky } from './sky.js';

// Scene 10, "A New Tiny Egg": twilight by a quiet lake, a new place. Mila flies in as her
// mother once did, holds on under a leaf like the one she was born on and leaves one tiny egg. It begins to
// glow, the garden waves and a cloud of monarchs goes up: the circle is closed. Every tap on
// her is the next wonder: the baby in the egg waves while she sings, she dances in a ring of
// butterflies, and the four pictures of her life turn round her.
const EGG_X = -1.5, HANG = Object.freeze([EGG_X, underAt(EGG_X, 0), 0]), FULL = 1, SMALL = .5;
const CLING = Object.freeze([EGG_X, HANG[1] - 1.24, .556]), REST = Object.freeze([.75, underAt(.75, 0) - 1.55, .5]);
export const MIDDLE = Object.freeze([.1, REST[1] + .3, .3]);
export const CIRCLE_LAYOUT = Object.freeze({ hang: HANG, cling: CLING, rest: REST, middle: MIDDLE });
export const CIRCLE_STEPS = Object.freeze({ fly: [.1, 4.4], curl: [4.4, 5.5], lay: [5.6, 6.5], uncurl: [6.7, 7.6], over: [7.6, 9.4], glow: [8.6, 12.6], grow: [8.8, 10.4], swarm: [10, 12], cheer: [11.8, 13], settle: 13.9 });
export const TINY = .28; // how small the egg is when it is laid
const S = CIRCLE_STEPS, [, Y] = MIDDLE, LEVEL = -.35, RING = Object.freeze([.1, 2.9, 1.2]), BEHIND = Object.freeze([.1, 2.75, -.8]), WIDE = 1.5; // the circle of her life, and Mila in the middle of it, a little behind
export { gardenGround };
export const CIRCLE_POSE = milaPose(MIDDLE, { position: Object.freeze([MIDDLE[0] + .5, Y + .1, MIDDLE[2] + 5.2]), orbitGround: gardenGround });
export const CIRCLE_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [.4, 5, -3], angle: .5, distance: 8.6, height: 5 }, // a quiet lake at twilight
    { t: 2.4, look: [1.6, 4.6, -1.4], angle: .25, distance: 5.4, height: 1.6 }, // here she comes
    { t: 4.4, look: [EGG_X + .2, 4.2, .4], angle: .5, distance: 4.4, height: -.3 },
    { t: 5.7, look: [EGG_X, 4.5, .3], angle: 1.05, distance: 3.6, height: -.7 }, // under a leaf
    { t: 7.2, look: [EGG_X, 4.8, .2], angle: .7, distance: 3, height: -.7 }, // one tiny egg
    { t: 9.4, look: [-.7, 4.4, .2], angle: .05, distance: 3.9, height: -.3 }, // mother and egg
    { t: 11.8, look: [.1, 4.6, 0], angle: -.12, distance: 5.7, height: .2 }, // everybody is here
  ],
});
export const WONDERS = Object.freeze({ order: Object.freeze(['lullaby', 'dance', 'circle']),
  lullaby: Object.freeze({ end: 7.4, clear: [.4, 5.6], wave: 2.6 }),
  dance: Object.freeze({ end: 8, ring: [.3, 5.4], spin: [1.2, 5.4] }),
  circle: Object.freeze({ end: 9, show: [.3, 7], turn: [.3, 8.6] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const WONDER_CINEMATICS = Object.freeze({
  lullaby: view(7.6, { t: 1.6, look: [EGG_X + .5, 4.6, .1], angle: -.1, distance: 3.5, height: -.25 }, { t: 5.4, look: [EGG_X + .6, 4.6, .1], angle: .15, distance: 3.4, height: -.25 }),
  dance: view(8.2, { t: 1.6, look: [.1, Y, .3], angle: .3, distance: 5.6, height: .2 }, { t: 5.4, look: [.1, Y, .3], angle: -.3, distance: 5.6, height: .4 }),
  circle: view(9.2, { t: 1.5, look: [.1, RING[1], .3], angle: .1, distance: 5.6, height: .1 }, { t: 7, look: [.1, RING[1], .3], angle: -.1, distance: 5.6, height: .1 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window))), HEARTS = 16;

export function createCircleScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'circle'), ...CIRCLE_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x8a74b8, fog: [38, 124], fogColor: 0x8e7ab4, hemisphere: [0xe4dcff, 0x6a5270, 2.1], sun: { color: 0xffb4a0, intensity: 1.9, position: [-7, 7, 8] } });
  const sky = addSky(THREE, scene, { top: 0x232a66, mid: 0x7a5aa6, horizon: 0xf49c84, clouds: { color: 0xcab0e0, emissive: 0x4a3468 } });
  const sound = createStorySound(audio), lake = createLakeside(THREE, scene, kit, { keep: EVENING_KEEP }), plant = createMilkweed(THREE, scene, kit), swarm = createSwarm(THREE, scene, MIDDLE);
  const egg = createEgg(THREE, plant.leaf, kit, [HANG[0] - PLANT.x, HANG[1] - PLANT.leafY, HANG[2] - PLANT.z]); egg.object.name = 'New egg';
  const group = addGroup(THREE, scene, 'Mila'), mila = createButterfly(THREE, group, kit, { name: 'Mila butterfly', size: FULL, face: 1.35 }), hit = createHitBox(THREE, mila.object, { y: .1, radius: 1.5, name: 'Mila hit area' });
  mila.gaze = 1;
  const ring = addGroup(THREE, scene, 'Circle place', ...RING), circle = createCircle(THREE, ring, kit, WIDE);

  const set = createPropSet(THREE, scene, sound), nudge = createReaction(() => sound('hello'), { duration: 1.8 }), otto = onStep(.52);
  addOtto(THREE, set, kit, otto, Math.atan2(MIDDLE[0] - otto[0], MIDDLE[2] - otto[2]) + .5); addCritters(THREE, set, kit, ['pillbug', 'worm', 'mushrooms', 'bluebells']); addEveningLife(THREE, set, kit); addLakeLife(THREE, set, kit);

  // Little hearts that float up from the egg while Mila sings to it.
  const shape = Array.from({ length: 20 }, (_, i) => { const a = i / 20 * Math.PI * 2; return [.0095 * 16 * Math.sin(a) ** 3, .0095 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)), 0]; });
  const hearts = createInstances(THREE, scene, 'Song hearts', shapeOf(THREE, shape.flatMap((p, i) => [[0, 0, 0], p, shape[(i + 1) % 20]])), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }), HEARTS); for (let i = 0; i < HEARTS; i++) hearts.color(i, [0xff6a9a, 0xffb0c8, 0xffd86a][i % 3]);
  const sparkles = createSparkles(THREE, scene, { count: 60 }), spot = { x: 0, y: 0, z: 0 }, sparkle = ([x, y, z], tint, amount = 14, spread = 1.4) => { Object.assign(spot, { x, y, z }); sparkles.emit(spot, { amount, spread, tint }); };

  const curve = points => new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)), false, 'centripetal'), at = new THREE.Vector3(), way = new THREE.Vector3();
  const comes = curve([[9.5, 8.4, -13], [7.2, 6.8, -8], [5.2, 4.6, -4.4], [2.2, 3.4, -3], [-.6, 3.3, -1.5], CLING]), over = curve([CLING, [-1, 3.3, 1.2], [.2, 3.1, 1.2], REST]);

  let next = 0, now = WONDERS.order[0], joy = 0, song = 0, heading = 0, time = 0;
  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const watchFilm = createCircleFilm({ y: Y, resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const wonder = createActionClock(Math.max(...WONDERS.order.map(key => WONDERS[key].end)), { onEnd: calm });
  const resting = () => .02 + .1 * Math.sin(time * 1.2); // under the leaf there is only room for wide, flat wings
  function calm() {
    joy = song = heading = plant.sway = 0; Object.assign(egg, { grown: SMALL, clear: 0, glow: .35, swing: 0 }); swarm.shown = 1; swarm.dance = circle.show = circle.turn = 0;
    mila.object.position.set(...REST); mila.object.rotation.y = 0; Object.assign(mila, { flap: 0, spread: 1, curl: 0, pitch: LEVEL, roll: 0, fold: resting(), folding: 1, look: 0 });
  }
  const ready = () => !watchFilm.playing && !wonder.active;
  const story = {
    cinematic: () => (ready() ? WONDER_CINEMATICS[WONDERS.order[next]] : null),
    onTap() { if (!ready()) { nudge.onTap(); return; } now = WONDERS.order[next]; next = (next + 1) % WONDERS.order.length; wonder.start(); },
  };

  function opening(t, dt) {
    const going = t >= S.over[0], path = going ? over : comes, u = smooth(part(t, going ? S.over : S.fly));
    path.getPointAt(u, at); path.getTangentAt(u, way); mila.object.position.copy(at);
    const want = going || u > .9 ? 0 : Math.atan2(way.x, way.z); heading = t < .05 ? want : turnToward(heading, want, dt, 3.6); mila.object.rotation.y = heading;
    const low = smooth(part(t, [2.8, 3.7])), home = smooth(part(t, [9.2, 10.2])), curl = smooth(part(t, S.curl)) * (1 - smooth(part(t, S.uncurl)));
    Object.assign(mila, { flap: 1, spread: 1 - low, folding: home, fold: resting(), curl, pitch: .42 * curl + LEVEL * home, roll: .2 * hold(t, [.8, 2.6], .8), look: -.75 * hold(t, [8.8, 11], .8) });
    Object.assign(egg, { grown: TINY * smooth(part(t, S.lay)) + (SMALL - TINY) * smooth(part(t, S.grow)), glow: Math.max(hold(t, S.glow, 1), .35 * part(t, [11, 13])), clear: 0, swing: 0 });
    plant.sway = -.012 * curl; swarm.shown = smooth(part(t, S.swarm)); swarm.dance = circle.show = song = 0; joy = hold(t, S.cheer, .6);
    if (passed(.1)) sound('evening');
    if (passed(.6) || passed(2.4) || passed(S.over[0])) sound('flutter');
    if (passed(S.lay[0])) sound('lay');
    if (passed(S.lay[1])) sparkle([HANG[0], HANG[1] - .4, .2], 0xfff0b0, 10);
    if (passed(S.glow[0])) { sound('shimmer'); sparkle([HANG[0], HANG[1] - .5, .2], 0xffe07a, 18); }
    if (passed(S.swarm[0] + .2)) sound('friends');
    if (passed(S.cheer[0])) { sound('proud'); sparkle([MIDDLE[0], Y, 1.4], 0xffd84a, 24, 2.4); }
  }

  function work(n) {
    const I = WONDERS[now];
    if (n >= I.end) { wonder.stop(); return; }
    mila.fold = resting();
    if (now === 'lullaby') {
      const near = hold(n, I.clear, .9); song = near; egg.clear = near; egg.glow = .35 + .65 * near; egg.grown = SMALL + .3 * near; egg.swing = .12 * near * Math.sin(n * 2.4); mila.look = -.8 * near; mila.roll = .1 * near * Math.sin(n * 2.4); joy = .5 * hold(n, [I.wave, 5], .7);
      if (wonder.passed(I.clear[0])) sound('lullaby');
      if (wonder.passed(I.wave)) { sound('hello'); sparkle([HANG[0], HANG[1] - .7, .7], 0xffe07a, 12); }
      if (wonder.passed(4.8)) sound('giggle');
    } else if (now === 'dance') {
      const k = hold(n, I.ring, 1.4), air = hold(n, [.4, 6], .7), u = part(n, I.spin); swarm.dance = smooth(k); joy = hold(n, [1.4, 5.4], .8);
      mila.object.position.set(REST[0] - .65 * smooth(k), REST[1] - .5 * smooth(k) + .15 * k * Math.sin(n * 3), REST[2] + 1.1 * smooth(k)); mila.object.rotation.y = smooth(u) * Math.PI * 4; mila.flap = air; mila.folding = 1 - air; mila.spread = .55; mila.roll = .2 * k * Math.sin(n * 2);
      if (wonder.passed(I.ring[0])) sound('friends');
      if (wonder.passed(1.6)) sound('twirl');
      if (wonder.passed(3.4)) sound('flutter');
      if (wonder.passed(5.6)) { sound('proud'); sparkle([MIDDLE[0], Y, 1.6], 0xffa84a, 24, 2.6); }
    } else {
      const near = smooth(part(n, [.2, 2])) * (1 - smooth(part(n, [I.show[1], I.end - .2]))); mila.object.position.set(...REST.map((from, i) => from + (BEHIND[i] - from) * near));
      const k = smooth(part(n, [I.show[0], 2.4])) * (1 - smooth(part(n, [I.show[1], I.end - .2]))); circle.show = k; circle.turn = Math.PI * 2 * smooth(part(n, I.turn)); joy = hold(n, [2.6, 6.4], .8); mila.look = .35 * k * Math.sin(n * 1.2); egg.glow = .35 + .5 * k;
      [.4, 1, 1.5, 2].forEach((when, i) => { if (wonder.passed(when)) { sound(['one', 'two', 'three', 'tada'][i]); const a = i / 4 * Math.PI * 2; sparkle([RING[0] + Math.sin(a) * WIDE, RING[1] + Math.cos(a) * WIDE, RING[2] + .2], 0xffe08a, 10); } });
      if (wonder.passed(4.2)) sound('shimmer');
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = watchFilm.playing ? storyTime : (elapsed += step), touched = nudge.step(step); time += step;
    if (watchFilm.playing) opening(t, step); else { const n = wonder.update(step); if (wonder.active) work(n); else { if (n >= 0) calm(); mila.fold = resting(); } }
    passed = () => false;
    const { look, roll } = mila; mila.look += .3 * touched * Math.sin(t * 2.5); mila.roll += .12 * touched * Math.sin(t * 3);
    for (let i = 0; i < HEARTS; i++) { const u = (time * .22 + i / HEARTS) % 1; hearts.put(i, [HANG[0] + (chance(i) - .5) * 1.5 + .15 * Math.sin(time * 2 + i), HANG[1] - 1.9 + 1.5 * u, .9 + .9 * chance(i + 9)], Math.max(.001, song * Math.sin(Math.PI * u)), [0, .4 * Math.sin(time + i), .3 * Math.sin(time * 1.6 + i)]); }
    for (const thing of [plant, egg, mila, lake, swarm, circle, sky, sparkles]) thing.update(step);
    Object.assign(mila, { look, roll }); set.update(step, joy);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    time = 0; for (const thing of [ wonder, plant, egg, mila, lake, swarm, circle, sky, nudge, set]) thing.reset();
    sparkles.clear(); next = 0; now = WONDERS.order[0]; calm(); if (watchFilm.playing) opening(0, 0); update(0);
  }
  function reset() { watchFilm.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.circle, tapTargets: [
    { id: 'mila', object: group, hit, cinematic: story.cinematic, onTap: story.onTap },
    ...set.targets,
  ].map(toTapTarget) }), watch: watchFilm };
}
