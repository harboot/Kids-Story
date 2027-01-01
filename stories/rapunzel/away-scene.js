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
import { AWAY_FILM as F, createAwayFilm } from './away-watch.js';
import { addShortHair, createPerson } from './characters.js';
import { closeUpPlan, createCloseUps } from './closeups.js';
import { paintFlower } from './cottage.js';
import { addRabbit, createFlyingBird } from './critters.js';
import { addClothBundle } from './garden-props.js';
import { metadata } from './metadata.js';
import { createPainter } from './painted.js';
import { puffed } from './room-things.js';
import { addSkyDome, addStars } from './sky.js';
import { createValley, VALLEY, valleyGround, WILD_PROPS } from './valley.js';

// Scene 7: the quiet valley of scene 9, long before the prince finds it. In the late
// afternoon Rapunzel walks in alone with her bundle, her short hair in the wind. She looks
// round, takes heart, gathers stones and wood, and builds her little cottage: the walls, the
// roof, then the door, window and garden. A sparrow lands on her hand, a rabbit hops up, the
// evening comes and she sings: the flowers open and her song drifts away over the hills.
/** The film's script, in its own seconds. */
export const AWAY_STEPS = Object.freeze({
  walk: [0, 10.4], look: [12.6, 18.6], heart: [19.6, 24.6], gather: [25.4, 30.6], build: [31.4, 43.4], walls: [31.6, 37], roof: [37.9, 41], trim: [41.2, 43.2],
  admire: [44.4, 49.6], bird: [50.5, 53], miss: [55.6, 59.8], rabbit: [62.8, 65.6], evening: [58, 72], sing: [62.9, 75], settle: 76,
});
const S = AWAY_STEPS;
export const AWAY_LAYOUT = Object.freeze({
  start: [11.4, 0, 2.65], stop: [.4, 0, -.6], gather: [.55, 0, -2.45], work: [-1.4, 0, -2.5], home: [-2.1, 0, -1.3], sing: [-.7, 0, -.9],
  rabbit: { from: [2.7, 0, -1.4], to: [.55, 0, -.7] },
});
const L = AWAY_LAYOUT;
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
export const AWAY_POSE = {
  position: [1.6, 1.9, 3], target: [-.8, 1.5, -1.1],
  framing: { verticalFov: 58, maxDistanceScale: 1 }, rotateInPlace: true, lookUpLimit: 60,
};
const arrive = createPathMover([L.start, [6.6, 0, 1.2], [3, 0, -.2], L.stop]);
const START_YAW = arrive.progress(0).yaw;
const WORK_YAW = yawTo(L.work, [VALLEY.cottage.x, 0, VALLEY.cottage.z]);
/** She sings turned toward the camera's place. */
export const SING_YAW = yawTo(L.sing, AWAY_POSE.position) - .12;
const RABBIT_YAW = yawTo(L.rabbit.from, L.rabbit.to);

// Rapunzel's story tap: close by her while she sings again.
export const EVENING_SONG_REPLAY = Object.freeze({
  duration: 5, fromPose: true, absolute: true,
  keys: [
    { t: 1.2, look: [-.65, 1.5, -.85], angle: .75, distance: 1.9, height: .05 },
    { t: 3.8, look: [-.65, 1.5, -.85], angle: .45, distance: 1.9, height: .05 },
  ],
});
/** Close-ups of what is small or far from the camera's spot (closeups.js). */
const near = plan => closeUpPlan({ from: AWAY_POSE, ...plan });
export const AWAY_CLOSEUPS = Object.freeze({
  sparrow: near({ look: [-.72, 1.32, -.36], angle: .7, distance: 1.2, height: .2 }),
  rabbit: near({ look: [.55, .3, -.7], angle: .75, distance: 2, height: 1.15 }),
  'valley-well': near({ look: [-1.2, 1, -4.5], angle: .5, distance: 3, height: .6, arrive: 1.5, back: 1.5 }),
  'evening-flowers': near({ look: [-1.75, .28, -.05], angle: .6, distance: 2, height: 1.2 }),
  'rapunzel-cottage': near({ look: [-3.9, 1.5, -2.5], angle: .62, distance: 4, height: .3, arrive: 1.4, back: 1.4 }),
});
// Her building material, between the well and the place where she sings: [x, z].
/** How far through [a, b] the time `t` is, 0..1. */
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
/** An even pace that eases to a stop at the end. */
const pace = u => (u < .9 ? u / .95 : 1 - (1 - u) ** 2 / .19);
const TIMBER = [.1, -3.5], STONES = [1.3, -3.3];
export function awayGround(x, z) {
  for (const [px, pz, r, h] of WILD_PROPS) if (Math.hypot(x - px, z - pz) < r) return h;
  if (Math.hypot(x - TIMBER[0], z - TIMBER[1]) < .9 || Math.hypot(x - STONES[0], z - STONES[1]) < .6) return .7;
  return valleyGround(x, z);
}

export function createAwayScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'away'),
    renderScene: scene, ...AWAY_POSE });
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
  const bundle = addClothBundle(THREE, rapunzel.grip, 'Bundle', 0, -.12, .04);
  const setDown = addClothBundle(THREE, scene, 'Bundle in the grass', L.stop[0] - .1, .2, L.stop[2] - .7);
  const mallet = addGroup(THREE, rapunzel.grip, 'Mallet', 0, 0, .04);
  mesh(box, matte(0x8a6544), 0, 0, .1, .035, .035, .34, mallet);
  mesh(new THREE.CylinderGeometry(.065, .065, .2, 10), matte(0xa87c52), 0, 0, .28, 1, 1, 1, mallet);
  for (const y of [-.07, .07]) mesh(new THREE.TorusGeometry(.066, .008, 4, 12), matte(0x5a4434), 0, y, .28, 1, 1, 1, mallet).rotation.x = Math.PI / 2;
  // Logs and field stones she has gathered: they go into the house as it goes up.
  const logs = Array.from({ length: 9 }, (_, i) => {
    const row = i < 4 ? 0 : i < 7 ? 1 : 2, k = i < 4 ? i : i < 7 ? i - 4 : i - 7;
    const log = addGroup(THREE, scene, 'Building log', TIMBER[0], .11 + row * .18, TIMBER[1] + (k + row * .5 - 1.5) * .22);
    log.rotation.y = .06 * Math.sin(i * 2);
    const wood = createPainter(THREE), end = new THREE.CircleGeometry(1, 10);
    wood.add(new THREE.CylinderGeometry(.1, .11, 1.5, 10), i % 2 ? 0x8a6a4a : 0x7a5c40, { turn: [0, 0, Math.PI / 2] });
    for (const side of [-1, 1]) for (const [r, tone] of [[.098, 0xd9bd90], [.066, 0xc2a070], [.036, 0xe2c89c]]) wood.add(end, tone, { at: [side * (.752 + .001 / r * .1), 0, 0], turn: [0, side * Math.PI / 2, 0], scale: [r, r, 1] });
    wood.add(new THREE.CylinderGeometry(.02, .03, .1, 6), 0x7a5c40, { at: [.3 * Math.sin(i * 3), .11, .02] });
    wood.mesh('Log wood', log);
    return log;
  });
  const rough = puffed(THREE, .16);
  const stones = Array.from({ length: 9 }, (_, i) => {
    const stone = addGroup(THREE, scene, 'Building stone', STONES[0] + Math.cos(i * 2.4) * (i < 6 ? .32 : .12), i < 6 ? .1 : .27, STONES[1] + Math.sin(i * 2.4) * (i < 6 ? .28 : .1), i);
    mesh(rough, matte([0xb3a78f, 0xa3977f, 0xc2b69e][i % 3]), 0, 0, 0, .34, .22, .26, stone);
    return stone;
  });
  const carried = addGroup(THREE, rapunzel.grip, 'Carried stone', 0, -.06, .06);
  mesh(rough, matte(0xb3a78f), 0, 0, 0, .24, .17, .2, carried);
  const dust = createSparkles(THREE, scene, { count: 40, name: 'Building dust' });

  // A sparrow (its wings fold when it sits) and a rabbit.
  const { bird: sparrow, fly } = createFlyingBird(THREE, kit, scene, 'Sparrow');
  sparrow.scale.setScalar(1.15);
  const rabbit = addGroup(THREE, scene, 'Meadow rabbit', L.rabbit.from[0], 0, L.rabbit.from[2], RABBIT_YAW);
  addRabbit(THREE, kit, rabbit, 0, 0, 0, { color: 0xc8b498 });
  rabbit.scale.setScalar(1.35);
  // Flowers round the place where she sings: they open to her song.
  const patch = addGroup(THREE, scene, 'Evening flowers', -1.75, 0, -.05);
  const petals = [0xf2d060, 0xe86a8a, 0xffffff, 0x9a7ae0, 0xf29a4a];
  const ball = new THREE.SphereGeometry(1, 7, 5), stalks = createPainter(THREE);
  const buds = Array.from({ length: 16 }, (_, i) => {
    const a = i * 2.4, r = .1 + .17 * Math.sqrt(i), h = .24 + (i % 3) * .06, x = Math.cos(a) * r, z = Math.sin(a) * r;
    stalks.add(new THREE.CylinderGeometry(.009, .013, h, 5), 0x5a8a44, { at: [x, h / 2, z] }).add(ball, 0x6f9c4e, { at: [x + .05, h * .4, z], turn: [0, 0, .7], scale: [.065, .014, .026] });
    const bud = addGroup(THREE, patch, 'Evening bloom', x, h, z), head = createPainter(THREE);
    paintFlower(head, ball, 0, 0, 0, .095, petals[i % 5], 0xf6e08a, true);
    head.mesh('Petals', bud);
    return bud;
  });
  stalks.mesh('Flower stalks', patch);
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

  // One soft shadow map over the meadow and the cottage.
  const { sun } = lights;
  sun.target.position.set(-1.5, .5, -1.6);
  sun.position.add(sun.target.position);
  scene.add(sun.target);
  for (const root of [rapunzel.object, set.cottage, set.well, rabbit, sparrow, patch, setDown, ...logs, ...stones]) root.traverse(node => {
    if (node.isMesh && !node.material.transparent && !node.material.isMeshBasicMaterial) node.castShadow = true;
  });
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 7, bottom: -7, near: .5, far: 26 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -.0006;
  sun.shadow.normalBias = .04;
  sun.shadow.intensity = .5;
  const shadows = createShadowClock(scene, sun);

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !rapunzel.busy });
  const closeUps = createCloseUps();
  const songAgain = createActionClock(EVENING_SONG_REPLAY.duration), breeze = createActionClock(2.5);
  const storyTap = createStoryTap({
    plan: EVENING_SONG_REPLAY,
    ready: () => clock.settled && !songAgain.active && !closeUps.active,
    playing: () => songAgain.active,
    start() { songAgain.start(); closeUps.block(EVENING_SONG_REPLAY.duration); sound('sing'); },
    // The other taps: she waves, and the wind blows through her short hair.
    react() { rapunzel.onTap(); breeze.start(); sound('breeze'); },
  });
  const flight = createActionClock(2.5), hop = createActionClock(2.2), draw = createActionClock(2.5);
  const open = createActionClock(2.4), bloom = createActionClock(2.4);
  const hand = new THREE.Vector3();
  let idle = 0, wind = 0, flap = 0, paddle = 0, heading = SING_YAW;
  const glassDay = new THREE.Color(0xa8ccd4), glassLit = new THREE.Color(0xffd88a);

  // The story, played by the film (away-watch.js); at rest it is already over.
  let filmAt = 0, was = 0;

  /** Where Rapunzel is and which way she faces at second `t` of the film. */
  function rapunzelAt(t) {
    if (t >= F.bird) return [L.sing, SING_YAW];
    if (t >= F.home) return [L.home, t > S.admire[0] + 2.6 ? .55 : yawTo(L.home, [VALLEY.cottage.x, 0, VALLEY.cottage.z])];
    if (t >= F.build) return [L.work, WORK_YAW];
    if (t >= F.gather) return [L.gather, yawTo(L.gather, t < 28 ? [STONES[0], 0, STONES[1]] : [TIMBER[0], 0, TIMBER[1]])];
    const walk = arrive.progress(pace(part(t, S.walk)));
    return [walk.position, t > S.look[0] + 1 && t < F.heart ? -2 : walk.yaw];
  }

  function update(dt) {
    idle += dt;
    flap += dt * 7;
    closeUps.update(dt);
    const showing = film.playing, t = showing ? filmAt : clock.update(dt), again = songAgain.update(dt), settled = !showing;
    const passed = step => showing && was < step && t >= step;
    const quick = [F.gather, F.build, F.home, F.bird].some(passed) ? 100 : dt;
    const act = (window, edge = .5) => (showing ? hold(t, window, edge) : 0);
    if (!reducedMotion()) {
      if (passed(.6) || passed(F.valley + .4)) sound('breeze');
      if (passed(S.gather[0] + 1.2)) sound('leaves');
      if (passed(S.walls[0] + .4) || passed(S.walls[0] + 2.2) || passed(S.walls[0] + 4) || passed(S.roof[0] + .4)) sound('hammer');
      if (passed(S.trim[1])) sound('gate');
      if (passed(F.home + .6)) sound('joy');
      if (passed(S.bird[0] + .5)) sound('chirp');
      if (passed(S.sing[0]) || passed(F.evening + .3)) sound('sing');
    }
    const evening = settled ? 1 : smooth(span(t, S.evening));

    // Rapunzel walks in, looks round, gathers, builds, is glad, and sings.
    const [spot, facing] = settled ? [L.sing, SING_YAW] : rapunzelAt(t);
    heading = settled ? SING_YAW : turnToward(heading, facing, quick, 2.6);
    rapunzel.object.position.set(...spot);
    rapunzel.object.rotation.y = heading;
    const looking = act(S.look, .7), heart = act(S.heart, .5), gathering = act(S.gather, .4), building = act([S.build[0], S.trim[1]], .4), admiring = act(S.admire, .6), missing = act(S.miss, .8);
    const sad = Math.max(showing && t < S.look[0] + 3 ? 1 - smooth(span(t, [S.look[0] + 1, S.look[0] + 3])) : 0, missing);
    const singing = Math.max(act([S.sing[0], S.sing[1] - .4], .6), again < 0 ? 0 : hold(again, [.8, 4], .6));
    const perch = settled ? 1 : smooth(span(t, [S.bird[0] - .4, S.bird[0] + .5])), bend = gathering * Math.max(0, Math.sin((t - S.gather[0]) * Math.PI / 2.6 * 2 - .6)), knock = Math.sin(t * 7);
    rapunzel.pose(dt, {
      walk: .85 * act([-1, S.walk[1] - .3], .5), bow: .55 * sad * (1 - missing) + .1 * building + .15 * missing, look: .85 * looking * Math.sin((t - S.look[0]) * 1.15) - .2 * missing,
      lookUp: .3 * singing + .2 * missing + .25 * act([S.roof[0], S.trim[1]], .6), reach: .95 * bend, crouch: .35 * bend,
      point: building * (.55 + .3 * knock), hold: Math.max(.8 * perch, .6 * act([S.gather[0] + 1.6, S.gather[1] + 1], .4) * (1 - bend), .32 * (showing && t < F.gather ? 1 : 0)),
      open: .2 * singing * (1 - perch) + .5 * act([S.admire[0] + 2.8, S.admire[1]], .6), cheek: .8 * act([S.admire[0], S.admire[0] + 2.4], .6) + .6 * act([F.alone + 1, F.valley], .7),
      expression: sad > .5 ? 'sad' : looking > .5 && t < F.valley + 3 ? 'surprised' : 'smile',
      talking: singing > .5 || act([S.heart[0] + .2, S.heart[0] + 2.6], .2) > .5,
    });
    bundle.visible = showing && t < F.gather;
    setDown.visible = !bundle.visible;
    mallet.visible = showing && t >= F.build && t < F.home;
    carried.visible = showing && t > S.gather[0] + 1.9 && t < F.build;
    // Her short hair stirs all the time, and blows out behind her in the breeze.
    const br = breeze.update(dt);
    const gust = Math.max(br < 0 ? 0 : hold(br, [0, 1.8], .5), .6 * act([-1, S.look[1]], .5), .35 * act([F.evening, S.settle + 1], .8));
    wind += dt * 4;
    hair.forEach((lock, i) => lock.rotation.set(.12 + .05 * Math.sin(wind * .5 + i) + gust * (.65 + .18 * Math.sin(wind + i * .8)), 0, .2 * gust * Math.sin(wind * .8 + i)));

    // Her home goes up: walls, roof, then the window, door and garden.
    const walls = settled ? 1 : smooth(part(t, S.walls)), roof = settled ? 1 : smooth(part(t, S.roof)), trim = settled ? 1 : smooth(part(t, S.trim));
    const { cottageParts: parts } = set;
    parts.walls.visible = walls > 0;
    parts.walls.scale.y = Math.max(.01, walls);
    parts.roof.visible = roof > 0;
    parts.roof.position.y = 1.3 * (1 - roof);
    parts.roof.scale.setScalar(.6 + .4 * roof);
    for (const piece of [parts.trim, set.door]) { piece.visible = trim > 0; piece.scale.setScalar(Math.max(.01, trim)); }
    stones.forEach((stone, i) => { stone.visible = walls < 1 - i / stones.length; });
    logs.forEach((log, i) => { log.visible = i < 3 || roof < 1 - (i - 3) / 6; }); // three stay as firewood
    if (!reducedMotion()) for (const step of [S.walls[0] + .2, S.walls[0] + 2, S.walls[1] - .6, S.roof[1] - .2, S.trim[1] - .2]) if (passed(step)) {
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
    const flying = Math.max(1 - smooth((down - .9) / .1), f < 0 ? 0 : hold(f, [0, 1.55], .9));
    sparrow.visible = settled || t >= S.bird[0];
    sparrow.position.set(
      hand.x + 3.4 * (1 - down) + .75 * fK * Math.sin(round1 + 1),
      hand.y + .06 + 2.2 * (1 - down) + .45 * fK + .03 * flying * Math.sin(flap),
      hand.z + 1.6 * (1 - down) * down - 2 * (1 - down) + .75 * fK * Math.cos(round1 + 1));
    sparrow.rotation.y = SING_YAW + 1.2 + round1;
    sparrow.rotation.z = .08 * singing * Math.sin(idle * 5) * (1 - flying);
    fly(flying, idle);

    // The rabbit hops up to listen.
    const nearK = settled ? 1 : part(t, S.rabbit);
    const h = hop.update(dt), hK = h < 0 ? 0 : hold(h, [0, 1.6], .4);
    rabbit.position.set(L.rabbit.from[0] + (L.rabbit.to[0] - L.rabbit.from[0]) * nearK,
      .22 * Math.abs(Math.sin(nearK * Math.PI * 4)) + .35 * hK * Math.abs(Math.sin(Math.max(0, h) * 5)),
      L.rabbit.from[2] + (L.rabbit.to[2] - L.rabbit.from[2]) * nearK);
    rabbit.rotation.y = RABBIT_YAW + 1.2 * hK;

    // The flowers open to her song and stay open.
    const fl = bloom.update(dt), flK = fl < 0 ? 0 : hold(fl, [0, 1.8], .45);
    const opened = settled ? 1 : smooth(span(t, [S.sing[0], S.sing[0] + 6]));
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
    set.pane.material.color.lerpColors(glassDay, glassLit, evening);

    const d = draw.update(dt);
    set.bucket.position.y = .85 - .4 * (d < 0 ? 0 : hold(d, [0, 1.8], .6));
    paddle += dt * .2;
    set.ducks.rotation.y = paddle;
    set.flyBirds(idle);
    set.ripple(idle);
    dust.update(dt);
    shadows.update(dt);
    was = t;
  }

  function rewind() {
    filmAt = was = 0;
    idle = 0;
    wind = 0;
    flap = 0;
    paddle = 0;
    heading = SING_YAW;
    shadows.reset();
    for (const action of [clock, songAgain, storyTap, closeUps, breeze, flight, hop, draw, open, bloom]) action.reset();
    rapunzel.reset();
    dust.clear();
  }
  const film = createAwayFilm({ at: value => { filmAt = value; }, start() { rewind(); heading = START_YAW; update(0); } });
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
  const prop = (id, object, radius, y, action, cue) => ({ id, object, hit: createHitBox(THREE, object, { radius, y }),
    ...closeUps.target(AWAY_CLOSEUPS[id], play(action, cue)) });
  return Object.assign(template.complete({
    update, reset, music: MUSIC.away,
    tapTargets: [
      { ...rapunzel, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      prop('sparrow', sparrow, .28, .12, flight, 'chirp'),
      prop('rabbit', rabbit, .4, .25, hop, 'boing'),
      prop('valley-well', set.well, .9, .9, draw, 'well'),
      prop('evening-flowers', patch, .7, .25, bloom, 'leaves'),
      prop('rapunzel-cottage', set.cottage, 1.8, 1.4, open, 'gate'),
    ].map(toTapTarget),
  }), { watch: film });
}
