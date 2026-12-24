import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createMice } from './animals.js';
import { createStorySound } from './audio.js';
import { cinderellaPose } from './camera.js';
import { createGoldenCoach } from './golden-coach.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { TAU, arc, createInstances, lerp } from './props.js';
import { addSky } from './sky.js';
import { createSlipper } from './slipper.js';
import { NUMERALS, STAIRS, createStairs, stairsGround, stairsY, stepSpot } from './stairs.js';

// Scene 7, "Midnight!": the tower clock strikes twelve. Cinderella runs out of the palace and
// down the stairs, one glass slipper stays behind on a step, and the prince finds it. Every
// tap on her is the next of three wonders: the numbers of the clock dance round her, the mice
// bring her a slipper made of a rose, and the fountain dances with her.
const [STEP_Z, STEP_Y] = stepSpot(5);
export const MIDNIGHT_LAYOUT = Object.freeze({ cinderella: Object.freeze({ x: 0, z: .3, yaw: .12 }), prince: Object.freeze({ x: .75, z: stepSpot(6)[0], yaw: -.05 }), slipper: Object.freeze({ x: .5, y: STEP_Y + .075, z: STEP_Z }) });
const L = MIDNIGHT_LAYOUT;
export const MIDNIGHT_STEPS = Object.freeze({ first: 1, every: .95, out: [1.7, 2.7], down: [2.6, 4.7], lose: 4.5, back: [4.8, 6.1], flee: [6.4, 9.9], prince: [5.2, 6.2], follow: [6.8, 9.6], lift: [9.9, 11.2], pick: [10.4, 10.9], turn: [10, 12], settle: 13.8 });
const S = MIDNIGHT_STEPS;
export const midnightGround = (x, z) => (Math.hypot(x - L.prince.x, z - L.prince.z) < .6 ? stairsY(z) + 2.35 : stairsGround(x, z));
export const MIDNIGHT_POSE = cinderellaPose([L.cinderella.x, L.cinderella.z], { orbitGround: midnightGround });
export const MIDNIGHT_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-8.3, 13.2, -21.4], angle: .2, distance: 11, height: -2.4 }, // the first stroke of twelve
    { t: 1.5, look: [-7.4, 12.4, -21.4], angle: .22, distance: 11.4, height: -2.4 },
    { t: 3, look: [0, 4.8, -16.4], angle: .1, distance: 7.4, height: .7 }, // out of the door
    { t: 4.7, look: [.3, 2.9, -10.8], angle: .32, distance: 4.9, height: .9 }, // oh, my slipper!
    { t: 6.2, look: [.4, 3.1, -11.4], angle: .42, distance: 5.2, height: .9 },
    { t: 8.2, look: [.1, 1.7, -4], angle: .22, distance: 6, height: 1.1 }, // no time to go back
    { t: 9.9, look: [0, 1.4, .1], angle: .12, distance: 4.8, height: 1 },
    { t: 11.2, look: [.35, 2.7, -8.6], angle: .12, distance: 13.4, height: .7 }, // the prince finds it
    { t: 12.4, look: [.25, 2.4, -7.6], angle: .11, distance: 12.6, height: .8 },
  ],
});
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

export function createMidnightScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'midnight'), ...MIDNIGHT_POSE, renderScene: scene, intro: MIDNIGHT_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x1e2c64, fog: [45, 130], fogColor: 0x3c4a88, hemisphere: [0xc4ccff, 0x6c6490, 2.1], sun: { color: 0xf0e8ff, intensity: 1.6, position: [6, 12, 9] } });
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
  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !heroine.busy || reducedMotion(), onSettle() { rest(); } });
  const longest = Math.max(...WONDERS.order.map(name => WONDERS[name].end)), wonder = createActionClock(longest, { onEnd() { rest(); } });
  let next = 0, now = WONDERS.order[0], heading = home.yaw, trail = 0, time = 0, held = 1;
  const ready = () => clock.settled && !wonder.active && !heroine.busy;
  const story = {
    cinematic: () => (ready() ? WONDER_CINEMATICS[WONDERS.order[next]] : null),
    onTap() {
      if (!ready()) { sound('hello'); return; } // she is in the middle of something: a friendly answer
      now = WONDERS.order[next]; next = (next + 1) % WONDERS.order.length; heading = home.yaw; wonder.start();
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

  function opening(t, dt) {
    const H = heroine.travel, P = prince.travel, down = smooth(span(t, S.down)), flee = smooth(span(t, S.flee)), out = smooth(span(t, S.out)), stop = STEP_Z + 1.35, running = Math.max(hold(t, [S.out[0], S.down[1] - .35], .3), hold(t, [S.flee[0], S.flee[1] - .4], .35));
    // She runs out from behind the wall of the hall, stumbles, looks back, and runs on.
    const x = lerp(lerp(-3.2, .1, out), .4, down) - .4 * flee, z = lerp(lerp(lerp(-19.8, -17.4, out), stop, down), home.z, flee), looking = hold(t, S.back, .15) > .5, late = hold(t, S.turn, .15) > .5;
    heading = t < .05 ? 1.1 : turnToward(heading, looking ? 2.75 : late ? 2.9 : t < S.out[1] - .5 ? 1.1 : t > S.turn[1] ? home.yaw : -.04, dt, 4);
    Object.assign(H, { weight: 1, x, z, yaw: heading, walk: running, gasp: Math.max(hold(t, [S.lose, S.back[1] - .4], .6), .6 * hold(t, [10.2, 11.4], .6)), wave: hold(t, [10.9, 12.2], .7) }); heroine.object.position.y = stairsY(z) + arc(span(t, [S.lose - .15, S.lose + .3]), .12);
    // The slipper flies off in a little arc and stays on the step.
    const fall = smooth(span(t, [S.lose, S.lose + .5])), slip = L.slipper; worn.visible = t < S.lose; lost.visible = t >= S.lose; held = smooth(span(t, S.pick));
    lost.position.set(lerp(x, slip.x, fall), lerp(stairsY(z) + .1, slip.y, fall) + arc(fall, .5), lerp(z, slip.z, fall)); lost.rotation.set(-3 * fall * (1 - fall), .5 * fall, 0);
    // The prince looks for her at the door, comes down, and finds only the slipper.
    const p = smooth(span(t, S.prince)), q = smooth(span(t, S.follow)); Object.assign(P, { weight: 1, x: lerp(lerp(3.2, .3, p), L.prince.x, q), z: lerp(lerp(-19.8, -17, p), L.prince.z, q), walk: Math.max(hold(t, [S.prince[0], S.prince[1] - .3], .3), .9 * hold(t, [S.follow[0], S.follow[1] - .3], .4)), wave: hold(t, [6.1, 7], .7), bow: hold(t, S.lift, .6), show: smooth(span(t, [S.lift[1], 12.1])) });
    P.yaw = t < .05 ? -.8 : turnToward(P.yaw, t < S.prince[1] - .4 ? -.8 : .03, dt, 3); prince.object.position.y = stairsY(P.z);
    court.tower.hands = Math.max(0, 1 - t / S.first); court.tower.ring = hold(t, [.4, 12], .8); mice.cheer = hold(t, [7.4, 10], .5);
    if (t > 4.4 && t < 10) { trail += dt * 26; while (trail >= 1) { trail -= 1; sparkle(x + .5 * Math.sin(t * 9), heroine.object.position.y + .3 + trail, z, { amount: 1, spread: .5, speed: .3, size: .12, life: 1.1, tint: 0xfff0b0 }); } }
    for (let i = 0; i < 12; i++) if (clock.passed(S.first + i * S.every)) { sound('strike'); court.tower.strike(); }
    if (clock.passed(S.out[0]) || clock.passed(S.flee[0]) || clock.passed(S.flee[0] + 1.5)) sound('hurry');
    if (clock.passed(S.lose + .1)) sound('glass');
    if (clock.passed(S.lose + .5)) { sound('oh'); sparkle(slip.x, slip.y + .1, slip.z, { amount: 16, spread: .5, size: .1, tint: 0xc8f0ff }); }
    if (clock.passed(6.1)) sound('call');
    if (clock.passed(S.pick[1])) { sound('glass'); sparkle(L.prince.x, STEP_Y + 1, L.prince.z + .4, { amount: 18, spread: .6, size: .12, tint: 0xc8f0ff }); }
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
    const step = dt > 0 ? dt : 0, t = clock.update(step); time += step;
    if (!clock.settled) opening(t, step);
    else { const n = wonder.update(step); if (wonder.active) work(n, step); }
    for (const thing of [heroine, prince, coach, mice, court, sky, sparkles]) thing.update(step);
    carry();
  }
  function reset() {
    for (const thing of [clock, wonder, heroine, prince, coach, court, sky]) thing.reset();
    sparkles.clear(); next = trail = time = 0; heading = home.yaw; now = WONDERS.order[0]; rest(); mice.reset(); mice.crew.forEach(({ mouse }, i) => { mouse.visible = i > 1; }); update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.midnight, tapTargets: [
    { ...targetOf(heroine), id: 'cinderella', cinematic: story.cinematic, onTap: story.onTap },
    ...[prince, coach, coach.horses, mice, ...court.targets].map(targetOf),
  ].map(toTapTarget) });
}

/** A slipper of rose petals with a green heel and a little bloom on its toe. */
function createRoseSlipper(THREE, kit, parent) {
  const { mesh, round, matte } = kit, pink = matte(0xf49ab4), deep = matte(0xe0607c), leaf = matte(0x74b482);
  mesh(round, pink, 0, 0, .085, .07, .05, .115, parent); mesh(round, deep, 0, .01, -.045, .062, .062, .09, parent); mesh(new THREE.ConeGeometry(.03, .07, 6), leaf, 0, -.03, -.1, 1, 1, 1, parent); for (const s of [-1, 1]) mesh(round, leaf, s * .055, .01, .02, .02, .03, .07, parent);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; mesh(round, i % 2 ? deep : pink, Math.sin(a) * .035, .06, .1 + Math.cos(a) * .035, .028, .024, .028, parent); } mesh(round, matte(0xfbe4ec), 0, .072, .1, .022, .022, .022, parent);
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
