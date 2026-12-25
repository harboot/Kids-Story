import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { createKite } from './kite.js';
import { MEADOW, createMeadow, createOwl, meadowGround } from './meadow.js';
import { metadata } from './metadata.js';
import { createMiller } from './miller.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { TAU, arc, lerp } from './props.js';

// Scene 3, "Lanterns in the Sky": on a dark night Isaac lights a lantern, ties it to his kite
// and lets it fly. The neighbours come out, sure that it is a comet, and then see it is only
// Isaac's kite. Every other tap on Isaac sends it looping round the sky.
export const LANTERN_LAYOUT = Object.freeze({
  isaac: Object.freeze({ x: -.1, z: .7, yaw: .2 }), miller: Object.freeze({ x: 1.45, z: 1.75, yaw: -.6 }),
  farmer: Object.freeze({ x: -3.1, z: -1.5, yaw: .6 }), goody: Object.freeze({ x: 3, z: -1.1, yaw: -.7 }),
  ground: Object.freeze([1.25, .42, .1]), sky: Object.freeze([1.3, 4.3, -2.1]),
});
const L = LANTERN_LAYOUT;
export const LANTERN_STEPS = Object.freeze({ light: 1.3, fly: [2.6, 6], comet: [4.6, 12], walk: [5, 7.6], gasp: [7.6, 10.4], laugh: [10.8, 12.8], settle: 13.8 });
const S = LANTERN_STEPS;
export const lanternGround = (x, z) => Math.max(meadowGround(x, z), [L.farmer, L.goody].some(one => Math.hypot(x - one.x, z - one.z) < .7) ? 2.3 : 0);
export const LANTERN_POSE = Object.freeze({ position: Object.freeze([.6, 2.8, 6.4]), target: Object.freeze([0, 1.95, .5]), lookUpLimit: 55, orbitGround: lanternGround });
export const LANTERN_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [1, .8, .2], angle: -.28, distance: 3.8, height: 1.2 }, // the lantern
    { t: 2.6, look: [.3, 1.4, .5], angle: .05, distance: 4.6, height: .9 }, // ready
    { t: 5.6, look: [1, 3.5, -1.6], angle: -.06, distance: 6.6, height: -.6 }, // up it goes
    { t: 7.8, look: [-1.4, 1.8, -.8], angle: .34, distance: 6.2, height: 1 }, // what is that?
    { t: 9.8, look: [.8, 3.5, -1.8], angle: -.1, distance: 7, height: -1 }, // a comet!
    { t: 12, look: [0, 2.1, .2], angle: .08, distance: 6.4, height: .8 },
  ],
});
export const LOOP_STORY = Object.freeze({ end: 7, loop: [.6, 4.6], comet: [.2, 5.4], gasp: [1, 3.4], cheer: [4.4, 6.2] });
export const LOOP_CINEMATIC = Object.freeze({ duration: 7.2, fromPose: true, absolute: true,
  keys: [{ t: 1.4, look: [1, 3.3, -1.4], angle: -.08, distance: 7, height: -.8 }, { t: 4.4, look: [.6, 3.4, -1.4], angle: .14, distance: 7.2, height: -.7 }, { t: 6, look: [0, 2, .3], angle: .06, distance: 6, height: .8 }] });

export function createLanternScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'lanterns'), ...LANTERN_POSE, renderScene: scene, intro: LANTERN_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x1c2a58, fog: [40, 108], fogColor: 0x3a5090, hemisphere: [0xc8d8ff, 0x5a6a58, 2.2], sun: { color: 0xd0dcff, intensity: 1.5, position: [6, 9, 7] } });
  const sound = createStorySound(audio), meadow = createMeadow(THREE, scene, kit, { sound });
  const isaac = createPerson(THREE, scene, kit, 'isaac', { ...L.isaac, sound });
  const farmer = createPerson(THREE, scene, kit, 'farmer', { ...L.farmer, sound }), goody = createPerson(THREE, scene, kit, 'goody', { ...L.goody, sound });
  const miller = createMiller(THREE, scene, kit, { ...L.miller, sound }), owl = createOwl(THREE, scene, kit, { x: MEADOW.owl[0], z: MEADOW.owl[1], yaw: .55, sound });
  const kite = createKite(THREE, scene, kit, { sound }), sparkles = createSparkles(THREE, scene, { count: 70, fog: false });
  const visitors = [[farmer, [[-7, 0, -4.6], [L.farmer.x, 0, L.farmer.z]]], [goody, [[6.8, 0, -4.4], [L.goody.x, 0, L.goody.z]]]].map(([who, points]) => ({ who, path: createPathMover(points), yaw: 0 }));
  const hand = new THREE.Vector3(), spot = [0, 0, 0], point = { x: 0, y: 0, z: 0 };
  const sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: 1.4, tint });

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !isaac.busy || reducedMotion(), onSettle: calm });
  const loop = createActionClock(LOOP_STORY.end, { onEnd: calm });
  const story = createStoryTap({ plan: LOOP_CINEMATIC, ready: () => clock.settled && !loop.active && !isaac.busy, playing: () => loop.active,
    start: () => loop.start(), react: () => isaac.onTap() });

  function calm() {
    for (const who of [isaac, farmer, goody]) resetTravel(who.travel);
    miller.cheer = 0;
    if (clock.settled) Object.assign(isaac.travel, { weight: 1, ...L.isaac, point: .85 }); // he holds the string
  }

  /** The kite this frame: up from the grass, or flying (and looping in the story). */
  const flight = { at: spot, lit: 1, comet: 0, hand, lean: 0, flying: 1 };
  function place(u, around = 0) {
    const k = smooth(u), a = around * TAU;
    spot[0] = lerp(L.ground[0], L.sky[0], k) - 1.5 * Math.sin(a);
    spot[1] = lerp(L.ground[1], L.sky[1], k) + 1.3 * (1 - Math.cos(a)) * .8 - arc(around, .6);
    spot[2] = lerp(L.ground[2], L.sky[2], k);
    flight.flying = Math.min(1, u * 2.5); flight.lean = a;
  }

  function opening(t, dt) {
    Object.assign(isaac.travel, { weight: 1, ...L.isaac, reach: hold(t, [.5, 2], .6), point: .85 * smooth((t - 2.2) / .8), wave: hold(t, [10.9, 12.4], .7) });
    place(Math.max(0, Math.min(1, span(t, S.fly))));
    flight.lit = smooth((t - S.light) / .5); flight.comet = hold(t, S.comet, 1);
    miller.cheer = Math.max(hold(t, [.6, 4.8], .6), hold(t, S.laugh, .6));
    for (const visitor of visitors) {
      const { who, path } = visitor, way = path.progress(smooth(span(t, S.walk)));
      visitor.yaw = t < S.walk[0] + .1 ? way.yaw : turnToward(visitor.yaw, t < S.walk[1] - .5 ? way.yaw : L[who.id].yaw, dt, 3);
      Object.assign(who.travel, { weight: 1, x: way.position[0], z: way.position[2], yaw: visitor.yaw, walk: hold(t, [S.walk[0], S.walk[1] - .3], .3), clap: hold(t, S.laugh, .7) });
    }
    farmer.travel.point = hold(t, [S.gasp[0], S.gasp[1]], .6); goody.travel.heart = hold(t, S.gasp, .7);
    if (clock.passed(S.light)) { sound('light'); sparkle(...L.ground, 0xffd060, 8); }
    if (clock.passed(S.fly[0])) sound('kite');
    if (clock.passed(S.walk[0])) sound('steps');
    if (clock.passed(S.gasp[0])) sound('gasp');
    if (clock.passed(S.gasp[0] + 1)) { sound('comet'); sparkle(...L.sky, 0xffe28a); }
    if (clock.passed(S.laugh[0])) sound('cheer');
  }

  function play(n) {
    const W = LOOP_STORY, running = loop.active;
    place(1, running ? smooth(span(n, W.loop)) : 0);
    flight.lit = 1; flight.comet = running ? hold(n, W.comet, .8) : .25;
    Object.assign(isaac.travel, { weight: 1, ...L.isaac, point: .85, wave: running ? hold(n, W.cheer, .7) : 0 });
    for (const who of [farmer, goody]) who.travel.clap = running ? hold(n, W.cheer, .7) : 0;
    farmer.travel.point = running ? hold(n, W.gasp, .6) : 0; goody.travel.heart = running ? hold(n, W.gasp, .7) : 0;
    miller.cheer = running ? hold(n, [.6, 6], .6) : 0;
    if (!running) return;
    if (loop.passed(.2)) { sound('kite'); sound('comet'); }
    if (loop.passed(W.gasp[0])) sound('gasp');
    if (loop.passed((W.loop[0] + W.loop[1]) / 2)) sparkle(spot[0], spot[1], spot[2], 0xffe28a, 20);
    if (loop.passed(W.cheer[0])) sound('cheer');
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step);
    else play(loop.update(step));
    for (const thing of [isaac, farmer, goody, miller, owl, meadow, sparkles]) thing.update(step);
    isaac.object.updateWorldMatrix(true, true); isaac.joint('rightWrist').getWorldPosition(hand);
    kite.update(step, flight);
  }
  function reset() {
    for (const thing of [clock, loop, story, isaac, farmer, goody, miller, owl, meadow, kite]) thing.reset();
    sparkles.clear(); for (const visitor of visitors) visitor.yaw = 0; calm(); update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.lanterns, tapTargets: [
    { ...targetOf(isaac), cinematic: story.cinematic, onTap: story.onTap },
    ...[kite.target, farmer, goody, miller, owl, ...meadow.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
