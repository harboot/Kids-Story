// Markerless Android AR foundation. WebXR owns camera permission and passthrough.
// A blank scene is intentional in phase 1; placement and character adapters follow.
export async function checkARSupport({ xr = globalThis.navigator?.xr, secure = globalThis.isSecureContext } = {}) {
  if (!secure) return false;
  try { return Boolean(await xr?.isSessionSupported('immersive-ar')); }
  catch { return false; }
}

export function createAREngine({ renderer, scene, camera, overlay, xr = globalThis.navigator?.xr,
  onState = () => {}, onError = () => {} }) {
  let state = 'idle', session = null, cancelled = false, savedAlpha = 1;
  let savedEnabled = false;
  const change = next => { state = next; onState(next); };

  function restore() {
    renderer.setAnimationLoop(null);
    renderer.xr.enabled = savedEnabled;
    renderer.setClearAlpha(savedAlpha);
    session = null;
    change('idle');
  }

  async function start() {
    if (state !== 'idle' || !xr?.requestSession) return false;
    cancelled = false;
    savedAlpha = renderer.getClearAlpha();
    savedEnabled = renderer.xr.enabled;
    change('starting');
    try {
      // No async work before requestSession: must retain the user's tap activation.
      const next = await xr.requestSession('immersive-ar', {
        requiredFeatures: ['local', 'hit-test', 'dom-overlay'],
        domOverlay: { root: overlay },
      });
      session = next;
      if (cancelled) { await next.end(); restore(); return false; }
      renderer.xr.enabled = true;
      renderer.xr.setReferenceSpaceType('local');
      renderer.setClearAlpha(0);
      // Three.js registers its own end listener while attaching the session.
      // Defer our restoration until the renderer's XR end handlers have run.
      let attaching = true, ended = false;
      next.addEventListener('end', () => {
        ended = true;
        queueMicrotask(() => { if (!attaching && session === next) restore(); });
      }, { once: true });
      try { await renderer.xr.setSession(next); }
      finally { attaching = false; }
      if (ended) { if (session === next) restore(); return false; }
      if (session !== next || cancelled) return false;
      renderer.setAnimationLoop(() => renderer.render(scene, camera));
      change('active');
      return true;
    } catch (error) {
      const failed = session;
      if (failed) { try { await failed.end(); } catch {} }
      if (state !== 'idle') restore();
      if (!cancelled) onError(error);
      return false;
    }
  }

  async function stop() {
    if (state === 'idle' || state === 'ending') return;
    cancelled = true;
    change('ending');
    if (!session) return; // start() will terminate a late permission result.
    try { await session.end(); }
    catch (error) {
      // Keep the XR session active when end fails so the user can retry.
      change('active');
      onError(error);
    }
  }

  return { start, stop, get state() { return state; }, get busy() { return state !== 'idle'; } };
}
