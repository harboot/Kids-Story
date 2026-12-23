import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createStoryClock, hold, smooth, span } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { CANDY_BUILDERS, CANDY_LETTERS } from './candy-letters.js';
import { createCandyLife } from './candy-life.js';
import { CANDY_SPOTS, RIVER, candyGround, createCandySet } from './candy-set.js';
import { createAlien, createKid, createRobot } from './characters.js';
import { EYE, around, LOOK_UP_LIMIT } from './layout.js';
import { LETTER_COLORS, createLetterObjects } from './letter-objects.js';
import { createLetterReveal } from './letter-reveal.js';
import { metadata } from './metadata.js';

// A window's progress clamped to 0..1 (`span` itself is not clamped).
const win = (t, w) => Math.max(0, Math.min(1, span(t, w)));

// Scene 6, "Letters in Candy Land": a land made of sweets with a chocolate river, wobbly
// jellies and a cake house (user, 2026-12-18: "candy land, sungai coklat, jelly, cake").
// The child stands on a round cookie by the river and turns all the way round, looking
// for W, X, Y and Z.
const LOOK_DOWN = 5 * Math.PI / 180;
export const CANDY_POSE = Object.freeze({
  position: [0, EYE, 0],
  target: [0, EYE - Math.tan(LOOK_DOWN) * 10, -10],
  framing: { verticalFov: 60, maxDistanceScale: 1 },
  rotateInPlace: true,
  lookUpLimit: LOOK_UP_LIMIT,
  lookDownLimit: 25,
});
export const CANDY_CAST = Object.freeze({
  kid: { ...around(-16, 3.6), yaw: around(-16, 3.6).yaw - .35 },
  robot: around(14, 3.4),
  alien: CANDY_SPOTS.alien,
});
export { candyGround };
const THINGS = Object.freeze({ W: 'licoriceBoing', X: 'peppermintTwinkle', Y: 'lollipopSpin', Z: 'jellySlide' });

// The opening: the camera follows the biscuit boat drifting down the chocolate river with
// the kid and the robot on board. It docks, the kid steps off and walks over to stand
// beside the child and waves, the robot rolls after, and the alien hops by the cake house.
export const CANDY_STEPS = Object.freeze({
  drift: [0, 7], walk: [7.4, 10], roll: [7.8, 10.4], wave: [10, 11.6], alien: 10.3, settle: 12,
});
const DRIFT_FROM = -32;
export const boatOffset = t => DRIFT_FROM * (1 - smooth(win(t, CANDY_STEPS.drift)));
export const CANDY_INTRO = Object.freeze({
  duration: 12, absolute: true,
  keys: [
    { t: 0, look: [-31, 1, RIVER.z], angle: -1.55, distance: 8, height: 2.5 },
    { t: 3.5, look: [-17, 1, RIVER.z], angle: -1.7, distance: 7, height: 1.8 },
    { t: 6.6, look: [-3, 1, RIVER.z + .2], angle: -1.65, distance: 4.5, height: 1.3 },
    { t: 9, look: [-1.5, 1.1, -4.5], angle: -.6, distance: 4, height: .7 },
    { t: 10.6, look: [-1, 1.15, -3.5], angle: .05, distance: 3.1, height: .5 },
  ],
});

export function createCandyScene({ THREE, scene, audio, badge, reducedMotion = () => false }) {
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const sound = createStorySound(audio);
  const set = createCandySet(THREE, scene, kit);
  const life = createCandyLife(THREE, scene, kit, set, sound);
  const kid = createKid(THREE, scene, kit, sound, { theme: 'candy', spot: CANDY_CAST.kid });
  const robot = createRobot(THREE, scene, kit, sound, { theme: 'candy', spot: CANDY_CAST.robot });
  const alien = createAlien(THREE, scene, kit, sound, { theme: 'candy', spot: CANDY_CAST.alien, peek: false });
  const cast = [kid, robot, alien];

  const letters = createLetterObjects(THREE, scene, kit, { builders: CANDY_BUILDERS, layout: CANDY_LETTERS });
  const reveal = createLetterReveal(THREE, scene, letters, { sound, audio, badge, onFound: letter => { sound(THINGS[letter]); kid.cheer(); robot.signal(LETTER_COLORS[letter]); } });
  const [Z, W, X, Y] = letters;
  let time = 0;

  // Each letter thing's own reaction, timed from its reveal (seconds, -1 when idle).
  function animateLetters() {
    const z = reveal.time('Z');
    const slide = z < 0 ? 0 : smooth(win(z, [.2, 1.3])), back = z < 0 ? 0 : win(z, [1.8, 2.4]);
    const home = Z.bearHome, along = back >= .5 ? 0 : slide;
    Z.bear.position.set(home.x - 2.4 * along, home.y - 2.7 * along, home.z + .2 * along);
    Z.bear.scale.setScalar(.75 * (back > 0 && back < 1 ? Math.abs(2 * back - 1) : 1));
    Z.bear.rotation.z = .6 * along * (1 - along);
    const w = reveal.time('W');
    W.caps.forEach((cap, i) => { cap.position.y = W.capY[i] + (w < 0 ? 0 : .7 * Math.sin(Math.PI * win(w, [.2 + i * .35, .8 + i * .35]))); });
    W.drops.forEach((drop, i) => {
      const k = w < 0 ? 0 : Math.sin(Math.PI * win(w, [.05 + i * .5, .55 + i * .5]));
      drop.scale.set(1 + .25 * k, 1.1 - .35 * k, 1 + .25 * k);
    });
    const x = reveal.time('X');
    const sway = x < 0 ? 0 : Math.sin(Math.PI * 3 * win(x, [.1, 2.3])) * (1 - win(x, [.1, 2.3]));
    X.sticks.rotation.z = .02 * Math.sin(time * .8) + .18 * sway;
    X.bow.scale.setScalar(1 + (x < 0 ? 0 : .5 * Math.sin(Math.PI * win(x, [.1, 1.2]))));
    const y = reveal.time('Y');
    Y.pops.forEach((pop, i) => { pop.rotation.z = (i ? -1 : 1) * Math.PI * 2 * smooth(y < 0 ? 0 : win(y, [.15 + i * .15, 1.8 + i * .15])); });
  }

  const C = CANDY_STEPS, kidHome = CANDY_CAST.kid, robotHome = CANDY_CAST.robot, dock = CANDY_SPOTS.dock;
  const clock = createStoryClock({ settle: C.settle, reducedMotion, ready: () => !kid.busy,
    onSettle: () => { resetTravel(kid.travel); } });
  const heading = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
  const KID_OFF = { x: dock.x + .4, z: RIVER.z + .1 }, ROBOT_OFF = { x: dock.x - .6, z: RIVER.z };

  function opening(dt) {
    const t = clock.update(dt);
    const boat = life.boat.boat;
    if (clock.settled) {
      boat.position.x = 0;
      robot.object.position.set(robotHome.x, 0, robotHome.z);
      robot.object.rotation.y = robotHome.yaw;
      return;
    }
    const offset = boatOffset(t);
    boat.position.x = offset;
    // On board until the boat docks, then the kid walks to its spot and waves.
    const step = smooth(win(t, C.walk)), turn = smooth(win(t, [C.walk[1] - .8, C.walk[1] + .2]));
    const from = { x: KID_OFF.x + offset, z: KID_OFF.z };
    Object.assign(kid.travel, { weight: 1,
      x: from.x + (kidHome.x - from.x) * step, z: from.z + (kidHome.z - from.z) * step,
      yaw: (Math.PI / 2 + (heading(KID_OFF, kidHome) - Math.PI / 2) * smooth(win(t, [C.walk[0] - .6, C.walk[0] + .4]))) * (1 - turn) + kidHome.yaw * turn,
      walk: hold(t, C.walk, .45), wave: hold(t, C.wave, .7) });
    const roll = smooth(win(t, C.roll)), face = smooth(win(t, [C.roll[1] - .8, C.roll[1] + .2]));
    const rx = ROBOT_OFF.x + offset * (1 - roll);
    robot.object.position.set(rx + (robotHome.x - ROBOT_OFF.x) * roll, 0, ROBOT_OFF.z + (robotHome.z - ROBOT_OFF.z) * roll);
    robot.object.rotation.y = (Math.PI / 2 + (heading(ROBOT_OFF, robotHome) - Math.PI / 2) * smooth(win(t, [C.roll[0] - .6, C.roll[0] + .4]))) * (1 - face) + robotHome.yaw * face;
    if (clock.passed(.1)) sound('boatDrift');
    if (clock.passed(C.wave[0])) sound('kidHello');
    if (clock.passed(C.alien)) alien.onTap();
  }

  function update(dt) {
    time += dt;
    opening(dt);
    reveal.update(dt);
    animateLetters();
    life.update(dt);
    set.update(time);
    for (const figure of cast) figure.update(dt);
  }
  function reset() { time = 0; clock.reset(); reveal.reset(); life.reset(); for (const figure of cast) figure.reset(); update(0); }
  reset();
  mergeRigidParts(THREE, scene);
  return createStoryScene({ ...metadata.scenes[5], ...CANDY_POSE, renderScene: scene, intro: CANDY_INTRO }).complete({
    update, reset, music: MUSIC.candy,
    tapTargets: [...reveal.targets, ...cast, ...life.targets].map(toTapTarget),
  });
}
