// The valley: the meadow with the drone's pad, a wide river, round hills and the village clinic.
import { createGround, groundHeight, riverZ } from './river.js';
export const VALLEY = Object.freeze({ half: 9, back: -7, front: 8 });
export const HILLS = Object.freeze([[0, -5.2, 2.6, 2], [-4.6, -6.2, 2.4, 1.6], [3, -7.4, 2.2, 1.8]].map(Object.freeze)); // [x, z, radius, height]
export const CLINIC = Object.freeze({ x: 6.2, z: -3.6, half: 1.6, depth: 1.1, height: 3 });
export const PAD = Object.freeze([-4.4, 2.5]);
/** The height of the hills and the clinic at [x, z]. */
export function valleyHeight(x, z) {
  let top = 0;
  for (const [hx, hz, r, h] of HILLS) { const d = Math.hypot(x - hx, z - hz) / r; if (d < 1) top = Math.max(top, h * Math.sqrt(1 - d * d)); }
  if (Math.abs(x - CLINIC.x) < CLINIC.half + .2 && Math.abs(z - CLINIC.z) < CLINIC.depth + .2) top = Math.max(top, CLINIC.height);
  return top;
}

export function createValley(THREE, scene, kit) {
  const hall = kit.group(scene, 'Valley'), own = kit.shapes(kit.group(hall, 'Valley parts', .0037, .0023, .0029)), { half: H, back: B, front: F } = VALLEY;
  createGround(THREE, hall);
  for (const [x, z, r, h] of HILLS) { const hill = own.ball(0x5fae4a, x, 0, z, r, h, r); hill.receiveShadow = true; for (let i = 0; i < 5; i++) { const a = i * 1.4, px = x + Math.sin(a) * r * .55, pz = z + Math.cos(a) * r * .55, y = h * Math.sqrt(1 - .3025); own.pipe(0x8a5a38, px, y + .14, pz, .05, .06, .3, 7); own.cone(i % 2 ? 0x2f7a3a : 0x3f8f46, px, y + .55, pz, .28, .65, 9); } }
  // A path from the pad to the meadow and the clinic's yard.
  for (let i = 0; i < 9; i++) own.ball(0xd9c28a, -4.4 + i * .45, .01, 3.9 + i * .06, .28, .012, .22);
  own.box(0xd9c8a8, 5.6, .016, -2.05, 3.8, .025, .9);
  // The drone's pad.
  own.pipe(0x333b49, PAD[0], .035, PAD[1], 1.2, 1.25, .07, 32); own.ring(0xffd23a, PAD[0], .08, PAD[1], 1, .045, 40).rotation.x = Math.PI / 2; for (const x of [-.28, .28]) own.box(0xffffff, PAD[0] + x, .08, PAD[1], .12, .012, .7); own.box(0xffffff, PAD[0], .081, PAD[1], .5, .012, .12);
  // The clinic: white walls, a red roof, a door, windows and a red cross.
  const { x: cx, z: cz, half, depth } = CLINIC, face = cz + depth;
  own.box(0xfdf6ec, cx, 1.05, cz, half * 2, 2.1, depth * 2); own.box(0xd9584a, cx, 2.18, cz, half * 2 + .3, .18, depth * 2 + .3);
  for (const side of [-1, 1]) own.box(0xc94a3e, cx, 2.55, cz + side * .55, half * 2 + .2, .12, 1.3).rotation.x = side * .55;
  own.box(0xc94a3e, cx, 2.9, cz, half * 2 + .24, .1, .2);
  own.box(0x3f8fd8, cx, .65, face + .012, .72, 1.3, .03); own.ball(0xffd23a, cx + .22, .65, face + .04, .045);
  for (const x of [-1, 1]) { own.box(0xbfe8ff, cx + x, 1.15, face + .012, .55, .55, .03); own.box(0xffffff, cx + x, 1.15, face + .03, .06, .55, .012); own.box(0xffffff, cx + x, 1.15, face + .03, .55, .06, .012); }
  own.box(0xffffff, cx, 1.72, face + .02, .5, .5, .03); own.box(0xe8383f, cx, 1.72, face + .045, .36, .11, .012); own.box(0xe8383f, cx, 1.72, face + .045, .11, .36, .012);
  // Mountains on the horizon, so the land reaches the sky all round.
  for (let i = 0; i < 17; i++) { const x = -40 + i * 5, h = 5 + (i * 3.7) % 4; own.cone(i % 2 ? 0x6fae8a : 0x86bfa0, x, h / 2, -34 - (i % 3) * 2, 5.5, h, 7); own.cone(0xf4faff, x, h * .9, -34 - (i % 3) * 2, 1.12, h * .2, 7); }
  for (const side of [-1, 1]) for (let i = 0; i < 9; i++) own.cone(i % 2 ? 0x5fa06a : 0x74b080, side * (36 + (i % 2) * 3), 2, -28 + i * 6, 5, 4 + (i % 3), 7);
  // Trees, bushes, far houses and flowers over the whole map, clear of the river and the story.
  const busy = (x, z) => groundHeight(x, z) < 0 || groundHeight(x, z + .8) < 0 || groundHeight(x, z - .8) < 0 || (Math.abs(x) < 9.4 && z > B && z < 6) || HILLS.some(([hx, hz, r]) => Math.hypot(x - hx, z - hz) < r + .5);
  for (let i = 0; i < 260; i++) {
    const x = -32 + (i * 17.31) % 64, z = -28 + (i * 11.77) % 46;
    if (busy(x, z) || (z > 7 && Math.abs(x) < 9)) continue;
    own.pipe(0x8a5a38, x, .3, z, .09, .12, .6, 6); if (i % 3) own.cone(i % 2 ? 0x2f7a3a : 0x3f8f46, x, 1.15, z, .55, 1.4, 8); else own.ball(0x4fa64a, x, 1, z, .62, .58, .62);
  }
  for (const [x, z] of [[-14, -9], [-17, -5.5], [13, -10], [16, -6], [-12, 8], [14, 7]]) { own.box(0xfdf6ec, x, .7, z, 1.8, 1.4, 1.4); own.cone(0xd9584a, x, 1.9, z, 1.5, 1, 4).rotation.y = Math.PI / 4; own.box(0x3f8fd8, x, .45, z + .72, .4, .9, .04); }
  for (let i = 0; i < 90; i++) { const x = -14 + (i * 7.31) % 28, z = 5 + (i * 1.73) % 6; own.pipe(0x3f9e4a, x, .09, z, .012, .012, .18, 5); own.ball([0xffffff, 0xffd23a, 0xff8fb4][i % 3], x, .2, z, .06, .04, .06); }
  // Reeds and stones along both banks.
  for (let i = 0; i < 44; i++) { const x = -11 + i * .5, side = i % 2 ? 1 : -1, z = riverZ(x) + side * 1.72, y = groundHeight(x, z); if (i % 3) for (let k = 0; k < 3; k++) own.pipe(0x4f9440, x + (k - 1) * .06, y + .25, z, .012, .016, .5, 4).rotation.z = (k - 1) * .18; else own.ball(0x9aa3ad, x, y + .06, z, .2, .12, .16); }
}
