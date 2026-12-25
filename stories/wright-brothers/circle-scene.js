import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts, mergeRigidParts } from '../../core/merge-parts.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { createDot } from './dot.js';
import { FLYER, createFlyer } from './flyer.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { CIRCLE, PRAIRIE, createPrairie, prairieGround } from './prairie.js';
import { createKit, createReaction } from './props.js';

// Scene 8, "Around the Cow Field": Huffman Prairie, September 1904. The cows are led aside,
// Wilbur takes off and flies one whole circle, and lands where he began. Amos Root, who kept
// bees, saw it and wrote it down. Every other tap on the Flyer flies the circle again.
const at = (x, z, yaw) => Object.freeze({ x, z, yaw });
export const CIRCLE_LAYOUT = Object.freeze({
  orville: at(-4.4, 4.2, 2.6), charlie: at(-9.4, -1.6, 1.8), root: at(7.3, 3.9, -2.4), farmer: at(3.9, 4.3, -2.6), ben: at(5.6, 5.4, -2.5), joe: at(-6.3, 5.6, 2.4),
});
const L = CIRCLE_LAYOUT;
/** Where each cow grazes at first and where it is led: [from, to, yaw at first, yaw after]. */
export const COWS = Object.freeze([
  Object.freeze({ from: [-2.6, 1.2], to: [-10.4, 4.4], yaw: 1.2, end: 1.9 }),
  Object.freeze({ from: [1.6, -.2], to: [9.8, -3.2], yaw: -1.9, end: -1.4 }),
  Object.freeze({ from: [3.6, 1.6], to: [11, 5], yaw: 2.6, end: -1.8 }),
]);
export const CIRCLE_STEPS = Object.freeze({ cows: [.6, 4.4], run: [4.6, 12], cheer: [11, 12.8], settle: 13.8 });
const S = CIRCLE_STEPS;
export const circleGround = (x, z) => Math.max(prairieGround(x, z), ...Object.values(L).map(spot => (Math.hypot(x - spot.x, z - spot.z) < .6 ? 2.4 : 0)), ...COWS.map(({ to }) => (Math.hypot(x - to[0], z - to[1]) < 1.2 ? 2 : 0)));
export const CIRCLE_POSE = Object.freeze({ position: Object.freeze([.6, 4.4, 13]), target: Object.freeze([0, 2.2, -2.4]), lookUpLimit: 55, orbitGround: circleGround });
export const CIRCLE_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 1.1, 1], angle: .2, distance: 10, height: .8 }, // please move over, cows
    { t: 3.6, look: [0, 1.3, .6], angle: .05, distance: 10, height: .4 },
    { t: 6.6, look: [3.4, 3.4, -3], angle: -.05, distance: 13, height: -.2 },
    { t: 8.4, look: [0, 3.8, -8], angle: 0, distance: 15, height: -.4 }, // the far side
    { t: 10.4, look: [-3.4, 3.2, -3.5], angle: .05, distance: 13, height: 0 },
    { t: 12.6, look: [0, 2, -1.6], angle: 0, distance: 13.4, height: 1.4 },
  ],
});
export const LAP = Object.freeze({ run: [.6, 8], cheer: [7.4, 9.4], end: 10.6 });
export const LAP_CINEMATIC = Object.freeze({ duration: 10.8, fromPose: true, absolute: true,
  keys: [{ t: 2.4, look: [3.2, 3, -2], angle: -.05, distance: 13, height: 0 }, { t: 4.4, look: [0, 3.8, -8], angle: 0, distance: 15, height: -.4 }, { t: 6.4, look: [-3.4, 3.2, -3.5], angle: .05, distance: 13, height: 0 }, { t: 8.6, look: [0, 2, -1.6], angle: 0, distance: 13.4, height: 1.4 }] });

/** A brown-and-white or black-and-white cow whose legs swing as it walks. */
function createCow(THREE, scene, kit, i, sound) {
  const { mesh, round, matte } = kit, plan = COWS[i], object = addGroup(THREE, scene, 'Cow', plan.from[0], 0, plan.from[1], plan.yaw), body = addGroup(THREE, object, 'Cow body');
  const hide = matte([0xfaf6ea, 0xa8683c, 0xfaf6ea][i]), patch = matte([0x3a3034, 0xfaf6ea, 0x9a5a34][i]), pink = matte(0xe8a898), dark = matte(0x3a2a22), horn = matte(0xe8dcc0);
  const drum = (a, b, h, n = 7) => new THREE.CylinderGeometry(a, b, h, n);
  mesh(round, hide, 0, 1.05, 0, .48, .46, .88, body); mesh(round, patch, .27, 1.18, .24, .26, .26, .34, body); mesh(round, patch, -.26, 1.12, -.34, .26, .28, .32, body); mesh(round, pink, 0, .66, -.4, .19, .13, .2, body);
  const legs = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => { const leg = addGroup(THREE, object, 'Cow leg', a * .28, .8, b * .55); mesh(drum(.1, .075, .75), hide, 0, -.4, 0, 1, 1, 1, leg); mesh(drum(.085, .095, .1), dark, 0, -.75, 0, 1, 1, 1, leg); return { leg, sign: a * b }; });
  const head = addGroup(THREE, object, 'Cow head', 0, 1.25, .88); mesh(round, hide, 0, 0, .15, .23, .25, .32, head); mesh(round, pink, 0, -.1, .4, .18, .13, .12, head); for (const s of [-1, 1]) { mesh(round, dark, s * .16, .08, .32, .034, .044, .03, head); mesh(round, patch, s * .3, .08, .04, .14, .07, .08, head); mesh(new THREE.ConeGeometry(.045, .19, 6), horn, s * .15, .29, .04, 1, 1, 1, head).rotation.z = -s * .35; }
  const tail = addGroup(THREE, object, 'Cow tail', 0, 1.3, -.85); mesh(drum(.028, .028, .75, 5), hide, 0, -.37, -.04, 1, 1, 1, tail); mesh(round, dark, 0, -.78, -.04, .065, .12, .065, tail);
  mesh(round, matte(0xe0b84a), 0, .86, 1.02, .09, .1, .09, object);
  const hit = createHitBox(THREE, object, { y: 1, radius: 1.1, name: 'Cow hit area' }), react = createReaction(() => sound('moo'));
  let time = i * 1.7;
  const cow = {
    id: i ? `cow-${i + 1}` : 'cow', object, hit, onTap: react.onTap,
    /** `u` 0..1 of the walk to the edge; `walk` 0..1 swings the legs. */
    update(dt, u = 0, walk = 0) {
      const tapped = react.step(dt); time += dt;
      object.position.set(plan.from[0] + (plan.to[0] - plan.from[0]) * u, 0, plan.from[1] + (plan.to[1] - plan.from[1]) * u);
      const heading = Math.atan2(plan.to[0] - plan.from[0], plan.to[1] - plan.from[1]), turnIn = Math.min(1, u / .2), turnOut = Math.max(0, (u - .8) / .2);
      const mix = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * smooth(k);
      object.rotation.y = mix(mix(plan.yaw, heading, turnIn), plan.end, turnOut);
      for (const { leg, sign } of legs) leg.rotation.x = .32 * walk * sign * Math.sin(time * 6);
      body.position.y = .03 * walk * Math.abs(Math.sin(time * 6));
      head.rotation.x = .45 * (1 - walk) * (1 - tapped) - .35 * tapped; head.rotation.y = .12 * Math.sin(time * .7); tail.rotation.z = .25 * Math.sin(time * 2) + .3 * tapped * Math.sin(time * 5);
    },
    reset() { react.reset(); time = i * 1.7; cow.update(0); },
  };
  cow.update(0);
  return cow;
}

export function createCircleScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'circle'), ...CIRCLE_POSE, renderScene: scene, intro: CIRCLE_INTRO });
  const kit = createKit(THREE, scene), sound = createStorySound(audio), { mesh, box, matte } = kit;
  setupSceneLighting(THREE, scene, { sky: 0x9ab8dc, fog: [60, 130], fogColor: 0xf8d8b0, hemisphere: [0xfff0dc, 0xa89a60, 2], sun: { color: 0xffd090, intensity: 2.3, position: [9, 6, 6] } });
  const prairie = createPrairie(THREE, scene, kit, { sound });
  // The launching rail and the truck that waits on it.
  const start = [CIRCLE.x, CIRCLE.z + CIRCLE.r], steel = matte(0x7a808a), timber = matte(0x8a6a4a);
  const rail = addGroup(THREE, scene, 'Launching rail', start[0], 0, start[1], Math.PI / 2);
  mesh(box, timber, 0, .09, 0, .14, .14, 6.6, rail); mesh(box, steel, 0, .175, 0, .05, .035, 6.6, rail); for (let i = 0; i < 9; i++) mesh(box, timber, 0, .03, -3.2 + i * .8, .8, .06, .16, rail);
  const truck = addGroup(THREE, scene, 'Rail truck', start[0], 0, start[1], Math.PI / 2); mesh(box, timber, 0, .31, 0, 1.6, .06, .3, truck); for (const z of [-.1, .1]) mesh(new THREE.CylinderGeometry(.07, .07, .09, 10).rotateZ(Math.PI / 2), steel, 0, .25, z, 1, 1, 1, truck);
  const flyer = createFlyer(THREE, scene, kit, { sound });
  const place = addGroup(THREE, flyer.object, 'Pilot’s place', -.35, -FLYER.gap / 2 + .03, -1.15), wilbur = createPerson(THREE, place, kit, 'camper', { id: 'wilbur', lying: true, sound });
  const person = (who, look) => createPerson(THREE, scene, kit, look, { ...L[who], id: who, sound });
  const orville = person('orville', 'mate'), charlie = person('charlie', 'charlie'), root = person('root', 'root'), farmer = person('farmer', 'farmer'), ben = person('ben', 'ben'), joe = person('joe', 'joe');
  const everyone = [wilbur, orville, charlie, root, farmer, ben, joe];
  const cows = COWS.map((_, i) => createCow(THREE, scene, kit, i, sound));
  const perch = [PRAIRIE.derrick[0], 4.95, PRAIRIE.derrick[1]], dot = createDot(THREE, scene, kit, { x: perch[0], y: perch[1], z: perch[2], yaw: .6, sound });
  const sparkles = createSparkles(THREE, scene, { count: 80, fog: false }), point = { x: 0, y: 0, z: 0 };
  const sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: 1.4, tint });

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => everyone.every(who => !who.busy) || reducedMotion(), onSettle: calm });
  const lap = createActionClock(LAP.end, { onEnd: calm });
  const story = createStoryTap({ plan: LAP_CINEMATIC, ready: () => clock.settled && !lap.active, playing: () => lap.active, start: () => lap.start(), react: () => flyer.onTap() });
  let time = 0, round = 0, spin = 0, led = 0, walking = 0, flap = 0;

  function calm() {
    for (const who of everyone) resetTravel(who.travel);
    led = clock.settled ? 1 : 0; round = spin = walking = 0;
  }
  function cheers(t, window) {
    orville.travel.cheer = hold(t, window, .8); root.travel.wave = hold(t, [window[0] + .2, window[1]], .8); ben.travel.hop = hold(t, window, .7); joe.travel.hop = hold(t, [window[0] + .3, window[1]], .7); charlie.travel.wave = hold(t, window, .8); farmer.travel.wave = hold(t, [window[0] + .3, window[1]], .8);
  }
  function watch(t, window) { for (const who of [orville, root, ben, joe, charlie]) who.travel.gaze = hold(t, window, 1) * .6; }
  function opening(t) {
    led = smooth(span(t, S.cows)); walking = hold(t, S.cows, .6);
    farmer.travel.point = hold(t, [.3, 3.6], .8);
    spin = smooth(span(t, [3.4, 4.4])) * (1 - smooth(span(t, [12, 13])));
    round = smooth(span(t, S.run));
    watch(t, [5.4, 11.4]); cheers(t, S.cheer);
    if (clock.passed(.3)) sound('moo');
    if (clock.passed(1.6)) sound('hello');
    if (clock.passed(2.6)) sound('moo');
    if (clock.passed(3.4)) sound('engine');
    if (clock.passed(S.run[0])) { sound('rope'); sparkle(start[0], 1.2, start[1], 0xf0e8c0, 10); }
    if (clock.passed(S.run[0] + 1.4)) sound('engine');
    if (clock.passed(7.6)) sound('whoosh');
    if (clock.passed(S.run[1] - .2)) sound('land');
    if (clock.passed(S.cheer[0] + .2)) { sound('cheer'); sparkle(start[0], 3, start[1], 0xfff0a0, 22); }
  }
  function play(n) {
    if (!lap.active) return;
    spin = hold(n, [0, LAP.run[1] + .6], .8); round = smooth(span(n, LAP.run));
    watch(n, [1.4, 7.6]); cheers(n, LAP.cheer);
    if (lap.passed(.2)) sound('engine');
    if (lap.passed(2)) sound('engine');
    if (lap.passed(3.8)) sound('whoosh');
    if (lap.passed(LAP.run[1] - .2)) sound('land');
    if (lap.passed(LAP.cheer[0] + .2)) { sound('cheer'); sparkle(start[0], 3, start[1], 0xfff0a0, 22); }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    time += step;
    if (!clock.settled) opening(t); else play(lap.update(step));
    // Where the Flyer is on its circle: it starts and ends on the truck.
    const a = round * Math.PI * 2, up = smooth(Math.min(1, a / 1.5)) * smooth(Math.min(1, (Math.PI * 2 - a) / 1.5));
    flyer.object.position.set(CIRCLE.x + CIRCLE.r * Math.sin(a), FLYER.onDolly + 3 * up + .1 * up * Math.sin(time * 1.8), CIRCLE.z + CIRCLE.r * Math.cos(a));
    flyer.object.rotation.set(0, Math.PI / 2 + a, -.26 * up);
    flyer.spin = spin; flyer.update(step); wilbur.update(step);
    for (const thing of [orville, charlie, root, farmer, ben, joe, prairie]) thing.update(step);
    cows.forEach(cow => cow.update(step, led, walking));
    // Dot leaves the tower and flies behind the Flyer's wing.
    flap = Math.max(0, Math.min(1, flap + (up > .05 ? 1 : -1) * .8 * step));
    const behind = a - .55, reach = CIRCLE.r + 1.4, ease = smooth(flap); dot.fly = flap > .05 ? 1 : 0;
    dot.object.position.set(perch[0] + (CIRCLE.x + reach * Math.sin(behind) - perch[0]) * ease, perch[1] + (flyer.object.position.y + .9 + .2 * Math.sin(time * 2.2) - perch[1]) * ease, perch[2] + (CIRCLE.z + reach * Math.cos(behind) - perch[2]) * ease);
    dot.object.rotation.y = .6 + (Math.PI / 2 + behind - .6 - (a > Math.PI ? Math.PI * 2 : 0)) * ease; dot.update(step); sparkles.update(step);
  }
  function reset() {
    for (const thing of [clock, lap, story, ...everyone, prairie, flyer, dot, ...cows]) thing.reset();
    sparkles.clear(); time = round = spin = led = walking = flap = 0; calm(); update(0);
  }
  reset();
  for (const who of everyone) mergeColoredParts(THREE, who.object);
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.circle, tapTargets: [
    { ...targetOf(flyer), cinematic: story.cinematic, onTap: story.onTap },
    ...[...everyone, ...cows, dot, ...prairie.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
