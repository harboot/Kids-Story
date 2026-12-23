/**
 * The normal pose of every scene: the camera turns closely round Mila, whose middle is at
 * [x, y, z] when play starts, and looks slightly up at her, as a small animal would.
 */
export const milaPose = ([x, y, z], options = {}) => Object.freeze({
  position: Object.freeze([x + .6, y - .45, z + 5]), target: Object.freeze([x, y, z]), lookUpLimit: 60, ...options,
});
