import { addGroup } from '../../core/geometry.js';
import { sideFrame, wallWithHoles } from '../../core/outside.js';
import { TAU, createInstances, lambert, shapesOf } from './props.js';
import { createVillage } from './village.js';

// Kirana's bathroom: a doll's house whose front is open (+z). Sea-blue tiles, a tub under a
// round window, a basin with a big mirror, and fish painted on the walls.
export const BATHROOM = Object.freeze({ half: 7.4, back: -6, front: 9, height: 6.4, basin: 1.2 });
const PAPER = 0xd4f0f4, WHITE = 0xfffaf0, BLUE = 0x58b4d8, SEA = 0x7accd8, CORAL = 0xf2705a, WOOD = 0xd8a868;
const PORTHOLE = Object.freeze({ x: -4.5, y: 4.2 });
/** The window in each side wall: { c, y, w, h } (core/outside.js). */
const SIDE_WINDOW = Object.freeze({ c: 4.6, y: 4, w: 3, h: 2 });

export function createBathroom(THREE, scene, kit) {
  const room = addGroup(THREE, scene, 'Bathroom'), own = shapesOf(THREE, kit)(room), { half: H, back: B, front: F, height: T } = BATHROOM, wall = own.box;
  const flat = color => new THREE.MeshBasicMaterial({ color, fog: false });
  const tiles = createInstances(THREE, room, 'Floor tiles', kit.box, lambert(THREE, 0xffffff), 15 * 15);
  for (let i = 0; i < 15; i++) for (let j = 0; j < 15; j++) { const n = i * 15 + j; tiles.put(n, [-7 + i, -.1, B + .5 + j], [.97, .2, .97]); tiles.color(n, (i + j) % 2 ? 0xf4fbfc : [0x9adce4, 0x8cd2de, 0xa8e4ea][(i * 3 + j) % 3]); }
  // A fluffy mat like a starfish.
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; own.ball(0xffb45e, Math.sin(a) * 1.5, .02, Math.cos(a) * 1.5, .75, .03, 1.1).rotation.y = a; } own.pipe(0xffb45e, 0, .02, 0, 1.75, 1.75, .04, 28); own.pipe(0xffcf8a, 0, .03, 0, 1.4, 1.4, .045, 28); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; own.ball(0xfff2d8, Math.sin(a) * 1.1, .055, Math.cos(a) * 1.1, .12, .014, .12); }

  wallWithHoles(own, PAPER, 'x', { at: B - .2, from: -H, to: H, height: T, holes: [{ c: PORTHOLE.x, y: PORTHOLE.y, w: 2.2, h: 2.2 }] });
  for (const s of [-1, 1]) { wallWithHoles(own, PAPER, 'z', { at: s * (H + .2), from: B, to: F, height: T, holes: [SIDE_WINDOW] }); sideFrame(own, WHITE, s * (H + .2), SIDE_WINDOW); }
  // Shiny tiles half-way up, with a wave along their edge.
  const back = createInstances(THREE, room, 'Wall tiles', kit.box, lambert(THREE, 0xffffff), 24 * 4); for (let i = 0; i < 24; i++) for (let j = 0; j < 4; j++) { back.put(i * 4 + j, [-H + .31 + i * .617, .31 + j * .6, B + .03], [.58, .57, .06]); back.color(i * 4 + j, [0x9adce4, 0xffffff, 0xb8e8ee, 0x86ced8][(i * 3 + j * 5) % 4]); }
  for (const s of [-1, 1]) wall(0xa8e0e8, s * (H - .04), 1.22, (B + F) / 2, .08, 2.44, F - B);
  for (let i = 0; i < 24; i++) own.ball(BLUE, -H + .31 + i * .617, 2.45, B + .06, .32, .13, .07); for (const s of [-1, 1]) for (let i = 0; i < 24; i++) own.ball(BLUE, s * (H - .06), 2.45, B + .3 + i * .62, .07, .13, .32);
  wall(0xf4fbfc, 0, T + .3, (B + F) / 2, H * 2 + .8, .2, F - B); for (const z of [-4.2, -1.6, 1, 3.6]) wall(WOOD, 0, T + .06, z, H * 2, .24, .28); wall(WHITE, 0, T - .15, B + .06, H * 2, .3, .16); for (const s of [-1, 1]) wall(WHITE, s * (H - .06), T - .15, (B + F) / 2, .16, .3, F - B);
  // Painted fish and bubbles.
  const fish = (x, y, z, tint, side = 0) => { const f = addGroup(THREE, room, 'Painted fish', x, y, z, side * Math.PI / 2), p = shapesOf(THREE, kit)(f); p.ball(tint, 0, 0, 0, .34, .22, .03); p.ball(tint, -.38, 0, 0, .14, .2, .025); p.ball(WHITE, .17, .06, .02, .06, .06, .02); p.ball(0x33211c, .185, .06, .035, .03, .03, .015); p.ball(0xffffff, .02, -.02, .015, .05, .17, .02); for (let i = 0; i < 3; i++) p.ball(0xffffff, .5 + i * .1, .1 + i * .2, 0, .05 + .012 * i, .05 + .012 * i, .02); };
  for (const [x, y, tint] of [[3.2, 5, 0xffb45e], [5.4, 4.2, 0xff8fb4], [-1.9, 5.2, 0xffd24a], [6.3, 5.6, 0x8ccf9a]]) fish(x, y, B + .03, tint); for (const s of [-1, 1]) { fish(s * (H - .03), 3.9, -2.6, 0xffb45e, -s); fish(s * (H - .03), 4.8, -.2, 0xff8fb4, -s); fish(s * (H - .03), 3.7, 2.1, 0xffd24a, -s); }
  // A round window like a porthole: a ring that covers the corners of the opening, and the village beyond.
  createVillage(THREE, scene, kit, 'day');
  const { x: wx, y: wy } = PORTHOLE; kit.mesh(new THREE.TorusGeometry(1.34, .24, 8, 40), kit.matte(WHITE), wx, wy, B + .08, 1, 1, .6, room);
  own.box(WHITE, wx, wy, B + .17, .08, 2.4, .06); own.box(WHITE, wx, wy, B + .17, 2.4, .08, .06); own.box(WHITE, wx, wy - 1.42, B + .34, 2, .1, .6);
  // The basin on a wooden cabinet.
  own.box(WOOD, .2, .55, B + .7, 2.7, 1, 1.1); own.box(WHITE, .2, 1.13, B + .74, 2.9, .14, 1.26); for (const s of [-1, 1]) { own.box(0xe6bc80, .2 + s * .67, .55, B + 1.26, 1.22, .84, .05); own.ball(CORAL, .2 + s * .18, .62, B + 1.32, .06); } own.pipe(0xe4f4f8, .2, 1.21, B + .8, .52, .4, .08, 24); own.pipe(0xb8dce8, .2, 1.225, B + .8, .43, .34, .07, 24);
  // A shelf with rolled towels and shampoo, a bathrobe on a hook, the door.
  own.box(WOOD, 4.9, 3.4, B + .4, 2.6, .1, .7); for (let i = 0; i < 4; i++) own.pipe([CORAL, 0xffd24a, SEA, 0xff8fb4][i], 3.95 + i * .36 - (i === 3 ? .55 : 0), i === 3 ? 3.92 : 3.62, B + .42, .17, .17, .6, 12).rotation.x = Math.PI / 2; for (const [x, tint, h] of [[5.4, 0x8ccf9a, .5], [5.68, 0xff8fb4, .62], [5.94, BLUE, .44]]) { own.pipe(tint, x, 3.45 + h / 2, B + .42, .11, .13, h, 10); own.pipe(WHITE, x, 3.5 + h, B + .42, .05, .06, .12, 8); }
  own.ball(0xffd24a, H - .14, 3.4, 1, .07); own.ball(0xffb0c4, H - .2, 2.5, 1, .14, .85, .42); own.ball(0xffc8d6, H - .24, 3, 1, .12, .3, .34); own.box(CORAL, H - .32, 2.4, 1, .06, .1, .8);
  const door = addGroup(THREE, room, 'Doorway', H - .05, 0, -1.1, -Math.PI / 2), d = shapesOf(THREE, kit)(door); d.box(WHITE, 0, 1.6, 0, 2, 3.3, .1); kit.mesh(kit.box, flat(0xffe6b8), 0, 1.5, .05, 1.6, 3, .05, door).name = 'Door light';
}
