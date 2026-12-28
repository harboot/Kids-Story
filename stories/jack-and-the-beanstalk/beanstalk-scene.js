import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { pulse } from '../../core/tap-reactions.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createGrowthFilm, GROWTH_FILM, growthStoryAt } from './beanstalk-watch.js';
import { BEAN_PATCH, createBeanstalk, createStalkCloudBank, STALK_HEIGHT } from './beanstalk.js';
import { createPerson } from './characters.js';
import { createBirdhouse, createWateringBed } from './farm-activities.js';
import { createFarmProps } from './farm-props.js';
import { FARM_LAYOUT, farmGround } from './farm-scene.js';
import { createFarmSet } from './farm.js';
import { createMagicYard } from './magic-yard.js';
import { metadata } from './metadata.js';
import { createCastShadows } from './outdoor-cast.js';

const patch = BEAN_PATCH;
export const BEAN_FARM_LAYOUT = { ...FARM_LAYOUT, birdhouse: { x: 3.05, z: -4.76 } };
const layout = BEAN_FARM_LAYOUT;
const motherHome = { x: -.52, z: .45, yaw: 2.15 };
const jackHome = { x: .92, z: 2.23, yaw: 2.83 };

export const GROWTH_POSE = { position: [1.35, 4.05, 11.4], target: [.15, 1.85, -.45] };
export const GROWTH_STEPS = { toss: 2.54, dusk: 3.25, night: 5.6, sunrise: 8.25, crack: 7.0, grow: [7.45, 11.75], settle: 13.5 };
const S = GROWTH_STEPS;

export const BEANSTALK_LOOK = {
  duration: 6.4, fromPose: true, absolute: true,
  keys: [
    { t: 2.5, look: [patch.x, 8.2, patch.z], angle: -.28, distance: 10.4, height: -1.65 },
    { t: 4.1, look: [patch.x, 8.9, patch.z], angle: -.18, distance: 11.2, height: -1.8 },
  ],
};

export function growthGround(x, z) {
  if (Math.hypot(x - patch.x, z - patch.z) < 1) return STALK_HEIGHT;
  if (Math.hypot(x - layout.birdhouse.x, z - layout.birdhouse.z) < .4) return 2.21;
  return farmGround(x, z);
}

export function createBeanstalkScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes[2], ...GROWTH_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const sunset = new THREE.Color(0xe6a5a1), night = new THREE.Color(0x263553), dawn = new THREE.Color(0xe9bf9a);
  const { hemisphere, sun } = setupSceneLighting(THREE, scene, {
    sky: 0xe6a5a1, fog: [23, 58], fogColor: 0xe6a5a1,
    hemisphere: [0xffdfca, 0x947749, 1.58],
    sun: { color: 0xffbf89, intensity: 1.6, position: [-6, 5, 7] },
  });
  const sound = createStorySound(audio);
  const context = { THREE, scene, kit, sound };
  const farm = createFarmSet(context, layout, { interactiveWindow: true });
  const magic = createMagicYard(THREE, scene, kit, sound);
  const props = [farm.cottage, farm.window, farm.pail, farm.tree, ...createFarmProps(context, layout),
    createWateringBed(context, layout.watering), createBirdhouse(context, layout.birdhouse)];
  const jack = createPerson(context, 'jack', jackHome);
  const mother = createPerson(context, 'mother', motherHome);
  const shadows = createCastShadows(THREE, scene, [[jack, .48, .38], [mother, .41, .33]]);
  const beanstalk = createBeanstalk(THREE, scene, kit, patch.x, patch.z);
  const clouds = createStalkCloudBank(THREE, scene, kit);
  const seeds = Array.from({ length: 3 }, (_, i) => {
    const seed = addGroup(THREE, scene, `Thrown bean ${i + 1}`);
    kit.mesh(kit.round, kit.matte(0xa7cb58), 0, 0, 0, .082, .122, .073, seed);
    return seed;
  });
  const sparkles = createSparkles(THREE, scene, { count: 30, name: 'Sprout glints' });
  const base = new THREE.Vector3(patch.x, .22, patch.z);
  const palm = new THREE.Vector3(), destination = new THREE.Vector3();
  const clock = createStoryClock({ settle: S.settle, reducedMotion });
  const accent = createActionClock(2.3);
  const glint = () => sparkles.emit(base, { amount: 11, spread: .48, speed: .65, size: .06, tint: 0xe6ed9f });
  const react = () => { accent.start(); glint(); sound('stalkRise'); };
  const look = createStoryTap({ plan: BEANSTALK_LOOK, ready: () => clock.settled && !accent.active,
    playing: () => accent.active, react, start: react });
  // The story, played by the film (beanstalk-watch.js); at rest the stalk has grown.
  let time = 0, filmAt = 0, storyAt = 0, was = 0;

  function update(dt) {
    time += dt;
    was = storyAt;
    if (film.playing) storyAt = growthStoryAt(filmAt);
    const t = film.playing ? storyAt : clock.update(dt);
    const before = was, passed = film.playing ? step => before < step && t >= step : clock.passed;
    const settled = !film.playing && clock.settled;
    const dim = smooth(span(t, [S.dusk, S.night]));
    const light = smooth(span(t, [6.48, S.sunrise + 1]));
    scene.background.copy(sunset).lerp(night, dim).lerp(dawn, light);
    scene.fog.color.copy(scene.background);
    sun.intensity = 1.6 - 1.34 * dim + 1.48 * light;
    hemisphere.intensity = 1.58 - .92 * dim + 1.03 * light;
    const growing = settled ? 1 : smooth(span(t, S.grow));
    const inspecting = accent.update(dt);
    beanstalk.pose(growing, time, inspecting < 0 ? 0 : pulse(inspecting / 2.3) ** 2);
    clouds.position.x = patch.x + .26 * Math.sin(time * .18);
    clouds.visible = growing > .45;
    Object.assign(mother.travel, {
      weight: 1, toss: hold(t, [1.92, 2.55], .44), gaze: -1.6 * growing,
    });
    Object.assign(jack.travel, {
      weight: 1, gaze: .54 * hold(t, [2.29, 4.25], .43) - 2.15 * growing,
    });
    if (film.playing) walkAbout(filmAt);
    else Object.assign(jack.travel, { x: jackHome.x, z: jackHome.z, yaw: jackHome.yaw, walk: 0 });
    mother.update(dt);
    jack.update(dt);
    shadows();
    mother.palm.getWorldPosition(palm);
    seeds.forEach((seed, i) => {
      const release = S.toss + i * .095;
      const air = smooth(span(t, [release, release + 1]));
      seed.visible = clock.active && t > 1.72 && t < release + 1;
      destination.set(base.x + (i - 1) * .22, .1, base.z + (i % 2) * .12);
      seed.position.copy(palm).addScalar((i - 1) * .065).lerp(destination, air);
      seed.position.y += .78 * Math.sin(Math.PI * air) + .09;
      seed.rotation.z = air * 4 + i * .8;
    });
    if (clock.active && passed(S.toss)) sound('beanToss');
    if (clock.active && passed(S.crack)) { glint(); sound('soilCrack'); }
    if (clock.active && passed(S.grow[0])) sound('stalkRise');
    for (const prop of props) prop.update(dt);
    magic.update(dt, settled);
    sparkles.update(dt);
  }

  // In the film Jack comes in from the gate, and in the morning runs to the stalk.
  const gate = FARM_LAYOUT.jack, near = { x: 1.55, z: -.5 };
  function walkAbout(at) {
    const home = smooth(span(at, [.5, 8])), out = smooth(span(at, [GROWTH_FILM.morning, GROWTH_FILM.morning + 7]));
    const from = out > 0 ? jackHome : gate, to = out > 0 ? near : jackHome, u = out > 0 ? out : home;
    const heading = Math.atan2(to.x - from.x, to.z - from.z);
    const face = out > 0 ? smooth(span(at, [GROWTH_FILM.morning - .5, GROWTH_FILM.morning + .8])) : 1 - smooth(span(at, [7, 9]));
    Object.assign(jack.travel, {
      x: from.x + (to.x - from.x) * u, z: from.z + (to.z - from.z) * u,
      yaw: jackHome.yaw + Math.atan2(Math.sin(heading - jackHome.yaw), Math.cos(heading - jackHome.yaw)) * face,
      walk: hold(at, [.5, 7.2], .8) + hold(at, [GROWTH_FILM.morning, GROWTH_FILM.morning + 6.2], .8),
    });
  }

  function rewind() {
    time = 0; filmAt = storyAt = was = 0;
    clock.reset();
    accent.reset();
    look.reset();
    jack.reset();
    mother.reset();
    for (const prop of props) prop.reset();
    sparkles.clear();
    magic.reset();
  }

  const film = createGrowthFilm({
    at: seconds => { filmAt = seconds; },
    start() { rewind(); update(0); },
  });

  function reset() {
    film.reset();
    rewind();
    clock.update(S.settle);
    update(0);
  }

  reset();
  mergeRigidParts(THREE, scene);
  return Object.assign(template.complete({
    tapTargets: [jack, mother, { ...beanstalk, onTap: look.onTap, cinematic: () => (film.playing ? null : look.cinematic()) }, ...props, ...magic.props].map(toTapTarget),
    update, reset, music: MUSIC.beanstalk,
  }), { watch: film });
}
