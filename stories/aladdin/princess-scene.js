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
import { createCrowd } from './crowd.js';
import { createGarden, gardenLawn } from './garden.js';
import { createGiantFlower, createGift, createPetalSwirl, createRainbow } from './jewel-magic.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { TAU, arc } from './props.js';
import { addSky } from './sky.js';

// Scene 6, "Princess Badra": in the palace garden Aladdin gives the princess a jewel from the
// cave. It floats to her, becomes the pendant of her necklace, and every flower opens. Every
// tap on Aladdin is the next surprise: a flower lifts him up, the two of them dance, and the
// jewel paints a rainbow over them.
export const COURT_LAYOUT = Object.freeze({ aladdin: Object.freeze({ x: 0, z: 0, yaw: .05 }), badra: Object.freeze({ x: -1.55, z: -.35, yaw: .38 }), way: Object.freeze([[3.6, 6.4], [1.8, 2.9], [0, 0]]), dance: Object.freeze({ centre: Object.freeze([-.55, -.12]), r: .563 }) });
const L = COURT_LAYOUT, START = Math.atan2(-L.dance.centre[0], -L.dance.centre[1]), TO_HER = Math.atan2(L.badra.x, L.badra.z), TO_HIM = TO_HER + Math.PI;
export const COURT_STEPS = Object.freeze({ walk: [0, 2.8], bow: [2.9, 3.8], show: [3.7, 6.3], rise: [4, 4.9], fly: [5.6, 7], gasp: [4.5, 6.2], thanks: [7.1, 8.4], bloom: [7, 9.8], cheer: [8.2, 9.8], wave: [11, 12.5], settle: 13.2 });
const S = COURT_STEPS;
export const courtGround = (x, z) => (Math.hypot(x - L.badra.x, z - L.badra.z) < .8 ? 2.2 : gardenLawn(x, z));
export const COURT_POSE = aladdinPose([L.aladdin.x, L.aladdin.z], { orbitGround: courtGround });
export const COURT_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 4, -10], angle: .1, distance: 16, height: 1.6 }, // the palace at the end of the pool
    { t: 2.5, look: [-.3, 1.5, .4], angle: .28, distance: 6, height: 1 },
    { t: 4.7, look: [-.4, 1.5, 0], angle: .2, distance: 4.2, height: .5 }, // the jewel
    { t: 6.9, look: [-1.1, 1.5, -.2], angle: .02, distance: 4.2, height: .5 }, // around her neck
    { t: 9, look: [-.3, 2.2, -4], angle: .04, distance: 11, height: 2 }, // everything blooms
    { t: 11.4, look: [-.6, 1.4, -.1], angle: .06, distance: 5, height: 1 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['flower', 'dance', 'rainbow']),
  flower: Object.freeze({ end: 8.4, grow: [.2, 2.2], open: [1.9, 3.4], cheer: [2.6, 5.4], fold: [5.8, 7.6], clap: [1.6, 5.8] }),
  dance: Object.freeze({ end: 8.6, meet: [.1, 1], turn: [1, 6.6], petals: [.9, 7.4], home: [6.7, 7.7], hands: [.5, 7], cheer: [7, 8] }),
  rainbow: Object.freeze({ end: 8.6, up: [.3, 1.4], paint: [1.4, 4], wipe: [6.2, 7.9], back: [4, 5.3], look: [1, 6.4], cheer: [4.2, 6] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  flower: view(8.6, { t: 2, look: [-.2, 1.9, 0], angle: .25, distance: 5.8, height: .6 }, { t: 5.6, look: [-.2, 2, 0], angle: -.15, distance: 5.8, height: .8 }),
  dance: view(8.8, { t: 1.8, look: [-.5, 1.3, 0], angle: .3, distance: 5.2, height: 1.1 }, { t: 6, look: [-.5, 1.3, 0], angle: -.25, distance: 5.4, height: .7 }),
  rainbow: view(8.8, { t: 1.8, look: [-.4, 1.9, -.8], angle: -.06, distance: 7.6, height: .5 }, { t: 5.8, look: [-.4, 1.9, -.8], angle: .12, distance: 7.6, height: .3 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

export function createPrincessScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'princess'), ...COURT_POSE, renderScene: scene, intro: COURT_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xa8e0f4, fog: [50, 130], fogColor: 0xe0f0ec, hemisphere: [0xfffaf0, 0x9ab880, 2.1], sun: { color: 0xfff0cc, intensity: 2.1, position: [5, 10, 8] } });
  const sky = addSky(THREE, scene, { top: 0x3a9ae8, mid: 0x9adcf4, horizon: 0xfff0d0, sun: { direction: [-.5, .55, -.6], color: 0xfff8d4, size: 5 }, clouds: { color: 0xffffff, emissive: 0x8a98a0 } });
  const sound = createStorySound(audio), garden = createGarden(THREE, scene, kit, { sound }), person = who => createCharacter(THREE, scene, kit, who, { ...L[who], sound }), hero = person('aladdin'), badra = person('badra');
  const gift = createGift(THREE, scene, kit), flower = createGiantFlower(THREE, scene, kit), swirl = createPetalSwirl(THREE, scene, L.dance.centre), rainbow = createRainbow(THREE, scene);
  const sparkles = createSparkles(THREE, scene, { count: 100, name: 'Garden sparkles' }), spot = new THREE.Vector3(), sparkle = (x, y, z, tint, amount = 16) => sparkles.emit(spot.set(x, y, z), { amount, spread: .9, speed: .8, size: .11, life: 1.3, tint });
  const way = createPathMover(L.way.map(([x, z]) => [x, 0, z])), hand = new THREE.Vector3(), chest = new THREE.Vector3(), tip = new THREE.Vector3(), together = createCrowd([badra]), { ask } = together;
  let heading = 0, hers = L.badra.yaw, next = 0, now = TRICKS.order[0], given = 0, held = 0, aloft = 0, along = 0, glow = 0, moment = 0;

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !hero.busy && !badra.busy, onSettle: rest });
  const trick = createActionClock(Math.max(...TRICKS.order.map(name => TRICKS[name].end)), { onEnd: rest });
  const ready = () => clock.settled && !trick.active && !hero.busy;
  function hide() { flower.show(0, 0, 0); swirl.show(0); rainbow.show(0, 0); aloft = along = glow = 0; }
  /** After the opening: the jewel hangs on her necklace and the garden is in bloom. */
  function rest() { resetTravel(hero.travel); resetTravel(badra.travel); hide(); given = held = 1; garden.bloom = 1; }

  function opening(t, dt) {
    const T = hero.travel, B = badra.travel, walk = way.progress(smooth(span(t, S.walk))), talk = t > S.walk[1] - .4 && t < S.wave[0] - .6;
    heading = t < .05 ? walk.yaw : turnToward(heading, !talk && t < S.walk[1] ? walk.yaw : talk ? TO_HER + .35 : L.aladdin.yaw, dt, 3.4); hers = t < .05 ? L.badra.yaw : turnToward(hers, t > 1.4 && t < S.wave[0] - .4 ? TO_HIM - .3 : L.badra.yaw, dt, 2.6);
    Object.assign(T, { weight: 1, x: walk.position[0], z: walk.position[2], yaw: heading, walk: hold(t, [S.walk[0], S.walk[1] - .4], .35), nod: .8 * hold(t, S.bow, .3), palm: hold(t, S.show, .6), cheer: hold(t, S.cheer, .69), wave: hold(t, S.wave, .69) });
    Object.assign(B, { weight: 1, x: L.badra.x, z: L.badra.z, yaw: hers, wave: .9 * hold(t, [1.5, 3], .6), nod: .7 * hold(t, S.bow, .3), call: .8 * hold(t, S.gasp, .6), clap: hold(t, S.thanks, .6), cheer: hold(t, [S.cheer[0] + .2, S.cheer[1]], .69) });
    held = smooth(span(t, S.rise)); given = part(t, S.fly); glow = hold(t, [S.rise[0], S.bloom[1]], .6); garden.bloom = part(t, S.bloom);
    if (clock.passed(.1)) sound('garden');
    if (clock.passed(.2)) sound('steps');
    if (clock.passed(1.6)) sound('hello');
    if (clock.passed(S.rise[0] + .3)) { sound('lampbell'); sparkle(...gift.object.position.toArray(), 0xff9ab8); }
    if (clock.passed(S.gasp[0] + .2)) sound('gasp');
    if (clock.passed(S.fly[0])) sound('jewels');
    if (clock.passed(S.fly[1])) { sound('butterfly'); sparkle(...gift.object.position.toArray(), 0xffe07a, 22); }
    if (clock.passed(S.bloom[0] + .3)) sound('blossom');
    if (clock.passed(S.cheer[0])) sound('cheer');
    if (clock.passed(S.wave[0])) sound('hello');
  }

  function perform(n, dt) {
    const I = TRICKS[now], T = hero.travel, B = badra.travel, home = L.aladdin; if (n >= I.end) { trick.stop(); return; }
    let want = home.yaw; Object.assign(T, { weight: 1, x: home.x, z: home.z });
    if (now === 'flower') {
      const grow = part(n, I.grow) * (1 - part(n, I.fold)); flower.show(grow, smooth(span(n, I.open)) * (1 - smooth(span(n, [I.fold[0] - .6, I.fold[0] + .3]))), n); aloft = flower.top;
      T.cheer = hold(n, I.cheer, .7); ask(badra, 'clap', hold(n, I.clap, .7));
      if (trick.passed(I.grow[0])) sound('rise');
      if (trick.passed(I.open[0])) { sound('blossom'); sparkle(0, 1.4, .3, 0xffb0d0, 26); }
      if (trick.passed(I.cheer[0])) sound('cheer');
      if (trick.passed(I.fold[0])) sound('fold');
    } else if (now === 'dance') { // hand in hand, two whole turns, and back to their places
      const { centre: [cx, cz], r } = L.dance, a = START + TAU * 2 * smooth(span(n, I.turn)), near = smooth(span(n, I.meet)) * (1 - smooth(span(n, I.home))), bx = cx - Math.sin(a) * r, bz = cz - Math.cos(a) * r;
      T.x = cx + Math.sin(a) * r; T.z = cz + Math.cos(a) * r; T.yaw = heading; T.walk = .6 * hold(n, I.turn, .5); T.carry = hold(n, I.hands, .6); T.cheer = hold(n, I.cheer, .5);
      want = near > .02 && n < I.home[0] ? a + Math.PI : home.yaw; Object.assign(B, { weight: 1, x: L.badra.x + (bx - L.badra.x) * near, z: L.badra.z + (bz - L.badra.z) * near, walk: Math.max(T.walk, .5 * hold(n, I.home, .3)), carry: T.carry }); hers = turnToward(hers, near > .02 && n < I.home[0] ? a : L.badra.yaw, dt, 5); B.yaw = hers;
      swirl.show(hold(n, I.petals, .8), n);
      if (trick.passed(I.meet[0])) sound('hello');
      if (trick.passed(I.turn[0])) sound('dance');
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(cx, 2.4, cz, 0xffb0d0, 22); }
    } else {
      T.lookUp = .5 * hold(n, I.look, .7); T.cheer = hold(n, I.cheer, .7); ask(badra, 'cheer', hold(n, [I.cheer[0] + .3, I.cheer[1] + .2], .7)); aloft = 0; along = part(n, I.paint); glow = hold(n, [I.up[0], I.back[1]], .5);
      held = 1; given = 1 - smooth(span(n, I.up)) * (1 - smooth(span(n, I.back))); tip.set(...rainbow.tip(along)); rainbow.show(part(n, I.wipe), along);
      if (trick.passed(I.up[0])) sound('jewels');
      if (trick.passed(I.paint[0])) sound('rainbow');
      if (trick.passed(I.paint[1])) sparkle(...tip.toArray(), 0xffe07a, 24);
      if (trick.passed(I.cheer[0])) sound('cheer');
    }
    heading = turnToward(heading, want, dt, now === 'dance' ? 6 : 3); T.yaw = heading;
  }

  /** The jewel: over his hand, on her necklace, or painting the rainbow. */
  function place() {
    hero.object.position.y = aloft; for (const one of [hero, badra]) one.object.updateWorldMatrix(true, true); const yaw = badra.object.rotation.y;
    badra.joint('chest').getWorldPosition(chest); chest.add(spot.set(Math.sin(yaw) * .2, .1, Math.cos(yaw) * .2)); const own = gift.object.position, painting = clock.settled && trick.active && now === 'rainbow';
    if (painting) own.lerpVectors(tip, chest, given); else { hero.joint('rightWrist').getWorldPosition(hand); hand.y += .12 + .22 * held; own.lerpVectors(hand, chest, smooth(given)); own.y += arc(smooth(given), .7); }
    const small = painting ? 1.25 - .75 * given : (1 - .5 * smooth(given)) * held; gift.object.scale.setScalar(Math.max(.001, small)); gift.object.visible = small > .01; gift.object.rotation.y = yaw; gift.shine(glow * (given > .98 ? .6 : 1), moment);
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step); moment += step;
    if (!clock.settled) opening(t, step); else { const n = trick.update(step); if (trick.active) perform(n, step); together.join(step); }
    for (const thing of [hero, badra, garden, sky, sparkles]) thing.update(step);
    place();
  }
  function reset() {
    for (const thing of [clock, trick, hero, badra, garden, sky]) thing.reset();
    together.reset(); sparkles.clear(); heading = next = given = held = moment = 0; hers = L.badra.yaw; now = TRICKS.order[0]; hide(); update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.princess, tapTargets: [
    { ...targetOf(hero), cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
      onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; heading = L.aladdin.yaw; hers = L.badra.yaw; trick.start(); } },
    ...[badra, ...garden.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
