// The valley: the meadow with the drone's pad, a river, round hills and the village clinic.
export const VALLEY = Object.freeze({ half: 9, back: -7, front: 8 });
export const HILLS = Object.freeze([[0, -3.4, 2.4, 2], [-4.4, -5.4, 2, 1.5], [3, -5.8, 1.8, 1.7]].map(Object.freeze)); // [x, z, radius, height]
export const CLINIC = Object.freeze({ x: 6.2, z: -3.6, half: 1.6, depth: 1.1, height: 3 });
export const PAD = Object.freeze([-4.4, 1.3]);
export const RIVER = -.5;
/** The height of the hills and the clinic at [x, z]. */
export function valleyHeight(x, z) {
  let top = 0;
  for (const [hx, hz, r, h] of HILLS) { const d = Math.hypot(x - hx, z - hz) / r; if (d < 1) top = Math.max(top, h * Math.sqrt(1 - d * d)); }
  if (Math.abs(x - CLINIC.x) < CLINIC.half + .2 && Math.abs(z - CLINIC.z) < CLINIC.depth + .2) top = Math.max(top, CLINIC.height);
  return top;
}

export function createValley(THREE, scene, kit) {
  const hall = kit.group(scene, 'Valley'), own = kit.shapes(kit.group(hall, 'Valley parts', .0037, .0023, .0029)), { half: H, back: B, front: F } = VALLEY;
  own.box(0x7cc45c, 0, -.15, (B + F) / 2, H * 2, .3, F - B);
  own.box(0x3f9fe0, 0, .012, RIVER, H * 2, .02, 1.5); for (const side of [-1, 1]) own.box(0xd9c28a, 0, .014, RIVER + side * .84, H * 2, .025, .2);
  for (let i = 0; i < 22; i++) own.box(0xbfe8ff, -H + .5 + i * .82, .027, RIVER + Math.sin(i * 2.3) * .5, .34, .008, .05);
  for (const [x, z, r, h] of HILLS) { const hill = own.ball(0x5fae4a, x, 0, z, r, h, r); hill.receiveShadow = true; for (let i = 0; i < 5; i++) { const a = i * 1.4, px = x + Math.sin(a) * r * .55, pz = z + Math.cos(a) * r * .55, y = h * Math.sqrt(1 - .3025); own.pipe(0x8a5a38, px, y + .14, pz, .05, .06, .3, 7); own.cone(i % 2 ? 0x2f7a3a : 0x3f8f46, px, y + .55, pz, .28, .65, 9); } }
  // A path from the pad to the meadow and the clinic's yard.
  for (let i = 0; i < 9; i++) own.ball(0xd9c28a, -4.4 + i * .45, .01, 1.5 + i * .24, .28, .012, .22);
  own.box(0xd9c8a8, 5.6, .016, -1.9, 3.8, .025, 1.8);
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
  // Sky hills far away, and flowers on the meadow.
  for (let i = 0; i < 6; i++) own.ball(i % 2 ? 0x8fc7a0 : 0x9fd4ac, -8 + i * 3.2, 0, B + .1, 2.4, 2.4 + (i % 3) * .6, .15);
  for (let i = 0; i < 46; i++) { const x = -8.4 + (i * 7.31) % 16.8, z = 5 + (i * 1.73) % 2.8; own.pipe(0x3f9e4a, x, .09, z, .012, .012, .18, 5); own.ball([0xffffff, 0xffd23a, 0xff8fb4][i % 3], x, .2, z, .06, .04, .06); }
}
