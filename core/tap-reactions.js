// Short, repeatable tap reactions. A tap during a reaction restarts it with the
// next variation, so a tap is never silently ignored. THREE-free.
export function createTapReaction({ duration, variations = 1, apply, rest = () => {} }) {
  if (!Number.isFinite(duration) || duration <= 0 || !Number.isInteger(variations) || variations < 1 || typeof apply !== 'function')
    throw new TypeError('Invalid tap reaction');
  let elapsed = 0, active = false, variation = -1;
  return {
    get active() { return active; },
    get variation() { return variation; },
    trigger() {
      variation = (variation + 1) % variations;
      elapsed = 0;
      active = true;
      apply(0, variation);
      return variation;
    },
    update(dt) {
      if (!active || !Number.isFinite(dt) || dt <= 0) return;
      elapsed = Math.min(duration, elapsed + dt);
      apply(elapsed / duration, variation);
      if (elapsed >= duration) { active = false; rest(); }
    },
    reset() { active = false; elapsed = 0; variation = -1; rest(); },
  };
}

/** 0 → 1 → 0 bell curve for "out and back" motions. */
export const pulse = t => Math.sin(Math.PI * Math.max(0, Math.min(1, t)));
