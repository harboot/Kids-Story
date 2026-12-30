import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createBloodFilm } from './blood-watch.js';
import { createActionClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { bloodGround, createBloodFriends } from './blood-friends.js';
import { createBoat, createVessel } from './blood.js';
import { pipoPose } from './camera.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPipo } from './pipo.js';
import { TAU, arc, lerp } from './props.js';
import { createSplash } from './slide.js';

// Scene 6, "The Red River": golden Pipo comes through from the intestine, lands in a red
// blood cell, and sails off down the river of blood. Every tap on Pipo is the next trick:
// riding the waves, spinning round like a saucer, and leaping with the boat.
export const BLOOD_LAYOUT = Object.freeze({ pipo: Object.freeze({ x: 0, z: 0, yaw: .1 }), deck: .3, from: Object.freeze([-9.4, 3, .4]) });
export const BLOOD_STEPS = Object.freeze({ hop: [1.8, 4.4], sail: [5, 6.8], waves: [6.8, 10], cheer: [11.2, 12.6], settle: 13.4 });
const L = BLOOD_LAYOUT, S = BLOOD_STEPS, DRIFT = 2;
export const BLOOD_POSE = pipoPose([0, L.deck, 0], { orbitGround: bloodGround });
export const BLOOD_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-5, 2.8, 0], angle: 1.85, distance: 7, height: 1.2 }, // the way from the intestine
    { t: 2, look: [-4, 2.6, 0], angle: 1.7, distance: 6.6, height: 1.2 },
    { t: 4.6, look: [0, 1.6, 0], angle: .9, distance: 5.6, height: 1.6 }, // all aboard
    { t: 7.2, look: [0, 1.6, -1], angle: .35, distance: 5.9, height: 2 }, // off we go
    { t: 9.6, look: [0, 1.6, -1], angle: -.4, distance: 5.9, height: 2.2 },
    { t: 11.6, look: [0, 1.6, 0], angle: .06, distance: 4.8, height: 1 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['waves', 'spin', 'leap']),
  waves: Object.freeze({ end: 8.6, rough: [.4, 6.4], cheer: [6.7, 7.7] }),
  spin: Object.freeze({ end: 8, turn: [.6, 5.8], cheer: [6, 7.1] }),
  leap: Object.freeze({ end: 8.6, jumps: Object.freeze([1, 3.2]), cheer: [6.4, 7.4] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  waves: view(8.8, { t: 1.6, look: [0, 1.6, 0], angle: .6, distance: 5.8, height: 1.8 }, { t: 5.6, look: [0, 1.6, 0], angle: -.5, distance: 5.8, height: 1.8 }),
  spin: view(8.2, { t: 1.6, look: [0, 1.5, 0], angle: .2, distance: 5, height: 2.4 }, { t: 5.4, look: [0, 1.5, 0], angle: -.25, distance: 5.2, height: 2.4 }),
  leap: view(8.8, { t: 1.4, look: [0, 2.4, 0], angle: .8, distance: 6, height: .8 }, { t: 5.4, look: [0, 2.4, 0], angle: .35, distance: 6, height: .8 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

export function createBloodScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'blood'), ...BLOOD_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x6a1830, fog: [16, 80], hemisphere: [0xfff2ec, 0xc86070, 2.1], sun: { color: 0xfff0dc, intensity: 1.35, position: [3, 9, 6] } });
  const sound = createStorySound(audio), river = createVessel(THREE, scene, kit), friends = createBloodFriends(THREE, scene, kit, river, { sound }), boat = createBoat(THREE, scene);
  const pipo = createPipo(THREE, scene, kit, { sound }), splash = createSplash(THREE, scene, { name: 'Spray', tint: 0xff9a8a }), sparkles = createSparkles(THREE, scene, { count: 60 });

  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createBloodFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => !film.playing && !trick.active;
  let next = 0, now = TRICKS.order[0];
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint });
  function calm() { splash.hide(); river.rough = 0; }
  /** The boat on the river at (x, z), `hop` above it, with Pipo aboard unless `aboard` is false. */
  function sail({ x = 0, z = 0, hop = 0, turn = 0, roll = 0, aboard = true, ...channels } = {}) {
    const y = river.at(x, z) + hop;
    boat.place(x, y, z, turn, roll);
    if (aboard) pipo.set({ ...L.pipo, soft: 1, gold: 1, ...channels, yaw: L.pipo.yaw + turn + (channels.yaw ?? 0), roll, x, z, y: y + L.deck });
  }

  /** Returns how fast the river runs. */
  function opening(t) {
    const cheer = hold(t, S.cheer, .7), waves = hold(t, S.waves, .9), u = part(t, S.hop), k = smooth(u);
    river.rough = .7 * waves; splash.hide();
    const sway = .1 * waves * Math.sin(t * 3), jolt = arc(part(t, [S.hop[1], S.hop[1] + .7]), -.22);
    if (u < 1) {
      sail({ aboard: false });
      if (t < S.hop[0]) pipo.set({ size: 0 });
      else { const [fx, fy, fz] = L.from; pipo.set({ ...L.pipo, soft: 1, gold: 1, x: lerp(fx, 0, k), z: lerp(fz, 0, k), y: lerp(fy, L.deck + river.at(0, 0), k) + arc(u, 2), yaw: Math.PI / 2 + L.pipo.yaw, left: 1, right: 1, open: 1 }); }
    } else {
      const turned = smooth(part(t, [4.5, 6]));
      sail({ hop: jolt, roll: sway, yaw: Math.PI / 2 * (1 - turned), squash: -.6 * jolt, left: Math.max(cheer, 1 - turned, .7 * waves), right: Math.max(cheer, 1 - turned, .7 * waves), open: Math.max(cheer, 1 - turned, waves) });
    }
    if (passed(S.hop[0])) sound('flutter');
    if (passed(S.hop[1])) { sound('splash'); sparkle(0, .9, 0, 0xffe07a); }
    if (passed(S.sail[0])) sound('roll');
    if (passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2.8, 0, 0xffe07a); }
    return DRIFT * smooth(part(t, S.sail)) + 3 * waves + .3;
  }

  function work(n) {
    if (n >= TRICKS[now].end) { trick.stop(); return DRIFT + .3; }
    const I = TRICKS[now], cheer = hold(n, I.cheer, .7);
    let speed = DRIFT + .3;
    if (now === 'waves') { // big waves, up and down
      const wild = hold(n, I.rough, 1.1), a = (n - I.rough[0]) * 2.6;
      river.rough = wild; splash.show(wild, n, [0, .5 * wild, 1.4]);
      sail({ x: .6 * wild * Math.sin(a * .5), hop: .5 * wild * Math.abs(Math.sin(a)), roll: .2 * wild * Math.sin(a), left: Math.max(cheer, wild), right: Math.max(cheer, wild), open: Math.max(cheer, wild) });
      speed += 6 * wild;
      if (trick.passed(I.rough[0]) || trick.passed(3.2)) sound('splash');
    } else if (now === 'spin') { // round like a saucer
      const whirl = hold(n, I.turn, .9);
      sail({ turn: TAU * 2 * smooth(part(n, I.turn)), x: .4 * whirl * Math.sin(n * 2.4), left: Math.max(cheer, whirl), right: Math.max(cheer, whirl), open: Math.max(cheer, whirl) });
      if (trick.passed(I.turn[0])) sound('roll');
      if (trick.passed(3)) { sound('sparkle'); sparkle(0, 2, 0, 0xffe07a); }
    } else { // the boat leaps
      let hop = 0, dip = 0, air = 0;
      for (const at of I.jumps) { hop += arc(part(n, [at, at + 1.6]), 2.2); dip += hold(n, [at - .35, at - .15], .2) + hold(n, [at + 1.65, at + 1.8], .2); air += hold(n, [at, at + 1.2], .4); }
      splash.hide();
      for (const at of I.jumps) if (n > at + 1.5 && n < at + 2.7) splash.show(Math.min(1, (n - at - 1.5) * 5, (at + 2.7 - n) * 2), (n - at - 1.5) * .9, [0, .7, 0]);
      sail({ hop: hop - .16 * Math.min(1, dip), squash: .14 * Math.min(1, dip) - .06 * air, left: Math.max(cheer, air), right: Math.max(cheer, air), open: Math.max(cheer, air) });
      for (const at of I.jumps) { if (trick.passed(at)) sound('boing'); if (trick.passed(at + 1.6)) sound('splash'); }
    }
    if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.8, .2, 0xffe07a); }
    return speed;
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = film.playing ? storyTime : (elapsed += step);
    river.update(step);
    let speed = DRIFT + .3;
    if (film.playing) speed = opening(t);
    else { calm(); sail(); if (trick.update(step) >= 0 && trick.active) speed = work(trick.t); }
    river.run += speed * step;
    passed = () => false;
    for (const thing of [pipo, friends, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    for (const thing of [trick, river, pipo, friends]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.blood, tapTargets: [
    { ...targetOf(pipo), cinematic: story.cinematic, onTap: story.onTap },
    ...friends.targets.map(targetOf),
  ].map(toTapTarget) }), watch: film };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
