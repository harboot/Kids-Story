// Fewer draw calls on phones: the plain parts of a model that sit on the same parent
// node with the same material (a character's buttons, a cart's planks, a hat's band)
// are merged into one mesh on that parent, so they still move with it (joints,
// pivots, groups) and still turn visible or invisible with it. A part is left alone
// when anything may change it on its own: it has a name, userData (for example the
// humanoid body parts), children, a transparent or textured material, or it is
// instanced. Code that animates a single mesh must give it a name; the test
// tests/pinocchio-merge.test.mjs checks that no merged part ever changes by itself.
// Written for Pinocchio, in CORE for every new story: call mergeRigidParts(THREE, scene)
// once at the end of a scene's build, after everything is placed.
export const mergeParts = { enabled: true };

const mergeable = mesh => mesh.isMesh && !mesh.isInstancedMesh && !mesh.isSkinnedMesh && !mesh.name && !mesh.children.length &&
  Object.keys(mesh.userData).length === 0 && mesh.material?.isMeshLambertMaterial && !mesh.material.transparent &&
  !mesh.material.map && !mesh.material.vertexColors && mesh.raycast === mesh.constructor.prototype.raycast;

/** The candidates (for the test): every mesh under `root` the merge may bake. */
export function mergeCandidates(root) {
  const list = [];
  root.traverse(node => { if (mergeable(node)) list.push(node); });
  return list;
}

function bake(THREE, meshes) {
  const positions = [], normals = [];
  for (const mesh of meshes) {
    mesh.updateMatrix();
    let geometry = mesh.geometry.clone().applyMatrix4(mesh.matrix);
    if (geometry.index) geometry = geometry.toNonIndexed();
    if (!geometry.attributes.normal) geometry.computeVertexNormals();
    positions.push(geometry.attributes.position.array);
    normals.push(geometry.attributes.normal.array);
    geometry.dispose();
  }
  const join = arrays => { const out = new Float32Array(arrays.reduce((n, a) => n + a.length, 0)); let at = 0; for (const a of arrays) { out.set(a, at); at += a.length; } return out; };
  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(join(positions), 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(join(normals), 3));
  merged.computeBoundingSphere();
  merged.computeBoundingBox();
  return merged;
}

/** Merges the plain parts under `root`; returns { before, after } mesh counts. */
export function mergeRigidParts(THREE, root) {
  if (!mergeParts.enabled) return { before: 0, after: 0 };
  const groups = new Map();
  for (const mesh of mergeCandidates(root)) {
    if (!mesh.visible) continue; // hidden parts stay as they are
    const key = `${mesh.parent.uuid}/${mesh.material.uuid}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(mesh);
  }
  let before = 0, after = 0;
  for (const meshes of groups.values()) {
    before += meshes.length;
    after += 1;
    if (meshes.length < 2) continue;
    const [first] = meshes, parent = first.parent;
    const merged = new THREE.Mesh(bake(THREE, meshes), first.material);
    merged.castShadow = meshes.some(m => m.castShadow);
    merged.receiveShadow = meshes.some(m => m.receiveShadow);
    merged.renderOrder = first.renderOrder;
    merged.frustumCulled = meshes.every(m => m.frustumCulled);
    merged.userData.merged = meshes.length;
    for (const mesh of meshes) mesh.removeFromParent();
    parent.add(merged);
  }
  return { before, after };
}
