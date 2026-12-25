import { addGroup } from '../../core/geometry.js';
import { TAU, createInstances, lambert, shapesOf } from './props.js';

// The great hall of the Spanish court, a doll's house open at the front (+z): a chequered
// floor, a red carpet up to two thrones, arches with the sky behind them, and banners.
export const HALL = Object.freeze({ half: 8.8, back: -8, front: 9.5, height: 8 });

export function createCourtHall(THREE, scene, kit) {
  const hall = addGroup(THREE, scene, 'Great hall'), own = shapesOf(THREE, kit)(hall), { half: H, back: B, front: F, height: T } = HALL;
  const tiles = createInstances(THREE, hall, 'Floor tiles', kit.box, lambert(THREE, 0xffffff), 16 * 16);
  for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { const n = i * 16 + j; tiles.put(n, [-H + .55 + i * 1.1, -.1, B + .55 + j * 1.1], [1.08, .2, 1.08]); tiles.color(n, (i + j) % 2 ? 0xf0dcb4 : j % 2 ? 0x2f7a8a : 0xc8603a); }
  own.box(0xf0c860, 0, .012, -1.8, 3.1, .016, 8.4); own.box(0xa8262e, 0, .024, -1.8, 2.7, .016, 8.2);
  // The dais of the thrones, two steps.
  own.box(0xd8bc88, 0, .12, -5.6, 6.4, .24, 3.2); own.box(0xe8cc9a, 0, .3, -5.8, 5.6, .16, 2.6); own.box(0xa8262e, 0, .385, -5.6, 2.9, .012, 2.2);
  for (const x of [-1.5, 1.5]) { own.box(0x6a3a22, x, .9, -5.2, 1.2, .14, 1); own.box(0x6a3a22, x, 1.9, -5.7, 1.3, 2.6, .18); own.box(0xa8262e, x, 2.1, -5.59, 1, 1.9, .06); for (const s of [-1, 1]) { own.box(0x6a3a22, x + s * .65, 1.25, -5.15, .14, .7, 1); own.ball(0xf0c860, x + s * .65, 3.3, -5.7, .16); } own.ball(0xf0c860, x, 3.4, -5.7, .22, .28, .12); }

  // The back wall with three tall arches onto a blue sky, and tiles below.
  own.box(0xf2d8a8, 0, T - 1.1, B, H * 2, 2.2, .3); own.box(0x2f7a8a, 0, .7, B + .18, H * 2, 1.4, .08); own.box(0xf0c860, 0, 1.46, B + .2, H * 2, .12, .12); own.box(0xf0c860, 0, T - 2.2, B + .2, H * 2, .16, .14);
  for (const x of [-7.5, -2.5, 2.5, 7.5]) { own.box(0xf2d8a8, x, 2.95, B, x % 5 ? 2.6 : 2.2, 5.9, .3); for (const s of [-1, 1]) { own.pipe(0xfff4e0, x + s * .75, 2.2, B + .45, .17, .2, 4.4, 10); own.box(0xf0c860, x + s * .75, 4.5, B + .45, .5, .2, .5); } }
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(30, 14), new THREE.MeshBasicMaterial({ color: 0x8fd0f4, fog: false })); sky.position.set(0, 4, B - 2); sky.name = 'Hall sky'; hall.add(sky);
  for (const x of [-5, 0, 5]) {
    kit.mesh(new THREE.TorusGeometry(1.28, .2, 8, 24, Math.PI * 1.24), kit.matte(0xc8603a), x, 4.55, B + .15, 1, 1, 1, hall).rotation.z = -Math.PI * .12;
    for (const s of [-1, 1]) own.box(0xf2d8a8, x + s * 1.28, 5.3, B, .9, 2, .3);
    own.cone(0x3f7a44, x - .5, 1.9, B - 1, .5, 2.4, 8); own.cone(0x4a8a4a, x + .7, 1.5, B - 1.2, .4, 1.8, 8);
  }
  for (const s of [-1, 1]) { own.box(0xe8c890, s * (H + .2), T / 2, (B + F) / 2, .4, T, F - B); own.box(0x2f7a8a, s * (H - .03), .7, (B + F) / 2, .1, 1.4, F - B); own.box(0xf0c860, s * (H - .08), 1.46, (B + F) / 2, .18, .12, F - B); for (let z = B + 2; z < F; z += 3.6) own.pipe(0xfff4e0, s * (H - .35), 3, z, .24, .3, 6, 10); }

  // Banners: red with a golden castle (Castile) and red and gold bars (Aragon).
  const castle = [[-.45, -.4], [.45, -.4], [.45, .2], [.28, .2], [.28, .05], [.1, .05], [.1, .45], [-.1, .45], [-.1, .05], [-.28, .05], [-.28, .2], [-.45, .2]], shape = new THREE.Shape(castle.map(([x, y]) => new THREE.Vector2(x, y)));
  for (const [x, kind] of [[-7.5, 0], [-2.5, 1], [2.5, 0], [7.5, 1]]) {
    own.box(0x6a4428, x, 5.75, B + .35, 1.5, .1, .1);
    if (kind) for (let i = 0; i < 7; i++) own.box(i % 2 ? 0xc8302e : 0xf0c030, x - .54 + i * .18, 4.55, B + .3, .18, 2.3, .06);
    else { own.box(0xc8302e, x, 4.55, B + .3, 1.26, 2.3, .06); kit.mesh(new THREE.ShapeGeometry(shape), new THREE.MeshLambertMaterial({ color: 0xf0c030, side: THREE.DoubleSide }), x, 4.6, B + .34, 1, 1, 1, hall); }
  }
  // Two hanging lamps.
  for (const x of [-4.5, 4.5]) { own.pipe(0x4a4048, x, T - .8, -2.6, .02, .02, 1.6, 4); own.pipe(0xf0c860, x, T - 1.65, -2.6, .55, .35, .14, 12); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; own.ball(0xffe890, x + Math.sin(a) * .42, T - 1.45, -2.6 + Math.cos(a) * .42, .08, .14, .08); } }
}
