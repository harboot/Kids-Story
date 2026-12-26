// The greenhouse, glass on all four sides so the camera can turn all the way round inside it: a tiled path, glass walls on white frames and a
// pitched roof, with more strawberry beds at the back.
import { createOutside } from '../../core/outside.js';
import { createBed } from './picker.js';
import { TAU } from './props.js';

export const GLASSHOUSE = Object.freeze({ half: 8, back: -8.6, front: 8.4, height: 5.6 });

export function createFarm(THREE, scene, kit) {
  const hall = kit.group(scene, 'Greenhouse'), own = kit.shapes(kit.group(hall, 'Greenhouse parts', .0037, .0023, .0029)), { half: H, back: B, front: F, height: T } = GLASSHOUSE;
  for (let i = 0; i < 9; i++) for (let j = 0; j < 10; j++) own.box((i + j) % 2 ? 0xc9b08a : 0xd3bb95, -H + .89 + i * 1.78, -.1, B + .86 + j * 1.71, 1.76, .2, 1.69);
  for (const x of [-1, 1]) own.box(0x6fbf5a, x * (H - .6), .012, (B + F) / 2, 1, .02, F - B - .3);
  // White frames round clear glass: the farm is really outside.
  createFields(THREE, scene, kit);
  for (const side of [-1, 1]) own.box(0xffffff, side * H, .12, (B + F) / 2, .3, .5, F - B); own.box(0xffffff, 0, .12, B, H * 2, .5, .3);
  for (let x = -H; x <= H; x += 2) own.box(0xffffff, x, T / 2, B, .1, T, .1);
  for (const y of [1.1, 3.4, T]) { own.box(0xffffff, 0, y, B, H * 2, .1, .1); for (const side of [-1, 1]) own.box(0xffffff, side * H, y, (B + F) / 2, .1, .1, F - B); }
  for (let z = B; z <= F; z += 2.6) for (const side of [-1, 1]) { own.box(0xffffff, side * H, T / 2, z, .1, T, .1); own.box(0xffffff, side * H / 2, T + .85, z, H + .5, .09, .09).rotation.z = -side * .21; }
  own.box(0xffffff, 0, T + 1.7, (B + F) / 2, .12, .12, F - B);
  // The front: the same white frames, and a green door. The rails below the door's top stop at its frame.
  const DOOR = 1.3, HIGH = 3.4;
  for (let x = -H; x <= H; x += 2) if (Math.abs(x) > DOOR) own.box(0xffffff, x, T / 2, F, .1, T, .1);
  own.box(0xffffff, 0, T, F, H * 2, .1, .1); own.box(0xffffff, 0, (HIGH + T) / 2, F, .1, T - HIGH, .1);
  for (const side of [-1, 1]) {
    for (const y of [1.1, HIGH]) own.box(0xffffff, side * (H + DOOR) / 2, y, F, H - DOOR, .1, .1);
    own.box(0xffffff, side * (H + DOOR) / 2, .12, F, H - DOOR, .5, .3);
    own.box(0x3f8f5a, side * DOOR, HIGH / 2, F, .2, HIGH, .2);
    own.box(0x57a872, side * .64, .55, F, 1.08, 1.1, .08); own.ball(0xffd24a, side * .18, 1.6, F - .12, .09);
    for (const x of [.14, 1.14]) own.box(0x3f8f5a, side * x, HIGH / 2, F - .01, .1, HIGH - .1, .1);
  }
  own.box(0x3f8f5a, 0, HIGH, F - .02, DOOR * 2 + .2, .22, .16);
  for (const [x, length] of [[-4.2, 6], [4.2, 6]]) {
    const bed = createBed(THREE, hall, kit, { name: `Back bed ${x < 0 ? 1 : 2}`, length }); bed.position.set(x, 0, -5.4);
    const s = kit.shapes(kit.group(bed, 'Back berries', .0017, .0013, .0019)); for (let i = 0; i < 9; i++) s.ball(i % 4 === 0 ? 0xb5d86a : 0xe8383f, -length / 2 + .4 + i * (length - .8) / 8, .86, .57, .09, .11, .09);
  }
}

/** The farm outside: strawberry fields, more greenhouses, an orchard, a barn, a windmill and a pond. */
function createFields(THREE, scene, kit) {
  const out = createOutside(THREE, scene, kit.shapes, { sky: { below: 0x9fcf8a, horizon: 0xe8f6fc, above: 0x5cb4f0 }, tints: [0x8fd070, 0x86c868, 0x98d67a, 0x7fc062], edge: 0xb0d8a0 }), { own, local } = out;
  // Long rows of strawberries behind the greenhouse, red berries between the leaves.
  for (let row = 0; row < 9; row++) { const z = -11 - row * 1.7; own.box(0x9a6a48, 0, .08, z, 34, .18, .9); for (let i = 0; i < 30; i++) { const x = -16.4 + i * 1.13; own.ball(i % 2 ? 0x4fae4a : 0x5fbe56, x, .34, z, .46, .26, .42); if ((i + row) % 2) own.ball(0xe8383f, x + .3, .36, z + .36, .13, .15, .12); } }
  // A tractor with a cart of baskets, and a dirt road.
  for (let i = 0; i < 40; i++) own.pipe(0xd8bc8c, -20.5 + 1.6 * Math.sin(i * .2), .02, 24 - i * 1.7, 1.3, 1.3, .05, 9);
  const t = local(-20, -9, 1.45); t.box(0xe8493f, .6, 1, 0, 1.9, .8, .9); t.box(0xe8493f, -.8, 1.3, 0, 1.1, 1.1, 1.1); t.box(0xffffff, -.8, 2.7, 0, 1.4, .1, 1.3); for (const dx of [-1.3, -.3]) for (const dz of [-.5, .5]) t.box(0x3a4458, dx, 2.2, dz, .08, 1, .08); for (const dz of [-.7, .7]) { t.ball(0x2a2f3a, -.9, .75, dz, .75, .75, .2); t.ball(0xffd23a, -.9, .75, dz * 1.15, .3, .3, .1); t.ball(0x2a2f3a, 1.1, .42, dz, .42, .42, .16); } t.box(0xb88050, -3.6, .9, 0, 2.6, .3, 1.5); for (let i = 0; i < 6; i++) { const dx = -4.5 + (i % 3) * .85, dz = i > 2 ? .4 : -.4; t.box(0xd9a566, dx, 1.25, dz, .7, .4, .6); t.ball(0xe8383f, dx, 1.5, dz, .32, .16, .28); } for (const dz of [-.75, .75]) t.ball(0x2a2f3a, -3.6, .5, dz, .5, .5, .16);
  // More greenhouses on both sides: white ribs over green beds.
  for (const side of [-1, 1]) for (let n = 0; n < 3; n++) { const x = side * (20 + n * 7), z = side > 0 ? 0 : -24; if (side < 0 && n === 0) continue; for (let i = 0; i < 9; i++) { const rib = own.ring(0xffffff, x, 0, z - 9 + i * 2.2, 2.6, .07, 14, Math.PI); rib.rotation.z = 0; } own.box(0xffffff, x, 2.6, z - .2, .1, .1, 17.6); for (const dx of [-1.3, 0, 1.3]) { own.box(0x9a6a48, x + dx, .1, z - .2, .8, .2, 17); for (let i = 0; i < 13; i++) own.ball(i % 3 ? 0x5fbe56 : 0xf2705a, x + dx, .4, z - 8 + i * 1.3, .38, .34, .45); } }
  // An orchard of apple trees in straight rows.
  for (let i = 0; i < 9; i++) for (let row = 0; row < 4; row++) { const x = -12 + i * 4.6, z = -30 - row * 4.4; out.tree(x, z, 1.05, row % 2 ? 0x5fae52 : 0x6fbf5a); for (let k = 0; k < 5; k++) own.ball(0xe8493f, x + Math.sin(k * 1.3 + i) * 1.12, 2 + .3 * (k % 3), z + Math.cos(k * 1.3 + i) * 1.12, .15); }
  // The red barn with its silo, the farmhouse, hay bales and cows on the meadow.
  const barn = local(-30, -34, .6); barn.box(0xc8443a, 0, 2.6, 0, 8, 5.2, 6); for (let i = 0; i < 5; i++) barn.box(0x6a4a48, 0, 5.4 + i * .5, 0, 8.5, .52, 6.6 - i * 1.4); barn.box(0xffffff, 0, 1.7, 3.03, 2.8, 3.4, .06); barn.box(0xc8443a, 0, 1.7, 3.07, 2.4, 3, .06); for (const a of [-.9, .9]) barn.box(0xffffff, 0, 1.7, 3.12, .18, 3.7, .04).rotation.z = a;
  own.pipe(0xd8dce4, -37, 4.4, -29, 1.8, 1.8, 8.8, 16); own.ball(0x9aa4b2, -37, 8.8, -29, 1.8, 1.2, 1.8);
  out.house(34, -28, -.8, { w: 6, h: 3.6, d: 4.6, roof: 0x5a7ab0 }); out.house(42, -20, -1.1, { wall: 0xf6e08a });
  for (let i = 0; i < 16; i++) { const a = -1.15 + i * .07, r = 40 + (i % 3) * 3.4; own.pipe(0xe8c45a, Math.sin(a) * r, .75, -Math.cos(a) * r * .5 + 4, .75, .75, 1.3, 14).rotation.z = Math.PI / 2; }
  for (let i = 0; i < 9; i++) { const o = local(24 + (i * 5.3) % 20, 14 + (i * 3.7) % 18, i * 1.3); o.ball(0xffffff, 0, 1, 0, .95, .55, .5); o.ball(0x4a3a34, .3, 1.15, .1, .45, .42, .44); o.ball(0xffffff, 1.05, 1.4, 0, .34, .3, .26); o.ball(0xffb0a8, 1.32, 1.3, 0, .15, .14, .18); for (const dx of [-.6, .6]) for (const dz of [-.26, .26]) o.pipe(0xffffff, dx, .32, dz, .09, .09, .64, 6); }
  // A windmill and a pond with reeds and ducks.
  own.pipe(0xfff0d8, 20, 4, -46, 1.5, 2.4, 8, 10); own.cone(0xb8583a, 20, 8.9, -46, 2, 1.9, 10); for (let k = 0; k < 4; k++) { const a = .4 + k * TAU / 4; own.box(0xffffff, 20 + Math.sin(a) * 2.8, 7.6 + Math.cos(a) * 2.8, -43.9, .9, 4.8, .1).rotation.z = -a; } own.ball(0x8a5a38, 20, 7.6, -43.8, .4);
  own.pipe(0xd8c890, -31, .02, 12, 7.2, 7.2, .05, 28); own.pipe(0x5fb4dc, -31, .05, 12, 6.6, 6.6, .06, 28); for (let i = 0; i < 26; i++) { const a = i * .5; own.pipe(0x5f9a4a, -31 + Math.sin(a) * 6.8, .7, 12 + Math.cos(a) * 6.8, .04, .05, 1.4, 5); own.pipe(0x8a5a38, -31 + Math.sin(a) * 6.8, 1.45, 12 + Math.cos(a) * 6.8, .1, .1, .4, 6); } for (let i = 0; i < 5; i++) { const x = -33 + i * 1.3, z = 10 + (i % 3) * 1.6; own.ball(0xffffff, x, .3, z, .42, .28, .28); own.ball(0xffffff, x + .34, .66, z, .18); own.ball(0xffa02e, x + .55, .63, z, .12, .05, .08); }
  out.trees(110, 26, 58, [0x5fae52, 0x4f9a4a, 0x74bc5a, 0x8cc460], (x, z) => !(z < -8 && Math.abs(x) < 30 && z > -50) && !(z < 26 && z > -36 && Math.abs(x) > 16 && Math.abs(x) < 48) && !(z > 0 && Math.abs(x) < 16));
  out.hills([0x8ac07a, 0x9acb88, 0x7cb48a]); out.clouds(0xffffff); own.ball(0xffe27a, 34, 34, -66, 4.4);
}
