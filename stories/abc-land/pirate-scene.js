import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createStoryClock, hold, smooth, span } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { pulse } from '../../core/tap-reactions.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createAlien, createKid, createRobot } from './characters.js';
import { EYE, around, LOOK_UP_LIMIT } from './layout.js';
import { LETTER_COLORS, createLetterObjects } from './letter-objects.js';
import { createLetterReveal } from './letter-reveal.js';
import { metadata } from './metadata.js';
import { createPirateLife } from './pirate-life.js';
import { PIRATE_BUILDERS, PIRATE_NUMBERS } from './pirate-numbers.js';
import { HULL, PIRATE_SPOTS, createPirateSet, pirateGround } from './pirate-set.js';

// A window's progress clamped to 0..1 (`span` itself is not clamped).
const win = (t, w) => Math.max(0, Math.min(1, span(t, w)));

// Scene 7, "Numbers on the Pirate Sea": a friendly pirate battle in the middle of the sea
// (user, 2026-12-19). The child stands on the main deck of the friends' big ship and
// turns all the way round, looking for the numbers 1 to 5 among the deck, the crew and
// the many ships around, two of them the "enemy". The first scene with numbers.
const LOOK_DOWN = 5 * Math.PI / 180;
export const PIRATE_POSE = Object.freeze({
  position: [0, EYE, 0],
  target: [0, EYE - Math.tan(LOOK_DOWN) * 10, -10],
  framing: { verticalFov: 60, maxDistanceScale: 1 },
  rotateInPlace: true,
  lookUpLimit: LOOK_UP_LIMIT,
  lookDownLimit: 25,
});
export const PIRATE_CAST = Object.freeze({
  kid: { ...around(-16, 3.6), yaw: around(-16, 3.6).yaw - .35 },
  robot: around(-30, 3.9),
  alien: PIRATE_SPOTS.alien,
});
export { pirateGround };
const THINGS = Object.freeze({ 1: 'mopSwab', 2: 'parrotSquawk', 3: 'ropeSway', 4: 'pennantFlap', 5: 'hammockYawn' });

// The opening: the camera comes down from high over the battle, past the ships, over
// the starboard rail (above the parrot) to the friends' deck. The kid swings in on a rope from the port rail and lands beside the
// child and waves, the robot rolls back from the bow, and the alien pops out of its barrel.
export const PIRATE_STEPS = Object.freeze({
  swing: [6.4, 8.2], wave: [8.6, 10.2], roll: [7.4, 10.2], alien: 10.3, settle: 12,
});
export const SWING = Object.freeze({ from: { x: -3.55, y: HULL.rail + .05, z: .9 }, pivot: [-2.4, 7.2, -1.4] });
const ROBOT_FROM = { x: .6, z: -10 };
export const PIRATE_INTRO = Object.freeze({
  duration: 12, absolute: true,
  keys: [
    { t: 0, look: [0, 3, -4], angle: .5, distance: 34, height: 16 },
    { t: 3.5, look: [2, 2, -4], angle: 1.35, distance: 20, height: 8 },
    { t: 6.5, look: [-1, 1.4, -2], angle: 1.5, distance: 9, height: 2.4 },
    { t: 8, look: [-1, 1.3, -3], angle: 1.1, distance: 4.2, height: 1.9 },
    { t: 9.5, look: [-1, 1.2, -3.4], angle: .5, distance: 3.6, height: .8 },
  ],
});
/** Where the kid is on its rope swing (t in seconds of the opening). */
export function swingSpot(t) {
  const k = smooth(win(t, PIRATE_STEPS.swing)), from = SWING.from, to = PIRATE_CAST.kid;
  return { x: from.x + (to.x - from.x) * k, y: from.y * (1 - k) + 1.1 * Math.sin(Math.PI * k), z: from.z + (to.z - from.z) * k };
}

export function createPirateScene({ THREE, scene, audio, badge, reducedMotion = () => false }) {
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const sound = createStorySound(audio);
  const set = createPirateSet(THREE, scene, kit);
  const life = createPirateLife(THREE, scene, kit, set, sound);
  const kid = createKid(THREE, scene, kit, sound, { theme: 'pirate', spot: PIRATE_CAST.kid });
  const robot = createRobot(THREE, scene, kit, sound, { theme: 'pirate', spot: PIRATE_CAST.robot });
  const alien = createAlien(THREE, scene, kit, sound, { theme: 'pirate', spot: PIRATE_CAST.alien, peek: true });
  const cast = [kid, robot, alien];

  const numbers = createLetterObjects(THREE, scene, kit, { builders: PIRATE_BUILDERS, layout: PIRATE_NUMBERS });
  const reveal = createLetterReveal(THREE, scene, numbers, { sound, audio, badge, onFound: mark => { sound(THINGS[mark]); kid.cheer(); robot.signal(LETTER_COLORS[mark]); } });
  const [one, two, three, four, five] = numbers;
  const glowIdle = four.glow.emissive.clone(), glowBright = new THREE.Color(0xffc040);
  let time = 0;

  // Each number thing's own reaction, timed from its reveal (seconds, -1 when idle).
  function animateNumbers() {
    const a = reveal.time('1');
    const swab = a < 0 ? 0 : win(a, [.15, 2.2]);
    one.mop.position.y = .3 + .25 * pulse(swab);
    one.mop.rotation.z = .35 * Math.sin(Math.PI * 4 * swab) * Math.sin(Math.PI * swab);
    one.head.rotation.z = .04 * Math.sin(time * 1.4);
    one.bubbles.forEach((bubble, i) => {
      const k = a < 0 ? -1 : span(a, [.3 + i * .2, 1.6 + i * .2]);
      bubble.visible = k > 0 && k < 1;
      bubble.position.set(-.3 + .15 * i + .15 * Math.sin(k * 6 + i), .5 + 1.6 * k, .1);
    });
    const b = reveal.time('2');
    const flap = b < 0 ? 0 : pulse(win(b, [.1, 1.8]));
    two.parrot.position.y = 1.47 + .35 * flap;
    two.parrot.rotation.y = .3 * Math.sin(time * .7);
    two.wings.forEach((wing, i) => { wing.rotation.z = (i ? -1 : 1) * (.1 + 1.1 * flap * (.5 + .5 * Math.sin(Math.PI * 6 * win(b, [.1, 1.8])))); });
    const c = reveal.time('3');
    const sway = c < 0 ? 0 : Math.sin(Math.PI * 3 * win(c, [.1, 2.3])) * (1 - win(c, [.1, 2.3]));
    three.loops.rotation.z = .02 * Math.sin(time * .9) + .2 * sway;
    const d = reveal.time('4');
    const wave = d < 0 ? 0 : pulse(win(d, [.05, 2.3]));
    four.flag.rotation.y = .12 * Math.sin(time * 1.6) + .5 * wave * Math.sin(Math.PI * 6 * win(d, [.05, 2.3]));
    four.glow.emissive.copy(glowIdle).lerp(glowBright, wave);
    const e = reveal.time('5');
    const rock = e < 0 ? 0 : Math.sin(Math.PI * 3 * win(e, [.05, 2.4])) * (1 - win(e, [.05, 2.4]));
    five.swing.rotation.z = .03 * Math.sin(time * .8) + .22 * rock;
    const yawn = e < 0 ? 0 : pulse(win(e, [.6, 1.8]));
    five.head.rotation.z = .3 * yawn;
    five.mouth.scale.set(.03, .01 + .05 * yawn, .01);
  }

  // The kid's rope for the opening swing.
  const kidRope = addGroup(THREE, scene, 'Kid rope', ...SWING.pivot);
  const rope = kit.mesh(new THREE.CylinderGeometry(.03, .03, 1, 4), kit.matte(0xd8b47a), 0, -.5, 0, 1, 1, 1, kidRope);
  rope.name = 'Kid rope line';
  const down = new THREE.Vector3(0, -1, 0), toHand = new THREE.Vector3();

  const S = PIRATE_STEPS, kidHome = PIRATE_CAST.kid, robotHome = PIRATE_CAST.robot;
  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !kid.busy,
    onSettle: () => { resetTravel(kid.travel); } });
  const heading = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);

  function opening(dt) {
    const t = clock.update(dt);
    if (clock.settled) {
      kid.object.position.y = 0;
      kidRope.visible = false;
      robot.object.position.set(robotHome.x, 0, robotHome.z);
      robot.object.rotation.y = robotHome.yaw;
      return;
    }
    // On the port rail holding the rope, then a swing across the deck to its spot.
    const spot = swingSpot(t), turn = smooth(win(t, [S.swing[1] - .2, S.swing[1] + .6]));
    const swingYaw = heading(SWING.from, kidHome);
    Object.assign(kid.travel, { weight: 1, x: spot.x, z: spot.z,
      yaw: swingYaw * (1 - turn) + kidHome.yaw * turn, walk: 0, wave: hold(t, S.wave, .7) });
    kid.object.position.y = spot.y;
    kidRope.visible = t < S.swing[1];
    toHand.set(spot.x, spot.y + 1.75, spot.z).sub(kidRope.position);
    kidRope.scale.set(1, toHand.length(), 1);
    kidRope.quaternion.setFromUnitVectors(down, toHand.normalize());
    // The robot rolls back from the bow.
    const roll = smooth(win(t, S.roll)), face = smooth(win(t, [S.roll[1] - .8, S.roll[1] + .2]));
    robot.object.position.set(ROBOT_FROM.x + (robotHome.x - ROBOT_FROM.x) * roll, 0, ROBOT_FROM.z + (robotHome.z - ROBOT_FROM.z) * roll);
    robot.object.rotation.y = heading(ROBOT_FROM, robotHome) * (1 - face) + robotHome.yaw * face;
    if (clock.passed(.1)) sound('seaBattle');
    if (clock.passed(S.swing[0])) sound('ropeSwing');
    if (clock.passed(S.wave[0])) sound('kidHello');
    if (clock.passed(S.alien)) alien.onTap();
  }

  function update(dt) {
    time += dt;
    opening(dt);
    reveal.update(dt);
    animateNumbers();
    life.update(dt);
    set.update(time);
    for (const figure of cast) figure.update(dt);
  }
  function reset() { time = 0; clock.reset(); reveal.reset(); life.reset(); for (const figure of cast) figure.reset(); update(0); }
  reset();
  mergeRigidParts(THREE, scene);
  return createStoryScene({ ...metadata.scenes[6], ...PIRATE_POSE, renderScene: scene, intro: PIRATE_INTRO }).complete({
    update, reset, music: MUSIC.pirate,
    tapTargets: [...reveal.targets, ...cast, ...life.targets].map(toTapTarget),
  });
}
