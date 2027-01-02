import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createGroundMesh } from '../../core/terrain.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createHideouts, ring } from '../../core/puzzle-hide.js';
import { createMusicNotes, createPig } from './characters.js';
import { createAppleTree, createChickens, createClothesline, createClouds, createCountryside, createFlowersAndButterflies, createHills, createMountains, createRoofBirds, createSkyDome, createWell, createWindmill, createWoodCottage } from './farm.js';
import { createCow, createDucks, createGrassTufts, createHayBales, createHayCart, createPuddles, createRabbits, createRocks, createStrawBits, createStream } from './meadow.js';
import { createOakTree } from './forest.js';
import { createBrickPile } from './bricks.js';
import { FARM } from './farm-scene.js';
import { MEADOW } from './straw-scene.js';

// What the characters hide behind, all from scenes 1 to 4: [x, z], the turn and the size.
export const HIDEOUTS = Object.freeze({
  oak: { at: ring(-93.5, 5.5), yaw: .6, size: .8 }, // Wolfie
  hayBale: { at: ring(-35.5, 5.3), yaw: .25 + Math.PI / 5, size: 1.15 }, // Pip
  strawBale: { at: ring(-66, 7.4), yaw: -.3, size: 1.1 }, // the straw house
  hayCart: { at: ring(24.5, 5.3), yaw: -.12 - Math.PI / 6, size: .72 }, // Pod
  brickPile: { at: ring(94, 4.6), yaw: -92 * Math.PI / 180, size: 1.35 }, // Penny
  appleTree: { at: ring(66, 7), yaw: 0, size: .75 }, // the brick house
});

// The place of the puzzle: the meadow of scene 2 with Mother Pig's farm of scene 1 in the
// distance. The camera stands in the middle and the places lie round it, so the grass is flat.
export const puzzleGround = () => 0;
const PUDDLE = { x: 11, z: -2.6, r: .5 };

const streamZ = x => -14 + Math.sin(x * .14) * 2;
const COTTAGE = { x: -10.2, z: -9.6, yaw: .55 };
// No trees round the places, in the stream or on the farm.
const TREES_OUT = [{ x: 0, z: 0, r: 16 }, { x: COTTAGE.x, z: COTTAGE.z + 1, r: 5 }, { x: -15, z: -22, r: 4 },
  ...Array.from({ length: 19 }, (_, k) => ({ x: -27 + k * 3, z: streamZ(-27 + k * 3), r: 2.4 }))];

export function createPuzzleMeadow({ THREE, scene, sound = () => {}, reducedMotion = () => false }, { places }) {
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: FARM.sky, fog: [30, 110], fogColor: FARM.fog,
    hemisphere: [0xf8f6ea, 0x9aae5a, 1.7],
    sun: { color: 0xfff0cc, intensity: 2.1, position: [-6, 14, 9] },
  });
  const sparkles = createSparkles(THREE, scene, { count: 120 });
  const ctx = { THREE, scene, kit, sound, sparkles, reducedMotion }, height = puzzleGround;

  // The ground in the colors of scene 2, the muddy bank only along the stream.
  const grass = new THREE.Color(MEADOW.grass), dark = new THREE.Color(MEADOW.dark), mud = new THREE.Color(MEADOW.mud);
  scene.add(createGroundMesh(THREE, {
    size: [90, 90], segments: [180, 180], name: 'Puzzle meadow ground', height,
    tint(x, z, color) {
      if (Math.abs(z - streamZ(x)) < 1.9) return color.copy(mud).lerp(dark, .4);
      return color.copy(grass).lerp(dark, .5 + .5 * Math.sin(x * .6) * Math.sin(z * .7));
    },
  }));
  createSkyDome(ctx, { horizon: FARM.horizon, sky: FARM.sky, name: 'Puzzle sky' }).scale.setScalar(.95);
  createHills(ctx, { seed: 8, colors: [0x9fc25f, 0x8fb455, 0xb4cc6a] });
  createMountains(ctx, { seed: 37 });
  createCountryside(ctx, { count: 60, seed: 9, keepOut: TREES_OUT });
  createHayBales(ctx, { spots: [{ x: 12.6, z: -7, yaw: .3 }, { x: 13.8, z: -7.8, yaw: -.4 }, { x: -4.6, z: -17.5, yaw: 1 }] });
  createPuddles(ctx, { spots: [{ ...PUDDLE, yaw: .2 }] });
  const stream = createStream(ctx, { path: streamZ, bridgeX: 9 });

  const free = (x, z, room) => places.every(place => Math.hypot(x - place.x, z - place.z) > place.r + room) && Math.hypot(x - PUDDLE.x, z - PUDDLE.z) > 1.3
    && Math.abs(z - streamZ(x)) > 1.3 && Math.hypot(x - COTTAGE.x, z - COTTAGE.z) > 2.6;
  createGrassTufts(ctx, { count: 900, size: 34, keepOut: (x, z) => !free(x, z, .5) });
  createRocks(ctx, { spots: [[-4.9, 2.1, .2], [-4.6, 2.5, .13], [4.7, 2.2, .24], [5.1, 1.8, .14], [-1, 5.8, .18], [6.6, -3.2, .3], [-5.6, -4.6, .28], [7.2, -11.6, .34], [-4, -11.8, .3], [3.9, 6, .16]].map(([x, z, s]) => ({ x, z, s })) });
  // The patches in front come first: the butterflies fly low over those.
  const flowers = createFlowersAndButterflies(ctx, { butterflies: 4, patches: [{ x: -4.9, z: 1.9 }, { x: 4.8, z: 2 }, { x: -1.2, z: 4.8 }, { x: .9, z: 6.4 }, { x: 6.4, z: -1.9 }, { x: -6, z: -3.6 }, { x: -8, z: -6.6 }] });
  const clouds = createClouds(ctx, { count: 16, seed: 29 });
  scene.getObjectByName('Clouds').position.y = -3; // in the picture of this low camera
  const shadows = Object.fromEntries(places.filter(place => place.id).map(({ id, x, z, r }) => [id, createSoftShadow(THREE, scene, { radius: r * 1.25, opacity: .34, x, y: height(x, z) + .025, z, name: 'Puzzle shadow' })]));

  // The hiding places: still copies of things from the story, few draw calls.
  const covers = createHideouts(THREE, scene, { table: HIDEOUTS, height, make: {
    hayBale: parent => createHayBales({ ...ctx, scene: parent }, { spots: [{ x: 0, z: 0 }] }),
    strawBale: parent => createHayBales({ ...ctx, scene: parent }, { spots: [{ x: 0, z: 0 }] }),
    brickPile: parent => createBrickPile({ ...ctx, scene: parent }, { x: 0, z: 0 }),
    oak: parent => createOakTree({ ...ctx, scene: parent }, { id: 'puzzle-oak', x: 0, z: 0, seed: 3 }),
    hayCart: parent => createHayCart({ ...ctx, scene: parent }, { x: 0, z: 0 }),
    appleTree: parent => createAppleTree({ ...ctx, scene: parent }, { id: 'puzzle-tree-3', x: 0, z: 0, seed: 2 }),
  } });

  // The farm with Mother Pig at her cottage, and the animals of scenes 1 and 2.
  const cottage = createWoodCottage(ctx, COTTAGE);
  const life = [
    createPig(ctx, 'mother', { x: COTTAGE.x + 2.4, z: COTTAGE.z + 2.6, yaw: .5 }),
    createRoofBirds(ctx, cottage.ridge),
    createWindmill(ctx, { x: -15, z: -22 }),
    createClothesline(ctx, { x: -6.6, z: -10.6, yaw: .3, length: 2.8 }),
    createWell(ctx, { x: 9.2, z: -9.2, yaw: -.8 }),
    createAppleTree(ctx, { id: 'puzzle-tree-1', x: -12, z: -5.4, seed: 1 }),
    createAppleTree(ctx, { id: 'puzzle-tree-2', x: 12.8, z: -4.6, seed: 4 }),
    createCow(ctx, { x: 7.4, z: -11.4, yaw: -.7 }),
    createChickens(ctx, { x: -11.8, z: -1.4 }),
    createDucks(ctx, { x: PUDDLE.x, z: PUDDLE.z, radius: PUDDLE.r }),
    createRabbits(ctx, { x: -4, z: -12.4, yaw: .2 }),
  ];
  // Fewer draw calls, for the ones that move only by their groups (not the cow, the well and the trees).
  for (const one of life) if (['mother-pig', 'birds', 'chickens', 'ducks', 'rabbits'].includes(one.id)) mergeRigidParts(THREE, one.object);
  const straw = createStrawBits(THREE, scene, { count: 90, size: .18 }), notes = createMusicNotes(THREE, scene, { count: 14 });
  const point = new THREE.Vector3();
  let time = 0, party = 0, wait = 0;
  return {
    kit, sparkles, straw, notes, life, covers, shadows,
    update(dt) {
      time += dt;
      for (const one of life) one.update(dt, time);
      stream.update(dt); flowers.update(dt); clouds.update(dt);
      if (party > 0) { // straw and music in the air everywhere
        party -= dt; wait -= dt;
        if (wait <= 0) {
          wait = .16;
          const [x, z] = ring(Math.random() * 180 - 90, 4 + Math.random() * 3);
          point.set(x, 1.2, z);
          straw.emit(point, reducedMotion() ? 2 : 6, .5, 1.8);
          notes.emit(point);
          sparkles.emit(point, { amount: reducedMotion() ? 1 : 3, spread: 1, size: .11, speed: .9, tint: 0xfff0a8 });
        }
      }
      straw.update(dt); notes.update(dt); sparkles.update(dt);
    },
    /** Everybody in the background joins in. */
    celebrate() { party = 2.6; wait = 0; for (const one of life) one.onTap(); },
    reset() { party = 0; straw.clear(); notes.clear(); sparkles.clear(); for (const one of life) one.reset(); },
  };
}
