import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { BAZAAR, bazaarGround as marketGround, createBazaar } from './bazaar.js';
import { aladdinPose } from './camera.js';
import { createCharacter } from './cast.js';
import { createCrowd } from './crowd.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { TAU, arc, lambert } from './props.js';
import { createCanopy, createCoins, createRibbons, createYarn } from './silks.js';
import { addSky } from './sky.js';

// Scene 1, "The Busy Bazaar": Aladdin runs through the crowd with three rolls of cloth, throws
// them onto his mother's stall and lets a ribbon of silk dance round him, straight into the
// basket of a customer. Every tap on him is the next surprise: three ribbons wind up round
// him, a cloth with a golden star spreads over his head, and he juggles balls of yarn.
export const BAZAAR_LAYOUT = Object.freeze({
  aladdin: Object.freeze({ x: 0, z: 0, yaw: .12 }), counter: Object.freeze([0, -.9]), path: Object.freeze([[5, 4.2], [3.4, 2.6], [1.4, .9], [0, -.9]]),
  mother: Object.freeze({ x: -1.85, z: -.45, yaw: .5 }), customer: Object.freeze({ x: 2.2, z: -.5, yaw: -.75 }), basket: Object.freeze([2.75, .45]),
  musician: Object.freeze({ x: -3.5, z: 9.1, yaw: 2.78 }), 'spice-seller': Object.freeze({ x: -6.05, z: -3.25, yaw: .5 }),
});
const L = BAZAAR_LAYOUT, SEAT = -.37; // the musician's hips come down onto his stool
export const BAZAAR_STEPS = Object.freeze({
  run: [0, 3.1], toss: [3, 3.5], fly: [3.3, 4.1], home: [4.2, 5.2], swirl: [5.2, 8.9], silk: [5.5, 9.7], fold: [9.4, 10], pay: [10.4, 11.4], palm: [10, 11.5], cheer: [11.7, 12.6], settle: 13.8,
});
const S = BAZAAR_STEPS;
export const bazaarGround = (x, z) => ([L.mother, L.customer, L['spice-seller']].some(p => Math.hypot(x - p.x, z - p.z) < .8) ? 1.95 : Math.hypot(x - L.musician.x, z - L.musician.z) < 1 ? 1.7 : marketGround(x, z));
export const BAZAAR_POSE = aladdinPose([L.aladdin.x, L.aladdin.z], { orbitGround: bazaarGround });
export const BAZAAR_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-2, 4, -8], angle: .35, distance: 12.6, height: 5.8 }, // the city, its palace and the bunting
    { t: 2.2, look: [2, 1.4, 1.4], angle: .1, distance: 5.6, height: 1.6 }, // here he comes
    { t: 4, look: [0, 1.5, -1.1], angle: .5, distance: 4.4, height: 1.2 },
    { t: 5.8, look: [0, 1.6, 0], angle: .2, distance: 4.9, height: .9 },
    { t: 8.2, look: [.2, 1.7, 0], angle: -.3, distance: 5.2, height: 1 }, // the silk dances
    { t: 10, look: [1.5, 1.3, 0], angle: -.15, distance: 4.5, height: 1.1 },
    { t: 12.2, look: [-.4, 1.4, 0], angle: .05, distance: 5, height: 1.2 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['ribbons', 'canopy', 'yarn']),
  ribbons: Object.freeze({ end: 7.2, swirl: [.1, 5.6], out: [.5, 2.6], gone: [4.4, 6.5], cheer: [6, 6.5] }),
  canopy: Object.freeze({ end: 7.4, up: [.1, 5.4], open: [.5, 1.9], shut: [5, 6.4], clap: [2, 4.8] }),
  yarn: Object.freeze({ end: 7.6, hands: [.1, 6], show: [.4, 6], cheer: [6.3, 6.9] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  ribbons: view(7.4, { t: 1.6, look: [0, 1.7, 0], angle: .35, distance: 5.4, height: .7 }, { t: 5.2, look: [0, 1.8, 0], angle: -.35, distance: 5.4, height: .5 }),
  canopy: view(7.6, { t: 1.7, look: [0, 2.1, 0], angle: -.25, distance: 5.8, height: 0 }, { t: 5.2, look: [0, 2.1, 0], angle: .3, distance: 5.8, height: 0 }),
  yarn: view(7.8, { t: 1.5, look: [0, 1.8, 0], angle: .3, distance: 4.8, height: .4 }, { t: 5.4, look: [0, 1.8, 0], angle: -.2, distance: 4.8, height: .4 }),
});
const lerp = (a, b, k) => a + (b - a) * k, part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

/** The customer's shopping basket. The folded silk in it grows with `fill(0..1)`. */
function createBasket(THREE, scene, kit) {
  const { mesh, box, matte } = kit, basket = addGroup(THREE, scene, 'Shopping basket', L.basket[0], 0, L.basket[1]), straw = lambert(THREE, 0xd8a45c, { side: THREE.DoubleSide });
  mesh(new THREE.CylinderGeometry(.36, .27, .38, 14, 1, true), straw, 0, .2, 0, 1, 1, 1, basket); mesh(new THREE.CylinderGeometry(.33, .3, .04, 14), matte(0xa8743c), 0, .16, 0, 1, 1, 1, basket);
  for (const [y, r] of [[.39, .36], [.24, .325]]) mesh(new THREE.TorusGeometry(r, .025, 6, 18).rotateX(Math.PI / 2), matte(0xa8743c), 0, y, 0, 1, 1, 1, basket);
  mesh(new THREE.TorusGeometry(.33, .025, 6, 16, Math.PI), matte(0xa8743c), 0, .39, 0, 1, 1, 1, basket).rotation.y = .5;
  const silk = addGroup(THREE, basket, 'Folded silk', 0, .19, 0); for (let i = 0; i < 3; i++) mesh(box, matte(i % 2 ? 0xff7a98 : 0xf0406a), 0, .05 + i * .075, 0, .38 - i * .02, .07, .32 - i * .015, silk);
  return { fill(k) { silk.visible = k > .01; silk.scale.setScalar(Math.max(.01, k)); } };
}

export function createBazaarScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'bazaar'), ...BAZAAR_POSE, renderScene: scene, intro: BAZAAR_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xbfe4f4, fog: [48, 125], fogColor: 0xf6e2bc, hemisphere: [0xfff6e4, 0xc89a68, 2.1], sun: { color: 0xffe8bc, intensity: 2.1, position: [6, 10, 8] } });
  const sky = addSky(THREE, scene, { top: 0x3f9ae4, mid: 0xa4daf4, horizon: 0xffe6b4, sun: { direction: [.45, .5, -.6], color: 0xfff4c4, size: 5 }, clouds: { color: 0xfffaf0, emissive: 0x908878 } });
  const sound = createStorySound(audio), bazaar = createBazaar(THREE, scene, kit, { sound }), person = who => createCharacter(THREE, scene, kit, who, { ...L[who], sound });
  const hero = person('aladdin'), mother = person('mother'), customer = person('customer'), musician = person('musician'), seller = person('spice-seller'), others = [mother, customer, musician, seller];
  const { mesh, matte } = kit, corner = addGroup(THREE, scene, 'Musician corner', L.musician.x, 0, L.musician.z, L.musician.yaw); // a rug and a stool
  mesh(kit.box, matte(0xb8304a), 0, .02, .25, 2, .04, 2, corner); mesh(kit.box, matte(0xffc93c), 0, .035, .25, 1.7, .04, 1.7, corner); mesh(kit.box, matte(0x2a7a9a), 0, .05, .25, 1.5, .04, 1.5, corner); mesh(new THREE.CylinderGeometry(.27, .32, .4, 12), matte(0x9a6040), 0, .2, -.06, 1, 1, 1, corner);

  const basket = createBasket(THREE, scene, kit), ribbons = createRibbons(THREE, scene), canopy = createCanopy(THREE, scene), yarn = createYarn(THREE, hero.object), coins = createCoins(THREE, scene);
  const carried = [0x22a8b8, 0xffb52e, 0x7a5ac8].map((tint, i) => { const roll = addGroup(THREE, scene, `Carried roll ${i + 1}`); mesh(new THREE.CylinderGeometry(.14, .14, .8, 12).rotateZ(Math.PI / 2), matte(tint), 0, 0, 0, 1, 1, 1, roll); mesh(new THREE.CylinderGeometry(.06, .06, .84, 8).rotateZ(Math.PI / 2), matte(0xfff4dc), 0, 0, 0, 1, 1, 1, roll); return roll; });
  const sparkles = createSparkles(THREE, scene, { count: 70, name: 'Silk sparkles' }), spot = new THREE.Vector3(), sparkle = (x, y, z, tint, amount = 12) => sparkles.emit(spot.set(x, y, z), { amount, spread: .9, speed: .7, size: .11, life: 1.2, tint });
  const palmOf = one => { one.object.updateWorldMatrix(true, true); return one.joint('rightWrist').getWorldPosition(new THREE.Vector3()).toArray(); };
  const run = createPathMover(L.path.map(([x, z]) => [x, 0, z]), { smoothing: .7 }), basketTop = [L.basket[0], .42, L.basket[1]];
  let heading = 0, next = 0, now = TRICKS.order[0];

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !hero.busy, onSettle() { resetTravel(hero.travel); settled(); } });
  const trick = createActionClock(Math.max(...TRICKS.order.map(name => TRICKS[name].end)), { onEnd() { resetTravel(hero.travel); hide(); } });
  const together = createCrowd([mother, customer, seller]), { ask, join } = together, everybody = amount => { ask(mother, 'clap', amount); ask(customer, 'clap', amount); ask(seller, 'cheer', amount); };
  const ready = () => clock.settled && !trick.active && !hero.busy;
  function hide() { ribbons.hide(); canopy.hide(); yarn.show(0, 0); }
  const lay = () => carried.forEach((roll, i) => { roll.position.set(...BAZAAR.rolls[i]); roll.rotation.set(0, 0, 0); });
  function settled() { lay(); hide(); basket.fill(1); coins.show(0); }

  function opening(t, dt) {
    const T = hero.travel, way = run.progress(1 - (1 - part(t, S.run)) ** 1.6), back = smooth(span(t, S.home)), [x, , z] = way.position;
    const want = t < S.run[1] - .45 ? way.yaw : t < S.home[0] ? Math.PI : L.aladdin.yaw;
    heading = t < .05 ? way.yaw : turnToward(heading, want, dt, 5);
    Object.assign(T, { weight: 1, x: lerp(x, L.aladdin.x, back), z: lerp(z, L.aladdin.z, back), yaw: heading, walk: Math.max(1 - smooth(span(t, [S.run[1] - .5, S.run[1]])), .6 * hold(t, [S.home[0], S.home[1] - .3], .25)),
      carry: 1 - smooth(span(t, S.toss)), toss: .5 * hold(t, [S.toss[0] + .15, S.fly[0] + .2], .4), swirl: hold(t, [S.swirl[0], S.swirl[1] - .7], .7), palm: hold(t, S.palm, .5), cheer: hold(t, S.cheer, .7) });
    // The rolls lie across his arms, then fly onto the stall one after the other.
    carried.forEach((roll, i) => {
      const u = part(t, [S.fly[0] + i * .12, S.fly[1] - .24 + i * .12]), k = smooth(u), bob = .03 * Math.sin(t * 11) * T.walk, side = i === 2 ? 0 : i * .24 - .12, arms = [T.x + Math.sin(heading) * (.56 + side), 1.2 + bob + (i === 2 ? .23 : 0), T.z + Math.cos(heading) * (.56 + side)], goal = BAZAAR.rolls[i];
      roll.position.set(lerp(arms[0], goal[0], k), lerp(arms[1], goal[1], k) + arc(u, .7), lerp(arms[2], goal[2], k)); roll.rotation.set(TAU * k, heading + (Math.PI - heading) * k, 0, 'YXZ');
    });
    const n = t - S.silk[0], long = S.silk[1] - S.silk[0]; // the silk: up round him and over into the basket
    ribbons.show(0, 1.8 * smooth(n / (long - .9)), 1.8 * smooth((n - 1.5) / (long - 1.5)), t, basketTop); basket.fill(smooth(span(t, S.fold)));
    if (t >= S.pay[0] && t <= S.pay[1]) coins.show(span(t, S.pay), palmOf(customer), palmOf(hero)); else coins.show(0);
    ask(mother, 'wave', hold(t, [1.4, 2.8], .7)); ask(mother, 'clap', hold(t, [6.4, 8.8], .6)); ask(seller, 'wave', hold(t, [.6, 2.2], .7)); ask(customer, 'clap', hold(t, [6.8, 8.6], .6)); customer.travel.palm = hold(t, S.palm, .5); everybody(hold(t, S.cheer, .7));
    if (clock.passed(.1)) sound('bazaar');
    if (clock.passed(.3)) sound('steps');
    if (clock.passed(S.fly[0] + .35)) sound('thud');
    if (clock.passed(S.silk[0])) sound('silk');
    if (clock.passed(7.4)) sparkle(0, 2, 0, 0xffb0c4);
    if (clock.passed(S.fold[0])) { sound('fold'); sparkle(basketTop[0], .7, basketTop[2], 0xffd86a); }
    if (clock.passed(S.pay[0])) sound('coins');
    if (clock.passed(S.cheer[0])) sound('cheer');
  }

  function perform(n, dt) {
    const I = TRICKS[now], T = hero.travel, home = L.aladdin;
    if (n >= I.end) { trick.stop(); return; }
    heading = turnToward(heading, home.yaw, dt, 2); Object.assign(T, { weight: 1, x: home.x, z: home.z, yaw: heading });
    if (now === 'ribbons') {
      T.swirl = hold(n, I.swirl, .7); T.cheer = hold(n, I.cheer, .69);
      for (let i = 0; i < 3; i++) ribbons.show(i, smooth(span(n, I.out)), smooth(span(n, I.gone)), n);
      everybody(hold(n, [2.2, 5], .7));
      if (trick.passed(I.out[0])) sound('silk');
      if (trick.passed(I.out[1]) || trick.passed(I.gone[1] - .5)) sparkle(home.x, 2.5, home.z, n < 3 ? 0xffd86a : 0xffb0c4, 16);
    } else if (now === 'canopy') {
      const open = part(n, I.open) * (1 - part(n, I.shut)), lift = smooth(open); T.toss = hold(n, I.up, .8); T.lookUp = hold(n, [I.open[0] + .3, I.shut[0]], .7);
      canopy.show(open, 1.55 + 1.25 * lift, n); everybody(hold(n, I.clap, .7));
      if (trick.passed(I.open[0])) sound('flap');
      if (trick.passed(I.open[1])) { sound('glow'); sparkle(home.x, 2.7, home.z, 0xffe07a, 20); }
      if (trick.passed(I.shut[0])) sound('fold');
    } else {
      T.juggle = hold(n, I.hands, .6); T.cheer = hold(n, I.cheer, .69); yarn.show(hold(n, I.show, .5), n); everybody(hold(n, [2, 5.6], .7));
      if (trick.passed(I.show[0])) sound('juggle');
      if (trick.passed(I.cheer[0])) sound('cheer');
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step); else { customer.travel.palm = 0; const n = trick.update(step); if (trick.active) perform(n, step); }
    join(step); musician.travel.sit = 1;
    for (const thing of [hero, ...others, bazaar, sky, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, trick, hero, ...others, bazaar, sky]) thing.reset();
    together.reset(); sparkles.clear(); musician.object.position.y = SEAT; heading = next = 0; now = TRICKS.order[0];
    hide(); basket.fill(0); coins.show(0); update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.bazaar, tapTargets: [
    { ...targetOf(hero), cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
      onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; heading = L.aladdin.yaw; trick.start(); } },
    ...[...others, ...bazaar.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
