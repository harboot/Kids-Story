// Bakes the static solid-colour Lambert meshes of a subtree into InstancedMeshes
// (one per geometry and side), children of `root`, so the subtree still moves,
// scales and disposes as one. Per-instance colour keeps every mesh's own colour.
// Meshes under a node with userData.dynamic stay as they are (animated parts).
export function batchStaticMeshes(THREE, root, { flatShading = true, minimum = 2 } = {}) {
  root.updateWorldMatrix(true, true);
  const inverse = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const groups = new Map();
  const dynamic = node => { for (let n = node; n && n !== root; n = n.parent) if (n.userData.dynamic) return true; return false; };
  root.traverse(mesh => {
    if (!mesh.isMesh || mesh.isInstancedMesh || !mesh.visible || !mesh.material?.isMeshLambertMaterial ||
        mesh.material.transparent || mesh.material.vertexColors || mesh.material.map || dynamic(mesh)) return;
    const key = `${mesh.geometry.id}/${mesh.material.side}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(mesh);
  });
  const materials = new Map();
  const shared = side => {
    if (!materials.has(side)) materials.set(side, new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading, side }));
    return materials.get(side);
  };
  let before = 0, after = 0;
  const matrix = new THREE.Matrix4();
  for (const meshes of groups.values()) {
    before += meshes.length;
    if (meshes.length < minimum) { after += meshes.length; continue; }
    const batch = new THREE.InstancedMesh(meshes[0].geometry, shared(meshes[0].material.side), meshes.length);
    batch.name = `${root.name || 'Static'} batch`;
    meshes.forEach((mesh, i) => {
      batch.setMatrixAt(i, matrix.multiplyMatrices(inverse, mesh.matrixWorld));
      batch.setColorAt(i, mesh.material.color);
      mesh.removeFromParent();
    });
    batch.instanceMatrix.needsUpdate = true;
    batch.computeBoundingSphere();
    root.add(batch);
    after++;
  }
  // Groups emptied by the bake are dropped.
  const empty = [];
  root.traverse(node => { if (node !== root && node.isGroup && !node.children.length && !node.userData.dynamic) empty.push(node); });
  for (const node of empty) node.removeFromParent();
  return { before, after };
}
