import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createCow, createPerson } from './characters.js';
import { createMarketBeans } from './magic-beans.js';
import { createMarketFair, marketFairGround } from './market-fair.js';
import { createMarketRoad } from './market-road.js';
import { createMarketFilm } from './magic-beans-watch.js';
import { metadata } from './metadata.js';
import { createCastShadows, createLead } from './outdoor-cast.js';

export const MARKET_LAYOUT = Object.freeze({
  trader: { x: .94, z: .12, yaw: -1.0 },
  jackStart: { x: -.82, z: 4.16, yaw: Math.PI },
  jackMeet: { x: -.39, z: .84, yaw: 2.05 },
  jack: { x: -1.73, z: 3.82, yaw: .84 },
  cowStart: { x: -.47, z: 5.68, yaw: Math.PI },
  cowMeet: { x: -.41, z: 2.25, yaw: 2.78 },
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

export const MARKET_STEPS = Object.freeze({
  arrive: [0, 3.11],
  reveal: [3.25, 4.03],
  beans: [6.45, 7.25],
  rope: [7.34, 8.05],
  pocket: [8.31, 9.1],
  walkHome: [9.57, 12.12],
  leadAway: [9.25, 12.3],
  settle: 13.25,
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

const point = ({ x, z }) => [x, 0, z];
const jackArrives = createPathMover([point(L.jackStart), [-.33, 0, 2.71], point(L.jackMeet)]);
const cowArrives = createPathMover([point(L.cowStart), [-.18, 0, 3.89], point(L.cowMeet)]);
const jackLeaves = createPathMover([point(L.jackMeet), [-1.19, 0, 2.09], point(L.jack)]);
const cowLeaves = createPathMover([point(L.cowMeet), [1.4, 0, 1.54], [2.29, 0, -.07], point(L.cow)]);
const motionBlend = (t, [start, end]) => hold(t, [start, end - .38], .38);

export function createMagicBeansScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes[1], renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: 0xc6e5ec, fog: [23, 58], fogColor: 0xeaf0d6,
    hemisphere: [0xfff1d8, 0x889a71, 1.79],
    sun: { color: 0xffdca3, intensity: 1.79, position: [-5, 8, 5] },
  });
  const sound = createStorySound(audio);
  const context = { THREE, scene, kit, sound };
  const jack = createPerson(context, 'jack', L.jack);
  const trader = createPerson(context, 'trader', L.trader);
  const cow = createCow(context, L.cow);
  const cart = createMarketRoad(context, L);
  const fair = createMarketFair(context);
  const beans = createMarketBeans(context, L.pouch);
  const lead = createLead(THREE, scene, kit);
  const updateShadows = createCastShadows(THREE, scene, [[jack, .48, .38], [trader, .43, .36], [cow, .59, .91]]);
  const actors = [jack, trader, cow];

  const clock = createStoryClock({ settle: S.settle, reducedMotion });
  const preview = createActionClock(BEANS_CINEMATIC.duration);
  const beanTap = createStoryTap({
    plan: BEANS_CINEMATIC,
    ready: () => clock.settled && !preview.active,
    playing: () => preview.active,
    react: beans.onTap,
    start() { preview.start(); },
  });
  const seedPosition = new THREE.Vector3(), destination = new THREE.Vector3();
  let jackYaw = L.jackStart.yaw, cowYaw = L.cowStart.yaw;

  function poseOpening(t, dt) {
    const arrive = smooth(span(t, S.arrive));
    const jackExit = jackLeaves.progress(smooth(span(t, S.walkHome)));
    const cowExit = cowLeaves.progress(smooth(span(t, S.leadAway)));
    const jackPlace = t < S.walkHome[0] ? jackArrives.progress(arrive) : jackExit;
    const cowPlace = t < S.leadAway[0] ? cowArrives.progress(arrive) : cowExit;
    const rope = smooth(span(t, S.rope));
    const offer = hold(t, [6.93, 7.89], .39);
    const lookAtBeans = hold(t, [3.24, 8.23], .55);
    const jackHeading = t < 2.3 ? jackPlace.yaw : t < S.walkHome[0] - .23 ? L.jackMeet.yaw
      : t < S.walkHome[1] ? jackExit.yaw : L.jack.yaw;
    const cowHeading = t < 2.6 ? cowPlace.yaw : t < S.leadAway[0] - .25 ? L.cowMeet.yaw
      : t < S.leadAway[1] ? cowExit.yaw : L.cow.yaw;
    jackYaw = turnToward(jackYaw, jackHeading, dt, 3.3);
    cowYaw = turnToward(cowYaw, cowHeading, dt, 2.7);
    Object.assign(jack.travel, {
      weight: 1, x: jackPlace.position[0] + .19 * offer, z: jackPlace.position[2] - .12 * offer, yaw: jackYaw,
      walk: motionBlend(t, S.arrive) + motionBlend(t, S.walkHome), offer, lead: (1 - rope) * .78,
      show: hold(t, [5.92, 8.04], .53), stow: hold(t, [8.02, 8.87], .47), point: 0,
      gaze: lookAtBeans,
    });
    Object.assign(trader.travel, {
      weight: 1, offer, lead: rope * .81, show: hold(t, [3.1, 7.31], .69), gaze: lookAtBeans * .58,
    });
    Object.assign(cow.travel, {
      weight: 1, x: cowPlace.position[0], z: cowPlace.position[2], yaw: cowYaw,
      walk: motionBlend(t, S.arrive) + motionBlend(t, S.leadAway),
    });
    return rope;
  }

  function showExchange(t, passed) {
    const passage = smooth(span(t, S.beans));
    const pocket = smooth(span(t, S.pocket));
    trader.palm.getWorldPosition(seedPosition);
    seedPosition.lerp(jack.palm.getWorldPosition(destination), passage);
    seedPosition.y += .12 + .05 * Math.sin(t * 3.7) + .19 * Math.sin(Math.PI * passage);
    seedPosition.lerp(jack.pocket.getWorldPosition(destination), pocket);
    const size = smooth(span(t, S.reveal)) * (1 - pocket);
    beans.pose(seedPosition, t, size, t * .94);
    if (passed(3.75)) { beans.glint(seedPosition); sound('beans'); }
    if (passed(6.92)) beans.glint(seedPosition);
    if (passed(7.8)) sound('rope');
    if (passed(8.92)) sound('pocket');
    if (passed(9.62)) sound('steps');
  }

  // The story, played by the film (magic-beans-watch.js); at rest it has all happened.
  let filmAt = 0, was = 0;
  function update(dt) {
    const before = was, t = film.playing ? (was = filmAt) : clock.update(dt);
    const passed = film.playing ? step => before < step && t >= step : clock.passed;
    const telling = film.playing || clock.active;
    const rope = telling ? poseOpening(t, dt) : 1;
    if (!film.playing && clock.settled) {
      Object.assign(jack.travel, { weight: 1, ...L.jack, walk: 0, lead: 0, show: 0, stow: 0, gaze: 0, offer: 0 });
      Object.assign(cow.travel, { weight: 1, ...L.cow, walk: 0 });
      Object.assign(trader.travel, { weight: 1, lead: .81, show: 0, gaze: 0, offer: 0 });
    }
    for (const actor of actors) actor.update(dt);
    if (telling) showExchange(t, passed);
    else {
      beans.packet.visible = false;
      preview.update(dt);
      if (preview.passed(2.05)) beans.onTap();
    }
    lead.update(jack.hand, trader.hand, cow.lead, rope);
    updateShadows();
    fair.update(dt);
    cart.update(dt);
    beans.update(dt);
  }

  const film = createMarketFilm({
    at: seconds => { filmAt = seconds; },
    start() {
      clock.reset(); preview.reset(); beanTap.reset();
      jackYaw = L.jackStart.yaw; cowYaw = L.cowStart.yaw; filmAt = was = 0;
      for (const actor of actors) actor.reset();
      fair.reset(); cart.reset(); beans.reset();
      update(0);
    },
  });

  function reset() {
    film.reset();
    clock.reset();
    clock.update(S.settle);
    preview.reset();
    beanTap.reset();
    jackYaw = L.jackStart.yaw;
    cowYaw = L.cowStart.yaw;
    for (const actor of actors) actor.reset();
    fair.reset();
    cart.reset();
    beans.reset();
    update(0);
  }

  reset();
  mergeRigidParts(THREE, scene);
  const targets = [jack, trader, cow, { ...beans, onTap: beanTap.onTap, cinematic: () => (film.playing ? null : beanTap.cinematic()) }, cart, ...fair.people];
  return Object.assign(template.complete({ tapTargets: targets.map(toTapTarget), update, reset, music: MUSIC.magicBeans }), { watch: film });
}
