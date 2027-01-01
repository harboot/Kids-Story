import { createActionClock } from '../../core/story-timeline.js';

// Close-ups for things that are small or far away (user, 2027-01-01): a tap glides the
// camera to the thing, its reaction plays once the camera is there, and the camera glides
// back. One director per scene, so a second tap during a close-up never cuts the camera:
// it plays the plain reaction. Without a camera moment (reduced motion) it plays at once.

/**
 * A camera moment from wherever the camera is to `look` and back. With `from` (the scene's
 * own pose) the camera goes there in a straight line instead of swinging round the thing;
 * `lift` raises the middle of the way, to pass over a wall.
 */
export function closeUpPlan({ look, angle, distance, height, arrive = 1.1, stay = 2.4, back = 1.2, turn = .1, from = null, lift = 0 }) {
  const keys = [{ t: arrive, look, angle: angle - turn / 2, distance, height }, { t: arrive + stay, look, angle: angle + turn / 2, distance: distance * .95, height }];
  if (from) {
    const end = [look[0] + Math.sin(angle) * distance, look[1] + height, look[2] + Math.cos(angle) * distance];
    const way = k => {
      const at = from.position.map((v, i) => v + (end[i] - v) * k), to = from.target.map((v, i) => v + (look[i] - v) * Math.min(1, k * 1.3));
      return { look: to, angle: Math.atan2(at[0] - to[0], at[2] - to[2]), distance: Math.hypot(at[0] - to[0], at[2] - to[2]), height: at[1] - to[1] + lift * Math.sin(Math.PI * k) };
    };
    keys.unshift({ t: arrive * .36, ...way(.3) }, { t: arrive * .64, ...way(.65) });
    keys.push({ t: arrive + stay + back * .36, ...way(.65) }, { t: arrive + stay + back * .64, ...way(.3) });
  }
  return Object.freeze({ duration: arrive + stay + back, fromPose: true, absolute: true, keys, arrive });
}

export function createCloseUps() {
  let left = 0;
  const waiting = [];
  return {
    get active() { return left > 0; },
    /** Keeps close-ups away while another camera moment of `seconds` plays. */
    block(seconds) { left = Math.max(left, seconds); },
    /** `cinematic` and `onTap` of a tap target: `react` runs when the camera of `plan` is there. */
    target(plan, react) {
      let armed = false;
      const clock = createActionClock(plan.arrive * .8, { onEnd: () => react() });
      const entry = { update: dt => clock.update(dt), reset() { armed = false; clock.reset(); } };
      waiting.push(entry);
      return {
        cinematic() {
          if (left > 0) return null;
          left = plan.duration;
          armed = true;
          return plan;
        },
        onTap() {
          if (armed) { armed = false; clock.start(); } else react();
        },
      };
    },
    update(dt) {
      if (dt > 0) left = Math.max(0, left - dt);
      for (const entry of waiting) entry.update(dt);
    },
    reset() { left = 0; for (const entry of waiting) entry.reset(); },
  };
}
