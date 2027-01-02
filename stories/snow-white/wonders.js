import { createActionClock } from '../../core/story-timeline.js';

/**
 * Little scenes on a tap: every free tap on a target plays the next one of `list`, each
 * { duration, plan, start(), act(t, passed), end() }, with its own camera moment. `ready()` is
 * false while something else plays (a film, a close-up); then `react()` answers instead.
 * `block(seconds)` keeps close-ups away meanwhile. With reduced motion the shell never asks for
 * the camera and the scene still plays.
 */
export function createWonders(list, { ready, react = () => {}, block = () => {} }) {
  let next = 0, now = null;
  const clock = createActionClock(Math.max(...list.map(one => one.duration)), { onEnd: () => finish() });
  const finish = () => { const one = now; now = null; one?.end?.(); };
  return {
    get active() { return clock.active; },
    target: {
      cinematic: () => (ready() && !clock.active ? list[next].plan : null),
      onTap() {
        if (!ready() || clock.active) { react(); return; }
        now = list[next]; next = (next + 1) % list.length; clock.start(); block(now.plan.duration); now.start?.();
      },
    },
    update(dt) {
      if (!clock.active) return;
      const t = clock.update(dt), one = now;
      if (!one) return;
      one.act(Math.min(t, one.duration), clock.passed, dt);
      if (clock.active && t >= one.duration) clock.stop();
    },
    reset() { clock.reset(); now = null; next = 0; },
  };
}
