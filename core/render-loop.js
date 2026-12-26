// Story-mode scheduling only. WebXR owns its own animation loop.
export const ACTIVE_FPS = 60;
export const IDLE_FPS = 30;
export const INTERACTION_BOOST_MS = 12_000;

// Reading needs no 3D updates, but a navigation fade must still finish.
export function storyFrameRate({ playing, visible, menu, ar, lost, scene, reading, transition, busy }) {
  if (!playing || !visible || menu || ar || lost || !scene || (reading && !transition)) return 0;
  return transition || busy ? ACTIVE_FPS : IDLE_FPS;
}

// Use display-aligned callbacks but only advance the scene at the selected cadence.
// A pause cancels the outstanding callback and forgets elapsed time, so returning
// from a menu/background never fast-forwards a cinematic or a physics animation.
export function createRenderLoop({ rate, frame, onPause = () => {},
  request = fn => requestAnimationFrame(fn), cancel = id => cancelAnimationFrame(id),
  now = () => performance.now() }) {
  let pending = null, inFrame = false, last = null, due = null, previousRate = 0;
  let boostUntil = -Infinity;
  const currentRate = () => rate(now() < boostUntil);
  function stop() {
    if (pending !== null) cancel(pending);
    pending = null;
    if (last !== null || previousRate) onPause();
    last = due = null;
    previousRate = 0;
  }
  function sync() {
    if (!currentRate()) { stop(); return; }
    if (!inFrame && pending === null) pending = request(tick);
  }
  function tick(stamp) {
    pending = null;
    const fps = currentRate();
    if (!fps) { stop(); return; }
    const interval = 1000 / fps;
    if (fps !== previousRate || due === null) due = stamp;
    previousRate = fps;
    // Small tolerance handles 60/90/120 Hz display timestamp rounding.
    if (stamp + 0.75 < due) { sync(); return; }
    const dt = last === null ? 0 : Math.min(.1, Math.max(0, (stamp - last) / 1000));
    last = stamp;
    // Keep the cadence aligned on high-refresh displays without accumulating
    // missed frames or issuing catch-up renders after a slow frame.
    due += interval * Math.max(1, Math.floor((stamp + .75 - due) / interval) + 1);
    inFrame = true;
    try { frame(stamp, dt, fps); }
    finally { inFrame = false; sync(); }
  }
  return {
    sync,
    resetClock() { last = due = null; },
    boost() { boostUntil = now() + INTERACTION_BOOST_MS; sync(); },
    stop,
  };
}
