import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts, mergeRigidParts } from '../../core/merge-parts.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { createDot } from './dot.js';
import { FLATS, RAIL, createFlats, flatsGround, railSpot } from './flats.js';
import { FLYER, createFlyer } from './flyer.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { createKit, createReaction } from './props.js';

// Scene 7, "Twelve Seconds!": 17 December 1903, 10:35. Orville lies on the Flyer, Wilbur runs
// beside the wing, and John Daniels squeezes the bulb of the camera as it leaves the rail.
// Every other tap on the Flyer: the men carry it back and it flies again.
/** How far along the rail's line the Flyer comes down, and how far Wilbur runs. */
export const LANDING = 8;
const RUN = 5;
const at = (x, z, yaw) => Object.freeze({ x, z, yaw });
const [wx, wz] = railSpot(0, -3.45);
export const FLIGHT_LAYOUT = Object.freeze({
  wilbur: at(wx, wz, RAIL.yaw), daniels: at(3.7, 4.7, -2.65), adam: at(6.1, -2.5, -1.35), will: at(6.6, 1, -1.75), brinkley: at(-7.1, -2.7, 1.45), johnny: at(5.1, 3, -2.2),
});
const L = FLIGHT_LAYOUT;
export const TRIPOD = Object.freeze([3.25, 3.85]);
export const FLIGHT_STEPS = Object.freeze({ engine: 2.6, run: [4.6, 9.8], cheer: [9.6, 12.6], settle: 13.4 });
const S = FLIGHT_STEPS;
export const flightGround = (x, z) => Math.max(flatsGround(x, z), Math.hypot(x - TRIPOD[0], z - TRIPOD[1]) < .6 ? 2 : 0, ...Object.values(L).map(spot => (Math.hypot(x - spot.x, z - spot.z) < .6 ? 2.4 : 0)));
export const FLIGHT_POSE = Object.freeze({ position: Object.freeze([2.1, 3.2, 9.8]), target: Object.freeze([1.3, 1.5, -.3]), lookUpLimit: 55, orbitGround: flightGround });
export const FLIGHT_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-3.6, 2, -5], angle: .35, distance: 8.6, height: .6 }, // the sheet calls the men
    { t: 2.6, look: [-4, 1.3, -3], angle: .15, distance: 7, height: .4 }, // the engine roars
    { t: 5.4, look: [-3, 1.4, -2.6], angle: .05, distance: 8, height: .1 },
    { t: 7.8, look: [.2, 2, -1.2], angle: -.05, distance: 9, height: -.5 }, // it flies!
    { t: 10.4, look: [2.7, 1.2, 0], angle: -.1, distance: 9, height: .5 },
    { t: 12.4, look: [1.8, 1.4, -.1], angle: 0, distance: 9.8, height: .7 },
  ],
});
export const AGAIN = Object.freeze({ back: [.4, 4.2], run: [5, 9], cheer: [8.4, 10.6], end: 11.4 });
export const AGAIN_CINEMATIC = Object.freeze({ duration: 11.6, fromPose: true, absolute: true,
  keys: [{ t: 2.2, look: [.2, 1.3, -.8], angle: .05, distance: 9.6, height: .6 }, { t: 4.8, look: [-3, 1.4, -2.6], angle: .1, distance: 8.4, height: .2 }, { t: 7.4, look: [.2, 2, -1.2], angle: -.08, distance: 9, height: -.4 }, { t: 9.6, look: [2, 1.3, -.2], angle: -.1, distance: 9, height: .4 }] });

export function createFlightScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'first-flight'), ...FLIGHT_POSE, renderScene: scene, intro: FLIGHT_INTRO });
  const kit = createKit(THREE, scene), sound = createStorySound(audio), { mesh, box, round, matte } = kit;
  setupSceneLighting(THREE, scene, { sky: 0x8aa8c8, fog: [55, 130], fogColor: 0xe8dcd4, hemisphere: [0xf4f6ff, 0xb0a084, 2.1], sun: { color: 0xfff0d8, intensity: 2, position: [-6, 8, 8] } });
  const flats = createFlats(THREE, scene, kit, { sound });
  // The launching rail on its cross boards, and the little truck that rides it.
  const rail = addGroup(THREE, scene, 'Launching rail', RAIL.start[0], 0, RAIL.start[1], RAIL.yaw), steel = matte(0x7a808a), timber = matte(0x8a6a4a);
  mesh(box, timber, 0, .09, RAIL.length / 2 + .2, .14, .14, RAIL.length + 2, rail); mesh(box, steel, 0, .175, RAIL.length / 2 + .2, .05, .035, RAIL.length + 2, rail); for (let i = 0; i < 9; i++) mesh(box, timber, 0, .03, -.8 + i * .72, .8, .06, .16, rail);
  const truck = addGroup(THREE, scene, 'Rail truck', 0, 0, 0, RAIL.yaw); mesh(box, timber, 0, .31, 0, 1.6, .06, .3, truck); for (const z of [-.1, .1]) mesh(new THREE.CylinderGeometry(.07, .07, .09, 10).rotateZ(Math.PI / 2), steel, 0, .25, z, 1, 1, 1, truck);
  const flyer = createFlyer(THREE, scene, kit, { sound });
  const place = addGroup(THREE, flyer.object, 'Pilot’s place', -.35, -FLYER.gap / 2 + .03, -1.15), orville = createPerson(THREE, place, kit, 'pilot', { id: 'orville', lying: true, sound });
  const person = who => createPerson(THREE, scene, kit, who, { ...L[who], id: who, sound });
  const wilbur = createPerson(THREE, scene, kit, 'camper', { ...L.wilbur, id: 'wilbur', sound }), daniels = person('daniels'), adam = person('adam'), will = person('will'), brinkley = person('brinkley'), johnny = person('johnny');
  const everyone = [wilbur, orville, daniels, adam, will, brinkley, johnny];
  // The camera on its three legs, set up by Orville and aimed at the end of the rail.
  const tripod = addGroup(THREE, scene, 'Glass-plate camera', TRIPOD[0], 0, TRIPOD[1], L.daniels.yaw), dark = matte(0x2a2628), brass = matte(0xd8a848), mahogany = matte(0x8a4a30);
  for (const [x, z] of [[-.32, -.2], [.32, -.2], [0, .36]]) { const leg = mesh(new THREE.CylinderGeometry(.025, .03, 1.35, 6), timber, x / 2, .63, z / 2, 1, 1, 1, tripod); leg.rotation.set(-z * .75, 0, x * .75); }
  mesh(box, mahogany, 0, 1.38, 0, .42, .38, .44, tripod); mesh(box, dark, 0, 1.38, -.3, .34, .3, .18, tripod); mesh(new THREE.CylinderGeometry(.09, .09, .14, 12).rotateX(Math.PI / 2), brass, 0, 1.38, .28, 1, 1, 1, tripod); mesh(round, dark, 0, 1.38, .36, .06, .06, .02, tripod); const bulb = mesh(round, matte(0xc04a3a), .26, 1.1, -.3, .07, .09, .07, tripod); bulb.name = 'Camera bulb';
  const perch = [FLATS.signal[0], 3.62, FLATS.signal[1]], dot = createDot(THREE, scene, kit, { x: perch[0], y: perch[1], z: perch[2], yaw: .3, sound });
  const sparkles = createSparkles(THREE, scene, { count: 80, fog: false }), point = { x: 0, y: 0, z: 0 };
  const sparkle = (x, y, z, tint, amount = 12) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: 1.2, tint });
  const shutter = createReaction(() => sound('clink'), { duration: 1.6 });

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => everyone.every(who => !who.busy) || reducedMotion(), onSettle: calm });
  const again = createActionClock(AGAIN.end, { onEnd: calm });
  const story = createStoryTap({ plan: AGAIN_CINEMATIC, ready: () => clock.settled && !again.active, playing: () => again.active, start: () => again.start(), react: () => flyer.onTap() });
  let time = 0, along = 0, lift = 0, carried = 0, spin = 0, flap = 0;

  function calm() {
    for (const who of everyone) resetTravel(who.travel);
    along = clock.settled ? LANDING : 0; lift = carried = spin = flap = 0;
  }
  /** Wilbur beside the wing tip, `n` along the line; `going` swings his legs. */
  function follow(n, going) { const [x, z] = railSpot(Math.min(n, RUN), -3.45); Object.assign(wilbur.travel, { weight: 1, x, z, yaw: RAIL.yaw, walk: going }); }
  /** The run along the rail, the flight and the soft landing: `u` 0..1. */
  function fly(u) {
    const k = smooth(u); along = LANDING * k; lift = Math.max(0, Math.min(1, (along - RAIL.length) / (LANDING - RAIL.length)));
  }
  function cheers(t, window) {
    wilbur.travel.cheer = hold(t, window, .8); johnny.travel.hop = hold(t, [window[0] + .2, window[1]], .7); adam.travel.wave = hold(t, window, .8); will.travel.cheer = hold(t, [window[0] + .3, window[1]], .8); brinkley.travel.wave = hold(t, [window[0] + .2, window[1]], .8);
    daniels.travel.wave = hold(t, [window[0] + .5, window[1]], .8);
  }
  function watch(t, window) { for (const who of [adam, will, brinkley, johnny]) who.travel.gaze = hold(t, window, .9) * .5; }
  function opening(t) {
    spin = smooth(span(t, [S.engine, S.engine + .8])) * (1 - smooth(span(t, [S.run[1], S.run[1] + 1])));
    fly(span(t, S.run));
    follow(along, hold(t, [S.run[0] + .1, 8], .5));
    daniels.travel.reach = hold(t, [3.4, 8.8], .9);
    watch(t, [5.4, 9.6]); cheers(t, S.cheer);
    if (clock.passed(.1)) sound('whoosh');
    if (clock.passed(.8)) sound('canvas');
    if (clock.passed(S.engine)) { sound('engine'); sparkle(...railSpot(0).flatMap((v, i) => (i ? [1.2, v] : [v])), 0xd8d4d0, 10); }
    if (clock.passed(4)) sound('engine');
    if (clock.passed(S.run[0])) sound('rope');
    if (clock.passed(S.run[0] + .8)) sound('run');
    if (clock.passed(7.3)) { sound('clink'); shutter.onTap(); sparkle(TRIPOD[0], 1.5, TRIPOD[1], 0xffffff, 14); }
    if (clock.passed(S.run[1] - .1)) sound('land');
    if (clock.passed(S.cheer[0] + .4)) { sound('cheer'); sparkle(...railSpot(LANDING).flatMap((v, i) => (i ? [2.4, v] : [v])), 0xfff0a0, 20); }
  }
  function play(n) {
    if (!again.active) return;
    const home = smooth(span(n, AGAIN.back));
    if (n < AGAIN.run[0]) { along = LANDING * (1 - home); carried = hold(n, AGAIN.back, .5); lift = 0; follow(along, hold(n, AGAIN.back, .6)); }
    else { fly(span(n, AGAIN.run)); follow(along, hold(n, [AGAIN.run[0] + .1, 7.6], .5)); }
    spin = hold(n, [4.4, AGAIN.run[1] + .6], .7);
    daniels.travel.reach = hold(n, [4.6, 8.2], .9); watch(n, [5.6, 8.6]); cheers(n, AGAIN.cheer);
    if (again.passed(.3)) sound('steps');
    if (again.passed(4.4)) sound('engine');
    if (again.passed(AGAIN.run[0] + .8)) sound('run');
    if (again.passed(7)) { sound('clink'); shutter.onTap(); sparkle(TRIPOD[0], 1.5, TRIPOD[1], 0xffffff, 14); }
    if (again.passed(AGAIN.run[1] - .1)) sound('land');
    if (again.passed(AGAIN.cheer[0] + .2)) sound('cheer');
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    time += step;
    if (!clock.settled) opening(t); else play(again.update(step));
    // Where the Flyer is: on its truck, in the air, or resting on its skids.
    const [x, z] = railSpot(along), down = Math.max(0, Math.min(1, (along - RAIL.length) / .6)), air = Math.sin(Math.PI * lift);
    const rest = FLYER.onDolly + (FLYER.onSand - FLYER.onDolly) * smooth(down);
    flyer.object.position.set(x, rest + 1.3 * air + .34 * carried + .05 * spin * Math.sin(time * 17) * (1 - air), z);
    flyer.object.rotation.set(-.09 * Math.sin(Math.PI * 2 * lift), RAIL.yaw, .05 * air * Math.sin(time * 4));
    const [tx, tz] = railSpot(Math.min(along, RAIL.length)); truck.position.set(tx, 0, tz);
    flyer.spin = spin; flyer.update(step); orville.update(step);
    for (const thing of [wilbur, daniels, adam, will, brinkley, johnny, flats]) thing.update(step);
    bulb.scale.setScalar(1 - .45 * shutter.step(step)); bulb.scale.y *= 1.25;
    // Dot leaves the flagpole and flies along beside the Flyer.
    flap += (((along > 1 && along < LANDING - .1) || (clock.settled && !again.active) ? 1 : 0) - flap) * Math.min(1, step * 1.2);
    const [ax, az] = railSpot(along + .4, 2.2), a = time * 1.1; dot.fly = flap > .05 ? 1 : 0;
    dot.object.position.set(perch[0] + (ax + .5 * Math.sin(a) - perch[0]) * flap, perch[1] + (flyer.object.position.y + 1.1 + .15 * Math.sin(time * 2) - perch[1]) * flap, perch[2] + (az + .3 * Math.cos(a) - perch[2]) * flap);
    dot.object.rotation.y = .3 + (RAIL.yaw - .3) * flap; dot.update(step); sparkles.update(step);
  }
  function reset() {
    for (const thing of [clock, again, story, shutter, ...everyone, flats, flyer, dot]) thing.reset();
    sparkles.clear(); time = along = lift = carried = spin = flap = 0; calm(); follow(0, 0); wilbur.travel.walk = 0; update(0);
  }
  reset();
  for (const who of everyone) mergeColoredParts(THREE, who.object);
  mergeRigidParts(THREE, scene);
  const cameraTarget = { id: 'camera', object: tripod, hit: createHitBox(THREE, tripod, { y: 1.2, radius: .7, name: 'Camera hit area' }), onTap: () => { shutter.onTap(); sparkle(TRIPOD[0], 1.5, TRIPOD[1], 0xffffff, 14); } };
  return template.complete({ update, reset, music: MUSIC['first-flight'], tapTargets: [
    { ...targetOf(flyer), cinematic: story.cinematic, onTap: story.onTap },
    ...[...everyone, cameraTarget, dot, ...flats.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
