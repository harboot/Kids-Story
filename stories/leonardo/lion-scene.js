import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span } from '../../core/story-timeline.js';
import { FAR } from '../../core/outside.js';
import { createStorySound } from './audio.js';
import { leonardoPose } from './camera.js';
import { GARDEN, GARDEN_PLACES, createGarden, createGardenFriends, createMemories } from './garden.js';
import { createLion } from './lion.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { createPortrait } from './portrait.js';
import { TAU, shapesOf } from './props.js';
import { createRico } from './rico.js';

// Scene 10, "The Lion Full of Flowers": an evening in the garden at Amboise, 1516 to 1519.
// Old Leonardo's clockwork lion walks up by itself and opens: it is full of lilies, and
// the king is delighted. Pictures of his life shine in the sky. Every tap on him is the
// next: the lion walks again, petals fly, the memories circle.
export const LION_LAYOUT = Object.freeze({
  leonardo: Object.freeze({ x: 0, z: 0, yaw: .15 }), rico: Object.freeze({ x: 1.6, y: .5, z: .9, yaw: -.6 }),
  king: Object.freeze({ x: 2.3, z: -1.3, yaw: -.55 }), painting: Object.freeze({ x: 4.2, z: -3.4, yaw: -.5 }),
  lion: Object.freeze({ x: -2.3, z: -.8, yaw: .65 }), lionFrom: Object.freeze({ x: -5.4, z: -5 }),
});
const L = LION_LAYOUT;
export const LION_STEPS = Object.freeze({ walk: [1.8, 6], open: [6.4, 7.8], recall: [8.4, 11], cheer: [11.6, 12.8], settle: 13.8 });
const S = LION_STEPS;
export const lionGround = (x, z) => Math.max(
  z < GARDEN.house + 2 ? 9 : 0, Math.abs(x) > 8 ? 5 : 0, Math.abs(Math.abs(x) - 5) < .7 && z < 0 && z > -9 ? 4.2 : 0,
  Math.hypot(x - L.lion.x, z - L.lion.z) < 1.7 ? 2.7 : 0, Math.hypot(x - L.king.x, z - L.king.z) < .9 ? 2.8 : 0,
  Math.hypot(x - L.painting.x, z - L.painting.z) < 1.2 ? 3.1 : 0, Math.hypot(x - GARDEN_PLACES.table[0], z - GARDEN_PLACES.table[1]) < 1 ? 1.3 : 0);
export const LION_POSE = leonardoPose([0, 0, 0], { orbitGround: lionGround });
export const LION_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 4, -12], angle: .1, distance: 14, height: -1 }, // the house in the evening
    { t: 2.4, look: [-3.6, 1.2, -3], angle: .35, distance: 6.4, height: 1 }, // here comes the lion
    { t: 5.4, look: [-2.5, 1.2, -1.2], angle: .55, distance: 4.6, height: .7 },
    { t: 7.8, look: [-2.2, 1.2, -.6], angle: .65, distance: 3.8, height: .6 }, // full of flowers
    { t: 10, look: [0, 5, -9], angle: 0, distance: 13, height: -2.5 }, // a long, wondering life
    { t: 12.2, look: [0, 1.6, -.6], angle: .05, distance: 6, height: 1 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['lion', 'flowers', 'memories']),
  lion: Object.freeze({ end: 8, shut: [.2, 4.6], back: [1.2, 2.8], come: [3, 4.8], cheer: [6, 7.2] }),
  flowers: Object.freeze({ end: 8, petals: [.5, 5.6], turn: [1.2, 5.4], cheer: [1.4, 5] }),
  memories: Object.freeze({ end: 8, circle: [.4, 5.8], gaze: [.6, 5.6], point: [1, 3.6], cheer: [6, 7.2] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  lion: view(8.2, { t: 1.8, look: [-2.6, 1.2, -1.4], angle: .5, distance: 5.6, height: .9 }, { t: 5.6, look: [-2.3, 1.2, -.8], angle: .65, distance: 4.2, height: .7 }),
  flowers: view(8.2, { t: 1.8, look: [-.8, 1.8, -.4], angle: .15, distance: 6, height: .8 }, { t: 5.6, look: [-.8, 1.8, -.4], angle: -.2, distance: 6, height: 1 }),
  memories: view(8.2, { t: 1.8, look: [0, 5, -8], angle: .1, distance: 12, height: -2 }, { t: 5.6, look: [0, 5.4, -9], angle: -.15, distance: 12.5, height: -2.4 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
const lerp = (a, b, k) => a + (b - a) * k;

export function createLionScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'lion'), ...LION_POSE, framing: { far: FAR }, renderScene: scene, intro: LION_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x4a4a8a, fog: [45, 115], fogColor: 0x8a6a90, hemisphere: [0xffe0c8, 0x5a5a6a, 1.8], sun: { color: 0xffb478, intensity: 1.6, position: [-6, 7, 8] } });
  const sound = createStorySound(audio);
  createGarden(THREE, scene, kit);
  const friends = createGardenFriends(THREE, scene, kit, { sound }), memories = createMemories(THREE, scene, kit, { sound });
  const man = createPerson(THREE, scene, kit, 'elder', { ...L.leonardo, sound });
  const king = createPerson(THREE, scene, kit, 'king', { ...L.king, sound });
  const painting = createPortrait(THREE, scene, kit, { ...L.painting, sound });
  const stool = shapesOf(THREE, kit)(addGroup(THREE, scene, 'Stone', L.rico.x, 0, L.rico.z));
  stool.pipe(0xc8c0b0, 0, .24, 0, .42, .5, .48, 10);
  const rico = createRico(THREE, scene, kit, { ...L.rico, sound });
  const lion = createLion(THREE, scene, kit, { sound });
  const sparkles = createSparkles(THREE, scene, { count: 70 });
  const petals = Array.from({ length: 24 }, (_, i) => { const petal = addGroup(THREE, scene, 'Petal'), p = shapesOf(THREE, kit)(petal); p.ball(i % 4 ? 0xffffff : 0xffd8e8, 0, 0, 0, .09, .14, .02); return petal; });
  const way = { x: L.lion.x - L.lionFrom.x, z: L.lion.z - L.lionFrom.z }, far = Math.hypot(way.x, way.z);
  /** The lion `along` its path: 0 far away, 1 before them. */
  function place(along, walking) {
    lion.object.position.set(lerp(L.lionFrom.x, L.lion.x, along), 0, lerp(L.lionFrom.z, L.lion.z, along));
    lion.object.rotation.y = L.lion.yaw; lion.step = along * far; lion.walking = walking;
  }

  const clock = createStoryClock({ settle: S.settle, reducedMotion, onSettle: calm });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => clock.settled && !trick.active;
  let next = 0, now = TRICKS.order[0];
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.4, tint });
  const onLion = () => sparkle(L.lion.x + .5, 1.6, L.lion.z + .7, 0xfff2a8, 18);
  const people = [man, king];
  function calm() {
    place(1, 0); lion.open = 1; memories.recall = 1; rico.look = rico.hop = rico.copy = 0; for (const one of petals) one.visible = false;
    for (const who of people) { Object.assign(who.travel, { weight: 0, walk: 0, point: 0, cheer: 0, wave: 0, nod: 0, gaze: 0, startle: 0 }); who.update(0); }
  }
  const stand = (who, at, more) => Object.assign(who.travel, { weight: 1, x: at.x, z: at.z, yaw: at.yaw, ...more });

  function opening(t) {
    place(smooth(part(t, S.walk)), hold(t, [S.walk[0], S.walk[1] - .5], .5));
    lion.open = smooth(part(t, S.open));
    memories.recall = smooth(part(t, S.recall));
    stand(man, L.leonardo, { point: hold(t, [2.6, 4.4], .7), nod: hold(t, [8, 8.6], .5), gaze: hold(t, [9, 10.6], .7), cheer: hold(t, S.cheer, .7) });
    stand(king, L.king, { startle: hold(t, [7, 8], .5), nod: hold(t, [3, 5.6], .7), gaze: hold(t, [9, 10.6], .7), cheer: hold(t, S.cheer, .7) });
    rico.look = hold(t, [1.8, 10.8], .7); rico.hop = hold(t, [7.2, 8.6], .5); rico.copy = hold(t, S.cheer, .6);
    if (clock.passed(.1)) sound('evening');
    if (clock.passed(S.walk[0]) || clock.passed(4)) sound('clockwork');
    if (clock.passed(S.open[0])) sound('latch');
    if (clock.passed(S.open[0] + .7)) { sound('angel'); onLion(); }
    if (clock.passed(S.recall[0])) { sound('magic'); sparkle(0, 7, -9, 0xfff2a8, 22); }
    if (clock.passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2.8, 0, 0xffd23a); }
  }

  function work(n) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], cheer = hold(n, I.cheer, .7);
    stand(man, L.leonardo, { cheer }); stand(king, L.king, { cheer });
    if (now === 'lion') { // it shuts, steps back, walks up again and opens
      const back = smooth(part(n, I.back)) - smooth(part(n, I.come));
      place(1 - .55 * back, Math.max(hold(n, [I.back[0], I.back[1] - .4], .4), hold(n, [I.come[0], I.come[1] - .4], .4)));
      lion.open = 1 - hold(n, I.shut, .8); king.travel.nod = hold(n, [1.6, 4.4], .7); rico.look = hold(n, I.shut, .7); rico.hop = cheer;
      if (trick.passed(I.back[0]) || trick.passed(I.come[0])) sound('clockwork');
      if (trick.passed(I.shut[1])) sound('latch');
      if (trick.passed(5.4)) { sound('angel'); onLion(); }
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else if (now === 'flowers') { // white petals dance round him
      const out = hold(n, I.petals, 1.2);
      man.travel.yaw = L.leonardo.yaw + TAU * smooth(part(n, I.turn)); rico.copy = cheer;
      petals.forEach((one, i) => {
        const a = i / petals.length * TAU + 1.1 * n;
        one.visible = out > .02; one.position.set(lerp(L.lion.x + .5, Math.sin(a) * 1.7, out), lerp(1, 1.8 + 1.1 * Math.sin(i * 2.4 + n * 1.6), out), lerp(L.lion.z + .7, Math.cos(a) * 1.7, out));
        one.rotation.set(.5 * Math.sin(n * 3 + i), a, .8 * Math.sin(n * 2 + i)); one.scale.setScalar(.001 + .999 * out);
      });
      if (trick.passed(I.petals[0])) { sound('flutter'); onLion(); }
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else { // he remembers all the things he wondered about
      man.travel.gaze = hold(n, I.gaze, .8); man.travel.point = hold(n, I.point, .7); king.travel.gaze = man.travel.gaze; rico.look = man.travel.gaze; rico.hop = cheer;
      memories.recall = 1; if (trick.passed(I.circle[0]) || trick.passed(3.2)) { memories.onTap(); sound('magic'); }
      if (trick.passed(2)) sparkle(0, 7, -9, 0xfff2a8, 22);
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.8, 0, 0xffd23a, 18); }
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t);
    else if (trick.update(step) >= 0 && trick.active) work(trick.t);
    for (const thing of [...people, lion, painting, memories, friends, rico, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, trick, ...people, lion, painting, memories, friends, rico]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; calm(); update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.lion, tapTargets: [
    { ...targetOf(man), cinematic: story.cinematic, onTap: story.onTap },
    ...[king, lion, painting, memories, rico, ...friends.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
