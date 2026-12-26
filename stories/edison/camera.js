/** The normal pose: the camera turns closely round young Thomas, who is at [x, y, z] when play starts. */
export const thomasPose = ([x, y, z], options = {}) => Object.freeze({
  position: Object.freeze([x + .7, y + 1.8, z + 5.4]), target: Object.freeze([x, y, z]), lookUpLimit: 55, ...options,
});
