// THREE-free tap focus: when an object is tapped the camera moves `amount` (30%) of
// the way toward it, the object's reaction starts once the camera has arrived,
// the camera holds while it plays and then glides back. It is an offset on top of
// the orbit (and intro) pose, so dragging still turns the scene; a drag sends the
// camera back early. A tap during a focus moves smoothly to the new object.
// A small object (small for how far away it is) is zoomed in further, and a double
// tap zooms further still (50%) without running the reaction again (user, 2026-12-14).
const smooth = t => t * t * (3 - 2 * t);
const mix = (a, b, k) => a.map((n, i) => n + (b[i] - n) * k);
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

export const TAP_FOCUS = Object.freeze({
  amount: .3, double: .5, // how far the camera moves: one tap, a double tap
  look: .35, // how far the view turns toward the object at `amount`
  small: .12, boost: .2, // an object whose radius is under 12% of its distance gets up to 20% more
  gap: 1.2, // a small object's boost never brings the camera closer than this (or 3 radii)
  approach: .45, hold: 1.8, back: .8, follow: 2, ease: 6,
});

/**
 * How far to move toward a tapped object: 30% (50% for a double tap), more for a
 * small one. `radius` is the object's size, `distance` how far the camera is from it.
 */
export function focusAmount({ radius, distance, double = false } = {}) {
  const base = double ? TAP_FOCUS.double : TAP_FOCUS.amount;
  if (!(radius > 0) || !(distance > 0)) return base;
  const smallness = clamp(1 - radius / distance / TAP_FOCUS.small, 0, 1);
  const wanted = base + TAP_FOCUS.boost * smallness;
  const closest = 1 - Math.max(TAP_FOCUS.gap, radius * 3) / distance; // keep a gap to the object
  return clamp(Math.min(wanted, closest), base, .9);
}

// The view turns further for a deeper zoom, so the object stays near the middle.
export const focusLook = amount => clamp(TAP_FOCUS.look + (amount - TAP_FOCUS.amount) * 1.5, 0, .9);

export function createTapFocus({ amount = TAP_FOCUS.amount, look = TAP_FOCUS.look, approach = TAP_FOCUS.approach,
  hold = TAP_FOCUS.hold, back = TAP_FOCUS.back, follow = TAP_FOCUS.follow, ease = TAP_FOCUS.ease } = {}) {
  const valid = n => Number.isFinite(n) && n >= 0 && n < 1;
  if (![approach, hold, back, follow, ease].every(n => Number.isFinite(n) && n > 0) || ![amount, look].every(valid))
    throw new RangeError('Invalid tap focus settings');
  let phase = 'idle', level = 0, timer = 0, point = null, goal = null, pending = null;
  // How far it zooms now (eased) and where it is heading: [amount, look].
  let depth = [amount, look], depthGoal = depth;
  const depthFor = n => (n === undefined ? [amount, look] : valid(n) ? [n, n === amount ? look : focusLook(n)] : null);

  function arrive() {
    phase = 'hold';
    timer = hold;
    const action = pending;
    pending = null;
    action?.();
  }

  return {
    get active() { return phase !== 'idle'; },
    get phase() { return phase; },
    get level() { return level; },
    get amount() { return depthGoal[0]; },
    /**
     * Focus on a world point ([x, y, z]); `action` runs when the camera arrives.
     * `options.amount` zooms by another share than the default (see `focusAmount`).
     */
    focus(target, action, { amount: share } = {}) {
      const next = depthFor(share);
      if (!next || !Array.isArray(target) || target.length !== 3 || !target.every(Number.isFinite)) { action?.(); return; }
      pending?.(); // A tap that has not run yet still runs.
      goal = [...target];
      if (phase === 'idle' || !point) { point = [...goal]; depth = next; }
      depthGoal = next;
      pending = action ?? null;
      if (level >= 1) arrive();
      else phase = 'in';
    },
    /**
     * Zoom deeper on the object already in focus (a double tap) without a new
     * reaction: a waiting reaction still waits for the camera. False when idle.
     */
    deepen(share) {
      const next = depthFor(share);
      if (phase === 'idle' || !next) return false;
      depthGoal = next[0] > depthGoal[0] ? next : depthGoal;
      if (phase === 'out') phase = 'in';
      else if (phase === 'hold') timer = hold;
      return true;
    },
    /** Go back now (a drag), running any reaction that is still waiting. */
    release() {
      if (phase === 'idle') return;
      const action = pending;
      pending = null;
      action?.();
      phase = 'out';
    },
    /** Drop the focus at once (scene change). */
    stop() { phase = 'idle'; level = 0; pending = null; point = goal = null; },
    update(dt) {
      if (phase === 'idle' || !Number.isFinite(dt) || dt <= 0) return false;
      if (point && goal) point = mix(point, goal, 1 - Math.exp(-follow * dt));
      depth = mix(depth, depthGoal, 1 - Math.exp(-ease * dt));
      if (phase === 'in') {
        level = Math.min(1, level + dt / approach);
        if (level >= 1) arrive();
      } else if (phase === 'hold') {
        timer -= dt;
        if (timer <= 0) phase = 'out';
      } else if (phase === 'out') {
        level = Math.max(0, level - dt / back);
        if (level <= 0) { phase = 'idle'; point = goal = null; }
      }
      return true;
    },
    /** Bend a camera pose ({ position, target }) toward the focused point. */
    apply({ position, target }) {
      if (phase === 'idle' || !point) return { position: [...position], target: [...target] };
      const k = smooth(level);
      return { position: mix(position, point, depth[0] * k), target: mix(target, point, depth[1] * k) };
    },
  };
}
