// The valley: the meadow with the drone's pad, a wide river, round hills and the village clinic.
import { createOutside } from '../../core/outside.js';
import { TAU } from './props.js';
import { BANK, createGround, groundHeight, riverZ } from './river.js';
export const VALLEY = Object.freeze({ half: 9, back: -12, front: 8 });
export const HILLS = Object.freeze([[0, -10.8, 2.6, 2], [-4.6, -11.6, 2.4, 1.6], [2.4, -13.6, 2.2, 1.8]].map(Object.freeze)); // [x, z, radius, height]
export const CLINIC = Object.freeze({ x: 6.2, z: -9.6, half: 1.6, depth: 1.1, height: 3 });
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
  own.box(0xd9c8a8, 5.6, .016, -8.05, 3.8, .025, .9);
  // The drone's pad.
  own.pipe(0x333b49, PAD[0], .035, PAD[1], 1.2, 1.25, .07, 32); own.ring(0xffd23a, PAD[0], .08, PAD[1], 1, .045, 40).rotation.x = Math.PI / 2; for (const x of [-.28, .28]) own.box(0xffffff, PAD[0] + x, .08, PAD[1], .12, .012, .7); own.box(0xffffff, PAD[0], .077, PAD[1], .5, .012, .12);
  // The clinic: white walls, a red roof, a door, windows and a red cross.
  const { x: cx, z: cz, half, depth } = CLINIC, face = cz + depth;
  own.box(0xfdf6ec, cx, 1.05, cz, half * 2, 2.1, depth * 2); own.box(0xd9584a, cx, 2.18, cz, half * 2 + .3, .18, depth * 2 + .3);
  for (const side of [-1, 1]) own.box(0xc94a3e, cx, 2.55, cz + side * .55, half * 2 + .2, .12, 1.3).rotation.x = side * .55;
  own.box(0xc94a3e, cx, 2.9, cz, half * 2 + .24, .1, .2);
  own.box(0x3f8fd8, cx, .65, face + .012, .72, 1.3, .03); own.ball(0xffd23a, cx + .22, .65, face + .04, .045);
  for (const x of [-1, 1]) { own.box(0xbfe8ff, cx + x, 1.15, face + .012, .55, .55, .03); own.box(0xffffff, cx + x, 1.15, face + .03, .06, .55, .012); own.box(0xffffff, cx + x, 1.15, face + .03, .55, .06, .012); }
  for (const x of [-.8, .8]) { own.box(0xbfe8ff, cx + x, 1.15, cz - depth - .012, .55, .55, .03); own.box(0xffffff, cx + x, 1.15, cz - depth - .03, .06, .55, .012); own.box(0xffffff, cx + x, 1.15, cz - depth - .03, .55, .06, .012); }
  for (const side of [-1, 1]) { own.box(0xbfe8ff, cx + side * (half + .012), 1.15, cz, .03, .55, .75); own.box(0xffffff, cx + side * (half + .03), 1.15, cz, .012, .55, .06); own.box(0xffffff, cx + side * (half + .03), 1.15, cz, .012, .06, .75); }
  own.box(0xffffff, cx, 1.72, face + .02, .5, .5, .03); own.box(0xe8383f, cx, 1.72, face + .045, .36, .11, .012); own.box(0xe8383f, cx, 1.72, face + .045, .11, .36, .012);
  createFarValley(THREE, scene, kit);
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
  for (let i = 0; i < 44; i++) { const x = -11 + i * .5, side = i % 2 ? 1 : -1, z = riverZ(x) + side * (BANK.half + .27), y = groundHeight(x, z); if (i % 3) for (let k = 0; k < 3; k++) own.pipe(0x4f9440, x + (k - 1) * .06, y + .25, z, .012, .016, .5, 4).rotation.z = (k - 1) * .18; else own.ball(0x9aa3ad, x, y + .06, z, .2, .12, .16); }
}

/** Beyond the meadow: two lakes the river runs between, farms, woods, wind turbines and snowy mountains. */
function createFarValley(THREE, scene, kit) {
  const out = createOutside(THREE, scene, kit.shapes, { sky: { below: 0x9fcf8a, horizon: 0xe8f8ff, above: 0x55b4f2 }, tints: [0x86cc64, 0x7cc45c, 0x74bc55], edge: 0xacd8a8, land: -.06, hole: 34 }), { own, local } = out;
  own.box(0x7cc45c, 0, -.02, 35, 66, .08, 6); // behind the camera, where the meadow ends
  for (const side of [-1, 1]) { const x = side * 45; own.pipe(0xe8d8a8, x, .07, 0, 12.4, 12.4, .06, 36); own.pipe(0x4fa8e0, x, .1, 0, 11.6, 11.6, .07, 36); for (let i = 0; i < 12; i++) own.box(0xc8ecfa, x - 7 + (i * 5.3) % 14, .15, -6 + (i * 3.7) % 12, 1.4, .03, .12); for (const [dx, dz, tint] of [[-3, -3, 0xffffff], [3, 3, 0xffd23a]]) { own.ball(0xd9584a, x + dx, .4, dz, 1.4, .4, .6); own.cone(tint, x + dx, 2.4, dz, .9, 3.2, 3); } }
  // Farms with striped fields, and villages with red roofs.
  for (const [x, z] of [[-26, -38], [-9, -43], [10, -42], [27, -39], [-46, -24], [47, -25], [-45, 24], [46, 25]]) for (let row = 0; row < 7; row++) { own.box(row % 2 ? 0xe8cc5a : 0x5fae4a, x, .1, z - 3.6 + row * 1.2, 11, .16, 1.1); for (let i = 0; i < 9; i++) own.ball(row % 2 ? 0xf4dc7a : 0x74c25a, x - 4.8 + i * 1.2, .28, z - 3.6 + row * 1.2, .42, .24, .36); }
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + .1, r = 54 + (i % 3) * 3; out.house(Math.sin(a) * r, Math.cos(a) * r, a + Math.PI, { w: 4 + i % 2, wall: [0xfdf6ec, 0xf6e08a, 0xf8d0b8][i % 3], roof: [0xd9584a, 0xc94a3e, 0x5a7ab0][i % 3] }); }
  for (const [x, z, turn] of [[-36, -44, .2], [-18, -50, .9], [2, -51, .5], [20, -50, 1.3], [38, -44, .1]]) { own.pipe(0xffffff, x, 6.5, z, .16, .34, 13, 9); const o = local(x, z, Math.atan2(-x, -z)); o.ball(0xffffff, 0, 13, .3, .46, .46, .7); for (let k = 0; k < 3; k++) { const a = turn + k * TAU / 3, blade = o.box(0xffffff, Math.sin(a) * 2.3, 13 + Math.cos(a) * 2.3, .75, .36, 4.4, .1); blade.rotation.order = 'YXZ'; blade.rotation.z = -a; } }
  out.trees(150, 36, 62, [0x2f7a3a, 0x3f8f46, 0x4fa64a], (x, z) => Math.hypot(Math.abs(x) - 45, z) > 14 && !(Math.abs(Math.abs(x) - 46) < 8 && Math.abs(Math.abs(z) - 24.5) < 6) && !(z < -33 && z > -49 && Math.abs(x) < 34) && Math.abs(Math.hypot(x, z) - 57) > 6.5);
  // Green foothills, then high mountains with snow, all round.
  out.hills([0x6fae8a, 0x86bfa0, 0x7ab892], 24, 5);
  for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, x = Math.sin(a) * 80, z = Math.cos(a) * 80, high = 15 + (i * 5.3) % 10; own.cone(i % 2 ? 0x7aa0b8 : 0x8ab0c4, x, high / 2 - .5, z, 13, high, 8); own.cone(0xf4faff, x, high * .86 - .5, z, 13 * .285, high * .285, 8); }
  out.clouds(0xffffff, 12);
}
