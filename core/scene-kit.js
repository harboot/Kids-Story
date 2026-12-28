import { addMesh } from './geometry.js';

// Scene-local modelling kit: one cached material (Lambert by default, or `material: 'standard'` for MeshStandardMaterial) per colour and the shared
// unit primitives. Create once per scene build; resources are disposed with the scene.
export function createSceneKit(THREE, scene, { flatShading = false, material = 'lambert' } = {}) {
  const Material = { lambert: THREE.MeshLambertMaterial, standard: THREE.MeshStandardMaterial }[material];
  if (!Material) throw new TypeError(`Unknown scene kit material: ${material}`);
  const materials = new Map();
  const shapes = {};
  const shape = (key, make) => (shapes[key] ??= make());
  const matte = color => {
    if (!materials.has(color)) materials.set(color, new Material(flatShading ? { color, flatShading: true } : { color }));
    return materials.get(color);
  };
  const mesh = (geometry, material, x, y, z, sx, sy, sz, parent = scene) => addMesh(THREE, parent, geometry, material, x, y, z, sx, sy, sz);
  return {
    matte,
    mesh,
    materials,
    // Lazily created so a scene only pays for the primitives it uses.
    get box() { return shape('box', () => new THREE.BoxGeometry(1, 1, 1)); },
    get round() { return shape('round', () => new THREE.IcosahedronGeometry(1, 1)); },
    // A tree trunk: one unit tall and one wide at the foot, a little narrower at the
    // top, with flat ends (a stretched `facet` comes to a point like a pencil).
    get trunk() { return shape('trunk', () => new THREE.CylinderGeometry(.72, 1, 1, 8)); },
    get facet() { return shape('facet', () => new THREE.IcosahedronGeometry(1, 0)); },
  };
}
