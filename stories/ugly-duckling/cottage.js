import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';

// Scene 5's set: inside the old woman's cottage on a rainy autumn night. One warm room
// (x ±6, z ±5): a fireplace of field stones in the north wall, a window beside it with a
// chest under it to look out from, the door standing open in the west wall, a bed, a laid
// table, a dresser full of plates, herbs and onions under the beams. What does not move is
// painted into a few meshes (core/painter.js). Outside, by both openings, lies the night:
// the path, the pond with the moon on it, and the hills. The room is a little larger than
// the cottage looks from outside so the camera can stand inside and turn.
export const ROOM = Object.freeze({
  w: 12, d: 10, h: 5.2,
  fire: { x: -.4, z: -4.7 },
  window: { x: 3.2, z: -4.98, w: 2, h: 1.7, sill: .9 },
  chest: { x: 3.3, z: -4.36, w: 2.3, d: .85, h: .46 }, // the window seat he hops onto
  door: { x: -5.98, z: 1.5, w: 1.6, h: 3 },
  chair: { x: -2.6, z: -2.5, yaw: .75 },
  basket: { x: 3.4, z: 2.2 }, // the hen's basket, out of the camera's way
  rug: { x: -.4, z: -1.8 },
  table: { x: -4, z: 3.8 },
  dresser: { x: 5.5, z: -1 },
  bed: { x: -4.85, z: -3.3 },
  clock: { x: 1.62, y: 3.05, z: -4.8 },
});
const R = ROOM, W = R.w / 2, D = R.d / 2;

/** The height the camera must clear at (x, z): the walls (it never leaves the room) and the furniture. */
export function cottageGround(x, z) {
  if (Math.abs(x) > W - .7 || Math.abs(z) > D - .7) return 9;
  if (Math.hypot(x - R.chair.x, z - R.chair.z) < 1.4) return 2.6;
  if (Math.abs(x - R.table.x) < 1.4 && Math.abs(z - R.table.z) < 1.1) return 1.5;
  if (Math.abs(x - R.dresser.x) < .9 && Math.abs(z - R.dresser.z) < 1.8) return 4;
  if (Math.abs(x - R.fire.x) < 1.8 && z < R.fire.z + 1.4) return 5;
  if (Math.abs(x - R.bed.x) < .95 && Math.abs(z - R.bed.z) < 1.6) return 1.4;
  if (Math.abs(x - R.chest.x) < 1.2 && z < R.chest.z + .5) return .5;
  return .1;
}

// A steady "random" number from 0 to 1.
const dice = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
const WOOD = [0x6a4a34, 0x74523a, 0x624430], PLASTER = [0xe8d6b4, 0xe2cfaa, 0xecdcbc], STONE = [0x9a958a, 0xa8a294, 0x8a867c, 0xb0a690, 0x928a80];
const pick = (list, n) => list[Math.floor(dice(n) * list.length)];

export function createCottageRoom(THREE, scene, kit) {
  const room = addGroup(THREE, scene, 'Cottage room');
  const { box, round } = kit, tube = new THREE.CylinderGeometry(1, 1, 1, 10), log = new THREE.CylinderGeometry(1, 1, 1, 7), cone = new THREE.ConeGeometry(1, 1, 7);
  const lathe = points => new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), 14);
  shell(THREE, room, { box, log });
  view(THREE, room, { box, round, cone });

  const things = createPainter(THREE);
  const put = (shape, color, x, y, z, sx, sy, sz, turn = [0, 0, 0]) => things.add(shape, color, { at: [x, y, z], scale: [sx, sy, sz], turn });
  const jar = lathe([[0, 0], [.1, 0], [.13, .08], [.13, .2], [.09, .26], [.1, .3], [0, .3]]), plate = lathe([[0, 0], [.13, .01], [.24, .05], [.23, .06], [.12, .03], [0, .025]]);
  const cup = lathe([[0, 0], [.06, 0], [.085, .15], [.075, .15], [.05, .02], [0, .02]]), pot = lathe([[0, 0], [.12, 0], [.17, .3], [.19, .3], [.19, .36], [.14, .36], [0, .33]]);

  // The fireplace: field stones round an arch, a mantel with an old clock's candlesticks and a jug.
  const F = R.fire;
  put(box, 0x8f897c, F.x, 2.6, F.z - .02, 2.9, 5.2, .6);
  put(box, 0x2c2422, F.x, .85, F.z + .3, 1.6, 1.5, .06);
  for (let row = 0; row < 15; row++) for (let i = 0; i < 6; i++) {
    const y = .2 + row * .345, x = F.x - 1.28 + i * .5 + (row % 2) * .12, dx = x - F.x;
    if (Math.abs(dx) < .86 && y < 1.3 || Math.hypot(dx / .92, (y - 1.2) / .5) < 1 && y < 1.72) continue;
    const n = row * 7 + i;
    put(round, pick(STONE, n), x, y, F.z + .28, .245 + .04 * dice(n + 3), .165 + .02 * dice(n + 5), .14 + .05 * dice(n + 9), [0, 0, (dice(n + 1) - .5) * .4]);
  }
  for (let i = 0; i < 9; i++) { // the arch
    const a = Math.PI * (i / 8);
    put(box, pick(STONE, i + 60), F.x + Math.cos(a) * .95, 1.2 + Math.sin(a) * .5, F.z + .4, .24, .26, .3, [0, 0, a - Math.PI / 2]);
  }
  put(box, 0x5e4230, F.x, 2.06, F.z + .5, 2.9, .16, .62);
  for (const side of [-1, 1]) put(box, 0x5e4230, F.x + side * 1.15, 1.9, F.z + .46, .18, .22, .4);
  for (let i = 0; i < 5; i++) put(box, pick(STONE, i + 80), F.x - 1.2 + i * .6, .09, F.z + .92, .57, .18, .95);
  put(jar, 0xd8c8a8, F.x + .95, 2.14, F.z + .55, 1.25, 1.2, 1.25);
  for (const [dx, h] of [[-1.05, .34], [-.8, .24]]) {
    put(tube, 0xb08a48, F.x + dx, 2.17, F.z + .55, .09, .05, .09);
    put(tube, 0xf8efd8, F.x + dx, 2.17 + h / 2, F.z + .55, .035, h, .035);
  }
  put(box, 0x3a302c, F.x + .25, 2.32, F.z + .52, .34, .34, .05); // a small portrait of her hen
  put(box, 0xe8d090, F.x + .25, 2.32, F.z + .55, .27, .27, .01);
  put(round, 0xa8683a, F.x + .25, 2.3, F.z + .56, .08, .07, .012);
  put(round, 0xa8683a, F.x + .31, 2.37, F.z + .56, .04, .045, .012);
  // Logs on the irons, and a basket of split ones beside it.
  for (const side of [-1, 1]) put(box, 0x2e2a2a, F.x + side * .42, .3, F.z + .62, .05, .24, .7);
  for (let i = 0; i < 3; i++) put(log, [0x4a342a, 0x5a3e2e, 0x3e2c26][i], F.x, .36 + (i === 2 ? .15 : 0), F.z + .5 + (i % 2) * .24, .1, 1.05, .1, [i === 2 ? .3 : 0, (i - 1) * .2, Math.PI / 2]);
  basketOfLogs(put, { tube, log }, F.x + 2.05, F.z + 1.05);

  // The bed along the west wall: turned posts, a plump pillow, a patchwork quilt that hangs over.
  const B = R.bed;
  put(box, WOOD[0], B.x, .4, B.z, 1.5, .3, 2.9);
  for (const [dx, dz, h] of [[-.72, -1.42, 1.5], [.72, -1.42, 1.5], [-.72, 1.42, 1], [.72, 1.42, 1]]) {
    put(tube, WOOD[1], B.x + dx, h / 2, B.z + dz, .07, h, .07);
    put(round, WOOD[1], B.x + dx, h + .05, B.z + dz, .1, .1, .1);
  }
  put(box, WOOD[0], B.x, 1, B.z - 1.42, 1.4, .6, .07);
  put(box, WOOD[0], B.x, .62, B.z + 1.42, 1.4, .4, .07);
  put(box, 0xf0e6d2, B.x, .62, B.z, 1.42, .2, 2.72);
  put(round, 0xf8f2e4, B.x, .83, B.z - .98, .56, .16, .32);
  const QUILT = [0xc8604a, 0xe8c070, 0x5a8aa0, 0xf0dfc0, 0x8aa070];
  for (let i = 0; i < 4; i++) for (let k = 0; k < 5; k++) put(box, QUILT[(i * 2 + k) % 5], B.x - .54 + i * .36, .74 + .02 * dice(i * 5 + k), B.z - .42 + k * .4, .355, .08, .395);
  for (let k = 0; k < 5; k++) put(box, QUILT[(k * 2 + 1) % 5], B.x + .75, .6, B.z - .42 + k * .4, .05, .3, .395);

  // The table with a cloth, tea things and a loaf; two stools.
  const T = R.table;
  put(box, WOOD[1], T.x, 1.08, T.z, 2.2, .1, 1.4);
  for (const [dx, dz] of [[-.95, -.55], [.95, -.55], [-.95, .55], [.95, .55]]) put(box, WOOD[0], T.x + dx, .53, T.z + dz, .13, 1.06, .13);
  put(box, 0xf2e6cf, T.x, 1.135, T.z, 1.5, .02, 1.44);
  for (const side of [-1, 1]) for (let i = 0; i < 6; i++) put(box, i % 2 ? 0xc8604a : 0xf2e6cf, T.x - .625 + i * .25, 1, T.z + side * .715, .25, .3, .02);
  put(round, 0x5a8aa0, T.x - .32, 1.33, T.z, .23, .19, .23);
  put(tube, 0x4a7a90, T.x - .32, 1.52, T.z, .1, .03, .1);
  put(round, 0xe8c070, T.x - .32, 1.56, T.z, .035, .035, .035);
  put(log, 0x5a8aa0, T.x - .05, 1.36, T.z, .035, .26, .035, [0, 0, -.9]);
  put(new THREE.TorusGeometry(.1, .022, 5, 10), 0x5a8aa0, T.x - .58, 1.34, T.z, 1, 1.1, 1);
  for (const [dx, dz] of [[.1, .42], [-.7, .36]]) { put(plate, 0xf4ecdc, T.x + dx, 1.145, T.z + dz, .75, 1, .75); put(cup, 0x6a9ac8, T.x + dx, 1.16, T.z + dz, 1, 1, 1); }
  put(box, 0x8a6544, T.x + .55, 1.17, T.z + .25, .62, .04, .4);
  put(round, 0xc88a48, T.x + .52, 1.27, T.z + .25, .24, .13, .15);
  for (let i = 0; i < 3; i++) put(box, 0xe8bc78, T.x + .42 + i * .1, 1.385 - Math.abs(i - 1) * .012, T.z + .25, .02, .02, .14, [0, .4, 0]);
  put(tube, 0xb08a48, T.x + .6, 1.16, T.z - .35, .13, .03, .13);
  put(tube, 0xf8efd8, T.x + .6, 1.32, T.z - .35, .05, .3, .05);
  for (const side of [-1, 1]) {
    const x = T.x + side * .5, z = T.z - 1.02;
    put(tube, WOOD[2], x, .6, z, .3, .08, .3);
    for (let i = 0; i < 3; i++) put(log, WOOD[0], x + Math.sin(i * 2.1) * .2, .29, z + Math.cos(i * 2.1) * .2, .035, .6, .035, [-Math.cos(i * 2.1) * .2, 0, Math.sin(i * 2.1) * .2]);
  }

  // The dresser: cupboard doors with knobs below, a rack of plates, cups on hooks and jars above.
  const S = R.dresser;
  put(box, WOOD[0], S.x + .05, .95, S.z, .75, 1.9, 2.6);
  for (let i = 0; i < 3; i++) {
    put(box, 0x80593e, S.x - .34, .85, S.z - .84 + i * .84, .04, 1.3, .74);
    put(box, 0x6e4c35, S.x - .365, .85, S.z - .84 + i * .84, .02, 1, .5);
    put(round, 0xc8a050, S.x - .38, 1, S.z - .56 + i * .84, .04, .04, .04);
    put(box, 0x80593e, S.x - .34, 1.68, S.z - .84 + i * .84, .04, .24, .74);
    put(round, 0xc8a050, S.x - .38, 1.68, S.z - .84 + i * .84, .035, .035, .035);
  }
  put(box, WOOD[1], S.x, 1.94, S.z, .9, .08, 2.75);
  put(box, 0x563c2b, S.x + .32, 2.95, S.z, .12, 1.95, 2.6);
  for (const side of [-1, 1]) put(box, WOOD[0], S.x + .12, 2.95, S.z + side * 1.28, .5, 1.95, .07);
  for (let i = 0; i < 3; i++) put(box, WOOD[1], S.x + .1, 2.62 + i * .66, S.z, .5, .06, 2.6);
  for (let shelf = 0; shelf < 2; shelf++) for (let i = 0; i < 5; i++) {
    const z = S.z - 1 + i * .5;
    put(plate, [0xf4ecdc, 0x6a9ac8, 0xe8c9a0][(i + shelf) % 3], S.x + .16, 2.88 + shelf * .66, z, 1, 1, 1, [0, 0, 1.35]);
    put(round, [0x6a9ac8, 0xf4ecdc, 0xc8604a][(i + shelf) % 3], S.x + .135, 2.9 + shelf * .66, z, .015, .07, .07);
  }
  for (let i = 0; i < 5; i++) put(cup, [0xe8c070, 0xc8604a, 0x8ab0a0][i % 3], S.x - .1, 2.4, S.z - 1 + i * .5, .95, 1, .95, [0, 0, .25]);
  for (let i = 0; i < 4; i++) put(jar, [0xd8a860, 0x8ab0a0, 0xc8604a, 0xe8d8b0][i], S.x - .05, 1.98, S.z - .9 + i * .36, .95, .9 + .2 * (i % 2), .95);
  put(round, 0xc87a3a, S.x - .1, 2.13, S.z + .8, .24, .16, .24); // a pumpkin, for autumn
  put(log, 0x5a7a3a, S.x - .1, 2.3, S.z + .8, .03, .1, .03);

  // The chest under the window, with a cushion, and the geranium on the sill.
  const C = R.chest, V = R.window;
  put(box, 0x7a5538, C.x, C.h / 2 - .03, C.z, C.w, C.h - .1, C.d);
  put(box, 0x8a6344, C.x, C.h - .06, C.z, C.w + .08, .06, C.d + .06);
  put(box, 0x8aa070, C.x, C.h - .015, C.z, C.w - .1, .05, C.d - .08);
  for (const side of [-1, 1]) put(box, 0x4a3a34, C.x + side * .8, C.h / 2, C.z + C.d / 2 + .01, .1, C.h - .04, .03);
  put(box, 0xc8a050, C.x, C.h - .14, C.z + C.d / 2 + .02, .14, .12, .03);
  put(pot, 0xb8603a, V.x + .66, V.sill + .07, -D + .33, .8, .75, .8);
  for (let i = 0; i < 9; i++) put(round, [0x5d8a42, 0x4e7a3a, 0x6c9a4c][i % 3], V.x + .66 + Math.sin(i * 2.4) * .13, V.sill + .42 + (i % 3) * .06, -D + .33 + Math.cos(i * 2.4) * .1, .09, .07, .09);
  for (let i = 0; i < 6; i++) put(round, i % 2 ? 0xe8403a : 0xf06a5a, V.x + .66 + Math.sin(i * 1.9) * .12, V.sill + .6 + (i % 2) * .05, -D + .33 + Math.cos(i * 1.9) * .09, .055, .05, .055);

  // By the door: a mat, a broom, boots, and her coat, hat and lantern on pegs.
  const O = R.door;
  for (let i = 0; i < 6; i++) put(box, i % 2 ? 0xa8895a : 0x947548, -W + .5 + i * .16, .02, O.z, .15, .03, 1.25);
  put(log, 0x8a6a48, -W + .42, 1.15, O.z + 1.5, .03, 1.9, .03, [0, 0, .1]);
  put(cone, 0xc8a860, -W + .5, .3, O.z + 1.5, .2, .55, .12);
  put(tube, 0xa84a3a, -W + .47, .52, O.z + 1.5, .07, .05, .06);
  for (const dz of [-1.18, -.92]) { put(tube, 0x3e5a4a, -W + .42, .24, O.z + dz, .085, .42, .085); put(round, 0x3e5a4a, -W + .5, .08, O.z + dz, .15, .08, .09); }
  put(box, WOOD[0], -W + .2, 2.5, O.z - 1.55, .06, .12, 1.3);
  for (let i = 0; i < 3; i++) put(log, WOOD[1], -W + .28, 2.5, O.z - 2.05 + i * .5, .025, .16, .025, [0, 0, 1.2]);
  put(cone, 0x8a5a6a, -W + .33, 1.75, O.z - 2.05, .26, 1.45, .3);
  put(round, 0x8a5a6a, -W + .33, 2.35, O.z - 2.05, .14, .14, .2);
  put(tube, 0xc8a860, -W + .32, 2.46, O.z - 1.55, .28, .03, .28, [0, 0, 1.2]);
  put(round, 0xc8a860, -W + .36, 2.48, O.z - 1.55, .14, .14, .15);
  put(tube, 0xa84a3a, -W + .36, 2.48, O.z - 1.55, .155, .04, .165, [0, 0, 1.2]);

  // Under the beams: bundles of herbs, strings of onions, a copper pan.
  for (let i = 0; i < 6; i++) {
    const x = -3.6 + i * 1.5, z = i % 2 ? .8 : -.6;
    put(box, 0x8a7a5a, x, R.h - .7, z, .02, .6, .02);
    if (i % 2) for (let k = 0; k < 7; k++) put(round, k % 3 ? 0xd8a860 : 0xb06a7a, x + Math.sin(k * 2.2) * .08, R.h - .95 - k * .1, z + Math.cos(k * 2.2) * .08, .095, .085, .095);
    else for (let k = 0; k < 7; k++) put(cone, [0x6a8a4a, 0x7f9a5a, 0x9a8ab0][k % 3], x + Math.sin(k) * .07, R.h - 1.2, z + Math.cos(k) * .07, .05, .55, .05, [Math.PI - Math.cos(k) * .25, 0, -Math.sin(k) * .25]);
  }
  // Pictures on the walls, a plate rack, a shelf of jars and a stitched sampler with a swan.
  const picture = (x, y, z, turn, w, h, parts) => {
    const c = Math.cos(turn), s = Math.sin(turn), on = (shape, color, u, v, f, sx, sy, sz, roll = 0) => put(shape, color, x + u * c + f * s, y + v, z - u * s + f * c, sx, sy, sz, [0, turn, roll]);
    on(box, 0x8a5a34, 0, 0, 0, w + .16, h + .16, .05);
    for (const [shape, color, u, v, sx, sy] of parts) on(shape, color, u, v, .03, sx, sy, .015);
  };
  picture(W - .17, 2.9, -3.1, -Math.PI / 2, .95, .7, [[box, 0x9ac8dc, 0, .12, .95, .46], [box, 0x7aa85a, 0, -.2, .95, .3], [round, 0xf4f0e0, .12, -.1, .15, .08], [round, 0xf4f0e0, .25, .02, .06, .07]]);
  picture(-.2, 2.9, D - .17, Math.PI, .9, .9, [[box, 0xf0dca0, 0, 0, .9, .9], [round, 0xe8706a, -.15, .12, .13, .13], [round, 0xd85a7a, .14, .16, .12, .12], [round, 0xf0a04a, 0, .28, .1, .1], [round, 0x5a8aa0, 0, -.24, .16, .17]]);
  picture(1.9, 2.9, D - .17, Math.PI, 1.1, .75, [[box, 0x9ac4e0, 0, .1, 1.1, .55], [box, 0x7aa85a, 0, -.25, 1.1, .25], [box, 0xf0e0c0, -.1, -.08, .36, .26], [cone, 0xc8604a, -.1, .15, .28, .22]]);
  picture(-2.6, 3, D - .17, Math.PI, 1.2, .9, [[box, 0xf4ead6, 0, 0, 1.2, .9], [box, 0xc8604a, 0, .36, 1, .04], [box, 0xc8604a, 0, -.36, 1, .04], [round, 0xffffff, -.05, -.1, .28, .13], [round, 0xffffff, .24, .1, .05, .2], [round, 0xf0a04a, .32, .22, .06, .03], [box, 0x6a9ac8, 0, -.25, .9, .05]]);
  put(box, WOOD[1], W - .28, 2.98, 2.4, .3, .07, 2);
  put(box, WOOD[1], W - .18, 3.55, 2.4, .08, .07, 2);
  for (let i = 0; i < 4; i++) put(plate, i % 2 ? 0x6a9ac8 : 0xf4ecdc, W - .26, 3.27, 1.68 + i * .48, 1.02, 1, 1.02, [0, 0, 1.4]);
  put(box, WOOD[1], -3.5, 2.45, -D + .32, 1.7, .07, .36);
  for (let i = 0; i < 5; i++) put(jar, [0xd8a860, 0x8ab0a0, 0xc8604a, 0xe8d8b0, 0x9a8ab0][i], -4.15 + i * .33, 2.485, -D + .32, .95, .85 + .25 * (i % 2), .95);
  const furniture = things.mesh('Furniture', room, { side: THREE.DoubleSide });

  // The rag rug: rings of plaited colour. Checked curtains, tied back.
  const rug = createPainter(THREE), ring = new THREE.CylinderGeometry(1, 1, .01, 26);
  [0xa8503e, 0xe8c070, 0x5a8aa0, 0xf0dfc0, 0xb8604a, 0x8aa070, 0xe8c070].forEach((color, i) => rug.add(ring, color, { at: [R.rug.x, .008 + i * .004, R.rug.z], scale: [1.95 - i * .26, 1, 1.35 - i * .18] }));
  rug.mesh('Rug ground', room);
  const drapes = createPainter(THREE), fold = new THREE.CylinderGeometry(.5, .5, 1, 7, 6);
  for (const side of [-1, 1]) for (let i = 0; i < 5; i++) drapes.add(fold, (x, y) => (Math.floor((y + .5) * 6.9) % 2 ? 0xc8504a : 0xf0dcc0), { at: [V.x + side * (V.w / 2 + .05 + i * .11), V.sill + V.h / 2 + .1, -D + .26], scale: [.13, V.h + .55, .1] });
  drapes.add(log, WOOD[0], { at: [V.x, V.sill + V.h + .42, -D + .26], turn: [0, 0, Math.PI / 2], scale: [.035, V.w + 1.3, .035] });
  for (const side of [-1, 1]) drapes.add(round, WOOD[1], { at: [V.x + side * (V.w / 2 + .66), V.sill + V.h + .42, -D + .26], scale: [.07, .07, .07] });
  drapes.mesh('Curtains', room);

  // Two candle flames and the table's: they glow by themselves.
  for (const [x, y, z] of [[T.x + .6, 1.52, T.z - .35], [F.x - 1.05, 2.55, F.z + .55], [F.x - .8, 2.45, F.z + .55]]) kit.mesh(round, kit.flameGlow ??= new THREE.MeshBasicMaterial({ color: 0xffd98a }), x, y, z, .03, .065, .03, room).name = 'Candle flame';
  return { room, furniture };
}

function basketOfLogs(put, { tube, log }, x, z) {
  put(tube, 0x9a7a4a, x, .24, z, .42, .46, .36);
  for (let i = 0; i < 3; i++) put(tube, i % 2 ? 0xb8945a : 0x86683e, x, .1 + i * .15, z, .435, .05, .375);
  for (let i = 0; i < 5; i++) {
    const at = [x + (i % 3 - 1) * .2, .52 + Math.floor(i / 3) * .17, z + (i > 2 ? .03 : 0)];
    put(log, 0x6a4a34, ...at, .1, .62, .1, [Math.PI / 2, 0, (i - 2) * .1]);
    put(log, 0xd8b482, at[0], at[1], at[2] + .005, .08, .625, .08, [Math.PI / 2, 0, (i - 2) * .1]);
  }
}

/** Floorboards, plaster between old timbers, the beams overhead, the window and the open door. */
function shell(THREE, room, { box, log }) {
  const walls = createPainter(THREE), floor = createPainter(THREE), V = R.window, O = R.door;
  floor.add(box, 0x3e2c22, { at: [0, -.09, 0], scale: [R.w, .08, R.d] });
  for (let i = 0; i < 20; i++) {
    const cut = (dice(i) - .5) * 5;
    for (const [a, b] of [[-D, cut], [cut, D]]) floor.add(box, pick([0x9a7656, 0x8a684a, 0xa27e5c, 0x926f50], i * 2 + (a < cut ? 1 : 0)), { at: [-5.7 + i * .6, -.03, (a + b) / 2], scale: [.585, .06, b - a - .015] });
  }
  floor.mesh('Floor ground', room);
  // Each wall as panels round its opening: paler above, warmer and darker toward the floor.
  let n = 0;
  const panel = (x0, x1, y0, y1, along, at) => {
    const count = Math.max(1, Math.round((x1 - x0) / 1.25)), step = (x1 - x0) / count;
    for (let i = 0; i < count; i++) {
      const tone = pick(PLASTER, ++n), mid = x0 + step * (i + .5), place = along === 'x' ? [mid, (y0 + y1) / 2, at] : [at, (y0 + y1) / 2, mid];
      walls.add(box, (x, y) => (y < 0 && y0 < .1 ? 0xcdb78f : tone), { at: place, scale: along === 'x' ? [step, y1 - y0, .3] : [.3, y1 - y0, step] });
    }
  };
  panel(-W, V.x - V.w / 2, 0, R.h, 'x', -D); panel(V.x + V.w / 2, W, 0, R.h, 'x', -D);
  panel(V.x - V.w / 2, V.x + V.w / 2, 0, V.sill, 'x', -D); panel(V.x - V.w / 2, V.x + V.w / 2, V.sill + V.h, R.h, 'x', -D);
  panel(-W, W, 0, R.h, 'x', D); panel(-D, D, 0, R.h, 'z', W);
  panel(-D, O.z - O.w / 2, 0, R.h, 'z', -W); panel(O.z + O.w / 2, D, 0, R.h, 'z', -W);
  panel(O.z - O.w / 2, O.z + O.w / 2, O.h, R.h, 'z', -W);
  const beam = (x, y, z, sx, sy, sz, turn) => walls.add(box, pick(WOOD, ++n), { at: [x, y, z], scale: [sx, sy, sz], turn });
  // Posts, a rail and slanting braces on every wall; a skirting board.
  for (const side of [-1, 1]) {
    for (const x of [-W + .18, -2, 2, W - .18]) if (side > 0 || Math.abs(x) > 3 || x > 0) beam(x, R.h / 2, side * (D - .14), .22, R.h, .12);
    beam(0, R.h - .55, side * (D - .14), R.w, .18, .11);
    beam(0, .12, side * (D - .16), R.w, .24, .05);
    for (const s of [-1, 1]) beam(s * 5.1, 4.05, side * (D - .145), .14, 1.6, .09, [0, 0, s * .75]);
    for (const z of [-D + .18, 0, D - .18]) if (side > 0 || z) beam(side * (W - .14), R.h / 2, z, .12, R.h, .22);
    beam(side * (W - .14), R.h - .55, 0, .11, .18, R.d);
    for (const s of [-1, 1]) beam(side * (W - .145), 4.05, s * 4.1, .09, 1.6, .14, [-s * .75, 0, 0]);
  }
  beam(W - .16, .12, 0, .05, .24, R.d);
  for (const [a, b] of [[-D, O.z - O.w / 2], [O.z + O.w / 2, D]]) beam(-W + .16, .12, (a + b) / 2, .05, .24, b - a);
  // The ceiling boards on five heavy beams and a ridge beam along the room.
  for (let i = 0; i < 10; i++) walls.add(box, i % 2 ? 0x4a3424 : 0x523a29, { at: [0, R.h + .05, -4.5 + i], scale: [R.w, .1, .97] });
  for (let i = 0; i < 5; i++) beam(-4.8 + i * 2.4, R.h - .17, 0, .3, .34, R.d);
  beam(0, R.h - .42, 0, R.w, .2, .26);
  // The window: a frame, small panes, a deep sill. The door: posts, a lintel, a step, and the leaf of planks folded back outside.
  for (const side of [-1, 1]) beam(V.x + side * V.w / 2, V.sill + V.h / 2, -D + .14, .15, V.h + .3, .14);
  beam(V.x, V.sill + V.h, -D + .14, V.w + .5, .16, .16);
  beam(V.x, V.sill + .02, -D + .3, V.w + .5, .09, .5);
  beam(V.x, V.sill + V.h / 2, -D, .07, V.h, .07);
  beam(V.x, V.sill + V.h / 2, -D, V.w, .06, .06);
  for (const side of [-1, 1]) beam(-W + .1, O.h / 2, O.z + side * O.w / 2, .36, O.h, .16);
  beam(-W + .1, O.h + .02, O.z, .4, .2, O.w + .4);
  walls.add(box, 0xa09a8c, { at: [-W - .1, .005, O.z], scale: [.6, .05, O.w] });
  const z = O.z - O.w / 2 - .02, lean = .12;
  for (let i = 0; i < 4; i++) walls.add(box, i % 2 ? 0x5e7a72 : 0x688479, { at: [-W - .4 - i * .38, O.h / 2, z - i * .38 * lean], scale: [.37, O.h - .1, .07], turn: [0, -lean, 0] });
  for (const y of [.6, 2.3]) walls.add(box, 0x3a3434, { at: [-W - .9, y, z - .02], scale: [1.3, .09, .1], turn: [0, -lean, 0] });
  walls.add(log, 0xc8a050, { at: [-W - 1.55, 1.3, z + .02], scale: [.05, .12, .05], turn: [0, 0, Math.PI / 2] });
  // (the name keeps the shell from throwing shadows: the fire's light comes from inside)
  walls.mesh('Cottage walls scenery', room);
}

/** The night outside, unlit, once by the window and once by the door: a wet path to the pond under the moon. */
function view(THREE, room, { box, round, cone }) {
  const night = createPainter(THREE), disc = new THREE.CircleGeometry(1, 26), lying = [-Math.PI / 2, 0, 0];
  const mix = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, k))).getHex();
  night.add(new THREE.PlaneGeometry(1, 1, 1, 6), (x, y) => mix(0x4a5f88, 0x1a2440, (y + .5) * 1.5), { at: [0, 3.4, -9], scale: [19, 8, 1] });
  night.add(new THREE.PlaneGeometry(1, 1, 1, 5), (x, y) => mix(0x2c3f3c, 0x35496a, y + .5), { at: [0, -.12, -4.5], turn: lying, scale: [17, 9, 1] });
  night.add(disc, 0xfdf3cf, { at: [1.5, 4, -8.9], scale: [.5, .5, 1] });
  night.add(disc, 0x5f7199, { at: [1.5, 4, -8.95], scale: [.95, .95, 1] });
  for (const [x, y, w] of [[2.3, 3.75, 1.3], [-2.4, 4.9, 1.8], [-.6, 3.3, 1.5]]) for (const k of [-.5, 0, .5]) night.add(round, 0x33436a, { at: [x + k * w, y + .1 * Math.cos(k * 3), -8.7], scale: [w * .5, .22, .05] });
  for (const [x, w, h, color] of [[-5, 4, 1.5, 0x26345a], [3.5, 5, 1.2, 0x2a395f], [-.5, 4, .8, 0x223050]]) night.add(round, color, { at: [x, 0, -8.3], scale: [w, h, .3] });
  // The pond with the moon's path on it, reeds and dark bushes round it.
  night.add(disc, 0x6484b4, { at: [.9, -.1, -5.4], turn: lying, scale: [3, 1.7, 1] });
  night.add(disc, 0x4a6a9c, { at: [.9, -.09, -5.3], turn: lying, scale: [2.75, 1.45, 1] });
  for (let i = 0; i < 6; i++) night.add(box, 0xd8e0ea, { at: [1.3 + (dice(i) - .5) * .3, -.07, -6.4 + i * .42], scale: [.34 + .3 * dice(i + 4), .01, .07] });
  for (let i = 0; i < 16; i++) { const a = i * .39; night.add(cone, i % 2 ? 0x24403c : 0x1e3638, { at: [.9 + Math.sin(a) * 3.05, .3, -5.4 + Math.cos(a) * (Math.cos(a) > 0 ? 1.65 : 1.8)], turn: [0, 0, (dice(i) - .5) * .3], scale: [.05, .7 + .5 * dice(i + 2), .05] }); }
  for (const [x, z, s] of [[-3.6, -4.6, 1], [5, -4.4, 1.1], [-2.7, -6.4, .8], [-4.8, -2.6, .9]]) night.add(round, 0x1f3434, { at: [x, .35 * s, z], scale: [1.1 * s, .8 * s, .6 * s] });
  for (let i = 0; i < 7; i++) night.add(disc, 0x5d6c86, { at: [.15 * Math.sin(i * 2), -.1, -.55 - i * .5], turn: lying, scale: [.42 - .02 * i, .2, 1] });
  const geometry = night.geometry(), material = new THREE.MeshBasicMaterial({ vertexColors: true });
  for (const [x, z, turn] of [[R.window.x, -D - .2, 0], [-W - .2, R.door.z, Math.PI / 2]]) {
    const outside = new THREE.Mesh(geometry, material);
    outside.name = 'Night scenery';
    outside.position.set(x, 0, z); outside.rotation.y = turn;
    room.add(outside);
  }
}
