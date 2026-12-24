/**
 * The normal pose of every scene: the camera turns round Aladdin, who stands at (x, z)
 * when play starts, and stays close to him.
 */
export const aladdinPose = ([x, z], options = {}) => Object.freeze({
  position: Object.freeze([x + .7, 2.7, z + 4.6]), target: Object.freeze([x, 1.35, z]), lookUpLimit: 55, ...options,
});
