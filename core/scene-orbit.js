// THREE-free 360° orbit around a scene's target on the vertical axis.
// Dragging across the screen turns the scene; releasing coasts briefly to a stop.
// Dragging up or down raises or lowers the camera, and it stays there: down to
// `tiltRange` (30%) below its height above the target, and up to `tiltUp` degrees
// (20°) steeper than 30% above it.
// `turnLimit` (radians, optional) keeps the turn within ±turnLimit of the starting
// side instead of a full 360°. An optional turnRange gives signed bounds.
// With rotateInPlace, the camera pans and tilts
// from the starting position and only its look target moves; `lookUpLimit` and
// `lookDownLimit` (degrees above and below the horizon) then bound the pitch. An orbit
// (not in place) with `lookUpLimit` looks up to that pitch instead of lowering itself.
const TAU = Math.PI * 2;
const wrap = angle => ((angle % TAU) + TAU) % TAU;

export function createSceneOrbit({ position, target, turnPerWidth = Math.PI, damping = 5, maxSpeed = 7, minSpeed = .02, tiltRange = .3, tiltUp = 20, turnLimit = null, turnRange = null, rotateInPlace = false, lookUpLimit, lookDownLimit, orbitGround }) {
  const vector = v => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite);
  if (!vector(position) || !vector(target)) throw new TypeError('Invalid orbit pose');
  if (![turnPerWidth, damping, maxSpeed, minSpeed].every(n => Number.isFinite(n) && n > 0)) throw new RangeError('Invalid orbit settings');
  const dx = position[0] - target[0], dz = position[2] - target[2];
  const radius = Math.hypot(dx, dz), startAngle = Math.atan2(dx, dz);
  if (radius < 1e-6) throw new RangeError('Orbit camera must not sit above its target');
  if (turnLimit !== null && !(Number.isFinite(turnLimit) && turnLimit > 0)) throw new RangeError('Invalid orbit turn limit');
  if (turnRange !== null && !(Array.isArray(turnRange) && turnRange.length === 2 &&
      turnRange.every(Number.isFinite) && turnRange[0] < 0 && turnRange[1] > 0)) {
    throw new RangeError('Invalid orbit turn range');
  }
  const bounds = turnRange ?? (turnLimit === null ? null : [-turnLimit, turnLimit]);
  let angle = 0, velocity = 0, pending = 0, holding = false, distanceScale = 1, tilt = 0, tilted = false;
  // Full turns wrap round; a limited turn stops softly at either end.
  const turn = to => {
    if (!bounds) return wrap(to);
    const held = Math.max(bounds[0], Math.min(bounds[1], to));
    if (held !== to) velocity = 0;
    return held;
  };

  // One frame of turning; true when the angle changed.
  function step(dt) {
    if (pending !== 0) {
      angle = turn(angle + pending);
      const speed = Math.max(-maxSpeed, Math.min(maxSpeed, pending / dt));
      velocity = velocity * .35 + speed * .65;
      if (bounds && ((angle <= bounds[0] && velocity < 0) || (angle >= bounds[1] && velocity > 0))) velocity = 0;
      pending = 0;
      return true;
    }
    if (holding) { velocity = 0; return false; }
    if (velocity === 0) return false;
    angle = turn(angle + velocity * dt);
    velocity *= Math.exp(-damping * dt);
    if (Math.abs(velocity) < minSpeed) velocity = 0;
    return true;
  }

  // Optional per-scene clearance map: retain the requested view when open, and
  // shorten the orbit where a prop or slope obstructs the camera. If no eye
  // position clears the obstacle at this height, lift only as much as necessary.
  function clearEye(a, across, rise) {
    const x = Math.sin(a), z = Math.cos(a), y = target[1] + rise;
    const eyeAt = r => [target[0] + x * r, y, target[2] + z * r];
    if (!orbitGround) return eyeAt(across);
    let best, bestCost = Infinity;
    const min = Math.min(across, 1.25);
    const steps = Math.max(1, Math.ceil((across - min) / .15));
    for (let i = 0; i <= steps; i++) {
      const r = across - (across - min) * i / steps;
      const eye = eyeAt(r);
      const lift = Math.max(0, orbitGround(eye[0], eye[2]) + 1.21 - y);
      if (i === 0 && lift === 0) return eye;
      const cost = across - r + lift * 4;
      if (cost < bestCost) {
        bestCost = cost;
        best = [eye[0], y + lift, eye[2]];
      }
      if (lift === 0) break;
    }
    return best;
  }

  return {
    get angle() { return angle; },
    get turnLimit() { return turnLimit; },
    get velocity() { return velocity; },
    /** -1 (lowest) … 1 (highest). */
    get tilt() { return tilt; },
    get moving() { return holding || pending !== 0 || velocity !== 0; },
    /** dx in pixels across a view `width` pixels wide. Dragging right turns the scene right. */
    drag(dxPixels, width, dyPixels = 0, height = 0) {
      if (!Number.isFinite(dxPixels) || !Number.isFinite(width) || width <= 0) return false;
      holding = true;
      pending -= dxPixels / width * turnPerWidth;
      // Dragging down raises the camera to look from a little higher; up lowers it.
      // A drag across half the screen's height covers the whole range.
      if (Number.isFinite(dyPixels) && Number.isFinite(height) && height > 0) {
        const next = Math.max(-1, Math.min(1, tilt + dyPixels / height * 4));
        // Local change (Kids-Story): a drag straight up or down also reports a change from update().
        if (next !== tilt) { tilt = next; tilted = true; }
      }
      return true;
    },
    /** End of a drag: keep the last speed and let it coast. */
    release() { holding = false; },
    /** Turn by a fixed amount (keyboard). */
    nudge(radians) { if (Number.isFinite(radians)) { angle = turn(angle + radians); velocity = 0; } },
    update(dt) {
      if (!Number.isFinite(dt) || dt <= 0) return false;
      const turned = step(dt), retilt = tilted;
      tilted = false;
      return turned || retilt;
    },
    /** Move the camera along its view line, away from (> 1) or toward (< 1) the target. */
    setDistanceScale(scale) { if (Number.isFinite(scale) && scale > 0) distanceScale = scale; },
    get distanceScale() { return distanceScale; },
    reset() { angle = 0; velocity = 0; pending = 0; holding = false; tilt = 0; },
    pose() {
      const a = startAngle + angle, height = (position[1] - target[1]) * distanceScale, across = radius * distanceScale;
      let rise = height * (1 + tilt * tiltRange);
      if (tilt > 0 && rotateInPlace && lookUpLimit !== undefined) {
        const startPitch = Math.atan2(-height, across);
        const limit = lookUpLimit * Math.PI / 180;
        rise = -across * Math.tan(startPitch + (limit - startPitch) * tilt);
      } else if (tilt < 0 && rotateInPlace && lookDownLimit !== undefined) {
        const startPitch = Math.atan2(-height, across);
        const limit = -lookDownLimit * Math.PI / 180;
        rise = -across * Math.tan(startPitch + (limit - startPitch) * -tilt);
      } else if (tilt > 0) {
        const from = Math.atan2(height, across), to = Math.atan2(height * (1 + tiltRange), across) + tiltUp * Math.PI / 180;
        rise = across * Math.tan(Math.min(1.4, from + (to - from) * tilt));
      }
      const offset = [Math.sin(a) * across, rise, Math.cos(a) * across];
      // Local change (Kids-Story): an orbit with lookUpLimit keeps the camera's height while
      // dragging up and tips its view up instead, to lookUpLimit degrees above the horizon.
      if (!rotateInPlace && tilt < 0 && lookUpLimit !== undefined) {
        const eye = clearEye(a, across, height);
        const reach = Math.hypot(eye[0] - target[0], eye[2] - target[2]);
        const startPitch = Math.atan2(-height, across), limit = lookUpLimit * Math.PI / 180;
        const pitch = startPitch + (limit - startPitch) * -tilt;
        return { position: eye, target: [target[0], eye[1] + reach * Math.tan(pitch), target[2]] };
      }
      if (rotateInPlace) {
        const eye = [target[0] + dx * distanceScale, target[1] + height, target[2] + dz * distanceScale];
        return { position: eye, target: eye.map((coordinate, i) => coordinate - offset[i]) };
      }
      return {
        position: clearEye(a, across, rise),
        target: [...target],
      };
    },
  };
}
