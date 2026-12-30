import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createStomachFilm } from './stomach-watch.js';
import { createActionClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { pipoPose } from './camera.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPipo } from './pipo.js';
import { TAU, arc, lerp } from './props.js';
import { createSplash } from './slide.js';
import { createStomachFriends, stomachGround } from './stomach-friends.js';
import { createStomach } from './stomach.js';

// Scene 4, "The Tummy Pool": Pipo drops out of the food pipe into a warm pool, the tummy
// churns and whirls him round with the other food, and everything turns soft. Every tap on
// Pipo is the next trick: a ride on the whirlpool, a dive, and floating up on a big bubble.
export const STOMACH_LAYOUT = Object.freeze({ pipo: Object.freeze({ x: 0, z: 0, yaw: .1 }), inlet: Object.freeze([0, 5.6, 10.6]), sink: .3 });
export const STOMACH_STEPS = Object.freeze({ drop: [1.4, 4], churn: [4.4, 10.4], gate: [10.2, 11.6], cheer: [11.4, 12.7], settle: 13.5 });
const L = STOMACH_LAYOUT, S = STOMACH_STEPS;
export const STOMACH_POSE = pipoPose([0, -L.sink, 0], { orbitGround: stomachGround });
export const STOMACH_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 3.6, 8], angle: 3.05, distance: 8, height: 1.2 }, // where the food comes in
    { t: 1.8, look: [0, 3.4, 7], angle: 2.8, distance: 7.6, height: 1.2 },
    { t: 3.9, look: [0, 1, 0], angle: 2.3, distance: 6, height: 2 }, // splash
    { t: 6.6, look: [0, 1, 0], angle: 1.1, distance: 5.9, height: 2.6 }, // churn and churn
    { t: 9.4, look: [0, 1, 0], angle: .35, distance: 6, height: 1.8 },
    { t: 11.6, look: [0, 1.4, 0], angle: .06, distance: 4.8, height: .9 }, // soft as soup
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['whirl', 'dive', 'bubble']),
  whirl: Object.freeze({ end: 8.6, round: [.4, 6.4], cheer: [6.7, 7.7] }),
  dive: Object.freeze({ end: 8.4, under: [.8, 3], up: [2.8, 4.6], again: [5, 6.4], cheer: [6.5, 7.5] }),
  bubble: Object.freeze({ end: 8.8, grow: [.3, 1.6], rise: [1.4, 6.4], pop: 5.2, cheer: [6.9, 7.9] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  whirl: view(8.8, { t: 1.6, look: [0, 1, 0], angle: .35, distance: 5.9, height: 2.6 }, { t: 5.6, look: [0, 1, 0], angle: -.35, distance: 5.9, height: 2.8 }),
  dive: view(8.6, { t: 1.6, look: [0, 1.2, 0], angle: .25, distance: 5.6, height: 1.6 }, { t: 5.2, look: [0, 1.6, 0], angle: -.2, distance: 5.6, height: 1.1 }),
  bubble: view(9, { t: 1.6, look: [0, 1.8, 0], angle: .2, distance: 6, height: .8 }, { t: 5.6, look: [0, 2.8, 0], angle: -.25, distance: 5.9, height: .6 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

export function createStomachScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'stomach'), ...STOMACH_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x8a3a30, fog: [30, 90], hemisphere: [0xfff6e8, 0xd88a60, 2.1], sun: { color: 0xfff0cc, intensity: 1.3, position: [3, 9, 6] } });
  const sound = createStorySound(audio), tummy = createStomach(THREE, scene, kit), friends = createStomachFriends(THREE, scene, kit, tummy, { sound });
  const pipo = createPipo(THREE, scene, kit, { sound }), splash = createSplash(THREE, scene, { name: 'Splash', tint: 0xffdc8a }), sparkles = createSparkles(THREE, scene, { count: 60 });
  const bubble = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), new THREE.MeshPhongMaterial({ color: 0xfff8e0, specular: 0xffffff, shininess: 120, transparent: true, opacity: .42, depthWrite: false }));
  bubble.name = 'Big bubble'; scene.add(bubble);

  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createStomachFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => !film.playing && !trick.active;
  let next = 0, now = TRICKS.order[0];
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint });
  function calm() { splash.hide(); bubble.visible = false; tummy.churn = 0; friends.hold(0); }
  /** Pipo floating at (x, z), `hop` above the juice. */
  const swim = ({ x = 0, z = 0, hop = 0, ...channels } = {}) => pipo.set({ ...L.pipo, soft: 1, ...channels, x, z, y: tummy.at(x, z) - L.sink + hop });
  const burst = (age, at) => (age > 0 && age < 1.2 ? splash.show(Math.min(1, age * 5, (1.2 - age) * 2), age * .9, at) : false);

  function opening(t) {
    const churn = hold(t, S.churn, 1.2), cheer = hold(t, S.cheer, .7);
    tummy.churn = churn; friends.hold(hold(t, [S.gate[0], S.settle - .2], 1));
    const u = part(t, S.drop), fall = smooth(u), a = TAU * smooth(part(t, [S.churn[0], S.churn[1]])), yaw = Math.PI * (1 - smooth(part(t, [4.1, 5.7]))) + L.pipo.yaw + a;
    splash.hide(); burst(t - (S.drop[1] - .25), [0, .6, 0]);
    if (t < S.drop[0]) pipo.set({ size: 0 });
    else if (u < 1) { const [, y, z] = L.inlet; pipo.set({ ...L.pipo, soft: 1, x: 0, z: lerp(z, 0, fall), y: lerp(y, -L.sink - .3, u * u) + arc(u, 1.6), yaw: Math.PI + L.pipo.yaw, lean: -.3 * hold(t, [S.drop[0], S.drop[1] - .3], .5), left: fall, right: fall, open: fall }); }
    else { const out = 1.3 * churn, back = 1 - smooth(part(t, [S.drop[1], S.drop[1] + .8])), x = out * Math.sin(a), z = out * (1 - Math.cos(a)) * .7;
      swim({ x, z, hop: -.3 * back, yaw, roll: .22 * churn * Math.sin(t * 3.1), lean: .12 * churn * Math.sin(t * 2.3), squash: .2 * hold(t, [S.drop[1], S.drop[1] + .7], .3), left: Math.max(cheer, back, .5 * churn), right: Math.max(cheer, back, .5 * churn), open: Math.max(cheer, back, churn) }); }
    if (passed(S.drop[0])) sound('flutter');
    if (passed(S.drop[1] - .25)) { sound('splash'); sparkle(0, .5, 0, 0xfff0a0); }
    if (passed(S.churn[0]) || passed(7.4)) sound('churn');
    if (passed(S.gate[0])) sound('gate');
    if (passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2.4, 0, 0xffe07a); }
  }

  function work(n) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], cheer = hold(n, I.cheer, .7);
    if (now === 'whirl') { // round and round on the whirlpool
      const whirl = hold(n, I.round, 1.2), a = TAU * 2 * smooth(part(n, I.round));
      tummy.churn = whirl;
      swim({ x: 1.6 * whirl * Math.sin(a), z: 1.6 * whirl * (1 - Math.cos(a)) * .6, hop: .2 * whirl, yaw: L.pipo.yaw + a, roll: -.2 * whirl, left: Math.max(cheer, whirl), right: Math.max(cheer, whirl), open: Math.max(cheer, whirl) });
      if (trick.passed(I.round[0])) sound('roll');
      if (trick.passed(3.2)) sound('churn');
    } else if (now === 'dive') { // under, and up again like a cork
      const deep = hold(n, I.under, .8), high = arc(part(n, I.up), 2) + arc(part(n, I.again), 1);
      swim({ hop: -2.2 * deep + high, lean: .25 * hold(n, [.5, 1.4], .4) - .12 * hold(n, I.up, .5), squash: -.12 * hold(n, I.up, .4), left: Math.max(cheer, deep, high / 2), right: Math.max(cheer, deep, high / 2), open: Math.max(cheer, high / 2) });
      splash.hide();
      for (const at of [1.2, 2.9, 4.3, 6.1]) burst(n - at, [0, .6, 0]);
      for (const at of [1.2, 2.9, 5]) if (trick.passed(at)) sound('splash');
      if (trick.passed(I.up[1])) sound('boing');
    } else { // a bubble grows round him, lifts him, and pops
      const grow = smooth(part(n, I.grow)), up = smooth(part(n, [I.rise[0], I.pop])), down = smooth(part(n, [I.pop, I.rise[1]])), lift = 2.6 * (up - down), inside = n < I.pop;
      swim({ hop: lift, roll: .12 * Math.sin(n * 2.2) * hold(n, [I.grow[1], I.pop], .5), left: Math.max(cheer, .7 * grow * (1 - down)), right: Math.max(cheer, .7 * grow * (1 - down)), open: Math.max(cheer, hold(n, [I.grow[1], I.rise[1]], .5)) });
      bubble.visible = inside && grow > .02; bubble.position.set(0, tummy.at(0, 0) - L.sink + lift + .8, 0); bubble.scale.setScalar(Math.max(.01, 1.5 * grow * (1 + .03 * Math.sin(n * 7))));
      splash.hide(); burst(n - (I.rise[1] - .2), [0, .6, 0]);
      if (trick.passed(I.grow[0])) sound('petals');
      if (trick.passed(I.pop)) { sound('pop'); sparkle(0, lift + 1, 0, 0xfff6d0, 24); }
      if (trick.passed(I.rise[1] - .2)) sound('splash');
    }
    if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.6, .2, 0xffe07a); }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = film.playing ? storyTime : (elapsed += step);
    tummy.update(step);
    if (film.playing) opening(t);
    else { calm(); swim(); if (trick.update(step) >= 0 && trick.active) work(trick.t); }
    passed = () => false;
    for (const thing of [pipo, friends, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    for (const thing of [trick, tummy, pipo, friends]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.stomach, tapTargets: [
    { ...targetOf(pipo), cinematic: story.cinematic, onTap: story.onTap },
    ...friends.targets.map(targetOf),
  ].map(toTapTarget) }), watch: film };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
