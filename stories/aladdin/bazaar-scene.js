import { createCloseUps } from '../../core/close-ups.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { between } from '../../core/story-watch.js';
import { createSunShadows } from '../../core/sun-shadows.js';
import { createStorySound } from './audio.js';
import { BAZAAR, bazaarGround as marketGround, createBazaar } from './bazaar.js';
import { BAZAAR_FILM as F, createBazaarFilm } from './bazaar-watch.js';
import { aladdinPose } from './camera.js';
import { createCharacter } from './cast.js';
import { createCrowd } from './crowd.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { TAU, arc, lambert } from './props.js';
import { createCanopy, createCoins, createRibbons, createYarn } from './silks.js';
import { addSky } from './sky.js';
import { closeUpOf, createActor, createCuts, createWalk, facing } from './stage.js';

// Scene 1, "The Busy Bazaar". The film (bazaar-watch.js): Aladdin brings three rolls of cloth
// through the market, throws them home onto his mother's stall, and sells her red silk by
// letting it dance. In play every tap on him is the next surprise: three ribbons wind up round
// him, a cloth with a golden star spreads over his head, and he juggles balls of yarn.
export const BAZAAR_LAYOUT = Object.freeze({
  aladdin: Object.freeze({ x: 0, z: 0, yaw: .12 }),
  mother: Object.freeze({ x: -1.85, z: -.45, yaw: .5 }), customer: Object.freeze({ x: 2.2, z: -.5, yaw: -.75 }), basket: Object.freeze([2.75, .45]),
  musician: Object.freeze({ x: -3.5, z: 9.1, yaw: 2.78 }), 'spice-seller': Object.freeze({ x: -6.05, z: -3.25, yaw: .5 }),
});
const L = BAZAAR_LAYOUT, SEAT = -.37; // the musician's hips come down onto his stool
/** What happens when, in the film's own seconds. */
export const BAZAAR_STEPS = Object.freeze({
  enter: [F.home + .5, F.home + 5.7], jog: [F.jog + .3, F.jog + 5.2], wobble: [F.wobble + .8, F.wobble + 5], count: [F.toss + .9, F.toss + 3], lift: [F.toss + 3, F.toss + 4.3], fly: [F.toss + 3.55, F.toss + 4.6],
  give: [F.mother + 3.2, F.mother + 4.6], wind: [F.silk + 1, F.silk + 5.4], leap: [F.basket + .8, F.basket + 3.1], tail: [F.basket + 1.5, F.basket + 5], fold: [F.basket + 2.9, F.basket + 5], pay: [F.pay + 2, F.pay + 3.5], hug: [F.together + .7, F.together + 4.2],
});
const S = BAZAAR_STEPS, TOSSING = Object.freeze({ x: 0, z: -.5 }), BY_MOTHER = Object.freeze({ x: -.85, z: -.15 }), BUYING = Object.freeze({ x: 1.35, z: -.15 }), HUGGING = Object.freeze({ x: -1.27, z: -.2 });
export const bazaarGround = (x, z) => ([L.mother, L.customer, L['spice-seller']].some(p => Math.hypot(x - p.x, z - p.z) < .8) ? 1.95 : Math.hypot(x - L.musician.x, z - L.musician.z) < 1 ? 1.7 : marketGround(x, z));
export const BAZAAR_POSE = aladdinPose([L.aladdin.x, L.aladdin.z], { orbitGround: bazaarGround });
const B = BAZAAR;
/** Camera moments of the things that stand far off or are small. */
export const BAZAAR_CLOSE_UPS = Object.freeze({
  'spice-stall': closeUpOf(B.spices, { y: 1.15, distance: 3.5, height: 1.1, side: -.52 }), 'lantern-stall': closeUpOf(B.lanterns, { y: 1.7, distance: 3.7, height: .35, side: .58 }),
  'fruit-cart': closeUpOf(B.fruit, { y: .95, distance: 3.1, height: 1.15 }), fountain: closeUpOf(B.fountain, { y: 1.1, distance: 4, height: 1.4, side: -.82, from: BAZAAR_POSE, lift: 2.6 }), 'dove-tower': closeUpOf(B.doves, { y: 2.9, distance: 4.6, height: .4, side: .58, from: BAZAAR_POSE, lift: 2.6 }),
  'dye-pots': closeUpOf(B.dyes, { y: 1.1, distance: 3.9, height: .9 }), 'bread-oven': closeUpOf(B.oven, { y: 1.1, distance: 3.7, height: .8 }), 'clay-jars': closeUpOf(B.jars, { y: .7, distance: 3.3, height: 1.2 }), camel: closeUpOf(B.camel, { y: 1.7, distance: 4.3, height: .5, side: -.02 }),
  musician: closeUpOf([L.musician.x, L.musician.z], { y: 1.15, distance: 3.4, height: .6 }), 'spice-seller': closeUpOf([L['spice-seller'].x, L['spice-seller'].z], { y: 1.3, distance: 3.6, height: .5, side: -.45 }),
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

export function createBazaarScene({ THREE, scene, audio }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'bazaar'), ...BAZAAR_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { sun } = setupSceneLighting(THREE, scene, { sky: 0xbfe4f4, fog: [42, 130], fogColor: 0xf6e2bc, hemisphere: [0xf2f2ff, 0xd0a070, 1.65], sun: { color: 0xffdfa8, intensity: 2.35, position: [6, 10, 8] } });
  const sky = addSky(THREE, scene, { top: 0x3f9ae4, mid: 0xa4daf4, horizon: 0xffe6b4, sun: { direction: [.45, .5, -.6], color: 0xfff4c4, size: 5 }, clouds: { color: 0xfffaf0, emissive: 0x908878 } });
  const sound = createStorySound(audio), bazaar = createBazaar(THREE, scene, kit, { sound }), person = who => createCharacter(THREE, scene, kit, who, { ...L[who], sound });
  const hero = person('aladdin'), mother = person('mother'), customer = person('customer'), musician = person('musician'), seller = person('spice-seller'), others = [mother, customer, musician, seller];
  const { mesh, matte } = kit, corner = addGroup(THREE, scene, 'Musician corner', L.musician.x, 0, L.musician.z, L.musician.yaw); // a rug and a stool
  mesh(kit.box, matte(0xb8304a), 0, .02, .25, 2, .04, 2, corner); mesh(kit.box, matte(0xffc93c), 0, .035, .25, 1.7, .04, 1.7, corner); mesh(kit.box, matte(0x2a7a9a), 0, .05, .25, 1.5, .04, 1.5, corner); mesh(new THREE.CylinderGeometry(.27, .32, .4, 12), matte(0x9a6040), 0, .2, -.06, 1, 1, 1, corner);

  const basket = createBasket(THREE, scene, kit), ribbons = createRibbons(THREE, scene), canopy = createCanopy(THREE, scene), yarn = createYarn(THREE, hero.object), coins = createCoins(THREE, scene);
  const carried = [[0x22a8b8, 0x1a8a98], [0xffb52e, 0xe0942a], [0x7a5ac8, 0x6246ac]].map(([tint, edge], i) => { // rolls of cloth: a loose end, a ribbon round the middle
    const roll = addGroup(THREE, scene, `Carried roll ${i + 1}`), tube = (r, long, color, x = 0) => mesh(new THREE.CylinderGeometry(r, r, long, 14).rotateZ(Math.PI / 2), matte(color), x, 0, 0, 1, 1, 1, roll);
    tube(.14, .8, tint); tube(.06, .86, 0xfff4dc); tube(.105, .806, edge); tube(.085, .812, tint); tube(.144, .05, 0xfff0d0, -.16); tube(.144, .05, 0xfff0d0, .16); mesh(kit.box, matte(edge), 0, -.06, .125, .78, .1, .02, roll).rotation.x = .35; return roll;
  });
  // The red silk that Mother gives him, folded, before it dances.
  const silk = addGroup(THREE, scene, 'Red silk'); for (let i = 0; i < 3; i++) mesh(kit.box, matte(i % 2 ? 0xff7a98 : 0xf0406a), 0, i * .05, 0, .34 - i * .015, .045, .24 - i * .01, silk); mesh(kit.box, matte(0xffc93c), 0, .05, 0, .05, .155, .25, silk);
  const sparkles = createSparkles(THREE, scene, { count: 70, name: 'Silk sparkles' }), spot = new THREE.Vector3(), sparkle = (x, y, z, tint, amount = 12) => sparkles.emit(spot.set(x, y, z), { amount, spread: .9, speed: .7, size: .11, life: 1.2, tint });
  const basketTop = [L.basket[0], .42, L.basket[1]], right = new THREE.Vector3(), left = new THREE.Vector3();
  const palmOf = (one, lift = 0) => { one.object.updateWorldMatrix(true, true); one.joint('rightWrist').getWorldPosition(right); return [right.x, right.y + lift, right.z]; };
  let heading = 0, next = 0, now = TRICKS.order[0];

  let time = 0, before = 0;
  const film = createBazaarFilm({ at: seconds => { time = seconds; }, start() { resetPose(); } });
  const cuts = createCuts(() => film), actors = { hero: createActor(hero, { speed: 3.4 }), mother: createActor(mother), customer: createActor(customer), seller: createActor(seller) };
  const enter = createWalk([[8, -1], [5.6, -.9], [3.7, 1.05], [2.3, 2.5]], S.enter), jog = createWalk([[6.1, 7.4], [4.6, 5.6], [2.5, 3.7]], S.jog);
  const trick = createActionClock(Math.max(...TRICKS.order.map(name => TRICKS[name].end)), { onEnd() { resetTravel(hero.travel); hide(); } });
  const together = createCrowd([mother, customer, seller]), { ask, join } = together, everybody = amount => { ask(mother, 'clap', amount); ask(customer, 'clap', amount); ask(seller, 'cheer', amount); };
  const closeUps = createCloseUps();
  const ready = () => !film.playing && !trick.active && !hero.busy && !closeUps.active;
  function hide() { ribbons.hide(); canopy.hide(); yarn.show(0, 0); }
  const lay = () => carried.forEach((roll, i) => { roll.position.set(...BAZAAR.rolls[i]); roll.rotation.set(0, 0, 0); });
  function settled() { lay(); hide(); silk.visible = false; basket.fill(1); coins.show(0); }

  /** The film at `t` seconds: where everybody is and what they do. */
  function act(t, dt) {
    const cut = cuts.cut(t), passed = at => before < at && t >= at, on = (a, b, edge = .7) => between(t, a, b, edge);
    const wobble = on(...S.wobble, .9), sway = Math.sin((t - S.wobble[0]) * 2.6), three = Math.max(0, Math.sin(span(t, S.count) * Math.PI * 3)) * (t > S.count[0] && t < S.count[1] ? 1 : 0), lifting = between(t, ...S.lift, .5), swirling = on(F.silk + .6, S.tail[1] - .6), carrying = t < S.lift[0] + .3 ? 1 : 1 - smooth((t - S.lift[0] - .3) / .4);
    let his;
    if (t < F.jog) { const w = enter.at(t); his = { ...w, yaw: t > S.enter[1] - .1 ? -.2 : w.yaw, joy: on(5.2, 8.6), lookUp: .25 * on(5.6, 8, .6) }; }
    else if (t < F.wobble) { const w = jog.at(t); his = { ...w, joy: .5, look: .45 * on(F.jog + 1, F.jog + 3.4) }; }
    else if (t < F.toss) his = { x: 1 + .16 * sway * wobble, z: 1.6, yaw: -.15 + .25 * sway * wobble, walk: .55 * wobble, gasp: .9 * wobble, joy: on(S.wobble[1] - .4, F.toss + 1), look: -.3 * sway * wobble };
    else if (t < F.mother) his = { ...TOSSING, yaw: 0, crouch: .32 * three, toss: lifting, lookUp: .5 * lifting, joy: .6, cheer: on(S.fly[1] + .4, F.mother + .6) };
    else if (t < F.shopper) his = { ...BY_MOTHER, yaw: facing(BY_MOTHER, L.mother), palm: on(S.give[0] - .5, F.shopper + 3, .8), joy: on(F.mother, F.mother + 9), nod: on(F.mother + 1.6, F.mother + 3, .5) };
    else if (t < F.silk) his = { ...L.aladdin, yaw: facing(L.aladdin, L.customer), palm: on(F.mother, F.silk + 2), joy: on(F.shopper + 3.6, F.silk + 2), look: .25 * on(F.shopper + 4.4, F.silk + 1) };
    else if (t < F.basket) his = { ...L.aladdin, yaw: L.aladdin.yaw, swirl: swirling, joy: .8 * swirling, palm: 1 - smooth((t - F.silk - .2) / .6) };
    else if (t < F.pay) his = { ...L.aladdin, yaw: t < S.leap[0] ? L.aladdin.yaw : .95, swirl: swirling, joy: .8, cheer: on(S.tail[1], F.pay + 1) };
    else if (t < F.together) his = { ...L.aladdin, yaw: facing(L.aladdin, BUYING), palm: on(S.pay[0] - .9, S.pay[1] + 1.4, .8), bow: .5 * on(S.pay[1] + 1.2, F.together - .6), joy: .7 };
    else his = { ...HUGGING, yaw: t < S.hug[1] ? facing(HUGGING, L.mother) : .3, hug: on(...S.hug, .8), cheer: on(S.hug[1] + .7, F.end + 1, .8), joy: .8 };
    actors.hero.pose({ carry: t < F.mother ? carrying : 0, ...his }, dt, cut);

    const her = t >= F.mother && t < F.shopper ? facing(L.mother, BY_MOTHER) : t >= F.together && t < S.hug[1] ? facing(L.mother, HUGGING) : L.mother.yaw;
    actors.mother.pose({ x: L.mother.x, z: L.mother.z, yaw: her, wave: on(2.4, 5.4), joy: on(F.home, F.jog) + on(S.fly[1], F.shopper, .6) + on(F.silk + 1, F.end + 1), gasp: .9 * on(S.lift[0], S.fly[1] + .2, .4), clap: on(S.fly[1] + .6, F.mother + .4) + on(F.silk + 2.4, F.pay - .4),
      talk: on(F.mother + .4, F.mother + 3, .3), palm: on(F.mother + 2.2, S.give[1] + .5, .7), hug: on(...S.hug, .8), cheer: on(S.hug[1] + .9, F.end + 1, .8) }, dt, cut);
    const buying = t >= F.pay && t < F.together ? { ...BUYING, yaw: facing(BUYING, L.aladdin) } : { ...L.customer, yaw: t >= F.silk && t < F.pay ? -1.25 : t >= F.shopper && t < F.silk ? -.35 : L.customer.yaw };
    actors.customer.pose({ ...buying, think: on(F.shopper + .5, F.shopper + 5, .8), look: t >= F.shopper && t < F.silk ? -.55 * Math.sin((t - F.shopper) * 1.1) * on(F.shopper, F.silk, .9) : 0, gasp: .8 * on(F.silk + 1.6, F.silk + 4.4) + .7 * on(S.leap[0], S.leap[1]),
      joy: on(F.silk + 4, F.end, .8), clap: on(S.tail[1] - .6, F.pay - .2), talk: on(F.pay + .3, S.pay[0] - .3, .3), palm: on(S.pay[0] - .9, S.pay[1], .7), nod: on(S.pay[1] + .4, F.together - .6) }, dt, cut);
    actors.seller.pose({ ...L['spice-seller'], wave: on(1.6, 4.6), joy: .6 }, dt, cut);

    const head = smooth(span(t, S.wind)) + .8 * smooth(span(t, S.leap)), tail = 1.8 * smooth(span(t, S.tail));
    ribbons.show(0, head, tail, t, basketTop); basket.fill(smooth(span(t, S.fold)));
    if (t >= S.pay[0] && t <= S.pay[1]) coins.show(span(t, S.pay), palmOf(customer), palmOf(hero)); else coins.show(0);
    if (passed(.1)) sound('bazaar');
    for (const [[a, b], every] of [[S.enter, 2.4], [S.jog, 2.4]]) for (let at = a; at < b - .5; at += every) if (passed(at)) sound('steps');
    if (passed(S.wobble[0] + .4)) sound('gasp');
    if (passed(S.fly[0])) sound('whoosh');
    if (passed(S.fly[1] - .25)) sound('thud');
    if (passed(S.fly[1] + .5) || passed(S.tail[1]) || passed(S.hug[1] + .8)) sound('cheer');
    if (passed(S.give[0])) sound('fold');
    if (passed(S.wind[0]) || passed(S.wind[1] - 1.2) || passed(S.leap[0])) sound('silk');
    if (passed(S.wind[1] - .8)) sparkle(0, 2, 0, 0xffb0c4);
    if (passed(S.fold[1] - .5)) { sound('fold'); sparkle(basketTop[0], .7, basketTop[2], 0xffd86a); }
    if (passed(S.pay[0])) sound('coins');
    before = t;
  }
  /** What the hands hold, once everybody stands where they should. */
  function carry(t) {
    const [hx, hy, hz] = palmOf(hero); hero.joint('leftWrist').getWorldPosition(left);
    const yaw = actors.hero.yaw, sin = Math.sin(yaw), cos = Math.cos(yaw), x = (hx + left.x) / 2, y = (hy + left.y) / 2, z = (hz + left.z) / 2, slip = between(t, ...S.wobble, .9) * Math.sin((t - S.wobble[0]) * 2.6);
    carried.forEach((roll, i) => {
      const u = Math.max(0, Math.min(1, span(t, [S.fly[0] + i * .12, S.fly[1] - .24 + i * .12]))), k = smooth(u), out = i === 2 ? .02 + .05 * slip : i * .25 - .11, side = i === 2 ? .16 * slip : 0, goal = BAZAAR.rolls[i];
      const arms = [x + sin * out + cos * side, y + (i === 2 ? .33 : .11), z + cos * out - sin * side];
      roll.position.set(lerp(arms[0], goal[0], k), lerp(arms[1], goal[1], k) + arc(u, .5), lerp(arms[2], goal[2], k)); roll.rotation.set(-TAU * k, yaw * (1 - k), (i === 2 ? .2 : .03) * slip, 'YXZ');
    });
    silk.visible = t >= F.mother && t < S.wind[0] + .6;
    if (silk.visible) { const given = smooth(span(t, S.give)), [mx, my, mz] = palmOf(mother); silk.position.set(lerp(mx, hx, given) , lerp(my, hy, given) + .07 + arc(given, .1), lerp(mz, hz, given)); silk.rotation.y = lerp(actors.mother.yaw, yaw, given); silk.scale.setScalar(Math.max(.02, 1 - smooth((t - S.wind[0]) / .6))); }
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
    const step = dt > 0 ? dt : 0;
    if (film.playing) act(time, step);
    else { const n = trick.update(step); if (trick.active) perform(n, step); join(step); }
    musician.travel.sit = 1; closeUps.update(step);
    for (const thing of [hero, ...others, bazaar, sky, sparkles]) thing.update(step);
    if (film.playing) carry(time);
    shadows?.update(step);
  }
  function resetPose() {
    time = before = 0;
    for (const thing of [trick, closeUps, cuts, hero, ...others, bazaar, sky]) thing.reset();
    for (const actor of Object.values(actors)) actor.release();
    together.reset(); sparkles.clear(); shadows?.reset(); musician.object.position.y = SEAT; heading = next = 0; now = TRICKS.order[0];
    settled(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  const near = target => { // a tap on a thing far off brings the camera to it first
    const plan = BAZAAR_CLOSE_UPS[target.id]; if (!plan) return target;
    const close = closeUps.target(plan, target.onTap); return { ...target, onTap: close.onTap, cinematic: () => (film.playing || trick.active ? null : close.cinematic()) };
  };
  let shadows = null;
  reset();
  mergeColoredParts(THREE, scene);
  shadows = createSunShadows({ THREE, scene }, sun, { center: [0, 0], half: 8, height: .6, intensity: .6, keep: node => !/sails/i.test(node.name) });
  return Object.assign(template.complete({ update, reset, music: MUSIC.bazaar, tapTargets: [
    { ...targetOf(hero), cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
      onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; heading = L.aladdin.yaw; trick.start(); closeUps.block(TRICK_CINEMATICS[now].duration); } },
    ...[...others, ...bazaar.targets].map(one => near(targetOf(one))),
  ].map(toTapTarget) }), { watch: film });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
