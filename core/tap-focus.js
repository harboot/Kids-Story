// THREE-free tap focus: when an object is tapped the camera moves `amount` (30%) of
// the way toward it, the object's reaction starts once the camera has arrived,
// the camera holds while it plays and then glides back. It is an offset on top of
// the orbit (and intro) pose, so dragging still turns the scene; a drag sends the
// camera back early. A tap during a focus moves smoothly to the new object.
const smooth = t => t * t * (3 - 2 * t);
const mix = (a, b, k) => a.map((n, i) => n + (b[i] - n) * k);

export const TAP_FOCUS = Object.freeze({ amount: .3, look: .35, approach: .45, hold: 1.8, back: .8, follow: 2 });

export function createTapFocus({ amount = TAP_FOCUS.amount, look = TAP_FOCUS.look, approach = TAP_FOCUS.approach,
  hold = TAP_FOCUS.hold, back = TAP_FOCUS.back, follow = TAP_FOCUS.follow } = {}) {
  if (![approach, hold, back, follow].every(n => Number.isFinite(n) && n > 0) || ![amount, look].every(n => n >= 0 && n < 1))
    throw new RangeError('Invalid tap focus settings');
  let phase = 'idle', level = 0, timer = 0, point = null, goal = null, pending = null;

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
    /** Focus on a world point ([x, y, z]); `action` runs when the camera arrives. */
    focus(target, action) {
      if (!Array.isArray(target) || target.length !== 3 || !target.every(Number.isFinite)) { action?.(); return; }
      pending?.(); // A tap that has not run yet still runs.
      goal = [...target];
      if (phase === 'idle' || !point) point = [...goal];
      pending = action ?? null;
      if (level >= 1) arrive();
      else phase = 'in';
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
      return { position: mix(position, point, amount * k), target: mix(target, point, look * k) };
    },
  };
}
