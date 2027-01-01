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
import { CAVERN, TREE_ORDER, cavernGround, createCavern } from './cavern.js';
import { createCrystalRing, createJewelButterfly, createLampRays } from './jewels.js';
import { createLamp } from './lamp.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { TAU, arc } from './props.js';
import { closeUpOf, createActor, createCuts, createWalk, facing } from './stage.js';
import { GARDEN_FILM as F, createJewelGardenFilm } from './jewel-garden-watch.js';

// Scene 3, "The Jewel Garden". The film (jewel-garden-watch.js): Aladdin comes down the stairs,
// wonders at the trees and the water, and finds the old lamp in its sunbeam. In play the lamp
// lies on his right hand. Every tap on him is the next surprise: jewels gather into a great butterfly,
// a ring of crystals plays a tune while he turns round, and the lamp throws coloured light.
export const GARDEN_LAYOUT = Object.freeze({ aladdin: Object.freeze({ x: 0, z: 0, yaw: .1 }) });
const L = GARDEN_LAYOUT;
/** What happens when, in the film's own seconds. */
export const GARDEN_STEPS = Object.freeze({
  down: [F.stairs + .2, F.stairs + 6.4], come: [F.trees, F.trees + 2.6], lights: F.trees + 1.2, wonder: [F.trees + 2.4, F.trees + 7], touch: [F.ruby + .2, F.ruby + 3], pick: [F.ruby + 3.2, F.ruby + 6.4], splash: [F.water + 1.6, F.water + 5], think: [F.think + .5, F.think + 4.2],
  close: [F.beam + 1, F.beam + 4.4], reach: [F.lamp + .8, F.lamp + 3.4], take: [F.lamp + 2, F.lamp + 3.2], blow: [F.lift + .5, F.lift + 2.4], lift: [F.lift + 3, F.rays + 6.6], shine: [F.rays - 1, F.rays + 6.4], hug: [F.mine + 1, F.mine + 5],
});
const S = GARDEN_STEPS, GLOW = .5, SIZE = .62, BY_TREE = Object.freeze({ x: -3.9, z: -5.7 }), BY_POOL = Object.freeze({ x: -7.35, z: 1.9 }), THINKING = Object.freeze({ x: -3.1, z: 2.4 });
/** The height of the stairs under somebody `r` from the middle. */
const stepHeight = r => 2.4 * Math.max(0, Math.min(1, (r - 13) / 2.35));
export const gardenGround = cavernGround;
export const GARDEN_POSE = aladdinPose([L.aladdin.x, L.aladdin.z], { orbitGround: gardenGround });
export const TRICKS = Object.freeze({ order: Object.freeze(['butterfly', 'crystals', 'rays']),
  butterfly: Object.freeze({ end: 8.6, gather: [.2, 2.8], scatter: [6.2, 8.4], gaze: [1.2, 6.8] }),
  crystals: Object.freeze({ end: 8.4, rise: [.1, 1.5], play: [1.5, 6.3], turn: [1.6, 6.2], sink: [6.5, 7.9], cheer: [6.7, 7.4] }),
  rays: Object.freeze({ end: 8.2, lift: [.1, 7.4], shine: [.9, 7], gaze: [1.4, 6] }) });
/** Camera moments of the things that stand far off or are small. */
const C = CAVERN, tree = (id, more) => closeUpOf(C[id], { y: 2.8, distance: 5, height: -.4, ...more });
export const GARDEN_CLOSE_UPS = Object.freeze({
  'ruby-tree': tree('ruby', { from: GARDEN_POSE, lift: .6 }), 'sapphire-tree': tree('sapphire'), 'emerald-tree': tree('emerald'), 'amber-tree': tree('amber', { from: GARDEN_POSE, lift: 1.2 }), 'pearl-tree': tree('pearl'),
  'treasure-chest': closeUpOf(C.chest, { y: .8, distance: 3, height: 1 }), geode: closeUpOf(C.geode, { y: .7, distance: 2.9, height: .9 }), 'crystal-pool': closeUpOf(C.pool, { y: .6, distance: 3.9, height: 1.4 }), 'glow-mushrooms': closeUpOf(C.mushrooms, { y: .9, distance: 3.4, height: .7 }),
  'crystal-organ': closeUpOf(C.organ, { y: 1.1, distance: 3.8, height: .6 }), bats: closeUpOf(C.bats, { y: 2.6, distance: 3.9, height: -.3 }),
});
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  butterfly: view(8.8, { t: 2.2, look: [0, 2.5, 0], angle: .2, distance: 6.2, height: -.5 }, { t: 5.8, look: [0, 2.5, 0], angle: -.2, distance: 6, height: -.4 }),
  crystals: view(8.6, { t: 1.6, look: [0, 1.1, 0], angle: .3, distance: 6, height: 1.9 }, { t: 5.8, look: [0, 1.1, 0], angle: -.3, distance: 5.8, height: 1.7 }),
  rays: view(8.4, { t: 1.8, look: [0, 1.8, -.8], angle: .2, distance: 7, height: 1.6 }, { t: 5.8, look: [0, 1.8, -.8], angle: -.25, distance: 7, height: 1.3 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

export function createJewelGardenScene({ THREE, scene, audio }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'jewel-garden'), ...GARDEN_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { sun } = setupSceneLighting(THREE, scene, { sky: 0x3c2f80, fog: [20, 70], fogColor: 0x6a50b0, hemisphere: [0xfff0fa, 0x9070c8, 2.2], sun: { color: 0xffe4b8, intensity: 1.9, position: [3, 10, 7] } });
  const sound = createStorySound(audio), cavern = createCavern(THREE, scene, kit, { sound }), hero = createCharacter(THREE, scene, kit, 'aladdin', { ...L.aladdin, sound });
  const lamp = createLamp(THREE, scene, kit), butterfly = createJewelButterfly(THREE, scene), ring = createCrystalRing(THREE, scene), rays = createLampRays(THREE, scene); lamp.scale.setScalar(SIZE);
  const sparkles = createSparkles(THREE, scene, { count: 80, name: 'Jewel sparkles' }), spot = new THREE.Vector3(), sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(spot.set(x, y, z), { amount, spread: .9, speed: .7, size: .1, life: 1.2, tint });
  const toLamp = Math.atan2(CAVERN.stand[0] - L.aladdin.x, CAVERN.stand[1] - L.aladdin.z);
  const right = new THREE.Vector3(), left = new THREE.Vector3(), stand = new THREE.Vector3(CAVERN.stand[0], CAVERN.standTop, CAVERN.stand[1]), held = new THREE.Vector3();
  let heading = 0, next = 0, now = TRICKS.order[0], taken = 0, over = 0, shine = 0;

  let time = 0, before = 0, shadows = null;
  const film = createJewelGardenFilm({ at: seconds => { time = seconds; }, start() { resetPose(); } });
  const cuts = createCuts(() => film), actor = createActor(hero, { speed: 3 }), closeUps = createCloseUps(), react = id => cavern.targets.find(one => one.id === id).onTap();
  const down = createWalk([[11.1, 11.1], [9.9, 9.9], [8.5, 8.7]], S.down), come = createWalk([[3.6, 1.4], [2.1, .3], [.9, -.6]], S.come), toTree = createWalk([[-.6, -2.4], [-2.4, -4.4], [BY_TREE.x, BY_TREE.z]], S.touch), toStand = createWalk([[THINKING.x, THINKING.z], [-1.5, 1.5], [L.aladdin.x, L.aladdin.z]], S.close);
  const trick = createActionClock(Math.max(...TRICKS.order.map(name => TRICKS[name].end)), { onEnd() { resetTravel(hero.travel); rest(); } });
  const ready = () => !film.playing && !trick.active && !hero.busy && !closeUps.active;
  const hide = () => { butterfly.show(0); ring.show(0); rays.show(0); over = shine = 0; };
  /** In Play: the trees glow and the lamp lies on his hand. */
  function rest() { hide(); taken = 1; cavern.beam = .55; cavern.lights.fill(GLOW); hero.travel.palm = 1; }

  /** The film at `t` seconds: where he is, what he does and what the cave does. */
  function act(t, dt) {
    const cut = cuts.cut(t), passed = at => before < at && t >= at, on = (a, b, edge = .7) => between(t, a, b, edge), home = L.aladdin;
    let his;
    over = smooth(on(...S.lift, .9)); taken = part(t, S.take);
    if (t < F.trees) his = { ...down.at(t), look: .5 * Math.sin(t * 1.3), gasp: .4 * on(2.4, 5.6), joy: on(4.6, F.trees + 1) };
    else if (t < F.ruby) { const w = come.at(t); his = { ...w, yaw: t < S.come[1] - .3 ? w.yaw : Math.PI + .5 - 1.5 * Math.sin((t - S.come[1]) * .8), lookUp: .7 * on(S.wonder[0], F.ruby + 1), gasp: on(S.wonder[0] - .8, S.wonder[0] + 2), joy: on(S.wonder[0] + 1.8, F.ruby + 1), cheer: .8 * on(S.wonder[0] + 2.3, S.wonder[1] - .6) }; }
    else if (t < F.water) { const w = toTree.at(t); his = { ...w, yaw: t < S.touch[1] - .2 ? w.yaw : facing(BY_TREE, C.ruby), lookUp: .5 * on(S.touch[1] - .4, F.water + 1), reach: on(...S.pick, .9), joy: .8, look: .3 * on(S.touch[1], F.water) }; }
    else if (t < F.think) his = { ...BY_POOL, yaw: facing(BY_POOL, C.pool), crouch: .9 * on(F.water - 1, F.think + 1), look: .35 * Math.sin((t - F.water) * .9), gasp: .8 * on(S.splash[0] + .4, S.splash[0] + 2), joy: on(S.splash[0] + 1.6, F.think + 1), clap: on(S.splash[1] - 1.2, F.think - .1, .6) };
    else if (t < F.beam) his = { ...THINKING, yaw: t < S.think[1] + .4 ? .35 : facing(THINKING, C.stand), think: on(...S.think, .8), look: -.4 * on(F.think + .6, F.think + 2.4) + .4 * on(F.think + 2.4, F.think + 4.2), lookUp: .2 * on(F.think + .6, S.think[1]), nod: on(S.think[1] - .2, S.think[1] + 1.2, .4), gasp: .8 * on(S.think[1] + 1, F.beam + 1), point: on(S.think[1] + 1.2, F.beam + 1, .6) };
    else if (t < F.lamp) { const w = toStand.at(t); his = { ...w, yaw: t < S.close[0] ? facing(THINKING, C.stand) : t < S.close[1] - .5 ? w.yaw : toLamp, sneak: .6 * on(S.close[0], S.close[1], .8), joy: .6, gasp: .4 * on(S.close[1], F.lamp + 1) }; }
    else if (t < F.lift) his = { ...home, yaw: t < S.reach[1] ? toLamp : home.yaw, reach: smooth(span(t, [S.reach[0], S.take[0]])) * (1 - part(t, S.take)), palm: smooth(part(t, S.take)), joy: on(S.take[0], F.lift + 1), gasp: .5 * on(S.reach[0], S.take[0] + .6) };
    else if (t < F.rays) his = { ...home, yaw: home.yaw, palm: 1 - over, toss: over, lookUp: .5 * over, gasp: .9 * on(...S.blow, .5), joy: on(S.blow[1], F.rays + 1) };
    else if (t < F.mine) his = { ...home, yaw: home.yaw + .7 * Math.sin((t - F.rays) * .8), palm: 1 - over, toss: over, lookUp: .6 * over, joy: 1, walk: .25 * on(F.rays + .5, S.lift[1] - 1) };
    else his = { ...home, yaw: home.yaw, palm: 1, joy: on(F.mine, F.mine + 2.4) + on(F.mine + 4.6, F.end + 1), nod: on(F.mine + 4.8, F.mine + 6.4, .5), look: -.25 * on(F.mine + .6, F.mine + 4), gasp: .35 * on(F.mine + 2.4, F.mine + 4.4) };
    actor.pose(his, dt, cut);
    shine = on(...S.shine, .8); rays.show(smooth(shine), t, held.toArray());
    cavern.beam = t < F.beam - 2 ? .7 : 1 - .45 * smooth(span(t, [S.lift[0], S.lift[0] + 2]));
    TREE_ORDER.forEach((_, n) => { const from = S.lights + n * .6; cavern.lights[n] = Math.max(t < F.trees ? .1 : GLOW * smooth((t - from) / .7), on(from, from + 1.8, .6), (n === 1 ? .9 : n === 2 ? .7 : 0) * on(F.ruby + 2, F.water + 1), .8 * shine); });
    if (passed(.1) || passed(F.water + .2)) sound('cave');
    for (const at of [.3, 3, S.come[0] + .1, S.touch[0] + .1, S.close[0] + .1]) if (passed(at)) sound('steps');
    TREE_ORDER.forEach((id, n) => { if (passed(S.lights + n * .6 + .05)) sound(`light${n}`); });
    if (passed(S.wonder[0]) || passed(S.think[1] + 1)) sound('gasp');
    if (passed(S.wonder[0] + 2.4)) sound('cheer');
    if (passed(S.pick[0] + .6)) { react('ruby-tree'); sparkle(-4.7, 1.7, -6.7, 0xff8aa0); }
    if (passed(S.splash[0])) react('crystal-pool');
    if (passed(S.take[0])) { sound('lampbell'); sparkle(C.stand[0], 1.4, C.stand[1], 0xffe07a); }
    if (passed(S.blow[0] + .5)) { sound('sand'); sparkle(held.x, held.y, held.z + .2, 0xd8c8b0, 26); }
    if (passed(S.lift[0] + .8)) { sound('glow'); sparkle(0, 2.8, 0, 0xffe07a, 24); }
    if (passed(S.shine[0] + 1)) sound('rays');
    if (passed(F.mine + 4.8)) sound('hello');
    before = t;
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
    const step = dt > 0 ? dt : 0;
    if (film.playing) act(time, step); else { const n = trick.update(step); if (trick.active) perform(n, step); }
    closeUps.update(step);
    hero.update(step); if (film.playing && time < F.trees) hero.object.position.y = stepHeight(Math.hypot(hero.object.position.x, hero.object.position.z));
    carry(); cavern.update(step); sparkles.update(step); shadows?.update(step);
  }
  function resetPose() {
    time = before = 0;
    for (const thing of [trick, closeUps, cuts, hero, cavern]) thing.reset();
    actor.release(); shadows?.reset(); hero.object.position.y = 0;
    sparkles.clear(); heading = next = taken = 0; now = TRICKS.order[0]; rest(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  const near = target => { // a tap on a thing far off brings the camera to it first
    const plan = GARDEN_CLOSE_UPS[target.id]; if (!plan) return target;
    const close = closeUps.target(plan, target.onTap); return { ...target, onTap: close.onTap, cinematic: () => (film.playing || trick.active ? null : close.cinematic()) };
  };
  reset();
  mergeColoredParts(THREE, scene);
  shadows = createSunShadows({ THREE, scene }, sun, { center: [-.5, 0], half: 8.5, intensity: .5, keep: node => !/cave|stone teeth/i.test(node.name) });
  return Object.assign(template.complete({ update, reset, music: MUSIC['jewel-garden'], tapTargets: [
    { ...targetOf(hero), cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
      onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; heading = L.aladdin.yaw; trick.start(); closeUps.block(TRICK_CINEMATICS[now].duration); } },
    ...cavern.targets.map(one => near(targetOf(one))),
  ].map(toTapTarget) }), { watch: film });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
