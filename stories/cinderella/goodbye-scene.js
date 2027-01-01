import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { closeUpPlan, createCloseUps } from '../../core/close-ups.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { between } from '../../core/story-watch.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createSunShadows } from '../../core/sun-shadows.js';
import { createCat, createMice } from './animals.js';
import { ATTIC, atticGround, createAttic } from './attic.js';
import { createStorySound } from './audio.js';
import { createPart, playCues, withCloseUps } from './blocking.js';
import { cinderellaPose } from './camera.js';
import { createCoach } from './coach.js';
import { mount } from './horse.js';
import { GOODBYE_FILM as F, GOODBYE_STEPS as S, createGoodbyeFilm } from './goodbye-watch.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { arc, lerp } from './props.js';
import { addSky } from './sky.js';
import { createShadowPlay, createStarSlipper } from './wishes.js';

// Scene 3, "Left Behind": from the window of her room under the roof Cinderella sees the
// coach in front of the house, ready to leave for the ball (it does not drive off here). She
// waves and sinks down on her rug with a heavy heart; the mice bring her a ribbon, and she
// makes a wish on the first star over the palace (the film is in goodbye-watch.js). Every tap on her is the next of three wonders:
// shadows on the wall, a slipper of stars, and mice that jump on her bed.
export const GOODBYE_LAYOUT = Object.freeze({ cinderella: Object.freeze({ x: 0, z: -1.9, yaw: .12 }), lookout: Object.freeze([-.35, -3.25]), cat: Object.freeze({ x: -2.7, z: -.9, yaw: .22 }), star: Object.freeze([4.5, 21, -72]) });
const L = GOODBYE_LAYOUT;
export const goodbyeGround = (x, z) => (Math.hypot(x - L.cat.x, z - L.cat.z) < 1 ? .8 : atticGround(x, z));
// An interior: the camera turns only round its open front.
export const GOODBYE_POSE = cinderellaPose([L.cinderella.x, L.cinderella.z], { orbitGround: goodbyeGround, turnLimit: .8 });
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

/** Close-ups of what is small or far away. */
const near = (look, angle, distance, height, more) => closeUpPlan({ look, angle, distance, height, from: GOODBYE_POSE, ...more });
export const GOODBYE_CLOSE_UPS = Object.freeze({
  coach: near([1, -1.1, -16.4], -.08, 13.7, 3.7), horses: near([4.3, -1.2, -16.4], -.25, 14.1, 3.7), bed: near([-4.6, .8, -2], .75, 3.3, 1.4), washstand: near([-2.75, 1, -3.6], .3, 2.7, 1.3), mirror: near([4.9, 1.35, -3], -.6, 3.1, .5),
  sewing: near([5.4, .95, -.6], -1, 3, 1.1), trunk: near([2.5, .6, -3.4], .1, 2.9, 1.2), chair: near([4.5, .8, 1.7], -.75, 3, .9), shelf: near([-6, 1.2, 1.3], 1.15, 3, .8), lantern: near([-1.75, 3.5, -2.8], .25, 3.2, -.3), nest: near([3.3, 4.6, -3.8], -.15, 3.2, -.5), cat: near([-2.7, .5, -.85], .45, 2.5, 1.1), mice: near([.9, .35, -1.2], .5, 2.4, 1.2),
});

export function createGoodbyeScene({ THREE, scene, audio }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'goodbye'), ...GOODBYE_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  scene.userData.renderProfile = 'interior';
  const { sun } = setupSceneLighting(THREE, scene, { sky: 0xf6c89a, fog: [45, 130], fogColor: 0xf8d8b0, hemisphere: [0xffe8d0, 0xa8805c, 2.1], sun: { color: 0xffcf90, intensity: 1.8, position: [-6, 9, 9] } });
  const sky = addSky(THREE, scene, { top: 0x5a7ac4, mid: 0xf4a884, horizon: 0xffe0a4, sun: { direction: [-.2, .1, -.95], color: 0xffeeb4, size: 5 }, cloud: 0xffe0cc, shade: 0x8a6a78 });
  const sound = createStorySound(audio), attic = createAttic(THREE, scene, kit, { sound }), coach = createCoach(THREE, scene, kit, { x: ATTIC.coach[0], y: ATTIC.outside, z: ATTIC.coach[1], yaw: Math.PI / 2, sound });
  const heroine = createPerson(THREE, scene, kit, 'cinderella', { ...L.cinderella, sound });
  const riders = [['prunella', 'left'], ['marigold', 'right'], ['stepmother', 'front'], ['coachman', 'box']].map(([who, seat]) => { const one = createPerson(THREE, scene, kit, who, { sound }); mount(THREE, coach.seats[seat], one, seat === 'front' ? Math.PI : 0); return one; }), [prunella, marigold, stepmother, coachman] = riders;
  const mice = createMice(THREE, scene, kit, { sound }), cat = createCat(THREE, scene, kit, { ...L.cat, sound }), shadows = createShadowPlay(THREE, scene, [-4.1, 3.05, ATTIC.back + .04]), stars = createStarSlipper(THREE, scene, [2, 3.2, -4.8], [L.cinderella.x, L.cinderella.z], [0, 4.25, -2.6]), sparkles = createSparkles(THREE, scene, { count: 60 });
  // The first star over the palace, and the ribbon the mice give her: it stays on her wrist.
  const starWindowHeight = 12.7, lookout = { x: L.lookout[0], z: L.lookout[1] };
  const part = createPart([{ at: 0, x: -1.3, z: -1.1, yaw: .5 }, { at: S.window[0] - .8, yaw: -2.6 }, { at: S.window[0], to: S.window[1], ...lookout, yaw: Math.PI + .25 }, { at: F.heavy, ...lookout, yaw: Math.PI - .5 }, { at: S.walk[0], to: S.walk[1], x: L.cinderella.x, z: L.cinderella.z, yaw: .3 }, { at: F.mice, x: L.cinderella.x, z: L.cinderella.z, yaw: .9 }, { at: F.ribbon, yaw: .45 }, { at: S.look[0], yaw: Math.PI - .35 }]);
  const star = addGroup(THREE, scene, 'First star', ...L.star), glow = new THREE.MeshBasicMaterial({ color: 0xfffbe0, fog: false }); for (const turn of [0, Math.PI / 4]) { for (const quarter of [0, Math.PI / 2]) { const ray = new THREE.Mesh(new THREE.OctahedronGeometry(1, 0), glow); ray.scale.set(turn ? .16 : .24, turn ? .8 : 1.7, .1); ray.rotation.z = turn + quarter; star.add(ray); } }
  const ribbon = addGroup(THREE, scene, 'Ribbon'), rose = kit.matte(0xf07aa0), deep = kit.matte(0xd85a88); for (const s of [-1, 1]) { kit.mesh(kit.round, rose, s * .1, .02, 0, .1, .06, .045, ribbon).rotation.z = s * .35; kit.mesh(kit.box, deep, s * .06, -.09, 0, .045, .17, .02, ribbon).rotation.z = s * .35; } kit.mesh(kit.round, deep, 0, 0, .01, .04, .04, .045, ribbon);

  const home = L.cinderella, [hx, hz] = ATTIC.hole, [bx, bz] = ATTIC.bed;
  const inHole = i => ({ x: hx + .05 * (i - 2.5), z: hz - .15 - .15 * i, yaw: 0 });
  const atFeet = i => { const a = .15 + i * .3, r = 1.12 + .16 * (i % 2); return { x: home.x + Math.sin(a) * r, z: home.z + Math.cos(a) * r, yaw: a + Math.PI }; };
  const onBed = n => i => ({ x: bx - .4 + .8 * (i % 2), y: .82 + (n < WONDERS.bounce.jump[0] || n > WONDERS.bounce.jump[1] ? 0 : .5 * Math.sin((n - WONDERS.bounce.jump[0]) * 3 - (i % 3) * .9) ** 2), z: bz - .5 + .6 * Math.floor(i / 2), yaw: 1.2 });
  const point = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, options) => sparkles.emit(Object.assign(point, { x, y, z }), options), wrist = new THREE.Vector3(), mouth = new THREE.Vector3();

  const longest = Math.max(...WONDERS.order.map(name => WONDERS[name].end)), wonder = createActionClock(longest, { onEnd() { resetTravel(heroine.travel); rest(); } });
  let storyTime = 0, passed = () => false;
  const film = createGoodbyeFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const closeUps = createCloseUps();
  let next = 0, now = WONDERS.order[0], heading = 0, time = 0, sunlight = null;
  const ready = () => !film.playing && !wonder.active && !heroine.busy && !closeUps.active;
  const story = {
    cinematic: () => (ready() ? WONDER_CINEMATICS[WONDERS.order[next]] : null),
    onTap() {
      if (!ready()) { sound('hello'); return; } // she is in the middle of something: a friendly answer
      now = WONDERS.order[next]; next = (next + 1) % WONDERS.order.length; heading = home.yaw; wonder.start(); closeUps.block(WONDER_CINEMATICS[now].duration);
    },
  };

  function rest() {
    for (const one of riders) { resetTravel(one.travel); one.travel.ride = 1; } prunella.travel.fan = .8;
    mice.eat = mice.dance = mice.cheer = 0; mice.speed = 3.4; mice.go(atFeet); cat.awake = 0; coach.eager = .3; attic.lamp.glow = attic.bed.press = 0; shadows.show(0, 0); stars.show(0, 0, 1, 0);
  }

  const CUES = [
    [.05, () => sound('bells')], [S.window[0], () => sound('steps')], [F.coach + .1, () => sound('coach')], [F.coach + 2.2, () => sound('snort')], [F.coach + 4, () => sound('fan')], [S.call[0] + .1, () => sound('goodbye')], [S.call[0] + 2.6, () => sound('goodbye')], [S.call[0] + 4.4, () => sound('titter')],
    [S.wave[0] + .3, () => sound('hello')], [S.wave[0] + 2.6, () => sound('kind')], [F.heavy + 1.2, () => sound('sigh')], [S.walk[0], () => sound('steps')], [S.sink[0] + .6, () => sound('weep')], [S.scurry + .3, () => sound('scurry')], [S.scurry + 2.2, () => sound('scurry')], [F.ribbon + .8, () => sound('squeak')],
    [S.give[1], () => { sound('kind'); sparkle(home.x + .3, 1, home.z + .8, { amount: 16, spread: .5, tint: 0xf8b4c8 }); }], [S.star, () => sound('star')], [S.plead[0], () => sound('plead')], [F.wish + 3.5, () => { sound('dream'); sparkle(home.x - .2, 2, home.z - .7, { amount: 14, spread: .8, tint: 0xffe08a }); }],
  ];
  function act(t, dt) {
    const T = heroine.travel, during = (a, b, edge = .7) => between(t, a, b, edge); heroine.broomAway = true;
    Object.assign(T, { weight: 1, ...part.move(t, dt), wave: hold(t, S.wave, .7), droop: Math.max(.6 * hold(t, S.droop, 1), 0), kneel: hold(t, S.sink, 1), offer: during(F.ribbon + 1, F.thanks + 2.4, .8), gaze: .6 * hold(t, S.gaze, .9), plead: hold(t, S.plead, .8),
      look: .4 * during(0, S.window[0], .6) + .35 * during(F.mice + .6, F.ribbon, .7), sad: Math.max(during(F.heavy, F.mice + 1.6), .1), wow: during(F.mice + 1.6, F.ribbon + 1, .5), joy: Math.max(during(F.wave, F.heavy), during(F.ribbon + 1, F.star + 1)), lean: .5 * during(F.ribbon + .6, F.thanks + .6, .8), talk: during(F.wave + 1, F.wave + 3, .3) + during(F.thanks + 2.2, F.thanks + 4, .3) + during(F.wish + 1.2, F.wish + 5, .4), carry: .7 * during(F.thanks + 2.6, F.star, .7) });
    // Down in the coach they wave their fans and shout goodbye.
    coach.eager = .5 * during(-1, F.alone) + .2; Object.assign(prunella.travel, { wave: hold(t, S.call, .8), fan: .8 * during(-1, F.call), laugh: 0, joy: 1, look: -.3 * during(F.coach, F.call) }); Object.assign(marigold.travel, { wave: hold(t, [S.call[0] + .5, S.call[1]], .8), laugh: during(F.coach + 2, F.coach + 4.6), joy: 1 });
    Object.assign(stepmother.travel, { wag: during(F.coach + 2, F.coach + 5, .7), hips: during(F.call, F.wave + 2, .7) }); coachman.travel.wave = during(F.coach + .8, F.coach + 3.6); coachman.travel.nod = during(F.call, F.call + 3);
    mice.speed = 1.2; if (t >= S.scurry) mice.go(atFeet); mice.cheer = Math.max(during(F.ribbon + .5, F.thanks + 4, .5), during(F.wish + 3.5, F.end + 1, .5)); cat.awake = during(F.mice, F.star, .6); attic.lamp.glow = .35 * during(F.star - 2, F.end + 2, 2);
    playCues(CUES, passed);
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
    const joint = heroine.joint('leftWrist'), { mouse } = mice.crew[1], k = !film.playing ? 1 : span(t, S.give), soft = smooth(k); joint.updateWorldMatrix(true, false); joint.localToWorld(wrist.set(0, .03, .05)); mouse.updateWorldMatrix(true, false); mouse.localToWorld(mouth.set(0, .3, .32));
    ribbon.visible = !film.playing || t > F.mice; ribbon.position.lerpVectors(mouth, wrist, soft); ribbon.position.y += arc(soft, .5); ribbon.rotation.y = lerp(mouse.rotation.y, heroine.object.rotation.y, soft);
    const shine = !film.playing ? 1 : smooth((t - S.star) / .8); star.position.y = film.playing ? starWindowHeight : L.star[1]; star.visible = shine > 0; star.scale.setScalar(Math.max(.01, shine * (1 + .12 * Math.sin(time * 2.4)))); star.rotation.z = .08 * Math.sin(time * .9);
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0; time += step;
    if (film.playing) { act(storyTime, step); passed = () => false; }
    else { const n = wonder.update(step); if (wonder.active) work(n, step); }
    closeUps.update(step);
    for (const thing of [heroine, coach, ...riders, mice, cat, attic, shadows, sky, sparkles]) thing.update(step);
    follow(storyTime); sunlight?.update(step);
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [wonder, closeUps, part, heroine, coach, ...riders, cat, attic, shadows, sky]) thing.reset();
    sunlight?.reset(); sparkles.clear(); next = heading = time = 0; now = WONDERS.order[0]; rest(); if (film.playing) mice.go(inHole); mice.reset(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeColoredParts(THREE, scene);
  // Soft shadows of the people, the animals and the furniture; the roof and the walls throw none.
  sunlight = createSunShadows({ THREE, scene }, sun, { center: [0, -1.4], half: 6.6, height: .5, intensity: .5, keep: node => node.parent !== scene && node.parent?.name !== 'Attic view' && node.getWorldPosition(wrist).y > -.5 });
  const target = withCloseUps(closeUps, GOODBYE_CLOSE_UPS, () => film.playing || wonder.active);
  return Object.assign(template.complete({ update, reset, music: MUSIC.goodbye, tapTargets: [
    { id: heroine.id, object: heroine.object, hit: heroine.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...[...riders, coach, coach.horses, mice, cat, ...attic.targets].map(target),
  ].map(toTapTarget) }), { watch: film });
}
