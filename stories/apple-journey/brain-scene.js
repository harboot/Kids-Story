import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createBrainFilm } from './brain-watch.js';
import { createActionClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { BRAIN_PLACES, brainGround, createBrainFriends } from './brain-friends.js';
import { createBrain, createIdea } from './brain.js';
import { pipoPose } from './camera.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPipo } from './pipo.js';
import { TAU, arc, lerp } from './props.js';

// Scene 8, "The Clever Brain": golden Pipo floats into the brain, a city of little lights, and
// the nerve cells flash into life with the energy he brings. Every tap on Pipo is the next
// trick: a spark that runs round, a bright idea, and a dream in the air.
export const BRAIN_LAYOUT = Object.freeze({ pipo: Object.freeze({ x: 0, z: 0, yaw: .1 }), from: Object.freeze([-7.5, 5, 3]) });
export const BRAIN_STEPS = Object.freeze({ float: [1.4, 4.6], wake: [4.6, 10.6], cheer: [11, 12.4], settle: 13.2 });
const L = BRAIN_LAYOUT, S = BRAIN_STEPS;
export const BRAIN_POSE = pipoPose([0, 0, 0], { orbitGround: brainGround });
export const BRAIN_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-4, 3.6, 2], angle: 1.9, distance: 7, height: 1 }, // night in the brain
    { t: 2.4, look: [-2.6, 2.8, 1], angle: 1.5, distance: 6.4, height: 1 }, // here floats Pipo
    { t: 4.8, look: [0, 1.6, 0], angle: .8, distance: 5.4, height: 1.2 },
    { t: 7, look: [0, 2.2, -1], angle: .5, distance: 5.9, height: 1.8 }, // the lights come on
    { t: 9.4, look: [0, 2.2, -1], angle: -.5, distance: 5.9, height: 2 },
    { t: 11.4, look: [0, 1.5, 0], angle: .06, distance: 4.8, height: .9 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['spark', 'idea', 'dream']),
  spark: Object.freeze({ end: 8.4, run: [.5, 5.8], cheer: [6.3, 7.3] }),
  idea: Object.freeze({ end: 8.4, ponder: [.3, 2.6], light: [2.6, 6], cheer: [6.2, 7.3] }),
  dream: Object.freeze({ end: 9, rise: [.5, 7], cheer: [7, 8] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  spark: view(8.6, { t: 1.6, look: [0, 1.4, 0], angle: .35, distance: 5.6, height: 2 }, { t: 5.4, look: [0, 1.4, 0], angle: -.35, distance: 5.6, height: 2.2 }),
  idea: view(8.6, { t: 1.8, look: [0, 2, 0], angle: .1, distance: 5, height: .7 }, { t: 5.4, look: [0, 2.2, 0], angle: -.15, distance: 5.6, height: .7 }),
  dream: view(9.2, { t: 1.8, look: [0, 2.2, 0], angle: .25, distance: 5.8, height: .9 }, { t: 6, look: [0, 3, 0], angle: -.3, distance: 6, height: .8 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

export function createBrainScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'brain'), ...BRAIN_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const lights = setupSceneLighting(THREE, scene, { sky: 0x1c1648, fog: [30, 90], hemisphere: [0xe8e0ff, 0x8a6ab8, 2], sun: { color: 0xfff0d8, intensity: 1.2, position: [3, 9, 6] } });
  const sound = createStorySound(audio), brain = createBrain(THREE, scene, kit, Object.values(BRAIN_PLACES)), friends = createBrainFriends(THREE, scene, kit, { sound });
  const pipo = createPipo(THREE, scene, kit, { sound }), idea = createIdea(THREE, scene), sparkles = createSparkles(THREE, scene, { count: 80 });
  const cloud = new THREE.Group(); cloud.name = 'Dream cloud';
  for (const [x, z, r] of [[0, 0, .9], [-.85, .1, .6], [.85, .1, .62], [.3, -.5, .65], [-.35, .55, .55]]) { const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshLambertMaterial({ color: 0xe8e4ff, emissive: 0x6a6898, flatShading: true })); puff.position.set(x, 0, z); puff.scale.set(r, r * .6, r); cloud.add(puff); }
  scene.add(cloud);

  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createBrainFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => !film.playing && !trick.active;
  let next = 0, now = TRICKS.order[0];
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint });
  function calm() { idea.hide(); cloud.visible = false; brain.busy = .25; lights.sun.intensity = 1.2; }
  const stand = ({ x = 0, z = 0, hop = 0, ...channels } = {}) => pipo.set({ ...L.pipo, soft: 1, gold: 1, ...channels, x, z, y: hop });

  function opening(t) {
    const cheer = hold(t, S.cheer, .7), awake = smooth(part(t, [S.wake[0], S.wake[0] + 2.4])), u = part(t, S.float), k = smooth(u);
    brain.busy = .9 * hold(t, S.wake, 1.6) + .25 * awake; idea.hide(); cloud.visible = false; lights.sun.intensity = .7 + .5 * awake;
    const turned = smooth(part(t, [4, 5.8]));
    if (t < S.float[0]) pipo.set({ size: 0 });
    else { const [fx, fy, fz] = L.from, yaw = Math.atan2(-fx, -fz) - L.pipo.yaw;
      stand({ x: lerp(fx, 0, k), z: lerp(fz, 0, k), hop: lerp(fy, 0, k) + .25 * Math.sin(Math.PI * 3 * u) * (1 - u), yaw: L.pipo.yaw + yaw * (1 - turned), lean: .2 * hold(t, [S.float[0], S.float[1] - .4], .6), glow: .5 * hold(t, S.wake, 1.4), left: Math.max(cheer, 1 - turned), right: Math.max(cheer, 1 - turned), open: Math.max(cheer, 1 - turned, hold(t, S.wake, 1)) }); }
    if (passed(S.float[0])) sound('flutter');
    if (passed(S.float[1])) { sound('land'); sparkle(0, .5, 0, 0xfff09a); }
    for (const at of [S.wake[0], 6.6, 8.6]) if (passed(at)) { sound('glow'); sparkle(0, 2.4, -1, 0x9ae8ff, 18); }
    if (passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2.4, 0, 0xffe07a); }
  }

  function work(n) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], cheer = hold(n, I.cheer, .7);
    if (now === 'spark') { // a spark runs round, and every path lights up
      const on = hold(n, I.run, .9), a = TAU * 2 * smooth(part(n, I.run));
      brain.busy = .25 + .75 * on;
      stand({ yaw: L.pipo.yaw + a, x: 1.1 * on * Math.sin(a), z: 1.1 * on * (1 - Math.cos(a)) * .5, hop: .3 * on * Math.abs(Math.sin(n * 5)), glow: .7 * on, step: on, left: Math.max(cheer, on), right: Math.max(cheer, on), open: Math.max(cheer, on) });
      if (trick.passed(I.run[0])) sound('roll');
      if (trick.passed(2) || trick.passed(4)) { sound('sparkle'); sparkle(0, 1.4, 0, 0x9ae8ff, 16); }
    } else if (now === 'idea') { // hmm... an idea!
      const ponder = hold(n, I.ponder, .6), lit = hold(n, I.light, .5), hop = arc(part(n, [I.light[0], I.light[0] + .9]), 1);
      idea.show(lit, n, 3.1 + .08 * Math.sin(n * 3));
      brain.busy = .25 + .6 * lit; lights.sun.intensity = 1.2 - .4 * ponder;
      stand({ hop, roll: .18 * ponder * Math.sin(n * 2.4), squash: .08 * ponder, glow: .5 * lit, left: Math.max(cheer, lit), right: Math.max(cheer, lit, .7 * ponder), open: Math.max(cheer, lit) });
      if (trick.passed(I.ponder[0])) sound('tickle');
      if (trick.passed(I.light[0])) { sound('pop'); sparkle(0, 3.1, 0, 0xfff09a, 26); }
    } else { // off to dreamland on a cloud
      const up = hold(n, I.rise, 2.2), y = 2.4 * up;
      cloud.visible = up > .01; cloud.position.set(.2 * up * Math.sin(n * 1.3), y - .25, 0); cloud.scale.setScalar(Math.max(.01, Math.min(1, up * 3)));
      lights.sun.intensity = 1.2 - .5 * up; brain.busy = .25;
      stand({ x: .2 * up * Math.sin(n * 1.3), hop: y + .08 * up * Math.sin(n * 2), roll: .1 * up * Math.sin(n * 1.3), squash: .06 * up, left: Math.max(cheer, .3 * up), right: Math.max(cheer, .3 * up), open: cheer });
      if (trick.passed(I.rise[0])) sound('petals');
      if (trick.passed(3) || trick.passed(5)) sparkle(0, y + 1.6, 0, 0xd8d0ff, 10);
    }
    if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.6, .2, 0xffe07a); }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = film.playing ? storyTime : (elapsed += step);
    if (film.playing) opening(t);
    else { calm(); stand(); if (trick.update(step) >= 0 && trick.active) work(trick.t); }
    passed = () => false;
    for (const thing of [brain, pipo, friends, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    for (const thing of [trick, brain, pipo, friends]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.brain, tapTargets: [
    { ...targetOf(pipo), cinematic: story.cinematic, onTap: story.onTap },
    ...friends.targets.map(targetOf),
  ].map(toTapTarget) }), watch: film };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
