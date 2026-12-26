import { addGroup } from '../../core/geometry.js';
import { TAU, chance, createInstances, lambert, shapesOf } from './props.js';

// A bright morning square in Florence: the cathedral with its great red dome and the
// lantern on top (where the ball will sit), the bell tower and the houses all round.
export const DOME = Object.freeze({ z: -14, radius: 4.3, top: 10 }); // `top`: where the ball rests

export function createPiazza(THREE, scene, kit) {
  const town = addGroup(THREE, scene, 'Piazza'), own = shapesOf(THREE, kit)(town), Z = DOME.z, R = DOME.radius;
  // Mortar under the paving, far past its edges, so no gap or edge shows the sky below.
  own.box(0xc0986e, 0, -.35, -8, 130, .4, 110);
  const stones = createInstances(THREE, town, 'Paving stones', kit.box, lambert(THREE, 0xffffff), 20 * 18);
  for (let i = 0; i < 20; i++) for (let j = 0; j < 18; j++) { const n = i * 20 - i * 2 + j; stones.put(n, [-19 + i * 2, -.1, -20 + j * 2], [1.94, .2, 1.94]); stones.color(n, [0xd8b890, 0xcca880, 0xe0c49c][(i + j * 2) % 3]); }
  // The cathedral: walls with arches, an eight-sided drum, the dome and its white ribs.
  own.box(0xf4ead8, 0, 2.2, Z, 10, 4.4, 7); for (const y of [.4, 2.6, 4.45]) own.box(0x5a8a72, 0, y, Z + 3.52, 10.1, .18, .06);
  for (const x of [-3.4, 0, 3.4]) { own.box(0x6a4a3a, x, x ? .9 : 1.1, Z + 3.52, x ? 1 : 1.6, x ? 1.8 : 2.2, .08); own.ball(0x6a4a3a, x, x ? 1.8 : 2.2, Z + 3.52, x ? .5 : .8, x ? .5 : .8, .05); own.ball(0x3f6a9a, x, 3.5, Z + 3.53, .45, .45, .05); }
  own.pipe(0xf4ead8, 0, 5, Z, R, R, 1.3, 8);
  for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU; own.ball(0x3f6a9a, Math.sin(a) * R * .93, 5, Z + Math.cos(a) * R * .93, .3, .3, .3); }
  kit.mesh(new THREE.SphereGeometry(R * .97, 8, 8, 0, TAU, 0, Math.PI / 2), lambert(THREE, 0xc4533a), 0, 5.6, Z, 1, .78, 1, town).name = 'Great dome';
  for (let i = 0; i < 8; i++) for (let j = 0; j < 9; j++) { const a = i / 8 * TAU, b = j / 10 * Math.PI / 2; own.ball(0xf4ead8, Math.sin(a) * R * .98 * Math.cos(b), 5.6 + R * .76 * Math.sin(b), Z + Math.cos(a) * R * .98 * Math.cos(b), .17); }
  own.pipe(0xf4ead8, 0, 8.95, Z, 1, 1.15, .4, 8); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; own.pipe(0xf4ead8, Math.sin(a) * .7, 9.4, Z + Math.cos(a) * .7, .1, .1, .7, 6); }
  own.pipe(0xc89870, 0, 9.85, Z, .9, .9, .2, 8);
  // The bell tower, with an open top for the bell.
  own.box(0xf4ead8, 8, 3.5, -11, 2.2, 7, 2.2); for (let y = 1; y < 7; y += 1.5) own.box(y % 3 > 1 ? 0xd8707a : 0x5a8a72, 8, y, -9.87, 2.24, .2, .04);
  for (const x of [-.9, .9]) for (const z of [-.9, .9]) own.box(0xf4ead8, 8 + x, 7.8, -11 + z, .35, 1.6, .35);
  own.box(0xf4ead8, 8, 8.75, -11, 2.4, .3, 2.4); own.cone(0xc4533a, 8, 9.5, -11, 1.6, 1.2, 4).rotation.y = Math.PI / 4;
  // Houses down both sides, with shutters and washing; more roofs and hills far away.
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
    const x = s * (11 + .5 * chance(i + s + 3)), z = -13 + i * 4.2, h = 3.2 + 2.2 * chance(i * 3 + s + 9);
    own.box([0xf4d8a0, 0xe8b880, 0xf6e6c8, 0xe0a878][(i + (s > 0 ? 2 : 0)) % 4], x, h / 2, z, 3, h, 3.8); own.cone(0xc4533a, x, h + .7, z, 2.7, 1.4, 4).rotation.y = Math.PI / 4;
    for (let y = 1; y < h - .6; y += 1.4) for (const dz of [-.9, .9]) { own.box(0x5a4a5a, x - s * 1.51, y, z + dz, .05, .8, .55); for (const e of [-.42, .42]) own.box(0x3f7a5a, x - s * 1.53, y, z + dz + e, .06, .8, .25); own.box(0xd8707a, x - s * 1.6, y - .47, z + dz, .18, .14, .7); }
  }
  for (let i = 0; i < 18; i++) own.ball([0x7aa86a, 0x8ab874][i % 2], -36 + i * 4.3, 0, -28, 4, 2.5 + 3 * chance(i), 1);
  for (let i = 0; i < 30; i++) { const x = -19 + i * 1.3, z = -20 - 4 * chance(i + 5), h = 1.8 + 2.4 * chance(i + 70); own.box([0xf4d8a0, 0xe8b880, 0xf6e6c8][i % 3], x, h / 2, z, 1.2, h, 1); own.cone([0xc4533a, 0xd8673f][i % 2], x, h + .4, z, 1.1, .8, 4).rotation.y = Math.PI / 4; }
  // The sky is the background itself; clouds are spread right across it, near and far.
  for (let i = 0; i < 34; i++) {
    const x = -46 + i * 2.8 + 2 * chance(i + 21), y = 10 + (i % 3) * 4.5 + 3 * chance(i + 2), z = -26 - 8 * chance(i + 33), size = .8 + .7 * chance(i + 51);
    for (const [dx, dy, r] of [[0, 0, 1.1], [1, -.2, .8], [-1, -.2, .8]]) own.ball(0xffffff, x + dx * size, y + dy * size, z, r * size, r * size * .65, .4);
  }
}
