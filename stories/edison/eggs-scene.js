import { createEggsFilm } from './eggs-watch.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { FAR } from '../../core/outside.js';
import { createStorySound } from './audio.js';
import { barnGround, createBarn, createOutside } from './barn.js';
import { thomasPose } from './camera.js';
import { createGoose, createGoslings, createNest } from './geese.js';
import { createGlim } from './glim.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { createKit } from './props.js';

// Scene 1, "Sitting on Eggs": a spring morning in Milan, Ohio. Little Al watches the goose on
// her nest, goes to a nest of his own and sits down carefully on the eggs. Father and Mother
// come to look, and next door the goslings hatch. Every other tap on Al: he peeks at his eggs.
export const EGGS_LAYOUT = Object.freeze({
  goose: Object.freeze({ x: -2.2, z: .3, yaw: .65 }), nest: Object.freeze({ x: .35, z: .8 }),
  al: Object.freeze({ x: .35, z: .74, yaw: -.12 }), father: Object.freeze({ x: 1.95, z: -1.1, yaw: -.5 }), mother: Object.freeze({ x: 2.6, z: .7, yaw: -1.05 }),
  glim: Object.freeze([-.9, 2.5, -.6]), goslings: Object.freeze([Object.freeze([-1.55, 1.15]), Object.freeze([-1.1, .55]), Object.freeze([-2.15, 1.4])]),
});
const L = EGGS_LAYOUT;
export const EGGS_STEPS = Object.freeze({ walk: [2.2, 4.4], sit: [4.6, 5.6], father: [5.2, 7.6], hatch: 8.4, settle: 13 });
const S = EGGS_STEPS;
export const eggsGround = (x, z) => Math.max(barnGround(x, z), ...[[L.father, 2.4], [L.mother, 2.1], [L.al, 1.8], [L.goose, 1.9]].map(([who, tall]) => (Math.hypot(x - who.x, z - who.z) < .65 ? tall : 0)));
// An interior: the camera turns only round its open front.
export const EGGS_POSE = thomasPose([L.al.x - .2, 1.05, L.al.z], { orbitGround: eggsGround, turnLimit: .8 });
export const EGGS_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [.2, 1.3, -6], angle: .05, distance: 7.6, height: 1.2 }, // the canal through the door
    { t: 2.2, look: [-2, 1.1, .3], angle: -.28, distance: 4.4, height: 1.1 }, // the goose on her eggs
    { t: 4.4, look: [.2, 1, .6], angle: .12, distance: 4.8, height: 1.2 }, // Al goes to his own nest
    { t: 6.4, look: [.4, .9, .8], angle: .05, distance: 3.6, height: 1.3 }, // and sits
    { t: 8, look: [1, 1.4, 0], angle: -.1, distance: 5.6, height: 1.3 }, // Father and Mother see him
    { t: 9.6, look: [-1.7, .8, .8], angle: -.18, distance: 3.9, height: 1.5 }, // the goslings
    { t: 11.4, look: [-.4, 1, .7], angle: .06, distance: 5.2, height: 1.4 },
  ],
});
export const PEEK = Object.freeze({ end: 5 });
export const PEEK_CINEMATIC = Object.freeze({ duration: 5.6, fromPose: true, absolute: true,
  keys: [{ t: 1.4, look: [.35, .8, 1], angle: .2, distance: 3.6, height: 1.6 }, { t: 3.8, look: [.1, .9, .9], angle: -.1, distance: 3.9, height: 1.4 }] });

export function createEggsScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'eggs'), ...EGGS_POSE, framing: { far: FAR }, renderScene: scene });
  const kit = createKit(THREE, scene), sound = createStorySound(audio);
  setupSceneLighting(THREE, scene, { sky: 0x9ad0f4, fog: [42, 110], fogColor: 0xd8ecf8, hemisphere: [0xfff6e8, 0x9a7a54, 2.1], sun: { color: 0xfff0cc, intensity: 1.7, position: [4, 8, 9] } });
  const outside = createOutside(THREE, scene, kit, { sound }), barn = createBarn(THREE, scene, kit, { sound });
  createNest(THREE, scene, kit, 'Goose nest', [L.goose.x, L.goose.z], [[-.16, .1], [.2, -.05], [0, -.22]], .68);
  const own = createNest(THREE, scene, kit, 'Al nest', [L.nest.x, L.nest.z], [[-.3, .24], [.02, .34], [.32, .2], [-.34, -.1], [.36, -.14]]);
  const person = who => createPerson(THREE, scene, kit, who, { ...L[who], sound });
  const al = person('al'), father = person('father'), mother = person('mother'), family = [al, father, mother];
  const goose = createGoose(THREE, scene, kit, { ...L.goose, sound }), goslings = createGoslings(THREE, scene, kit, [L.goose.x, L.goose.z], L.goslings, sound);
  const glim = createGlim(THREE, scene, kit, { x: L.glim[0], y: L.glim[1], z: L.glim[2], sound });
  const sparkles = createSparkles(THREE, scene, { count: 50 }), point = { x: 0, y: 0, z: 0 };
  const sparkle = (x, y, z, tint, amount = 10) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: 1, tint });
  const alPath = createPathMover([[-.95, 0, -.7], [-.3, 0, .2], [.2, 0, .9], [L.al.x, 0, L.al.z]]);
  const fatherPath = createPathMover([[.3, 0, -5.6], [.6, 0, -3.6], [1.4, 0, -2.2], [L.father.x, 0, L.father.z]]);
  const motherPath = createPathMover([[5, 0, 2.4], [3.8, 0, 1.8], [L.mother.x, 0, L.mother.z]]);

  let storyTime = 0, passed = () => false;
  const film = createEggsFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const peek = createActionClock(PEEK.end, { onEnd: calm });
  const story = createStoryTap({ plan: PEEK_CINEMATIC, ready: () => !film.playing && !peek.active && !al.busy, playing: () => peek.active, start: () => peek.start(), react: () => al.onTap() });
  const heading = { al: 0, father: 0, mother: 0 };

  /** Where play starts: Al on his eggs, the grown-ups beside him, the goslings out. */
  function calm() {
    for (const who of family) resetTravel(who.travel);
    Object.assign(al.travel, { weight: 1, x: L.al.x, z: L.al.z, yaw: L.al.yaw, sit: 1 });
    goose.up = .35; goose.look = 0; goslings.out = 1; glim.bright = 0;
  }
  /** One of the three walking in: faces the way, then turns to `home.yaw`. */
  function walkIn(name, who, path, window, home, t, dt, extra) {
    const way = path.progress(smooth(span(t, window))), want = t < window[1] - .5 ? way.yaw : home.yaw;
    heading[name] = t < .05 ? way.yaw : turnToward(heading[name], want, dt, 3);
    Object.assign(who.travel, { weight: 1, x: way.position[0], z: way.position[2], yaw: heading[name], walk: hold(t, [window[0], window[1] - .1], .3), ...extra });
  }
  function opening(t, dt) {
    const sit = smooth(span(t, S.sit));
    // Al watches the goose, walks to his nest, turns to the front and sits down.
    const way = alPath.progress(smooth(span(t, S.walk))), want = t < S.walk[0] ? Math.atan2(L.goose.x + .95, L.goose.z + .7) : t < S.walk[1] - .4 ? way.yaw : L.al.yaw;
    heading.al = t < .05 ? want : turnToward(heading.al, want, dt, 3);
    Object.assign(al.travel, { weight: 1, x: way.position[0], z: way.position[2], yaw: heading.al, walk: hold(t, [S.walk[0], S.walk[1] - .1], .3), sit,
      think: hold(t, [.5, 2], .7), wave: hold(t, [6.6, 7.9], .7), point: hold(t, [9.4, 11], .7) });
    walkIn('father', father, fatherPath, S.father, L.father, t, dt, { think: hold(t, [7.8, 9.4], .7), lean: .6 * hold(t, [9.8, 11.6], .7) });
    walkIn('mother', mother, motherPath, [S.father[0] + .6, S.father[1] + .4], L.mother, t, dt, { heart: hold(t, [8.1, 9.8], .7), clap: hold(t, [10, 12.2], .7) });
    goose.look = hold(t, [5.4, 8], .7); goose.up = .35 * smooth(span(t, [S.hatch - .6, S.hatch]));
    goslings.out = smooth(span(t, [S.hatch, S.hatch + 1.6]));
    glim.bright = hold(t, [6.2, 7.6], .5);
    if (passed(.2)) sound('horn');
    if (passed(1.6)) sound('honk');
    if (passed(S.walk[0])) sound('steps');
    if (passed(S.sit[0] + .3)) { sound('straw'); sparkle(L.nest.x, .5, L.nest.z + .2, 0xf8e08a); }
    if (passed(6.3)) { sound('glow'); sparkle(L.glim[0], L.glim[1], L.glim[2], 0xfff27a, 12); }
    if (passed(S.father[1])) sound('gasp');
    if (passed(S.hatch)) { sound('crack'); sparkle(L.goose.x + .3, .6, L.goose.z + .4, 0xfff6d0, 14); }
    if (passed(S.hatch + .9)) sound('peep');
    if (passed(10.4)) sound('giggle');
  }
  /** Al stands up, peeks at his eggs (still eggs!), thinks, and sits down again. */
  function peeking(n) {
    const up = hold(n, [.3, 3.5], .8);
    Object.assign(al.travel, { sit: 1 - up, lean: .8 * hold(n, [1, 2.4], .7), think: hold(n, [2.5, 3.6], .7) });
    for (const [i, egg] of own.eggs.entries()) egg.rotation.x = .25 * hold(n, [1.1, 3], .5) * Math.sin(n * 7 + i * 1.7);
    goose.look = hold(n, [.6, 3.8], .7); goslings.out = 1 - .25 * hold(n, [1.4, 3.2], .8); glim.bright = hold(n, [2.6, 4.2], .6);
    mother.travel.heart = hold(n, [1.4, 3.4], .7); father.travel.think = hold(n, [1.6, 3.6], .7);
    if (peek.passed(.4)) sound('straw');
    if (peek.passed(1.3)) sound('crack');
    if (peek.passed(2.4)) sound('honk');
    if (peek.passed(3.8)) { sound('giggle'); sparkle(L.nest.x, .5, L.nest.z + .2, 0xf8e08a); }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = storyTime;
    if (film.playing) opening(t, step);
    else { const n = peek.update(step); if (peek.active) peeking(n); }
    passed = () => false;
    for (const thing of [...family, goose, goslings, glim, barn, outside, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [ peek, story, ...family, goose, goslings, glim, barn, outside]) thing.reset();
    for (const egg of own.eggs) egg.rotation.x = 0;
    sparkles.clear(); resetTravel(al.travel); calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return Object.assign(template.complete({ update, reset, music: MUSIC.eggs, tapTargets: [
    { ...targetOf(al), cinematic: story.cinematic, onTap: story.onTap },
    ...[father, mother, goose, goslings, glim, ...barn.targets, ...outside.targets].map(targetOf),
  ].map(toTapTarget) }), { watch: film });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
