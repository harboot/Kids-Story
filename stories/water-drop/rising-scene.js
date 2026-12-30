import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { createRisingFilm } from './rising-watch.js';
import { dropPose } from './camera.js';
import { createDrop, createLittleDrops } from './drop.js';
import { createFriend } from './friend.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { TAU, arc, chance, lerp } from './props.js';
import { createSeaLife } from './sea-life.js';
import { addFarIslands, createSea } from './sea.js';
import { createSkyLife } from './sky-life.js';
import { createSky, createSun } from './sky.js';
import { createBreeze, createVapour } from './vapour.js';

// Scene 2, "Up, Up and Away": the Sun warms Plip, who turns into vapour and floats up past
// clouds, gulls and a kite until the sea lies far below. Plip stays in the middle: the
// whole `world` sinks instead. Every tap on Plip is the next trick: a wide whirl, a cool
// breeze that makes a drop of Plip until the Sun helps, and pictures drawn with mist.
export const ALTITUDE = 22;
export const RISING_LAYOUT = Object.freeze({
  plip: Object.freeze({ x: 0, z: 0, yaw: .1 }), plop: Object.freeze({ x: -2.1, z: .5, yaw: .5 }), sun: Object.freeze([-15.5, -62]), sunHeight: 15,
  below: Object.freeze({ palms: Object.freeze([32, -42]), lighthouse: Object.freeze([-40, -36]), sailboat: Object.freeze([10, -45]), whale: Object.freeze([-12, 40]) }),
});
const L = RISING_LAYOUT, FLOAT = .2, HOVER = .35;
export const RISING_STEPS = Object.freeze({ beam: [.2, 4.2], warm: [.3, 2.4], turn: [2, 3.6], follow: [2.7, 4.2], rise: [3.2, 11.6], spin: [3.4, 6], look: [6.8, 9], cool: [10, 11.4], cheer: [11.7, 12.9], settle: 13.9 });
const S = RISING_STEPS;
export const risingGround = (x, z) => (Math.hypot(x - L.plop.x, z - L.plop.z) < .9 ? 1.9 : .45);
export const RISING_POSE = dropPose([L.plip.x, L.plip.z], { orbitGround: risingGround });
export const RISING_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-.2, 1.2, 0], angle: .15, distance: 4.8, height: .9 }, // on the sea, in the warm Sun
    { t: 2.6, look: [0, 1.35, 0], angle: -.25, distance: 4, height: .8 }, // something tickles
    { t: 4.8, look: [-.4, 1.6, 0], angle: .2, distance: 6.4, height: 1.2 }, // off the water
    { t: 7.6, look: [-.3, 1, 0], angle: .75, distance: 6.4, height: 3.6 }, // the sea is getting small
    { t: 10, look: [-.3, 1.7, 0], angle: .25, distance: 7, height: 1.3 },
    { t: 12.2, look: [0, 1.6, 0], angle: -.05, distance: 4.9, height: .85 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['whirl', 'breeze', 'pictures']),
  whirl: Object.freeze({ end: 7, open: [.3, 5.2], turn: [.5, 5.8], up: [.6, 4.8], turns: 3, height: 1.5, cheer: [5.4, 6.1] }),
  breeze: Object.freeze({ end: 10, blow: [.2, 3.6], shiver: [1, 2.4], drop: [1.7, 2.7], sink: [2.8, 4.6], beam: [4.4, 8.4], again: [5.4, 6.8], climb: [6, 8.2], cheer: [8.2, 9] }),
  pictures: Object.freeze({ end: 10.6, show: Object.freeze([['heart', [.6, 2.6]], ['fish', [3.8, 5.8]], ['star', [7, 9]]]), edge: .9 }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  whirl: view(7.2, { t: 1.6, look: [0, 2, 0], angle: .25, distance: 6.6, height: .7 }, { t: 4.8, look: [0, 2.3, 0], angle: -.3, distance: 6.8, height: .5 }),
  breeze: view(10.2, { t: 1.4, look: [0, 1.4, 0], angle: .15, distance: 4.4, height: .8 }, { t: 4.2, look: [0, .9, 0], angle: .3, distance: 6, height: 1.8 }, { t: 7.4, look: [0, 1.5, 0], angle: -.15, distance: 5.4, height: .8 }),
  pictures: view(10.8, { t: 1.4, look: [0, 2.7, 0], angle: .06, distance: 7, height: .1 }, { t: 8.8, look: [0, 2.7, 0], angle: -.12, distance: 7, height: .1 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

export function createRisingScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'rising'), ...RISING_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xd8f0fa, fog: [40, 98], hemisphere: [0xf8fdff, 0x78b0cc, 2.2], sun: { color: 0xfff4d8, intensity: 2, position: [5, 9, 8] } });
  const back = new THREE.DirectionalLight(0xffd890, 1); back.position.set(L.sun[0], 18, L.sun[1]); scene.add(back);
  const sound = createStorySound(audio), sky = createSky(THREE, scene, { top: 0x1f78d8, mid: 0x7cccf6, horizon: 0xd8f0fa }), sun = createSun(THREE, scene, { at: L.sun, height: L.sunHeight, sound });
  const world = addGroup(THREE, scene, 'World below'), sea = createSea(THREE, world, { sunAt: L.sun, shallows: [[...L.below.palms, 14], [...L.below.lighthouse, 8]] });
  const far = createSeaLife(THREE, world, kit, sea, { sound, places: L.below }), life = createSkyLife(THREE, world, kit, ALTITUDE, { sound }); addFarIslands(THREE, world);
  const plip = createDrop(THREE, scene, kit, 'plip', { sound }), plop = createDrop(THREE, scene, kit, 'plop', { sound }), friend = createFriend(plop, sound), others = createLittleDrops(THREE, scene, { count: 9, misty: true });
  const vapour = createVapour(THREE, scene), breeze = createBreeze(THREE, scene), sparkles = createSparkles(THREE, scene, { count: 48 });

  let storyTime = 0, passed = () => false;
  const film = createRisingFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => !film.playing && !trick.active; let next = 0, now = TRICKS.order[0], time = 0;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint });
  function calm() { sun.beam = breeze.amount = vapour.whirl = vapour.draw = 0; vapour.amount = 1; }
  /** A drop that floats on the sea (`light` 0) or in the air (1); `y` on top of that. */
  function place(drop, { x, z, yaw }, light, { y = 0, turn = 0, ...channels } = {}) {
    const phase = drop === plip ? 0 : 1.7, [lean, roll] = sea.slope(x, z), wet = (1 - light) * .6;
    drop.set({ x, z, yaw: yaw + turn, vapour: light, ...channels, left: Math.max(.12 * light, channels.left ?? 0), right: Math.max(.12 * light, channels.right ?? 0), y: y + lerp(sea.wave(x, z) - FLOAT, HOVER + .14 * Math.sin(time * 1.1 + phase), light), lean: lean * wet, roll: roll * wet + .07 * light * Math.sin(time * .8 + phase) });
  }

  function opening(t) {
    const light = smooth(part(t, S.turn)), up = smooth(part(t, S.rise)), cheer = hold(t, S.cheer, .7), warm = hold(t, S.warm, .9), arms = Math.max(.5 * hold(t, [S.rise[0], 8.6], .8), cheer), pal = smooth(part(t, S.follow));
    world.position.y = -ALTITUDE * up; sun.beam = hold(t, S.beam, .8); breeze.amount = .6 * hold(t, S.cool, .8); vapour.amount = light; vapour.whirl = .6 * hold(t, S.spin, 1);
    place(plip, L.plip, light, { warm, turn: TAU * smooth(part(t, S.spin)), left: arms, right: arms, wave: hold(t, [S.look[0] + .6, S.look[1] - .2], .7) * .6, open: Math.max(hold(t, [2.2, 5.4], .4), cheer), squash: -.08 * hold(t, S.turn, .5) });
    place(plop, L.plop, pal, { warm: .7 * hold(t, [1.2, 3], .8), left: Math.max(.5 * hold(t, [4.4, 7.6], .8), cheer), right: Math.max(.5 * hold(t, [4.4, 7.6], .8), cheer), open: Math.max(hold(t, [3, 6], .4), cheer), wave: .8 * hold(t, [.4, 1.4], .7) });
    if (passed(.1)) sound('waves');
    if (passed(S.warm[0])) sound('warm');
    if (passed(S.turn[0])) { sound('vapour'); sparkle(0, 1.4, 0, 0xffe07a); }
    if (passed(S.follow[0])) { sound('giggle'); sparkle(L.plop.x, 1.2, L.plop.z, 0xc8fff0); }
    if (passed(S.rise[0] + .4)) sound('whoosh');
    if (passed(7)) sound('gull');
    if (passed(S.cool[0])) sound('breeze');
    if (passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2, 0, 0xffffff); }
  }

  function work(n) {
    if (n >= TRICKS[now].end) { trick.stop(); return false; }
    const I = TRICKS[now], cheer = I.cheer ? hold(n, I.cheer, .7) : 0; let pal = {};
    if (now === 'whirl') { // vapour spreads out and spins like a tiny whirlwind
      const open = hold(n, I.open, 1), arms = Math.max(.6 * open, cheer); vapour.whirl = open;
      place(plip, L.plip, 1, { turn: TAU * I.turns * smooth(part(n, I.turn)), y: I.height * hold(n, I.up, 1.1), left: arms, right: arms, open: hold(n, [.6, 6.2], .4) });
      pal = { left: .7 * hold(n, [2, 5], .7), right: .7 * hold(n, [2, 5], .7), open: hold(n, [1.8, 5], .4) };
      if (trick.passed(I.open[0])) sound('whoosh');
      if (trick.passed(2.4)) sound('twirl');
      if (trick.passed(I.cheer[0])) { sound('giggle'); sparkle(0, 1.8, 0, 0xffffff); }
    } else if (now === 'breeze') { // cold air makes a drop of the vapour, sunlight makes vapour of the drop
      const wet = smooth(part(n, I.drop)) * (1 - smooth(part(n, I.again))), cold = hold(n, I.shiver, .5), warm = hold(n, [I.beam[0] + .4, I.again[1]], .8);
      breeze.amount = hold(n, I.blow, .7); sun.beam = hold(n, I.beam, .8); vapour.amount = 1 - wet;
      place(plip, L.plip, 1, { vapour: 1 - wet, warm, y: -1.5 * smooth(part(n, I.sink)) * (1 - smooth(part(n, I.climb))), left: Math.max(.3 * cold, .7 * hold(n, [2.9, 4.8], .7), cheer), right: Math.max(.3 * cold, .7 * hold(n, [2.9, 4.8], .7), cheer), squash: .08 * cold + .025 * cold * Math.sin(n * 16), open: Math.max(hold(n, [2.8, 4.8], .3), cheer) });
      pal = { left: .6 * hold(n, [3, 4.6], .7), right: .6 * hold(n, [3, 4.6], .7), open: hold(n, [2.9, 4.6], .3), wave: .8 * hold(n, [7, 8.6], .7) };
      if (trick.passed(I.blow[0])) sound('breeze');
      if (trick.passed(I.shiver[0])) sound('shiver');
      if (trick.passed(I.drop[1])) { sound('plop'); sparkle(0, 1.3, 0, 0x9adcff); }
      if (trick.passed(I.beam[0])) sound('warm');
      if (trick.passed(I.again[0])) { sound('vapour'); sparkle(0, .4, 0, 0xffe07a); }
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else { // vapour has no shape of its own, so it can be anything
      const shown = I.show.find(([, window]) => n < window[1] + I.edge + .3) ?? I.show[2], drawing = Math.max(...I.show.map(([, window]) => hold(n, window, I.edge))); vapour.picture = shown[0]; vapour.draw = drawing;
      place(plip, L.plip, 1, { left: .85 * drawing, right: .85 * drawing, open: hold(n, [.8, 9.6], .4) });
      pal = { left: .9 * hold(n, [7.2, 9.2], .7), right: .9 * hold(n, [7.2, 9.2], .7), wave: .8 * hold(n, [1.6, 3], .7), open: hold(n, [1.4, 9.4], .4) };
      if (trick.passed(.2)) sound('vapour');
      for (const [, window] of I.show) if (trick.passed(window[0] + I.edge - .2)) { sound('shapes'); sparkle(0, 4, -.5, 0xffffff); }
      if (trick.passed(9.4)) sound('giggle');
    }
    place(plop, L.plop, 1, pal);
    return true;
  }

  /** Other drops on their way up: some near the middle, some outside the camera's ring. */
  function crowd(amount) {
    if (amount < .01) { others.hide(); return; }
    others.show(i => { const u = (time * (.05 + .015 * chance(i)) + i / others.count) % 1, a = i * 2.39996 + .3 * Math.sin(time * .3 + i), r = i % 3 ? 10 + 2.4 * chance(i) : 3.4; return [[Math.sin(a) * r, -9 + 19 * u, Math.cos(a) * r], Math.max(.0001, amount * Math.min(1, 6 * Math.sin(Math.PI * u)) * (i % 3 ? .55 : .3)), .4 * Math.sin(time * .5 + i)]; });
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = storyTime; time += step; friend.step(step);
    if (film.playing) opening(t);
    else { world.position.y = -ALTITUDE; if (!(trick.update(step) >= 0 && trick.active && work(trick.t))) { place(plip, L.plip, 1); place(plop, L.plop, 1); } }
    passed = () => false;
    crowd(!film.playing ? 1 : smooth(part(t, [5, 7]))); friend.apply();
    vapour.y = plip.pose.y; sun.lit[1] = plip.pose.y + 1;
    for (const thing of [plip, plop, vapour, breeze, sun, sky, sea, far, life, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [ trick, friend, plip, plop, vapour, breeze, sun, sky, sea, far, life]) thing.reset();
    sparkles.clear(); next = time = 0; now = TRICKS.order[0]; calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.rising, tapTargets: [
    { ...targetOf(plip), cinematic: story.cinematic, onTap: story.onTap },
    { ...targetOf(plop), onTap: friend.onTap },
    ...[sun, ...life.targets, ...far.targets].map(targetOf),
  ].map(toTapTarget) }), watch: film };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
