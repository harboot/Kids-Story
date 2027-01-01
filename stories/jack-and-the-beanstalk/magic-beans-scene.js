import { mergeColoredParts } from '../../core/merge-parts.js';
import { closeUpPlan, createCloseUps } from '../../core/close-ups.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { addSkyDome } from '../../core/sky-dome.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { between } from '../../core/story-watch.js';
import { createSunShadows } from '../../core/sun-shadows.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createCow, createPerson } from './characters.js';
import { createMarketBeans } from './magic-beans.js';
import { createMarketFair, marketFairGround } from './market-fair.js';
import { createMarketRoad } from './market-road.js';
import { createMarketFilm, MARKET_FILM as F } from './magic-beans-watch.js';
import { metadata } from './metadata.js';
import { createLead } from './outdoor-cast.js';

export const MARKET_LAYOUT = Object.freeze({
  trader: { x: .94, z: .12, yaw: -1.0 },
  jackStart: { x: -.82, z: 4.16, yaw: Math.PI },
  jackMeet: { x: -.39, z: .84, yaw: 2.05 },
  jack: { x: -1.73, z: 3.82, yaw: .84 },
  cowStart: { x: -.47, z: 5.68, yaw: Math.PI },
  cowMeet: { x: -1.75, z: .55, yaw: 1.75 },
  cow: { x: 1.48, z: -1.22, yaw: -.65 },
  cart: { x: 4.5, z: -2.55 },
  sign: { x: -2.85, z: -1.7 },
  pouch: { x: 2.78, z: .58 },
});
const L = MARKET_LAYOUT;

export function marketGround(x, z) {
  if (Math.hypot(x - L.cart.x, z - L.cart.z) < 1.6) return 2.38;
  if (Math.hypot(x - L.pouch.x, z - L.pouch.z) < .48) return 1.10;
  if (Math.hypot(x - L.sign.x, z - L.sign.z) < .95) return 1.75;
  return marketFairGround(x, z);
}

// What happens when, in the film's own seconds (magic-beans-watch.js). People change places
// at the dark cuts.
export const MARKET_STEPS = Object.freeze({
  road: [F.road, F.market],
  enter: [F.market, F.market + 3],
  arrive: [F.meet + .2, F.meet + 5.6],
  reveal: [F.offer + 2.4, F.offer + 3.4],
  beans: [F.deal + 2.6, F.deal + 4.2],
  hug: [F.rope + .3, F.rope + 4],
  rope: [F.rope + 4.9, F.rope + 6.1],
  show: [F.bag + .2, F.bag + 3.2],
  stow: [F.bag + 3, F.bag + 5.2],
  walkHome: [F.home + .5, F.home + 4.6],
  leadAway: [F.home + .5, F.home + 6],
  settle: F.end,
});
const S = MARKET_STEPS;

export const BEANS_CINEMATIC = Object.freeze({
  duration: 6.5,
  fromPose: true,
  absolute: true,
  keys: [
    { t: 2.25, look: [L.pouch.x, 1.26, L.pouch.z], angle: .14, distance: 4.9, height: 1.18 },
    { t: 4.06, look: [L.pouch.x, 1.32, L.pouch.z], angle: .38, distance: 4.25, height: .99 },
  ],
});

export const CART_CLOSE_UP = closeUpPlan({ look: [L.cart.x, 1.4, L.cart.z + .2], angle: -.35, distance: 4.3, height: .9 });

// Where Jack says goodbye at the cow's nose, and the trader waits for the rope.
const AT_NOSE = { x: -.48, z: -.01, yaw: -.21 }, AT_ROPE = { x: .56, z: .06, yaw: -1.5 };
const point = ({ x, z }) => [x, 0, z];
const jackRoad = createPathMover([[-.78, 0, 11.4], [-.72, 0, 8.6], [-.82, 0, 6.4]]);
const cowRoad = createPathMover([[-.4, 0, 12.95], [-.3, 0, 10.1], [-.45, 0, 7.95]]);
const jackEnters = createPathMover([[-.82, 0, 6.3], point(L.jackStart)]), cowEnters = createPathMover([[-.45, 0, 7.85], point(L.cowStart)]);
const jackArrives = createPathMover([point(L.jackStart), [-.33, 0, 2.71], point(L.jackMeet)]);
const cowArrives = createPathMover([point(L.cowStart), [-1.5, 0, 3.5], [-2.35, 0, 1.7], point(L.cowMeet)]);
const jackLeaves = createPathMover([point(L.jackMeet), [-1.19, 0, 2.09], point(L.jack)]);
const cowLeaves = createPathMover([point(L.cowMeet), [-.75, 0, -.75], [.35, 0, -1.5], point(L.cow)]);
const EVEN = (t, step) => .55 * smooth(span(t, step)) + .45 * span(t, step); // a walk that starts and stops softly

export function createMagicBeansScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes[1], renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { sun } = setupSceneLighting(THREE, scene, {
    sky: 0xc6e5ec, fog: [26, 118], fogColor: 0xe6ecd9,
    hemisphere: [0xeef4fa, 0xa59f78, 1.5],
    sun: { color: 0xffd99c, intensity: 2.15, position: [-6, 10, 7] },
  });
  addSkyDome(THREE, scene, { top: 0x78b8e2, horizon: 0xf1eed8, below: 0xe6ecd9, radius: 92 });
  const sound = createStorySound(audio);
  const context = { THREE, scene, kit, sound };
  const jack = createPerson(context, 'jack', L.jack);
  const trader = createPerson(context, 'trader', L.trader);
  const cow = createCow(context, L.cow);
  const cart = createMarketRoad(context, L);
  const fair = createMarketFair(context);
  const beans = createMarketBeans(context, L.pouch);
  const lead = createLead(THREE, scene, kit);
  const actors = [jack, trader, cow];

  const clock = createStoryClock({ settle: S.settle, reducedMotion });
  const closeUps = createCloseUps();
  const preview = createActionClock(BEANS_CINEMATIC.duration);
  const beanTap = createStoryTap({
    plan: BEANS_CINEMATIC,
    ready: () => clock.settled && !preview.active && !closeUps.active,
    playing: () => preview.active,
    react: beans.onTap,
    start() { preview.start(); closeUps.block(BEANS_CINEMATIC.duration); },
  });
  const seedPosition = new THREE.Vector3(), destination = new THREE.Vector3();
  let jackYaw, cowYaw, traderYaw, rope = 1, shot = 0;

  /** The story at `t` seconds; `cut` is true on the first frame of a shot. */
  function poseStory(t, dt, cut) {
    const way = t < F.market ? [jackRoad, cowRoad, S.road] : t < F.meet ? [jackEnters, cowEnters, S.enter] : t < F.home ? [jackArrives, cowArrives, S.arrive] : [jackLeaves, cowLeaves, S.walkHome];
    const along = t < F.market ? span(t, S.road) : EVEN(t, way[2]), jackPlace = way[0].progress(along), cowPlace = way[1].progress(t < F.home ? along : EVEN(t, S.leadAway));
    const goodbye = t >= F.rope && t < F.bag, steps = way[2], strolling = t < F.market ? 1 : between(t, steps[0], steps[1], .6), cowSteps = t < F.home ? strolling : between(t, ...S.leadAway, .6);
    rope = smooth(span(t, S.rope));
    const offer = between(t, S.beans[0] - .9, S.beans[1] + .5, .9), handing = between(t, S.rope[0] - .9, S.rope[1] + .6, .8);
    const hug = between(t, ...S.hug, 1), calling = between(t, F.meet + .4, F.meet + 4, .8);

    const jackHeading = goodbye ? (t < S.hug[1] - .2 ? AT_NOSE.yaw : 1.35) : t >= F.bag && t < F.home ? 1.15 : t >= S.arrive[1] - .6 && t < F.home ? (t < F.shine ? L.jackMeet.yaw : 1.6) : t >= S.walkHome[1] - .2 ? L.jack.yaw
      : t >= S.enter[1] && t < F.meet ? Math.PI : jackPlace.yaw;
    const cowHeading = t >= S.arrive[1] - .5 && t < S.leadAway[0] - .2 ? L.cowMeet.yaw : t < S.leadAway[1] ? (t >= S.enter[1] && t < F.meet ? Math.PI : cowPlace.yaw) : L.cow.yaw;
    const traderSpot = goodbye ? AT_ROPE : L.trader, traderHeading = t >= F.meet && t < F.praise ? -.75 : traderSpot.yaw;
    if (cut) { jackYaw = jackHeading; cowYaw = cowHeading; traderYaw = traderHeading; }
    jackYaw = turnToward(jackYaw, jackHeading, dt, 2.9);
    cowYaw = turnToward(cowYaw, cowHeading, dt, 1.9);
    traderYaw = turnToward(traderYaw, traderHeading, dt, 2);

    const place = goodbye ? AT_NOSE : { x: jackPlace.position[0], z: jackPlace.position[2] }, wonder = between(t, F.shine, F.deal + 1, .8);
    Object.assign(jack.travel, {
      weight: 1, x: place.x, z: place.z, yaw: jackYaw, walk: strolling * (t >= F.home ? 1.25 : 1), pat: hug, offer: handing, lead: (1 - rope) * .78 * (1 - .5 * hug),
      show: between(t, S.beans[0] - .7, F.rope, .9) + between(t, ...S.show, .6), stow: between(t, ...S.stow, .7), gaze: between(t, F.offer + 2, F.rope, .9) + .8 * between(t, F.bag, S.stow[1], .7),
      look: .8 * between(t, S.enter[1] - 1.4, S.enter[1] + .9, .9) - .8 * between(t, S.enter[1] + 1, F.meet, .9), lookUp: .35 * between(t, F.market + 1, F.meet, 1) + .2 * between(t, F.praise, F.offer, 1),
      gasp: .55 * between(t, S.enter[1] - .5, F.meet - .8, .8) + .8 * between(t, F.grow + 1.4, F.deal - .2, .8),
      joy: between(t, F.road, F.market, 1) + wonder + between(t, F.deal, F.rope, .6) + between(t, F.bag + 1, F.end, .8), sad: .9 * between(t, F.rope, S.rope[0], .8),
      talk: between(t, F.deal + .3, S.beans[0] + .4, .4), nod: between(t, F.deal + .6, F.deal + 2.4, .6),
    });
    const speaking = between(t, F.meet + .8, F.meet + 4.4, .4) + between(t, F.praise + .5, F.offer - .8, .4) + between(t, F.offer + .4, F.offer + 4, .4) + between(t, F.grow + .4, F.deal - .8, .4);
    Object.assign(trader.travel, {
      weight: 1, x: traderSpot.x, z: traderSpot.z, yaw: traderYaw, offer: Math.max(offer, handing), lead: t < F.rope ? 0 : rope * .81,
      show: between(t, S.reveal[0] - 1, S.beans[1] + .4, .9), gaze: .55 * between(t, S.reveal[0], F.grow, .9), wave: calling, talk: speaking, joy: 1 - Math.min(1, speaking) * .4,
      akimbo: .8 * between(t, F.praise + 2.6, F.offer, .8), nod: between(t, F.deal + 1.6, F.deal + 3, .5) + between(t, F.praise + .8, F.praise + 2.6, .6),
      lookUp: .7 * between(t, F.grow + 1.6, F.deal - .3, .9), look: -.25 * between(t, F.praise + .4, F.praise + 3.4, .8),
    });
    Object.assign(cow.travel, {
      weight: 1, x: cowPlace.position[0], z: cowPlace.position[2], yaw: cowYaw, walk: cowSteps, pat: hug, sad: between(t, F.rope, F.bag, 1) + .6 * between(t, F.bag, F.home, .8),
      glad: between(t, F.praise + 1, F.offer, 1), look: -.5 * between(t, F.market + 2, F.meet, 1) + .3 * between(t, F.offer, F.rope, 1.2),
    });
  }

  function showBeans(t, passed) {
    const passage = smooth(span(t, S.beans)), stowed = smooth(span(t, [S.stow[0] + .5, S.stow[1] - .7])), held = t >= F.bag;
    trader.palm.getWorldPosition(seedPosition);
    seedPosition.lerp(jack.palm.getWorldPosition(destination), held ? 1 : passage);
    seedPosition.y += .12 + .025 * Math.sin(t * 2.6) + .16 * (held ? 0 : Math.sin(Math.PI * passage));
    if (held) seedPosition.lerp(jack.pocket.getWorldPosition(destination), stowed);
    const size = t >= F.rope && !held ? 0 : smooth(span(t, S.reveal)) * (1 - stowed);
    beans.pose(seedPosition, t, size, t * .94);
    if (passed(S.reveal[0] + .5)) { beans.glint(seedPosition); sound('beans'); }
    if (passed(F.shine + 1.2)) beans.glint(seedPosition);
    if (passed(F.shine + 4)) beans.glint(seedPosition);
    if (passed(S.beans[1])) beans.glint(seedPosition);
    if (passed(S.hug[0] + 1)) sound('moo');
    if (passed(S.rope[0] + .3)) sound('rope');
    if (passed(S.stow[0] + 1)) sound('pocket');
    if (passed(S.walkHome[0])) sound('steps');
  }

  // The story, played by the film (magic-beans-watch.js); at rest it has all happened.
  let filmAt = 0, was = 0;
  function update(dt) {
    const before = was, t = film.playing ? (was = filmAt) : clock.update(dt);
    const passed = film.playing ? step => before < step && t >= step : clock.passed;
    const telling = film.playing || clock.active;
    if (telling) {
      const now = film.shots.filter(({ at }) => at <= t).length;
      poseStory(t, dt, now !== shot);
      shot = now;
    } else {
      rope = 1;
      for (const actor of actors) resetTravel(actor.travel);
      Object.assign(jack.travel, { weight: 1, ...L.jack, joy: 1 });
      Object.assign(cow.travel, { weight: 1, ...L.cow });
      Object.assign(trader.travel, { weight: 1, ...L.trader, lead: .81, joy: 1 });
    }
    closeUps.update(dt);
    for (const actor of actors) actor.update(dt);
    if (telling) showBeans(t, passed);
    else {
      beans.packet.visible = false;
      preview.update(dt);
      if (preview.passed(2.05)) beans.onTap();
    }
    lead.update(jack.hand, trader.hand, cow.lead, rope);
    fair.update(dt);
    cart.update(dt);
    beans.update(dt);
    shadows?.update(dt);
  }

  const rewind = () => {
    clock.reset(); preview.reset(); beanTap.reset(); closeUps.reset(); shadows?.reset();
    filmAt = was = shot = 0;
    for (const actor of actors) actor.reset();
    fair.reset(); cart.reset(); beans.reset();
  };
  const film = createMarketFilm({
    at: seconds => { filmAt = seconds; },
    start() { rewind(); update(0); },
  });

  function reset() {
    film.reset();
    rewind();
    clock.update(S.settle);
    update(0);
  }

  let shadows = null;
  reset();
  mergeColoredParts(THREE, scene);
  shadows = createSunShadows({ THREE, scene }, sun, { center: [.2, .6], half: 8.6, height: .6, intensity: .55, keep: node => !/town/i.test(node.parent?.name ?? '') });
  const cartUp = closeUps.target(CART_CLOSE_UP, cart.onTap);
  const targets = [jack, trader, cow, { ...beans, onTap: beanTap.onTap, cinematic: () => (film.playing ? null : beanTap.cinematic()) },
    { ...cart, onTap: cartUp.onTap, cinematic: () => (film.playing ? null : cartUp.cinematic()) }, ...fair.people];
  return Object.assign(template.complete({ tapTargets: targets.map(toTapTarget), update, reset, music: MUSIC.magicBeans }), { watch: film });
}
