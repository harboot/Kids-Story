import { addGroup } from '../../core/geometry.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { addShortHair, createPerson } from './characters.js';
import { createCottageGarden, gardenGround, moveGardenAir } from './garden.js';
import { createHorse, createRiders } from './horse.js';
import { addString, createLanterns, stringSpots } from './lanterns.js';
import { metadata } from './metadata.js';
import { addSkyDome, addStars } from './sky.js';

// Scene 10: scene 1's cottage and garden, years later, at sunset. Rapunzel and the
// prince ride up the lane. Her mother and father look up, cannot believe it, and run;
// Rapunzel jumps down and all three hug (their faces from the side, about 2.5 s). The
// prince bows to them and is welcomed. Night falls, the lanterns light one by one over
// the yard and along the garden wall, and Rapunzel and the prince dance. The lanterns
// stay on their strings (no floating sky lanterns, which belong to a film). The camera
// stands in the yard and turns in place, looking the other way from scene 1.
export const HOME_STEPS = Object.freeze({
  ride: [.1, 2.9], notice: [1.3, 2.9], parents: [2.7, 5], herDown: [3, 3.8], run: [3.7, 5.2], hug: [5.1, 7.6],
  hisDown: [5, 5.8], hisWalk: [5.8, 7.2], welcome: [7.5, 9.1], dusk: [7.4, 10.8], lights: [8.7, 11.2],
  part: [9.1, 10.4], dance: [10.4, 13.2], settle: 13.5,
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

export const HOME_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // Rapunzel and the prince ride up the lane toward us.
    { t: 0, look: [-1, 2, 8.4], angle: 2.5, distance: 3.9, height: .15 },
    { t: 1.7, look: [-.4, 2, 5], angle: 2.3, distance: 3.6, height: .05 },
    // Mother and Father look up by the cottage and begin to run.
    { t: 3.2, look: [-3.6, 1.45, .05], angle: 1.25, distance: 3, height: .2 },
    // Rapunzel runs to them: her face.
    { t: 4.5, look: [-1.1, 1.45, 1.5], angle: 2, distance: 2.5, height: .15 },
    // The hug, all three close.
    { t: 5.7, look: [-1.6, 1.5, .73], angle: 1.6, distance: 2.1, height: .05 },
    { t: 7.2, look: [-1.6, 1.5, .73], angle: 1.35, distance: 1.95, height: .05 },
    // The prince bows, and they welcome him.
    { t: 8.4, look: [-1.4, 1.45, .95], angle: 1.35, distance: 3, height: .15 },
    // Night falls and the lanterns light over the yard.
    { t: 10, look: [-1.4, 2.15, .4], angle: 1.4, distance: 3.6, height: -.2 },
    // They dance.
    { t: 11.9, look: [-.9, 1.5, 1.1], angle: 1.45, distance: 2.9, height: .2 },
  ],
});
// The prince's story tap: he and Rapunzel dance once round, close by.
export const DANCE_REPLAY = Object.freeze({
  duration: 5, fromPose: true, absolute: true,
  keys: [
    { t: 1, look: [-.85, 1.45, 1.15], angle: 1.5, distance: 2.7, height: .25 },
    { t: 3.9, look: [-.85, 1.45, 1.15], angle: 1.3, distance: 2.6, height: .25 },
  ],
});
/** The height the camera must clear: the garden's, the lantern posts, the table and the haystack. */
export function homeGround(x, z) {
  for (const [px, , pz] of L.posts) if (Math.hypot(x - px, z - pz) < .3) return 3.1;
  if (Math.hypot(x - L.table[0], z - L.table[2]) < .7) return 1.1;
  if (Math.hypot(x - 3.7, z - 5.3) < 1.6) return 2;
  return gardenGround(x, z);
}

export function createHomeScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'home'),
    renderScene: scene, ...HOME_POSE, intro: HOME_INTRO });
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
  for (const [x, , z] of L.posts) {
    mesh(box, matte(0x6b4a34), x, 1.5, z, .1, 3, .1, party);
    mesh(round, matte(0xd6aa55), x, 3.05, z, .09, .09, .09, party);
  }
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
  mesh(box, matte(0xf4ead6), 0, .74, 0, 1.1, .05, .6, table);
  for (const x of [-.45, .45]) for (const z of [-.22, .22]) mesh(box, matte(0x7a5a3e), x, .36, z, .07, .72, .07, table);
  mesh(new THREE.CylinderGeometry(.18, .18, .16, 12), matte(0xf8e0ec), -.2, .85, 0, 1, 1, 1, table);
  mesh(new THREE.CylinderGeometry(.12, .12, .12, 12), matte(0xfff4e4), -.2, .99, 0, 1, 1, 1, table);
  mesh(new THREE.CylinderGeometry(.16, .13, .07, 12), matte(0xc8863e), .22, .8, .05, 1, 1, 1, table);
  for (let i = 0; i < 5; i++) mesh(round, matte(0xd8423a), -.2 + Math.cos(i * 1.26) * .08, 1.07, Math.sin(i * 1.26) * .08, .025, .025, .025, table);
  const sparks = createSparkles(THREE, scene, { count: 48, name: 'Lantern sparks' });

  const clock = createStoryClock({ settle: S.settle, reducedMotion,
    ready: () => ![mother, father, rapunzel, prince].some(person => person.busy) });
  const danceAgain = createActionClock(DANCE_REPLAY.duration), rise = createActionClock(2.6), draw = createActionClock(2.5);
  const storyTap = createStoryTap({
    plan: DANCE_REPLAY,
    ready: () => clock.settled && !danceAgain.active,
    playing: () => danceAgain.active,
    start() { danceAgain.start(); sound('joy'); },
    react() { prince.onTap(); },
  });
  const yaw = {};
  let idle = 0;
  // Turns a person toward `to` calmly; at once when the scene has settled without a dance.
  const face = (id, to, dt, speed = 3.6) => (yaw[id] = turnToward(yaw[id], to, dt, speed));

  function update(dt) {
    idle += dt;
    const t = clock.update(dt), again = danceAgain.update(dt), settled = clock.settled;
    if (!reducedMotion()) {
      if (clock.passed(.2)) sound('hooves');
      if (clock.passed(S.notice[0] + .4)) sound('gasp');
      if (clock.passed(S.hug[0])) sound('joy');
      if (clock.passed(S.welcome[0] + .2)) sound('greet');
      if (clock.passed(S.lights[0])) sound('lanterns');
      if (clock.passed(S.dance[0])) sound('cradle');
    }
    const between = (from, to, k) => from.map((v, i) => v + (to[i] - v) * k);
    const parting = settled ? 1 : smooth(span(t, S.part));

    // The horse carries them up the lane and waits, grazing.
    const r = ride.progress(settled ? 1 : smooth(span(t, S.ride)));
    const horseYaw = r.yaw;
    horse.object.position.set(...r.position);
    horse.object.rotation.y = horseYaw;
    horse.pose(dt, { walk: settled ? 0 : .85 * hold(t, [S.ride[0], S.ride[1] - .3], .3),
      graze: settled ? .5 : .5 * smooth(span(t, S.dusk)) });
    horse.object.updateMatrixWorld(true);

    // Mother and Father look up, run to her, and hug her; then they step back to watch.
    const noticing = settled ? 0 : hold(t, S.notice, .4), running = settled ? 0 : hold(t, [S.parents[0], S.parents[1] - .2], .3);
    const hugging = settled ? 0 : hold(t, S.hug, .5), welcoming = settled ? 0 : hold(t, S.welcome, .5);
    const strolling = settled ? 0 : hold(t, [S.part[0], S.part[1] - .3], .3);
    const watching = settled || t >= S.part[1] - .3;
    for (const [person, id, hugYaw] of [[mother, 'mother', 0], [father, 'father', Math.PI / 2]]) {
      const run = paths[id].progress(smooth(span(t, S.parents)));
      const spot = parting > 0 ? between(L[id].hug, L[id].party, parting) : run.position;
      const facing = watching ? R[id].yaw : t >= S.part[0] ? yawTo(L[id].hug, L[id].party)
        : t >= S.welcome[0] ? yawTo(L[id].hug, L.prince.greet) : t >= S.parents[1] - .4 ? hugYaw
          : t >= S.parents[0] ? run.yaw : yawTo(L[id].door, r.position);
      person.object.position.set(...spot);
      person.object.rotation.y = settled ? (yaw[id] = R[id].yaw) : face(id, facing, dt, 4);
      person.pose(dt, {
        walk: 1.2 * running + .6 * strolling, open: .5 * hugging + .35 * welcoming * (id === 'father' ? 1 : 0),
        cheek: id === 'mother' ? .8 * noticing * (1 - running) : 0, bow: .2 * hugging, lookUp: .2 * noticing,
        wave: id === 'father' ? .8 * noticing * (1 - running) : 0,
        expression: noticing > .4 && t < S.parents[0] ? 'surprised' : 'smile', talking: welcoming > .5,
      });
    }

    // The dance: once round their centre, facing each other.
    const turning = Math.max(settled ? 0 : hold(t, [S.dance[0] - .1, S.dance[1] - .4], .4), again < 0 ? 0 : hold(again, [.7, 4], .5));
    const u = again >= 0 ? smooth(span(again, [.8, 4.4])) : settled ? 0 : smooth(span(t, S.dance));
    const angle = L.dance.start + u * Math.PI * 2, dancing = turning > .05;

    // Rapunzel jumps down, runs to her parents and hugs them, then dances.
    const herSeat = settled ? 0 : 1 - smooth(span(t, S.herDown));
    const herRun = paths.rapunzel.progress(smooth(span(t, S.run)));
    const herSpot = settled || t >= S.dance[0] ? dancer(angle, 1) : parting > 0 ? between(L.rapunzel.hug, R.rapunzel.spot, parting) : herRun.position;
    const herFacing = dancing ? angle + Math.PI : settled || t >= S.part[0] ? R.rapunzel.yaw
      : t >= S.welcome[0] ? yawTo(L.rapunzel.hug, L.prince.greet) : t >= S.run[1] - .4 ? Math.PI : herRun.yaw;
    face('rapunzel', herFacing, dt, 5);
    place(rapunzel, herSpot, yaw.rapunzel, herSeat, horseYaw);
    rapunzel.pose(dt, {
      ride: herSeat, walk: (settled ? 0 : 1.3 * hold(t, [S.run[0], S.run[1] - .2], .25) + .5 * strolling) + .6 * turning,
      open: Math.max(.5 * hugging, .4 * turning), bow: .15 * hugging, wave: settled ? 0 : .8 * hold(t, [.9, 2.1], .7),
      expression: 'smile', talking: !settled && (herSeat > .9 && t > 1.2 || welcoming > .6),
    });

    // The prince climbs down, comes round the horse, bows, and takes her hands.
    const hisSeat = settled ? 0 : 1 - smooth(span(t, S.hisDown));
    const hisWalk = paths.prince.progress(smooth(span(t, S.hisWalk)));
    const hisSpot = settled || t >= S.dance[0] ? dancer(angle, -1) : parting > 0 ? between(L.prince.greet, R.prince.spot, parting) : hisWalk.position;
    const hisFacing = dancing ? angle : settled || t >= S.part[0] ? R.prince.yaw
      : t >= S.hisWalk[1] - .4 ? yawTo(L.prince.greet, L.father.hug) : hisWalk.yaw;
    face('prince', hisFacing, dt, 5);
    place(prince, hisSpot, yaw.prince, hisSeat, horseYaw);
    prince.pose(dt, {
      ride: hisSeat, walk: (settled ? 0 : .8 * hold(t, [S.hisWalk[0], S.hisWalk[1] - .2], .3) + .4 * strolling) + .6 * turning,
      bow: settled ? 0 : 1.6 * hold(t, [S.welcome[0], S.welcome[1] - .6], .5), open: .4 * turning, expression: 'smile',
    });

    // Night falls and the lanterns light one by one. A tap lets them bob up, glowing.
    const night = settled ? 1 : smooth(span(t, S.dusk)), lit = settled ? 1 : Math.max(0, Math.min(1, span(t, S.lights)));
    const up = rise.update(dt), lift = up < 0 ? 0 : hold(up, [0, 1.8], .7);
    lanterns.update(idle, lit, lift);
    if (rise.passed(.3)) for (const [x, y, z] of [spots[2], spots[8], spots[11]]) {
      sparks.emit({ x, y, z }, { amount: 7, spread: .9, speed: .5, size: .05, life: 1.6, tint: 0xffe08a });
    }
    lampLights.forEach((light, i) => { light.intensity = 9 * lit * (1 + .35 * lift + .03 * Math.sin(idle * 3 + i * 2)); });
    sky.dome.material.color.lerpColors(domeDay, domeNight, night);
    sky.sun.position.y = sunHeight - 26 * night;
    stars.material.opacity = .9 * smooth(night * 2 - 1);
    scene.fog.color.lerpColors(fogDay, fogNight, night);
    scene.background.copy(scene.fog.color);
    lights.hemisphere.intensity = 1.7 - .45 * night;
    lights.sun.intensity = 1.9 - 1.1 * night;
    lights.sun.color.lerpColors(sunDay, moonlight, night);
    moveGardenAir(set, idle, night);
    const d = draw.update(dt);
    set.bucket.position.y = 1.35 - .8 * (d < 0 ? 0 : hold(d, [0, 1.8], .6));
    sparks.update(dt);
  }

  function reset() {
    idle = 0;
    yaw.mother = yawTo(L.mother.door, RIDE_START.position);
    yaw.father = yawTo(L.father.door, RIDE_START.position);
    yaw.rapunzel = yaw.prince = RIDE_END;
    for (const action of [clock, danceAgain, storyTap, rise, draw]) action.reset();
    for (const actor of [mother, father, rapunzel, prince, horse]) actor.reset();
    sparks.clear();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({
    update, reset, music: MUSIC.home,
    tapTargets: [
      { ...prince, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      rapunzel, mother, father, horse,
      { id: 'party-lanterns', object: lanterns.group, hit: lanterns.hits[3],
        onTap() { rise.start(); sound('lanterns'); } },
      { id: 'well', object: set.well, hit: createHitBox(THREE, set.well, { radius: .9, y: 1 }), onTap() { draw.start(); sound('well'); } },
    ].map(toTapTarget),
  });
}
