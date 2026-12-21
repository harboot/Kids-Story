import { createPathMover } from '../../core/path-mover.js';

// Camera keys that keep a moving figure in frame (scenes 5 and 7: flying birds). The
// keys are plain data for core/story-intro.js (absolute angles), computed from the same
// path the figure follows, so the camera never lags behind it.

/**
 * A key for a camera standing at `from` and looking at `look`. With `reach` the look point
 * moves along the same line to that distance from the camera: the view is the same, but
 * portrait (which scales distances and heights) steps back only a little.
 */
export function aimKey(t, from, look, { reach } = {}) {
  if (reach) {
    const d = Math.hypot(...look.map((v, i) => v - from[i]));
    look = from.map((v, i) => v + (look[i] - v) * reach / d);
  }
  const dx = from[0] - look[0], dz = from[2] - look[2];
  return { t, look: [...look], angle: Math.atan2(dx, dz), distance: Math.hypot(dx, dz), height: from[1] - look[1] };
}

export const mix3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

/**
 * A smooth path through `points` (a uniform Catmull-Rom spline, sampled finely) that a
 * figure follows at an even speed: core/path-mover.js over the samples. THREE-free, so
 * the scene's camera keys can read the same positions at load time.
 */
export function createSplinePath(points, { samples = 16 } = {}) {
  const p = [points[0], ...points, points.at(-1)];
  const line = [];
  for (let i = 1; i < p.length - 2; i++) for (let s = 0; s < samples; s++) {
    const u = s / samples, u2 = u * u, u3 = u2 * u;
    line.push(p[i].map((_, c) => .5 * (2 * p[i][c] + (p[i + 1][c] - p[i - 1][c]) * u
      + (2 * p[i - 1][c] - 5 * p[i][c] + 4 * p[i + 1][c] - p[i + 2][c]) * u2
      + (3 * p[i][c] - p[i - 1][c] - 3 * p[i + 1][c] + p[i + 2][c]) * u3)));
  }
  line.push([...points.at(-1)]);
  const mover = createPathMover(line, { smoothing: .8 });
  return {
    length: mover.length,
    /** Position, heading and pitch (radians, nose up positive) at u in [0, 1]. */
    progress(u) {
      const q = mover.progress(u), a = mover.at(u * mover.length - .4).position, b = mover.at(u * mover.length + .4).position;
      return { ...q, pitch: Math.atan2(b[1] - a[1], Math.hypot(b[0] - a[0], b[2] - a[2])) };
    },
  };
}

/**
 * A scene's normal pose with the duckling at its centre (user, 2026-12-21: "Ugly Duck menjadi
 * pusat kamera"): the camera orbits round `look` (where he ends the opening) instead of
 * turning in place. It stands toward `from` (the side the shot is composed from), at
 * `distance` (default: from's own) and `height` above `look` (default: from's own height);
 * the user asked for it a little further back (2026-12-21), so most scenes pass a distance.
 * `turnRange` (degrees either way, [-, +]) limits the turn where scenery or walls stand
 * close behind him; without it he can be seen from every side.
 */
export function heroPose(look, from, { distance, height, turnRange, lookUp = 22 } = {}) {
  const dx = from[0] - look[0], dz = from[2] - look[2], d = Math.hypot(dx, dz);
  const reach = distance ?? d;
  return {
    position: [look[0] + dx / d * reach, look[1] + (height ?? from[1] - look[1]), look[2] + dz / d * reach],
    target: [...look],
    framing: { verticalFov: 55, maxDistanceScale: 1 },
    // Dragging up tips the view up to `lookUp` degrees above the horizon (the camera keeps its
    // height): treetops and sky, not only sky (user, 2026-12-21: "bisa dongak lebih keatas").
    lookUpLimit: lookUp,
    ...(turnRange && { turnRange: turnRange.map(deg => deg * Math.PI / 180) }),
  };
}
