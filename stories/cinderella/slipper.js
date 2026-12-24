import { addGroup } from '../../core/geometry.js';
import { lambert } from './props.js';

/** A glass slipper about .3 long, toe toward +z, standing with its sole at y = -.05. */
export function createSlipper(THREE, kit, parent, scale = 1) {
  const { mesh, round } = kit, slipper = addGroup(THREE, parent, 'Glass slipper'), glass = lambert(THREE, 0xc8ecfa, { emissive: 0x3a7898 }), bright = lambert(THREE, 0xffffff, { emissive: 0x9ad0e8 }), gold = lambert(THREE, 0xf6cc58, { emissive: 0x4a3204 });
  mesh(round, glass, 0, 0, .085, .062, .046, .105, slipper); mesh(round, glass, 0, .012, -.045, .055, .06, .085, slipper); mesh(new THREE.CylinderGeometry(.018, .026, .06, 7), glass, 0, -.03, -.095, 1, 1, 1, slipper); mesh(new THREE.TorusGeometry(.054, .011, 5, 14).rotateX(Math.PI / 2), bright, 0, .058, -.035, 1, 1, 1.35, slipper);
  mesh(new THREE.OctahedronGeometry(.026, 0), gold, 0, .056, .085, 1, 1, 1, slipper); for (const side of [-1, 1]) mesh(round, bright, side * .032, .05, .085, .026, .016, .02, slipper);
  slipper.scale.setScalar(scale);
  return slipper;
}
