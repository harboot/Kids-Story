import { addGroup } from '../../core/geometry.js';
import { TAU, chance, createInstances, lambert } from './props.js';

// The great old tree where the bees live: round golden hives hang from its branches. The
// tree uses the space of Bibi's own hive (atHive in yard.js): the hive hangs over the
// origin and faces +z, the trunk stands behind it.
/** Bibi's hive: `board` is the height of the wax ledge at its door, which ends at `boardEnd`. */
export const NEST = Object.freeze({ board: 4.7, boardEnd: 7, front: 4, doorY: 5.75, door: 1.2, top: 11.4 });
export const TRUNK = Object.freeze({ x: 1, z: -9.5, height: 15 });
/** The other hives: x, height of the hanging point, z, size, turn. */
export const HANGING = Object.freeze([[-7.4, 13.6, -4.2, .62, -.5], [7.6, 12.8, -4.6, .56, .5], [-5.6, 14.6, -12.5, .5, -1.4], [9.4, 14.8, -12, .46, 1.3]]);

/** One hanging hive, its hanging point at the origin; returns its group and its `body`, which may swell. */
export function createNest(THREE, parent, kit, { name = 'Hanging hive', at: [x, y, z], yaw = 0, size = 1, ledge = false }) {
  const { mesh, round, matte } = kit, N = NEST, object = addGroup(THREE, parent, name, x, y, z, yaw), body = addGroup(THREE, object, 'Hive body', 0, -N.top, 0); object.scale.setScalar(size);
  // Rounded bands, one on top of the other, in turning shades of honey and straw.
  const bands = [[2.5, 1.5], [3.5, 2.75], [4.6, 3.55], [5.75, 3.85], [6.9, 3.7], [8, 3.2], [9.05, 2.45], [10, 1.6], [10.8, .85]], shades = [0xd69a3c, 0xe8b452, 0xc88830];
  bands.forEach(([h, r], i) => mesh(new THREE.SphereGeometry(1, 20, 8), matte(shades[i % 3]), 0, h, 0, r, .82, r, body));
  mesh(new THREE.CylinderGeometry(.22, .5, 1.4, 7), matte(0x9a6a34), 0, 11.1, 0, 1, 1, 1, body);
  mesh(new THREE.CylinderGeometry(N.door + .12, N.door + .3, .9, 22).rotateX(Math.PI / 2), matte(0xf0c468), 0, N.doorY, N.front - .42, 1, 1, 1, body);
  mesh(new THREE.CircleGeometry(N.door, 24), matte(0x3a1f1c), 0, N.doorY, N.front + .05, 1, 1, 1, body); mesh(new THREE.TorusGeometry(N.door + .04, .17, 7, 24), matte(0xf8d27c), 0, N.doorY, N.front + .06, 1, 1, 1, body);
  for (const [dx, dy, s] of [[2.3, 7.4, .3], [-2.5, 6.6, .36], [1.9, 3.9, .3]]) mesh(round, matte(0xffb52e), dx, dy, Math.sqrt(Math.max(0, 14 - dx * dx - (dy - 5.8) ** 2)), s, s * 1.5, s * .6, body); // honey peeps out
  if (ledge) {
    mesh(new THREE.CylinderGeometry(1, .93, .28, 22), matte(0xf0c468), 0, N.board - .14 - N.top, 3.6, 2.9, 1, N.boardEnd - 3.6, object);
    for (const [dx, dz, h] of [[-1.7, 5, .7], [-.5, 5.7, 1.1], [.8, 5.6, .8], [1.8, 4.7, 1]]) mesh(new THREE.ConeGeometry(.3, 1, 7).rotateX(Math.PI), matte(0xe0a848), dx, N.board - .2 - h / 2 - N.top, dz, 1, h, 1, object); // wax drips
  }
  return { object, body };
}

/** The tree itself: roots, trunk, boughs to every hive, a wide crown, vines and moss. */
export function createHiveTree(THREE, parent, kit, groundAt) {
  const { mesh, round, matte } = kit, tree = addGroup(THREE, parent, 'Hive tree'), bark = matte(0x6e4c36), pale = matte(0x855e42), T = TRUNK;
  const limb = (points, thick, thin, look = bark) => {
    const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), shape = new THREE.TubeGeometry(curve, 14, 1, 8), at = shape.attributes.position, center = new THREE.Vector3();
    for (let i = 0; i <= 14; i++) { curve.getPointAt(i / 14, center); const r = thick + (thin - thick) * i / 14; for (let k = 0; k <= 8; k++) { const n = i * 9 + k; at.setXYZ(n, center.x + (at.getX(n) - center.x) * r, center.y + (at.getY(n) - center.y) * r, center.z + (at.getZ(n) - center.z) * r); } }
    shape.computeVertexNormals(); return mesh(shape, look, 0, 0, 0, 1, 1, 1, tree);
  };
  const low = groundAt(T.x, T.z);
  limb([[T.x, low - .5, T.z], [T.x + .5, 5, T.z + .3], [T.x - .3, 10, T.z], [T.x, T.height + 4, T.z - .4]], 2.7, 1.5);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .3, r = 5 + 1.6 * chance(i), x = T.x + Math.sin(a) * r, z = T.z + Math.cos(a) * r; limb([[T.x + Math.sin(a) * 1.5, low + 2.6, T.z + Math.cos(a) * 1.5], [T.x + Math.sin(a) * 3, low + .8, T.z + Math.cos(a) * 3], [x, groundAt(x, z) - .4, z]], 1, .3, i % 2 ? bark : pale); }
  mesh(new THREE.CircleGeometry(1, 16), matte(0x3a2820), T.x + .3, 7.2, T.z + 2.55, .8, 1.15, 1, tree); mesh(new THREE.TorusGeometry(1, .16, 6, 18), pale, T.x + .3, 7.2, T.z + 2.55, .8, 1.15, 1, tree); // a knot hole
  // A bough reaches over each hive, and a short twig holds it.
  const hooks = [[0, NEST.top, 0], ...HANGING];
  hooks.forEach(([x, y, z], i) => { limb([[T.x, T.height - 4 + (i % 2), T.z], [T.x + (x - T.x) * .45, y + 1.5, T.z + (z - T.z) * .45], [x, y + .6, z], [x + (x - T.x) * .25, y + 1.6, z + (z - T.z) * .2]], i ? .8 : 1.1, .28); mesh(new THREE.CylinderGeometry(.12, .16, 1.1, 6), pale, x, y + .1, z, 1, 1, 1, tree); });

  // The crown: big leafy balls high over the hives, smaller ones along the boughs.
  const balls = []; for (let i = 0; i < 46; i++) { const a = i * 2.39996, r = 9.6 * Math.sqrt((i + .5) / 46), s = 3.7 - 1.3 * (r / 9.6) + .8 * chance(i + 20); balls.push([T.x + Math.sin(a) * r, 17.6 + 6.4 * (1 - (r / 9.6) ** 2) + 1.4 * chance(i), T.z + 1 + Math.cos(a) * r, s]); }
  hooks.forEach(([x, y, z], i) => { for (let n = 0; n < 4; n++) { const a = n / 4 * TAU + i; balls.push([x + Math.sin(a) * 2.1, y + 2.4 + .7 * chance(i * 7 + n), z + Math.cos(a) * 1.7 - .6, 1.5 + .5 * chance(i * 5 + n)]); } });
  const crown = createInstances(THREE, tree, 'Tree crown', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffffff), balls.length), LEAVES = 620, leaves = createInstances(THREE, tree, 'Tree leaves', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xffffff), LEAVES), greens = [0x3f8a3c, 0x55a044, 0x6fb84e, 0x338046];
  balls.forEach(([x, y, z, s], i) => { crown.put(i, [x, y, z], [s, s * .78, s], [0, i, 0]); crown.color(i, greens[i % 4]); });
  for (let i = 0; i < LEAVES; i++) { const [x, y, z, s] = balls[i % balls.length], up = 1 - 2 * chance(i + 300), a = chance(i + 900) * TAU, side = Math.sqrt(1 - up * up); leaves.put(i, [x + Math.sin(a) * side * s, y + up * s * .78, z + Math.cos(a) * side * s], [.42, .1, .62], [chance(i) - .5, a, .6 * (chance(i + 3) - .5)]); leaves.color(i, [0x8ed05c, 0x64b04a, 0xb4e06c][i % 3]); }

  // Vines with small white flowers, moss on the roots, and mushrooms on the trunk.
  for (const [x, z, y, long] of [[-3.8, -7, 16.5, 7], [4.6, -7.6, 16.5, 8.5], [-9, -8, 16, 6], [10.6, -8.4, 16, 6.6], [3.6, -3.4, 14.6, 4.4]]) {
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0, 0], [.35, -long * .35, .1], [-.25, -long * .7, 0], [.1, -long, .15]].map(p => new THREE.Vector3(...p))), 12, .07, 5), matte(0x4f9440), x, y, z, 1, 1, 1, tree);
    for (let n = 1; n < 9; n++) { const s = n % 2 ? 1 : -1; mesh(round, matte(n % 3 ? 0x6cb84c : 0xffffff), x + s * .25, y - long * n / 9, z + .1, n % 3 ? .3 : .17, n % 3 ? .1 : .17, .22, tree); }
  }
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, r = 2.7 + .8 * chance(i + 70), x = T.x + Math.sin(a) * r, z = T.z + Math.cos(a) * r; mesh(round, matte(i % 2 ? 0x5a9a3e : 0x74b048), x, low + .5 + .8 * chance(i + 80), z, 1, .45, .8, tree); }
  for (const [a, y, s] of [[.5, 2.6, .8], [.75, 3.5, .6], [-.5, 4.1, .7], [-.2, 2.9, .5]]) { const x = T.x + Math.sin(a) * 2.6, z = T.z + Math.cos(a) * 2.6; mesh(new THREE.SphereGeometry(1, 12, 5, 0, TAU, 0, Math.PI / 2), matte(0xf0764a), x, y, z, s, s * .5, s, tree); mesh(new THREE.CylinderGeometry(1, .8, .12, 12), matte(0xffe8c8), x, y, z, s * .96, 1, s * .96, tree); }
  return tree;
}
