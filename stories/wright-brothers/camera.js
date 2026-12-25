/**
 * The normal pose of every scene: the camera turns closely round the brothers, whose middle
 * is at [x, y, z] when play starts, and looks at them from a little above.
 */
export const brothersPose = ([x, y, z], options = {}) => Object.freeze({
  position: Object.freeze([x + .7, y + 1.7, z + 5.1]), target: Object.freeze([x, y, z]), lookUpLimit: 55, ...options,
});
