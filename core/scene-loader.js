import { applySceneShadowProfile } from './render-profile.js';

// Builds one story scene at a time and releases everything it created on leave.
// A scene tree owns its resources. Shared asset/cache owners must release their
// own resources separately; this helper is not for borrowed preview clones.
const throwCleanupErrors = errors => {
  if (errors.length === 1) throw errors[0];
  if (errors.length > 1) throw new AggregateError(errors, 'Scene cleanup failed');
};
const attempt = (errors, fn) => { try { fn(); } catch (error) { errors.push(error); } };

export function disposeObjectTree(root) {
  const geometries = new Set(), materials = new Set(), textures = new Set();
  const instances = new Set(), shadows = new Set(), errors = [];
  const addTexture = value => {
    // Render-target attachments are owned by their target, not samplers.
    if (value?.isTexture && !value.isRenderTargetTexture) textures.add(value);
    else if (Array.isArray(value)) for (const item of value)
      if (item?.isTexture && !item.isRenderTargetTexture) textures.add(item);
  };
  function addMaterial(material) {
    if (!material || materials.has(material)) return;
    materials.add(material);
    for (const value of Object.values(material)) addTexture(value);
    // Texture-valued custom shader uniforms are not ordinary material slots.
    for (const uniform of Object.values(material.uniforms ?? {})) addTexture(uniform?.value);
  }
  root.traverse(node => {
    if (node.geometry) geometries.add(node.geometry);
    if (Array.isArray(node.material)) node.material.forEach(addMaterial);
    else addMaterial(node.material);
    addMaterial(node.customDepthMaterial);
    addMaterial(node.customDistanceMaterial);
    if (node.isInstancedMesh) instances.add(node);
    if (node.isLight && node.shadow) shadows.add(node.shadow);
    if (node.isScene) { addTexture(node.background); addTexture(node.environment); }
  });
  // r179 LightShadow.dispose releases its render targets (map and mapPass).
  // Geometry/material disposal alone cannot free those framebuffers.
  for (const shadow of shadows) attempt(errors, () => shadow.dispose());
  for (const instance of instances) attempt(errors, () => instance.dispose());
  for (const set of [geometries, materials, textures]) for (const item of set)
    attempt(errors, () => item.dispose());
  throwCleanupErrors(errors);
  return { geometries: geometries.size, materials: materials.size, textures: textures.size };
}

export function createSceneLoader(THREE, { services = {} } = {}) {
  let current = null;
  function unload() {
    if (!current) return;
    const { lifetime, cleanups, value, scene } = current;
    current = null;
    const errors = [];
    attempt(errors, () => lifetime.abort());
    attempt(errors, () => value?.unload?.());
    for (const cleanup of cleanups.splice(0).reverse()) attempt(errors, cleanup);
    attempt(errors, () => disposeObjectTree(scene));
    attempt(errors, () => scene.clear());
    throwCleanupErrors(errors);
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
      applySceneShadowProfile(scene);
      return value;
    } catch (error) {
      try { unload(); }
      catch (cleanupError) { throw new AggregateError([error, cleanupError], 'Scene build failed: ' + error.message); }
      throw error;
    }
  }
  return { load, unload, get current() { return current?.value ?? null; } };
}
