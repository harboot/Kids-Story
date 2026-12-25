import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts, mergeRigidParts } from '../../core/merge-parts.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { createDot } from './dot.js';
import { FLYER, createFlyer } from './flyer.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { createKit, createReaction } from './props.js';
import { TRACK, createRacecourse, trackGround } from './racecourse.js';

// Scene 9, "Hello, France!": the Hunaudières racecourse, 8 August 1908. Wilbur takes off,
// circles in front of a full grandstand and lands; hats fly, and a stray dog (named Flyer
// by Wilbur later) trots up to make friends. Every other tap on the aeroplane: again.
export const CIRCUIT = Object.freeze({ x: 0, z: -5.6, r: 6 });
const at = (x, z, yaw) => Object.freeze({ x, z, yaw });
export const FRANCE_LAYOUT = Object.freeze({
  lady: at(-6.4, 3.4, 2.5), gentleman: at(-4.4, 5, 2.7), girl: at(-7.9, 4.8, 2.4), baker: at(8, 3.4, -2.3), player: at(5, 5, -2.6), boy: at(10, 4.2, -2.2),
});
const L = FRANCE_LAYOUT;
/** The stray dog trots from `from` to `to`, beside the landed aeroplane. */
export const DOG = Object.freeze({ from: Object.freeze([7.6, 6.4]), to: Object.freeze([2.6, 3.9]) });
export const FRANCE_STEPS = Object.freeze({ run: [3, 9.6], cheer: [8.6, 12], dog: [9.6, 12.6], settle: 13.8 });
const S = FRANCE_STEPS;
export const franceGround = (x, z) => Math.max(trackGround(x, z), ...Object.values(L).map(spot => (Math.hypot(x - spot.x, z - spot.z) < .6 ? 2.4 : 0)));
export const FRANCE_POSE = Object.freeze({ position: Object.freeze([.8, 4.4, 13]), target: Object.freeze([.2, 2.1, -2.2]), lookUpLimit: 55, orbitGround: franceGround });
export const FRANCE_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 2.6, -12], angle: .15, distance: 15, height: -.3 }, // so many people!
    { t: 3, look: [0, 1.4, .2], angle: .05, distance: 9, height: .5 }, // can he really fly?
    { t: 5.4, look: [3.6, 3.6, -5], angle: -.05, distance: 13.5, height: -.3 },
    { t: 7.4, look: [-3, 3.6, -7], angle: .05, distance: 14, height: -.3 },
    { t: 9.8, look: [0, 2, -2], angle: 0, distance: 13, height: .8 }, // yes!
    { t: 12, look: [2.2, 1.2, 2], angle: -.1, distance: 9, height: .8 }, // a new friend
  ],
});
export const ENCORE = Object.freeze({ run: [.6, 7.6], cheer: [6.8, 9], end: 10.4 });
export const ENCORE_CINEMATIC = Object.freeze({ duration: 10.6, fromPose: true, absolute: true,
  keys: [{ t: 2.2, look: [3.4, 3.2, -3], angle: -.05, distance: 13, height: 0 }, { t: 4.2, look: [0, 3.6, -8], angle: 0, distance: 15, height: -.3 }, { t: 6.2, look: [-3.2, 3.2, -4], angle: .05, distance: 13, height: 0 }, { t: 8.8, look: [0, 2, -2], angle: 0, distance: 13, height: 1 }] });

/** A shaggy brown stray with a wagging tail. */
function createDog(THREE, scene, kit, sound) {
  const { mesh, round, matte } = kit, object = addGroup(THREE, scene, 'Stray dog', DOG.from[0], 0, DOG.from[1]), body = addGroup(THREE, object, 'Dog body');
  const fur = matte(0xc8904c), pale = matte(0xf0d8ac), dark = matte(0x6a4428), black = matte(0x241c1a);
  mesh(round, fur, 0, .52, 0, .24, .24, .46, body); mesh(round, pale, 0, .46, .22, .19, .2, .22, body);
  const legs = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => { const leg = addGroup(THREE, object, 'Dog leg', a * .14, .42, b * .28); mesh(new THREE.CylinderGeometry(.06, .05, .38, 6), fur, 0, -.2, 0, 1, 1, 1, leg); mesh(round, pale, 0, -.39, .03, .065, .045, .09, leg); return { leg, sign: a * b }; });
  const head = addGroup(THREE, object, 'Dog head', 0, .8, .42); mesh(round, fur, 0, .04, .04, .2, .19, .2, head); mesh(round, pale, 0, -.03, .23, .11, .09, .13, head); mesh(round, black, 0, .01, .36, .04, .035, .035, head); for (const s of [-1, 1]) { mesh(round, black, s * .085, .09, .21, .028, .033, .022, head); mesh(round, dark, s * .2, .03, 0, .06, .16, .09, head).rotation.z = s * .3; } mesh(round, matte(0xd8606a), 0, -.11, .27, .045, .02, .07, head);
  const tail = addGroup(THREE, object, 'Dog tail', 0, .66, -.42); mesh(round, fur, 0, .14, -.08, .06, .19, .07, tail).rotation.x = -.5; mesh(round, pale, 0, .29, -.16, .055, .07, .06, tail);
  const hit = createHitBox(THREE, object, { y: .55, radius: .8, name: 'Stray dog hit area' }), react = createReaction(() => sound('bark'));
  let time = 0;
  const dog = {
    id: 'dog', object, hit, onTap: react.onTap,
    /** `u` 0..1 of the way to its new friend; `walk` 0..1 swings the legs. */
    update(dt, u = 0, walk = 0) {
      const tapped = react.step(dt); time += dt;
      object.position.set(DOG.from[0] + (DOG.to[0] - DOG.from[0]) * u, 0, DOG.from[1] + (DOG.to[1] - DOG.from[1]) * u);
      const heading = Math.atan2(DOG.to[0] - DOG.from[0], DOG.to[1] - DOG.from[1]), facing = Math.atan2(-1.6, -2.2);
      object.rotation.y = heading + Math.atan2(Math.sin(facing - heading), Math.cos(facing - heading)) * smooth((u - .75) / .25);
      for (const { leg, sign } of legs) leg.rotation.x = .4 * walk * sign * Math.sin(time * 8);
      body.position.y = .02 * walk * Math.abs(Math.sin(time * 8)) + .12 * tapped * Math.abs(Math.sin(time * 5));
      tail.rotation.z = (.25 + .3 * tapped + .2 * u) * Math.sin(time * 6); head.rotation.x = -.25 * tapped + .08 * Math.sin(time * 1.7); head.rotation.z = .2 * Math.sin(time * .9) * u;
    },
    reset() { react.reset(); time = 0; dog.update(0); },
  };
  dog.update(0);
  return dog;
}

export function createFranceScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'france'), ...FRANCE_POSE, renderScene: scene, intro: FRANCE_INTRO });
  const kit = createKit(THREE, scene), sound = createStorySound(audio), { mesh, box, matte } = kit;
  setupSceneLighting(THREE, scene, { sky: 0x8ab8e0, fog: [60, 130], fogColor: 0xf8dcb8, hemisphere: [0xfff4e4, 0x88a058, 2.1], sun: { color: 0xffd8a0, intensity: 2.2, position: [-8, 7, 8] } });
  const course = createRacecourse(THREE, scene, kit, { sound });
  const start = [CIRCUIT.x, CIRCUIT.z + CIRCUIT.r], steel = matte(0x7a808a), timber = matte(0x8a6a4a);
  const rail = addGroup(THREE, scene, 'Launching rail', start[0], 0, start[1], Math.PI / 2);
  mesh(box, timber, 0, .09, 0, .14, .14, 6.6, rail); mesh(box, steel, 0, .175, 0, .05, .035, 6.6, rail); for (let i = 0; i < 9; i++) mesh(box, timber, 0, .03, -3.2 + i * .8, .8, .06, .16, rail);
  const truck = addGroup(THREE, scene, 'Rail truck', start[0], 0, start[1], Math.PI / 2); mesh(box, timber, 0, .31, 0, 1.6, .06, .3, truck); for (const z of [-.1, .1]) mesh(new THREE.CylinderGeometry(.07, .07, .09, 10).rotateZ(Math.PI / 2), steel, 0, .25, z, 1, 1, 1, truck);
  const flyer = createFlyer(THREE, scene, kit, { sound });
  mesh(box, timber, -.55, -.55, .85, .62, .08, .4, flyer.object); mesh(box, timber, -.55, -.3, .66, .62, .46, .05, flyer.object);
  const wilbur = createPerson(THREE, addGroup(THREE, flyer.object, 'wilbur seat', -.55, -1.04, 1.02), kit, 'camper', { id: 'wilbur', sitting: true, sound });
  const person = (who, look) => createPerson(THREE, scene, kit, look, { ...L[who], id: who, sound });
  const lady = person('lady', 'lady'), gentleman = person('gentleman', 'gentleman'), girl = person('girl', 'girl'), baker = person('baker', 'baker'), player = person('player', 'player'), boy = person('boy', 'newsboy');
  // The musician's accordion.
  const chest = player.joint('chest'); mesh(box, matte(0xb8403a), 0, -.02, .28, .16, .34, .14, chest); for (let i = -2; i <= 2; i++) mesh(box, matte(i % 2 ? 0x2a2224 : 0x4a3a3a), i * .06 + .0, -.02, .28, .04, .36, .15, chest); for (const x of [-.2, .2]) mesh(box, matte(0xd8a848), x, -.02, .28, .07, .36, .16, chest);
  const everyone = [wilbur, lady, gentleman, girl, baker, player, boy];
  const dog = createDog(THREE, scene, kit, sound);
  const perch = [TRACK.post[0], 3.9, TRACK.post[1]], dot = createDot(THREE, scene, kit, { x: perch[0], y: perch[1], z: perch[2], yaw: .6, sound });
  const sparkles = createSparkles(THREE, scene, { count: 80, fog: false }), point = { x: 0, y: 0, z: 0 };
  const sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: 1.4, tint });

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => everyone.every(who => !who.busy) || reducedMotion(), onSettle: calm });
  const encore = createActionClock(ENCORE.end, { onEnd: calm });
  const story = createStoryTap({ plan: ENCORE_CINEMATIC, ready: () => clock.settled && !encore.active, playing: () => encore.active, start: () => encore.start(), react: () => flyer.onTap() });
  let time = 0, round = 0, spin = 0, friend = 0, trot = 0, excited = 0, flap = 0;

  function calm() {
    for (const who of everyone) resetTravel(who.travel);
    wilbur.travel.carry = .6; friend = clock.settled ? 1 : 0; round = spin = trot = excited = 0;
  }
  function cheers(t, window) {
    excited = hold(t, window, .9);
    lady.travel.wave = hold(t, window, .8); gentleman.travel.cheer = hold(t, [window[0] + .2, window[1]], .8); girl.travel.hop = hold(t, window, .7); baker.travel.wave = hold(t, [window[0] + .3, window[1]], .8); boy.travel.hop = hold(t, [window[0] + .2, window[1]], .7);
  }
  function watch(t, window) { for (const who of [lady, gentleman, girl, baker, player, boy]) who.travel.gaze = hold(t, window, 1) * .6; }
  function opening(t) {
    spin = smooth(span(t, [1.8, 2.8])) * (1 - smooth(span(t, [9.6, 10.6])));
    round = smooth(span(t, S.run));
    watch(t, [3.4, 7.8]); cheers(t, S.cheer);
    friend = smooth(span(t, S.dog)); trot = hold(t, S.dog, .5);
    if (clock.passed(.3)) sound('hello');
    if (clock.passed(1.8)) sound('engine');
    if (clock.passed(S.run[0])) sound('rope');
    if (clock.passed(S.run[0] + 1.6)) sound('gasp');
    if (clock.passed(6.4)) sound('engine');
    if (clock.passed(S.run[1] - .2)) sound('land');
    if (clock.passed(S.cheer[0] + .2)) { sound('cheer'); sparkle(0, 3.4, start[1], 0xfff0a0, 22); sparkle(-4, 3.6, -16, 0xffc0d0, 22); sparkle(4, 3.6, -16, 0xc0d8ff, 22); }
    if (clock.passed(S.dog[1] - .6)) sound('bark');
  }
  function play(n) {
    if (!encore.active) return;
    spin = hold(n, [0, ENCORE.run[1] + .4], .8); round = smooth(span(n, ENCORE.run));
    friend = 1; watch(n, [1.2, 6.6]); cheers(n, ENCORE.cheer);
    if (encore.passed(.2)) sound('engine');
    if (encore.passed(2.4)) sound('engine');
    if (encore.passed(3.6)) sound('gasp');
    if (encore.passed(ENCORE.run[1] - .2)) sound('land');
    if (encore.passed(ENCORE.cheer[0] + .2)) { sound('cheer'); sparkle(0, 3.4, start[1], 0xfff0a0, 22); sparkle(-4, 3.6, -16, 0xffc0d0, 22); }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    time += step;
    if (!clock.settled) opening(t); else play(encore.update(step));
    const a = round * Math.PI * 2, up = smooth(Math.min(1, a / 1.5)) * smooth(Math.min(1, (Math.PI * 2 - a) / 1.5));
    flyer.object.position.set(CIRCUIT.x + CIRCUIT.r * Math.sin(a), FLYER.onDolly + 3 * up + .1 * up * Math.sin(time * 1.8), CIRCUIT.z + CIRCUIT.r * Math.cos(a));
    flyer.object.rotation.set(0, Math.PI / 2 + a, -.26 * up);
    flyer.spin = spin; flyer.update(step); wilbur.update(step);
    for (const thing of [lady, gentleman, girl, baker, player, boy]) thing.update(step);
    course.update(step, excited); dog.update(step, friend, trot);
    flap = Math.max(0, Math.min(1, flap + (up > .05 ? 1 : -1) * .8 * step));
    const behind = a - .55, reach = CIRCUIT.r + 1.4, ease = smooth(flap); dot.fly = flap > .05 ? 1 : 0;
    dot.object.position.set(perch[0] + (CIRCUIT.x + reach * Math.sin(behind) - perch[0]) * ease, perch[1] + (flyer.object.position.y + .9 + .2 * Math.sin(time * 2.2) - perch[1]) * ease, perch[2] + (CIRCUIT.z + reach * Math.cos(behind) - perch[2]) * ease);
    dot.object.rotation.y = .6 + (Math.PI / 2 + behind - .6 - (a > Math.PI ? Math.PI * 2 : 0)) * ease; dot.update(step); sparkles.update(step);
  }
  function reset() {
    for (const thing of [clock, encore, story, ...everyone, course, flyer, dot, dog]) thing.reset();
    sparkles.clear(); time = round = spin = friend = trot = excited = flap = 0; calm(); update(0);
  }
  reset();
  for (const who of everyone) mergeColoredParts(THREE, who.object);
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.france, tapTargets: [
    { ...targetOf(flyer), cinematic: story.cinematic, onTap: story.onTap },
    ...[...everyone, dog, dot, ...course.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
