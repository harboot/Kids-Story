import { addGroup } from '../../core/geometry.js';
import { sideFrame, wallWithHoles } from '../../core/outside.js';
import { createCountry } from './country.js';
import { TAU, chance, createInstances, lambert, shapesOf } from './props.js';

// Verrocchio's workshop in Florence by day, its front open (+z) behind the camera: a ceiling,
// a tiled floor, three tall arches over the roofs of the city, shelves and plaster heads.
export const WORKSHOP = Object.freeze({ half: 9, back: -6.6, front: 9.5, height: 8.4 });
const ARCHES = [-4.2, 0, 4.2];
/** The windows in each side wall: { c, y, w, h } (core/outside.js). */
const SIDE_WINDOWS = Object.freeze([Object.freeze({ c: 1.6, y: 3.9, w: 2.3, h: 2.8 }), Object.freeze({ c: 4.8, y: 3.9, w: 2.3, h: 2.8 })]);

export function createWorkshop(THREE, scene, kit) {
  const room = addGroup(THREE, scene, 'Workshop'), own = shapesOf(THREE, kit)(room), { half: H, back: B, front: F, height: T } = WORKSHOP;
  own.box(0x9a5a3a, 0, -.35, (B + F) / 2, H * 2 + .8, .4, F - B + .8); // mortar: no sky in the gaps
  const tiles = createInstances(THREE, room, 'Floor tiles', kit.box, lambert(THREE, 0xffffff), 15 * 14);
  for (let i = 0; i < 15; i++) for (let j = 0; j < 14; j++) { const n = i * 14 + j; tiles.put(n, [-H + .6 + i * 1.2, -.1, B + .6 + j * 1.2], [1.16, .2, 1.16]); tiles.color(n, (i + j) % 2 ? 0xc4754c : [0xd89068, 0xcc8058][n % 2]); }
  // The back wall: a low sill, pillars between three open arches, and the wall above.
  const wall = (tint, x, y, z, w, h, d) => own.box(tint, x, y, z, w, h, d), W = 2.8, low = 1.7, high = 4.9;
  wall(0xf0d8a8, 0, low / 2, B - .2, H * 2, low, .4); wall(0xf0d8a8, 0, (high + 1 + T) / 2, B - .2, H * 2, T - high - 1, .4);
  const edges = [-H, ...ARCHES.flatMap(x => [x - W / 2, x + W / 2]), H];
  for (let i = 0; i < edges.length; i += 2) wall(0xf0d8a8, (edges[i] + edges[i + 1]) / 2, (low + high + 1) / 2, B - .2, edges[i + 1] - edges[i], high + 1 - low, .4);
  for (const x of ARCHES) {
    wall(0xc89870, x, low + .06, B + .12, W + .4, .16, .55);
    for (const s of [-1, 1]) wall(0xd8b488, x + s * W / 2, (low + high) / 2, B + .06, .22, high - low, .18);
    for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i / 10 * Math.PI; wall(i % 2 ? 0xe8d0a8 : 0xc89870, x + Math.sin(a) * W / 2, high + Math.cos(a) * .9, B + .06, .42, .28, .2).rotation.z = -a; }
    for (const s of [-1, 1]) wall(0xf0d8a8, x + s * 1.05, high + .82, B - .1, .7, .55, .3);
  }
  for (const s of [-1, 1]) { { const x = s * (H + .2); wallWithHoles(own, 0xe4c494, 'z', { at: x, from: B, to: F, height: T, holes: SIDE_WINDOWS }); for (const hole of SIDE_WINDOWS) sideFrame(own, 0xc89870, x, hole); } for (let z = B + .2; z < F; z += 3.2) wall(0x7a5030, s * (H - .06), T / 2, z, .2, T, .3); }
  wall(0x7a5030, 0, T - .1, B + .15, H * 2, .3, .4);
  // The ceiling with its beams, and posts that close the back corners. The camera stays below it.
  own.box(0xf4e0bc, 0, T + .2, (B + F) / 2, H * 2 + .8, .2, F - B + .8);
  for (let z = B + 3.1; z < F; z += 3.1) wall(0x7a5030, 0, T - .02, z, H * 2, .24, .34);
  for (const s of [-1, 1]) wall(0x7a5030, s * (H + .1), T / 2, B - .1, .5, T, .5);
  // Beyond the arches: the blue sky, the red roofs of Florence, the great dome and hills.
  createCountry(THREE, scene, kit, 'day', { indoor: true });
  for (let i = 0; i < 30; i++) { const x = -11 + i * .76, z = B - 3 - 3.4 * chance(i + 6), h = 1.2 + 1.5 * chance(i + 40) - .15 * (i % 2); own.box([0xf4d8a0, 0xe8b880, 0xf6e6c8, 0xe0a878][i % 4], x, h / 2 + .2, z, .72, h, .5); own.cone([0xc4533a, 0xd8673f][i % 2], x, h + .48, z, .62, .55, 4).rotation.y = Math.PI / 4; own.box(0x5a4a5a, x, h * .65, z + .27, .16, .24, .02); }
  own.pipe(0xf6e6c8, 1.3, 2.4, B - 6, 1.2, 1.2, 2.2, 8); kit.mesh(new THREE.SphereGeometry(1.35, 8, 6, 0, TAU, 0, Math.PI / 2), lambert(THREE, 0xc4533a), 1.3, 3.5, B - 6, 1, 1.25, 1, room).name = 'Dome'; own.pipe(0xf6e6c8, 1.3, 5.4, B - 6, .2, .24, .6, 8); own.ball(0xf0c860, 1.3, 5.9, B - 6, .18);
  own.box(0xf4ead2, 3.2, 2.9, B - 5.4, .8, 5, .8); own.cone(0xc4533a, 3.2, 5.8, B - 5.4, .65, .8, 4).rotation.y = Math.PI / 4;
  // Plaster heads, hands and clay pots on two high shelves; drawings and tools.
  for (const s of [-1, 1]) {
    wall(0x6a4428, s * 7.5, 3.3, B + .4, 2.3, .1, .7); wall(0x6a4428, s * 7.5, 4.7, B + .4, 2.3, .1, .7);
    for (let i = 0; i < 3; i++) { const x = s * 7.5 + (i - 1) * .72; own.pipe(0xf6f0e4, x, 4.86, B + .45, .12, .2, .22, 8); own.ball(0xf6f0e4, x, 5.14, B + .45, .2, .24, .2); own.ball(i % 2 ? 0xf6f0e4 : 0xd8c4a0, x, 5.3, B + .42, .23, .13, .23); own.pipe([0xc4673f, 0x3f7a9a, 0xd8a040][i], x, 3.57, B + .45, .15, .22, .44, 9); }
    const sheet = addGroup(THREE, room, 'Drawing', s * 7.4, 2.45, B + .06); sheet.rotation.z = s * .06; const p = shapesOf(THREE, kit)(sheet); p.box(0xf4e4bc, 0, 0, 0, 1.1, 1.1, .02); p.ball(0x8a5a38, 0, .14, .02, .17, .2, .02); p.ball(0x8a5a38, 0, -.2, .02, .28, .16, .02); p.ball(0xd8452e, 0, .46, .04, .05);
  }
}
