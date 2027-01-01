import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/math.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { levelPlaces } from '../../core/puzzle-floor.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { addBarrel, addBerryBush, addHayBale } from './farm.js';
import { createCottage } from './farm-cottage.js';
import { createCountryside } from './farm-land.js';
import { addFarmLife } from './farm-life.js';
import { createFarmProps } from './farm-props.js';
import { createGrowthSky } from './growth-sky.js';

// What the cast hides behind, all of it from Jack's farm: [x, z], the turn and the size.
export const HIDEOUTS = Object.freeze({
  jackBush: { at: [-4.75, 1.3], yaw: .1, size: 1.25 },
  henBale: { at: [-2.15, .95], yaw: .2, size: 1.45 },
  motherBarrels: { at: [1.35, 1.05], yaw: 0, size: 1.1 },
  traderBales: { at: [3.8, 1.05], yaw: -.1, size: 1.15 },
  harpBush: { at: [3.6, -2.9], yaw: 0, size: 1.1 },
  cowBale: { at: [-2.75, -2.6], yaw: -.25, size: 1.3 },
});
const make = {
  jackBush: (THREE, kit, parent) => addBerryBush(THREE, kit, parent, 0, 0),
  henBale: (THREE, kit, parent) => addHayBale(THREE, kit, parent, 0, .21, 0),
  motherBarrels(THREE, kit, parent) { addBarrel(THREE, kit, parent, -.26, 0); addBarrel(THREE, kit, parent, .26, .06); },
  traderBales(THREE, kit, parent) { addHayBale(THREE, kit, parent, 0, .21, 0); addHayBale(THREE, kit, parent, .06, .62, 0, .1); addHayBale(THREE, kit, parent, .74, .21, .04, -.2); },
  harpBush: (THREE, kit, parent) => addBerryBush(THREE, kit, parent, 0, 0),
  cowBale: (THREE, kit, parent) => addHayBale(THREE, kit, parent, 0, .21, 0),
};

// The place of the puzzle: a knoll in the meadow before Jack's cottage, on a clear morning.
// It rises in one gentle slope, so what stands behind is higher than the people in front.
const TOP = 1.6;
const slope = (x, z) => TOP * smooth((1.3 - z) / 3.9) * (1 - smooth((Math.hypot(x, z) - 17) / 8));
export const createPuzzleGround = places => levelPlaces(slope, places);
const YARD = Object.freeze({
  cottage: { x: -9.2, z: -9.8, width: 4.2, depth: 3.25 }, well: { x: 8.3, z: -5.6 }, windmill: { x: 9.6, z: -12.6 }, laundry: { x: -5.1, z: -9.6 },
  basket: { x: -6.6, z: -6.9 }, chickens: { x: -7.2, z: -2.6 }, garden: { x: 7.6, z: -9 },
});
const PATH = z => -9.1 + 1.9 * Math.sin((z + 8) * .2); // from the door to the meadow's edge

export function createPuzzleFarm({ THREE, scene, sound = () => {}, reducedMotion = () => false }, { height, places }) {
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const lights = setupSceneLighting(THREE, scene, {
    sky: 0xffe6c6, fog: [26, 118], fogColor: 0xf4e2c6, hemisphere: [0xf4f0ea, 0xa59c70, 1.5],
    sun: { color: 0xffdca4, intensity: 2.1, position: [-6, 13, 9] },
  });
  createGrowthSky(THREE, scene, lights)(1, 1);
  const sparkles = createSparkles(THREE, scene, { count: 120 });
  const near = [...Object.values(YARD), ...Object.values(HIDEOUTS).map(({ at: [x, z] }) => ({ x, z }))];
  const { land, ground, clouds } = createCountryside(THREE, scene, {
    name: 'Puzzle meadow ground', road: () => -40,
    dirt(x, z, grain) {
      if (z < -8.4 || z > 2) return [0, 0];
      return [Math.max(0, 1.2 - Math.abs(x - PATH(z)) * 1.6 + .5 * (grain - .5)) * smooth((2 - z) / 3), 0];
    },
    // Short grass where the things go back, and nothing tall before the camera.
    open: (x, z) => places.every(p => Math.hypot(x - p.x, z - p.z) > p.r + .5) && near.every(p => Math.hypot(x - p.x, z - p.z) > (p.width ?? 1.8) * .7) && !(z < 2 && z > -8.4 && Math.abs(x - PATH(z)) < 1) && !(Math.abs(x) < 7 && z > 1.6 && z < 3.4) && z < 12,
    orchard: [[-13.4, -5.6, 4.6], [-12.9, -13.6, 4.8], [-3, -14.4, 4.2], [3.2, -15.4, 4.9], [12.8, -7.4, 4.7], [13.8, -1.8, 4.3], [-14.6, 1.2, 4.4], [14.6, -14.2, 5]],
    clear: (x, z) => z > 8 && Math.abs(x) < 16,
  });
  // The countryside is flat here: its ground and all that grows on it is lifted onto the knoll.
  const matrix = new THREE.Matrix4(), position = ground.geometry.attributes.position;
  for (let i = 0; i < position.count; i++) position.setY(i, position.getY(i) + height(position.getX(i), position.getZ(i)));
  ground.geometry.computeVertexNormals();
  for (const batch of land.children) if (batch.isInstancedMesh && batch !== clouds) {
    for (let i = 0; i < batch.count; i++) {
      batch.getMatrixAt(i, matrix);
      matrix.elements[13] += height(matrix.elements[12], matrix.elements[14]);
      batch.setMatrixAt(i, matrix);
    }
    batch.computeBoundingSphere();
  }

  // Jack's home behind the knoll, all on its level top.
  const yard = addGroup(THREE, scene, 'Puzzle yard', 0, TOP, 0), wild = addFarmLife(THREE, yard);
  const cottage = createCottage(THREE, kit, yard, YARD.cottage);
  const props = createFarmProps({ THREE, scene: yard, kit, sound, sparkles }, YARD);
  mergeColoredParts(THREE, yard);

  const covers = Object.entries(HIDEOUTS).map(([id, { at: [x, z], yaw, size }]) => {
    const cover = addGroup(THREE, scene, `Hideout ${id}`, x, height(x, z), z, yaw);
    cover.scale.setScalar(size);
    make[id](THREE, kit, cover);
    mergeColoredParts(THREE, cover);
    createSoftShadow(THREE, scene, { radius: .62 * size, opacity: .26, x, y: height(x, z) + .02, z, name: 'Puzzle shadow' });
    return cover;
  });
  const shadows = Object.fromEntries(places.filter(place => place.id).map(({ id, x, z, r }) => [id, createSoftShadow(THREE, scene, { radius: r * 1.25, opacity: .34, x, y: height(x, z) + .025, z, name: 'Puzzle shadow' })]));

  const point = new THREE.Vector3(), TINTS = [0xffd45e, 0xf3a6b4, 0x9ccb58, 0xfff0a8];
  let time = 0, party = 0, wait = 0, beat = 0;
  return {
    kit, sparkles, covers, shadows,
    update(dt) {
      time += dt;
      for (const prop of props) prop.update(dt);
      cottage.drawSmoke(time); wild.update(time);
      clouds.rotation.y = time * .0012;
      if (party > 0) { // golden confetti over the whole knoll
        party -= dt;
        if ((wait -= dt) <= 0) {
          wait = .16;
          const x = (Math.random() * 2 - 1) * 4.5, z = Math.random() * 4.5 - 2.5;
          sparkles.emit(point.set(x, height(x, z) + 1.5, z), { amount: reducedMotion() ? 1 : 6, spread: 1, size: .11, speed: .9, tint: TINTS[beat++ % 4] });
        }
      }
      sparkles.update(dt);
    },
    /** The chickens flap, the mill races and the washing flies: the whole farm joins in. */
    celebrate() { party = 2.6; wait = 0; for (const prop of props) prop.onTap(); },
    reset() { party = 0; sparkles.clear(); for (const prop of props) prop.reset(); },
  };
}
