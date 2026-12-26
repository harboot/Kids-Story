import { TAU } from './props.js';

// The car factory: a doll's house open at the front, a conveyor from left to right and a
// safety fence between it and the visitors.
export const HALL = Object.freeze({ half: 8.4, back: -7, front: 9, height: 7.4 });
export const BELT = Object.freeze({ z: -1.6, half: 1.1, top: .6 });
export const FENCE = .75;
const WALL = 0xcfe0ea, TRIM = 0x4a6a8a, DARK = 0x333b49, STEEL = 0x97a6ba, YELLOW = 0xffd23a, BLACK = 0x2a2f3a;

export function createFactory(THREE, scene, kit) {
  const hall = kit.group(scene, 'Factory hall'), own = kit.shapes(hall), { half: H, back: B, front: F, height: T } = HALL;
  for (let i = 0; i < 12; i++) for (let j = 0; j < 8; j++) own.box((i + j) % 2 ? 0xb9c2cc : 0xaab4c0, -H + .7 + i * 1.4, -.1, B + 1 + j * 2, 1.38, .2, 1.98);
  own.box(WALL, 0, T / 2, B - .2, H * 2 + .8, T, .4);
  for (const side of [-1, 1]) { own.box(WALL, side * (H + .2), T / 2, (B + F) / 2, .4, T, F - B); own.box(TRIM, side * (H - .05), .5, (B + F) / 2, .1, 1, F - B); }
  own.box(TRIM, 0, .5, B + .05, H * 2, 1, .1);
  own.box(0xeef3f7, 0, T + .3, (B + F) / 2, H * 2 + .8, .2, F - B); for (const z of [-5, -2, 1]) own.box(STEEL, 0, T + .05, z, H * 2, .24, .3);
  // Tall windows, a pipe along the wall and hanging lamps.
  for (const x of [-5.4, -2.2, 3.8, 6.6]) { own.box(0xbfe8ff, x, 4.6, B + .03, 1.9, 2.4, .05); for (const dx of [-.95, 0, .95]) own.box(0xffffff, x + dx, 4.6, B + .1, .08, 2.5, .08); for (const y of [3.4, 4.6, 5.8]) own.box(0xffffff, x, y, B + .11, 2, .08, .08); }
  own.pipe(0xe8784c, 0, 6.4, B + .3, .16, .16, H * 2, 12).rotation.z = Math.PI / 2; for (let x = -7; x <= 7; x += 3.5) own.pipe(DARK, x, 6.4, B + .3, .2, .2, .12, 12).rotation.z = Math.PI / 2;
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
