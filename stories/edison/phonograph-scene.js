import { createPhonographFilm } from './phonograph-watch.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { FAR } from '../../core/outside.js';
import { createStorySound } from './audio.js';
import { thomasPose } from './camera.js';
import { createGlim } from './glim.js';
import { createLab, createLathe, labGround } from './lab.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { TABLE_TOP, createLamb, createPhonograph } from './phonograph.js';
import { createKit } from './props.js';

// Scene 6, "The Talking Machine": a snowy morning at Menlo Park, December 1877. Thomas turns
// the handle and speaks the rhyme; he turns it again and the machine gives it back. The team
// can hardly believe it, and a little lamb skips in. Every other tap on Thomas plays it again.
export const PHONOGRAPH_LAYOUT = Object.freeze({
  machine: Object.freeze({ x: 0, z: .3 }),
  thomas: Object.freeze({ x: -1.3, z: .1, yaw: .75 }),
  kruesi: Object.freeze({ x: 1.5, z: -.15, yaw: -.65 }),
  batchelor: Object.freeze({ x: -2.6, z: 1.3, yaw: 1.15 }),
  lamb: Object.freeze({ x: 1.95, z: 1.9, yaw: -.7 }),
  lambStart: Object.freeze({ x: 5, z: 3.2 }),
  glim: Object.freeze([.9, 2.9, -.5]),
});
const L = PHONOGRAPH_LAYOUT;
export const PHONOGRAPH_STEPS = Object.freeze({ record: [2.2, 4.8], wait: 5.2, play: [5.8, 8.6], lamb: [6.6, 9], settle: 12.8 });
const S = PHONOGRAPH_STEPS;
export const phonographGround = (x, z) => Math.max(labGround(x, z), ...[[L.thomas, 2.6], [L.kruesi, 2.4], [L.batchelor, 2.5], [L.machine, 1.8], [L.lamb, 1.2]].map(([who, tall]) => (Math.hypot(x - who.x, z - who.z) < .65 ? tall : 0)));
export const PHONOGRAPH_POSE = thomasPose([-.2, 1.35, .25], { orbitGround: phonographGround, turnLimit: .8 });
export const PHONOGRAPH_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 2.8, -4], angle: -.08, distance: 6.8, height: .1 }, // snow at the windows
    { t: 2.4, look: [-.6, 1.4, .3], angle: -.2, distance: 3.9, height: .9 }, // he speaks into the horn
    { t: 4.8, look: [-.3, 1.35, .4], angle: -.05, distance: 3.8, height: .9 },
    { t: 6.6, look: [.1, 1.7, .5], angle: .14, distance: 4.4, height: .8 }, // it talks back!
    { t: 8.8, look: [1.3, 1, 1.4], angle: .2, distance: 4.4, height: 1.3 }, // a little lamb
    { t: 11, look: [-.3, 1.4, .4], angle: -.04, distance: 5.8, height: 1.3 },
  ],
});
export const AGAIN = Object.freeze({ end: 4.6 });
export const AGAIN_CINEMATIC = Object.freeze({ duration: 5.2, fromPose: true, absolute: true,
  keys: [{ t: 1.5, look: [-.2, 1.5, .5], angle: -.16, distance: 3.8, height: .9 }, { t: 3.4, look: [.4, 1.7, .7], angle: .16, distance: 4.6, height: 1 }] });

export function createPhonographScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'phonograph'), ...PHONOGRAPH_POSE, framing: { far: FAR }, renderScene: scene });
  const kit = createKit(THREE, scene), sound = createStorySound(audio);
  setupSceneLighting(THREE, scene, { sky: 0x9ac4e8, fog: [42, 100], fogColor: 0xe4ecf6, hemisphere: [0xfff6ee, 0x9a8a84, 2.15], sun: { color: 0xfff0dc, intensity: 1.55, position: [3, 8, 9] } });
  const room = createLab(THREE, scene, kit, { sound, day: true }), lathe = createLathe(THREE, scene, kit, { sound });
  const machine = createPhonograph(THREE, scene, kit, { ...L.machine, sound });
  const person = (who, spot) => createPerson(THREE, scene, kit, who, { ...spot, sound });
  const thomas = person('inventor', L.thomas), kruesi = person('kruesi', L.kruesi), batchelor = person('batchelor', L.batchelor), family = [thomas, kruesi, batchelor];
  const lamb = createLamb(THREE, scene, kit, { ...L.lamb, sound });
  const glim = createGlim(THREE, scene, kit, { x: L.glim[0], y: L.glim[1], z: L.glim[2], sound });
  const sparkles = createSparkles(THREE, scene, { count: 50 }), point = { x: 0, y: 0, z: 0 };
  const sparkle = (x, y, z, tint, amount = 10) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: 1, tint });
  const way = createPathMover([[L.lambStart.x, 0, L.lambStart.z], [3.3, 0, 2.5], [L.lamb.x, 0, L.lamb.z]]);

  let storyTime = 0, passed = () => false;
  const film = createPhonographFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const again = createActionClock(AGAIN.end, { onEnd: calm });
  const story = createStoryTap({ plan: AGAIN_CINEMATIC, ready: () => !film.playing && !again.active && !thomas.busy, playing: () => again.active, start: () => again.start(), react: () => thomas.onTap() });
  let heading = -2.2;

  /** Where play starts: the machine quiet, the lamb beside the table. */
  function calm() {
    for (const who of family) resetTravel(who.travel);
    machine.crank = machine.talk = 0; lamb.hop = 0; glim.bright = 0; room.light = .3;
    lamb.object.position.set(L.lamb.x, 0, L.lamb.z); lamb.object.rotation.y = L.lamb.yaw;
  }
  function opening(t, dt) {
    const turning = Math.max(hold(t, S.record, .5), hold(t, S.play, .5));
    Object.assign(thomas.travel, { mix: turning, lean: .55 * hold(t, S.record, .7), think: hold(t, [5, 5.6], .4), cheer: hold(t, [8.6, 9.8], .6), clap: hold(t, [10.4, 11.8], .6) });
    Object.assign(kruesi.travel, { think: hold(t, [1, 4.4], .7), heart: hold(t, [6, 7.4], .6), cheer: hold(t, [8, 9.6], .7), clap: hold(t, [10.2, 11.8], .6) });
    Object.assign(batchelor.travel, { point: hold(t, [6.2, 7.8], .7), clap: hold(t, [8.6, 11.4], .7) });
    machine.crank = turning; machine.talk = hold(t, S.play, .5); glim.bright = hold(t, [6, 8], .5);
    const skip = way.progress(smooth(span(t, S.lamb))), want = t < S.lamb[1] - .5 ? skip.yaw : L.lamb.yaw;
    heading = t < .05 ? skip.yaw : turnToward(heading, want, dt, 3.5);
    lamb.object.position.set(skip.position[0], 0, skip.position[2]); lamb.object.rotation.y = heading; lamb.hop = hold(t, [S.lamb[0], S.lamb[1] + .6], .4);
    if (passed(.2)) sound('chime');
    if (passed(S.record[0])) sound('crank');
    if (passed(S.record[0] + .5)) sound('lamb');
    if (passed(S.play[0])) sound('crank');
    if (passed(S.play[0] + .4)) { sound('playback'); sparkle(L.machine.x, TABLE_TOP + .7, L.machine.z + .9, 0xffe07a, 14); }
    if (passed(S.lamb[0] + 1.6)) sound('baa');
    if (passed(8.8)) sound('gasp');
    if (passed(10.2)) sound('giggle');
  }
  /** Thomas turns the handle again: the machine repeats the rhyme and the lamb skips. */
  function playing(n) {
    const turning = hold(n, [.2, 2.8], .5);
    Object.assign(thomas.travel, { mix: turning, cheer: hold(n, [3.2, 3.9], .5) });
    kruesi.travel.clap = hold(n, [2.4, 3.8], .6); batchelor.travel.heart = hold(n, [1.2, 3.2], .6);
    machine.crank = turning; machine.talk = hold(n, [.5, 2.8], .5); lamb.hop = hold(n, [1.6, 3.6], .5); glim.bright = hold(n, [1.4, 3.2], .6);
    if (again.passed(.2)) sound('crank');
    if (again.passed(.6)) { sound('playback'); sparkle(L.machine.x, TABLE_TOP + .7, L.machine.z + .9, 0xffe07a, 14); }
    if (again.passed(2.6)) sound('baa');
    if (again.passed(3.4)) sound('giggle');
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = storyTime;
    if (film.playing) opening(t, step);
    else { const n = again.update(step); if (again.active) playing(n); }
    passed = () => false;
    for (const thing of [...family, machine, lamb, glim, lathe, room, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [ again, story, ...family, machine, lamb, glim, lathe, room]) thing.reset();
    heading = -2.2; sparkles.clear(); calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return Object.assign(template.complete({ update, reset, music: MUSIC.phonograph, tapTargets: [
    { ...targetOf(thomas), cinematic: story.cinematic, onTap: story.onTap },
    ...[kruesi, batchelor, machine, lamb, lathe, glim, ...room.targets].map(targetOf),
  ].map(toTapTarget) }), { watch: film });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
