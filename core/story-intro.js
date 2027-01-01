// THREE-free opening cinematic for a story scene, defined per scene as data.
//
// A cinematic is { duration, keys }. Each key places the camera at time `t`
// (seconds) around a look point:
//   { t, look: [x, y, z], angle, distance, height }
//   look      the point the camera looks at
//   angle     radians around the look point, relative to the orbit's own angle
//             (0 = the side the child is viewing from)
//   distance  horizontal distance from the look point
//   height    camera height above the look point
// The cinematic always ends on the orbit's normal pose at `duration`; give
// `endAngle` (a multiple of 2π, default 0) to arrive after full turns. Keys are
// joined by a smooth cubic curve, so the camera never stops between shots.
// Distances and heights scale with the orbit (portrait steps back). Dragging
// still turns the scene; a tap or drag hurries the cinematic to a quick finish.
//
// A tap cinematic (a camera moment played on a tap, see `cinematic` on a tap target
// in core/story-shell.js) sets `fromPose: true`: it starts from wherever the camera
// is (keys then begin after t = 0) and ends on the normal pose; `play(pose)` starts it from
// a pose away from the orbit (a tap during another moment), so the view never jumps. With `absolute: true` key
// angles are world angles (0 = looking from +z) rather than relative to the orbit;
// the camera takes the shorter way round to them.
const TAU = Math.PI * 2;
const wrap = a => a - TAU * Math.round(a / TAU);

export const DEFAULT_INTRO = Object.freeze({
  duration: 10,
  keys: Object.freeze([Object.freeze({ t: 0, look: [0, 1, 0], angle: TAU * .75, distance: 13.6, height: 7.7 })]),
  endAngle: 0,
});
export const INTRO_SKIP = .6;

const vector = v => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite);

export function validateIntro(intro) {
  if (!intro || !Number.isFinite(intro.duration) || intro.duration <= 0 || !Array.isArray(intro.keys) || !intro.keys.length)
    throw new TypeError('A cinematic needs a duration and keys');
  let last = intro.fromPose ? 0 : -Infinity; // a tap cinematic starts from the current pose at t = 0
  for (const key of intro.keys) {
    if (!Number.isFinite(key.t) || key.t <= last || key.t >= intro.duration || !vector(key.look) ||
        ![key.angle, key.distance, key.height].every(Number.isFinite) || key.distance < 0)
      throw new TypeError('Invalid cinematic key');
    last = key.t;
  }
  if (intro.endAngle !== undefined && (!Number.isFinite(intro.endAngle) || Math.abs(intro.endAngle / TAU - Math.round(intro.endAngle / TAU)) > 1e-9))
    throw new RangeError('endAngle must be a multiple of 2π');
  return intro;
}

// Cubic Hermite through the keys with tangents from the neighbours (Catmull-Rom
// for uneven times, limited to stay monotone); the first and last keys are at rest.
function sample(points, time) {
  const n = points.length;
  if (time <= points[0].t) return points[0].v;
  if (time >= points[n - 1].t) return points[n - 1].v;
  let i = 0;
  while (points[i + 1].t < time) i++;
  const a = points[i], b = points[i + 1], h = b.t - a.t, s = (time - a.t) / h;
  // Tangents are limited so a run of keys that only falls (or only rises) never
  // overshoots between them (monotone cubic): the camera never dips below a key.
  const tangent = j => (j === 0 || j === n - 1) ? a.v.map(() => 0)
    : points[j + 1].v.map((v, c) => {
      const before = (points[j].v[c] - points[j - 1].v[c]) / (points[j].t - points[j - 1].t);
      const after = (v - points[j].v[c]) / (points[j + 1].t - points[j].t);
      if (before * after <= 0) return 0;
      const m = (v - points[j - 1].v[c]) / (points[j + 1].t - points[j - 1].t);
      return Math.sign(m) * Math.min(Math.abs(m), 3 * Math.abs(before), 3 * Math.abs(after));
    });
  const ma = tangent(i), mb = tangent(i + 1);
  const h00 = 2 * s ** 3 - 3 * s ** 2 + 1, h10 = s ** 3 - 2 * s ** 2 + s, h01 = -2 * s ** 3 + 3 * s ** 2, h11 = s ** 3 - s ** 2;
  return a.v.map((v, c) => h00 * v + h10 * h * ma[c] + h01 * b.v[c] + h11 * h * mb[c]);
}

export function createStoryIntro(intro = DEFAULT_INTRO, { skip = INTRO_SKIP } = {}) {
  let plan = validateIntro(intro), time = Infinity, rate = 1;
  let start = null, startAngle = 0; // `play(pose)`: where a fromPose plan starts, and its last angle from the orbit's

  return {
    get active() { return time < plan.duration; },
    get duration() { return plan.duration; },
    get progress() { return Math.min(1, time / plan.duration); },
    /** Use another scene's cinematic (stops the current one). */
    setIntro(next = DEFAULT_INTRO) { plan = validateIntro(next ?? DEFAULT_INTRO); time = Infinity; },
    /**
     * Start (or restart) the cinematic from its first frame. A `fromPose` plan starts at
     * `from` ({ position, target }, what the camera shows now), or at the orbit's pose.
     */
    play(from = null) { time = 0; rate = 1; start = from && { position: [...from.position], target: [...from.target] }; startAngle = 0; },
    /** Finish quickly (about `skip` seconds) instead of cutting to the end. */
    hurry() { if (time < plan.duration) rate = Math.max(rate, (plan.duration - time) / skip); },
    stop() { time = Infinity; },
    update(dt) {
      if (time >= plan.duration || !Number.isFinite(dt) || dt <= 0) return false;
      time = Math.min(plan.duration, time + dt * rate);
      return true;
    },
    /** The camera pose for this frame, given the orbit pose and its distance scale. */
    apply({ position, target }, scale = 1) {
      if (time >= plan.duration) return { position: [...position], target: [...target] };
      const dx = position[0] - target[0], dz = position[2] - target[2];
      const base = Math.atan2(dx, dz);
      const angleOf = key => (plan.absolute ? wrap(key.angle - base) : key.angle);
      const point = key => ({ t: key.t, v: [angleOf(key), key.distance * scale, key.height * scale, ...key.look] });
      const points = plan.keys.map(point);
      if (plan.fromPose && start) {
        const sx = start.position[0] - start.target[0], sz = start.position[2] - start.target[2];
        startAngle += wrap(Math.atan2(sx, sz) - base - startAngle); // followed while the orbit turns, never flipping round
        points.unshift({ t: 0, v: [startAngle, Math.hypot(sx, sz), start.position[1] - start.target[1], ...start.target] });
      } else if (plan.fromPose) points.unshift({ t: 0, v: [0, Math.hypot(dx, dz), position[1] - target[1], ...target] });
      points.push({ t: plan.duration, v: [plan.endAngle ?? 0, Math.hypot(dx, dz), position[1] - target[1], ...target] });
      // World angles turn the short way from each key to the next (so a moment can
      // circle all the way round), and back to the normal pose the short way too.
      if (plan.absolute) for (let i = 1; i < points.length; i++) if (i < points.length - 1 || plan.endAngle === undefined) points[i].v[0] = points[i - 1].v[0] + wrap(points[i].v[0] - points[i - 1].v[0]);
      const [angle, distance, height, lx, ly, lz] = sample(points, time);
      const a = base + angle;
      return { position: [lx + Math.sin(a) * distance, ly + height, lz + Math.cos(a) * distance], target: [lx, ly, lz] };
    },
  };
}
