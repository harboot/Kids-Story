import { closeUpPlan, createCloseUps } from '../../core/close-ups.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { between } from '../../core/story-watch.js';
import { createSunShadows } from '../../core/sun-shadows.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createBird } from './birds.js';
import { createSplinePath, heroPose } from './camera-track.js';
import { addAppleTree, addFlowers } from './flora.js';
import { restless } from './idle.js';
import { metadata } from './metadata.js';
import { addSwallows } from './nature.js';
import { createOrchard, knollHeight, ORCHARD, orchardGround } from './orchard.js';
import { createPerson } from './people.js';
import { addSkyDome } from './sky.js';
import { createBees, createButterfly, createLamb, createNest, createPetals, createRabbit } from './spring-life.js';
import { createSpringFilm, SPRING_FILM as F, SPRING_STEPS as S } from './spring-watch.js';

// Scene 8: a fresh spring morning. The duckling, bigger now, with white feathers coming
// through the grey, walks out of the farmer's barn into the sunshine. Watch: he finds his
// feathers have changed, opens his big wings, runs, and flies for the first time, over the
// blossoming apple trees, while the farmer and his child cheer; he sees the park lake with
// three swans, glides down onto the knoll and gazes at them. In Play he stands on the knoll.
const K = ORCHARD.knoll;
export const SPRING_LAYOUT = Object.freeze({
  out: [[-7.4, 0, 3.6], [-5.4, 0, 3.6], [-3.6, 0, 3.4]],
  takeoff: [.9, 0, 2.9],
  // The flight, one leg for each shot.
  rise: [[.9, 0, 2.9], [1.9, .5, 2.6], [3.2, 2, 1.7], [4.9, 4, .2]],
  over: [[-5.2, 5.1, 1.5], [-2.6, 5.5, .2], [-.2, 5.6, -1.2], [1.4, 5.5, -2.5]],
  toLake: [[1.3, 5.3, -2.6], [2, 4.8, -5], [2.6, 4.3, -7.6]],
  landing: [[4.5, 4.4, -3.4], [3.9, 3.4, -5.2], [3.3, 2.1, -7.1], [3, K.top, -8.2]],
  loop: [[3, K.top, -8.2], [4.8, 3.2, -6.2], [3.8, 4.8, -2.8], [.8, 4.8, -3.4], [.6, 3.4, -7], [3, K.top, -8.2]],
  farmer: [-3.7, 0, .9], child: [-2.9, 0, 5.9],
});
const L = SPRING_LAYOUT;
const outPath = createPathMover(L.out);
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const LAND = L.landing.at(-1), W = L.out.at(-1);
const LAKE_YAW = yawTo(LAND, [3.8, 0, -18]), RUN_YAW = yawTo(W, L.takeoff);
const legs = Object.fromEntries(['rise', 'over', 'toLake', 'landing', 'loop'].map(name => [name, createSplinePath(L[name])]));
// At the end he looks at the swans on the lake, his head turned a little back to us.
const POSE_EYE = [LAND[0] + Math.sin(LAKE_YAW + Math.PI - 1.25) * 3.3, 2.75, LAND[2] + Math.cos(LAKE_YAW + Math.PI - 1.25) * 3.3];
const GROWTH = .55;
const LOOK_BACK = .6; // his head turn toward the end pose's camera

// The camera orbits freely through 360° around the main character.
export const SPRING_POSE = heroPose([LAND[0], LAND[1] + 1, LAND[2]], POSE_EYE, { distance: 4.5, height: 1, orbitGround: orchardGround });
// The story tap: he flies a loop over the orchard and lands back on the knoll.
export const LOOP_REPLAY = Object.freeze({
  duration: 6.6, fromPose: true, absolute: true,
  keys: [
    { t: .7, look: [3, 3, -7.5], angle: -.2, distance: 5, height: 3.3 },
    { t: 1.6, look: [3, 3.6, -5.2], angle: .6, distance: 6.4, height: 1.4 },
    { t: 3.8, look: [2.2, 4.2, -4.4], angle: .3, distance: 6.4, height: 0 },
    { t: 6, look: [LAND[0], 2, LAND[2]], angle: .35, distance: 3.4, height: .6 },
  ],
});
const O = ORCHARD, Fl = O.flowers;
// Close-ups of what is small or far (core/close-ups.js).
const near = plan => closeUpPlan({ from: SPRING_POSE, arrive: 1.5, ...plan });
export const SPRING_CLOSE_UPS = Object.freeze({
  swans: near({ look: [3.8, .9, -18.1], angle: -.5, distance: 5.6, height: 1.5, stay: 2.8 }),
  lamb: near({ look: [O.lamb.x, .55, O.lamb.z], angle: 3.4, distance: 2.8, height: .8, arrive: 1.9, stay: 2.6 }),
  rabbit: near({ look: [O.rabbit.x - .2, .4, O.rabbit.z], angle: -.4, distance: 2.5, height: .9, stay: 2.9, lift: .8 }),
  butterfly: near({ look: [Fl.x, knollHeight(Fl.x, Fl.z) + .6, Fl.z], angle: -1.2, distance: 1.8, height: .5, stay: 2.8 }),
  'bird-nest': near({ look: [O.nest.x, 1.2, O.nest.z], angle: 2.75, distance: 1.7, height: 1.3, stay: 2.8 }),
});
export const springGround = orchardGround;

export function createSpringScene({ THREE, scene, audio }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'spring'),
    renderScene: scene, ...SPRING_POSE });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const lights = setupSceneLighting(THREE, scene, {
    sky: 0xbfe2f6, fog: [30, 90], fogColor: 0xd8eef8,
    hemisphere: [0xfff6e0, 0x7aa860, 1.8],
    sun: { color: 0xfff0d0, intensity: 2.3, position: [8, 9, 6] },
  });
  addSkyDome(THREE, scene, { top: 0x6ab4ec, horizon: 0xe4f4fc, below: 0xd8eef8,
    sun: { direction: [.7, .45, .55], color: 0xfffbe8, glow: 0xfff0b0, size: 4 } });
  const sound = createStorySound(audio);
  const set = createOrchard(THREE, scene, kit);

  const grey = createBird(THREE, scene, kit, 'ugly', L.out[0][0], L.out[0][2], Math.PI / 2, sound, { growth: GROWTH, tapSound: 'cheep' });
  grey.object.rotation.order = 'YXZ';
  const swans = O.swans.map(([x, z], i) => createBird(THREE, scene, kit, 'swan', x, z, [-.6, .2, 2.6][i], sound, { tapSound: 'trumpet' }));
  const swanGroup = addGroup(THREE, scene, 'Park swans');
  for (const swan of swans) swanGroup.attach(swan.object);
  const farmer = createPerson(THREE, scene, kit, 'farmer', L.farmer[0], L.farmer[2], 1, sound, { season: 'spring' });
  const child = createPerson(THREE, scene, kit, 'child', L.child[0], L.child[2], 2, sound, { season: 'spring', tapSound: 'giggle' });

  // The apple tree nearest the camera shakes and lets its petals go.
  const Sh = O.shaker, shaker = addGroup(THREE, scene, 'Shaking apple tree', Sh.x, 0, Sh.z);
  addAppleTree(THREE, kit, shaker, 0, 0, Sh.h, { yaw: .4 });
  const petals = createPetals(THREE, scene, kit, [[Sh.x, Sh.z, 2.6, 3.9], [-4.4, -2.4, 3.2, 4.2], [7.8, -2.2, 2.4, 3.8], [-3.2, 8, 3.6, 4.2], [.5, -6, 4, 4.4]], 20);
  const flowers = addGroup(THREE, scene, 'Wild flowers', Fl.x, knollHeight(Fl.x, Fl.z) - .1, Fl.z);
  addFlowers(THREE, kit, flowers, 0, 0, [0xf6d24a, 0xf08aa8, 0xffffff, 0xd0a0e8], { count: 9, spread: .6, h: .45 });
  const lamb = createLamb(THREE, scene, kit, { ...O.lamb, yaw: -.7 }), ewe = createLamb(THREE, scene, kit, { ...O.ewe, name: 'Mother sheep', yaw: -1.2, size: 1.7, phase: 4 });
  const rabbit = createRabbit(THREE, scene, kit, { ...O.rabbit, yaw: -1 }), nest = createNest(THREE, scene, kit, { ...O.nest, yaw: 2.9 });
  const butterfly = createButterfly(THREE, scene, kit, [Fl.x, knollHeight(Fl.x, Fl.z) + .4, Fl.z]);
  const bees = createBees(THREE, scene, kit, [O.hive.x - .1, .95, O.hive.z + .3]);
  const swallows = addSwallows(THREE, scene, kit, { center: [2, 7.4, -6], reach: [11, 7] });
  const life = [lamb, ewe, rabbit, nest, butterfly];

  let time = 0, shadows = null;
  const film = createSpringFilm({ setTime: value => { time = value; }, resetPose, sound });
  const closeUps = createCloseUps();
  const loopAgain = createActionClock(LOOP_REPLAY.duration);
  const storyTap = createStoryTap({
    plan: LOOP_REPLAY,
    ready: () => !film.playing && !loopAgain.active && !closeUps.active,
    playing: () => loopAgain.active,
    start() { loopAgain.start(); closeUps.block(LOOP_REPLAY.duration); sound('flutter'); },
    react() { grey.onTap(); },
  });
  const shake = createActionClock(2.4), call = createActionClock(2.8);
  let idle = 0, heading = Math.PI / 2, farmerYaw = 1, childYaw = 2, shot = 0;

  /** Where he is at film time t: { at, yaw, pitch, air (0 on the ground), glide }. */
  function placeAt(t) {
    const fly = (name, window, { up = 0, down = 0, glide = 0, ease = k => k } = {}) => {
      const u = Math.max(0, Math.min(1, ease(span(t, window)))), q = legs[name].progress(u);
      return { at: q.position, yaw: q.yaw, pitch: -Math.max(-.5, Math.min(.5, q.pitch)) * .6, air: Math.min(up ? smooth(u / up) : 1, down ? smooth((1 - u) / down) : 1), glide };
    };
    if (t < S.out[1]) { const q = outPath.progress(smooth(span(t, S.out))); return { at: q.position, yaw: q.yaw }; }
    if (t < S.run[0]) return { at: W, yaw: t < F.grown ? Math.PI / 2 : t < F.spread ? 1.3 : 1.45 };
    if (t < F.rise) { const k = span(t, S.run) ** 1.8; return { at: W.map((v, i) => v + (L.takeoff[i] - v) * k), yaw: RUN_YAW, running: smooth(span(t, [S.run[0], S.run[0] + 1])) }; }
    if (t < F.orchard) return fly('rise', S.rise, { up: .16 });
    if (t < F.lake) return fly('over', S.over, { glide: .5 + .5 * Math.sin((t - F.orchard) * 1.1) });
    if (t < F.swans) return fly('toLake', S.toLake, { glide: .8 });
    if (t < S.land[1]) return fly('landing', S.land, { down: .2, glide: smooth(span(t, [S.land[0], S.land[0] + 2])) * (1 - smooth(span(t, [S.land[1] - 2, S.land[1] - 1.2]))), ease: k => 1 - (1 - k) ** 1.6 });
    return { at: LAND, yaw: LAKE_YAW };
  }

  function update(dt) {
    idle += dt;
    closeUps.update(dt);
    set.air.update(dt);
    const settled = !film.playing, t = settled ? S.settle : time, again = loopAgain.update(dt);
    const act = (window, edge = .5) => (settled ? 0 : hold(t, window, edge));
    const now = F.cuts.filter(cut => t >= cut).length, fresh = now !== shot || t === 0 || dt === 0;
    shot = now;
    let place = placeAt(t);
    if (again >= 0) {
      const u = smooth(span(again, [.3, 6.2]));
      if (u < 1) { const q = legs.loop.progress(u); place = { at: q.position, yaw: q.yaw, pitch: -Math.max(-.45, Math.min(.45, q.pitch)) * .6, air: Math.min(1, u * 14, (1 - u) * 10), glide: smooth((u - .62) / .2) }; }
    }
    const { at, yaw, pitch = 0, air = 0, glide = 0, running = 0 } = place;
    grey.object.position.set(...at);
    heading = fresh ? yaw : turnToward(heading, yaw, dt, 3.4);
    grey.object.rotation.y = heading;
    grey.object.rotation.x = pitch * air;
    const spread = act(S.spread, .9), preen = act(S.preen, .6), admire = act(S.admire, .5), gaze = settled ? .6 : act(S.gaze, .8), heart = act(S.heart, .7), dazzled = act([S.out[1] - 3, S.out[1]], .6);
    const still = settled && again < 0 ? restless(idle, 2, { peck: 0, strength: .7 }) : {};
    grey.pose(dt, {
      ...still,
      walk: settled ? 0 : between(t, ...S.out, .5) + 1.3 * running * (1 - air), pace: 1 + .4 * running,
      spread: Math.max(spread, .9 * glide * air, .25 * (settled ? 1 : 0) * (again < 0 ? 0 : 1)),
      // Two slow, strong beats to try them, then quick ones as he runs.
      flap: Math.max(running * (1 - air), .5 * act([S.spread[0] + 3, S.spread[1] - .6], .5), .55 * act(S.touch, .3)), fly: air * (1 - .72 * glide),
      lookUp: .25 * dazzled + .45 * spread - .25 * glide * air + .35 * act([75.2, 76.6], .4),
      look: (still.look ?? 0) * .5 + .85 * preen - .8 * admire + .35 * spread * Math.sin(t * .9) + LOOK_BACK * (settled ? 1 : smooth(span(t, [S.gaze[0] + .2, S.gaze[0] + 1.6]))),
      bow: .45 * preen + .3 * admire + .25 * heart, tilt: .3 * admire + .25 * heart, closed: act([79.2, 79.7], .15) > .5, shake: act(S.ruffle, .3),
      proud: Math.max(.6 * spread, .5 * gaze), stretch: .3 * air + .25 * act([S.gaze[0] + .6, S.heart[0]], .6), quack: .5 * act([29, 29.8], .2) + .6 * act([34.6, 35.4], .2),
      expression: settled || t > S.spread[0] ? (t > S.gaze[0] && t < S.heart[0] && !settled ? 'surprised' : 'happy') : t > S.ruffle[0] && t < S.spread[0] ? 'surprised' : 'happy',
    });

    // The farmer and his child open the door for him, and cheer as he flies.
    const from = at, far = settled || t > F.orchard;
    const fYaw = far ? yawTo(L.farmer, [3, 0, -6]) : yawTo(L.farmer, from), cYaw = far ? yawTo(L.child, [3, 0, -6]) : yawTo(L.child, from);
    farmerYaw = fresh ? fYaw : turnToward(farmerYaw, fYaw, dt, 1.8);
    childYaw = fresh ? cYaw : turnToward(childYaw, cYaw, dt, 1.8);
    farmer.object.rotation.y = farmerYaw;
    child.object.rotation.y = childYaw;
    const cheer = act(S.cheer, .6), upward = settled ? .1 : Math.max(.1, .8 * smooth(span(t, [F.rise, F.rise + 3])));
    farmer.pose(dt, { beckon: .9 * act(S.greet, .6), wave: settled ? .9 * hold(idle % 14, [6, 9], .6) : .95 * act([F.rise + 1, F.orchard - .4], .6), bow: .2 * act(S.greet, .6), lookUp: upward, look: .1 * Math.sin(idle * .6), expression: 'smile', talking: act([S.greet[0], S.greet[0] + 2.4], .2) > .5 });
    child.pose(dt, { clap: cheer * (1 - act([F.rise + 1.6, F.orchard - .6], .5)), wave: Math.max(act([F.rise + 1.6, F.orchard - .6], .5), settled ? .9 * hold(idle % 11, [2, 5.5], .6) : 0), lookUp: upward, look: .12 * Math.sin(idle * .8 + 1), expression: !settled && t > F.rise && t < F.orchard ? 'surprised' : 'smile', talking: cheer > .5 });

    // The swans on the lake swim gently, each in its own little round, and lift their necks.
    const c = call.update(dt), cK = Math.max(c < 0 ? 0 : hold(c, [0, 2.4], .5), act(S.call, .7));
    swans.forEach((swan, i) => {
      const a = idle * .11 + i * 2.1, [x, z] = O.swans[i];
      swan.object.position.set(x + .5 * Math.cos(a), .012 + .025 * Math.sin(idle * 1.2 + i), z + .35 * Math.sin(a));
      swan.object.rotation.y = [-.6, .2, 2.6][i] + .25 * Math.sin(a);
      const own = restless(idle, i + 3, { peck: 0, strength: .6 * (1 - cK) });
      swan.pose(dt, { ...own, swim: 1, stretch: .5 * cK, lookUp: .35 * cK, quack: cK * (.5 + .5 * Math.sin(idle * 5 + i * 2)), proud: .35 });
    });

    const sh = shake.update(dt), sK = sh < 0 ? 0 : hold(sh, [0, 2], .4);
    shaker.rotation.set(.05 * sK * Math.sin(Math.max(0, sh) * 5) + .008 * Math.sin(idle * .9), 0, .06 * sK * Math.cos(Math.max(0, sh) * 5) + .01 * Math.sin(idle * .7));
    petals.update(dt, Math.max(sK, act([F.orchard, F.lake], .8)));
    for (const one of life) one.update(dt);
    bees.update(idle);
    swallows.update(dt);
    shadows?.update(dt);
  }

  function resetPose() {
    time = idle = shot = 0;
    for (const action of [loopAgain, storyTap, shake, call, closeUps, set.air, petals, swallows, ...life]) action.reset();
    shadows?.reset();
    for (const actor of [grey, farmer, child, ...swans]) actor.reset();
    update(0);
  }
  function reset() {
    film.reset();
    resetPose();
  }
  reset();
  mergeRigidParts(THREE, scene);
  shadows = createSunShadows({ THREE, scene }, lights.sun, { center: [0, -2], half: 13, intensity: .42, keep: node => !/petals|Bees|Swallow|Brook|walls/i.test(node.name) });
  const prop = (id, object, radius, y, action, cue) => {
    const react = () => { if (!action.active) action.start(); sound(cue); };
    return { id, object, hit: createHitBox(THREE, object, { radius, y }), ...(SPRING_CLOSE_UPS[id] ? closeUps.target(SPRING_CLOSE_UPS[id], react) : { onTap: react }) };
  };
  const swansCall = closeUps.target(SPRING_CLOSE_UPS.swans, () => { if (!call.active) call.start(); sound('trumpet'); });
  return Object.assign(template.complete({
    update, reset, music: MUSIC.spring,
    tapTargets: [
      { ...grey, id: 'grey-duckling', cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      { id: 'swans', object: swanGroup, hit: swans[1].hit, ...swansCall },
      { ...farmer, id: 'farmer' },
      { ...child, id: 'child' },
      prop('apple-tree', shaker, 1.6, 2.8, shake, 'rustle'),
      prop('lamb', lamb.object, .6, .5, lamb, 'baa'),
      prop('rabbit', rabbit.object, .5, .3, rabbit, 'boing'),
      prop('butterfly', butterfly.object, .4, 0, butterfly, 'bloom'),
      prop('bird-nest', nest.object, .5, 1, nest, 'peeps'),
    ].map(toTapTarget),
  }), { watch: film });
}
