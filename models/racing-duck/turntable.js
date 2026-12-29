// A camera on a sphere round a model: all the way round sideways, from just above the
// ground to almost overhead, with a little glide after a drag. THREE-free.
const clamp = (n, low, high) => Math.max(low, Math.min(high, n));

export function createTurntable({ yaw = 0, pitch = .15, lowest = .02, highest = 1.45, nearest = .55, farthest = 1.6 } = {}) {
  let zoom = 1, held = false, speed = 0;
  return {
    get yaw() { return yaw; }, get pitch() { return pitch; }, get zoom() { return zoom; },
    grab() { held = true; speed = 0; },
    /** One screen width is a full turn on a small screen; `width` is what counts as one turn. */
    drag(dx, dy, width, dt = 1 / 60) {
      const turn = -dx / width * Math.PI * 2;
      yaw += turn;
      pitch = clamp(pitch + dy / width * Math.PI * 1.4, lowest, highest);
      speed = speed * .5 + clamp(turn / Math.max(dt, .004), -6, 6) * .5;
    },
    /** `still`: the finger rested before it was lifted, so nothing glides. */
    release(still = false) { held = false; if (still) speed = 0; },
    turn(sideways, up = 0) { yaw += sideways; pitch = clamp(pitch + up, lowest, highest); speed = 0; },
    scale(factor) { zoom = clamp(zoom * factor, nearest, farthest); },
    update(dt) {
      if (held || !speed) return;
      yaw += speed * dt;
      speed *= Math.exp(-4 * dt);
      if (Math.abs(speed) < .01) speed = 0;
    },
    position(target, distance) {
      const r = distance * zoom, flat = Math.cos(pitch) * r;
      return [target[0] + Math.sin(yaw) * flat, target[1] + Math.sin(pitch) * r, target[2] + Math.cos(yaw) * flat];
    },
  };
}

/** How far the camera stands so that a model `radius` wide and `half` high from its middle fits. */
export function fitDistance(fov, aspect, radius, half) {
  const up = Math.tan(fov * Math.PI / 360), across = up * aspect;
  return Math.max(half / up, radius / across) + radius * .5;
}
