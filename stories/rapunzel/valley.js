import { addGroup } from '../../core/geometry.js';
import { addBirch, addOak } from './garden.js';

// Scene 8's set: a wide meadow in a faraway valley at golden sunrise, with Rapunzel's
// little cottage, a lake with ducks, sheep, wild flowers and hills; no tower anywhere.
export const VALLEY = Object.freeze({
  cottage: { x: -4.4, z: -3.4, yaw: .45 },
  lake: { x: 5, z: -4.2, rx: 3.2, rz: 2 },
  sheep: [[2.6, 3.4, .8], [6.6, .2, -1.2], [-2.6, 3.8, 2.2]],
  flowers: { x: -1.4, z: 2.4 },
  // Low in the east, behind the meadow seen from the camera's place.
  sun: [24, 6.5, -44],
  trees: [[-9.6, -8, 5], [-12.4, 1, 4.6], [-9, 9.6, 4.8], [2, 13, 5], [11, 9, 4.6], [13, -1.6, 5.2], [9, -11, 5], [-1, -13, 5.4], [-13, -6, 4.4], [14, 5, 4.4]],
});
const V = VALLEY;

/** The height the camera must clear at (x, z). */
export function valleyGround(x, z) {
  const c = V.cottage;
  const dx = x - c.x, dz = z - c.z, cos = Math.cos(c.yaw), sin = Math.sin(c.yaw);
  if (Math.abs(dx * cos - dz * sin) < 2 && Math.abs(dx * sin + dz * cos) < 1.8) return 4.2;
  for (const [tx, tz, h] of V.trees) if (Math.hypot(x - tx, z - tz) < 1.8) return h + 1;
  return .2;
}

export function createValley(THREE, scene, kit) {
  const { mesh, matte, box, round, facet } = kit;
  const land = addGroup(THREE, scene, 'Valley meadow');
  mesh(box, matte(0x9aae5c), 0, -.19, 0, 110, .35, 110, land);
  for (let i = 0; i < 16; i++) {
    const a = i * 2.2, r = 3 + (i % 6) * 1.5;
    mesh(round, matte(i % 2 ? 0xa8b864 : 0x8aa052), Math.sin(a) * r, -.015, Math.cos(a) * r, 1, .02, .8, land);
  }
  // Rolling hills and far mountains, lit gold by the low sun.
  for (const [x, z, w, h, d, c] of [[-26, -24, 18, 8, 12, 0x8a9a5a], [0, -34, 26, 11, 14, 0x7a8e5a], [28, -22, 18, 9, 12, 0x94a262],
    [32, 12, 16, 7, 14, 0x8a9e5e], [6, 34, 22, 7, 12, 0x96a664], [-30, 16, 16, 7, 14, 0x86985a]]) {
    mesh(round, matte(c), x, -1.2, z, w, h, d, land);
  }
  for (const [x, z, s] of [[-14, -44, 1], [10, -46, 1.2], [36, -38, .9]]) mesh(new THREE.ConeGeometry(9 * s, 14 * s, 6), matte(0x9a8aa8), x, 5 * s, z, 1, 1, 1, land);
  // A dirt path across the meadow to the cottage.
  for (let i = 0; i < 10; i++) mesh(box, matte(0xc8ae7a), 4 - i * .9, -.004, 4 - i * .78, 1.1, .02, 1, land).rotation.y = .85;

  // Rapunzel's little cottage: stone walls, a turf roof with flowers, a round door.
  const c = V.cottage;
  const cottage = addGroup(THREE, scene, 'Rapunzel’s cottage', c.x, 0, c.z, c.yaw);
  mesh(box, matte(0xc8bca4), 0, 1, 0, 3, 2, 2.6, cottage);
  for (const side of [-1, 1]) mesh(box, matte(side < 0 ? 0x7a9a4a : 0x6a8a44), 0, 2.55, side * .72, 3.4, .28, 1.9, cottage).rotation.x = side * .65;
  for (let i = 0; i < 8; i++) mesh(round, matte([0xf2d060, 0xe86a8a, 0xffffff][i % 3]), -1.3 + i * .37, 2.75 + (i % 2) * .15, .4 + (i % 3) * .2, .07, .07, .07, cottage);
  const door = addGroup(THREE, cottage, 'Cottage door', -.5, 0, 1.31);
  mesh(new THREE.CylinderGeometry(.42, .42, .06, 12, 1, false, 0, Math.PI), matte(0x7a5a3e), .42, .9, 0, 1, 1, 1, door).rotation.set(Math.PI / 2, 0, Math.PI / 2);
  mesh(box, matte(0x7a5a3e), .42, .45, 0, .84, .9, .06, door);
  mesh(box, matte(0xffe2a0), .75, 1.2, 1.31, .55, .5, .05, cottage);
  mesh(box, matte(0x8a8276), .9, 2.9, -.4, .4, 1, .4, cottage);
  const smoke = [0, 1, 2].map(i => {
    const puff = mesh(round, matte(0xe8e4dc), 0, 0, 0, .2, .2, .2, scene);
    puff.name = 'Chimney smoke';
    return { puff, phase: i / 3 };
  });
  const chimneyTop = new THREE.Vector3(.9, 3.5, -.4).applyAxisAngle(new THREE.Vector3(0, 1, 0), c.yaw).add(new THREE.Vector3(c.x, 0, c.z));
  // A washing line, a bench and a vegetable patch by the cottage.
  mesh(box, matte(0x7a5a3e), -1.6, .4, 1.9, 1.2, .1, .4, cottage);
  for (const x of [-2.1, -1.1]) mesh(box, matte(0x6a4a34), x, .2, 1.9, .1, .4, .3, cottage);

  // The lake with ducks.
  const L = V.lake;
  const water = new THREE.MeshLambertMaterial({ color: 0x8ac0d0, transparent: true, opacity: .9 });
  const lake = addGroup(THREE, scene, 'Valley lake', L.x, 0, L.z);
  mesh(new THREE.CylinderGeometry(1, 1, .04, 20), water, 0, .01, 0, L.rx, 1, L.rz, lake);
  mesh(new THREE.CylinderGeometry(1, 1, .03, 20), matte(0xb8aa84), 0, -.005, 0, L.rx + .25, 1, L.rz + .25, lake);
  for (let i = 0; i < 6; i++) mesh(box, matte(0xf8e8b8), -1.6 + i * .6, .035, -.4 + (i % 2) * .5, .4, .005, .04, lake);
  for (let i = 0; i < 8; i++) {
    const a = i * .8;
    mesh(box, matte(0x6a8a44), Math.cos(a) * (L.rx + .2), .35, Math.sin(a) * (L.rz + .2), .04, .7, .04, lake);
  }
  const ducks = addGroup(THREE, lake, 'Lake ducks', 0, .03, 0);
  [0, 1, 2].forEach(i => {
    const duck = addGroup(THREE, ducks, 'Duck', Math.cos(i * 2.1) * 1.2, 0, Math.sin(i * 2.1) * .7, i * 2.1 + Math.PI / 2);
    const size = i ? .65 : 1;
    mesh(round, matte(i ? 0xe8d070 : 0xf1ece2), 0, .1 * size, 0, .16 * size, .11 * size, .24 * size, duck);
    mesh(round, matte(i ? 0xe8d070 : 0x3a7a4a), 0, .25 * size, .15 * size, .09 * size, .09 * size, .09 * size, duck);
    mesh(facet, matte(0xe8963a), 0, .24 * size, .26 * size, .04 * size, .02 * size, .06 * size, duck);
  });

  // Sheep (fluffy, with dark faces).
  const sheep = V.sheep.map(([x, z, yaw], i) => {
    const one = addGroup(THREE, scene, 'Sheep', x, 0, z, yaw);
    const body = addGroup(THREE, one, 'Sheep body');
    for (let k = 0; k < 5; k++) mesh(round, matte(0xf4f0e6), Math.cos(k * 1.3) * .2, .62 + (k % 2) * .1, Math.sin(k * 1.3) * .28, .34, .3, .36, body);
    const head = addGroup(THREE, body, 'Sheep head', 0, .7, .5);
    mesh(round, matte(0x3a3330), 0, 0, .06, .14, .15, .2, head);
    for (const side of [-1, 1]) mesh(round, matte(0x3a3330), side * .14, .04, 0, .1, .04, .05, head);
    for (const [lx, lz] of [[-.18, .3], [.18, .3], [-.18, -.3], [.18, -.3]]) mesh(box, matte(0x3a3330), lx, .22, lz, .07, .44, .07, one);
    return { one, body, head, phase: i * 1.7 };
  });

  // Wild flowers.
  const flowers = addGroup(THREE, scene, 'Meadow flowers', V.flowers.x, 0, V.flowers.z);
  const blooms = [];
  for (let i = 0; i < 14; i++) {
    const a = i * 2.3, r = .2 + (i % 5) * .2;
    mesh(box, matte(0x5a8a44), Math.cos(a) * r, .15, Math.sin(a) * r, .02, .3, .02, flowers);
    const bloom = addGroup(THREE, flowers, 'Meadow bloom', Math.cos(a) * r, .32, Math.sin(a) * r);
    mesh(round, matte([0xf2d060, 0xe86a8a, 0xffffff, 0x9a7ae0, 0xf29a4a][i % 5]), 0, 0, 0, .065, .05, .065, bloom);
    blooms.push(bloom);
  }
  // Trees round the edge, and a rising sun with rays.
  const trees = addGroup(THREE, scene, 'Valley trees');
  V.trees.forEach(([x, z, h], i) => (i % 3 === 1 ? addBirch(kit, trees, x, z, h) : addOak(kit, trees, x, z, h, i)));
  const sun = addGroup(THREE, scene, 'Rising sun', ...V.sun);
  mesh(new THREE.CircleGeometry(4, 18), new THREE.MeshBasicMaterial({ color: 0xffd47a, fog: false }), 0, 0, 0, 1, 1, 1, sun);
  sun.lookAt(0, 3, 0);
  // A little garden in front of the cottage: a picket fence and rows of flowers, and
  // a lit window.
  const garden = addGroup(THREE, cottage, 'Cottage garden', 0, 0, 2.3);
  for (let i = 0; i < 9; i++) mesh(box, matte(0xf1e8d8), -1.6 + i * .4, .3, .55, .08, .6, .05, garden);
  mesh(box, matte(0xf1e8d8), 0, .45, .55, 3.3, .06, .04, garden);
  for (let i = 0; i < 14; i++) {
    const x = -1.5 + (i % 7) * .5, z = i < 7 ? -.2 : .2;
    mesh(round, matte(0x5a8a44), x, .12, z, .14, .12, .14, garden);
    mesh(round, matte([0xf06a8a, 0xf2d060, 0xb88ad8, 0xffffff][i % 4]), x, .26, z, .07, .06, .07, garden);
  }
  mesh(box, new THREE.MeshBasicMaterial({ color: 0xffd88a }), .75, 1.2, 1.34, .45, .4, .02, cottage);
  // Birds flying high over the meadow.
  const birds = addGroup(THREE, scene, 'Flying birds', 0, 9, -8);
  for (let i = 0; i < 4; i++) {
    const bird = addGroup(THREE, birds, 'Bird', i * 1.4 - 2, (i % 2) * .6, i * .5);
    for (const side of [-1, 1]) mesh(box, matte(0x4a4038), side * .14, 0, 0, .28, .03, .07, bird).rotation.z = side * .35;
  }
  return { cottage, door, smoke, chimneyTop, lake, ducks, sheep, flowers, blooms, sun, birds };
}
