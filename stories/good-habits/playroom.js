import { addGroup } from '../../core/geometry.js';
import { sideFrame, wallWithHoles } from '../../core/outside.js';
import { TAU, chance, createInstances, lambert, shapesOf } from './props.js';
import { createVillage, createVillageRain } from './village.js';

// The playroom on a rainy day (scene 9): an open front like a doll's house, a window with rain.
export const PLAYROOM = Object.freeze({ half: 7.4, back: -5.6, front: 9, height: 6.4 });
export const PANE = Object.freeze({ x: -1.6, y: 3.6, w: 4.4, h: 2.7 });
/** The window in each side wall: { c, y, w, h } (core/outside.js). */
const SIDE_WINDOW = Object.freeze({ c: 4.7, y: 3.5, w: 3.2, h: 2.6 });

export function createPlayroom(THREE, scene, kit) {
  const room = addGroup(THREE, scene, 'Playroom'), { box, ball, pipe } = shapesOf(THREE, kit)(room), { half: H, back: B, front: F, height: T } = PLAYROOM, PAPER = 0xcfe8d8, WHITE = 0xfffaf0, WOOD = 0xc08a58, TRIM = 0xf2b05a;
  const planks = createInstances(THREE, room, 'Planks', kit.box, lambert(THREE, 0xffffff), 22 * 6);
  for (let i = 0; i < 22; i++) for (let j = 0; j < 6; j++) { const n = i * 6 + j; planks.put(n, [-H + .34 + i * .672, -.1, B + 1.2 + j * 2.6 - (i % 3) * .5], [.65, .2, 2.57]); planks.color(n, [0xe0b078, 0xd8a468, 0xe8bc86, 0xcf9c62][(n * 5 + j) % 4]); }
  for (const [tint, rx, rz, y] of [[0x7ac4e8, 4, 3, .012], [0xfff2d8, 3.6, 2.65, .02], [0x9ad8b0, 3.2, 2.3, .028]]) pipe(tint, 0, y, -.2, 1, 1, .02, 44).scale.set(rx, 1, rz);
  // The back wall is built round the window.
  const { x: wx, y: wy, w: ww, h: wh } = PANE, left = wx - ww / 2, right = wx + ww / 2, low = wy - wh / 2, high = wy + wh / 2;
  box(PAPER, (-H + left) / 2, T / 2, B - .2, left + H, T, .4); box(PAPER, (H + right) / 2, T / 2, B - .2, H - right, T, .4); box(PAPER, wx, low / 2, B - .2, ww, low, .4); box(PAPER, wx, (high + T) / 2, B - .2, ww, T - high, .4);
  for (const x of [left, wx, right]) box(WHITE, x, wy, B + .08, x === wx ? .1 : .2, wh + .2, .16); for (const y of [low, wy, high]) box(WHITE, wx, y, B + .1, ww + .2, y === wy ? .1 : .2, .16); box(WHITE, wx, low - .14, B + .3, ww + .6, .12, .5);
  pipe(WOOD, wx, high + .3, B + .34, .05, .05, ww + 2.2, 8).rotation.z = Math.PI / 2; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) pipe(i % 2 ? 0xffd24a : 0xf2b05a, wx + s * (ww / 2 + .15 + i * .2), wy, B + .3, .12, .16, wh + .5, 7);
  for (const s of [-1, 1]) { wallWithHoles({ box }, PAPER, 'z', { at: s * (H + .2), from: B, to: F, height: T, holes: [SIDE_WINDOW] }); sideFrame({ box }, WHITE, s * (H + .2), SIDE_WINDOW); box(WHITE, s * (H - .05), .5, (B + F) / 2, .1, 1, F - B); box(TRIM, s * (H - .08), 1.04, (B + F) / 2, .18, .1, F - B); }
  box(WHITE, 0, .5, B + .05, H * 2, 1, .1); box(TRIM, 0, 1.04, B + .08, H * 2, .1, .18); box(WHITE, 0, T - .15, B + .06, H * 2, .3, .16); box(0xfff2dc, 0, T + .3, (B + F) / 2, H * 2 + .8, .2, F - B);
  // Stars and dots on the paper, and a row of flags.
  for (let i = 0; i < 46; i++) { const x = -H + .5 + chance(i) * (H * 2 - 1), y = 1.6 + chance(i + 30) * 4; if (x > left - 1 && x < right + 1 && y > low - .4 && y < high + .5) continue; ball([0xffffff, 0xffd24a, 0xff8fb4][i % 3], x, y, B + .02, .09, .09, .02); }
  for (let i = 0; i < 24; i++) { const x = -H + .4 + i * .625, y = 5.75 - .22 * Math.sin(Math.PI * (i % 6) / 5); kit.mesh(new THREE.ConeGeometry(.22, .4, 3), kit.matte([0xf2705a, 0xffd24a, 0x58b4d8, 0x8ccf6a][i % 4]), x, y, B + .12, 1, 1, .15, room).rotation.z = Math.PI; }
  // Outside: the wet village, and close by a tree and low clouds.
  createVillage(THREE, scene, kit, 'rain'); const pour = createVillageRain(THREE, scene);
  pipe(0x7a5a3c, -3, 2.2, B - 3.4, .12, .18, 2.2, 7); ball(0x4f8a5a, -3, 3.6, B - 3.4, 1, .9, .7);
  for (const [x, y] of [[-3.8, 5], [-1, 5.3], [1, 4.9]]) for (const [dx, r] of [[-.5, .4], [0, .55], [.55, .38]]) ball(0xc8d4e0, x + dx, y, B - 3, r, r * .65, .2);
  // A shelf unit of books on the left.
  box(WOOD, -6.3, 1.5, B + .5, 1.7, 3, .8); for (let row = 0; row < 3; row++) for (let i = 0; i < 7; i++) box([0xf2705a, 0x58b4d8, 0xffd24a, 0x8ccf6a, 0xa98af0][(i + row * 2) % 5], -6.95 + i * .21, .65 + row * .9, B + .93, .17, .6 + .12 * chance(i + row * 9), .06);
  // Rain on the other side of the glass.
  const drops = createInstances(THREE, room, 'Raindrops', kit.box, new THREE.MeshBasicMaterial({ color: 0xe0f0ff }), 70); let time = 0;
  const fall = dt => { time += dt; pour(time); for (let i = 0; i < 70; i++) { const u = (time * (.7 + .3 * chance(i)) + chance(i + 50)) % 1; drops.put(i, [left + chance(i + 3) * ww - .15 * u, high + .3 - u * (wh + .7), B - .5 - chance(i + 7) * 1.6], [.02, .26, .02], [0, 0, -.06]); } };
  fall(0);
  return { update: fall, reset() { time = 0; fall(0); } };
}
