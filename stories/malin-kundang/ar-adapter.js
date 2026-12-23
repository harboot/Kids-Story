// Malin Kundang in AR, opened from the last scene (The Complete Story): Malin as the stone
// of scene 10, on his knees with his head bowed, and a few shore rocks round him. Nothing
// moves (user, 2026-12-23: no animation).
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createVillager } from './characters.js';
import { createStoneColors, STONE_DONE } from './stone-colors.js';

export const AR_MALIN_HEIGHT = .8; // meters, kneeling
// Rocks in meters: x, z, half width, height, half depth, turn, gray. The front stays low and
// open, so that his face and hands can be seen.
export const AR_ROCKS = Object.freeze([
  [-.45, -.24, .18, .27, .16, .4, 0], [-.25, -.53, .14, .16, .12, 1.7, 1], [.16, -.58, .2, .23, .15, 2.6, 2],
  [.47, -.27, .15, .18, .14, .9, 1], [.5, .12, .12, .12, .1, 2.1, 0], [-.5, .17, .11, .1, .1, 1.2, 2],
  [.33, .45, .08, .07, .07, .3, 1], [-.3, .48, .07, .055, .06, 2.4, 0], [.7, -.08, .065, .055, .06, 1.5, 2],
]);
// The low slab he kneels on, half width, height, half depth: his knees and feet sink into it.
const SLAB = [.27, .085, .33];
const GRAYS = [0x686c6f, 0x7b7c79, 0x73716c];

/** A faceted boulder standing on a flat base at y = 0, `height` tall; `top` cuts it off flat. */
function rockGeometry(THREE, seed, width, height, depth, top = Infinity) {
  const geometry = new THREE.IcosahedronGeometry(1, 1), at = geometry.attributes.position, floor = -.45;
  for (let i = 0; i < at.count; i++) {
    const x = at.getX(i), y = at.getY(i), z = at.getZ(i);
    // The same corner of neighbouring faces always moves the same way: no cracks.
    const bump = .88 + .12 * Math.sin(x * 3.1 + seed * 2.3) * Math.cos(z * 2.7 - seed) + .06 * Math.sin(y * 4.3 + seed);
    at.setXYZ(i, x * bump, Math.min(top, Math.max(floor, y * bump)), z * bump);
  }
  geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox;
  geometry.translate(-(min.x + max.x) / 2, -min.y, -(min.z + max.z) / 2);
  geometry.scale(2 * width / (max.x - min.x), height / (max.y - min.y), 2 * depth / (max.z - min.z));
  geometry.computeVertexNormals();
  return geometry;
}

export function createStoneMalinAR({ THREE }) {
  const object = new THREE.Group();
  object.name = 'AR Malin Kundang';
  const kit = createSceneKit(THREE, object, { flatShading: true });
  const statue = addGroup(THREE, object, 'AR stone Malin');
  const malin = createVillager(THREE, statue, kit, 'adult', 0, 0, 0, () => {});
  // The grey is laid in bands by height while he still stands, as in scene 10.
  createStoneColors(THREE, malin.object)(STONE_DONE);
  malin.pose(0, { kneel: 1 });
  // The invisible story tap target must not affect the AR size.
  malin.hit.removeFromParent();
  malin.hit.geometry.dispose();
  malin.hit.material.dispose();
  statue.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(statue, true), scale = AR_MALIN_HEIGHT / (box.max.y - box.min.y);
  statue.scale.setScalar(scale);
  statue.position.set(-(box.min.x + box.max.x) / 2 * scale, -box.min.y * scale, -(box.min.z + box.max.z) / 2 * scale);

  kit.mesh(rockGeometry(THREE, 11, ...SLAB, .1), kit.matte(GRAYS[1]), 0, 0, 0, 1, 1, 1, object).name = 'AR kneeling slab';

  createSoftShadow(THREE, object, { radius: [.42, .52], opacity: .6, name: 'AR Malin shadow' });
  const rocks = addGroup(THREE, object, 'AR shore rocks');
  AR_ROCKS.forEach(([x, z, width, height, depth, turn, gray], i) => {
    const rock = kit.mesh(rockGeometry(THREE, i, width, height, depth), kit.matte(GRAYS[gray]), x, 0, z, 1, 1, 1, rocks);
    rock.rotation.y = turn;
    const radius = 1.45 * Math.max(width, depth);
    createSoftShadow(THREE, object, { radius, opacity: .5, x, y: .005, z, name: 'AR rock shadow' });
  });
  mergeRigidParts(THREE, object);
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  // Turned a little, so that his bowed face and his back both show.
  return { object, yaw: Math.PI / 7, update() {} };
}
