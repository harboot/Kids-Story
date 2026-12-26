// The sea seen from the side: the boat at the top, water that gets darker going down (the
// back wall and sides), and the seabed with sand, rocks and weeds.
export const SEA = Object.freeze({ half: 8, back: -5.4, front: 5.4, surface: 6.2, deck: 6.75 });
export const BOAT = Object.freeze({ x: -3.8, z: -3.6, halfX: 2.7, halfZ: 1.3 });
/** The top of the crane: the robot's cable hangs from here. */
export const CRANE = Object.freeze([-.2, 8.4, -1.2]);
const BANDS = [0x0b1c3f, 0x0f2a56, 0x123a70, 0x17508c, 0x1f6aa8, 0x2f88c4];

export function createSea(THREE, scene, kit) {
  const hall = kit.group(scene, 'Sea'), own = kit.shapes(kit.group(hall, 'Sea parts', .0037, .0023, .0029)), { half: H, back: B, front: F, surface: T, deck: D } = SEA;
  for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) own.box((i + j) % 2 ? 0xc9b08a : 0xbfa680, -H + 1 + i * 2, -.15, B + .9 + j * 1.8, 1.99, .3, 1.79);
  BANDS.forEach((tint, i) => { const y = (i + .5) * T / BANDS.length, h = T / BANDS.length; own.box(tint, 0, y, B - .2, H * 2 + .4, h, .4); for (const side of [-1, 1]) own.box(tint, side * (H + .2), y, (B + F) / 2, .4, h, F - B); });
  own.box(0x9fdcff, 0, T + 2, B - .25, H * 2 + .4, 4, .4);
  for (let i = 0; i < 26; i++) own.ball(i % 2 ? 0x6fc4ee : 0xbfe8ff, -H + .3 + i * .62, T, B + .1 + (i % 3) * .08, .42, .13, .18);
  for (const [x, z, r, h] of [[-6.6, -4, 1.3, 1.5], [6.4, -4.2, 1.5, 2], [3.9, -3.9, 1, 1.2], [-1.4, -4.4, 1.2, .9]]) own.ball(0x4a5a72, x, 0, z, r, h, r * .8);
  for (let i = 0; i < 16; i++) { const x = -7.4 + (i * 4.37) % 14.8, z = -4.8 + (i % 3) * .35; for (let k = 0; k < 5; k++) own.ball(i % 2 ? 0x2f8a5a : 0x3fa86a, x + Math.sin(k * 1.7 + i) * .14, .2 + k * .28, z, .11, .22, .07); }
  // The boat: hull, deck, cabin, rail and the crane that lets the robot down.
  const { x, z, halfX: w, halfZ: d } = BOAT;
  own.box(0xd9584a, x, D - .45, z, w * 2, .6, d * 2); own.box(0xffffff, x, D - .12, z, w * 2 + .12, .14, d * 2 + .12); own.box(0xc08a58, x, D - .025, z, w * 2 - .1, .05, d * 2 - .1);
  for (const side of [-1, 1]) own.cone(0xd9584a, x + side * (w + .25), D - .45, z, d * .6, .9, 4).rotation.z = -side * Math.PI / 2;
  own.box(0xfdf6ec, x - 1.7, D + .9, z - .5, 1.5, 1.8, .9); own.box(0x3f6fb8, x - 1.7, D + 1.88, z - .5, 1.7, .16, 1.05); own.box(0xbfe8ff, x - 1.7, D + 1.2, z - .03, 1, .6, .03);
  for (let i = 0; i <= 8; i++) own.pipe(0xffffff, x - w + .15 + i * (w * 2 - .3) / 8, D + .28, z - d + .08, .025, .025, .56, 6); own.box(0xffffff, x, D + .56, z - d + .08, w * 2 - .25, .05, .05);
  const [cx, cy, cz] = CRANE, foot = x + w - .3;
  own.pipe(0xffc21f, foot, D + .85, cz - 1.15, .1, .13, 1.7, 10); const reach = Math.hypot(cx - foot, 1.15), arm = own.box(0xffc21f, (cx + foot) / 2, cy, cz - .575, .14, .14, reach); arm.rotation.y = Math.atan2(cx - foot, 1.15); own.ring(0x333b49, cx, cy - .08, cz, .14, .045, 16);
}
