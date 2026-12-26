/**
 * The normal pose of every scene: the camera turns round Nara and Bimo at [x, y, z],
 * looking from a little above and `back` away, with room for a magic door on either side.
 */
export const journeyPose = ([x, y, z], { back = 7.3, ...options } = {}) => Object.freeze({
  position: Object.freeze([x, y + 1.25 * back / 7.3, z + back]), target: Object.freeze([x, y, z]), lookUpLimit: 55, ...options,
});
