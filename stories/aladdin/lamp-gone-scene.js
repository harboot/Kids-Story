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
import { createCushions, createFootprints, createShadowPlay } from './clues.js';
import { createLamp } from './lamp.js';
import { metadata } from './metadata.js';
import { DIVAN, STAND, createMoonHall, hallGround } from './moon-hall.js';
import { MUSIC } from './music.js';
import { arc } from './props.js';
import { createStudio, studioGround } from './studio.js';

// Scene 8, "The Lamp Is Gone!": at night Aladdin is busy painting a big picture of the genie.
// Behind his back the magician tiptoes in from the curtain, takes the lamp from its stand and
// hides again. Aladdin turns round to the lamp and finds an empty cushion. Every tap on him is the next way to look for it: footprints that
// glow, a storm of cushions, and shadow pictures in the light of the moon.
export const GONE_LAYOUT = Object.freeze({ aladdin: Object.freeze({ x: 0, z: 0, yaw: .1 }), magician: Object.freeze({ x: 5.35, z: -7.4, yaw: -.62 }), painting: -1.45, thief: Object.freeze([2.75, -.75]), moon: Object.freeze([0, 3.35, -3.4]) });
const L = GONE_LAYOUT, H = L.magician, ROUTE = Object.freeze([[H.x, 0, H.z], [4.4, 0, -4.4], [3.4, 0, -2.2], [L.thief[0], 0, L.thief[1]]]), BEHIND = Object.freeze([7.2, 0, -9.9]);
export const GONE_STEPS = Object.freeze({ paint: [-1, 9.3], picture: [.2, 9], come: [.3, 4.6], reach: [4.7, 6.3], take: [5, 5.8], laugh: [5.7, 6.7], flee: [6.7, 9.2], proud: [9.2, 10.3], gasp: [10.9, 12.2], drop: [10.9, 11.8], point: [12.1, 13], settle: 13.8 });
const S = GONE_STEPS, LAMP_REST = Object.freeze([STAND.x, STAND.top, STAND.z]);
export const goneGround = (x, z) => (Math.hypot(x - H.x, z - H.z) < .8 ? 2.8 : Math.max(studioGround(x, z), hallGround(x, z)));
export const GONE_POSE = aladdinPose([L.aladdin.x, L.aladdin.z], { orbitGround: goneGround });
export const GONE_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 2.6, -3], angle: .22, distance: 11.5, height: 2.4 }, // the hall in the moonlight
    { t: 2.4, look: [.9, 1.6, -1.4], angle: .16, distance: 7.6, height: .9 }, // somebody is coming
    { t: 5, look: [.8, 1.55, -.3], angle: .2, distance: 5.6, height: .5 }, // he takes the lamp
    { t: 7.6, look: [1.6, 1.7, -2], angle: .12, distance: 7.6, height: .9 }, // and tiptoes away
    { t: 9.8, look: [-.6, 1.5, 0], angle: .34, distance: 4.8, height: .5 }, // the picture is ready
    { t: 12, look: [.8, 1.5, -.2], angle: .02, distance: 5.4, height: .7 }, // an empty cushion
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['prints', 'cushions', 'shadows']),
  prints: Object.freeze({ end: 8.6, turn: [.2, 5.6], point: [.6, 3.6], out: [.8, 3.6], gone: [5.6, 7.6], call: [4, 5.4], laugh: [3.8, 6.4] }),
  cushions: Object.freeze({ end: 8.8, storm: [.3, 2], back: [5.4, 7.4], swirl: [.2, 3], cheer: [3.4, 5.4], feathers: [2.4, 8.4] }),
  shadows: Object.freeze({ end: 9.2, light: [.2, 1.2], off: [8, 8.9], hands: [.8, 7.6], pictures: Object.freeze([Object.freeze([1.2, 2.9]), Object.freeze([3.4, 5.1]), Object.freeze([5.6, 7.4])]) }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  prints: view(8.8, { t: 2, look: [1.6, 1.5, -2], angle: -.1, distance: 8.4, height: 1.8 }, { t: 5.8, look: [1.6, 1.5, -2], angle: .1, distance: 8.4, height: 1.6 }),
  cushions: view(9, { t: 1.8, look: [0, 1.6, 0], angle: .2, distance: 6.4, height: .9 }, { t: 6, look: [0, 1.6, 0], angle: -.2, distance: 6.4, height: .6 }),
  shadows: view(9.4, { t: 1.4, look: [0, 2.6, -1.4], angle: .08, distance: 7.8, height: -.3 }, { t: 7.4, look: [0, 2.6, -1.4], angle: -.08, distance: 7.8, height: -.3 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

export function createLampGoneScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'lamp-gone'), ...GONE_POSE, renderScene: scene, intro: GONE_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x2a2a6c, hemisphere: [0xd4ccff, 0x6a5890, 1.9], sun: { color: 0xdce4ff, intensity: 1.4, position: [-4, 9, 8] } });
  const sound = createStorySound(audio), hall = createMoonHall(THREE, scene, kit, { sound }), person = who => createCharacter(THREE, scene, kit, who, { ...L[who], sound }), hero = person('aladdin'), magician = person('magician');
  const studio = createStudio(THREE, scene, kit, { sound }), path = createPathMover(ROUTE), enter = createPathMover([BEHIND, ...ROUTE]), lamp = createLamp(THREE, scene, kit), prints = createFootprints(THREE, scene, path), cushions = createCushions(THREE, scene, DIVAN), shadows = createShadowPlay(THREE, scene, L.moon);
  const sparkles = createSparkles(THREE, scene, { count: 70, name: 'Moon sparkles' }), spot = new THREE.Vector3(), sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(spot.set(x, y, z), { amount, spread: .7, speed: .6, size: .1, life: 1.2, tint });
  lamp.scale.setScalar(.72); const hand = new THREE.Vector3(), left = new THREE.Vector3(), OFF = [0, 0, 0];
  let heading = 0, his = 0, next = 0, now = TRICKS.order[0], thrown = 0, taken = 0, storm = 0, light = 0, pictures = OFF, moment = 0;

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !hero.busy && !magician.busy, onSettle: rest });
  const trick = createActionClock(Math.max(...TRICKS.order.map(name => TRICKS[name].end)), { onEnd: rest });
  const ready = () => clock.settled && !trick.active && !hero.busy;
  function hide() { prints.show(0, 0, 0); light = 0; pictures = OFF; cushions.feathers(0); storm = 0; }
  /** After the opening: an empty stand, and the magician by the curtain with the lamp in his hand. */
  function rest() { resetTravel(hero.travel); resetTravel(magician.travel); hide(); magician.travel.palm = 1; studio.painted = thrown = taken = 1; hall.curtain = 0; }

  function opening(t, dt) {
    const T = hero.travel, M = magician.travel, away = t > S.flee[0], come = part(t, S.come), way = away ? path.progress(1 - smooth(span(t, S.flee))) : enter.progress((come + smooth(come)) / 2), toStand = Math.atan2(STAND.x - L.thief[0], STAND.z - L.thief[1]);
    heading = t < .05 ? L.painting : turnToward(heading, t < S.proud[0] ? L.painting : t < S.proud[1] ? -.35 : t < S.point[1] ? 1.35 : L.aladdin.yaw, dt, 3.4); his = t < .05 ? way.yaw : turnToward(his, away ? (t < S.flee[1] - .3 ? way.yaw + Math.PI : H.yaw) : t < S.come[1] - .4 ? way.yaw : t < S.laugh[0] ? toStand : .1, dt, 4);
    studio.painted = part(t, S.picture); thrown = part(t, S.drop); Object.assign(T, { weight: 1, x: L.aladdin.x, z: L.aladdin.z, yaw: heading, paint: hold(t, S.paint, .6), nod: .5 * hold(t, S.proud, .4), call: .9 * hold(t, S.gasp, .6), point: hold(t, S.point, .6) });
    const step = Math.max(hold(t, [S.come[0], S.come[1] - .4], .35), hold(t, [S.flee[0], S.flee[1] - .4], .35)); taken = part(t, S.take);
    Object.assign(M, { weight: 1, x: way.position[0], z: way.position[2], yaw: his, walk: .75 * step, sneak: hold(t, [S.come[0] - .3, S.come[1]], .5), palm: hold(t, [S.reach[0], S.settle + 9], .5), laugh: .8 * hold(t, S.laugh, .5) });
    hall.curtain = Math.max(hold(t, [.3, 1.5], .6), hold(t, [S.flee[1] - .8, S.flee[1] + .4], .6));
    for (const at of [.2, 2.4, 7.2]) if (clock.passed(at)) sound('brush');
    if (clock.passed(S.proud[0])) { sound('hello'); sparkle(-1.4, 2.2, .3, 0xffe07a); }
    if (clock.passed(S.drop[1])) sound('pots');
    if (clock.passed(S.come[0])) sound('tiptoe');
    if (clock.passed(S.take[0])) sound('grab');
    if (clock.passed(S.take[1])) sparkle(...lamp.position.toArray(), 0xffe07a);
    if (clock.passed(S.laugh[0])) sound('chuckle');
    if (clock.passed(S.flee[0])) sound('tiptoe');
    if (clock.passed(S.flee[1])) sound('whoosh');
    if (clock.passed(S.gasp[0] + .1)) sound('gasp');
    if (clock.passed(S.point[0])) { sound('gone'); sparkle(STAND.x, STAND.top + .3, STAND.z, 0xb8c8ff, 18); }
  }

  function perform(n, dt) {
    const I = TRICKS[now], T = hero.travel, M = magician.travel, home = L.aladdin; if (n >= I.end) { trick.stop(); return; }
    heading = turnToward(heading, now === 'prints' && n > I.turn[0] && n < I.turn[1] ? 1.5 : home.yaw, dt, 3); Object.assign(T, { weight: 1, x: home.x, z: home.z, yaw: heading });
    if (now === 'prints') { // from the empty stand to the curtain
      T.point = hold(n, I.point, .6); T.call = .8 * hold(n, I.call, .6); M.laugh = .7 * hold(n, I.laugh, .6); prints.show(0, part(n, I.out) * (1 - part(n, I.gone)) * 1.1, n); hall.curtain = hold(n, I.laugh, .8);
      if (trick.passed(I.out[0])) sound('prints');
      if (trick.passed(I.call[0])) sound('shout');
      if (trick.passed(I.laugh[0] + .8)) sound('chuckle');
      if (trick.passed(I.gone[0])) sound('prints');
    } else if (now === 'cushions') {
      storm = part(n, I.storm) * (1 - part(n, I.back)); T.swirl = hold(n, I.swirl, .7); T.cheer = hold(n, I.cheer, .69); cushions.feathers(part(n, I.feathers));
      if (trick.passed(I.storm[0])) sound('pillows');
      if (trick.passed(I.cheer[0])) sound('cheer');
      if (trick.passed(I.back[0])) sound('whoosh');
    } else {
      T.toss = .75 * hold(n, I.hands, .7); pictures = I.pictures.map(window => hold(n, window, .45)); light = smooth(span(n, I.light)) * (1 - smooth(span(n, I.off)));
      if (trick.passed(I.light[0])) sound('glow');
      I.pictures.forEach(([from], i) => { if (trick.passed(from)) sound(['hop', 'wings', 'lampbell'][i]); });
      if (trick.passed(I.off[0])) sound('shrink');
    }
  }

  /** The lamp: on its cushion, or in the magician's right hand. And the brush and the palette. */
  function place() {
    hero.object.updateWorldMatrix(true, true); studio.hold(hero.joint('rightWrist').getWorldPosition(hand), hero.joint('leftWrist').getWorldPosition(left), hero.object.rotation.y, smooth(thrown)); magician.object.updateWorldMatrix(true, true); magician.joint('rightWrist').getWorldPosition(hand); const yaw = magician.object.rotation.y, k = smooth(taken); hand.x += Math.sin(yaw) * .12; hand.z += Math.cos(yaw) * .12; hand.y += .06;
    lamp.position.set(...LAMP_REST).lerp(hand, k); lamp.position.y += arc(k, .35); lamp.rotation.y = .5 + (yaw - .5) * k;
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step); moment += step;
    if (!clock.settled) opening(t, step); else { const n = trick.update(step); if (trick.active) perform(n, step); }
    for (const thing of [hero, magician, hall, studio, sparkles]) thing.update(step);
    cushions.show(storm, moment); shadows.show(light, pictures, moment); place();
  }
  function reset() {
    for (const thing of [clock, trick, hero, magician, hall, studio]) thing.reset();
    sparkles.clear(); heading = L.painting; his = next = taken = thrown = moment = 0; now = TRICKS.order[0]; hide(); update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC['lamp-gone'], tapTargets: [
    { ...targetOf(hero), cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
      onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; heading = L.aladdin.yaw; trick.start(); } },
    ...[magician, ...studio.targets, ...hall.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
