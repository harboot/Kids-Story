/**
 * The play camera of scenes 3 to 7: it turns round Pinocchio, who stands at (x, z) with
 * his feet at height `y` when play starts, and stays close to him (user, 2026-12-24: he is
 * the centre of the camera, and the camera is closer). `angle` is the side it starts on,
 * from +Z. It turns `reach` units from him in landscape, 1.45 times that in portrait.
 */
export function pinocchioPose({ x, y = 0, z, angle = 0, reach = 4.9 }) {
  const look = y + 1.05;
  return Object.freeze({
    position: Object.freeze([x + Math.sin(angle) * reach, look + 1.55, z + Math.cos(angle) * reach]),
    target: Object.freeze([x, look, z]),
  });
}

const wrap = angle => Math.atan2(Math.sin(angle), Math.cos(angle));
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const EASE = .55; // radians either side of a thing in which the camera glides in and out

/**
 * `orbitGround` for things that stand on the camera's path round Pinocchio at (x, z): the
 * camera glides closer to him in front of each of `things` ({ x, z, r, half? }, r with
 * room for the camera, `half` how wide it is seen from him, in radians), so it never passes through one or loses sight of him behind it. `within`
 * (optional) keeps it inside that radius of the scene's centre.
 */
export function clearRound({ x, z }, things, within = Infinity) {
  const FAR = 7.2; // a little more than the portrait distance: nothing in the way
  const caps = things.map(thing => {
    const dx = thing.x - x, dz = thing.z - z, distance = Math.hypot(dx, dz);
    return { angle: Math.atan2(dx, dz), near: distance - thing.r, half: thing.half ?? Math.asin(Math.min(1, thing.r / distance)) };
  });
  const reachAt = angle => {
    let reach = FAR;
    if (within < Infinity) { // where the line from him toward the camera leaves the circle
      const along = x * Math.sin(angle) + z * Math.cos(angle);
      reach = Math.sqrt(along * along - x * x - z * z + within * within) - along;
    }
    for (const { angle: at, near, half } of caps) {
      reach = Math.min(reach, near + (FAR - near) * smooth((Math.abs(wrap(angle - at)) - half) / EASE));
    }
    return reach;
  };
  return (px, pz) => (Math.hypot(px - x, pz - z) > reachAt(Math.atan2(px - x, pz - z)) ? 50 : -50);
}
