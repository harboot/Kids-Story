import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { ARM_REST, createArm } from './arm.js';
import { createStorySound } from './audio.js';
import { FACTORY_POSE } from './camera.js';
import { DOOR, PAINTS, createCar, createDoor } from './car.js';
import { createFactoryFriends } from './factory-friends.js';
import { BELT, createFactory } from './factory.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { clamp01, createKit, lerp } from './props.js';
import { createRaka, rakaView } from './raka.js';
import { createTobo } from './tobo.js';

// Scene 2, "The Robot Arm": a car rolls in without its door, Tobo tries to carry one giant
// bolt and tips over, and the robot arm lifts the door over the roof and welds it on.
export const FACTORY_LAYOUT = Object.freeze({
  arm: Object.freeze({ x: 0, z: -3.9 }), car: Object.freeze({ x: 0, z: BELT.z, from: -6.2 }), rack: Object.freeze({ x: 2.9, z: -3.25 }),
  raka: Object.freeze({ x: 2.5, z: 2.2, yaw: -.3 }), tobo: Object.freeze({ x: 4.1, z: 2.1, yaw: -.45 }), bolt: Object.freeze([3.85, .27, 2.68]), // on the floor between Tobo's hands
});
const L = FACTORY_LAYOUT;
export const FACTORY_STEPS = Object.freeze({ roll: [.3, 3.2], grab: [1.6, 3], lift: [3.2, 4.2], tip: [4.5, 5.6], up: [6.6, 7.8], door: [3.2, 9.4], weld: [9.5, 10.7], shine: [11, 13.2], cheer: [11.2, 12.8], settle: 13.9 });
const S = FACTORY_STEPS;
export const factoryGround = (x, z) => {
  if (Math.hypot(x - L.raka.x, z - L.raka.z) < .9 || Math.hypot(x - L.tobo.x, z - L.tobo.z) < 1) return 2.3;
  if (z < .9 && z > -5 && Math.abs(x) < 4) return 4.6; // the arm, the door and the car
  return z < -.3 ? 2.6 : .9;
};
// The door's places (the arm holds it by the middle of its top edge).
const ON_CAR = Object.freeze([L.car.x + DOOR.x, BELT.top + DOOR.y, L.car.z + DOOR.z]);
const ON_RACK = Object.freeze([L.rack.x, ON_CAR[1], L.rack.z]);
const REST = Object.freeze([L.arm.x + ARM_REST[0], ARM_REST[1], L.arm.z + ARM_REST[2]]);
const HIGH = 4.1; // the door clears the roof
const over = ([x, , z], y = HIGH) => [x, y, z];
/** The arm's way to fetch the door and put it on the car, over 0..1: [u, tip, holding, fingers open]. */
const INSTALL = [
  [0, REST, false, 1], [.16, over(ON_RACK), false, 1], [.28, ON_RACK, false, 1], [.33, ON_RACK, true, 0], [.47, over(ON_RACK), true, 0],
  [.66, over(ON_CAR), true, 0], [.84, ON_CAR, true, 0], [.89, ON_CAR, false, 1], [1, over(ON_CAR, 3.4), false, 1],
];
function along(keys, u) {
  const next = Math.max(1, keys.findIndex(key => key[0] >= u)), a = keys[next - 1], b = keys[next < 0 ? keys.length - 1 : next];
  const k = smooth((u - a[0]) / (b[0] - a[0]));
  return { tip: a[1].map((v, i) => lerp(v, b[1][i], k)), holding: u >= b[0] ? b[2] : a[2], open: lerp(a[3], b[3], k) };
}
export const PLAYS = Object.freeze({ order: Object.freeze(['door', 'paint', 'wave']),
  door: Object.freeze({ end: 13, out: [.2, 1.6], off: [1.6, 6], on: [6.5, 11.6] }),
  paint: Object.freeze({ end: 8.6, reach: [.3, 2], spray: [2, 6], back: [6, 7.8] }),
  wave: Object.freeze({ end: 7.4, dance: [.4, 6.4] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const FACTORY_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-3.4, 1.6, -1.6], angle: .25, distance: 7.2, height: 3.4 }, // a car rolls in
    { t: 2.6, look: [-.6, 1.6, -1.4], angle: .12, distance: 8, height: 3.6 },
    { t: 3.9, look: [3.4, 1.2, 2.4], angle: -.15, distance: 5.8, height: 2.5 }, // Tobo and the big bolt
    { t: 5.6, look: [3.4, 1, 2.6], angle: -.2, distance: 5.8, height: 2.5 },
    { t: 7.2, look: [1.2, 2.4, -1.8], angle: -.3, distance: 9, height: 4 }, // up and over
    { t: 9.4, look: [.1, 1.9, -1.2], angle: .12, distance: 7.6, height: 3.4 },
    { t: 11, look: [.3, 1.6, -1.2], angle: .3, distance: 7, height: 2.9 }, // ready to go
    { t: 12.8, look: [0, 1.7, -1], angle: .08, distance: 10, height: 4.5 },
  ],
});
export const PLAY_CINEMATICS = Object.freeze({
  door: view(13.1, { t: 2, look: [1.2, 2.2, -2], angle: -.3, distance: 9, height: 4 }, { t: 7.2, look: [.6, 2.2, -1.6], angle: -.1, distance: 9, height: 4 }, { t: 11.4, look: [.1, 1.7, -1.2], angle: .15, distance: 7.6, height: 3.2 }),
  paint: view(8.7, { t: 1.8, look: [0, 1.6, -1.2], angle: .25, distance: 7.4, height: 3.2 }, { t: 6.4, look: [0, 1.6, -1.2], angle: -.2, distance: 7.4, height: 3.2 }),
  wave: view(7.5, { t: 1.6, look: [0, 3.1, -2.4], angle: .12, distance: 10, height: 3.4 }, { t: 5.6, look: [0, 3.1, -2.4], angle: -.15, distance: 10, height: 3.4 }),
});

export const RAKA_VIEW = rakaView(FACTORY_LAYOUT.raka);

export function createFactoryScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'factory'), ...FACTORY_POSE, orbitGround: factoryGround, renderScene: scene, intro: FACTORY_INTRO });
  const kit = createKit(THREE, scene);
  setupSceneLighting(THREE, scene, { sky: 0xdbeaf4, hemisphere: [0xf4faff, 0x8a94a8, 2.2], sun: { color: 0xfff0d0, intensity: 1.7, position: [3, 9, 6] } });
  const sound = createStorySound(audio);
  const factory = createFactory(THREE, scene, kit);
  let beltAt = 0, beltRun = 0;
  const friends = createFactoryFriends(THREE, scene, kit, { sound, onButton: () => { beltRun = 2.6; sound('belt'); } });
  const arm = createArm(THREE, scene, kit, L.arm), car = createCar(THREE, scene, kit), door = createDoor(THREE, scene, kit, car.paint);
  const tobo = createTobo(THREE, scene, kit, { ...L.tobo, helmet: true }), raka = createRaka(THREE, scene, kit, { ...L.raka, helmet: true });
  // The door's stand: a little table behind the belt.
  const rack = kit.group(scene, 'Door stand', L.rack.x, 0, L.rack.z), r = kit.shapes(rack), seat = ON_RACK[1] - 1.14;
  r.box(0x333b49, 0, seat - .05, 0, 1.4, .1, .6); for (const x of [-.6, .6]) r.box(0x97a6ba, x, (seat - .1) / 2, 0, .12, seat - .1, .4); r.box(0xffd23a, 0, seat + .02, .24, 1.3, .06, .06);
  const bolt = kit.group(scene, 'Giant bolt'), b = kit.shapes(bolt);
  b.pipe(0xc4cedc, 0, 0, 0, .13, .13, 1.1, 14).rotation.z = Math.PI / 2; for (let i = 0; i < 7; i++) b.ring(0x97a6ba, .08 + i * .07, 0, 0, .135, .02, 14).rotation.y = Math.PI / 2;
  b.pipe(0x97a6ba, -.62, 0, 0, .26, .26, .2, 6).rotation.z = Math.PI / 2;
  const sparkles = createSparkles(THREE, scene, { count: 120 });
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 12, options = {}) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: .6, tint, ...options });

  const clock = createStoryClock({ settle: S.settle, reducedMotion, onSettle: calm });
  const play = createActionClock(Math.max(...PLAYS.order.map(key => PLAYS[key].end)), { onEnd: calm });
  let next = 0, now = PLAYS.order[0], paint = 0, step = 0;
  const ready = () => clock.settled && !play.active;
  const story = {
    cinematic: () => (ready() ? PLAY_CINEMATICS[PLAYS.order[next]] : null),
    onTap() { if (!ready()) { sound('beep'); return; } now = PLAYS.order[next]; next = (next + 1) % PLAYS.order.length; step = 0; play.start(); },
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
  const toboTap = reaction(2.4, 2, 'toot'), rakaTap = reaction(2.4, 2, 'hello'), carTap = reaction(2.4, 1, 'honk');

  const paintCar = (from, to, k) => car.paint.color.set(PAINTS[from]).lerp(new THREE.Color(PAINTS[to]), k);
  function placeCar(x) { car.object.position.set(x, BELT.top, L.car.z); for (const wheel of car.wheels) wheel.rotation.z = -(x - L.car.from) / .34; }
  /** The door: with the car, on its stand or in the arm's fingers. */
  const putDoor = ([x, y, z]) => door.object.position.set(x, y, z);
  /** Tobo leans back `k` radians and stays above the floor. */
  function lean(k) { tobo.object.rotation.set(-k, L.tobo.yaw, 0, 'YXZ'); tobo.object.position.y = .42 * Math.sin(k); }
  function calm() {
    arm.rest(); placeCar(L.car.x); putDoor(ON_CAR); car.lights(0); paintCar(paint, paint, 0);
    tobo.set({}); lean(0); raka.set({}); raka.mood = 'smile'; bolt.position.set(...L.bolt); bolt.rotation.set(0, -.45, 0);
  }
  /** Moves the arm and the door along the install way at u (0..1); `back` runs it the other way. */
  function install(u, back = false) {
    const at = along(INSTALL, back ? 1 - clamp01(u) : clamp01(u));
    arm.aim(...at.tip); arm.state.open = at.open; arm.state.busy = u > 0 && u < 1 ? 1 : 0;
    arm.state.spin = Math.atan2(at.tip[0] - L.arm.x, at.tip[2] - L.arm.z); // the fingers stay in line with the door
    if (at.holding) putDoor(at.tip); else putDoor((back ? 1 - clamp01(u) : clamp01(u)) < .5 ? ON_RACK : ON_CAR);
    if (u >= 1) arm.aim(...at.tip);
  }
  const weld = () => sparkle(ON_CAR[0] + (step % 2 ? .6 : -.6), ON_CAR[1] - .3 - (step % 3) * .25, ON_CAR[2] + .12, step % 2 ? 0xffd24a : 0xffa03a, 7, { spread: .12, speed: 1.3, size: .09, life: .6 });

  function opening(t, dt) {
    const x = lerp(L.car.from, L.car.x, smooth(span(t, S.roll)));
    placeCar(x); beltAt = x - L.car.from; factory.run(beltAt);
    // Tobo: hands on the bolt, up it goes, over he tips, and up again.
    const grab = hold(t, [S.grab[0], S.tip[0] + .2], .6), rise = smooth(span(t, S.lift)), tipping = smooth(span(t, S.tip)) * (1 - smooth(span(t, S.up))), joy = hold(t, S.cheer, .5);
    tobo.set({ lift: grab, dizzy: hold(t, [5.2, 6.4], .4), cheer: joy, wave: hold(t, [.4, 1.6], .4) });
    lean(.85 * tipping);
    const [bx, by, bz] = L.bolt, fallen = smooth(span(t, [S.tip[0] + .1, S.tip[1] - .2]));
    bolt.position.set(lerp(bx, 3.0, fallen), by + .58 * rise * (1 - fallen), lerp(bz, 3.6, fallen));
    bolt.rotation.set(0, -.45 + .75 * fallen, .12 * hold(t, [S.lift[0] + .4, S.tip[0]], .2) * Math.sin(t * 14));
    raka.set({ point: hold(t, [6.2, 8.4], .6), giggle: hold(t, [5, 6.2], .5), cheer: joy, wave: hold(t, [.6, 1.6], .5) });
    raka.mood = t > S.tip[0] && t < 6.2 ? 'surprised' : 'smile';
    // The arm: the door waits on its stand until it is fetched.
    if (t < S.door[0]) { arm.rest(); putDoor(ON_RACK); } else if (t < S.weld[0]) install(span(t, S.door)); else { arm.state.open = 1; putDoor(ON_CAR); const k = smooth(span(t, S.weld)); arm.aim(...over(ON_CAR, 3.4).map((v, i) => lerp(v, REST[i], k))); arm.state.busy = t < S.weld[1] ? 1 : 0; }
    if (t > S.weld[0] && t < S.weld[1] && Math.floor(t * 9) > step) { step = Math.floor(t * 9); weld(); }
    car.lights(t > S.shine[0] && t < S.shine[1] ? (Math.sin((t - S.shine[0]) * 8) > 0 ? 1 : 0) : 0);

    if (clock.passed(S.roll[0])) sound('belt');
    if (clock.passed(S.lift[0])) sound('toot');
    if (clock.passed(S.door[0])) sound('servo');
    if (clock.passed(S.tip[0])) sound('uhoh');
    if (clock.passed(S.tip[1] - .2)) sound('tumble');
    if (clock.passed(6.6)) sound('servo');
    if (clock.passed(S.door[1] - 1)) sound('clunk');
    if (clock.passed(S.weld[0])) sound('zap');
    if (clock.passed(S.shine[0])) { sound('honk'); sparkle(1.9, BELT.top + 1, L.car.z + .8, 0xfff6a0, 16); }
    if (clock.passed(S.cheer[0])) sound('cheer');
  }

  function work(n) {
    if (n >= PLAYS[now].end) { play.stop(); return; }
    const I = PLAYS[now];
    if (now === 'door') { // off to the stand and on again
      if (n < I.off[0]) arm.aim(...REST.map((v, i) => lerp(v, over(ON_CAR, 3.4)[i], smooth(span(n, I.out)))));
      else if (n < I.on[0]) install(span(n, I.off), true); else install(span(n, I.on));
      if (n >= I.on[1]) { const k = smooth(span(n, [I.on[1], I.end - .1])); arm.aim(...over(ON_CAR, 3.4).map((v, i) => lerp(v, REST[i], k))); if (Math.floor(n * 9) > step) { step = Math.floor(n * 9); weld(); } }
      raka.set({ point: hold(n, [1.4, 4], .6), cheer: hold(n, [11.4, 12.4], .4) }); tobo.set({ cheer: hold(n, [9.8, 11.8], .5) });
      if (play.passed(.3) || play.passed(I.on[0])) sound('servo');
      if (play.passed(I.on[1] - .8)) sound('clunk');
      if (play.passed(I.on[1])) sound('zap');
    } else if (now === 'paint') { // a new colour, stripe by stripe
      const at = [ON_CAR[0] - 1.3, BELT.top + 2.05, L.car.z + 1.45], k = smooth(span(n, I.reach)), back = smooth(span(n, I.back)), along2 = clamp01(span(n, I.spray));
      const goal = [at[0] + 2.6 * along2, at[1] - .25 * Math.sin(along2 * Math.PI * 5) ** 2, at[2]];
      arm.aim(...goal.map((v, i) => lerp(lerp(REST[i], v, k), REST[i], back)));
      const spraying = n > I.spray[0] && n < I.spray[1];
      arm.state.spraying = n > I.reach[0] + .6 && n < I.back[0] + .8 ? 1 : 0; arm.state.busy = 1;
      const to = (paint + 1) % PAINTS.length;
      paintCar(paint, to, smooth(span(n, [I.spray[0] + .4, I.spray[1]])));
      if (spraying && Math.floor(n * 14) > step) { step = Math.floor(n * 14); sparkle(arm.tip.x, arm.tip.y - .35, arm.tip.z - .35, PAINTS[to], 6, { spread: .5, speed: .25, size: .12, life: .7 }); }
      tobo.set({ wave: hold(n, [2, 6], .6) }); raka.set({ cheer: hold(n, [6.2, 8], .5) });
      if (play.passed(.3)) sound('servo');
      if (play.passed(I.spray[0]) || play.passed(I.spray[0] + 2)) sound('spray');
      if (play.passed(I.spray[1])) { paint = to; sound('sparkle'); sparkle(0, BELT.top + 2, L.car.z + .8, 0xffffff, 18, { spread: 2.4 }); }
    } else { // one joint after another: hello!
      const k = hold(n, I.dance, .9), a = (n - I.dance[0]) * 2.4;
      arm.aim(REST[0] + 2.2 * Math.sin(a) * k, REST[1] + (.9 + .3 * Math.sin(a * 2)) * k, REST[2] - .5 * k);
      arm.state.spin = 1.2 * Math.sin(a * 1.6) * k; arm.state.open = .5 + .5 * Math.sin(a * 3) * k; arm.state.busy = 1;
      tobo.set({ wave: k, dizzy: hold(n, [4, 6], .5) * .4 }); raka.set({ wave: k });
      if (play.passed(.4) || play.passed(3.4)) sound('servo');
      if (play.passed(6)) sound('cheer');
    }
  }

  function update(dt) {
    const d = dt > 0 ? dt : 0, t = clock.update(d), tb = toboTap.step(d), rk = rakaTap.step(d), ct = carTap.step(d);
    if (!clock.settled) opening(t, d);
    else if (play.update(d) >= 0 && play.active) work(play.t);
    else {
      tobo.set(toboTap.variation === 0 ? { wave: tb } : { dizzy: tb, cheer: tb * .4 });
      raka.set(rakaTap.variation === 0 ? { wave: rk } : { cheer: rk });
      car.lights(ct > .3 && Math.sin(ct * 14) > 0 ? 1 : 0);
    }
    if (beltRun > 0) { beltRun = Math.max(0, beltRun - d); beltAt += d * 1.4 * Math.min(1, beltRun); factory.run(beltAt); }
    for (const thing of [arm, tobo, raka, friends, sparkles]) thing.update(d);
  }
  function reset() {
    for (const thing of [clock, play, toboTap, rakaTap, carTap, arm, tobo, raka, friends]) thing.reset();
    sparkles.clear(); next = step = paint = beltAt = beltRun = 0; now = PLAYS.order[0]; factory.run(0); calm(); update(0);
  }
  calm(); arm.update(0); tobo.update(0); raka.update(0);
  mergeColoredParts(THREE, scene); // while everything is shown
  reset();
  return template.complete({ update, reset, music: MUSIC.factory, tapTargets: [
    { ...arm, cinematic: story.cinematic, onTap: story.onTap },
    { id: 'car', object: car.object, hit: car.hit, onTap: carTap.onTap },
    { ...tobo, onTap: toboTap.onTap },
    { ...raka, onTap: rakaTap.onTap, cinematic: () => (ready() ? RAKA_VIEW : null) },
    ...friends.targets,
  ].map(toTapTarget) });
}
