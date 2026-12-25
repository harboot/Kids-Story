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
import { DECK_PLACES, createDeckFriends, friendsGround } from './deck-friends.js';
import { MASTS, createDeck } from './deck.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { shapesOf } from './props.js';
import { DECK_FOLK } from './townsfolk.js';

// Scene 6, "Where Is the Land?" (the Atlantic, September and October 1492): the sailors shake
// their heads and want to go home, Christopher asks them to hold on, birds fly by, night
// falls, and at last Rodrigo de Triana shouts "Land!". Every tap on Christopher is the next:
// cheering up the crew, looking at the North Star, writing in the log.
export const DECK_LAYOUT = Object.freeze({ christopher: Object.freeze({ x: 0, z: 0, yaw: .1 }), start: Object.freeze({ x: 1.6, z: 5 }) });
const L = DECK_LAYOUT;
export const DECK_STEPS = Object.freeze({ grumble: [.4, 6], walk: [2.4, 5], ask: [5, 7], birds: [6, 9], night: [6.6, 9.6], shout: [10, 12.8], land: [10.2, 11.6], turn: 10.3, cheer: [11.4, 13], settle: 13.8 });
const S = DECK_STEPS;
const folkGround = crowdGround(DECK_FOLK);
export const deckGround = (x, z) => Math.max(friendsGround(x, z), folkGround(x, z));
export const DECK_POSE = christopherPose([0, 0, 0], { orbitGround: deckGround });
export const DECK_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 3, -10], angle: -.3, distance: 13, height: 2 }, // only sea
    { t: 3, look: [-2.6, 1.3, .6], angle: .6, distance: 5.6, height: 1.3 }, // the unhappy sailors
    { t: 6, look: [0, 1.6, 0], angle: .15, distance: 5, height: .9 }, // hold on
    { t: 8.6, look: [5, 6, -14], angle: -.1, distance: 9, height: .6 }, // birds, and the night
    { t: 10.6, look: [-4.4, 5, -5], angle: .5, distance: 7, height: 1 }, // Rodrigo
    { t: 12.4, look: [0, 1.6, 0], angle: .1, distance: 5.6, height: 1.4 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['crew', 'star', 'log']),
  crew: Object.freeze({ end: 7.6, wave: [.5, 3.4], cheer: [2.6, 5.6] }),
  star: Object.freeze({ end: 8, lift: [.6, 5.4], twinkle: [2, 5.6], cheer: [6.2, 7.2] }),
  log: Object.freeze({ end: 7.8, bow: [.6, 3], nod: [3.4, 5.4], cheer: [6, 6.9] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  crew: view(7.8, { t: 1.8, look: [-1.4, 1.5, 0], angle: .35, distance: 6, height: 1.2 }, { t: 5, look: [0, 1.6, -1], angle: -.25, distance: 7, height: 2 }),
  star: view(8.2, { t: 2, look: [0, 3.4, -6], angle: .1, distance: 8, height: .4 }, { t: 5.4, look: [0, 6, -12], angle: -.15, distance: 11, height: -.4 }),
  log: view(8, { t: 1.8, look: [.8, 1.3, -.6], angle: -.2, distance: 5, height: 1.4 }, { t: 5.2, look: [.4, 1.6, 0], angle: .3, distance: 5.4, height: 1.2 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

export function createDeckScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'deck'), ...DECK_POSE, renderScene: scene, intro: DECK_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const lights = setupSceneLighting(THREE, scene, { sky: 0xffc890, fog: [50, 130], hemisphere: [0xffe8d0, 0x8a6a58, 2.1], sun: { color: 0xffb070, intensity: 2.1, position: [6, 8, 4] } });
  const sound = createStorySound(audio), deck = createDeck(THREE, scene, kit, lights);
  const friends = createDeckFriends(THREE, scene, kit, { sound });
  const man = createPerson(THREE, scene, kit, 'mapman', { ...L.christopher, sound });
  const crowd = createCrowd(THREE, scene, kit, DECK_FOLK, { sound });
  const nest = addGroup(THREE, scene, 'Lookout nest', MASTS.lookout[0], MASTS.top, MASTS.lookout[1]);
  const rodrigo = createPerson(THREE, nest, kit, 'rodrigo', { yaw: .7, sound, cue: 'land' });
  const sparkles = createSparkles(THREE, scene, { count: 60 });
  // The North Star, which shines when he measures it.
  const north = addGroup(THREE, scene, 'North Star', 0, 17, -34), n = shapesOf(THREE, kit)(north);
  for (const [w, h] of [[2.4, .22], [.22, 2.4]]) n.box(0xfff6c0, 0, 0, 0, w, h, .1); n.ball(0xffffff, 0, 0, 0, .45);
  north.traverse(part3d => { if (part3d.isMesh) part3d.material = new THREE.MeshBasicMaterial({ color: 0xfff6c0, fog: false }); });
  const walk = createPathMover([[L.start.x, 0, L.start.z], [1, 0, 2.2], [0, 0, 0]]);
  const unhappy = crowd.targets.filter(person => person.id === 'grumbler' || person.id === 'grumpy'), crew = crowd.targets;

  const clock = createStoryClock({ settle: S.settle, reducedMotion, onSettle: calm });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => clock.settled && !trick.active;
  let next = 0, now = TRICKS.order[0], heading = Math.PI;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint });
  function calm() {
    resetTravel(man.travel); man.update(0);
    for (const person of [...unhappy, rodrigo]) Object.assign(person.travel, { no: 0, cheer: 0, wave: 0 });
    for (const person of crew) person.travel.cheer = 0;
    const done = clock.settled ? 1 : 0;
    deck.setNight(done); deck.setLand(done); friends.state.flock = done; north.visible = false;
  }

  function opening(t, dt) {
    const way = walk.progress(smooth(part(t, S.walk)));
    const facing = t < S.walk[1] - .3 ? way.yaw : t < S.ask[1] ? -1.2 : t < S.turn ? L.christopher.yaw : -2.4;
    heading = turnToward(heading, t > S.cheer[0] ? L.christopher.yaw : facing, dt);
    Object.assign(man.travel, { weight: 1, x: way.position[0], z: way.position[2], yaw: heading, walk: hold(t, [S.walk[0], S.walk[1] - .3], .3),
      wave: hold(t, S.ask, .7), cheer: hold(t, S.cheer, .7) });
    for (const person of unhappy) person.travel.no = hold(t, S.grumble, .7);
    for (const person of crew) person.travel.cheer = hold(t, S.cheer, .7);
    rodrigo.travel.wave = hold(t, S.shout, .6);
    friends.state.flock = smooth(part(t, S.birds));
    deck.setNight(smooth(part(t, S.night))); deck.setLand(smooth(part(t, S.land)));
    if (clock.passed(.1)) sound('swell');
    if (clock.passed(S.grumble[0] + .4)) sound('grumble');
    if (clock.passed(S.walk[0])) sound('steps');
    if (clock.passed(S.birds[0] + .6)) sound('birds');
    if (clock.passed(S.night[0] + 1)) sound('stars');
    if (clock.passed(S.shout[0])) { sound('land'); sparkle(MASTS.lookout[0], MASTS.top + 2.4, MASTS.lookout[1], 0xffe07a, 22); }
    if (clock.passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2.8, 0, 0xffd23a); }
  }

  function work(time) {
    if (time >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], cheer = hold(time, I.cheer, .9), travel = man.travel;
    Object.assign(travel, { weight: 1, x: 0, z: 0, yaw: L.christopher.yaw, cheer });
    if (now === 'crew') { // hold on a little longer
      travel.yaw = L.christopher.yaw - 1.3 * hold(time, I.wave, .9);
      travel.wave = hold(time, I.wave, .9);
      for (const person of crew) person.travel.cheer = cheer;
      if (trick.passed(I.wave[0])) sound('hello');
      if (trick.passed(I.cheer[0])) { sound('cheer'); for (const x of [-3.4, 3.4]) sparkle(x, 2.6, 0, 0xff9ac0, 12); }
    } else if (now === 'star') { // the North Star shows how far south or north
      travel.lift = .55 * hold(time, I.lift, .8); travel.yaw = L.christopher.yaw + 2.9 * hold(time, [I.lift[0], I.lift[1]], 1.2);
      const shine = hold(time, I.twinkle, .9);
      north.visible = shine > .02; north.scale.setScalar(.001 + shine * (1 + .18 * Math.sin(time * 7)));
      if (trick.passed(I.twinkle[0])) { sound('stars'); sparkle(0, 17, -33, 0xffffff, 24); }
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else { // one more day written down
      Object.assign(travel, { bow: .5 * hold(time, I.bow, .7), nod: hold(time, I.nod, .6) });
      travel.yaw = L.christopher.yaw + 2 * hold(time, I.bow, .9);
      if (trick.passed(I.bow[0])) sound('quill');
      if (trick.passed(I.nod[0])) { sound('clink'); sparkle(DECK_PLACES.log[0], 1.8, DECK_PLACES.log[1], 0xffe07a, 12); }
      if (trick.passed(I.cheer[0])) sound('cheer');
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step);
    else if (trick.update(step) >= 0 && trick.active) work(trick.t);
    for (const thing of [man, rodrigo, crowd, friends, deck.sea, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, trick, man, rodrigo, crowd, friends, deck.sea]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; heading = Math.PI; calm(); update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  const plain = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
  return template.complete({ update, reset, music: MUSIC.deck, tapTargets: [
    { id: 'christopher', object: man.object, hit: man.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...[rodrigo, ...crowd.targets, ...friends.targets].map(plain),
  ].map(toTapTarget) });
}
