// The warehouse hall: a doll's house open at the front, a floor with a grid of marker
// stickers for the robots, tall racks at the back and a yellow line for the visitors.
export const STORE = Object.freeze({ half: 9, back: -7.4, front: 9.4, height: 8 });
export const CELL = 2.4;
export const LINE = 3.05;

export function createWarehouse(THREE, scene, kit) {
  const hall = kit.group(scene, 'Warehouse hall'), own = kit.shapes(kit.group(hall, 'Hall parts', .0037, .0023, .0029)), { half: H, back: B, front: F, height: T } = STORE;
  for (let i = 0; i < 10; i++) for (let j = 0; j < 9; j++) own.box((i + j) % 2 ? 0x8f9cb4 : 0x99a6bc, -H + .9 + i * 1.8, -.1, B + .93 + j * 1.87, 1.78, .2, 1.85);
  // The stickers the robots read, and faint ways between them.
  for (const x of [-4.8, -2.4, 0, 2.4, 4.8]) { own.box(0x6fb0f0, x, .004, -1.7, .05, .006, 6.6); for (const z of [-4.8, -2.4, 0]) { own.box(0xf6f7fa, x, .011, z, .34, .008, .34); own.box(0x1d222b, x - .07, .017, z - .06, .09, .006, .14); own.box(0x1d222b, x + .08, .017, z + .05, .07, .006, .18); } }
  for (const z of [-4.8, -2.4, 0, 1.4]) own.box(0x6fb0f0, 0, .006, z, 9.7, .006, .05);
  for (let i = 0; i < 26; i++) own.box(i % 2 ? 0x2a2f3a : 0xffd23a, -H + .35 + i * .7, .012, LINE, .7, .012, .16);
  own.box(0x3c4a6a, 0, T / 2, B - .2, H * 2 + .8, T, .4);
  for (const side of [-1, 1]) own.box(0x45547a, side * (H + .2), T / 2, (B + F) / 2, .4, T, F - B);
  own.box(0x2f3a55, 0, T + .3, (B + F) / 2, H * 2 + .8, .2, F - B);
  // Tall racks along the back and sides, loaded with parcels.
  const card = [0xd9a566, 0xc8904e, 0xe6bb80, 0x9fb8d8];
  for (let x = -8; x <= 8; x += 3.2) for (const dx of [-1.5, 1.5]) own.box(0x3f7ac8, x + dx, 2.9, B + .75, .12, 5.8, .12);
  for (const y of [1.2, 2.6, 4, 5.4]) { own.box(0xff8a1f, 0, y, B + .75, H * 2 - .6, .1, .9); for (let i = 0; i < 17; i++) { const n = i + Math.round(y * 3), h = .5 + (n % 3) * .2; if (n % 6 !== 0) own.box(card[n % 4], -8 + i, y + .05 + h / 2, B + .72, .72, h, .7); } }
  for (const x of [-5, 0, 5]) { own.pipe(0x1d222b, x, T - .5, -2, .03, .03, 1, 6); own.cone(0x6fb0f0, x, T - 1.15, -2, .6, .45, 16); own.ball(0xfff2a0, x, T - 1.4, -2, .18); }
}
