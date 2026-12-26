// The yard after the storm: a ruined stone house with one dark, low doorway, heaps of rubble,
// the tape visitors stay behind, and pipes to slither between.
import { createRuinedVillage } from './ruins-far.js';
export const YARD = Object.freeze({ half: 8, back: -6.4, front: 7 });
export const GAP = Object.freeze({ z: -1.8, half: .62, height: .95 });
export const POLE = Object.freeze([-3.6, .5]);
export const PIPES = Object.freeze([[1.4, 2.45], [2.2, 3.05], [3, 2.45], [3.8, 3.05]].map(Object.freeze));
export const TAPE = -.55;
const WOOD = [0xb89a78, 0x9a7a5a, 0xc4a884];
const STONE = [0xb8a48a, 0xa8917a, 0xc4b49a, 0xb0704e, 0x9a9288, 0xc08a64], TILE = [0xb85a3e, 0xa84a34, 0xc87050];
const noise = i => Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;

/** Courses of stones and bricks at depth z, in pieces [from, to, height]; the top is broken. */
function createMasonry(own, z, pieces) {
  pieces.forEach(([from, to, height], p) => {
    for (let j = 0; j * .19 < height; j++) for (let x = from, i = 0; x < to - .02; i++) {
      const n = noise(p * 97 + j * 13 + i + from * 7), wide = Math.min(to - x, .22 + n * .22);
      if (j * .19 < height - .5 || noise(n * 91) > .35) own.box(STONE[Math.floor(noise(n * 53) * STONE.length)], x + wide / 2, .095 + j * .19, z + (noise(n * 17) - .5) * .06, wide - .025, .17, .36 + noise(n * 29) * .08);
      x += wide;
    }
  });
}

/** A heap round (x, z), `rx` by `rz` wide and about `high`: broken bricks, stones and tiles. */
function createRubble(own, x, z, rx, rz, high, count, seed) {
  for (let i = 0; i < count; i++) {
    const n = seed * 131 + i, a = noise(n) * Math.PI * 2, r = Math.sqrt(noise(n + .3)), y = .05 + high * (1 - r) * noise(n + .7), px = x + Math.cos(a) * r * rx, pz = z + Math.sin(a) * r * rz, turn = noise(n + 1.1) * 6, tip = (noise(n + 1.7) - .5) * .9;
    if (i % 4 === 0) own.ball(STONE[i % STONE.length], px, y, pz, .1 + noise(n + 2) * .09, .08 + noise(n + 3) * .06, .11);
    else if (i % 4 === 1) own.box(TILE[i % 3], px, y, pz, .26, .045, .18).rotation.set(tip, turn, tip);
    else own.box(STONE[(i * 5) % STONE.length], px, y, pz, .18 + noise(n + 2) * .14, .1, .13).rotation.set(tip, turn, tip * .6);
  }
}

/** What the storm broke: cracked slabs with bent iron bars, a fallen door and window, a chair,
 *  a table, a mattress and the rescuers' cones, all round and clear of the ways of the story. */
function createWreckage(own) {
  const IRON = 0x7a4a3a, SLAB = [0x9a9ca4, 0xaaaab2, 0x8a8c94];
  for (const [i, [x, z, yaw, tip, w]] of [[-6.8, .2, .5, .34, 1.8], [7, -.9, -.6, -.3, 1.6], [-2.9, 6, 1.9, .22, 1.5], [1.5, 6.5, .3, -.18, 1.9], [6.6, 4.8, 2.4, .28, 1.4], [-6.9, 5, -1.1, -.26, 1.5], [-3, -7.3, .8, .4, 2], [3.6, -7.2, -.4, -.36, 1.7]].entries()) {
    const slab = own.box(SLAB[i % 3], x, .32, z, w, .16, w * .7); slab.rotation.order = 'YXZ'; slab.rotation.set(0, yaw, tip);
    for (let k = 0; k < 4; k++) { const side = k % 2 ? 1 : -1, bx = x + Math.cos(yaw) * side * w * .52, bz = z - Math.sin(yaw) * side * w * .52, rod = own.pipe(IRON, bx + (k - 1.5) * .09, .34 + side * Math.sin(tip) * w * .5 + .12, bz + (k - 1.5) * .11, .014, .014, .5, 5); rod.rotation.set((k - 1.5) * .35, 0, side * -.8); }
    createRubble(own, x + .3, z + .25, w * .6, w * .45, .25, 26, 20 + i);
  }
  // The blue front door, off its hinges, and a window frame with its glass gone.
  const door = own.box(0x3f7ab8, -5.7, .3, 3.6, .95, .09, 1.9); door.rotation.set(.12, .5, .16); own.ball(0xffd23a, -5.45, .42, 3.9, .06);
  for (const [dx, dz, w, d] of [[0, -.55, 1.3, .12], [0, .55, 1.3, .12], [-.6, 0, .12, 1.2], [.6, 0, .12, 1.2], [0, 0, .08, 1.1]]) own.box(0xf6f0e0, 6 + dx, .34 + dz * .18, 1 + dz, w, .09, d).rotation.x = -.18;
  // A chair on its side, a table with a broken leg, a mattress, and a red pot.
  const chair = [[0, .28, 0, .55, .55, .08], [0, .55, -.26, .55, .08, .55], [-.23, .05, .2, .08, .08, .5], [.23, .5, .2, .08, .08, .5]];
  for (const [x, y, z, w, h, d] of chair) own.box(0xa8744a, -5.6 + x, y, -.1 + z, w, h, d);
  const top = own.box(0xc08a58, 5.3, .46, 4.1, 1.3, .08, .85); top.rotation.set(0, -.4, -.3); for (const [dx, h] of [[-.5, .62], [.5, .26]]) for (const dz of [-.3, .3]) own.box(0x8a5a38, 5.3 + dx, h / 2, 4.1 + dz + dx * .4, .09, h, .09);
  own.box(0xe8e0f0, -1.4, .14, 6.6, 1.7, .2, .95).rotation.y = .35; for (let i = 0; i < 4; i++) own.box(0x8aa0d8, -2 + i * .42, .246, 6.82 - i * .15, .14, .012, .9).rotation.y = .35;
  own.pipe(0xd9584a, 4.6, .18, -3.9, .24, .17, .34, 12).rotation.z = 1.2;
  // The rescuers' cones keep people back.
  for (const [x, z] of [[-4.4, 4.6], [-2.2, 4.1], [1.3, 4.1], [6.9, 3.6], [7.2, 1.2]]) { own.box(0x333b49, x, .03, z, .4, .06, .4); own.cone(0xff7a2a, x, .36, z, .17, .62, 12); own.pipe(0xffffff, x, .34, z, .098, .116, .09, 12); }
}

export function createRuins(THREE, scene, kit) {
  const hall = kit.group(scene, 'Yard'), own = kit.shapes(kit.group(hall, 'Yard parts', .0037, .0023, .0029)), { half: H, back: B, front: F } = YARD;
  createRuinedVillage(THREE, hall, kit);
  own.box(0xb8936a, 0, .008, -2.8, 6.6, .02, 4.2);
  // The broken house: walls of old stone and brick with jagged tops round one dark doorway.
  // Low beside the gap on the right, so the kitten behind can be seen from above.
  createMasonry(own, GAP.z - .27, [[-3.6, -3.1, 3.3], [-3.1, -2.5, 2.9], [-2.5, -1.9, 2.1], [-1.9, -.98, 1.7]]);
  createMasonry(own, GAP.z - .27, [[.98, 1.6, .95], [1.6, 2.5, .85], [2.5, 3, 2], [3, 3.6, 2.8]]);
  for (const side of [-1, 1]) for (let i = 0; i < 6; i++) own.box(STONE[(i + side + 3) % STONE.length], side * (GAP.half + .17), .08 + i * .158, GAP.z - .08, .34 - (i % 2) * .03, .15, .46);
  own.box(0x2a1d1a, 0, .02, -3.2, 2, .012, 2.4);
  createMasonry(own, -4.75, [[-3.6, -2.4, 2.4], [-2.4, -1.2, 1.4], [-1.2, 1, 1.9], [1, 2.6, 1.2], [2.6, 3.6, 2.2]]);
  for (const side of [-1, 1]) for (let k = 0; k < 6; k++) { const h = (side < 0 ? 2.6 : 1.5) - (k % 3) * .45 - k * .08; for (let j = 0; j * .2 < h; j++) own.box(STONE[(j * 3 + k) % STONE.length], side * 3.42, .1 + j * .2, -2.35 - k * .42 - (j % 2) * .1, .34, .18, .38); }
  // What is left of the roof, slumped at the back, with its beams and tiles.
  for (let i = 0; i < 7; i++) own.box(WOOD[i % 3], -2.6 + i * .86, 1.35 + (i % 3) * .16, -4.3, .2, .14, 2.4).rotation.set(.55, (i % 2 ? .12 : -.18), 0);
  for (let i = 0; i < 70; i++) own.box(TILE[i % 3], -2.9 + (i * .83) % 5.8, .9 + (i * .37) % .9, -4.45 + (i * .29) % .7, .3, .05, .26).rotation.set(.55 + (i % 3) * .1, i * .4, (i % 5) * .1);
  // Heaps of bricks, stones, tiles and long planks, clear of the ways of the story.
  createRubble(own, -2.35, -1.25, 1.15, .55, .75, 110, 1);
  createRubble(own, 2.55, -1.2, 1.1, .5, .5, 90, 2);
  createRubble(own, -4.7, -1.3, 1.2, .9, 1, 120, 3);
  createRubble(own, 4.4, -2.1, .9, .7, .8, 70, 4);
  createRubble(own, -5, 1.5, .9, .8, .55, 60, 5);
  createRubble(own, -.6, 4.9, 2, .8, .38, 90, 6);
  createRubble(own, 3.2, 5, 2.2, 1, .45, 100, 7);
  createRubble(own, 0, -5.9, 3.6, .7, 1.1, 120, 8);
  for (const [x, y, z, yaw, tip, long] of [[-2.3, .72, -1.15, 1.2, .42, 1.9], [2.4, .52, -1.1, -1.1, -.3, 1.7], [-4.6, .95, -1.15, .5, .35, 2.4], [-4.2, .6, -.9, -.7, -.3, 1.8], [2.9, .42, 4.9, .3, .1, 2.6], [-.7, .36, 4.8, -.5, -.08, 2.2]]) { const plank = own.box(WOOD[Math.abs(Math.round(x)) % 3], x, y, z, long, .09, .2); plank.rotation.order = 'YZX'; plank.rotation.set(0, yaw * .4, tip); }
  createWreckage(own);
  // A bare tree behind the house.
  own.pipe(0x6b5040, .6, 1.6, -7, .14, .26, 3.2, 9);
  for (let i = 0; i < 26; i++) { const a = i * 2.4, up = 2.3 + (i % 7) * .34, lean = .45 + (i % 4) * .2, long = 1.5 - (i % 7) * .12; own.pipe(0x6b5040, .6 + Math.sin(a) * Math.sin(lean) * long / 2, up + Math.cos(lean) * long / 2, -7 + Math.cos(a) * Math.sin(lean) * long / 2, .012, .04, long, 5).rotation.set(Math.cos(a) * lean, 0, -Math.sin(a) * lean); }
  // The tape, the pole and the pipes.
  for (let i = 0; i < 12; i++) own.box(i % 2 ? 0x2a2f3a : 0xffd23a, 1.9 + i * .38, .62, TAPE, .38, .1, .03); for (const x of [1.7, 3.95, 6.45]) own.pipe(0xffffff, x, .36, TAPE, .05, .07, .72, 8);
  own.pipe(0x6c7488, POLE[0], 1.4, POLE[1], .1, .1, 2.8, 12); own.ball(0xb4c0d0, POLE[0], 2.82, POLE[1], .14); own.pipe(0x6c7488, POLE[0], .05, POLE[1], .34, .38, .1, 16);
  for (const [x, z] of PIPES) { own.pipe(0x3f8fd8, x, .28, z, .1, .1, .56, 12); own.pipe(0x2f6fb0, x, .58, z, .13, .13, .06, 12); }
}
