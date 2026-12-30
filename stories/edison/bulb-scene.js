import { createBulbFilm } from './bulb-watch.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { FAR } from '../../core/outside.js';
import { createStorySound } from './audio.js';
import { BENCH_TOP, createAirPump, createBulb, createSamples } from './bulb.js';
import { thomasPose } from './camera.js';
import { createGlim } from './glim.js';
import { createLab, labGround } from './lab.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { createKit } from './props.js';

// Scene 7, "Try and Try Again": a dark night at Menlo Park, October 1879. One thread glows and
// burns out, the next one too; the third, a tiny burnt thread, glows and stays. Every other tap
// on Thomas switches the lamp off and lights it again.
export const BULB_LAYOUT = Object.freeze({
  bulb: Object.freeze({ x: 0, z: .4 }),
  thomas: Object.freeze({ x: -1.35, z: .15, yaw: .75 }),
  batchelor: Object.freeze({ x: 1.45, z: -.1, yaw: -.65 }),
  kruesi: Object.freeze({ x: -2.7, z: -.9, yaw: .9 }),
  samples: Object.freeze({ x: 2.25, z: 1.6 }),
  pump: Object.freeze({ x: 2.3, z: -1.7 }),
  glim: Object.freeze([-.8, 2.9, -.3]),
});
const L = BULB_LAYOUT;
export const BULB_STEPS = Object.freeze({ first: [1.6, 3], second: [4.4, 5.8], third: [8, 9.6], settle: 12.8 });
const S = BULB_STEPS;
export const bulbGround = (x, z) => Math.max(labGround(x, z), ...[[L.thomas, 2.6], [L.batchelor, 2.5], [L.kruesi, 2.4], [L.bulb, 2.1], [L.samples, 1.3], [L.pump, 2.6]].map(([who, tall]) => (Math.hypot(x - who.x, z - who.z) < .65 ? tall : 0)));
export const BULB_POSE = thomasPose([0, 1.4, .3], { orbitGround: bulbGround, turnLimit: .8 });
export const BULB_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 1.8, -1], angle: -.1, distance: 6.6, height: .4 }, // late at night
    { t: 1.8, look: [0, 1.6, .4], angle: -.18, distance: 3.6, height: .7 }, // this one...
    { t: 4.8, look: [0, 1.6, .4], angle: .14, distance: 3.7, height: .8 }, // that one too
    { t: 7, look: [-.8, 1.7, .2], angle: -.06, distance: 3.9, height: .6 }, // try again!
    { t: 9, look: [0, 1.65, .4], angle: .04, distance: 3.1, height: .6 }, // it glows
    { t: 11.2, look: [0, 1.5, .3], angle: -.04, distance: 5.6, height: 1.4 },
  ],
});
export const AGAIN = Object.freeze({ end: 4.4 });
export const AGAIN_CINEMATIC = Object.freeze({ duration: 5, fromPose: true, absolute: true,
  keys: [{ t: 1.4, look: [0, 1.65, .4], angle: -.14, distance: 3.3, height: .7 }, { t: 3.2, look: [0, 1.6, .4], angle: .16, distance: 4.4, height: 1.1 }] });

export function createBulbScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'bulb'), ...BULB_POSE, framing: { far: FAR }, renderScene: scene });
  const kit = createKit(THREE, scene), sound = createStorySound(audio);
  setupSceneLighting(THREE, scene, { sky: 0x10163a, fog: [42, 100], fogColor: 0x2a2c54, hemisphere: [0xaab0e0, 0x4a3a40, 1.45], sun: { color: 0xb8c4ff, intensity: .7, position: [3, 8, 9] } });
  const room = createLab(THREE, scene, kit, { sound });
  const bulb = createBulb(THREE, scene, kit, { ...L.bulb, sound }), samples = createSamples(THREE, scene, kit, { ...L.samples, sound }), pump = createAirPump(THREE, scene, kit, { ...L.pump, sound });
  const person = (who, spot) => createPerson(THREE, scene, kit, who, { ...spot, sound });
  const thomas = person('inventor', L.thomas), batchelor = person('batchelor', L.batchelor), kruesi = person('kruesi', L.kruesi), family = [thomas, batchelor, kruesi];
  const glim = createGlim(THREE, scene, kit, { x: L.glim[0], y: L.glim[1], z: L.glim[2], sound });
  const sparkles = createSparkles(THREE, scene, { count: 50 }), point = { x: 0, y: 0, z: 0 };
  const sparkle = (tint, amount) => sparkles.emit(Object.assign(point, { x: L.bulb.x, y: BENCH_TOP + .75, z: L.bulb.z + .3 }), { amount, spread: 1.2, tint });

  let storyTime = 0, passed = () => false;
  const film = createBulbFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const again = createActionClock(AGAIN.end, { onEnd: calm });
  const story = createStoryTap({ plan: AGAIN_CINEMATIC, ready: () => !film.playing && !again.active && !thomas.busy, playing: () => again.active, start: () => again.start(), react: () => thomas.onTap() });

  /** Where play starts: the lamp lit and staying lit. */
  function calm() {
    for (const who of family) resetTravel(who.travel);
    bulb.level = 1; bulb.smoke = 0; pump.pump = 0; glim.bright = 0; room.light = .15;
  }
  function opening(t) {
    const failed = hold(t, [3.2, 4], .4) + hold(t, [6, 6.6], .4);
    bulb.level = Math.max(.7 * hold(t, S.first, .2), .75 * hold(t, S.second, .2), smooth(span(t, S.third)));
    bulb.smoke = Math.min(1, failed);
    pump.pump = hold(t, [.6, 7.4], .5);
    Object.assign(thomas.travel, { lean: .4 * hold(t, [.6, 3], .6), think: hold(t, [3.6, 4], .3), point: hold(t, [6.8, 7.6], .5), cheer: hold(t, [9.4, 10.8], .6), clap: hold(t, [11.2, 12.2], .5) });
    Object.assign(batchelor.travel, { think: hold(t, [3.4, 4.2], .5), heart: hold(t, [9.6, 10.6], .6), cheer: hold(t, [11, 11.8], .6) });
    Object.assign(kruesi.travel, { think: hold(t, [6.2, 7], .5), clap: hold(t, [9.8, 11.8], .6) });
    glim.bright = hold(t, [9, 11], .6); room.light = .15 * span(t, S.third);
    if (passed(S.first[0])) sound('lamp');
    if (passed(S.first[1] + .15)) sound('fizzle');
    if (passed(3.9)) sound('phew');
    if (passed(S.second[0])) sound('lamp');
    if (passed(S.second[1] + .15)) sound('fizzle');
    if (passed(7)) sound('chime');
    if (passed(S.third[0])) sound('lamp');
    if (passed(S.third[1])) { sound('glow'); sparkle(0xffe07a, 18); }
    if (passed(10.2)) sound('gasp');
    if (passed(11.3)) sound('giggle');
  }
  /** Thomas switches the lamp off and lights it again: it still glows. */
  function playing(n) {
    bulb.level = 1 - hold(n, [.4, 1.6], .3) + .2 * hold(n, [2.2, 3.4], .5);
    Object.assign(thomas.travel, { point: hold(n, [.2, 1.4], .4), cheer: hold(n, [2.2, 3.4], .5) });
    batchelor.travel.clap = hold(n, [2.4, 3.6], .6); kruesi.travel.heart = hold(n, [2.2, 3.4], .6);
    pump.pump = hold(n, [.5, 1.8], .4); glim.bright = hold(n, [2, 3.2], .6);
    if (again.passed(.4)) sound('tik');
    if (again.passed(1.9)) { sound('lamp'); sparkle(0xffe07a, 14); }
    if (again.passed(3)) sound('giggle');
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = storyTime;
    if (film.playing) opening(t);
    else { const n = again.update(step); if (again.active) playing(n); }
    passed = () => false;
    for (const thing of [...family, bulb, samples, pump, glim, room, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [ again, story, ...family, bulb, samples, pump, glim, room]) thing.reset();
    sparkles.clear(); calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return Object.assign(template.complete({ update, reset, music: MUSIC.bulb, tapTargets: [
    { ...targetOf(thomas), cinematic: story.cinematic, onTap: story.onTap },
    ...[batchelor, kruesi, bulb, samples, pump, glim, ...room.targets].map(targetOf),
  ].map(toTapTarget) }), { watch: film });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
