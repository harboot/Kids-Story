import { closeUpPlan, createCloseUps } from '../../core/close-ups.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { between } from '../../core/story-watch.js';
import { createSunShadows } from '../../core/sun-shadows.js';
import { createMice } from './animals.js';
import { createStorySound } from './audio.js';
import { createPart, playCues, stride, withCloseUps } from './blocking.js';
import { cinderellaPose } from './camera.js';
import { createGoldenCoach } from './golden-coach.js';
import { MIDNIGHT_FILM as F, MIDNIGHT_STEPS as S, STROKES, createMidnightFilm } from './midnight-watch.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { TAU, arc, createInstances, lerp } from './props.js';
import { addSky } from './sky.js';
import { createSlipper } from './slipper.js';
import { NUMERALS, STAIRS, createStairs, stairsGround, stairsY, stepSpot } from './stairs.js';

// Scene 7, "Midnight!": the tower clock strikes twelve. Cinderella runs out of the palace and
// down the stairs, one glass slipper stays behind on a step, and the prince finds it (the film is in midnight-watch.js). Every
// tap on her is the next of three wonders: the numbers of the clock dance round her, the mice
// bring her a slipper made of a rose, and the fountain dances with her.
const [STEP_Z, STEP_Y] = stepSpot(5);
export const MIDNIGHT_LAYOUT = Object.freeze({ cinderella: Object.freeze({ x: 0, z: .3, yaw: .12 }), prince: Object.freeze({ x: .75, z: stepSpot(6)[0], yaw: -.05 }), slipper: Object.freeze({ x: .5, y: STEP_Y + .075, z: STEP_Z }) });
const L = MIDNIGHT_LAYOUT;
export const midnightGround = (x, z) => (Math.hypot(x - L.prince.x, z - L.prince.z) < .6 ? stairsY(z) + 2.35 : stairsGround(x, z));
export const MIDNIGHT_POSE = cinderellaPose([L.cinderella.x, L.cinderella.z], { orbitGround: midnightGround });
/** Her wonders, in the order the taps play them. */
export const WONDERS = Object.freeze({ order: Object.freeze(['numbers', 'rose', 'fountain']),
  numbers: Object.freeze({ end: 9.4, come: [.2, 2.8], back: [6.6, 9.2], turn: [3, 6.4] }),
  rose: Object.freeze({ end: 9.4, fetch: .2, carry: 2.7, wear: [4.6, 5.4], turn: [5.6, 7.6], burst: 8.4 }),
  fountain: Object.freeze({ end: 9, dance: [.6, 7.2], turn: [1.6, 6.4] }),
});
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const WONDER_CINEMATICS = Object.freeze({
  numbers: view(9.6, { t: 1.4, look: [-1, 3, -3], angle: .14, distance: 7.6, height: .1 }, { t: 3.6, look: [0, 1.5, .3], angle: .1, distance: 5.6, height: 1.1 }, { t: 6, look: [0, 1.5, .3], angle: -.2, distance: 5.6, height: 1.2 }, { t: 8, look: [-.8, 2.8, -2], angle: .1, distance: 7.4, height: .3 }),
  rose: view(9.6, { t: 1.6, look: [1.4, 1, 1.4], angle: -.1, distance: 5.6, height: 1.6 }, { t: 4.4, look: [.2, .8, .7], angle: .15, distance: 3.8, height: 1.1 }, { t: 6.6, look: [0, 1.2, .3], angle: -.1, distance: 4.8, height: 1.2 }),
  fountain: view(9.2, { t: 1.6, look: [-3.6, 1.8, 0], angle: .5, distance: 7.6, height: 1.2 }, { t: 5.4, look: [-3.4, 1.9, 0], angle: .35, distance: 7.4, height: 1 }, { t: 7.6, look: [-.6, 1.4, .2], angle: .15, distance: 5.2, height: 1.2 }),
});

/** Close-ups of what is small or far away. */
const near = (look, angle, distance, height, more) => closeUpPlan({ look, angle, distance, height, from: MIDNIGHT_POSE, ...more });
export const MIDNIGHT_CLOSE_UPS = Object.freeze({
  prince: near([.75, 3.85, L.prince.z], .25, 3.6, .5, { lift: 1.2 }), tower: near([-8.5, 13.2, -21.4], .25, 10.5, -1.6, { arrive: 1.7, back: 1.8 }), sentries: near([-2.75, 4.7, -16.1], .1, 3.8, .7, { arrive: 1.4, back: 1.5, lift: 2 }), lions: near([-5.3, 1.5, -7.9], .35, 3.6, .8, { lift: .6 }),
  coach: near([9, 1.7, -1.6], -1, 5.4, 1.1, { lift: .6 }), horses: near([9, 1.3, 2.6], -1.25, 4.6, 1.3), fountain: near([-9.4, 1.5, -.4], 1.1, 5, 1.2), lamps: near([-6.8, 2.8, -5.4], .7, 3.2, .3, { lift: .4 }), roses: near([6.4, .8, 7.2], -1.5, 3.4, 1.4), topiary: near([-6.8, 1.3, 7], 1.5, 3.8, .7), mice: near([1, .35, 1.3], .5, 2.4, 1.2),
});

export function createMidnightScene({ THREE, scene, audio }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'midnight'), ...MIDNIGHT_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  scene.userData.renderProfile = 'night';
  const { sun } = setupSceneLighting(THREE, scene, { sky: 0x1e2c64, fog: [45, 130], fogColor: 0x3c4a88, hemisphere: [0xc4ccff, 0x6c6490, 2.1], sun: { color: 0xf0e8ff, intensity: 1.6, position: [6, 12, 9] } });
  const sky = addSky(THREE, scene, { top: 0x10184c, mid: 0x26397e, horizon: 0x6470ac, sun: { direction: [.5, .5, -.8], color: 0xfff6d4, size: 7 }, cloud: 0x5c6cac, shade: 0x161f4a });
  const sound = createStorySound(audio), court = createStairs(THREE, scene, kit, { sound }), coach = createGoldenCoach(THREE, scene, kit, { ...STAIRS.coach, sound }), home = L.cinderella;
  const heroine = createPerson(THREE, scene, kit, 'ball', { ...home, sound }), prince = createPerson(THREE, scene, kit, 'prince', { ...L.prince, sound }), mice = createMice(THREE, scene, kit, { sound }), sparkles = createSparkles(THREE, scene, { count: 160, fog: false });
  const worn = heroine.joint('leftAnkle').getObjectByName('Glass slipper'), lost = addGroup(THREE, scene, 'Lost slipper'); createSlipper(THREE, kit, lost, 1.5);
  const rose = addGroup(THREE, scene, 'Rose slipper'); createRoseSlipper(THREE, kit, rose);
  const numbers = createInstances(THREE, scene, 'Clock numbers', new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffdc78, fog: false }), NUMERALS.length);

  const atFeet = i => { const a = .3 + i * .28, r = 1.3 + .16 * (i % 2); return { x: home.x + Math.sin(a) * r, z: home.z + Math.cos(a) * r, yaw: a + Math.PI }; };
  // Two by two under the rose slipper; `at` is the middle of the four of them.
  const bearers = (at, yaw) => i => { const side = i % 2 ? .17 : -.17, along = i > 3 ? .2 : -.2; return { x: at[0] + side * Math.cos(yaw) + along * Math.sin(yaw), z: at[1] - side * Math.sin(yaw) + along * Math.cos(yaw), yaw }; };
  const bed = [STAIRS.roses[0] - 1.5, STAIRS.roses[1] - 1.5], gift = [home.x + .3, home.z + 1.15], hand = new THREE.Vector3(), foot = new THREE.Vector3(), point = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, options) => sparkles.emit(Object.assign(point, { x, y, z }), options);
  const longest = Math.max(...WONDERS.order.map(name => WONDERS[name].end)), wonder = createActionClock(longest, { onEnd() { rest(); } });
  let storyTime = 0, passed = () => false;
  const film = createMidnightFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const closeUps = createCloseUps(), stop = STEP_Z + 1.35;
  const hers = createPart([{ at: 0, x: -3.2, z: -19.8, yaw: 1.1 }, { at: S.out[0], to: S.out[1], x: .1, z: -15.6, via: [[-.5, -18.9]], yaw: -.1 }, { at: S.out[1] + .5, yaw: -2.2 }, { at: F.stairs, yaw: -1.6 }, { at: S.down[0] - .6, yaw: 0 }, { at: S.down[0], to: S.down[1], x: .4, z: stop, yaw: .1 }, { at: S.back[0], yaw: 2.9 }, { at: S.back[1] - .6, yaw: .1 }, { at: S.leave[0], to: S.leave[1] + .4, x: .4, z: stop + 2.6 }, { at: S.flee[0], x: .3, z: -7.2, yaw: .6 }, { at: S.flee[0] + .01, to: S.flee[1], x: 5, z: .3, yaw: 2.4 }, { at: F.call, yaw: 1.2 }], { turn: 3.6 });
  const his = createPart([{ at: 0, x: 3.2, z: -19.8, yaw: -.8 }, { at: S.prince[0], to: S.prince[1], x: .2, z: -15.5, via: [[.5, -18.9]], yaw: 0 }, { at: F.twelve, yaw: .25 }, { at: S.follow[0], to: S.follow[1], x: L.prince.x, z: L.prince.z, yaw: -.05 }], { turn: 3 });
  let next = 0, now = WONDERS.order[0], heading = home.yaw, trail = 0, time = 0, held = 1, moonlight = null;
  const ready = () => !film.playing && !wonder.active && !heroine.busy && !closeUps.active;
  const story = {
    cinematic: () => (ready() ? WONDER_CINEMATICS[WONDERS.order[next]] : null),
    onTap() {
      if (!ready()) { sound('hello'); return; } // she is in the middle of something: a friendly answer
      now = WONDERS.order[next]; next = (next + 1) % WONDERS.order.length; heading = home.yaw; wonder.start(); closeUps.block(WONDER_CINEMATICS[now].duration);
    },
  };

  /** Everybody as they are during play: she waits by the coach, the prince holds her slipper. */
  function rest() {
    for (const one of [heroine, prince]) resetTravel(one.travel); prince.travel.show = 1; heroine.object.position.y = 0; prince.object.position.y = stairsY(L.prince.z); held = 1; worn.visible = false; lost.visible = true; rose.visible = false;
    coach.grow = coach.awake = 1; court.tower.ring = court.tower.hands = court.fountain.dance = court.roses.open = 0; mice.eat = mice.dance = mice.cheer = 0; mice.speed = 3.4; mice.go(atFeet); showNumbers(0, 0);
  }
  /** `come` 0..1 brings the numbers from the dial into a ring round her; `turn` is the angle of the ring. */
  function showNumbers(come, turn) {
    numbers.mesh.visible = come > 0; if (!numbers.mesh.visible) return; const [dx, dy, dz] = STAIRS.dial;
    NUMERALS.forEach(({ hour, x, tilt }, i) => {
      const k = smooth(come * 1.5 - hour / 12 * .5), a = (hour + 1) / 12 * TAU, b = turn + a, out = 1.95, yaw = b * k, size = lerp(1, .52, k), cx = lerp(dx + Math.sin(a) * 1.42, home.x + Math.sin(b) * out, k), cy = lerp(dy + Math.cos(a) * 1.42, 1.35 + .28 * Math.sin(time * 2 + hour), k) + arc(k, 1.6), cz = lerp(dz + .3, home.z + Math.cos(b) * out, k);
      numbers.put(i, [cx + x * size * Math.cos(yaw), cy, cz - x * size * Math.sin(yaw)], [.09 * size, size, .09 * size], [0, yaw, tilt]);
    });
  }

  const slip = L.slipper, CUES = [
    ...Array.from({ length: 12 }, (_, i) => [STROKES.first + i * STROKES.every, () => { sound('strike'); court.tower.strike(); }]),
    [S.out[0], () => sound('hurry')], [S.out[1] + .8, () => sound('oh')], [S.down[0], () => sound('hurry')], [S.lose, () => sound('glass')], [S.lose + .7, () => { sound('oh'); sparkle(slip.x, slip.y + .1, slip.z, { amount: 18, spread: .5, size: .1, tint: 0xc8f0ff }); }], [S.leave[0], () => sound('hurry')], [S.flee[0] + .5, () => sound('hurry')], [S.flee[0] + 2.6, () => sound('squeak')],
    [S.prince[0] + .3, () => sound('steps')], [S.prince[1] + .3, () => sound('call')], [F.shine + .6, () => { sound('glass'); sparkle(slip.x, slip.y + .1, slip.z, { amount: 20, spread: .5, size: .1, tint: 0xc8f0ff }); }], [F.shine + 3, () => sparkle(slip.x, slip.y + .1, slip.z, { amount: 12, spread: .4, size: .09, tint: 0xffffff })], [S.pick[1], () => { sound('glass'); sparkle(L.prince.x, STEP_Y + 1, L.prince.z + .4, { amount: 18, spread: .6, size: .12, tint: 0xc8f0ff }); }], [F.vow + .6, () => sound('gentle')], [F.vow + 4, () => sound('dream')],
  ];
  function act(t, dt) {
    const during = (a, b, edge = .7) => between(t, a, b, edge), H = heroine.travel, P = prince.travel; resetTravel(H); resetTravel(P);
    Object.assign(H, { weight: 1, ...hers.move(t, dt) }); heading = H.yaw;
    Object.assign(H, { gasp: Math.max(during(S.out[1] + .3, F.stairs, .5), during(S.lose + .3, S.back[0] + 1.6, .5)), gaze: .6 * during(S.out[1] + 1, F.stairs + .8, .6), sad: during(S.back[0] + 1, F.court + 1), wow: during(S.out[0], S.back[0]), reach: .55 * during(S.back[0] + 1.2, S.back[1] - .6, .6), look: .4 * during(F.stairs + .4, S.down[0] - .2, .6), wave: during(S.flee[1] + .2, F.call, .5), hop: 0 });
    heroine.object.position.y = stairsY(H.z) + arc(span(t, [S.lose - .2, S.lose + .4]), .1);
    // The slipper flies off in a little arc and stays on the step.
    const fall = smooth(span(t, [S.lose, S.lose + .6])), from = lerp(-15.6, stop, stride(span(S.lose, S.down))); worn.visible = t < S.lose; lost.visible = t >= S.lose; held = smooth(span(t, S.pick));
    lost.position.set(lerp(.3, slip.x, fall), lerp(stairsY(from) + .1, slip.y, fall) + arc(fall, .5), lerp(from, slip.z, fall)); lost.rotation.set(-3 * fall * (1 - fall), .5 * fall, 0);
    // The prince looks for her at the door, comes down, and finds only the slipper.
    Object.assign(P, { weight: 1, ...his.move(t, dt) });
    Object.assign(P, { wave: during(S.prince[1] + .2, F.twelve - .4, .6), talk: during(S.prince[1] + .2, F.twelve - 1, .3) + during(F.vow + .4, F.vow + 4, .3), look: .7 * during(S.follow[0], S.follow[0] + 2, .7) - .7 * during(S.follow[0] + 2, F.shine, .7), sad: during(F.twelve, F.shine + 1), droop: .45 * during(F.shine + .6, F.pick + .6, .8), wow: during(F.shine + 1.6, F.pick + 3.6), bow: hold(t, S.lift, 1), show: smooth(span(t, [S.pick[1], S.lift[1] + .4])), joy: during(F.vow, F.end + 1), nod: during(F.vow + 4.2, F.end - 1, .6), gaze: .35 * during(F.vow + 5, F.end + 1, 1) });
    prince.object.position.y = stairsY(P.z);
    const last = STROKES.first + 12 * STROKES.every; court.tower.hands = 1 - smooth(t / STROKES.first); court.tower.ring = hold(t, [STROKES.first, last - 1], .8);
    mice.cheer = during(S.flee[0] + 1.6, F.call, .5); mice.speed = 3.4; if (t < S.flee[0] - .5 || t > F.call) mice.go(atFeet); else mice.go(i => { const a = -.6 + i * .5; return { x: 5 + Math.sin(a) * 1.25, z: .5 + Math.cos(a) * 1.25, yaw: a + Math.PI }; });
    if (t > S.down[0] && t < S.flee[1]) { trail += dt * 22; while (trail >= 1) { trail -= 1; sparkle(H.x + .5 * Math.sin(t * 9), heroine.object.position.y + .3 + trail, H.z, { amount: 1, spread: .5, speed: .3, size: .12, life: 1.1, tint: 0xfff0b0 }); } }
    playCues(CUES, passed);
  }

  function work(n, dt) {
    const T = heroine.travel, W = WONDERS[now]; let want = home.yaw;
    if (n >= W.end) { wonder.stop(); return; }
    if (now === 'numbers') { // the hours leave the dial and go round her like a merry-go-round
      const come = Math.max(0, Math.min(1, span(n, W.come))) * (1 - Math.max(0, Math.min(1, span(n, W.back)))), turned = smooth(span(n, W.turn)); showNumbers(come, n * .7); want = n < 2.2 ? -.5 : home.yaw; if (n > W.turn[0] && n < W.turn[1] + .1) heading = want = home.yaw - TAU * turned;
      T.gasp = hold(n, [.5, 1.8], .6); T.waltz = hold(n, [2.8, 6], .7); T.wave = hold(n, [7, 8.2], .7); mice.dance = hold(n, [2.6, 6.6], .5); court.tower.ring = hold(n, [.1, 8.4], .8);
      for (let i = 0; i < 12; i++) if (wonder.passed(.5 + i * .5)) { sound('hour'); if (i % 3 === 0) court.tower.strike(); }
      if (wonder.passed(W.come[1])) { sound('spin'); sparkle(home.x, 1.2, home.z, { amount: 30, ring: 1.9, size: .13, tint: 0xffe08a }); }
      if (wonder.passed(W.back[1] - .1)) { sound('strike'); court.tower.strike(); }
    } else if (now === 'rose') { // the mice bring a slipper that is a rose
      const yaw = Math.atan2(gift[0] - bed[0], gift[1] - bed[1]), way = smooth(span(n, [W.carry, W.wear[0] - .3])), on = smooth(span(n, W.wear)), turned = smooth(span(n, W.turn)); court.roses.open = hold(n, [.4, 3], .7); want = n < 5.2 ? .75 : home.yaw;
      if (n < W.carry - .3) { mice.speed = 4.6; mice.go(bearers(bed, yaw)); } else if (n < W.wear[0]) { mice.speed = 7; mice.go(bearers([lerp(bed[0], gift[0], way), lerp(bed[1], gift[1], way)], yaw)); } else if (n > W.wear[1]) { mice.speed = 3.4; mice.go(atFeet); }
      rose.visible = n > W.carry - .7 && n < W.burst; if (rose.visible) { const ankle = heroine.joint('leftAnkle'), born = smooth(span(n, [W.carry - .7, W.carry - .2])); ankle.updateWorldMatrix(true, false); ankle.getWorldPosition(foot); rose.position.set(lerp(lerp(bed[0], gift[0], way), foot.x, on), lerp(.48 + .03 * Math.sin(n * 14), Math.max(.07, foot.y - .02), on) + arc(on, .5), lerp(lerp(bed[1], gift[1], way), foot.z + .04, on)); rose.rotation.y = on < 1 ? lerp(yaw, home.yaw, on) : heroine.object.rotation.y; rose.scale.setScalar(Math.max(.02, born * lerp(1.5, 1.05, on))); }
      if (n > W.turn[0] && n < W.turn[1] + .1) heading = want = home.yaw + TAU * turned; T.gasp = hold(n, [2.6, 3.8], .6); T.curtsy = hold(n, [4.4, 5.3], .45); T.waltz = hold(n, [5.4, 7.2], .6); T.laugh = hold(n, [7.7, 8.6], .5); mice.cheer = hold(n, [6, 8.8], .5);
      if (wonder.passed(W.fetch) || wonder.passed(W.carry)) sound('scurry');
      if (wonder.passed(W.carry - .6)) sound('petals');
      if (wonder.passed(W.wear[1])) { sound('kind'); sparkle(home.x, .2, home.z + .3, { amount: 26, ring: .9, size: .13, tint: 0xf8a8c0 }); }
      if (wonder.passed(W.burst)) { sound('merry'); sparkle(foot.x, .3, foot.z, { amount: 34, sphere: 1.4, size: .15, tint: 0xf8a8c0 }); }
    } else { // the water leaps up, and they dance together
      const turned = smooth(span(n, W.turn)); court.fountain.dance = hold(n, W.dance, 1); want = n < 1.6 ? -1.2 : n > W.turn[1] + .6 ? home.yaw : -1.2; if (n > W.turn[0] && n < W.turn[1] + .1) heading = want = -1.2 + 2 * TAU * turned;
      T.gasp = hold(n, [.4, 1.3], .5); T.waltz = hold(n, [1.4, 6.1], .7); T.curtsy = hold(n, [6.7, 7.6], .45); mice.dance = hold(n, [1.4, 6.8], .5);
      if (wonder.passed(W.dance[0]) || wonder.passed(3) || wonder.passed(5.2)) sound('splash');
      if (wonder.passed(W.turn[0])) sound('waltz');
      if (wonder.passed(6.8)) { sound('curtsy'); sparkle(STAIRS.fountain[0], 2.6, STAIRS.fountain[1], { amount: 30, sphere: 2, size: .14, tint: 0xc4ecff }); }
    }
    heading = turnToward(heading, want, dt, 3); Object.assign(T, { weight: 1, x: home.x, z: home.z, yaw: heading });
  }
  /** The slipper lies in the prince's right hand as soon as he has picked it up. */
  function carry() {
    if (held <= 0) return; const wrist = prince.joint('rightWrist'), slip = L.slipper; wrist.updateWorldMatrix(true, false); wrist.getWorldPosition(hand); const yaw = prince.object.rotation.y;
    lost.position.set(lerp(slip.x, hand.x + .1 * Math.sin(yaw), held), lerp(slip.y, hand.y + .12, held), lerp(slip.z, hand.z + .1 * Math.cos(yaw), held)); lost.rotation.set(0, lerp(.5, yaw + .9, held), 0);
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0; time += step;
    if (film.playing) { act(storyTime, step); passed = () => false; }
    else { const n = wonder.update(step); if (wonder.active) work(n, step); }
    closeUps.update(step);
    for (const thing of [heroine, prince, coach, mice, court, sky, sparkles]) thing.update(step);
    moonlight?.update(step);
    carry();
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [wonder, closeUps, hers, his, heroine, prince, coach, court, sky]) thing.reset();
    moonlight?.reset(); sparkles.clear(); next = trail = time = 0; heading = home.yaw; now = WONDERS.order[0]; rest(); mice.reset(); mice.crew.forEach(({ mouse }, i) => { mouse.visible = i > 1; }); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeColoredParts(THREE, scene);
  moonlight = createSunShadows({ THREE, scene }, sun, { center: [0, -5], half: 11, height: 1.5, intensity: .5 });
  const target = withCloseUps(closeUps, MIDNIGHT_CLOSE_UPS, () => film.playing || wonder.active);
  return Object.assign(template.complete({ update, reset, music: MUSIC.midnight, tapTargets: [
    { id: 'cinderella', object: heroine.object, hit: heroine.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...[prince, coach, coach.horses, mice, ...court.targets].map(target),
  ].map(toTapTarget) }), { watch: film });
}

/** A slipper of rose petals with a green heel and a little bloom on its toe. */
function createRoseSlipper(THREE, kit, parent) {
  const { mesh, round, matte } = kit, pink = matte(0xf49ab4), deep = matte(0xe0607c), leaf = matte(0x74b482);
  mesh(round, pink, 0, 0, .085, .07, .05, .115, parent); mesh(round, deep, 0, .01, -.045, .062, .062, .09, parent); mesh(new THREE.ConeGeometry(.03, .07, 6), leaf, 0, -.03, -.1, 1, 1, 1, parent); for (const s of [-1, 1]) mesh(round, leaf, s * .055, .01, .02, .02, .03, .07, parent);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; mesh(round, i % 2 ? deep : pink, Math.sin(a) * .035, .06, .1 + Math.cos(a) * .035, .028, .024, .028, parent); } mesh(round, matte(0xfbe4ec), 0, .072, .1, .022, .022, .022, parent);
}
