import { addGroup } from '../../core/geometry.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createShadowClock } from '../../core/shadow-clock.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createHomeFilm, HOME_FILM as F } from './home-watch.js';
import { addShortHair, createPerson } from './characters.js';
import { addMoon } from './climb-dusk.js';
import { closeUpPlan, createCloseUps } from './closeups.js';
import { createCottageGarden, gardenGround, moveGardenAir } from './garden.js';
import { createHorse, createRiders } from './horse.js';
import { addString, createLanterns, stringSpots } from './lanterns.js';
import { metadata } from './metadata.js';
import { createPainter } from './painted.js';
import { addSkyDome, addStars } from './sky.js';

// Scene 10: scene 1's cottage and garden, years later, at sunset. Rapunzel and the prince
// ride up the lane. Her mother and father look up, cannot believe it, and run; Rapunzel
// jumps down and all three hug. The prince bows to them and is welcomed. Night falls, the
// lanterns light one by one over the yard and along the garden wall, there is cake, and
// Rapunzel and the prince dance. The lanterns stay on their strings (no floating sky
// lanterns, which belong to a film). The camera stands in the yard and turns in place,
// looking the other way from scene 1.
/** The film's script, in its own seconds. */
export const HOME_STEPS = Object.freeze({
  ride: [-.6, 8], there: [8, 12.4], notice: [13.6, 24.6], parents: [25.2, 29.2], herDown: [24.8, 26], run: [26, 29.4], hug: [29.3, 42.9],
  hisDown: [31, 32.2], hisWalk: [32.4, 36], welcome: [43.6, 49.4], dusk: [46, 57], lights: [50.4, 57],
  part: [51.2, 55], dance: [63.6, 76], settle: 80,
});
const S = HOME_STEPS;
export const HOME_LAYOUT = Object.freeze({
  horse: { path: [[-1.2, 0, 9], [-.5, 0, 5.8], [-.45, 0, 4.4], [-.3, 0, 3.4]] },
  mother: { door: [-4.1, 0, -.2], hug: [-1.5, 0, .45], party: [-1.9, 0, -.95] },
  father: { door: [-4.5, 0, .4], hug: [-1.95, 0, .75], party: [-2.45, 0, -.1] },
  rapunzel: { down: [-.85, 0, 2.6 + .45], hug: [-1.5, 0, 1] },
  prince: { down: [.45, 0, 3], greet: [-.75, 0, 1.75] },
  dance: { centre: [-.85, 0, 1.15], radius: .42, start: -2.4 },
  posts: [[.1, 0, -1.15], [-1.4, 0, 4.6], [-4.4, 0, 3.8]],
  table: [-.95, 0, -1.25],
});
const L = HOME_LAYOUT;
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const turnPart = (from, to, k) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * k;
export const HOME_POSE = {
  position: [2.6, 1.9, 1.5], target: [-1.35, 1.5, .4],
  framing: { verticalFov: 58, maxDistanceScale: 1 }, rotateInPlace: true, lookUpLimit: 60,
};
const ride = createPathMover(L.horse.path);
const HORSE_STOP = L.horse.path.at(-1), RIDE_START = ride.progress(0), RIDE_END = ride.progress(1).yaw;
const paths = {
  mother: createPathMover([L.mother.door, [-2.6, 0, .1], L.mother.hug]),
  father: createPathMover([L.father.door, [-3.1, 0, .75], L.father.hug]),
  // Round the well, which stands west of the lane.
  rapunzel: createPathMover([L.rapunzel.down, [-.75, 0, 1.9], L.rapunzel.hug]),
  // Round the front of the horse.
  prince: createPathMover([L.prince.down, [.35, 0, 1.75], L.prince.greet]),
};
const toCamera = spot => yawTo(spot, HOME_POSE.position);
const dancer = (a, side) => {
  const { centre: c, radius: r } = L.dance;
  return [c[0] + side * r * Math.sin(a), 0, c[2] + side * r * Math.cos(a)];
};
/** Where each of them stands once the dance is over (turned a little toward the camera). */
export const HOME_REST = Object.freeze({
  rapunzel: { spot: dancer(L.dance.start, 1), yaw: turnPart(L.dance.start + Math.PI, toCamera(dancer(L.dance.start, 1)), .5) },
  prince: { spot: dancer(L.dance.start, -1), yaw: turnPart(L.dance.start, toCamera(dancer(L.dance.start, -1)), .6) },
  mother: { spot: L.mother.party, yaw: turnPart(yawTo(L.mother.party, L.dance.centre), toCamera(L.mother.party), .5) },
  father: { spot: L.father.party, yaw: turnPart(yawTo(L.father.party, L.dance.centre), toCamera(L.father.party), .5) },
});
const R = HOME_REST;

// The prince's story tap: he and Rapunzel dance once round, close by.
export const DANCE_REPLAY = Object.freeze({
  duration: 5, fromPose: true, absolute: true,
  keys: [
    { t: 1, look: [-.85, 1.45, 1.15], angle: 1.5, distance: 2.7, height: .25 },
    { t: 3.9, look: [-.85, 1.45, 1.15], angle: 1.3, distance: 2.6, height: .25 },
  ],
});
/** Close-ups of what is small or far from the camera's spot (closeups.js). */
const near = plan => closeUpPlan({ from: HOME_POSE, ...plan });
export const HOME_CLOSEUPS = Object.freeze({
  mother: near({ look: [-1.9, 1.35, -.95], angle: 1.15, distance: 2.1, height: .2 }),
  father: near({ look: [-2.45, 1.45, -.1], angle: 1.2, distance: 2.2, height: .2 }),
  horse: near({ look: [-.3, 1.3, 3.3], angle: 1.85, distance: 3.1, height: .4 }),
  'party-lanterns': near({ look: [-.55, 2.6, 1.4], angle: 1.45, distance: 2.5, height: -.45 }),
  'party-table': near({ look: [-.95, .95, -1.25], angle: 1.05, distance: 1.7, height: .65 }),
  well: near({ look: [-1.9, 1.25, 2.6], angle: 2, distance: 3, height: .8 }),
});
/** How far through [a, b] the time `t` is, 0..1. */
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
/** An even pace with a soft start and stop. */
const pace = u => (u < .9 ? u / .95 : 1 - (1 - u) ** 2 / .19);
const even = (u, e = .12) => (u < e ? u * u / (2 * e) : u > 1 - e ? 1 - e - (1 - u) ** 2 / (2 * e) : u - e / 2) / (1 - e);
const ROUNDS = 3; // times round in the film's dance
/** The height the camera must clear: the garden's, the lantern posts, the table and the haystack. */
export function homeGround(x, z) {
  for (const [px, , pz] of L.posts) if (Math.hypot(x - px, z - pz) < .3) return 3.1;
  if (Math.hypot(x - L.table[0], z - L.table[2]) < .7) return 1.1;
  if (Math.hypot(x - 3.7, z - 5.3) < 1.6) return 2;
  return gardenGround(x, z);
}

export function createHomeScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'home'),
    renderScene: scene, ...HOME_POSE });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, round, box } = kit;
  const lights = setupSceneLighting(THREE, scene, {
    sky: 0xf8c89a, fog: [26, 80], fogColor: 0xf4c49c,
    hemisphere: [0xffdcbc, 0x77706c, 1.7],
    sun: { color: 0xffbc7c, intensity: 1.9, position: [7, 5, 4] },
  });
  // Sunset at first; the dome, fog and lights darken to a clear blue night with stars.
  const sky = addSkyDome(THREE, scene, { top: 0x8c8cc8, horizon: 0xffc08a, below: 0xf4c49c,
    sun: { direction: [-1, .14, -.3], color: 0xfff0c8, glow: 0xffb468, size: 4.5 } });
  const stars = addStars(THREE, scene);
  const sunHeight = sky.sun.position.y;
  const domeDay = new THREE.Color(0xffffff), domeNight = new THREE.Color(0x4a4a80);
  const fogDay = new THREE.Color(0xf4c49c), fogNight = new THREE.Color(0x3c3c62);
  const sunDay = new THREE.Color(0xffbc7c), moonlight = new THREE.Color(0xa8b8f0);
  const sound = createStorySound(audio);
  const set = createCottageGarden(THREE, scene, kit);
  // The garden gate stands open for everyone now.
  set.door.rotation.y = -1.4;

  const mother = createPerson(THREE, scene, kit, 'mother', L.mother.door[0], L.mother.door[2], 0, sound);
  const father = createPerson(THREE, scene, kit, 'father', L.father.door[0], L.father.door[2], 0, sound);
  const rapunzel = createPerson(THREE, scene, kit, 'rapunzel', L.rapunzel.down[0], L.rapunzel.down[2], 0, sound, { tapSound: 'sing' });
  addShortHair(THREE, kit, rapunzel);
  const prince = createPerson(THREE, scene, kit, 'prince', L.prince.down[0], L.prince.down[2], 0, sound);
  const horse = createHorse(THREE, scene, kit, RIDE_START.position[0], RIDE_START.position[2], RIDE_START.yaw, sound);
  const place = createRiders(THREE, scene, horse, [prince, rapunzel]);

  // Posts and strings of lanterns over the yard, more along the garden wall and the lane.
  const party = addGroup(THREE, scene, 'Party strings');
  const tops = L.posts.map(([x, , z]) => [x, 3, z]);
  // Posts wound with a ribbon, a ring of flowers under the golden knob.
  const posts = createPainter(THREE), petal = new THREE.SphereGeometry(1, 7, 5), wind = new THREE.CylinderGeometry(.062, .062, .05, 8);
  for (const [x, , z] of L.posts) {
    posts.add(new THREE.CylinderGeometry(.05, .065, 3, 8), 0x6b4a34, { at: [x, 1.5, z] }).add(new THREE.SphereGeometry(.09, 10, 8), 0xd6aa55, { at: [x, 3.06, z] }).add(petal, 0x7a6a58, { at: [x, .03, z], scale: [.2, .08, .2] });
    for (let k = 0; k < 9; k++) posts.add(wind, k % 2 ? 0xe86a8a : 0xfff0e0, { at: [x, .5 + k * .24, z], turn: [k, 0, .5], scale: [1.08, 1, 1.08] });
    for (let k = 0; k < 10; k++) { const a = k * .628; posts.add(petal, k % 2 ? 0x5a8a44 : [0xf8a6c8, 0xfff4e4, 0xf2d060][k % 3], { at: [x + Math.cos(a) * .1, 2.82 + .03 * (k % 2), z + Math.sin(a) * .1], scale: [.055, .045, .055] }); }
  }
  posts.mesh('Party posts', party);
  const eaves = [[-2.5, 2.6, -1.86], [-5.7, 2.6, -.7]];
  const spots = [];
  for (const [a, b, count] of [[eaves[0], tops[0], 6], [tops[0], tops[1], 8], [tops[1], tops[2], 5], [tops[2], eaves[1], 6]]) {
    const along = stringSpots(a, b, count, .35);
    addString(THREE, kit, party, a, b, along);
    spots.push(...along);
  }
  for (let i = 0; i < 7; i++) if (i !== 4) spots.push([.4 + i * 1.15, 1.55, -1.7]);
  for (const [x, z] of [[1.6, .1], [.7, 5.2], [-2.6, 5.2], [-3.3, 2.6]]) spots.push([x, .45, z]);
  const lanterns = createLanterns(THREE, scene, spots);
  const lampLights = [[-1.2, 2.5, -.4], [-.9, 2.3, 2.2], [3.4, 1.9, -2.4]].map(([x, y, z]) => {
    const light = new THREE.PointLight(0xffb45a, 0, 8, 1.4);
    light.name = 'Lantern light';
    light.position.set(x, y, z);
    scene.add(light);
    return light;
  });
  // A little table with a cake, a pie and cups.
  const table = addGroup(THREE, scene, 'Party table', L.table[0], 0, L.table[2], .2);
  // A cloth that hangs over its edge, a cake of two tiers with cherries and candles, a
  // cherry pie, a jug, cups and a bunch of flowers.
  const feast = createPainter(THREE), slab = new THREE.BoxGeometry(1, 1, 1), drum = new THREE.CylinderGeometry(1, 1, 1, 18), berry = new THREE.SphereGeometry(1, 8, 6);
  for (const x of [-.47, .47]) for (const z of [-.23, .23]) feast.add(new THREE.CylinderGeometry(.04, .03, .72, 7), 0x7a5a3e, { at: [x, .36, z] });
  feast.add(slab, 0xfaf2e2, { at: [0, .74, 0], scale: [1.14, .035, .64] });
  for (const side of [-1, 1]) {
    feast.add(slab, 0xf2e6d0, { at: [0, .63, side * .325], turn: [0, side * -.08, 0], scale: [1.16, .22, .014] }).add(slab, 0xe86a8a, { at: [0, .535, side * .336], turn: [0, side * -.08, 0], scale: [1.16, .03, .016] });
    feast.add(slab, 0xf2e6d0, { at: [side * .575, .63, 0], turn: [0, 0, side * .08], scale: [.014, .22, .66] }).add(slab, 0xe86a8a, { at: [side * .586, .535, 0], turn: [0, 0, side * .08], scale: [.016, .03, .66] });
  }
  const cakeAt = [-.2, .77, 0], onCake = (r, y, a) => [cakeAt[0] + Math.cos(a) * r, cakeAt[1] + y, cakeAt[2] + Math.sin(a) * r];
  feast.add(drum, 0xffffff, { at: [-.2, .768, 0], scale: [.25, .015, .25] }).add(drum, 0xf8d4e2, { at: [-.2, .855, 0], scale: [.19, .16, .19] }).add(drum, 0xfff6e8, { at: [-.2, .995, 0], scale: [.125, .13, .125] });
  for (let k = 0; k < 14; k++) feast.add(berry, 0xfffaf2, { at: onCake(.185, .165, k * .449), scale: [.033, .03, .033] }).add(berry, k % 2 ? 0xf0a0bc : 0xfffaf2, { at: onCake(.19, .02, k * .449), scale: [.03, .024, .03] });
  for (let k = 0; k < 9; k++) feast.add(berry, 0xf0a0bc, { at: onCake(.12, .29, k * .698), scale: [.026, .022, .026] });
  for (let k = 0; k < 7; k++) feast.add(berry, 0xd02f35, { at: onCake(.152, .2, k * .898 + .2), scale: [.027, .027, .027] });
  const candles = [0, 1, 2].map(k => {
    const at = onCake(.065, .33, k * 2.094 + .4);
    feast.add(drum, [0xf2c94a, 0x8fb2e8, 0xe86a8a][k], { at, scale: [.011, .09, .011] });
    const flame = mesh(petal, new THREE.MeshBasicMaterial({ color: 0xffdf80 }), at[0], at[1] + .07, at[2], .013, .026, .013, table);
    flame.name = 'Candle flame';
    return flame;
  });
  feast.add(new THREE.CylinderGeometry(.16, .125, .06, 16), 0xc8863e, { at: [.24, .79, .08] }).add(drum, 0xb8323a, { at: [.24, .82, .08], scale: [.145, .01, .145] });
  for (let k = -2; k < 3; k++) for (const turn of [.6, .6 + Math.PI / 2]) feast.add(slab, 0xdba05a, { at: [.24 + Math.sin(turn) * k * .055, .828, .08 + Math.cos(turn) * k * .055], turn: [turn, 0, 0], scale: [.29 * Math.sqrt(1 - (k / 3) ** 2), .012, .022] });
  feast.add(new THREE.CylinderGeometry(.05, .075, .2, 12), 0x8fb2c8, { at: [.42, .86, -.17] }).add(new THREE.TorusGeometry(.05, .011, 5, 10), 0x8fb2c8, { at: [.5, .87, -.17] });
  for (const [x, z] of [[.05, -.2], [.16, -.2], [.46, .2]]) feast.add(new THREE.CylinderGeometry(.036, .028, .075, 10), 0xd8b070, { at: [x, .795, z] });
  for (let k = 0; k < 8; k++) feast.add(berry, [0xf8a6c8, 0xfff4e4, 0xf2d060, 0x5a8a44][k % 4], { at: [.42 + Math.cos(k * 2.4) * .05, .99 + (k % 3) * .03, -.17 + Math.sin(k * 2.4) * .05], scale: [.034, .03, .034] });
  feast.mesh('Party feast', table);
  const sparks = createSparkles(THREE, scene, { count: 48, name: 'Lantern sparks' });

  // The moon comes up behind the cottage when the sun has gone.
  const { moon } = addMoon(THREE, scene, 'Party moon', [-44, 24, 16], 2.6, { color: 0xfff6d8, ring: 0xaebbe8 });
  moon.lookAt(...HOME_POSE.position);

  // One soft shadow map over the yard.
  const { sun } = lights;
  sun.target.position.set(-1.4, .5, .8);
  sun.position.add(sun.target.position);
  scene.add(sun.target);
  for (const root of [mother.object, father.object, rapunzel.object, prince.object, horse.object, party, table, set.well]) root.traverse(node => {
    if (node.isMesh && node.material.visible !== false && !node.material.transparent && !node.material.isMeshBasicMaterial) node.castShadow = true;
  });
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 7, bottom: -7, near: .5, far: 24 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -.0006;
  sun.shadow.normalBias = .04;
  sun.shadow.intensity = .5;
  const shadows = createShadowClock(scene, sun);

  const clock = createStoryClock({ settle: S.settle, reducedMotion,
    ready: () => ![mother, father, rapunzel, prince].some(person => person.busy) });
  const danceAgain = createActionClock(DANCE_REPLAY.duration), rise = createActionClock(2.6), draw = createActionClock(2.5), glowUp = createActionClock(2.4);
  const closeUps = createCloseUps();
  const storyTap = createStoryTap({
    plan: DANCE_REPLAY,
    ready: () => clock.settled && !danceAgain.active && !closeUps.active,
    playing: () => danceAgain.active,
    start() { danceAgain.start(); closeUps.block(DANCE_REPLAY.duration); sound('joy'); },
    react() { prince.onTap(); },
  });
  const yaw = {};
  let idle = 0;
  // Turns a person toward `to` calmly; at once when the scene has settled without a dance.
  const face = (id, to, dt, speed = 3.6) => (yaw[id] = turnToward(yaw[id], to, dt, speed));

  // The story, played by the film (home-watch.js); at rest it is already over.
  let filmAt = 0, was = 0, trot = HORSE_STOP;

  function update(dt) {
    idle += dt;
    closeUps.update(dt);
    const showing = film.playing, t = showing ? filmAt : clock.update(dt), again = danceAgain.update(dt), settled = !showing;
    const passed = step => showing && was < step && t >= step;
    const quick = passed(F.welcome) ? 100 : dt;
    const act = (window, edge = .5) => (showing ? hold(t, window, edge) : 0);
    if (!reducedMotion()) {
      if (passed(.2) || passed(3.4)) sound('hooves');
      if (passed(F.door + .8)) sound('gasp');
      if (passed(S.hug[0])) sound('joy');
      if (passed(S.welcome[0] + .2)) sound('greet');
      if (passed(S.lights[0])) sound('lanterns');
      if (passed(S.dance[0]) || passed(S.dance[0] + 6)) sound('cradle');
      if (passed(F.together + .5)) sound('joy');
    }
    const between = (from, to, k) => from.map((v, i) => v + (to[i] - v) * k);
    const parting = settled ? 1 : smooth(part(t, S.part));

    // The horse carries them up the lane and waits, grazing.
    const r = ride.progress(settled ? 1 : pace(part(t, S.ride)));
    const horseYaw = r.yaw, travel = settled ? 0 : Math.hypot(r.position[0] - trot[0], r.position[2] - trot[2]);
    trot = r.position;
    horse.object.position.set(...r.position);
    horse.object.rotation.y = horseYaw;
    horse.pose(dt, { walk: .85 * act([S.ride[0] - 1, S.ride[1] - .3], .4), travel, graze: settled ? .5 : .5 * smooth(part(t, S.dusk)), alert: act([F.door - 1, F.hug], .8) });
    horse.object.updateMatrixWorld(true);

    // Mother and Father look up, run to her, and hug her; then they step back to watch.
    const noticing = act(S.notice, .6), running = act([S.parents[0], S.parents[1] - .2], .3);
    const hugging = act(S.hug, .6), welcoming = act(S.welcome, .5);
    const strolling = act([S.part[0], S.part[1] - .3], .4);
    const watching = settled || t >= S.part[1] - .4;
    const cheering = act([S.dance[0] + 1, S.settle + 1], .8);
    for (const [person, id, hugYaw] of [[mother, 'mother', 0], [father, 'father', Math.PI / 2]]) {
      const run = paths[id].progress(smooth(part(t, S.parents)));
      const spot = parting > 0 ? between(L[id].hug, L[id].party, parting) : run.position;
      const facing = watching ? R[id].yaw : t >= S.part[0] ? yawTo(L[id].hug, L[id].party)
        : t >= S.welcome[0] ? yawTo(L[id].hug, L.prince.greet) : t >= S.parents[1] - .4 ? hugYaw
          : t >= S.parents[0] ? run.yaw : yawTo(L[id].door, r.position);
      person.object.position.set(...spot);
      person.object.rotation.y = settled ? (yaw[id] = R[id].yaw) : face(id, facing, quick, 4);
      person.pose(dt, {
        walk: 1.2 * running + .6 * strolling, open: .5 * hugging + (id === 'father' ? .35 * welcoming : 0) + cheering * (.3 + .14 * Math.sin(idle * 5 + (id === 'father' ? 1 : 0))) + (id === 'father' ? .4 * act([F.wonder + 2.4, S.notice[1]], .6) : 0),
        cheek: id === 'mother' ? .8 * act([F.door + 2.4, S.parents[0]], .6) : 0, bow: .2 * hugging, lookUp: .15 * noticing,
        wave: id === 'father' ? .8 * act([F.run + .2, F.run + 1.2], .4) : 0, look: id === 'father' ? -.55 * act([F.wonder + .8, F.wonder + 2.4], .5) : .2 * cheering * Math.sin(idle * 1.3),
        expression: noticing > .4 && t < F.wonder + 3 ? 'surprised' : 'smile',
        talking: id === 'mother' ? act([F.wonder + .4, F.wonder + 2], .2) > .5 || act([F.girl + .4, F.girl + 4], .3) > .5 : act([S.welcome[0] + 2.4, S.welcome[1] - .4], .3) > .5,
      });
    }

    // The dance: once round their centre, facing each other.
    const turning = Math.max(act([S.dance[0] - .1, S.dance[1] - .4], .5), again < 0 ? 0 : hold(again, [.7, 4], .5));
    const u = again >= 0 ? smooth(part(again, [.8, 4.4])) : settled ? 0 : ROUNDS * even(part(t, S.dance));
    const angle = L.dance.start + u * Math.PI * 2, dancing = turning > .05;

    // Rapunzel jumps down, runs to her parents and hugs them, then dances.
    const herSeat = settled ? 0 : 1 - smooth(part(t, S.herDown));
    const herRun = paths.rapunzel.progress(smooth(part(t, S.run)));
    const herSpot = settled || t >= S.dance[0] ? dancer(angle, 1) : parting > 0 ? between(L.rapunzel.hug, R.rapunzel.spot, parting) : herRun.position;
    const herFacing = dancing ? angle + Math.PI : settled || t >= S.part[0] ? R.rapunzel.yaw
      : t >= S.welcome[0] ? yawTo(L.rapunzel.hug, L.prince.greet) : t >= S.run[1] - .4 ? Math.PI : herRun.yaw;
    face('rapunzel', herFacing, quick, 5);
    place(rapunzel, herSpot, yaw.rapunzel, herSeat, horseYaw);
    rapunzel.pose(dt, {
      ride: herSeat, walk: 1.3 * act([S.run[0], S.run[1] - .2], .3) + .5 * strolling + .6 * turning,
      open: Math.max(.5 * hugging, .4 * turning), bow: .15 * hugging, point: .9 * act(S.there, .6), wave: .8 * act([F.door - 1, F.wonder + 3], .7) + .8 * act([S.dance[1] + .8, S.settle + 1], .6),
      lookUp: .3 * act([S.lights[0] + 3, F.cake], .7), expression: 'smile', talking: act([S.there[0] + .1, S.there[0] + 3.4], .2) > .5 || act([F.girl + 4.2, F.welcome - .2], .2) > .5,
    });

    // The prince climbs down, comes round the horse, bows, and takes her hands.
    const hisSeat = settled ? 0 : 1 - smooth(part(t, S.hisDown));
    const hisWalk = paths.prince.progress(smooth(part(t, S.hisWalk)));
    const hisSpot = settled || t >= S.dance[0] ? dancer(angle, -1) : parting > 0 ? between(L.prince.greet, R.prince.spot, parting) : hisWalk.position;
    const hisFacing = dancing ? angle : settled || t >= S.part[0] ? R.prince.yaw
      : t >= S.hisWalk[1] - .4 ? yawTo(L.prince.greet, L.father.hug) : hisWalk.yaw;
    face('prince', hisFacing, quick, 5);
    place(prince, hisSpot, yaw.prince, hisSeat, horseYaw);
    prince.pose(dt, {
      ride: hisSeat, walk: .8 * act([S.hisWalk[0], S.hisWalk[1] - .2], .3) + .4 * strolling + .6 * turning,
      bow: 1.5 * act([S.welcome[0], S.welcome[0] + 2.6], .7), open: .4 * turning, lookUp: .3 * act([S.lights[0] + 3, F.cake], .7), look: .35 * act([S.there[0] + .6, F.door], .5),
      wave: .8 * act([S.dance[1] + 1.2, S.settle + 1], .6), expression: 'smile',
    });

    // Night falls and the lanterns light one by one. A tap lets them bob up, glowing.
    const night = settled ? 1 : smooth(part(t, S.dusk)), lit = settled ? 1 : part(t, S.lights);
    const up = rise.update(dt), lift = up < 0 ? 0 : hold(up, [0, 1.8], .7);
    lanterns.update(idle, lit, lift);
    if (rise.passed(.3)) for (const [x, y, z] of [spots[2], spots[8], spots[11]]) {
      sparks.emit({ x, y, z }, { amount: 7, spread: .9, speed: .5, size: .05, life: 1.6, tint: 0xffe08a });
    }
    lampLights.forEach((light, i) => { light.intensity = 9 * lit * (1 + .35 * lift + .03 * Math.sin(idle * 3 + i * 2)); });
    sky.dome.material.color.lerpColors(domeDay, domeNight, night);
    sky.sun.position.y = sunHeight - 26 * night;
    moon.position.y = -14 + 38 * smooth(part(night, [.35, 1]));
    stars.material.opacity = .9 * smooth(night * 2 - 1);
    scene.fog.color.lerpColors(fogDay, fogNight, night);
    scene.background.copy(scene.fog.color);
    lights.hemisphere.intensity = 1.7 - .45 * night;
    lights.sun.intensity = 1.9 - 1.1 * night;
    lights.sun.color.lerpColors(sunDay, moonlight, night);
    set.clouds.material.emissiveIntensity = 1 - .8 * night;
    moveGardenAir(set, idle, night);
    const d = draw.update(dt);
    set.bucket.position.y = 1.35 - .8 * (d < 0 ? 0 : hold(d, [0, 1.8], .6));
    // The candles flicker; a tap makes them flare with sparks.
    const c = glowUp.update(dt), flare = c < 0 ? 0 : hold(c, [0, 1.8], .5);
    candles.forEach((flame, i) => { flame.scale.set(.013 * (1 + .9 * flare), (.026 + .003 * Math.sin(idle * 9 + i * 2)) * (1 + 1.3 * flare), .013 * (1 + .9 * flare)); });
    if (glowUp.passed(.3)) sparks.emit({ x: L.table[0] - .2, y: 1.25, z: L.table[2] }, { amount: 12, spread: .3, speed: .45, size: .035, life: 1.3, tint: 0xffe08a });
    sparks.update(dt);
    shadows.update(dt);
    was = t;
  }

  function rewind() {
    filmAt = was = 0;
    trot = HORSE_STOP;
    shadows.reset();
    idle = 0;
    for (const id of Object.keys(R)) yaw[id] = R[id].yaw;
    for (const action of [clock, danceAgain, storyTap, closeUps, rise, draw, glowUp]) action.reset();
    for (const actor of [mother, father, rapunzel, prince, horse]) actor.reset();
    sparks.clear();
  }
  const film = createHomeFilm({ at: value => { filmAt = value; }, start() {
    rewind();
    yaw.mother = yawTo(L.mother.door, RIDE_START.position);
    yaw.father = yawTo(L.father.door, RIDE_START.position);
    yaw.rapunzel = yaw.prince = RIDE_END;
    trot = RIDE_START.position;
    update(0);
  } });
  function reset() {
    film.reset();
    rewind();
    clock.update(S.settle);
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  // A tap during a reaction only sounds again: starting over would make the thing jump.
  const play = (action, cue) => () => { if (!action.active) action.start(); sound(cue); };
  const close = (id, react) => closeUps.target(HOME_CLOSEUPS[id], react);
  return Object.assign(template.complete({
    update, reset, music: MUSIC.home,
    tapTargets: [
      { ...prince, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      rapunzel,
      { ...mother, ...close('mother', mother.onTap) }, { ...father, ...close('father', father.onTap) }, { ...horse, ...close('horse', horse.onTap) },
      { id: 'party-lanterns', object: lanterns.group, hit: lanterns.hits[9], ...close('party-lanterns', play(rise, 'lanterns')) },
      { id: 'party-table', object: table, hit: createHitBox(THREE, table, { radius: .55, y: .8 }), ...close('party-table', play(glowUp, 'joy')) },
      { id: 'well', object: set.well, hit: createHitBox(THREE, set.well, { radius: .9, y: 1 }), ...close('well', play(draw, 'well')) },
    ].map(toTapTarget),
  }), { watch: film });
}
