import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createStoryClock, hold, smooth, span } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createAlien, createKid, createRobot } from './characters.js';
import { FOREST_BUILDERS, FOREST_LETTERS } from './forest-letters.js';
import { createForestLife } from './forest-life.js';
import { FOREST_SPOTS, createForestSet, forestGround } from './forest-set.js';
import { EYE, around, LOOK_UP_LIMIT } from './layout.js';
import { LETTER_COLORS, createLetterObjects } from './letter-objects.js';
import { createLetterReveal } from './letter-reveal.js';
import { metadata } from './metadata.js';

// A window's progress clamped to 0..1 (`span` itself is not clamped).
const win = (t, w) => Math.max(0, Math.min(1, span(t, w)));

// Scene 2, "Letters in the Magic Forest": dusk in a mossy clearing. The child stands on
// a flat tree stump and turns all the way round, looking for F, G, H, I and J. The
// same three friends as in space, dressed for the forest (costumes.js `forest`).
const LOOK_DOWN = 5 * Math.PI / 180;
export const FOREST_POSE = Object.freeze({
  position: [0, EYE, 0],
  target: [0, EYE - Math.tan(LOOK_DOWN) * 10, -10],
  framing: { verticalFov: 60, maxDistanceScale: 1 },
  rotateInPlace: true,
  lookUpLimit: LOOK_UP_LIMIT,
  lookDownLimit: 25,
});
export const FOREST_CAST = Object.freeze({
  kid: { ...around(-16, 3.6), yaw: around(-16, 3.6).yaw - .35 },
  robot: around(14, 3.4),
  alien: FOREST_SPOTS.stump,
});
export { forestGround };
const THINGS = Object.freeze({ F: 'signSpin', G: 'rootBloom', H: 'bridgeSway', I: 'capBounce', J: 'hookSplash' });

// The opening: the camera comes down out of the dusk sky over the treetops into the
// clearing with the fireflies; the little explorer walks in along the path with the
// lantern, the robot rolls after, the explorer waves beside the child, and the alien
// pops out of its hollow stump. It ends on the child's eye looking at 0°.
export const FOREST_STEPS = Object.freeze({
  walk: [3.6, 9], roll: [4.2, 9.6], wave: [9.2, 11.2], alien: 9.8, settle: 12,
});
const KID_FROM = around(-2, 15), ROBOT_FROM = around(5, 16.5);
export const FOREST_INTRO = Object.freeze({
  duration: 12, absolute: true,
  keys: [
    { t: 0, look: [0, 6, -14], angle: 0, distance: 12, height: 16 },
    { t: 3, look: [0, 3, -12], angle: .2, distance: 10, height: 8 },
    { t: 6, look: [-.3, 1.2, -9], angle: .1, distance: 6.5, height: 2 },
    { t: 8.6, look: [-.8, 1.1, -4.2], angle: -.3, distance: 4, height: .8 },
    { t: 10.4, look: [-1, 1.15, -3.5], angle: .05, distance: 3.1, height: .5 },
  ],
});

export function createForestScene({ THREE, scene, audio, badge, reducedMotion = () => false }) {
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const sound = createStorySound(audio);
  const set = createForestSet(THREE, scene, kit);
  const life = createForestLife(THREE, scene, kit, set, sound);
  const kid = createKid(THREE, scene, kit, sound, { theme: 'forest', spot: FOREST_CAST.kid });
  const robot = createRobot(THREE, scene, kit, sound, { theme: 'forest', spot: FOREST_CAST.robot });
  const alien = createAlien(THREE, scene, kit, sound, { theme: 'forest', spot: FOREST_CAST.alien, peek: true });
  const cast = [kid, robot, alien];

  const letters = createLetterObjects(THREE, scene, kit, { builders: FOREST_BUILDERS, layout: FOREST_LETTERS });
  const reveal = createLetterReveal(THREE, scene, letters, { sound, audio, badge, onFound: letter => { sound(THINGS[letter]); kid.cheer(); robot.signal(LETTER_COLORS[letter]); } });
  const [F, G, H, I, J] = letters;
  const lanternOff = H.glass.emissive.clone(), lanternOn = new THREE.Color(0xffb84a);
  const spotsIdle = I.spots.emissive.clone(), spotsBright = new THREE.Color(0xfff0ff);
  const goldIdle = J.gold.emissive.clone(), goldBright = new THREE.Color(0xc89a20);
  let time = 0;

  // Each letter thing's own reaction, timed from its reveal (seconds, -1 when idle).
  function animateLetters() {
    const f = reveal.time('F');
    F.boards.forEach((board, i) => { board.rotation.y = f < 0 ? 0 : Math.PI * 2 * smooth(win(f, [.2 + i * .2, 1.8 + i * .2])); });
    const g = reveal.time('G');
    G.flowers.forEach((flower, i) => { flower.scale.setScalar(g < 0 ? 1 : 1 + .7 * Math.sin(Math.PI * smooth(win(g, [.1 + i * .08, 2 + i * .08])))); });
    G.flying.forEach((petal, i) => {
      const p = g < 0 ? -1 : win(g, [.4 + i * .1, 2.2 + i * .05]);
      petal.visible = p > 0 && p < 1;
      if (!petal.visible) return;
      const flower = G.flowers[i % G.flowers.length].position;
      petal.position.set(flower.x + (i % 2 ? .6 : -.6) * p, flower.y + 1.6 * p, flower.z + .3);
      petal.rotation.z = 4 * p;
    });
    const h = reveal.time('H');
    const sway = h < 0 ? 0 : Math.sin(Math.PI * 4 * win(h, [.1, 2.5])) * (1 - win(h, [.1, 2.5]));
    H.bridge.rotation.x = .12 * sway;
    H.lantern.rotation.x = -.25 * sway;
    H.glass.emissive.copy(lanternOff).lerp(lanternOn, h < 0 ? 0 : hold(h, [.2, 2.5], .3));
    const i = reveal.time('I');
    const bounce = i < 0 ? 0 : Math.abs(Math.sin(Math.PI * 3 * smooth(win(i, [.1, 2.3])))) * (1 - .6 * win(i, [.1, 2.3]));
    I.cap.position.y = 3.15 + .35 * bounce;
    I.cap.scale.set(1 + .08 * bounce, 1 - .12 * bounce, 1 + .08 * bounce);
    I.spots.emissive.copy(spotsIdle).lerp(spotsBright, i < 0 ? 0 : (Math.floor(i / .25) % 2 ? .3 : 1) * hold(i, [0, 2.5], .3));
    const j = reveal.time('J');
    J.hook.rotation.z = j < 0 ? .03 * Math.sin(time * .9) : .12 * Math.sin(Math.PI * 2 * win(j, [.1, 2.5])) * (1 - win(j, [.1, 2.5]));
    J.gold.emissive.copy(goldIdle).lerp(goldBright, j < 0 ? .3 + .3 * Math.sin(time * 1.2) : 1);
    const leap = j < 0 ? -1 : win(j, [.9, 1.9]);
    J.fish.visible = leap > 0 && leap < 1;
    J.fish.position.set(.9 - 1.6 * leap, .1 + 1.5 * Math.sin(Math.PI * leap), -1.2);
    J.fish.rotation.z = .9 - 1.8 * leap;
  }

  const S = FOREST_STEPS, kidHome = FOREST_CAST.kid, robotHome = FOREST_CAST.robot;
  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !kid.busy,
    onSettle: () => { resetTravel(kid.travel); } });
  const heading = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);

  function opening(dt) {
    const t = clock.update(dt);
    if (clock.settled) {
      robot.object.position.set(robotHome.x, 0, robotHome.z);
      robot.object.rotation.y = robotHome.yaw;
      return;
    }
    // The explorer walks in along the path and turns to face the child.
    const step = smooth(win(t, S.walk)), turn = smooth(win(t, [S.walk[1] - .8, S.walk[1] + .2]));
    Object.assign(kid.travel, { weight: 1,
      x: KID_FROM.x + (kidHome.x - KID_FROM.x) * step, z: KID_FROM.z + (kidHome.z - KID_FROM.z) * step,
      yaw: heading(KID_FROM, kidHome) * (1 - turn) + kidHome.yaw * turn,
      walk: hold(t, S.walk, .45), wave: hold(t, S.wave, .7) });
    // The robot rolls after it.
    const roll = smooth(win(t, S.roll)), face = smooth(win(t, [S.roll[1] - .8, S.roll[1] + .2]));
    robot.object.position.set(ROBOT_FROM.x + (robotHome.x - ROBOT_FROM.x) * roll, 0, ROBOT_FROM.z + (robotHome.z - ROBOT_FROM.z) * roll);
    robot.object.rotation.y = heading(ROBOT_FROM, robotHome) * (1 - face) + robotHome.yaw * face;
    if (clock.passed(S.walk[0])) sound('forestWalk');
    if (clock.passed(S.wave[0])) sound('kidHello');
    if (clock.passed(S.alien)) alien.onTap();
  }

  function update(dt) {
    time += dt;
    opening(dt);
    reveal.update(dt);
    animateLetters();
    life.update(dt);
    set.fireflies.update(time);
    for (const figure of cast) figure.update(dt);
  }
  function reset() { time = 0; clock.reset(); reveal.reset(); life.reset(); for (const figure of cast) figure.reset(); update(0); }
  reset();
  mergeRigidParts(THREE, scene);
  return createStoryScene({ ...metadata.scenes[1], ...FOREST_POSE, renderScene: scene, intro: FOREST_INTRO }).complete({
    update, reset, music: MUSIC.forest,
    tapTargets: [...reveal.targets, ...cast, ...life.targets].map(toTapTarget),
  });
}
