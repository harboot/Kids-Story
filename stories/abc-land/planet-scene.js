import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createStoryClock, hold, smooth, span } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createAlien, createKid, createRobot } from './characters.js';
import { EYE, around, LOOK_UP_LIMIT } from './layout.js';
import { LETTER_COLORS, createLetterObjects } from './letter-objects.js';
import { createLetterReveal } from './letter-reveal.js';
import { metadata } from './metadata.js';
import { PLANET_BUILDERS, PLANET_LETTERS } from './planet-letters.js';
import { createPlanetLife } from './planet-life.js';
import { PLANET_SPOTS, createPlanetSet, planetGround } from './planet-set.js';

// A window's progress clamped to 0..1 (`span` itself is not clamped).
const win = (t, w) => Math.max(0, Math.min(1, span(t, w)));

// Scene 5, "Letters on the Alien Planet": the alien invited its friends home. The
// child stands on a glowing landing pad in the alien village and turns all the way
// round, looking for S, T, U and V. The user left the theme open ("buat sesuai yg
// seru, baru, mungkin rumah alien", 2026-12-18).
const LOOK_DOWN = 5 * Math.PI / 180;
export const PLANET_POSE = Object.freeze({
  position: [0, EYE, 0],
  target: [0, EYE - Math.tan(LOOK_DOWN) * 10, -10],
  framing: { verticalFov: 60, maxDistanceScale: 1 },
  rotateInPlace: true,
  lookUpLimit: LOOK_UP_LIMIT,
  lookDownLimit: 25,
});
export const PLANET_CAST = Object.freeze({
  kid: { ...around(-16, 3.6), yaw: around(-16, 3.6).yaw - .35 },
  robot: around(14, 3.4),
  alien: around(118, 7.6),
});
export { planetGround };
const THINGS = Object.freeze({ S: 'wormGiggle', T: 'scooterHover', U: 'magnetZap', V: 'crystalChime' });

// The opening: the friends' flying saucer comes down out of the pink sky onto the
// plaza in a soft beam, its hatch lowers, the kid walks over to stand beside the child,
// the robot rolls after, and the alien hops about in front of its house to welcome them.
export const PLANET_STEPS = Object.freeze({
  descent: [0, 5.4], hatch: [5.8, 6.6], out: 6.3, walk: [6.5, 9.4], roll: [7, 9.8], wave: [9.4, 11.2], alien: [9.6, 10.9], settle: 12,
});
const HOP_OUT = around(-3, 7.4), ROBOT_FROM = around(4, 7.6);
export const saucerHeight = t => 25 * (1 - smooth(win(t, PLANET_STEPS.descent)));
export const PLANET_INTRO = Object.freeze({
  duration: 12, absolute: true,
  keys: [
    { t: 0, look: [0, 22, -9], angle: .3, distance: 12, height: -3 },
    { t: 3, look: [0, 12, -9], angle: .25, distance: 10, height: -.5 },
    { t: 5.6, look: [0, 2.2, -9], angle: .15, distance: 8, height: .9 },
    { t: 8, look: [-.6, 1.1, -5.2], angle: -.25, distance: 4.6, height: 1 },
    { t: 10.4, look: [-1, 1.15, -3.5], angle: .05, distance: 3.1, height: .5 },
  ],
});

export function createPlanetScene({ THREE, scene, audio, badge, reducedMotion = () => false }) {
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const sound = createStorySound(audio);
  const set = createPlanetSet(THREE, scene, kit);
  const life = createPlanetLife(THREE, scene, kit, set, sound);
  const kid = createKid(THREE, scene, kit, sound, { theme: 'planet', spot: PLANET_CAST.kid });
  const robot = createRobot(THREE, scene, kit, sound, { theme: 'planet', spot: PLANET_CAST.robot });
  const alien = createAlien(THREE, scene, kit, sound, { theme: 'planet', spot: PLANET_CAST.alien, peek: false });
  const cast = [kid, robot, alien];

  const letters = createLetterObjects(THREE, scene, kit, { builders: PLANET_BUILDERS, layout: PLANET_LETTERS });
  const reveal = createLetterReveal(THREE, scene, letters, { sound, audio, badge, onFound: letter => { sound(THINGS[letter]); kid.cheer(); robot.signal(LETTER_COLORS[letter]); } });
  const [S, T, U, V] = letters;
  const rimIdle = T.rim.emissive.clone(), rimOn = new THREE.Color(0xff60d0);
  const glowIdle = V.glows.map(glow => glow.emissive.clone()), glowBright = new THREE.Color(0xffffff);
  const tips = [new THREE.Vector3(-.85, 2.75, 0), new THREE.Vector3(.85, 2.75, 0)];
  const saucer = life.saucer;
  const islandHeights = set.islands.children.map(island => island.position.y);
  let time = 0;

  // Each letter thing's own reaction, timed from its reveal (seconds, -1 when idle).
  function animateLetters() {
    const s = reveal.time('S');
    const wiggle = s < 0 ? .25 : 1;
    const amount = s < 0 ? 1 : Math.sin(Math.PI * win(s, [0, 2.5]));
    S.beads.forEach((bead, i) => {
      const [x, y] = S.base[i];
      const k = i / S.beads.length;
      bead.position.set(x + .1 * wiggle * amount * Math.sin(time * 4 - i * .6) * k, y, .06 * Math.sin(time * 2 + i * .5));
    });
    const [hx, hy] = S.base.at(-1);
    S.head.position.set(hx + .1 * wiggle * amount * Math.sin(time * 4 - S.beads.length * .6), hy, .05);
    S.head.rotation.z = s < 0 ? .05 * Math.sin(time * 1.3) : .3 * Math.sin(Math.PI * 4 * win(s, [.1, 2.3])) * Math.sin(Math.PI * win(s, [.1, 2.3]));
    const t = reveal.time('T');
    const lift = t < 0 ? 0 : Math.sin(Math.PI * smooth(win(t, [.1, 2.4])));
    T.scooter.position.y = 3.13 + 1.2 * lift + .03 * Math.sin(time * 2);
    T.scooter.rotation.y = Math.PI * 2 * smooth(win(t < 0 ? 0 : t, [.3, 2.2]));
    T.rim.emissive.copy(rimIdle).lerp(rimOn, t >= 0 && Math.floor(t / .25) % 2 === 0 ? 1 : 0);
    const u = reveal.time('U');
    U.rocks.forEach((rock, i) => {
      const home = U.home[i], tip = tips[i % 2];
      const go = u < 0 ? 0 : smooth(win(u, [.2 + i * .08, .8 + i * .08])) * (1 - smooth(win(u, [1.7, 2.5])));
      rock.position.set(home.x + (tip.x - home.x) * go, home.y + .1 * Math.sin(time * 1.5 + i) + (tip.y + (i < 2 ? .25 : .5) - home.y) * go, home.z + (tip.z - home.z) * go);
      rock.rotation.y = time * .5 + i;
    });
    const v = reveal.time('V');
    V.glows.forEach((glow, i) => glow.emissive.copy(glowIdle[i]).lerp(glowBright, v < 0 ? 0 : .7 * Math.max(0, Math.sin(Math.PI * 3 * win(v, [.1 + i * .2, 2.3 + i * .1])))));
  }

  const P = PLANET_STEPS, kidHome = PLANET_CAST.kid, robotHome = PLANET_CAST.robot;
  const clock = createStoryClock({ settle: P.settle, reducedMotion, ready: () => !kid.busy,
    onSettle: () => { resetTravel(kid.travel); } });
  const heading = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);

  function opening(dt) {
    const t = clock.update(dt);
    const landed = clock.settled;
    saucer.saucer.position.y = landed ? 0 : saucerHeight(t);
    saucer.hatch.rotation.x = .55 * (landed ? 1 : smooth(win(t, P.hatch)));
    saucer.beam.opacity = landed ? 0 : .35 * hold(t, [.5, 6], .6);
    kid.object.visible = landed || t >= P.out;
    if (landed) {
      robot.object.position.set(robotHome.x, 0, robotHome.z);
      robot.object.rotation.y = robotHome.yaw;
      robot.object.visible = true;
      return;
    }
    const step = smooth(win(t, P.walk)), turn = smooth(win(t, [P.walk[1] - .8, P.walk[1] + .2]));
    Object.assign(kid.travel, { weight: 1,
      x: HOP_OUT.x + (kidHome.x - HOP_OUT.x) * step, z: HOP_OUT.z + (kidHome.z - HOP_OUT.z) * step,
      yaw: heading(HOP_OUT, kidHome) * (1 - turn) + kidHome.yaw * turn,
      walk: hold(t, P.walk, .45), wave: hold(t, P.wave, .7) });
    robot.object.visible = t >= P.out + .4;
    const roll = smooth(win(t, P.roll)), face = smooth(win(t, [P.roll[1] - .8, P.roll[1] + .2]));
    robot.object.position.set(ROBOT_FROM.x + (robotHome.x - ROBOT_FROM.x) * roll, 0, ROBOT_FROM.z + (robotHome.z - ROBOT_FROM.z) * roll);
    robot.object.rotation.y = heading(ROBOT_FROM, robotHome) * (1 - face) + robotHome.yaw * face;
    if (clock.passed(.2)) sound('saucerLand');
    if (clock.passed(P.wave[0])) sound('kidHello');
    if (clock.passed(P.alien[0])) alien.onTap();
  }

  function update(dt) {
    time += dt;
    opening(dt);
    reveal.update(dt);
    animateLetters();
    life.update(dt);
    set.islands.children.forEach((island, i) => { island.position.y = islandHeights[i] + .4 * Math.sin(time * .5 + i); });
    for (const figure of cast) figure.update(dt);
  }
  function reset() { time = 0; clock.reset(); reveal.reset(); life.reset(); for (const figure of cast) figure.reset(); update(0); }
  reset();
  mergeRigidParts(THREE, scene);
  return createStoryScene({ ...metadata.scenes[4], ...PLANET_POSE, renderScene: scene, intro: PLANET_INTRO }).complete({
    update, reset, music: MUSIC.planet,
    tapTargets: [...reveal.targets, ...cast, ...life.targets].map(toTapTarget),
  });
}
