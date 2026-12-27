// Wolfie's walk in the films of scenes 5 and 6 (docs/WATCH.md): up to the door, a
// knock, back to his spot and round to face the house.
import { between } from '../../core/story-watch.js';

const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const span = (s, [a, b]) => Math.max(0, Math.min(1, (s - a) / (b - a)));
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const walking = k => (k > 0 && k < 1 ? smooth(k / .15) * (1 - smooth((k - .85) / .15)) : 0);

/** `legs` are { when, path, then }: walked in turn, then turned to the yaw `then`. */
export function walkWolf(wolfie, legs, knock, t) {
  let spot = legs[0].path.progress(0).position, yaw = legs[0].path.progress(0).yaw, walk = 0;
  for (const leg of legs) {
    const u = span(t, leg.when);
    if (u <= 0) break;
    const way = leg.path.progress(smooth(u)), first = leg.path.progress(0).yaw, last = leg.path.progress(1).yaw;
    spot = way.position;
    // Both turns are measured from the path's ends, so they never flip direction half way.
    yaw += (wrap(first - yaw) + wrap(way.yaw - first)) * smooth(u / .25);
    yaw += wrap(leg.then - last) * smooth((u - .8) / .2);
    walk = walking(u);
  }
  Object.assign(wolfie.travel, { x: spot[0], z: spot[2], yaw, walk, knock: between(t, knock[0], knock[1], .8), weight: 1 });
}
