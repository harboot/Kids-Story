import { createRocketFilm } from './rocket-watch.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { neilPose } from './camera.js';
import { createCrowd, crowdGround } from './crowd.js';
import { besideKeys, createRound } from './flight.js';
import { metadata } from './metadata.js';
import { DRY_PLACES, createMojaveFriends, dryFriendsGround } from './mojave-friends.js';
import { LAKE, createAltitudeSky, createMojave, mojaveGround } from './mojave.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { ROCKET, createCarrier, createRocketPlane } from './rocket-plane.js';
import { DESERT_FOLK } from './visitors.js';

// Scene 4, "The Rocket Plane" (1960-1962): the big plane carries the rocket plane up, lets it
// go, and Neil climbs so high that the sky turns dark and the stars come out; then he glides down to
// the dry lake, steps out and waves. Every tap on Neil is the next game: the big plane flies over,
// he remembers the dark sky, and the Moon winks.
export const ROCKET_LAYOUT = Object.freeze({ neil: Object.freeze({ x: 0, z: 0, yaw: .1 }), door: Object.freeze([-1, LAKE.z + 1.6]) });
const L = ROCKET_LAYOUT;
export const ROCKET_STEPS = Object.freeze({ fly: [0, 11.7], drop: 2.8, fire: [3.4, 7], out: [11.6, 13.2], cheer: [13, 13.7], settle: 13.9 });
const S = ROCKET_STEPS;
/** The round trip at the height of the carrier, plus the rocket's own climb. */
const round = createRound({ start: { x: LAKE.x - 1, z: LAKE.z }, east: 11, west: -12, r: 14, high: 9, climb: [-40, 1], sink: [34, 26] });
export function rocketAt(t) {
  const u = span(t, S.fly), at = round(Math.max(0, Math.min(1, u)));
  const extra = -1.2 * hold(t, [S.drop + .2, S.drop + .8], .5) + 15 * smooth((t - S.fire[0] - .2) / 2.2) * (1 - smooth((t - 6.6) / 2.4));
  const y = at.y + (at.y > .01 ? extra * Math.min(1, at.y / 3) : 0);
  return { ...at, y };
}
/** How dark the sky is at the height y. */
export const darkAt = y => smooth((y - 11) / 12);
/** Pitch that follows the height, so the nose looks where the plane goes. */
const pitchAt = t => Math.max(-.5, Math.min(.7, Math.atan((rocketAt(t + .1).y - rocketAt(t - .1).y) / .2 / 14)));
const offset = (yaw, [x, y, z]) => [x * Math.cos(yaw) + z * Math.sin(yaw), y, -x * Math.sin(yaw) + z * Math.cos(yaw)];
/** Where the big plane is at second t: it carries the rocket plane until `drop`, then flies on. */
export function carrierAt(t) {
  const hang = Math.min(t, S.drop), at = rocketAt(hang), [x, y, z] = offset(at.yaw, ROCKET.mount), after = Math.max(0, t - S.drop);
  const fx = Math.sin(at.yaw), fz = Math.cos(at.yaw), v = 6;
  return { x: at.x - x + fx * v * after, y: at.y - y + 1.3 * after * after * .5, z: at.z - z + fz * v * after, yaw: at.yaw };
}
const folkGround = crowdGround(DESERT_FOLK);
export const openDryGround = (x, z) => Math.max(mojaveGround(x, z), dryFriendsGround(x, z), folkGround(x, z));
/** The same with the rocket plane standing on the lake. */
export const dryGround = (x, z) => {
  const s = round(1), along = x - s.x, aside = Math.abs(z - s.z);
  return Math.max(openDryGround(x, z), (aside < .9 && along > ROCKET.tail - .3 && along < ROCKET.nose + .3) || (aside < ROCKET.span + .3 && Math.abs(along + 1.4) < 1) ? ROCKET.height : 0);
};
export const ROCKET_POSE = neilPose([0, 0, 0], { orbitGround: dryGround });
const BESIDE = { distance: 5.8, height: .1, up: 1.2, step: .25, behind: .55, flight: u => rocketAt(S.fly[0] + u * (S.fly[1] - S.fly[0])) };
export const ROCKET_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // A little from below while it hangs under the wing, so that no engine hides him.
    ...besideKeys(S.fly, 0, 10.9, BESIDE).map(key => Object.freeze({ ...key, height: -.6 + .7 * smooth((key.t - S.drop - .4) / 1.4) })),
    { t: 12, look: [-1, 1.4, LAKE.z + .6], angle: .1, distance: 7.4, height: 1.4 }, // out of the cockpit
    { t: 13, look: [0, 1.6, -1], angle: .12, distance: 5.6, height: 1 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['carrier', 'sky', 'moon']),
  carrier: Object.freeze({ end: 9, turn: [0, 6.2], fly: [.4, 7.4], wave: [1.6, 5.4], cheer: [6.8, 7.8] }),
  sky: Object.freeze({ end: 10, rise: [.4, 3], stay: [3, 6.6], fall: [6.6, 8.6], point: [1.6, 5.6], cheer: [8, 8.9] }),
  moon: Object.freeze({ end: 8.2, turn: [0, 6], wave: [.8, 3.4], wink: [2.2, 5.8], cheer: [4.6, 6.2] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  carrier: view(9.2, { t: 1.8, look: [0, 4.4, -6], angle: .1, distance: 7.6, height: -2.2 }, { t: 6.4, look: [0, 4.4, -6], angle: -.2, distance: 7.6, height: -2.2 }),
  sky: view(10.2, { t: 2.6, look: [0, 4.2, -5], angle: .15, distance: 8.4, height: -2 }, { t: 7.4, look: [0, 4.2, -5], angle: -.15, distance: 8.4, height: -2 }),
  moon: view(8.4, { t: 1.8, look: [-1, 2.6, -4], angle: .26, distance: 9.4, height: -.6 }, { t: 5.6, look: [-1.3, 2.8, -4.6], angle: .26, distance: 9.6, height: -.7 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
const toMoon = Math.atan2(DRY_PLACES.moon[0], DRY_PLACES.moon[1]);
/** The fly-past of the big plane with the little one, low over Neil, west to east. */
export const passAt = u => ({ x: -34 + 68 * u, y: 8.4 + 1.2 * Math.sin(u * Math.PI), z: -10 });

export function createRocketScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'rocket-plane'), ...ROCKET_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x9ad4f4, fog: [70, 190], fogColor: 0xf0d8b8, hemisphere: [0xf8f4ff, 0xb8885a, 2.1], sun: { color: 0xffecc0, intensity: 2.1, position: [-7, 11, 7] } });
  const sound = createStorySound(audio), sky = createAltitudeSky(THREE, scene);
  createMojave(THREE, scene, kit, { keep: [...Object.values(DRY_PLACES).map(([x, z]) => [x, z, 1.8]), [0, 0, 2.6], ...DESERT_FOLK.flatMap(entry => (entry.path ?? [entry.at]).map(([x, z]) => [x, z, 1]))] });
  const friends = createMojaveFriends(THREE, scene, kit, { sound }), rocket = createRocketPlane(THREE, scene, kit), carrier = createCarrier(THREE, scene, kit);
  const neil = createPerson(THREE, scene, kit, 'tester', { ...L.neil, sound });
  const crowd = createCrowd(THREE, scene, kit, DESERT_FOLK, { sound }), sparkles = createSparkles(THREE, scene, { count: 60, fog: false });
  const walk = createPathMover([[L.door[0], 0, L.door[1]], [-.6, 0, -5.6], [0, 0, 0]]);

  let storyTime = 0, passed = () => false;
  const film = createRocketFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => !film.playing && !trick.active;
  let next = 0, now = TRICKS.order[0], heading = 0, revs = 0, smoke = 0;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; heading = L.neil.yaw; trick.start(); },
  };
  // The rocket plane itself: a tap lights its motor for a moment.
  const plane = { id: 'rocketplane', object: rocket.object, hit: rocket.hit, onTap() { sound('ignite'); if (!film.playing) revs = 2.6; } };
  const mother = { id: 'carrier', object: carrier.object, hit: carrier.hit, onTap() { sound('whoosh'); } };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint });
  /** Both planes at second t of the opening. */
  function place(t) {
    const p = rocketAt(t), c = carrierAt(t);
    rocket.gear = t > S.fly[1] - 1.6; rocket.object.position.set(p.x, p.y, p.z); rocket.object.rotation.set(-pitchAt(t) * (t > S.drop && t < S.fly[1] ? 1 : 0), p.yaw, -p.lean);
    carrier.object.position.set(c.x, c.y, c.z); carrier.object.rotation.set(0, c.yaw, 0);
    carrier.object.visible = t < S.drop + 3.2;
  }
  /** The big plane far away and out of sight, the rocket plane parked. */
  function park() { place(S.fly[1]); carrier.object.visible = false; rocket.aboard = false; rocket.gear = true; rocket.fire = 0; rocket.object.position.y = round(1).y; }
  function calm() { park(); sky.set(0); neil.object.visible = true; resetTravel(neil.travel); neil.update(0); friends.state.moon = 0; }

  function opening(t, dt) {
    place(t); rocket.aboard = t < S.out[0];
    rocket.fire = hold(t, S.fire, .4);
    const y = rocket.object.position.y; sky.set(darkAt(y));
    neil.object.visible = t >= S.out[0];
    if (neil.object.visible) {
      const way = walk.progress(smooth(part(t, S.out)));
      heading = turnToward(heading, t < S.out[1] - .3 ? way.yaw : L.neil.yaw, dt, 5);
      Object.assign(neil.travel, { weight: 1, x: way.position[0], z: way.position[2], yaw: heading, walk: hold(t, [S.out[0], S.out[1] - .2], .3), cheer: hold(t, S.cheer, .5) });
    } else heading = 0;
    friends.state.moon = hold(t, [6, 8], .5);
    if (rocket.fire > .5 && t - smoke > .06) { smoke = t; const p = rocket.object.position, yaw = rocket.object.rotation.y; sparkle(p.x - Math.sin(yaw) * 4, p.y + 1.2, p.z - Math.cos(yaw) * 4, 0xfff0c0, 2); }
    if (passed(.1)) sound('jet');
    if (passed(S.drop)) sound('release');
    if (passed(S.fire[0])) sound('ignite');
    if (passed(6.2)) sound('stars');
    if (passed(S.fly[1] - 1.6)) sound('landing');
    if (passed(S.out[0])) sound('steps');
    if (passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2.6, 0, 0xffd23a); }
  }

  function work(n, dt) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], travel = neil.travel, cheer = hold(n, I.cheer, .65);
    const back = window => smooth(part(n, [window[0], window[0] + 1])) * (1 - smooth(part(n, [window[1], window[1] + 1])));
    Object.assign(travel, { weight: 1, x: 0, z: 0, cheer });
    if (now === 'carrier') { // the big plane comes back low with the little one under its wing
      const u = part(n, I.fly), at = passAt(u);
      carrier.object.visible = u > 0 && u < 1;
      carrier.object.position.set(at.x, at.y, at.z); carrier.object.rotation.set(0, Math.PI / 2, .03 * Math.sin(n * 3));
      const [x, y, z] = offset(Math.PI / 2, ROCKET.mount);
      if (carrier.object.visible) { rocket.object.position.set(at.x + x, at.y + y, at.z + z); rocket.object.rotation.set(0, Math.PI / 2, 0); rocket.aboard = false; rocket.gear = false; } else park();
      Object.assign(travel, { yaw: L.neil.yaw + (Math.PI - L.neil.yaw) * back(I.turn), wave: hold(n, I.wave, .7) });
      if (trick.passed(I.fly[0])) sound('jet');
      if (trick.passed(3.4)) sound('whoosh');
    } else if (now === 'sky') { // he remembers how dark it was up there
      const d = smooth(part(n, I.rise)) * (1 - smooth(part(n, I.fall)));
      sky.set(d); Object.assign(travel, { point: hold(n, I.point, .8), yaw: L.neil.yaw });
      if (trick.passed(I.rise[0])) sound('stars');
      if (trick.passed(I.stay[0])) { sound('moon'); sparkle(1.5, 4, -6, 0xfff4d8, 24); }
    } else { // good morning, Moon
      Object.assign(travel, { yaw: L.neil.yaw + (toMoon - L.neil.yaw) * back(I.turn), wave: hold(n, I.wave, .7) });
      friends.state.moon = hold(n, I.wink, .7);
      if (trick.passed(I.wave[0])) sound('hello');
      if (trick.passed(I.wink[0])) sound('moon');
    }
    if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.6, 0, 0xffd23a); }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = storyTime;
    if (film.playing) opening(t, step);
    else {
      if (trick.update(step) >= 0 && trick.active) work(trick.t, step);
      revs = Math.max(0, revs - step); if (!trick.active) rocket.fire = hold(2.6 - revs, [0, 2.4], .6);
    }
    passed = () => false;
    rocket.update(step);
    for (const thing of [neil, crowd, friends, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [ trick, neil, rocket, crowd, friends]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; heading = revs = smoke = 0; calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  calm(); mergeColoredParts(THREE, scene);
  reset();
  return Object.assign(template.complete({ update, reset, music: MUSIC['rocket-plane'], tapTargets: [
    { id: 'neil', object: neil.object, hit: neil.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...[plane, mother, ...crowd.targets, ...friends.targets].map(({ id, object, hit, onTap }) => ({ id, object, hit, onTap })),
  ].map(toTapTarget) }), { watch: film });
}
