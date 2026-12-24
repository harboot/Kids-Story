import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { aladdinPose } from './camera.js';
import { createCharacter } from './cast.js';
import { CAVERN, TREE_ORDER, cavernGround, createCavern, lit } from './cavern.js';
import { createCrystalRing, createJewelButterfly, createLampRays } from './jewels.js';
import { createLamp } from './lamp.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { TAU, arc } from './props.js';

// Scene 3, "The Jewel Garden": Aladdin tiptoes into the cave, the jewel trees light up one
// after another, and he finds the old lamp on its stand. From then on the lamp lies on his
// right hand. Every tap on him is the next surprise: jewels gather into a great butterfly,
// a ring of crystals plays a tune while he turns round, and the lamp throws coloured light.
export const GARDEN_LAYOUT = Object.freeze({ aladdin: Object.freeze({ x: 0, z: 0, yaw: .1 }), way: Object.freeze([[5.2, 6.2], [2.9, 3.5], [.9, 1.9]]) });
const L = GARDEN_LAYOUT;
export const GARDEN_STEPS = Object.freeze({
  walk: [0, 3], lights: 2.7, wonder: [3, 5.4], close: [5.5, 6.8], reach: [6.9, 8.2], take: [7.5, 8.5], lift: [8.8, 11.2], nod: [11.7, 12.6], settle: 13.4,
});
const S = GARDEN_STEPS, GLOW = .5, SIZE = .62;
export const gardenGround = cavernGround;
export const GARDEN_POSE = aladdinPose([L.aladdin.x, L.aladdin.z], { orbitGround: gardenGround });
export const GARDEN_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 2.8, -6], angle: .2, distance: 12.6, height: 2.6 }, // the dark garden
    { t: 2.4, look: [1.4, 1.5, 1.8], angle: .25, distance: 5.6, height: 1.1 },
    { t: 4.4, look: [.4, 2.9, -4], angle: .1, distance: 9.8, height: .5 }, // the trees light up
    { t: 6.8, look: [-.6, 1.3, 0], angle: .3, distance: 5.2, height: 1 },
    { t: 8.2, look: [-.6, 1.3, -.2], angle: .15, distance: 4.3, height: .8 }, // the old lamp
    { t: 10, look: [0, 2, 0], angle: -.12, distance: 5.4, height: -.2 },
    { t: 12.2, look: [0, 1.4, 0], angle: .05, distance: 4.9, height: 1.2 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['butterfly', 'crystals', 'rays']),
  butterfly: Object.freeze({ end: 8.6, gather: [.2, 2.8], scatter: [6.2, 8.4], gaze: [1.2, 6.8] }),
  crystals: Object.freeze({ end: 8.4, rise: [.1, 1.5], play: [1.5, 6.3], turn: [1.6, 6.2], sink: [6.5, 7.9], cheer: [6.7, 7.4] }),
  rays: Object.freeze({ end: 8.2, lift: [.1, 7.4], shine: [.9, 7], gaze: [1.4, 6] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  butterfly: view(8.8, { t: 2.2, look: [0, 2.5, 0], angle: .2, distance: 6.2, height: -.5 }, { t: 5.8, look: [0, 2.5, 0], angle: -.2, distance: 6, height: -.4 }),
  crystals: view(8.6, { t: 1.6, look: [0, 1.1, 0], angle: .3, distance: 6, height: 1.9 }, { t: 5.8, look: [0, 1.1, 0], angle: -.3, distance: 5.8, height: 1.7 }),
  rays: view(8.4, { t: 1.8, look: [0, 1.8, -.8], angle: .2, distance: 7, height: 1.6 }, { t: 5.8, look: [0, 1.8, -.8], angle: -.25, distance: 7, height: 1.3 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

export function createJewelGardenScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'jewel-garden'), ...GARDEN_POSE, renderScene: scene, intro: GARDEN_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x3c2f80, fog: [20, 70], fogColor: 0x6a50b0, hemisphere: [0xfff0fa, 0x9070c8, 2.2], sun: { color: 0xffe4b8, intensity: 1.9, position: [3, 10, 7] } });
  const sound = createStorySound(audio), cavern = createCavern(THREE, scene, kit, { sound }), hero = createCharacter(THREE, scene, kit, 'aladdin', { ...L.aladdin, sound });
  const lamp = createLamp(THREE, scene, kit), butterfly = createJewelButterfly(THREE, scene), ring = createCrystalRing(THREE, scene), rays = createLampRays(THREE, scene); lamp.scale.setScalar(SIZE);
  const sparkles = createSparkles(THREE, scene, { count: 80, name: 'Jewel sparkles' }), spot = new THREE.Vector3(), sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(spot.set(x, y, z), { amount, spread: .9, speed: .7, size: .1, life: 1.2, tint });
  const way = createPathMover(L.way.map(([x, z]) => [x, 0, z])), near = L.way.at(-1), toLamp = Math.atan2(CAVERN.stand[0] - L.aladdin.x, CAVERN.stand[1] - L.aladdin.z);
  const right = new THREE.Vector3(), left = new THREE.Vector3(), stand = new THREE.Vector3(CAVERN.stand[0], CAVERN.standTop, CAVERN.stand[1]), held = new THREE.Vector3();
  let heading = 0, next = 0, now = TRICKS.order[0], taken = 0, over = 0, shine = 0;

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !hero.busy, onSettle() { resetTravel(hero.travel); rest(); } });
  const trick = createActionClock(Math.max(...TRICKS.order.map(name => TRICKS[name].end)), { onEnd() { resetTravel(hero.travel); rest(); } });
  const ready = () => clock.settled && !trick.active && !hero.busy;
  const hide = () => { butterfly.show(0); ring.show(0); rays.show(0); over = shine = 0; };
  /** After the opening: the trees glow and the lamp lies on his hand. */
  function rest() { hide(); taken = 1; cavern.beam = .55; cavern.lights.fill(GLOW); hero.travel.palm = 1; }

  function opening(t, dt) {
    const T = hero.travel, first = way.progress(smooth(span(t, S.walk))), close = smooth(span(t, S.close)), [x, , z] = first.position;
    heading = t < .05 ? first.yaw : turnToward(heading, t < S.walk[1] - .4 ? first.yaw : t < S.close[0] - .2 ? Math.PI + .5 : t < S.close[1] - .3 ? Math.atan2(-near[0], -near[1]) : t < S.lift[0] - .3 ? toLamp : L.aladdin.yaw, dt, 3.2);
    Object.assign(T, { weight: 1, x: x + (L.aladdin.x - near[0]) * close, z: z + (L.aladdin.z - near[1]) * close, yaw: heading, walk: Math.max(hold(t, [S.walk[0], S.walk[1] - .4], .35), .8 * hold(t, [S.close[0], S.close[1] - .3], .3)),
      lookUp: .8 * hold(t, S.wonder, .6), cheer: .7 * hold(t, [S.wonder[0] + .5, S.wonder[1] - .7], .69), nod: hold(t, S.nod, .4) });
    over = smooth(hold(t, S.lift, .7)); T.palm = smooth(span(t, S.reach) * 1.6) * (1 - over); T.toss = over; T.lookUp = Math.max(T.lookUp, .5 * over);
    taken = part(t, S.take); shine = hold(t, [S.lift[0] + .5, S.lift[1]], .7); rays.show(.8 * shine, t, held.toArray());
    cavern.beam = 1 - .45 * smooth(span(t, S.lift)); TREE_ORDER.forEach((_, n) => { cavern.lights[n] = Math.max(GLOW * lit(t, S.lights, n), hold(t, [S.lights + n * .42, S.lights + n * .42 + 1.6], .6)); });
    if (clock.passed(.1)) sound('cave');
    if (clock.passed(.2)) sound('steps');
    TREE_ORDER.forEach((id, n) => { if (clock.passed(S.lights + n * .42 + .05)) sound(`light${n}`); });
    if (clock.passed(S.wonder[0] + .7)) sound('gasp');
    if (clock.passed(S.take[0])) { sound('lampbell'); sparkle(CAVERN.stand[0], 1.4, CAVERN.stand[1], 0xffe07a); }
    if (clock.passed(S.lift[0] + .6)) { sound('glow'); sparkle(0, 2.8, 0, 0xffe07a, 24); }
    if (clock.passed(S.nod[0])) sound('hello');
  }

  function perform(n, dt) {
    const I = TRICKS[now], T = hero.travel, home = L.aladdin; if (n >= I.end) { trick.stop(); return; }
    heading = turnToward(heading, home.yaw, dt, 2.4); Object.assign(T, { weight: 1, x: home.x, z: home.z, yaw: heading, palm: 1 });
    if (now === 'butterfly') {
      T.lookUp = .9 * hold(n, I.gaze, .7); butterfly.show(part(n, I.gather) * (1 - part(n, I.scatter)), n); TREE_ORDER.forEach((_, i) => { cavern.lights[i] = Math.max(GLOW, hold(n, [.1, 2.4], .6)); });
      if (trick.passed(I.gather[0])) sound('jewels');
      if (trick.passed(I.gather[1])) { sound('butterfly'); sparkle(0, 3.4, 0, 0xffe07a, 22); }
      if (trick.passed(I.scatter[0])) sound('jewels');
    } else if (now === 'crystals') {
      const play = part(n, I.play); T.yaw = heading + TAU * smooth(span(n, I.turn)); T.walk = .5 * hold(n, I.turn, .5); T.nod = hold(n, I.cheer, .35); ring.show(part(n, I.rise) * (1 - part(n, I.sink)), .1 + play * 3);
      if (trick.passed(I.rise[0])) sound('rise');
      if (trick.passed(I.play[0])) sound('crystals');
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.4, 0, 0xffb0e0, 18); }
    } else {
      over = smooth(hold(n, I.lift, .8)); T.palm = 1 - over; T.toss = over; T.lookUp = .4 * hold(n, I.gaze, .7); shine = hold(n, I.shine, .8); rays.show(smooth(shine), n, held.toArray()); cavern.beam = .55 * (1 - .7 * shine);
      if (trick.passed(I.shine[0])) { sound('rays'); sparkle(0, 2.9, 0, 0xffe07a, 22); }
    }
  }

  /** The lamp: on its stand, on his right hand, or between both hands over his head. */
  function carry() {
    hero.object.updateWorldMatrix(true, true); hero.joint('rightWrist').getWorldPosition(right); hero.joint('leftWrist').getWorldPosition(left);
    const yaw = hero.object.rotation.y; held.copy(right).add(spot.set(Math.sin(yaw) * .1, .05, Math.cos(yaw) * .1)).lerp(left.add(right).multiplyScalar(.5).add(spot.set(0, .2, 0)), over);
    const k = smooth(taken); lamp.position.lerpVectors(stand, held, k); lamp.position.y += arc(k, .35); lamp.rotation.y = .5 + (yaw + Math.PI - .5) * k; held.copy(lamp.position); held.y += .3;
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step); else { const n = trick.update(step); if (trick.active) perform(n, step); }
    hero.update(step); carry(); cavern.update(step); sparkles.update(step);
  }
  function reset() {
    for (const thing of [clock, trick, hero, cavern]) thing.reset();
    sparkles.clear(); heading = next = taken = 0; now = TRICKS.order[0]; hide(); update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC['jewel-garden'], tapTargets: [
    { ...targetOf(hero), cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
      onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; heading = L.aladdin.yaw; trick.start(); } },
    ...cavern.targets.map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
