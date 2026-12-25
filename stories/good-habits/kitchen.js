import { addGroup } from '../../core/geometry.js';
import { TAU, chance, createInstances, lambert, shapesOf } from './props.js';

// Kirana's kitchen in the morning: a doll's house whose front is open (+z). A long counter under
// a wide window, cupboards, tiles on the wall and the floor, and a low table for breakfast.
export const KITCHEN = Object.freeze({ half: 7.4, back: -6, front: 9, height: 6.4, counter: 1.24 });
/** The breakfast table in front of Momo: its middle, half its width and depth, its height. */
export const TABLE = Object.freeze({ x: 0, z: 2.1, w: 1.65, d: .82, y: .62 });
const PAPER = 0xfff0b8, WHITE = 0xfffaf0, WOOD = 0xc89058, GREEN = 0x8ccf9a, DEEP = 0x5fb07a, RED = 0xf2705a;

export function createKitchen(THREE, scene, kit) {
  const room = addGroup(THREE, scene, 'Kitchen'), own = shapesOf(THREE, kit)(room), { half: H, back: B, front: F, height: T, counter: C } = KITCHEN, wall = own.box;
  const flat = color => new THREE.MeshBasicMaterial({ color, fog: false });
  // Floor tiles and a round mat.
  const tiles = createInstances(THREE, room, 'Floor tiles', kit.box, lambert(THREE, 0xffffff), 15 * 15);
  for (let i = 0; i < 15; i++) for (let j = 0; j < 15; j++) { const n = i * 15 + j; tiles.put(n, [-7 + i, -.1, B + .5 + j], [.97, .2, .97]); tiles.color(n, (i + j) % 2 ? 0xfff2dc : [0xf4b99a, 0xf0b08e, 0xf7c4a6][(i * 3 + j) % 3]); }
  for (const [tint, r, y] of [[DEEP, 2.7, .014], [0xfff6e4, 2.5, .024], [GREEN, 2.3, .034]]) own.pipe(tint, 0, y, .6, r, r, .02, 36);

  // Walls; the back wall is built round the window.
  const wx = -.2, wy = 3.4, ww = 4.8, wh = 2.6, left = wx - ww / 2, right = wx + ww / 2, low = wy - wh / 2, high = wy + wh / 2;
  wall(PAPER, (-H + left) / 2, T / 2, B - .2, left + H, T, .4); wall(PAPER, (H + right) / 2, T / 2, B - .2, H - right, T, .4); wall(PAPER, wx, low / 2, B - .2, ww, low, .4); wall(PAPER, wx, (high + T) / 2, B - .2, ww, T - high, .4);
  for (const s of [-1, 1]) { wall(PAPER, s * (H + .2), T / 2, (B + F) / 2, .4, T, F - B); wall(GREEN, s * (H - .04), .6, (B + F) / 2, .08, 1.2, F - B); wall(WHITE, s * (H - .07), 1.24, (B + F) / 2, .14, .1, F - B); wall(WHITE, s * (H - .06), T - .15, (B + F) / 2, .16, .3, F - B); }
  wall(WHITE, 0, T - .15, B + .06, H * 2, .3, .16); wall(0xfff6e0, 0, T + .3, (B + F) / 2, H * 2 + .8, .2, F - B); for (const z of [-4.2, -1.6, 1, 3.6]) wall(WOOD, 0, T + .06, z, H * 2, .24, .28);
  const lemons = (x, y, z) => { own.ball(0xffd84a, x, y, z, .15, .19, .03); own.ball(0x7fcb54, x + .13, y + .2, z, .1, .05, .02).rotation.z = .5; }; for (const [x, y] of [[-6.4, 5.4], [-5, 5.7], [-3.4, 5.5], [-3.5, 4.2], [2.9, 5.6]]) lemons(x + .013, y + .017, B + .02);
  // Tiles behind the counter.
  const splash = createInstances(THREE, room, 'Wall tiles', kit.box, lambert(THREE, 0xffffff), 26 * 2);
  for (let i = 0; i < 26; i++) for (let j = 0; j < 2; j++) { splash.put(i * 2 + j, [-4.5 + i * .46, C + .24 + j * .42, B + .03], [.43, .39, .06]); splash.color(i * 2 + j, [0xfffaf0, 0xbfe8dc, 0xffe0c8][(i * 2 + j * 3) % 5 % 3]); }
  // Window with a short curtain.
  for (const x of [left, wx, right]) wall(WHITE, x, wy, B + .08, x === wx ? .1 : .2, wh + .2, .16); for (const y of [low, high]) wall(WHITE, wx, y, B + .1, ww + .2, .2, .16); wall(WHITE, wx, low - .12, B + .28, ww + .5, .1, .5);
  own.pipe(WOOD, wx, high + .22, B + .3, .04, .04, ww + 1, 8).rotation.z = Math.PI / 2; for (let i = 0; i < 14; i++) own.pipe(i % 2 ? RED : 0xfff6e4, left - .1 + i * (ww + .2) / 13, high - .12, B + .3, .13, .2, .62, 7);

  // The counter with drawers, a stove and a sink; cupboards and a hood above.
  own.box(GREEN, 1.2, C / 2 - .02, B + .68, 11.6, C - .1, 1.2); own.box(0xe8d0b0, 1.2, C - .03, B + .7, 11.8, .1, 1.36); own.box(DEEP, 1.2, .08, B + 1.24, 11.6, .16, .12);
  for (let i = 0; i < 9; i++) if (i !== 6) { const x = -3.9 + i * 1.27; own.box(0xa4dcae, x, .56, B + 1.3, 1.1, .74, .05); own.box(0xa4dcae, x, 1.05, B + 1.3, 1.1, .18, .05); own.ball(0xffd24a, x, 1.043, B + 1.337, .05); own.ball(0xffd24a, x + .38, .617, B + 1.337, .05); }
  own.box(0x5a6470, 3.72, .62, B + 1.3, 1.14, 1, .06); own.box(0xffb45e, 3.72, .55, B + 1.34, .8, .5, .03); own.box(0x3a4048, 3.72, C + .04, B + .7, 1.5, .05, 1.1); for (let i = 0; i < 4; i++) own.ball(0xffd24a, 3.35 + i * .25, .98, B + 1.36, .045);
  own.cone(0xe8e0d4, 3.72, 4.05, B + .6, 1.05, .9, 4).rotation.y = Math.PI / 4; own.box(0xe8e0d4, 3.72, 5.2, B + .5, .6, 2, .6);
  own.box(0x9ab4c0, -.2, C + .01, B + .72, 1.4, .06, .8); own.box(0x6a8490, -.2, C + .03, B + .72, 1.15, .06, .6);
  for (const [x, w] of [[6, 2.2]]) { own.box(WHITE, x, 4.3, B + .5, w, 1.7, .9); for (const s of [-1, 1]) { own.box(0xffe0c8, x + s * w / 4, 4.3, B + .97, w / 2 - .1, 1.5, .05); own.ball(0xffd24a, x + s * .14, 3.8, B + 1.02, .05); } }
  // Open shelves with plates, cups and jars on both side walls.
  for (const s of [-1, 1]) for (const y of [2.6, 3.8]) {
    wall(WOOD, s * (H - .36), y, -2.4, .7, .09, 3.8); for (const z of [-4, -.8]) wall(WOOD, s * (H - .3), y - .18, z, .5, .3, .08);
    for (let i = 0; i < 4; i++) { const tint = [RED, 0x58b4d8, 0xffd24a, 0x8ccf9a][(i + (y > 3 ? 2 : 0)) % 4]; const plate = own.pipe(tint, s * (H - .16), y + .4, -4 + i * .72, .32, .32, .05, 16); plate.rotation.z = Math.PI / 2 + s * .12; own.pipe(WHITE, s * (H - .2), y + .4, -4 + i * .72, .2, .2, .05, 14).rotation.z = Math.PI / 2 + s * .12; }
    for (let i = 0; i < 4; i++) { const z = -1.65 + i * .32, tall = .34 + .16 * chance(i + y); own.pipe([0xffb45e, 0xf0483e, 0x9a6a3a, 0x7fcb54][(i + (s > 0 ? 1 : 0)) % 4], s * (H - .34), y + .05 + tall / 2, z, .12, .12, tall, 9); own.pipe(WHITE, s * (H - .34), y + .09 + tall, z, .13, .13, .06, 9); }
  }
  // A string of garlic and chillies, pans on hooks, an apron and Kirana's drawing of a rainbow.
  own.pipe(WOOD, -3.4, 3.5, B + .12, .04, .04, 1.2, 6).rotation.z = Math.PI / 2; for (const [x, r, tint] of [[-3.8, .24, 0x5a6470], [-3.4, .19, RED], [-3.03, .15, 0x5a6470]]) { own.pipe(tint, x, 3.05 - r, B + .14, r, r, .07, 14).rotation.x = Math.PI / 2; own.box(0x3a4048, x, 3.24, B + .14, .05, .4, .04); }
  for (let i = 0; i < 7; i++) own.ball(i % 2 ? 0xfff6e4 : 0xe8402f, 2.62 + .06 * (i % 2 ? 1 : -1), 4.6 - i * .2, B + .14, .09, .12, .08);
  const art = addGroup(THREE, room, 'Drawing', -H + .05, 3.4, 1.6, Math.PI / 2), a = shapesOf(THREE, kit)(art); a.box(WHITE, 0, 0, 0, 1.6, 1.2, .05); a.box(0xbfe8ff, 0, 0, .03, 1.42, 1.02, .03); [RED, 0xffd24a, 0x7fcb54, 0x58b4d8].forEach((tint, i) => kit.mesh(new THREE.TorusGeometry(.5 - i * .08, .035, 5, 16, Math.PI), kit.matte(tint), 0, -.25, .06, 1, 1, .4, art));
  // Outside: a green garden with papaya trees, clouds and a washing line.
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(60, 26), flat(0xa8e0ff)); sky.name = 'Kitchen sky'; sky.position.set(0, 5, -18); room.add(sky);
  for (const [x, y, s] of [[-4, 6, 1], [1.6, 5.2, .8], [5.6, 6.6, 1.1]]) for (const [d, up, r] of [[-1, 0, .7], [0, .25, 1], [1, 0, .75]]) { const puff = kit.mesh(kit.round, flat(0xffffff), x + d * s, y + up * s, -17, r * s, r * .6 * s, .1, room); puff.name = 'Puff'; }
  for (const [x, r, tint] of [[-7, 6, 0x9ac47a], [2, 5.4, 0x8abb70], [10, 6.4, 0xa4cc80]]) own.ball(tint, x, -2.4, B - 9, r, 4.6, 1); own.ball(0x76b060, 0, -2.8, B - 5, 12, 3.6, 2.4);
  for (const [x, tall, z] of [[-3.4, 3.6, -5], [2.6, 4.1, -5.6]]) { own.pipe(0xa89468, x, tall / 2, B + z, .1, .16, tall, 7); for (let i = 0; i < 7; i++) { const b = i / 7 * TAU, leaf = own.ball(i % 2 ? 0x4a9a48 : 0x5cae52, x + Math.sin(b) * .6, tall, B + z + Math.cos(b) * .6, .26, .05, .55); leaf.rotation.set(.25, b, 0, 'YXZ'); } for (let i = 0; i < 4; i++) own.ball(i % 2 ? 0xffb04a : 0x8ac45a, x + .17 * Math.sin(i * 1.6), tall - .35 - .06 * i, B + z + .17 * Math.cos(i * 1.6), .12, .18, .12); }
  own.pipe(WHITE, -.3, 2.9, B - 3.2, .012, .012, 6, 4).rotation.z = Math.PI / 2; for (const [x, tint] of [[-1.6, 0xffd45a], [-.8, 0x58b4d8], [.6, 0xff8fb4], [1.3, 0xfff6e4]]) own.box(tint, x, 2.55, B - 3.2, .55, .68, .03);

  // The low table with a checked runner, the board for the rainbow, two cups; cushions round it.
  const { x, z, w, d, y } = TABLE; own.box(WOOD, x, y - .05, z, w * 2, .1, d * 2); for (const s of [-1, 1]) for (const e of [-1, 1]) own.pipe(0x9a6638, x + s * (w - .16), (y - .1) / 2, z + e * (d - .16), .07, .06, y - .1, 8);
  for (let i = 0; i < 10; i++) own.box(i % 2 ? RED : 0xfff6e4, x - w + .16 + i * .334, y + .004, z, .33, .012, d * 2 - .1);
  own.box(0xe0b078, x, y + .025, z - .08, 2.66, .035, 1.24);
}
