import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createStoryClock, hold, smooth, span } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createAlien, createKid, createRobot } from './characters.js';
import { FARM_BUILDERS, FARM_LETTERS } from './farm-letters.js';
import { createFarmLife } from './farm-life.js';
import { FARM_SPOTS, createFarmSet, farmGround } from './farm-set.js';
import { EYE, around, LOOK_UP_LIMIT } from './layout.js';
import { LETTER_COLORS, createLetterObjects } from './letter-objects.js';
import { createLetterReveal } from './letter-reveal.js';
import { metadata } from './metadata.js';

// A window's progress clamped to 0..1 (`span` itself is not clamped).
const win = (t, w) => Math.max(0, Math.min(1, span(t, w)));

// Scene 3, "Letters on the Farm": a sunny morning on a small farm. The child stands on
// the lid of the well in the yard and turns all the way round, looking for K, L, M and
// N. The same three friends, dressed for the farm (costumes.js `farm`).
const LOOK_DOWN = 5 * Math.PI / 180;
export const FARM_POSE = Object.freeze({
  position: [0, EYE, 0],
  target: [0, EYE - Math.tan(LOOK_DOWN) * 10, -10],
  framing: { verticalFov: 60, maxDistanceScale: 1 },
  rotateInPlace: true,
  lookUpLimit: LOOK_UP_LIMIT,
  lookDownLimit: 25,
});
export const FARM_CAST = Object.freeze({
  kid: { ...around(-16, 3.6), yaw: around(-16, 3.6).yaw - .35 },
  robot: around(14, 3.4),
  alien: FARM_SPOTS.haystack,
});
export { farmGround };
const THINGS = Object.freeze({ K: 'scarecrowWave', L: 'bootStomp', M: 'hillsBaa', N: 'gateCreak' });

// The opening: the rooster crows on the barn roof in the morning sun, the camera comes
// down to the yard, the barn doors open and the little farmer walks out with the egg
// basket, the robot rolls after, the farmer waves beside the child and the alien pops
// out of the haystack. It ends on the child's eye looking at 0°.
export const FARM_STEPS = Object.freeze({
  crow: .8, doors: 3, out: 3.6, walk: [3.8, 9], roll: [4.4, 9.6], wave: [9.2, 11.2], alien: 9.8, settle: 12,
});
const KID_FROM = around(-3, 12), ROBOT_FROM = around(7, 12);
export const FARM_INTRO = Object.freeze({
  duration: 12, absolute: true,
  keys: [
    { t: 0, look: [0, 8, -15.5], angle: 0, distance: 8, height: .8 },
    { t: 3, look: [0, 3, -13], angle: .15, distance: 8, height: 3 },
    { t: 6, look: [-.3, 1.2, -9], angle: .1, distance: 6.5, height: 1.8 },
    { t: 8.6, look: [-.8, 1.1, -4.2], angle: -.3, distance: 4, height: .8 },
    { t: 10.4, look: [-1, 1.15, -3.5], angle: .05, distance: 3.1, height: .5 },
  ],
});

export function createFarmScene({ THREE, scene, audio, badge, reducedMotion = () => false }) {
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const sound = createStorySound(audio);
  const set = createFarmSet(THREE, scene, kit);
  const life = createFarmLife(THREE, scene, kit, set, sound);
  const kid = createKid(THREE, scene, kit, sound, { theme: 'farm', spot: FARM_CAST.kid });
  const robot = createRobot(THREE, scene, kit, sound, { theme: 'farm', spot: FARM_CAST.robot });
  const alien = createAlien(THREE, scene, kit, sound, { theme: 'farm', spot: FARM_CAST.alien, peek: true });
  const cast = [kid, robot, alien];

  const letters = createLetterObjects(THREE, scene, kit, { builders: FARM_BUILDERS, layout: FARM_LETTERS });
  const reveal = createLetterReveal(THREE, scene, letters, { sound, audio, badge, onFound: letter => { sound(THINGS[letter]); kid.cheer(); robot.signal(LETTER_COLORS[letter]); } });
  const [K, L, M, N] = letters;
  const sunIdle = set.sky.sunlight.color.clone(), sunBright = new THREE.Color(0xffffff);
  const crowHome = K.crows.map(crow => crow.position.clone());
  let time = 0;

  // Each letter thing's own reaction, timed from its reveal (seconds, -1 when idle).
  function animateLetters() {
    const k = reveal.time('K');
    const wave = k < 0 ? 0 : Math.sin(Math.PI * 4 * win(k, [.1, 2.3])) * Math.sin(Math.PI * win(k, [.1, 2.3]));
    K.arms[0].rotation.z = .25 * wave;
    K.arms[1].rotation.z = -.2 * wave;
    K.hat.position.y = 3.48 + .35 * (k < 0 ? 0 : Math.sin(Math.PI * smooth(win(k, [.2, 1.6]))));
    K.crows.forEach((crow, i) => {
      const fly = k < 0 ? 0 : win(k, [.5 + i * .15, 2.4]);
      const out = Math.sin(Math.PI * fly);
      crow.position.set(crowHome[i].x + (i ? -1 : 1) * 1.5 * out, crowHome[i].y + 2.2 * out, crowHome[i].z);
      crow.rotation.z = (i ? 1 : -1) * .3 * out;
    });
    const l = reveal.time('L');
    L.flowers.scale.setScalar(l < 0 ? 1 : 1 + .5 * Math.sin(Math.PI * smooth(win(l, [.1, 2.2]))));
    L.boot.rotation.z = l < 0 ? 0 : .22 * Math.sin(Math.PI * win(l, [.2, .7])) * (win(l, [.2, .7]) < 1 ? 1 : 0);
    const m = reveal.time('M');
    M.sheep.forEach((sheep, i) => { sheep.position.y = sheep.userData.y + (m < 0 ? 0 : .9 * Math.abs(Math.sin(Math.PI * 2 * win(m, [.2 + i * .12, 2.2 + i * .05])))); });
    set.sky.sunlight.color.copy(sunIdle).lerp(sunBright, m < 0 ? 0 : hold(m, [.1, 2.4], .4));
    set.sky.sun.scale.setScalar(m < 0 ? 1 : 1 + .25 * Math.sin(Math.PI * win(m, [.1, 2.4])));
    const n = reveal.time('N');
    N.gate.rotation.y = n < 0 ? 0 : -1.3 * Math.sin(Math.PI * smooth(win(n, [.1, 2.4])));
  }
  M.sheep.forEach(sheep => { sheep.userData.y = sheep.position.y; });

  const S = FARM_STEPS, kidHome = FARM_CAST.kid, robotHome = FARM_CAST.robot;
  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !kid.busy,
    onSettle: () => { resetTravel(kid.travel); } });
  const heading = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
  const tap = id => life.targets.find(target => target.id === id).onTap();

  function opening(dt) {
    const t = clock.update(dt);
    kid.object.visible = clock.settled || t >= S.out;
    if (clock.settled) {
      robot.object.position.set(robotHome.x, 0, robotHome.z);
      robot.object.rotation.y = robotHome.yaw;
      return;
    }
    // The farmer walks out of the barn and turns to face the child.
    const step = smooth(win(t, S.walk)), turn = smooth(win(t, [S.walk[1] - .8, S.walk[1] + .2]));
    Object.assign(kid.travel, { weight: 1,
      x: KID_FROM.x + (kidHome.x - KID_FROM.x) * step, z: KID_FROM.z + (kidHome.z - KID_FROM.z) * step,
      yaw: heading(KID_FROM, kidHome) * (1 - turn) + kidHome.yaw * turn,
      walk: hold(t, S.walk, .45), wave: hold(t, S.wave, .7) });
    // The robot rolls out after it.
    const roll = smooth(win(t, S.roll)), face = smooth(win(t, [S.roll[1] - .8, S.roll[1] + .2]));
    robot.object.position.set(ROBOT_FROM.x + (robotHome.x - ROBOT_FROM.x) * roll, 0, ROBOT_FROM.z + (robotHome.z - ROBOT_FROM.z) * roll);
    robot.object.rotation.y = heading(ROBOT_FROM, robotHome) * (1 - face) + robotHome.yaw * face;
    if (clock.passed(S.crow)) tap('rooster');
    if (clock.passed(S.doors)) tap('barn');
    if (clock.passed(S.wave[0])) sound('kidHello');
    if (clock.passed(S.alien)) alien.onTap();
  }

  function update(dt) {
    time += dt;
    opening(dt);
    reveal.update(dt);
    animateLetters();
    life.update(dt);
    set.sky.clouds.rotation.y = time * .004;
    for (const figure of cast) figure.update(dt);
  }
  function reset() { time = 0; clock.reset(); reveal.reset(); life.reset(); for (const figure of cast) figure.reset(); update(0); }
  reset();
  mergeRigidParts(THREE, scene);
  return createStoryScene({ ...metadata.scenes[2], ...FARM_POSE, renderScene: scene, intro: FARM_INTRO }).complete({
    update, reset, music: MUSIC.farm,
    tapTargets: [...reveal.targets, ...cast, ...life.targets].map(toTapTarget),
  });
}
