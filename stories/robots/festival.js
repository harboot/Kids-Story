// The Robot Festival: a wide stage with a red curtain, strings of lamps, bunting and two
// screens at the back for the friends who are far away (under the sea and on Mars).
export const STAGE = Object.freeze({ half: 8.6, back: -6.2, front: 6.6, height: 7 });
export const SCREENS = Object.freeze([[-3.1, 3.7], [3.1, 3.7]].map(Object.freeze));
const TINTS = [0xff5a6a, 0xffd23a, 0x5ce08a, 0x6fb0f0, 0xc08af0];

export function createFestival(THREE, scene, kit) {
  const hall = kit.group(scene, 'Festival'), own = kit.shapes(kit.group(hall, 'Festival parts', .0037, .0023, .0029)), { half: H, back: B, front: F, height: T } = STAGE;
  for (let i = 0; i < 18; i++) own.box(i % 2 ? 0x8a5a48 : 0x96644e, -H + .48 + i * .955, -.15, (B + F) / 2, .94, .3, F - B);
  own.pipe(0x5a3a86, 0, .012, -.4, 3, 3, .02, 48); own.ring(0xffd23a, 0, .026, -.4, 3, .05, 60).rotation.x = Math.PI / 2;
  own.box(0x141a3a, 0, T / 2, B - .3, H * 2 + 1, T, .4);
  for (let i = 0; i < 22; i++) own.pipe(i % 2 ? 0xb02a44 : 0xc0364f, -H + .4 + i * .8, T / 2, B, .34, .42, T, 10);
  own.box(0xffd23a, 0, T - .25, B + .5, H * 2, .2, .14);
  for (let i = 0; i < 26; i++) { const x = -H + .4 + i * .66; own.cone(TINTS[i % 5], x, T - .7 - .25 * Math.sin((i % 13) / 12 * Math.PI), B + .62, .2, .42, 3).rotation.x = Math.PI; }
  for (const [x, y] of SCREENS) { own.box(0x333b49, x, y, B + .55, 2.9, 2.1, .16); own.box(x < 0 ? 0x17508c : 0xc4673f, x, y, B + .65, 2.62, 1.82, .02); }
  for (let i = 0; i < 24; i++) own.ball(TINTS[(i + 2) % 5], -H + .4 + i * .7, .14, F - .25, .1);
  for (const side of [-1, 1]) { own.box(0x262c48, side * (H - .25), 2.4, B + 1, .3, 4.8, .3); for (let i = 0; i < 3; i++) own.pipe(0x333b49, side * (H - .5), 4.4 - i * .55, B + 1.1, .14, .2, .3, 12).rotation.z = side * .9; }
}
