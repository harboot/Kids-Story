import { createSparkles } from '../../core/effects/sparkles.js';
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
import { createIsland } from './island.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { REEF_PLACES, createNight, createReefFriends, friendsGround } from './reef-friends.js';
import { REEF_FOLK } from './townsfolk.js';

// Scene 8, "Help from Guacanagarí" (Hispaniola, Christmas night 1492): the Santa María runs
// onto a reef, Christopher asks for help, and Guacanagarí sends his people: canoes go to the
// ship and the cargo comes ashore piece by piece. Every tap on Guacanagarí is the next: more
// canoes, a look at what was saved, a greeting between the two leaders.
export const REEF_LAYOUT = Object.freeze({ cacique: Object.freeze({ x: 0, z: 0, yaw: .1 }), start: Object.freeze({ x: 2.4, z: 1.6 }), friend: Object.freeze({ x: -2, z: -.4 }), ashore: Object.freeze({ x: -2.4, z: -8 }) });
const L = REEF_LAYOUT;
export const REEF_STEPS = Object.freeze({ lean: [1.6, 3.6], come: [2.6, 5.6], ask: [5.4, 7.6], send: [7.4, 9.4], save: [8.6, 12.6], thank: [11.4, 13.2], settle: 13.8 });
const S = REEF_STEPS;
const folkGround = crowdGround(REEF_FOLK);
export const reefGround = (x, z) => Math.max(friendsGround(x, z), folkGround(x, z), Math.hypot(x - L.friend.x, z - L.friend.z) < .8 ? 2.3 : -1);
export const REEF_POSE = christopherPose([0, 0, 0], { orbitGround: reefGround });
export const REEF_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-3, 3, -14], angle: .2, distance: 13, height: 2.4 }, // the ship by moonlight
    { t: 3, look: [-4, 2.4, -18], angle: -.2, distance: 12, height: 1.6 }, // it leans on the reef
    { t: 6, look: [-1.4, 1.4, -1.6], angle: .4, distance: 5.8, height: 2.9 }, // help, please
    { t: 8.4, look: [0, 1.5, 0], angle: .15, distance: 5, height: 2.2 }, // Guacanagarí sends his people
    { t: 10.8, look: [3, 1, -9], angle: -.35, distance: 10, height: 4 }, // canoes and cargo
    { t: 12.6, look: [-.4, 1.4, 0], angle: .1, distance: 5.6, height: 1.8 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['canoes', 'cargo', 'friends']),
  canoes: Object.freeze({ end: 7.6, wave: [.5, 3.6], hurry: [1, 6] }),
  cargo: Object.freeze({ end: 7.8, lift: [.6, 4.2], stack: [1, 5.6], cheer: [5.6, 6.8] }),
  friends: Object.freeze({ end: 7.4, bow: [.6, 3.4], nod: [3.4, 5], wave: [5, 6.4] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  canoes: view(7.8, { t: 2, look: [1, 1.2, -9], angle: .2, distance: 9, height: 3.6 }, { t: 5.2, look: [2, 1, -12], angle: -.25, distance: 10, height: 4 }),
  cargo: view(8, { t: 2, look: [5, 1.3, -5], angle: -.5, distance: 6.4, height: 2.6 }, { t: 5.4, look: [6.4, 1.2, -6.4], angle: -.15, distance: 6, height: 2.6 }),
  friends: view(7.6, { t: 1.8, look: [-1, 1.5, -.2], angle: .3, distance: 5, height: 1.4 }, { t: 5, look: [-.8, 1.6, -.2], angle: -.3, distance: 5.6, height: 1.6 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
const face = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);

export function createReefScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'reef'), ...REEF_POSE, renderScene: scene, intro: REEF_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x1c2c58, fog: [46, 125], fogColor: 0x25386a, hemisphere: [0xb8ccff, 0x6a5a58, 2], sun: { color: 0xd0dcff, intensity: 1.6, position: [6, 9, -4] } });
  const sound = createStorySound(audio), { sea } = createIsland(THREE, scene, kit, { dim: .82 });
  createNight(THREE, scene);
  const friends = createReefFriends(THREE, scene, kit, { sound });
  const chief = createPerson(THREE, scene, kit, 'cacique', { ...L.cacique, sound });
  const columbus = createPerson(THREE, scene, kit, 'mapman', { x: L.ashore.x, z: L.ashore.z, sound });
  const crowd = createCrowd(THREE, scene, kit, REEF_FOLK, { sound });
  const sparkles = createSparkles(THREE, scene, { count: 60 });
  const come = createPathMover([[L.ashore.x, 0, L.ashore.z], [-3.2, 0, -4], [L.friend.x, 0, L.friend.z]]);
  const walk = createPathMover([[L.start.x, 0, L.start.z], [1, 0, .6], [0, 0, 0]]);

  const clock = createStoryClock({ settle: S.settle, reducedMotion, onSettle: calm });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => clock.settled && !trick.active;
  let next = 0, now = TRICKS.order[0], heading = -1.6;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint });
  const place = (person, mover, k, yaw, walking) => { const way = mover.progress(k); Object.assign(person.travel, { weight: 1, x: way.position[0], z: way.position[2], yaw: walking > .05 ? way.yaw : yaw, walk: walking }); };
  const beside = () => place(columbus, come, 1, face(L.friend, L.cacique), 0);
  function calm() {
    resetTravel(chief.travel); resetTravel(columbus.travel);
    Object.assign(friends.state, { tilt: 1, saved: clock.settled ? 1 : 0, hurry: 0 });
    if (clock.settled) beside();
    chief.update(0); columbus.update(0);
  }

  function opening(t, dt) {
    const way = walk.progress(smooth(part(t, [S.lean[0], S.come[1]])));
    const walking = hold(t, [S.lean[0], S.come[1] - .3], .5);
    const facing = walking > .05 ? way.yaw : t < S.lean[0] ? -2.6 : t < S.send[0] ? face(L.cacique, L.friend) : t < S.thank[0] ? 2.5 : L.cacique.yaw;
    heading = turnToward(heading, facing, dt);
    Object.assign(chief.travel, { weight: 1, x: way.position[0], z: way.position[2], yaw: heading, walk: walking, wave: hold(t, S.send, .8), nod: hold(t, [S.ask[0] + .6, S.ask[1]], .6) });
    place(columbus, come, smooth(part(t, S.come)), face(L.friend, L.cacique), hold(t, [S.come[0], S.come[1] - .3], .5));
    Object.assign(columbus.travel, { wave: hold(t, S.ask, .8), bow: .5 * hold(t, S.thank, .8) });
    Object.assign(friends.state, { tilt: smooth(part(t, S.lean)), saved: part(t, S.save), hurry: hold(t, S.save, 1) });
    if (clock.passed(.1)) sound('surf');
    if (clock.passed(S.lean[0])) sound('creak');
    if (clock.passed(S.come[0])) sound('steps');
    if (clock.passed(S.send[0])) sound('conch');
    if (clock.passed(S.save[0])) sound('paddle');
    if (clock.passed(S.save[1])) { sound('drum'); sparkle(REEF_PLACES.cargo[0], 2.4, REEF_PLACES.cargo[1], 0xffe07a, 20); }
  }

  function work(time) {
    if (time >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], travel = chief.travel;
    beside();
    Object.assign(travel, { weight: 1, x: 0, z: 0, yaw: L.cacique.yaw });
    if (now === 'canoes') { // one more trip to the ship
      travel.yaw = L.cacique.yaw + 2.7 * hold(time, I.wave, 1.1); travel.wave = hold(time, I.wave, .9);
      friends.state.hurry = hold(time, I.hurry, 1.2);
      if (trick.passed(I.wave[0])) sound('conch');
      if (trick.passed(I.hurry[0])) sound('paddle');
      if (trick.passed(I.hurry[0] + 2)) { sound('paddle'); sparkle(REEF_PLACES.canoes[0], 1.6, REEF_PLACES.canoes[1], 0x8ae0ff, 16); }
    } else if (now === 'cargo') { // everything is here, nothing is lost
      travel.yaw = L.cacique.yaw + 2.1 * hold(time, [I.lift[0], I.lift[1]], 1); travel.lift = .45 * hold(time, I.lift, .9); travel.cheer = hold(time, I.cheer, .9);
      friends.state.saved = 1 - hold(time, I.stack, 1) + part(time, [I.stack[0] + 1, I.stack[1]]) * hold(time, I.stack, 1);
      if (trick.passed(I.stack[0])) sound('barrels');
      if (trick.passed(I.stack[1] - .6)) sparkle(REEF_PLACES.cargo[0], 2.4, REEF_PLACES.cargo[1], 0xffe07a, 20);
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else { // thank you, friend
      const turned = hold(time, [I.bow[0], I.wave[0]], .9);
      travel.yaw = L.cacique.yaw + (face(L.cacique, L.friend) - L.cacique.yaw) * turned; travel.nod = hold(time, I.nod, .6); travel.wave = hold(time, I.wave, .7);
      columbus.travel.bow = .55 * hold(time, I.bow, .9);
      if (trick.passed(I.bow[0])) sound('bow');
      if (trick.passed(I.nod[0])) { sound('drum'); sparkle(-1, 2.6, -.2, 0xff9ac0, 14); }
      if (trick.passed(I.wave[0])) sound('hello');
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step);
    else if (trick.update(step) >= 0 && trick.active) work(trick.t);
    for (const thing of [chief, columbus, crowd, friends, sea, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, trick, chief, columbus, crowd, friends, sea]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; heading = -1.6; calm(); update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  const plain = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
  return template.complete({ update, reset, music: MUSIC.reef, tapTargets: [
    { id: 'guacanagari', object: chief.object, hit: chief.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...[{ ...columbus, id: 'stranger', onTap: () => columbus.onTap() }, ...crowd.targets, ...friends.targets].map(plain),
  ].map(toTapTarget) });
}
