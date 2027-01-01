import { createCloseUps } from '../../core/close-ups.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { between } from '../../core/story-watch.js';
import { createSunShadows } from '../../core/sun-shadows.js';
import { createStorySound } from './audio.js';
import { aladdinPose } from './camera.js';
import { createCharacter } from './cast.js';
import { createCushions, createFootprints, createShadowPlay } from './clues.js';
import { createLamp } from './lamp.js';
import { metadata } from './metadata.js';
import { DIVAN, HALL, STAND, createMoonHall, hallGround } from './moon-hall.js';
import { MUSIC } from './music.js';
import { arc } from './props.js';
import { createStudio, studioGround } from './studio.js';
import { closeUpOf, createActor, createCuts, createWalk, facing } from './stage.js';
import { GONE_FILM as F, createLampGoneFilm } from './lamp-gone-watch.js';

// Scene 8, "The Lamp Is Gone!". The film (lamp-gone-watch.js): at night Aladdin is busy painting
// a big picture of the genie. Behind his back the magician tiptoes in from the curtain, stands
// still as a statue when Aladdin moves, takes the lamp and runs off; only his footprints stay.
// In play every tap on him is the next way to look for it: footprints that glow, a storm of
// cushions, and shadow pictures in the light of the moon.
export const GONE_LAYOUT = Object.freeze({ aladdin: Object.freeze({ x: 0, z: 0, yaw: .1 }), magician: Object.freeze({ x: 5.35, z: -7.4, yaw: -.62 }), painting: -1.45, thief: Object.freeze([2.75, -.75]), moon: Object.freeze([0, 3.35, -3.4]) });
const L = GONE_LAYOUT, H = L.magician, ROUTE = Object.freeze([[H.x, 0, H.z], [4.4, 0, -4.4], [3.4, 0, -2.2], [L.thief[0], 0, L.thief[1]]]), BEHIND = Object.freeze([7.2, 0, -9.9]);
/** What happens when, in the film's own seconds. */
export const GONE_STEPS = Object.freeze({
  picture: [.5, F.done - .6], stir: [F.lamp + 2, F.peek + 5], enter: [F.peek + .6, F.peek + 4], come: [F.sneak + .2, F.statue - .6], freeze: [F.statue + 1.8, F.grab - .6], step: [F.grab + .2, F.grab + 1.7], reach: [F.grab + 1.9, F.grab + 4.2], take: [F.grab + 2.5, F.grab + 3.5], laugh: [F.grab + 4.2, F.flee - .1],
  flee: [F.flee + .2, F.done - 1.4], proud: [F.done + 1.6, F.gone - .2], search: [F.gone + .2, F.gone + 1.8], gasp: [F.gone + 2, F.gone + 5], drop: [F.gone + 2, F.gone + 2.9], prints: [F.trail - .2, F.trail + 3.4], follow: [F.trail + 1.6, F.trail + 5], point: [F.trail + 5.2, F.end + 1],
});
const S = GONE_STEPS, LAMP_REST = Object.freeze([STAND.x, STAND.top, STAND.z]), HALT = Object.freeze([3.3, -1.95]), BY_POTS = Object.freeze({ x: -1.2, z: 1.5 }), BY_STAND = Object.freeze({ x: 1.05, z: .1 });
export const goneGround = (x, z) => (Math.hypot(x - H.x, z - H.z) < .8 ? 2.8 : Math.max(studioGround(x, z), hallGround(x, z)));
export const GONE_POSE = aladdinPose([L.aladdin.x, L.aladdin.z], { orbitGround: goneGround });
export const TRICKS = Object.freeze({ order: Object.freeze(['prints', 'cushions', 'shadows']),
  prints: Object.freeze({ end: 8.6, turn: [.2, 5.6], point: [.6, 3.6], out: [.8, 3.6], gone: [5.6, 7.6], call: [4, 5.4], laugh: [3.8, 6.4] }),
  cushions: Object.freeze({ end: 8.8, storm: [.3, 2], back: [5.4, 7.4], swirl: [.2, 3], cheer: [3.4, 5.4], feathers: [2.4, 8.4] }),
  shadows: Object.freeze({ end: 9.2, light: [.2, 1.2], off: [8, 8.9], hands: [.8, 7.6], pictures: Object.freeze([Object.freeze([1.2, 2.9]), Object.freeze([3.4, 5.1]), Object.freeze([5.6, 7.4])]) }) });
/** Camera moments of the things that stand far off or are small. */
const O = HALL;
export const GONE_CLOSE_UPS = Object.freeze({
  'moon-clock': closeUpOf(O.clock, { y: 2.4, distance: 5.2, height: 0.3, side: 0.18, from: GONE_POSE, lift: 0.6 }), harp: closeUpOf(O.harp, { y: 1.6, distance: 4.4, height: 0.6, side: 0.18, from: GONE_POSE, lift: 1.8 }), armour: closeUpOf(O.armour, { y: 1.9, distance: 4, height: .4 }), mice: closeUpOf(O.mice, { y: .7, distance: 3.4, height: 1 }), candles: closeUpOf(O.candles, { y: 1.9, distance: 4, height: .4 }), vases: closeUpOf(O.vases, { y: 1, distance: 4, height: .9 }),
  hourglass: closeUpOf(O.hourglass, { y: 1.5, distance: 4, height: .5 }), fishbowl: closeUpOf(O.fishbowl, { y: 1.6, distance: 3.6, height: 0.5, side: 0.18, from: GONE_POSE, lift: 1.2 }), library: closeUpOf(O.library, { y: 2.2, distance: 4.8, height: 0.3, side: 0.18, from: GONE_POSE, lift: 0.6 }), parrot: closeUpOf(O.parrot, { y: 2.1, distance: 4, height: 0.3, side: 0.18, from: GONE_POSE, lift: 1.2 }), treasure: closeUpOf(O.chest, { y: .9, distance: 4, height: 1 }), elephant: closeUpOf(O.elephant, { y: 1.7, distance: 4.8, height: 0.6, side: 0.18, from: GONE_POSE, lift: 1.8 }),
});
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  prints: view(8.8, { t: 2, look: [1.6, 1.5, -2], angle: -.1, distance: 8.4, height: 1.8 }, { t: 5.8, look: [1.6, 1.5, -2], angle: .1, distance: 8.4, height: 1.6 }),
  cushions: view(9, { t: 1.8, look: [0, 1.6, 0], angle: .2, distance: 6.4, height: .9 }, { t: 6, look: [0, 1.6, 0], angle: -.2, distance: 6.4, height: .6 }),
  shadows: view(9.4, { t: 1.4, look: [0, 2.6, -1.4], angle: .08, distance: 7.8, height: -.3 }, { t: 7.4, look: [0, 2.6, -1.4], angle: -.08, distance: 7.8, height: -.3 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

export function createLampGoneScene({ THREE, scene, audio }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'lamp-gone'), ...GONE_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { sun } = setupSceneLighting(THREE, scene, { sky: 0x2a2a6c, hemisphere: [0xd4ccff, 0x6a5890, 1.9], sun: { color: 0xdce4ff, intensity: 1.4, position: [-4, 9, 8] } });
  const sound = createStorySound(audio), hall = createMoonHall(THREE, scene, kit, { sound }), person = who => createCharacter(THREE, scene, kit, who, { ...L[who], sound }), hero = person('aladdin'), magician = person('magician');
  const studio = createStudio(THREE, scene, kit, { sound }), path = createPathMover(ROUTE), lamp = createLamp(THREE, scene, kit), prints = createFootprints(THREE, scene, path), cushions = createCushions(THREE, scene, DIVAN), moonPictures = createShadowPlay(THREE, scene, L.moon);
  const sparkles = createSparkles(THREE, scene, { count: 70, name: 'Moon sparkles' }), spot = new THREE.Vector3(), sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(spot.set(x, y, z), { amount, spread: .7, speed: .6, size: .1, life: 1.2, tint });
  lamp.scale.setScalar(.72); const hand = new THREE.Vector3(), left = new THREE.Vector3(), OFF = [0, 0, 0];
  let heading = 0, next = 0, now = TRICKS.order[0], thrown = 0, taken = 0, storm = 0, light = 0, pictures = OFF, moment = 0;

  let time = 0, before = 0, shadows = null;
  const film = createLampGoneFilm({ at: seconds => { time = seconds; }, start() { resetPose(); } });
  const cuts = createCuts(() => film), actors = { hero: createActor(hero, { speed: 3.4 }), magician: createActor(magician, { speed: 4 }) }, closeUps = createCloseUps(), flat = ROUTE.map(([x, , z]) => [x, z]);
  const enter = createWalk([[BEHIND[0], BEHIND[2]], [6.4, -8.6], [H.x, H.z]], S.enter), come = createWalk([flat[0], flat[1], HALT], S.come, { pace: .63 }), step = createWalk([HALT, flat[3]], S.step, { pace: .6 }), flee = createWalk([flat[3], HALT, flat[1], flat[0], [BEHIND[0], BEHIND[2]]], S.flee, { pace: .9 });
  const toStand = createWalk([[0, 0], [BY_STAND.x, BY_STAND.z]], S.search), follow = createWalk([[2.5, -.6], [3.1, -1.9], [3.7, -3.1]], S.follow);
  const trick = createActionClock(Math.max(...TRICKS.order.map(name => TRICKS[name].end)), { onEnd: rest });
  const ready = () => !film.playing && !trick.active && !hero.busy && !closeUps.active;
  function hide() { prints.show(0, 0, 0); light = 0; pictures = OFF; cushions.feathers(0); storm = 0; }
  /** In Play: an empty stand, and the magician by the curtain with the lamp in his hand. */
  function rest() { resetTravel(hero.travel); resetTravel(magician.travel); hide(); magician.travel.palm = 1; studio.painted = thrown = taken = 1; hall.curtain = 0; }

  /** The film at `t` seconds: the painter, the thief, the curtain and the trail. */
  function act(t, dt) {
    const cut = cuts.cut(t), passed = at => before < at && t >= at, on = (a, b, edge = .7) => between(t, a, b, edge), W = [STAND.x, STAND.z], easel = { ...L.aladdin, yaw: L.painting };
    let him, thief = { x: BEHIND[0], z: BEHIND[2], yaw: H.yaw };
    // Aladdin: he paints, fetches paint, is proud of the picture, and then sees the empty cushion.
    if (t < F.statue) him = { ...easel, paint: 1, joy: .7, nod: .25 * on(2.5, 5), look: .25 * Math.sin(t * .8) };
    else if (t < F.grab) him = { ...BY_POTS, yaw: facing(BY_POTS, [-2.15, 1.75]) + .5 * on(F.statue + 4.2, F.grab - .8), reach: on(F.statue + .3, F.statue + 3.4), crouch: .35 * on(F.statue + .3, F.statue + 3.4), paint: .4 * on(F.statue + 3.6, F.grab + 1), think: 0, joy: .8, look: -.6 * on(F.statue + 4.4, F.statue + 6) };
    else if (t < F.done) him = { ...easel, paint: 1, joy: .7 };
    else if (t < F.gone) him = { ...easel, yaw: t < S.proud[0] + 2.6 ? L.painting : -.1, paint: on(F.done - 1, F.done + 1.4), nod: .6 * on(...S.proud), akimbo: 0, palm: on(F.done + 1.8, F.done + 4), lookUp: .2 * on(...S.proud), joy: 1, cheer: on(F.done + 4.6, F.gone - .2), talk: on(F.done + 2, F.done + 4.4, .3) };
    else if (t < F.trail) { const w = toStand.at(t); him = { ...w, yaw: t < S.search[1] - .2 ? w.yaw : facing(BY_STAND, W), joy: on(F.gone - 1, F.gone + 1.8), gasp: on(...S.gasp), call: .9 * on(S.gasp[0], S.gasp[1] - .6), look: .6 * Math.sin((t - F.gone) * 2) * on(F.gone + 4.4, F.trail - .1), sad: on(S.gasp[1], F.trail + 1) }; }
    else { const w = follow.at(t); him = { ...w, yaw: t < S.follow[0] ? facing(w, HALT) : w.yaw, bow: .5 * on(F.trail + .2, S.follow[0] + .6), sneak: .5 * on(...S.follow), point: on(...S.point), angry: .5 * on(...S.point), gasp: .7 * on(F.trail, F.trail + 1.6) }; }
    // The magician: in from the curtain, still as a statue, and off with the lamp.
    if (t < F.peek) ; else if (t < F.sneak) { const w = enter.at(t); thief = { ...w, yaw: t < S.enter[1] ? w.yaw : H.yaw, sneak: .6, look: .9 * Math.sin((t - S.enter[1]) * 2) * on(S.enter[1], F.sneak - .2), joy: .6 * on(F.peek + 5, F.sneak) }; }
    else if (t < F.statue) { const w = come.at(t); thief = { ...w, sneak: 1, joy: .5, look: .25 * Math.sin(t * 1.6) }; }
    else if (t < F.grab) thief = { x: HALT[0], z: HALT[1], yaw: -.35, sneak: 1 - on(...S.freeze, .35), cheer: on(...S.freeze, .35), gasp: on(F.statue + 1.4, F.grab - .4, .4), look: 0 };
    else if (t < F.flee) { const w = step.at(t); thief = { ...w, yaw: t < S.step[1] - .3 ? w.yaw : t < S.laugh[0] ? facing(L.thief, W) : .15, sneak: on(F.grab - 1, S.reach[0] + .4), reach: on(S.reach[0], S.take[0] + .4, .5), palm: on(S.take[0] + .1, F.end, .6), joy: 1, laugh: .7 * on(...S.laugh, .5), talk: on(...S.laugh, .3) }; }
    else if (t < F.done) { const w = flee.at(t); thief = { ...w, yaw: w.yaw, palm: 1, sneak: .4, joy: 1, look: .5 * on(F.flee + 2, F.flee + 3.6) }; } else thief.palm = 1;
    actors.hero.pose(him, dt, cut); actors.magician.pose(thief, dt, cut);
    studio.painted = part(t, S.picture); thrown = part(t, S.drop); taken = part(t, S.take);
    hall.curtain = .5 * on(...S.stir) + on(S.enter[0], S.enter[1] - .4, .6) + on(S.flee[1] - 1.6, S.flee[1] + 1, .5);
    prints.show(0, 1.1 * part(t, S.prints), t);
    for (const at of [.4, 4, F.peek - 3, F.flee + .1, F.done + .2]) if (passed(at)) sound('brush');
    if (passed(F.lamp + .8)) { sound('glow'); sparkle(STAND.x, STAND.top + .35, STAND.z, 0xffe07a); }
    if (passed(F.lamp + 3.8)) sparkle(STAND.x, STAND.top + .35, STAND.z, 0xffe07a);
    if (passed(S.enter[0]) || passed(S.flee[1] - .4)) sound('whoosh');
    if (passed(S.come[0]) || passed(S.step[0]) || passed(S.flee[0])) sound('tiptoe');
    if (passed(F.statue + .8)) sound('pots');
    if (passed(S.take[0])) sound('grab');
    if (passed(S.take[1])) sparkle(...lamp.position.toArray(), 0xffe07a);
    if (passed(S.laugh[0])) sound('chuckle');
    if (passed(S.proud[0])) { sound('hello'); sparkle(-1.4, 2.2, .3, 0xffe07a, 20); }
    if (passed(F.done + 4.6)) sound('cheer');
    if (passed(S.search[0]) || passed(S.follow[0])) sound('steps');
    if (passed(S.gasp[0] + .1)) { sound('gasp'); sparkle(STAND.x, STAND.top + .3, STAND.z, 0xb8c8ff, 18); }
    if (passed(S.drop[1])) sound('pots');
    if (passed(S.prints[0] + .4)) sound('prints');
    if (passed(S.point[0])) sound('gone');
    before = t;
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
    const step = dt > 0 ? dt : 0; moment += step;
    if (film.playing) act(time, step); else { const n = trick.update(step); if (trick.active) perform(n, step); }
    for (const thing of [hero, magician, hall, studio, sparkles, closeUps]) thing.update(step);
    cushions.show(storm, moment); moonPictures.show(light, pictures, moment); place();
    shadows?.update(step);
  }
  function resetPose() {
    time = before = 0;
    for (const thing of [trick, closeUps, cuts, hero, magician, hall, studio]) thing.reset();
    for (const actor of Object.values(actors)) actor.release();
    shadows?.reset();
    sparkles.clear(); heading = L.painting; next = taken = thrown = moment = 0; now = TRICKS.order[0]; rest(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  const near = target => { // a tap on a thing far off brings the camera to it first
    const plan = GONE_CLOSE_UPS[target.id]; if (!plan) return target;
    const close = closeUps.target(plan, target.onTap); return { ...target, onTap: close.onTap, cinematic: () => (film.playing || trick.active ? null : close.cinematic()) };
  };
  reset();
  mergeColoredParts(THREE, scene);
  shadows = createSunShadows({ THREE, scene }, sun, { center: [.6, -.6], half: 7, intensity: .5, keep: node => !/hall|wall|window|column|banner|chandelier|lantern|chain|stars/i.test(node.name) });
  return Object.assign(template.complete({ update, reset, music: MUSIC['lamp-gone'], tapTargets: [
    { ...targetOf(hero), cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
      onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; heading = L.aladdin.yaw; trick.start(); closeUps.block(TRICK_CINEMATICS[now].duration); } },
    ...[magician, ...studio.targets, ...hall.targets].map(one => near(targetOf(one))),
  ].map(toTapTarget) }), { watch: film });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
