import { createSparkles } from '../../core/effects/sparkles.js';
import { closeUpPlan, createCloseUps } from '../../core/close-ups.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { between } from '../../core/story-watch.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createSunShadows } from '../../core/sun-shadows.js';
import { MOUSE_COUNT, createCat, createMice } from './animals.js';
import { createStorySound } from './audio.js';
import { cinderellaPose } from './camera.js';
import { ROOM, createCookroom, createFireDream, createWindowView, roomGround } from './cookroom.js';
import { createPart, playCues } from './blocking.js';
import { HEARTH_FILM as F, HEARTH_STEPS, createHearthFilm } from './hearth-watch.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createBroom, createPerson } from './people.js';
import { TAU, arc, lambert, lerp } from './props.js';
import { addSky } from './sky.js';

// Scene 1, "The Girl by the Fire": Cinderella sweeps and scrubs, her two stepsisters ring for
// her, call "Faster!" and throw a gown on the laundry, and she shares her bread with six mice
// (the film is in hearth-watch.js; at rest she stands on the rug with them). Every tap on
// her is the next of three wonders: a waltz with her broom, a dream in sparks from the
// fire, and a tower of mice.
export const HEARTH_LAYOUT = Object.freeze({
  cinderella: Object.freeze({ x: 0, z: .6, yaw: .12 }), sweeping: Object.freeze([-.75, -2.25]),
  prunella: Object.freeze({ x: 3, z: -2.75, yaw: -.5 }), marigold: Object.freeze({ x: 4.55, z: -2.2, yaw: -.75 }),
  cat: Object.freeze({ x: -3.05, z: -1.15, yaw: .45 }), dream: Object.freeze([0, 4, -1.9]), tower: Object.freeze([.86, 1]),
});
const L = HEARTH_LAYOUT;
const S = HEARTH_STEPS;
export const hearthGround = (x, z) => ([L.prunella, L.marigold].some(one => Math.hypot(x - one.x, z - one.z) < .8) ? 2 : Math.hypot(x - L.cat.x, z - L.cat.z) < 1 ? .8 : roomGround(x, z));
// An interior: the camera turns only round its open front.
export const HEARTH_POSE = cinderellaPose([L.cinderella.x, L.cinderella.z], { orbitGround: hearthGround, turnLimit: .8 });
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
/** Close-ups of what is small or far away; the camera goes there straight from the pose of play. */
const near = (look, angle, distance, height, more) => closeUpPlan({ look, angle, distance, height, from: HEARTH_POSE, ...more });
export const HEARTH_CLOSE_UPS = Object.freeze({
  window: near([-6.2, 3.05, -1.3], 1.35, 3.1, .25), pump: near([-5.9, 1.25, -1.6], 1.15, 3, .9), clock: near([-5.1, 2.3, -4.3], .6, 3.3, .5), pans: near([1.15, 3.2, -5], .1, 3.2, -.2),
  bells: near([4, 4.3, -5.1], -.25, 3.2, -.6), table: near([-4.3, 1.05, 1.7], .75, 2.9, 1.1), pumpkin: near([4.1, .6, 1.5], -.35, 2.9, 1.3), dresser: near([6, 1.9, -.4], -1.25, 3.3, .5),
  laundry: near([1.75, .75, -2.3], .2, 2.8, 1.1), cat: near([-3.05, .5, -1.1], .45, 2.5, 1), mice: near([.95, .35, 1.2], .5, 2.4, 1.2),
});
/** The tower: three mice, then two, then one. */
export const TOWER = Object.freeze([[-.3, 0], [0, 0], [.3, 0], [-.15, .36], [.15, .36], [0, .72]].map(spot => Object.freeze(spot)));

export function createHearthScene({ THREE, scene, audio }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'hearth'), ...HEARTH_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  scene.userData.renderProfile = 'interior';
  const { sun } = setupSceneLighting(THREE, scene, { sky: 0xffe2b4, fog: [44, 120], fogColor: 0xffecc8, hemisphere: [0xffeed2, 0xa87850, 1.75], sun: { color: 0xffdea0, intensity: 2.1, position: [-4, 7, 10] } });
  const sky = addSky(THREE, scene, { top: 0x74b4e6, mid: 0xffdca4, horizon: 0xfff0c8, sun: { direction: [-.75, .34, -.2], color: 0xfff4c4, size: 6 }, cloud: 0xfff6ea, shade: 0x9a8c84 });
  const sound = createStorySound(audio), room = createCookroom(THREE, scene, kit, { sound });
  createWindowView(THREE, scene, kit);
  const person = who => createPerson(THREE, scene, kit, who, { ...L[who], sound }), heroine = person('cinderella'), prunella = person('prunella'), marigold = person('marigold');
  const mice = createMice(THREE, scene, kit, { sound }), cat = createCat(THREE, scene, kit, { ...L.cat, sound });
  const dream = createFireDream(THREE, scene, [ROOM.hearth[0], .8, ROOM.hearth[1] + .4], L.dream), sparkles = createSparkles(THREE, scene, { count: 60 });
  // The gown that flies through the kitchen onto the laundry.
  const gown = new THREE.Group(); gown.name = 'Thrown gown'; scene.add(gown);
  kit.mesh(new THREE.CylinderGeometry(.14, .42, .5, 12, 1, true), lambert(THREE, 0xb274b0, { side: THREE.DoubleSide }), 0, 0, 0, 1, 1, 1, gown); kit.mesh(new THREE.CylinderGeometry(.42, .45, .08, 12), kit.matte(0xf0c850), 0, -.26, 0, 1, 1, 1, gown); kit.mesh(kit.round, kit.matte(0x8a4a8c), 0, .32, 0, .17, .16, .12, gown); for (const s of [-1, 1]) kit.mesh(kit.round, kit.matte(0x8a4a8c), s * .22, .3, 0, .14, .07, .07, gown).rotation.z = -s * .5;

  // For the film: a scrubbing brush under her hands, a pail, and her broom while it leans by the wall.
  const brush = new THREE.Group(); brush.name = 'Scrubbing brush'; scene.add(brush);
  kit.mesh(kit.round, kit.matte(0xa8703f), 0, .12, 0, .17, .05, .09, brush); kit.mesh(kit.box, kit.matte(0xf0dcae), 0, .05, 0, .28, .09, .13, brush);
  const pail = new THREE.Group(); pail.name = 'Scrubbing pail'; pail.position.set(.55, 0, -1.55); scene.add(pail);
  kit.mesh(new THREE.CylinderGeometry(.27, .2, .36, 14), kit.matte(0xa8703f), 0, .18, 0, 1, 1, 1, pail); kit.mesh(new THREE.CylinderGeometry(.245, .245, .02, 14), kit.matte(0xbfe6f2), 0, .345, 0, 1, 1, 1, pail); for (const [x, z, r] of [[-.08, .05, .08], [.06, .08, .06], [.03, -.07, .09], [-.09, -.08, .05]]) kit.mesh(kit.round, kit.matte(0xffffff), x, .37, z, r, r * .7, r, pail);
  const resting = createBroom(THREE, kit, scene, 1.16); resting.object.name = 'Resting broom'; resting.object.position.set(2.3, .02, -4.75); resting.object.rotation.set(-.2, 0, .04);

  // Where the mice go: out of the hole, a half circle at her feet, a ring, a tower.
  const [hx, hz] = ROOM.hole, home = L.cinderella;
  const inHole = i => ({ x: hx + .06 * (i - 2.5), z: hz - .1 - .16 * i, yaw: 0 });
  const atFeet = i => { const a = .1 + i * .3, r = 1.12 + .16 * (i % 2); return { x: home.x + Math.sin(a) * r, z: home.z + Math.cos(a) * r, yaw: a + Math.PI }; };
  const inRing = turn => i => { const a = turn + i / MOUSE_COUNT * TAU; return { x: home.x + Math.sin(a) * 1.5, z: home.z + Math.cos(a) * 1.5, yaw: a - Math.PI / 2 }; };
  const inTower = i => ({ x: L.tower[0] + TOWER[i][0], y: TOWER[i][1], z: L.tower[1] - TOWER[i][0] * .35, yaw: .3 });
  const [sx, sz] = L.sweeping, facing = { x: .55, z: -1.75, yaw: 1.75 };
  const parts = {
    cinderella: createPart([{ at: 0, x: sx, z: sz, yaw: .55 }, { at: F.scrub, x: -.55, z: -1.45, yaw: .95 }, { at: F.enter, ...facing }, { at: F.curtsy, x: .55, z: -1.75, yaw: .95 }, { at: F.curtsy + 3.6, yaw: .45 }, { at: S.walk[0], to: S.walk[1], x: home.x, z: home.z, yaw: .5 }, { at: F.share, x: home.x, z: home.z, yaw: .45 }]),
    prunella: createPart([{ at: 0, x: 3.5, z: -7.2, yaw: 0 }, { at: S.enter[0], to: S.enter[1] - .3, x: L.prunella.x, z: L.prunella.z, yaw: -.9, via: [[3.5, -4.8]] }, { at: F.curtsy, yaw: L.prunella.yaw }]),
    marigold: createPart([{ at: 0, x: 4.4, z: -7.7, yaw: 0 }, { at: S.enter[0] + .3, to: S.enter[1], x: L.marigold.x, z: L.marigold.z, yaw: -1.1, via: [[4.3, -4.8]] }, { at: F.curtsy, yaw: L.marigold.yaw }]),
  };
  const basket = [ROOM.laundry[0], .82, ROOM.laundry[1]], hand = [L.prunella.x - .45, 1.35, L.prunella.z + .3], point = { x: 0, y: 0, z: 0 };
  const sparkle = (x, y, z, options) => sparkles.emit(Object.assign(point, { x, y, z }), options);

  let storyTime = 0, passed = () => false;
  const film = createHearthFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const longest = Math.max(...WONDERS.order.map(name => WONDERS[name].end));
  const wonder = createActionClock(longest, { onEnd() { resetTravel(heroine.travel); rest(); } });
  let next = 0, now = WONDERS.order[0], heading = 0, stroke = 0, fed = false, shadows = null;
  const closeUps = createCloseUps(), left = new THREE.Vector3(), right = new THREE.Vector3();
  const ready = () => !film.playing && !wonder.active && !heroine.busy && !closeUps.active;
  const story = {
    cinematic: () => (ready() ? WONDER_CINEMATICS[WONDERS.order[next]] : null),
    onTap() {
      if (!ready()) { sound('hello'); return; } // she is in the middle of something: a friendly answer
      now = WONDERS.order[next]; next = (next + 1) % WONDERS.order.length; heading = home.yaw; wonder.start(); closeUps.block(WONDER_CINEMATICS[now].duration);
    },
  };

  function rest() {
    mice.eat = mice.dance = mice.cheer = 0; mice.speed = 3.4; mice.go(atFeet); dream.hide(); room.fire.glow = 0; cat.awake = 0;
    heroine.gear.loaf.visible = false; for (const one of [prunella, marigold]) { resetTravel(one.travel); one.object.visible = true; }
  }
  function settled() { brush.visible = pail.visible = resting.object.visible = false; rest(); if (!mice.arrived) mice.place(); drop(1); room.bells.ring = 0; }
  /** The gown on its way (0..1) from Prunella's hand to the basket. */
  function drop(k) {
    gown.visible = k > 0; const soft = smooth(k);
    gown.position.set(lerp(hand[0], basket[0], k), lerp(hand[1], basket[1], k) + arc(k, .9), lerp(hand[2], basket[2], k));
    gown.rotation.set(2.6 * soft, 1.2 * soft, .5 * Math.sin(k * Math.PI)); const flat = smooth((k - .85) / .15); gown.scale.set(1 + .15 * flat, 1 - .35 * flat, 1 - .15 * flat);
    room.laundry.drop = flat;
  }

  const CUES = [
    [.05, () => sound('morning')], [.4, () => sound('broom')], [3.9, () => sound('broom')], [F.scrub + .5, () => sound('broom')], [F.scrub + 4, () => sound('pump')],
    [S.ring[0] + .3, () => sound('bells')], [F.bells + 3, () => sound('bells')], [S.enter[0] + .9, () => sound('heels')], [S.enter[0] + 2.9, () => sound('heels')],
    [S.call[0] + .2, () => sound('faster')], [S.call[0] + 2.4, () => sound('faster')], [S.toss[0], () => sound('whoosh')],
    [S.toss[1], () => { sound('flop'); sparkle(basket[0], 1, basket[2], { amount: 10, spread: .6, tint: 0xf0dcc0 }); }], [S.toss[1] + .7, () => sound('titter')],
    [S.curtsy[0], () => sound('curtsy')], [S.walk[0], () => sound('steps')], [S.scurry, () => sound('scurry')], [S.scurry + 1.6, () => sound('squeak')],
    [F.share + 1, () => sound('kind')], [S.eat[0], () => { sound('nibble'); sparkle(.7, .8, 1.3, { amount: 12, spread: .7, tint: 0xffe08a }); }], [S.eat[0] + 2.6, () => sound('nibble')], [F.smile + 1, () => sound('kind')],
  ];
  function act(t, dt) {
    const T = heroine.travel, her = parts.cinderella.move(t, dt), during = (a, b, edge = .7) => between(t, a, b, edge), scrub = during(...S.scrub, .4), { x, z, yaw } = her;
    // The broom leans by the wall while she scrubs and shares; she swaps at the dark cuts.
    const away = (t >= F.scrub && t < F.enter) || t >= F.bread; heroine.broomAway = resting.object.visible = away;
    Object.assign(T, { weight: 1, ...her, sweep: hold(t, S.sweep, .5) + during(F.faster + 2.6, F.gown + .8, .8), scrub, kneel: Math.max(scrub, during(...S.kneel, 1)), curtsy: during(...S.curtsy, .8),
      offer: during(F.share + 1.2, F.smile + 3, .9), carry: .55 * during(S.walk[0] - .4, F.mice + .5, .6), hips: 0, lean: .5 * during(F.share + .6, F.smile, .9),
      look: -.45 * during(3, 6, 1) + .5 * during(F.faster, F.curtsy, .8) - .4 * during(F.smile + 1, F.smile + 4, 1), wow: during(S.toss[0], S.toss[1] + 1.1, .3), nod: during(F.faster + 1.2, F.faster + 2.8, .5), droop: .35 * during(S.toss[1] + 1, F.curtsy, .7),
      joy: Math.max(during(0, F.scrub), during(F.curtsy, F.end + 1)), talk: during(F.curtsy + .5, F.curtsy + 2, .3) + during(F.share + 1, F.share + 3, .4), gaze: .25 * during(F.smile + 3.6, F.end, .9), sad: 0 });
    brush.visible = pail.visible = t >= F.scrub && t < F.bells;
    heroine.gear.loaf.visible = t > F.bread && t < S.eat[0] + .6;
    room.bells.ring = hold(t, S.ring, .3); cat.awake = Math.max(hold(t, [S.ring[0] + .2, F.curtsy], .4), during(F.share, F.end));
    // Dust flies at the end of every stroke of the broom, suds at the strokes of the brush.
    const beat = Math.sign(Math.cos(heroine.swing * (scrub > .5 ? .75 : .55)));
    if (beat !== stroke && T.sweep > .6) sparkle(x + Math.sin(yaw) * .8 - .3 * beat * Math.cos(yaw), .12, z + Math.cos(yaw) * .8 + .3 * beat * Math.sin(yaw), { amount: 6, spread: .3, speed: .5, size: .07, life: 1.1, tint: 0xd8c4a8 });
    else if (beat !== stroke && scrub > .9) sparkle(x + Math.sin(yaw) * .75, .08, z + Math.cos(yaw) * .75, { amount: 5, spread: .3, speed: .4, size: .07, life: 1, tint: 0xf4fbff });
    stroke = beat;
    // The stepsisters sail in, noses in the air.
    for (const who of [prunella, marigold]) { const spot = parts[who.id].move(t, dt), lead = who === prunella; who.object.visible = t < F.bread; Object.assign(who.travel, { weight: 1, ...spot, look: 0 });
      Object.assign(who.travel, { fan: lead ? Math.max(during(F.enter, F.faster, .6), during(S.call[0] + 2.6, F.gown, .6), during(F.curtsy, F.end)) : 0, hips: lead ? 0 : Math.max(during(F.enter, F.faster, .7), during(F.gown, S.toss[1], .7)),
        cross: during(F.faster, S.toss[1]), talk: lead ? during(S.call[0] + 2.2, F.gown, .3) : during(...S.call, .3), point: lead ? during(S.toss[0] - .9, S.toss[0] + .5, .5) : during(S.call[0], S.call[0] + 3.4, .7), laugh: lead ? .7 * during(S.toss[1] + .8, F.curtsy, .6) : during(S.toss[1] + .4, F.curtsy, .6), gaze: 0 }); }
    drop(Math.min(1, Math.max(0, span(t, S.toss))));
    if (t >= F.share) { mice.go(atFeet); if (!fed) { fed = true; mice.place(); } } else if (t >= S.scurry) mice.go(i => ({ x: .55 + .32 * (i % 3), z: -3.95 + .4 * Math.floor(i / 3), yaw: .3 * (i % 3) - .5 })); mice.speed = 1.15; mice.eat = hold(t, S.eat, .4); mice.cheer = hold(t, [F.share, S.eat[0]], .4);
    playCues(CUES, passed);
  }
  /** The brush lies under her hands. */
  function brushUnderHands() { if (!brush.visible) return; heroine.joint('leftWrist').getWorldPosition(left).add(heroine.joint('rightWrist').getWorldPosition(right)).multiplyScalar(.5); brush.position.set(left.x, .01, left.z); brush.rotation.y = heroine.object.rotation.y; }

  function work(n, dt) {
    const T = heroine.travel, W = WONDERS[now]; let want = home.yaw, x = home.x, z = home.z;
    if (n >= W.end) { wonder.stop(); return; }
    if (now === 'waltz') { T.joy = 1; // round and round with the broom, the mice in a ring about her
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
    const step = dt > 0 ? dt : 0;
    if (film.playing) { act(storyTime, step); passed = () => false; }
    else { const n = wonder.update(step); if (wonder.active) work(n, step); }
    closeUps.update(step);
    for (const thing of [heroine, prunella, marigold, mice, cat, room, sky, sparkles]) thing.update(step);
    brushUnderHands(); shadows?.update(step);
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [wonder, closeUps, heroine, prunella, marigold, cat, room, sky, ...Object.values(parts)]) thing.reset();
    shadows?.reset();
    sparkles.clear(); next = heading = stroke = 0; fed = false; now = WONDERS.order[0]; settled();
    if (film.playing) { mice.go(inHole); drop(0); }
    mice.reset();
    update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeColoredParts(THREE, scene);
  // One soft shadow map for the people, the animals and the furniture; the walls throw none.
  shadows = createSunShadows({ THREE, scene }, sun, { center: [0, -1], half: 6.8, height: .5, intensity: .5, keep: node => node.parent !== scene });
  const target = one => { const plan = HEARTH_CLOSE_UPS[one.id]; if (!plan) return targetOf(one); const close = closeUps.target(plan, one.onTap); return { ...targetOf(one), onTap: close.onTap, cinematic: () => (film.playing || wonder.active ? null : close.cinematic()) }; };
  return Object.assign(template.complete({ update, reset, music: MUSIC.hearth, tapTargets: [
    { ...targetOf(heroine), cinematic: story.cinematic, onTap: story.onTap },
    ...[prunella, marigold, mice, cat, ...room.targets].map(target),
  ].map(toTapTarget) }), { watch: film });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
