import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createCow, createPerson } from './characters.js';
import { createFarmSet } from './farm.js';
import { createBirdhouse, createWateringBed } from './farm-activities.js';
import { createFarmProps } from './farm-props.js';
import { createFarmFilm } from './farm-watch.js';
import { metadata } from './metadata.js';
import { createCastShadows, createLead } from './outdoor-cast.js';

export const FARM_LAYOUT = Object.freeze({
  cottage: { x: -1.7, z: -3.15, width: 4.2, depth: 3.25 },
  tree: { x: 4.2, z: -.4 },
  pail: { x: -1.25, z: 1.38 },
  well: { x: -3.99, z: 1.08 },
  laundry: { x: -5.54, z: -.89 },
  chickens: { x: -3.11, z: 3.11 },
  windmill: { x: 7.18, z: -3.33 },
  garden: { x: 4.91, z: -2.81 },
  basket: { x: 3.59, z: 1.89 },
  watering: { x: 4.11, z: 3.32 },
  birdhouse: { x: 2.05, z: -2.99 },
  shed: { x: -5.67, z: -3.38 },
  mother: { x: -1.47, z: .21, yaw: .57 },
  jackStart: { x: -.29, z: 1.51, yaw: -1.8 },
  jack: { x: 1.73, z: 5.13, yaw: -2.62 },
  cowStart: { x: 1.11, z: .44, yaw: -.86 },
  cow: { x: 1.01, z: 3.92, yaw: .34 },
});
const L = FARM_LAYOUT;

export function farmGround(x, z, layout = L) {
  const { cottage, tree } = layout;
  if (Math.abs(x - cottage.x) < cottage.width / 2 + .3 && Math.abs(z - cottage.z) < cottage.depth / 2 + .3) return 4.05;
  if (Math.hypot(x - tree.x, z - tree.z) < 1.45) return 4;
  if (Math.hypot(x - layout.well.x, z - layout.well.z) < .73) return 1.96;
  if (Math.hypot(x - layout.windmill.x, z - layout.windmill.z) < 1.25) return 2.75;
  if (Math.abs(x - layout.laundry.x) < 1.16 && Math.abs(z - layout.laundry.z) < .48) return 1.7;
  if (Math.hypot(x - layout.chickens.x, z - layout.chickens.z) < 1.1) return 1;
  if (Math.abs(x - layout.garden.x) < 1.1 && Math.abs(z - layout.garden.z) < 1.1) return .55;
  if (Math.hypot(x - layout.basket.x, z - layout.basket.z) < .49) return .73;
  if (Math.hypot(x - layout.watering.x, z - layout.watering.z) < .99) return .83;
  if (Math.hypot(x - layout.birdhouse.x, z - layout.birdhouse.z) < .4) return 2.21;
  if (Math.abs(x - layout.shed.x) < 1.3 && Math.abs(z - layout.shed.z) < 1.1) return 2.4;
  if (Math.abs(z - 4.3) < .13 && Math.abs(x - 1.61) > 1.6 && Math.abs(x - 1.61) < 5) return .8;
  return 0;
}

export const FARM_STEPS = Object.freeze({
  pail: [1.85, 2.9],
  handoff: [3.65, 4.38],
  pat: [4.59, 5.44],
  walk: [6.05, 8.83],
  turnBack: 8.95,
  wave: [9.35, 10.5],
  settle: 12,
});

const FAREWELL_END = 6.8;
export const FAREWELL_CINEMATIC = Object.freeze({
  duration: FAREWELL_END,
  fromPose: true,
  absolute: true,
  keys: [
    { t: 2.45, look: [.05, 1.16, 2.78], angle: .4, distance: 6.5, height: 1.9 },
    { t: 4.1, look: [.73, 1.23, 3.36], angle: .42, distance: 6.1, height: 1.75 },
  ],
});

const point = ({ x, z }) => [x, 0, z];
const jackPath = createPathMover([point(L.jackStart), [.32, 0, 2.82], point(L.jack)]);
const cowPath = createPathMover([point(L.cowStart), [.56, 0, 1.85], point(L.cow)]);

export function createFarmScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes[0], renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: 0xb6dff0, fog: [22, 56], fogColor: 0xe2efdf,
    hemisphere: [0xfff5dc, 0xa1ac80, 1.65],
    sun: { color: 0xffe2ad, intensity: 1.8, position: [7, 10, 5] },
  });
  const sound = createStorySound(audio);
  const context = { THREE, scene, kit, sound };
  const { pail, cottage, tree } = createFarmSet(context, L);
  const jack = createPerson(context, 'jack', L.jack);
  const mother = createPerson(context, 'mother', L.mother);
  const cow = createCow(context, L.cow);
  const lead = createLead(THREE, scene, kit);
  const actors = [jack, mother, cow];
  const props = [
    pail, cottage, tree, ...createFarmProps(context, L),
    createWateringBed(context, L.watering), createBirdhouse(context, L.birdhouse),
  ];
  const updateShadows = createCastShadows(THREE, scene, [[jack, .48, .38], [mother, .41, .33], [cow, .59, .91]]);

  const S = FARM_STEPS;
  const clock = createStoryClock({ settle: S.settle, reducedMotion });
  const farewell = createActionClock(FAREWELL_END);
  const storyTap = createStoryTap({
    plan: FAREWELL_CINEMATIC,
    ready: () => clock.settled && !farewell.active && !jack.busy && !mother.busy,
    playing: () => farewell.active,
    start() { farewell.start(); sound('wave'); },
    react: jack.onTap,
  });
  let jackYaw = L.jackStart.yaw, cowYaw = L.cowStart.yaw, transfer = 0;

  function poseOpening(t, dt) {
    const walking = smooth(span(t, S.walk));
    const jackPlace = jackPath.progress(walking), cowPlace = cowPath.progress(walking);
    const pointing = hold(t, S.pail, .44);
    const handing = hold(t, S.handoff, .36);
    const patting = hold(t, S.pat, .34);
    transfer = smooth(span(t, S.handoff));
    const jackHeading = t < S.handoff[0] ? L.jackStart.yaw : t < S.pat[0] ? -1.45
      : t < S.walk[0] ? 2.6 : t < S.turnBack ? jackPlace.yaw : L.jack.yaw;
    jackYaw = turnToward(jackYaw, jackHeading, dt, 3.6);
    const cowHeading = t < S.walk[0] - .35 ? L.cowStart.yaw : t < S.turnBack ? cowPlace.yaw : L.cow.yaw;
    cowYaw = turnToward(cowYaw, cowHeading, dt, 2.7);
    const walkingPose = hold(t, [S.walk[0], S.walk[1] - .38], .38);
    Object.assign(jack.travel, {
      weight: 1, x: jackPlace.position[0] + .16 * patting, z: jackPlace.position[2] - .23 * patting, yaw: jackYaw,
      walk: walkingPose, offer: handing, pat: patting, lead: transfer * .78, wave: hold(t, S.wave, .72),
    });
    Object.assign(mother.travel, {
      weight: 1, point: pointing, offer: handing, lead: Math.max(1 - transfer, handing * .76), wave: hold(t, [9.18, 10.5], .72),
    });
    Object.assign(cow.travel, {
      weight: 1, x: cowPlace.position[0], z: cowPlace.position[2], yaw: cowYaw, walk: walkingPose, pat: patting,
    });
  }

  // The story, played by the film (farm-watch.js); at rest it has all happened.
  let filmAt = 0, was = 0;
  function update(dt) {
    const before = was, t = film.playing ? (was = filmAt) : clock.update(dt);
    const passed = film.playing ? step => before < step && t >= step : clock.passed;
    if (film.playing || clock.active) {
      poseOpening(t, dt);
      if (passed(S.pail[0])) pail.onTap();
      if (passed(S.handoff[0])) sound('rope');
      if (passed(S.pat[0] + .25)) sound('moo');
      if (passed(S.walk[0])) sound('steps');
      if (passed(S.wave[0])) sound('wave');
    } else {
      transfer = 1;
      const go = farewell.update(dt);
      Object.assign(jack.travel, { weight: 1, ...L.jack, walk: 0, offer: 0, pat: 0, lead: .78, wave: go < 0 ? 0 : hold(go, [1.1, 4.8], .78) });
      Object.assign(mother.travel, { weight: 1, point: 0, offer: 0, lead: 0, wave: go < 0 ? 0 : hold(go, [.85, 4.65], .78) });
      Object.assign(cow.travel, { weight: 1, ...L.cow, walk: 0, pat: 0 });
    }
    for (const actor of actors) actor.update(dt);
    for (const prop of props) prop.update(dt);
    updateShadows();
    lead.update(mother.hand, jack.hand, cow.lead, transfer);
  }

  const film = createFarmFilm({
    at: seconds => { filmAt = seconds; },
    start() {
      clock.reset(); farewell.reset(); storyTap.reset();
      jackYaw = L.jackStart.yaw; cowYaw = L.cowStart.yaw; transfer = 0; filmAt = was = 0;
      for (const actor of actors) actor.reset();
      for (const prop of props) prop.reset();
      update(0);
    },
  });

  function reset() {
    film.reset();
    clock.reset();
    clock.update(S.settle);
    farewell.reset();
    storyTap.reset();
    jackYaw = L.jackStart.yaw;
    cowYaw = L.cowStart.yaw;
    for (const actor of actors) actor.reset();
    for (const prop of props) prop.reset();
    update(0);
  }

  const targets = [{ ...jack, cinematic: () => (film.playing ? null : storyTap.cinematic()), onTap: storyTap.onTap }, mother, cow, ...props];
  reset();
  mergeRigidParts(THREE, scene);
  return Object.assign(template.complete({ tapTargets: targets.map(toTapTarget), update, reset, music: MUSIC.farm }), { watch: film });
}
