import { TAU } from './props.js';

// Raka's living room: a doll's house open at the front (+z), a window, a sofa, a low deck
// with a ramp on the left (the cleaning robot's "edge") and a rug.
export const ROOM = Object.freeze({ half: 7.4, back: -6.2, front: 9, height: 6.4 });
export const DECK = Object.freeze({ left: -7.2, right: -4.3, back: -3.4, front: .2, ramp: 2.6, height: .55 });
const WALL = 0xffe2bd, TRIM = 0x3fb0a8, WHITE = 0xfffaf0, WOOD = 0xc08a58;

export function createRoom(THREE, scene, kit) {
  const room = kit.group(scene, 'Living room'), own = kit.shapes(room), { half: H, back: B, front: F, height: T } = ROOM;
  // Floorboards and a round rug.
  for (let i = 0; i < 20; i++) for (let j = 0; j < 4; j++) own.box([0xd8a468, 0xe2b27a, 0xcb965a, 0xe8bc86][(i * 3 + j) % 4], -H + .37 + i * .74, -.1, B + 1.9 + j * 3.8 - (i % 3) * .3, .72, .2, 3.77);
  for (const [tint, r, y] of [[0x58b4d8, 3.3, .008], [0xfff2d8, 2.95, .014], [0xffb0a0, 2.55, .02], [0xfff2d8, 1.2, .026]]) own.pipe(tint, -.2, y, -.2, r, r, .012, 40);
  // Walls and ceiling.
  own.box(WALL, 0, T / 2, B - .2, H * 2 + .8, T, .4);
  for (const side of [-1, 1]) { own.box(WALL, side * (H + .2), T / 2, (B + F) / 2, .4, T, F - B); own.box(WHITE, side * (H - .05), .45, (B + F) / 2, .1, .9, F - B); own.box(TRIM, side * (H - .08), .95, (B + F) / 2, .18, .1, F - B); }
  own.box(WHITE, 0, .45, B + .05, H * 2, .9, .1); own.box(TRIM, 0, .95, B + .08, H * 2, .1, .18); own.box(WHITE, 0, T - .15, B + .06, H * 2, .3, .16);
  own.box(0xfff4e2, 0, T + .3, (B + F) / 2, H * 2 + .8, .2, F - B); for (const z of [-4.6, -2, .6, 3.2]) own.box(WOOD, 0, T + .06, z, H * 2, .22, .28);
  for (let i = 0; i < 26; i++) own.ball(0xffcf9a, -H + .5 + (i * 2.93) % (H * 2 - 1), 1.6 + (i * 1.37) % 4.4, B + .02, .09, .09, .02); // wallpaper dots
  // The window with the morning sky, hills and curtains.
  own.box(0xbfe8ff, .2, 3.7, B + .03, 4.2, 2.6, .05); own.ball(0x8fc870, -.9, 2.5, B + .08, 1.5, .7, .04); own.ball(0x78b660, 1.3, 2.45, B + .1, 1.4, .6, .04);
  for (const [x, y] of [[-1, 4.4], [1.2, 4]]) for (const [d, up, r] of [[-.3, 0, .24], [0, .1, .34], [.32, 0, .22]]) own.ball(0xffffff, x + d, y + up, B + .1, r, r * .7, .03);
  for (const x of [-1.9, .2, 2.3]) own.box(WHITE, x, 3.7, B + .14, x === .2 ? .09 : .18, 2.8, .12); for (const y of [2.35, 3.7, 5.05]) own.box(WHITE, .2, y, B + .16, 4.4, y === 3.7 ? .09 : .18, .12);
  for (const side of [-1, 1]) for (let i = 0; i < 4; i++) own.pipe(i % 2 ? 0xff8a6a : 0xff9c7e, .2 + side * (2.35 + i * .2), 3.6, B + .3, .12, .15, 3.1, 7);
  own.pipe(WOOD, .2, 5.22, B + .3, .05, .05, 6.4, 8).rotation.z = Math.PI / 2;
  // A sofa along the right wall, pictures of robots.
  const sofa = kit.group(room, 'Sofa', H - 1.1, 0, -1.6, -Math.PI / 2), f = kit.shapes(sofa);
  f.box(0x6a8ad8, 0, .55, 0, 4, .7, 1.5); f.box(0x7a9ae8, 0, 1.3, -.6, 4, 1, .4); for (const side of [-1, 1]) f.pipe(0x6a8ad8, side * 2.05, .95, 0, .3, .3, 1.5, 12).rotation.x = Math.PI / 2;
  for (const x of [-.95, .95]) f.box(0x88a8f0, x, .99, .1, 1.8, .2, 1.2); f.ball(0xffd24a, -1.5, 1.35, -.2, .42, .42, .2); f.ball(0xff8fb4, 1.4, 1.35, -.2, .42, .42, .2);
  for (const [x, sky, paint] of [[-4.2, 0xd8f4d0, 0xf2705a], [4.6, 0xe4dcff, 0x3fb0a8]]) {
    own.box(WOOD, x, 3.9, B + .06, 1.5, 1.4, .08); own.box(sky, x, 3.9, B + .11, 1.3, 1.2, .04);
    own.box(paint, x, 3.7, B + .15, .55, .5, .03); own.box(paint, x, 4.17, B + .15, .42, .34, .03); for (const side of [-1, 1]) { own.ball(0xfffaf0, x + side * .1, 4.2, B + .18, .065, .065, .02); own.ball(0x33211c, x + side * .32, 3.46, B + .15, .1, .1, .03); } own.ball(0xffd24a, x, 4.45, B + .15, .06);
  }
  // The deck and its ramp.
  const { left, right, back, front, ramp, height } = DECK, w = right - left;
  own.box(0xb07c4c, (left + right) / 2, height / 2 - .02, (back + front) / 2, w, height - .04, front - back);
  for (let i = 0; i < 6; i++) own.box(i % 2 ? 0xd8a468 : 0xe2b27a, (left + right) / 2, height - .02, back + .3 + i * .6, w + .08, .06, .57);
  own.box(0xffd24a, right + .02, height - .03, (back + front) / 2, .09, .09, front - back);
  const slope = Math.atan2(height, ramp - front), long = Math.hypot(height, ramp - front);
  own.box(0xcb965a, (left + right) / 2, height / 2 - .03, (front + ramp) / 2, w, .06, long).rotation.x = slope;
  // A shelf of books beside the window.
  own.box(WOOD, -5.6, 2.5, B + .3, 2.4, .1, .6); for (let i = 0; i < 12; i++) own.box([0xf2705a, 0x58b4d8, 0x6fcf9a, 0xffc84a, 0xa98af0][i % 5], -6.6 + i * .17, 2.55 + .28 + (i % 3) * .04, B + .3, .14, .56 + (i % 3) * .08, .4);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; own.ball(0xffd24a, -.2 + Math.sin(a) * 2.05, .03, -.2 + Math.cos(a) * 2.05, .12, .008, .12); }
}
