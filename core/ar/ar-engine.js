// Markerless Android AR foundation. WebXR owns camera permission and passthrough.
// Placement and character adapters run inside the isolated XR render loop.
export async function checkARSupport({ xr = globalThis.navigator?.xr, secure = globalThis.isSecureContext } = {}) {
  if (!secure) return false;
  try { return Boolean(await xr?.isSessionSupported('immersive-ar')); }
  catch { return false; }
}

export function createAREngine({ renderer, scene, camera, overlay, placement, photo, xr = globalThis.navigator?.xr,
  onState = () => {}, onError = () => {} }) {
  let state = 'idle', session = null, cancelled = false, savedAlpha = 1;
  let savedEnabled = false, attempt = null;
  const change = next => { state = next; onState(next); };

  function restore() {
    photo?.reset();
    placement?.stop();
    renderer.setAnimationLoop(null);
    renderer.xr.enabled = savedEnabled;
    renderer.setClearAlpha(savedAlpha);
    session = null;
    attempt = null;
    change('idle');
  }

  async function start() {
    if (state !== 'idle' || !xr?.requestSession) return false;
    const request = attempt = {};
    cancelled = false;
    savedAlpha = renderer.getClearAlpha();
    savedEnabled = renderer.xr.enabled;
    change('starting');
    try {
      // No async work before requestSession: must retain the user's tap activation.
      const next = await xr.requestSession('immersive-ar', {
        requiredFeatures: ['local', 'hit-test', 'dom-overlay'],
        ...(photo ? { optionalFeatures: ['camera-access'] } : {}),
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
      if (placement) await placement.start(next, renderer.xr.getReferenceSpace());
      if (session !== next || cancelled) return false;
      renderer.setAnimationLoop((_stamp, frame) => {
        placement?.update(frame);
        photo?.capture(frame, renderer.xr.getReferenceSpace());
        renderer.render(scene, camera);
      });
      change('active');
      return true;
    } catch (error) {
      if (attempt !== request) return false; // A newer session must remain untouched.
      const failed = session;
      const wasCancelled = cancelled;
      if (failed) { try { await failed.end(); } catch {} }
      if (attempt && attempt !== request) return false;
      if (state !== 'idle') restore();
      if (!wasCancelled) onError(error);
      return false;
    }
  }

  async function stop() {
    if (state === 'idle' || state === 'ending') return;
    const previous = state;
    cancelled = true;
    change('ending');
    if (!session) return; // start() will terminate a late permission result.
    try { await session.end(); }
    catch (error) {
      // Keep the XR session active when end fails so the user can retry.
      cancelled = false;
      change(previous);
      onError(error);
    }
  }

  return { start, stop, get state() { return state; }, get busy() { return state !== 'idle'; } };
}
