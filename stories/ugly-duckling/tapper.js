import { createTapReaction, pulse } from '../../core/tap-reactions.js';

/** A tap reaction whose `value` eases after its pulse, so a tap in the middle of one never jumps. */
export function createTapper(duration) {
  let k = 0, to = 0;
  const tap = createTapReaction({ duration, apply(p) { to = pulse(p); }, rest() { to = 0; } });
  return {
    tap,
    get value() { return k; },
    update(dt) { tap.update(dt); k += (to - k) * Math.min(1, dt * 8); },
    reset() { tap.reset(); k = 0; },
  };
}
