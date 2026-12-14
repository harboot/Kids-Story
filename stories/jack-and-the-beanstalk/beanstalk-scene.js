import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { pulse } from '../../core/tap-reactions.js';
import { createStorySound, music } from './audio.js';
import { createBeanstalk, STALK_HEIGHT } from './beanstalk.js';
import { createPerson } from './characters.js';
import { createBirdhouse, createWateringBed } from './farm-activities.js';
import { createFarmProps } from './farm-props.js';
import { FARM_LAYOUT, farmGround } from './farm-scene.js';
import { createFarmSet } from './farm.js';
import { createMagicYard } from './magic-yard.js';
import { metadata } from './metadata.js';
import { createCastShadows } from './outdoor-cast.js';

const patch = { x: 2.25, z: -1.8 };
const layout = { ...FARM_LAYOUT, birdhouse: { x: 3.05, z: -4.76 } };
const motherHome = { x: -.52, z: .45, yaw: 2.15 };
const jackHome = { x: .92, z: 2.23, yaw: 2.83 };

export const GROWTH_POSE = { position: [1.5, 8.9, 16.7], target: [0, 6.25, 0] };
export const GROWTH_STEPS = { toss: 2.54, dusk: 3.25, night: 5.6, sunrise: 8.25, crack: 7.0, grow: [7.45, 11.75], settle: 13.5 };
const S = GROWTH_STEPS;

export const GROWTH_INTRO = {
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [.25, 1.17, .66], angle: -.18, distance: 6.3, height: 2.4 },
    { t: 2.25, look: [.39, 1.01, .56], angle: .24, distance: 5.15, height: 1.62 },
    { t: 4.35, look: [.72, .88, -.5], angle: .32, distance: 5.82, height: 2.78 },
    { t: 7.25, look: [patch.x, .46, patch.z], angle: .39, distance: 6.5, height: 2.36 },
    { t: 9.65, look: [patch.x, 5.4, patch.z], angle: .42, distance: 8.0, height: 2.04 },
    { t: 11.7, look: [1.68, 8.3, -1.46], angle: .30, distance: 11.05, height: 2.48 },
  ],
};
export const BEANSTALK_LOOK = {
  duration: 6.4, fromPose: true, absolute: true,
  keys: [
    { t: 2.5, look: [patch.x, 8.2, patch.z], angle: -.28, distance: 10.4, height: 2.55 },
    { t: 4.1, look: [patch.x, 8.9, patch.z], angle: -.18, distance: 11.2, height: 2.38 },
  ],
};

export function growthGround(x, z) {
  if (Math.hypot(x - patch.x, z - patch.z) < 1) return STALK_HEIGHT;
  if (Math.hypot(x - layout.birdhouse.x, z - layout.birdhouse.z) < .4) return 2.21;
  return farmGround(x, z);
}

export function createBeanstalkScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes[2], ...GROWTH_POSE, renderScene: scene, intro: GROWTH_INTRO });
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
  const clouds = addGroup(THREE, scene, 'Clouds around the beanstalk', 0, 0, -2.6);
  const white = kit.matte(0xffeddb);
  for (const [x, y, z, size] of [[-.5, 12.15, -2, 1.3], [.8, 12.33, -2.1, 1.15], [2, 12.05, -1.2, 1.05], [3.25, 12.24, -.64, .94], [4.6, 12.2, -.8, .9], [5.5, 11.98, -.85, .78]]) {
    kit.mesh(kit.round, white, x, y, z, size, size * .39, size * .54, clouds);
  }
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
  let time = 0;

  function update(dt) {
    time += dt;
    const t = clock.update(dt);
    const dim = smooth(span(t, [S.dusk, S.night]));
    const light = smooth(span(t, [6.48, S.sunrise + 1]));
    scene.background.copy(sunset).lerp(night, dim).lerp(dawn, light);
    scene.fog.color.copy(scene.background);
    sun.intensity = 1.6 - 1.34 * dim + 1.48 * light;
    hemisphere.intensity = 1.58 - .92 * dim + 1.03 * light;
    const growing = clock.settled ? 1 : smooth(span(t, S.grow));
    const inspecting = accent.update(dt);
    beanstalk.pose(growing, time, inspecting < 0 ? 0 : pulse(inspecting / 2.3) ** 2);
    clouds.position.x = .26 * Math.sin(time * .18);
    clouds.visible = growing > .45;
    Object.assign(mother.travel, {
      weight: 1, toss: hold(t, [1.92, 2.55], .44), gaze: -1.6 * growing,
    });
    Object.assign(jack.travel, {
      weight: 1, gaze: .54 * hold(t, [2.29, 4.25], .43) - 2.15 * growing,
    });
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
    if (clock.active && clock.passed(S.toss)) sound('beanToss');
    if (clock.active && clock.passed(S.crack)) { glint(); sound('soilCrack'); }
    if (clock.active && clock.passed(S.grow[0])) sound('stalkRise');
    for (const prop of props) prop.update(dt);
    magic.update(dt, clock.settled);
    sparkles.update(dt);
  }

  function reset() {
    time = 0;
    clock.reset();
    accent.reset();
    look.reset();
    jack.reset();
    mother.reset();
    for (const prop of props) prop.reset();
    sparkles.clear();
    magic.reset();
    update(0);
  }

  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({
    tapTargets: [jack, mother, { ...beanstalk, onTap: look.onTap, cinematic: look.cinematic }, ...props, ...magic.props].map(toTapTarget),
    update, reset, music,
  });
}
