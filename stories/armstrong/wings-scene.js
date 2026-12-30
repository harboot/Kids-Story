import { createWingsFilm } from './wings-watch.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createSky } from './airfield.js';
import { createStorySound } from './audio.js';
import { createBicycle } from './bicycle.js';
import { neilPose } from './camera.js';
import { CHAMP, createChamp } from './champ.js';
import { createCrowd, crowdGround } from './crowd.js';
import { besideKeys, createRound } from './flight.js';
import { KONETA_PLACES, createKonetaFriends, townFriendsGround } from './koneta-friends.js';
import { KONETA_STRIP as STRIP, RIDE, createKoneta, konetaGround } from './koneta.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { TAU, shapesOf } from './props.js';
import { TOWN_FOLK } from './visitors.js';

// Scene 3, "Wings Before Wheels" (1946): Neil sweeps before the drugstore and gets his wages, rides
// his bicycle to the airfield, flies the little yellow plane all alone, and shows us his pilot's
// licence. Every tap on Neil is the next game: a ride on the bicycle, a flight, and a try at the
// car, which he may not drive yet.
export const WINGS_LAYOUT = Object.freeze({
  neil: Object.freeze({ x: 0, z: 0, yaw: .1 }), broom: Object.freeze([RIDE[0][0] - 1.1, RIDE[0][1] + .2]),
  bike: Object.freeze({ r: 2.7, from: Math.atan2(-2.4, -1.24) }), // parked on the ring he rides
  door: Object.freeze([STRIP.x + .3, STRIP.z + 1.25]), car: Object.freeze([6.5, -3.7]),
});
const L = WINGS_LAYOUT;
/** The flight of the yellow plane: a small round, low over the corn. */
export const champAt = createRound({ start: STRIP, east: 4, west: -5, r: 5.5, high: 5.4, climb: [3, 13], sink: [17, 13] });
export const WINGS_STEPS = Object.freeze({ sweep: [-1, 1.7], wages: [.5, 2], ride: [2.1, 4.7], fly: [5, 10.6], back: [10.7, 12.6], licence: [12.4, 13.3], settle: 13.95 });
const S = WINGS_STEPS;
const folkGround = crowdGround(TOWN_FOLK);
/** What the camera must clear while the plane is away; the camera flies beside it. */
export const openTownGround = (x, z) => Math.max(konetaGround(x, z), townFriendsGround(x, z), folkGround(x, z));
/** The same with the plane standing on the strip. */
export const townGround = (x, z) => {
  const along = x - STRIP.x, aside = Math.abs(z - STRIP.z);
  return Math.max(openTownGround(x, z), (aside < .8 && along > CHAMP.tail - .2 && along < CHAMP.nose + .2) || (aside < CHAMP.span + .2 && Math.abs(along - .1) < .9) ? CHAMP.height : 0);
};
export const WINGS_POSE = neilPose([0, 0, 0], { orbitGround: townGround });
const BESIDE = { distance: 4.1, height: .25, up: 1.6, step: .2, flight: champAt };
export const WINGS_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-14.6, 1.45, 4.6], angle: 1.3, distance: 5, height: .7 }, // a broom, a jar, a few coins
    { t: 1.8, look: [-14.2, 1.35, 4.5], angle: 1.05, distance: 4.6, height: .7 },
    { t: 3.2, look: [-9.4, 1.3, 1.7], angle: .55, distance: 5.4, height: .9 }, // off on the bicycle
    { t: 4.4, look: [-4.6, 1.4, -6], angle: -.2, distance: 5.4, height: .8 },
    ...besideKeys(S.fly, 5.2, 10.4, BESIDE), // all by himself!
    { t: 11.4, look: [-.4, 1.5, -6.2], angle: .05, distance: 6, height: 1.1 },
    { t: 12.8, look: [0, 1.6, 0], angle: .12, distance: 4.9, height: .8 }, // look, my licence!
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['bike', 'fly', 'car']),
  bike: Object.freeze({ end: 8.9, out: [.1, 1.1], ride: [1.5, 6], home: [6.2, 7.3], cheer: [7.3, 8.2] }),
  fly: Object.freeze({ end: 11.9, out: [.1, 2.2], fly: [2.4, 8], home: [8.1, 10.2], cheer: [10.2, 11.2] }),
  car: Object.freeze({ end: 10.2, out: [.1, 1.8], no: [2.3, 4], honk: [2, 3.8], home: [4.3, 6], licence: [6.2, 8.4], wink: [6.8, 9], cheer: [8.6, 9.5] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
/** Somebody at `eye` who watches the plane: keys from second t0 to t1. */
function watchKeys(eye, [start, end], t0, t1, step = .3) {
  const count = Math.round((t1 - t0) / step), away = 7;
  return Array.from({ length: count + 1 }, (_, i) => {
    const t = t0 + (t1 - t0) * i / count, at = champAt((t - start) / (end - start)), d = [at.x - eye[0], at.y + 1 - eye[1], at.z - eye[2]], k = away / Math.hypot(...d);
    return Object.freeze({ t, look: Object.freeze(eye.map((v, n) => v + d[n] * k)), angle: Math.atan2(-d[0], -d[2]), distance: Math.hypot(d[0], d[2]) * k, height: -d[1] * k });
  });
}
export const TRICK_CINEMATICS = Object.freeze({
  bike: view(9.1, { t: 1.6, look: [0, 1.1, 0], angle: -.25, distance: 6, height: 2 }, { t: 5.8, look: [0, 1.1, 0], angle: .3, distance: 6, height: 1.7 }),
  fly: view(12.1, ...watchKeys([1.6, 2.5, 1.2], TRICKS.fly.fly, 2, 8.1), { t: 9.8, look: [0, 1.5, -1.6], angle: .1, distance: 6, height: 1 }),
  car: view(10.4, { t: 1.8, look: [6.2, 1.3, -3.9], angle: -.5, distance: 6, height: 1.2 }, { t: 4, look: [6.2, 1.3, -3.9], angle: -.35, distance: 5.6, height: 1.1 }, { t: 6.4, look: [0, 1.7, -.2], angle: .1, distance: 5.2, height: .7 }, { t: 8.4, look: [0, 1.7, -.2], angle: .1, distance: 5.2, height: .7 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
const ring = a => [Math.sin(a) * L.bike.r, Math.cos(a) * L.bike.r], BIKE = ring(L.bike.from);
const toCar = Math.atan2(KONETA_PLACES.car[0] - L.car[0], KONETA_PLACES.car[1] - L.car[1]);

export function createWingsScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'airfield'), ...WINGS_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xcdeafa, fog: [60, 150], hemisphere: [0xf8fcff, 0x8a9a62, 2.1], sun: { color: 0xffeec4, intensity: 2.1, position: [-6, 11, 8] } });
  const sound = createStorySound(audio), sky = createSky(THREE, scene);
  createKoneta(THREE, scene, kit, { keep: [...Object.values(KONETA_PLACES).map(([x, z]) => [x, z, 1.7]), [0, 0, 2.4], [...BIKE, .8], ...TOWN_FOLK.flatMap(entry => (entry.path ?? [entry.at]).map(([x, z]) => [x, z, 1]))] });
  const friends = createKonetaFriends(THREE, scene, kit, { sound }), champ = createChamp(THREE, scene, kit), bike = createBicycle(THREE, scene, kit, { sound });
  const neil = createPerson(THREE, scene, kit, 'student', { ...L.neil, sound });
  const crowd = createCrowd(THREE, scene, kit, TOWN_FOLK, { sound }), sparkles = createSparkles(THREE, scene, { count: 60 });
  // His broom, and the licence that he holds up: two wings of gold on a card.
  const broom = addGroup(THREE, scene, 'Broom'), b = shapesOf(THREE, kit)(broom); b.pipe(0xd8a868, 0, .95, 0, .03, .03, 1.5, 6); b.pipe(0xe8c860, 0, .16, 0, .08, .24, .34, 8); b.pipe(0xd8452e, 0, .3, 0, .1, .1, .06, 8);
  const card = addGroup(THREE, scene, 'Pilot licence'), c = shapesOf(THREE, kit)(card); c.box(0xfff8e4, 0, 0, 0, .86, .56, .03); c.box(0x2f6ac4, 0, .2, .02, .78, .06, .02); c.ball(0xffc42e, 0, -.04, .02, .09, .09, .03); for (const s of [-1, 1]) for (const [x, y, w] of [[.2, 0, .13], [.27, .05, .11], [.18, -.06, .09]]) c.ball(0xffc42e, s * x, y - .03, .02, w, .03, .02);
  const run = points => createPathMover(points.map(([x, z]) => [x, 0, z]));
  const ride = run(RIDE), toPlane = run([[0, 0], [-.3, -5], L.door]), fromPlane = run([L.door, [-.3, -5], [0, 0]]), toCarPath = run([[0, 0], L.car]), fromCar = run([L.car, [0, 0]]), toBike = run([[0, 0], BIKE]), fromBike = run([BIKE, [0, 0]]);

  let storyTime = 0, passed = () => false;
  const film = createWingsFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => !film.playing && !trick.active;
  let next = 0, now = TRICKS.order[0], heading = 0, revs = 0;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; heading = L.neil.yaw; trick.start(); },
  };
  // The plane itself: a tap starts its engine.
  const plane = { id: 'champ', object: champ.object, hit: champ.hit, onTap() { sound('engine'); if (!film.playing) revs = 2.6; } };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint });
  /** The plane at the part u (0..1) of its round. */
  function place(u) { const at = champAt(u); champ.object.position.set(at.x, at.y, at.z); champ.object.rotation.set(-at.pitch, at.yaw, -at.lean); }
  /** The licence over his hands; `up` 0..1 raises it. */
  function show(up, t) {
    const { x, z, yaw } = neil.travel;
    card.visible = up > .02; card.scale.setScalar(.001 + up); card.position.set(x + Math.sin(yaw) * .5, 1.2 + 1.35 * up, z + Math.cos(yaw) * .5); card.rotation.set(-.08, yaw, .1 * Math.sin(t * 2.4) * up);
  }
  const park = () => { bike.place(...BIKE, L.bike.from - Math.PI / 2); bike.speed = 0; bike.lean = 1; };
  function calm() {
    place(1); champ.aboard = false; champ.power = 0; park(); broom.visible = card.visible = false; neil.object.visible = true; resetTravel(neil.travel); neil.update(0);
    Object.assign(friends.state, { moon: 0, coins: 0, car: 0 });
  }
  /** On foot along `path`, during `window`; faces `after` at the end. */
  function walk(path, t, window, after, dt) {
    const way = path.progress(smooth(part(t, window)));
    heading = turnToward(heading, t < window[1] - .3 ? way.yaw : after, dt, 5);
    Object.assign(neil.travel, { x: way.position[0], z: way.position[2], yaw: heading, walk: hold(t, [window[0], window[1] - .2], .3) });
  }
  /** Neil in the plane from fly[0] to fly[1]. */
  function flight(t, fly) {
    place(part(t, fly)); champ.aboard = t >= fly[0] - .1 && t < fly[1] + .1; neil.object.visible = !champ.aboard;
    champ.power = smooth(part(t, [fly[0] - 1, fly[0] + .2])) * (1 - smooth(part(t, [fly[1] - .4, fly[1] + 1.2])));
  }

  function opening(t, dt) {
    Object.assign(neil.travel, { weight: 1, ride: hold(t, [S.ride[0] - .3, S.ride[1] - .1], .5), weave: hold(t, S.sweep, .5), lift: hold(t, S.licence, .6), cheer: 0 });
    flight(t, S.fly);
    if (t < S.ride[1] + .3) { // sweeping, then a few steps to the bicycle and away
      const u = smooth(part(t, S.ride)), way = ride.progress(u), on = smooth(part(t, [S.sweep[1], S.ride[0]]));
      heading = turnToward(heading, t < S.sweep[1] ? 1.1 : way.yaw, dt);
      Object.assign(neil.travel, { x: L.broom[0] + (way.position[0] - L.broom[0]) * on, z: L.broom[1] + (way.position[2] - L.broom[1]) * on, yaw: heading, walk: hold(t, [S.sweep[1], S.ride[0] - .2], .2) });
      bike.place(way.position[0], way.position[2], t < S.ride[0] ? ride.progress(0).yaw : way.yaw); bike.lean = 1 - hold(t, [S.ride[0] - .1, S.ride[1]], .3); bike.speed = 9 * hold(t, [S.ride[0] + .2, S.ride[1] - .4], .5);
    } else if (t > S.back[0] - .2) { park(); walk(fromPlane, t, S.back, L.neil.yaw, dt); } // the bicycle waits beside him
    else heading = 0;
    const sweep = .32 * Math.sin(t * 4.2); broom.visible = t < S.sweep[1] + .1; broom.position.set(L.broom[0] + Math.sin(1.1) * .62 + sweep * .5, 0, L.broom[1] + Math.cos(1.1) * .62 - sweep * .8); broom.rotation.set(-.25 * sweep, 0, -.5 * sweep);
    friends.state.coins = hold(t, S.wages, .5); show(neil.travel.lift, t); friends.state.moon = hold(t, [12.3, 13.3], .5);
    if (passed(.1)) sound('sweep');
    if (passed(.8)) sound('coins');
    if (passed(S.ride[0])) sound('bicycle');
    if (passed(S.ride[0] + .6)) sound('pedal');
    if (passed(S.fly[0])) sound('takeoff');
    if (passed(S.fly[1] - 1.6)) sound('landing');
    if (passed(S.back[0])) sound('steps');
    if (passed(S.licence[0])) { sound('yes'); sparkle(0, 2.7, .4, 0xffd23a, 20); }
  }

  function work(n, dt) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], cheer = hold(n, I.cheer, .65), travel = neil.travel;
    Object.assign(travel, { weight: 1, cheer });
    if (now === 'bike') { // once round, ringing the bell
      const riding = n >= I.ride[0] - .2 && n < I.ride[1] + .1;
      if (n < I.ride[0] - .2) walk(toBike, n, I.out, L.bike.from - Math.PI / 2, dt);
      else if (!riding) walk(fromBike, n, I.home, L.neil.yaw, dt);
      else {
        const a = L.bike.from - TAU * smooth(part(n, I.ride)), [x, z] = ring(a);
        heading = turnToward(heading, a - Math.PI / 2, dt, 5); Object.assign(travel, { x, z, yaw: heading, walk: 0 });
        bike.place(x, z, a - Math.PI / 2);
      }
      travel.ride = hold(n, [I.ride[0] - .3, I.ride[1] - .3], .5); bike.lean = 1 - travel.ride; bike.speed = 7 * hold(n, [I.ride[0] + .2, I.ride[1] - .6], .6);
      if (trick.passed(I.ride[0])) sound('bicycle');
      if (trick.passed(I.ride[0] + .6) || trick.passed(I.ride[0] + 2.7)) sound('pedal');
    } else if (now === 'fly') { // one more round; we watch from the grass
      flight(n, I.fly);
      if (n < I.fly[0]) walk(toPlane, n, I.out, Math.PI / 2, dt); else if (n >= I.fly[1]) walk(fromPlane, n, I.home, L.neil.yaw, dt);
      if (trick.passed(I.out[0]) || trick.passed(I.home[0])) sound('steps');
      if (trick.passed(I.fly[0])) sound('takeoff');
      if (trick.passed(I.fly[1] - 1.8)) sound('landing');
    } else { // a car? Not yet! But look at this
      if (n < I.home[0]) walk(toCarPath, n, I.out, toCar, dt); else walk(fromCar, n, I.home, L.neil.yaw, dt);
      Object.assign(travel, { no: hold(n, I.no, .6), lift: hold(n, I.licence, .65) }); show(travel.lift, n);
      friends.state.car = hold(n, I.honk, .6); friends.state.moon = hold(n, I.wink, .7);
      if (trick.passed(I.out[0]) || trick.passed(I.home[0])) sound('steps');
      if (trick.passed(I.honk[0])) sound('honk');
      if (trick.passed(I.no[0] + .6)) sound('no');
      if (trick.passed(I.licence[0])) { sound('yes'); sparkle(0, 2.7, .4, 0xffd23a, 20); }
      if (trick.passed(I.wink[0])) sound('moon');
    }
    if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.5, 0, 0xffd23a); }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = storyTime;
    if (film.playing) opening(t, step);
    else {
      champ.power = 0;
      if (trick.update(step) >= 0 && trick.active) work(trick.t, step);
      revs = Math.max(0, revs - step); champ.power = Math.max(champ.power, hold(2.6 - revs, [0, 2.5], .7));
    }
    passed = () => false;
    for (const thing of [neil, champ, bike, crowd, friends, sky, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [ trick, neil, champ, bike, crowd, friends, sky]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; heading = 1.1; revs = 0; calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  calm(); broom.visible = card.visible = true; mergeColoredParts(THREE, scene); // while everything is shown
  reset();
  return Object.assign(template.complete({ update, reset, music: MUSIC.airfield, tapTargets: [
    { id: 'neil', object: neil.object, hit: neil.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...[bike, plane, ...crowd.targets, ...friends.targets].map(({ id, object, hit, onTap }) => ({ id, object, hit, onTap })),
  ].map(toTapTarget) }), { watch: film });
}
