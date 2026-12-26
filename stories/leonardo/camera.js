/**
 * The normal pose of every scene: the camera turns closely round Leonardo, whose feet are
 * at [x, y, z] when play starts, and looks at his face from a little above.
 */
export const leonardoPose = ([x, y, z], options = {}) => Object.freeze({
  position: Object.freeze([x + .7, y + 2.4, z + 5.6]), target: Object.freeze([x, y + 1.1, z]), lookUpLimit: 60, ...options,
});
