// Plain curves for flights, without three.js so that a scene's camera plan can use them.
const spline = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);

/** Starts and stops gently, with an even speed in between; `ramp` is the share of each end. */
export function glide(u, ramp = .16) {
  const t = Math.max(0, Math.min(1, u)), top = 1 / (1 - ramp);
  if (t < ramp) return top * t * t / (2 * ramp);
  if (t > 1 - ramp) return 1 - top * (1 - t) ** 2 / (2 * ramp);
  return top * (t - ramp / 2);
}

/** A smooth curve through `points`: `at(u)` is the spot at the share `u` of its length, `yaw(u)` the way it heads there (never jumping by a whole turn). */
export function createPath(points, { steps = 320 } = {}) {
  const last = points.length - 1, pick = i => points[Math.max(0, Math.min(last, i))];
  const raw = v => { const i = Math.min(last - 1, Math.floor(v)), t = v - i; return [0, 1, 2].map(k => spline(pick(i - 1)[k], pick(i)[k], pick(i + 1)[k], pick(i + 2)[k], t)); };
  const lengths = [0], spots = [raw(0)];
  for (let i = 1; i <= steps; i++) { spots.push(raw(i / steps * last)); lengths.push(lengths[i - 1] + Math.hypot(...spots[i].map((n, k) => n - spots[i - 1][k]))); }
  const length = lengths[steps], find = u => { const want = Math.max(0, Math.min(1, u)) * length; let low = 0, high = steps; while (high - low > 1) { const mid = (low + high) >> 1; if (lengths[mid] <= want) low = mid; else high = mid; } return [low, (want - lengths[low]) / (lengths[high] - lengths[low] || 1)]; };
  const at = u => { const [i, k] = find(u); return spots[i].map((n, a) => n + (spots[i + 1][a] - n) * k); };
  const yaws = []; for (let i = 0; i <= 100; i++) { const a = at(i / 100 - .012), b = at(i / 100 + .012); let yaw = Math.atan2(b[0] - a[0], b[2] - a[2]); if (i) yaw += Math.round((yaws[i - 1] - yaw) / (2 * Math.PI)) * 2 * Math.PI; yaws.push(yaw); }
  return { length, at, yaw(u) { const v = Math.max(0, Math.min(1, u)) * 100, i = Math.min(99, Math.floor(v)); return yaws[i] + (yaws[i + 1] - yaws[i]) * (v - i); } };
}
