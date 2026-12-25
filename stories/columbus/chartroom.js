import { addGroup } from '../../core/geometry.js';
import { createShipModel } from './harbour.js';
import { TAU, chance, createInstances, lambert, shapeOf, shapesOf } from './props.js';

// The chart room in Lisbon, by night: a doll's house whose front is open (+z). Plank floor,
// shelves of rolled charts, a great window over the harbour with moon, stars and ships.
export const ROOM = Object.freeze({ half: 8.6, back: -7, front: 9.5, height: 7.4 });
const WINDOW = Object.freeze({ x: 0, y: 3.7, w: 5.2, h: 3 });

export function createChartRoom(THREE, scene, kit) {
  const room = addGroup(THREE, scene, 'Chart room'), own = shapesOf(THREE, kit)(room), { half: H, back: B, front: F, height: T } = ROOM;
  // Planks in three woods, and a red carpet under the great table.
  const planks = createInstances(THREE, room, 'Planks', kit.box, lambert(THREE, 0xffffff), 26 * 6);
  for (let i = 0; i < 26; i++) for (let j = 0; j < 6; j++) { const n = i * 6 + j; planks.put(n, [-H + .35 + i * .67, -.1, B + 1.4 + j * 2.8 - (i % 3) * .5], [.64, .2, 2.76]); planks.color(n, [0x8a5c36, 0x9a6a40, 0x7c5030, 0xa5744a][(n * 7 + j) % 4]); }
  own.box(0xa8382e, 0, .015, -1.6, 6.4, .02, 4.6); own.box(0xe0b050, 0, .03, -1.6, 5.8, .012, 4); own.box(0xa8382e, 0, .04, -1.6, 5.4, .012, 3.6);

  // Walls: cream above, dark panelling below, beams; the back wall is built round the window.
  const wall = (tint, x, y, z, w, h, d) => own.box(tint, x, y, z, w, h, d), { x: wx, y: wy, w: ww, h: wh } = WINDOW, left = wx - ww / 2, right = wx + ww / 2, low = wy - wh / 2, high = wy + wh / 2;
  wall(0xe8cc9a, (-H + left) / 2, T / 2, B - .2, left + H, T, .4); wall(0xe8cc9a, (H + right) / 2, T / 2, B - .2, H - right, T, .4); wall(0xe8cc9a, wx, low / 2, B - .2, ww, low, .4); wall(0xe8cc9a, wx, (high + T) / 2, B - .2, ww, T - high, .4);
  for (const s of [-1, 1]) { wall(0xdcbc8a, s * (H + .2), T / 2, (B + F) / 2, .4, T, F - B); wall(0x6a4428, s * (H - .03), .7, (B + F) / 2, .1, 1.4, F - B); wall(0x5a3820, s * (H - .1), 1.45, (B + F) / 2, .24, .12, F - B); for (let z = B + .2; z < F; z += 3.1) wall(0x5a3820, s * (H - .06), T / 2, z, .2, T, .3); }
  wall(0x6a4428, 0, .7, B + .04, H * 2, 1.4, .1); wall(0x5a3820, 0, 1.45, B + .1, H * 2, .12, .24); for (const x of [-H, -5.4, 5.4, H]) wall(0x5a3820, x, T / 2, B + .06, .3, T, .2); wall(0x5a3820, 0, T - .1, B + .15, H * 2, .3, .4);
  // The window frame, shutters and sill.
  for (const x of [left, wx, right]) wall(0x5a3820, x, wy, B + .08, x === wx ? .1 : .22, wh + .22, .16); for (const y of [low, wy, high]) wall(0x5a3820, wx, y, B + .1, ww + .2, y === wy ? .1 : .22, .16); wall(0x7a5030, wx, low - .14, B + .3, ww + .7, .14, .55);
  for (const s of [-1, 1]) { const shutter = own.box(0x2f6a5a, wx + s * (ww / 2 + .62), wy, B + .2, 1.1, wh, .1); shutter.rotation.y = -s * .25; }

  // Shelves of rolled charts and books on both sides of the window.
  const rolls = createInstances(THREE, room, 'Rolled charts', new THREE.CylinderGeometry(.11, .11, 1, 8).rotateX(Math.PI / 2), lambert(THREE, 0xffffff), 96), books = createInstances(THREE, room, 'Books', kit.box, lambert(THREE, 0xffffff), 72);
  let r = 0, b = 0;
  for (const s of [-1, 1]) for (let level = 0; level < 4; level++) {
    const y = 1.9 + level * 1.15, x = s * 6.9;
    wall(0x6a4428, x, y, B + .45, 2.6, .1, .8);
    for (let i = 0; i < 12; i++) if (level % 2 === 0) { rolls.put(r, [x - 1.1 + i * .2, y + .16 + (i % 3 === 0 ? .18 : 0), B + .45], [1, 1, .6 + .2 * chance(r)]); rolls.color(r++, [0xf6e2b4, 0xe8cc90, 0xfff0d0, 0xd8b878][i % 4]); }
    for (let i = 0; i < 9; i++) if (level % 2) { const h = .55 + .35 * chance(b + 4); books.put(b, [x - 1.1 + i * .27, y + .05 + h / 2, B + .45], [.2, h, .5], [0, 0, i === 8 ? -.25 : 0]); books.color(b++, [0xa8382e, 0x2f5a8a, 0x3f7a4a, 0xd8a040, 0x6a3a6a][b % 5]); }
  }
  for (const s of [-1, 1]) wall(0x5a3820, s * 8.3, 3.6, B + .45, .14, 5, .8);

  // Beyond the window: the night sky, the moon, stars, roofs of Lisbon and a ship at anchor.
  const flat = color => new THREE.MeshBasicMaterial({ color, fog: false });
  const night = new THREE.Mesh(new THREE.PlaneGeometry(34, 16), flat(0x16264e)); night.position.set(0, 5, B - 9); night.name = 'Night sky'; room.add(night);
  kit.mesh(new THREE.CircleGeometry(.75, 24), flat(0xfff2c0), 1.7, 5, B - 8.8, 1, 1, 1, room).name = 'Moon';
  const stars = createInstances(THREE, room, 'Stars', new THREE.OctahedronGeometry(1, 0), flat(0xfff6d8), 70);
  for (let i = 0; i < 70; i++) stars.put(i, [-14 + 28 * chance(i + 3), 3 + 9 * chance(i + 90), B - 8.9], .03 + .05 * chance(i + 7));
  own.box(0x1f4a7a, 0, .6, B - 6, 30, 1.6, 5);
  for (let i = 0; i < 16; i++) { const x = -12 + i * 1.6, h = 1.2 + 1.3 * chance(i + 40); if (Math.abs(x) < 2) continue; own.box([0x8a7a90, 0x9a8494, 0x7c6e88][i % 3], x, h / 2 + .6, B - 4.5, 1.4, h, .6); own.cone(0x7a3a3a, x, h + 1, B - 4.5, 1, .8, 4).rotation.y = Math.PI / 4; own.box(0xffd870, x, h * .7 + .5, B - 4.18, .3, .34, .02); }
  const ship = addGroup(THREE, room, 'Anchored ship', -.6, 1.3, B - 5.2); ship.scale.setScalar(.42); createShipModel(THREE, kit, ship, { sail: 0xc8d0e8 });

  // A hanging lantern, a sea chart and a wind rose on the walls.
  own.pipe(0x4a4048, -4.2, T - .9, -2.5, .02, .02, 1.8, 4); own.box(0x4a4048, -4.2, T - 1.75, -2.5, .42, .1, .42); own.box(0x4a4048, -4.2, T - 2.3, -2.5, .42, .08, .42);
  kit.mesh(new THREE.IcosahedronGeometry(.2, 1), flat(0xffd870), -4.2, T - 2.02, -2.5, 1, 1.2, 1, room).name = 'Lantern light';
  for (const s of [-1, 1]) { const chart = addGroup(THREE, room, 'Wall chart', s * (H - .08), 3.6, -1.5, -s * Math.PI / 2), c = shapesOf(THREE, kit)(chart); c.box(0xf0dcae, 0, 0, 0, 3.2, 2.2, .04); for (let i = 0; i < 14; i++) c.ball([0x8ab870, 0x6a9a60][i % 2], -1.2 + 2.4 * chance(i + s * 9 + 20), -.7 + 1.4 * chance(i + 55), .03, .28 * chance(i + 2) + .12, .18, .02); c.pipe(0x6a4428, 0, 1.15, 0, .07, .07, 3.4, 6).rotation.z = Math.PI / 2; }
  const rose = [];
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, long = i % 2 ? .55 : 1.05; rose.push([Math.sin(a) * long, Math.cos(a) * long, 0], [Math.sin(a - .4) * .22, Math.cos(a - .4) * .22, 0], [0, 0, 0]); }
  kit.mesh(shapeOf(THREE, rose), new THREE.MeshLambertMaterial({ color: 0xc8402e, side: THREE.DoubleSide }), 3.9, 5.5, B + .04, 1, 1, 1, room).name = 'Wind rose';
}
