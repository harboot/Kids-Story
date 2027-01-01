import { closeUpPlan } from '../../core/close-ups.js';
import { createPathMover } from '../../core/path-mover.js';
import { turnToward } from '../../core/story-timeline.js';
import { between } from '../../core/story-watch.js';
import { resetTravel } from '../../core/story-travel.js';
import { FEELINGS, POSES } from './people.js';

// How the films of this story move their people (the *-scene.js files). A film runs in its own
// seconds (`<SCENE>_FILM` in the *-watch.js files); people change place at the dark cuts.

/** 0 to 1 over [a, b] at an even pace, with a soft start and stop of `edge` seconds. */
export function cruise(t, a, b, edge = .5) {
  const long = b - a, e = Math.min(edge, long / 2), x = Math.max(0, Math.min(long, t - a)), top = 1 / (long - e);
  if (x < e) return top * x * x / (2 * e);
  if (x > long - e) return 1 - top * (long - x) ** 2 / (2 * e);
  return top * (x - e / 2);
}

/** A walk over the floor: `at(t)` gives { x, z, yaw, walk } of someone who goes along `points` ([x, z]) during [a, b]. */
export function createWalk(points, [a, b], { smoothing = .7, edge = .5, pace = 1 } = {}) {
  const path = createPathMover(points.map(([x, z]) => [x, 0, z]), { smoothing });
  return {
    from: a, to: b,
    at(t) {
      const { position: [x, , z], yaw } = path.progress(cruise(t, a, b, edge));
      return { x, z, yaw, walk: pace * between(t, a, b, Math.min(.6, (b - a) / 2)) };
    },
  };
}

/** Counts the shots of a film: `cut(t)` is true on the first frame of each shot, when people may change place. */
export function createCuts(film) {
  let shot = -1;
  return { cut(t) { const now = film().shots.filter(({ at }) => at <= t).length, changed = now !== shot; shot = now; return changed; }, reset() { shot = -1; } };
}

/**
 * One person in a film: `pose({ x, z, yaw, …poses and feelings }, dt, cut)` puts them there. What
 * is left out is 0. The heading turns the short way at `speed` radians a second, and at once at a cut.
 */
export function createActor(person, { speed = 3 } = {}) {
  let heading = null;
  return {
    person,
    get yaw() { return heading ?? person.object.rotation.y; },
    pose({ x, z, yaw, ...rest }, dt, cut) {
      const T = person.travel;
      heading = cut || heading === null ? yaw : turnToward(heading, yaw, dt, speed);
      for (const name of POSES) T[name] = 0;
      for (const name of FEELINGS) T[name] = 0;
      Object.assign(T, { weight: 1, x, z, yaw: heading }, rest);
    },
    release() { heading = null; resetTravel(person.travel); },
  };
}

/** The heading from one spot to another ({ x, z } or [x, z]). */
export const facing = (from, to) => { const [ax, az] = Array.isArray(from) ? from : [from.x, from.z], [bx, bz] = Array.isArray(to) ? to : [to.x, to.z]; return Math.atan2(bx - ax, bz - az); };

/**
 * A close-up of a thing that stands round the place and faces its middle: the camera glides to
 * the middle's side of it, `side` radians off the straight line.
 */
export const closeUpOf = ([x, z], { y = 1.1, distance = 3.8, height = .9, side = .18, stay = 2.5, look = [x, y, z], angle = Math.atan2(-x, -z) + side, ...options } = {}) =>
  closeUpPlan({ look, angle, distance, height, stay, arrive: 1.25, back: 1.35, ...options });
