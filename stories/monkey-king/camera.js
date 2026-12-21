import { STORY_SCENE } from '../../core/story-scene.js';

/**
 * A scene's normal pose with Wukong at its centre (user, 2026-12-21: "jadikan monkey king
 * sebagai pusat kamera"): after the opening the camera orbits round `look` (where he is when
 * the opening ends) instead of round the middle of the set. It stands on the side of the
 * story's usual camera (south, STORY_SCENE.position), `distance` away and `height` above `look`.
 * `turnRange` (degrees either way, [-, +]) keeps the turn off slopes, cliffs, walls and tree
 * crowns that stand close round him; without it he can be seen from every side.
 */
export function wukongPose(look, { distance = 7.5, height = 3, turnRange } = {}) {
  const from = STORY_SCENE.position;
  const dx = from[0] - look[0], dz = from[2] - look[2], d = Math.hypot(dx, dz);
  return {
    position: [look[0] + dx / d * distance, look[1] + height, look[2] + dz / d * distance],
    target: [...look],
    ...(turnRange && { turnRange: turnRange.map(deg => deg * Math.PI / 180) }),
  };
}
