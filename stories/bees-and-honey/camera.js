/**
 * The normal pose of every scene: the camera turns closely round Bibi, whose middle is at
 * [x, y, z] when play starts, from just above her, and can look up at the high places.
 */
export const bibiPose = ([x, y, z], options = {}) => Object.freeze({
  position: Object.freeze([x + .7, y + .7, z + 5.3]), target: Object.freeze([x, y, z]), lookUpLimit: 45, ...options,
});
