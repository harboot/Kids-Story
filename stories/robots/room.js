import { createOutside, sideFrame, wallWithHoles } from '../../core/outside.js';
import { TAU } from './props.js';

// Raka's living room, closed on all four sides so the camera can turn all the way round inside it: big
// windows on the garden, a door, a sofa, a low deck with a ramp on the left (the cleaning robot's "edge") and a rug.
export const ROOM = Object.freeze({ half: 9, back: -8.4, front: 8, height: 8 });
export const DECK = Object.freeze({ left: -8.8, right: -4.3, back: -3.4, front: .2, ramp: 2.6, height: .55 });
/** The openings in the walls: { c, y, w, h } (core/outside.js). */
export const ROOM_WINDOWS = Object.freeze({ back: Object.freeze({ c: .2, y: 3.9, w: 8.4, h: 5 }), left: Object.freeze({ c: .4, y: 3.9, w: 7, h: 4.6 }), right: Object.freeze({ c: 2.8, y: 3.9, w: 6, h: 4.6 }), front: Object.freeze({ c: -2.6, y: 3.9, w: 6, h: 4.6 }) });
const WALL = 0xffe2bd, TRIM = 0x3fb0a8, WHITE = 0xfffaf0, WOOD = 0xc08a58;

export function createRoom(THREE, scene, kit) {
  const room = kit.group(scene, 'Living room'), own = kit.shapes(room), { half: H, back: B, front: F, height: T } = ROOM;
  // Floorboards and a round rug.
  for (let i = 0; i < 25; i++) for (let j = 0; j < 5; j++) own.box([0xd8a468, 0xe2b27a, 0xcb965a, 0xe8bc86][(i * 3 + j) % 4], -H + .37 + i * .74, -.1, B + 1.65 + j * 3.3 - (i % 3) * .12, .72, .2, 3.27);
  for (const [tint, r, y] of [[0x58b4d8, 3.3, .008], [0xfff2d8, 2.95, .014], [0xffb0a0, 2.55, .02], ]) own.pipe(tint, -.2, y, -.2, r, r, .012, 40);
  // Walls and ceiling.
  wallWithHoles(own, WALL, 'x', { at: B - .2, from: -H - .4, to: H + .4, height: T, holes: [ROOM_WINDOWS.back] });
  for (const side of [-1, 1]) { const hole = side < 0 ? ROOM_WINDOWS.left : ROOM_WINDOWS.right; wallWithHoles(own, WALL, 'z', { at: side * (H + .2), from: B, to: F, height: T, holes: [hole] }); sideFrame(own, WHITE, side * (H + .2), hole); own.box(WHITE, side * (H - .05), .45, (B + F) / 2, .1, .9, F - B); own.box(TRIM, side * (H - .08), .95, (B + F) / 2, .18, .1, F - B); }
  own.box(WHITE, 0, .45, B + .05, H * 2, .9, .1); own.box(TRIM, 0, .95, B + .08, H * 2, .1, .18); own.box(WHITE, 0, T - .15, B + .06, H * 2, .3, .16);
  // The front wall: a window and a door, so that every side of the room is finished.
  wallWithHoles(own, WALL, 'x', { at: F + .2, from: -H - .4, to: H + .4, height: T, holes: [ROOM_WINDOWS.front] });
  own.box(WHITE, 0, .45, F - .05, H * 2, .9, .1); own.box(TRIM, 0, .95, F - .08, H * 2, .1, .18);
  const view = ROOM_WINDOWS.front;
  for (let i = 0; i <= 3; i++) own.box(WHITE, view.c - view.w / 2 + i * view.w / 3, view.y, F - .1, i % 3 ? .09 : .2, view.h + .2, .12); for (const k of [-.5, 0, .5]) own.box(WHITE, view.c, view.y + k * view.h, F - .12, view.w + .2, k ? .2 : .09, .12);
  own.box(TRIM, 4.4, 2.5, F - .04, 2.6, 5, .08); own.box(0xd9704a, 4.4, 2.4, F - .1, 2.2, 4.7, .06); own.ball(0xffd24a, 3.6, 2.3, F - .18, .13);
  for (const y of [1.3, 3.5]) own.box(0xc05c3a, 4.4, y, F - .14, 1.5, 1.4, .03);
  // The ceiling and a lamp in its middle.
  own.box(0xfff4e2, 0, T + .2, (B + F) / 2, H * 2 + .8, .2, F - B + .8);
  own.ball(0xfff6c0, 0, T + .02, 0, .9, .25, .9);
  // The window frame and curtains; the garden is really outside.
  createNeighbourhood(THREE, scene, kit);
  const { c, y: middle, w: wide, h: tall } = ROOM_WINDOWS.back;
  for (let i = 0; i <= 4; i++) own.box(WHITE, c - wide / 2 + i * wide / 4, middle, B + .14, i % 4 ? .09 : .2, tall + .2, .12); for (const k of [-.5, 0, .5]) own.box(WHITE, c, middle + k * tall, B + .16, wide + .2, k ? .2 : .09, .12);
  for (const side of [-1, 1]) for (let i = 0; i < 4; i++) own.pipe(i % 2 ? 0xff8a6a : 0xff9c7e, c + side * (wide / 2 + .1 + i * .2), middle - .1, B + .3, .12, .15, tall + .5, 7);
  own.pipe(WOOD, c, middle + tall / 2 + .2, B + .3, .05, .05, wide + 2, 8).rotation.z = Math.PI / 2;
  // A sofa along the right wall, pictures of robots.
  const sofa = kit.group(room, 'Sofa', H - 1.1, 0, -1.6, -Math.PI / 2), f = kit.shapes(sofa);
  f.box(0x6a8ad8, 0, .55, 0, 4, .7, 1.5); f.box(0x7a9ae8, 0, 1.3, -.6, 4, 1, .4); for (const side of [-1, 1]) f.pipe(0x6a8ad8, side * 2.05, .95, 0, .3, .3, 1.5, 12).rotation.x = Math.PI / 2;
  for (const x of [-.95, .95]) f.box(0x88a8f0, x, .99, .1, 1.8, .2, 1.2); f.ball(0xffd24a, -1.5, 1.35, -.2, .42, .42, .2); f.ball(0xff8fb4, 1.4, 1.35, -.2, .42, .42, .2);
  for (const [x, sky, paint] of [[-6.4, 0xd8f4d0, 0xf2705a], [6.6, 0xe4dcff, 0x3fb0a8]]) {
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
  own.box(WOOD, -7.3, 2.5, B + .3, 2.4, .1, .6); for (let i = 0; i < 12; i++) own.box([0xf2705a, 0x58b4d8, 0x6fcf9a, 0xffc84a, 0xa98af0][i % 5], -8.3 + i * .17, 2.55 + .28 + (i % 3) * .04, B + .3, .14, .56 + (i % 3) * .08, .4);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; own.ball(0xffd24a, -.2 + Math.sin(a) * 2.05, .03, -.2 + Math.cos(a) * 2.05, .12, .008, .12); }
}

/** What the windows show: the garden behind the house and the neighbours round it. */
function createNeighbourhood(THREE, scene, kit) {
  const out = createOutside(THREE, scene, kit.shapes, { sky: { below: 0x9fcf8a, horizon: 0xffe6c0, above: 0x6fbcf0 }, tints: [0x8fd070, 0x86c868, 0x98d67a, 0x7fc062], edge: 0xa8d49a }), { own, local } = out;
  // The garden: a picket fence, flower beds, a vegetable patch, a swing and washing on the line.
  for (let i = 0; i < 44; i++) own.box(0xffffff, -17.2 + i * .8, .5, -18, .36, 1, .1); for (const y of [.3, .75]) own.box(0xffffff, 0, y, -18.06, 35, .12, .08);
  for (const side of [-1, 1]) { for (let i = 0; i < 18; i++) own.box(0xffffff, side * 17.6, .5, -17.6 + i * .8, .1, 1, .36); for (const y of [.3, .75]) own.box(0xffffff, side * 17.66, y, -10.8, .08, .12, 14.4); }
  for (let i = 0; i < 90; i++) { const x = -9 + (i * 1.37) % 18, z = -16.9 + (i * .61) % 2.2; own.pipe(0x4f9a4a, x, .22, z, .03, .03, .44, 5); own.ball([0xff6a8a, 0xffd23a, 0xffffff, 0xb07af0, 0xff8a3a][i % 5], x, .5, z, .17, .13, .17); }
  for (let row = 0; row < 4; row++) { own.box(0x9a6a48, 10.8, .06, -9.6 - row * 1.5, 5, .14, .8); for (let i = 0; i < 7; i++) own.ball(row % 2 ? 0x6fcf6a : 0x4fae5a, 8.8 + i * .68, .3, -9.6 - row * 1.5, .3, .26, .3); }
  for (const x of [-10.4, -7.6]) own.pipe(0xc0503a, x, 1.3, -12.4, .08, .1, 2.6, 8); own.pipe(0xc0503a, -9, 2.6, -12.4, .07, .07, 3, 8).rotation.z = Math.PI / 2; for (const x of [-9.4, -8.6]) own.box(0xb89a7a, x, 1.6, -12.4, .04, 2, .04); own.box(0xffc84a, -9, .6, -12.4, 1, .1, .4);
  for (const x of [-3, 4]) own.pipe(0x8a5a38, x, 1.2, -13.6, .07, .09, 2.4, 7); own.box(0xe8e0d0, .5, 2.3, -13.6, 7, .04, .04); for (let i = 0; i < 6; i++) own.box([0xff8a6a, 0x58b4d8, 0xffffff, 0xffd24a, 0x6fcf9a, 0xb8a0f0][i], -2 + i, 1.85, -13.6, .7, .85, .05);
  for (let i = 0; i < 16; i++) own.pipe(0xe0d0b0, 2.6 * Math.sin(i * .3), .02, -9.6 - i * .5, .55, .55, .05, 9);
  // The neighbours, just over the fence on every side.
  const WALLS = [0xfff0d8, 0xf8c8a8, 0xc8e0f0, 0xf6e08a, 0xd8f0c8, 0xf0c8d8], ROOFS = [0xd8604a, 0x5a7ab0, 0xb8583a, 0x4f8a7a];
  for (let i = 0; i < 5; i++) out.house(-16 + i * 8, -23 - (i % 2), 0, { wall: WALLS[i % 6], roof: ROOFS[i % 4], h: 2.7 + (i % 3) * .5 });
  for (let i = 0; i < 4; i++) for (const side of [-1, 1]) out.house(side * 23, -12 + i * 8, side * -Math.PI / 2, { wall: WALLS[(i + side + 6) % 6], roof: ROOFS[(i + 2) % 4], h: 2.6 + (i % 3) * .5 });
  for (let i = 0; i < 5; i++) out.house(-16 + i * 8, 22 + (i % 2), Math.PI, { wall: WALLS[(i + 3) % 6], roof: ROOFS[(i + 1) % 4], h: 2.7 });
  out.trees(60, 14, 34, [0x5fae52, 0x4f9a4a, 0x74bc5a, 0x8cc460], (x, z) => !(Math.abs(x) > 19 && z > -17 && z < 17) && !(z < -19 && z > -27 && Math.abs(x) < 20) && !(z > 19 && z < 27 && Math.abs(x) < 20) && !(Math.abs(x) < 11 && z > -10.5 && z < 10.5));
  for (const [x, z] of [[-13.5, -14.6], [13.8, -15.6], [-15, -8], [15.4, -7]]) out.tree(x, z, 1.25, 0x5fae52);
  out.hills([0x8ac07a, 0x9acb88, 0x7cb48a]); out.clouds(0xffffff);
}
