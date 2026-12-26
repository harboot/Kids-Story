import { addGroup } from '../../core/geometry.js';
import { TAU, createInstances, lambert, shapesOf } from './props.js';
import { createVillage } from './village.js';

// The little street in front of the bakery (scene 4): the baker's stall stands outside on the
// left, the shop behind it, and coloured houses to both sides. The camera side (+z) is open.
export const BAKERY = Object.freeze({ half: 8, back: -6, front: 9, height: 7, table: Object.freeze({ x: -3.1, z: -1.8, width: 2.5, depth: 1.1, top: .95 }) });
const CREAM = 0xfff2d8, CORAL = 0xf2705a, WOOD = 0xd8a868, DARK = 0x9a6a3c, WHITE = 0xfffaf0, GLASS = 0xffe2a0;

export function createBakery(THREE, scene, kit) {
  const street = addGroup(THREE, scene, 'Street'), { box, ball, pipe } = shapesOf(THREE, kit)(street), B = BAKERY.back, flat = color => new THREE.MeshBasicMaterial({ color, fog: false });
  box(0xc8b498, 0, -.26, 1, 38, .4, 24); createVillage(THREE, scene, kit, 'day', { garden: false, land: -.14, keep: (x, z) => Math.abs(x) > 18 || z < -13 });
  const COLS = 24, ROWS = 14, stones = createInstances(THREE, street, 'Paving stones', kit.box, lambert(THREE, 0xffffff), COLS * ROWS);
  for (let i = 0; i < COLS; i++) for (let j = 0; j < ROWS; j++) { const n = i * ROWS + j; stones.put(n, [-13.2 + i * 1.15 + (j % 2) * .5, -.15, B + .5 + j * 1.15], [1.08, .3, 1.08]); stones.color(n, [0xf0dcc0, 0xe6ceac, 0xf6e6ce, 0xdcc4a4][(i * 5 + j * 3 + i * j) % 4]); }

  /** A house front: wall, roof with tiles, windows with shutters and flower boxes. */
  const house = (x, z, w, h, wall, roof, yaw = 0, windows = []) => {
    const home = addGroup(THREE, street, 'House', x, 0, z, yaw), o = shapesOf(THREE, kit)(home); o.box(wall, 0, h / 2, -1.2, w, h, 2.4); o.box(0xb89878, 0, .2, .04, w + .04, .4, .12); o.box(WHITE, 0, h - .1, .06, w + .1, .2, .2);
    const slope = o.box(roof, 0, h + .75, -1, w + .5, .24, 3.2); slope.rotation.x = .62; for (let i = 0; i < w / .5; i++) o.pipe(roof, -w / 2 + .25 + i * .5, h - .12, .36, .26, .26, .14, 10).rotation.x = Math.PI / 2;
    for (const [wx, wy] of windows) { o.box(WHITE, wx, wy, .05, 1.1, 1.3, .1); o.box(GLASS, wx, wy, .09, .9, 1.1, .06); o.box(WHITE, wx, wy, .13, .07, 1.1, .04); o.box(WHITE, wx, wy, .13, .9, .07, .04); for (const s of [-1, 1]) o.box(roof, wx + s * .74, wy, .08, .34, 1.3, .08); o.box(DARK, wx, wy - .8, .22, 1.2, .2, .34); for (let i = 0; i < 5; i++) o.ball([0xff8fb4, 0xffd24a, 0xffffff][i % 3], wx - .46 + i * .23, wy - .62, .26, .13); }
    return o;
  };
  const shop = house(0, B, 9.4, 4.7, CREAM, CORAL, 0, [[-3.2, 3.5], [3.2, 3.5]]);
  shop.box(0xf6d8a8, 0, .95, .03, 9.3, 1.5, .1); shop.pipe(0xc8705a, 3.6, 6.3, -1.4, .3, .34, 1.6, 8);
  // The shop window (its cakes are in bakery-friends.js) under a striped awning.
  shop.box(DARK, 2.6, 1.72, .06, 3.5, 1.9, .12); shop.box(GLASS, 2.6, 1.72, .1, 3.2, 1.6, .08); shop.box(WOOD, 2.6, .84, .34, 3.5, .12, .7);
  for (let i = 0; i < 8; i++) { const tint = i % 2 ? WHITE : CORAL, x = .98 + i * .463; shop.box(tint, x, 2.98, .55, .46, .08, 1.2).rotation.x = .42; shop.ball(tint, x, 2.7, 1.1, .23, .16, .06); }
  house(-8.6, B + .2, 7, 4, 0xa8d8d0, 0xe89a4a, 0, [[-1.6, 2.4], [1.6, 2.4]]); house(8.6, B + .2, 7, 5.2, 0xffc8b0, 0x7a9ac8, 0, [[-1.7, 3.4], [1.6, 3.4], [1.6, 1.5]]);
  house(-14, 0, 8, 4.6, 0xffe09a, 0xc8705a, Math.PI / 2, [[-2, 2.6], [1.8, 2.6]]); house(14, 0, 8, 4.2, 0xc8d8f4, 0xe07a5a, -Math.PI / 2, [[-2, 2.4], [1.8, 2.4]]);
  house(-14, 8.6, 8, 5, 0xf8c0c8, 0x6a9a8a, Math.PI / 2, [[-1.8, 3]]); house(14, 8.6, 8, 5, 0xd8ecb8, 0xc8805a, -Math.PI / 2, [[1.8, 3]]);
  for (const [x, z, r] of [[-11, -3, 1.1], [11, -3.2, 1.2], [-11, 4.6, 1], [11, 4.4, 1.05]]) { pipe(DARK, x, 1, z, .16, .24, 2, 7); for (const [dx, dy, dz, k] of [[0, 2.9, 0, 1], [-.7, 2.5, .2, .7], [.7, 2.6, -.1, .72], [.1, 3.5, .1, .66]]) ball(k < .7 ? 0x9ad86a : 0x74c25a, x + dx * r, dy, z + dz, r * k); }

  // Bunting over the street, clouds and a sun.
  for (let i = 0; i < 25; i++) { const u = i / 24, x = -7.8 + 15.6 * u, y = 5.4 - 1.5 * Math.sin(Math.PI * u); box(DARK, x, y, -4.6, .68, .03, .03).rotation.z = -.3 * Math.cos(Math.PI * u); kit.mesh(new THREE.ConeGeometry(.2, .42, 3), kit.matte([CORAL, 0xffd24a, 0x58b4d8, 0x8ccf6a][i % 4]), x, y - .24, -4.6, 1, 1, .25, street).rotation.x = Math.PI; }
  const sky = addGroup(THREE, street, 'Sky'), white = flat(0xffffff), puff = new THREE.SphereGeometry(1, 12, 8); for (const [x, y, z, r] of [[-15, 13, -26, 2.2], [3, 16, -28, 2.6], [18, 12, -25, 2]]) for (const [dx, dy, k] of [[0, 0, 1], [-1.1, -.25, .7], [1.1, -.2, .75], [.4, .35, .7]]) kit.mesh(puff, white, x + dx * r, y + dy * r, z, r * k, r * k * .7, r * k * .5, sky).name = 'Cloud';
  kit.mesh(puff, flat(0xffe27a), -7, 15, -30, 2, 2, 2, sky).name = 'Sun';

  // The baker's table with a checked cloth, loaves at the back.
  const T = BAKERY.table; box(WOOD, T.x, T.top - .05, T.z, T.width, .1, T.depth); for (const s of [-1, 1]) for (const d of [-1, 1]) box(DARK, T.x + s * (T.width / 2 - .12), T.top / 2 - .05, T.z + d * .42, .12, T.top - .1, .12);
  for (let i = 0; i < 10; i++) { const x = T.x - T.width / 2 + .125 + i * .25; box(i % 2 ? CORAL : WHITE, x, T.top - .2, T.z + T.depth / 2 + .02, .25, .4, .03); box(i % 2 ? CORAL : WHITE, x, T.top + .01, T.z, .25, .02, T.depth + .02); pipe(i % 2 ? CORAL : WHITE, x, T.top - .4, T.z + T.depth / 2 + .02, .125, .125, .03, 10).rotation.x = Math.PI / 2; }
  for (let i = 0; i < 3; i++) { ball(0xd08a3c, T.x - .3 + i * .36, T.top + .12, T.z - .34, .15, .12, .22); for (const d of [-.1, .02]) ball(0xf4c87a, T.x - .3 + i * .36, T.top + .225, T.z - .34 + d, .08, .025, .03); }
}
