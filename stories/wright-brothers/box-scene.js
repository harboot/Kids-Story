import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts, mergeRigidParts } from '../../core/merge-parts.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { BIKE } from './bicycle.js';
import { createDot } from './dot.js';
import { FIELD, createField, fieldGround } from './field.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { createKit } from './props.js';
import { createSoarer, createTwistKite, createTwistyBox } from './twist.js';

// Scene 4, "The Twisty Box": a summer afternoon in 1899. Wilbur watches a bird twist its wing
// tips, twists the long box of an inner tube the same way, and tries the idea on a kite with
// two wings. It swoops, and the boys drop flat on the grass. (Orville was away camping.)
const at = (x, z, yaw) => Object.freeze({ x, z, yaw });
export const BOX_LAYOUT = Object.freeze({
  wilbur: at(-.9, .5, 1.05), ben: at(1.3, 1.55, -1.1), joe: at(2.75, .95, -.5), newsboy: at(2.4, -1.35, -1.2),
  lady: at(-4.3, -1.9, .95), girl: at(-3.3, -2.75, .7), farmer: at(7.1, 1.7, -1.3),
});
const L = BOX_LAYOUT;
export const BOX_STEPS = Object.freeze({ watch: [.2, 2.5], twist: [2.9, 5.7], idea: 5.9, put: [5.9, 6.7], cheer: [6, 6.7], hold: 7.2, launch: [7.7, 9.5], left: [9.3, 10.1], right: [10.4, 11.1], swoop: [11.1, 12.1], settle: 13.9 });
const S = BOX_STEPS;
/** Where the kite stands in the sky and how low it swoops over the boys. */
export const KITE_SKY = Object.freeze([2.3, 4.5, -2]), KITE_LOW = Object.freeze([1.9, 2.1, .3]);
const HELD = Object.freeze([L.ben.x + .46 * Math.sin(L.ben.yaw), 1.36, L.ben.z + .46 * Math.cos(L.ben.yaw)]);
const SHELF = Object.freeze([FIELD.crate[0], .72, FIELD.crate[1]]);
export const boxGround = (x, z) => Math.max(fieldGround(x, z), ...Object.entries(L).map(([id, spot]) => (Math.hypot(x - spot.x, z - spot.z) < .6 ? ['ben', 'joe', 'newsboy', 'girl'].includes(id) ? 1.8 : 2.4 : 0)));
export const BOX_POSE = Object.freeze({ position: Object.freeze([.6, 3, 7]), target: Object.freeze([.5, 2.4, .4]), lookUpLimit: 55, orbitGround: boxGround });
export const BOX_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [.1, 3.9, -1], angle: .22, distance: 5.4, height: -1.2 }, // a bird sails round
    { t: 2.3, look: [-.5, 2.5, .2], angle: .05, distance: 4.4, height: .1 },
    { t: 3.7, look: [-.85, 1.75, .8], angle: -.12, distance: 2.9, height: .5 }, // the box twists
    { t: 5.7, look: [-.8, 1.8, .8], angle: .12, distance: 3.1, height: .5 }, // that is it!
    { t: 7.5, look: [.3, 1.8, .8], angle: .04, distance: 5.4, height: .9 },
    { t: 9.4, look: [.9, 3.2, -.5], angle: -.08, distance: 7.4, height: -.7 }, // the kite banks
    { t: 11, look: [1, 3, -.3], angle: .1, distance: 7.3, height: -.3 },
    { t: 12.2, look: [.9, 1.8, .6], angle: .06, distance: 6.6, height: 1 }, // down, everyone!
  ],
});
export const SWOOP = Object.freeze({ left: [.6, 1.5], right: [2, 2.9], swoop: [3.4, 4.5], end: 6.6 });
export const SWOOP_CINEMATIC = Object.freeze({ duration: 6.8, fromPose: true, absolute: true,
  keys: [{ t: 1.4, look: [.9, 3.2, -.5], angle: -.08, distance: 7.3, height: -.6 }, { t: 3, look: [1, 2.9, -.3], angle: .08, distance: 7.2, height: -.2 }, { t: 4.4, look: [.9, 1.9, .6], angle: .05, distance: 6.6, height: .9 }] });

export function createBoxScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'box'), ...BOX_POSE, renderScene: scene, intro: BOX_INTRO });
  const kit = createKit(THREE, scene), sound = createStorySound(audio);
  setupSceneLighting(THREE, scene, { sky: 0xa8cde0, fog: [55, 130], fogColor: 0xf4dcb0, hemisphere: [0xfff2da, 0x8a8a4a, 2.1], sun: { color: 0xffdca0, intensity: 2.3, position: [-6, 9, 10] } });
  const field = createField(THREE, scene, kit, { sound });
  const person = (who, look = who) => createPerson(THREE, scene, kit, look, { ...L[who], id: who, sound });
  const wilbur = person('wilbur', 'inventor'), ben = person('ben'), joe = person('joe'), newsboy = person('newsboy'), lady = person('lady'), girl = person('girl'), farmer = person('farmer');
  const boys = [ben, joe, newsboy], everyone = [wilbur, ...boys, lady, girl, farmer];
  parasol(THREE, kit, lady);
  const box = createTwistyBox(THREE, scene, kit, { sound }), kite = createTwistKite(THREE, scene, kit, { sound }), bird = createSoarer(THREE, scene, kit, { sound });
  const [bx, bz, byaw] = FIELD.bicycle, perch = [bx + .38 * Math.sin(byaw), BIKE.grip[0] - .04, bz + .38 * Math.cos(byaw)], dot = createDot(THREE, scene, kit, { x: perch[0], y: perch[1], z: perch[2], yaw: .5, sound });
  const sticks = ['left', 'right'].map(side => { const stick = addGroup(THREE, scene, 'Control stick'); stick.rotation.order = 'YXZ'; kit.mesh(new THREE.CylinderGeometry(.024, .024, .56, 7), kit.matte(0x9a6a3c), 0, 0, 0, 1, 1, 1, stick); return { side, stick }; });
  const ends = Array.from({ length: 4 }, () => new THREE.Vector3()), left = new THREE.Vector3(), right = new THREE.Vector3();
  const sparkles = createSparkles(THREE, scene, { count: 70, fog: false }), point = { x: 0, y: 0, z: 0 };
  const sparkle = ([x, y, z], tint, amount = 12) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: 1.1, tint });

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => everyone.every(who => !who.busy) || reducedMotion(), onSettle: calm });
  const flight = createActionClock(SWOOP.end, { onEnd: calm });
  const story = createStoryTap({ plan: SWOOP_CINEMATIC, ready: () => clock.settled && !flight.active && !wilbur.busy, playing: () => flight.active, start: () => flight.start(), react: () => wilbur.onTap() });
  let time = 0, yaw = 0, soar = 0, close = 0, put = 1, aloft = 1, bank = 0, dive = 0, kiteYaw = 0;
  const spot = [0, 0, 0];

  function calm() {
    for (const who of everyone) resetTravel(who.travel);
    wilbur.travel.carry = 1; lady.travel.carry = 0; soar = bank = dive = field.wind.gust = 0;
    if (clock.settled) { put = aloft = 1; close = 0; yaw = L.wilbur.yaw; }
  }
  /** One flight: a bank to each side, a swoop, and the boys flat on the grass. */
  function fly(n, W) {
    bank = hold(n, W.left, .7) - hold(n, W.right, .7); dive = hold(n, W.swoop, .75);
    wilbur.travel.twist = bank; wilbur.travel.gaze = hold(n, [W.left[0], W.swoop[0]], .8) * .8;
    boys.forEach((boy, i) => { boy.travel.prone = hold(n, [W.swoop[0] - .1 + i * .08, W.swoop[1] + .4 + i * .1], .75); boy.travel.gaze = hold(n, [W.left[0], W.swoop[0] - .7], .6); });
    girl.travel.hop = hold(n, [W.swoop[0], W.swoop[1] + .3], .6); lady.travel.wave = hold(n, [W.right[0], W.swoop[1]], .8); farmer.travel.wave = hold(n, W.swoop, .8);
    field.wind.gust = hold(n, [W.left[0] - .5, W.swoop[1]], .9); soar = hold(n, [W.left[0], W.swoop[1]], .9);
  }

  function opening(t, dt) {
    const twisting = hold(t, S.twist, .5);
    fly(t, S);
    yaw = t < .05 ? .2 : turnToward(yaw, t < S.hold ? .2 : L.wilbur.yaw, dt, 2);
    close = 1 - smooth(span(t, [2.2, 5.5])); put = smooth(span(t, S.put)); aloft = Math.max(0, Math.min(1, span(t, S.launch)));
    const cheer = hold(t, S.cheer, .6);
    Object.assign(wilbur.travel, { weight: 1, x: L.wilbur.x, z: L.wilbur.z, yaw, carry: 1 - cheer, cheer, gaze: Math.max(hold(t, S.watch, .7), hold(t, [S.launch[0], S.swoop[0]], .8) * .8), lean: .5 * twisting, twist: t < S.idea ? twisting * Math.sin((t - S.twist[0]) * 3.4) : bank });
    soar = Math.max(soar, hold(t, [.1, 5.4], .8));
    ben.travel.carry = 1 - smooth(span(t, [S.launch[0], S.launch[0] + .6])); for (const boy of [joe, newsboy]) boy.travel.wave = hold(t, [6.2, 7.2], .7);
    if (clock.passed(.1)) sound('breeze');
    if (clock.passed(.5)) sound('cry');
    if (clock.passed(1.9)) sound('chirp');
    if (clock.passed(S.twist[0] + .3) || clock.passed(S.twist[0] + 1.6)) sound('twist');
    if (clock.passed(S.idea)) { sound('up'); sparkle([L.wilbur.x, 2.3, L.wilbur.z + .5], 0xfff0a0, 16); }
    if (clock.passed(S.launch[0])) { sound('kite'); sparkle(HELD, 0xffe08a, 8); }
    if (clock.passed(S.right[0] - .3)) sound('kite');
    if (clock.passed(S.swoop[0] - .2)) sound('whoosh');
    if (clock.passed(S.swoop[1] + .2)) sound('giggle');
  }
  function play(n) {
    if (!flight.active) return;
    fly(n, SWOOP); wilbur.travel.carry = 1;
    if (flight.passed(.4)) sound('breeze');
    if (flight.passed(SWOOP.right[0] - .2)) sound('kite');
    if (flight.passed(SWOOP.swoop[0] - .2)) sound('whoosh');
    if (flight.passed(SWOOP.swoop[1] + .2)) { sound('giggle'); sparkle(KITE_SKY, 0xfff0a0, 12); }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    time += step;
    if (!clock.settled) opening(t, step); else play(flight.update(step));
    for (const thing of [...everyone, field]) thing.update(step);
    // The box between his hands, then on the crate; the sticks with their cords come after it.
    wilbur.object.updateWorldMatrix(true, true); wilbur.joint('leftWrist').getWorldPosition(left); wilbur.joint('rightWrist').getWorldPosition(right);
    const facing = wilbur.object.rotation.y, sin = Math.sin(facing), cos = Math.cos(facing), arc = Math.sin(Math.PI * put) * .5, reach = .1;
    box.object.position.set((left.x + right.x) / 2 + reach * sin, (left.y + right.y) / 2 + .02, (left.z + right.z) / 2 + reach * cos);
    if (put > 0) { box.object.position.x += (SHELF[0] - box.object.position.x) * put; box.object.position.y += (SHELF[1] - box.object.position.y) * put + arc; box.object.position.z += (SHELF[2] - box.object.position.z) * put; }
    box.object.rotation.y = facing * (1 - put) + .35 * put; box.twist = put > 0 ? 0 : wilbur.travel.twist * .8; box.update(step);
    const flying = clock.settled || t >= S.hold;
    sticks.forEach(({ stick }, i) => {
      const hand = i ? right : left; stick.visible = flying; stick.position.set(hand.x + .07 * sin, hand.y, hand.z + .07 * cos); stick.rotation.set((i ? -1 : 1) * .5 * wilbur.travel.twist - .2, facing, 0); stick.updateMatrixWorld();
      ends[i * 2].set(0, .27, 0).applyMatrix4(stick.matrixWorld); ends[i * 2 + 1].set(0, -.27, 0).applyMatrix4(stick.matrixWorld);
    });
    // The kite: from Ben's hands into the sky, leaning the way its wings are twisted.
    const k = smooth(aloft), d = dive; for (let i = 0; i < 3; i++) { const sky = KITE_SKY[i] + (i === 0 ? bank * .75 : 0); spot[i] = HELD[i] + (sky - HELD[i]) * k; spot[i] += (KITE_LOW[i] - spot[i]) * d; }
    const home = Math.atan2(L.wilbur.x - spot[0], L.wilbur.z - spot[2]); kiteYaw = L.ben.yaw + Math.atan2(Math.sin(home - L.ben.yaw), Math.cos(home - L.ben.yaw)) * k;
    kite.update(step, { at: spot, yaw: kiteYaw, twist: bank * .75, flying: k, ends: flying ? ends : null });
    // The bird sails near by at first, later high over the wheat. Dot copies it.
    const a = time * (.5 + .4 * close), r = 4.6 - 3 * close; bird.object.position.set(-1 + 1.1 * close + r * Math.sin(a), 8.2 - 3.9 * close + .2 * Math.sin(time), -9.5 + 8 * close + r * Math.cos(a)); bird.object.rotation.y = a + Math.PI / 2; bird.bank = .35 + .25 * Math.sin(time * 1.3); bird.update(step);
    const u = smooth(soar), b = time * 1.05 + 2.4, low = close > 0 && !clock.settled ? 3 : 3.9; dot.fly = soar;
    dot.object.position.set(perch[0] + (-.7 + 1.5 * Math.sin(b) - perch[0]) * u, perch[1] + (low + .2 * Math.sin(time * 1.6) - perch[1]) * u, perch[2] + (-.5 + .9 * Math.cos(b) - perch[2]) * u); dot.object.rotation.y = .5 + u * .9 * Math.sin(b); dot.object.rotation.z = -u * .4 * Math.sin(time * 1.9); dot.update(step); sparkles.update(step);
  }
  function reset() {
    for (const thing of [clock, flight, story, ...everyone, field, box, kite, bird, dot]) thing.reset();
    sparkles.clear(); time = 0; yaw = .2; close = 1; put = aloft = 0; calm(); update(0);
  }
  reset();
  for (const who of everyone) mergeColoredParts(THREE, who.object);
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.box, tapTargets: [
    { ...targetOf(wilbur), cinematic: story.cinematic, onTap: story.onTap },
    ...[...everyone.slice(1), box, kite, bird, dot, ...field.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });

/** The lady's parasol, resting on her right shoulder. */
function parasol(THREE, kit, lady) {
  const { mesh, matte } = kit, k = lady.height / 1.82, shade = addGroup(THREE, lady.body, 'Parasol', -.3 * k, .82 * k, .06); shade.rotation.set(-.3, 0, .16);
  mesh(new THREE.CylinderGeometry(.016, .016, 1.5, 6), matte(0x8a5e38), 0, .7, 0, 1, 1, 1, shade);
  for (let i = 0; i < 8; i++) mesh(new THREE.ConeGeometry(.82, .36, 3, 1, true, i / 8 * Math.PI * 2, Math.PI / 4), matte(i % 2 ? 0xf8f0e0 : 0xe88a9a), 0, 1.38, 0, 1, 1, 1, shade).material.side = THREE.DoubleSide;
}
