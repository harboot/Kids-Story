import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createColonFilm } from './colon-watch.js';
import { createActionClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { pipoPose } from './camera.js';
import { colonGround, createColonFriends } from './colon-friends.js';
import { createAbsorb, createColon } from './colon.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPipo } from './pipo.js';
import { TAU, arc, lerp } from './props.js';

// Scene 9, "Bye-Bye, Leftovers": golden Pipo, as in scene 8, hops into the large intestine;
// the last water is taken up and Pipo turns flat and brown, then waves goodbye while the way out opens. A flush sounds far off; nothing
// else is shown. Every tap on Pipo is the next trick: a big goodbye, a cartwheel, and
// sweeping the way clean, as fibre does.
export const COLON_LAYOUT = Object.freeze({ pipo: Object.freeze({ x: 0, z: 0, yaw: .1 }), from: 10 });
export const COLON_STEPS = Object.freeze({ hop: [1.2, 5], water: [3.6, 8.8], change: [5.6, 8.2], bye: [8.6, 11.4], exit: [9.2, 12], flush: 11.4, settle: 13.4 });
const L = COLON_LAYOUT, S = COLON_STEPS;
export const COLON_POSE = pipoPose([0, 0, 0], { orbitGround: colonGround });
export const COLON_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 2.4, 6], angle: 3.05, distance: 8, height: 1.4 },
    { t: 2.6, look: [0, 1.6, 4], angle: 2.8, distance: 6, height: 1.4 }, // here comes golden Pipo
    { t: 5.6, look: [0, 1.4, 0], angle: 1.2, distance: 5.9, height: 2.4 }, // the water goes in
    { t: 8.6, look: [0, 1.4, 0], angle: .3, distance: 5.4, height: 1.2 },
    { t: 10.4, look: [0, 1.8, -2], angle: .25, distance: 6, height: 1.4 }, // bye-bye
    { t: 11.8, look: [0, 1.4, 0], angle: .06, distance: 4.8, height: .9 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['bye', 'wheel', 'sweep']),
  bye: Object.freeze({ end: 8.4, wave: [.4, 5.8], cheer: [6.2, 7.3] }),
  wheel: Object.freeze({ end: 8.4, hops: Object.freeze([.8, 3.2]), cheer: [6, 7.2] }),
  sweep: Object.freeze({ end: 8.6, sweep: [.4, 6.6], cheer: [6.8, 7.6] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  bye: view(8.6, { t: 1.6, look: [0, 1.4, 0], angle: .25, distance: 4.8, height: .8 }, { t: 5.4, look: [0, 1.4, 0], angle: -.25, distance: 5.2, height: 1 }),
  wheel: view(8.6, { t: 1.4, look: [0, 1.8, 0], angle: .1, distance: 5.6, height: .9 }, { t: 5.4, look: [0, 1.8, 0], angle: -.15, distance: 5.6, height: .9 }),
  sweep: view(8.8, { t: 1.6, look: [0, 1.2, 0], angle: .3, distance: 5.9, height: 2.2 }, { t: 5.8, look: [0, 1.2, 0], angle: -.3, distance: 5.9, height: 2.4 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

export function createColonScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'large-intestine'), ...COLON_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x6a3a58, fog: [30, 90], hemisphere: [0xfff4f0, 0xb87888, 2.1], sun: { color: 0xfff0dc, intensity: 1.25, position: [3, 9, 6] } });
  const sound = createStorySound(audio);
  const colon = createColon(THREE, scene, kit);
  const friends = createColonFriends(THREE, scene, kit, { sound }), pipo = createPipo(THREE, scene, kit, { sound }), water = createAbsorb(THREE, scene), sparkles = createSparkles(THREE, scene, { count: 70 });

  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createColonFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => !film.playing && !trick.active;
  let next = 0, now = TRICKS.order[0];
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint });
  function calm() { water.hide(); friends.hold(0); }
  const FLAT = .42, MIDDLE = .76 * (1 - FLAT);
  /** Pipo on the floor, flat and brown unless `flat` says how far the change has got. `roll` turns round the middle. */
  const stand = ({ x = 0, z = 0, hop = 0, flat = 1, squash = 0, roll = 0, sway = 0, size = 1, yaw = L.pipo.yaw, wave = 0 } = {}) =>
    pipo.set({ x: x + MIDDLE * Math.sin(roll), y: hop + MIDDLE * (1 - Math.cos(roll)), z, yaw, roll: roll + .16 * sway, size, wave, left: .7 * wave, open: wave, squash: FLAT * flat + squash, soft: 1, gold: 1 - flat, brown: flat, step: Math.abs(sway) });

  function opening(t) {
    const u = part(t, S.hop), k = smooth(u), going = hold(t, [S.hop[0], S.hop[1] + .1], .5), wave = hold(t, S.bye, .7);
    water.show(hold(t, S.water, 1.1), t); friends.hold(hold(t, S.exit, .9));
    const yaw = Math.PI * (1 - smooth(part(t, [4.6, 6.6]))) + L.pipo.yaw;
    const flat = smooth(part(t, S.change));
    if (t < S.hop[0]) pipo.set({ size: 0 });
    else stand({ flat, squash: .08 * hold(t, S.change, .4) * Math.sin(t * 11), z: lerp(L.from, 0, k), yaw, hop: .45 * going * Math.abs(Math.sin(t * 4.2)), sway: going * Math.sin(t * 4.2), wave });
    if (passed(S.hop[0])) sound('flutter');
    if (passed(S.water[0])) sound('drip');
    if (passed(S.change[0])) { sound('wiggle'); sparkle(0, 1.2, .3, 0xffe07a, 12); }
    if (passed(S.bye[0])) sound('hello');
    if (passed(S.flush)) { sound('flush'); sparkle(0, 2.4, -2, 0xbfe8ff, 20); }
  }

  function work(n) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], cheer = hold(n, I.cheer, .7);
    if (now === 'bye') { // a big, big goodbye
      const on = hold(n, I.wave, .7);
      stand({ wave: Math.max(cheer, on), hop: .5 * on * Math.abs(Math.sin(n * 3.2)), sway: .6 * on * Math.sin(n * 3.2), size: 1 + .15 * on, yaw: L.pipo.yaw + .3 * on * Math.sin(n * 1.6) });
      if (trick.passed(I.wave[0]) || trick.passed(3)) sound('wiggle');
    } else if (now === 'wheel') { // two cartwheels
      let hop = 0, roll = 0, dip = 0;
      for (const [i, at] of I.hops.entries()) { const u = part(n, [at, at + 1.8]); hop += arc(u, 1.8); roll += (i ? -1 : 1) * TAU * smooth(u); dip += hold(n, [at - .35, at - .15], .2) + hold(n, [at + 1.85, at + 2], .2); }
      stand({ hop, roll, squash: .14 * Math.min(1, dip), wave: cheer });
      for (const at of I.hops) { if (trick.passed(at)) sound('boing'); if (trick.passed(at + 1.8)) { sound('land'); sparkle(0, .4, .4, 0xffc0c8, 8); } }
    } else { // to and fro, sweeping the floor clean
      const on = hold(n, I.sweep, 1), a = (n - I.sweep[0]) * 1.8;
      stand({ x: 1.6 * on * Math.sin(a), z: .5 * on * Math.sin(a * 2), sway: on * Math.cos(a), yaw: L.pipo.yaw + .5 * on * Math.cos(a), hop: .1 * on * Math.abs(Math.sin(n * 6)), wave: cheer });
      if (trick.passed(I.sweep[0])) sound('brush');
      for (let at = 1.4; at < 6.4; at += 1.2) if (trick.passed(at)) sparkle(1.6 * Math.sin((at - I.sweep[0]) * 1.8), .4, .4, 0xfff6b0, 9);
    }
    if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.6, .2, 0xffe07a); }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = film.playing ? storyTime : (elapsed += step);
    if (film.playing) opening(t);
    else { calm(); stand(); if (trick.update(step) >= 0 && trick.active) work(trick.t); }
    passed = () => false;
    for (const thing of [pipo, colon, friends, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    for (const thing of [trick, pipo, colon, friends]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC['large-intestine'], tapTargets: [
    { ...targetOf(pipo), cinematic: story.cinematic, onTap: story.onTap },
    ...friends.targets.map(targetOf),
  ].map(toTapTarget) }), watch: film };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
