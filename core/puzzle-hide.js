import { batchStaticMeshes } from './static-batch.js';

// Hide and seek in a puzzle (docs/PUZZLE.md): things of the story to hide behind, and the
// jump out of hiding of an item that is found.

/** [x, z] at `bearing` degrees (0 ahead, to the right) and `distance` from a camera that turns in the middle. */
export const ring = (bearing, distance) => [distance * Math.sin(bearing * Math.PI / 180), -distance * Math.cos(bearing * Math.PI / 180)];

/** The camera of a puzzle in the middle of its places: it turns 180 degrees in all (docs/PUZZLE.md). */
export const arcCamera = fog => ({ eye: [0, 2.3, 0], pitch: -.09, turn: Math.PI / 2, fov: [40, 58], fog });

/** The places of a puzzle round that camera, from { id: { spot: [bearing, distance], out, size, turn } }. */
export const arcPlaces = table => Object.freeze(Object.fromEntries(Object.entries(table).map(([id, { spot, out, size, turn = 0, ...rest }]) =>
  [id, { ...rest, at: ring(...spot), ...(out && { out: ring(...out) }), size, yaw: turn - spot[0] * Math.PI / 180 }])));

/** A hiding place of such a puzzle, at `bearing` and `distance`, turned to the camera. */
export const hideAt = (bearing, distance, yaw = 0, size = 1) => ({ at: ring(bearing, distance), yaw: yaw - bearing * Math.PI / 180, size });

/**
 * Moves the scenery that stands among the places out behind them: every thing of `root` narrower
 * than 8 whose middle is nearer than `radius` to the camera goes straight outward, past it.
 * Ground, sky, water and what is wider stay; so call it before the hiding places and shadows stand.
 */
export function clearRing(THREE, root, radius = 13, keep = /sky|ground|grass|lawn|water|cloud|shadow|dome|hideout/i) {
  root.updateMatrixWorld(true);
  const box = new THREE.Box3(), middle = new THREE.Vector3(), size = new THREE.Vector3();
  for (const node of [...root.children]) {
    if (keep.test(node.name) || node.isLight || node.isPoints || node.isInstancedMesh) continue;
    if (box.setFromObject(node).isEmpty()) continue;
    box.getCenter(middle); box.getSize(size);
    const wide = Math.max(size.x, size.z);
    if (wide > 8) { if (!node.isMesh) clearRing(THREE, node, radius, keep); continue; }
    const far = Math.hypot(middle.x, middle.z), to = radius + wide / 2;
    if (far >= to || size.y < .15) continue;
    const dx = far > .1 ? middle.x / far : 0, dz = far > .1 ? middle.z / far : 1;
    const shift = new THREE.Vector3(dx * (to - far), 0, dz * (to - far));
    const from = node.getWorldPosition(new THREE.Vector3()).add(shift);
    node.position.copy(node.parent.worldToLocal(from));
    node.updateMatrixWorld(true);
  }
}

/**
 * Stands the hiding places on the floor: `table` is { id: { at: [x, z], yaw, size } }, `make[id](parent)`
 * builds the thing at 0, 0 on a floor of height 0. Still copies in few draw calls; returns the groups for `covers`.
 */
export function createHideouts(THREE, scene, { table, make, height }) {
  return Object.entries(table).map(([id, { at: [x, z], yaw = 0, size = 1 }]) => {
    const cover = new THREE.Group();
    cover.name = `Hideout ${id}`;
    make[id](cover);
    batchStaticMeshes(THREE, cover);
    cover.position.set(x, height(x, z), z); cover.rotation.y = yaw; cover.scale.setScalar(size);
    scene.add(cover);
    return cover;
  });
}

/** `out` and `moved` of a piece that hides at `at` and jumps to `out` ([x, z]), `float` above the floor; its soft shadow goes along. */
export function jumpOut({ at, out, float = 0 }, { height, shadow }) {
  return {
    out: [out[0], height(...out) + float, out[1]],
    moved(k, high) {
      const x = at[0] + (out[0] - at[0]) * k, z = at[1] + (out[1] - at[1]) * k;
      shadow.mesh.position.set(x, height(x, z) + .025, z);
      shadow.setHeight(high * .6);
    },
  };
}

/** The level spots (`levelPlaces`) of a table of places: each place, and where it jumps to. Only the places have an `id`. */
export const levelSpots = (places, radius) => Object.entries(places).flatMap(([id, place]) =>
  [{ id, x: place.at[0], z: place.at[1], r: radius(place, id) }, ...(place.out ? [{ x: place.out[0], z: place.out[1], r: .5 }] : [])]);
