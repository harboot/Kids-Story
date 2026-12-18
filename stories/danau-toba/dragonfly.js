import { addGroup } from '../../core/geometry.js';

// A blue dragonfly resting on a reed at `perch`; it flies to Samosir's headband on a tap.
export function createDragonfly(THREE, scene, kit, [px, py, pz]) {
  const { mesh, matte, round } = kit;
  const object = addGroup(THREE, scene, 'Blue dragonfly');
  const perch = new THREE.Vector3(px, py, pz);
  mesh(round, matte(0x497a4b), perch.x, py * .467, perch.z, .041, py * .522, .045);
  mesh(round, matte(0x479c9e), 0, 0, -.095, .045, .048, .20, object);
  mesh(round, matte(0x376d76), 0, .017, .09, .071, .06, .069, object);
  const wings = [-1, 1].map(side => {
    const joint = addGroup(THREE, object, 'Dragonfly wing');
    for (const z of [-.09, .018]) {
      mesh(round, matte(0xbaddce), side * .147, .015, z, .155, .013, .047, joint).rotation.y = side * z;
    }
    return joint;
  });
  return {
    object, perch,
    pose(time, flight) {
      const wiggle = Math.sin(time * 26);
      wings.forEach((wing, i) => { wing.rotation.z = (i ? 1 : -1) * (.075 + .24 * flight * wiggle); });
    },
  };
}
