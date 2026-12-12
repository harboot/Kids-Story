import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createGroundMesh } from '../../core/terrain.js';
import { metadata } from './metadata.js';
import { createMusicNotes, createPig } from './characters.js';
import { createAppleTree, createClouds, createCountryside, createFlowersAndButterflies, createHills, createMountains, createSkyDome } from './farm.js';
import { createCow, createFarmer, createHayBales, createHayCart, createSparrows, createStrawBits, createStrawHouse, createWheatField } from './meadow.js';
import { FARM } from './farm-scene.js';
import { createStorySound, music } from './audio.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'straw');
export const MEADOW = Object.freeze({ grass: 0xc4d36a, dark: 0xa9c25e, road: 0xd8b98a });

// Where things are in scene 2. The straw house's round door faces +Z; the
// country road runs left to right in front of it (z about 4.6).
export const STRAW_LAYOUT = Object.freeze({
  house: { x: -1, z: -2.2, radius: 1.5, height: 1.6, roofHeight: 1.9 },
  pip: { x: 1.2, z: .5, yaw: -.25, scale: 1.4 },
  farmer: { x: 3.7, z: -1.2, yaw: -.9 },
  cart: { x: 5.6, z: -3, yaw: .4 },
  cow: { x: -4.6, z: 2, yaw: .9 },
  sparrows: { x: 2.4, z: 2.9 },
  wheat: { x: -6, z: -4.4, width: 5, depth: 3.4, yaw: .3 },
  bales: [{ x: 6.4, z: 1.4, yaw: .3 }, { x: 7.4, z: .2, yaw: -.4 }, { x: -3.8, z: -5.8, yaw: 1 }, { x: 3.2, z: -6.4, yaw: .2 }],
  trees: [{ id: 'apple-tree-1', x: 7, z: -6.4, seed: 4 }],
  flowers: [{ x: 1.8, z: -3.4 }, { x: -2.8, z: 6.6 }, { x: 5.4, z: 6.4 }, { x: -7.2, z: 1.2 }],
});
const L = STRAW_LAYOUT;
const ROAD_CLEAR = Array.from({ length: 21 }, (_, k) => ({ x: -30 + k * 3, z: 4.6 + Math.sin((-30 + k * 3) * .2) * .6, r: 2 })); // no trees on the road

/**
 * The 10-second cinematic follows the story text: down the country road to the
 * farmer and his cart of straw, round the new straw house as it stands finished,
 * then a pull back to Pip dancing and playing his flute in front of it.
 */
export const STRAW_INTRO = Object.freeze({
  duration: 10,
  keys: Object.freeze([
    { t: 0, look: [6, 1, 5], angle: 1.3, distance: 7, height: 9 },
    { t: 2.6, look: [L.farmer.x, 1.2, L.farmer.z], angle: .9, distance: 3.6, height: 1.2 },
    { t: 5.2, look: [L.house.x, 1.8, L.house.z], angle: -.2, distance: 4.6, height: 2.6 },
    { t: 7.8, look: [L.pip.x, 1.2, L.pip.z], angle: .2, distance: 3.4, height: .9 },
  ]),
});

// Scene 2: Pip gets straw from a farmer, builds his straw house and plays his flute.
export function createStrawScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: STRAW_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: FARM.sky, fog: [30, 110], fogColor: FARM.fog,
    hemisphere: [0xf8f6ea, 0x9aae5a, 1.7],
    sun: { color: 0xfff0cc, intensity: 2.1, position: [-6, 14, 9] },
  });
  const sound = createStorySound(audio);

  // A yellow-green meadow with the country road in front, the sky, hills and mountains.
  const grass = new THREE.Color(MEADOW.grass), dark = new THREE.Color(MEADOW.dark), dirt = new THREE.Color(MEADOW.road);
  scene.add(createGroundMesh(THREE, {
    size: [90, 90], segments: [60, 60], name: 'Meadow ground',
    tint(x, z, color) {
      const onRoad = Math.abs(z - 4.6 - Math.sin(x * .2) * .6) < .9;
      return onRoad ? color.copy(dirt) : color.copy(grass).lerp(dark, .5 + .5 * Math.sin(x * .6) * Math.sin(z * .7));
    },
  }));
  const sparkles = createSparkles(THREE, scene, { count: 32 });
  const ctx = { THREE, scene, kit, sound, sparkles, reducedMotion };
  createSkyDome(ctx, { horizon: FARM.horizon, sky: FARM.sky, name: 'Meadow sky' });
  createHills(ctx, { seed: 8, colors: [0x9fc25f, 0x8fb455, 0xb4cc6a] });
  createMountains(ctx, { seed: 37 });
  createCountryside(ctx, { count: 50, seed: 9, keepOut: ROAD_CLEAR });
  createHayBales(ctx, { spots: L.bales });

  // Pip and his straw house, the farmer with his cart, the cow and the sparrows.
  const straw = createStrawBits(THREE, scene);
  const notes = createMusicNotes(THREE, scene);
  const house = createStrawHouse({ ...ctx, straw }, L.house);
  const pip = createPig({ ...ctx, notes }, 'pip', { ...L.pip, dance: true });
  const farmer = createFarmer(ctx, L.farmer);
  const cart = createHayCart({ ...ctx, straw }, L.cart);
  const cow = createCow(ctx, L.cow);
  const sparrows = createSparrows(ctx, { ...L.sparrows, roof: house.top });
  const wheat = createWheatField(ctx, L.wheat);
  const trees = L.trees.map(tree => createAppleTree(ctx, tree));
  const flowers = createFlowersAndButterflies(ctx, { patches: L.flowers, butterflies: 4 });
  const clouds = createClouds(ctx, { count: 16, seed: 29 });
  const things = [pip, house, farmer, cart, cow, sparrows, wheat, ...trees];

  return template.complete({
    tapTargets: things.map(({ id, object, hit, onTap }) => ({ id, object, pickObject: object, hitArea: hit, onTap })),
    music,
    update(dt) {
      for (const thing of things) thing.update(dt);
      straw.update(dt);
      notes.update(dt);
      flowers.update(dt);
      clouds.update(dt);
      sparkles.update(dt);
    },
    reset() { straw.clear(); notes.clear(); sparkles.clear(); for (const thing of things) thing.reset(); },
  });
}
