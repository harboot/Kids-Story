import { createOutside, sideFrame, wallWithHoles } from '../../core/outside.js';
import { TAU } from './props.js';

// The car factory: a doll's house open at the front, a conveyor from left to right and a
// safety fence between it and the visitors.
export const HALL = Object.freeze({ half: 8.4, back: -7, front: 17, height: 12 });
export const BELT = Object.freeze({ z: -1.6, half: 1.1, top: .6 });
export const FENCE = .75;
/** The openings in the walls: { c, y, w, h } (core/outside.js). */
export const HALL_WINDOWS = Object.freeze({ back: Object.freeze([-5.2, 5.2].map(c => Object.freeze({ c, y: 5.4, w: 5.6, h: 6.4 }))), side: Object.freeze({ c: 4.6, y: 5.2, w: 9, h: 6.4 }) });
const WALL = 0xcfe0ea, TRIM = 0x4a6a8a, DARK = 0x333b49, STEEL = 0x97a6ba, YELLOW = 0xffd23a, BLACK = 0x2a2f3a;

export function createFactory(THREE, scene, kit) {
  const hall = kit.group(scene, 'Factory hall'), own = kit.shapes(hall), { half: H, back: B, front: F, height: T } = HALL;
  for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) own.box((i + j) % 2 ? 0xb9c2cc : 0xaab4c0, -H + .7 + i * 1.4, -.1, B + 1 + j * 2, 1.38, .2, 1.98);
  wallWithHoles(own, WALL, 'x', { at: B - .2, from: -H - .4, to: H + .4, height: T, holes: HALL_WINDOWS.back });
  for (const side of [-1, 1]) { wallWithHoles(own, WALL, 'z', { at: side * (H + .2), from: B, to: F, height: T, holes: [HALL_WINDOWS.side] }); sideFrame(own, 0xffffff, side * (H + .2), HALL_WINDOWS.side, 2); own.box(TRIM, side * (H - .05), .5, (B + F) / 2, .1, 1, F - B); }
  own.box(TRIM, 0, .5, B + .05, H * 2, 1, .1);
  own.box(0xeef3f7, 0, T + .3, (B + F) / 2, H * 2 + .8, .2, F - B); for (const z of [-5, -2, 1]) own.box(STEEL, 0, T + .05, z, H * 2, .24, .3);
  // Tall windows, a pipe along the wall and hanging lamps.
  createWorks(THREE, scene, kit);
  for (const { c: x, y, w, h } of HALL_WINDOWS.back) { for (let i = 0; i <= 3; i++) own.box(0xffffff, x - w / 2 + i * w / 3, y, B + .1, .09, h + .1, .08); for (const k of [-.5, 0, .5]) own.box(0xffffff, x, y + k * h, B + .11, w + .1, .09, .08); }
  own.pipe(0xe8784c, 0, 9.6, B + .3, .16, .16, H * 2, 12).rotation.z = Math.PI / 2; for (let x = -7; x <= 7; x += 3.5) own.pipe(DARK, x, 9.6, B + .3, .2, .2, .12, 12).rotation.z = Math.PI / 2;
  for (const x of [-4.6, 4.6]) { own.pipe(DARK, x, T - .55, -1.6, .03, .03, 1.1, 6); own.cone(0x35b5a8, x, T - 1.25, -1.6, .55, .45, 16); own.ball(0xfff2a0, x, T - 1.5, -1.6, .17); }
  // Floor lines and the safety fence.
  for (const z of [BELT.z - BELT.half - 2.3, 4.4]) for (let i = 0; i < 24; i++) own.box(i % 2 ? YELLOW : BLACK, -H + .35 + i * .7, .012, z, .7, .012, .18);
  for (let x = -5.6; x <= 5.61; x += 1.4) { own.pipe(YELLOW, x, .48, FENCE, .065, .065, .96, 10); own.ball(BLACK, x, .99, FENCE, .085); own.pipe(DARK, x, .03, FENCE, .16, .18, .06, 10); }
  for (const y of [.48, .86]) own.box(YELLOW, 0, y, FENCE, 11.2, .07, .06);
  // The conveyor: side rails, legs, rollers and the hatches in the walls.
  const { z, half, top } = BELT;
  own.box(DARK, 0, top - .09, z, H * 2, .16, half * 2);
  for (const side of [-1, 1]) own.box(STEEL, 0, top - .12, z + side * (half + .05), H * 2, .26, .1);
  for (let x = -7.6; x <= 7.7; x += 1.9) for (const side of [-1, 1]) own.box(STEEL, x, (top - .2) / 2, z + side * (half - .12), .16, top - .2, .16);
  for (let i = 0; i < 27; i++) own.pipe(0xd4dce8, -7.8 + i * .6, top - .3, z + half + .06, .09, .09, .08, 10).rotation.x = Math.PI / 2;
  for (const side of [-1, 1]) { own.box(BLACK, side * (H - .02), top + 1.15, z, .06, 2.3, half * 2 + .5); for (let i = 0; i < 9; i++) own.box(0x5a6678, side * (H - .08), top + 1.2, z - half + .12 + i * .25, .05, 2.1, .2); own.box(YELLOW, side * (H - .06), top + 2.4, z, .14, .18, half * 2 + .7); }
  // Slats on the belt that move with it.
  const slats = Array.from({ length: 24 }, () => kit.group(hall, 'Belt slat', 0, top, z));
  for (const slat of slats) kit.shapes(slat).box(0x4a5466, 0, -.004, 0, .16, .02, half * 2 - .1);
  const run = at => slats.forEach((slat, i) => { slat.position.x = -8 + ((i * (16 / 24) + at) % 16 + 16) % 16; });
  run(0);
  return { run };
}

/** The car works outside: rows of new cars, more halls, trucks, wind turbines and the town. */
function createWorks(THREE, scene, kit) {
  const out = createOutside(THREE, scene, kit.shapes, { sky: { below: 0x9fc0a0, horizon: 0xe6f4fb, above: 0x5fb0ea }, tints: [0x92c878, 0x9acf80, 0x88be70, 0xa4d488], edge: 0xb4d8b4 }), { own, local } = out;
  const PAINT = [0xe8493f, 0x3f8fd8, 0xffc21f, 0x57b85a, 0xffffff, 0xff8a1f, 0x8a6ae0, 0x35b5a8];
  // The yard round the hall and the car park behind it, full of cars in every colour.
  own.box(0xb4bcc8, 0, .015, 0, 40, .04, 34); own.box(0x9aa4b2, 0, .03, -22, 62, .06, 17);
  for (let row = 0; row < 4; row++) for (let i = 0; i < 17; i++) { const x = -26 + i * 3.25, z = -16.4 - row * 3.9; own.box(0xffffff, x - 1.62, .07, z, .1, .02, 2.8); if ((i * 3 + row) % 11) out.car(x, z, Math.PI / 2 * (row % 2 ? 1 : -1), PAINT[(i * 3 + row * 5) % 8]); }
  // Halls with saw-tooth roofs, chimneys and a water tower.
  const hall = (x, z, yaw, w, tint) => { const o = local(x, z, yaw); o.box(tint, 0, 2.4, 0, w, 4.8, 8); for (let i = 0; i < w / 2.5 - .5; i++) { const at = -w / 2 + 1.25 + i * 2.5; for (let k = 0; k < 4; k++) o.box(0x5f7f9f, at - .3 * k + .1, 5 + k * .36, 0, 2.3 - k * .58, .38, 8); } for (let i = 0; i < w / 2.5 - 1; i++) { o.box(0xbfe8ff, -w / 2 + 2 + i * 2.5, 3, 4.03, 1.6, 1.4, .06); } o.box(0xffd23a, 0, 1.1, 4.04, 2.6, 2.2, .06); };
  hall(-20, -40, .2, 20, 0xe4ebf0); hall(6, -43, 0, 22, 0xf0d8b8); hall(32, -36, -.4, 18, 0xd8e4ec); hall(-34, -8, 1.3, 18, 0xe4ebf0); hall(35, -6, -1.35, 18, 0xf0d8b8); hall(-32, 20, 1.9, 16, 0xd8e4ec); hall(33, 21, -1.9, 16, 0xe4ebf0);
  for (const [x, z] of [[-10, -47], [-6.4, -47], [22, -45]]) { for (let k = 0; k < 6; k++) own.pipe(k % 2 ? 0xffffff : 0xe8493f, x, 1.2 + k * 2.2, z, .72 - k * .05, .77 - k * .05, 2.2, 12); }
  own.ball(0x5fb0ea, 17, 9.6, -34, 2.2, 1.7, 2.2); for (let i = 0; i < 4; i++) own.pipe(0x8a93a5, 17 + Math.sin(i * TAU / 4 + .7) * 1.4, 4, -34 + Math.cos(i * TAU / 4 + .7) * 1.4, .12, .16, 8.2, 6);
  // Roads with car trucks, and a train line with new cars on it.
  for (const x of [-22, 22]) { own.box(0x7c8494, x, .04, 6, 4.4, .06, 54); for (let i = 0; i < 13; i++) own.box(0xffffff, x, .08, -19 + i * 4, .14, .02, 1.7); }
  const truck = (x, z, yaw, n) => { const o = local(x, z, yaw); o.box(PAINT[n], 3.7, 1.35, 0, 1.6, 2.1, 1.7); o.box(0x8fc8e8, 4.53, 1.7, 0, .05, .8, 1.4); for (const y of [.75, 2.2]) o.box(0x55607a, -.4, y, 0, 6.2, .16, 1.7); for (const dx of [-3.4, -.4, 2.6]) for (const dz of [-.8, .8]) o.box(0x55607a, dx, 1.5, dz, .12, 1.6, .1); for (const dx of [-2.9, -2, 1.6, 3.7]) for (const dz of [-.75, .75]) o.ball(0x2a2f3a, dx, .42, dz, .42, .42, .16); for (const [dx, y] of [[-2, .83], [1, .83], [-2, 2.28], [1, 2.28]]) { o.box(PAINT[(n + dx + y * 2 + 8 | 0) % 8], dx, y + .35, 0, 2.4, .42, 1.1); o.box(PAINT[(n + dx + y * 2 + 8 | 0) % 8], dx, y + .7, 0, 1.3, .36, 1); } };
  truck(-22.9, 2, Math.PI / 2, 0); truck(22.9, -3, -Math.PI / 2, 1); truck(-21, 19, -Math.PI / 2, 2); truck(21, 16, Math.PI / 2, 3);
  // Wind turbines on the far green hills.
  for (const [x, z, turn] of [[-44, -42, .3], [-30, -54, .9], [-14, -58, .1], [14, -58, .6], [30, -54, 1.2], [45, -40, .4], [52, -14, .8], [-52, -14, 0]]) { own.pipe(0xffffff, x, 7.5, z, .16, .36, 15, 9); const yaw = Math.atan2(-x, -z), o = local(x, z, yaw); o.ball(0xffffff, 0, 15, .3, .5, .5, .8); for (let k = 0; k < 3; k++) { const a = turn + k * TAU / 3, blade = o.box(0xffffff, Math.sin(a) * 2.6, 15 + Math.cos(a) * 2.6, .8, .4, 5, .1); blade.rotation.order = 'YXZ'; blade.rotation.z = -a; } }
  out.trees(130, 25, 58, [0x5fae52, 0x4f9a4a, 0x74bc5a], (x, z) => !(z < -12 && z > -52 && Math.abs(x) < 46) && !(Math.abs(x) < 44 && z > -20 && z < 30) && z < 56);
  for (let i = 0; i < 12; i++) for (const side of [-1, 1]) out.tree(side * 18.4, -10 + i * 3.6, .9, i % 2 ? 0x5fae52 : 0x74bc5a);
  out.hills([0x8ac07a, 0x9acb88, 0x7cb48a], 24, 3.5); out.clouds(0xffffff);
}
