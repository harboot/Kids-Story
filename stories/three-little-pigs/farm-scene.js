import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, createHitBox } from '../../core/story-scene.js';
import { addGroup } from '../../core/geometry.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createGroundMesh } from '../../core/terrain.js';
import { batchStaticMeshes } from '../../core/static-batch.js';
import { seededRandom } from '../../core/random.js';
import { metadata } from './metadata.js';
import { createMusicNotes, createPig } from './characters.js';
import { createAppleTree, createChickens, createClothesline, createClouds, createCountryside, createFlowersAndButterflies, createMountains, createRoofBirds, createVegetablePatch, createWell, createWindmill, createWoodCottage } from './farm.js';
import { createStorySound, music } from './audio.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'farm');
const TAU = Math.PI * 2;
export const FARM = Object.freeze({ grass: 0x8fca6a, dark: 0x6fae55, path: 0xd8b98a, sky: 0x9ad8f5, horizon: 0xfff2d6, fog: 0xeaf6ff });

// Where things are in scene 1. The cottage door faces +Z; the dirt path winds
// from the yard gate (+Z) to the hills.
export const FARM_LAYOUT = Object.freeze({
  cottage: { x: -.4, z: -2.2 },
  mother: { x: -.4, z: -.1, yaw: .1 },
  pigs: [{ kind: 'pip', x: 1.6, z: 1.9, yaw: -.35 }, { kind: 'pod', x: .1, z: 2.7, yaw: .05 }, { kind: 'penny', x: -1.5, z: 2.1, yaw: .4 }],
  well: { x: 4.4, z: -.4, yaw: -.6 },
  clothesline: { x: -5, z: -1.2, yaw: .4, length: 2.8 },
  chickens: { x: 3.6, z: 3.4 },
  patch: { x: 3.4, z: -4.6, yaw: -.3 },
  trees: [{ id: 'apple-tree-1', x: 5.6, z: -6.2, seed: 1 }, { id: 'apple-tree-2', x: -5.6, z: 3, seed: 2 }, { id: 'apple-tree-3', x: -4.4, z: -6, seed: 3, size: .9 }],
  windmill: { x: -15, z: -19 },
  flowers: [{ x: 2.2, z: -1.6 }, { x: -2.8, z: 4.6 }, { x: 5.4, z: 1.8 }, { x: -6.4, z: -3.6 }, { x: 1.6, z: 6.2 }],
});
const L = FARM_LAYOUT;

/**
 * The 10-second opening cinematic follows the story text: from the sky above the
 * hills, down along the dirt path to the cottage, close to Mother Pig ("you are
 * big now"), then a slow turn round the three little pigs as they set off, waving.
 */
export const FARM_INTRO = Object.freeze({
  duration: 10,
  keys: Object.freeze([
    { t: 0, look: [0, 1, 7], angle: .2, distance: 6, height: 16 },
    { t: 2.5, look: [.6, .8, 4.5], angle: .15, distance: 5, height: 2.4 },
    { t: 5, look: [L.mother.x, 1.5, L.mother.z], angle: .3, distance: 3, height: .4 },
    { t: 7.6, look: [0, 1, 2.2], angle: -1, distance: 4.2, height: 1.2 },
  ]),
});

// Scene 1: Mother Pig sends the three little pigs off to build houses of their own.
export function createFarmScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: FARM_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte } = kit;
  setupSceneLighting(THREE, scene, {
    sky: FARM.sky, fog: [30, 110], fogColor: FARM.fog,
    hemisphere: [0xf2f8ff, 0x7fae5a, 1.7],
    sun: { color: 0xfff1d6, intensity: 2, position: [8, 14, 8] },
  });
  const sound = createStorySound(audio);
  const random = seededRandom(3);

  // Ground with a winding dirt path, a sky dome and soft hills all round.
  const grass = new THREE.Color(FARM.grass), dark = new THREE.Color(FARM.dark), dirt = new THREE.Color(FARM.path);
  scene.add(createGroundMesh(THREE, {
    size: [90, 90], segments: [60, 60], name: 'Farm ground',
    tint(x, z, color) {
      const onPath = Math.abs(x - Math.sin(z * .25) * 1.6) < .8 && z > .4;
      return onPath ? color.copy(dirt) : color.copy(grass).lerp(dark, .5 + .5 * Math.sin(x * .7) * Math.sin(z * .6));
    },
  }));
  const domeGeometry = new THREE.SphereGeometry(80, 24, 12);
  const low = new THREE.Color(FARM.horizon), high = new THREE.Color(FARM.sky), c = new THREE.Color(), colors = [];
  const dp = domeGeometry.attributes.position;
  for (let i = 0; i < dp.count; i++) { c.copy(low).lerp(high, Math.max(0, Math.min(1, dp.getY(i) / 30))); colors.push(c.r, c.g, c.b); }
  domeGeometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(domeGeometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.name = 'Morning sky';
  dome.renderOrder = -1;
  scene.add(dome);
  const scenery = addGroup(THREE, scene, 'Farm scenery');
  const hill = [0x7fbf5f, 0x6fae55, 0x8fca6a].map(matte);
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU + random() * .3, r = 26 + random() * 8, s = 5 + random() * 5;
    mesh(kit.facet, hill[i % 3], Math.sin(a) * r, 0, Math.cos(a) * r, s * 1.6, s * .6, s, scenery);
  }
  // A wooden fence round the yard, open where the path leaves.
  const post = matte(0xa77a4c), rail = matte(0xc29a68);
  const posts = 26, step = TAU / posts, fenceR = 8.5, span = 2 * fenceR * Math.sin(step / 2);
  const gate = a => Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < .3; // the gate toward the path (+Z)
  for (let i = 0; i < posts; i++) {
    const a = i * step, mid = a + step / 2;
    if (gate(a)) continue;
    mesh(kit.box, post, Math.sin(a) * fenceR, .45, Math.cos(a) * fenceR, .14, .9, .14, scenery);
    if (gate(a + step)) continue;
    // Rails run from this post to the next, along the circle (rotation.y = angle turns local X onto the tangent).
    const rx = Math.sin(mid) * fenceR * Math.cos(step / 2), rz = Math.cos(mid) * fenceR * Math.cos(step / 2);
    for (const y of [.62, .32]) mesh(kit.box, rail, rx, y, rz, span + .06, .08, .06, scenery).rotation.y = mid;
  }
  batchStaticMeshes(THREE, scenery);

  // Mother Pig's cottage: a whole wooden house (decoration, no fading walls), with little birds on the roof.
  const cottage = createWoodCottage({ THREE, scene, kit }, L.cottage);
  const cottageHit = cottage.hit;
  const sparkles = createSparkles(THREE, scene, { count: 48 });
  const smokeAt = new THREE.Vector3();
  let wiggle = 0;
  const cottageReaction = createTapReaction({ duration: 2.4, variations: 1, apply(t) { wiggle = pulse(t); }, rest() { wiggle = 0; } });
  const cottageTarget = {
    id: 'cottage', object: cottage.root, hit: cottageHit,
    onTap() {
      cottageReaction.trigger();
      sound('cottage');
      if (cottage.chimney) sparkles.emit(cottage.chimney.localToWorld(smokeAt.set(0, 1.1, 0)), { amount: 10, spread: .3, speed: .8, size: .14, life: 1.8, tint: 0xf4f4f4 });
    },
  };

  // The family, the farm and the countryside.
  const ctx = { THREE, scene, kit, sound, sparkles, reducedMotion };
  const notes = createMusicNotes(THREE, scene);
  const mother = createPig({ ...ctx, notes }, 'mother', L.mother);
  const pigs = L.pigs.map(({ kind, ...spot }) => createPig({ ...ctx, notes }, kind, spot));
  const trees = L.trees.map(tree => createAppleTree(ctx, tree));
  const well = createWell(ctx, L.well);
  const clothesline = createClothesline(ctx, L.clothesline);
  const chickens = createChickens(ctx, L.chickens);
  const windmill = createWindmill(ctx, L.windmill);
  createVegetablePatch(ctx, L.patch);
  createCountryside(ctx, { count: 60, keepOut: [{ x: L.windmill.x, z: L.windmill.z, r: 4 }, { x: 0, z: 14, r: 3 }] });
  createMountains(ctx);
  const birds = createRoofBirds(ctx, cottage.ridge);
  const flowers = createFlowersAndButterflies(ctx, { patches: L.flowers });
  const clouds = createClouds(ctx, { count: 16 });
  const things = [mother, ...pigs, birds, chickens, ...trees, well, clothesline, windmill];

  return template.complete({
    tapTargets: [...things, cottageTarget].map(({ id, object, hit, onTap }) => ({ id, object, pickObject: object, hitArea: hit, onTap })),
    music,
    update(dt) {
      cottageReaction.update(dt);
      cottage.root.scale.set(1 + wiggle * .02, 1 - wiggle * .015, 1 + wiggle * .02);
      for (const thing of things) thing.update(dt);
      notes.update(dt);
      flowers.update(dt);
      clouds.update(dt);
      sparkles.update(dt);
    },
    reset() { cottageReaction.reset(); sparkles.clear(); notes.clear(); for (const thing of things) thing.reset(); },
  });
}
