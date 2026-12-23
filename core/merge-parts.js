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

// Stronger merge: parts on the same parent node whose materials differ only in colour
// become one mesh with the colours in its vertices, the humanoid body parts included
// (a hand is one mesh instead of six). A scene opts in by calling mergeColoredParts
// instead of mergeRigidParts. Glowing parts, and parts whose material says
// `userData.recolors` (its colour changes in play), only join parts with the very same
// material, so lights may still twinkle. On top of the rules above, no other part may change its
// colour, and nothing may use a character's `meshes` or `contacts` after the build.
const FACE = new Set(['mouth', 'mouth corner', 'eye', 'iris', 'cream', 'eyebrow']); // what core/humanoid/animation-face.js moves
const TEXTURES = ['map', 'alphaMap', 'aoMap', 'bumpMap', 'emissiveMap', 'envMap', 'lightMap', 'normalMap', 'specularMap', 'roughnessMap', 'metalnessMap'];

function colorMergeable(mesh, faces) {
  if (!mesh.isMesh || mesh.isInstancedMesh || mesh.isSkinnedMesh || mesh.children.length || mesh.raycast !== mesh.constructor.prototype.raycast) return false;
  const { material, geometry } = mesh, data = Object.keys(mesh.userData), body = mesh.userData.humanoidPart;
  if (data.length > (body ? 1 : 0) || (body ? body === 'head' && !faces && FACE.has(mesh.name) : mesh.name)) return false;
  if (!(material.isMeshLambertMaterial || material.isMeshStandardMaterial) || material.transparent || material.vertexColors || TEXTURES.some(key => material[key])) return false;
  return geometry.drawRange.count === Infinity && mesh.matrixAutoUpdate && mesh.scale.x * mesh.scale.y * mesh.scale.z > 0;
}

/** The candidates (for the test): every mesh under `root` the colour merge may bake. */
export function coloredMergeCandidates(root, { faces = false } = {}) {
  const list = [];
  root.traverse(node => { if (colorMergeable(node, faces)) list.push(node); });
  return list;
}

/** Whether a part keeps its own material in the merge, because that may change in play. */
export const keepsMaterial = material => Boolean(material.emissive.getHex() || material.userData.recolors);

// Everything but the colour that must be equal for two parts to become one mesh.
function lookKey(mesh) {
  const { parent, material: m } = mesh;
  return [parent.uuid, keepsMaterial(m) ? m.uuid : '', m.type, m.side, m.flatShading, m.roughness, m.metalness, m.opacity, m.alphaTest, m.fog,
    m.depthTest, m.depthWrite, m.toneMapped, m.wireframe, m.visible, mesh.castShadow, mesh.receiveShadow, mesh.renderOrder, mesh.frustumCulled, mesh.layers.mask].join('/');
}

function bakeColored(THREE, meshes, colored) {
  const parts = meshes.map(mesh => {
    mesh.updateMatrix();
    const geometry = mesh.geometry.clone().applyMatrix4(mesh.matrix);
    if (!geometry.attributes.normal) geometry.computeVertexNormals();
    return { geometry, color: mesh.material.color };
  });
  const vertices = parts.reduce((n, { geometry }) => n + geometry.attributes.position.count, 0);
  const position = new Float32Array(vertices * 3), normal = new Float32Array(vertices * 3), colors = new Float32Array(vertices * 3), index = [];
  let at = 0;
  for (const { geometry, color } of parts) {
    const { position: p, normal: n } = geometry.attributes;
    for (let i = 0; i < p.count; i++) {
      position.set([p.getX(i), p.getY(i), p.getZ(i)], (at + i) * 3);
      normal.set([n.getX(i), n.getY(i), n.getZ(i)], (at + i) * 3);
      colors.set([color.r, color.g, color.b], (at + i) * 3);
    }
    const count = geometry.index?.count ?? p.count;
    for (let i = 0; i < count; i++) index.push(at + (geometry.index ? geometry.index.getX(i) : i));
    at += p.count;
    geometry.dispose();
  }
  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(position, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
  if (colored) merged.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  merged.setIndex(index);
  merged.computeBoundingSphere();
  merged.computeBoundingBox();
  return merged;
}

/**
 * Merges the parts under `root` that share a parent, whatever their colour. `faces: true`
 * also merges eyes, brows and mouths: only where no face moves by itself.
 */
export function mergeColoredParts(THREE, root, { faces = false } = {}) {
  if (!mergeParts.enabled) return;
  const groups = new Map(), materials = new Map();
  for (const mesh of coloredMergeCandidates(root, { faces })) {
    if (!mesh.visible) continue; // hidden parts stay as they are
    const key = lookKey(mesh);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(mesh);
  }
  for (const [key, meshes] of groups) {
    if (meshes.length < 2) continue;
    const [first] = meshes, { parent } = first, look = key.slice(parent.uuid.length);
    const colored = meshes.some(mesh => mesh.material !== first.material); // else the material stays as it is
    if (colored && !materials.has(look)) {
      const material = first.material.clone();
      material.color.set(0xffffff);
      material.vertexColors = true;
      materials.set(look, material);
    }
    const merged = new THREE.Mesh(bakeColored(THREE, meshes, colored), colored ? materials.get(look) : first.material);
    for (const name of ['castShadow', 'receiveShadow', 'renderOrder', 'frustumCulled']) merged[name] = first[name];
    merged.layers.mask = first.layers.mask;
    merged.userData.merged = meshes.length;
    for (const mesh of meshes) mesh.removeFromParent();
    parent.add(merged);
  }
}
