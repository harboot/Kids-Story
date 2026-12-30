import { createJubileeFilm } from './jubilee-watch.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { FAR } from '../../core/outside.js';
import { createStorySound } from './audio.js';
import { BENCH_TOP, createBulb } from './bulb.js';
import { thomasPose } from './camera.js';
import { createGlim } from './glim.js';
import { createLab, labGround } from './lab.js';
import { createFestival, createMemories } from './memories.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { createKit } from './props.js';

// Scene 10, "One More Glow": 21 October 1929, the laboratory rebuilt at Dearborn, after the
// rain. Old Thomas lights his lamp once more, with Francis Jehl and Henry Ford beside him; the
// lamps all round come on and the memories of his life float by. Every other tap on Thomas
// lights the lamp again.
export const JUBILEE_LAYOUT = Object.freeze({
  bulb: Object.freeze({ x: 0, z: .4 }),
  thomas: Object.freeze({ x: -1.35, z: .25, yaw: .65 }),
  jehl: Object.freeze({ x: 1.4, z: 0, yaw: -.6 }),
  ford: Object.freeze({ x: 2.7, z: .7, yaw: -.75 }),
  memories: -2,
  glim: Object.freeze([-.7, 2.6, -.2]),
});
const L = JUBILEE_LAYOUT;
export const JUBILEE_STEPS = Object.freeze({ show: [1, 4.6], press: [4.4, 5.6], light: [5.4, 6.2], all: [6.4, 9.4], boy: [9.4, 11.8], settle: 12.8 });
const S = JUBILEE_STEPS;
export const jubileeGround = (x, z) => Math.max(labGround(x, z), ...[[L.thomas, 2.5], [L.jehl, 2.4], [L.ford, 2.6], [L.bulb, 2.1]].map(([who, tall]) => (Math.hypot(x - who.x, z - who.z) < .65 ? tall : 0)));
export const JUBILEE_POSE = thomasPose([0, 1.6, .3], { orbitGround: jubileeGround, turnLimit: .8 });
export const JUBILEE_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 3.6, 0], angle: -.12, distance: 9.2, height: .6 }, // the lit gable in the night
    { t: 2.8, look: [0, 3, -1.6], angle: .06, distance: 6.6, height: -.4 }, // memories
    { t: 4.8, look: [-.5, 1.6, .4], angle: -.16, distance: 3.6, height: .7 }, // his hand by the lamp
    { t: 6.4, look: [0, 1.7, .4], angle: .04, distance: 3.3, height: .6 }, // it glows
    { t: 8.6, look: [0, 2.8, 0], angle: .18, distance: 8.2, height: 1 }, // all around
    { t: 10.6, look: [-2.2, 2.8, -1.6], angle: -.06, distance: 5.4, height: -.2 }, // a curious boy
    { t: 12.2, look: [0, 1.9, -.2], angle: 0, distance: 6, height: 1.2 },
  ],
});
export const AGAIN = Object.freeze({ end: 5 });
export const AGAIN_CINEMATIC = Object.freeze({ duration: 5.6, fromPose: true, absolute: true,
  keys: [{ t: 1.4, look: [0, 1.7, .4], angle: -.14, distance: 3.4, height: .7 }, { t: 3.6, look: [0, 2.8, -.6], angle: .12, distance: 7.4, height: .8 }] });

export function createJubileeScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'jubilee'), ...JUBILEE_POSE, framing: { far: FAR }, renderScene: scene });
  const kit = createKit(THREE, scene), sound = createStorySound(audio);
  setupSceneLighting(THREE, scene, { sky: 0x10163a, fog: [42, 100], fogColor: 0x2a2c54, hemisphere: [0xc8c4e8, 0x5a4a48, 1.7], sun: { color: 0xffe0b8, intensity: .9, position: [3, 8, 9] } });
  const room = createLab(THREE, scene, kit, { sound, supper: false });
  const bulb = createBulb(THREE, scene, kit, { ...L.bulb, sound }), memories = createMemories(THREE, scene, kit, { z: L.memories, sound }), festival = createFestival(THREE, scene, kit, { sound });
  const person = (who, spot) => createPerson(THREE, scene, kit, who, { ...spot, sound });
  const thomas = person('elder', L.thomas), jehl = person('jehl', L.jehl), ford = person('ford', L.ford), family = [thomas, jehl, ford];
  const glim = createGlim(THREE, scene, kit, { x: L.glim[0], y: L.glim[1], z: L.glim[2], sound });
  const sparkles = createSparkles(THREE, scene, { count: 50 }), point = { x: 0, y: 0, z: 0 };
  const sparkle = amount => sparkles.emit(Object.assign(point, { x: L.bulb.x, y: BENCH_TOP + .75, z: L.bulb.z + .3 }), { amount, spread: 1.4, tint: 0xffe07a });

  let storyTime = 0, passed = () => false;
  const watchFilm = createJubileeFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const again = createActionClock(AGAIN.end, { onEnd: calm });
  const story = createStoryTap({ plan: AGAIN_CINEMATIC, ready: () => !watchFilm.playing && !again.active && !thomas.busy, playing: () => again.active, start: () => again.start(), react: () => thomas.onTap() });

  /** Where play starts: every lamp lit and the memories floating. */
  function calm() {
    for (const who of family) resetTravel(who.travel);
    bulb.level = 1; festival.lit = 1; memories.show = 1; memories.boy = 0; glim.bright = 0; room.light = .4;
  }
  function opening(t) {
    memories.show = span(t, S.show); memories.boy = hold(t, S.boy, .7);
    bulb.level = smooth(span(t, S.light)); festival.lit = span(t, S.all); room.light = .4 * span(t, S.all);
    Object.assign(thomas.travel, { think: hold(t, [2, 3.4], .7), lean: .45 * hold(t, S.press, .7), heart: hold(t, [6.8, 8.2], .7), wave: hold(t, [10, 11.8], .7) });
    Object.assign(jehl.travel, { point: hold(t, [3.6, 4.8], .7), clap: hold(t, [6.8, 9], .7), cheer: hold(t, [10.4, 11.8], .7) });
    Object.assign(ford.travel, { think: hold(t, [4, 5.2], .7), clap: hold(t, [7, 11], .7) });
    glim.bright = hold(t, [6, 11.4], .7);
    if (passed(S.show[0])) sound('chime');
    if (passed(S.press[1] - .3)) sound('tik');
    if (passed(S.light[0])) { sound('lamp'); sparkle(20); }
    if (passed(S.all[0])) sound('glow');
    if (passed(S.all[0] + 1.6)) sound('gasp');
    if (passed(S.boy[0] + .4)) sound('chime');
    if (passed(11.2)) sound('giggle');
  }
  /** Thomas lights it once more. */
  function playing(n) {
    const off = hold(n, [.4, 1.3], .3);
    bulb.level = 1 - off; festival.lit = n < 2 ? 1 - smooth(span(n, [.3, .9])) : span(n, [2, 4]);
    Object.assign(thomas.travel, { lean: .35 * hold(n, [.6, 1.8], .6), cheer: hold(n, [3, 4.2], .7) });
    jehl.travel.clap = hold(n, [2.6, 4.2], .7); ford.travel.wave = hold(n, [2.8, 4.2], .7); glim.bright = hold(n, [2, 4], .6);
    if (again.passed(.4)) sound('tik');
    if (again.passed(1.6)) { sound('lamp'); sparkle(16); }
    if (again.passed(2.4)) sound('chime');
    if (again.passed(3.6)) sound('giggle');
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = storyTime;
    if (watchFilm.playing) opening(t);
    else { const n = again.update(step); if (again.active) playing(n); }
    passed = () => false;
    for (const thing of [...family, bulb, memories, festival, glim, room, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [ again, story, ...family, bulb, memories, festival, glim, room]) thing.reset();
    sparkles.clear(); calm(); update(0);
  }
  function reset() { watchFilm.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return Object.assign(template.complete({ update, reset, music: MUSIC.jubilee, tapTargets: [
    { ...targetOf(thomas), cinematic: story.cinematic, onTap: story.onTap },
    ...[jehl, ford, bulb, memories, festival, glim, ...room.targets].map(targetOf),
  ].map(toTapTarget) }), { watch: watchFilm });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
