import { addGroup } from '../../core/geometry.js';
import { sideFrame, wallWithHoles } from '../../core/outside.js';
import { TAU, chance, createInstances, lambert, shapesOf } from './props.js';
import { createVillage } from './village.js';

// Kirana's room: a doll's house whose front is open (+z). A wide window over the garden, walls
// with clouds, a high ceiling with beams, shelves, pictures and a big round rug.
export const ROOM = Object.freeze({ half: 7.4, back: -6, front: 9, height: 6.4 });
export const WINDOW = Object.freeze({ x: -1.2, y: 3.3, w: 4.6, h: 3 });
const PAPER = 0xffdcb8, CLOUD = 0xffecd4, WHITE = 0xfffaf0, WOOD = 0xc08a58, TRIM = 0x6fb8a8;
/** The window in each side wall: { c, y, w, h } (core/outside.js). */
const SIDE_WINDOW = Object.freeze({ c: 4.7, y: 3.5, w: 3, h: 2.5 });

export function createBedroom(THREE, scene, kit, { night = false } = {}) {
  const room = addGroup(THREE, scene, 'Bedroom'), own = shapesOf(THREE, kit)(room), { half: H, back: B, front: F, height: T } = ROOM, wall = own.box;
  const flat = color => new THREE.MeshBasicMaterial({ color, fog: false });
  // Planks, and a rug like a big flower.
  const planks = createInstances(THREE, room, 'Planks', kit.box, lambert(THREE, 0xffffff), 22 * 6);
  for (let i = 0; i < 22; i++) for (let j = 0; j < 6; j++) { const n = i * 6 + j; planks.put(n, [-H + .34 + i * .672, -.1, B + 1.2 + j * 2.6 - (i % 3) * .5], [.65, .2, 2.57]); planks.color(n, [0xd8a468, 0xe0b078, 0xcc985c, 0xe6ba86][(n * 7 + j) % 4]); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; own.pipe(0xffb0a0, Math.sin(a) * 2.35, .012, Math.cos(a) * 2.35, .7, .7, .02, 18); }
  for (const [tint, r, y] of [[0xffb0a0, 2.45, .016], [0xfff6e4, 2.15, .026], [0x8fd4c8, 1.85, .036], [0xfff6e4, .8, .046]]) own.pipe(tint, 0, y, 0, r, r, .02, 36);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; own.ball(0xffd24a, Math.sin(a) * 1.34, .05, Math.cos(a) * 1.34, .13, .012, .13); }

  // Walls; the back wall is built round the window. Clouds and hearts on the paper.
  const { x: wx, y: wy, w: ww, h: wh } = WINDOW, left = wx - ww / 2, right = wx + ww / 2, low = wy - wh / 2, high = wy + wh / 2;
  wall(PAPER, (-H + left) / 2, T / 2, B - .2, left + H, T, .4); wall(PAPER, (H + right) / 2, T / 2, B - .2, H - right, T, .4); wall(PAPER, wx, low / 2, B - .2, ww, low, .4); wall(PAPER, wx, (high + T) / 2, B - .2, ww, T - high, .4);
  const cloud = (x, y, z, side) => { for (const [d, up, r] of [[-.26, 0, .2], [0, .08, .28], [.27, 0, .19]]) side ? own.ball(CLOUD, x, y + up, z + d, .02, r * .8, r) : own.ball(CLOUD, x + d, y + up, z, r, r * .8, .02); };
  for (const [x, y] of [[-6.3, 5.2], [-4.6, 4.1], [-6.6, 3], [-4.3, 5.6], [2, 5.4], [3.6, 4.2], [5, 5.5], [6.4, 4.4], [1.9, 3.4]]) cloud(x, y, B + .02);
  for (const s of [-1, 1]) {
    wallWithHoles(own, PAPER, 'z', { at: s * (H + .2), from: B, to: F, height: T, holes: [SIDE_WINDOW] }); sideFrame(own, WHITE, s * (H + .2), SIDE_WINDOW); for (let i = 0; i < 14; i++) { const y = 1.9 + 3.8 * chance(i + 5), z = B + .8 + i; if (Math.abs(z - SIDE_WINDOW.c) > 2.2 || Math.abs(y - SIDE_WINDOW.y) > 1.7) cloud(s * (H - .01), y, z, true); }
    wall(WHITE, s * (H - .05), .5, (B + F) / 2, .1, 1, F - B); wall(TRIM, s * (H - .08), 1.04, (B + F) / 2, .18, .1, F - B); wall(WHITE, s * (H - .06), T - .15, (B + F) / 2, .16, .3, F - B);
  }
  wall(WHITE, 0, .5, B + .05, H * 2, 1, .1); wall(TRIM, 0, 1.04, B + .08, H * 2, .1, .18); wall(WHITE, 0, T - .15, B + .06, H * 2, .3, .16);
  wall(0xfff2dc, 0, T + .3, (B + F) / 2, H * 2 + .8, .2, F - B); for (const z of [-4.4, -2, .4, 2.8, 5.2]) wall(WOOD, 0, T + .06, z, H * 2, .24, .28); // the ceiling and its beams
  // Window frame, sill with little pots, and curtains.
  for (const x of [left, wx, right]) wall(WHITE, x, wy, B + .08, x === wx ? .1 : .2, wh + .2, .16); for (const y of [low, wy + .4, high]) wall(WHITE, wx, y, B + .1, ww + .2, y > low && y < high ? .1 : .2, .16); wall(WHITE, wx, low - .14, B + .3, ww + .6, .12, .5);
  for (const [x, pot, bloom] of [[left + .5, 0xf2705a, 0xffd24a], [left + 1, 0x58b4d8, 0xff8fb4], [right - .5, 0xffd24a, 0xf2705a]]) { own.pipe(pot, x, low + .06, B + .34, .15, .11, .24, 10); for (const [dx, y] of [[-.08, .3], [.08, .34], [0, .44]]) { own.ball(0x5cb344, x + dx, low + y - .08, B + .34, .08, .1, .06); own.ball(bloom, x + dx, low + y, B + .36, .07); } }
  own.pipe(WOOD, wx, high + .3, B + .34, .05, .05, ww + 2.6, 8).rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) own.pipe(i % 2 ? 0x8fd4c8 : 0x7ac8ba, wx + s * (ww / 2 + .1 + i * .22), wy + .05, B + .32, .13, .16, wh + .6, 7); wall(0xffd24a, wx + s * (ww / 2 + .55), wy - .35, B + .48, 1.15, .12, .04); }

  createVillage(THREE, scene, kit, night ? 'night' : 'dawn');
  // Close outside: hills the sun rises behind, coconut palms, a field, the neighbour's red roof and a fence for the rooster.
  for (const [x, r, tint] of [[-9, 6, 0x9ac47a], [-1, 5.4, 0x8abb70], [8, 6.4, 0xa4cc80]]) own.ball(tint, x, -2.4, B - 10, r, 4.4, 1);
  own.ball(0x76b060, -2, -2.8, B - 5, 12, 3.4, 2.4);
  own.box(0xfff0d8, -6.8, 1.3, B - 5.4, 2.4, 1.8, 1); own.cone(0xd8644a, -6.8, 2.8, B - 5.4, 2.1, 1.3, 4).rotation.y = Math.PI / 4; own.box(0x7ac4e0, -6.8, 1.4, B - 4.88, .5, .6, .03);
  for (const [x, tall, z] of [[-8.8, 4.6, -6.6], [3.4, 4.2, -6.4], [4.8, 5, -7.2]]) { own.pipe(0xa87a4c, x, tall / 2, B + z + 1, .1, .17, tall, 7); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, leaf = own.ball(i % 2 ? 0x4a9a48 : 0x5cae52, x + Math.sin(a) * .75, tall + .02, B + z + 1 + Math.cos(a) * .75, .13, .05, .85); leaf.rotation.set(.35, a, 0, 'YXZ'); } for (const s of [-1, 1]) own.ball(0x8a5a34, x + s * .14, tall - .18, B + z + 1.1, .13); }
  for (let i = 0; i < 15; i++) own.box(0xfff4e0, -5.6 + i * .72, 1.1, B - 2.6, .3, 1.5, .08); for (const y of [.8, 1.5]) own.box(0xf0e0c4, -.6, y, B - 2.64, 11, .1, .06);

  // Shelves with books and toys on the side walls, and Kirana's drawings.
  const books = createInstances(THREE, room, 'Books', kit.box, lambert(THREE, 0xffffff), 64); let b = 0;
  for (const s of [-1, 1]) for (const y of [2.7, 3.9]) {
    wall(WOOD, s * (H - .36), y, -3.4, .7, .09, 3.4); for (const z of [-4.8, -2]) wall(WOOD, s * (H - .3), y - .18, z, .5, .3, .08);
    for (let i = 0; i < 16; i++) { const h = .48 + .3 * chance(b + 4); books.put(b, [s * (H - .36), y + .045 + h / 2, -4.9 + i * .13], [.44, h, .11], [i === 15 ? .2 : 0, 0, 0]); books.color(b, [0xf2705a, 0x58b4d8, 0x6fcf9a, 0xffc84a, 0xa98af0, 0xfff2d8][(b * 5) % 6]); b++; }
    for (let i = 0; i < 3; i++) own.ball([0xff8fb4, 0xffd24a, 0x58b4d8][(i + (y > 3 ? 1 : 0)) % 3], s * (H - .36), y + .2, -2.6 + i * .34, .15);
  }
  const drawing = (parent, sky, paint) => { const p = shapesOf(THREE, kit)(parent); p.box(WHITE, 0, 0, 0, 1.6, 1.2, .05); p.box(sky, 0, 0, .03, 1.42, 1.02, .03); paint(p); };
  drawing(addGroup(THREE, room, 'Drawing', -H + .05, 3.5, 1.4, Math.PI / 2), 0xbfe8ff, p => { p.ball(0xffd24a, -.42, .28, .05, .16, .16, .02); p.box(0xf2a05a, .1, -.2, .05, .6, .4, .02); p.cone(0xd8503a, .1, .14, .05, .42, .32, 3).scale.z = .06; p.ball(0x6fbf5a, .5, -.42, .05, .4, .12, .02); });
  drawing(addGroup(THREE, room, 'Drawing', H - .05, 3.6, .8, -Math.PI / 2), 0xffe6c0, p => { p.ball(0x6fcfbe, 0, -.08, .05, .3, .34, .02); for (const s of [-1, 1]) p.ball(0x33211c, s * .09, 0, .07, .035, .045, .01); p.box(0x5a9a3c, 0, .34, .05, .03, .16, .01); });
  drawing(addGroup(THREE, room, 'Drawing', 5.6, 3.2, B + .06), 0xd8f4d0, p => { for (let i = 0; i < 4; i++) { p.box(0x5a9a3c, -.45 + i * .3, -.24, .05, .03, .4, .01); p.ball([0xf2705a, 0xffd24a, 0xa98af0, 0xff8fb4][i], -.45 + i * .3, .02, .06, .11, .11, .02); } });
  // A white wardrobe, a height chart by the door, and the open door with light behind it.
  own.box(WHITE, -5.75, 1.6, B + .6, 1.9, 3.2, 1.1); own.box(TRIM, -5.75, 3.26, B + .6, 2.05, .14, 1.24); for (const s of [-1, 1]) { own.box(0xffe8d0, -5.75 + s * .46, 1.7, B + 1.16, .84, 2.7, .05); own.ball(0xffd24a, -5.75 + s * .14, 1.7, B + 1.22, .07); own.ball(0xffb0a0, -5.75 + s * .46, 2.3, B + 1.2, .2, .2, .02); }
  const door = addGroup(THREE, room, 'Doorway', -H + .05, 0, -.7, Math.PI / 2), d = shapesOf(THREE, kit)(door); d.box(WHITE, 0, 1.6, 0, 2, 3.3, .08); kit.mesh(kit.box, flat(0xffe6b8), 0, 1.5, .04, 1.6, 3, .04, door).name = 'Door light';
  own.box(0xfff6e4, H - .04, 1.9, -.9, .04, 2.4, .36); for (let i = 0; i < 9; i++) own.box([0xf2705a, 0x58b4d8, 0x6fcf9a][i % 3], H - .07, .95 + i * .24, -.9 - (i % 2) * .05, .02, .04, i % 2 ? .2 : .3);
}
