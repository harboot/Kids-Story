import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createGroundMesh } from '../../core/terrain.js';
import { seededRandom } from '../../core/random.js';
import { metadata } from './metadata.js';
import { createMusicNotes, createPig } from './characters.js';
import { createClouds, createHills, createMountains, createSkyDome } from './farm.js';
import { createGrassTufts, createRocks } from './meadow.js';
import { createFireflies, createLongShadows, createSunDisc } from './forest.js';
import { createBrickHouse, createBrickPile, createBuilderProps, createNightWoods, createOwl, createSheep, createStars, createTorch } from './bricks.js';
import { createStorySound, music } from './audio.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'bricks');
// Night on the hill: moonlight, stars, and warm torches round the building site.
export const NIGHT = Object.freeze({ sky: 0x23345e, horizon: 0x4a5e94, top: 0x121c44, fog: 0x2e3e68, grass: 0x5a7a4e, dark: 0x46663e, path: 0x8a7a62, moon: [10, 12, -14] });

// Where things are in scene 4. The brick house's door faces +Z; Penny works at
// the low, unfinished front-left wall; her brothers laugh in front.
export const BRICKS_LAYOUT = Object.freeze({
  house: { x: -.4, z: -5.2, torches: [{ x: -1.9, z: 3.9 }, { x: 1.9, z: 3.9 }, { x: 5, z: 1.4 }, { x: -5.4, z: -1.6 }] },
  penny: { x: -2.9, z: -1.6, yaw: 2.6, scale: 1.15, pedestal: .52 }, // the same size as her brothers, up on a stack of bricks
  pip: { x: 1.3, z: 1.9, yaw: -.45, scale: 1.15 },
  pod: { x: 2.5, z: 2.5, yaw: -.8, scale: 1.15 },
  pile: { x: 3.4, z: -.9, yaw: -.3 },
  props: { barrow: { x: -4.6, z: .3, yaw: .7 }, tub: { x: -1.2, z: .3, yaw: .3 }, sand: { x: 4.4, z: 1.6 } },
  torches: [{ x: -4.8, z: 2.8 }, { x: 5.6, z: -.4 }],
  owl: { x: -7.2, z: -1.4, yaw: .8 },
  sheep: { x: 5, z: 3.4, yaw: -.7 },
});
const L = BRICKS_LAYOUT;
const onPath = (x, z) => z > L.house.z + 3 && Math.abs(x - L.house.x - Math.sin(z * .4) * .5) < .55;

/**
 * The 10-second cinematic follows the story text: down from the stars to the
 * torchlit building site, along the half-built walls and up the tall chimney,
 * then down to Penny at work while her brothers laugh.
 */
export const BRICKS_INTRO = Object.freeze({
  duration: 10,
  keys: Object.freeze([
    { t: 0, look: [0, 5, -5], angle: .2, distance: 11, height: 13 },
    { t: 2.6, look: [L.house.x, 2, L.house.z], angle: -.5, distance: 9, height: 3 },
    { t: 5.2, look: [L.house.x + 4, 5.5, L.house.z - 1.3], angle: .7, distance: 7, height: 3 },
    { t: 7.8, look: [0, 1.1, .8], angle: .1, distance: 4.4, height: 1.3 },
  ]),
});

/** The night colours of the hill (scene 4); scene 7 passes its own (a grey, windy day). */
export const NIGHT_LAND = Object.freeze({
  palette: NIGHT, name: 'Night', stars: true, moon: NIGHT.moon,
  hills: [0x46664e, 0x52705a, 0x405e48], mountains: [0x46527a, 0x525e88, 0x404c72], snow: 0xdce4f6,
  clouds: { count: 10, seed: 37, color: 0x8a9ac8, emissive: 0x2a3458 }, tufts: [0x587a4a, 0x4a6a3e, 0x6a8a52],
});

/**
 * Penny's hill (scene 4, shared with scene 7): ground with the path to the door and
 * trodden earth round the site, sky (stars and the moon at night), hills, mountains,
 * clouds, birch and poplar woods, grass tufts and rocks.
 */
export function buildBrickHill(ctx, land) {
  const { THREE, scene } = ctx, P = land.palette;
  const random = seededRandom(41);
  const grass = new THREE.Color(P.grass), dark = new THREE.Color(P.dark), dirt = new THREE.Color(P.path), site = new THREE.Color(land.site ?? 0x6a604e);
  scene.add(createGroundMesh(THREE, {
    size: [90, 90], segments: [100, 100], name: `${land.name} ground`,
    tint(x, z, color) {
      if (onPath(x, z)) return color.copy(dirt);
      if (Math.hypot((x - L.house.x) * .8, z - L.house.z) < 4.6) return color.copy(site).lerp(dark, .4); // trodden earth round the house
      return color.copy(grass).lerp(dark, .5 + .5 * Math.sin(x * .5) * Math.sin(z * .6));
    },
  }));
  createSkyDome(ctx, { horizon: P.horizon, sky: P.top, name: `${land.name} sky` });
  const stars = land.stars ? createStars(ctx, {}) : null;
  if (land.moon) createSunDisc(ctx, { direction: land.moon, size: 5, color: 0xfffbe8, halo: 0xb0c4f0 });
  createHills(ctx, { seed: 15, colors: land.hills });
  createMountains(ctx, { seed: 47, colors: land.mountains, snowColor: land.snow });
  const clouds = createClouds(ctx, land.clouds);
  const woods = createNightWoods(ctx, { count: 70 });
  const busy = [{ x: L.house.x, z: L.house.z, r: 5.6 }, { ...L.pile, r: 1.6 }, { ...L.props.barrow, r: 1 }, { ...L.props.tub, r: .9 }, { ...L.props.sand, r: 1 }, ...(land.keepClear ?? [])];
  const blocked = (x, z) => onPath(x, z) || busy.some(c => Math.hypot(x - c.x, z - c.z) < c.r);
  createGrassTufts(ctx, { count: 800, size: 40, seed: 61, keepOut: blocked, colors: land.tufts });
  const rocks = [];
  for (let i = 0; i < 60; i++) { const x = (random() - .5) * 34, z = (random() - .5) * 34; if (!blocked(x, z) && Math.hypot(x, z) > 3) rocks.push({ x, z, s: .12 + random() * .32 }); }
  createRocks(ctx, { spots: rocks, seed: 71 });
  return { stars, clouds, woods, blocked };
}

// Scene 4: Penny is still building her brick house late at night, while her brothers laugh.
export function createBricksScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: BRICKS_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: NIGHT.sky, fog: [30, 105], fogColor: NIGHT.fog,
    hemisphere: [0x9aaae0, 0x3a3a50, 1.6], // a bright moonlit night: everything stays easy to see
    sun: { color: 0xd0dcff, intensity: 1.5, position: NIGHT.moon },
  });
  const sound = createStorySound(audio);
  const sparkles = createSparkles(THREE, scene, { count: 48 });
  const ctx = { THREE, scene, kit, sound, sparkles, reducedMotion };
  const { stars, clouds, woods } = buildBrickHill(ctx, NIGHT_LAND);
  createBuilderProps(ctx, L.props);

  // Penny and her house, her brothers, the brick pile, torches and the night animals.
  const notes = createMusicNotes(THREE, scene);
  const house = createBrickHouse(ctx, L.house);
  const penny = createPig({ ...ctx, notes }, 'penny', { ...L.penny, build: true });
  const pip = createPig({ ...ctx, notes }, 'pip', { ...L.pip, laugh: true });
  const pod = createPig({ ...ctx, notes }, 'pod', { ...L.pod, laugh: true });
  const pile = createBrickPile(ctx, L.pile);
  const torches = L.torches.map(spot => createTorch(THREE, scene, spot));
  const owl = createOwl(ctx, L.owl);
  const sheep = createSheep(ctx, L.sheep);
  const fireflies = createFireflies(ctx, { count: 60, seed: 9, area: [[-12, 12], [-9, 9]] });
  createLongShadows(ctx, { sun: NIGHT.moon, opacity: .16, maxLength: 6, spots: [...woods.spots, { x: L.house.x, z: L.house.z, h: 3.6, w: 7 }] });
  const things = [penny, pip, pod, house, pile, owl, sheep];

  return template.complete({
    tapTargets: things.map(({ id, object, hit, onTap }) => ({ id, object, pickObject: object, hitArea: hit, onTap })),
    music,
    update(dt) {
      const calm = reducedMotion() ? .4 : 1;
      for (const thing of things) thing.update(dt);
      for (const torch of torches) torch.update(dt, 0, calm);
      notes.update(dt);
      stars.update(dt);
      clouds.update(dt);
      fireflies.update(dt);
      sparkles.update(dt);
    },
    reset() { notes.clear(); sparkles.clear(); for (const thing of things) thing.reset(); },
  });
}
