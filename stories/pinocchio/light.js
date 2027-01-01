import { createShadowClock } from '../../core/shadow-clock.js';

/**
 * Soft shadows outdoors (scenes 3 to 9): one 1024 map from the scene's own sun, fitted to the
 * `half` units round `center` where the story happens. Everything there gets a shadow; houses,
 * hills and the far scenery only catch it. `keep(node)` may say false for a thing that should
 * throw none. Call it last, after the merge; `update(dt)` per frame, `reset()` with the scene.
 */
export function createSunShadows({ THREE, scene }, sun, { center = [0, 0], half = 9, height = 0, intensity = .55, keep = () => true } = {}) {
  const [x, z] = center, along = sun.position.clone().sub(sun.target.position).normalize(), reach = half * 2.2 + 6, at = new THREE.Vector3(), box = new THREE.Box3();
  sun.target.position.set(x, height, z);
  sun.position.copy(sun.target.position).addScaledVector(along, reach);
  scene.add(sun.target);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 1, far: reach + half * 1.6 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -.0006; sun.shadow.normalBias = half * .0045; sun.shadow.intensity = intensity;
  scene.updateMatrixWorld(true);
  scene.traverse(node => {
    if (!node.isMesh) return;
    const { material } = node;
    node.castShadow = node.receiveShadow = false;
    if (material.visible === false || material.isMeshBasicMaterial || material.emissive?.getHex()) return;
    node.receiveShadow = !material.transparent || /ground|sand/i.test(node.name);
    if (material.transparent || /ground|paving|sand|sea|water|sky|scenery|houses/i.test(`${node.name} ${node.parent?.name}`) || !keep(node)) return;
    if (node.isInstancedMesh) { node.computeBoundingBox(); box.copy(node.boundingBox).applyMatrix4(node.matrixWorld); }
    else { node.geometry.boundingBox ?? node.geometry.computeBoundingBox(); box.copy(node.geometry.boundingBox).applyMatrix4(node.matrixWorld); }
    node.getWorldPosition(at);
    const near = box.min.x < x + half && box.max.x > x - half && box.min.z < z + half && box.max.z > z - half;
    node.castShadow = near && (!node.isInstancedMesh || box.getSize(at).length() < half * 5);
  });
  return createShadowClock(scene, sun);
}
