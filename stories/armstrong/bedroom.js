import { addGroup } from '../../core/geometry.js';
import { TAU, chance, createInstances, lambert, shapesOf } from './props.js';

// Neil's room by night: a doll's house whose front is open (+z). A wide window over the garden,
// striped paper on the walls, shelves of books and toys, and beams for the threads of his planes.
export const ROOM = Object.freeze({ half: 7.4, back: -6, front: 9, height: 6.4 });
const WINDOW = Object.freeze({ x: 0, y: 3.35, w: 4.4, h: 2.9 });

export function createBedroom(THREE, scene, kit) {
  const room = addGroup(THREE, scene, 'Bedroom'), own = shapesOf(THREE, kit)(room), { half: H, back: B, front: F, height: T } = ROOM, wall = own.box;
  const flat = color => new THREE.MeshBasicMaterial({ color, fog: false });
  // Planks and a round rug with a sky-blue ring.
  const planks = createInstances(THREE, room, 'Planks', kit.box, lambert(THREE, 0xffffff), 22 * 6);
  for (let i = 0; i < 22; i++) for (let j = 0; j < 6; j++) { const n = i * 6 + j; planks.put(n, [-H + .34 + i * .672, -.1, B + 1.2 + j * 2.6 - (i % 3) * .5], [.65, .2, 2.57]); planks.color(n, [0xb07a4a, 0xbe8856, 0xa26e40, 0xc89462][(n * 7 + j) % 4]); }
  for (const [tint, r, y] of [[0xd8573c, 2.5, .015], [0xfff0d0, 2.2, .025], [0x4a90d0, 1.95, .035], [0xfff0d0, .75, .045]]) own.pipe(tint, 0, y, 0, r, r, .02, 32);
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; own.ball(0xffd23a, Math.sin(a) * 1.35, .05, Math.cos(a) * 1.35, .14, .012, .14); }

  // Walls with stripes; the back wall is built round the window.
  const { x: wx, y: wy, w: ww, h: wh } = WINDOW, left = wx - ww / 2, right = wx + ww / 2, low = wy - wh / 2, high = wy + wh / 2, PAPER = 0x8ab4d4, STRIPE = 0x9cc4e0, WHITE = 0xfff4e0, TRIM = 0x8a5a38;
  wall(PAPER, (-H + left) / 2, T / 2, B - .2, left + H, T, .4); wall(PAPER, (H + right) / 2, T / 2, B - .2, H - right, T, .4); wall(PAPER, wx, low / 2, B - .2, ww, low, .4); wall(PAPER, wx, (high + T) / 2, B - .2, ww, T - high, .4);
  for (let x = -H + .4; x < H; x += .8) if (Math.abs(x - wx) > ww / 2 + .2) wall(STRIPE, x, T / 2, B + .01, .4, T, .03);
  for (const s of [-1, 1]) { wall(PAPER, s * (H + .2), T / 2, (B + F) / 2, .4, T, F - B); for (let z = B + .8; z < F; z += .8) wall(STRIPE, s * (H - .01), T / 2, z, .03, T, .4); wall(WHITE, s * (H - .05), .5, (B + F) / 2, .1, 1, F - B); wall(TRIM, s * (H - .08), 1.04, (B + F) / 2, .18, .1, F - B); wall(WHITE, s * (H - .06), T - .15, (B + F) / 2, .16, .3, F - B); }
  wall(WHITE, 0, .5, B + .05, H * 2, 1, .1); wall(TRIM, 0, 1.04, B + .08, H * 2, .1, .18); wall(WHITE, 0, T - .15, B + .06, H * 2, .3, .16);
  for (const z of [-4.4, -2, .4, 2.6]) wall(0xa8744a, 0, T + .02, z, H * 2, .18, .26); // beams that hold the threads
  // Window frame, sill with a cactus, and curtains with stars.
  for (const x of [left, wx, right]) wall(WHITE, x, wy, B + .08, x === wx ? .1 : .2, wh + .2, .16); for (const y of [low, wy + .35, high]) wall(WHITE, wx, y, B + .1, ww + .2, y > low && y < high ? .1 : .2, .16); wall(WHITE, wx, low - .14, B + .3, ww + .6, .12, .5);
  own.pipe(0xc8643c, 1.75, low + .08, B + .34, .14, .1, .24, 10); own.ball(0x5fa04a, 1.75, low + .36, B + .34, .12, .2, .12); own.ball(0xf08ab0, 1.75, low + .57, B + .34, .05);
  own.pipe(TRIM, wx, high + .3, B + .32, .05, .05, ww + 2.6, 8).rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) own.pipe(i % 2 ? 0xe86a4a : 0xd8573c, wx + s * (ww / 2 + .1 + i * .22), wy + .05, B + .3, .13, .16, wh + .6, 7); wall(0xffd23a, wx + s * (ww / 2 + .55), wy - .35, B + .46, 1.15, .12, .04); }

  // Outside: the night sky, stars, dark hills, a tree and the lit window of the house next door.
  const night = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), flat(0x1c2c5c)); night.position.set(0, 4, B - 11); night.name = 'Night sky'; room.add(night);
  const stars = createInstances(THREE, room, 'Stars', new THREE.OctahedronGeometry(1, 0), flat(0xfff6d8), 80); for (let i = 0; i < 80; i++) stars.put(i, [-15 + 30 * chance(i + 3), 2 + 9 * chance(i + 90), B - 10.8], .03 + .06 * chance(i + 7));
  for (const [x, r, tint] of [[-6, 5, 0x2a4a4a], [1, 4.4, 0x24423f], [7, 5.4, 0x2e5250]]) own.ball(tint, x, -2.6, B - 8.6, r, 4.4, 1);
  own.box(0x4a5a80, -4, 1.4, B - 6, 2.4, 2, 1); own.cone(0x33405e, -4, 3, B - 6, 2, 1.4, 4).rotation.y = Math.PI / 4; for (const x of [-4.5, -3.5]) { const lit = kit.mesh(kit.box, flat(0xffd870), x, 1.6, B - 5.48, .5, .6, .02, room); lit.name = 'Lit window'; }
  own.pipe(0x3a2e3a, 4.6, 1, B - 4.6, .16, .24, 3, 6); for (const [x, y, r] of [[4.6, 3, 1.1], [3.8, 2.6, .8], [5.5, 2.6, .85]]) own.ball(0x2f5a4e, x, y, B - 4.6, r, r * .9, .7);

  // Shelves on the side walls: books, jars of paint, a boat and a globe; pictures of planes.
  const books = createInstances(THREE, room, 'Books', kit.box, lambert(THREE, 0xffffff), 64); let b = 0;
  for (const s of [-1, 1]) for (const y of [2.5, 3.7]) {
    wall(TRIM, s * (H - .36), y, -3.6, .7, .09, 3.4); for (const z of [-5, -2.2]) wall(TRIM, s * (H - .3), y - .18, z, .5, .3, .08);
    for (let i = 0; i < 16; i++) { const h = .48 + .3 * chance(b + 4); books.put(b, [s * (H - .36), y + .045 + h / 2, -5.1 + i * .13], [.44, h, .11], [i === 15 ? .2 : 0, 0, 0]); books.color(b, [0xc8452e, 0x2f5a8a, 0x3f7a4a, 0xe8b040, 0x7a4a8a, 0xfff0d0][(b * 5) % 6]); b++; }
    for (let i = 0; i < 3; i++) { own.pipe([0xe8503a, 0xffd23a, 0x3f9ad8][i], s * (H - .36), y + .18, -2.75 + i * .27, .09, .09, .26, 8); own.pipe(0xf4efe2, s * (H - .36), y + .33, -2.75 + i * .27, .095, .095, .05, 8); }
  }
  const picture = (parent, tint, plane) => { const p = shapesOf(THREE, kit)(parent); p.box(WHITE, 0, 0, 0, 1.7, 1.25, .05); p.box(tint, 0, 0, .03, 1.5, 1.05, .03); p.ball(WHITE, -.4, .25, .05, .24, .1, .02); p.ball(WHITE, .45, -.28, .05, .28, .1, .02); p.box(plane, 0, .02, .06, .8, .13, .02).rotation.z = .25; p.box(plane, .04, 0, .07, .14, .62, .02).rotation.z = .6; p.box(plane, -.34, -.08, .07, .08, .26, .02).rotation.z = .5; };
  for (const [side, z, y, tint, plane] of [[-1, 1.2, 3.6, 0x7ac4ec, 0xd8452e], [1, .6, 3.4, 0xffc88a, 0x2f6ac4], [1, 3.2, 3.8, 0x9ad8a8, 0xf0a030]]) picture(addGroup(THREE, room, 'Picture', side * (H - .05), y, z, -side * Math.PI / 2), tint, plane);
  picture(addGroup(THREE, room, 'Picture', 4, 3.7, B + .06), 0x8ab8f0, 0xe8503a);
  // A real old wooden propeller over the bench.
  const old = addGroup(THREE, room, 'Wall propeller', -4.7, 4.5, B + .16), o = shapesOf(THREE, kit)(old); old.rotation.z = .2; for (const s of [-1, 1]) { o.ball(0xa8683a, s * .85, 0, 0, .85, .17, .06); o.ball(0xffd23a, s * 1.55, 0, .01, .17, .12, .06); } o.pipe(0xffd23a, 0, 0, .05, .18, .18, .12, 12).rotation.x = Math.PI / 2;
  // The open door on the left, warm light behind it.
  const door = addGroup(THREE, room, 'Doorway', -H + .05, 0, -.9, Math.PI / 2), d = shapesOf(THREE, kit)(door); d.box(WHITE, 0, 1.6, 0, 2, 3.3, .08); kit.mesh(kit.box, flat(0xffd89a), 0, 1.5, .04, 1.6, 3, .04, door).name = 'Door light';
  // Wood shavings, scraps of paper, pencils and a ruler on the floor.
  for (let i = 0; i < 26; i++) { const x = -6.4 + 3.6 * chance(i + 11), z = -3.3 + 1.7 * chance(i + 31); own.box([0xe8503a, 0xffd23a, 0x3f9ad8, 0xf0d8a0][i % 4], x, .02, z, .16 + .1 * chance(i), .015, .1).rotation.y = chance(i + 2) * 6; }
  own.box(0xffd23a, -2.4, .03, -2, .9, .02, .1).rotation.y = .5; own.pipe(0xe8503a, -2.1, .04, -2.5, .03, .03, .5, 6).rotation.set(Math.PI / 2, 0, .8);
}
