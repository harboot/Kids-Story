// Camera moments for small or far things (Pinocchio, scenes that opt in): the camera glides
// to the thing, its reaction starts once it is well in view, the camera lingers with a slow
// turn and glides back. Played by the shell as a tap cinematic (core/story-intro.js).

/** The moment: `lead` seconds to get there, `hold` seconds there, `back` seconds back. */
export function closeUpPlan({ look, angle = 0, distance = 2.2, height = .2, drift = .14, lead = .9, hold = 2.3, back = 1.3 }) {
  return Object.freeze({
    duration: lead + hold + back, fromPose: true, absolute: true,
    keys: Object.freeze([
      Object.freeze({ t: lead, look: [...look], angle: angle - drift / 2, distance, height }),
      Object.freeze({ t: lead + hold, look: [...look], angle: angle + drift / 2, distance: distance * .95, height }),
    ]),
  });
}

/**
 * Gives tap targets a close-up. `wrap(target, spec)` returns the target with `cinematic()`;
 * its reaction waits for the camera. One moment at a time: a tap while one plays, or while
 * `ready()` is false, reacts at once as usual. Call `update(dt)` per frame and `reset()`.
 */
export function createCloseUps({ ready = () => true } = {}) {
  let playing = 0, waiting = null, wait = 0, armed = null;
  const act = () => { const run = waiting; waiting = null; run?.(); };
  return {
    get playing() { return playing > 0; },
    wrap(target, spec) {
      const plan = closeUpPlan(spec), lead = (spec.lead ?? .9) * .8;
      return {
        ...target,
        cinematic() {
          if (playing > 0 || !ready()) return null;
          armed = target;
          return plan;
        },
        onTap(...args) {
          if (armed !== target) { armed = null; target.onTap(...args); return; }
          armed = null;
          act();
          playing = plan.duration; wait = lead; waiting = () => target.onTap(...args);
        },
      };
    },
    update(dt) {
      playing = Math.max(0, playing - dt);
      if (waiting && (wait -= dt) <= 0) act();
    },
    reset() { playing = 0; waiting = armed = null; },
  };
}
