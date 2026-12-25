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
import { createCrowd, crowdGround } from './crowd.js';
import { createHarbour, createSea, createSky } from './harbour.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { TAU, shapesOf } from './props.js';
import { PALOS_PLACES, createPalosFriends, friendsGround } from './sail-friends.js';
import { PALOS_FOLK } from './townsfolk.js';

// Scene 5, "Three Ships Set Sail" (Palos, 3 August 1492, early morning): sailors load the
// last barrels, families wave, Christopher steps to the quay and gives the sign, and the
// Niña, the Pinta and the Santa María open their sails. Every tap on him is the next: the
// sign to the ships, his compass pointing west, a farewell to everybody.
export const SAIL_LAYOUT = Object.freeze({ christopher: Object.freeze({ x: 0, z: 0, yaw: .1 }), start: Object.freeze({ x: -5.6, z: 3.6 }) });
const L = SAIL_LAYOUT;
export const SAIL_STEPS = Object.freeze({ load: [0, 4], walk: [3.8, 7], signal: [7.4, 9.4], sails: [8, 10.4], out: [9.6, 13.6], turn: 10.8, cheer: [11.6, 12.9], settle: 13.8 });
const S = SAIL_STEPS;
const folkGround = crowdGround(PALOS_FOLK);
export const sailGround = (x, z) => Math.max(friendsGround(x, z), folkGround(x, z));
export const SAIL_POSE = christopherPose([0, .15, 0], { orbitGround: sailGround });
export const SAIL_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [6, 4, -8], angle: -.3, distance: 14, height: 1.6 }, // the sun comes up
    { t: 2.4, look: [-6, 2, -10], angle: .1, distance: 9, height: 2.6 }, // the last barrels
    { t: 5.4, look: [-2.6, 1.3, 1.6], angle: .3, distance: 5.4, height: 1.4 }, // the captain comes
    { t: 7.8, look: [0, 1.6, -2], angle: .2, distance: 6, height: 1.2 }, // the sign
    { t: 10.2, look: [0, 4, -16], angle: .1, distance: 11, height: 2 }, // the sails open
    { t: 12.2, look: [0, 1.5, 0], angle: .1, distance: 5.2, height: 1 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['signal', 'compass', 'farewell']),
  signal: Object.freeze({ end: 8, turn: [0, 6], wave: [.6, 3], furl: [1.4, 3.4], salute: [3.8, 6], cheer: [5, 6.4] }),
  compass: Object.freeze({ end: 7.8, lift: [.5, 5.4], point: [1.4, 5.2], cheer: [6.1, 7] }),
  farewell: Object.freeze({ end: 7.6, bow: [.5, 2.4], wave: [3, 5.6], cheer: [5.8, 6.6] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  signal: view(8.2, { t: 1.8, look: [0, 2.4, -7], angle: .15, distance: 11, height: 2.4 }, { t: 5.6, look: [0, 3, -12], angle: -.1, distance: 12, height: 2.6 }),
  compass: view(8, { t: 1.6, look: [0, 1.8, 0], angle: .2, distance: 4.6, height: .9 }, { t: 5.2, look: [0, 2.1, 0], angle: -.3, distance: 5.4, height: 1.4 }),
  farewell: view(7.8, { t: 1.6, look: [0, 1.5, 0], angle: .3, distance: 5.6, height: 1 }, { t: 4.8, look: [0, 1.7, 0], angle: -.25, distance: 6.4, height: 1.6 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

/** The compass he holds up, and the golden arrow that shows the way west. */
function createCompass(THREE, scene, kit) {
  const compass = addGroup(THREE, scene, 'Hand compass'), c = shapesOf(THREE, kit)(compass);
  c.pipe(0xf0c860, 0, 0, 0, .28, .28, .09, 18); c.pipe(0xfff4dc, 0, .05, 0, .23, .23, .02, 18); c.box(0xd8452e, 0, .08, .09, .05, .02, .18); c.box(0x2f5a8a, 0, .08, -.09, .05, .02, .18);
  const arrow = addGroup(THREE, scene, 'West arrow'), a = shapesOf(THREE, kit)(arrow);
  a.box(0xffc23a, 0, 0, -.25, .2, .12, 1.1); a.cone(0xffc23a, 0, 0, -1, .3, .55, 6).rotation.x = -Math.PI / 2;
  const hide = () => { compass.visible = arrow.visible = false; };
  hide();
  return { compass, arrow, hide };
}

export function createSailScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'sail'), ...SAIL_POSE, renderScene: scene, intro: SAIL_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xffd8b4, fog: [42, 118], hemisphere: [0xfff0e0, 0x9a7a60, 2.1], sun: { color: 0xffd6a0, intensity: 2.1, position: [7, 8, -5] } });
  const sound = createStorySound(audio), sky = createSky(THREE, scene), sea = createSea(THREE, scene);
  createHarbour(THREE, scene, kit, { tints: [0xfff8ec, 0xfdeec8, 0xffffff, 0xf6dcc0], keep: [...Object.values(PALOS_PLACES).map(([x, z]) => [x, z, 2]), ...PALOS_FOLK.flatMap(entry => (entry.path ?? [entry.at]).map(([x, z]) => [x, z, 1])), [L.start.x, L.start.z, 1]] });
  const friends = createPalosFriends(THREE, scene, kit, { sound });
  const man = createPerson(THREE, scene, kit, 'mapman', { ...L.christopher, sound });
  const crowd = createCrowd(THREE, scene, kit, PALOS_FOLK, { sound });
  const tools = createCompass(THREE, scene, kit), sparkles = createSparkles(THREE, scene, { count: 60 });
  const walk = createPathMover([[L.start.x, 0, L.start.z], [-2.4, 0, 2.4], [0, 0, 0]]);

  const clock = createStoryClock({ settle: S.settle, reducedMotion, onSettle: calm });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => clock.settled && !trick.active;
  let next = 0, now = TRICKS.order[0], heading = 2;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint });
  function calm() {
    tools.hide(); resetTravel(man.travel); man.update(0);
    Object.assign(friends.state, { sails: 1, away: clock.settled ? 1 : 0, salute: 0 });
  }

  function opening(t, dt) {
    const way = walk.progress(smooth(part(t, S.walk)));
    const facing = t < S.walk[1] - .3 ? way.yaw : t < S.turn ? Math.PI : L.christopher.yaw;
    heading = turnToward(heading, facing, dt);
    Object.assign(man.travel, { weight: 1, x: way.position[0], z: way.position[2], yaw: heading, walk: hold(t, [S.walk[0], S.walk[1] - .3], .3),
      wave: hold(t, S.signal, .7), cheer: hold(t, S.cheer, .7) });
    Object.assign(friends.state, { sails: smooth(part(t, S.sails)), away: smooth(part(t, S.out)), salute: hold(t, [S.sails[1], S.sails[1] + 1], .6) });
    if (clock.passed(.1)) sound('dawn');
    if (clock.passed(1.6)) sound('rope');
    if (clock.passed(S.walk[0])) sound('steps');
    if (clock.passed(S.signal[0])) sound('bells');
    if (clock.passed(S.sails[0])) sound('sails');
    if (clock.passed(S.sails[1])) { sound('horn'); sparkle(PALOS_PLACES['santa-maria'][0], 8, PALOS_PLACES['santa-maria'][1], 0xffe07a, 22); }
    if (clock.passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2.8, 0, 0xffd23a); }
  }

  function work(n) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], cheer = hold(n, I.cheer, .6), travel = man.travel;
    Object.assign(travel, { weight: 1, x: 0, z: 0, yaw: L.christopher.yaw, cheer });
    if (now === 'signal') { // down come the sails, up they go again
      const back = smooth(part(n, [I.turn[0], I.turn[0] + 1])) * (1 - smooth(part(n, [I.turn[1], I.turn[1] + 1])));
      Object.assign(travel, { yaw: L.christopher.yaw + (Math.PI - L.christopher.yaw) * back, wave: hold(n, I.wave, .7) });
      Object.assign(friends.state, { sails: 1 - hold(n, I.furl, .8), salute: hold(n, I.salute, .7) });
      if (trick.passed(I.wave[0])) sound('bells');
      if (trick.passed(I.furl[1])) sound('sails');
      if (trick.passed(I.salute[0])) { sound('horn'); for (const id of ['santa-maria', 'pinta', 'nina']) sparkle(PALOS_PLACES[id][0], 6, PALOS_PLACES[id][1] - 4, 0xffe07a, 14); }
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else if (now === 'compass') { // the needle swings, and west it is
      const up = hold(n, I.lift, .8), point = hold(n, I.point, .8);
      travel.lift = .5 * up;
      tools.compass.visible = up > .02; tools.compass.position.set(Math.sin(L.christopher.yaw) * .66, 1.66, Math.cos(L.christopher.yaw) * .66); tools.compass.rotation.set(.35, L.christopher.yaw + TAU * (1 - smooth(part(n, I.point))), 0); tools.compass.scale.setScalar(.001 + up);
      tools.arrow.visible = point > .02; tools.arrow.position.set(0, 3 + .1 * Math.sin(n * 4), 0); tools.arrow.rotation.y = Math.PI / 2 * smooth(part(n, [I.point[0], I.point[0] + 1.2])); tools.arrow.scale.setScalar(.001 + point);
      if (trick.passed(I.lift[0])) sound('clink');
      if (trick.passed(I.point[0])) { sound('route'); sparkle(-1.4, 3, 0, 0xffe07a, 14); }
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else { // goodbye, goodbye
      Object.assign(travel, { bow: hold(n, I.bow, .6), wave: hold(n, I.wave, .7) });
      if (trick.passed(I.bow[0])) sound('bow');
      if (trick.passed(I.wave[0])) { sound('bells'); for (const x of [-3, 3]) sparkle(x, 2.6, 0, 0xff9ac0, 12); }
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.8, 0, 0xffd23a); }
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step);
    else if (trick.update(step) >= 0 && trick.active) work(trick.t);
    for (const thing of [man, crowd, friends, sea, sky, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, trick, man, crowd, friends, sea, sky]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; heading = 2; calm(); update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  const plain = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
  return template.complete({ update, reset, music: MUSIC.sail, tapTargets: [
    { id: 'christopher', object: man.object, hit: man.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...[...crowd.targets, ...friends.targets].map(plain),
  ].map(toTapTarget) });
}
