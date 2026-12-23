/**
 * The normal pose of every scene: the camera turns round Pak Tani, who stands at (x, z)
 * when play starts, and stays close to him (user, 2026-12-23: the main character is the
 * centre of the camera).
 */
export const farmerPose = ([x, z], options = {}) => Object.freeze({
  position: Object.freeze([x + .7, 2.75, z + 4.7]), target: Object.freeze([x, 1.35, z]), lookUpLimit: 55, ...options,
});
