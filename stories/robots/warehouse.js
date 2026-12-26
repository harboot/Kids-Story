// The warehouse hall: a doll's house open at the front, a floor with a grid of marker
// stickers for the robots, tall racks at the back and a yellow line for the visitors.
import { createOutside, sideFrame, wallWithHoles } from '../../core/outside.js';
import { TAU } from './props.js';

export const STORE = Object.freeze({ half: 9, back: -7.4, front: 19, height: 14 });
/** The openings in the walls: { c, y, w, h } (core/outside.js): windows above the racks and in each side, and a dock door. */
export const STORE_HOLES = Object.freeze({ back: Object.freeze([-6, 0, 6].map(c => Object.freeze({ c, y: 9.2, w: 5.2, h: 5.4 }))), side: Object.freeze({ c: -2, y: 8, w: 8.4, h: 5.6 }), dock: Object.freeze({ c: 5.7, y: 2.3, w: 4.2, h: 4.6 }) });
export const CELL = 2.4;
export const LINE = 3.05;

export function createWarehouse(THREE, scene, kit) {
  const hall = kit.group(scene, 'Warehouse hall'), own = kit.shapes(kit.group(hall, 'Hall parts', .0037, .0023, .0029)), { half: H, back: B, front: F, height: T } = STORE;
  for (let i = 0; i < 10; i++) for (let j = 0; j < 14; j++) own.box((i + j) % 2 ? 0x8f9cb4 : 0x99a6bc, -H + .9 + i * 1.8, -.1, B + .93 + j * 1.87, 1.78, .2, 1.85);
  // The stickers the robots read, and faint ways between them.
  for (const x of [-4.8, -2.4, 0, 2.4, 4.8]) { own.box(0x6fb0f0, x, .004, -1.7, .05, .006, 6.6); for (const z of [-4.8, -2.4, 0]) { own.box(0xf6f7fa, x, .011, z, .34, .008, .34); own.box(0x1d222b, x - .07, .017, z - .06, .09, .006, .14); own.box(0x1d222b, x + .08, .017, z + .05, .07, .006, .18); } }
  for (const z of [-4.8, -2.4, 0, 1.4]) own.box(0x6fb0f0, 0, .006, z, 9.7, .006, .05);
  for (let i = 0; i < 26; i++) own.box(i % 2 ? 0x2a2f3a : 0xffd23a, -H + .35 + i * .7, .012, LINE, .7, .012, .16);
  wallWithHoles(own, 0x3c4a6a, 'x', { at: B - .2, from: -H - .4, to: H + .4, height: T, holes: STORE_HOLES.back });
  for (const { c, y, w, h } of STORE_HOLES.back) for (let i = 0; i <= 4; i++) own.box(0xdce6f4, c - w / 2 + i * w / 4, y, B - .1, .1, h + .1, .3);
  for (const { c, y, w, h } of STORE_HOLES.back) for (const k of [-.5, 0, .5]) own.box(0xdce6f4, c, y + k * h, B - .09, w + .1, .1, .3);
  const { c: dock, w: wide, h: tall } = STORE_HOLES.dock;
  for (const side of [-1, 1]) {
    wallWithHoles(own, 0x45547a, 'z', { at: side * (H + .2), from: B, to: F, height: T, holes: [STORE_HOLES.side, STORE_HOLES.dock] });
    sideFrame(own, 0xdce6f4, side * (H + .2), STORE_HOLES.side, 3);
    // The dock door is rolled up; a striped frame and two rubber bumpers.
    own.pipe(0xb4c0d4, side * (H - .15), tall + .3, dock, .32, .32, wide + .5, 14).rotation.x = Math.PI / 2;
    for (const end of [-1, 1]) for (let i = 0; i < 6; i++) own.box(i % 2 ? 0x2a2f3a : 0xffd23a, side * (H + .1), .38 + i * .76, dock + end * (wide / 2 + .1), .7, .76, .2);
  }
  createPort(THREE, scene, kit);
  own.box(0x2f3a55, 0, T + .3, (B + F) / 2, H * 2 + .8, .2, F - B);
  // Tall racks along the back and sides, loaded with parcels.
  const card = [0xd9a566, 0xc8904e, 0xe6bb80, 0x9fb8d8];
  for (let x = -8; x <= 8; x += 3.2) for (const dx of [-1.5, 1.5]) own.box(0x3f7ac8, x + dx, 2.9, B + .75, .12, 5.8, .12);
  for (const y of [1.2, 2.6, 4, 5.4]) { own.box(0xff8a1f, 0, y, B + .75, H * 2 - .6, .1, .9); for (let i = 0; i < 17; i++) { const n = i + Math.round(y * 3), h = .5 + (n % 3) * .2; if (n % 6 !== 0) own.box(card[n % 4], -8 + i, y + .05 + h / 2, B + .72, .72, h, .7); } }
  for (const x of [-5, 0, 5]) { own.pipe(0x1d222b, x, T - .5, -2, .03, .03, 1, 6); own.cone(0x6fb0f0, x, T - 1.15, -2, .6, .45, 16); own.ball(0xfff2a0, x, T - 1.4, -2, .18); }
}

/** The harbour outside at sunrise: trucks at the docks, stacks of containers, cranes, ships and the sea. */
function createPort(THREE, scene, kit) {
  const out = createOutside(THREE, scene, kit.shapes, { sky: { below: 0x5f7a9a, horizon: 0xffd0a0, above: 0x5a7ab8 }, tints: [0x98a2b2, 0xa2acba, 0x8e98aa, 0xaab2be], edge: 0x7f93ac }), { own, local } = out;
  const BOXES = [0xe8493f, 0x3f8fd8, 0xffc21f, 0x57b85a, 0xff8a1f, 0x8a6ae0, 0x35b5a8, 0xf0f0f0];
  const container = (x, y, z, yaw, tint) => { const o = local(x, z, yaw); o.box(tint, 0, y + 1.05, 0, 5, 2.06, 2.1); for (let i = 0; i < 7; i++) for (const side of [-1, 1]) o.box(0x55607a, -2.1 + i * .7, y + 1.05, side * 1.06, .07, 1.8, .04); o.box(0xdce6f4, 2.52, y + 1.05, 0, .04, 1.9, .08); };
  // A truck backed up to each dock door: on the left still full of parcels, on the right driving off.
  const truck = (x, z, yaw, tint) => { const o = local(x, z, yaw); o.box(0xf6f7fa, 0, 1.1, 0, 6, .16, 2.5); for (const side of [-1, 1]) o.box(tint, 0, 2.4, side * 1.22, 6, 2.6, .1); o.box(tint, 0, 3.74, 0, 6, .1, 2.5); o.box(tint, 2.96, 2.4, 0, .1, 2.6, 2.5); o.box(0xffffff, 4.1, 1.7, 0, 1.7, 2.1, 2.3); o.box(0x8fc8e8, 4.97, 2.1, 0, .05, .9, 2); for (const dx of [-2, -1.1, 4]) for (const side of [-1, 1]) o.ball(0x1d222b, dx, .5, side * 1.05, .5, .5, .2); for (let i = 0; i < 8; i++) o.box([0xd9a566, 0xc8904e, 0xe6bb80][i % 3], -2 + (i % 4) * 1.1, 1.65 + (i > 3 ? .9 : 0), (i % 2 ? .5 : -.5), .95, .86, .95); };
  truck(-13.2, 5.7, Math.PI, 0x3f8fd8); truck(17.6, 6.4, .12, 0xff8a1f); truck(24, -10, 1.3, 0x57b85a); truck(-26, -9, 1.75, 0xe8493f);
  // Streets of containers, up to four high.
  for (let i = 0; i < 9; i++) for (let row = 0; row < 3; row++) { const x = -27 + i * 6.6, z = -17 - row * 4.4, high = 1 + (i * 5 + row * 3) % 4; for (let k = 0; k < high; k++) container(x, k * 2.1, z, 0, BOXES[(i * 3 + row + k * 5) % 8]); }
  for (const side of [-1, 1]) for (let i = 0; i < 7; i++) for (let row = 0; row < 2; row++) { const high = 1 + (i * 3 + row + side + 1) % 4; for (let k = 0; k < high; k++) container(side * (28 + row * 4.4), k * 2.1, -7 + i * 6.4, Math.PI / 2, BOXES[(i * 5 + row * 2 + k * 3 + side + 1) % 8]); }
  // The quay, the sea beyond it with waves, ships and a lighthouse.
  own.box(0x3f86b8, 0, .05, -66, 190, .1, 64); own.box(0xd8dce4, 0, .35, -33.6, 190, .7, .8);
  for (let i = 0; i < 90; i++) own.box(0x7fb8dc, -80 + (i * 17.3) % 160, .13, -37 - (i * 7.1) % 42, 1.6 + (i % 3), .05, .16);
  for (const [x, n] of [[-19, 0], [3, 1], [25, 2]]) { // gantry cranes, their arms over the water
    const tint = [0xe8493f, 0x3f8fd8, 0xffc21f][n];
    for (const dx of [-2.6, 2.6]) for (const z of [-31, -35]) own.box(tint, x + dx, 6, z, .5, 12, .5);
    for (const z of [-31, -35]) own.box(tint, x, 9, z, 5.6, .5, .5); own.box(tint, x, 12.2, -38, 1.5, .8, 22); own.box(tint, x, 15, -33, .5, 5.4, .5); own.box(0x55607a, x, 14.6, -40, .12, .12, 14.4).rotation.x = -.34; own.box(0xf6f7fa, x, 11.4, -30.6, 1.4, 1.1, 1.4);
    own.box(0x1d222b, x, 9.6, -41, .06, 4.6, .06); container(x, 5.3, -41, 0, BOXES[n + 3]);
  }
  for (const [x, z, long, tint] of [[-10, -43, 30, 0x2f4a78], [30, -47, 24, 0xa83a34]]) { own.box(tint, x, 1.4, z, long, 2.6, 5); own.cone(tint, x + long / 2 + 1, 1.4, z, 2.5, 3.6, 4).rotation.z = -Math.PI / 2; own.box(0xf6f7fa, x - long / 2 + 2, 5.4, z, 3, 5.4, 4); own.box(0x1d222b, x - long / 2 + 3.52, 7, z, .06, .9, 3.4); for (let i = 0; i < long / 5.4 - 2; i++) for (let k = 0; k < 2 + (i % 2); k++) for (const dz of [-1.15, 1.15]) container(x - long / 2 + 7 + i * 5.3, 2.7 + k * 2.1, z + dz, 0, BOXES[(i * 3 + k + (dz > 0 ? 2 : 0)) % 8]); }
  own.box(0x8a93a5, 48, .5, -52, 8, 1.4, 6); for (let k = 0; k < 5; k++) own.pipe(k % 2 ? 0xe8493f : 0xffffff, 48, 2.4 + k * 2.2, -52, 1.2 - k * .1, 1.3 - k * .1, 2.2, 14); own.pipe(0xfff2a0, 48, 13.6, -52, .7, .7, 1.2, 12); own.cone(0xe8493f, 48, 14.8, -52, 1.1, 1.2, 12);
  // Yard lamps, the town on the land side and hills.
  for (let i = 0; i < 10; i++) { const x = -36 + i * 8; own.pipe(0x55607a, x, 3.4, -13.6, .1, .15, 6.8, 7); own.box(0xfff2c0, x, 6.9, -13.2, .9, .2, .5); }
  for (let i = 0; i < 20; i++) { const a = -1.5 + i / 19 * 3, r = 50 + (i % 3) * 4; out.block(Math.sin(a) * r, Math.cos(a) * r, 4, 5 + (i * 3.1) % 8, [0x6a7a9c, 0x7a86a8, 0x5f7094][i % 3], 0xffe6a0); }
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, x = Math.sin(a) * 74, z = Math.cos(a) * 74; if (z > -40) own.ball([0x6a84a0, 0x7a90a8][i % 2], x, -.5, z, 12, 6 + (i * 1.7) % 4, 9); }
  own.ball(0xfff0c0, -20, 11, -82, 4, 4, .5); out.clouds(0xffe4cc, 10);
}
