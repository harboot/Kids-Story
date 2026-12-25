/**
 * The normal pose of a scene: the camera turns closely round Momo, whose feet are at [x, y, z]
 * when play starts, and looks at his face from a little above.
 */
export const momoPose = ([x, y, z], options = {}) => Object.freeze({
  position: Object.freeze([x + .7, y + 2.4, z + 5.9]), target: Object.freeze([x, y + 1.15, z]), lookUpLimit: 60, ...options,
});
