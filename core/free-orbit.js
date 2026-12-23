// A camera that turns freely round its target in every direction: all the way round
// sideways and all the way over the top and under the bottom (a scene's `freeOrbit`).
// THREE-free, with the same interface as core/scene-orbit.js; `pose()` also gives `up`,
// because the view is upside down on the far half of a loop.
//
// `freeOrbit` is the shape the camera keeps to round a target that is wider than it is
// deep: [x, y, z], the relative reach along each axis. The scene's start position lies on
// that shape and sets its size, so the camera always stays near the target but never in it.
const TAU = Math.PI * 2;
const wrap = angle => angle - TAU * Math.round(angle / TAU);
const smooth = t => t * t * (3 - 2 * t);

export function createFreeOrbit({ position, target, freeOrbit = [1, 1, 1], turnPerWidth = Math.PI, turnPerHeight = Math.PI, damping = 5, maxSpeed = 7, minSpeed = .02 }) {
  const vector = v => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite);
  if (!vector(position) || !vector(target)) throw new TypeError('Invalid orbit pose');
  if (!vector(freeOrbit) || freeOrbit.some(n => n <= 0)) throw new RangeError('Invalid free orbit shape');
  const offset = position.map((n, i) => n - target[i]), across = Math.hypot(offset[0], offset[2]), far = Math.hypot(...offset);
  if (across < 1e-6) throw new RangeError('Orbit camera must not start above its target');
  const startYaw = Math.atan2(offset[0], offset[2]), startPitch = Math.atan2(offset[1], across);
  const shape = direction => 1 / Math.hypot(...direction.map((n, i) => n / freeOrbit[i]));
  const size = far / shape(offset.map(n => n / far));
  const speed = [0, 0], pending = [0, 0]; // sideways, up and down
  let yaw = 0, pitch = 0, holding = false, side = 1, distanceScale = 1;
  const clampSpeed = n => Math.max(-maxSpeed, Math.min(maxSpeed, n));

  function poseAt(turn, tip) {
    const a = startYaw + turn, p = startPitch + tip;
    const direction = [Math.sin(a) * Math.cos(p), Math.sin(p), Math.cos(a) * Math.cos(p)], r = reach(direction);
    return { position: direction.map((n, i) => target[i] + n * r), target: [...target], up: [-Math.sin(a) * Math.sin(p), Math.cos(p), -Math.cos(a) * Math.sin(p)] };
  }
  /** How far the camera stays from the target in a direction (a unit vector). */
  const reach = direction => shape(direction) * size * distanceScale;

  return {
    get angle() { return yaw; }, get pitch() { return pitch; }, get velocity() { return speed[0]; },
    get moving() { return holding || pending.some(Boolean) || speed.some(Boolean); },
    drag(dxPixels, width, dyPixels = 0, height = 0) {
      if (!Number.isFinite(dxPixels) || !Number.isFinite(width) || width <= 0) return false;
      // Upside down, the scene still follows the finger; the side is chosen once per drag.
      if (!holding) side = Math.cos(startPitch + pitch) < 0 ? -1 : 1;
      holding = true;
      pending[0] -= side * dxPixels / width * turnPerWidth;
      if (Number.isFinite(dyPixels) && Number.isFinite(height) && height > 0) pending[1] += dyPixels / height * turnPerHeight;
      return true;
    },
    release() { holding = false; },
    /** Turn by a fixed amount (keyboard): sideways, and over the top. */
    nudge(radians, over = 0) {
      if (Number.isFinite(radians)) yaw = wrap(yaw + radians);
      if (Number.isFinite(over)) pitch = wrap(pitch + over);
      speed[0] = speed[1] = 0;
    },
    update(dt) {
      if (!Number.isFinite(dt) || dt <= 0) return false;
      const step = [0, 0];
      if (pending.some(Boolean)) for (const i of [0, 1]) { step[i] = pending[i]; speed[i] = speed[i] * .35 + clampSpeed(pending[i] / dt) * .65; pending[i] = 0; }
      else if (holding) { speed[0] = speed[1] = 0; return false; }
      else if (!speed.some(Boolean)) return false;
      else for (const i of [0, 1]) { step[i] = speed[i] * dt; speed[i] *= Math.exp(-damping * dt); if (Math.abs(speed[i]) < minSpeed) speed[i] = 0; }
      yaw = wrap(yaw + step[0]); pitch = wrap(pitch + step[1]);
      return true;
    },
    setDistanceScale(scale) { if (Number.isFinite(scale) && scale > 0) distanceScale = scale; },
    get distanceScale() { return distanceScale; },
    reset() { yaw = pitch = 0; speed[0] = speed[1] = pending[0] = pending[1] = 0; holding = false; },
    get atHome() { return yaw === 0 && pitch === 0; },
    pose: () => poseAt(yaw, pitch),
    /** The start pose, from which every cinematic is planned. */
    home: () => poseAt(0, 0),
    reach,
  };
}

/** A far thing (a planet) is focused at this distance along the view, so the camera stays near its target. */
export const FREE_FOCUS_REACH = 12;
export function nearFocus(eye, point, size, reach = FREE_FOCUS_REACH) {
  const far = Math.hypot(...point.map((n, i) => n - eye[i]));
  if (!(far > reach * 2)) return { point, size };
  const k = reach / far;
  return { point: point.map((n, i) => eye[i] + (n - eye[i]) * k), size: size && { radius: size.radius * k, distance: size.distance * k } };
}

/**
 * Leads the camera between a free orbit and a cinematic. A cinematic is planned from the
 * orbit's start pose, where its path is known to be clear; from anywhere else (behind the
 * target, upside down) the camera first swings round the orbit's shape to join it, and
 * swings back to where the child was when it is over.
 */
export function createCinematicGuide(THREE, { seconds = 2.2 } = {}) {
  const matrix = new THREE.Matrix4(), from = new THREE.Quaternion(), to = new THREE.Quaternion(), base = new THREE.Quaternion(), before = new THREE.Quaternion(), eye = new THREE.Vector3(), look = new THREE.Vector3(), up = new THREE.Vector3();
  let level = 0, started = false;
  // Slerp that keeps to the side it began on: from exactly behind, both ways round are as
  // long, and the shortest one could change halfway.
  const lead = (a, b, k) => {
    let cos = a.dot(b);
    if (cos < -.9) { a.set(-a.x, -a.y, -a.z, -a.w); cos = -cos; }
    const angle = Math.acos(Math.min(1, cos)), sin = Math.sin(angle);
    if (sin < 1e-4) return a.copy(b);
    const p = Math.sin((1 - k) * angle) / sin, q = Math.sin(k * angle) / sin;
    return a.set(a.x * p + b.x * q, a.y * p + b.y * q, a.z * p + b.z * q, a.w * p + b.w * q).normalize();
  };
  const facing = (pose, out) => out.setFromRotationMatrix(matrix.lookAt(eye.set(...pose.position), look.set(...pose.target), up.set(...(pose.up ?? [0, 1, 0]))));
  const distance = ({ position, target }) => Math.hypot(...position.map((n, i) => n - target[i]));
  const mix = (a, b, k) => a + (b - a) * k;
  return {
    get level() { return level; },
    /** 1: on the cinematic at once (an opening); 0: on the orbit. */
    snap(value) { level = value; },
    /** `guiding`: a cinematic is playing; `home`: the orbit is at its start pose. True while the camera is on its way. */
    update(dt, guiding, home = false) {
      const next = home && !guiding ? 0 : Math.max(0, Math.min(1, level + (guiding ? dt : -dt) / seconds)), changed = next !== level;
      level = next;
      return changed;
    },
    apply(orbit, planned) {
      const pose = orbit.pose();
      if (level <= 0 || level >= 1) started = false;
      if (level <= 0) return pose;
      if (level >= 1) return { ...planned, up: [0, 1, 0] };
      const k = smooth(level);
      // Swing from the child's side to the start side, and follow the cinematic from there.
      facing(orbit.home(), base); facing(pose, from); facing(planned, to);
      if (from.dot(started ? before : base) < 0) from.set(-from.x, -from.y, -from.z, -from.w);
      before.copy(from); started = true;
      lead(from, base, k).multiply(base.invert()).multiply(to);
      const back = eye.set(0, 0, 1).applyQuaternion(from).toArray(), upward = up.set(0, 1, 0).applyQuaternion(from).toArray();
      const target = pose.target.map((n, i) => mix(n, planned.target[i], k));
      const r = mix(mix(distance(pose), distance(planned), k), orbit.reach(back), 4 * k * (1 - k));
      return { position: back.map((n, i) => target[i] + n * r), target, up: upward };
    },
  };
}
