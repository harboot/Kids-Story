import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createIntestineFilm } from './intestine-watch.js';
import { createActionClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { pipoPose } from './camera.js';
import { createIntestineFriends, intestineGround } from './intestine-friends.js';
import { createBeads, createIntestine } from './intestine.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPipo } from './pipo.js';
import { TAU, arc, lerp } from './props.js';

// Scene 5, "The Vitamin Maze": Pipo wanders into the maze of soft fingers, they catch his
// vitamins and sweet energy, and he parts in two: golden Pipo, who will go into the blood, and
// the peel, which goes on its own way. Every tap on golden Pipo is the next trick: a ring of
// vitamins, a tickle from the fingers, and shining like a little sun.
export const INTESTINE_LAYOUT = Object.freeze({ pipo: Object.freeze({ x: 0, z: 0, yaw: .1 }), from: 10.5 });
export const INTESTINE_STEPS = Object.freeze({ walk: [1.2, 4.6], catch: [4.6, 8], split: 7.8, peel: [7.9, 10.6], cheer: [11.2, 12.6], settle: 13.4 });
const L = INTESTINE_LAYOUT, S = INTESTINE_STEPS;
export const INTESTINE_POSE = pipoPose([0, 0, 0], { orbitGround: intestineGround });
export const INTESTINE_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 2.4, 6], angle: 3.05, distance: 8, height: 1.6 }, // the maze
    { t: 2.6, look: [0, 1.6, 4], angle: 2.8, distance: 6, height: 1.4 }, // here comes Pipo
    { t: 5.4, look: [0, 1.2, 0], angle: 1.4, distance: 5.9, height: 2.6 }, // the fingers catch
    { t: 8.2, look: [0, 1.4, 0], angle: .5, distance: 5.4, height: 1.4 }, // golden!
    { t: 10, look: [0, 1.2, -2.5], angle: .25, distance: 5.9, height: 2.2 }, // bye, peel
    { t: 11.6, look: [0, 1.5, 0], angle: .06, distance: 4.8, height: .9 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['ring', 'tickle', 'shine']),
  ring: Object.freeze({ end: 8.6, beads: [.4, 6.4], cheer: [6.7, 7.7] }),
  tickle: Object.freeze({ end: 8.6, reach: [.3, 6], hops: Object.freeze([1.2, 2.8, 4.4]), cheer: [6.5, 7.5] }),
  shine: Object.freeze({ end: 8.6, glow: [.5, 6], cheer: [6.5, 7.5] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  ring: view(8.8, { t: 1.6, look: [0, 1.4, 0], angle: .35, distance: 5.6, height: 1.6 }, { t: 5.6, look: [0, 1.4, 0], angle: -.35, distance: 5.6, height: 1.8 }),
  tickle: view(8.8, { t: 1.6, look: [0, 2, 0], angle: .2, distance: 5.9, height: 1.2 }, { t: 5.4, look: [0, 2, 0], angle: -.25, distance: 5.9, height: 1 }),
  shine: view(8.8, { t: 1.6, look: [0, 1.3, 0], angle: .15, distance: 4.6, height: .9 }, { t: 5.6, look: [0, 1.6, 0], angle: -.2, distance: 5.4, height: 1.3 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

export function createIntestineScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'small-intestine'), ...INTESTINE_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const lights = setupSceneLighting(THREE, scene, { sky: 0x8a3448, fog: [30, 90], hemisphere: [0xfff4f0, 0xd87880, 2.1], sun: { color: 0xfff2d8, intensity: 1.35, position: [3, 9, 6] } });
  const sound = createStorySound(audio), maze = createIntestine(THREE, scene, kit), friends = createIntestineFriends(THREE, scene, kit, { sound });
  const pipo = createPipo(THREE, scene, kit, { sound }), beads = createBeads(THREE, scene), sparkles = createSparkles(THREE, scene, { count: 80 });

  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createIntestineFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => !film.playing && !trick.active;
  let next = 0, now = TRICKS.order[0];
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint });
  function calm() { beads.hide(); maze.reach = 0; friends.part(1); lights.sun.intensity = 1.35; }
  const stand = ({ x = 0, z = 0, hop = 0, ...channels } = {}) => pipo.set({ ...L.pipo, soft: 1, gold: 1, ...channels, x, z, y: hop });

  function opening(t) {
    const catching = hold(t, S.catch, 1), cheer = hold(t, S.cheer, .7), gold = smooth(part(t, [S.split - .4, S.split + .4])), flash = hold(t, [S.split - .3, S.split + .4], .4);
    maze.reach = catching; friends.part(smooth(part(t, S.peel))); beads.show(catching, t); lights.sun.intensity = 1.35 + .7 * flash;
    const u = part(t, S.walk), k = smooth(u), walking = hold(t, [S.walk[0], S.walk[1] + .1], .5), yaw = Math.PI * (1 - smooth(part(t, [4.4, 6.4]))) + L.pipo.yaw;
    if (t < S.walk[0]) pipo.set({ size: 0 });
    else stand({ z: lerp(L.from, 0, k), yaw, gold, hop: .3 * walking * Math.abs(Math.sin(t * 6)) + arc(part(t, [S.split - .2, S.split + .8]), .9), step: walking, squash: .12 * catching * Math.sin(t * 7) - .12 * flash,
      glow: flash, left: Math.max(cheer, .4 * catching, flash), right: Math.max(cheer, .4 * catching, flash), open: Math.max(cheer, flash, .7 * catching) });
    if (passed(S.walk[0])) sound('flutter');
    if (passed(S.catch[0])) sound('tickle');
    if (passed(S.split - .3)) { sound('glow'); sparkle(0, 1.2, 0, 0xffe04a, 30); }
    if (passed(S.peel[0])) sound('wiggle');
    if (passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2.4, 0, 0xffe07a); }
  }

  function work(n) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], cheer = hold(n, I.cheer, .7);
    if (now === 'ring') { // vitamins dance round him in a ring
      const on = hold(n, I.beads, 1);
      beads.ring(on, n, [0, .2, 0]);
      stand({ yaw: L.pipo.yaw + TAU * smooth(part(n, I.beads)), hop: .7 * on + .08 * on * Math.sin(n * 4), left: Math.max(cheer, on), right: Math.max(cheer, on), open: Math.max(cheer, on) });
      if (trick.passed(I.beads[0])) sound('juggle');
    } else if (now === 'tickle') { // the fingers reach in and tickle: he hops and giggles
      const reach = hold(n, I.reach, .9);
      maze.reach = reach;
      stand({ hop: I.hops.reduce((sum, at) => sum + arc(part(n, [at, at + 1.1]), 1.2), 0), roll: .2 * reach * Math.sin(n * 7), squash: .09 * reach * Math.sin(n * 11), left: Math.max(cheer, .7 * reach), right: Math.max(cheer, .7 * reach), open: Math.max(cheer, reach) });
      if (trick.passed(I.reach[0])) sound('tickle');
      for (const at of I.hops) if (trick.passed(at)) sound('boing');
    } else { // he shines like a little sun
      const glow = hold(n, I.glow, 1.4);
      lights.sun.intensity = 1.35 - .6 * glow; beads.show(glow, n);
      stand({ glow, hop: .8 * glow, size: 1 + .12 * glow, yaw: L.pipo.yaw + .4 * glow * Math.sin(n * 1.4), left: Math.max(cheer, .8 * glow), right: Math.max(cheer, .8 * glow), open: Math.max(cheer, glow) });
      if (trick.passed(I.glow[0])) sound('glow');
      if (trick.passed(2) || trick.passed(3.6) || trick.passed(5)) sparkle(0, 1.8, 0, 0xfff09a, 18);
    }
    if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.6, .2, 0xffe07a); }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = film.playing ? storyTime : (elapsed += step);
    if (film.playing) opening(t);
    else { calm(); stand(); if (trick.update(step) >= 0 && trick.active) work(trick.t); }
    passed = () => false;
    for (const thing of [maze, pipo, friends, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    for (const thing of [trick, maze, pipo, friends]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; calm(); if (film.playing) friends.part(0); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC['small-intestine'], tapTargets: [
    { ...targetOf(pipo), cinematic: story.cinematic, onTap: story.onTap },
    ...friends.targets.map(targetOf),
  ].map(toTapTarget) }), watch: film };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
