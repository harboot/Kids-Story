// What lies outside the laboratory at Menlo Park (scenes 5, 6, 7 and 10) and the cellar in Port
// Huron (scene 2). Nothing stands in front of the open rooms, where the camera is.
import { createOutside } from '../../core/outside.js';
import { hash2 } from '../../core/terrain.js';
import { TAU, shapesOf } from './props.js';

const PAINT = [0xf6f0e4, 0xe8d0a0, 0xc8d8d0, 0xe0b8a0, 0xd8d4e4], inFront = (x, z) => z > -2 && Math.abs(x) < 15;

function createLand(THREE, scene, kit, options) {
  const out = createOutside(THREE, scene, shapesOf(THREE, kit), { land: -.07, ...options }), { own, local } = out;
  /** A wooden house with a porch. */
  const home = (x, z, yaw, i, { glass, roof = 0x7a5a58, w = 5 } = {}) => { out.house(x, z, yaw, { w, h: 3.2 + hash2(i, 5), d: 4, wall: PAINT[i % 5], roof, glass, door: 0x8a4a3a }); const o = local(x, z, yaw); o.box(0xf6f0e4, 0, .16, 2.8, w - .4, .3, 1.5); o.box(roof, 0, 2.45, 2.8, w, .14, 1.7); for (const dx of [-.45, 0, .45]) o.box(0xffffff, dx * w, 1.3, 3.5, .14, 2.3, .14); };
  /** Poles with wires from (x0, z) to the right. */
  const wires = (x0, z, count) => { for (let i = 0; i < count; i++) { const x = x0 + i * 8; own.pipe(0x6a4a34, x, 2.7, z, .09, .13, 5.4, 6); own.box(0x6a4a34, x, 4.9, z, .12, .12, 1.5); if (i < count - 1) for (const dz of [-.6, .6]) own.box(0x2a2228, x + 4, 5, z + dz, 8, .03, .03); } };
  /** A steam train on its rails, going right. */
  const train = (x, z, glass) => {
    own.box(0x9a8a7a, 0, .06, z, 150, .12, 3); for (let i = 0; i < 75; i++) own.box(0x6a4a34, -74 + i * 2, .15, z, .5, .1, 2.4); for (const dz of [-.75, .75]) own.box(0x8a93a5, 0, .25, z + dz, 150, .12, .12);
    own.pipe(0x2f3a4a, x + 1, 1.7, z, .85, .85, 4, 14).rotation.z = Math.PI / 2; own.pipe(0x2a2228, x + 2.4, 3.1, z, .5, .28, 1.4, 10); own.ball(0xe6b440, x + 1, 2.6, z, .35); own.box(0xb8443c, x - 1.7, 2, z, 1.8, 2.8, 1.9); own.cone(0xb8443c, x + 3.6, .7, z, .9, 1, 4); for (let i = 0; i < 5; i++) for (const dz of [-.9, .9]) own.ball(0xb8443c, x - 2 + i * 1.1, .65, z + dz, .52, .52, .1);
    for (let car = 0; car < 4; car++) { const cx = x - 6.4 - car * 6.6; own.box([0x4a7a5a, 0xc88a3c, 0x4a76a8, 0xb8443c][car], cx, 1.75, z, 6, 2.3, 2); own.box(0x4a4852, cx, 3, z, 6.3, .25, 2.2); for (let i = 0; i < 5; i++) for (const dz of [-1.02, 1.02]) out.raw.box(glass, cx - 2.3 + i * 1.15, 2.1, z + dz, .7, .8, .05); for (const dx of [-2, 2]) for (const dz of [-.85, .85]) own.ball(0x2a2228, cx + dx, .5, z + dz, .42, .42, .12); }
    for (let i = 0; i < 7; i++) own.ball(0xe8e4ec, x + 1.8 - i * 1.7, 4.4 + i * .55, z, .6 + i * .16, .5 + i * .12, .6 + i * .14);
  };
  return { ...out, home, wires, train };
}

/** Menlo Park: the inventors' village on its hill, the railway, farms and hills. `day` is a snowy morning. */
export function createMenloPark(THREE, scene, kit, { day = false } = {}) {
  const glass = day ? 0x9ac4e0 : 0xffd878, roof = day ? 0xf8fcff : 0x7a5a58, leaf = day ? [0xe8f0f6, 0xd8e6ee, 0xf4f8fc] : [0x4f8a58, 0x5f9862, 0x457c50];
  const out = createLand(THREE, scene, kit, day ? { tints: [0xf4f8fc, 0xe4ecf6, 0xeef2f8], edge: 0xe4ecf6 } : { tints: [0x3f6a56, 0x487560, 0x37604e], edge: 0x3c4a70, tone: { color: 0x20284e, amount: .5 } }), { own, raw, local, home } = out;
  // The path along the houses, white fences, lamps and board walks.
  out.fence(-22, -11, 26); out.fence(3, -11, 25); own.box(day ? 0xd8dce4 : 0xa89070, 0, .09, -13.6, 80, .05, 3.2);
  for (let i = 0; i < 10; i++) { const x = -34 + i * 7.6; own.pipe(0x3c3a44, x, 1.5, -11.7, .06, .1, 3, 7); raw.ball(day ? 0xfaf4e0 : 0xffe49a, x, 3.15, -11.7, .28); }
  for (let i = 0; i < 9; i++) home(-32 + i * 8, -19.5 - (i % 2) * 1.6, 0, i, { glass, roof });
  for (const side of [-1, 1]) for (let i = 0; i < 6; i++) home(side * (21 + (i % 2) * 5), -9 + i * 8, -side * Math.PI / 2, i + 3, { glass, roof });
  // The long workshop of brick, its chimney, the office and a barn.
  own.box(0xb0604a, 14, 2.6, -31, 17, 5.2, 6); own.box(roof, 14, 5.4, -31, 17.8, .5, 6.8); for (let i = 0; i < 8; i++) for (const y of [1.6, 3.8]) raw.box(glass, 6.8 + i * 2.05, y, -27.96, 1.1, 1.3, .06); own.pipe(0xa8584a, 25, 6.5, -32, .8, 1.2, 13, 12); own.pipe(0x6a3a34, 25, 13, -32, 1, 1, .5, 12); for (let i = 0; i < 6; i++) own.ball(0xd8d4e0, 25 + i * 1.3, 14 + i * .9, -32, .9 + i * .25, .7 + i * .2, .9 + i * .2);
  const barn = local(-20, -33, .3); barn.box(0xa8443c, 0, 2.6, 0, 8, 5.2, 6); for (let i = 0; i < 5; i++) barn.box(roof, 0, 5.4 + i * .5, 0, 8.5, .52, 6.6 - i * 1.4); barn.box(0xf6f0e4, 0, 1.7, 3.04, 2.8, 3.4, .06); barn.box(0xa8443c, 0, 1.7, 3.08, 2.4, 3, .06);
  // The railway with its telegraph poles, and a church.
  out.train(-4, -42, glass); out.wires(-62, -38.5, 16);
  own.box(0xf6f0e4, -36, 3, -50, 5, 6, 8); own.box(0xf6f0e4, -36, 5, -45, 2.6, 10, 2.6); own.cone(roof, -36, 12.4, -45, 2.1, 5, 4); raw.box(glass, -36, 5.6, -43.66, .8, 1.8, .06);
  if (day) for (let i = 0; i < 5; i++) { const x = [-13, 12, -17, 16, 13][i], z = [-7, -8, 2, 0, -15][i]; own.ball(0xffffff, x, .6, z, .75, .7, .75); own.ball(0xffffff, x, 1.55, z, .52); own.ball(0xffffff, x, 2.25, z, .36); own.cone(0xff8a34, x, 2.25, z + .42, .07, .35, 6).rotation.x = Math.PI / 2; own.pipe(0x2a2228, x, 2.75, z, .28, .28, .5, 12); own.pipe(0x2a2228, x, 2.52, z, .46, .46, .06, 12); own.box(0xb8443c, x, 1.94, z, .8, .16, .8); }
  else for (let i = 0; i < 30; i++) { const x = 15 + 12 * hash2(i, 61), z = 14 + 18 * hash2(i, 62); for (const side of [-1, 1]) { own.cone(0xd8b860, side * x, .8, z, .7, 1.6, 8); own.ball(0xe88a34, side * x + 1, .3, z + .4, .36, .28, .36); } }
  out.trees(120, 15, 58, leaf, (x, z) => !inFront(x, z) && !(z < -9 && z > -26) && !(z < -26 && z > -46) && !(Math.abs(x) > 16.5 && Math.abs(x) < 31 && z > -14 && z < 36));
  out.hills(day ? [0xe4ecf6, 0xd8e4f0, 0xeef4fa] : [0x3f6a5a, 0x4a7464, 0x37604e], 24, 5); if (day) out.clouds(0xffffff, 10);
  return out;
}

/** Port Huron: a white town by the wide river, with ships, a lighthouse, orchards and woods. */
export function createPortHuron(THREE, scene, kit) {
  const out = createLand(THREE, scene, kit, { tints: [0x6ca848, 0x78b450, 0x5e9a40], edge: 0xc4cc98 }), { own, raw, home } = out, glass = 0x8fc0dc;
  out.fence(-22, -13.4, 25); out.fence(4, -13.4, 24); own.box(0xd8b888, 0, .09, -16.4, 90, .05, 3.6);
  // An orchard, rows of corn and haystacks at the sides.
  for (const side of [-1, 1]) for (let row = 0; row < 3; row++) for (let i = 0; i < 6; i++) { const x = side * (18 + row * 4.4), z = -6 + i * 5; if (side < 0) { out.tree(x, z, 1, row % 2 ? 0x5fae52 : 0x6fbf5a); for (let k = 0; k < 5; k++) own.ball(0xe8493f, x + Math.sin(k * 1.3 + i) * 1.08, 2 + .3 * (k % 3), z + Math.cos(k * 1.3 + i) * 1.08, .15); } else for (let k = 0; k < 14; k++) { const dx = -1.5 + (k % 7) * .5, dz = k > 6 ? 1.1 : -1.1; own.pipe(0x7aa83c, x + dx, .85, z + dz, .05, .08, 1.7, 5); own.ball(0xf0c850, x + dx + .1, 1.15, z + dz, .1, .24, .1); own.ball(0x8ab848, x + dx, 1.3, z + dz, .3, .08, .1); } }
  // The street of white houses, a church and a school with a bell.
  for (let i = 0; i < 10; i++) home(-36 + i * 8, -22.4 - (i % 2) * 1.4, 0, i, { glass, roof: [0x7a5a58, 0x5a6a80, 0x8a4a3a][i % 3] });
  own.box(0xf6f0e4, 13, 3, -31, 5, 6, 7); own.box(0xf6f0e4, 13, 4.5, -27, 2.4, 9, 2.4); own.cone(0x5a6a80, 13, 11.3, -27, 2, 4.8, 4); raw.box(glass, 13, 5, -25.76, .8, 1.8, .06);
  own.box(0xb8443c, -14, 2.2, -31, 8, 4.4, 5); own.box(0x5a6a80, -14, 4.7, -31, 8.6, .6, 5.6); own.box(0xf6f0e4, -14, 5.8, -31, 1.6, 1.8, 1.6); own.ball(0xe6b440, -14, 5.9, -30, .4); own.cone(0x5a6a80, -14, 7.4, -31, 1.4, 1.4, 4); for (let i = 0; i < 4; i++) raw.box(glass, -17 + i * 2, 2.4, -28.46, 1, 1.4, .06);
  // The wide river with a paddle steamer, sailing ships and the lighthouse; woods on the far bank.
  own.box(0x5aa4d0, 0, .1, -52, 190, .1, 26); own.box(0xe8d8a8, 0, .08, -38.6, 190, .1, 3); for (let i = 0; i < 70; i++) own.box(0xc0e4f4, -70 + 140 * hash2(i, 71), .19, -41 - 22 * hash2(i, 72), 1.8, .05, .16);
  own.ball(0xf6f0e4, -5, .8, -48, 8, 1.3, 2); own.box(0xf6f0e4, -5, 2.6, -48, 10, 2, 2.6); own.box(0xb8443c, -5, 3.7, -48, 10.6, .25, 3); own.box(0xf6f0e4, -3, 4.6, -48, 4, 1.6, 2); for (let i = 0; i < 8; i++) raw.box(glass, -9 + i * 1.15, 2.7, -46.66, .7, .8, .06); own.pipe(0xb8443c, -8, .9 + .9, -46.2, 1.7, 1.7, .5, 16).rotation.x = Math.PI / 2; for (const x of [-6.4, -4.8]) own.pipe(0x2a2228, x, 6.4, -48, .28, .32, 5, 10); for (let i = 0; i < 6; i++) own.ball(0xe8e4ec, -7 - i * 1.6, 9 + i * .6, -48, .7 + i * .2, .5 + i * .16, .7 + i * .16);
  for (const [x, z] of [[17, -46], [-27, -52], [33, -54]]) { own.ball(0x8a5a36, x, .8, z, 4.4, 1, 1.3); for (const dx of [-1.6, 1.4]) { own.pipe(0x5e3a24, x + dx, 4.4, z, .09, .13, 7.6, 6); for (const [y, r] of [[3, 1.5], [5.4, 1.15]]) own.ball(0xfaf0dc, x + dx + .3, y, z + .2, r, 1.1, .16); } }
  own.pipe(0xe8dcc0, 40, .5, -38, 3.4, 4, 1.2, 14); for (let k = 0; k < 6; k++) own.pipe(k % 2 ? 0xb8443c : 0xffffff, 40, 2 + k * 2, -38, 1.5 - k * .1, 1.6 - k * .1, 2, 14); raw.pipe(0xfff2a0, 40, 13.6, -38, .8, .8, 1.3, 12); own.cone(0xb8443c, 40, 14.9, -38, 1.2, 1.3, 12);
  out.trees(130, 24, 60, [0x5fae52, 0x4f9a4a, 0x74bc5a, 0xd8a048], (x, z) => !inFront(x, z) && !(z < -12 && z > -67) && !(Math.abs(x) > 15 && Math.abs(x) < 30 && z > -9 && z < 22));
  for (let i = 0; i < 60; i++) out.tree(-72 + i * 2.44, -67 - 3 * (i % 3), 1.5, [0x4f8a58, 0x5f9862, 0x457c50][i % 3], i % 2 === 0);
  out.hills([0x8ab07a, 0x9abb88, 0x7ca48a], 24, 4); out.clouds(0xfff4e4, 12);
  return out;
}
