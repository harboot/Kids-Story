// Builds one story scene at a time and releases everything it created on leave.
export function disposeObjectTree(root) {
  const geometries = new Set(), materials = new Set(), textures = new Set();
  root.traverse(node => {
    if (node.geometry) geometries.add(node.geometry);
    for (const material of [node.material].flat()) {
      if (!material) continue;
      materials.add(material);
      for (const value of Object.values(material)) if (value?.isTexture) textures.add(value);
    }
    if (node.isInstancedMesh) node.dispose?.();
  });
  for (const set of [geometries, materials, textures]) for (const item of set) item.dispose?.();
  return { geometries: geometries.size, materials: materials.size, textures: textures.size };
}

export function createSceneLoader(THREE, { services = {} } = {}) {
  let current = null;
  function unload() {
    if (!current) return;
    const { lifetime, cleanups, value, scene } = current;
    current = null;
    lifetime.abort();
    try { value?.unload?.(); }
    finally {
      for (const cleanup of cleanups.splice(0).reverse()) cleanup();
      disposeObjectTree(scene);
      scene.clear();
    }
  }
  function load(entry, index) {
    unload();
    const scene = new THREE.Scene(), lifetime = new AbortController(), cleanups = [];
    current = { scene, lifetime, cleanups, value: null };
    try {
      const value = entry.build({ THREE, scene, index, signal: lifetime.signal, onCleanup: fn => cleanups.push(fn), ...services });
      if (!value || value.scene !== scene) throw new TypeError(`Scene ${entry.id} must render into context.scene`);
      if (value.id !== entry.id) throw new TypeError(`Scene ${entry.id} returned ${value.id}`);
      current.value = value;
      return value;
    } catch (error) { unload(); throw error; }
  }
  return { load, unload, get current() { return current?.value ?? null; } };
}
