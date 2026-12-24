import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { MOUSE_COUNT, createCat, createMice } from './animals.js';
import { createStorySound } from './audio.js';
import { cinderellaPose } from './camera.js';
import { ROOM, createCookroom, createFireDream, createWindowView, roomGround } from './cookroom.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { TAU, arc, lambert, lerp } from './props.js';
import { addSky } from './sky.js';

// Scene 1, "The Girl by the Fire": Cinderella sweeps in front of the hearth. The call bells
// ring, her two stepsisters come in, shout "Faster!" and throw a gown on the laundry. She
// curtsies, walks to the rug, kneels down and shares her bread with six mice. Every tap on
// her is the next of three wonders: a waltz with her broom, a dream in sparks from the
// fire, and a tower of mice.
export const HEARTH_LAYOUT = Object.freeze({
  cinderella: Object.freeze({ x: 0, z: .6, yaw: .12 }), sweeping: Object.freeze([-.75, -2.25]),
  prunella: Object.freeze({ x: 3, z: -2.75, yaw: -.5 }), marigold: Object.freeze({ x: 4.55, z: -2.2, yaw: -.75 }),
  cat: Object.freeze({ x: -3.05, z: -1.15, yaw: .45 }), dream: Object.freeze([0, 4, -1.9]), tower: Object.freeze([.86, 1]),
});
const L = HEARTH_LAYOUT;
export const HEARTH_STEPS = Object.freeze({ sweep: [-1, 4.1], ring: [2.7, 4], enter: [3.2, 5.2], call: [5, 6.6], toss: [6.3, 7.1], curtsy: [6.9, 7.7], walk: [7.8, 9.3], scurry: 7.6, kneel: [9.3, 12.1], eat: [10.6, 12.5], settle: 13.8 });
const S = HEARTH_STEPS;
export const hearthGround = (x, z) => ([L.prunella, L.marigold].some(one => Math.hypot(x - one.x, z - one.z) < .8) ? 2 : Math.hypot(x - L.cat.x, z - L.cat.z) < 1 ? .8 : roomGround(x, z));
// An interior: the camera turns only round its open front.
export const HEARTH_POSE = cinderellaPose([L.cinderella.x, L.cinderella.z], { orbitGround: hearthGround, turnLimit: .8 });
export const HEARTH_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-1.2, 1.5, -3], angle: .4, distance: 5.2, height: 1 }, // the fire and the broom
    { t: 2, look: [-.8, 1.4, -2.4], angle: .2, distance: 3.5, height: .5 },
    { t: 3.4, look: [-.4, 1.5, -2.5], angle: .05, distance: 3.9, height: .5 },
    { t: 5.2, look: [2.9, 1.5, -2.9], angle: -.1, distance: 4.3, height: .5 }, // here they come
    { t: 6.5, look: [2.7, 1.4, -2.6], angle: -.15, distance: 4.3, height: .5 },
    { t: 7.6, look: [.7, 1.3, -2], angle: 0, distance: 4.4, height: .6 }, // yes, sisters
    { t: 9.4, look: [.1, 1.2, .4], angle: .1, distance: 3.9, height: .8 },
    { t: 10.8, look: [.45, .75, .95], angle: .25, distance: 2.9, height: .8 }, // bread for everybody
    { t: 12.3, look: [.35, .85, .9], angle: .35, distance: 3.1, height: .9 },
  ],
});
/** Her wonders, in the order the taps play them. */
export const WONDERS = Object.freeze({ order: Object.freeze(['waltz', 'dream', 'tower']),
  waltz: Object.freeze({ end: 8, dance: [.2, 6.9], turn: [.5, 6.9], curtsy: [6.9, 7.4] }),
  dream: Object.freeze({ end: 9, glow: [.1, 2.2], out: [.5, 2.5], change: [4, 5.3], gone: [7.2, 8.5], gaze: [.6, 7.2] }),
  tower: Object.freeze({ end: 8.6, climb: .3, reach: [2.6, 4.6], take: 3.6, hooray: 3.9, down: 5.4, eat: [5.9, 7.8] }),
});
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const WONDER_CINEMATICS = Object.freeze({
  waltz: view(8.2, { t: 1.4, look: [0, 1.2, .6], angle: -.25, distance: 4.6, height: 1 }, { t: 4, look: [0, 1.2, .6], angle: .3, distance: 5, height: 1.5 }, { t: 6.6, look: [0, 1.2, .6], angle: .1, distance: 4.4, height: .9 }),
  dream: view(9.2, { t: 1.6, look: [-.2, 2.4, -.8], angle: .2, distance: 6, height: -.3 }, { t: 4.4, look: [0, 2.6, -.8], angle: 0, distance: 6.2, height: -.6 }, { t: 7, look: [0, 2.6, -.8], angle: -.15, distance: 6.2, height: -.5 }),
  tower: view(8.8, { t: 1.6, look: [.7, .9, 1], angle: .35, distance: 3.7, height: .7 }, { t: 3.8, look: [.6, 1.3, .9], angle: .2, distance: 3.6, height: .6 }, { t: 6.4, look: [.7, .8, 1], angle: .3, distance: 3.6, height: .9 }),
});
/** The tower: three mice, then two, then one. */
export const TOWER = Object.freeze([[-.3, 0], [0, 0], [.3, 0], [-.15, .36], [.15, .36], [0, .72]].map(spot => Object.freeze(spot)));

export function createHearthScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'hearth'), ...HEARTH_POSE, renderScene: scene, intro: HEARTH_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xffe2b4, fog: [44, 120], fogColor: 0xffecc8, hemisphere: [0xfff0d6, 0xb08058, 2.2], sun: { color: 0xffe0a4, intensity: 1.7, position: [-4, 7, 10] } });
  const sky = addSky(THREE, scene, { top: 0x74b4e6, mid: 0xffdca4, horizon: 0xfff0c8, sun: { direction: [-.75, .34, -.2], color: 0xfff4c4, size: 6 }, cloud: 0xfff6ea, shade: 0x9a8c84 });
  const sound = createStorySound(audio), room = createCookroom(THREE, scene, kit, { sound });
  createWindowView(THREE, scene, kit);
  const person = who => createPerson(THREE, scene, kit, who, { ...L[who], sound }), heroine = person('cinderella'), prunella = person('prunella'), marigold = person('marigold');
  const mice = createMice(THREE, scene, kit, { sound }), cat = createCat(THREE, scene, kit, { ...L.cat, sound });
  const dream = createFireDream(THREE, scene, [ROOM.hearth[0], .8, ROOM.hearth[1] + .4], L.dream), sparkles = createSparkles(THREE, scene, { count: 60 });
  // The gown that flies through the kitchen onto the laundry.
  const gown = new THREE.Group(); gown.name = 'Thrown gown'; scene.add(gown);
  kit.mesh(new THREE.CylinderGeometry(.14, .42, .5, 12, 1, true), lambert(THREE, 0xb274b0, { side: THREE.DoubleSide }), 0, 0, 0, 1, 1, 1, gown); kit.mesh(new THREE.CylinderGeometry(.42, .45, .08, 12), kit.matte(0xf0c850), 0, -.26, 0, 1, 1, 1, gown); kit.mesh(kit.round, kit.matte(0x8a4a8c), 0, .32, 0, .17, .16, .12, gown); for (const s of [-1, 1]) kit.mesh(kit.round, kit.matte(0x8a4a8c), s * .22, .3, 0, .14, .07, .07, gown).rotation.z = -s * .5;

  // Where the mice go: out of the hole, a half circle at her feet, a ring, a tower.
  const [hx, hz] = ROOM.hole, home = L.cinderella;
  const inHole = i => ({ x: hx + .06 * (i - 2.5), z: hz - .1 - .16 * i, yaw: 0 });
  const atFeet = i => { const a = .1 + i * .3, r = 1.12 + .16 * (i % 2); return { x: home.x + Math.sin(a) * r, z: home.z + Math.cos(a) * r, yaw: a + Math.PI }; };
  const inRing = turn => i => { const a = turn + i / MOUSE_COUNT * TAU; return { x: home.x + Math.sin(a) * 1.5, z: home.z + Math.cos(a) * 1.5, yaw: a - Math.PI / 2 }; };
  const inTower = i => ({ x: L.tower[0] + TOWER[i][0], y: TOWER[i][1], z: L.tower[1] - TOWER[i][0] * .35, yaw: .3 });
  const homeward = createPathMover([[L.sweeping[0], 0, L.sweeping[1]], [-.35, 0, -.9], [home.x, 0, home.z]]);
  const entrances = [[prunella, [[3.5, 0, -7.2], [3.5, 0, -5], [L.prunella.x, 0, L.prunella.z]], 0], [marigold, [[4.4, 0, -7.7], [4.4, 0, -5], [L.marigold.x, 0, L.marigold.z]], .35]].map(([who, points, late]) => ({ who, late, path: createPathMover(points), yaw: 0 }));
  const basket = [ROOM.laundry[0], .82, ROOM.laundry[1]], hand = [L.prunella.x - .45, 1.35, L.prunella.z + .3], point = { x: 0, y: 0, z: 0 };
  const sparkle = (x, y, z, options) => sparkles.emit(Object.assign(point, { x, y, z }), options);

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !heroine.busy || reducedMotion(),
    onSettle() { for (const one of [heroine, prunella, marigold]) resetTravel(one.travel); settled(); } });
  const longest = Math.max(...WONDERS.order.map(name => WONDERS[name].end));
  const wonder = createActionClock(longest, { onEnd() { resetTravel(heroine.travel); rest(); } });
  let next = 0, now = WONDERS.order[0], heading = 0, stroke = 0;
  const ready = () => clock.settled && !wonder.active && !heroine.busy;
  const story = {
    cinematic: () => (ready() ? WONDER_CINEMATICS[WONDERS.order[next]] : null),
    onTap() {
      if (!ready()) { sound('hello'); return; } // she is in the middle of something: a friendly answer
      now = WONDERS.order[next]; next = (next + 1) % WONDERS.order.length; heading = home.yaw; wonder.start();
    },
  };

  function rest() {
    mice.eat = mice.dance = mice.cheer = 0; mice.speed = 3.4; mice.go(atFeet); dream.hide(); room.fire.glow = 0; cat.awake = 0;
    heroine.gear.loaf.visible = false; for (const one of [prunella, marigold]) resetTravel(one.travel);
  }
  function settled() { rest(); if (!mice.arrived) mice.place(); drop(1); room.bells.ring = 0; }
  /** The gown on its way (0..1) from Prunella's hand to the basket. */
  function drop(k) {
    gown.visible = k > 0; const soft = smooth(k);
    gown.position.set(lerp(hand[0], basket[0], k), lerp(hand[1], basket[1], k) + arc(k, .9), lerp(hand[2], basket[2], k));
    gown.rotation.set(2.6 * soft, 1.2 * soft, .5 * Math.sin(k * Math.PI)); const flat = smooth((k - .85) / .15); gown.scale.set(1 + .15 * flat, 1 - .35 * flat, 1 - .15 * flat);
    room.laundry.drop = flat;
  }

  function opening(t, dt) {
    const T = heroine.travel, way = smooth(span(t, S.walk)), { position: [x, , z], yaw } = homeward.progress(way);
    const want = t < S.enter[1] - .9 ? .55 : t < S.walk[0] ? 1.7 : t < S.walk[1] - .3 ? yaw : .55;
    heading = t < .05 ? .55 : turnToward(heading, t > S.kneel[1] ? home.yaw : want, dt, 3);
    Object.assign(T, { weight: 1, x, z, yaw: heading, walk: hold(t, [S.walk[0], S.walk[1] - .35], .35), sweep: hold(t, S.sweep, .5), curtsy: hold(t, S.curtsy, .45), kneel: hold(t, S.kneel, .8), offer: hold(t, [S.kneel[0] + .5, S.kneel[1] - .3], .7) });
    heroine.gear.loaf.visible = t > S.walk[0] + .3 && t < S.eat[0] + .2;
    room.bells.ring = hold(t, S.ring, .3); cat.awake = hold(t, [S.ring[0] + .2, S.walk[0]], .4);
    // Dust flies at the end of every stroke of the broom.
    const beat = Math.sign(Math.cos(heroine.swing * .55)); if (T.sweep > .6 && beat !== stroke) sparkle(x + Math.sin(heading) * .8 - .3 * beat * Math.cos(heading), .12, z + Math.cos(heading) * .8 + .3 * beat * Math.sin(heading), { amount: 6, spread: .3, speed: .5, size: .07, life: 1.1, tint: 0xd8c4a8 }); stroke = beat;
    // The stepsisters sail in, noses in the air.
    for (const entrance of entrances) {
      const { who, late, path } = entrance, window = [S.enter[0] + late, S.enter[1] + late], spot = path.progress(smooth(span(t, window)));
      entrance.yaw = t < .05 ? 0 : turnToward(entrance.yaw, t < window[1] - .5 ? spot.yaw : L[who.id].yaw - .35 * (t < S.walk[0] ? 1 : 0), dt, 3.2);
      Object.assign(who.travel, { weight: 1, x: spot.position[0], z: spot.position[2], yaw: entrance.yaw, walk: hold(t, [window[0], window[1] - .3], .3) });
    }
    marigold.travel.point = hold(t, [S.call[0] + .3, S.call[1]], .5); prunella.travel.point = hold(t, [S.toss[0] - .55, S.toss[0] + .15], .4);
    prunella.travel.fan = hold(t, [S.walk[0], 12.6], .7); marigold.travel.laugh = hold(t, [S.toss[1], S.toss[1] + 1.4], .6);
    drop(span(t, S.toss));
    if (t >= S.scurry) mice.go(atFeet); mice.eat = hold(t, S.eat, .4); mice.cheer = hold(t, [S.kneel[0], S.eat[0]], .4);
    if (clock.passed(.05)) sound('morning');
    if (clock.passed(.2)) sound('broom');
    if (clock.passed(S.ring[0])) sound('bells');
    if (clock.passed(S.enter[0] + .5)) sound('heels');
    if (clock.passed(S.call[0] + .35)) sound('faster');
    if (clock.passed(S.toss[0])) sound('whoosh');
    if (clock.passed(S.toss[1])) { sound('flop'); sparkle(basket[0], 1, basket[2], { amount: 10, spread: .6, tint: 0xf0dcc0 }); }
    if (clock.passed(S.toss[1] + .3)) sound('titter');
    if (clock.passed(S.walk[0] + .1)) { sound('steps'); sound('scurry'); }
    if (clock.passed(S.eat[0] - .4)) { sound('kind'); sparkle(.7, .8, 1.3, { amount: 12, spread: .7, tint: 0xffe08a }); }
    if (clock.passed(S.eat[0])) sound('nibble');
  }

  function work(n, dt) {
    const T = heroine.travel, W = WONDERS[now]; let want = home.yaw, x = home.x, z = home.z;
    if (n >= W.end) { wonder.stop(); return; }
    if (now === 'waltz') { // round and round with the broom, the mice in a ring about her
      const turned = smooth(span(n, W.turn)); T.waltz = hold(n, W.dance, .7); T.curtsy = hold(n, W.curtsy, .5); heading = want = home.yaw + 2 * TAU * turned;
      x += .22 * Math.sin(TAU * 2 * turned) * T.waltz; z += .22 * (Math.cos(TAU * 2 * turned) - 1) * T.waltz * .5;
      if (n < 6.7) mice.go(inRing(-.9 * n)); else mice.go(atFeet); mice.dance = hold(n, [1.2, 6.2], .5);
      prunella.travel.gasp = hold(n, [1.6, 4], .7); marigold.travel.gasp = hold(n, [2.2, 4.6], .7); cat.awake = hold(n, [.6, 6.6], .5);
      if (wonder.passed(.3) || wonder.passed(3.7)) sound('waltz');
      for (const at of [1.4, 3, 4.6]) if (wonder.passed(at)) sparkle(home.x, .5, home.z, { amount: 10, ring: 1.3, tint: 0xffe08a });
      if (wonder.passed(W.curtsy[0])) sound('curtsy');
    } else if (now === 'dream') { // sparks from the fire draw what she wishes for
      if (n > .3 && n < W.gone[1]) want = .5; T.gaze = hold(n, W.gaze, .7); T.gasp = hold(n, [2.2, 4], .7); T.reach = hold(n, [5, 6.6], .7);
      room.fire.glow = hold(n, W.glow, .5); dream.show(span(n, W.out), span(n, W.change), span(n, W.gone), n); mice.cheer = hold(n, [2, 7], .5); cat.awake = hold(n, [1.4, 7], .5);
      if (wonder.passed(W.glow[0])) sound('fire');
      if (wonder.passed(W.out[0] + .4) || wonder.passed(W.change[0])) sound('dream');
      if (wonder.passed(W.gone[0])) sound('sigh');
    } else { // the mice climb on each other's backs up to the bread
      want = n > .2 && n < W.eat[1] ? .75 : home.yaw; T.reach = .5 * hold(n, W.reach, .7); T.offer = hold(n, [W.down, W.eat[1] - .4], .7);
      mice.speed = 2.6; if (n > W.climb && n < W.down) mice.go(inTower); else mice.go(atFeet);
      mice.cheer = hold(n, [2.4, W.down - .3], .4); mice.eat = hold(n, W.eat, .4); heroine.gear.loaf.visible = n > .5 && n < W.take; cat.awake = hold(n, [.8, 6.4], .5);
      if (wonder.passed(W.climb) || wonder.passed(W.down)) sound('scurry');
      if (wonder.passed(.9)) sound('tower');
      if (wonder.passed(W.hooray)) { sound('hooray'); sparkle(L.tower[0], 1.4, L.tower[1], { amount: 16, spread: .7, tint: 0xffe08a }); }
      if (wonder.passed(W.eat[0])) sound('nibble');
    }
    if (now !== 'waltz') heading = turnToward(heading, want, dt, 2.6);
    Object.assign(T, { weight: 1, x, z, yaw: heading });
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step);
    else { const n = wonder.update(step); if (wonder.active) work(n, step); }
    for (const thing of [heroine, prunella, marigold, mice, cat, room, sky, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, wonder, heroine, prunella, marigold, cat, room, sky]) thing.reset();
    sparkles.clear(); next = heading = stroke = 0; now = WONDERS.order[0]; rest(); drop(0); mice.go(inHole); mice.reset();
    for (const entrance of entrances) entrance.yaw = 0;
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.hearth, tapTargets: [
    { ...targetOf(heroine), cinematic: story.cinematic, onTap: story.onTap },
    ...[prunella, marigold, mice, cat, ...room.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
