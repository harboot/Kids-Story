import { createPathMover } from './path-mover.js';
import { hold, turnToward } from './story-timeline.js';

// Where someone stands and walks during a film (docs/WATCH.md), in the film's own seconds.

/** An even walk: it starts and stops softly over the first and last part. Distance 0..1 at u 0..1. */
export function stride(u, ease = .18) {
  const t = Math.max(0, Math.min(1, u)), top = 1 / (1 - ease);
  if (t < ease) return top * t * t / (2 * ease);
  if (t > 1 - ease) return 1 - top * (1 - t) ** 2 / (2 * ease);
  return top * (t - ease / 2);
}

/**
 * A part in a film. Each mark is one of
 *   { at, x, z, yaw }                  they stand there from `at` on (use it at a dark cut)
 *   { at, to, x, z, yaw, via: [[x, z], …] }  they walk there from `at` until `to`, then turn to `yaw`
 *   { at, yaw }                        they turn on the spot
 * `move(t, dt)` returns { x, z, yaw, walk }; `reset()` with the film.
 */
export function createPart(marks, { turn = 2.8 } = {}) {
  let x = 0, z = 0;
  const steps = marks.map(mark => {
    const walk = mark.to !== undefined, place = mark.x !== undefined, step = { ...mark, place: place && !walk, walk };
    if (walk) step.path = createPathMover([[x, 0, z], ...(mark.via ?? []).map(([px, pz]) => [px, 0, pz]), [mark.x, 0, mark.z]], { smoothing: .45 });
    if (place) ({ x, z } = mark);
    return step;
  });
  let now = -1, yaw = 0;
  const spot = { x: 0, z: 0, yaw: 0, walk: 0 };
  return {
    move(t, dt) {
      let i = steps.length - 1;
      while (i > 0 && t < steps[i].at) i--;
      const step = steps[i]; let wanted = step.yaw ?? yaw;
      if (i !== now) { for (let j = Math.max(0, now + 1); j <= i; j++) if (steps[j].place) yaw = steps[j].yaw; now = i; }
      spot.walk = 0;
      if (step.walk) {
        const u = (t - step.at) / (step.to - step.at), { position, yaw: way } = step.path.progress(stride(u));
        spot.x = position[0]; spot.z = position[2];
        if (t < step.to - .35 || step.yaw === undefined) wanted = way;
        spot.walk = hold(t, [step.at, step.to - .3], .35);
      } else for (let j = i; j >= 0; j--) if (steps[j].x !== undefined) { ({ x: spot.x, z: spot.z } = steps[j]); break; }
      yaw = turnToward(yaw, wanted, dt, turn); spot.yaw = yaw;
      return spot;
    },
    reset() { now = -1; yaw = steps[0].yaw ?? 0; },
  };
}

/** Plays a cue list: `cues` is [[second, () => {}], …]; call it with the film's `passed`. */
export const playCues = (cues, passed) => { for (const [at, run] of cues) if (passed(at)) run(); };

/** A tap target for `one`: with a plan for its id the camera goes close first, unless `busy()` (a film or a wonder plays). */
export const withCloseUps = (closeUps, plans, busy) => ({ id, object, hit, onTap }) => {
  if (!plans[id]) return { id, object, hit, onTap };
  const close = closeUps.target(plans[id], onTap);
  return { id, object, hit, onTap: close.onTap, cinematic: () => (busy() ? null : close.cinematic()) };
};

/** The value of a pose channel at `t`: `list` is [[from, to, edge = .7, amount = 1], …]; `look` may be negative. */
export const posed = (list, t) => list.reduce((best, [a, b, edge = .7, amount = 1]) => { const v = amount * hold(t, [a, b - edge], edge); return Math.abs(v) > Math.abs(best) ? v : best; }, 0);
