import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createStoryClock, hold, smooth, span } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createAlien, createKid, createRobot } from './characters.js';
import { EYE, around, place, LOOK_UP_LIMIT } from './layout.js';
import { LETTER_COLORS, createLetterObjects } from './letter-objects.js';
import { createLetterReveal } from './letter-reveal.js';
import { metadata } from './metadata.js';
import { SNOW_BUILDERS, SNOW_LETTERS } from './snow-letters.js';
import { createSnowLife } from './snow-life.js';
import { SNOW_SPOTS, createSnowSet, snowGround } from './snow-set.js';
import { addGroup } from '../../core/geometry.js';

// A window's progress clamped to 0..1 (`span` itself is not clamped).
const win = (t, w) => Math.max(0, Math.min(1, span(t, w)));

// Scene 4, "Letters in the Snow": a snowy afternoon in a mountain village. The child
// stands on a snowy deck in the square and turns all the way round, looking for O, P,
// Q and R. The same three friends, dressed for the snow (costumes.js `snow`), and lots
// of penguins (user, 2026-12-18).
const LOOK_DOWN = 5 * Math.PI / 180;
export const SNOW_POSE = Object.freeze({
  position: [0, EYE, 0],
  target: [0, EYE - Math.tan(LOOK_DOWN) * 10, -10],
  framing: { verticalFov: 60, maxDistanceScale: 1 },
  rotateInPlace: true,
  lookUpLimit: LOOK_UP_LIMIT,
  lookDownLimit: 25,
});
export const SNOW_CAST = Object.freeze({
  kid: { ...around(-16, 3.6), yaw: around(-16, 3.6).yaw - .35 },
  robot: around(14, 3.4),
  alien: SNOW_SPOTS.mound,
});
export { snowGround };
const THINGS = Object.freeze({ O: 'tyreSwing', P: 'birdTweet', Q: 'iceShimmer', R: 'slideWhoosh' });

// The opening: snow starts to fall over the mountains, the camera comes down over the
// pines to the square, the little skier runs in from the foot of the sledging hill,
// the robot follows with a little slip, the skier waves beside the child and the alien
// pops out of its snow mound. It ends on the child's eye looking at 0°.
export const SNOW_STEPS = Object.freeze({
  walk: [3.6, 9], roll: [4.2, 9.6], wave: [9.2, 11.2], alien: 9.8, settle: 12,
});
const KID_FROM = around(-3, 13), ROBOT_FROM = around(7, 13);
export const SNOW_INTRO = Object.freeze({
  duration: 12, absolute: true,
  keys: [
    { t: 0, look: [0, 9, -40], angle: 0, distance: 34, height: 3 },
    { t: 3, look: [0, 4, -16], angle: .2, distance: 10, height: 5 },
    { t: 6, look: [-.3, 1.2, -9], angle: .1, distance: 6.5, height: 1.8 },
    { t: 8.6, look: [-.8, 1.1, -4.2], angle: -.3, distance: 4, height: .8 },
    { t: 10.4, look: [-1, 1.15, -3.5], angle: .05, distance: 3.1, height: .5 },
  ],
});

export function createSnowScene({ THREE, scene, audio, badge, reducedMotion = () => false }) {
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const sound = createStorySound(audio);
  const set = createSnowSet(THREE, scene, kit);
  const life = createSnowLife(THREE, scene, kit, set, sound);
  const kid = createKid(THREE, scene, kit, sound, { theme: 'snow', spot: SNOW_CAST.kid });
  const robot = createRobot(THREE, scene, kit, sound, { theme: 'snow', spot: SNOW_CAST.robot });
  const alien = createAlien(THREE, scene, kit, sound, { theme: 'snow', spot: SNOW_CAST.alien, peek: true });
  const cast = [kid, robot, alien];
  // The alien's snow mound with a hole in the top.
  const mound = place(addGroup(THREE, scene, 'Snow mound'), SNOW_SPOTS.mound);
  const shell = new THREE.MeshLambertMaterial({ color: 0xf4f8fc, flatShading: true, side: THREE.DoubleSide });
  kit.mesh(new THREE.CylinderGeometry(.62, .95, .75, 12, 1, true), shell, 0, .37, 0, 1, 1, 1, mound);
  kit.mesh(new THREE.TorusGeometry(.64, .1, 4, 12), kit.matte(0xeef4fb), 0, .75, 0, 1, 1, 1, mound).rotation.x = Math.PI / 2;
  kit.mesh(new THREE.CylinderGeometry(.6, .6, .01, 10), kit.matte(0x9ab0c8), 0, .02, 0, 1, 1, 1, mound);

  const letters = createLetterObjects(THREE, scene, kit, { builders: SNOW_BUILDERS, layout: SNOW_LETTERS });
  const reveal = createLetterReveal(THREE, scene, letters, { sound, audio, badge, onFound: letter => { sound(THINGS[letter]); kid.cheer(); robot.signal(LETTER_COLORS[letter]); } });
  const [O, P, Q, R] = letters;
  const blockIdle = Q.blocks[0].emissive.clone(), blockBright = new THREE.Color(0x9af0ff);
  const capHome = O.cap.position.clone(), ballHome = R.ball.position.clone();
  let time = 0;

  // Each letter thing's own reaction, timed from its reveal (seconds, -1 when idle).
  function animateLetters() {
    const q = reveal.time('Q');
    Q.blocks.forEach((block, i) => {
      const k = q < 0 ? 0 : Math.sin(Math.PI * win(q, [.1 + i * .1, .8 + i * .1]));
      block.emissive.copy(blockIdle).lerp(blockBright, k);
    });
    Q.light.opacity = q < 0 ? 0 : .6 * hold(q, [.3, 2.3], .4);
    const o = reveal.time('O');
    O.swing.rotation.x = o < 0 ? .02 * Math.sin(time * .8) : .35 * Math.sin(Math.PI * 2 * win(o, [.1, 2.5])) * (1 - win(o, [.1, 2.5]));
    const drop = o < 0 ? 0 : win(o, [.3, 1.1]);
    O.cap.visible = o < 0 || drop < 1 || o > 2.4;
    O.cap.position.set(capHome.x, capHome.y - 1.6 * drop * drop, capHome.z + .4 * drop);
    if (o > 2.4 || o < 0) O.cap.position.copy(capHome);
    const p = reveal.time('P');
    const out = p < 0 ? 0 : smooth(win(p, [.2, .6])) * (1 - smooth(win(p, [1.9, 2.4])));
    P.bird.visible = out > .02;
    P.bird.position.z = .1 + .3 * out;
    P.bird.rotation.z = .2 * out * Math.sin(Math.PI * 6 * win(p, [.6, 1.9]));
    const r = reveal.time('R');
    const slide = r < 0 ? 0 : win(r, [.2, 1.3]), roll = r < 0 ? 0 : smooth(win(r, [1.3, 2.3]));
    R.ball.position.set(ballHome.x + 1.75 * smooth(slide) + 1.2 * roll, ballHome.y - 1.6 * smooth(slide), ballHome.z + .6 * roll);
    R.ball.rotation.z = -(slide * 6 + roll * 5);
    R.ball.visible = r < 0 || r < 2.3;
  }

  const S = SNOW_STEPS, kidHome = SNOW_CAST.kid, robotHome = SNOW_CAST.robot;
  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !kid.busy,
    onSettle: () => { resetTravel(kid.travel); } });
  const heading = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);

  function opening(dt) {
    const t = clock.update(dt);
    if (clock.settled) {
      robot.object.position.set(robotHome.x, 0, robotHome.z);
      robot.object.rotation.set(0, robotHome.yaw, 0);
      return;
    }
    // The skier runs in from the sledging hill and turns to face the child.
    const step = smooth(win(t, S.walk)), turn = smooth(win(t, [S.walk[1] - .8, S.walk[1] + .2]));
    Object.assign(kid.travel, { weight: 1,
      x: KID_FROM.x + (kidHome.x - KID_FROM.x) * step, z: KID_FROM.z + (kidHome.z - KID_FROM.z) * step,
      yaw: heading(KID_FROM, kidHome) * (1 - turn) + kidHome.yaw * turn,
      walk: hold(t, S.walk, .45), wave: hold(t, S.wave, .7) });
    // The robot follows, slipping a little on the snow.
    const roll = smooth(win(t, S.roll)), face = smooth(win(t, [S.roll[1] - .8, S.roll[1] + .2]));
    robot.object.position.set(ROBOT_FROM.x + (robotHome.x - ROBOT_FROM.x) * roll, 0, ROBOT_FROM.z + (robotHome.z - ROBOT_FROM.z) * roll);
    robot.object.rotation.set(0, heading(ROBOT_FROM, robotHome) * (1 - face) + robotHome.yaw * face,
      .2 * Math.sin(Math.PI * 2 * win(t, [6, 8])) * Math.sin(Math.PI * win(t, [6, 8])));
    if (clock.passed(S.walk[0])) sound('sledSwoosh');
    if (clock.passed(S.wave[0])) sound('kidHello');
    if (clock.passed(S.alien)) alien.onTap();
  }

  function update(dt) {
    time += dt;
    opening(dt);
    reveal.update(dt);
    animateLetters();
    life.update(dt);
    set.snowfall.update(time);
    for (const figure of cast) figure.update(dt);
  }
  function reset() { time = 0; clock.reset(); reveal.reset(); life.reset(); for (const figure of cast) figure.reset(); update(0); }
  reset();
  mergeRigidParts(THREE, scene);
  return createStoryScene({ ...metadata.scenes[3], ...SNOW_POSE, renderScene: scene, intro: SNOW_INTRO }).complete({
    update, reset, music: MUSIC.snow,
    tapTargets: [...reveal.targets, ...cast, ...life.targets].map(toTapTarget),
  });
}
