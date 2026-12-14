// Story actions in a scene's opening and story taps (THREE-free). Before this module
// every scene copied these helpers; new scenes import them instead.
//
//   smooth, span, hold, turnToward   easing helpers for timed story actions
//   createStoryClock(...)            the opening's own clock: steps, settle, reset
//   createActionClock(...)           a one-shot clock for a story tap's action
//   createStoryTap(...)              "every other tap tells the story" on a tap target
//
// Typical scene (see docs/NEW-STORY.md):
//   const clock = createStoryClock({ settle: STEPS.settle, reducedMotion,
//     ready: () => !hero.busy, onSettle: () => hero.reset() });
//   const opening = { update(dt) { const t = clock.update(dt); if (clock.passed(STEPS.hop)) sound('hop'); … },
//     reset() { clock.reset(); … } };
//   const action = createActionClock(DANCE.end);
//   const tap = createStoryTap({ plan: DANCE_CINEMATIC, ready: () => clock.settled && !action.active && !hero.busy,
//     playing: () => action.active, start: () => action.start(), react: () => hero.onTap() });
//   targets: { ...hero, cinematic: tap.cinematic, onTap: tap.onTap }

/** Smoothstep of t, clamped to [0, 1]. */
export const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };

/** Where t lies in the window [a, b]: 0 at a, 1 at b (not clamped). */
export const span = (t, [a, b]) => (t - a) / (b - a);

/**
 * 0 before the window [a, b], easing up to 1 over `edge` seconds from a, and back down
 * to 0 over `edge` seconds from b. A wave of the arm needs edges of at least .7 s.
 */
export const hold = (t, [a, b], edge = .2) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));

/** Turns a heading toward `to` the short way, at most `speed` radians a second (calm turns). */
export function turnToward(from, to, dt, speed = 3.4) {
  const d = Math.atan2(Math.sin(to - from), Math.cos(to - from));
  return Math.abs(d) <= dt * speed ? to : from + Math.sign(d) * dt * speed;
}

/**
 * The opening's clock. `update(dt)` advances it and returns the time; `passed(step)` is
 * true on the one frame the clock passes `step` (a cue fires once). Play starts at
 * `settle`: once `ready()` (everyone in place, nobody busy) the clock is `settled` and
 * `onSettle` runs once. If `ready()` stays false, play starts anyway `grace` seconds
 * later, so a scene can never hang in its opening. Reduced motion jumps to the settle.
 * The shell resets the scene when the opening plays: call `reset()` from the scene's reset.
 */
export function createStoryClock({ settle, reducedMotion = () => false, ready = () => true, onSettle = () => {}, grace = 3 } = {}) {
  if (!Number.isFinite(settle) || settle <= 0 || !Number.isFinite(grace) || grace < 0) throw new TypeError('A story clock needs a settle time');
  let t = 0, before = 0, settled = false;
  return {
    get t() { return t; },
    get settled() { return settled; },
    /** True while the opening's story actions are still playing. */
    get active() { return !settled; },
    update(dt) {
      before = t;
      if (reducedMotion() && t < settle) t = settle;
      else if (Number.isFinite(dt) && dt > 0) t += dt;
      if (!settled && t >= settle && (ready() || t >= settle + grace)) { settled = true; onSettle(); }
      return t;
    },
    /** True on the frame the clock reaches `step` (seconds). */
    passed: step => before < step && t >= step,
    reset() { t = 0; before = 0; settled = false; },
  };
}

/**
 * A one-shot clock for a story tap's action (a dance, a skip round the fountain):
 * `start()` runs it from 0, it stops by itself at `duration` (or with `stop()`).
 * `passed(step)` works as for the story clock.
 */
export function createActionClock(duration, { onEnd = () => {} } = {}) {
  if (!Number.isFinite(duration) || duration <= 0) throw new TypeError('An action clock needs a duration');
  let t = -1, before = -1, now = -1; // before/now: this frame's span, for passed()
  const stop = () => { if (t < 0) return; t = -1; onEnd(); };
  return {
    /** Seconds into the action, or -1 when it is not running. */
    get t() { return t; },
    get active() { return t >= 0; },
    start() { t = 0; before = now = -1; },
    stop,
    /** Advances the action; returns this frame's time (duration on its last frame), or -1. */
    update(dt) {
      before = now = -1;
      if (t < 0) return -1;
      before = t;
      if (Number.isFinite(dt) && dt > 0) t = Math.min(duration, t + dt);
      now = t;
      if (t >= duration) stop();
      return now;
    },
    passed: step => now >= 0 && before < step && now >= step,
    reset() { t = before = now = -1; },
  };
}

/**
 * "Every other tap tells the story" for a tap target. The first tap once `ready()`
 * starts the story action (`start`) with its camera moment (`plan`, given through
 * `cinematic()`, which the shell asks for first); the next tap plays the target's usual
 * reaction (`react`); the one after that tells the story again, and so on. A tap while
 * the action is still `playing()` plays the usual reaction and keeps the story for later.
 */
export function createStoryTap({ plan = null, ready, playing = () => false, start, react = () => {} } = {}) {
  if (typeof ready !== 'function' || typeof start !== 'function') throw new TypeError('A story tap needs ready() and start()');
  let next = true;
  return {
    get storyNext() { return next; },
    cinematic: () => (next && ready() ? plan : null),
    onTap(hit) {
      if (next && ready()) { next = false; start(hit); return 'story'; }
      if (!playing()) next = true;
      react(hit);
      return 'reaction';
    },
    reset() { next = true; },
  };
}
