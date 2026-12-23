import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { HEAVEN, HEAVEN_SPOTS, createHeaven } from './above-clouds.js';
import { createAirport } from './airport.js';
import { createStorySound, music } from './audio.js';
import { childrenView, createChild, createWorker } from './cast.js';
import { metadata } from './metadata.js';
import { PLANE, createPlane, planeGround } from './plane.js';
import { addSky } from './sky.js';

// Scene 4, "The Pilot": sunrise at a little airport. The two children already sit in the
// back. The pilot checks a wheel, climbs in, puts her headset on and lights the dashboard;
// the marshaller swings his wands, the plane rolls, lifts off and comes up through a gap
// in the clouds into the golden light. The plane stays at the origin: the airport slides
// back and sinks, the clouds come down past it. Every tap on the pilot is the next thing
// she can do up there: a turn round the clouds, a dive through three rings, a heart of smoke.
export const PILOT_LAYOUT = Object.freeze({
  // Places inside the plane's cabin: x is the plane's left, z forward (see plane.js).
  eyes: Object.freeze({ eye: Object.freeze([-1.05, 2.12, .28]), look: Object.freeze([1.3, 2, 0]) }), // what the children see
  start: Object.freeze([-4.2, 5.6]), check: Object.freeze([-2.15, 2.5]), seat: PLANE.pilot,
  marshaller: Object.freeze({ x: 9, z: -7.7, yaw: -.75 }),
});
const L = PILOT_LAYOUT;
export const PILOT_STEPS = Object.freeze({ walk: [0, 1.3], check: [1.4, 2.4], salute: [2.7, 3.3], board: [3.7, 4.6], headset: 4.9, engine: [4.9, 6], wands: [5.2, 7.4], roll: [6, 9.4], climb: [8.4, 12.5], gather: [8.8, 10], close: [11.5, 12.5], settle: 13.4 });
const S = PILOT_STEPS;
/** Metres flown up when the plane is above the clouds, and where the clouds lie over the airport. */
export const CLIMB = 34;
export const pilotGround = planeGround;
export const PILOT_POSE = Object.freeze({ position: [5.2, 4.2, 8.6], target: [.1, 1.8, 0], orbitGround: planeGround, lookUpLimit: 50 });
export const PILOT_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 2.6, -4], angle: .35, distance: 15, height: 4 }, // the airport at sunrise
    { t: 1.7, look: [2, 1.2, 1.4], angle: .5, distance: 6.4, height: .9 }, // the wheel is fine
    { t: 3.4, look: [1.8, 1.4, 1.2], angle: .6, distance: 6.2, height: 1 },
    { t: 5, look: [1, 1.9, 0], angle: .85, distance: 5.6, height: 1 }, // headset, buttons
    { t: 7, look: [1.2, 1.7, -.4], angle: .75, distance: 9, height: 1.2 }, // roll!
    { t: 9, look: [.4, 1.7, 0], angle: .45, distance: 9.6, height: .6 }, // up, up, up
    { t: 11.2, look: [.1, 1.8, 0], angle: .3, distance: 10, height: 1.4 }, // through the clouds
    { t: 12.8, look: [.1, 1.8, 0], angle: .5, distance: 10, height: 2.2 },
  ],
});
export const FLIGHTS = Object.freeze({ order: Object.freeze(['turn', 'rings', 'heart']), turn: Object.freeze({ end: 7.4 }), rings: Object.freeze({ end: 7, first: 1.5, apart: 1.1 }), heart: Object.freeze({ end: 7.2, draw: Object.freeze([1.2, 4]), show: Object.freeze([1.2, 6]) }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const FLIGHT_CINEMATICS = Object.freeze({
  turn: view(7.4, { t: 1.4, look: [0, 1.9, 0], angle: .35, distance: 11, height: 2.6 }, { t: 5.8, look: [0, 1.9, 0], angle: .6, distance: 11, height: 2 }),
  rings: view(7, { t: 1.4, look: [1.4, 2, 0], angle: .6, distance: 12, height: 2.4 }, { t: 5.4, look: [.6, 2, 0], angle: .5, distance: 11.6, height: 2 }),
  heart: view(7.2, { t: 1.6, look: [-2, 3.4, -3], angle: .5, distance: 13, height: 1 }, { t: 5.8, look: [-2, 3.4, -3], angle: .5, distance: 13, height: 1 }),
});

const lerp = (a, b, k) => a + (b - a) * k;
const lerpAngle = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

export function createPilotScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'pilot'), ...PILOT_POSE, renderScene: scene, intro: PILOT_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xffd8b0, fog: [40, 100], fogColor: 0xffe0c8, hemisphere: [0xfff0e4, 0xa898a8, 2.2], sun: { color: 0xffd8a0, intensity: 2.2, position: [7, 7, 9] } });
  const sky = addSky(THREE, scene, { top: 0x4a86dc, mid: 0xf8c8b0, horizon: 0xffd89a, sun: { direction: [-.55, .16, -.8], color: 0xfff0b8, size: 7 } });
  const sound = createStorySound(audio), airport = createAirport(THREE, scene, kit), heaven = createHeaven(THREE, scene, kit, { sound }), plane = createPlane(THREE, scene, kit, { sound });
  const hero = createWorker(THREE, plane.cabin, kit, 'pilot', { x: L.seat.x, z: L.seat.z, sound });
  const [girl, boy] = ['girl', 'boy'].map((which, i) => createChild(THREE, plane.cabin, kit, which, { x: PLANE.seats[i].x, z: PLANE.seats[i].z, hat: 'pilot', copies: 'cheer', sound }));
  for (const one of [girl, boy]) one.object.scale.setScalar(1.06); // sitting down they would be too small to tap
  const marshaller = createWorker(THREE, airport.object, kit, 'marshaller', { ...L.marshaller, sound });
  const friends = ['baker', 'grandma'].map((who, i) => createWorker(THREE, heaven.balloon, kit, who, { x: i ? .46 : -.46, z: .05, yaw: .1, sound })), crowd = [girl, boy, marshaller, ...friends];
  // Somebody who was tapped finishes that first: `free` 0..1 lets them join in with the flight.
  const cheering = [girl, boy, ...friends], free = new Map(cheering.map(one => [one, 1]));
  const sparkles = createSparkles(THREE, scene, { count: 40 }), spot = { x: 0, y: 0, z: 0 };
  const sparkle = (x, y, z, tint) => { Object.assign(spot, { x, y, z }); sparkles.emit(spot, { amount: 12, spread: 1.1, tint }); };
  // Three rings of light to fly through, wider than the wings, and the heart of smoke.
  const rings = [0xffd24a, 0xf58ab0, 0x6ac8f0].map(color => { const ring = kit.mesh(new THREE.TorusGeometry(PLANE.span + 1.7, .26, 7, 40).rotateY(Math.PI / 2), new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: .35 }), 0, PLANE.pivot, 0, 1, 1, 1); ring.name = 'Sky ring'; return ring; });
  const SMOKE = 46, smoke = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xff9ab4, emissive: 0x90405a, flatShading: true }), SMOKE), dummy = new THREE.Matrix4(); smoke.name = 'Smoke heart'; smoke.frustumCulled = false; scene.add(smoke);
  const [heartX, heartY, heartZ] = HEAVEN_SPOTS.heart, facing = Math.atan2(-heartX, -heartZ);
  const heartPoint = u => { const a = u * Math.PI * 2, x = 16 * Math.sin(a) ** 3, y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a); return [heartX + Math.cos(facing) * x * .26, heartY + y * .26, heartZ - Math.sin(facing) * x * .26]; };

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !hero.busy || reducedMotion(), onSettle() { for (const one of crowd) resetTravel(one.travel); } });
  const flight = createActionClock(Math.max(...FLIGHTS.order.map(key => FLIGHTS[key].end)), { onEnd: endFlight });
  const ready = () => clock.settled && !flight.active && !hero.busy;
  let next = 0, now = 'turn', heading = 0, time = 0, amount = 0;
  const story = {
    cinematic: () => (ready() ? FLIGHT_CINEMATICS[FLIGHTS.order[next]] : null),
    onTap() { sound(ready() ? 'radio' : 'hello'); if (!ready()) return; now = FLIGHTS.order[next]; next = (next + 1) % FLIGHTS.order.length; flight.start(); },
  };
  function endFlight() { plane.pitch = plane.roll = heaven.turn = heaven.rise = 0; heaven.flow = 3; amount = 0; for (const one of [girl, boy, ...friends]) resetTravel(one.travel); sitDown(); }
  const seated = (one, { x, y, z }) => { one.object.position.y = y; Object.assign(one.travel, { weight: 1, x, z, yaw: 0, sit: 1 }); };
  const sitDown = () => { seated(hero, L.seat); hero.travel.carry = .5; hero.travel.walk = 0; hero.gear.headset.visible = true; [girl, boy].forEach((one, i) => seated(one, PLANE.seats[i])); };

  function opening(t, step) {
    [girl, boy].forEach((one, i) => seated(one, PLANE.seats[i]));
    const T = hero.travel, [sx, sz] = L.start, [cx, cz] = L.check, seat = L.seat;
    // Walk to the wheel, bend down to it, salute, hop in.
    const walked = smooth(span(t, S.walk)), inside = smooth(span(t, S.board));
    const way = Math.atan2(cx - sx, cz - sz), want = t < S.walk[1] - .15 ? way : t < S.check[1] ? Math.PI / 2 : t < S.board[0] - .15 ? -.9 : t < S.board[1] - .4 ? Math.atan2(seat.x - cx, seat.z - cz) : 0;
    heading = t < .05 ? way : turnToward(heading, want, step, 5);
    Object.assign(T, { weight: 1, x: lerp(lerp(sx, cx, walked), seat.x, inside), z: lerp(lerp(sz, cz, walked), seat.z, inside), yaw: heading, walk: hold(t, [S.walk[0], S.walk[1] - .2], .2),
      lean: hold(t, S.check, .45), reach: hold(t, S.check, .45), salute: hold(t, S.salute, .4), sit: smooth(span(t, [S.board[0] + .35, S.board[1]])), carry: .5 * smooth(span(t, [S.headset + .3, S.headset + .9])), wave: 0 });
    hero.object.position.y = seat.y * inside + 1.45 * Math.sin(Math.PI * inside);
    hero.gear.headset.visible = t > S.headset;
    if (clock.passed(S.check[0] + .4)) sound('tock');
    if (clock.passed(S.salute[0])) sound('hello');
    if (clock.passed(S.board[0])) sound('hop');
    if (clock.passed(S.headset)) sound('radio');
    if (clock.passed(S.headset + .5)) sound('ding');
    if (clock.passed(S.engine[0] + .2)) sound('prop');
    if (clock.passed(S.roll[0])) sound('takeoff');
    if (clock.passed(S.climb[0] + .3) || clock.passed(S.settle - .9)) sound('cheer');
    if (clock.passed(S.close[0] - .9)) sound('whoosh');
    marshaller.travel.cheer = .85 * hold(t, S.wands, .6); marshaller.travel.wave = hold(t, [S.wands[1] + .5, S.roll[1]], .5);
    // The airport slides back and sinks; the clouds gather over it and come down past the plane.
    const roll = Math.max(0, t - S.roll[0]), up = CLIMB * smooth(span(t, S.climb));
    airport.object.position.set(-Math.min(75, 2.4 * roll ** 2), -up, 0); airport.object.visible = up < CLIMB - 2;
    heaven.near = smooth(span(t, S.gather)); heaven.rise = CLIMB - up; heaven.closed = smooth(span(t, S.close)); heaven.flow = 3 * heaven.closed;
    plane.lamps = smooth(span(t, [S.headset, S.headset + .5])); plane.power = smooth(span(t, S.engine));
    plane.pitch = .2 * hold(t, [S.climb[0] - .3, S.climb[1] - 1], 1); plane.roll = .05 * Math.sin(t * 2.2) * hold(t, [S.climb[0], S.climb[1] - .4], .8);
    girl.travel.cheer = hold(t, [S.climb[0], S.climb[0] + 1.6], .7); boy.travel.cheer = hold(t, [S.climb[0] + .3, S.climb[0] + 2], .7);
    girl.travel.wave = hold(t, [S.salute[0] - .2, S.board[1]], .7); const wave = hold(t, [S.climb[1] - .3, S.settle - .8], .7); friends[0].travel.wave = friends[1].travel.wave = wave;
  }

  /** What she can do above the clouds, `n` seconds in. */
  function fly(n) {
    if (n >= FLIGHTS[now].end) { flight.stop(); return; }
    const glad = (from, to) => { girl.travel.cheer = boy.travel.cheer = hold(n, [from, to], .7); };
    if (now === 'turn') { // all the way round, leaning into the turn
      heaven.turn = -Math.PI * 2 * smooth(span(n, [.4, 6.8])); plane.roll = -.34 * hold(n, [.5, 5.7], 1); plane.pitch = .05 * hold(n, [.5, 5.7], 1); glad(1.4, 5); heaven.flow = 3;
      for (const one of friends) one.travel.wave = hold(n, [4.6, 6.2], .7);
      if (flight.passed(.4) || flight.passed(3.4)) sound('whoosh');
    } else if (now === 'rings') { // down through the first, up through the last
      amount = hold(n, [.3, 5.4], .8); heaven.flow = 3 + 7 * amount; glad(1.5, 5);
      const { first, apart } = FLIGHTS.rings, dive = Math.sin((n - .6) * 1.25) * hold(n, [.6, 5.1], .9); plane.pitch = -.15 * dive; heaven.rise = 1.3 * dive;
      for (let i = 0; i < 3; i++) if (flight.passed(first + .9 + i * apart)) { sound('chime'); sparkle(1.5, 3.6, .8, [0xffd24a, 0xff9ac0, 0x8ad8ff][i]); }
      if (flight.passed(.5)) sound('whoosh');
    } else { // she waves and the heart draws itself in the sky
      hero.travel.wave = hold(n, [1, 4.4], .7); hero.travel.carry = .5 * (1 - hero.travel.wave); glad(4, 5.8); plane.roll = .1 * hold(n, [1, 4.6], .9) * Math.sin((n - 1) * 1.6);
      for (const one of friends) one.travel.clap = hold(n, [4, 5.8], .7);
      if (flight.passed(FLIGHTS.heart.draw[0])) sound('burner');
      if (flight.passed(FLIGHTS.heart.draw[1])) { sound('rainbow'); sparkle(heartX * .8, heartY + 1, heartZ * .8, 0xffc0d4); }
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step); time += step;
    let n = -1;
    if (!clock.settled) opening(t, step);
    else {
      airport.object.visible = false; Object.assign(heaven, { near: 1, closed: 1 }); if (!flight.active) heaven.rise = 0;
      sitDown(); plane.power = plane.lamps = 1; hero.travel.wave = 0;
      n = flight.update(step);
      for (const one of cheering) free.set(one, Math.max(0, Math.min(1, free.get(one) + (one.busy ? -2.5 : 2.5) * step)));
      if (flight.active) { fly(n); for (const one of cheering) for (const pose of ['cheer', 'wave', 'clap']) one.travel[pose] *= smooth(free.get(one)); }
      if (!flight.active) { n = -1; plane.roll = .025 * Math.sin(time * .9) * smooth((time - calm) / 1.5); plane.pitch = .015 * Math.sin(time * .7) * smooth((time - calm) / 1.5); } else calm = time;
    }
    rings.forEach((ring, i) => { const at = n >= 0 && now === 'rings' ? (n - FLIGHTS.rings.first - .9 - i * FLIGHTS.rings.apart) : 9, size = 1 - smooth((Math.abs(at) - .9) / .8); ring.visible = size > .02; ring.position.x = -17 * at; ring.scale.setScalar(Math.max(.01, size)); });
    const drawn = n >= 0 && now === 'heart' ? smooth(span(n, FLIGHTS.heart.draw)) * SMOKE : 0, fade = hold(n, FLIGHTS.heart.show, .9); smoke.visible = drawn > 0;
    if (smoke.visible) { for (let i = 0; i < SMOKE; i++) { const [x, y, z] = heartPoint(i / SMOKE), size = Math.max(.001, .5 * Math.max(0, Math.min(1, drawn - i)) * fade); smoke.setMatrixAt(i, dummy.makeScale(size, size, size).setPosition(x, y, z)); } smoke.instanceMatrix.needsUpdate = true; }
    for (const thing of [plane, airport, heaven, hero, ...crowd, sky, sparkles]) thing.update(step);
  }
  let calm = 0;
  function reset() {
    for (const thing of [clock, flight, plane, airport, heaven, hero, ...crowd, sky]) thing.reset();
    for (const one of friends) one.object.position.y = .1;
    hero.aim = [-.9, 0, -.5, 0]; sparkles.clear(); next = 0; now = 'turn'; heading = time = calm = amount = 0; for (const one of cheering) free.set(one, 1);
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return { humanView: childrenView([girl, boy], L.eyes), ...template.complete({ update, reset, music, tapTargets: [
    { ...targetOf(hero), cinematic: story.cinematic, onTap: story.onTap },
    ...[girl, boy, marshaller, ...friends, plane.propeller, ...heaven.targets].map(targetOf),
  ].map(toTapTarget) }) };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
