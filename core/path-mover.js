// Moves a character along a path of points at an even speed, for story actions
// (swimming, walking, carrying). `at(s)` gives the position and heading at a
// distance s along the path; `progress(u)` the same for u in [0, 1]. Headings turn
// smoothly through corners: they blend over `smoothing` units of path either side.
// Points are [x, y, z]. A closed path loops back to its first point.
export function createPathMover(points, { closed = false, smoothing = .6 } = {}) {
  if (!Array.isArray(points) || points.length < 2 || !points.every(p => Array.isArray(p) && p.length === 3 && p.every(Number.isFinite)))
    throw new TypeError('A path needs at least two [x, y, z] points');
  const path = closed ? [...points, points[0]] : points;
  const lengths = [0];
  for (let i = 1; i < path.length; i++) lengths.push(lengths[i - 1] + Math.hypot(...path[i].map((v, k) => v - path[i - 1][k])));
  const length = lengths[lengths.length - 1];
  if (!(length > 0)) throw new RangeError('A path needs some length');
  const clamp = s => (closed ? ((s % length) + length) % length : Math.max(0, Math.min(length, s)));
  function point(s) {
    s = clamp(s);
    let i = 1;
    while (i < lengths.length - 1 && lengths[i] < s) i++;
    const a = path[i - 1], b = path[i], u = (s - lengths[i - 1]) / Math.max(1e-9, lengths[i] - lengths[i - 1]);
    return a.map((v, k) => v + (b[k] - v) * u);
  }
  function heading(s) {
    const back = point(closed ? s - smoothing : Math.max(0, s - smoothing)), ahead = point(closed ? s + smoothing : Math.min(length, s + smoothing));
    const dx = ahead[0] - back[0], dz = ahead[2] - back[2];
    return Math.hypot(dx, dz) > 1e-9 ? Math.atan2(dx, dz) : 0;
  }
  const at = s => ({ position: point(s), yaw: heading(s) });
  return { length, at, progress: u => at(u * length) };
}
