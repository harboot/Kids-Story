import { createPathMover } from '../../core/path-mover.js';
import { doorPoint } from './door.js';

/**
 * A way in through one magic door and out of the other (THREE-free apart from door.js):
 * from `home`, through the pairs of `doors` ([in, out], several for a run in circles), back
 * to `home`. `lead` are points passed before the first door, `via` between one pair of doors
 * and the next. `speed` is in units a
 * second (a list gives each leg its own). `at(t)` returns { x, z, yaw, hidden, walking, left }
 * (`left`: seconds until home); `opens` lists [door, from, to]: when each door stands open.
 */
export function createTrip({ home, doors, lead = [], via = [], speed = 2.3, gap = .3 }) {
  const legs = [], opens = [], start = [home.x, 0, home.z], FRONT = 1.45, INSIDE = -.34;
  let time = 0;
  for (let i = 0; i <= doors.length; i++) {
    const out = doors[i - 1]?.[1], into = doors[i]?.[0], points = [];
    if (out) points.push(doorPoint(out, INSIDE), doorPoint(out, FRONT)); else points.push(start, ...lead);
    if (out && into) points.push(...via);
    if (into) points.push(doorPoint(into, FRONT), doorPoint(into, INSIDE)); else points.push(start);
    const path = createPathMover(points, { smoothing: .45 }), pace = [speed].flat()[Math.min(i, [speed].flat().length - 1)], from = time, to = from + path.length / pace, near = 1.8 / pace;
    legs.push({ path, from, to });
    if (out) opens.push([out, from - gap - .15, from + near]);
    if (into) opens.push([into, to - near - .45, to + .1]);
    time = to + gap;
  }
  const end = legs.at(-1).to;
  return {
    end, opens, legs,
    at(t) {
      const leg = legs.find(one => t < one.to + gap / 2) ?? legs.at(-1), u = Math.max(0, Math.min(1, (t - leg.from) / (leg.to - leg.from))), { position, yaw } = leg.path.progress(u);
      return { x: position[0], z: position[2], yaw, hidden: t < end && t > 0 && (t >= leg.to || t < leg.from), walking: t > 0 && t < end, left: end - t };
    },
  };
}
