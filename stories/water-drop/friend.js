import { createActionClock, hold, smooth, span } from '../../core/story-timeline.js';
import { TAU, arc } from './props.js';

// What Plop does when tapped, in every scene: a giggling double hop, a pirouette and a
// somersault, by turns. The camera keeps its own view (user, 2026-12-24).
export const FRIEND = Object.freeze({ order: Object.freeze(['hops', 'pirouette', 'somersault']), end: 2.4 });
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

/** `step(dt)` once a frame, then `apply()` on top of the pose the scene has given to `drop`. */
export function createFriend(drop, sound) {
  const clock = createActionClock(FRIEND.end); let next = 0, now = FRIEND.order[0], again = false;
  const start = () => { now = FRIEND.order[next]; next = (next + 1) % FRIEND.order.length; clock.start(); sound(now === 'hops' ? 'giggle' : now === 'pirouette' ? 'twirl' : 'flip'); };
  return {
    get active() { return clock.active; }, get now() { return now; },
    onTap() { if (clock.active) { again = true; sound('hello'); } else start(); }, // a tap in the middle: the next one follows at once
    step(dt) { clock.update(dt); if (again && !clock.active) { again = false; start(); } },
    apply() {
      if (!clock.active) return;
      const t = clock.t, p = drop.pose, tall = .75, arms = hold(t, [.05, 1.6], .7);
      p.sleep *= 1 - hold(t, [0, 2], .3); p.open = Math.max(p.open, hold(t, [.1, 1.9], .3));
      if (now === 'hops') { p.y += arc(part(t, [.25, 1.05]), .8) + arc(part(t, [1.15, 1.95]), 1); p.squash += .14 * (hold(t, [.05, .15], .12) + hold(t, [1.05, 1.12], .08) + hold(t, [1.95, 2.02], .12)); p.left = Math.max(p.left, arms); p.right = Math.max(p.right, arms); }
      else if (now === 'pirouette') { p.yaw += TAU * smooth(part(t, [.15, 2.15])); p.y += arc(part(t, [.2, 2.1]), .75); p.left = Math.max(p.left, .55 * arms); p.right = Math.max(p.right, .55 * arms); p.squash -= .08 * arms; }
      else { // round its own middle, high in the air
        const turn = TAU * smooth(part(t, [.3, 2.1])); p.lean += turn; p.y += arc(part(t, [.25, 2.15]), 1.3) + tall * (1 - Math.cos(turn)); p.x -= tall * Math.sin(turn) * Math.sin(p.yaw); p.z -= tall * Math.sin(turn) * Math.cos(p.yaw);
        p.left = Math.max(p.left, .5 * arms); p.right = Math.max(p.right, .5 * arms);
      }
    },
    reset() { clock.reset(); next = 0; now = FRIEND.order[0]; again = false; },
  };
}
