import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createBird } from './birds.js';
import { aimKey, createSplinePath, heroPose } from './camera-track.js';
import { addAppleTree, addFlowers } from './flora.js';
import { metadata } from './metadata.js';
import { createOrchard, knollHeight, ORCHARD, orchardGround } from './orchard.js';
import { addSkyDome } from './sky.js';

// Scene 8: a fresh spring morning. The duckling, bigger now, with white feathers coming
// through the grey, walks out of the farmer's barn into the sunshine and spreads his
// wings: they are big and strong. He runs, flaps hard and flies for the first time, up
// over the blossoming apple trees (the main moment, about 3 s, the camera beside him,
// petals drifting), sees the park lake with three swans beyond the knoll and glides down
// onto the knoll to look at them. The camera stands on one spot and turns in place.
export const SPRING_STEPS = Object.freeze({
  out: [.3, 2.8], spread: [2.6, 4.2], run: [4, 5], fly: [5, 11.4], see: [9.4, 12.6], land: [11, 11.8], settle: 12.6,
});
const S = SPRING_STEPS;
const K = ORCHARD.knoll;
export const SPRING_LAYOUT = Object.freeze({
  out: [[-7.2, 0, 3.6], [-5.4, 0, 3.6], [-3.6, 0, 3.4]],
  takeoff: [-2.2, 0, 2.6],
  flight: [[-2.2, 0, 2.6], [-1.2, 1.5, 1.8], [.2, 4.8, .4], [1.6, 5.3, -2.6], [2.9, 3.8, -5.8], [3, K.top, -8.2]],
  loop: [[3, K.top, -8.2], [4.8, 3.2, -6.2], [3.8, 4.8, -2.8], [.8, 4.8, -3.4], [.6, 3.4, -7], [3, K.top, -8.2]],
});
const L = SPRING_LAYOUT;
const outPath = createPathMover(L.out);
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const LAND = L.flight.at(-1), W = L.out.at(-1);
const LAKE_YAW = yawTo(LAND, [3.8, 0, -18]);
const flightPath = createSplinePath(L.flight), loopPath = createSplinePath(L.loop);
const RUN_YAW = yawTo(W, L.takeoff);
/** Where he is at opening time t (walking out, running, flying); [x, y, z] and heading. */
function placeAt(t) {
  if (t < S.out[1]) { const q = outPath.progress(smooth(span(t, S.out))); return { position: q.position, yaw: q.yaw }; }
  if (t < S.run[0]) return { position: W, yaw: RUN_YAW };
  if (t < S.fly[0]) { const k = smooth(span(t, S.run)); return { position: W.map((v, i) => v + (L.takeoff[i] - v) * k), yaw: RUN_YAW }; }
  return flightPath.progress(smooth(span(t, S.fly)));
}
// The camera flies beside him on his sunny (east) side, a little ahead, so his face shows.
function besideKey(t, { side = 3.2, ahead = 2.4, up = .8 } = {}) {
  const { position: [x, y, z], yaw } = placeAt(t + .1);
  const fx = Math.sin(yaw), fz = Math.cos(yaw);
  const eye = [x + fx * ahead - fz * side, y + up + .6, z + fz * ahead + fx * side];
  return aimKey(t, eye, [x, y + .9, z]);
}
// At the end he looks at the swans on the lake, his head turned a little back to us.
const POSE_EYE = [LAND[0] + Math.sin(LAKE_YAW + Math.PI - 1.25) * 3.3, 2.75, LAND[2] + Math.cos(LAKE_YAW + Math.PI - 1.25) * 3.3];
const GROWTH = .55;
const LOOK_BACK = .6; // his head turn toward the end pose's camera

// The camera orbits freely through 360° around the main character.
export const SPRING_POSE = heroPose([LAND[0], LAND[1] + 1, LAND[2]], POSE_EYE, { distance: 4.5, height: 1, orbitGround: orchardGround });
export const SPRING_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // He walks out of the barn into the morning sun, toward us (straight at the doors).
    { t: 0, look: [-5.6, 1, 3.6], angle: Math.PI / 2, distance: 4.8, height: .7 },
    // He spreads his wings: big and strong.
    { t: 2.8, look: [W[0], .95, W[2]], angle: 1.25, distance: 3.3, height: .45 },
    // He runs, flapping hard, takes off and flies up over the blossoming apple trees:
    // the camera flies beside him.
    besideKey(4.3, { side: 3.2, ahead: 2.2, up: .9 }),
    besideKey(5.2, { up: 1.3 }),
    besideKey(6.1, { up: 2.2, ahead: 2.8 }),
    ...[7, 7.9, 8.8].map(t => besideKey(t)),
    besideKey(9.7, { side: 3.8, ahead: 1.8, up: .7 }),
    // He glides down to the knoll and lands, seeing the lake and the swans (his face).
    { t: 11.4, look: [LAND[0], LAND[1] + .85, LAND[2]], angle: LAKE_YAW - .55, distance: 3, height: .55 },
  ],
});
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
export const springGround = orchardGround;

export function createSpringScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'spring'),
    renderScene: scene, ...SPRING_POSE, intro: SPRING_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, round, box } = kit;
  setupSceneLighting(THREE, scene, {
    sky: 0xbfe2f6, fog: [30, 90], fogColor: 0xd8eef8,
    hemisphere: [0xfff6e0, 0x7aa860, 1.8],
    sun: { color: 0xfff0d0, intensity: 2.3, position: [8, 9, 6] },
  });
  addSkyDome(THREE, scene, { top: 0x6ab4ec, horizon: 0xe4f4fc, below: 0xd8eef8,
    sun: { direction: [.7, .45, .55], color: 0xfffbe8, glow: 0xfff0b0, size: 4 } });
  const sound = createStorySound(audio);
  createOrchard(THREE, scene, kit);

  const grey = createBird(THREE, scene, kit, 'ugly', L.out[0][0], L.out[0][2], Math.PI / 2, sound, { growth: GROWTH, tapSound: 'cheep' });
  grey.object.rotation.order = 'YXZ';
  const swans = ORCHARD.swans.map(([x, z], i) => createBird(THREE, scene, kit, 'swan', x, z, [-.6, .2, 2.6][i], sound, { tapSound: 'trumpet' }));
  const swanGroup = addGroup(THREE, scene, 'Park swans');
  for (const swan of swans) swanGroup.attach(swan.object);

  // The apple tree nearest the camera shakes and lets its petals go.
  const Sh = ORCHARD.shaker;
  const shaker = addGroup(THREE, scene, 'Shaking apple tree', Sh.x, 0, Sh.z);
  addAppleTree(THREE, kit, shaker, 0, 0, Sh.h, { yaw: .4 });
  const petalGroup = addGroup(THREE, scene, 'Falling petals', Sh.x, 0, Sh.z);
  const petalColors = [0xfff6fa, 0xf6c6d6, 0xffffff];
  const petals = Array.from({ length: 22 }, (_, i) => {
    const petal = mesh(round, matte(petalColors[i % 3]), 0, 0, 0, .07, .015, .06, petalGroup);
    petal.name = 'Petal';
    const a = i * 2.39996;
    return { petal, x: Math.sin(a) * (.5 + (i % 5) * .7), z: Math.cos(a) * (.5 + (i % 4) * .8), phase: (i * .618) % 1, speed: .16 + (i % 3) * .03 };
  });
  const UP = new THREE.Vector3(0, 1, 0);

  // A lamb on the meadow by the barn.
  const lamb = addGroup(THREE, scene, 'Lamb', ORCHARD.lamb.x, 0, ORCHARD.lamb.z, -.8);
  const wool = matte(0xfbf8f0), face = matte(0x3a3230);
  const lambBody = addGroup(THREE, lamb, 'Lamb body');
  for (const [x, y, z, r] of [[0, .55, 0, .32], [.14, .62, .16, .22], [-.14, .62, .16, .22], [.14, .6, -.18, .22], [-.14, .6, -.18, .22], [0, .74, 0, .24]])
    mesh(round, wool, x, y, z, r, r * .9, r, lambBody);
  for (const [x, z] of [[-.13, .18], [.13, .18], [-.13, -.18], [.13, -.18]]) mesh(box, face, x, .2, z, .06, .4, .06, lambBody);
  const lambHead = addGroup(THREE, lambBody, 'Lamb head', 0, .72, .38);
  mesh(round, face, 0, 0, .06, .13, .14, .16, lambHead);
  mesh(round, wool, 0, .12, 0, .13, .08, .12, lambHead);
  for (const s of [-1, 1]) {
    mesh(round, face, s * .16, .02, 0, .1, .04, .05, lambHead);
    mesh(round, matte(0xffffff), s * .06, .04, .18, .03, .03, .02, lambHead);
  }
  // A rabbit at the foot of the knoll.
  const R = ORCHARD.rabbit;
  const rabbit = addGroup(THREE, scene, 'Rabbit', R.x, 0, R.z, -2.2);
  const brown = matte(0xa8866a);
  const bunny = addGroup(THREE, rabbit, 'Rabbit body');
  mesh(round, brown, 0, .2, 0, .17, .19, .22, bunny);
  mesh(round, matte(0xf4ece0), 0, .22, -.2, .07, .07, .07, bunny);
  mesh(round, brown, 0, .38, .14, .12, .11, .12, bunny);
  for (const s of [-1, 1]) {
    mesh(round, brown, s * .05, .56, .1, .035, .13, .02, bunny).rotation.z = s * -.15;
    mesh(round, matte(0x2a2420), s * .06, .41, .24, .02, .02, .02, bunny);
  }
  mesh(round, matte(0xe89aa8), 0, .37, .26, .02, .015, .015, bunny);
  // A butterfly over the flowers on the knoll.
  const Fl = ORCHARD.flowers;
  const flowers = addGroup(THREE, scene, 'Wild flowers', Fl.x, knollHeight(Fl.x, Fl.z) - .1, Fl.z);
  addFlowers(kit, flowers, 0, 0, [0xf6d24a, 0xf08aa8, 0xffffff, 0xd0a0e8], { count: 9, spread: .6, h: .45 });
  const butterfly = addGroup(THREE, scene, 'Butterfly');
  mesh(box, matte(0x3a3028), 0, 0, 0, .03, .03, .14, butterfly);
  const butterflyWings = [-1, 1].map(s => {
    const wing = addGroup(THREE, butterfly, 'Butterfly wing');
    mesh(round, matte(0xf6a83a), s * .1, 0, .02, .1, .01, .08, wing);
    mesh(round, matte(0xf8d070), s * .08, 0, -.07, .07, .01, .05, wing);
    return { wing, s };
  });
  // A bird's nest on a post, three chicks in it.
  const N = ORCHARD.nest;
  const nest = addGroup(THREE, scene, 'Bird nest', N.x, 0, N.z);
  mesh(box, matte(0x8a6a4a), 0, .6, 0, .14, 1.2, .14, nest);
  mesh(new THREE.CylinderGeometry(.28, .2, .14, 9), matte(0x9a7a50), 0, 1.24, 0, 1, 1, 1, nest);
  const chicks = [-.1, .02, .12].map((x, i) => {
    const chick = addGroup(THREE, nest, 'Nest chick', x, 1.3, i === 1 ? -.08 : .06);
    mesh(round, matte(0xb8a088), 0, .04, 0, .07, .07, .07, chick);
    const beak = mesh(new THREE.ConeGeometry(.03, .07, 4), matte(0xf6c84a), 0, .09, .04, 1, 1, 1, chick);
    beak.rotation.x = -.6;
    return chick;
  });

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !grey.busy });
  const loopAgain = createActionClock(LOOP_REPLAY.duration);
  const storyTap = createStoryTap({
    plan: LOOP_REPLAY,
    ready: () => clock.settled && !loopAgain.active,
    playing: () => loopAgain.active,
    start() { loopAgain.start(); sound('flutter'); },
    react() { grey.onTap(); },
  });
  const shake = createActionClock(2.4), call = createActionClock(2.4), skip = createActionClock(2), bound = createActionClock(2), flit = createActionClock(2.4), feed = createActionClock(2.2);
  let idle = 0, heading = Math.PI / 2;

  function update(dt) {
    idle += dt;
    const t = clock.update(dt), again = loopAgain.update(dt), settled = clock.settled;
    const at = step => settled || t >= step;
    if (!reducedMotion()) {
      if (clock.passed(S.out[0] + .2)) sound('cheep');
      if (clock.passed(S.spread[0] + .3)) sound('wonder');
      if (clock.passed(S.run[0] + .4)) sound('flutter');
      if (clock.passed(S.fly[0] + 2)) sound('bloom');
      if (clock.passed(S.see[0] + .4)) sound('trumpet');
      if (clock.passed(S.land[1])) sound('welcome');
    }
    // He walks out, spreads his wings, runs, takes off, flies over the trees and lands.
    let x, y = 0, z, facing, pitch = 0, airborne = 0, gliding = 0;
    const curve = again >= 0 ? loopPath : flightPath;
    const u = again >= 0 ? smooth(span(again, [.3, 6.2])) : settled ? 1 : smooth(span(t, S.fly));
    if (again < 0 && !at(S.out[1])) { const q = outPath.progress(smooth(span(t, S.out))); [x, , z] = q.position; facing = q.yaw; }
    else if (again < 0 && !at(S.run[0])) { [x, , z] = W; facing = yawTo(W, L.takeoff); }
    else if (again < 0 && !at(S.fly[0])) {
      const k = smooth(span(t, S.run));
      x = W[0] + (L.takeoff[0] - W[0]) * k; z = W[2] + (L.takeoff[2] - W[2]) * k; facing = yawTo(W, L.takeoff);
    } else if (u < 1) {
      const q = curve.progress(u);
      [x, y, z] = q.position;
      facing = q.yaw;
      pitch = -Math.max(-.45, Math.min(.45, q.pitch)) * .6;
      airborne = Math.min(1, u * 14, (1 - u) * 10);
      gliding = smooth((u - .62) / .2);
    } else { [x, y, z] = LAND; facing = LAKE_YAW; }
    grey.object.position.set(x, y, z);
    heading = settled && again < 0 ? LAKE_YAW : t === 0 ? facing : turnToward(heading, facing, dt, 3.4);
    grey.object.rotation.y = heading;
    grey.object.rotation.x = pitch * airborne;
    const spreading = settled ? 0 : hold(t, S.spread, .45);
    const running = settled ? 0 : hold(t, [S.run[0], S.fly[0] + .3], .25);
    const seeing = settled ? .6 : hold(t, [S.see[0], S.settle + 1], .5);
    grey.pose(dt, {
      walk: settled ? 0 : hold(t, [S.out[0], S.out[1] - .1], .3) + 1.2 * running * (1 - airborne),
      spread: Math.max(spreading, .6 * gliding * airborne, .25 * (settled ? 1 : 0)),
      flap: Math.max(running, .35 * spreading), fly: airborne * (1 - .7 * gliding),
      lookUp: .5 * spreading - .25 * gliding * airborne, look: .3 * spreading * Math.sin(idle * .9) + LOOK_BACK * (settled ? 1 : smooth(span(t, [11.8, S.settle]))), proud: .5 * seeing,
      stretch: .3 * airborne, expression: at(S.spread[0]) ? 'happy' : 'surprised', quack: .5 * running,
    });

    // The swans on the lake below swim gently and lift their necks.
    const c = call.update(dt), cK = c < 0 ? 0 : hold(c, [0, 2], .4);
    swans.forEach((swan, i) => {
      swan.object.position.y = .012 + .03 * Math.sin(idle * 1.2 + i);
      swan.pose(dt, { swim: 1, stretch: .4 * cK, lookUp: .3 * cK, quack: cK, proud: .3 });
    });

    // Props: petals fall (a shake sends more), the lamb skips, the rabbit bounds, the butterfly flits, chicks cheep.
    const sh = shake.update(dt), sK = sh < 0 ? 0 : hold(sh, [0, 2], .4);
    shaker.rotation.set(.05 * sK * Math.sin((sh < 0 ? 0 : sh) * 5), 0, .06 * sK * Math.cos((sh < 0 ? 0 : sh) * 5));
    for (const { petal, x: px, z: pz, phase, speed } of petals) {
      const fall = (idle * speed * (1 + sK) + phase) % 1;
      petal.position.set(px + .3 * Math.sin(idle * 1.1 + phase * 9), 3.8 * (1 - fall) + .03, pz + .3 * Math.cos(idle + phase * 7));
      petal.position.applyAxisAngle(UP, .4 * Math.sin(idle * .3 + phase));
      const grow = Math.min(1, fall * 12, (1 - fall) * 12);
      petal.scale.set(.07 * grow, .015 * grow, .06 * grow);
      petal.rotation.set(.7 * Math.sin(idle * 2 + phase * 5), idle * .9 + phase * 4, .6 * Math.cos(idle * 1.7 + phase * 3));
    }
    const lk = skip.update(dt), lK = lk < 0 ? 0 : hold(lk, [0, 1.6], .3);
    lambBody.position.y = .35 * lK * Math.abs(Math.sin((lk < 0 ? 0 : lk) * Math.PI * 1.25));
    lambHead.rotation.x = .15 * Math.sin(idle * .7) - .3 * lK;
    const b = bound.update(dt), bK = b < 0 ? 0 : hold(b, [0, 1.6], .3);
    bunny.position.y = .4 * bK * Math.abs(Math.sin((b < 0 ? 0 : b) * Math.PI * 1.25));
    bunny.position.z = .3 * bK;
    const f = flit.update(dt), fK = f < 0 ? 0 : hold(f, [0, 2], .5);
    const fa = idle * .7, fr = .7 + 1.2 * fK;
    butterfly.position.set(Fl.x + Math.cos(fa) * fr, knollHeight(Fl.x, Fl.z) + .6 + .25 * Math.sin(idle * 1.3) + 1.2 * fK, Fl.z + Math.sin(fa) * fr);
    butterfly.rotation.y = -fa;
    for (const { wing, s } of butterflyWings) wing.rotation.z = s * .6 * Math.sin(idle * 10);
    const n = feed.update(dt), nK = n < 0 ? 0 : hold(n, [0, 1.8], .3);
    chicks.forEach((chick, i) => { chick.position.y = 1.3 + .08 * nK * Math.abs(Math.sin((n < 0 ? 0 : n) * 5 + i)); chick.rotation.x = -.3 * nK; });
  }

  function reset() {
    idle = 0;
    heading = Math.PI / 2;
    for (const action of [clock, loopAgain, storyTap, shake, call, skip, bound, flit, feed]) action.reset();
    for (const actor of [grey, ...swans]) actor.reset();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  const prop = (id, object, hit, action, cue) => ({ id, object, hit, onTap() { action.start(); sound(cue); } });
  return template.complete({
    update, reset, music: MUSIC.spring,
    tapTargets: [
      { ...grey, id: 'grey-duckling', cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      { id: 'swans', object: swanGroup, hit: swans[1].hit, onTap() { call.start(); sound('trumpet'); swans.forEach(swan => swan.react()); } },
      prop('apple-tree', shaker, createHitBox(THREE, shaker, { radius: 1.6, y: 2.8 }), shake, 'rustle'),
      prop('lamb', lamb, createHitBox(THREE, lamb, { radius: .6, y: .5 }), skip, 'baa'),
      prop('rabbit', rabbit, createHitBox(THREE, rabbit, { radius: .5, y: .3 }), bound, 'boing'),
      prop('butterfly', butterfly, createHitBox(THREE, butterfly, { radius: .4 }), flit, 'bloom'),
      prop('bird-nest', nest, createHitBox(THREE, nest, { radius: .5, y: 1.2 }), feed, 'peeps'),
    ].map(toTapTarget),
  });
}
