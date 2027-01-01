import { addGroup } from '../../core/geometry.js';
import { loft } from './horse.js';
import { lambert } from './props.js';

/** A glass slipper about .3 long, toe toward +z, standing with its sole at y = -.05. */
export function createSlipper(THREE, kit, parent, scale = 1) {
  const { mesh, round } = kit, slipper = addGroup(THREE, parent, 'Glass slipper'), glass = lambert(THREE, 0xc8ecfa, { emissive: 0x3a7898 }), bright = lambert(THREE, 0xffffff, { emissive: 0x9ad0e8 }), gold = lambert(THREE, 0xf6cc58, { emissive: 0x4a3204 });
  // One smooth shoe from heel to toe, with a bright rim, a dark opening, a slim heel and a star.
  const shell = new THREE.MeshLambertMaterial({ color: 0xc8ecfa, emissive: 0x3a7898 });
  mesh(loft(THREE, [[-.128, .012, .012, .016], [-.112, .012, .04, .05], [-.07, .002, .052, .056], [-.01, -.008, .052, .044], [.05, -.014, .06, .038], [.1, -.02, .06, .032], [.145, -.027, .045, .024], [.178, -.034, .02, .014], [.186, -.036, .004, .004]], 'z', 12), shell, 0, 0, 0, 1, 1, 1, slipper);
  mesh(round, lambert(THREE, 0x6ab0d0, { emissive: 0x1c4a64 }), 0, .035, -.045, .041, .02, .062, slipper).rotation.x = .12; mesh(new THREE.TorusGeometry(.046, .0085, 6, 18).rotateX(Math.PI / 2), bright, 0, .044, -.045, 1, 1, 1.42, slipper).rotation.x = .12;
  mesh(new THREE.CylinderGeometry(.021, .012, .07, 7), glass, 0, -.03, -.1, 1, 1, 1, slipper).rotation.x = .1; mesh(round, bright, 0, -.045, .06, .05, .006, .1, slipper);
  mesh(new THREE.OctahedronGeometry(.024, 0), gold, 0, .028, .085, .9, 1.1, .6, slipper); for (const side of [-1, 1]) { mesh(round, bright, side * .03, .022, .088, .024, .014, .016, slipper).rotation.z = side * .5; mesh(round, bright, side * .046, .0, .01, .008, .012, .045, slipper); }
  slipper.scale.setScalar(scale);
  return slipper;
}
