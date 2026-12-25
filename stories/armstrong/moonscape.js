import { addGroup } from '../../core/geometry.js';
import { createPatternGround, pickTone, waves } from '../../core/terrain.js';
import { TAU, chance, createInstances, lambert, shapesOf } from './props.js';

// The Sea of Tranquility, 20 July 1969: grey dust, round craters and, under the way in, a field of
// big boulders. The landing place at [0, 0] is smooth and flat.
export const BOULDERS = Object.freeze([[-8, -2.6, 1.7], [-10.6, 1.8, 2.1], [-6.6, 2.4, 1.1], [-13.4, -1, 1.8], [-9.4, -6.4, 2.3], [-14.6, 4.6, 1.6], [-5.8, -6.6, 1.2], [-12, -4.8, 1.3]].map(Object.freeze));
const CRATERS = Object.freeze([[-9, -1, 6.5], [13, 6, 4], [9, -16, 6], [-18, -18, 8], [18, -30, 9], [-12, 14, 3.5], [8, 16, 3], [26, -6, 5], [-28, 2, 6]]);
/** The boulders stand up; the rest is low. */
export const moonscapeGround = (x, z) => BOULDERS.reduce((top, [bx, bz, r]) => (Math.hypot(x - bx, z - bz) < r ? Math.max(top, r * 1.3) : top), 0);

export function createMoonscape(THREE, scene, kit) {
  const { mesh } = kit, world = addGroup(THREE, scene, 'Moonscape'), own = shapesOf(THREE, kit);
  scene.add(createPatternGround(THREE, { size: 200, segments: 150, jitter: .34, name: 'Moon ground', tint(x, z, h) {
    for (const [cx, cz, r] of CRATERS) { const d = Math.hypot(x - cx, z - cz) / r; if (d < .72) return pickTone([0x767c88, 0x6e7480, 0x7e8490], h); if (d < .95) return pickTone([0xbcc0ca, 0xc6cad2], h); }
    return pickTone([0x9a9fa9, 0xa4a9b2, 0x92979f, 0xaeb2ba], waves(x * 1.4, z * 1.1) * .5 + h * .5);
  } }));
  const rock = (parent, tint, x, y, z, sx, sy, sz, turn = 0) => { const one = mesh(new THREE.IcosahedronGeometry(1, 0), lambert(THREE, tint), x, y, z, sx, sy, sz, parent); one.rotation.set(turn, turn * 2.3, turn * .7); return one; };
  BOULDERS.forEach(([x, z, r], i) => { rock(world, i % 2 ? 0x6a6f7a : 0x7c818c, x, r * .5, z, r, r * .9, r * .85, i * .4); rock(world, 0x8a8f9a, x + r * .8, r * .2, z + r * .5, r * .45, r * .35, r * .4, i); });
  // Raised rims round the craters, and far grey hills.
  for (const [cx, cz, r] of CRATERS) for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, x = cx + Math.sin(a) * r * .9, z = cz + Math.cos(a) * r * .9; if (Math.hypot(x, z) > 7) rock(world, 0xb4b8c2, x, 0, z, r * .14, r * .05 + .05 * chance(i + r), r * .12, i); }
  for (let i = 0; i < 16; i++) { const a = -2.3 + i * .31, x = Math.sin(a) * 62, z = -Math.cos(a) * 62; const hill = own(world).cone(i % 2 ? 0x7a808c : 0x868c98, x, 2 + chance(i) * 3, z, 9 + chance(i + 5) * 6, 5 + chance(i) * 7, 7); hill.rotation.y = i; }
  const pebbles = createInstances(THREE, scene, 'Moon pebbles', new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: 0x80858f, flatShading: true }), 340);
  for (let i = 0; i < 340; i++) { const a = chance(i + 11) * TAU, r = 3.6 + 34 * chance(i + 90) ** 1.5, s = .06 + .2 * chance(i + 7) ** 3; pebbles.put(i, [Math.sin(a) * r, s * .4, Math.cos(a) * r], [s, s * .7, s], [i, i * 2.1, 0]); }
}
