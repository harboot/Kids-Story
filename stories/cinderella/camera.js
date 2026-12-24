/**
 * The normal pose of every scene: the camera turns round Cinderella, who stands at (x, z)
 * when play starts, and stays close to her.
 */
export const cinderellaPose = ([x, z], options = {}) => Object.freeze({
  position: Object.freeze([x + .66, 2.6, z + 4.44]), target: Object.freeze([x, 1.3, z]), lookUpLimit: 55, ...options,
});
