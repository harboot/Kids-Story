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
import { createCrowd } from './crowd.js';
import { GARDEN, createGarden, gardenLawn } from './garden.js';
import { createGiantFlower, createGift, createPetalSwirl, createRainbow } from './jewel-magic.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { TAU, arc } from './props.js';
import { addSky } from './sky.js';
import { closeUpOf, createActor, createCuts, createWalk, facing } from './stage.js';
import { COURT_FILM as F, createPrincessFilm } from './princess-watch.js';

// Scene 6, "Princess Badra". The film (princess-watch.js): in the palace garden Aladdin gives the
// princess a jewel from the cave. It becomes the pendant of her necklace, every flower opens, and
// they play with the peacock, the petals and a flower as big as a table. In play every tap on Aladdin is the next surprise: a flower lifts him up, the two of them dance, and the
// jewel paints a rainbow over them.
export const COURT_LAYOUT = Object.freeze({ aladdin: Object.freeze({ x: 0, z: 0, yaw: .05 }), badra: Object.freeze({ x: -1.55, z: -.35, yaw: .38 }), dance: Object.freeze({ centre: Object.freeze([-.55, -.12]), r: .563 }) });
const L = COURT_LAYOUT, START = Math.atan2(-L.dance.centre[0], -L.dance.centre[1]);
/** What happens when, in the film's own seconds. */
export const COURT_STEPS = Object.freeze({
  walk: [F.walk, F.meet - .5], come: [F.meet + .4, F.meet + 4.6], hello: [F.meet + 1.8, F.meet + 4.6], bow: [F.gift + .5, F.gift + 2.6], show: [F.gift + 3.4, F.give + 2.4], rise: [F.gift + 4, F.gift + 5.4], gasp: [F.shine + .6, F.shine + 4], fly: [F.give + 1.6, F.give + 4.4], thanks: [F.give + 4.8, F.bloom - .2],
  bloom: [F.bloom + .2, F.bloom + 5.6], cheer: [F.bloom + 4, F.bloom + 6.6], peacock: F.animals + .7, elephant: F.animals + 3.4, turn: [F.dance + .2, F.flower - .2], grow: [F.flower + .4, F.flower + 2.8], open: [F.flower + 2, F.flower + 4], rainbow: [F.friends + .4, F.friends + 3.6], wave: [F.friends + 3, F.end + 1],
});
const S = COURT_STEPS, POOLSIDE = Object.freeze({ x: -1, z: -2.9 }), BY_ANIMALS = Object.freeze([Object.freeze({ x: 2.95, z: -4.5 }), Object.freeze({ x: 1.85, z: -5.05 })]);
export const courtGround = (x, z) => (Math.hypot(x - L.badra.x, z - L.badra.z) < .8 ? 2.2 : gardenLawn(x, z));
export const COURT_POSE = aladdinPose([L.aladdin.x, L.aladdin.z], { orbitGround: courtGround });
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
/** Camera moments of the things that stand far off or are small. */
const G = GARDEN;
export const COURT_CLOSE_UPS = Object.freeze({
  elephant: closeUpOf(G.elephant, { y: 1.9, distance: 5.4, height: .8 }), peacock: closeUpOf(G.peacock, { y: 1.3, distance: 4.4, height: .7 }), 'rose-arch': closeUpOf(G.arch, { y: 1.8, distance: 5, height: .5 }), pavilion: closeUpOf(G.pavilion, { y: 2, distance: 5.2, height: 0.6, side: 0.18, from: COURT_POSE, lift: 1.2 }),
  gazelles: closeUpOf(G.gazelles, { y: 1.3, distance: 4.6, height: .7 }), 'lotus-pond': closeUpOf(G.lotus, { y: .5, distance: 4, height: 1.6 }), turtles: closeUpOf(G.turtles, { y: .5, distance: 3.6, height: 1.5 }), 'butterfly-bush': closeUpOf(G.butterflies, { y: 1.1, distance: 3.9, height: .9 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

export function createPrincessScene({ THREE, scene, audio }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'princess'), ...COURT_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { sun } = setupSceneLighting(THREE, scene, { sky: 0xa8e0f4, fog: [50, 130], fogColor: 0xe0f0ec, hemisphere: [0xfffaf0, 0x9ab880, 2.1], sun: { color: 0xfff0cc, intensity: 2.1, position: [5, 10, 8] } });
  const sky = addSky(THREE, scene, { top: 0x3a9ae8, mid: 0x9adcf4, horizon: 0xfff0d0, sun: { direction: [-.5, .55, -.6], color: 0xfff8d4, size: 5 }, clouds: { color: 0xffffff, emissive: 0x8a98a0 } });
  const sound = createStorySound(audio), garden = createGarden(THREE, scene, kit, { sound }), person = who => createCharacter(THREE, scene, kit, who, { ...L[who], sound }), hero = person('aladdin'), badra = person('badra');
  const gift = createGift(THREE, scene, kit), flower = createGiantFlower(THREE, scene, kit), swirl = createPetalSwirl(THREE, scene, L.dance.centre), rainbow = createRainbow(THREE, scene);
  const sparkles = createSparkles(THREE, scene, { count: 100, name: 'Garden sparkles' }), spot = new THREE.Vector3(), sparkle = (x, y, z, tint, amount = 16) => sparkles.emit(spot.set(x, y, z), { amount, spread: .9, speed: .8, size: .11, life: 1.3, tint });
  const hand = new THREE.Vector3(), chest = new THREE.Vector3(), tip = new THREE.Vector3(), together = createCrowd([badra]), { ask } = together;
  let heading = 0, hers = L.badra.yaw, next = 0, now = TRICKS.order[0], given = 0, held = 0, aloft = 0, along = 0, glow = 0, moment = 0;

  let time = 0, before = 0, shadows = null;
  const film = createPrincessFilm({ at: seconds => { time = seconds; }, start() { resetPose(); } });
  const cuts = createCuts(() => film), actors = { hero: createActor(hero, { speed: 3.4 }), badra: createActor(badra, { speed: 3.4 }) }, closeUps = createCloseUps();
  const walk = createWalk([[0, 12], [.3, 9], [0, 6.2]], S.walk), come = createWalk([[1.5, 2.6], [.9, .6], [.25, -1.5]], S.come);
  const trick = createActionClock(Math.max(...TRICKS.order.map(name => TRICKS[name].end)), { onEnd: rest });
  const ready = () => !film.playing && !trick.active && !hero.busy && !closeUps.active;
  function hide() { flower.show(0, 0, 0); swirl.show(0); rainbow.show(0, 0); aloft = along = glow = 0; }
  /** In Play: the jewel hangs on her necklace and the garden is in bloom. */
  function rest() { resetTravel(hero.travel); resetTravel(badra.travel); hide(); given = held = 1; garden.bloom = 1; }

  /** The film at `t` seconds: where both are, and what the jewel and the garden do. */
  function act(t, dt) {
    const cut = cuts.cut(t), passed = at => before < at && t >= at, on = (a, b, edge = .7) => between(t, a, b, edge), A = { ...L.aladdin }, B = { ...L.badra }, toHer = facing(A, B), toHim = facing(B, A);
    let his, her; aloft = 0;
    if (t < F.meet) { his = { ...walk.at(t), look: .55 * Math.sin(t * .9), lookUp: .35 * on(1.5, 5.5), joy: 1, gasp: .5 * on(3.6, 5.4) }; her = { ...POOLSIDE, yaw: 2.6 }; }
    else if (t < F.gift) { const w = come.at(t); his = { ...w, yaw: t < S.come[1] ? w.yaw : facing(w, POOLSIDE), joy: 1, wave: on(F.meet + 3.4, F.meet + 6.4) }; her = { ...POOLSIDE, yaw: t < F.meet + 1.2 ? 2.6 : facing(POOLSIDE, w), look: .4 * on(F.meet + .2, F.meet + 1.4, .4), reach: .6 * on(-1, F.meet + 1), wave: on(...S.hello), talk: on(F.meet + 4, F.meet + 6, .3), joy: 1 }; }
    else if (t < F.shine) { his = { ...A, yaw: toHer + .3, bow: on(...S.bow), palm: on(...S.show, .8), talk: on(F.gift + 3, F.gift + 5.4, .3), joy: 1 }; her = { ...B, yaw: toHim - .3, bow: .5 * on(F.gift + 1.3, F.gift + 3), joy: 1, gasp: on(F.gift + 5, F.shine + 1), look: .2 * on(F.gift + 3.4, F.shine + 1) }; }
    else if (t < F.bloom) { his = { ...A, yaw: toHer + .3, palm: on(...S.show, .8), joy: 1, talk: on(F.shine + 3.6, F.shine + 5.6, .3), clap: on(S.fly[1], F.bloom) }; her = { ...B, yaw: toHim - .3, gasp: on(...S.gasp), call: .8 * on(...S.gasp), joy: on(S.gasp[1], F.bloom + 1), think: on(F.shine + 4.6, F.give + .6), nod: .6 * on(F.give + .4, F.give + 1.8), bow: .5 * on(...S.thanks), talk: on(S.thanks[0], S.thanks[1], .3) }; }
    else if (t < F.animals) { his = { ...A, yaw: A.yaw + 1.1 * Math.sin((t - F.bloom) * .8), lookUp: .3, look: .5 * Math.sin((t - F.bloom) * 1.1), gasp: .7 * on(F.bloom + .6, F.bloom + 3), joy: 1, cheer: on(...S.cheer) }; her = { ...B, yaw: B.yaw - 1.2 * Math.sin((t - F.bloom) * .7), look: -.5 * Math.sin((t - F.bloom) * 1), palm: on(F.bloom + .8, F.bloom + 3.2), joy: 1, clap: on(F.bloom + 3.6, F.bloom + 6.8) }; }
    else if (t < F.dance) { const [a, b] = BY_ANIMALS, to = t < S.elephant ? G.peacock : G.elephant; his = { ...a, yaw: facing(a, to), lookUp: .3, point: on(F.animals + .4, F.animals + 2.4), cheer: on(S.elephant + .9, F.dance + .2), joy: 1 }; her = { ...b, yaw: facing(b, to), lookUp: .3, clap: on(F.animals + 1.4, F.animals + 3.6), wave: on(S.elephant + 1, F.dance), joy: 1 }; }
    else if (t < F.flower) { const { centre: [cx, cz], r } = L.dance, a = START + TAU * 2 * smooth(span(t, S.turn)), steps = .6 * on(...S.turn, .6); his = { x: cx + Math.sin(a) * r, z: cz + Math.cos(a) * r, yaw: a + Math.PI, carry: 1, walk: steps, joy: 1, laugh: 0 }; her = { x: cx - Math.sin(a) * r, z: cz - Math.cos(a) * r, yaw: a, carry: 1, walk: steps, joy: 1 }; }
    else if (t < F.friends) { aloft = flowerTop(t); his = { ...A, yaw: A.yaw - .5 * on(F.flower + 4.4, F.friends), gasp: .8 * on(F.flower + .6, F.flower + 2.6), look: .3 * Math.sin(t), joy: 1, cheer: on(F.flower + 3, F.flower + 5.6), wave: on(F.flower + 5.8, F.friends + .4) }; her = { ...B, yaw: toHim - .6, lookUp: on(F.flower + .8, F.friends + .5), call: .7 * on(F.flower + .8, F.flower + 2.6), laugh: on(F.flower + 2.8, F.flower + 4.8), clap: on(F.flower + 5, F.friends + .4), joy: 1 }; }
    else { const seen = on(S.rainbow[0], S.wave[0] + .2); his = { ...A, yaw: toHer * seen * .8 + A.yaw * (1 - seen), lookUp: .5 * seen, hug: 0, wave: on(...S.wave), joy: 1, laugh: .6 * on(F.friends + 1, F.friends + 2.8) }; her = { ...B, yaw: B.yaw + .5 * seen, lookUp: .5 * seen, clap: on(F.friends + .6, F.friends + 2.6), wave: on(S.wave[0] + .3, S.wave[1]), joy: 1 }; }
    actors.hero.pose(his, dt, cut); actors.badra.pose(her, dt, cut);
    swirl.show(.8 * on(F.dance + .3, F.flower - .1, .8), t); rainbow.show(0, part(t, S.rainbow));
    if (t < F.flower || t >= F.friends) flower.show(0, 0, 0);
    held = smooth(span(t, S.rise)); given = part(t, S.fly); glow = on(S.rise[0], S.thanks[1], .8); garden.bloom = part(t, S.bloom);
    if (passed(.1)) sound('garden');
    if (passed(.3) || passed(S.come[0])) sound('steps');
    if (passed(S.hello[0]) || passed(S.wave[0])) sound('hello');
    if (passed(S.rise[0] + .3)) { sound('lampbell'); sparkle(...gift.object.position.toArray(), 0xff9ab8); }
    if (passed(S.gasp[0] + .2)) sound('gasp');
    for (const at of [F.shine + 1.6, F.shine + 4]) if (passed(at)) sparkle(...gift.object.position.toArray(), 0xffe0a0, 14);
    if (passed(S.fly[0])) sound('jewels');
    if (passed(S.fly[1])) { sound('butterfly'); sparkle(...gift.object.position.toArray(), 0xffe07a, 22); }
    if (passed(S.bloom[0] + .3)) sound('blossom');
    if (passed(S.cheer[0]) || passed(F.flower + 3)) sound('cheer');
    if (passed(S.peacock)) play('peacock');
    if (passed(S.elephant)) play('elephant');
    if (passed(S.turn[0])) sound('dance');
    if (passed(S.grow[0])) sound('rise');
    if (passed(S.open[0])) { sound('blossom'); sparkle(0, 1.4, .3, 0xffb0d0, 26); }
    if (passed(S.rainbow[0])) sound('rainbow');
    before = t;
  }
  const play = id => garden.targets.find(one => one.id === id).onTap();
  function flowerTop(t) { flower.show(part(t, S.grow), smooth(span(t, S.open)), t); return flower.top; }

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
    badra.joint('chest').getWorldPosition(chest); chest.add(spot.set(Math.sin(yaw) * .2, .1, Math.cos(yaw) * .2)); const own = gift.object.position, painting = !film.playing && trick.active && now === 'rainbow';
    if (painting) own.lerpVectors(tip, chest, given); else { hero.joint('rightWrist').getWorldPosition(hand); hand.y += .12 + .22 * held; own.lerpVectors(hand, chest, smooth(given)); own.y += arc(smooth(given), .7); }
    const small = painting ? 1.25 - .75 * given : (1 - .5 * smooth(given)) * held; gift.object.scale.setScalar(Math.max(.001, small)); gift.object.visible = small > .01; gift.object.rotation.y = yaw; gift.shine(glow * (given > .98 ? .6 : 1), moment);
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0; moment += step;
    if (film.playing) act(time, step); else { const n = trick.update(step); if (trick.active) perform(n, step); together.join(step); }
    for (const thing of [hero, badra, garden, sky, sparkles, closeUps]) thing.update(step);
    place();
    shadows?.update(step);
  }
  function resetPose() {
    time = before = 0;
    for (const thing of [trick, closeUps, cuts, hero, badra, garden, sky]) thing.reset();
    for (const actor of Object.values(actors)) actor.release();
    shadows?.reset();
    together.reset(); sparkles.clear(); heading = next = given = held = moment = 0; hers = L.badra.yaw; now = TRICKS.order[0]; rest(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  const near = target => { // a tap on a thing far off brings the camera to it first
    const plan = COURT_CLOSE_UPS[target.id]; if (!plan) return target;
    const close = closeUps.target(plan, target.onTap); return { ...target, onTap: close.onTap, cinematic: () => (film.playing || trick.active ? null : close.cinematic()) };
  };
  reset();
  mergeColoredParts(THREE, scene);
  shadows = createSunShadows({ THREE, scene }, sun, { center: [0, -1], half: 9, intensity: .5, keep: node => !/palace front|garden scenery|sand round/i.test(node.name) });
  return Object.assign(template.complete({ update, reset, music: MUSIC.princess, tapTargets: [
    { ...targetOf(hero), cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
      onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; heading = L.aladdin.yaw; hers = L.badra.yaw; trick.start(); closeUps.block(TRICK_CINEMATICS[now].duration); } },
    ...[badra, ...garden.targets].map(one => near(targetOf(one))),
  ].map(toTapTarget) }), { watch: film });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
