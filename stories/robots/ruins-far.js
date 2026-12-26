// The storm passed over the whole village: broken houses, rubble, fallen trees and leaning
// poles all the way to the hills.
import { createDome, createFloor } from '../../core/outside.js';
import { TAU } from './props.js';

const WALLS = [0xe8dcc4, 0xd9c0a0, 0xc8d0d8, 0xe0b890], ROOFS = [0xc0503a, 0xa84a3a, 0x6a7488, 0xb8763a], WOOD = [0xc08a58, 0xa8744a, 0xd9a566];
/** Where the broken houses stand: [x, z], all clear of the yard where the story happens. */
export const RUINS = Object.freeze([
  [-12, -9], [-5.5, -11], [1.5, -10], [8.5, -11.5], [13.5, -7], [-13.5, -1], [13, .5], [-12.5, 7], [12.5, 8.5], [-19, -13], [-9, -19], [2, -18], [12, -19], [20, -12], [-21, 3], [21, 5], [-18, 13], [18, 16],
  [-28, -22], [-4, -28], [17, -30], [30, -20], [-31, -6], [31, -2], [-6.5, 14], [6.5, 15], [0, 22], [-13, 24], [14, 26],
].map(Object.freeze));

export function createRuinedVillage(THREE, parent, kit) {
  createDome(THREE, parent, { below: 0x8a9a68, horizon: 0xf6b070, above: 0x7a68a8 });
  createFloor(THREE, parent, { tints: [0x8fae5a, 0x97b662, 0x87a654, 0xa0a866], edge: 0x8a9a68 });
  const s = kit.shapes(kit.group(parent, 'Village ruins', .0041, .0019, .0033));
  RUINS.forEach(([x, z], i) => {
    const wall = WALLS[i % 4], roof = ROOFS[(i + 1) % 4], w = 1.6 + (i % 3) * .3;
    s.box(0xa89880, x, .08, z, w * 2 + .4, .16, 2.8);
    for (let k = 0; k < 16; k++) s.box([0xb0704e, 0xb8a48a, 0x9a9288, 0xa84a34][(i + k) % 4], x - w + ((i + k) * 1.93) % (w * 2), .2 + (k % 3) * .07, z + 1.2 + (k % 5) * .26, .34, .13, .22).rotation.set(.3 * (k % 3 - 1), k * 1.3, .25 * (k % 4 - 1.5));
    // Walls broken off at different heights.
    for (let k = 0; k < 6; k++) { const h = .5 + ((i + k) * 1.37) % 1.9; s.box(wall, x - w + .3 + k * (w * 2 - .6) / 5, h / 2, z - 1.25, (w * 2 - .6) / 5 + .04, h, .22); }
    for (const side of [-1, 1]) for (let k = 0; k < 3; k++) { const h = .4 + ((i + k + side) * .93 + 2) % 1.5; s.box(wall, x + side * w, h / 2, z - .9 + k * .8, .22, h, .8); }
    s.box(0x3a4458, x - w * .4, .75, z - 1.12, .55, .6, .05);
    // The roof slid down, beams and bricks around.
    s.box(roof, x + w * .25, .65, z + .35, w * 1.5, .14, 1.7).rotation.set(.42, (i % 5) * .2 - .4, .2 * (i % 2 ? 1 : -1));
    for (let k = 0; k < 4; k++) s.box(WOOD[k % 3], x - w + k * w * .65, .3 + (k % 2) * .25, z + 1 + (k % 3) * .3, 1.5, .12, .14).rotation.set(0, k * 1.3 + i, .25 * (k % 2 ? 1 : -1));
    for (let k = 0; k < 11; k++) s.box(k % 2 ? 0xb8684a : wall, x + Math.sin(k * 2.4 + i) * (w + .5), .1, z + .7 + Math.cos(k * 1.7) * 1.1, .34, .18, .2).rotation.y = k + i;
  });
  // Fallen trees, trees still standing, leaning poles and loose rubble everywhere.
  for (let i = 0; i < 200; i++) {
    const a = i * 2.399, r = 9.5 + (i * 5.3) % 32, x = Math.sin(a) * r, z = Math.cos(a) * r;
    if ((z > 2 && z < 10 && Math.abs(x) < 9.5) || RUINS.some(([hx, hz]) => Math.hypot(x - hx, z - hz) < 3)) continue;
    if (i % 4 === 0) { s.pipe(0x8a5a38, x, .3, z, .18, .24, 2.6, 8).rotation.set(0, i, Math.PI / 2 - .08); s.ball(0x4f8a46, x + Math.cos(i) * 1.5, .5, z - Math.sin(i) * 1.5, .8, .55, .8); }
    else if (i % 4 === 1) { s.pipe(0x8a5a38, x, .7, z, .12, .18, 1.4, 7); s.ball(i % 8 === 1 ? 0x5f8a52 : 0x4f7a4a, x, 1.8, z, .85, .9, .85); }
    else for (let k = 0; k < 4; k++) s.box(k % 2 ? WOOD[k % 3] : 0x9aa0ac, x + Math.sin(k * 2.4) * .5, .1 + (k % 2) * .08, z + Math.cos(k * 1.9) * .5, .7 - k * .1, .14, .24).rotation.set(0, i + k, .2 * (k - 1.5));
  }
  for (const [x, z, lean] of [[-10, -5, .25], [10.5, -4, -.3], [-9.5, -13, .15], [16, -10, .45], [-16, 6, -.2]]) { const pole = s.pipe(0x6b5040, x, 1.9, z, .12, .16, 3.9, 8); pole.rotation.z = lean; s.box(0x6b5040, x - Math.sin(lean) * 1.7, 1.9 + Math.cos(lean) * 1.7, z, 1.3, .12, .12).rotation.z = lean; }
  // Hills round the valley and the low sun.
  for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, r = 58 + (i % 3) * 5; s.ball(i % 2 ? 0x6a7a68 : 0x7a8870, Math.sin(a) * r, 0, Math.cos(a) * r, 11, 5 + (i % 4) * 2, 11); }
  s.ball(0xffd26a, -34, 13, -68, 3.6, 3.6, .6);
}
