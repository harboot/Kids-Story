/**
 * The normal pose of every scene: the camera turns closely round Isaac, who is at
 * [x, y, z] when play starts, and looks at him from a little above.
 */
export const isaacPose = ([x, y, z], options = {}) => Object.freeze({
  position: Object.freeze([x + .7, y + 1.7, z + 4.9]), target: Object.freeze([x, y, z]), lookUpLimit: 55, ...options,
});
