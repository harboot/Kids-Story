// Moving real-time shadows at a phone-friendly cost. A shadow refresh draws every caster
// again, so it runs about 30 times a second and never in two frames in a row, and parts
// too small to show in the shadow map (eyes, claws, teeth) stop casting. The renderer
// refreshes the shadow map in the frames where `scene.userData.liveShadows` is true.
export const SHADOW_RATE = 30;
const SMALLEST = 2.5; // shadow-map texels: a smaller bounding radius leaves no readable shadow

/** Stops tiny parts from casting. Returns how many were left out. */
export function trimShadowCasters(scene, sun) {
  const { left, right } = sun.shadow.camera, limit = SMALLEST * (right - left) / sun.shadow.mapSize.x;
  let trimmed = 0;
  scene.updateMatrixWorld(true);
  scene.traverse(node => {
    if (!node.isMesh || node.isInstancedMesh || !node.castShadow) return;
    if (!node.geometry.boundingSphere) node.geometry.computeBoundingSphere();
    const scale = node.matrixWorld.getMaxScaleOnAxis();
    // A part that is folded away right now may grow later: keep it.
    if (scale < .01 || node.geometry.boundingSphere.radius * scale >= limit) return;
    node.castShadow = false;
    trimmed++;
  });
  return trimmed;
}

/** Call `update(dt)` once per frame and `reset()` with the scene. */
export function createShadowClock(scene, sun) {
  const step = 1 / SHADOW_RATE - .003; // tolerates uneven frame times
  let wait = Infinity, trimmed = false;
  return {
    update(dt) {
      // The first moving frame comes after the whole scene is built and merged.
      if (!trimmed && dt > 0) { trimmed = true; trimShadowCasters(scene, sun); }
      wait += dt;
      const refresh = wait >= step && !(dt > 0 && scene.userData.liveShadows);
      scene.userData.liveShadows = refresh;
      if (refresh) wait = 0;
    },
    reset() { wait = Infinity; scene.userData.liveShadows = false; },
  };
}
