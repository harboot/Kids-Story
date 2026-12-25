import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { isaacPose } from './camera.js';
import { ROOM, STOOL_TOP, createCottage, createLamb, createWinterNight, modelMug, roomGround } from './cottage.js';
import { createCradle } from './isaac.js';
import { metadata } from './metadata.js';
import { createMiller } from './miller.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { lambert, lerp } from './props.js';

// Scene 1, "The Tiny Baby": Christmas night 1642. Snow at the window, a fire, a lamb by the
// hearth. Baby Isaac wakes in his cradle, a neighbour brings a quart mug, and a picture
// shows how small he is: he could fit inside it. Every other tap on him shows that again.
export const BABY_LAYOUT = Object.freeze({
  cradle: Object.freeze({ x: 0, z: .4, yaw: 0 }), hannah: Object.freeze({ x: -2.05, z: -.35, yaw: 1.05 }),
  nurse: Object.freeze({ x: 2.3, z: -.35, yaw: -.75 }), miller: Object.freeze({ x: 1.95, z: 1.95, yaw: -.75 }),
  dream: Object.freeze([0, 2.35, .3]),
});
const L = BABY_LAYOUT;
export const BABY_STEPS = Object.freeze({ wake: [4.6, 11.4], wave: [5.2, 7.4], lean: [4.8, 8], walk: [5.6, 8.2], place: 8.8, dream: [9.4, 12.2], yawn: [12, 13], settle: 13.6 });
const S = BABY_STEPS;
export const babyGround = (x, z) => Math.max(roomGround(x, z), Math.hypot(x - L.hannah.x, z - L.hannah.z) < .7 ? 1.9 : Math.hypot(x - L.nurse.x, z - L.nurse.z) < .6 ? 2.2 : 0);
// An interior: the camera turns only round its open front.
export const BABY_POSE = isaacPose([L.cradle.x, 1, L.cradle.z], { orbitGround: babyGround, turnLimit: .8 });
export const BABY_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [2.2, 2.7, -3.6], angle: -.12, distance: 4.6, height: .2 }, // snow at the window
    { t: 2.2, look: [-1.9, 1.1, -2.6], angle: .28, distance: 4.4, height: 1.2 }, // the fire and the lamb
    { t: 5, look: [-.35, 1, .4], angle: .08, distance: 2.9, height: 1.4 }, // somebody is awake
    { t: 7.2, look: [.8, 1.2, .1], angle: -.2, distance: 4.2, height: 1.2 }, // here comes a mug
    { t: 9.6, look: [0, 1.75, .35], angle: .04, distance: 4.6, height: .7 }, // as small as that
    { t: 12, look: [0, 1.7, .35], angle: .12, distance: 4.5, height: .8 },
  ],
});
export const MUG_STORY = Object.freeze({ end: 6, dream: [.3, 4.8] });
export const MUG_CINEMATIC = Object.freeze({ duration: 6.2, fromPose: true, absolute: true,
  keys: [{ t: 1.2, look: [0, 1.75, .35], angle: -.14, distance: 4.5, height: .7 }, { t: 4.6, look: [0, 1.8, .35], angle: .14, distance: 4.3, height: .8 }] });

/** The picture of how small he is: a big mug in the air with a tiny baby peeping out. */
function createDream(THREE, scene, kit, at) {
  const { mesh, round, matte } = kit, dream = addGroup(THREE, scene, 'Dream mug', ...at), pot = addGroup(THREE, dream, 'Dream pot', 0, -.55, 0);
  dream.visible = false;
  modelMug(THREE, pot, kit); pot.scale.setScalar(1.6);
  const peep = addGroup(THREE, dream, 'Peeping baby', 0, .42, 0), skin = lambert(THREE, 0xf6c7a8), linen = matte(0xfdf6e8), black = matte(0x33242a);
  mesh(round, skin, 0, .16, 0, .27, .26, .25, peep); mesh(round, linen, 0, .27, -.05, .29, .2, .25, peep);
  for (const s of [-1, 1]) { mesh(round, black, s * .09, .18, .235, .032, .045, .02, peep); mesh(round, matte(0xf19a94), s * .16, .08, .2, .055, .038, .025, peep); mesh(round, skin, s * .31, -.02, .2, .075, .075, .065, peep); }
  mesh(round, matte(0xc86a6a), 0, .06, .24, .055, .028, .016, peep);
  let phase = 0;
  return {
    object: dream,
    show(amount, dt) {
      phase += dt * 3;
      dream.visible = amount > .001;
      const k = Math.max(.001, smooth(amount));
      dream.scale.setScalar(k); dream.position.y = at[1] + .08 * Math.sin(phase * .6) - .9 * (1 - k);
      dream.rotation.z = .08 * Math.sin(phase * .5); peep.position.y = .34 + .14 * smooth(amount) + .03 * Math.sin(phase);
    },
    reset() { phase = 0; dream.visible = false; },
  };
}

export function createTinyBabyScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'tiny-baby'), ...BABY_POSE, renderScene: scene, intro: BABY_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x2a3566, fog: [40, 110], fogColor: 0x4a5a90, hemisphere: [0xfff0dc, 0x8a6a5a, 2.1], sun: { color: 0xffd8a8, intensity: 1.5, position: [-3, 7, 9] } });
  const sound = createStorySound(audio), night = createWinterNight(THREE, scene, kit), room = createCottage(THREE, scene, kit, { sound });
  const cradle = createCradle(THREE, scene, kit, { ...L.cradle, sound });
  const hannah = createPerson(THREE, scene, kit, 'hannah', { ...L.hannah, sitting: true, sound }), nurse = createPerson(THREE, scene, kit, 'nurse', { ...L.nurse, sound });
  const lamb = createLamb(THREE, scene, kit, { x: ROOM.lamb[0], z: ROOM.lamb[1], yaw: .35, sound }), miller = createMiller(THREE, scene, kit, { ...L.miller, sound });
  // Mother's chair.
  const chair = addGroup(THREE, scene, 'Chair', L.hannah.x, 0, L.hannah.z, L.hannah.yaw), oak = kit.matte(0x7a4c2c);
  kit.mesh(kit.box, oak, 0, .47, -.1, .9, .1, .7, chair); kit.mesh(kit.box, oak, 0, 1.05, -.44, .9, 1.1, .09, chair);
  for (const x of [-.38, .38]) for (const z of [-.38, .18]) kit.mesh(kit.box, oak, x, .22, z, .09, .44, .09, chair);
  // The mug in the neighbour's hands until it is set down.
  const carried = addGroup(THREE, nurse.object, 'Carried mug', 0, .98, .34); modelMug(THREE, carried, kit); carried.scale.setScalar(.85);
  const dream = createDream(THREE, scene, kit, L.dream), sparkles = createSparkles(THREE, scene, { count: 60 });
  const path = createPathMover([[2.6, 0, -2.8], [2.9, 0, -1.1], [2.35, 0, .25]]), back = createPathMover([[2.35, 0, .25], [L.nurse.x, 0, L.nurse.z]]);
  const point = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 12) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: 1.1, tint });

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !hannah.busy && !nurse.busy || reducedMotion(), onSettle: calm });
  const mugStory = createActionClock(MUG_STORY.end, { onEnd: calm });
  const story = createStoryTap({ plan: MUG_CINEMATIC, ready: () => clock.settled && !mugStory.active, playing: () => mugStory.active,
    start: () => mugStory.start(), react: () => cradle.onTap() });
  let heading = 0;

  function calm() {
    for (const who of [hannah, nurse]) resetTravel(who.travel);
    cradle.open = cradle.wave = cradle.yawn = cradle.rock = 0; miller.cheer = 0;
    if (clock.settled) { carried.visible = false; room.mug.shown = true; dream.show(0, 0); }
  }

  function opening(t, dt) {
    Object.assign(cradle, { open: hold(t, S.wake, .5), wave: hold(t, S.wave, .7), yawn: hold(t, S.yawn, .5), rock: hold(t, [8, 9.6], .7) });
    miller.cheer = hold(t, [S.dream[0], 12], .7);
    Object.assign(hannah.travel, { weight: 1, ...L.hannah, lean: hold(t, S.lean, .8), reach: hold(t, [8, 9.6], .7), heart: hold(t, [10, 12.4], .7) });
    const walking = t < S.place + .4, way = walking ? path.progress(smooth(span(t, S.walk))) : back.progress(smooth(span(t, [S.place + .4, S.place + 1.4])));
    const want = t < S.walk[1] - .4 ? way.yaw : L.nurse.yaw;
    heading = t < .05 ? way.yaw : turnToward(heading, want, dt, 3);
    Object.assign(nurse.travel, { weight: 1, x: way.position[0], z: way.position[2], yaw: heading,
      walk: Math.max(hold(t, [S.walk[0], S.walk[1] - .3], .3), hold(t, [S.place + .4, S.place + 1.1], .3)),
      carry: 1 - smooth((t - S.place) / .6), lean: hold(t, [S.walk[1] - .2, S.place + .2], .5), clap: hold(t, [10.6, 12], .7) });
    carried.visible = t < S.place; room.mug.shown = t >= S.place;
    dream.show(hold(t, S.dream, .9), dt);
    if (clock.passed(.1)) sound('night');
    if (clock.passed(.6)) sound('snow');
    if (clock.passed(2.4)) sound('fire');
    if (clock.passed(S.wake[0])) sound('baby');
    if (clock.passed(S.walk[0])) sound('steps');
    if (clock.passed(S.place)) { sound('mug'); sparkle(ROOM.stool[0], STOOL_TOP + .7, ROOM.stool[1], 0xffe07a, 8); }
    if (clock.passed(S.dream[0])) { sound('dream'); sparkle(...L.dream, 0xffe08a, 16); }
    if (clock.passed(S.yawn[0])) sound('baby');
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step);
    else {
      const n = mugStory.update(step);
      if (mugStory.active) {
        dream.show(hold(n, MUG_STORY.dream, .9), step);
        cradle.open = 1; cradle.wave = hold(n, [1, 4], .7); miller.cheer = hold(n, [.6, 4.6], .7);
        hannah.travel.heart = hold(n, [1.2, 4.6], .7); nurse.travel.clap = hold(n, [1.6, 3.8], .7);
        if (mugStory.passed(.3)) { sound('dream'); sparkle(...L.dream, 0xffe08a, 16); }
        if (mugStory.passed(2.2)) sound('giggle');
        if (mugStory.passed(MUG_STORY.dream[1])) sparkle(...L.dream, 0xd8e8ff, 10);
      }
    }
    for (const thing of [cradle, hannah, nurse, lamb, miller, room, night, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, mugStory, story, cradle, hannah, nurse, lamb, miller, room, night, dream]) thing.reset();
    sparkles.clear(); heading = 0; calm(); carried.visible = true; room.mug.shown = false; update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC['tiny-baby'], tapTargets: [
    { ...targetOf(cradle), cinematic: story.cinematic, onTap: story.onTap },
    ...[hannah, nurse, lamb, miller, ...room.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
