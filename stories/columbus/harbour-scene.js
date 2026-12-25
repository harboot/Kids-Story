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
import { HARBOUR_PLACES, createGull, createHarbourFriends, friendsGround } from './harbour-friends.js';
import { createHarbour, createSea, createSky } from './harbour.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { TAU, lerp, shapesOf } from './props.js';
import { HARBOUR_FOLK } from './townsfolk.js';

// Scene 1, "The Boy by the Harbour": a ship sails into the port of Genoa. Christopher runs
// from his mother's loom to the quay, waves until the ship answers with its horn, and cheers.
// Every tap on Christopher is the next game: his toy boat, feeding the gulls, calling the ship.
export const HARBOUR_LAYOUT = Object.freeze({
  christopher: Object.freeze({ x: 0, z: 0, yaw: .1 }), susanna: Object.freeze({ x: -8.5, z: 3, yaw: -Math.PI / 2 }),
  domenico: Object.freeze({ x: -9.6, z: -3.4, yaw: 1.15 }), start: Object.freeze({ x: -7.4, z: 4.6 }), shipFrom: -15,
});
const L = HARBOUR_LAYOUT;
export const HARBOUR_STEPS = Object.freeze({ sail: [0, 9], run: [4.6, 8.4], wave: [8.8, 10.8], horn: 9.6, turn: 11, cheer: [11.5, 12.8], settle: 13.8 });
const S = HARBOUR_STEPS;
const folkGround = crowdGround(HARBOUR_FOLK);
export const harbourGround = (x, z) => Math.max(friendsGround(x, z), folkGround(x, z),
  Math.hypot(x - L.susanna.x, z - L.susanna.z) < .9 ? 2 : 0, Math.hypot(x - L.domenico.x, z - L.domenico.z) < .9 ? 2.2 : 0);
export const HARBOUR_POSE = christopherPose([0, 0, 0], { orbitGround: harbourGround });
export const HARBOUR_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-9, 2.6, -16], angle: .25, distance: 10, height: 2.4 }, // a ship comes home
    { t: 3, look: [-5, 2.4, -15], angle: -.1, distance: 9, height: 2 },
    { t: 4.8, look: [-8.4, 1.1, 3.2], angle: .55, distance: 4.6, height: 1.7 }, // the weaver's house
    { t: 6.6, look: [-4.6, 1.1, 2.6], angle: .7, distance: 5, height: 1.7 }, // off he runs
    { t: 8.8, look: [0, 1.3, -.8], angle: .2, distance: 5.4, height: 1.8 }, // to see it from the quay
    { t: 10.6, look: [-.6, 1.6, -4], angle: .12, distance: 8, height: 1.6 },
    { t: 12, look: [0, 1.2, 0], angle: .1, distance: 4.4, height: .9 }, // hooray
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['boat', 'gulls', 'ship']),
  boat: Object.freeze({ end: 8, lift: [.3, 6.2], spin: [1.4, 5.6], cheer: [6.6, 7.2] }),
  gulls: Object.freeze({ end: 8.4, throw: [.3, 2.4], come: [1, 2.6], go: [5.8, 7.6], cheer: [6, 7.2] }),
  ship: Object.freeze({ end: 8, turn: [0, 6], wave: [.6, 3.6], salute: [2.6, 5.6], cheer: [4.2, 5.6] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  boat: view(8.2, { t: 1.6, look: [0, 1.8, 0], angle: .2, distance: 4.8, height: .6 }, { t: 5.6, look: [0, 1.8, 0], angle: -.3, distance: 5.2, height: 1 }),
  gulls: view(8.6, { t: 1.8, look: [0, 1.7, 0], angle: .15, distance: 6.2, height: 1.6 }, { t: 6, look: [0, 1.7, 0], angle: -.25, distance: 6, height: 1.4 }),
  ship: view(8.2, { t: 1.8, look: [-.3, 1.8, -5], angle: .18, distance: 9.4, height: 1.8 }, { t: 5.4, look: [-1, 2.4, -10], angle: .05, distance: 8.5, height: 2 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

/** The little wooden boat he holds up, and the three gulls that come for his crumbs. */
function createToys(THREE, scene, kit) {
  const boat = addGroup(THREE, scene, 'Toy boat'), own = shapesOf(THREE, kit), b = own(boat);
  b.ball(0x9a6238, 0, 0, 0, .46, .15, .2); b.box(0xd8452e, 0, .1, 0, .66, .06, .3); b.pipe(0x6a4428, 0, .42, 0, .02, .02, .66, 5); b.box(0xfff4dc, .02, .5, 0, .04, .36, .42); b.cone(0xffd23a, -.1, .77, 0, .07, .2, 3).rotation.z = Math.PI / 2;
  const gulls = [0, 1, 2].map(i => { const one = addGroup(THREE, scene, `Hungry gull ${i + 1}`); one.scale.setScalar(.8); return { one, wings: createGull(THREE, kit, one) }; });
  const hide = () => { boat.visible = false; for (const { one } of gulls) one.visible = false; };
  hide();
  return { boat, gulls, hide };
}

export function createHarbourScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'harbour'), ...HARBOUR_POSE, renderScene: scene, intro: HARBOUR_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xcfeafa, fog: [40, 115], hemisphere: [0xf6fbff, 0x8a7a62, 2.1], sun: { color: 0xffedc4, intensity: 2.1, position: [-6, 10, 8] } });
  const sound = createStorySound(audio), sky = createSky(THREE, scene), sea = createSea(THREE, scene);
  createHarbour(THREE, scene, kit, { keep: [...Object.values(HARBOUR_PLACES).map(([x, z]) => [x, z, 2]), [L.susanna.x, L.susanna.z, 1], [L.domenico.x, L.domenico.z, 1.2], [-6, 3.9, 2.5], ...HARBOUR_FOLK.flatMap(entry => (entry.path ?? [entry.at]).map(([x, z]) => [x, z, 1]))] });
  const friends = createHarbourFriends(THREE, scene, kit, { sound });
  const boy = createPerson(THREE, scene, kit, 'christopher', { ...L.christopher, sound });
  const mother = createPerson(THREE, scene, kit, 'susanna', { ...L.susanna, sound }), father = createPerson(THREE, scene, kit, 'domenico', { ...L.domenico, sound });
  mother.habit = 'weave';
  const crowd = createCrowd(THREE, scene, kit, HARBOUR_FOLK, { sound });
  const toys = createToys(THREE, scene, kit), sparkles = createSparkles(THREE, scene, { count: 60 });
  const run = createPathMover([[L.start.x, 0, L.start.z], [-4.6, 0, 3.9], [-1.6, 0, 3.3], [0, 0, 0]]);

  const clock = createStoryClock({ settle: S.settle, reducedMotion, onSettle: calm });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => clock.settled && !trick.active;
  let next = 0, now = TRICKS.order[0], heading = 0;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint });
  function calm() {
    toys.hide(); resetTravel(boy.travel); boy.update(0);
    Object.assign(friends.state, { salute: 0, weaving: 0 }); friends.sail.x = HARBOUR_PLACES.ship[0];
  }

  function opening(t, dt) {
    friends.sail.x = lerp(L.shipFrom, HARBOUR_PLACES.ship[0], smooth(part(t, S.sail)));
    friends.state.weaving = hold(t, [3.8, 6.4], .5);
    const way = run.progress(smooth(part(t, S.run))), moving = hold(t, [S.run[0], S.run[1] - .3], .3);
    // At the loom, along the quay, looking out to sea, then round to us.
    const facing = t < S.run[0] ? -2 : t < S.run[1] - .3 ? way.yaw : t < S.turn ? Math.PI : L.christopher.yaw;
    heading = t < S.run[0] ? facing : turnToward(heading, facing, dt);
    Object.assign(boy.travel, { weight: 1, x: way.position[0], z: way.position[2], yaw: heading, walk: moving, wave: hold(t, S.wave, .7), cheer: hold(t, S.cheer, .7) });
    friends.state.salute = hold(t, [S.horn, S.horn + 1.4], .6);
    if (clock.passed(.1)) sound('harbour');
    if (clock.passed(3.9)) sound('loom');
    if (clock.passed(S.run[0])) sound('steps');
    if (clock.passed(S.wave[0])) sound('hello');
    if (clock.passed(S.horn)) sound('horn');
    if (clock.passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2.4, 0, 0xffd23a); }
  }

  function work(n) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], cheer = hold(n, I.cheer, .7), travel = boy.travel;
    Object.assign(travel, { weight: 1, x: 0, z: 0, yaw: L.christopher.yaw, cheer });
    if (now === 'boat') { // up goes his little ship, round and round he sails it
      const up = hold(n, I.lift, .8), turn = TAU * smooth(part(n, I.spin));
      Object.assign(travel, { lift: up, yaw: L.christopher.yaw + turn });
      toys.boat.visible = up > .02;
      const rise = smooth(part(n, [I.lift[0], I.lift[0] + .8])) - smooth(part(n, [I.lift[1], I.lift[1] + .8]));
      toys.boat.position.set(Math.sin(travel.yaw) * .62, lerp(.9, 2.1, rise) + .08 * Math.sin(n * 4) * up, Math.cos(travel.yaw) * .62);
      toys.boat.rotation.set(0, travel.yaw - Math.PI / 2, .18 * Math.sin(n * 3.4) * up); toys.boat.scale.setScalar(.001 + .999 * up);
      if (trick.passed(I.lift[0])) sound('boat');
      if (trick.passed(2.4) || trick.passed(4)) sparkle(toys.boat.position.x, 1.8, toys.boat.position.z, 0xbfe8ff, 10);
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.6, 0, 0xffd23a); }
    } else if (now === 'gulls') { // crumbs fly, and three hungry friends drop in
      travel.throw = hold(n, I.throw, .6);
      const near = smooth(part(n, I.come)) * (1 - smooth(part(n, I.go)));
      toys.gulls.forEach(({ one, wings }, i) => {
        const a = i / 3 * TAU + .7 + .35 * n, r = lerp(12, 1.7, near);
        one.visible = n > I.come[0] - .1 && n < I.go[1]; one.position.set(Math.sin(a) * r, lerp(7, 1.5 + .45 * i + .12 * Math.sin(n * 3 + i), near), Math.cos(a) * r); one.rotation.y = a + Math.PI / 2;
        for (const { wing, s } of wings) wing.rotation.z = s * .6 * Math.sin(n * 7 + i);
      });
      if (trick.passed(.6) || trick.passed(1.6)) sparkle(.3, 1.6, .7, 0xffd890, 12);
      if (trick.passed(I.come[0])) sound('gulls');
      if (trick.passed(I.go[0])) sound('flap');
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else { // ahoy! the ship dips and blows its horn
      const back = smooth(part(n, [I.turn[0], I.turn[0] + 1])) * (1 - smooth(part(n, [I.turn[1], I.turn[1] + 1])));
      Object.assign(travel, { yaw: L.christopher.yaw + (Math.PI - L.christopher.yaw) * back, wave: hold(n, I.wave, .7) });
      friends.state.salute = hold(n, I.salute, .7);
      if (trick.passed(I.wave[0])) sound('hello');
      if (trick.passed(I.salute[0])) { sound('horn'); sparkle(HARBOUR_PLACES.ship[0], 6.5, HARBOUR_PLACES.ship[1], 0xffe07a, 20); }
      if (trick.passed(I.cheer[0])) sound('cheer');
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step);
    else if (trick.update(step) >= 0 && trick.active) work(trick.t);
    for (const thing of [boy, mother, father, crowd, friends, sea, sky, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, trick, boy, mother, father, crowd, friends, sea, sky]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; heading = 0; calm(); update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.harbour, tapTargets: [
    { ...targetOf(boy), cinematic: story.cinematic, onTap: story.onTap },
    ...[mother, father, ...crowd.targets, ...friends.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
