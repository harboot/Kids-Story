import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createAirShow, showGround } from './air-show.js';
import { FIELD_PLACES, createAirfieldFriends, friendsGround } from './airfield-friends.js';
import { createAirfield, createSky, fieldGround } from './airfield.js';
import { createStorySound } from './audio.js';
import { neilPose } from './camera.js';
import { createCrowd, crowdGround } from './crowd.js';
import { STRIP, besideKeys, flightAt } from './flight.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { TAU } from './props.js';
import { GOOSE, createTinGoose } from './tin-goose.js';
import { AIRFIELD_FOLK } from './visitors.js';

// Scene 1, "The Tin Goose" (Warren, Ohio, 1936): Neil and Dad take a ride in a big metal plane.
// It climbs, turns over the fields and lands: Neil waves at the window, Dad hides his eyes. Then
// Neil runs out to us and Dad follows on trembling legs. Every tap on Neil is the next moment:
// playing airplane, greeting the Moon, asking Dad for one more ride.
export const FLIGHT_LAYOUT = Object.freeze({
  neil: Object.freeze({ x: 0, z: 0, yaw: .1 }), dad: Object.freeze({ x: -2.6, z: -1.1, yaw: .3 }),
  // The plane's door is on its right-hand side, toward us.
  door: Object.freeze([STRIP.x + GOOSE.door[1], STRIP.z - GOOSE.door[0] + .5]),
});
const L = FLIGHT_LAYOUT;
export const FLIGHT_STEPS = Object.freeze({ fly: [.2, 9.6], neil: [9.7, 12.3], dad: [10.1, 13.2], cheer: [12.3, 13.5], settle: 13.9 });
const S = FLIGHT_STEPS;
const folkGround = crowdGround(AIRFIELD_FOLK);
/** The standing plane: its body, its wings and its tail (`along` from the middle to the nose). */
const gooseGround = (along, aside) => ((aside < 1.2 && along > GOOSE.tail - .3 && along < GOOSE.nose + .3) || (aside < GOOSE.span + .3 && along > -.8 && along < 1.8) || (aside < 2 && along < -3.8 && along > GOOSE.tail - .3) ? GOOSE.height : 0);
/** What the camera must clear at (x, z) while the plane is away: the camera of the opening flies beside it. */
export const openGround = (x, z) => Math.max(friendsGround(x, z), showGround(x, z), fieldGround(x, z), folkGround(x, z),
  Math.hypot(x - L.dad.x, z - L.dad.z) < .9 ? 2.2 : 0);
/** The same with the plane standing on the strip. */
export const airfieldGround = (x, z) => Math.max(openGround(x, z), gooseGround(x - STRIP.x, Math.abs(z - STRIP.z)));
export const FLIGHT_POSE = neilPose([0, 0, 0], { orbitGround: airfieldGround });
export const FLIGHT_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    ...besideKeys(S.fly, 0, 9.3, { along: -.8 }), // beside the windows, all the way round
    { t: 10.6, look: [-1.8, 1.5, -8.5], angle: .25, distance: 6.6, height: 1.9 }, // out of the door
    { t: 11.6, look: [-.8, 1.3, -3.6], angle: .22, distance: 6.2, height: 1.4 },
    { t: 12.7, look: [0, 1.3, 0], angle: .12, distance: 4.9, height: 1 }, // again, again!
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['plane', 'moon', 'again']),
  plane: Object.freeze({ end: 8, out: [.2, 1.2], round: [.5, 5.9], home: [5, 6.1], fly: [.1, 6.1], cheer: [6.5, 7.4] }),
  moon: Object.freeze({ end: 8, turn: [0, 6], wave: [.8, 3.4], wink: [2.4, 5.6], cheer: [4, 5.4] }),
  again: Object.freeze({ end: 9, turn: [0, 6.6], point: [.5, 2.3], no: [1.6, 3.4], cover: [2.4, 4.2], hug: [3.4, 5.2], nod: [5, 6.5], engine: [5.4, 7.6], cheer: [6.6, 8.2] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  plane: view(8.2, { t: 1.4, look: [0, 1.2, 0], angle: .3, distance: 6.4, height: 2.6 }, { t: 5.4, look: [0, 1.2, 0], angle: -.35, distance: 6.4, height: 2.2 }),
  moon: view(8.2, { t: 1.8, look: [.8, 2.3, -3.4], angle: -.24, distance: 8.6, height: -.2 }, { t: 5.4, look: [1, 2.5, -4], angle: -.24, distance: 8.8, height: -.3 }),
  again: view(9.2, { t: 1.6, look: [-1.3, 1.5, -.5], angle: .2, distance: 5.8, height: 1 }, { t: 5, look: [-1.3, 1.5, -.5], angle: -.05, distance: 5.4, height: .9 }, { t: 7.2, look: [-.9, 1.5, -.4], angle: .12, distance: 5.8, height: 1 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
const toDad = Math.atan2(L.dad.x, L.dad.z), toMoon = Math.atan2(...FIELD_PLACES.moon);

export function createFirstFlightScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'first-flight'), ...FLIGHT_POSE, renderScene: scene, intro: FLIGHT_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xcdeafa, fog: [60, 150], hemisphere: [0xf8fcff, 0x8a9a62, 2.1], sun: { color: 0xffeec4, intensity: 2.1, position: [-7, 11, 8] } });
  const sound = createStorySound(audio), sky = createSky(THREE, scene);
  createAirfield(THREE, scene, kit, { keep: [...Object.values(FIELD_PLACES).map(([x, z]) => [x, z, 1.6]), [0, 0, 2.4], [L.dad.x, L.dad.z, 1], ...AIRFIELD_FOLK.flatMap(entry => (entry.path ?? [entry.at]).map(([x, z]) => [x, z, 1]))] });
  const friends = createAirfieldFriends(THREE, scene, kit, { sound }), goose = createTinGoose(THREE, scene, kit, { x: STRIP.x, z: STRIP.z, yaw: Math.PI / 2 });
  const neil = createPerson(THREE, scene, kit, 'neil', { ...L.neil, sound }), dad = createPerson(THREE, scene, kit, 'dad', { ...L.dad, sound, cue: 'wobble' });
  const crowd = createCrowd(THREE, scene, kit, AIRFIELD_FOLK, { sound }), show = createAirShow(THREE, scene, kit, { sound }), sparkles = createSparkles(THREE, scene, { count: 60 });
  const [dx, dz] = L.door, run = createPathMover([[dx, 0, dz], [-2, 0, -6], [-.6, 0, -2.4], [0, 0, 0]]), totter = createPathMover([[dx, 0, dz], [-3.4, 0, -7], [-2.7, 0, -3.6], [L.dad.x, 0, L.dad.z]]);

  const clock = createStoryClock({ settle: S.settle, reducedMotion, onSettle: calm });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => clock.settled && !trick.active;
  let next = 0, now = TRICKS.order[0], heading = 0, following = 0, ride = 0;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; heading = L.neil.yaw; trick.start(); },
  };
  // The plane itself: a tap starts its engines.
  const plane = { id: 'plane', object: goose.object, hit: goose.hit, onTap() { sound('engine'); if (clock.settled) ride = 2.6; } };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint });
  /** The plane at the part u (0..1) of its round trip. */
  function place(u) { const at = flightAt(u); goose.object.position.set(at.x, at.y, at.z); goose.object.rotation.set(-at.pitch, at.yaw, -at.lean); }
  function calm() {
    place(1); goose.aboard = false; for (const person of [neil, dad]) { resetTravel(person.travel); person.bank = 0; person.object.visible = true; person.update(0); }
    Object.assign(friends.state, { moon: 0, biplane: 0 });
  }

  function opening(t, dt) {
    place(part(t, S.fly));
    goose.aboard = t < S.neil[0]; goose.power = Math.min(1, .4 + part(t, [0, 1])) * (1 - smooth(part(t, [S.fly[1] - .4, S.fly[1] + 1.4])));
    neil.object.visible = !goose.aboard; dad.object.visible = t >= S.dad[0];
    const way = run.progress(smooth(part(t, S.neil))), slow = totter.progress(smooth(part(t, S.dad))), walking = hold(t, [S.dad[0], S.dad[1] - .2], .4);
    heading = t < S.neil[0] ? way.yaw : turnToward(heading, t < S.neil[1] - .3 ? way.yaw : L.neil.yaw, dt);
    following = t < S.dad[0] ? slow.yaw : turnToward(following, t < S.dad[1] - .3 ? slow.yaw : L.dad.yaw, dt);
    Object.assign(neil.travel, { weight: 1, x: way.position[0], z: way.position[2], yaw: heading, walk: hold(t, [S.neil[0], S.neil[1] - .2], .3), cheer: hold(t, S.cheer, .6) });
    Object.assign(dad.travel, { weight: 1, x: slow.position[0], z: slow.position[2], yaw: following, walk: walking * .8, shake: hold(t, [S.dad[0], S.settle], .5) });
    if (clock.passed(.1)) sound('takeoff');
    if (clock.passed(7.4)) sound('landing');
    if (clock.passed(S.neil[0])) sound('steps');
    if (clock.passed(S.dad[0] + 1)) sound('wobble');
    if (clock.passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2.4, 0, 0xffd23a); }
  }

  function work(n, dt) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], cheer = hold(n, I.cheer, .6), travel = neil.travel;
    Object.assign(travel, { weight: 1, x: 0, z: 0, cheer });
    if (now === 'plane') { // arms wide: the smallest plane on the field takes off
      const wide = smooth(part(n, I.out)) * (1 - smooth(part(n, I.home))), a = L.neil.yaw + 2 * TAU * smooth(part(n, I.round)), r = 1.5 * wide;
      const flying = hold(n, I.fly, .7);
      heading = turnToward(heading, wide > .12 ? a + Math.PI / 2 : L.neil.yaw, dt);
      Object.assign(travel, { x: Math.sin(a) * r, z: Math.cos(a) * r, yaw: heading, walk: hold(n, [I.out[0], I.home[1]], .4), fly: flying });
      neil.bank = .24 * wide; Object.assign(dad.travel, { weight: 1, nod: hold(n, [1.4, 3.4], .7), wave: hold(n, [3.8, 5.8], .7) });
      if (trick.passed(.3) || trick.passed(3)) sound('whoosh');
      if (trick.passed(1.6)) sound('steps');
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.4, 0, 0xffd23a); }
    } else if (now === 'moon') { // hello up there! the Moon winks back
      const back = smooth(part(n, [I.turn[0], I.turn[0] + 1])) * (1 - smooth(part(n, [I.turn[1], I.turn[1] + 1])));
      Object.assign(travel, { yaw: L.neil.yaw + (toMoon - L.neil.yaw) * back, wave: hold(n, I.wave, .7) });
      friends.state.moon = hold(n, I.wink, .7);
      if (trick.passed(I.wave[0])) sound('hello');
      if (trick.passed(I.wink[0])) sound('moon');
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.6, 0, 0xfff0c0); }
    } else { // one more ride? Oh no, says Dad. A hug, and then: all right!
      const back = smooth(part(n, [I.turn[0], I.turn[0] + .9])) * (1 - smooth(part(n, [I.turn[1], I.turn[1] + .9])));
      Object.assign(travel, { yaw: L.neil.yaw + (toDad - L.neil.yaw) * back, point: hold(n, I.point, .7) });
      const near = smooth(part(n, [3, 3.9])) * (1 - smooth(part(n, [5.4, 6.4]))); // a few steps to Dad and back
      Object.assign(travel, { x: L.dad.x * .56 * near, z: L.dad.z * .56 * near, hug: hold(n, I.hug, .7), walk: Math.max(hold(n, [3, 3.9], .3), hold(n, [5.4, 6.4], .3)) });
      Object.assign(dad.travel, { weight: 1, x: L.dad.x, z: L.dad.z, yaw: L.dad.yaw + (toDad + Math.PI - L.dad.yaw) * back, no: hold(n, I.no, .6), cover: hold(n, I.cover, .7), nod: hold(n, I.nod, .6) });
      goose.power = hold(n, I.engine, .8);
      if (trick.passed(I.point[0])) sound('hello');
      if (trick.passed(I.no[0])) sound('no');
      if (trick.passed(I.nod[0])) sound('yes');
      if (trick.passed(I.engine[0])) sound('engine');
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.4, 0, 0xffd23a, 20); }
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step);
    else {
      goose.power = 0;
      if (trick.update(step) >= 0 && trick.active) work(trick.t, step);
      ride = Math.max(0, ride - step); goose.power = Math.max(goose.power, hold(2.6 - ride, [0, 2.5], .7));
    }
    for (const thing of [neil, dad, goose, crowd, friends, show, sky, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, trick, neil, dad, goose, crowd, friends, show, sky]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; heading = following = ride = 0; calm(); update(0);
  }
  reset();
  mergeColoredParts(THREE, scene); // many visitors: fewer draw calls
  return template.complete({ update, reset, music: MUSIC['first-flight'], tapTargets: [
    { ...targetOf(neil), cinematic: story.cinematic, onTap: story.onTap },
    ...[dad, plane, ...crowd.targets, ...friends.targets, ...show.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
