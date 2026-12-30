import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createSlideFilm } from './slide-watch.js';
import { createActionClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { pipoPose } from './camera.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPipo } from './pipo.js';
import { TAU, arc, lerp } from './props.js';
import { createSlideFriends, slideGround } from './slide-friends.js';
import { createSlide, createSplash } from './slide.js';

// Scene 3, "The Long Slide": the flap shuts the windpipe, Pipo slides in from the mouth, and
// soft muscle rings squeeze him along until the gate of the tummy opens. He keeps gliding while
// one plays. Every tap on Pipo is the next trick: surfing on a wave of saliva, spinning like a
// top, and being popped forward by the squeezing rings.
export const SLIDE_LAYOUT = Object.freeze({ pipo: Object.freeze({ x: 0, z: 0, yaw: .1 }), from: 14 });
export const SLIDE_STEPS = Object.freeze({ flap: [1, 2.1], slide: [2.2, 6.6], squeezes: Object.freeze([6.9, 8.3, 9.7]), gate: [9.8, 11.2], cheer: [11.3, 12.6], settle: 13.4 });
const L = SLIDE_LAYOUT, S = SLIDE_STEPS, DRIFT = 1.1;
export const SLIDE_POSE = pipoPose([0, 0, 0], { orbitGround: slideGround });
export const SLIDE_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-3.4, 3, 11], angle: 2.9, distance: 8, height: 1.2 }, // the flap shuts the windpipe
    { t: 2.3, look: [-1.6, 2.4, 10], angle: 2.85, distance: 7.6, height: 1.4 },
    { t: 4.6, look: [0, 1.8, 4], angle: 3, distance: 6, height: 1.2 }, // here he slides
    { t: 7, look: [0, 1.6, 0], angle: 1.5, distance: 5.8, height: 1.2 }, // squeeze, push
    { t: 9.6, look: [0, 2.2, -1], angle: .55, distance: 6, height: .9 },
    { t: 11.4, look: [0, 1.8, 0], angle: .06, distance: 4.8, height: .9 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['surf', 'spin', 'pop']),
  surf: Object.freeze({ end: 8.6, wave: [.3, 6.8], cheer: [6.8, 7.8] }),
  spin: Object.freeze({ end: 8, turn: [.6, 5.8], cheer: [6, 7.1] }),
  pop: Object.freeze({ end: 8.6, squeezes: Object.freeze([1, 3, 5]), cheer: [6.6, 7.6] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  surf: view(8.8, { t: 1.6, look: [0, 2.2, 0], angle: .5, distance: 5.6, height: .8 }, { t: 5.4, look: [0, 2.2, 0], angle: -.4, distance: 5.8, height: 1 }),
  spin: view(8.2, { t: 1.6, look: [0, 1.6, 0], angle: .2, distance: 4.9, height: 1.8 }, { t: 5.4, look: [0, 1.6, 0], angle: -.25, distance: 5, height: 1.8 }),
  pop: view(8.8, { t: 1.4, look: [0, 2, 0], angle: .7, distance: 6, height: .9 }, { t: 5.6, look: [0, 2, 0], angle: .3, distance: 6, height: .8 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
/** A squeeze that starts at `at`: the wave runs from behind Pipo to ahead of him, meeting him at at + .6. */
const WAVE = Object.freeze({ lead: .6, speed: 14 });
const waveAt = (t, beats) => { const at = beats.find(b => t >= b - .2 && t < b + 1.6); return at === undefined ? null : (WAVE.lead - (t - at)) * WAVE.speed; };
/** The push that the squeeze at `at` gives him, 0..1. */
export const pushAt = (t, at) => hold(t, [at + .15, at + 1.15], .45);

export function createSlideScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'slide'), ...SLIDE_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x7a3048, fog: [30, 90], hemisphere: [0xfff4ee, 0xd07882, 2.1], sun: { color: 0xfff2d8, intensity: 1.3, position: [3, 8, 6] } });
  const sound = createStorySound(audio), pipe = createSlide(THREE, scene, kit), friends = createSlideFriends(THREE, scene, kit, { sound });
  const pipo = createPipo(THREE, scene, kit, { sound }), splash = createSplash(THREE, scene), sparkles = createSparkles(THREE, scene, { count: 60 });

  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createSlideFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => !film.playing && !trick.active;
  let next = 0, now = TRICKS.order[0];
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint });
  function calm() { splash.hide(); pipe.wave = null; friends.hold(1, 0); }
  const stand = ({ x = 0, z = 0, hop = 0, ...channels } = {}) => pipo.set({ ...L.pipo, soft: 1, ...channels, x, z, y: hop });

  /** Returns how fast the pipe runs by. */
  function opening(t) {
    friends.hold(smooth(part(t, S.flap)), hold(t, [S.gate[0], S.settle - .2], 1));
    const u = part(t, S.slide), k = smooth(u), sliding = hold(t, [S.slide[0], S.slide[1] + .1], .6), cheer = hold(t, S.cheer, .7);
    pipe.wave = waveAt(t, S.squeezes);
    const push = S.squeezes.reduce((sum, at) => sum + pushAt(t, at), 0), yaw = Math.PI * (1 - smooth(part(t, [6.4, 9]))) + L.pipo.yaw;
    if (t < S.slide[0]) pipo.set({ size: 0 });
    else stand({ z: lerp(L.from, 0, k), yaw, hop: S.squeezes.reduce((sum, at) => sum + arc(part(t, [at + .3, at + 1.1]), .55), 0), lean: -.3 * sliding, roll: .1 * sliding * Math.sin(t * 4),
      squash: -.18 * push, left: Math.max(cheer, .8 * sliding, .6 * push), right: Math.max(cheer, .8 * sliding, .6 * push), open: Math.max(cheer, sliding, push) });
    if (passed(S.flap[0])) sound('flap');
    if (passed(S.slide[0] + .1)) sound('gulp');
    if (passed(S.slide[0] + 1)) sound('flutter');
    for (const at of S.squeezes) if (passed(at)) sound('squeeze');
    if (passed(S.gate[0])) sound('gate');
    if (passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2.6, 0, 0xffa8a0); }
    return DRIFT * smooth(part(t, [5, 7])) + 6 * push;
  }

  function work(n) {
    if (n >= TRICKS[now].end) { trick.stop(); return DRIFT; }
    const I = TRICKS[now], cheer = hold(n, I.cheer, .7);
    let speed = DRIFT;
    if (now === 'surf') { // up on a wave of saliva
      const ride = hold(n, I.wave, 1.1), sway = Math.sin((n - I.wave[0]) * 2.3), high = 1.1 * ride;
      splash.show(ride, n, [.7 * ride * sway, high, 0]);
      stand({ x: .7 * ride * sway, hop: high + .12 * ride * Math.sin(n * 5), roll: -.28 * ride * Math.cos((n - I.wave[0]) * 2.3), lean: .12 * ride, left: Math.max(cheer, .8 * ride), right: Math.max(cheer, .8 * ride), open: Math.max(cheer, ride) });
      speed += 5 * ride;
      if (trick.passed(I.wave[0])) sound('drip');
      if (trick.passed(2.2)) sound('flutter');
    } else if (now === 'spin') { // round and round like a top
      const whirl = hold(n, I.turn, .9), k = smooth(part(n, I.turn));
      stand({ yaw: L.pipo.yaw + 3 * TAU * k, x: .5 * whirl * Math.sin(k * TAU * 2), hop: .15 * whirl * Math.abs(Math.sin(n * 6)), left: Math.max(cheer, whirl), right: Math.max(cheer, whirl), open: Math.max(cheer, whirl), squash: -.08 * whirl });
      speed += 3 * whirl;
      if (trick.passed(I.turn[0])) sound('roll');
      if (trick.passed(3)) { sound('sparkle'); sparkle(0, 1.6, 0, 0xffe07a); }
    } else { // squeeze, and pop!
      const push = I.squeezes.reduce((sum, at) => sum + pushAt(n, at), 0);
      pipe.wave = waveAt(n, I.squeezes);
      stand({ hop: I.squeezes.reduce((sum, at) => sum + arc(part(n, [at + .5, at + 1.5]), 1.1), 0), squash: -.24 * push, lean: -.15 * push, left: Math.max(cheer, .8 * push), right: Math.max(cheer, .8 * push), open: Math.max(cheer, push) });
      speed += 6 * push;
      for (const at of I.squeezes) { if (trick.passed(at)) sound('squeeze'); if (trick.passed(at + .5)) sound('boing'); }
    }
    if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.8, .2, 0xffe07a); }
    return speed;
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = film.playing ? storyTime : (elapsed += step);
    let speed = DRIFT;
    if (film.playing) speed = opening(t);
    else { calm(); stand(); if (trick.update(step) >= 0 && trick.active) speed = work(trick.t); }
    pipe.run += speed * step;
    passed = () => false;
    for (const thing of [pipe, pipo, friends, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    for (const thing of [trick, pipe, pipo, friends]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.slide, tapTargets: [
    { ...targetOf(pipo), cinematic: story.cinematic, onTap: story.onTap },
    ...friends.targets.map(targetOf),
  ].map(toTapTarget) }), watch: film };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
