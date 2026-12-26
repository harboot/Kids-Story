// The yard after the storm: a fallen wooden shed with one low gap, the tape visitors stay
// behind, and pipes to slither between.
export const YARD = Object.freeze({ half: 8, back: -6.4, front: 7 });
export const GAP = Object.freeze({ z: -1.8, half: .62, height: .95 });
export const POLE = Object.freeze([-3.6, .5]);
export const PIPES = Object.freeze([[1.4, 2.45], [2.2, 3.05], [3, 2.45], [3.8, 3.05]].map(Object.freeze));
export const TAPE = -.55;
const WOOD = [0xc08a58, 0xa8744a, 0xd9a566];

export function createRuins(THREE, scene, kit) {
  const hall = kit.group(scene, 'Yard'), own = kit.shapes(kit.group(hall, 'Yard parts', .0037, .0023, .0029)), { half: H, back: B, front: F } = YARD;
  for (let i = 0; i < 9; i++) for (let j = 0; j < 8; j++) own.box((i + j) % 2 ? 0x8fae5a : 0x97b662, -H + .89 + i * 1.78, -.15, B + .84 + j * 1.675, 1.77, .3, 1.66);
  own.box(0xb8936a, 0, .008, -2.8, 6.6, .02, 4.2);
  // An evening sky and the far trees.
  own.box(0xf2a56a, 0, 2.2, B - .2, H * 2, 4.4, .4); own.box(0xb06a8a, 0, 5, B - .2, H * 2, 1.4, .4); own.ball(0xffd26a, -5, 2.8, B + .02, .8, .8, .05);
  for (let i = 0; i < 9; i++) own.ball(i % 2 ? 0x4f7a4a : 0x5f8a52, -7.4 + i * 1.85, .5, B + .25, 1.1, 1 + (i % 3) * .35, .2);
  // The shed: walls of planks to the left and right of the gap, the roof slumped at the back.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) own.box(WOOD[i % 3], side * (GAP.half + .25 + i * .42), .55 - i * .02, GAP.z - (i % 2) * .08, .36, 1.1 + (i % 3) * .22, .14).rotation.z = side * (i % 2 ? .12 : -.06);
    own.box(0x8a5a38, side * (GAP.half + .09), .55, GAP.z, .18, 1.1, .2);
    for (let i = 0; i < 4; i++) own.box(WOOD[(i + 1) % 3], side * (3 + i * .05), .25 + i * .24, -2.4 - i * .5, .16, .2, 1.7).rotation.y = side * (.15 * i - .2);
  }
  for (let i = 0; i < 7; i++) own.box(WOOD[i % 3], -2.6 + i * .86, 1.35 + (i % 3) * .16, -4.7, .34, .16, 2.2).rotation.set(.5, (i % 2 ? .1 : -.14), 0);
  own.box(0x8a5a38, 0, 1.05, -4.1, 6, .18, .2).rotation.z = .07; own.box(0xc0503a, -1.6, 2, -5.3, 2.4, .12, 1.4).rotation.set(.55, 0, .14); own.box(0xc0503a, 1.7, 1.85, -5.3, 2.2, .12, 1.3).rotation.set(.55, 0, -.2);
  for (let i = 0; i < 12; i++) own.box(WOOD[i % 3], -4.4 + (i * 2.31) % 8.8, .05, -.9 - (i % 2) * .2 + (Math.abs(-4.4 + (i * 2.31) % 8.8) < 1.2 ? -3.4 : 0), .5, .06, .14).rotation.y = i * 1.3;
  // The tape, the pole and the pipes.
  for (let i = 0; i < 12; i++) own.box(i % 2 ? 0x2a2f3a : 0xffd23a, 1.9 + i * .38, .62, TAPE, .38, .1, .03); for (const x of [1.7, 3.95, 6.45]) own.pipe(0xffffff, x, .36, TAPE, .05, .07, .72, 8);
  own.pipe(0x6c7488, POLE[0], 1.4, POLE[1], .1, .1, 2.8, 12); own.ball(0xb4c0d0, POLE[0], 2.82, POLE[1], .14); own.pipe(0x6c7488, POLE[0], .05, POLE[1], .34, .38, .1, 16);
  for (const [x, z] of PIPES) { own.pipe(0x3f8fd8, x, .28, z, .1, .1, .56, 12); own.pipe(0x2f6fb0, x, .58, z, .13, .13, .06, 12); }
}
