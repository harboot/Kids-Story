import { createPathMover } from '../../core/path-mover.js';
import { hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { doorPoint, inGate } from './door.js';

// How every scene after the first begins: the magic door springs up, opens, and Nara and Bimo
// step out of it and walk to their places.

/** The way out of `door` to `home`, past the points `via`; leaves at `from` seconds. */
export function planArrival(door, home, from, speed, via = []) {
  const path = createPathMover([doorPoint(door, -.34), doorPoint(door, 1.45), ...via, [home.x, 0, home.z]], { smoothing: .45 });
  return Object.freeze({ door, home, path, from, to: from + path.length / speed });
}
/** Something that starts at 0, swells a little past 1 and rests at 1 (`amount`: how far past). */
export function spring(t, times, amount) {
  const u = Math.max(0, Math.min(1, span(t, times)));
  return smooth(u) + amount * Math.sin(Math.PI * u) * u;
}
/** One frame of an arrival; `heading` is a Map of the way each person faces. */
export function arrive(who, { door, home, path, from, to }, t, dt, heading) {
  const u = Math.max(0, Math.min(1, span(t, [from, to]))), { position: [x, , z], yaw } = path.progress(u), was = who.object.visible;
  who.object.visible = t >= from && !inGate(door, x, z); // still on the far side of the portal
  heading.set(who, t < from || !was ? door.yaw : turnToward(heading.get(who), to - t < .35 ? home.yaw : yaw, dt, 5));
  Object.assign(who.travel, { weight: 1, x, z, yaw: heading.get(who), walk: hold(t, [from, to - .25], .25) });
}
