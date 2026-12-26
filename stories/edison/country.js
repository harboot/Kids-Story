// What lies round the scenes: Milan (1), Port Huron (2), the country along the line (3), Mount Clemens
// (4), Menlo Park (5, 6, 7 and 10), New York (8) and West Orange (9). Nothing stands where the camera is.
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

/** Fields in rows round the middle: corn, cabbages, wheat and haystacks, where `keep(x, z)` allows. */
function plantFields({ own }, places, keep) {
  places.forEach(([cx, cz, w, d], n) => {
    if (!keep(cx, cz)) return;
    own.box([0x9a7a4c, 0x8a6a44, 0xd8b860][n % 3], cx, .05, cz, w, .1, d);
    for (let x = -w / 2 + .6; x < w / 2; x += 1.1) for (let z = -d / 2 + .6; z < d / 2; z += 1.2) {
      if (n % 3 === 0) { own.cone(0x6aa03c, cx + x, .75, cz + z, .26, 1.4, 5); own.ball(0xf0c850, cx + x + .12, .95, cz + z, .09, .2, .09); } else if (n % 3 === 1) own.ball(0x8ac45a, cx + x, .26, cz + z, .36, .28, .36);
      else if (Math.round(x * 10 + z * 7) % 4 === 0) { own.cone(0xe8c45a, cx + x, .7, cz + z, .7, 1.4, 8); }
    }
  });
}
/** Cows, brown and white, on the grass. */
function graze({ local }, places) {
  places.forEach(([x, z, yaw], i) => { const o = local(x, z, yaw), hide = i % 2 ? 0xfaf4ea : 0xa86a42; o.ball(hide, 0, 1, 0, .95, .55, .5); o.ball(i % 2 ? 0x4a3a34 : 0xfaf4ea, .3, 1.12, .12, .42, .42, .42); o.ball(hide, 1.05, 1.35, 0, .34, .3, .26); o.ball(0xf0b8a8, 1.32, 1.26, 0, .14, .13, .17); for (const dx of [-.6, .6]) for (const dz of [-.26, .26]) o.pipe(hide, dx, .32, dz, .09, .09, .64, 6); });
}
/** A red barn with a pitched roof and white doors. */
function redBarn({ local }, x, z, yaw) { const o = local(x, z, yaw); o.box(0xb8483c, 0, 2.4, 0, 7, 4.8, 5.4); for (let i = 0; i < 5; i++) o.box(0x6a4a48, 0, 5 + i * .48, 0, 7.5, .5, 6 - i * 1.25); o.box(0xf6f0e4, 0, 1.6, 2.74, 2.6, 3.2, .06); o.box(0xb8483c, 0, 1.6, 2.78, 2.2, 2.8, .06); }

/** Milan, Ohio: the canal going on through farmland, with boats, a mill, barns and a village. `canal`: its z. */
export function createMilan(THREE, scene, kit, canal) {
  const out = createLand(THREE, scene, kit, { tints: [0x6cb04a, 0x78bc52, 0x5ea242, 0x86c45a], edge: 0xc4d8a0 }), { own, raw, local, home } = out, glass = 0x8fc0dc;
  const keep = (x, z) => (Math.abs(x) > 18 || z < -22) && Math.abs(z - canal) > 3.4;
  for (const s of [-1, 1]) { own.box(0x4aa4d0, s * 59, .1, canal, 62, .1, 3.8); for (const e of [-2, 2]) own.box(0xb4aca0, s * 59, .18, canal + e, 62, .3, .4); own.box(0xd8b888, s * 59, .09, canal + 3, 62, .05, 1.2); }
  for (const [x, tint] of [[-32, 0x4a7a5a], [36, 0xe0a83c], [56, 0x4a76a8]]) { own.box(tint, x, .5, canal, 4.4, .7, 1.6); own.box(0xfaf0dc, x - .3, 1.15, canal, 2.6, .8, 1.3); own.box(0x7a5236, x - .3, 1.6, canal, 2.9, .12, 1.5); for (let i = 0; i < 4; i++) own.box(0x2a2228, x - 1.2 + i * .6, 1.2, canal + .67, .3, .3, .03); }
  plantFields(out, [[-24, 2, 9, 10], [25, 3, 9, 10], [-37, 6, 10, 12], [38, 8, 10, 12], [-25, 17, 10, 12], [26, 18, 10, 12], [-46, 22, 10, 12], [46, 24, 10, 12]], keep);
  for (let i = 0; i < 11; i++) home(-40 + i * 8, -26 - (i % 2) * 3, 0, i, { glass, roof: [0x7a5a58, 0x5a6a80, 0x8a4a3a][i % 3] });
  redBarn(out, -34, -4, .8); redBarn(out, 34, -4.6, -.8); redBarn(out, -20, -36, .3);
  own.box(0xf6f0e4, 6, 3, -37, 5, 6, 7); own.box(0xf6f0e4, 6, 4.5, -33, 2.4, 9, 2.4); own.cone(0x5a6a80, 6, 11.3, -33, 2, 4.8, 4); raw.box(glass, 6, 5, -31.76, .8, 1.8, .06);
  // The mill with its sails.
  own.pipe(0xf4e4c8, 24, 4.4, -38, 1.7, 2.7, 8.8, 10); own.cone(0x8a4a3a, 24, 9.8, -38, 2.2, 2, 10); const mill = local(24, -38, -.5); for (let k = 0; k < 4; k++) { const a = .5 + k * TAU / 4, sail = mill.box(0xfaf4ea, Math.sin(a) * 3, 8.4 + Math.cos(a) * 3, 2.7, 1, 5.2, .1); sail.rotation.order = 'YXZ'; sail.rotation.z = -a; }
  graze(out, [[-19, -5, .5], [19.4, -5.6, 2.6], [-20, 10.4, 1.2], [21, -20, .3], [-30, -20.4, 2.8], [31, 12, 1]]);
  out.trees(130, 18, 60, [0x5fae52, 0x4f9a4a, 0x74bc5a], (x, z) => keep(x, z) && !(z < -21 && z > -42) && !(Math.abs(x) > 18 && Math.abs(x) < 52 && z > -8 && z < 31) && !inFront(x, z));
  out.hills([0x8ac07a, 0x9acb88, 0x7cb48a], 24, 5);
  return out;
}

/** Mount Clemens: the railway going on both ways, the town behind the station and farms in front. `track`: its z. */
export function createMountClemens(THREE, scene, kit, track) {
  const out = createLand(THREE, scene, kit, { tints: [0x86b44a, 0x94c256, 0x76a640, 0xc8b44a], edge: 0xd8d09c }), { own, raw, home } = out, glass = 0x8fc0dc;
  for (const s of [-1, 1]) { own.box(0x9a8a76, s * 59, .06, track, 70, .06, 2.2); for (let i = 0; i < 82; i++) own.box(0x5e3a24, s * (24.5 + i * .8), .12, track, .3, .1, 1.7); for (const e of [-.55, .55]) own.box(0x4a4852, s * 58.5, .3, track + e, 69, .1, .09); for (let i = 0; i < 8; i++) { const x = s * (22 + i * 6); own.box(0x5e3a24, x, 1.95, -3.4, .14, 3.8, .14); own.box(0x5e3a24, x, 3.65, -3.4, .9, .08, .08); } for (const e of [-.35, .35]) own.box(0x2a2228, s * 42 + e, 3.75, -3.4, 44, .02, .02); }
  // A goods train waits far down the line.
  for (let car = 0; car < 5; car++) { const x = 34 + car * 5; own.box([0xb8443c, 0xc88a3c, 0x4a7a5a, 0x4a76a8, 0x8a5a36][car], x, 1.7, track, 4.4, 2.2, 1.9); own.box(0x4a4852, x, 2.9, track, 4.7, .2, 2.1); for (const dx of [-1.4, 1.4]) for (const e of [-.8, .8]) own.ball(0x2a2228, x + dx, .6, track + e, .42, .42, .1); }
  for (let i = 0; i < 11; i++) home(-41 + i * 8.2, -19 - (i % 2) * 3, 0, i, { glass, roof: [0x7a5a58, 0x5a6a80, 0x8a4a3a][i % 3] });
  for (let i = 0; i < 9; i++) out.block(-34 + i * 8.4, -33 - (i % 2) * 3, 5, 5 + 3 * hash2(i, 91), [0xb0604a, 0xe0c090, 0x8aa0a8][i % 3], glass);
  own.box(0xf6f0e4, -9, 3, -43, 5, 6, 7); own.box(0xf6f0e4, -9, 5, -39, 2.4, 10, 2.4); own.cone(0x5a6a80, -9, 12.3, -39, 2, 4.8, 4); own.pipe(0xc8705a, 22, 5, -26, 1.9, 1.9, 6, 14); own.cone(0x5a4440, 22, 8.8, -26, 2.3, 1.8, 14);
  // Farms in front, a river and a wooden bridge.
  plantFields(out, [[-19, 14, 10, 10], [19, 13, 10, 10], [-6, 22, 11, 9], [8, 23, 11, 9], [-32, 15, 10, 12], [33, 14, 10, 12], [-20, 28, 10, 10], [22, 27, 10, 10]], () => true);
  own.box(0x5aa4d0, 0, .09, 41, 176, .08, 7); own.box(0x8a5a36, 0, .7, 41, 3, .2, 9); for (const s of [-1, 1]) own.box(0x8a5a36, s * 1.4, 1.4, 41, .12, .12, 9);
  redBarn(out, -34, 31, 2.6); redBarn(out, 36, 30, -2.4); home(-8, 32.6, Math.PI, 4, { glass }); home(11, 33, Math.PI, 6, { glass });
  graze(out, [[-17, 6, .5], [18, 5, 2.6], [-26, 5.6, 1.2], [27, 4.6, .3], [1.4, 15.4, 2.8], [2, 30, 1]]);
  out.trees(150, 16, 62, [0x5a9a44, 0x46863a, 0x74b04a], (x, z) => Math.abs(z - track) > 3 && Math.abs(z + 3.4) > 2 && !(z < -15 && z > -48 && Math.abs(x) < 46) && !(z > 6 && z < 46 && Math.abs(x) < 42) && Math.abs(z - 41) > 5);
  out.hills([0x9ab86a, 0xaac47a, 0x8aac70], 24, 4);
  return out;
}

/** The far country along the line: it stands still, so everything here is far away. `land`: the ground's height. */
export function createFarCountry(THREE, scene, kit, land) {
  const out = createLand(THREE, scene, kit, { land, tints: [0x7ab84a, 0x88c456, 0x6aa840, 0xc8b84a], edge: 0xc8d8a8 }), { own, home } = out, glass = 0x8fc0dc;
  for (const e of [-1, 1]) own.box(0x9a8a76, e * 60, .03, 0, 62, .06, 6.8);
  // The lake shore with sails, a town with a spire, woods and hills.
  own.box(0x5aa4d0, -8, .06, -63, 96, .06, 13); for (const x of [-38, -21, -6, 13, 27]) { own.ball(0x8a5a36, x, .5, -61, 1.9, .5, .7); own.cone(0xfaf0dc, x + .3, 2.8, -61, 1.2, 3.8, 3); }
  for (let i = 0; i < 13; i++) home(-46 + i * 7.6, -48 - (i % 3) * 2, 0, i, { glass, roof: [0x7a5a58, 0x5a6a80, 0x8a4a3a][i % 3] });
  own.box(0xf6f0e4, 10, 5, -53, 3, 10, 3); own.cone(0x5a6a80, 10, 12.8, -53, 2.4, 5.6, 4); redBarn(out, -30, -43, .2); redBarn(out, 34, -43, -.2);
  out.trees(150, 40, 60, [0x5fae52, 0x4f9a4a, 0x74bc5a], (x, z) => Math.abs(z) > 34 && !(z < -41 && z > -70 && Math.abs(x) < 52));
  out.hills([0x8ac07a, 0x9acb88, 0x7cb48a], 24, 6);
  return out;
}

/** New York at dusk: streets of houses on every side, the river, tall ships and the great new bridge. */
export function createNewYork(THREE, scene, kit) {
  const out = createLand(THREE, scene, kit, { tints: [0xb89c84, 0xa88c78, 0xc4a890], edge: 0x9a7a8c, tone: { color: 0x5a4a78, amount: .38 } }), { own, raw } = out;
  const BRICK = [0xb0604a, 0xc89060, 0x8a6a7a, 0x9a5448, 0x7a8a70];
  // Lamplight behind only a few windows: the electric light is still to come.
  for (const [near, count] of [[24, 17], [31, 21], [38, 25]]) for (let i = 0; i < count; i++) { const a = Math.PI + (i / (count - 1) - .5) * 4.3, x = Math.sin(a) * near, z = Math.cos(a) * near; if (z < -12 && z > -20.5 && Math.abs(x) < 38 || x > 24 && z < -6) continue; const tall = 6 + 6 * hash2(i, near); out.block(x, z, 4.4, tall, BRICK[(i + count) % 5], hash2(i, near + 3) > .6 ? 0xe8a860 : 0x4a5478); own.box(0x4a3a44, x + .9, tall + .8, z, .6, 1.2, .6); if (i % 3 === 0) { own.pipe(0x8a5a3c, x - .8, tall + 1.3, z, .75, .75, 1.3, 10); own.cone(0x4a3a44, x - .8, tall + 2.3, z, .9, .7, 10); } }
  // Trinity Church and a few more spires.
  for (const [x, z, k] of [[-27, -42, 1.2], [9, -44, 1], [-46, -18, .9]]) { own.box(0x8a6050, x, 5 * k, z, 4 * k, 10 * k, 4 * k); own.cone(0x6a5060, x, 15.4 * k, z, 2.7 * k, 11 * k, 4); raw.box(0xe8a860, x, 6 * k, z + 2.03 * k, 1.1, 2.6, .06); }
  // The East River with the bridge, its towers and cables, ships and Brooklyn on the far side.
  const RX = 52, RZ = -34, river = own.box(0x7aa0c8, RX, .08, RZ, 26, .08, 120); river.rotation.y = .5;
  const along = (t, off = 0) => [RX + Math.cos(.5) * t + Math.sin(.5) * off, RZ - Math.sin(.5) * t + Math.cos(.5) * off], piece = (tint, t, y, w, h, d, off = 0) => { const [x, z] = along(t, off), part = own.box(tint, x, y, z, w, h, d); part.rotation.y = .5; return part; };
  piece(0x6a5a60, 0, 6, 46, .5, 3); for (const t of [-9, 9]) { for (const off of [-1.6, 0, 1.6]) piece(0xc8a88c, t, 7, 1.8, 14, .8, off); piece(0xc8a88c, t, 14.4, 2.1, 1.4, 4.6); piece(0xc8a88c, t, 5.4, 2.1, .9, 4.6); }
  for (const off of [-1.5, 1.5]) for (let i = 0; i < 45; i++) { const t = -22 + i, u = Math.abs(t) < 9 ? (t / 9) ** 2 : Math.max(0, 1 - (Math.abs(t) - 9) / 13), y = 6.8 + 7.4 * u; piece(0x4a4458, t, y, 1.25, .16, .16, off); if (i % 2) piece(0x4a4458, t, (y + 6.2) / 2, .07, y - 6.2, .07, off); }
  for (const [t, off] of [[-4, 16], [5, 24], [-6, -18], [3, 34]]) { const [x, z] = along(t, off); own.ball(0x6a4a3c, x, .8, z, 1.5, .9, 4); for (const dz of [-1.6, 1.4]) { own.pipe(0x5e3a24, x, 4.6, z + dz, .1, .14, 8, 6); for (const [y, r] of [[3.2, 1.6], [5.8, 1.2]]) own.ball(0xfaf0dc, x, y, z + dz + .2, r, 1.1, .16); } }
  for (let i = 0; i < 18; i++) { const [x, z] = along(17 + 5 * hash2(i, 95), -44 + i * 5); if (Math.hypot(x, z) < 88) out.block(x, z, 4, 4 + 5 * hash2(i, 96), BRICK[i % 5], i % 3 ? 0x4a5478 : 0xe8a860); }
  for (let i = 0; i < 14; i++) { const x = -20 + 3 * hash2(i, 97) - 3 * (i % 3), z = 16 + i * 1.6; out.tree(x, z, 1.1, 0x5f8a50); }
  out.hills([0x7a7a8a, 0x8a8494, 0x6c7084], 24, 3);
  return out;
}

/** West Orange: the brick laboratory, streets of homes, orchards and fields, beyond the yard's own town. */
export function createWestOrange(THREE, scene, kit) {
  const out = createLand(THREE, scene, kit, { tints: [0x7ab04e, 0x8abc5a, 0x6ea044], edge: 0xbcd4a4 }), { own, raw, home } = out, glass = 0x8fc0dc, roofs = [0x7a5a58, 0x5a6a80, 0x8a4a3a];
  // Thomas's laboratory on the left: a long brick building, three smaller ones and a tall chimney.
  own.box(0xb0604a, -24, 4, 2, 7, 8, 24); own.box(0x5a4a58, -24, 8.2, 2, 7.6, .4, 24.6); own.box(0xe8d8b8, -20.46, 5.4, 2, .1, .25, 24);
  for (let i = 0; i < 9; i++) for (const y of [1.7, 4, 6.7]) raw.box(glass, -20.46, y, -8.4 + i * 2.6, .08, 1.5, 1.3);
  for (let i = 0; i < 3; i++) { const z = -6 + i * 9; own.box(0xa8584a, -36, 2.2, z, 11, 4.4, 5); own.box(0x5a4a58, -36, 4.6, z, 11.6, .4, 5.6); for (const dz of [-1.5, 0, 1.5]) raw.box(glass, -30.46, 2.3, z + dz, .08, 1.6, .9); }
  own.pipe(0xa8584a, -36, 7, 19, .8, 1.3, 14, 12); own.pipe(0x6a3a34, -36, 14, 19, 1, 1, .5, 12); for (let i = 0; i < 6; i++) own.ball(0xf4f2f4, -36 - i * 1.3, 15.2 + i * .9, 19, .9 + i * .25, .7 + i * .2, .9 + i * .2);
  // A street of homes on the right with a lane, and more homes on the slopes behind them.
  own.box(0xd8b888, 19, .1, 8, 3, .06, 38);
  for (let i = 0; i < 5; i++) home(25, -7 + i * 8, -Math.PI / 2, i, { glass, roof: roofs[i % 3] });
  for (let i = 0; i < 4; i++) home(35, -4 + i * 9, -Math.PI / 2, i + 2, { glass, roof: roofs[(i + 1) % 3] });
  // An orchard, fields and cows farther round.
  for (const [cx, cz] of [[48, 0], [48, 18]]) for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) { const x = cx - 4.8 + i * 3.2, z = cz - 4.8 + k * 3.2; out.tree(x, z, .9, 0x6fbf5a); for (let n = 0; n < 5; n++) own.ball(0xe8493f, x + Math.sin(n * 1.3) * 1, 1.8 + .25 * (n % 3), z + Math.cos(n * 1.3) * 1, .14); }
  plantFields(out, [[-50, -4, 10, 12], [-50, 12, 10, 12], [-24, 26, 10, 12], [-10, 34, 10, 10], [4, 34, 10, 10], [18, 36, 10, 10]], () => true);
  graze(out, [[-17, 13, .5], [-15, 18, 2.6], [15.5, 14, 1.2], [12, 25, .3], [-6, 24, 2.8], [2, 26, 1]]);
  out.trees(150, 16, 60, [0x5fae52, 0x4f9a4a, 0x74bc5a], (x, z) => !(z < -11 && z > -43 && Math.abs(x) < 54) && !(z >= -11 && z < 42 && Math.abs(x) < 57));
  // Trees stand in the gaps between the buildings, where nothing else does.
  for (const [x, z] of [[-17.5, -7], [-17.5, 0], [-17.5, 7], [16, -5], [16, 3], [16, 21], [-43, -6], [-43, 3], [-43, 12], [-30, 32], [30, 38], [41.5, -10], [41.5, 27], [-38, 28]]) out.tree(x, z, 1.1, 0x5aa246);
  out.hills([0x7ab07a, 0x8abb88, 0x6ca47a], 24, 7); out.clouds(0xffffff, 12);
  return out;
}
