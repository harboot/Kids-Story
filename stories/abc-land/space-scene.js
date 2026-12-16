import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createStorySound, music } from './audio.js';
import { EYE, around, place } from './layout.js';
import { metadata } from './metadata.js';
import { createMoonBase } from './base-buildings.js';
import { createBaseGags } from './base-gags.js';
import { CAST_LAYOUT, createAlien, createKid, createRobot } from './characters.js';
import { resetTravel } from '../../core/story-travel.js';
import { LETTER_COLORS, createLetterObjects } from './letter-objects.js';
import { createLetterReveal } from './letter-reveal.js';
import { createMoonSurface, createSkyBodies, createStarDome, moonGround } from './moon-base.js';

// Scene 1, "Letters in Space": the child stands on a landing deck on the Moon and
// turns all the way round in place (rotateInPlace), looking for A, B, C, D and E.
const LOOK_DOWN = 5 * Math.PI / 180;
export const SPACE_POSE = Object.freeze({
  position: [0, EYE, 0],
  target: [0, EYE - Math.tan(LOOK_DOWN) * 10, -10],
  framing: { verticalFov: 60, maxDistanceScale: 1 },
  rotateInPlace: true,
  lookUpLimit: 60,
  lookDownLimit: 25,
});
export const SPACE_LAYOUT = Object.freeze({
  rocket: around(0, 8),
});
export const spaceGround = moonGround;
// The sound each letter thing makes when it reacts.
const THINGS = Object.freeze({ A: 'houseLights', B: 'tankHiss', C: 'moonTwinkle', D: 'dishBeep', E: 'panelWhirr' });
// The opening: the astronaut's rocket comes down out of the stars onto the landing
// pad, dust puffs up, the hatch opens, the little astronaut walks over to stand
// beside the child and waves; the camera follows and ends on the child's eye.
export const SPACE_STEPS = Object.freeze({
  descent: [0, 5.6], flame: [0, 5.9], dust: [5.2, 7.4], hatch: [6, 6.8],
  out: 6.4, walk: [6.6, 9.4], wave: [9.4, 11.2], settle: 12,
});
const HOP_OUT = around(-4, 6.6), CAST_HOME = CAST_LAYOUT.kid;
export const SPACE_INTRO = Object.freeze({
  duration: 12, absolute: true,
  keys: [
    { t: 0, look: [0, 27, -8], angle: .35, distance: 13, height: -3 },
    { t: 3, look: [0, 14, -8], angle: .28, distance: 11, height: -.5 },
    { t: 5.6, look: [0, 2.2, -8], angle: .15, distance: 8.5, height: .9 },
    { t: 8, look: [-.6, 1.1, -5.2], angle: -.25, distance: 4.6, height: 1 },
    { t: 10.4, look: [-1, 1.15, -3.5], angle: .05, distance: 3.1, height: .5 },
  ],
});
// Where the rocket is during its landing (0 = on the pad), for the opening and its test.
export const rocketHeight = t => 30 * (1 - smooth(span(t, SPACE_STEPS.descent)));

function createRocket(THREE, kit, parent) {
  const { mesh, matte, round } = kit;
  const rocket = addGroup(THREE, parent, 'Landing rocket');
  const white = matte(0xeef0f6), orange = matte(0xf07a2e), glass = matte(0x6fc6ff);
  const body = addGroup(THREE, rocket, 'Rocket body');
  mesh(new THREE.CylinderGeometry(.62, .7, 2.6, 12), white, 0, 1.9, 0, 1, 1, 1, body);
  mesh(new THREE.ConeGeometry(.62, 1.2, 12), orange, 0, 3.8, 0, 1, 1, 1, body);
  mesh(round, glass, 0, 2.5, .58, .26, .26, .1, body);
  for (let i = 0; i < 3; i++) {
    const fin = addGroup(THREE, body, `Fin ${i + 1}`, 0, 0, 0, Math.PI / 3 + i * Math.PI * 2 / 3);
    mesh(kit.box, orange, 0, .9, .78, .1, 1, .55, fin);
  }
  const puff = new THREE.MeshLambertMaterial({ color: 0xdfe3ee, transparent: true, opacity: 0 });
  const cloud = addGroup(THREE, rocket, 'Rocket puff');
  for (let i = 0; i < 5; i++) mesh(round, puff, Math.cos(i * 1.3) * .6, .35, Math.sin(i * 1.3) * .6, .45, .3, .45, cloud).name = `Puff ${i + 1}`;
  // The hatch at the front opens down into a little ramp.
  const hatch = addGroup(THREE, body, 'Rocket hatch', 0, .62, .66);
  mesh(kit.box, matte(0xc9ced9), 0, .37, 0, .5, .74, .06, hatch);
  mesh(kit.box, orange, 0, .37, .035, .36, .05, .02, hatch);
  // The flame under the rocket while it comes down.
  const fire = new THREE.MeshBasicMaterial({ color: 0xffa13a, fog: false });
  const flame = addGroup(THREE, rocket, 'Rocket flame', 0, .5, 0);
  mesh(new THREE.ConeGeometry(.42, 1.6, 10), fire, 0, -.8, 0, 1, 1, 1, flame).rotation.x = Math.PI;
  mesh(new THREE.ConeGeometry(.22, .9, 8), new THREE.MeshBasicMaterial({ color: 0xfff2a8, fog: false }), 0, -.45, 0, 1, 1, 1, flame).rotation.x = Math.PI;
  return { rocket, body, cloud, puff, hatch, flame };
}

export function createSpaceScene({ THREE, scene, audio, badge, reducedMotion = () => false }) {
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const sound = createStorySound(audio);
  createMoonSurface(THREE, scene, kit);
  createStarDome(THREE, scene);
  const sky = createSkyBodies(THREE, scene, kit);
  const base = createMoonBase(THREE, scene, kit);
  const gags = createBaseGags(THREE, base, sky, sound);
  const astronaut = createKid(THREE, scene, kit, sound, { theme: 'space' });
  const robot = createRobot(THREE, scene, kit, sound, { theme: 'space' });
  const alien = createAlien(THREE, scene, kit, sound, { theme: 'space', peek: true });
  const cast = [astronaut, robot, alien];

  const letters = createLetterObjects(THREE, scene, kit);
  const reveal = createLetterReveal(THREE, scene, letters, { sound, audio, badge, onFound: letter => { sound(THINGS[letter]); astronaut.cheer(); robot.signal(LETTER_COLORS[letter]); } });
  const [A, B, C, D, E] = letters;
  const glow = new THREE.Color(), warm = new THREE.Color(0xffc45a), moonGlow = C.glow.emissive.clone(), dishOff = new THREE.Color(0), dishOn = new THREE.Color(0x2bd94a);

  // Each letter thing's own reaction, timed from its reveal (seconds, -1 when idle).
  function animateLetters() {
    const a = reveal.time('A');
    A.lights.emissive.copy(glow.set(0).lerp(warm, a < 0 ? 0 : hold(a, [.2, 2.4], .3)));
    const b = reveal.time('B');
    B.puffs.forEach((puff, i) => {
      const p = b < 0 ? -1 : (b - .25 - i * .3) / 1.4;
      puff.visible = p > 0 && p < 1;
      if (!puff.visible) return;
      puff.position.set(-.6 + .35 * p * (i % 2 ? 1 : -1), 5.3 + 1.4 * p, 0);
      puff.scale.setScalar(.25 + .6 * p);
    });
    B.steam.opacity = b < 0 ? 0 : .75 * hold(b, [.25, 2.4], .4);
    const c = reveal.time('C');
    const twinkle = c < 0 ? 0 : Math.sin(Math.PI * span(c, [0, 2.6]));
    C.group.scale.setScalar(1 + .12 * twinkle);
    C.glow.emissive.copy(moonGlow).lerp(warm, .7 * twinkle);
    const d = reveal.time('D');
    D.dish.rotation.z = d < 0 ? 0 : .28 * Math.sin(Math.PI * smooth(span(d, [.2, 2.4])));
    D.light.emissive.copy(d >= 0 && Math.floor(d / .35) % 2 === 0 ? dishOn : dishOff);
    const e = reveal.time('E');
    E.panels.forEach((panel, i) => { panel.rotation.x = e < 0 ? 0 : Math.PI * 2 * smooth(span(e, [.2 + i * .25, 1.6 + i * .25])); });
  }

  const rocket = createRocket(THREE, kit, scene);
  place(rocket.rocket, SPACE_LAYOUT.rocket);
  const puffing = createActionClock(2.2);
  const S = SPACE_STEPS, home = SPACE_LAYOUT.rocket, walkFrom = HOP_OUT, walkTo = CAST_HOME;
  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !astronaut.busy,
    onSettle: () => { resetTravel(astronaut.travel); } });
  let time = 0;

  function opening(dt) {
    const t = clock.update(dt);
    const landed = clock.settled;
    rocket.rocket.position.y = landed ? 0 : rocketHeight(t);
    const burning = landed ? 0 : 1 - smooth(span(t, [S.flame[1] - .6, S.flame[1]]));
    rocket.flame.visible = burning > .01;
    rocket.flame.scale.set(burning, burning * (1 + .12 * Math.sin(time * 23)), burning);
    rocket.hatch.rotation.x = 2.1 * (landed ? 1 : smooth(span(t, S.hatch)));
    const dust = landed ? 0 : Math.sin(Math.PI * span(t, S.dust));
    const travel = astronaut.travel;
    astronaut.object.visible = landed || t >= S.out;
    if (landed) return dust;
    const step = smooth(span(t, S.walk));
    Object.assign(travel, { weight: 1, x: walkFrom.x + (walkTo.x - walkFrom.x) * step, z: walkFrom.z + (walkTo.z - walkFrom.z) * step,
      yaw: t < S.walk[1] ? Math.atan2(walkTo.x - walkFrom.x, walkTo.z - walkFrom.z) * (1 - smooth(span(t, [S.walk[1] - .8, S.walk[1] + .2]))) + walkTo.yaw * smooth(span(t, [S.walk[1] - .8, S.walk[1] + .2])) : walkTo.yaw,
      walk: hold(t, S.walk, .45), wave: hold(t, S.wave, .7) });
    if (clock.passed(.2)) sound('rocketDescent');
    if (clock.passed(S.descent[1] - .1)) sound('rocketLand');
    if (clock.passed(S.wave[0])) sound('kidHello');
    return dust;
  }

  function update(dt) {
    time += dt;
    const dust = opening(dt);
    reveal.update(dt);
    animateLetters();
    gags.update(dt);
    for (const figure of cast) figure.update(dt);
    const t = puffing.update(dt);
    const k = Math.max(t < 0 ? 0 : Math.sin(Math.PI * smooth(span(t, [0, 2.2]))), dust);
    rocket.puff.opacity = .8 * k;
    rocket.cloud.scale.setScalar(dust > 0 ? 1 + 1.6 * dust : .6 + .8 * smooth(span(t < 0 ? 0 : t, [0, 2.2])));
    rocket.body.position.y = .05 * (t < 0 ? 0 : Math.sin(Math.PI * smooth(span(t, [0, 2.2]))));
  }
  function reset() { time = 0; clock.reset(); puffing.reset(); reveal.reset(); gags.reset(); for (const figure of cast) figure.reset(); update(0); }
  reset();
  mergeRigidParts(THREE, scene);
  return createStoryScene({ ...metadata.scenes[0], ...SPACE_POSE, renderScene: scene, intro: SPACE_INTRO }).complete({
    update, reset, music,
    tapTargets: [
      ...reveal.targets, ...cast, ...gags.targets,
      { id: 'rocket', object: rocket.rocket, hit: createHitBox(THREE, rocket.rocket, { y: 2.2, radius: 1.6 }),
        onTap() { puffing.start(); sound('rocketPuff'); } },
    ].map(toTapTarget),
  });
}
