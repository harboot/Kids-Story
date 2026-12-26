import { addGroup } from '../../core/geometry.js';
import { TAU, chance, createInstances, lambert, shapesOf } from './props.js';

// The courtyard of the duke's castle in Milan on a golden afternoon. The sky is the
// background itself, and the ground runs far past the walls, so no edge or gap shows it.
export const COURT = Object.freeze({ half: 11, back: -12 });

export function createCourtyard(THREE, scene, kit) {
  const court = addGroup(THREE, scene, 'Courtyard'), own = shapesOf(THREE, kit)(court), { half: H, back: B } = COURT;
  own.box(0xb8885a, 0, -.35, -10, 130, .4, 110);
  const stones = createInstances(THREE, court, 'Cobbles', kit.box, lambert(THREE, 0xffffff), 20 * 18);
  for (let i = 0; i < 20; i++) for (let j = 0; j < 18; j++) { const n = i * 18 + j; stones.put(n, [-19 + i * 2 + (j % 2) * .5, -.1, -20 + j * 2], [1.92, .2, 1.92]); stones.color(n, [0xd8ac74, 0xc99c68, 0xe0b880][(i * 2 + j) % 3]); }
  // Brick walls with battlements and arched doors; a tall gate tower and round corners.
  const merlons = (x, y, z) => own.box(0xc4623f, x, y, z, .7, .8, .7);
  own.box(0xc4623f, 0, 2.2, B - .4, H * 2, 4.4, .8); own.box(0xf0d0a0, 0, 4.45, B - .38, H * 2 + .1, .2, .9);
  for (let x = -H + .5; x < H; x += 1.4) merlons(x, 4.95, B - .4);
  for (const s of [-1, 1]) {
    own.box(0xb85a3a, s * (H + .4), 1.8, B / 2 + 2, .8, 3.6, -B + 4);
    for (let z = B + 1; z < 3.5; z += 1.4) merlons(s * (H + .4), 4, z);
    own.pipe(0xc4623f, s * H, 3, B, 1.5, 1.7, 6, 12); own.cone(0x8a3a3a, s * H, 7, B, 2, 2.2, 12);
    for (const x of [s * 4, s * 7.4]) { own.box(0x5a3428, x, 1.1, B + .03, 1.3, 2.2, .08); own.ball(0x5a3428, x, 2.2, B + .03, .65, .65, .05); own.ball(0x3f4a6a, x, 3.4, B + .03, .34, .46, .05); }
    const banner = addGroup(THREE, court, 'Banner', s * 9.2, 3, B + .08), b = shapesOf(THREE, kit)(banner); b.box(s < 0 ? 0x3f6ac4 : 0xc8344a, 0, 0, 0, .9, 2, .04); b.ball(0xffd23a, 0, .3, .04, .25, .25, .03);
  }
  own.box(0xb85a3a, 6, 4.6, B - 2, 3.2, 9.2, 3); own.box(0xf0d0a0, 6, 9.3, B - 2, 3.6, .3, 3.4);
  for (const x of [-1.4, 0, 1.4]) merlons(6 + x, 9.8, B - .6);
  own.pipe(0xd8a060, 6, 10.4, B - 2, 1, 1.1, 2, 8); own.cone(0x8a3a3a, 6, 12, B - 2, 1.4, 1.4, 8); own.ball(0xffd23a, 6, 12.9, B - 2, .16);
  own.ball(0xfff4d0, 6, 6.8, B - .45, .7, .7, .05); own.box(0x4a2e22, 6, 7, B - .38, .07, .45, .02); own.box(0x4a2e22, 6.15, 6.8, B - .38, .3, .07, .02);
  // Poplars, hills and golden clouds beyond the walls.
  for (let i = 0; i < 16; i++) own.ball([0x6a8a4a, 0x7a9a54][i % 2], -32 + i * 4.3, 0, B - 12, 4, 2.6 + 3 * chance(i + 4), 1);
  for (let i = 0; i < 12; i++) { const x = -20 + i * 3.6 + chance(i), h = 4.5 + 2 * chance(i + 9); own.ball(0x4f7a3f, x, h, B - 5, .6, 2, .6); own.pipe(0x6a4a30, x, h / 2 - .8, B - 5, .12, .15, h - 1, 5); }
  for (let i = 0; i < 30; i++) {
    const x = -46 + i * 3.1 + 2 * chance(i + 21), y = 11 + (i % 3) * 4.5 + 3 * chance(i + 2), z = -30 - 8 * chance(i + 33), size = .8 + .7 * chance(i + 51);
    for (const [dx, dy, r] of [[0, 0, 1.1], [1, -.2, .8], [-1, -.2, .8]]) own.ball(i % 3 ? 0xfff2da : 0xffe0b8, x + dx * size, y + dy * size, z, r * size, r * size * .65, .4);
  }
  // Straw bales and water pots along the walls.
  for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, z = -10 + Math.floor(i / 2) * 2.2; own.pipe(0xe8c05a, s * (H - .6), .45, z, .45, .45, .9, 10).rotation.x = Math.PI / 2; own.ball(0xc4673f, s * (H - 1.6), .35, z + .8, .3, .38, .3); }
  for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; own.ball(0xe8c870, -1.8 + Math.sin(a * 3) * 2.6 * chance(i + 80), .03, -6 + Math.cos(a * 5) * 2.4 * chance(i + 90), .14, .03, .05); }
}
