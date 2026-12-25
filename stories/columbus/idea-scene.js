import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { christopherPose } from './camera.js';
import { ROOM, createChartRoom } from './chartroom.js';
import { createCrowd, crowdGround } from './crowd.js';
import { createShipModel } from './harbour.js';
import { IDEA_PLACES, ROUTE, createIdeaFriends } from './idea-friends.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { TAU, createInstances, shapesOf } from './props.js';
import { CHART_FOLK } from './townsfolk.js';

// Scene 3, "The Big Idea": night in a Lisbon chart room. His brother draws, helpers carry
// charts, an old sailor tells of the sea. Christopher looks from the globe to the great map
// and has his idea: go west! Every tap on him is the next: spin the globe, trace the route,
// dream of the ship.
export const IDEA_LAYOUT = Object.freeze({ christopher: Object.freeze({ x: 0, z: 0, yaw: .1 }), start: Object.freeze({ x: -2.6, z: .4 }) });
const L = IDEA_LAYOUT;
export const IDEA_STEPS = Object.freeze({ spin: [2.6, 5], walk: [5.4, 7.6], route: [7.8, 10.6], dream: [9.6, 12.4], turn: 11, cheer: [11.6, 12.9], settle: 13.8 });
const S = IDEA_STEPS;
const folkGround = crowdGround(CHART_FOLK);
export const ideaGround = (x, z) => Math.max(folkGround(x, z), Math.abs(x) > ROOM.half - .5 || z < ROOM.back + 1 ? ROOM.height : 0,
  ...Object.entries(IDEA_PLACES).map(([id, [px, pz]]) => (Math.hypot(x - px, z - pz) < (id === 'table' ? 1.9 : .9) ? (id === 'globe' || id === 'candle' || id === 'telescope' ? 2.5 : 1.2) : 0)));
export const IDEA_POSE = christopherPose([0, .15, 0], { orbitGround: ideaGround, turnLimit: .75 });
export const IDEA_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 3.6, -7], angle: .12, distance: 8.6, height: .2 }, // the moon over Lisbon
    { t: 2.4, look: [-2.8, 1.6, -1.4], angle: .4, distance: 5.4, height: 1.4 }, // the little globe
    { t: 4.8, look: [-2.6, 1.5, -.4], angle: .55, distance: 4.8, height: 1.2 },
    { t: 7.8, look: [0, 1.2, -1.6], angle: -.05, distance: 4.8, height: 2.8 }, // west, over the map
    { t: 10.4, look: [0, 2.6, -1], angle: .1, distance: 6.8, height: .8 }, // a ship of dreams
    { t: 12.2, look: [0, 1.5, 0], angle: .1, distance: 5, height: 1 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['globe', 'route', 'dream']),
  globe: Object.freeze({ end: 7.6, turn: [0, 5.6], spin: [.8, 5], sail: [1.2, 5.6], cheer: [6, 6.9] }),
  route: Object.freeze({ end: 8, turn: [0, 6], draw: [.8, 5.4], cheer: [6.4, 7.2] }),
  dream: Object.freeze({ end: 8, dream: [.6, 6], cheer: [6.4, 7.2] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  globe: view(7.8, { t: 1.6, look: [-2, 1.7, -.6], angle: .35, distance: 5.6, height: 1 }, { t: 5.4, look: [-2.2, 1.7, -.6], angle: .15, distance: 5.2, height: .8 }),
  route: view(8.2, { t: 1.6, look: [0, 1.2, -1.6], angle: .2, distance: 4.8, height: 3 }, { t: 5.6, look: [-.4, 1.2, -1.8], angle: -.15, distance: 4.6, height: 2.8 }),
  dream: view(8.2, { t: 1.8, look: [0, 2.8, -.6], angle: .2, distance: 7, height: .6 }, { t: 5.6, look: [0, 2.9, -.6], angle: -.25, distance: 7, height: .8 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

/** The dots of the route, the ship that sails over them and the ship of his dream. */
function createIdeas(THREE, scene, kit) {
  const dots = createInstances(THREE, scene, 'Route dots', new THREE.IcosahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xd8301e }), ROUTE.length);
  const marker = addGroup(THREE, scene, 'Route ship'), m = shapesOf(THREE, kit)(marker); m.ball(0x9a6238, 0, .05, 0, .17, .07, .09); m.box(0xfff4dc, 0, .22, 0, .03, .24, .18);
  const dream = addGroup(THREE, scene, 'Dream ship'), ship = addGroup(THREE, dream, 'Dream hull'); ship.scale.setScalar(.3); createShipModel(THREE, kit, ship, { sail: 0xfff4ff, band: 0xffc23a });
  const stars = createInstances(THREE, dream, 'Dream stars', new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xffe890 }), 18);
  /** Draws the route as far as `k` (0..1); the dream ship circles him, `amount` 0..1. */
  const route = (k, shown) => {
    ROUTE.forEach((at, i) => dots.put(i, at, shown && k * ROUTE.length > i ? .06 : .0001));
    const i = Math.min(ROUTE.length - 2, Math.floor(k * (ROUTE.length - 1))), u = k * (ROUTE.length - 1) - i, [a, b] = [ROUTE[i], ROUTE[i + 1]];
    marker.visible = shown && k > .01; marker.position.set(a[0] + (b[0] - a[0]) * u, a[1], a[2] + (b[2] - a[2]) * u);
  };
  const vision = (amount, t) => {
    dream.visible = amount > .01;
    const a = .7 * t + .6; ship.position.set(Math.sin(a) * 1.7, 3 + .15 * Math.sin(t * 2.4), Math.cos(a) * .9 - .8); ship.rotation.set(0, a, .08 * Math.sin(t * 2)); ship.scale.setScalar(.001 + .3 * amount);
    for (let i = 0; i < 18; i++) { const b = i / 18 * TAU + t * .5; stars.put(i, [Math.sin(b) * 2.1, 3 + .7 * Math.sin(i * 2.4 + t), Math.cos(b) * 1.2 - .8], .0001 + amount * (.05 + .035 * Math.sin(t * 4 + i))); }
  };
  route(0, false); vision(0, 0);
  return { route, vision };
}

export function createIdeaScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'idea'), ...IDEA_POSE, renderScene: scene, intro: IDEA_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x101a36, hemisphere: [0xffe4bc, 0x6a4a3a, 2], sun: { color: 0xffd29a, intensity: 1.7, position: [3, 8, 7] } });
  const sound = createStorySound(audio);
  createChartRoom(THREE, scene, kit);
  const friends = createIdeaFriends(THREE, scene, kit, { sound });
  const man = createPerson(THREE, scene, kit, 'mapman', { ...L.christopher, sound });
  const crowd = createCrowd(THREE, scene, kit, CHART_FOLK, { sound });
  const ideas = createIdeas(THREE, scene, kit), sparkles = createSparkles(THREE, scene, { count: 60 });
  const walk = createPathMover([[L.start.x, 0, L.start.z], [-1.3, 0, .5], [0, 0, 0]]);

  const clock = createStoryClock({ settle: S.settle, reducedMotion, onSettle: calm });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => clock.settled && !trick.active;
  let next = 0, now = TRICKS.order[0], heading = -Math.PI / 2;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint });
  function calm() {
    resetTravel(man.travel); man.update(0);
    Object.assign(friends.state, { spin: 0, ship: null }); ideas.route(0, false); ideas.vision(0, 0);
  }

  function opening(t, dt) {
    const way = walk.progress(smooth(part(t, S.walk)));
    // At the globe, over to the table, then round to us with the idea.
    const facing = t < S.walk[0] ? -2 : t < S.walk[1] - .3 ? way.yaw : t < S.turn ? Math.PI : L.christopher.yaw;
    heading = t < S.walk[0] ? facing : turnToward(heading, facing, dt);
    Object.assign(man.travel, { weight: 1, x: way.position[0], z: way.position[2], yaw: heading, walk: hold(t, [S.walk[0], S.walk[1] - .3], .3),
      wave: hold(t, [3, 4.2], .7), cheer: hold(t, S.cheer, .7) });
    friends.state.spin = hold(t, S.spin, .7);
    ideas.route(smooth(part(t, S.route)), t > S.route[0] && t < S.turn + 1.4);
    ideas.vision(hold(t, S.dream, .9), t);
    if (clock.passed(.1)) sound('night');
    if (clock.passed(1)) sound('quill');
    if (clock.passed(S.spin[0])) sound('spin');
    if (clock.passed(S.walk[0])) sound('steps');
    if (clock.passed(S.route[0])) sound('route');
    if (clock.passed(S.dream[0])) sound('dream');
    if (clock.passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2.8, 0, 0xffd23a); }
  }

  function work(n) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], cheer = hold(n, I.cheer, .6), travel = man.travel;
    Object.assign(travel, { weight: 1, x: 0, z: 0, yaw: L.christopher.yaw, cheer });
    const turned = (window, to) => L.christopher.yaw + (to - L.christopher.yaw) * smooth(part(n, [window[0], window[0] + 1])) * (1 - smooth(part(n, [window[1], window[1] + 1])));
    if (now === 'globe') { // round and round, with a little ship
      Object.assign(travel, { yaw: turned(I.turn, -1.8), lift: .45 * hold(n, I.spin, .7) });
      friends.state.spin = hold(n, I.spin, .7);
      friends.state.ship = n > I.sail[0] && n < I.sail[1] ? part(n, I.sail) : null;
      if (trick.passed(I.spin[0])) sound('spin');
      if (trick.passed(I.sail[0])) { sound('boat'); sparkle(IDEA_PLACES.globe[0], 2.2, IDEA_PLACES.globe[1], 0xbfe8ff); }
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else if (now === 'route') { // west, west, over the wide sea
      Object.assign(travel, { yaw: turned(I.turn, Math.PI), weave: .6 * hold(n, I.draw, .7) });
      ideas.route(smooth(part(n, I.draw)), n > I.draw[0] && n < I.turn[1] + 1);
      if (trick.passed(I.draw[0])) sound('route');
      if (trick.passed(I.draw[1])) sparkle(ROUTE.at(-1)[0], 1.5, ROUTE.at(-1)[2], 0xffe07a, 12);
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else { // he shuts his eyes on the room and sees the ship
      travel.lift = .5 * hold(n, I.dream, .9);
      ideas.vision(hold(n, I.dream, .9), n);
      if (trick.passed(I.dream[0])) sound('dream');
      if (trick.passed(3)) sparkle(0, 3.2, 0, 0xfff0a0, 22);
      if (trick.passed(I.cheer[0])) sound('cheer');
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step);
    else if (trick.update(step) >= 0 && trick.active) work(trick.t);
    for (const thing of [man, crowd, friends, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, trick, man, crowd, friends]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; heading = -Math.PI / 2; calm(); update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.idea, tapTargets: [
    { id: 'christopher', object: man.object, hit: man.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...[...crowd.targets, ...friends.targets].map(({ id, object, hit, onTap }) => ({ id, object, hit, onTap })),
  ].map(toTapTarget) });
}
