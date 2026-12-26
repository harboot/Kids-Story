// Give the browser a chance to paint a loading notice before synchronous scene
// construction. A hidden or throttled tab cannot trap the opening indefinitely.
export function afterPaint({ request = typeof globalThis.requestAnimationFrame === 'function' ? fn => globalThis.requestAnimationFrame(fn) : null,
  cancel = id => globalThis.cancelAnimationFrame?.(id),
  later = (fn, ms) => setTimeout(fn, ms), clear = id => clearTimeout(id) } = {}) {
  if (typeof request !== 'function') return Promise.resolve();
  return new Promise(resolve => {
    let frame = null, timer = null, done = false;
    function finish() {
      if (done) return;
      done = true;
      if (frame !== null) cancel?.(frame);
      if (timer !== null) clear(timer);
      resolve();
    }
    timer = later(finish, 100);
    frame = request(() => {
      if (done) return;
      frame = request(finish);
    });
  });
}

// Only launch shader compilation on browsers that support parallel shader
// compilation. No compileAsync polling survives a scene unload. Rendering is
// still authoritative and is the fallback if preparation isn't available.
export function prepareSceneShaders(renderer, scene, camera) {
  if (!scene || renderer.xr?.isPresenting || typeof renderer.compile !== 'function') return false;
  try {
    if (!renderer.extensions?.has('KHR_parallel_shader_compile')) return false;
    renderer.compile(scene, camera);
    return true;
  } catch { return false; }
}
