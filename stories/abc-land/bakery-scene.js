import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createStoryClock, hold, smooth, span } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createBakeryLife } from './bakery-life.js';
import { BAKERY_BUILDERS, BAKERY_NUMBERS } from './bakery-numbers.js';
import { BAKERY_SPOTS, SLIDE, bakeryGround, createBakerySet } from './bakery-set.js';
import { createAlien, createKid, createRobot } from './characters.js';
import { EYE, around, place, LOOK_UP_LIMIT } from './layout.js';
import { LETTER_COLORS, createLetterObjects } from './letter-objects.js';
import { createLetterReveal } from './letter-reveal.js';
import { metadata } from './metadata.js';

// A window's progress clamped to 0..1 (`span` itself is not clamped).
const win = (t, w) => Math.max(0, Math.min(1, span(t, w)));

// Scene 8, "Numbers on the Giant Cake Table": the friends have shrunk to the height of a
// glass and stand in the middle of a baker's table where everything is giant (user,
// 2026-12-19). The child turns all the way round, looking for the numbers 6 to 10 among
// the cakes, cups, spoons and sugar. Continues scene 7 (1 to 5).
const LOOK_DOWN = 5 * Math.PI / 180;
export const BAKERY_POSE = Object.freeze({
  position: [0, EYE, 0],
  target: [0, EYE - Math.tan(LOOK_DOWN) * 10, -10],
  framing: { verticalFov: 60, maxDistanceScale: 1 },
  rotateInPlace: true,
  lookUpLimit: LOOK_UP_LIMIT,
  lookDownLimit: 25,
});
export const BAKERY_CAST = Object.freeze({
  kid: { ...around(-12, 3.6), yaw: around(-12, 3.6).yaw - .3 },
  robot: around(-34, 4),
  alien: BAKERY_SPOTS.alien,
});
export { bakeryGround };
const THINGS = Object.freeze({ 6: 'rollSpin', 7: 'waferChime', 8: 'pretzelWobble', 9: 'spoonDing', 10: 'candleGlow' });

// The opening: the camera starts high in the kitchen, where the table looks like any
// breakfast table, and comes all the way down to the cloth until everything is giant.
// The kid slides down the big spoon leaning on the mixing bowl, walks over to stand by
// the glass and waves, the robot rolls out of the tipped teacup, and the alien lifts the
// cookie jar's lid.
export const BAKERY_STEPS = Object.freeze({
  slide: [6.4, 7.9], walk: [8.1, 9.8], wave: [10, 11.6], roll: [7.2, 10], alien: 10.4, settle: 12,
});
const ROBOT_FROM = { x: BAKERY_SPOTS.cup.x, z: BAKERY_SPOTS.cup.z };
export const BAKERY_INTRO = Object.freeze({
  duration: 12, absolute: true,
  keys: [
    { t: 0, look: [0, 0, -2], angle: 0, distance: 24, height: 18 },
    { t: 3.5, look: [0, .8, -3], angle: .3, distance: 13, height: 8 },
    { t: 6.4, look: [-3.2, 1.1, -5.2], angle: .57, distance: 6, height: 1.6 },
    { t: 8.4, look: [-2, 1.1, -4.4], angle: .45, distance: 4.6, height: .8 },
    { t: 10, look: [-1.1, 1.1, -3.6], angle: .3, distance: 3.6, height: .6 },
  ],
});
/** Where the kid is on its slide down the spoon (t in seconds of the opening). */
export function slideSpot(t) {
  const k = smooth(win(t, BAKERY_STEPS.slide)), { top, bottom } = SLIDE;
  return { x: top.x + (bottom.x - top.x) * k, y: top.y + (bottom.y - top.y) * k, z: top.z + (bottom.z - top.z) * k };
}

export function createBakeryScene({ THREE, scene, audio, badge, reducedMotion = () => false }) {
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const sound = createStorySound(audio);
  const set = createBakerySet(THREE, scene, kit);
  const life = createBakeryLife(THREE, scene, kit, set, sound);
  const kid = createKid(THREE, scene, kit, sound, { theme: 'bakery', spot: BAKERY_CAST.kid });
  const robot = createRobot(THREE, scene, kit, sound, { theme: 'bakery', spot: BAKERY_CAST.robot });
  const alien = createAlien(THREE, scene, kit, sound, { theme: 'bakery', spot: BAKERY_CAST.alien, peek: true });
  const cast = [kid, robot, alien];

  // The alien's cookie jar: its lid is hinged at the back and lifts when the alien pops up.
  const jar = place(addGroup(THREE, scene, 'Cookie jar'), { ...BAKERY_CAST.alien, y: 0 });
  kit.mesh(new THREE.CylinderGeometry(.82, .72, 1.25, 14, 1, true), kit.matte(0xf8e8d0), 0, .625, 0, 1, 1, 1, jar).material.side = THREE.DoubleSide;
  kit.mesh(new THREE.CylinderGeometry(.72, .72, .05, 14), kit.matte(0x8a5a32), 0, .03, 0, 1, 1, 1, jar);
  kit.mesh(new THREE.TorusGeometry(.82, .06, 4, 18), kit.matte(0xe86a8a), 0, 1.25, 0, 1, 1, 1, jar).rotation.x = Math.PI / 2;
  for (const [x, y] of [[-.35, .7], [.3, .5], [.05, .9]]) kit.mesh(new THREE.CylinderGeometry(.18, .18, .04, 10), kit.matte(0xc8843a), x, y, .78, 1, 1, 1, jar).rotation.x = Math.PI / 2 - .1;
  const lid = addGroup(THREE, jar, 'Cookie jar lid', 0, 1.27, -.82);
  kit.mesh(new THREE.SphereGeometry(.86, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), kit.matte(0xe86a8a), 0, 0, .82, 1, .35, 1, lid);
  kit.mesh(kit.round, kit.matte(0xffd23a), 0, .34, .82, .14, .14, .14, lid);
  let lidOpen = 0;
  const lidLift = createTapReaction({ duration: 2.6, apply(t) { lidOpen = pulse(win(t, [0, 1])); }, rest() { lidOpen = 0; } });
  const alienTap = alien.onTap.bind(alien);
  alien.onTap = () => { alienTap(); lidLift.trigger(); };

  const numbers = createLetterObjects(THREE, scene, kit, { builders: BAKERY_BUILDERS, layout: BAKERY_NUMBERS });
  const reveal = createLetterReveal(THREE, scene, numbers, { sound, audio, badge, onFound: mark => { sound(THINGS[mark]); kid.cheer(); robot.signal(LETTER_COLORS[mark]); } });
  const [six, seven, eight, nine, ten] = numbers;
  let time = 0;

  // Each number thing's own reaction, timed from its reveal (seconds, -1 when idle).
  function animateNumbers() {
    const a = reveal.time('6');
    six.roll.rotation.z = -Math.PI * 2 * smooth(a < 0 ? 0 : win(a, [.15, 1.6]));
    const pop = 1 + (a < 0 ? 0 : .8 * pulse(win(a, [1.4, 2.2])));
    six.swirl.scale.set(.14 * pop, .14 * pop, .06 * pop);
    const b = reveal.time('7');
    const ring = b < 0 ? 0 : Math.sin(Math.PI * 4 * win(b, [.1, 1.8])) * (1 - win(b, [.1, 1.8]));
    seven.sticks.rotation.z = .05 * ring;
    seven.cubes.forEach((cube, i) => { cube.position.y = i * .34 + .17 + (b < 0 ? 0 : .25 * Math.sin(Math.PI * win(b, [.15 + i * .12, .5 + i * .12]))); });
    const c = reveal.time('8');
    const wobble = c < 0 ? 0 : Math.sin(Math.PI * 4 * win(c, [.05, 2])) * (1 - win(c, [.05, 2]));
    eight.pretzel.rotation.z = .02 * Math.sin(time * .7) + .14 * wobble;
    eight.grains.forEach((grain, i) => {
      const k = c < 0 ? -1 : span(c, [.2 + i * .15, 1.2 + i * .15]);
      grain.visible = k > 0 && k < 1;
      grain.position.set(-.5 + i * .2, 2.3 - 2.2 * k * k, .3);
      grain.rotation.z = k * 5 + i;
    });
    const d = reveal.time('9');
    const swing = d < 0 ? 0 : Math.sin(Math.PI * 3 * win(d, [.05, 1.9])) * (1 - win(d, [.05, 1.9]));
    nine.spoon.rotation.z = .1 * swing;
    const drip = d < 0 ? -1 : span(d, [.6, 1.8]);
    nine.drop.visible = drip > 0 && drip < 1;
    nine.drop.position.y = 1.15 - 1.05 * drip * drip;
    const e = reveal.time('10');
    const glow = e < 0 ? 0 : pulse(win(e, [.05, 2.3]));
    ten.flame.scale.set(1 + .5 * glow, 1 + 1.2 * glow + .08 * Math.sin(time * 7), 1 + .5 * glow);
    const roll = e < 0 ? 0 : Math.sin(Math.PI * win(e, [.3, 2.2]));
    ten.donut.position.x = .55 + .35 * roll;
    ten.donut.rotation.z = -.58 * roll;
  }

  const S = BAKERY_STEPS, kidHome = BAKERY_CAST.kid, robotHome = BAKERY_CAST.robot;
  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !kid.busy,
    onSettle: () => { resetTravel(kid.travel); } });
  const heading = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);

  function opening(dt) {
    const t = clock.update(dt);
    if (clock.settled) {
      kid.object.position.y = 0;
      robot.object.position.set(robotHome.x, 0, robotHome.z);
      robot.object.rotation.y = robotHome.yaw;
      return;
    }
    // On top of the spoon at the bowl's rim, a slide down to the cloth, then a walk to the glass.
    const spot = slideSpot(t), bottom = SLIDE.bottom;
    const step = smooth(win(t, S.walk)), turn = smooth(win(t, [S.walk[1] - .6, S.walk[1] + .4]));
    const slideYaw = heading(SLIDE.top, bottom), walkYaw = heading(bottom, kidHome);
    const toWalk = smooth(win(t, [S.walk[0] - .3, S.walk[0] + .3]));
    Object.assign(kid.travel, { weight: 1,
      x: spot.x + (kidHome.x - bottom.x) * step, z: spot.z + (kidHome.z - bottom.z) * step,
      yaw: (slideYaw + (walkYaw - slideYaw) * toWalk) * (1 - turn) + kidHome.yaw * turn,
      walk: hold(t, S.walk, .45), wave: hold(t, S.wave, .7) });
    kid.object.position.y = spot.y;
    // The robot rolls out of the tipped teacup to its spot.
    const roll = smooth(win(t, S.roll)), face = smooth(win(t, [S.roll[1] - .8, S.roll[1] + .2]));
    robot.object.position.set(ROBOT_FROM.x + (robotHome.x - ROBOT_FROM.x) * roll, 0, ROBOT_FROM.z + (robotHome.z - ROBOT_FROM.z) * roll);
    robot.object.rotation.y = heading(ROBOT_FROM, robotHome) * (1 - face) + robotHome.yaw * face;
    if (clock.passed(.1)) sound('kitchenMorning');
    if (clock.passed(S.slide[0])) sound('spoonSlide');
    if (clock.passed(S.wave[0])) sound('kidHello');
    if (clock.passed(S.alien)) alien.onTap();
  }

  function update(dt) {
    time += dt;
    opening(dt);
    reveal.update(dt);
    animateNumbers();
    lidLift.update(dt);
    lid.rotation.x = -.15 - .05 * Math.sin(time * .9) - 1.1 * lidOpen;
    life.update(dt);
    set.update(time);
    for (const figure of cast) figure.update(dt);
  }
  function reset() { time = 0; lidOpen = 0; lidLift.reset(); clock.reset(); reveal.reset(); life.reset(); for (const figure of cast) figure.reset(); update(0); }
  reset();
  mergeRigidParts(THREE, scene);
  return createStoryScene({ ...metadata.scenes[7], ...BAKERY_POSE, renderScene: scene, intro: BAKERY_INTRO }).complete({
    update, reset, music: MUSIC.bakery,
    tapTargets: [...reveal.targets, ...cast, ...life.targets].map(toTapTarget),
  });
}
