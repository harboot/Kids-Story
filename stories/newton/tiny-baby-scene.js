import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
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
import { lambert, lerp, createKit } from './props.js';

// Scene 1, "The Tiny Baby": Christmas night 1642. Snow at the window, a fire, a lamb by the
// hearth. Baby Isaac wakes in his cradle, a neighbour brings a quart mug, and he fades
// from his cradle into that mug on the stool: that is how small he is. Every other tap on him shows that again.
export const BABY_LAYOUT = Object.freeze({
  cradle: Object.freeze({ x: 0, z: .4, yaw: 0 }), hannah: Object.freeze({ x: -2.05, z: -.35, yaw: 1.05 }),
  nurse: Object.freeze({ x: 2.3, z: -.35, yaw: -.75 }), miller: Object.freeze({ x: 1.95, z: 1.95, yaw: -.75 }),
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
    { t: 9.6, look: [.75, 1.15, .65], angle: .04, distance: 4, height: 1.3 }, // as small as that
    { t: 12, look: [.8, 1.15, .65], angle: .12, distance: 3.9, height: 1.35 },
  ],
});
export const MUG_STORY = Object.freeze({ end: 6, dream: [.3, 4.8] });
export const MUG_CINEMATIC = Object.freeze({ duration: 6.2, fromPose: true, absolute: true,
  keys: [{ t: 1.2, look: [.75, 1.15, .65], angle: -.1, distance: 3.9, height: 1.3 }, { t: 4.6, look: [.8, 1.15, .65], angle: .14, distance: 3.8, height: 1.35 }] });

/** The baby's face peeping out of the big mug on the stool; `show(0..1)` fades him in. */
function createPeep(THREE, mug, kit) {
  const { mesh, round } = kit, peep = addGroup(THREE, mug, 'Peeping baby', 0, .5, 0);
  const tone = color => lambert(THREE, color, { transparent: true });
  const skin = tone(0xf6c7a8), linen = tone(0xfdf6e8), black = tone(0x33242a), blush = tone(0xf19a94), lip = tone(0xc86a6a);
  mesh(round, linen, 0, -.06, 0, .23, .16, .23, peep);
  mesh(round, skin, 0, .14, .02, .21, .2, .19, peep); mesh(round, linen, 0, .23, -.03, .23, .16, .19, peep);
  for (const s of [-1, 1]) { mesh(round, black, s * .07, .16, .205, .025, .035, .016, peep); mesh(round, blush, s * .125, .08, .17, .042, .03, .02, peep); mesh(round, skin, s * .17, .04, .2, .06, .055, .05, peep); }
  mesh(round, lip, 0, .065, .21, .042, .022, .012, peep);
  const materials = [skin, linen, black, blush, lip];
  return {
    object: peep,
    show(amount) {
      peep.visible = amount > .001;
      for (const material of materials) material.opacity = amount;
      peep.position.y = .42 + .14 * amount;
    },
  };
}

export function createTinyBabyScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'tiny-baby'), ...BABY_POSE, renderScene: scene, intro: BABY_INTRO });
  const kit = createKit(THREE, scene);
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
  const peep = createPeep(THREE, scene.getObjectByName('Quart mug'), kit), sparkles = createSparkles(THREE, scene, { count: 60 });
  const path = createPathMover([[2.6, 0, -2.8], [2.9, 0, -1.1], [2.35, 0, .25]]), back = createPathMover([[2.35, 0, .25], [L.nurse.x, 0, L.nurse.z]]);
  const point = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 12) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: 1.1, tint });

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !hannah.busy && !nurse.busy || reducedMotion(), onSettle: calm });
  const mugStory = createActionClock(MUG_STORY.end, { onEnd: calm });
  const story = createStoryTap({ plan: MUG_CINEMATIC, ready: () => clock.settled && !mugStory.active, playing: () => mugStory.active,
    start: () => mugStory.start(), react: () => cradle.onTap() });
  let heading = 0;

  /** 0: he lies in his cradle. 1: he peeps out of the mug. One fades away as the other appears. */
  const inMug = amount => {
    cradle.fade(1 - smooth(Math.min(1, amount / .6)));
    peep.show(smooth(Math.max(0, (amount - .4) / .6)));
  };
  const glitter = (tint, amount) => { sparkle(ROOM.stool[0], STOOL_TOP + .85, ROOM.stool[1], tint, amount); sparkle(L.cradle.x - .3, 1.1, L.cradle.z, tint, amount); };
  function calm() {
    for (const who of [hannah, nurse]) resetTravel(who.travel);
    cradle.open = cradle.wave = cradle.yawn = cradle.rock = 0; miller.cheer = 0;
    if (clock.settled) { carried.visible = false; room.mug.shown = true; }
    if (clock.settled && peep.object.visible) inMug(0);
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
    inMug(hold(t, S.dream, .9));
    if (clock.passed(.1)) sound('night');
    if (clock.passed(.6)) sound('snow');
    if (clock.passed(2.4)) sound('fire');
    if (clock.passed(S.wake[0])) sound('baby');
    if (clock.passed(S.walk[0])) sound('steps');
    if (clock.passed(S.place)) { sound('mug'); sparkle(ROOM.stool[0], STOOL_TOP + .7, ROOM.stool[1], 0xffe07a, 8); }
    if (clock.passed(S.dream[0])) { sound('dream'); glitter(0xffe08a, 12); }
    if (clock.passed(S.yawn[0])) sound('baby');
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step);
    else {
      const n = mugStory.update(step);
      if (mugStory.active) {
        inMug(hold(n, MUG_STORY.dream, .9));
        cradle.open = 1; cradle.wave = hold(n, [1, 4], .7); miller.cheer = hold(n, [.6, 4.6], .7);
        hannah.travel.heart = hold(n, [1.2, 4.6], .7); nurse.travel.clap = hold(n, [1.6, 3.8], .7);
        if (mugStory.passed(.3)) { sound('dream'); glitter(0xffe08a, 12); }
        if (mugStory.passed(2.2)) sound('giggle');
        if (mugStory.passed(MUG_STORY.dream[1])) glitter(0xd8e8ff, 8);
      }
    }
    for (const thing of [cradle, hannah, nurse, lamb, miller, room, night, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, mugStory, story, cradle, hannah, nurse, lamb, miller, room, night]) thing.reset();
    sparkles.clear(); heading = 0; calm(); carried.visible = true; room.mug.shown = false; inMug(0); update(0);
  }
  mergeRigidParts(THREE, scene);
  reset();
  return template.complete({ update, reset, music: MUSIC['tiny-baby'], tapTargets: [
    { ...targetOf(cradle), cinematic: story.cinematic, onTap: story.onTap },
    ...[hannah, nurse, lamb, miller, ...room.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
