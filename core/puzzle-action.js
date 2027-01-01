import { smooth } from './math.js';

/**
 * An action of a puzzle item: `apply(weight, clock, dt)` with a weight that rises and falls
 * softly. Started again halfway it goes on from where it is, and it always ends at exactly 0.
 */
export function createPuzzleAction(duration, apply) {
  let t = -1, weight = 0, clock = 0;
  return {
    start() { t = 0; },
    update(dt) {
      if (t < 0 && weight === 0) return;
      clock += dt;
      if (t >= 0) { t += dt; if (t >= duration) t = -1; }
      const goal = t < 0 ? 0 : smooth(t / .4) * (1 - smooth((t - duration + .6) / .6));
      weight += (goal - weight) * (1 - Math.exp(-dt * 12));
      if (t < 0 && weight < .003) weight = 0;
      apply(weight, clock, dt);
    },
    reset() { t = -1; weight = 0; apply(0, 0, 0); },
  };
}
