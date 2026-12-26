// One automatic mode. Every app session begins at the device-capped High
// resolution, then adapts only from active Story Mode frame timestamps.
const round = value => Math.round(value * 100) / 100;
export function graphicsLimits(touch, nativeRatio = 1) {
  const native = Number.isFinite(nativeRatio) && nativeRatio > 0 ? nativeRatio : 1;
  const max = Math.min(native, touch ? 1.75 : 2);
  return { min: Math.min(max, .75), max };
}

export function createGraphicsQuality({ touch = false, nativeRatio = 1 } = {}) {
  let native = nativeRatio, limits = graphicsLimits(touch, native), ratio = limits.max;
  let start = null, previous = null, count = 0, warmed = false, slow = 0, fast = 0;
  function resetSamples() {
    start = previous = null;
    count = slow = fast = 0;
    warmed = false;
  }
  function setDevicePixelRatio(next) {
    if (next === native) return false;
    const atMax = ratio === limits.max;
    native = next;
    limits = graphicsLimits(touch, native);
    ratio = atMax ? limits.max : Math.max(limits.min, Math.min(limits.max, ratio));
    resetSamples();
    return true;
  }
  // Only rendered frames targeting 60 FPS are eligible. Ignore idle, fades,
  // suspended tabs and XR. Use un-clamped timestamps (not simulation dt).
  // O(1) counter/time accumulation: no extra scene/GPU queries or arrays.
  // Two slow windows lower quality; three fast windows raise it. A warm-up
  // after a reset/change avoids shader compilation and resize transients.
  function sample(stamp, eligible) {
    if (!eligible || !Number.isFinite(stamp)) {
      if (previous !== null) resetSamples();
      return false;
    }
    if (previous === null || stamp <= previous || stamp - previous > 1000) {
      resetSamples(); start = previous = stamp; return false;
    }
    previous = stamp;
    count++;
    const elapsed = stamp - start;
    if (!warmed) {
      if (elapsed >= 1200) { warmed = true; start = stamp; count = 0; }
      return false;
    }
    if (elapsed < 2000) return false;
    const fps = count * 1000 / elapsed;
    start = stamp; count = 0;
    slow = fps < 48 ? Math.min(2, slow + 1) : 0;
    fast = fps >= 57 ? Math.min(3, fast + 1) : 0;
    let next = ratio;
    if (slow >= 2) next = Math.max(limits.min, round(ratio - .15));
    else if (fast >= 3) next = Math.min(limits.max, round(ratio + .1));
    if (next === ratio) return false;
    ratio = next;
    resetSamples();
    return true;
  }
  return {
    get pixelRatio() { return ratio; },
    get maxPixelRatio() { return limits.max; },
    // Computed only when requested by the opt-in FPS monitor.
    get status() {
      if (previous === null) return 'Paused';
      if (!warmed) return 'Warming up';
      if (slow) return ratio === limits.min ? 'Minimum' : 'Checking low FPS';
      if (fast) return ratio === limits.max ? 'Maximum' : 'Checking recovery';
      return 'Stable';
    },
    setDevicePixelRatio, sample, resetSamples,
  };
}
