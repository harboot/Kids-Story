import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { createStorySound } from './audio.js';
import { HOME_POSE } from './camera.js';
import { createCat } from './cat.js';
import { SPOTS, createRoomFriends } from './friends.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { TAU, clamp01, createKit, lerp } from './props.js';
import { createRaka, rakaView } from './raka.js';
import { DECK, createRoom } from './room.js';
import { createTobo } from './tobo.js';
import { createDock, createVacuum } from './vacuum.js';

// Scene 1, "The Cleaning Robot": Tobo wakes up, Raka's biscuit crumbles, Tobo tries his broom
// and the crumbs fly everywhere, and the cleaning robot drives out and eats them all.
export const HOME_LAYOUT = Object.freeze({
  dock: Object.freeze({ x: -2.4, z: -3.26 }), rest: Object.freeze({ x: -2.4, z: -2.2 }), // the dock's back panel is just behind the robot
  tobo: Object.freeze({ x: 3.8, z: 2, yaw: -.5 }), raka: Object.freeze({ x: 2.3, z: 1.5, yaw: .25 }), cat: Object.freeze({ x: 6.15, y: 1.09, z: -1.6, yaw: -1.45 }),
});
/** Where the biscuit's crumbs land: on the floor in front of Tobo, under his broom. */
export const HEAP = Object.freeze([2.7, 2.5]);
const L = HOME_LAYOUT;
export const HOME_STEPS = Object.freeze({ wake: [.4, 1.8], hello: [1.6, 2.8], drop: [2.9, 3.7], sweep: [4, 5.6], fly: [4.6, 5.7], start: [5.9, 6.6], drive: [6.6, 11.6], dock: [11.6, 12.4], cheer: [12, 13.2], settle: 13.9 });
const S = HOME_STEPS;
export const homeGround = (x, z) => {
  if (x > DECK.left && x < DECK.right && z > DECK.back && z < DECK.ramp) return 1;
  if (Math.hypot(x - L.raka.x, z - L.raka.z) < .8 || Math.hypot(x - L.tobo.x, z - L.tobo.z) < .9) return 2.3;
  return 0;
};
export const HOME_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [3.4, 1.3, 1.9], angle: -.35, distance: 4.8, height: 1.3 }, // Tobo wakes up beside Raka
    { t: 2.4, look: [3.2, 1.3, 1.9], angle: -.3, distance: 5, height: 1.4 },
    { t: 3.6, look: [2.8, .9, 2.2], angle: -.15, distance: 5.4, height: 2.3 }, // a biscuit crumbles
    { t: 5.4, look: [1.4, .8, 1.8], angle: -.05, distance: 7, height: 3.2 }, // the broom makes it worse
    { t: 6.6, look: [-2, .5, -1.8], angle: .15, distance: 5, height: 2.4 }, // who is waking up?
    { t: 9, look: [-.6, .4, .6], angle: -.1, distance: 7, height: 4.4 }, // round it goes
    { t: 11.2, look: [-1, .4, 0], angle: .15, distance: 6.8, height: 4 },
    { t: 12.9, look: [-.2, .8, -.4], angle: .03, distance: 8.2, height: 3.4 },
  ],
});
// The robot's ways, on the floor as [x, 0, z]. None of them goes through anything
// (tests/robots.test.mjs checks every frame).
const way = points => createPathMover(points.map(([x, z]) => [x, 0, z]));
const REST_AT = [L.rest.x, L.rest.z];
const CLEAN = [REST_AT, [-1.2, -1.2], [0, -.4], [.4, 1], [.2, 2.4], [-1.2, 2.3], [-2.5, 1.3], [-1.7, .2], [-.6, .8], [-1.4, -1], REST_AT];
/** Where the crumbs land after Tobo's broom: all along the robot's round. */
export const CRUMBS = Object.freeze(Array.from({ length: 32 }, (_, i) => {
  const at = 1.1 + i / 32 * (CLEAN.length - 3), n = Math.floor(at), k = at - n, [a, b] = [CLEAN[n], CLEAN[n + 1]];
  return Object.freeze([lerp(a[0], b[0], k) + .34 * Math.sin(i * 7.3), lerp(a[1], b[1], k) + .34 * Math.cos(i * 4.1)]);
}));
export const PLAYS = Object.freeze({ order: Object.freeze(['trail', 'chair', 'edge']),
  trail: Object.freeze({ end: 8.4, drive: [.5, 7.4] }),
  chair: Object.freeze({ end: 9.2, drive: [.5, 8.2] }),
  edge: Object.freeze({ end: 11, up: [.5, 4], look: [4, 6], down: [6, 10.2] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const PLAY_CINEMATICS = Object.freeze({
  trail: view(8.5, { t: 1.8, look: [-.9, .4, .5], angle: .1, distance: 6.6, height: 4.6 }, { t: 6.4, look: [-.9, .4, .5], angle: -.2, distance: 6.6, height: 4.6 }),
  chair: view(9.3, { t: 2, look: [1.4, .6, -2.6], angle: -.1, distance: 6.4, height: 3.6 }, { t: 7, look: [1.4, .6, -2.6], angle: .2, distance: 6.8, height: 4 }),
  edge: view(11.1, { t: 2.4, look: [-4.8, 1, -.4], angle: .55, distance: 5.6, height: 2.6 }, { t: 8.6, look: [-4.8, 1, -.8], angle: .7, distance: 5.6, height: 2.8 }),
});
// Miko's ride: the robot fetches her from beside the sofa and brings her back there.
const RIDE_STEPS = Object.freeze({ fetch: [0, 2.2], on: [2.2, 3.1], round: [3.1, 7.8], off: [7.8, 8.7], home: [8.7, 10.9] });
const BESIDE = [4.2, -.8];
const FETCH = [REST_AT, [-1.2, -1], [0, -.5], [2, -.45], BESIDE];
const FETCH_WAY = way(FETCH);
const RIDE_WAY = way([BESIDE, [2, -.45], [0, -.4], [-1.8, .4], [-2.4, 1.9], [-.8, 2.4], [.2, 1.1], [.2, -.3], [2, -.45], BESIDE]);
const [cx, cz] = SPOTS.chair, AROUND = 2.35;
const round = k => [cx - AROUND * Math.cos(k * Math.PI / 4), cz + AROUND * Math.sin(k * Math.PI / 4)]; // from its left, by the front
const WAYS = Object.freeze({
  clean: way(CLEAN),
  trail: way([REST_AT, [-.8, -1], [.2, .2], [.3, 1.8], [-1.3, 2.5], [-2.8, 1.5], [-2.2, -.1], [-.8, -.4], REST_AT]),
  chair: way([REST_AT, [-1, -1.7], ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(round), [-1, -1.7], REST_AT]),
  up: way([REST_AT, [-2.8, 0], [-2.8, 3.9], [-3.6, 4.4], [-5.75, 4.3], [-5.75, 2], [-5.75, -1.6]]),
});
/** The floor's height at [x, z]: flat, but for the ramp and the deck on the left. */
export function floorAt(x, z) {
  const { right, front, ramp: foot, height, back } = DECK;
  return x > right || z > foot || z < back ? 0 : height * clamp01((foot - z) / (foot - front));
}
/** The robot's height and the lift of its nose, from the floor under its front and back. */
export function stand(x, z, yaw) {
  const reach = .9, dx = Math.sin(yaw) * reach, dz = Math.cos(yaw) * reach, front = floorAt(x + dx, z + dz), back = floorAt(x - dx, z - dz);
  return { y: Math.max((front + back) / 2, floorAt(x, z)), tip: Math.atan2(front - back, 2 * reach) };
}
export const EDGE_STOP = Object.freeze([-5.75, -1.6]);

export const RAKA_VIEW = rakaView(HOME_LAYOUT.raka);

export function createHomeScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'home'), ...HOME_POSE, orbitGround: homeGround, renderScene: scene, intro: HOME_INTRO });
  const kit = createKit(THREE, scene);
  setupSceneLighting(THREE, scene, { sky: 0xffdcb0, hemisphere: [0xfff6ea, 0xb89478, 2.2], sun: { color: 0xffe6bc, intensity: 1.8, position: [-3, 8, 7] } });
  const sound = createStorySound(audio);
  createRoom(THREE, scene, kit);
  const friends = createRoomFriends(THREE, scene, kit, { sound });
  const dock = createDock(THREE, scene, kit); dock.object.position.set(L.dock.x, 0, L.dock.z);
  const robot = createVacuum(THREE, scene, kit), tobo = createTobo(THREE, scene, kit, L.tobo), raka = createRaka(THREE, scene, kit, L.raka), cat = createCat(THREE, scene, kit, L.cat);
  const sparkles = createSparkles(THREE, scene, { count: 80 });
  const crumbs = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: 0xb8742e, flatShading: true }), CRUMBS.length);
  crumbs.name = 'Crumbs'; crumbs.frustumCulled = false; scene.add(crumbs);
  const biscuit = kit.group(scene, 'Biscuit'), b = kit.shapes(biscuit);
  b.pipe(0xd89a52, 0, 0, 0, .26, .26, .09, 14).rotation.x = Math.PI / 2; for (const [x, y] of [[-.09, .07], [.08, .09], [.02, -.08]]) b.ball(0x5a3420, x, y, .05, .038);

  const dummy = new THREE.Object3D(), eaten = new Array(CRUMBS.length).fill(false);
  const HAND = [L.raka.x - .18, 1.25, L.raka.z + .6];
  const putCrumb = (i, x, y, z, size) => { dummy.position.set(x, y, z); dummy.rotation.set(i, i * 2, 0); dummy.scale.set(size, size * .7, size); dummy.updateMatrix(); crumbs.setMatrixAt(i, dummy.matrix); crumbs.instanceMatrix.needsUpdate = true; };
  /** `drop` 0..1: from the biscuit to a heap; `fly` 0..1: swept from the heap to all over the floor. */
  function scatter(drop, fly) {
    CRUMBS.forEach(([x, z], i) => {
      const hx = HEAP[0] + .5 * Math.sin(i * 2.4) * ((i % 5) / 5), hz = HEAP[1] + .5 * Math.cos(i * 2.4) * ((i % 5) / 5);
      const d = clamp01(drop * 1.5 - (i % 8) / 16), f = smooth(clamp01(fly * 1.4 - (i % 6) / 15));
      const px = f > 0 ? lerp(hx, x, f) : lerp(HAND[0], hx, d), pz = f > 0 ? lerp(hz, z, f) : lerp(HAND[2], hz, d);
      const py = f > 0 ? .06 + 4 * f * (1 - f) * (1 + (i % 4) * .3) : .06 + (HAND[1] - .06) * (1 - d * d);
      putCrumb(i, px, py, pz, drop > 0 && !eaten[i] ? .07 + .025 * (i % 3) : 0);
    });
  }
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 12, options = {}) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1, tint, ...options });
  function eat() {
    const { x, z } = robot.pose;
    CRUMBS.forEach(([px, pz], i) => {
      if (eaten[i] || Math.hypot(px - x, pz - z) > 1.05) return;
      eaten[i] = true; putCrumb(i, px, 0, pz, 0); sparkle(px, .25, pz, 0xfff2b0, 2, { spread: .2, size: .09, life: .7 });
    });
  }

  // Every other tap on the robot is the next game.
  const clock = createStoryClock({ settle: S.settle, reducedMotion, onSettle: calm });
  const play = createActionClock(Math.max(...PLAYS.order.map(key => PLAYS[key].end)), { onEnd: calm });
  const ready = () => clock.settled && !play.active && !ride.active;
  let next = 0, now = PLAYS.order[0], heading = 0, step = 0;
  const story = {
    cinematic: () => (ready() ? PLAY_CINEMATICS[PLAYS.order[next]] : null),
    onTap() { if (!ready()) { sound('beep'); return; } now = PLAYS.order[next]; next = (next + 1) % PLAYS.order.length; heading = 0; step = 0; play.start(); },
  };

  // The others: Tobo waves or gets dizzy, Raka waves or cheers, Miko rides the robot round.
  const reaction = (duration, variations, cue) => {
    let variation = 0, wanted = 0, amount = 0;
    const tap = createTapReaction({ duration, variations, apply(t, v) { variation = v; wanted = hold(t * duration, [.02, duration - .8], .6); }, rest() { wanted = 0; } });
    return {
      get variation() { return variation; },
      onTap() { sound(cue); tap.trigger(); },
      step(dt) { tap.update(dt); amount += Math.max(-dt * 2.4, Math.min(dt * 2.4, wanted - amount)); return amount; },
      reset() { tap.reset(); variation = 0; wanted = amount = 0; },
    };
  };
  const toboTap = reaction(2.4, 2, 'toot'), rakaTap = reaction(2.4, 2, 'hello'), catTap = reaction(2.4, 1, 'meow');
  const ride = createActionClock(RIDE_STEPS.home[1] + .8);

  function calm() {
    robot.set({ x: L.rest.x, z: L.rest.z, charge: 1 }); tobo.set({}); raka.set({}); raka.mood = 'smile';
    dock.show(1); biscuit.visible = false; eaten.fill(false); scatter(0, 0); heading = 0;
  }

  /** Puts the robot on a way at progress u (eased), turning calmly toward where it goes. */
  function drive(path, u, dt, extra = {}, backwards = false) {
    const at = path.progress(smooth(clamp01(u))), [x, , z] = at.position, moving = u > 0 && u < .995;
    heading = turnToward(heading, moving ? at.yaw + (backwards ? Math.PI : 0) : 0, dt, 5);
    robot.set({ x, z, yaw: heading, run: moving ? 1 : 0, ...stand(x, z, heading), ...extra });
  }

  function opening(t, dt) {
    const wake = smooth(span(t, S.wake)), sweep = hold(t, [S.sweep[0], S.sweep[1]], .4), joy = hold(t, S.cheer, .5);
    tobo.set({ wake, wave: hold(t, S.hello, .5), sweep, dizzy: hold(t, [5.2, 6.4], .5), cheer: joy, roll: 0 });
    raka.set({ wave: hold(t, [1.8, 2.6], .6), give: hold(t, [2.5, 3.5], .5), giggle: hold(t, [4.8, 6.6], .6), point: hold(t, [6.3, 8], .6), cheer: joy });
    raka.mood = t > S.fly[0] && t < 6 ? 'surprised' : 'smile';
    const drop = span(t, S.drop), fly = span(t, S.fly);
    biscuit.visible = t > 2.4 && t < S.drop[1];
    biscuit.position.set(HAND[0], HAND[1], HAND[2]); biscuit.scale.setScalar(Math.max(.05, 1 - clamp01(drop)));
    scatter(clamp01(drop), clamp01(fly));
    const u = span(t, S.drive);
    if (t < S.start[0]) robot.set({ x: L.rest.x, z: L.rest.z, wake: 0, charge: 1 });
    else if (u < 0) robot.set({ x: L.rest.x, z: L.rest.z, wake: smooth(span(t, S.start)), charge: 0 });
    else { drive(WAYS.clean, u, dt, { joy: hold(t, S.cheer, .3), charge: t > S.dock[1] - .4 ? 1 : 0 }); if (t > S.drive[0]) eat(); }
    dock.show(t < S.start[1] || t > S.dock[1] ? 1 : .3);

    if (clock.passed(S.wake[0])) sound('boot');
    if (clock.passed(S.hello[0])) sound('toot');
    if (clock.passed(S.drop[0])) sound('crunch');
    if (clock.passed(S.sweep[0])) sound('sweep');
    if (clock.passed(S.fly[0] + .2)) sound('uhoh');
    if (clock.passed(S.start[0])) { sound('beep'); sparkle(L.rest.x, 1.2, L.rest.z, 0x8fe8ff, 14); }
    if (clock.passed(S.drive[0])) sound('whirr');
    if (clock.passed(S.drive[0] + 2.4)) sound('whirr');
    if (clock.passed(S.dock[1])) { sound('charge'); sparkle(L.rest.x, 1.3, L.rest.z, 0x5ce08a, 18); }
    if (clock.passed(S.cheer[0])) sound('cheer');
  }

  function work(n, dt) {
    if (n >= PLAYS[now].end) { play.stop(); return; }
    const I = PLAYS[now];
    if (now === 'trail') { // a shining track on the floor
      drive(WAYS.trail, span(n, I.drive), dt, { joy: hold(n, [3, 6], .4) });
      if (robot.pose.run && Math.floor(n * 9) > step) { step = Math.floor(n * 9); sparkle(robot.pose.x, .15, robot.pose.z, [0x66f0ff, 0xffd24a, 0xff8fb4][step % 3], 3, { spread: .25, speed: .12, size: .16, life: 2.4 }); }
      raka.set({ point: hold(n, [1, 3.5], .6), cheer: hold(n, [6, 7.6], .5) }); tobo.set({ cheer: hold(n, [5, 7.4], .5) });
      if (play.passed(.3) || play.passed(3.8)) sound('whirr');
      if (play.passed(3)) sound('sparkle');
    } else if (now === 'chair') { // all round the chair
      drive(WAYS.chair, span(n, I.drive), dt, { joy: hold(n, [6, 8], .4) });
      raka.set({ giggle: hold(n, [2, 6.5], .6) }); tobo.set({ dizzy: hold(n, [3, 7.6], .6) });
      if (play.passed(.3) || play.passed(3.4) || play.passed(6)) sound('whirr');
      if (play.passed(4)) sound('giggle');
    } else { // up the ramp, stop at the edge, and safely back
      const look = hold(n, I.look, .3);
      if (n < I.look[0]) drive(WAYS.up, span(n, I.up), dt);
      else if (n < I.down[0]) { heading = turnToward(heading, Math.PI / 2, dt, 3); const reach = .3 * hold(n, [I.look[0] + .6, I.look[1] - .9], .4); robot.set({ x: EDGE_STOP[0] + reach, y: DECK.height, z: EDGE_STOP[1], yaw: heading, alert: look > .5 ? 1 : 0, run: reach > .02 && reach < .28 ? .4 : 0 }); }
      else drive(WAYS.up, 1 - span(n, I.down), dt, { joy: hold(n, [8.6, 10.2], .4) });
      raka.set({ point: look, cheer: hold(n, [9.2, 10.6], .5) }); tobo.set({ wave: hold(n, [7, 9.4], .6), dizzy: look });
      if (play.passed(.3) || play.passed(6.3)) sound('whirr');
      if (play.passed(I.look[0] + .5)) sound('alert');
      if (play.passed(I.down[1] - .4)) { sound('charge'); sparkle(L.rest.x, 1.3, L.rest.z, 0x5ce08a, 14); }
    }
  }

  function update(dt) {
    const d = dt > 0 ? dt : 0, t = clock.update(d), tb = toboTap.step(d), rk = rakaTap.step(d), ct = catTap.step(d);
    let catAt = [L.cat.x, L.cat.y, L.cat.z, L.cat.yaw];
    if (!clock.settled) opening(t, d);
    else if (play.update(d) >= 0 && play.active) work(play.t, d);
    else {
      tobo.set(toboTap.variation === 0 ? { wave: tb } : { dizzy: tb, cheer: tb * .4 });
      raka.set(rakaTap.variation === 0 ? { wave: rk } : { cheer: rk });
      if (ride.update(d) >= 0 && ride.active) { // the robot fetches Miko, takes a round with her on top and goes home
        const n = ride.t, R = RIDE_STEPS, on = smooth(span(n, R.on)) * (1 - smooth(span(n, R.off)));
        if (n < R.on[1]) drive(FETCH_WAY, span(n, R.fetch), d);
        else if (n < R.off[1]) drive(RIDE_WAY, span(n, R.round), d, { joy: hold(n, [3, 6], .4) });
        else drive(FETCH_WAY, 1 - span(n, R.home), d);
        const r = robot.pose, turn = Math.atan2(Math.sin(r.yaw - L.cat.yaw), Math.cos(r.yaw - L.cat.yaw));
        catAt = [lerp(L.cat.x, r.x, on), lerp(L.cat.y, .66, on) + 1.1 * Math.sin(Math.PI * on), lerp(L.cat.z, r.z, on), L.cat.yaw + turn * on];
        if (ride.passed(.2) || ride.passed(R.round[0])) sound('whirr');
      } else robot.set({ x: L.rest.x, z: L.rest.z, charge: 1 });
    }
    cat.object.position.set(catAt[0], catAt[1], catAt[2]); cat.object.rotation.y = catAt[3];
    cat.update(d, Math.max(ct, ride.active ? hold(ride.t, [.2, RIDE_STEPS.home[1]], .6) : 0));
    for (const thing of [robot, tobo, raka, friends, sparkles]) thing.update(d);
  }
  function reset() {
    for (const thing of [clock, play, ride, toboTap, rakaTap, catTap, robot, tobo, raka, cat, friends]) thing.reset();
    sparkles.clear(); next = step = 0; now = PLAYS.order[0]; calm(); update(0);
  }
  calm(); biscuit.visible = true; scatter(1, 0); robot.update(0); tobo.update(0); raka.update(0);
  mergeColoredParts(THREE, scene); // while everything is shown
  reset();
  return template.complete({ update, reset, music: MUSIC.home, tapTargets: [
    { ...robot, cinematic: story.cinematic, onTap: story.onTap },
    { ...tobo, onTap: toboTap.onTap },
    { ...raka, onTap: rakaTap.onTap, cinematic: () => (ready() ? RAKA_VIEW : null) },
    { ...cat, onTap: () => { catTap.onTap(); if (ready()) { heading = 0; ride.start(); } } },
    ...friends.targets,
  ].map(toTapTarget) });
}
