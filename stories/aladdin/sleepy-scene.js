import { createCloseUps } from '../../core/close-ups.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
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
import { createSnore } from './clues.js';
import { createCrowd } from './crowd.js';
import { createGenie } from './genie.js';
import { CHAIR, HIDEOUT, createHideout, hideoutGround } from './hideout.js';
import { createLamp } from './lamp.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createBlanket, createBookFlock, createBubbleRide, createHatTrick } from './night-tricks.js';
import { arc, createReaction } from './props.js';
import { addSky } from './sky.js';
import { closeUpOf, createActor, createCuts, createWalk, facing } from './stage.js';
import { SLEEPY_FILM as F, createSleepyFilm } from './sleepy-watch.js';

// Scene 9, "The Sleepy Magician". The film (sleepy-watch.js): the magician snores in his big chair
// with the lamp on his lap. Aladdin and Princess Badra tiptoe up to him; he snorts, they stand
// still, he sleeps on, and Aladdin takes the lamp. The genie comes out and tucks a blanket round
// the sleeper. In play every tap on Aladdin is the next surprise: a ride in a bubble, a flock of
// books, and a rabbit in a magic hat.
export const SLEEPY_LAYOUT = Object.freeze({ aladdin: Object.freeze({ x: 0, z: 0, yaw: .1 }), badra: Object.freeze({ x: -1.6, z: -.2, yaw: .35 }), magician: Object.freeze({ x: CHAIR.x, z: CHAIR.z, yaw: CHAIR.yaw }), grab: Object.freeze([.98, -.42]), genie: Object.freeze({ hips: Object.freeze([-.95, 2.15, -2.9]), yaw: .15 }) });
const L = SLEEPY_LAYOUT, M0 = L.magician, LAP = Object.freeze([M0.x + Math.sin(M0.yaw) * .36, .76, M0.z + Math.cos(M0.yaw) * .36]);
/** What happens when, in the film's own seconds. */
export const SLEEPY_STEPS = Object.freeze({
  tiptoe: [F.tiptoe, F.closer - .5], closer: [F.closer, F.snort - .7], snort: [F.snort + 1.4, F.snort + 4.6], freeze: [F.snort + 1.8, F.still + 4], calm: [F.still + 4.4, F.take], step: [F.take + .2, F.take + 1.8], take: [F.take + 3.4, F.take + 4.8], away: [F.take + 5.4, F.owl], owl: F.owl + 1.4,
  rub: [F.rub + .4, F.rub + 3], grow: [F.rub + 2.6, F.rub + 5.2], thanks: [F.thanks + .4, F.thanks + 4.2], tuck: [F.tuck + 1.2, F.tuck + 3.4], wave: [F.tuck + 4.4, F.end + 1],
});
const S = SLEEPY_STEPS;
export const sleepyGround = (x, z) => (Math.hypot(x - L.badra.x, z - L.badra.z) < .8 ? 2.2 : Math.hypot(x - L.genie.hips[0], z - L.genie.hips[2]) < 1.4 ? 5.4 : hideoutGround(x, z));
export const SLEEPY_POSE = aladdinPose([L.aladdin.x, L.aladdin.z], { position: Object.freeze([.5, 2.7, 5.9]), target: Object.freeze([0, 1.8, 0]), orbitGround: sleepyGround });
export const TRICKS = Object.freeze({ order: Object.freeze(['bubble', 'books', 'hat']),
  bubble: Object.freeze({ end: 9, small: [.2, 7.6], grow: [1, 2.4], up: [2.3, 4], down: [6, 7.4], pop: 7.5, cheer: [3.4, 5.8] }),
  books: Object.freeze({ end: 8.8, fly: [.2, 2], away: [6.6, 8.3], spell: [.2, 2.6], cheer: [3.6, 5.6] }),
  hat: Object.freeze({ end: 8.8, hands: [.1, 7.6], grow: [.4, 1.5], peek: [2, 6.2], stars: [2.6, 5.8], away: [6.9, 7.9] }) });
// Where the two stop on their way to the chair.
const HALT = Object.freeze([Object.freeze({ x: .42, z: .3 }), Object.freeze({ x: -.75, z: .5 })]);
/** Camera moments of the things that stand far off or are small. */
const H = HIDEOUT;
export const SLEEPY_CLOSE_UPS = Object.freeze({
  cauldron: closeUpOf(H.cauldron, { y: 1.3, distance: 4.4, height: 0.8, side: 0.38 }), owl: closeUpOf(H.owl, { y: 2.8, distance: 4.4, height: 0.2, side: 0.18, from: SLEEPY_POSE, lift: 1.8 }), 'spell-books': closeUpOf(H.books, { y: 1.1, distance: 4, height: 0.9, side: -0.22, from: SLEEPY_POSE, lift: 1.8 }), potions: closeUpOf(H.potions, { y: 1.4, distance: 4, height: 0.5, side: 0.18, from: SLEEPY_POSE, lift: 1.2 }), 'crystal-ball': closeUpOf(H.crystal, { y: 1.6, distance: 3.6, height: .5 }),
  'snake-basket': closeUpOf(H.snake, { y: 1.3, distance: 4, height: .6 }), 'cactus-choir': closeUpOf(H.cactus, { y: 1.3, distance: 4.2, height: .6 }), jerboas: closeUpOf(H.jerboas, { y: .7, distance: 3.8, height: 1.1 }), 'sleeping-camel': closeUpOf(H.camel, { y: 1, distance: 4.6, height: 1 }),
});
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  bubble: view(9.2, { t: 1.8, look: [.2, 1.9, 0], angle: .1, distance: 6.8, height: .5 }, { t: 5.6, look: [0, 2.2, 0], angle: -.14, distance: 7, height: .1 }),
  books: view(9, { t: 1.8, look: [0, 1.8, 0], angle: .2, distance: 7, height: .7 }, { t: 6, look: [0, 1.8, 0], angle: -.2, distance: 7, height: .5 }),
  hat: view(9, { t: 1.8, look: [0, 2.8, 0], angle: .1, distance: 7.6, height: -.1 }, { t: 6, look: [0, 2.9, 0], angle: -.1, distance: 7.6, height: -.2 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

export function createSleepyScene({ THREE, scene, audio }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'sleepy-magician'), ...SLEEPY_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { sun } = setupSceneLighting(THREE, scene, { sky: 0x2f7a98, fog: [44, 125], fogColor: 0x9a8a98, hemisphere: [0xd0f0f4, 0x80687c, 1.95], sun: { color: 0xe4f4e8, intensity: 1.5, position: [-5, 9, 8] } });
  const sky = addSky(THREE, scene, { top: 0x123a6a, mid: 0x2f7a98, horizon: 0xe8a088, sun: { direction: [-.42, .4, -.8], color: 0xf8fff0, size: 6 }, clouds: { color: 0x8ab8c8, emissive: 0x1c3a4c } });
  const sound = createStorySound(audio), place = createHideout(THREE, scene, kit, { sound }), person = who => createCharacter(THREE, scene, kit, who, { ...L[who], sound }), hero = person('aladdin'), badra = person('badra'), magician = person('magician'), genie = createGenie(THREE, scene, kit, { sound });
  const lamp = createLamp(THREE, scene, kit), snore = createSnore(THREE, scene, [M0.x + .25, 2.3, M0.z + .3]), blanket = createBlanket(THREE, scene, kit, M0), bubbles = createBubbleRide(THREE, scene), books = createBookFlock(THREE, scene), hat = createHatTrick(THREE, scene, kit);
  const sparkles = createSparkles(THREE, scene, { count: 80, name: 'Hideout sparkles' }), spot = new THREE.Vector3(), sparkle = (x, y, z, tint, amount = 16) => sparkles.emit(spot.set(x, y, z), { amount, spread: .9, speed: .8, size: .11, life: 1.3, tint });
  lamp.scale.setScalar(.72); Object.assign(genie, { hips: [...L.genie.hips], yaw: L.genie.yaw, size: .9 }); const hand = new THREE.Vector3(), together = createCrowd([badra]), { ask } = together, stir = createReaction(() => sound('snort'), { duration: 2 });
  let heading = 0, next = 0, now = TRICKS.order[0], taken = 0, grunt = 0, moment = 0, height = 0, ride = [0, 0], flock = 0, tucked = 0;

  let time = 0, before = 0, shadows = null;
  const film = createSleepyFilm({ at: seconds => { time = seconds; }, start() { resetPose(); } });
  const cuts = createCuts(() => film), actors = { hero: createActor(hero, { speed: 3.2 }), badra: createActor(badra, { speed: 3.2 }) }, closeUps = createCloseUps(), slow = { pace: .62 }, [a, b] = HALT;
  const walks = { far: [createWalk([[-4.4, 5.9], [-3.2, 4], [-2.1, 2.3]], S.tiptoe, slow), createWalk([[-5.5, 5.5], [-4.4, 3.8], [-3.2, 2.3]], S.tiptoe, slow)], near: [createWalk([[-2.1, 2.6], [-.7, 1.1], [a.x, a.z]], S.closer, slow), createWalk([[-3.1, 2.4], [-1.9, 1.2], [b.x, b.z]], S.closer, slow)], step: createWalk([[a.x, a.z], L.grab], S.step, slow), away: createWalk([L.grab, [.4, .2], [-.4, 1.2]], S.away, slow) };
  const trick = createActionClock(Math.max(...TRICKS.order.map(name => TRICKS[name].end)), { onEnd: rest });
  const ready = () => !film.playing && !trick.active && !hero.busy && !closeUps.active;
  function hide() { height = flock = 0; ride = [0, 0]; hat.show(0, 0, 0, 0); for (const name of Object.keys(genie.pose)) genie.pose[name] = 0; }
  /** In Play: the lamp in Aladdin's hand, the genie behind them, the magician under his blanket. */
  function rest() { resetTravel(hero.travel); resetTravel(badra.travel); hide(); hero.travel.palm = 1; taken = tucked = genie.grow = 1; grunt = 0; }

  /** The film at `t` seconds: the two on tiptoe, the sleeper, the lamp and the genie. */
  function act(t, dt) {
    const cut = cuts.cut(t), passed = at => before < at && t >= at, on = (from, to, edge = .7) => between(t, from, to, edge), P = genie.pose, chair = [M0.x, M0.z];
    let his, her;
    if (t < F.tiptoe) { his = { ...walks.far[0].at(F.tiptoe) }; her = { ...walks.far[1].at(F.tiptoe) }; }
    else if (t < F.closer) { const [one, two] = walks.far; his = { ...one.at(t), sneak: 1, look: -.5 * on(F.tiptoe + 1.4, F.tiptoe + 3) + .2 * Math.sin(t * 1.4) }; her = { ...two.at(t), sneak: 1, look: .5 * on(F.tiptoe + 2, F.tiptoe + 4), joy: .6 }; }
    else if (t < F.snort) { const [one, two] = walks.near; his = { ...one.at(t), sneak: 1, look: .2 * Math.sin(t * 1.4) }; her = { ...two.at(t), sneak: 1, look: -.2 * Math.sin(t * 1.2) }; }
    else if (t < F.take) { const fear = on(...S.freeze, .35), calm = on(...S.calm), yawA = facing(a, chair), yawB = facing(b, chair); his = { ...a, yaw: yawA - .7 * calm, sneak: 1 - fear, gasp: fear, call: .8 * on(S.freeze[0], S.freeze[1] - 1.6, .4), look: .25 * Math.sin(t * 2.2) * on(F.still, F.still + 3.4), joy: calm, nod: .7 * calm }; her = { ...b, yaw: yawB + .1 * calm, sneak: 1 - fear, gasp: fear, call: on(S.freeze[0] + .2, S.freeze[1], .4), joy: calm, nod: .5 * on(S.calm[0] + .5, F.take + .4), look: .3 * calm }; }
    else if (t < F.owl) { const w = t < S.away[0] ? walks.step.at(t) : walks.away.at(t), lifting = on(S.step[1], S.take[1]); his = { ...w, yaw: t < S.step[1] - .2 || t > S.away[0] ? w.yaw : facing(L.grab, chair), sneak: on(F.take - 1, S.step[1]), bow: .35 * lifting, palm: on(S.step[1] - .2, F.rub + 1), joy: on(S.take[1] - .4, F.owl + 1), gasp: .4 * on(S.step[1], S.take[0]) }; her = { ...b, yaw: facing(b, L.grab), call: .8 * on(F.take + 1, S.take[1]), gasp: .6 * on(F.take + 1, S.take[1]), clap: .7 * on(S.take[1] + .4, F.owl + .4), joy: on(S.take[1], F.owl + 1) }; }
    else if (t < F.rub) { his = { x: -.4, z: 1.2, yaw: .1, palm: 1, joy: 1 }; her = { ...L.badra, yaw: .35, joy: 1 }; }
    else if (t < F.thanks) { his = { ...L.aladdin, yaw: .1 - .5 * on(S.grow[0] + 1, F.thanks + 1), rub: on(...S.rub, .6), palm: 1 - on(...S.rub, .6), lookUp: .7 * on(S.grow[0] + .4, F.thanks + 1), joy: 1 }; her = { ...L.badra, yaw: t < S.grow[0] + .3 ? 1.3 : .8, gasp: on(S.grow[0], S.grow[1]), lookUp: .7 * on(S.grow[0] + .4, F.thanks + 1), clap: on(S.grow[1] - .2, F.thanks), joy: on(S.grow[1] - .6, F.thanks + 1) }; }
    else if (t < F.tuck) { his = { ...L.aladdin, yaw: -.5, palm: 1, bow: .4 * on(F.thanks + 2, F.thanks + 4.4), lookUp: .5, joy: 1, talk: on(F.thanks + 4.6, F.thanks + 6.6, .3) }; her = { ...L.badra, yaw: .7, bow: .5 * on(F.thanks + 2.4, F.thanks + 4.6), lookUp: .5, wave: on(F.thanks + 5, F.tuck), joy: 1 }; }
    else { his = { ...L.aladdin, yaw: t < S.wave[0] ? 1.5 : .9, palm: 1, sneak: 0, look: .3 * on(F.tuck + 1, F.tuck + 3), wave: on(...S.wave), joy: 1 }; her = { ...L.badra, yaw: 1.3, call: .7 * on(F.tuck + 1.8, F.tuck + 4), wave: on(S.wave[0] + .3, S.wave[1]), joy: 1 }; }
    actors.hero.pose(his, dt, cut); actors.badra.pose(her, dt, cut);
    grunt = on(...S.snort, .5); taken = part(t, S.take); tucked = part(t, S.tuck); genie.grow = part(t, S.grow);
    P.cheer = on(S.grow[1] - 1, F.thanks - .2, .6); P.bow = on(F.thanks + .6, F.thanks + 3.2); P.talk = on(...S.thanks, .3); P.think = on(F.thanks + 5, F.tuck + .2); P.offer = on(S.tuck[0] - .4, S.tuck[1] + .6); P.wave = on(S.wave[0] + .2, S.wave[1]);
    genie.look = t < F.tuck - 1.6 ? [.3, -.6] : [.9, -.5];
    for (const at of [.3, 3.6, F.closer + 3, F.snort + .1, S.calm[0], F.owl + 4, F.tuck + .4]) if (passed(at)) sound('snore');
    for (const at of [S.tiptoe[0] + .2, S.closer[0] + .2, S.step[0], S.away[0]]) if (passed(at)) sound('tiptoe');
    if (passed(S.snort[0])) sound('snort');
    if (passed(S.freeze[0] + .2)) sound('gasp');
    if (passed(S.take[0])) sound('grab');
    if (passed(S.take[1])) sparkle(...lamp.position.toArray(), 0xffe07a);
    if (passed(S.owl)) place.targets.find(one => one.id === 'owl').onTap();
    if (passed(S.rub[0] + .2)) sound('rub');
    if (passed(S.grow[0])) sound('genie');
    if (passed(S.grow[1] - .5)) { sound('hoho'); sparkle(-.9, 3.4, -2.6, 0xd8a0ff, 26); }
    if (passed(S.tuck[1])) { sound('lampbell'); sparkle(M0.x, 1.5, M0.z + .6, 0xffb0d0, 14); }
    before = t;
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
    lamp.position.set(...LAP).lerp(hand, k); lamp.position.y += arc(k, .3); lamp.rotation.y = M0.yaw + Math.PI + (yaw - M0.yaw) * k; const spout = [lamp.position.x + Math.cos(lamp.rotation.y) * .4, lamp.position.y + .28, lamp.position.z - Math.sin(lamp.rotation.y) * .4];
    // Move the hidden genie to the lamp only while the owl is on the screen.
    const source = film.playing ? smooth(span(time, [F.owl + .5, F.rub])) : 1;
    genie.spout = LAP.map((v, i) => v + (spout[i] - v) * source);
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0; moment += step; const mine = stir.step(step);
    if (film.playing) act(time, step); else { const n = trick.update(step); if (trick.active) perform(n, step); together.join(step); }
    const wake = Math.max(grunt, mine); Object.assign(magician.travel, { sit: 1, sleep: 1, nod: .9 * wake, lookUp: .7 * wake });
    for (const thing of [hero, badra, magician, place, sky, sparkles, closeUps]) thing.update(step);
    magician.object.position.y = -.45; holdLamp(); genie.update(step); snore.show(1 - .8 * wake, moment); blanket.show(tucked); bubbles.show(ride[0], ride[1], moment, [M0.x - .2, 1.7, M0.z + .5], height); books.show(flock, moment);
    shadows?.update(step);
  }
  function resetPose() {
    time = before = 0;
    for (const thing of [trick, closeUps, cuts, hero, badra, magician, genie, place, sky, stir]) thing.reset();
    for (const actor of Object.values(actors)) actor.release();
    shadows?.reset();
    together.reset(); sparkles.clear(); heading = next = taken = grunt = moment = tucked = 0; now = TRICKS.order[0]; rest(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  const near = target => { // a tap on a thing far off brings the camera to it first
    const plan = SLEEPY_CLOSE_UPS[target.id]; if (!plan) return target;
    const close = closeUps.target(plan, target.onTap); return { ...target, onTap: close.onTap, cinematic: () => (film.playing || trick.active ? null : close.cinematic()) };
  };
  reset();
  mergeColoredParts(THREE, scene);
  shadows = createSunShadows({ THREE, scene }, sun, { center: [0, -.5], half: 9, intensity: .5, keep: node => !/night sand/i.test(node.name) });
  return Object.assign(template.complete({ update, reset, music: MUSIC['sleepy-magician'], tapTargets: [
    { ...targetOf(hero), cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
      onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; heading = L.aladdin.yaw; trick.start(); closeUps.block(TRICK_CINEMATICS[now].duration); } },
    { ...targetOf(magician), onTap: () => stir.onTap() }, ...[badra, genie, ...place.targets].map(one => near(targetOf(one))),
  ].map(toTapTarget) }), { watch: film });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
