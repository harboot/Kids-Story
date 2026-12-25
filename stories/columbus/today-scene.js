import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { christopherPose } from './camera.js';
import { createCrowd, crowdGround } from './crowd.js';
import { createCity } from './city.js';
import { createSky } from './harbour.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { shapesOf } from './props.js';
import { TODAY_PLACES, createTodayFriends, friendsGround } from './today-friends.js';
import { TODAY_FOLK } from './townsfolk.js';

// Scene 10, "We Are Still Here" (an American city today): a family of Taíno descendants,
// part of the city like everybody else, plays batú in the park square, a ball game where the
// ball is bumped with the hips and never held. A child of today
// is the hero. Every tap on the child is the next: a high bump of the ball, the old words
// "canoe" and "barbecue", the map of the world.
export const TODAY_LAYOUT = Object.freeze({ child: Object.freeze({ x: 0, z: 0, yaw: .1 }), start: Object.freeze({ x: 2.6, z: 1.8 }) });
const L = TODAY_LAYOUT;
export const TODAY_STEPS = Object.freeze({ walk: [2, 4.6], words: [6.6, 9.4], map: [9, 11.8], cheer: [11.6, 13], settle: 13.8 });
const S = TODAY_STEPS;
const folkGround = crowdGround(TODAY_FOLK);
export const todayGround = (x, z) => Math.max(friendsGround(x, z), folkGround(x, z));
export const TODAY_POSE = christopherPose([0, 0, 0], { orbitGround: todayGround });
export const TODAY_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 2, 2], angle: .3, distance: 9, height: 3.6 }, // the beach today
    { t: 3, look: [0, 1.6, -3], angle: .2, distance: 8, height: 2.6 }, // the ball game
    { t: 6, look: [0, 2, -4], angle: -.4, distance: 8, height: 2.6 },
    { t: 8.2, look: [3, 1.2, -3], angle: .2, distance: 9, height: 3.4 }, // canoe and barbecue
    { t: 10.4, look: [-2, 1.3, -2], angle: .4, distance: 5.6, height: 2.2 }, // the map
    { t: 12.4, look: [0, 1.4, 0], angle: .1, distance: 5.6, height: 2 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['ball', 'words', 'map']),
  ball: Object.freeze({ end: 7.4, cheer: [2.4, 5.4] }),
  words: Object.freeze({ end: 7.6, shine: [.8, 5.6], wave: [1, 4], cheer: [5.4, 6.6] }),
  map: Object.freeze({ end: 7.8, lift: [.8, 4.6], route: [1.4, 6], cheer: [5.8, 6.8] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  ball: view(7.6, { t: 1.8, look: [0, 2.6, -1], angle: .25, distance: 7, height: 1.2 }, { t: 5, look: [0, 2.4, -2], angle: -.3, distance: 8, height: 2.2 }),
  words: view(7.8, { t: 2, look: [4, 1.2, -3], angle: -.2, distance: 8, height: 3 }, { t: 5.2, look: [3.6, 1.2, -1], angle: .3, distance: 8, height: 3.2 }),
  map: view(8, { t: 2, look: [-2.6, 1.4, -2.4], angle: .55, distance: 4.6, height: 1.4 }, { t: 5.6, look: [-2.4, 1.4, -2], angle: .2, distance: 5.2, height: 2 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
const FLIGHT = 1.5;

export function createTodayScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'today'), ...TODAY_POSE, renderScene: scene, intro: TODAY_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xbfe8ff, fog: [46, 125], hemisphere: [0xffffff, 0xb0a498, 2.2], sun: { color: 0xfff0d0, intensity: 2.2, position: [-5, 9, 3] } });
  const sound = createStorySound(audio), sky = createSky(THREE, scene), city = createCity(THREE, scene, kit);
  const friends = createTodayFriends(THREE, scene, kit, { sound });
  const child = createPerson(THREE, scene, kit, 'today', { ...L.child, sound });
  const crowd = createCrowd(THREE, scene, kit, TODAY_FOLK, { sound });
  const sparkles = createSparkles(THREE, scene, { count: 60 });
  const walk = createPathMover([[L.start.x, 0, L.start.z], [1.2, 0, .6], [0, 0, 0]]);
  // The batú ball: it flies from the child to a player and back, one player after another.
  const ball = addGroup(THREE, scene, 'Batu ball'), b = shapesOf(THREE, kit)(ball); b.ball(0xd8452e, 0, 0, 0, .3); b.ball(0xfff4dc, 0, 0, 0, .31, .08, .31);
  const ballHit = createHitBox(THREE, ball, { y: 0, radius: .8, name: 'Batu ball hit area' });
  const players = ['father', 'cousin', 'aunt'].map(id => TODAY_FOLK.find(entry => entry.id === id).at);
  let played = 0, high = 0, heardFlight = -1;
  function fly(dt) {
    played += dt;
    const flight = Math.floor(played / FLIGHT), k = played / FLIGHT - flight, [px, pz] = players[Math.floor(flight / 2) % players.length];
    const out = flight % 2 ? 1 - k : k; // away from the child, then back
    ball.position.set(px * out, 1 + Math.sin(k * Math.PI) * (3 + 2.4 * high) - .2 * out, pz * out + .45 * (1 - out));
    ball.rotation.x = played * 4;
    if (flight !== heardFlight) { if (heardFlight >= 0) sound('bounce'); heardFlight = flight; }
  }

  const clock = createStoryClock({ settle: S.settle, reducedMotion, onSettle: calm });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => clock.settled && !trick.active;
  let next = 0, now = TRICKS.order[0], heading = -2.4;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint });
  function calm() {
    high = 0; resetTravel(child.travel); child.update(0);
    Object.assign(friends.state, { words: 0, route: clock.settled ? 1 : 0 });
  }
  const shine = () => { for (const id of ['canoe', 'grill']) sparkle(TODAY_PLACES[id][0], 2.2, TODAY_PLACES[id][1], 0xffe07a, 16); };

  function opening(t, dt) {
    const way = walk.progress(smooth(part(t, S.walk))), walking = hold(t, [S.walk[0], S.walk[1] - .3], .4);
    heading = turnToward(heading, walking > .05 ? way.yaw : t > S.map[0] && t < S.map[1] - 1 ? -2.3 : L.child.yaw, dt);
    Object.assign(child.travel, { weight: 1, x: way.position[0], z: way.position[2], yaw: heading, walk: walking,
      wave: hold(t, S.words, .8), lift: .35 * hold(t, [S.map[0], S.map[1] - 1], .8), cheer: hold(t, S.cheer, .8) });
    Object.assign(friends.state, { words: hold(t, S.words, .8), route: part(t, S.map) });
    if (clock.passed(.1)) sound('horn');
    if (clock.passed(S.words[0])) { sound('sizzle'); shine(); }
    if (clock.passed(S.map[0])) sound('route');
    if (clock.passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2.8, 0, 0xffd23a); }
  }

  function work(time) {
    if (time >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], travel = child.travel, cheer = hold(time, I.cheer, .9);
    Object.assign(travel, { weight: 1, x: 0, z: 0, yaw: L.child.yaw, cheer });
    if (now === 'ball') { // a bump so high
      high = hold(time, [.4, 5.8], 1.2);
      if (trick.passed(1)) { sound('bounce'); sparkle(0, 2.4, .4, 0xffe07a, 18); }
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else if (now === 'words') { // canoe, barbecue
      travel.wave = hold(time, I.wave, .9); friends.state.words = hold(time, I.shine, 1);
      if (trick.passed(I.shine[0])) { sound('sizzle'); shine(); }
      if (trick.passed(I.shine[0] + 2)) sound('splash'); // the canoe on the pond
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else { // the voyage on the map
      travel.lift = .4 * hold(time, I.lift, .9); travel.yaw = L.child.yaw - 2.4 * hold(time, I.lift, 1.2);
      friends.state.route = 1 - hold(time, I.route, 1) + part(time, [I.route[0] + 1, I.route[1] - 1]) * hold(time, I.route, 1);
      if (trick.passed(I.route[0])) sound('route');
      if (trick.passed(I.route[1] - 1)) sparkle(TODAY_PLACES.map[0], 2.2, TODAY_PLACES.map[1], 0x8ae0ff, 14);
      if (trick.passed(I.cheer[0])) sound('cheer');
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step);
    else if (trick.update(step) >= 0 && trick.active) work(trick.t);
    for (const thing of [child, crowd, friends, city, sky, sparkles]) thing.update(step);
    fly(step);
  }
  function reset() {
    for (const thing of [clock, trick, child, crowd, friends, city, sky]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; heading = -2.4; played = 0; heardFlight = -1; calm(); update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  const plain = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
  return template.complete({ update, reset, music: MUSIC.today, tapTargets: [
    { id: 'child', object: child.object, hit: child.hit, cinematic: story.cinematic, onTap: story.onTap },
    { id: 'ball', object: ball, hit: ballHit, onTap: () => sound('bounce') },
    ...[...crowd.targets, ...friends.targets].map(plain),
  ].map(toTapTarget) });
}
