import { closeUpPlan, createCloseUps } from '../../core/close-ups.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createPainter } from '../../core/painter.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { addSkyDome } from '../../core/sky-dome.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { resetTravel } from '../../core/story-travel.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { between } from '../../core/story-watch.js';
import { createSunShadows } from '../../core/sun-shadows.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createCow, createPerson } from './characters.js';
import { createFarmSet } from './farm.js';
import { createBirdhouse, createWateringBed } from './farm-activities.js';
import { createFarmProps } from './farm-props.js';
import { createFarmFilm, FARM_FILM as F } from './farm-watch.js';
import { metadata } from './metadata.js';
import { createLead } from './outdoor-cast.js';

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
  if (Math.hypot(x - layout.well.x, z - layout.well.z) < .73) return 2.36;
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

// What happens when, in the film's own seconds (farm-watch.js). People change places at the
// dark cuts; within a shot everyone walks.
export const FARM_STEPS = Object.freeze({
  stroke: [F.cow + .6, F.milk + .2],
  pail: [F.milk + 1.6, F.milk + 6.6],
  point: [F.ask + 2, F.ask + 6.6],
  untie: [F.rope + .5, F.rope + 2.1],
  handoff: [F.rope + 3.3, F.rope + 5.6],
  pat: [F.pat + .6, F.pat + 6],
  walk: [F.walk + .6, F.walk + 6.6],
  wave: [F.wave + 1.2, F.end - 1],
  settle: F.end,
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
// Where Jack stands to reach the cow's nose, Mother by the pail and by the hitching post.
const AT_NOSE = { x: .1, z: .63, yaw: 1.1 }, AT_PAIL = { x: -1.6, z: .74, yaw: .5 }, AT_POST = { x: -.8, z: .32, yaw: .62 }, POST = { x: -.2, z: -.1 };
const LOOK_AT_MOTHER = Math.atan2(L.mother.x - L.jackStart.x, L.mother.z - L.jackStart.z);
const jackPath = createPathMover([point(L.jackStart), [.32, 0, 2.82], point(L.jack)]);
const cowPath = createPathMover([point(L.cowStart), [.56, 0, 1.85], point(L.cow)]);

// Close-ups of the small and the far things of the yard.
export const FARM_CLOSE_UPS = Object.freeze({
  'watering-can': closeUpPlan({ look: [4.2, .42, 3.32], angle: .25, distance: 3, height: 1.5, stay: 2.6 }),
  'apple-basket': closeUpPlan({ look: [3.59, .45, 1.89], angle: -.5, distance: 2.7, height: 1.75 }),
  birdhouse: closeUpPlan({ look: [2.05, 1.95, -2.99], angle: -.5, distance: 3.6, height: .9, stay: 2.8 }),
  'chicken-feeder': closeUpPlan({ look: [-1.7, .35, 3.4], angle: .1, distance: 3, height: 1.5, stay: 2.8 }),
  chickens: closeUpPlan({ look: [-2.6, .4, 3.1], angle: .25, distance: 3.2, height: 1.5 }),
  well: closeUpPlan({ look: [L.well.x, 1.1, L.well.z], angle: .7, distance: 3.9, height: 1.3 }),
  windmill: closeUpPlan({ look: [L.windmill.x, 1.5, L.windmill.z], angle: -.3, distance: 4.6, height: 1 }),
  garden: closeUpPlan({ look: [L.garden.x, .3, L.garden.z], angle: .85, distance: 3.3, height: 2 }),
});

/** The post where the cow is tied: a ring, a worn top, grass round its foot. */
function createHitchingPost(THREE, scene) {
  const post = addGroup(THREE, scene, 'Hitching post', POST.x, 0, POST.z, .4), paint = createPainter(THREE), box = new THREE.BoxGeometry(1, 1, 1);
  paint.add(new THREE.CylinderGeometry(.06, .075, .98, 7), 0x7b5744, { at: [0, .49, 0] }).add(new THREE.ConeGeometry(.075, .09, 7), 0x8f6a50, { at: [0, 1.01, 0] })
    .add(new THREE.TorusGeometry(.055, .012, 5, 12), 0x8d9899, { at: [0, .76, .09], turn: [0, 0, 0] }).add(box, 0x8d9899, { at: [0, .82, .07], scale: [.03, .03, .05] });
  for (let k = 0; k < 7; k++) paint.add(new THREE.ConeGeometry(.018, .2, 3, 1, true), 0x86ad4a, { at: [Math.sin(k * .9) * .1, .09, Math.cos(k * .9) * .1], turn: [.3, k * .9, 0] });
  paint.mesh('Post', post, { flatShading: true });
  return addGroup(THREE, post, 'Post ring', 0, .72, .1);
}

export function createFarmScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes[0], renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { sun } = setupSceneLighting(THREE, scene, {
    sky: 0xb6dff0, fog: [26, 118], fogColor: 0xdcebe6,
    hemisphere: [0xeaf4ff, 0xa3a877, 1.5],
    sun: { color: 0xffe0a8, intensity: 2.15, position: [7, 10, 6] },
  });
  addSkyDome(THREE, scene, { top: 0x6fb4e6, horizon: 0xe6f1e4, below: 0xdcebe6, radius: 92 });
  const sound = createStorySound(audio);
  const context = { THREE, scene, kit, sound };
  const { pail, cottage, tree } = createFarmSet(context, L);
  const jack = createPerson(context, 'jack', L.jack);
  const mother = createPerson(context, 'mother', L.mother);
  const cow = createCow(context, L.cow);
  const lead = createLead(THREE, scene, kit), ring = createHitchingPost(THREE, scene), holder = new THREE.Object3D(), grip = new THREE.Vector3();
  const actors = [jack, mother, cow];
  const closeUps = createCloseUps();
  const props = [
    pail, cottage, tree, ...createFarmProps(context, L),
    createWateringBed(context, L.watering), createBirdhouse(context, L.birdhouse),
  ];

  const S = FARM_STEPS;
  const clock = createStoryClock({ settle: S.settle, reducedMotion });
  const farewell = createActionClock(FAREWELL_END);
  const storyTap = createStoryTap({
    plan: FAREWELL_CINEMATIC,
    ready: () => clock.settled && !farewell.active && !closeUps.active && !jack.busy && !mother.busy,
    playing: () => farewell.active,
    start() { farewell.start(); closeUps.block(FAREWELL_END); sound('wave'); },
    react: jack.onTap,
  });
  let jackYaw, cowYaw, motherYaw, held = 0, transfer = 0, shot = 0;

  /** The story at `t` seconds; `cut` is true on the first frame of a shot (everyone may change place). */
  function poseStory(t, dt, cut) {
    const walking = smooth(span(t, S.walk)) * .6 + span(t, S.walk) * .4;
    const jackPlace = jackPath.progress(walking), cowPlace = cowPath.progress(walking);
    const stroking = between(t, ...S.stroke, .9), patting = between(t, ...S.pat, .9), byNose = (t >= F.cow && t < F.milk) || (t >= F.pat && t < F.walk);
    const pouring = between(t, ...S.pail, 1), handing = between(t, ...S.handoff, .9), untying = between(t, ...S.untie, .6), strolling = between(t, S.walk[0], S.walk[1], .7), farewellWave = between(t, ...S.wave, .8);
    held = smooth(span(t, [S.untie[0] + .7, S.untie[1]]));
    transfer = smooth(span(t, [S.handoff[0] + .7, S.handoff[1] - .6]));

    const jackHeading = t < F.cow ? -.7 : byNose ? AT_NOSE.yaw : t < F.poor ? -1.5 : t < S.point[0] + 1 ? -1.9
      : t < F.sad ? .25 : t < F.sad + 3.2 ? .5 : t < F.rope ? -.7 : t < F.pat ? LOOK_AT_MOTHER + .25 : t < S.walk[1] ? jackPlace.yaw : L.jack.yaw;
    const cowHeading = t < S.walk[0] - .3 ? L.cowStart.yaw : t < S.walk[1] ? cowPlace.yaw : L.cow.yaw;
    const motherSpot = t >= F.milk && t < F.ask ? AT_PAIL : t >= F.rope && t < F.walk ? AT_POST : L.mother;
    const motherHeading = t < F.milk ? motherSpot.yaw : t < F.poor ? AT_PAIL.yaw : t < F.ask ? .95 : t < S.point[0] ? .78 : t < F.sad ? .5 : t < F.rope ? .8
      : t < S.untie[1] ? 2.1 : t < F.walk ? .42 : L.mother.yaw;
    if (cut) { jackYaw = jackHeading; cowYaw = cowHeading; motherYaw = motherHeading; }
    jackYaw = turnToward(jackYaw, jackHeading, dt, 2.6);
    cowYaw = turnToward(cowYaw, cowHeading, dt, 1.6);
    motherYaw = turnToward(motherYaw, motherHeading, dt, 2.4);

    const place = byNose ? AT_NOSE : { x: jackPlace.position[0], z: jackPlace.position[2] };
    Object.assign(jack.travel, {
      weight: 1, x: place.x, z: place.z, yaw: jackYaw, walk: strolling, pat: Math.max(stroking, patting), offer: handing, lead: transfer * .78, wave: farewellWave,
      lookUp: .6 * between(t, .8, 4.2, 1.2), joy: between(t, 0, F.milk, 1) + farewellWave + patting, cheer: 0,
      gasp: .8 * between(t, F.poor + .6, F.poor + 3, .7) + .5 * between(t, S.point[0] + .6, F.sad, .7),
      sad: Math.max(.5 * between(t, F.poor + 3, F.ask + 1, 1), between(t, F.sad, F.rope - 1.6, .9), .5 * between(t, F.pat, F.walk, 1)),
      nod: between(t, F.rope - 2.4, F.rope - .4, .5), talk: between(t, F.bye, F.end - 2, .4), look: -.5 * between(t, 4.2, F.cow, .8) - .35 * between(t, F.milk, S.point[0] + .6, .8),
    });
    Object.assign(mother.travel, {
      weight: 1, x: motherSpot.x, z: motherSpot.z, yaw: motherYaw, lead: Math.max(0, held - transfer) * .6, offer: handing, reach: .62 * untying + .5 * pouring, crouch: .5 * pouring,
      joy: between(t, 0, F.milk, 1) + .6 * farewellWave, wave: Math.max(farewellWave, between(t, 2.2, 5.6, .8)),
      point: between(t, ...S.point, .9), talk: between(t, F.poor + .5, F.ask - .8, .4) + between(t, F.ask + .4, F.sad - .6, .4),
      sad: .8 * between(t, F.poor, F.rope, 1), think: between(t, F.poor + 2.6, F.ask - .2, .9), gasp: .55 * between(t, S.pail[0] + 2.4, S.pail[1], .8),
      akimbo: .7 * between(t, F.cow + .5, F.milk, .9),
    });
    Object.assign(cow.travel, {
      weight: 1, x: cowPlace.position[0], z: cowPlace.position[2], yaw: cowYaw, walk: strolling, pat: Math.max(stroking, patting),
      glad: .8 * stroking, sad: between(t, F.milk, F.rope, 1), look: .5 * between(t, F.milk + 1, F.poor + 5, 1.2), graze: .8 * between(t, 0, F.cow - .4, 1),
    });
  }

  // The story, played by the film (farm-watch.js); at rest it has all happened.
  let filmAt = 0, was = 0;
  function update(dt) {
    const before = was, t = film.playing ? (was = filmAt) : clock.update(dt);
    const passed = film.playing ? step => before < step && t >= step : clock.passed;
    if (film.playing || clock.active) {
      const now = film.shots.filter(({ at }) => at <= t).length;
      poseStory(t, dt, now !== shot);
      shot = now;
      if (passed(F.cow + 1.5)) sound('moo');
      if (passed(S.pail[0] + 1)) pail.onTap();
      if (passed(S.untie[0] + .7)) sound('rope');
      if (passed(S.pat[0] + 1)) sound('moo');
      if (passed(S.walk[0])) sound('steps');
      if (passed(S.wave[0])) sound('wave');
    } else {
      transfer = 1;
      const go = farewell.update(dt), waving = go < 0 ? 0 : hold(go, [1.1, 4.8], .78);
      resetTravel(jack.travel); resetTravel(mother.travel); resetTravel(cow.travel);
      Object.assign(jack.travel, { weight: 1, ...L.jack, lead: .78, wave: waving, joy: .6 });
      Object.assign(mother.travel, { weight: 1, ...L.mother, wave: go < 0 ? 0 : hold(go, [.85, 4.65], .78), joy: .6 });
      Object.assign(cow.travel, { weight: 1, ...L.cow });
    }
    closeUps.update(dt);
    for (const actor of actors) actor.update(dt);
    for (const prop of props) prop.update(dt);
    ring.getWorldPosition(holder.position).lerp(mother.hand.getWorldPosition(grip), held);
    lead.update(holder, jack.hand, cow.lead, transfer);
    shadows?.update(dt);
  }

  const rewind = () => {
    clock.reset(); farewell.reset(); storyTap.reset(); closeUps.reset(); shadows?.reset();
    filmAt = was = shot = held = transfer = 0;
    for (const actor of actors) actor.reset();
    for (const prop of props) prop.reset();
  };
  const film = createFarmFilm({
    at: seconds => { filmAt = seconds; },
    start() { rewind(); update(0); },
  });

  function reset() {
    film.reset();
    rewind();
    clock.update(S.settle);
    update(0);
  }

  const calm = target => ({ ...target, cinematic: () => (film.playing ? null : target.cinematic()) });
  const targets = [
    calm({ ...jack, cinematic: storyTap.cinematic, onTap: storyTap.onTap }), mother, cow,
    ...props.map(prop => (FARM_CLOSE_UPS[prop.id] ? calm({ ...prop, ...closeUps.target(FARM_CLOSE_UPS[prop.id], prop.onTap) }) : prop)),
  ];
  let shadows = null;
  reset();
  mergeColoredParts(THREE, scene);
  shadows = createSunShadows({ THREE, scene }, sun, { center: [.6, 1.2], half: 8.6, height: .6, intensity: .58 });
  return Object.assign(template.complete({ tapTargets: targets.map(toTapTarget), update, reset, music: MUSIC.farm }), { watch: film });
}
