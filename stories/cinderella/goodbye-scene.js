import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createCat, createMice } from './animals.js';
import { ATTIC, atticGround, createAttic } from './attic.js';
import { createStorySound } from './audio.js';
import { cinderellaPose } from './camera.js';
import { createCoach } from './coach.js';
import { mount } from './horse.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { arc, lerp } from './props.js';
import { addSky } from './sky.js';
import { createShadowPlay, createStarSlipper } from './wishes.js';

// Scene 3, "Left Behind": from the window of her room under the roof Cinderella sees the
// coach in front of the house, ready to leave for the ball (it does not drive off here). She
// waves, walks back into the room with her head down, and the mice bring her a ribbon. Then
// the first star shines over the palace. Every tap on her is the next of three wonders:
// shadows on the wall, a slipper of stars, and mice that jump on her bed.
export const GOODBYE_LAYOUT = Object.freeze({ cinderella: Object.freeze({ x: 0, z: -1.9, yaw: .12 }), lookout: Object.freeze([-.35, -3.25]), cat: Object.freeze({ x: -2.7, z: -.9, yaw: .22 }), star: Object.freeze([4.5, 21, -72]) });
const L = GOODBYE_LAYOUT;
export const GOODBYE_STEPS = Object.freeze({ call: [2, 4.8], wave: [2.9, 4.8], walk: [5.3, 6.7], droop: [5, 8.4], scurry: 6.6, kneel: [8, 11.2], give: [9.1, 9.9], star: 11.2, gaze: [11.5, 13.2], settle: 13.8 });
const S = GOODBYE_STEPS;
export const goodbyeGround = (x, z) => (Math.hypot(x - L.cat.x, z - L.cat.z) < 1 ? .8 : atticGround(x, z));
// An interior: the camera turns only round its open front.
export const GOODBYE_POSE = cinderellaPose([L.cinderella.x, L.cinderella.z], { orbitGround: goodbyeGround, turnLimit: .8 });
export const GOODBYE_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [2.6, -1.6, -16.5], angle: -.08, distance: 14.6, height: 4.3 }, // the coach is ready
    { t: 2.3, look: [2.2, -1.5, -16.5], angle: -.05, distance: 14.6, height: 4.4 },
    { t: 4, look: [.3, 1.2, -4.6], angle: .3, distance: 4.4, height: 1.6 }, // she waves
    { t: 5.6, look: [-.2, 1.4, -2.8], angle: .3, distance: 4.2, height: .9 },
    { t: 7.4, look: [0, 1.3, -1.9], angle: .1, distance: 3.6, height: .8 }, // left behind
    { t: 9.4, look: [.4, .8, -1.5], angle: .25, distance: 3.2, height: .9 }, // a ribbon from the mice
    { t: 10.8, look: [.35, 1, -1.6], angle: .2, distance: 3.4, height: .9 },
    { t: 12.3, look: [.6, 2, -3], angle: -.05, distance: 4.8, height: .5 }, // the first star
  ],
});
/** Her wonders, in the order the taps play them. */
export const WONDERS = Object.freeze({ order: Object.freeze(['shadows', 'star', 'bounce']),
  shadows: Object.freeze({ end: 9, glow: [.2, 7.9], bird: [.9, 3.9], rabbit: [4.4, 7.4], reach: [.7, 7.2] }),
  star: Object.freeze({ end: 9.4, out: [.2, 2.6], draw: [3.2, 4.8], gone: [7.4, 8.9], gaze: [.4, 7.6] }),
  bounce: Object.freeze({ end: 9, climb: .2, jump: [2.6, 6.6], down: 6.8, clap: [2.8, 6.2] }),
});
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const WONDER_CINEMATICS = Object.freeze({
  shadows: view(9.2, { t: 1.6, look: [-2, 2, -3], angle: .35, distance: 5.6, height: .7 }, { t: 5, look: [-2.2, 2.1, -3], angle: .25, distance: 5.6, height: .5 }, { t: 7.6, look: [-1, 1.7, -2.4], angle: .25, distance: 5, height: .8 }),
  star: view(9.6, { t: 1.6, look: [.2, 1.8, -2.2], angle: .1, distance: 4.8, height: .8 }, { t: 5, look: [0, 2.6, -2.2], angle: -.1, distance: 6, height: .1 }, { t: 7.8, look: [0, 2.4, -2.2], angle: .1, distance: 5.6, height: .3 }),
  bounce: view(9.2, { t: 1.8, look: [-2.4, 1.2, -2], angle: .35, distance: 5.2, height: 1.2 }, { t: 5, look: [-2.5, 1.3, -2], angle: .2, distance: 5, height: 1.1 }, { t: 7.6, look: [-1, 1.2, -1.9], angle: .2, distance: 4.8, height: 1.2 }),
});

export function createGoodbyeScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'goodbye'), ...GOODBYE_POSE, renderScene: scene, intro: GOODBYE_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xf6c89a, fog: [45, 130], fogColor: 0xf8d8b0, hemisphere: [0xffe8d0, 0xa8805c, 2.1], sun: { color: 0xffcf90, intensity: 1.8, position: [-6, 9, 9] } });
  const sky = addSky(THREE, scene, { top: 0x5a7ac4, mid: 0xf4a884, horizon: 0xffe0a4, sun: { direction: [-.2, .1, -.95], color: 0xffeeb4, size: 5 }, cloud: 0xffe0cc, shade: 0x8a6a78 });
  const sound = createStorySound(audio), attic = createAttic(THREE, scene, kit, { sound }), coach = createCoach(THREE, scene, kit, { x: ATTIC.coach[0], y: ATTIC.outside, z: ATTIC.coach[1], yaw: Math.PI / 2, sound });
  const heroine = createPerson(THREE, scene, kit, 'cinderella', { ...L.cinderella, sound });
  const riders = [['prunella', 'left'], ['marigold', 'right'], ['stepmother', 'front'], ['coachman', 'box']].map(([who, seat]) => { const one = createPerson(THREE, scene, kit, who, { sound }); mount(THREE, coach.seats[seat], one, seat === 'front' ? Math.PI : 0); return one; }), [prunella, marigold, stepmother, coachman] = riders;
  const mice = createMice(THREE, scene, kit, { sound }), cat = createCat(THREE, scene, kit, { ...L.cat, sound }), shadows = createShadowPlay(THREE, scene, [-4.1, 3.05, ATTIC.back + .04]), stars = createStarSlipper(THREE, scene, [2, 3.2, -4.8], [L.cinderella.x, L.cinderella.z], [0, 4.25, -2.6]), sparkles = createSparkles(THREE, scene, { count: 60 });
  // The first star over the palace, and the ribbon the mice give her: it stays on her wrist.
  const star = addGroup(THREE, scene, 'First star', ...L.star), glow = new THREE.MeshBasicMaterial({ color: 0xfffbe0, fog: false }); for (const turn of [0, Math.PI / 4]) { for (const quarter of [0, Math.PI / 2]) { const ray = new THREE.Mesh(new THREE.OctahedronGeometry(1, 0), glow); ray.scale.set(turn ? .16 : .24, turn ? .8 : 1.7, .1); ray.rotation.z = turn + quarter; star.add(ray); } }
  const ribbon = addGroup(THREE, scene, 'Ribbon'), rose = kit.matte(0xf07aa0), deep = kit.matte(0xd85a88); for (const s of [-1, 1]) { kit.mesh(kit.round, rose, s * .1, .02, 0, .1, .06, .045, ribbon).rotation.z = s * .35; kit.mesh(kit.box, deep, s * .06, -.09, 0, .045, .17, .02, ribbon).rotation.z = s * .35; } kit.mesh(kit.round, deep, 0, 0, .01, .04, .04, .045, ribbon);

  const home = L.cinderella, [hx, hz] = ATTIC.hole, [bx, bz] = ATTIC.bed;
  const inHole = i => ({ x: hx + .05 * (i - 2.5), z: hz - .15 - .15 * i, yaw: 0 });
  const atFeet = i => { const a = .15 + i * .3, r = 1.12 + .16 * (i % 2); return { x: home.x + Math.sin(a) * r, z: home.z + Math.cos(a) * r, yaw: a + Math.PI }; };
  const onBed = n => i => ({ x: bx - .4 + .8 * (i % 2), y: .82 + (n < WONDERS.bounce.jump[0] || n > WONDERS.bounce.jump[1] ? 0 : .5 * Math.sin((n - WONDERS.bounce.jump[0]) * 3 - (i % 3) * .9) ** 2), z: bz - .5 + .6 * Math.floor(i / 2), yaw: 1.2 });
  const point = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, options) => sparkles.emit(Object.assign(point, { x, y, z }), options), wrist = new THREE.Vector3(), mouth = new THREE.Vector3();

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !heroine.busy || reducedMotion(), onSettle() { resetTravel(heroine.travel); rest(); if (!mice.arrived) mice.place(); } });
  const longest = Math.max(...WONDERS.order.map(name => WONDERS[name].end)), wonder = createActionClock(longest, { onEnd() { resetTravel(heroine.travel); rest(); } });
  let next = 0, now = WONDERS.order[0], heading = 0, time = 0;
  const ready = () => clock.settled && !wonder.active && !heroine.busy;
  const story = {
    cinematic: () => (ready() ? WONDER_CINEMATICS[WONDERS.order[next]] : null),
    onTap() {
      if (!ready()) { sound('hello'); return; } // she is in the middle of something: a friendly answer
      now = WONDERS.order[next]; next = (next + 1) % WONDERS.order.length; heading = home.yaw; wonder.start();
    },
  };

  function rest() {
    for (const one of riders) { resetTravel(one.travel); one.travel.ride = 1; } prunella.travel.fan = .8;
    mice.eat = mice.dance = mice.cheer = 0; mice.speed = 3.4; mice.go(atFeet); cat.awake = 0; coach.eager = .3; attic.lamp.glow = attic.bed.press = 0; shadows.show(0, 0); stars.show(0, 0, 1, 0);
  }

  function opening(t, dt) {
    const T = heroine.travel, k = smooth(span(t, S.walk)), away = Math.PI + .25, want = t < S.walk[0] - .3 ? away - .5 * hold(t, S.wave, .5) : t < S.kneel[0] ? .3 : t < S.star ? .5 : 2.2 * hold(t, S.gaze, .2) + home.yaw;
    heading = t < .05 ? away : turnToward(heading, want, dt, 2.8);
    Object.assign(T, { weight: 1, x: lerp(L.lookout[0], home.x, k), z: lerp(L.lookout[1], home.z, k), yaw: heading, walk: hold(t, [S.walk[0], S.walk[1] - .3], .3), wave: hold(t, S.wave, .8), droop: Math.max(.35 * hold(t, [-1, 2.4], .6), hold(t, S.droop, .7)), kneel: hold(t, S.kneel, .8), offer: hold(t, [S.kneel[0] + .4, S.kneel[1] - .5], .7), gaze: .6 * hold(t, S.gaze, .6) });
    // Down in the coach they wave their fans and shout goodbye.
    coach.eager = hold(t, [-1, 6], .5); prunella.travel.wave = hold(t, S.call, .8); marigold.travel.wave = hold(t, [S.call[0] + .4, S.call[1]], .8); marigold.travel.laugh = hold(t, [.5, 2], .6); stepmother.travel.fan = hold(t, [.3, 5], .7); coachman.travel.wave = hold(t, [.5, 2], .7);
    if (t >= S.scurry) mice.go(atFeet); mice.cheer = hold(t, [S.give[0] - .6, 12.6], .4); cat.awake = hold(t, [5.4, 12], .5);
    if (clock.passed(.05)) sound('coach');
    if (clock.passed(1)) sound('snort');
    if (clock.passed(S.call[0] + .2)) sound('goodbye');
    if (clock.passed(S.wave[0] + .4)) sound('hello');
    if (clock.passed(S.walk[0])) { sound('steps'); }
    if (clock.passed(S.walk[1])) sound('sigh');
    if (clock.passed(S.scurry + .1)) sound('scurry');
    if (clock.passed(S.give[0] - .4)) sound('squeak');
    if (clock.passed(S.give[1])) { sound('kind'); sparkle(home.x + .3, 1, home.z + .8, { amount: 16, spread: .5, tint: 0xf8b4c8 }); }
    if (clock.passed(S.star)) sound('star');
  }

  function work(n, dt) {
    const T = heroine.travel, W = WONDERS[now]; let want = home.yaw;
    if (n >= W.end) { wonder.stop(); return; }
    if (now === 'shadows') { // her hand in the lantern light: a bird, then a rabbit
      want = n < 7.4 ? -1.9 : home.yaw; attic.lamp.glow = hold(n, W.glow, .8); T.reach = .75 * hold(n, W.reach, .7); shadows.show(hold(n, W.bird, .5), hold(n, W.rabbit, .5)); mice.cheer = hold(n, [1.4, 7], .5); cat.awake = hold(n, [1, 7.6], .5);
      if (wonder.passed(W.glow[0])) sound('lantern');
      if (wonder.passed(W.bird[0])) sound('flutter');
      if (wonder.passed(W.rabbit[0])) sound('tower');
    } else if (now === 'star') { // she makes a wish, and stars come in at the window
      T.gaze = hold(n, W.gaze, .7); T.plead = hold(n, [.6, 3], .6); T.gasp = hold(n, [3.8, 6], .7); stars.show(span(n, W.out), span(n, W.draw), span(n, W.gone), n); mice.cheer = hold(n, [1.6, 7.4], .5); cat.awake = hold(n, [1, 8], .5);
      if (wonder.passed(W.out[0])) sound('star');
      if (wonder.passed(W.draw[0])) sound('dream');
      if (wonder.passed(W.gone[0])) sound('sigh');
    } else { // the mice jump on her bed until she laughs
      want = n < 7.2 ? -1.35 : home.yaw; T.laugh = hold(n, W.clap, .7); mice.speed = 3.6; if (n > W.climb && n < W.down) mice.go(onBed(n)); else mice.go(atFeet); cat.awake = hold(n, [1, 8], .5);
      attic.bed.press = hold(n, W.jump, .4) * Math.cos((n - W.jump[0]) * 3) ** 2;
      if (wonder.passed(W.climb) || wonder.passed(W.down)) sound('scurry');
      for (const at of [2.8, 4, 5.2]) if (wonder.passed(at)) sound('bed');
      if (wonder.passed(3.4)) { sound('hooray'); sparkle(bx, 1.8, bz, { amount: 16, spread: .9, tint: 0xffe08a }); }
    }
    heading = turnToward(heading, want, dt, 2.6); Object.assign(T, { weight: 1, x: home.x, z: home.z, yaw: heading });
  }

  /** The ribbon rides on the first mouse, hops up, and stays on her left wrist; the star comes out. */
  function follow(t) {
    const joint = heroine.joint('leftWrist'), { mouse } = mice.crew[1], k = clock.settled ? 1 : span(t, S.give), soft = smooth(k); joint.updateWorldMatrix(true, false); joint.localToWorld(wrist.set(0, .03, .05)); mouse.updateWorldMatrix(true, false); mouse.localToWorld(mouth.set(0, .3, .32));
    ribbon.visible = clock.settled || t > S.scurry; ribbon.position.lerpVectors(mouth, wrist, soft); ribbon.position.y += arc(soft, .5); ribbon.rotation.y = lerp(mouse.rotation.y, heroine.object.rotation.y, soft);
    const shine = clock.settled ? 1 : smooth((t - S.star) / .8); star.visible = shine > 0; star.scale.setScalar(Math.max(.01, shine * (1 + .12 * Math.sin(time * 2.4)))); star.rotation.z = .08 * Math.sin(time * .9);
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step); time += step;
    if (!clock.settled) opening(t, step);
    else { const n = wonder.update(step); if (wonder.active) work(n, step); }
    for (const thing of [heroine, coach, ...riders, mice, cat, attic, shadows, sky, sparkles]) thing.update(step);
    follow(t);
  }
  function reset() {
    for (const thing of [clock, wonder, heroine, coach, ...riders, cat, attic, shadows, sky]) thing.reset();
    sparkles.clear(); next = heading = time = 0; now = WONDERS.order[0]; rest(); mice.go(inHole); mice.reset(); update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.goodbye, tapTargets: [
    { ...targetOf(heroine), cinematic: story.cinematic, onTap: story.onTap },
    ...[...riders, coach, coach.horses, mice, cat, ...attic.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
