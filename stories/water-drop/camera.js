/**
 * The normal pose of every scene: the camera turns round Plip, who floats at (x, z) when
 * play starts, close by and low, so that the sky and the sun are in the picture.
 */
export const dropPose = ([x, z], options = {}) => Object.freeze({
  position: Object.freeze([x + .7, 2.3, z + 5.4]), target: Object.freeze([x, 1.35, z]), lookUpLimit: 60, ...options,
});
