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
import { addRabbit } from './critters.js';
import { metadata } from './metadata.js';
import { addSparrow } from './room.js';
import { addSkyDome, addStars } from './sky.js';
import { createValley, VALLEY, valleyGround, WILD_PROPS } from './valley.js';

// Scene 7: the quiet valley of scene 9, long before the prince finds it. In the late
// afternoon Rapunzel walks in alone with her bundle, sad, her short hair in the wind.
// She stops, looks round and takes heart, then builds her little cottage: the walls go
// up, the roof comes down on them, then the door, window and garden. A sparrow lands on
// her hand and a rabbit hops up. The evening comes and she sings: the flowers round her
// open, the window glows, and her song drifts away over the hills. The camera turns in
// place from one fixed point.
export const AWAY_STEPS = Object.freeze({
  walk: [.2, 3], look: [2.9, 4.2], toWork: [4.2, 5.5], build: [5.5, 8.3], toSpot: [8.3, 9.4],
  bird: [9, 10.3], rabbit: [9.3, 10.7], evening: [9.4, 12.6], sing: [10.6, 13.3], settle: 13.6,
});
const S = AWAY_STEPS;
export const AWAY_LAYOUT = Object.freeze({
  start: [6.6, 0, 1.2], stop: [.4, 0, -.6], work: [-1.4, 0, -2.5], sing: [-.7, 0, -.9],
  rabbit: { from: [2.7, 0, -1.4], to: [.55, 0, -.7] },
});
const L = AWAY_LAYOUT;
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
export const AWAY_POSE = {
  position: [1.6, 1.9, 3], target: [-.8, 1.5, -1.1],
  framing: { verticalFov: 58, maxDistanceScale: 1 }, rotateInPlace: true, lookUpLimit: 60,
};
const arrive = createPathMover([L.start, [3, 0, -.2], L.stop]);
const toWork = createPathMover([L.stop, [-.6, 0, -1.8], L.work]);
const toSpot = createPathMover([L.work, L.sing]);
const START_YAW = arrive.progress(0).yaw;
const WORK_YAW = yawTo(L.work, [VALLEY.cottage.x, 0, VALLEY.cottage.z]);
/** She sings turned toward the camera's place. */
export const SING_YAW = yawTo(L.sing, AWAY_POSE.position) - .12;
const RABBIT_YAW = yawTo(L.rabbit.from, L.rabbit.to);

export const AWAY_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // Rapunzel walks toward us with her bundle, her head low.
    { t: 0, look: [5.9, 1.4, 1], angle: -1.2, distance: 2.6, height: .15 },
    { t: 2.4, look: [1.7, 1.4, -.4], angle: -1.1, distance: 2.4, height: .1 },
    // She stops, looks round and takes heart: her face.
    { t: 3.7, look: [.4, 1.5, -.6], angle: -.75, distance: 1.9, height: .05 },
    // The empty spot by the well; the walls go up, the roof comes down.
    { t: 5, look: [-1.9, 1.3, -2.4], angle: .5, distance: 4.2, height: .45 },
    { t: 6.8, look: [-2.9, 1.5, -2.8], angle: .85, distance: 4.6, height: .5 },
    { t: 8.2, look: [-2.7, 1.5, -2.6], angle: .7, distance: 4.3, height: .4 },
    // The sparrow lands on her hand.
    { t: 9.9, look: [-.65, 1.5, -.8], angle: .75, distance: 1.8, height: .05 },
    { t: 10.9, look: [-.65, 1.5, -.8], angle: .4, distance: 1.7, height: .05 },
    // She sings in the evening light; her notes drift away.
    { t: 12.3, look: [-.75, 1.6, -.95], angle: .45, distance: 2.9, height: .15 },
  ],
});
// Rapunzel's story tap: close by her while she sings again.
export const EVENING_SONG_REPLAY = Object.freeze({
  duration: 5, fromPose: true, absolute: true,
  keys: [
    { t: 1.2, look: [-.65, 1.5, -.85], angle: .75, distance: 1.9, height: .05 },
    { t: 3.8, look: [-.65, 1.5, -.85], angle: .45, distance: 1.9, height: .05 },
  ],
});
// Her building material, between the well and the place where she sings: [x, z].
const TIMBER = [.1, -3.5], STONES = [1.3, -3.3];
export function awayGround(x, z) {
  for (const [px, pz, r, h] of WILD_PROPS) if (Math.hypot(x - px, z - pz) < r) return h;
  if (Math.hypot(x - TIMBER[0], z - TIMBER[1]) < .9 || Math.hypot(x - STONES[0], z - STONES[1]) < .6) return .7;
  return valleyGround(x, z);
}

export function createAwayScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'away'),
    renderScene: scene, ...AWAY_POSE, intro: AWAY_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, round, box, facet } = kit;
  const lights = setupSceneLighting(THREE, scene, {
    sky: 0xdce4e4, fog: [24, 80], fogColor: 0xe2dccc,
    hemisphere: [0xf4ecdc, 0x74805c, 1.95],
    sun: { color: 0xffe2b0, intensity: 1.7, position: [-6, 7, 5] },
  });
  // A pale afternoon sky; the sun sinks in the west beside the cottage as evening comes.
  const sky = addSkyDome(THREE, scene, { top: 0x86b4dc, horizon: 0xf6dcb4, below: 0xe2dccc,
    sun: { direction: [-.85, .3, -.42], color: 0xfff2cc, glow: 0xffc080, size: 5 } });
  const stars = addStars(THREE, scene);
  const sunHeight = sky.sun.position.y;
  const fogDay = new THREE.Color(0xe2dccc), fogDusk = new THREE.Color(0xa88a9c);
  const domeDay = new THREE.Color(0xffffff), domeDusk = new THREE.Color(0xb08cae), cloudDusk = new THREE.Color(0xf2a88e);
  const sound = createStorySound(audio);
  const set = createValley(THREE, scene, kit, { quiet: true });

  const rapunzel = createPerson(THREE, scene, kit, 'rapunzel', L.start[0], L.start[2], START_YAW, sound, { tapSound: 'greet' });
  const hair = addShortHair(THREE, kit, rapunzel);
  // Her bundle, in her hand and then set down in the grass, and the mallet she builds with.
  const buildBundle = (parent, name, x, y, z) => {
    const group = addGroup(THREE, parent, name, x, y, z);
    mesh(round, matte(0xd8a06a), 0, -.05, 0, .11, .1, .1, group);
    for (const side of [-1, 1]) mesh(round, matte(0xb8784a), side * .04, .05, 0, .035, .05, .03, group);
    return group;
  };
  const bundle = buildBundle(rapunzel.grip, 'Bundle', 0, -.12, .04);
  const setDown = buildBundle(scene, 'Bundle in the grass', L.stop[0] - .1, .15, L.stop[2] - .7);
  const mallet = addGroup(THREE, rapunzel.grip, 'Mallet', 0, 0, .04);
  mesh(box, matte(0x8a6544), 0, 0, .1, .035, .035, .34, mallet);
  mesh(box, matte(0x6a4a34), 0, 0, .28, .1, .18, .1, mallet);
  // Logs and field stones she has gathered: they go into the house as it goes up.
  const logs = Array.from({ length: 9 }, (_, i) => {
    const row = i < 4 ? 0 : i < 7 ? 1 : 2, k = i < 4 ? i : i < 7 ? i - 4 : i - 7;
    const log = addGroup(THREE, scene, 'Building log', TIMBER[0], .11 + row * .18, TIMBER[1] + (k + row * .5 - 1.5) * .22);
    log.rotation.y = .06 * Math.sin(i * 2);
    mesh(new THREE.CylinderGeometry(.1, .11, 1.5, 8), matte(i % 2 ? 0x8a6a4a : 0x7a5c40), 0, 0, 0, 1, 1, 1, log).rotation.z = Math.PI / 2;
    for (const end of [-1, 1]) mesh(new THREE.CylinderGeometry(.085, .085, .01, 8), matte(0xd9bd90), end * .755, 0, 0, 1, 1, 1, log).rotation.z = Math.PI / 2;
    return log;
  });
  const stones = Array.from({ length: 9 }, (_, i) => {
    const stone = addGroup(THREE, scene, 'Building stone', STONES[0] + Math.cos(i * 2.4) * (i < 6 ? .32 : .12), i < 6 ? .1 : .27, STONES[1] + Math.sin(i * 2.4) * (i < 6 ? .28 : .1), i);
    mesh(facet, matte([0xb3a78f, 0xa3977f, 0xc2b69e][i % 3]), 0, 0, 0, .19, .14, .16, stone);
    return stone;
  });
  const dust = createSparkles(THREE, scene, { count: 40, name: 'Building dust' });

  // A sparrow (wings open only in flight) and a rabbit.
  const sparrow = addGroup(THREE, scene, 'Sparrow');
  const bird = addGroup(THREE, sparrow, 'Sparrow body');
  addSparrow(THREE, kit, bird);
  bird.scale.setScalar(1.15);
  const wings = [-1, 1].map(side => {
    const wing = addGroup(THREE, bird, 'Sparrow wing', side * .06, .11, -.01);
    mesh(box, matte(0x6a4630), side * .1, 0, 0, .2, .015, .1, wing);
    return wing;
  });
  const rabbit = addGroup(THREE, scene, 'Meadow rabbit', L.rabbit.from[0], 0, L.rabbit.from[2], RABBIT_YAW);
  addRabbit(THREE, kit, rabbit, 0, 0, 0, { color: 0xc8b498 });
  rabbit.scale.setScalar(1.35);
  // Flowers round the place where she sings: they open to her song.
  const patch = addGroup(THREE, scene, 'Evening flowers', -1.75, 0, -.05);
  const petals = [0xf2d060, 0xe86a8a, 0xffffff, 0x9a7ae0, 0xf29a4a];
  const buds = Array.from({ length: 13 }, (_, i) => {
    const a = i * 2.4, r = .15 + (i % 5) * .13, h = .26 + (i % 3) * .06;
    mesh(box, matte(0x5a8a44), Math.cos(a) * r, h / 2, Math.sin(a) * r, .02, h, .02, patch);
    const bud = addGroup(THREE, patch, 'Evening bloom', Math.cos(a) * r, h, Math.sin(a) * r);
    for (let k = 0; k < 5; k++) mesh(round, matte(petals[i % 5]), Math.cos(k * 1.257) * .05, 0, Math.sin(k * 1.257) * .05, .042, .022, .042, bud);
    mesh(round, matte(0xf6e08a), 0, .015, 0, .032, .028, .032, bud);
    return bud;
  });
  // Her song, drifting off over the hills.
  const notes = [0, 1, 2, 3, 4].map(i => {
    const note = addGroup(THREE, scene, 'Song note');
    const ink = new THREE.MeshBasicMaterial({ color: [0xe0559a, 0x7a5ae0, 0xf2b630][i % 3] });
    mesh(round, ink, 0, 0, 0, .11, .09, .07, note);
    mesh(box, ink, .09, .2, 0, .025, .4, .025, note);
    mesh(box, ink, .15, .37, 0, .12, .04, .025, note).rotation.z = -.5;
    return note;
  });
  // The warm window once her home is ready.
  const windowLight = new THREE.PointLight(0xffb860, 0, 6, 1.4);
  windowLight.name = 'Window light';
  windowLight.position.set(-2.9, 1.3, -1.9);
  scene.add(windowLight);

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !rapunzel.busy });
  const songAgain = createActionClock(EVENING_SONG_REPLAY.duration), breeze = createActionClock(2.5);
  const storyTap = createStoryTap({
    plan: EVENING_SONG_REPLAY,
    ready: () => clock.settled && !songAgain.active,
    playing: () => songAgain.active,
    start() { songAgain.start(); sound('sing'); },
    // The other taps: she waves, and the wind blows through her short hair.
    react() { rapunzel.onTap(); breeze.start(); sound('breeze'); },
  });
  const flight = createActionClock(2.5), hop = createActionClock(2.2), draw = createActionClock(2.5);
  const open = createActionClock(2.4), bloom = createActionClock(2.4);
  const hand = new THREE.Vector3();
  let idle = 0, wind = 0, flap = 0, work = 0, paddle = 0, heading = START_YAW;

  function update(dt) {
    idle += dt;
    flap += dt * 7;
    const t = clock.update(dt), again = songAgain.update(dt), settled = clock.settled;
    if (!reducedMotion()) {
      if (clock.passed(.4)) sound('breeze');
      if (clock.passed(S.build[0] + .2)) sound('hammer');
      if (clock.passed(S.build[1])) sound('gate');
      if (clock.passed(S.bird[0] + .5)) sound('chirp');
      if (clock.passed(S.sing[0])) sound('sing');
    }
    const evening = settled ? 1 : smooth(span(t, S.evening));

    // Rapunzel walks in, stops, goes to build, and comes back to sing.
    let place;
    if (settled || t >= S.toSpot[1]) place = { position: L.sing, yaw: SING_YAW };
    else if (t >= S.toSpot[0]) place = toSpot.progress(smooth(span(t, S.toSpot)));
    else if (t >= S.toWork[1] - .1) place = { position: L.work, yaw: WORK_YAW };
    else if (t >= S.toWork[0]) place = toWork.progress(smooth(span(t, S.toWork)));
    else place = arrive.progress(smooth(span(t, S.walk)));
    heading = settled ? SING_YAW : turnToward(heading, place.yaw, dt, 3.2);
    rapunzel.object.position.set(...place.position);
    rapunzel.object.rotation.y = heading;
    const looking = settled ? 0 : hold(t, S.look, .4);
    const sad = settled ? 0 : 1 - smooth(span(t, [S.look[0] + .3, S.look[1] - .2]));
    const building = settled ? 0 : hold(t, [S.build[0], S.build[1] - .3], .3);
    const singing = Math.max(settled ? 0 : hold(t, [S.sing[0], S.sing[1] - .4], .4), again < 0 ? 0 : hold(again, [.8, 4], .6));
    const perch = settled ? 1 : smooth(span(t, [S.bird[0], S.bird[0] + .7]));
    work += dt * 7;
    rapunzel.pose(dt, {
      walk: settled ? 0 : .7 * hold(t, [S.walk[0], S.walk[1] - .2], .3) + .9 * hold(t, [S.toWork[0], S.toWork[1] - .3], .25) + .8 * hold(t, [S.toSpot[0], S.toSpot[1] - .2], .25),
      bow: .8 * sad, look: .8 * looking * Math.sin((t - S.look[0]) * 3.4), lookUp: .3 * singing,
      point: building * (.55 + .3 * Math.sin(work)), hold: .8 * perch, open: .2 * singing * (1 - perch),
      expression: sad > .5 ? 'sad' : 'smile', talking: singing > .5,
    });
    bundle.visible = !settled && t < S.toWork[0];
    setDown.visible = !bundle.visible;
    mallet.visible = !settled && t >= S.build[0] - .3 && t < S.build[1];
    // Her short hair stirs all the time, and blows out behind her in the breeze.
    const br = breeze.update(dt);
    const gust = Math.max(br < 0 ? 0 : hold(br, [0, 1.8], .5), settled ? 0 : .6 * hold(t, [S.walk[0], S.look[1]], .5));
    wind += dt * 4;
    hair.forEach((lock, i) => lock.rotation.set(.12 + .05 * Math.sin(wind * .5 + i) + gust * (.65 + .18 * Math.sin(wind + i * .8)), 0, .2 * gust * Math.sin(wind * .8 + i)));

    // Her home goes up: walls, roof, then the window, door and garden.
    const built = part => (settled ? 1 : smooth(span(t, part)));
    const [b0, b1] = S.build, third = (b1 - b0) / 3;
    const walls = built([b0, b0 + third * 1.1]), roof = built([b0 + third, b0 + third * 2]), trim = built([b0 + third * 1.9, b1]);
    const { cottageParts: parts } = set;
    parts.walls.visible = walls > 0;
    parts.walls.scale.y = Math.max(.01, walls);
    parts.roof.visible = roof > 0;
    parts.roof.position.y = 1.3 * (1 - roof);
    parts.roof.scale.setScalar(.6 + .4 * roof);
    for (const part of [parts.trim, set.door]) { part.visible = trim > 0; part.scale.setScalar(Math.max(.01, trim)); }
    stones.forEach((stone, i) => { stone.visible = walls < 1 - i / stones.length; });
    logs.forEach((log, i) => { log.visible = i < 3 || roof < 1 - (i - 3) / 6; }); // three stay as firewood
    if (!reducedMotion()) for (const step of [b0 + .2, b0 + third, b0 + third * 2, b1]) if (clock.passed(step)) {
      dust.emit({ x: VALLEY.cottage.x + .8, y: .5, z: VALLEY.cottage.z + 1.4 }, { amount: 9, spread: 2.6, speed: .5, size: .07, life: 1, tint: 0xf2dfb0 });
    }
    const op = open.update(dt);
    set.door.rotation.y = -1.2 * (op < 0 ? 0 : hold(op, [0, 1.9], .45));
    set.smoke.forEach(({ puff, phase }) => {
      const k = (idle * .25 + phase) % 1;
      puff.visible = trim >= 1;
      puff.position.set(set.chimneyTop.x + .3 * k, set.chimneyTop.y + 1.6 * k, set.chimneyTop.z);
      puff.scale.setScalar(.15 + .3 * k);
    });

    // The sparrow flies down to her hand; a tap sends it once round her and back.
    rapunzel.grip.getWorldPosition(hand);
    const down = settled ? 1 : smooth(span(t, S.bird));
    const f = flight.update(dt), fK = f < 0 ? 0 : hold(f, [0, 1.8], .55);
    const round1 = f < 0 ? 0 : smooth(f / 2.5) * Math.PI * 2;
    const flying = Math.max(1 - smooth((down - .9) / .1), smooth(fK * 5));
    sparrow.visible = settled || t >= S.bird[0];
    sparrow.position.set(
      hand.x + 3.4 * (1 - down) + .75 * fK * Math.sin(round1 + 1),
      hand.y + .06 + 2.2 * (1 - down) + .45 * fK + .03 * flying * Math.sin(flap),
      hand.z + 1.6 * (1 - down) * down - 2 * (1 - down) + .75 * fK * Math.cos(round1 + 1));
    sparrow.rotation.y = SING_YAW + 1.2 + round1;
    bird.rotation.x = settled ? .1 * singing * Math.sin(idle * 5) : 0;
    wings.forEach((wing, i) => { wing.visible = flying > .05; wing.rotation.z = (i ? 1 : -1) * .7 * flying * Math.sin(flap); });

    // The rabbit hops up to listen.
    const near = settled ? 1 : span(t, S.rabbit), nearK = Math.max(0, Math.min(1, near));
    const h = hop.update(dt), hK = h < 0 ? 0 : hold(h, [0, 1.6], .4);
    rabbit.position.set(L.rabbit.from[0] + (L.rabbit.to[0] - L.rabbit.from[0]) * nearK,
      .22 * Math.abs(Math.sin(nearK * Math.PI * 4)) + .35 * hK * Math.abs(Math.sin(Math.max(0, h) * 5)),
      L.rabbit.from[2] + (L.rabbit.to[2] - L.rabbit.from[2]) * nearK);
    rabbit.rotation.y = RABBIT_YAW + 1.2 * hK;

    // The flowers open to her song and stay open.
    const fl = bloom.update(dt), flK = fl < 0 ? 0 : hold(fl, [0, 1.8], .45);
    const opened = settled ? 1 : smooth(span(t, [S.sing[0], S.sing[1] - .6]));
    buds.forEach((bud, i) => {
      const swell = Math.max(flK, .5 * (again < 0 ? 0 : singing));
      bud.scale.setScalar(.35 + .65 * smooth(opened * 1.6 - (i / buds.length) * .6) + .45 * swell * (.7 + .3 * Math.sin(idle * 3 + i)));
    });
    notes.forEach((note, i) => {
      const k = (idle * .17 + i / notes.length) % 1, soft = Math.max(singing, settled ? .45 : 0);
      note.visible = soft > .1;
      note.position.set(L.sing[0] + .2 - 4.6 * k + .3 * Math.sin(k * 7 + i), 1.8 + 3 * k + .2 * Math.sin(k * 9 + i), L.sing[2] - 1.2 - 5.5 * k);
      note.scale.setScalar(.8 * soft * Math.sin(Math.PI * k) + .01);
    });

    // Evening: the sun sinks, the sky warms and darkens, the window and first stars glow.
    sky.dome.material.color.lerpColors(domeDay, domeDusk, evening);
    sky.sun.position.y = sunHeight * (1 - .45 * evening);
    stars.material.opacity = .7 * smooth(evening * 2 - 1);
    scene.fog.color.lerpColors(fogDay, fogDusk, evening);
    scene.background.copy(scene.fog.color);
    lights.hemisphere.intensity = 1.95 - .45 * evening;
    lights.sun.intensity = 1.7 - .5 * evening;
    lights.sun.color.setRGB(1, .84 - .2 * evening, .6 - .22 * evening);
    set.clouds.position.x = idle * .12;
    set.clouds.material.color.lerpColors(domeDay, cloudDusk, evening);
    windowLight.intensity = 8 * evening * trim;

    const d = draw.update(dt);
    set.bucket.position.y = .85 - .4 * (d < 0 ? 0 : hold(d, [0, 1.8], .6));
    paddle += dt * .2;
    set.ducks.rotation.y = paddle;
    set.birds.position.x = -14 + ((idle * 1.2) % 28);
    set.birds.children.forEach((one, i) => { one.rotation.z = .25 * Math.sin(idle * 6 + i); });
    dust.update(dt);
  }

  function reset() {
    idle = 0;
    wind = 0;
    flap = 0;
    work = 0;
    paddle = 0;
    heading = START_YAW;
    for (const action of [clock, songAgain, storyTap, breeze, flight, hop, draw, open, bloom]) action.reset();
    rapunzel.reset();
    dust.clear();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  const prop = (id, object, radius, y, action, cue) => ({ id, object, hit: createHitBox(THREE, object, { radius, y }),
    onTap() { action.start(); sound(cue); } });
  return template.complete({
    update, reset, music: MUSIC.away,
    tapTargets: [
      { ...rapunzel, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      prop('sparrow', sparrow, .28, .12, flight, 'chirp'),
      prop('rabbit', rabbit, .4, .25, hop, 'boing'),
      prop('valley-well', set.well, .9, .9, draw, 'well'),
      prop('evening-flowers', patch, .7, .25, bloom, 'leaves'),
      prop('rapunzel-cottage', set.cottage, 1.8, 1.4, open, 'gate'),
    ].map(toTapTarget),
  });
}
