/**
 * The normal pose of every scene: the camera turns round Thor, who stands at (x, z) when
 * play starts, and stays close to him (user, 2026-12-23: Thor is always the centre, 40%
 * closer than first built).
 */
export const thorPose = ([x, z], options = {}) => Object.freeze({
  position: Object.freeze([x + .66, 2.7, z + 4.44]), target: Object.freeze([x, 1.35, z]), lookUpLimit: 55, ...options,
});
