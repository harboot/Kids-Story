import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { createStorySound } from './audio.js';
import { DRONE_POSE } from './camera.js';
import { createDoctor } from './doctor.js';
import { DRONE, createDrone, createParcel } from './drone.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { TAU, createKit, lerp } from './props.js';
import { createRaka, rakaView } from './raka.js';
import { createTobo } from './tobo.js';
import { createValleyFriends } from './valley-friends.js';
import { createWater } from './river.js';
import { PAD, createValley, valleyHeight } from './valley.js';

// Scene 5, "The Flying Robot": the clinic over the hills waits for medicine, Tobo tries to
// fly with a paper propeller and lands in a bush, and the drone flies the box over, where
// it floats down on a parachute to the doctor.
export const DRONE_LAYOUT = Object.freeze({
  raka: Object.freeze({ x: -2.3, z: 3.4, yaw: .2 }), tobo: Object.freeze({ x: -.3, z: 3.6, yaw: .1 }), bush: Object.freeze([1.9, 3.6]),
  doctor: Object.freeze({ x: 4.2, z: -1.95, yaw: -.35 }), drop: Object.freeze([5.6, -1.85]), air: 4.1,
});
const L = DRONE_LAYOUT;
export const DRONE_STEPS = Object.freeze({ wait: [.3, 2], jump: [2.4, 3.6], leaves: 3.6, up: [4, 5.2], fly: [5.2, 8.2], drop: [8.4, 10.8], back: [10.2, 12.6], land: [12.6, 13.4], hop: [10.6, 11.6], cheer: [10.8, 13], settle: 13.8 });
const S = DRONE_STEPS;
export const RAKA_VIEW = rakaView(L.raka);
export const droneGround = (x, z) => Math.max(1.1, valleyHeight(x, z) + .2, Math.hypot(x - L.raka.x, z - L.raka.z) < 1.4 ? 2.1 : 0, Math.hypot(x - L.doctor.x, z - L.doctor.z) < 1.2 ? 2.3 : 0);
export const CLOUDS = Object.freeze([[-2.6, 5.2, -1.4], [1.4, 5.5, -2], [-.4, 6.6, -.8]].map(Object.freeze));
export const PLAYS = Object.freeze({ order: Object.freeze(['drop', 'birds', 'cloud']),
  drop: Object.freeze({ end: 11.5, load: [.2, 1], up: [1, 2.2], fly: [2.2, 4.8], fall: [5, 7.4], back: [5.6, 9.4], land: [9.4, 10.4] }),
  birds: Object.freeze({ end: 11, up: [.2, 2.6], ring: [2.6, 8], down: [8, 10.4] }),
  cloud: Object.freeze({ end: 10, up: [.2, 4], loop: [4, 6.2], down: [6.2, 9.4] }) });
/** A way through the air: `u` 0..1 along the points [x, y, z]; it starts and ends gently. */
export function along(points, u) {
  const lengths = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1], p[2] - points[i][2]));
  let left = smooth(u) * lengths.reduce((a, b) => a + b, 0), i = 0;
  while (i < lengths.length - 1 && left > lengths[i]) left -= lengths[i++];
  const k = lengths[i] ? Math.min(1, left / lengths[i]) : 0;
  return points[i].map((v, axis) => lerp(v, points[i + 1][axis], k));
}
const HOME = [PAD[0], .07, PAD[1]], HIGH = [PAD[0], L.air, PAD[1]], OVER = [L.drop[0], L.air, L.drop[1]];
const OUT = [HIGH, [-2.2, L.air, .2], [2.6, L.air, -.2], OVER];
const RING = { x: -.4, z: -.4, r: 3.4, y: 4 };
const ringAt = (a, r = RING.r, y = RING.y) => [RING.x - Math.cos(a) * r, y, RING.z + Math.sin(a) * r * .7];
const TO_CLOUD = [HIGH, [-4.4, 5.3, -.8], [-2.6, 5.4, -1.2], [-1, 5.6, -1.6]];

const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
/** A camera key with the drone at `p` in the middle. */
const on = (t, [x, y, z], angle = 0, distance = 7.4, rise = 1.3) => Object.freeze({ t, look: [x, y + .3, z], angle, distance, height: Math.max(2.4, y + rise) });
const PARCEL_SHOT = [L.drop[0], 2.6, L.drop[1]];
export const PLAY_CINEMATICS = Object.freeze({
  drop: view(11.6, on(1, HOME, .2, 6), on(2.2, HIGH, .2), on(3.5, along(OUT, .5), .05, 8.4), on(4.8, OVER, -.15), on(6.4, PARCEL_SHOT, -.25, 7.6, .8), on(7.4, PARCEL_SHOT, -.25, 7.6, .8), on(8.5, along(OUT, .5), -.1, 8.4), on(9.8, HIGH, .1), on(10.6, HOME, .2, 6)),
  birds: view(11.1, on(2.6, ringAt(0), .1, 9), on(4.3, ringAt(TAU * .25), .05, 9), on(5.3, ringAt(TAU * .5), 0, 9), on(6.3, ringAt(TAU * .75), -.05, 9), on(8, ringAt(0), -.1, 9), on(10.4, HOME, .1, 6.4)),
  cloud: view(10.1, on(2, TO_CLOUD[1], .2, 8, .2), on(4, TO_CLOUD.at(-1), .15, 8, -.2), on(6.2, TO_CLOUD.at(-1), -.1, 8, -.2), on(8, TO_CLOUD[1], 0, 8, .2), on(9.4, HOME, .1, 6.4)),
});
export const DRONE_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    on(0, HOME, .15, 6.4), // the drone waits on its pad
    Object.freeze({ t: 1.6, look: [5, 1.3, -2.2], angle: -.25, distance: 8.6, height: 3.4 }), // the clinic waits
    Object.freeze({ t: 2.8, look: [.8, 1.3, 3.4], angle: .1, distance: 6.4, height: 2.8 }), // Tobo tries to fly
    Object.freeze({ t: 3.8, look: [.6, 1.1, 3.4], angle: .15, distance: 6.6, height: 2.8 }),
    on(5.2, HIGH, .3), // the drone rises
    on(6.7, along(OUT, .5), .05, 8.6),
    on(8.3, OVER, -.15),
    on(9.8, PARCEL_SHOT, -.25, 7.8, .8), // the parachute, the drone above it
    on(10.6, PARCEL_SHOT, -.3, 7.6, .8),
    on(11.5, along(OUT, .5), -.1, 9),
    on(12.1, HIGH, .15, 9),
    Object.freeze({ t: 13.2, look: [-3.4, 1.2, 1.6], angle: .07, distance: 12, height: 6 }), // back over the pad
  ],
});

export function createDroneScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'drone'), ...DRONE_POSE, orbitGround: droneGround, renderScene: scene, intro: DRONE_INTRO });
  const kit = createKit(THREE, scene);
  setupSceneLighting(THREE, scene, { sky: 0x9fdcff, hemisphere: [0xf4fbff, 0x8fb878, 2.3], sun: { color: 0xfff0c8, intensity: 1.9, position: [-4, 9, 6] } });
  const sound = createStorySound(audio);
  createValley(THREE, scene, kit);
  let water = null;
  const friends = createValleyFriends(THREE, scene, kit, { sound });
  const clouds = CLOUDS.map(([x, y, z], i) => {
    const cloud = kit.group(scene, `Cloud ${i + 1}`, x, y, z), s = kit.shapes(cloud);
    for (const [dx, dy, r] of [[0, 0, .6], [-.55, -.1, .42], [.55, -.08, .46], [.18, .25, .42]]) s.ball(0xffffff, dx, dy, 0, r, r * .75, r * .7);
    return cloud;
  });
  const birds = [0, 1, 2].map(i => {
    const bird = kit.group(scene, `Bird ${i + 1}`), s = kit.shapes(bird); s.ball(0x3f5f8f, 0, 0, 0, .12, .11, .22); s.cone(0xffb02e, 0, 0, .25, .05, .12, 8).rotation.x = Math.PI / 2;
    const wings = [-1, 1].map(side => { const wing = kit.group(bird, 'Wing', side * .08, .03, 0); kit.shapes(wing).box(0x6f8fc0, side * .2, 0, 0, .36, .02, .16); return wing; });
    return { bird, wings };
  });
  // The bush Tobo lands on, and leaves that fly up.
  const bush = kit.group(scene, 'Bush', L.bush[0], 0, L.bush[1]), b = kit.shapes(bush);
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; b.ball(i % 2 ? 0x3f9e4a : 0x57b85a, Math.sin(a) * .5, .2, Math.cos(a) * .42, .36, .24, .32); } b.ball(0x57b85a, 0, .28, 0, .55, .22, .48);
  const parcel = createParcel(THREE, scene, kit), drone = createDrone(THREE, scene, kit);
  const tobo = createTobo(THREE, scene, kit, L.tobo), raka = createRaka(THREE, scene, kit, L.raka), doctor = createDoctor(THREE, scene, kit, L.doctor);
  // Tobo's paper propeller on a drinking straw.
  const propeller = kit.group(tobo.object, 'Paper propeller', -.2, 2.1, 0), prop = kit.shapes(propeller);
  prop.pipe(0xf6f7fa, 0, .1, 0, .025, .025, .3, 7); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; prop.box(i % 2 ? 0xff5a8a : 0xffd23a, Math.sin(a) * .22, .27, Math.cos(a) * .22, .14, .012, .36).rotation.y = a; }
  const sparkles = createSparkles(THREE, scene, { count: 100 });
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 12, options = {}) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: .5, tint, ...options });

  const clock = createStoryClock({ settle: S.settle, reducedMotion, onSettle: calm });
  const play = createActionClock(Math.max(...PLAYS.order.map(key => PLAYS[key].end)), { onEnd: calm });
  let next = 0, now = PLAYS.order[0], spun = 0;
  const ready = () => clock.settled && !play.active;
  const story = {
    cinematic: () => (ready() ? PLAY_CINEMATICS[PLAYS.order[next]] : null),
    onTap() { if (!ready()) { sound('beep'); return; } now = PLAYS.order[next]; next = (next + 1) % PLAYS.order.length; play.start(); },
  };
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
  const toboTap = reaction(2.4, 2, 'toot'), rakaTap = reaction(2.4, 2, 'hello'), doctorTap = reaction(2.4, 1, 'hello');

  const at = { x: HOME[0], y: HOME[1], z: HOME[2] };
  const fly = ([x, y, z], options) => { Object.assign(at, { x, y, z }); drone.place(x, y, z, options); };
  const rest = () => fly(HOME);
  const hang = (size = 1) => parcel.place(at.x, at.y - DRONE.hang - .2, at.z, { size: size * .8 });
  const delivered = (size = 1) => parcel.place(L.drop[0], .03, L.drop[1], { size });
  /** The box falling from under the drone, u 0..1: the parachute opens, then folds away. */
  function fall(u, t) {
    const from = L.air - DRONE.hang - .2;
    parcel.place(L.drop[0], lerp(from, .03, 1 - (1 - u) ** 1.6), L.drop[1], { open: smooth(span(u, [.02, .2])) * (1 - smooth(span(u, [.9, 1]))), size: lerp(.8, 1, u), swing: .14 * Math.sin(t * 3) * (1 - u) });
  }
  /** Birds far round the drone, `amount` 0..1 (they grow in from nothing). */
  function flock(amount, a) {
    birds.forEach(({ bird, wings }, i) => {
      bird.visible = amount > .02; bird.scale.setScalar(Math.max(.01, amount));
      const angle = a + 1.3 + i * .55, [x, y, z] = ringAt(angle, RING.r + 2, RING.y + .5 + i * .3); bird.position.set(x, y, z); bird.rotation.y = Math.atan2(Math.sin(angle), Math.cos(angle) * .7);
      wings.forEach((wing, side) => { wing.rotation.z = (side ? 1 : -1) * .55 * Math.sin(a * 4 + i); });
    });
  }
  function part() {
    clouds.forEach((cloud, i) => {
      const [x, y, z] = CLOUDS[i], near = smooth(Math.max(0, Math.min(1, (3.4 - Math.hypot(at.x - x, at.y + .4 - y)) / 1.4)));
      cloud.position.set(x, y, z - 2.6 * near);
    });
  }
  function toboHop(u, back) { // from home onto the bush (back: the way home)
    const a = [L.tobo.x, 0, L.tobo.z], c = [L.bush[0], .42, L.bush[1]], [from, to] = back ? [c, a] : [a, c], k = smooth(u);
    tobo.object.position.set(lerp(from[0], to[0], k), lerp(from[1], to[1], k) + (back ? .7 : 1.4) * Math.sin(Math.PI * k), lerp(from[2], to[2], k));
  }
  function calm() {
    rest(); delivered(); flock(0, 0); part(); tobo.object.position.set(L.tobo.x, 0, L.tobo.z); tobo.object.rotation.z = 0; propeller.visible = false;
    tobo.set({}); raka.set({}); raka.mood = 'smile'; doctor.set({});
  }

  function opening(t) {
    const joy = hold(t, S.cheer, .5);
    doctor.set({ wave: Math.max(hold(t, S.wait, .4), hold(t, [8, 9.6], .4)), cheer: joy });
    propeller.visible = t < S.hop[1]; spun = Math.min(t, S.jump[1]) * 8 * smooth(span(t, [1.6, 2.4])); propeller.rotation.y = spun;
    if (t < S.hop[0]) toboHop(span(t, S.jump), false); else toboHop(span(t, S.hop), true);
    tobo.set({ cheer: hold(t, S.jump, .3) || joy, dizzy: hold(t, [3.7, 5.6], .5) });
    raka.set({ giggle: hold(t, [3.6, 5.2], .5), point: hold(t, [5.4, 8], .6), cheer: joy });
    raka.mood = t > 2.6 && t < 3.6 ? 'surprised' : 'smile';
    const spin = hold(t, [3.6, S.land[1]], .6);
    if (t < S.fly[0]) fly(along([HOME, HIGH], span(t, S.up)), { spin });
    else if (t < S.back[0]) fly(along(OUT, span(t, S.fly)), { spin, tilt: hold(t, S.fly, .8) * .16, yaw: 0 });
    else if (t < S.land[0]) fly(along([...OUT].reverse(), span(t, S.back)), { spin, tilt: -hold(t, S.back, .8) * .12 });
    else fly(along([HIGH, HOME], span(t, S.land)), { spin });
    if (t < S.drop[0]) hang(); else fall(span(t, S.drop), t);
    flock(0, 0); part();
    if (clock.passed(S.wait[0])) sound('hello');
    if (clock.passed(S.jump[0])) sound('boing');
    if (clock.passed(S.leaves)) { sound('tumble'); sparkle(L.bush[0], .7, L.bush[1], 0x7fd96a, 20); }
    if (clock.passed(S.up[0]) || clock.passed(S.back[0])) sound('servo');
    if (clock.passed(S.fly[0])) sound('spray');
    if (clock.passed(S.drop[0])) sound('pop');
    if (clock.passed(S.drop[1])) { sound('sparkle'); sparkle(L.drop[0], .7, L.drop[1], 0xffd24a); }
    if (clock.passed(S.cheer[0])) sound('cheer');
  }

  function work(n) {
    if (n >= PLAYS[now].end) { play.stop(); return; }
    const I = PLAYS[now], spin = hold(n, [I.up[0] + .1, (I.land ?? I.down)[1]], .6);
    if (now === 'drop') {
      if (n < I.up[0]) rest(); else if (n < I.fly[0]) fly(along([HOME, HIGH], span(n, I.up)), { spin });
      else if (n < I.back[0]) fly(along(OUT, span(n, I.fly)), { spin, tilt: hold(n, I.fly, .8) * .16 });
      else if (n < I.land[0]) fly(along([...OUT].reverse(), span(n, I.back)), { spin, tilt: -hold(n, I.back, .8) * .12 });
      else fly(along([HIGH, HOME], span(n, I.land)), { spin });
      // The doctor takes the old box in, and a new one is hung under the drone.
      if (n < I.load[0] + .4) delivered(1 - smooth(span(n, [0, I.load[0] + .4]))); else if (n < I.fall[0]) hang(smooth(span(n, [I.load[0] + .4, I.load[1] + .4]))); else fall(span(n, I.fall), n);
      raka.set({ point: hold(n, [2, 4.6], .6), cheer: hold(n, [7.4, 9], .5) }); doctor.set({ wave: hold(n, [4.4, 7], .5), cheer: hold(n, [7.4, 9], .5) }); tobo.set({ wave: hold(n, [8, 10], .5) });
      if (play.passed(I.up[0]) || play.passed(I.back[0])) sound('servo');
      if (play.passed(I.fly[0])) sound('spray');
      if (play.passed(I.fall[0])) sound('pop');
      if (play.passed(I.fall[1])) { sound('cheer'); sparkle(L.drop[0], .7, L.drop[1], 0xffd24a); }
    } else if (now === 'birds') {
      const a = TAU * smooth(span(n, I.ring));
      if (n < I.ring[0]) fly(along([HOME, HIGH, ringAt(0)], span(n, I.up)), { spin });
      else if (n < I.down[0]) fly(ringAt(a), { spin, tilt: hold(n, I.ring, .8) * .12 });
      else fly(along([ringAt(0), HIGH, HOME], span(n, I.down)), { spin });
      delivered(); flock(hold(n, [1.4, 9], 1), a + n * .12);
      raka.set({ wave: hold(n, [3, 7.6], .6) }); tobo.set({ cheer: hold(n, [4, 7], .6) });
      if (play.passed(I.up[0]) || play.passed(I.down[0])) sound('servo');
      if (play.passed(3) || play.passed(5.4)) sound('toot');
    } else { // up through the clouds, which make way, and a small circle there
      const top = TO_CLOUD.at(-1), turn = TAU * smooth(span(n, I.loop));
      if (n < I.loop[0]) fly(along([HOME, ...TO_CLOUD], span(n, I.up)), { spin });
      else if (n < I.down[0]) fly([top[0] + .8 * Math.sin(turn), top[1], top[2] + .8 * (1 - Math.cos(turn))], { spin, yaw: turn });
      else fly(along([...TO_CLOUD].reverse().concat([HOME]), span(n, I.down)), { spin });
      delivered();
      raka.set({ point: hold(n, [1.6, 5], .6), cheer: hold(n, [5.4, 7], .5) }); tobo.set({ dizzy: hold(n, [4, 6.6], .5) });
      if (play.passed(I.up[0]) || play.passed(I.down[0])) sound('servo');
      if (play.passed(2.4)) sound('spray');
      if (play.passed(I.loop[0])) { sound('sparkle'); sparkle(top[0], top[1] + .9, top[2], 0xffffff, 24, { spread: 1.2 }); }
    }
    part();
  }

  function update(dt) {
    const d = dt > 0 ? dt : 0, t = clock.update(d), tb = toboTap.step(d), rk = rakaTap.step(d), dk = doctorTap.step(d);
    if (!clock.settled) opening(t);
    else if (play.update(d) >= 0 && play.active) work(play.t);
    else {
      tobo.set(toboTap.variation === 0 ? { wave: tb } : { dizzy: tb, cheer: tb * .4 });
      raka.set(rakaTap.variation === 0 ? { wave: rk } : { cheer: rk }); doctor.set({ wave: dk });
    }
    for (const thing of [drone, tobo, raka, doctor, friends, sparkles, water]) thing.update(d);
  }
  function reset() {
    for (const thing of [clock, play, toboTap, rakaTap, doctorTap, drone, tobo, raka, doctor, friends, water]) thing.reset();
    sparkles.clear(); next = spun = 0; now = PLAYS.order[0]; calm(); update(0);
  }
  calm(); propeller.visible = true; flock(1, 0); parcel.place(L.drop[0], .03, L.drop[1], { open: 1 }); tobo.update(0); raka.update(0); doctor.update(0);
  mergeColoredParts(THREE, scene); // while everything is shown
  water = createWater(THREE, scene);
  reset();
  return template.complete({ update, reset, music: MUSIC.drone, tapTargets: [
    { id: 'robot', object: drone.object, hit: drone.hit, cinematic: story.cinematic, onTap: story.onTap },
    { ...tobo, onTap: toboTap.onTap },
    { ...raka, onTap: rakaTap.onTap, cinematic: () => (ready() ? RAKA_VIEW : null) },
    { ...doctor, onTap: doctorTap.onTap },
    ...friends.targets,
  ].map(toTapTarget) });
}
