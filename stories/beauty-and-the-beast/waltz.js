import { HOLD } from './characters.js';

/** Puts a pair in each other's arms round [x, z], `HOLD` apart; `a` is where the leader stands seen from the middle. */
export function waltz({ belle, beast }, x, z, a) {
  const r = HOLD / 2, c = Math.cos(a) * r, s = Math.sin(a) * r;
  Object.assign(beast.travel, { x: x + c, z: z + s, yaw: Math.atan2(-c, -s) }); Object.assign(belle.travel, { x: x - c, z: z - s, yaw: Math.atan2(c, s) });
}
