// Two user-facing modes. Balanced learns from real Story Mode frame cadence;
// High uses a fixed, sharper drawing buffer. Neither changes scene content.
export const GRAPHICS_KEY = 'kids-story-graphics';
export const DEFAULT_GRAPHICS_MODE = 'balanced';
export const GRAPHICS_MODES = Object.freeze(['balanced', 'high']);
export const isGraphicsMode = value => GRAPHICS_MODES.includes(value);

export function readGraphicsMode(storage) {
  try {
    const saved = (storage ?? globalThis.localStorage)?.getItem(GRAPHICS_KEY);
    if (isGraphicsMode(saved)) return saved;
  } catch { /* private storage */ }
  return DEFAULT_GRAPHICS_MODE;
}

const round = value => Math.round(value * 100) / 100;
export function graphicsLimits(mode, touch, nativeRatio = 1) {
  const native = Number.isFinite(nativeRatio) && nativeRatio > 0 ? nativeRatio : 1;
  const max = Math.min(native, mode === 'high' ? (touch ? 1.75 : 2) : (touch ? 1.35 : 1.75));
  const min = Math.min(max, .75);
  return { min, max, initial: mode === 'high' ? max : Math.max(min, Math.min(max, round(max * .85))) };
}

export function createGraphicsQuality({ touch = false, nativeRatio = 1, storage } = {}) {
  let mode = readGraphicsMode(storage);
  let native = nativeRatio, limits = graphicsLimits(mode, touch, native), ratio = limits.initial;
  let start = null, previous = null, count = 0, warmed = false, slow = 0, fast = 0;
  function resetSamples() {
    start = previous = null;
    count = slow = fast = 0;
    warmed = false;
  }
  function setMode(next) {
    if (!isGraphicsMode(next) || next === mode) return false;
    mode = next;
    limits = graphicsLimits(mode, touch, native);
    ratio = limits.initial;
    resetSamples();
    try { (storage ?? globalThis.localStorage)?.setItem(GRAPHICS_KEY, mode); } catch {}
    return true;
  }
  function setDevicePixelRatio(next) {
    if (next === native) return false;
    native = next;
    limits = graphicsLimits(mode, touch, native);
    ratio = limits.initial;
    resetSamples();
    return true;
  }
  // Only rendered frames targeting 60 FPS are eligible. Ignore idle, transitions,
  // suspended tabs and XR. Use un-clamped frame timestamps (not simulation dt).
  // Two slow windows lower quality; three fast windows raise it. A warm-up
  // after any reset/change avoids shader compilation and resize transients.
  function sample(stamp, eligible) {
    if (mode !== 'balanced' || !eligible || !Number.isFinite(stamp)) {
      resetSamples(); return false;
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
    slow = fps < 48 ? slow + 1 : 0;
    fast = fps >= 57 ? fast + 1 : 0;
    let next = ratio;
    if (slow >= 2) next = Math.max(limits.min, round(ratio - .15));
    else if (fast >= 3) next = Math.min(limits.max, round(ratio + .1));
    if (next === ratio) return false;
    ratio = next;
    resetSamples();
    return true;
  }
  return { get mode() { return mode; }, get pixelRatio() { return ratio; },
    setMode, setDevicePixelRatio, sample, resetSamples };
}

// Small, persistent two-button control; no separate settings screen needed yet.
export function bindGraphicsQuality({ balanced, high, getMode, setMode }) {
  const buttons = { balanced, high };
  function sync() {
    for (const mode of GRAPHICS_MODES) buttons[mode].setAttribute('aria-pressed', String(getMode() === mode));
  }
  for (const mode of GRAPHICS_MODES) buttons[mode].addEventListener('click', () => { setMode(mode); sync(); });
  sync();
}
