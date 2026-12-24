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
import { createSnore } from './clues.js';
import { createCrowd } from './crowd.js';
import { createGenie } from './genie.js';
import { CHAIR, createHideout, hideoutGround } from './hideout.js';
import { createLamp } from './lamp.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createBlanket, createBookFlock, createBubbleRide, createHatTrick } from './night-tricks.js';
import { arc, createReaction } from './props.js';
import { addSky } from './sky.js';

// Scene 9, "The Sleepy Magician": the magician snores in his big chair with the lamp on his lap.
// Aladdin and Princess Badra tiptoe up to him; he snorts, they freeze, he sleeps on, and Aladdin
// takes the lamp. The genie comes out and tucks a blanket round the sleeper. Every tap on Aladdin
// is the next surprise: a ride in a bubble, a flock of books, and a rabbit in a magic hat.
export const SLEEPY_LAYOUT = Object.freeze({ aladdin: Object.freeze({ x: 0, z: 0, yaw: .1 }), badra: Object.freeze({ x: -1.6, z: -.2, yaw: .35 }), magician: Object.freeze({ x: CHAIR.x, z: CHAIR.z, yaw: CHAIR.yaw }), grab: Object.freeze([.98, -.42]), genie: Object.freeze({ hips: Object.freeze([-.95, 2.15, -2.9]), yaw: .15 }) });
const L = SLEEPY_LAYOUT, M0 = L.magician, LAP = Object.freeze([M0.x + Math.sin(M0.yaw) * .36, .76, M0.z + Math.cos(M0.yaw) * .36]);
const COME = Object.freeze([[-3.9, 0, 5], [-1.3, 0, 2], [L.grab[0], 0, L.grab[1]]]), HERS = Object.freeze([[-5.1, 0, 4.2], [-2.9, 0, 1.6], [L.badra.x, 0, L.badra.z]]);
export const SLEEPY_STEPS = Object.freeze({ come: [.2, 3.7], snort: [4, 5], freeze: [4.1, 5.5], reach: [5.5, 8.4], take: [6, 7], back: [7.2, 8.5], rub: [8.6, 9.8], grow: [9.3, 10.9], cheer: [10.8, 12.4], tuck: [11, 12.2], settle: 13.6 });
const S = SLEEPY_STEPS;
export const sleepyGround = (x, z) => (Math.hypot(x - L.badra.x, z - L.badra.z) < .8 ? 2.2 : Math.hypot(x - L.genie.hips[0], z - L.genie.hips[2]) < 1.4 ? 5.4 : hideoutGround(x, z));
export const SLEEPY_POSE = aladdinPose([L.aladdin.x, L.aladdin.z], { position: Object.freeze([.5, 2.7, 5.9]), target: Object.freeze([0, 1.8, 0]), orbitGround: sleepyGround });
export const SLEEPY_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [.6, 2.2, -2.6], angle: -.12, distance: 11, height: 2 }, // the hideout, and a loud snore
    { t: 2.6, look: [.5, 1.4, .1], angle: -.1, distance: 6.6, height: 1 }, // on tiptoe
    { t: 4.6, look: [1.3, 1.5, -.8], angle: -.16, distance: 5, height: .5 }, // is he awake?
    { t: 6.8, look: [1.2, 1.4, -.7], angle: -.1, distance: 4.8, height: .5 }, // the lamp
    { t: 8.8, look: [.1, 1.4, -.1], angle: .06, distance: 5.2, height: .5 },
    { t: 11.2, look: [.2, 2.3, -1], angle: .02, distance: 8.6, height: .3 }, // the genie is back
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['bubble', 'books', 'hat']),
  bubble: Object.freeze({ end: 9, small: [.2, 7.6], grow: [1, 2.4], up: [2.3, 4], down: [6, 7.4], pop: 7.5, cheer: [3.4, 5.8] }),
  books: Object.freeze({ end: 8.8, fly: [.2, 2], away: [6.6, 8.3], spell: [.2, 2.6], cheer: [3.6, 5.6] }),
  hat: Object.freeze({ end: 8.8, hands: [.1, 7.6], grow: [.4, 1.5], peek: [2, 6.2], stars: [2.6, 5.8], away: [6.9, 7.9] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  bubble: view(9.2, { t: 1.8, look: [.2, 1.9, 0], angle: .1, distance: 6.8, height: .5 }, { t: 5.6, look: [0, 2.2, 0], angle: -.14, distance: 7, height: .1 }),
  books: view(9, { t: 1.8, look: [0, 1.8, 0], angle: .2, distance: 7, height: .7 }, { t: 6, look: [0, 1.8, 0], angle: -.2, distance: 7, height: .5 }),
  hat: view(9, { t: 1.8, look: [0, 2.8, 0], angle: .1, distance: 7.6, height: -.1 }, { t: 6, look: [0, 2.9, 0], angle: -.1, distance: 7.6, height: -.2 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

export function createSleepyScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'sleepy-magician'), ...SLEEPY_POSE, renderScene: scene, intro: SLEEPY_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x2f7a98, fog: [44, 125], fogColor: 0x9a8a98, hemisphere: [0xd0f0f4, 0x80687c, 1.95], sun: { color: 0xe4f4e8, intensity: 1.5, position: [-5, 9, 8] } });
  const sky = addSky(THREE, scene, { top: 0x123a6a, mid: 0x2f7a98, horizon: 0xe8a088, sun: { direction: [-.42, .4, -.8], color: 0xf8fff0, size: 6 }, clouds: { color: 0x8ab8c8, emissive: 0x1c3a4c } });
  const sound = createStorySound(audio), place = createHideout(THREE, scene, kit, { sound }), person = who => createCharacter(THREE, scene, kit, who, { ...L[who], sound }), hero = person('aladdin'), badra = person('badra'), magician = person('magician'), genie = createGenie(THREE, scene, kit, { sound });
  const come = createPathMover(COME), hers = createPathMover(HERS), lamp = createLamp(THREE, scene, kit), snore = createSnore(THREE, scene, [M0.x + .25, 2.3, M0.z + .3]), blanket = createBlanket(THREE, scene, kit, M0), bubbles = createBubbleRide(THREE, scene), books = createBookFlock(THREE, scene), hat = createHatTrick(THREE, scene, kit);
  const sparkles = createSparkles(THREE, scene, { count: 80, name: 'Hideout sparkles' }), spot = new THREE.Vector3(), sparkle = (x, y, z, tint, amount = 16) => sparkles.emit(spot.set(x, y, z), { amount, spread: .9, speed: .8, size: .11, life: 1.3, tint });
  lamp.scale.setScalar(.72); Object.assign(genie, { hips: [...L.genie.hips], yaw: L.genie.yaw, size: .9 }); const hand = new THREE.Vector3(), together = createCrowd([badra]), { ask } = together, stir = createReaction(() => sound('snort'), { duration: 2 }), FACE_HIM = Math.atan2(M0.x - L.grab[0], M0.z - L.grab[1]);
  let heading = 0, her = 0, next = 0, now = TRICKS.order[0], taken = 0, grunt = 0, moment = 0, height = 0, ride = [0, 0], flock = 0, tucked = 0;

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !hero.busy && !badra.busy, onSettle: rest });
  const trick = createActionClock(Math.max(...TRICKS.order.map(name => TRICKS[name].end)), { onEnd: rest });
  const ready = () => clock.settled && !trick.active && !hero.busy;
  function hide() { height = flock = 0; ride = [0, 0]; hat.show(0, 0, 0, 0); for (const name of Object.keys(genie.pose)) genie.pose[name] = 0; }
  /** After the opening: the lamp in Aladdin's hand, the genie behind them, the magician under his blanket. */
  function rest() { resetTravel(hero.travel); resetTravel(badra.travel); hide(); hero.travel.palm = 1; taken = tucked = genie.grow = 1; grunt = 0; }

  function opening(t, dt) {
    const T = hero.travel, B = badra.travel, P = genie.pose, u = part(t, S.come), way = come.progress((u + smooth(u)) / 2), hersNow = hers.progress((u + smooth(u)) / 2), back = smooth(span(t, S.back)), settled = t > S.come[1] - .4, step = hold(t, [S.come[0], S.come[1] - .4], .35), out = hold(t, [S.back[0], S.back[1] - .35], .3);
    heading = t < .05 ? way.yaw : turnToward(heading, !settled ? way.yaw : t < S.back[0] - .2 ? FACE_HIM : L.aladdin.yaw, dt, 3.4); her = t < .05 ? hersNow.yaw : turnToward(her, !settled ? hersNow.yaw : t < S.back[1] ? 1.5 : L.badra.yaw, dt, 3);
    Object.assign(T, { weight: 1, x: way.position[0] + (L.aladdin.x - way.position[0]) * back, z: way.position[2] + (L.aladdin.z - way.position[2]) * back, yaw: heading, walk: .7 * Math.max(step, out), sneak: hold(t, [-1, S.reach[0] - .2], .5), palm: hold(t, [S.reach[0], S.settle + 9], .6) * (1 - hold(t, S.rub, .5)), rub: hold(t, S.rub, .5) });
    Object.assign(B, { weight: 1, x: hersNow.position[0], z: hersNow.position[2], yaw: her, walk: .7 * step, sneak: hold(t, [-1, S.come[1]], .5), call: .7 * hold(t, S.freeze, .5), clap: hold(t, S.cheer, .69) });
    grunt = hold(t, S.snort, .3); taken = part(t, S.take); tucked = part(t, S.tuck); genie.grow = part(t, S.grow); P.cheer = hold(t, [S.grow[1] - .2, S.tuck[0]], .5); P.offer = hold(t, [S.tuck[0], S.tuck[1] + .3], .5); P.bow = hold(t, [S.tuck[1] + .2, S.settle - .3], .5);
    for (const at of [.1, 2.5, 7.4]) if (clock.passed(at)) sound('snore');
    if (clock.passed(S.come[0] + .5)) sound('tiptoe');
    if (clock.passed(S.snort[0])) sound('snort');
    if (clock.passed(S.take[0])) sound('grab');
    if (clock.passed(S.take[1])) sparkle(...lamp.position.toArray(), 0xffe07a);
    if (clock.passed(S.rub[0] + .2)) sound('rub');
    if (clock.passed(S.grow[0])) sound('genie');
    if (clock.passed(S.grow[1] - .3)) { sound('hoho'); sparkle(-.9, 3.4, -2.6, 0xd8a0ff, 26); }
    if (clock.passed(S.tuck[1])) { sound('lampbell'); sparkle(M0.x, 1.5, M0.z + .6, 0xffb0d0, 14); }
  }

  function perform(n, dt) {
    const I = TRICKS[now], T = hero.travel, P = genie.pose, home = L.aladdin; if (n >= I.end) { trick.stop(); return; }
    heading = turnToward(heading, home.yaw, dt, 3); Object.assign(T, { weight: 1, x: home.x, z: home.z, yaw: heading, palm: 1 });
    if (now === 'bubble') {
      const gone = n > I.pop; height = 1.05 * smooth(span(n, I.up)) * (1 - smooth(span(n, I.down))) + .06 * Math.sin(n * 2.4) * hold(n, [I.up[1], I.down[0] - .5], .5); ride = [hold(n, I.small, .7), gone ? 0 : part(n, I.grow)]; T.palm = 1 - hold(n, I.cheer, .7); T.cheer = hold(n, I.cheer, .7); ask(badra, 'wave', hold(n, [3, 5.6], .7)); P.blow = hold(n, [.8, 2.4], .5); P.laugh = hold(n, [4, 6], .5);
      if (trick.passed(I.small[0])) sound('bubbles');
      if (trick.passed(I.up[0])) sound('rise');
      if (trick.passed(I.cheer[0])) sound('cheer');
      if (trick.passed(I.pop)) { sound('pop'); for (const [x, y] of [[-.9, 1.6], [.9, 1.6], [0, 2.5]]) sparkle(x, y, .4, 0xb0f0ff, 12); }
    } else if (now === 'books') {
      flock = part(n, I.fly) * (1 - part(n, I.away)); T.palm = 1 - Math.max(hold(n, I.spell, .7), hold(n, I.cheer, .69)); T.spell = hold(n, I.spell, .7); T.cheer = hold(n, I.cheer, .69); ask(badra, 'clap', hold(n, [2.4, 6], .7)); P.wave = hold(n, [2.4, 5.6], .6);
      if (trick.passed(I.fly[0])) sound('books');
      if (trick.passed(I.cheer[0])) sound('cheer');
      if (trick.passed(I.away[0])) sound('books');
    } else {
      T.palm = 1 - hold(n, I.hands, .7); T.toss = hold(n, I.hands, .7); T.lookUp = .4 * hold(n, [1.4, 6.6], .7); hat.show(1.05 * smooth(span(n, I.grow)) * (1 - smooth(span(n, I.away))), hold(n, I.peek, .8), hold(n, I.stars, .6), n); ask(badra, 'cheer', hold(n, [2.8, 5.6], .7)); P.offer = hold(n, [.3, 2], .5); P.laugh = hold(n, [3, 5.8], .6);
      if (trick.passed(I.grow[0])) sound('swell');
      if (trick.passed(I.peek[0])) sound('hat');
      if (trick.passed(I.away[0])) sound('shrink');
    }
  }

  /** The lamp: on the sleeper's lap, or in Aladdin's right hand; the smoke starts at its spout. */
  function holdLamp() {
    hero.object.position.y = height; hero.object.updateWorldMatrix(true, true); hero.joint('rightWrist').getWorldPosition(hand); const yaw = hero.object.rotation.y, k = smooth(taken), free = 1 - Math.min(1, hero.pose('cheer') + hero.pose('toss')); hand.x += Math.sin(yaw) * .1; hand.z += Math.cos(yaw) * .1; hand.y += .06 * free;
    lamp.position.set(...LAP).lerp(hand, k); lamp.position.y += arc(k, .3); lamp.rotation.y = M0.yaw + Math.PI + (yaw - M0.yaw) * k; genie.spout = [lamp.position.x + Math.cos(lamp.rotation.y) * .4, lamp.position.y + .28, lamp.position.z - Math.sin(lamp.rotation.y) * .4];
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step); moment += step; const mine = stir.step(step);
    if (!clock.settled) opening(t, step); else { const n = trick.update(step); if (trick.active) perform(n, step); together.join(step); }
    const wake = Math.max(grunt, mine); Object.assign(magician.travel, { sit: 1, sleep: 1, nod: .9 * wake, lookUp: .7 * wake });
    for (const thing of [hero, badra, magician, place, sky, sparkles]) thing.update(step);
    magician.object.position.y = -.45; holdLamp(); genie.update(step); snore.show(1 - .8 * wake, moment); blanket.show(tucked); bubbles.show(ride[0], ride[1], moment, [M0.x - .2, 1.7, M0.z + .5], height); books.show(flock, moment);
  }
  function reset() {
    for (const thing of [clock, trick, hero, badra, magician, genie, place, sky, stir]) thing.reset();
    together.reset(); sparkles.clear(); heading = her = next = taken = grunt = moment = tucked = 0; now = TRICKS.order[0]; hide(); genie.grow = 0; update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC['sleepy-magician'], tapTargets: [
    { ...targetOf(hero), cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
      onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; heading = L.aladdin.yaw; trick.start(); } },
    { ...targetOf(magician), onTap: () => stir.onTap() }, ...[badra, genie, ...place.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
