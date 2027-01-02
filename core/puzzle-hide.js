import { batchStaticMeshes } from './static-batch.js';

// Hide and seek in a puzzle (docs/PUZZLE.md): things of the story to hide behind, and the
// jump out of hiding of an item that is found.

/** [x, z] at `bearing` degrees (0 ahead, to the right) and `distance` from a camera that turns in the middle. */
export const ring = (bearing, distance) => [distance * Math.sin(bearing * Math.PI / 180), -distance * Math.cos(bearing * Math.PI / 180)];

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
