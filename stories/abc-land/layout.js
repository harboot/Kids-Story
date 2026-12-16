// Where things stand round the camera in ABC Land. The camera stays at the origin
// at a child's eye height and only turns (rotateInPlace). Angles are degrees,
// clockwise seen from above, 0° being the starting view (towards -z), so 90° is to
// the right: x = d·sin θ, z = -d·cos θ.
export const EYE = 1.6;

/** A spot `distance` away at `angle` degrees, turned so its front (+z) faces the camera. */
export function around(angle, distance, y = 0) {
  const a = angle * Math.PI / 180;
  const x = Math.sin(a) * distance, z = -Math.cos(a) * distance;
  return { x, y, z, yaw: Math.atan2(-x, -z) };
}

/** Puts a group at a spot from `around`. */
export function place(object, spot) {
  object.position.set(spot.x, spot.y, spot.z);
  object.rotation.y = spot.yaw;
  return object;
}
