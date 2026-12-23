import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound, music } from './audio.js';
import { farmerPose } from './camera.js';
import { childrenView, createCharacter } from './cast.js';
import { createHens } from './hens.js';
import { metadata } from './metadata.js';
import { arc, createReaction } from './props.js';
import { SHOP, createSeedShop, shopGround as yardGround } from './seedshop.js';
import { createCoins, createSeeds } from './seeds.js';
import { addSky } from './sky.js';
import { createTraffic } from './vehicles.js';
import { createButterflies, createEgrets, createVillage } from './village.js';

// Scene 1, "The Seed Shop": Pak Tani walks up with Sari and Adi, scoops golden seeds out of
// a sack and lets them trickle back. He chooses a tray of young rice, pays, carries it to his
// cart, and everybody cheers. Every tap on him is the next trick: the seeds wind round him
// in a golden ribbon, one seed grows into ripe rice in the pot, and he tosses his hat.
const [CX, CZ] = SHOP.cart;
export const SHOP_LAYOUT = Object.freeze({
  hero: Object.freeze({ x: 0, z: .9, yaw: .12 }), visit: Object.freeze([-.5, -3.85]), load: Object.freeze([CX - 1.4, CZ]),
  sari: Object.freeze({ x: -1.75, z: 1.5, yaw: .35 }), adi: Object.freeze({ x: -2.65, z: .55, yaw: .7 }),
  shopkeeper: Object.freeze({ x: SHOP.counter[0], z: -5.85, yaw: 0 }), grandpa: Object.freeze({ x: SHOP.bench[0], z: SHOP.bench[1], yaw: -1.33 }), hens: Object.freeze([-4.6, 5.3]),
  eyes: Object.freeze({ eye: Object.freeze([-2.2, 1.42, 2.5]), look: Object.freeze([0, 1.55, .5]) }), // what the children see
});
const L = SHOP_LAYOUT;
export const SHOP_STEPS = Object.freeze({ walk: [.1, 3.1], greet: [2, 3.2], scoop: [3.2, 4], show: [4.3, 5.8], pour: [4.7, 5.5], turn: 5.9, give: [6.7, 7.6], pay: [7.7, 8.7], go: [8.8, 11], put: [11, 11.7], home: [11.8, 12.6], cheer: [12.5, 13.1], settle: 13.9 });
const S = SHOP_STEPS;
export const shopGround = (x, z) => ([L.sari, L.adi].some(one => Math.hypot(x - one.x, z - one.z) < .8) ? 1.6 : yardGround(x, z));
export const SHOP_POSE = farmerPose([L.hero.x, L.hero.z], { orbitGround: shopGround });
export const SHOP_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 3.4, -7], angle: -.2, distance: 12, height: 1.6 }, // the shop on a bright morning
    { t: 2.1, look: [-1.9, 1.5, -2], angle: .2, distance: 5.2, height: 1 }, // here he comes
    { t: 3.7, look: [-.2, 1.3, -3.8], angle: .45, distance: 3.6, height: 1.05 },
    { t: 5.4, look: [-.15, 1.3, -3.75], angle: .75, distance: 3.1, height: 1 }, // golden seeds
    { t: 7.2, look: [-.5, 1.4, -4.4], angle: 1.15, distance: 3.6, height: 1.25 }, // the tray of young rice
    { t: 8.7, look: [-.4, 1.4, -4.2], angle: .9, distance: 3.8, height: 1.3 },
    { t: 10.2, look: [.7, 1.35, -1], angle: .2, distance: 4.4, height: 1.35 }, // to the cart
    { t: 11.7, look: [1.7, 1.25, .4], angle: -.2, distance: 4, height: 1.35 },
    { t: 12.9, look: [.1, 1.45, .9], angle: .05, distance: 4, height: 1.1 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['ribbon', 'grow', 'hat']),
  ribbon: Object.freeze({ end: 6.8, pouch: [.1, .5], palm: [1.1, 5.4], out: [1.7, 3.1], back: [4.5, 5.7] }),
  grow: Object.freeze({ end: 7.8, pouch: [.1, .5], palm: [1.1, 1.9], seed: [1.8, 2.5], grow: [2.5, 4.2], ripe: [4, 5.1], cheer: [4.7, 5.5], shrink: [6.3, 7.5] }),
  hat: Object.freeze({ end: 5.6, brim: [.1, 2.9], air: [.95, 2.95], clap: [3.8, 4.7] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  ribbon: view(7, { t: 1.6, look: [0, 1.6, .9], angle: .35, distance: 4.6, height: .5 }, { t: 4.8, look: [0, 1.75, .9], angle: -.4, distance: 4.8, height: .4 }),
  grow: view(8, { t: 1.6, look: [.45, 1.25, 1.4], angle: .1, distance: 3.9, height: 1 }, { t: 5.2, look: [.5, 1.35, 1.4], angle: -.3, distance: 3.7, height: .8 }),
  hat: view(5.8, { t: 1.2, look: [0, 2.1, .9], angle: -.15, distance: 5, height: .1 }, { t: 3.2, look: [0, 1.9, .9], angle: .15, distance: 4.8, height: .3 }),
});
export const TOSS = 1.7; // how high the hat flies
const POT = Object.freeze([SHOP.pot[0], .62, SHOP.pot[1]]), AT_POT = Math.atan2(SHOP.pot[0] - L.hero.x, SHOP.pot[1] - L.hero.z), lerp = (a, b, k) => a + (b - a) * k;
/** How far `t` is through a window, 0..1. */
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
const SEAT = -.36; // Grandpa's hips come down onto the bench

export function createShopScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'seed-shop'), ...SHOP_POSE, renderScene: scene, intro: SHOP_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xbfe4f6, fog: [38, 112], fogColor: 0xe4f0ee, hemisphere: [0xfff8e8, 0x8a9c64, 2.15], sun: { color: 0xfff0c4, intensity: 2.1, position: [6, 10, 8] } });
  const sky = addSky(THREE, scene, { top: 0x3f96e0, mid: 0x9ed6f4, horizon: 0xfff0cc, sun: { direction: [.55, .34, -.75], color: 0xfff2b8, size: 4.6 } });
  const sound = createStorySound(audio), village = createVillage(THREE, scene, kit), shop = createSeedShop(THREE, scene, kit, { sound }), traffic = createTraffic(THREE, scene, kit, sound);
  const person = (who, at = L[who]) => createCharacter(THREE, scene, kit, who, { ...at, sound }), hero = person('pak-tani', L.hero), sari = person('sari'), adi = person('adi'), shopkeeper = person('shopkeeper'), grandpa = person('grandpa');
  const crowd = [sari, adi, shopkeeper, grandpa], hens = createHens(THREE, scene, kit, { x: L.hens[0], z: L.hens[1], sound }), egrets = createEgrets(THREE, scene), butterflies = createButterflies(THREE, scene, [[-7.4, 3.2], [7.2, 4.2], [-8.4, -2.6], [4.4, 6.2]]);
  const seeds = createSeeds(THREE, scene), sparkles = createSparkles(THREE, scene, { count: 48 });
  const coins = createCoins(THREE, scene, [L.visit[0] + .3, 1.3, L.visit[1] - .4], SHOP.bowl), potHit = createHitBox(THREE, shop.pot.object, { radius: .8, y: .6, name: 'Rice pot hit area' }), potTap = createReaction(() => sound('sprout'), { duration: 3 });

  const [vx, vz] = L.visit, [px, pz] = L.load;
  const arrive = createPathMover([[-5, 0, 1.8], [-2.6, 0, -1.7], [vx, 0, vz]]), leave = createPathMover([[vx, 0, vz], [-.45, 0, -2.4], [.5, 0, -1], [px, 0, pz]]);
  const strolls = [[sari, L.sari, [-1.75, -3.1], .35], [adi, L.adi, [-2.3, -2.2], .6]].map(([child, home, stop, late]) => ({ child, home, late,
    there: createPathMover([[-6.2, 0, 2.4], [-3.4, 0, -1.2], [stop[0], 0, stop[1]]]), back: createPathMover([[stop[0], 0, stop[1]], [home.x, 0, home.z]]), watch: Math.atan2(vx - stop[0], vz - stop[1]), heading: 0 }));
  const point = new THREE.Vector3(), spot = { x: 0, y: 0, z: 0 };
  const hand = () => { hero.joint('rightWrist').getWorldPosition(point); return [point.x + Math.sin(hero.object.rotation.y) * .1, point.y - .02, point.z + Math.cos(hero.object.rotation.y) * .1]; };
  const sparkle = (x, y, z, tint, amount = 14) => { Object.assign(spot, { x, y, z }); sparkles.emit(spot, { amount, spread: 1, tint }); };

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !hero.busy || reducedMotion(), onSettle() { for (const one of [hero, ...crowd]) resetTravel(one.travel); settled(); } });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd() { resetTravel(hero.travel); hero.gear.toss(0, 0); seeds.hide(); shop.pot.grow = shop.pot.ripe = 0; } });
  const ready = () => clock.settled && !trick.active && !hero.busy;
  let next = 0, now = TRICKS.order[0], heading = 0, time = 0;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; heading = L.hero.yaw; trick.start(); },
  };
  // What the bystanders do: eased, and held back while somebody answers a tap of their own.
  const joined = new Map(crowd.map(one => [one, { cheer: 0, clap: 0, wave: 0 }])), wish = new Map(crowd.map(one => [one, { cheer: 0, clap: 0, wave: 0 }]));
  const ask = (one, pose, amount) => { wish.get(one)[pose] = Math.max(wish.get(one)[pose], amount); };
  const everybody = amount => { ask(sari, 'cheer', amount); ask(adi, 'cheer', amount); ask(shopkeeper, 'clap', amount); ask(grandpa, 'clap', amount); };
  function join(dt) {
    for (const one of crowd) for (const pose of ['cheer', 'clap', 'wave']) { const state = joined.get(one), wanted = one.busy ? 0 : wish.get(one)[pose]; state[pose] += Math.max(-2.2 * dt, Math.min(2.2 * dt, wanted - state[pose])); one.travel[pose] = state[pose]; wish.get(one)[pose] = 0; }
  }
  const layTray = () => { shop.tray.object.position.set(CX - .2, SHOP.bed + .01 + shop.bounce, CZ); shop.tray.object.rotation.y = -Math.PI / 2; };
  function settled() { layTray(); seeds.hide(); coins.show(1); }

  function opening(t, dt) {
    const T = hero.travel, coming = arrive.progress(smooth(span(t, S.walk))), going = leave.progress(smooth(span(t, S.go))), step = smooth(span(t, S.home));
    const [x, , z] = t < S.go[0] ? coming.position : going.position;
    const want = t < S.walk[1] - .3 ? coming.yaw : t < S.turn ? Math.PI / 2 : t < S.go[0] - .1 ? Math.PI : t < S.go[1] - .3 ? going.yaw : t < S.home[0] ? Math.PI / 2 : t < S.home[1] - .4 ? Math.atan2(L.hero.x - px, L.hero.z - pz) : L.hero.yaw;
    heading = t < .05 ? coming.yaw : turnToward(heading, want, dt, 4.2);
    Object.assign(T, { weight: 1, x: lerp(x, L.hero.x, step), z: lerp(z, L.hero.z, step), yaw: heading,
      walk: Math.max(hold(t, [S.walk[0], S.walk[1] - .4], .35), hold(t, [S.go[0], S.go[1] - .4], .35), .8 * hold(t, [S.home[0], S.home[1] - .3], .25)),
      wave: hold(t, [1.1, 1.9], .7), scoop: hold(t, S.scoop, .6), palm: hold(t, [S.show[0], S.show[1] - .3], .6), nod: hold(t, [5.4, 6.3], .4),
      carry: smooth(span(t, S.give)) * (1 - smooth(span(t, S.put))), cheer: hold(t, S.cheer, .69) });
    // The tray: from the counter into his arms, and onto the cart.
    const held = smooth(span(t, S.give)), put = smooth(span(t, S.put)), arms = [T.x + Math.sin(heading) * .68, 1.27, T.z + Math.cos(heading) * .68], tray = shop.tray.object, [cx, cz] = SHOP.counter;
    if (put >= 1) layTray(); else {
      tray.position.set(lerp(lerp(cx, arms[0], held), CX - .2, put), lerp(lerp(SHOP.top, arms[1], held), SHOP.bed + .01, put) + arc(held, .16) + arc(put, .2), lerp(lerp(cz, arms[2], held), CZ, put));
      tray.rotation.y = held > 0 ? heading - Math.PI : 0; // long side across his chest
    }
    coins.show(span(t, S.pay));
    for (const stroll of strolls) { // the children trot along and run ahead to the cart
      const { child, home, late, there, back, watch } = stroll, way = there.progress(smooth(span(t, [S.walk[0] + late, S.walk[1] + late]))), run = back.progress(smooth(span(t, [S.go[0] + late, S.go[1] + late - .4]))), gone = t >= S.go[0] + late, [sx, , sz] = (gone ? run : way).position;
      stroll.heading = t < .05 ? way.yaw : turnToward(stroll.heading, gone ? (t < S.go[1] + late - .9 ? run.yaw : home.yaw) : t < S.walk[1] + late - .4 ? way.yaw : watch, dt, 4);
      Object.assign(child.travel, { weight: 1, x: sx, z: sz, yaw: stroll.heading, walk: Math.max(hold(t, [S.walk[0] + late, S.walk[1] + late - .4], .3), hold(t, [S.go[0] + late, S.go[1] + late - .8], .3)) });
    }
    ask(shopkeeper, 'wave', hold(t, S.greet, .7)); ask(sari, 'clap', hold(t, [S.pour[0], S.pour[1] + .5], .6)); ask(grandpa, 'wave', hold(t, [9, 10.4], .7)); everybody(hold(t, [S.cheer[0] - .2, S.cheer[1]], .6));
    if (clock.passed(.1)) sound('morning');
    if (clock.passed(S.walk[0] + .1) || clock.passed(S.go[0] + .1)) sound('steps');
    if (clock.passed(S.greet[0] + .3)) sound('hello');
    if (clock.passed(S.scoop[0] + .3)) sound('scoop');
    if (clock.passed(S.pour[0])) sound('seeds');
    if (clock.passed(S.give[0]) || clock.passed(S.put[1])) sound('tray');
    if (clock.passed(S.pay[0])) sound('coins');
    if (clock.passed(S.put[1])) sparkle(CX - .2, 1.3, CZ, 0xc8ff7a);
    if (clock.passed(S.cheer[0])) sound('cheer');
  }

  function work(n, dt) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const T = hero.travel, I = TRICKS[now], home = L.hero;
    heading = turnToward(heading, now === 'grow' && n < I.shrink[0] ? AT_POT : home.yaw, dt, 2); Object.assign(T, { weight: 1, x: home.x, z: home.z, yaw: heading });
    if (I.pouch) { T.pouch = hold(n, I.pouch, .5); T.palm = hold(n, I.palm, .6); if (trick.passed(I.pouch[0])) sound('scoop'); }
    if (now === 'ribbon') {
      everybody(hold(n, [2.6, 4.6], .7));
      if (trick.passed(I.out[0])) sound('whoosh');
      if (trick.passed(I.out[1]) || trick.passed(I.back[0])) { sound('seeds'); sparkle(home.x, 2, home.z, 0xffe07a); }
    } else if (now === 'grow') {
      shop.pot.grow = part(n, I.grow) * (1 - part(n, I.shrink)); shop.pot.ripe = part(n, I.ripe) * (1 - part(n, [I.shrink[0], I.shrink[1] - .4]));
      T.cheer = hold(n, I.cheer, .7); everybody(hold(n, I.cheer, .7));
      if (trick.passed(I.seed[0])) sound('pop');
      if (trick.passed(I.grow[0]) || trick.passed(I.ripe[0])) { sound('sprout'); sparkle(POT[0], 1.3, POT[2], n < I.ripe[0] - .01 ? 0xb8ff7a : 0xffd84a); }
    } else {
      const u = part(n, I.air); hero.gear.toss(arc(u, TOSS), Math.PI * 2 * smooth(u)); T.brim = hold(n, I.brim, .75); T.clap = hold(n, I.clap, .7); everybody(hold(n, I.clap, .7));
      if (trick.passed(I.air[0])) sound('whoosh');
      if (trick.passed(I.air[1])) { sound('pop'); sparkle(home.x, 2.5, home.z, 0xffffff); }
    }
  }

  /** The seeds follow his real hand, so they are placed after he has moved. */
  function fly(t, n) {
    if (!clock.settled) { const amount = hold(t, S.pour, .25); if (amount > 0) { const from = hand(); seeds.pour(amount, from, [SHOP.sack[0], SHOP.sackTop, SHOP.sack[1]], time); } else seeds.hide(); return; }
    if (!trick.active) return;
    const I = TRICKS[now];
    if (now === 'ribbon') seeds.swirl(part(n, I.out) * (1 - part(n, I.back)), hand(), [L.hero.x, 0, L.hero.z], n);
    else if (now === 'grow') seeds.fly(span(n, I.seed), hand(), POT, .5);
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step); let n = -1; time += step;
    if (!clock.settled) opening(t, step); else { n = trick.update(step); if (trick.active) work(n, step); }
    join(step); grandpa.travel.sit = 1;
    const grown = potTap.step(step), pot = shop.pot, told = [pot.grow, pot.ripe];
    pot.grow = Math.max(told[0], grown); pot.ripe = Math.max(told[1], Math.max(0, grown * 2 - 1));
    for (const thing of [hero, ...crowd, shop, pot, traffic, hens, village, egrets, butterflies, sky, sparkles]) thing.update(step);
    [pot.grow, pot.ripe] = told;
    if (clock.settled) layTray();
    fly(t, n);
  }
  function reset() {
    for (const thing of [clock, trick, hero, ...crowd, shop, potTap, traffic, hens, village, egrets, butterflies, sky]) thing.reset();
    for (const one of crowd) for (const pose of ['cheer', 'clap', 'wave']) joined.get(one)[pose] = wish.get(one)[pose] = 0;
    grandpa.object.position.y = SEAT; sparkles.clear(); next = heading = time = 0; now = TRICKS.order[0]; for (const stroll of strolls) stroll.heading = 0;
    seeds.hide(); update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return { humanView: childrenView([sari, adi], L.eyes), ...template.complete({ update, reset, music, tapTargets: [
    { ...targetOf(hero), cinematic: story.cinematic, onTap: story.onTap },
    { id: 'rice-pot', object: shop.pot.object, hit: potHit, onTap: potTap.onTap },
    ...[...crowd, ...shop.targets, hens, ...traffic.targets].map(targetOf),
  ].map(toTapTarget) }) };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
