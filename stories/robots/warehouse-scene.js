import { createErrands, createLogoBox, ERRANDS } from './errands.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { createStorySound } from './audio.js';
import { closeUps } from './close-ups.js';
import { WAREHOUSE_POSE } from './camera.js';
import { createCarrier, createGift, createPod } from './carrier.js';
import { FAR } from '../../core/outside.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { TAU, clamp01, createKit, lerp } from './props.js';
import { createRaka, rakaView } from './raka.js';
import { createTobo } from './tobo.js';
import { createWarehouseFriends } from './warehouse-friends.js';
import { createWarehouse, STORE } from './warehouse.js';

// Scene 3, "The Warehouse Robots": a present is lost among the parcels, Tobo's tower of
// boxes topples, and a flat robot slides under the right shelf and brings it over.
export const WAREHOUSE_LAYOUT = Object.freeze({
  raka: Object.freeze({ x: 1.7, z: 4.1, yaw: -.25 }), tobo: Object.freeze({ x: 3.3, z: 4.1, yaw: -.4 }), tower: Object.freeze([4.9, 3.9]),
  stage: Object.freeze([0, -1.2]), gift: Object.freeze([-.1, 4.9]), shelf: Object.freeze([0, -4.8]),
});
const L = WAREHOUSE_LAYOUT;
/** The shelves that never move. */
export const STORED = Object.freeze([[-4.8, -4.8], [-2.4, -4.8], [2.4, -4.8], [4.8, -4.8], [-4.8, -2.4], [4.8, -2.4]].map(Object.freeze));
export const WAREHOUSE_STEPS = Object.freeze({ stack: [.3, 2.6], wobble: [2.6, 4], fall: [4, 5], go: [1.2, 5.2], lift: [5.2, 6], carry: [6, 9.4], down: [9.4, 10], fly: [10.2, 11.8], cheer: [11.8, 13.2], settle: 13.9 });
const S = WAREHOUSE_STEPS;
export const warehouseGround = (x, z) => {
  if (z > 3.2 && x > .8 && x < 6) return 2.4;
  return z < .4 && Math.abs(x) < 6.2 ? 3.8 : 1.1;
};

/** A way over the floor: [t, x, z] keys, eased between them; the robot rests at the ends. */
const at = (keys, t) => {
  const next = keys.findIndex(key => key[0] >= t);
  if (next === 0) return [keys[0][1], keys[0][2]];
  if (next < 0) return [keys.at(-1)[1], keys.at(-1)[2]];
  const a = keys[next - 1], b = keys[next], k = smooth((t - a[0]) / (b[0] - a[0]));
  return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
};
/** Where the four other robots wait. They wait here, and dance round in the opening. */
export const HOMES = Object.freeze([[-2.4, 0], [2.4, 0], [-2.4, -4.8], [4.8, 1.6]].map(Object.freeze));
/** The opening's ways of R1 and R2: round the squares left and right of the middle. */
const DANCE = [
  [[0, -2.4, 0], [1, -2.4, 0], [3, -4.8, 0], [5, -4.8, -2.4], [7, -2.4, -2.4], [9, -2.4, 0]],
  [[0, 2.4, 0], [1.6, 2.4, 0], [3.6, 2.4, -2.4], [5.6, 4.8, -2.4], [7.6, 4.8, 0], [9.6, 2.4, 0]],
];
const GO = [[0, 0, 0], [S.go[0], 0, 0], [3, 0, -2.4], [S.go[1], 0, -4.8]];
const CARRY = [[S.carry[0], 0, -4.8], [8, 0, -2.4], [S.carry[1], L.stage[0], L.stage[1]]];
const [sx, sz] = L.stage;
export const PLAYS = Object.freeze({ order: Object.freeze(['shelf', 'pass', 'star']),
  shelf: Object.freeze({ end: 7, up: [.3, 1.2], turn: [1.4, 5], down: [5.4, 6.4] }),
  pass: Object.freeze({ end: 11 }),
  star: Object.freeze({ end: 10, out: [.3, 3.8], shine: [3.8, 6], back: [6.2, 9.6] }) });
// "After you": the hero comes out to the lane, steps aside, and lets R1 pass.
const PASS_HERO = [[0, sx, sz], [.3, sx, sz], [2.2, 0, 1.52], [3.2, 0, 1.52], [4.2, 0, -.1], [7.8, 0, -.1], [8.8, 0, 1.52], [10.7, sx, sz]];
const PASS_R1 = [[0, -2.4, 0], [1, -2.4, 0], [2.2, -2.4, 1.52], [4.2, -2.4, 1.52], [5.8, 2.6, 1.52], [6.2, 2.6, 1.52], [8, -2.4, 1.52], [9.6, -2.4, 1.52], [10.8, -2.4, 0]];
/** The four others' ways to the points of the star, one corner at a time. */
export const STAR = Object.freeze([
  Object.freeze([HOMES[0], [-2.7, 0], [-2.7, sz]]), Object.freeze([HOMES[1], [2.7, 0], [2.7, sz]]),
  Object.freeze([HOMES[2], [-2.4, -3], [0, -3], [0, -3.9]]), Object.freeze([HOMES[3], [0, 1.6]]),
]);
const along = (points, [from, to], t) => at(points.map(([x, z], i) => [from + (to - from) * i / (points.length - 1), x, z]), t);
const SHOTS = closeUps('warehouse', PLAYS);
export const PLAY_CINEMATICS = SHOTS.plans;
export const WAREHOUSE_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [3.8, 1.3, 3.8], angle: -.25, distance: 4.2, height: 2.6 }, // Tobo stacks boxes
    { t: 2.6, look: [3.9, 1.4, 3.7], angle: -.3, distance: 4.2, height: 2.7 },
    { t: 4.6, look: [1.6, .8, 0], angle: -.1, distance: 7, height: 6.4 }, // so many robots
    { t: 6, look: [0, 1.6, -3.6], angle: .1, distance: 5.9, height: 4.4 }, // under the shelf, and up
    { t: 9, look: [0, 1.6, -1.6], angle: .2, distance: 5.9, height: 4.2 },
    { t: 10.4, look: [.3, 1.8, .4], angle: .3, distance: 6.3, height: 3.6 }, // the present!
    { t: 12.2, look: [1.6, 1.2, 3.4], angle: .1, distance: 5.6, height: 3.4 },
  ],
});

export const RAKA_VIEW = rakaView(WAREHOUSE_LAYOUT.raka);

export function createWarehouseScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'warehouse'), ...WAREHOUSE_POSE, framing: { far: FAR, maxDistanceScale: 1.25 }, orbitGround: warehouseGround, renderScene: scene, intro: WAREHOUSE_INTRO });
  const kit = createKit(THREE, scene);
  setupSceneLighting(THREE, scene, { sky: 0x33415f, hemisphere: [0xdce8ff, 0x6a7290, 2.3], sun: { color: 0xffefd0, intensity: 1.7, position: [-3, 9, 6] } });
  const sound = createStorySound(audio);
  createWarehouse(THREE, scene, kit);
  const friends = createWarehouseFriends(THREE, scene, kit, { sound });
  STORED.forEach(([x, z], i) => createPod(THREE, scene, kit, { name: `Stored pod ${i + 1}`, seed: i * 7 + 2 }).position.set(x, 0, z));
  // The hero and its shelf (with the present), four more robots, one of them with a shelf of its own.
  const hero = createCarrier(THREE, scene, kit, { name: 'Hero carrier' });
  const tints = [0x35b5a8, 0x6f8ef0, 0xa98af0, 0x5cc85a];
  const others = tints.map((tint, i) => createCarrier(THREE, scene, kit, { name: `Robot ${i + 1}`, tint }));
  const pod = createPod(THREE, scene, kit, { name: 'Gift pod', seed: 1, gap: 0 });
  const gift = createGift(THREE, scene, kit);
  const tobo = createTobo(THREE, scene, kit, L.tobo), raka = createRaka(THREE, scene, kit, L.raka);
  const tower = Array.from({ length: 4 }, (_, i) => {
    const box = kit.group(scene, `Tower box ${i + 1}`), o = kit.shapes(box), w = .78 - i * .08;
    o.box([0xd9a566, 0xc8904e, 0xe6bb80, 0x9fb8d8][i], 0, 0, 0, w, .55, w); o.box(0xfff0c8, 0, .28, 0, .15, .012, w); o.box(0xf6f7fa, 0, 0, w / 2 + .007, .24, .18, .012);
    return box;
  });
  const errands = createErrands(THREE, scene, kit), logo = createLogoBox(THREE, scene, kit, STORE.back + .75);
  // Seconds of peace (the errands run then), and where a play found each robot and parcel.
  let peace = 0;
  const found = others.map(() => null), foundBox = errands.parcels.map(() => null);
  const FALLEN = [[L.tower[0], .29, L.tower[1]], [6.1, .29, 4.1], [5.1, .29, 5.3], [6.3, .29, 5.2]];
  const sparkles = createSparkles(THREE, scene, { count: 120 });
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 12, options = {}) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: .6, tint, ...options });

  const clock = createStoryClock({ settle: S.settle, reducedMotion, onSettle: calm });
  const play = createActionClock(Math.max(...PLAYS.order.map(key => PLAYS[key].end)), { onEnd: calm });
  let next = 0, now = PLAYS.order[0], step = 0;
  const ready = () => clock.settled && !play.active;
  const story = {
    cinematic: () => (ready() ? PLAY_CINEMATICS[PLAYS.order[next]] : null),
    onTap() { if (!ready()) { sound('beep'); return; } now = PLAYS.order[next]; next = (next + 1) % PLAYS.order.length; step = 0; play.start();
      others.forEach((robot, i) => { found[i] = [robot.object.position.x, robot.object.position.z]; });
      errands.parcels.forEach((box, i) => { foundBox[i] = box.position.toArray(); }); peace = 0;
    },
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
  const toboTap = reaction(2.4, 2, 'toot'), rakaTap = reaction(2.4, 2, 'hello');
  const hops = others.map(() => reaction(2.4, 1, 'beep'));
  const COLOURS = [0xff5a8a, 0xffd23a, 0x5ce08a, 0x66c8ff, 0xb07af0, 0xff8a1f];
  function burst() {
    sound('sparkle');
    COLOURS.forEach((tint, i) => sparkle(logo.object.position.x - 1.25 + i * .5, logo.object.position.y + .9 + (i % 2) * .35, logo.object.position.z + .7, tint, 10, { spread: .5, size: .2, life: 1.8 }));
  }
  /** Every parcel on its first pallet (or easing there from where a play found it, k 0..1). */
  function parked(k = 1) {
    ERRANDS.forEach((errand, i) => {
      const [x, , z] = errands.at(i, 0).box, from = foundBox[i] ?? [x, .12, z];
      errands.parcels[i].position.set(lerp(from[0], x, k), lerp(from[1], .12, k), lerp(from[2], z, k));
    });
  }

  /** The hero at [x, z]; with `carry` the gift pod rides on its plate, raised by `lift`. */
  function drive(carrier, [x, z], { lift = 0, carry = null, turn = 0, yaw = 0, busy = 0, hop = 0 } = {}) {
    carrier.place(x, z, { lift, turn, yaw, busy, hop });
    if (carry) { carry.position.set(x, .16 * lift, z); carry.rotation.y = turn; }
  }
  /** Turns the robot toward where it goes (it looks the same from all four sides). */
  const headings = new Map();
  function face(carrier, dt) {
    const { x, z } = carrier.object.position, last = headings.get(carrier) ?? { x, z, yaw: 0 };
    const dx = x - last.x, dz = z - last.z, goal = Math.hypot(dx, dz) > .004 ? Math.atan2(dx, dz) : 0;
    const d = Math.atan2(Math.sin(goal - last.yaw), Math.cos(goal - last.yaw)), yaw = last.yaw + Math.max(-dt * 5, Math.min(dt * 5, d));
    headings.set(carrier, { x, z, yaw }); return yaw;
  }
  const yawOf = carrier => headings.get(carrier)?.yaw ?? 0;
  /** The present on the gift pod's front middle shelf (u = 0) or on the floor by Raka (u = 1). */
  function placeGift(u) {
    const from = [pod.position.x - .43, pod.position.y + 1.79, pod.position.z + .55], out = [from[0], 1.9, from[2] + 2.2], to = [L.gift[0], 0, L.gift[1]];
    const k = smooth(clamp01(u)), mix = i => (1 - k) ** 2 * from[i] + 2 * (1 - k) * k * out[i] + k * k * to[i];
    gift.position.set(mix(0), mix(1), mix(2)); gift.rotation.y = TAU * k;
  }
  /** Tobo's tower: `built` boxes stacked (0..4), `sway` wobbles it, `fall` 0..1 topples it. */
  function stack(built, sway, fall) {
    tower.forEach((box, i) => {
      const base = .29 + i * .56, k = smooth(clamp01(fall * 1.4 - (3 - i) * .12)), there = smooth(clamp01(built - i)), [fx, fy, fz] = FALLEN[i];
      box.visible = there > .01; box.scale.setScalar(Math.max(.01, there));
      box.position.set(lerp(L.tower[0] + sway * i * .08, fx, k), lerp(base, fy, k) + Math.sin(Math.PI * k) * .5, lerp(L.tower[1], fz, k));
      box.rotation.set(0, i * .25 + 1.3 * k * (i - 1.5), -sway * i * .06);
    });
  }
  function calm() {
    parked();
    drive(hero, L.stage, { carry: pod, yaw: yawOf(hero) });
    others.forEach((robot, i) => drive(robot, HOMES[i], { yaw: yawOf(robot) }));
    placeGift(1); stack(4, 0, 1); tobo.set({}); raka.set({}); raka.mood = 'smile';
  }

  function opening(t, dt) {
    const joy = hold(t, S.cheer, .5), reach = hold(t, [S.stack[0], S.wobble[1]], .5);
    stack(1 + 3 * span(t, S.stack), hold(t, S.wobble, .5) * Math.sin(t * 7), span(t, S.fall));
    tobo.set({ lift: reach, dizzy: hold(t, [4.4, 6], .5), cheer: joy, wave: hold(t, [8, 9.4], .5) });
    raka.set({ giggle: hold(t, [4.4, 6.2], .5), point: hold(t, [7, 9.6], .6), cheer: joy });
    raka.mood = t > S.fall[0] && t < 6 ? 'surprised' : 'smile';
    // The hero: to the shelf, under it, up, and over to the middle.
    const lift = smooth(span(t, S.lift)) * (1 - smooth(span(t, S.down)));
    if (t < S.lift[0]) { pod.position.set(L.shelf[0], 0, L.shelf[1]); pod.rotation.y = 0; drive(hero, at(GO, t), { yaw: yawOf(hero), busy: t > S.go[0] ? 1 : 0 }); }
    else drive(hero, at(CARRY, t), { lift, carry: pod, yaw: yawOf(hero), busy: t < S.down[1] ? 1 : 0 });
    drive(others[0], at(DANCE[0], t), { yaw: yawOf(others[0]) });
    drive(others[1], at(DANCE[1], t), { yaw: yawOf(others[1]), busy: t < 9.6 ? 1 : 0 });
    drive(others[2], HOMES[2]); drive(others[3], HOMES[3]);
    placeGift(span(t, S.fly));
    for (const robot of [hero, others[0], others[1]]) face(robot, dt);

    if (clock.passed(S.stack[0]) || clock.passed(1.6)) sound('clunk');
    if (clock.passed(S.wobble[0])) sound('uhoh');
    if (clock.passed(S.fall[0])) sound('tumble');
    if (clock.passed(S.go[0]) || clock.passed(S.carry[0])) sound('belt');
    if (clock.passed(S.lift[0]) || clock.passed(S.down[0])) sound('lift');
    if (clock.passed(S.fly[0])) { sound('sparkle'); sparkle(sx, 2.2, sz + 1.2, 0xffd24a, 18); }
    if (clock.passed(S.fly[1])) { sound('pop'); sparkle(L.gift[0], .8, L.gift[1], 0xff8fb4, 22); }
    if (clock.passed(S.cheer[0])) sound('cheer');
  }

  function work(n, dt) {
    if (n >= PLAYS[now].end) { play.stop(); return; }
    const I = PLAYS[now];
    // The errands stop for a game: everyone comes smoothly from where it was.
    const home = smooth(clamp01(n / .8));
    parked(home);
    others.forEach((robot, i) => drive(robot, found[i] ? [lerp(found[i][0], HOMES[i][0], home), lerp(found[i][1], HOMES[i][1], home)] : HOMES[i], { yaw: yawOf(robot) }));
    if (now === 'shelf') { // up, once round, and down
      const lift = smooth(span(n, I.up)) * (1 - smooth(span(n, I.down)));
      drive(hero, L.stage, { yaw: yawOf(hero), lift, carry: pod, turn: TAU * smooth(span(n, I.turn)), busy: 1 });
      raka.set({ point: hold(n, [1.4, 4], .6), cheer: hold(n, [5, 6.4], .5) }); tobo.set({ dizzy: hold(n, [2, 4.6], .5) });
      if (play.passed(I.up[0]) || play.passed(I.down[0])) sound('lift');
      if (play.passed(I.turn[0])) sound('servo');
    } else if (now === 'pass') { // beep, beep, after you
      drive(hero, at(PASS_HERO, n), { yaw: yawOf(hero) }); if (home === 1) drive(others[0], at(PASS_R1, n), { yaw: yawOf(others[0]) });
      raka.set({ wave: hold(n, [4.4, 6.4], .6) }); tobo.set({ wave: hold(n, [4.4, 6.4], .6), cheer: hold(n, [9.4, 10.6], .4) });
      if (play.passed(.3) || play.passed(8)) sound('belt');
      if (play.passed(3.2) || play.passed(3.6)) sound('beep');
    } else { // a star of robots
      const there = n < I.back[0];
      if (home === 1) others.forEach((robot, i) => { drive(robot, there ? along(STAR[i], I.out, n) : along([...STAR[i]].reverse(), I.back, n), { yaw: yawOf(robot) }); });
      drive(hero, L.stage, { yaw: yawOf(hero), lift: hold(n, I.shine, .5), carry: pod, busy: 1 });
      if (n > I.shine[0] && n < I.shine[1] && Math.floor(n * 8) > step) {
        step = Math.floor(n * 8);
        const tips = STAR.map(points => points.at(-1)), a = tips[[0, 3, 1, 2][step % 4]], b = tips[[3, 1, 2, 0][step % 4]];
        for (let i = 0; i <= 5; i++) sparkle(lerp(a[0], b[0], i / 5), .9, lerp(a[1], b[1], i / 5), 0xffe06a, 1, { spread: .1, speed: .1, size: .2, life: 1.4 });
      }
      raka.set({ cheer: hold(n, I.shine, .5) }); tobo.set({ cheer: hold(n, I.shine, .5) });
      if (play.passed(I.out[0]) || play.passed(I.back[0])) sound('belt');
      if (play.passed(I.shine[0])) { sound('sparkle'); sound('cheer'); }
    }
    for (const robot of [hero, ...others]) face(robot, dt); // once a frame, so turns stay gentle
  }

  function update(dt) {
    const d = dt > 0 ? dt : 0, t = clock.update(d), tb = toboTap.step(d), rk = rakaTap.step(d), up = hops.map(tap => tap.step(d));
    if (!clock.settled) opening(t, d);
    else if (play.update(d * SHOTS.pace[now]) >= 0 && play.active) work(play.t, d);
    else {
      tobo.set(toboTap.variation === 0 ? { wave: tb } : { dizzy: tb, cheer: tb * .4 });
      raka.set(rakaTap.variation === 0 ? { wave: rk } : { cheer: rk });
      placeGift(1);
      peace += d;
      others.forEach((robot, i) => { if (!ERRANDS.some(errand => errand.robot === i)) { drive(robot, HOMES[i], { yaw: yawOf(robot), hop: (i === 2 ? .15 : .5) * up[i] }); face(robot, d); } });
      ERRANDS.forEach(({ robot: i }, k) => {
        const step = errands.at(k, peace), robot = others[i];
        drive(robot, step.spot, { yaw: yawOf(robot), busy: step.driving ? 1 : 0, hop: .5 * up[i] }); face(robot, d);
        errands.parcels[k].position.set(step.box[0], step.box[1] + (step.riding ? .5 * up[i] : 0), step.box[2]);
      });
      drive(hero, L.stage, { carry: pod, yaw: yawOf(hero) }); face(hero, d);
    }
    for (const thing of [hero, ...others, tobo, raka, friends, sparkles]) thing.update(d);
  }
  function reset() {
    for (const thing of [clock, play, toboTap, rakaTap, ...hops, hero, ...others, tobo, raka, friends]) thing.reset();
    sparkles.clear(); next = step = 0; peace = 0; found.fill(null); foundBox.fill(null); now = PLAYS.order[0]; headings.clear(); calm(); update(0);
  }
  calm(); stack(4, 0, 0); tobo.update(0); raka.update(0);
  mergeColoredParts(THREE, scene); // while everything is shown
  logo.paste();
  reset();
  return template.complete({ update, reset, music: MUSIC.warehouse, tapTargets: [
    { id: 'robot', object: hero.object, hit: hero.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...others.map((robot, i) => ({ id: `robot-${i + 1}`, object: robot.object, hit: robot.hit, onTap: hops[i].onTap })),
    { ...tobo, onTap: toboTap.onTap },
    { ...raka, onTap: rakaTap.onTap, cinematic: () => (ready() ? RAKA_VIEW : null) },
    { id: 'logo-box', object: logo.object, hit: logo.hit, onTap: burst },
    ...friends.targets,
  ].map(toTapTarget) });
}
