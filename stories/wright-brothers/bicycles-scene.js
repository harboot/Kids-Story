import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts, mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { BIKE, createBicycle } from './bicycle.js';
import { createDot } from './dot.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { createKit } from './props.js';
import { STREET, createStreet, streetGround } from './street.js';

// Scene 3, "The Bicycle Shop": a morning in Dayton, about 1896. The postman pushes in a bicycle
// with a flat tyre; Orville pumps, Wilbur turns the wrench, and Orville tries it out round
// the corner. Every other tap on Orville sends him riding again.
const at = (x, z, yaw) => Object.freeze({ x, z, yaw });
export const BICYCLES_LAYOUT = Object.freeze({
  bike: at(0, 1.6, Math.PI / 2), wilbur: at(-.78, .72, .25), orville: at(.8, .7, -.05), postman: at(2.55, .3, -1), katharine: at(-2.75, .75, .5),
  girl: at(-4, 1.75, .9), newsboy: at(4, 2.85, -.9),
});
const L = BICYCLES_LAYOUT;
export const BICYCLES_STEPS = Object.freeze({ push: [.8, 3.8], step: [4, 4.9], work: [4.4, 7.2], mount: [7.3, 8], ride: [7.9, 12.4], down: [12.3, 13], settle: 13.8 });
const S = BICYCLES_STEPS;
/** The ride: out along the front, up the side street and back past the shop to where the bicycle stood. */
export const RIDE = Object.freeze([[0, 0, 1.6], [1.6, 0, 1.95], [3.5, 0, 1.6], [4.7, 0, -.6], [4.6, 0, -3.8], [3.7, 0, -4.8], [3, 0, -3.6], [2.4, 0, -1.1], [1.1, 0, -.25], [-1.1, 0, -.2], [-1.85, 0, .7], [-1.35, 0, 1.5]].map(Object.freeze));
export const bicyclesGround = (x, z) => Math.max(streetGround(x, z), ...['bike', 'wilbur', 'orville', 'postman', 'katharine', 'girl', 'newsboy'].map(id => (Math.hypot(x - L[id].x, z - L[id].z) < .6 ? { bike: 1.4, girl: 1.7, newsboy: 1.8 }[id] ?? 2.3 : 0)));
export const BICYCLES_POSE = Object.freeze({ position: Object.freeze([.9, 3, 6.7]), target: Object.freeze([.1, 1.4, .8]), lookUpLimit: 55, orbitGround: bicyclesGround, turnRange: Object.freeze([-.85, 1]) });
export const BICYCLES_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-1.6, 3.4, -.9], angle: .22, distance: 7.2, height: .2 }, // the shop and its sign
    { t: 3, look: [.8, 1.3, 1.2], angle: .06, distance: 5.2, height: 1.2 }, // a flat tyre
    { t: 5.8, look: [.1, 1.1, 1.1], angle: -.16, distance: 4.3, height: 1 }, // pump, turn, pump
    { t: 8.4, look: [1.2, 1.4, .8], angle: -.1, distance: 5.8, height: 1.4 }, // ring, ring!
    { t: 10.4, look: [2.2, 1.3, -1.2], angle: -.06, distance: 7.6, height: 1.9 },
    { t: 12.6, look: [.3, 1.4, .9], angle: .08, distance: 5.8, height: 1.5 },
  ],
});
export const RIDE_STORY = Object.freeze({ mount: [.3, 1], ride: [.9, 5.6], down: [5.5, 6.3], end: 7.1 });
export const RIDE_CINEMATIC = Object.freeze({ duration: 7.3, fromPose: true, absolute: true,
  keys: [{ t: 1.5, look: [1.1, 1.4, .8], angle: -.12, distance: 5.8, height: 1.5 }, { t: 3.6, look: [2.2, 1.3, -1.2], angle: -.06, distance: 7.6, height: 1.9 }, { t: 5.6, look: [.2, 1.4, .9], angle: .1, distance: 5.8, height: 1.5 }] });

export function createBicyclesScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'bicycles'), ...BICYCLES_POSE, renderScene: scene, intro: BICYCLES_INTRO });
  const kit = createKit(THREE, scene), sound = createStorySound(audio);
  setupSceneLighting(THREE, scene, { sky: 0xb8dcee, fog: [45, 110], fogColor: 0xf0e0cc, hemisphere: [0xfff6e6, 0x9a8468, 2.2], sun: { color: 0xffe6bc, intensity: 2.1, position: [7, 9, 10] } });
  const street = createStreet(THREE, scene, kit, { sound });
  const person = (who, look, options) => createPerson(THREE, scene, kit, look, { ...L[who], id: who, sound, ...options });
  const orville = person('orville', 'mechanic'), wilbur = person('wilbur', 'builder'), postman = person('postman', 'postman'), katharine = person('katharine', 'student'), girl = person('girl', 'girl'), newsboy = person('newsboy', 'newsboy');
  const strollers = [['lady', 'lady', [[-16, -8.2], [16, -8.2], [16, -8.9], [-16, -8.9]], 1], ['gentleman', 'gentleman', [[14, -15.6], [-14, -15.6], [-14, -16.1], [14, -16.1]], 1.1]].map(([id, look, points, speed]) => {
    const path = createPathMover(points.map(([x, z]) => [x, 0, z]), { closed: true, smoothing: .3 }), start = path.at(17);
    const who = createPerson(THREE, scene, kit, look, { x: start.position[0], z: start.position[2], yaw: start.yaw, id, sound }); let along = 17, going = 1, yaw = start.yaw;
    return { who, step(dt) { going = Math.max(0, Math.min(1, going + (who.busy ? -1.6 : .8) * dt)); along += speed * going * dt; const way = path.at(along); yaw = turnToward(yaw, going > .5 ? way.yaw : 0, dt, 2.6); Object.assign(who.travel, { weight: 1, x: way.position[0], z: way.position[2], yaw, walk: going }); }, reset() { along = 17; going = 1; yaw = start.yaw; } };
  });
  const people = [orville, wilbur, postman, katharine, girl, newsboy], everyone = [...people, ...strollers.map(one => one.who)];
  hands(THREE, scene, kit, { wilbur, newsboy, katharine });
  const pump = createPump(THREE, scene, kit), bike = createBicycle(THREE, scene, kit, { id: 'mended-bicycle', name: 'Postman’s bicycle', ...L.bike, color: 0xb8403a, sound });
  const tricycle = createTricycle(THREE, scene, kit), dot = createDot(THREE, scene, kit, { x: STREET.perch[0], y: STREET.perch[1], z: STREET.perch[2], yaw: .1, sound });
  const sparkles = createSparkles(THREE, scene, { count: 60 }), point = { x: 0, y: 0, z: 0 };
  const sparkle = (x, y, z, tint, amount = 12) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: 1, tint });
  const pushed = createPathMover([[-5.6, 0, 3.5], [-3, 0, 3.3], [-1.4, 0, 1.9], [0, 0, 1.6]]), aside = createPathMover([[0, 0, 2.22], [1.5, 0, 2.3], [2.4, 0, 1.3], [L.postman.x, 0, L.postman.z]]), loop = createPathMover(RIDE.map(spot => [...spot]), { closed: true, smoothing: .55 });

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => people.every(who => !who.busy) || reducedMotion(), onSettle: calm });
  const outing = createActionClock(RIDE_STORY.end, { onEnd: calm });
  const story = createStoryTap({ plan: RIDE_CINEMATIC, ready: () => clock.settled && !outing.active && !orville.busy, playing: () => outing.active, start: () => outing.start(), react: () => orville.onTap() });
  let bikeYaw = L.bike.yaw, postYaw = 0, last = 0, soar = 0, time = 0;
  const lineUp = [0, 0, 0];

  function calm() {
    for (const who of people) resetTravel(who.travel);
    newsboy.travel.carry = 1; soar = 0;
    if (clock.settled) { bike.flat = 0; bikeYaw = L.bike.yaw; bike.object.position.set(L.bike.x, 0, L.bike.z); bike.object.rotation.y = bikeYaw; }
  }
  /** Orville rides once round: `n` seconds, with the windows of `W`. */
  function ride(n, W, dt) {
    const u = Math.max(0, Math.min(1, span(n, W.ride))), eased = u - Math.sin(u * Math.PI * 2) / (Math.PI * 2) * .55, metres = loop.length * eased, on = smooth(span(n, W.mount)) * (1 - smooth(span(n, W.down)));
    const way = loop.at(metres), moving = u > 0 && u < 1;
    if (moving) { bike.roll(Math.max(0, metres - last)); lineUp[0] = way.position[0]; lineUp[2] = way.position[2]; bikeYaw = turnToward(bikeYaw, way.yaw, dt, 3); } else { lineUp[0] = L.bike.x; lineUp[2] = L.bike.z; if (n > W.mount[0]) bikeYaw = turnToward(bikeYaw, L.bike.yaw, dt, 3); }
    last = moving ? metres : u >= 1 ? loop.length : 0;
    bike.object.position.set(lineUp[0], 0, lineUp[2]); bike.object.rotation.y = bikeYaw;
    Object.assign(orville.travel, { weight: on, x: lineUp[0], z: lineUp[2], yaw: bikeYaw, ride: on, pedal: bike.phase });
    soar = hold(n, [W.ride[0] + .3, W.ride[1] - .6], .9);
    postman.travel.clap = hold(n, [W.ride[0] + .6, W.ride[1] - .5], .7); katharine.travel.wave = hold(n, [W.ride[0] + 1, W.ride[1]], .8); girl.travel.hop = hold(n, [W.ride[0] + 1.6, W.ride[1] + .3], .7); wilbur.travel.gaze = 0; wilbur.travel.wave = hold(n, [W.ride[1] - 1.8, W.ride[1] + .2], .7);
  }

  /** The postman pushes his bicycle in, walking beside it, then steps out of the way. */
  function arrive(t, dt) {
    const way = pushed.progress(smooth(span(t, S.push))), [x, , z] = way.position, first = t < .05, side = .62;
    if (!first) bike.roll(Math.hypot(x - lineUp[0], z - lineUp[2]));
    lineUp[0] = x; lineUp[2] = z;
    bikeYaw = first ? way.yaw : turnToward(bikeYaw, t < S.push[1] - .3 ? way.yaw : L.bike.yaw, dt, 2.6);
    bike.object.position.set(x, 0, z); bike.object.rotation.y = bikeYaw;
    const step = aside.progress(smooth(span(t, S.step))), beside = 1 - smooth(span(t, [S.push[1], S.step[0] + .3])), leaving = t >= S.step[0];
    postYaw = first ? bikeYaw : turnToward(postYaw, !leaving ? bikeYaw : t < S.step[1] - .3 ? step.yaw : L.postman.yaw, dt, 3.4);
    Object.assign(postman.travel, {
      weight: 1, yaw: postYaw, carry: .6 * hold(t, [-1, S.push[1]], .4), walk: Math.max(hold(t, [S.push[0], S.push[1] - .3], .3), hold(t, [S.step[0], S.step[1] - .2], .25)),
      x: step.position[0] + (x - side * Math.cos(bikeYaw) - step.position[0]) * beside, z: step.position[2] + (z + side * Math.sin(bikeYaw) - step.position[2]) * beside,
    });
  }

  function opening(t, dt) {
    bike.flat = 1 - smooth(span(t, [S.work[0] + .4, S.work[1] - .4]));
    if (t < S.mount[0]) arrive(t, dt); else ride(t, S, dt);
    orville.travel.pump = hold(t, S.work, .5); wilbur.travel.work = hold(t, S.work, .5); orville.travel.wave = hold(t, [1.6, 3.2], .7); wilbur.travel.think = hold(t, [2.6, 4], .6);
    if (clock.passed(.1)) sound('street');
    if (clock.passed(1)) sound('steps');
    if (clock.passed(3.9)) sound('sigh');
    for (const n of [4.7, 5.6, 6.5]) if (clock.passed(n)) sound('pump');
    if (clock.passed(5.1)) sound('clink');
    if (clock.passed(7.1)) { sound('up'); sparkle(L.bike.x + BIKE.base, .7, L.bike.z, 0xfff0a0, 12); }
    if (clock.passed(S.ride[0] + .3) || clock.passed(S.ride[1] - .8)) sound('ring');
    if (clock.passed(S.ride[0] + 2)) sound('giggle');
    if (clock.passed(S.down[0] + .4)) { sound('cheer'); sparkle(0, 1.6, 1.4, 0xffe08a, 12); }
  }
  function play(n, dt) {
    if (!outing.active) return;
    ride(n, RIDE_STORY, dt);
    if (outing.passed(RIDE_STORY.ride[0] + .2) || outing.passed(3.4) || outing.passed(5.2)) sound('ring');
    if (outing.passed(2.4)) sound('giggle');
    if (outing.passed(6)) { sound('cheer'); sparkle(0, 1.6, 1.4, 0xffe08a, 12); }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    time += step;
    if (!clock.settled) opening(t, step); else play(outing.update(step), step);
    // Dot flies along over the rider.
    const k = smooth(soar), [px, py, pz] = STREET.perch, { x, z } = bike.object.position; dot.fly = soar;
    dot.object.position.set(px + (x + .5 * Math.sin(time * 1.7) - px) * k, py + (2.95 + .15 * Math.sin(time * 2.3) - py) * k, pz + (z + .4 * Math.cos(time * 1.7) - pz) * k); dot.object.rotation.y = .1 * (1 - k) + Math.sin(bikeYaw) * k;
    for (const one of strollers) one.step(step);
    for (const thing of [...everyone, street, bike, dot, sparkles]) thing.update(step);
    pump.hold(orville); tricycle.update(step, girl.travel.hop);
  }
  function reset() {
    for (const thing of [clock, outing, story, ...everyone, ...strollers, street, bike, dot, tricycle]) thing.reset();
    sparkles.clear(); postYaw = last = soar = time = 0; bikeYaw = L.bike.yaw; lineUp[0] = lineUp[2] = 0; calm(); update(0);
  }
  reset();
  for (const who of everyone) mergeColoredParts(THREE, who.object);
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.bicycles, tapTargets: [
    { ...targetOf(orville), cinematic: story.cinematic, onTap: story.onTap },
    ...[...everyone.slice(1), bike, dot, ...street.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });

/** What they hold: Wilbur's wrench, the newsboy's papers and Katharine's school books. */
function hands(THREE, scene, kit, { wilbur, newsboy, katharine }) {
  const { mesh, box, matte } = kit, steel = matte(0xc8ccd4), white = matte(0xfaf4e4), ink = matte(0x5a5a64);
  const wrench = addGroup(THREE, wilbur.joint('rightWrist'), 'Wrench', 0, -.12, .05); mesh(box, steel, 0, 0, .12, .04, .03, .36, wrench); mesh(new THREE.TorusGeometry(.055, .022, 5, 10, 4.6).rotateX(Math.PI / 2), steel, 0, 0, .33, 1, 1, 1, wrench);
  const papers = addGroup(THREE, newsboy.body, 'Newspapers', 0, newsboy.height * .56, .42); for (let i = 0; i < 4; i++) mesh(box, white, 0, i * .035, 0, .5, .03, .36, papers); for (let i = 0; i < 4; i++) mesh(box, ink, 0, .122, -.1 + i * .06, .36 - .1 * (i % 2), .006, .018, papers);
  const books = addGroup(THREE, katharine.joint('rightWrist'), 'School books', 0, -.16, .02); for (const [x, tint] of [[-.05, 0x3f6a9a], [.03, 0xb8443a]]) mesh(box, matte(tint), x, -.08, 0, .07, .34, .26, books); mesh(box, matte(0x5a3a24), -.01, -.08, 0, .16, .03, .27, books);
}

/** The tyre pump: a brass barrel on a foot; its handle follows Orville's hands while he pumps. */
function createPump(THREE, scene, kit) {
  const { mesh, box, matte } = kit, [x, z] = STREET.pump, object = addGroup(THREE, scene, 'Tyre pump', x, 0, z), brass = matte(0xe0b044), dark = matte(0x4a3428);
  mesh(box, dark, 0, .03, 0, .4, .05, .16, object); mesh(new THREE.CylinderGeometry(.05, .05, .62, 10), brass, 0, .36, 0, 1, 1, 1, object);
  const curve = new THREE.CatmullRomCurve3([[0, .1, .05], [-.05, .05, .3], [-.25, .2, .42]].map(p => new THREE.Vector3(...p))); mesh(new THREE.TubeGeometry(curve, 12, .018, 5), dark, 0, 0, 0, 1, 1, 1, object);
  const handle = addGroup(THREE, object, 'Pump handle', 0, .78, 0); mesh(new THREE.CylinderGeometry(.016, .016, .6, 6), matte(0xc8ccd4), 0, -.3, 0, 1, 1, 1, handle); mesh(new THREE.CylinderGeometry(.03, .03, .42, 8).rotateZ(Math.PI / 2), dark, 0, 0, 0, 1, 1, 1, handle);
  return { hold(who) { const k = who.travel.pump; handle.position.y = .78 + k * (.2 + .16 * Math.sin(who.pumping)); } };
}

/** The girl's little tricycle, wobbling when she jumps for joy. */
function createTricycle(THREE, scene, kit) {
  const { mesh, box, round, matte } = kit, object = addGroup(THREE, scene, 'Tricycle', -4.85, 0, 2.55, .9), red = matte(0xc8483e), dark = matte(0x3a3a44), wood = matte(0xa8743e);
  const wheel = (x, z, r) => { mesh(new THREE.TorusGeometry(r, .03, 6, 18).rotateY(Math.PI / 2), dark, x, r + .03, z, 1, 1, 1, object); for (let i = 0; i < 3; i++) mesh(box, wood, x, r + .03, z, .02, r * 2, .025, object).rotation.x = i * Math.PI / 3; };
  wheel(0, .42, .3); wheel(-.28, -.32, .2); wheel(.28, -.32, .2); mesh(box, red, 0, .5, .02, .06, .06, .85, object).rotation.x = -.25; mesh(box, dark, 0, .23, -.32, .6, .04, .04, object); mesh(box, red, 0, .62, .42, .04, .55, .04, object); mesh(box, dark, 0, .9, .4, .5, .04, .04, object); mesh(round, wood, 0, .5, -.25, .16, .06, .18, object);
  let time = 0;
  return { update(dt, joy) { time += dt; object.rotation.z = .08 * joy * Math.sin(time * 6); }, reset() { time = 0; object.rotation.z = 0; } };
}
