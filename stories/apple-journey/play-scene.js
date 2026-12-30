import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createPlayFilm } from './play-watch.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { pipoPose } from './camera.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { ORCHARD_PLACES, createOrchardFriends, friendsGround } from './orchard-friends.js';
import { STUMP, createOrchard, createSky } from './orchard.js';
import { createRaka } from './people.js';
import { createEnergy } from './pipo-magic.js';
import { createPipo } from './pipo.js';
import { TAU, arc, lerp } from './props.js';

// Scene 10, "Energy to Play": the same orchard in the afternoon. Raka runs and jumps, and
// golden Pipo, the energy from the apple, shines out of him onto the stump. Every tap on
// Pipo is the next game: a lap round the stump, jumping together, and shining like the sun.
const TOP = STUMP.height;
export const PLAY_LAYOUT = Object.freeze({
  pipo: Object.freeze({ x: 0, y: TOP, z: 0, yaw: .1 }), raka: Object.freeze({ x: -1.95, z: -.35, yaw: .5 }), start: Object.freeze([-7.4, -6.6]),
});
const L = PLAY_LAYOUT, LAP = Math.hypot(L.raka.x, L.raka.z), FROM = Math.atan2(L.raka.x, L.raka.z);
export const PLAY_STEPS = Object.freeze({ run: [.6, 4.4], jumps: Object.freeze([4.7, 5.7]), shine: [6.4, 8.2], together: Object.freeze([9.2, 10.4]), cheer: [11.4, 12.7], settle: 13.6 });
const S = PLAY_STEPS;
export const playGround = (x, z) => Math.max(friendsGround(x, z), Math.hypot(x, z) < 2.5 ? 2 : 0);
export const PLAY_POSE = pipoPose([0, TOP, 0], { orbitGround: playGround });
export const PLAY_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-5.2, 1.6, -4.8], angle: .7, distance: 10, height: 2 }, // here runs Raka
    { t: 3.6, look: [-2.4, 1.4, -1.4], angle: .55, distance: 7, height: 1.6 },
    { t: 6, look: [-1, 1.6, -.2], angle: .15, distance: 5.6, height: 1.4 }, // out comes the shine
    { t: 8.4, look: [0, 1.4, 0], angle: -.2, distance: 4.8, height: 1 }, // Pipo, all golden
    { t: 10.4, look: [-.7, 1.7, -.1], angle: .15, distance: 5.8, height: .9 }, // jump!
    { t: 12.2, look: [-.2, 1.5, 0], angle: .06, distance: 4.9, height: 1 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['race', 'jump', 'shine']),
  race: Object.freeze({ end: 8.6, lap: [.6, 6.2], cheer: [6.6, 7.6] }),
  jump: Object.freeze({ end: 8.4, hops: Object.freeze([.8, 2.4, 4]), cheer: [5.8, 7] }),
  shine: Object.freeze({ end: 8.8, glow: [.3, 6.8], cheer: [6.9, 7.8] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  race: view(8.8, { t: 1.6, look: [0, 1.4, 0], angle: .2, distance: 6, height: 2.6 }, { t: 5.8, look: [0, 1.4, 0], angle: -.3, distance: 6, height: 2.8 }),
  jump: view(8.6, { t: 1.4, look: [-.6, 1.7, -.1], angle: .2, distance: 5.8, height: 1 }, { t: 5.2, look: [-.6, 1.7, -.1], angle: -.15, distance: 5.8, height: 1 }),
  shine: view(9, { t: 1.6, look: [0, 1.6, 0], angle: .12, distance: 4.8, height: 1 }, { t: 5.8, look: [0, 2, 0], angle: -.2, distance: 6, height: 1 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

export function createPlayScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'play'), ...PLAY_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xf6c8a8, fog: [40, 112], hemisphere: [0xfff0dc, 0x8a8a4a, 2], sun: { color: 0xffc878, intensity: 2.2, position: [-9, 5, 6] } });
  const sound = createStorySound(audio), sky = createSky(THREE, scene, { evening: true });
  createOrchard(THREE, scene, kit, { keep: [...Object.entries(ORCHARD_PLACES).filter(([id]) => id !== 'sun').map(([id, [x, z]]) => [x, z, { 'apple-tree': 2, windmill: 5, pony: 2.1, cat: 1.6, wheelbarrow: 1.6 }[id] ?? 1]), [L.raka.x, L.raka.z, .5]] });
  const friends = createOrchardFriends(THREE, scene, kit, { sound }), pipo = createPipo(THREE, scene, kit, { sound }), raka = createRaka(THREE, scene, kit, { ...L.raka, sound });
  const energy = createEnergy(THREE, scene, { y: TOP }), sparkles = createSparkles(THREE, scene, { count: 70 });
  const way = createPathMover([[L.start[0], 0, L.start[1]], [-4.4, 0, -3], [L.raka.x, 0, L.raka.z]]);

  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createPlayFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => !film.playing && !trick.active;
  let next = 0, now = TRICKS.order[0], heading = L.raka.yaw, lift = 0;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint });
  function calm() { energy.hide(); resetTravel(raka.travel); lift = 0; raka.holding = 'nothing'; Object.assign(friends.state, { shake: 0, wash: 0, picked: true }); }
  const stand = ({ hop = 0, x = 0, z = 0, ...channels } = {}) => pipo.set({ ...L.pipo, gold: 1, ...channels, x, z, y: TOP + hop });

  function opening(t, dt) {
    // Raka runs in from among the trees, and jumps for joy.
    const at = way.progress(smooth(part(t, S.run))), running = hold(t, [S.run[0], S.run[1] - .3], .4);
    heading = turnToward(heading, t < S.run[1] - .4 ? at.yaw : L.raka.yaw, dt);
    const jumps = S.jumps.reduce((sum, j) => sum + arc(part(t, [j, j + .8]), .7), 0), both = S.together.reduce((sum, j) => sum + arc(part(t, [j, j + .9]), .7), 0), cheer = hold(t, S.cheer, .7), joy = hold(t, [S.jumps[0], S.jumps[1] + .5], .5) + hold(t, [S.together[0], S.together[1] + .6], .5);
    raka.holding = 'nothing'; lift = jumps + both;
    Object.assign(raka.travel, { weight: 1, x: at.position[0], z: at.position[2], yaw: heading, walk: running, cheer: Math.min(1, joy + cheer) });
    Object.assign(friends.state, { shake: 0, wash: 0, picked: true });
    // Golden Pipo shines out of Raka's middle and flies to the stump.
    const u = part(t, S.shine), fly = smooth(u), arms = hold(t, [S.shine[0] + .2, S.shine[1] - .2], .5);
    if (t < S.shine[0]) stand({ size: 0 });
    else pipo.set({ x: lerp(L.raka.x, 0, fly), y: lerp(1, TOP, fly) + arc(u, 1.4) + both, z: lerp(L.raka.z, 0, fly), yaw: L.pipo.yaw + TAU * (fly - 1), size: lerp(.1, 1, smooth(u * 1.25)), gold: 1, glow: hold(t, [S.shine[0], S.shine[1] + .6], .6),
      left: Math.max(arms, cheer, both), right: Math.max(arms, cheer, both), open: Math.max(arms, cheer, both) });
    if (passed(.1)) sound('morning');
    if (passed(S.run[0])) sound('steps');
    for (const j of [...S.jumps, ...S.together]) if (passed(j)) sound('boing');
    if (passed(S.shine[0])) { sound('glow'); sparkle(L.raka.x, 1.2, L.raka.z, 0xffe04a, 24); }
    if (passed(S.shine[1])) { sound('land'); sparkle(0, TOP + .3, .3, 0xffe07a); }
    if (passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2.6, 0, 0xffa8a0, 24); }
  }

  function work(n, dt) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], cheer = hold(n, I.cheer, .7);
    if (now === 'race') { // Raka runs a lap, and Pipo turns to watch him
      const a = FROM + TAU * smooth(part(n, I.lap)), running = hold(n, [I.lap[0], I.lap[1] - .3], .6), x = LAP * Math.sin(a), z = LAP * Math.cos(a);
      heading = turnToward(heading, n < I.lap[0] - .1 || n > I.lap[1] - .4 ? L.raka.yaw : a + Math.PI / 2, dt);
      Object.assign(raka.travel, { weight: 1, x, z, yaw: heading, walk: .8 * running, cheer });
      stand({ yaw: L.pipo.yaw + TAU * smooth(part(n, I.lap)), step: running, hop: .25 * running * Math.abs(Math.sin(n * 6)), left: Math.max(cheer, running), right: Math.max(cheer, running), open: Math.max(cheer, running) });
      if (trick.passed(I.lap[0]) || trick.passed(3.2)) sound('steps');
    } else if (now === 'jump') { // one, two, three, together
      const hop = I.hops.reduce((sum, at) => sum + arc(part(n, [at, at + 1.1]), 1), 0), dip = I.hops.reduce((sum, at) => sum + hold(n, [at - .3, at - .12], .18) + hold(n, [at + 1.12, at + 1.24], .18), 0), up = hold(n, [I.hops[0], I.hops[2] + .7], .5);
      lift = hop * .8;
      Object.assign(raka.travel, { weight: 1, x: L.raka.x, z: L.raka.z, yaw: L.raka.yaw, cheer: Math.max(cheer, up) });
      stand({ hop, squash: .14 * Math.min(1, dip), left: Math.max(cheer, up), right: Math.max(cheer, up), open: Math.max(cheer, up) });
      for (const at of I.hops) { if (trick.passed(at)) sound('boing'); if (trick.passed(at + 1.1)) { sound('land'); sparkle(0, TOP + .3, .3, 0xffe07a, 8); } }
    } else { // all the sweet energy at once
      const glow = hold(n, I.glow, 1.2);
      energy.show(glow, n);
      Object.assign(raka.travel, { weight: 1, x: L.raka.x, z: L.raka.z, yaw: L.raka.yaw, cheer: Math.max(cheer, .8 * glow) });
      stand({ glow, size: 1 + .2 * glow, hop: .9 * glow + .08 * glow * Math.sin(n * 3), yaw: L.pipo.yaw + TAU * 2 * smooth(part(n, I.glow)), left: Math.max(cheer, glow), right: Math.max(cheer, glow), open: Math.max(cheer, glow) });
      if (trick.passed(I.glow[0])) sound('glow');
      if (trick.passed(2.4) || trick.passed(4.4)) sparkle(0, 2.4, 0, 0xffe04a, 20);
    }
    if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.6, .2, 0xffd23a); }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = film.playing ? storyTime : (elapsed += step);
    if (film.playing) opening(t, step);
    else { stand(); if (trick.update(step) >= 0 && trick.active) work(trick.t, step); else heading = L.raka.yaw; }
    passed = () => false;
    for (const thing of [pipo, raka, friends, sky, sparkles]) thing.update(step);
    raka.object.position.y = lift;
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    for (const thing of [trick, pipo, raka, friends, sky]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; heading = L.raka.yaw; calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.play, tapTargets: [
    { ...targetOf(pipo), cinematic: story.cinematic, onTap: story.onTap },
    ...[raka, ...friends.targets].map(targetOf),
  ].map(toTapTarget) }), watch: film };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
