import { addGroup } from '../../core/geometry.js';
import { addButterfly, addCat, addChick, addDeer, addFlowerClump, addGoat, addHen, addRabbit, addRock, addSongbird } from './critters.js';
import { addBirch, addOak } from './garden.js';

// The set of scenes 7 and 9: a wide meadow in a faraway valley with Rapunzel's little
// cottage, a well, a lake with ducks, wild flowers and hills; no tower anywhere. Scene 9
// (sunrise) adds sheep and a busy little farm; scene 7 is `quiet`, before all that.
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
// The busier valley's taller props, [x, z, radius, height]. The camera stays near
// (-1.5, 4.2) and the characters walk, run and ride in the middle (x -4..7.5,
// z -3.5..2), so these stand round the edge: none between the camera and them.
export const VALLEY_PROPS = Object.freeze([
  [-8.2, -1.6, .3, 1.9], [-7.4, 1.4, .3, 1.9], // washing-line posts
  [-7.4, 3.6, .45, .8], [-6.6, 4.5, .45, .8], // beehives
  [-5.8, 6.6, .5, 1.9], // scarecrow
  [9.6, 2.6, 1.2, 1.9], [8.6, 4.8, 1, 1.3], // haystack and hay cart
  [-10.4, 4.6, .9, 1.7], [-11.2, 5.8, .7, 1.2], // a doe and her fawn
  [7.6, 6.8, .6, .9], // goat
  [-1.2, -4.6, .9, 1.9], [3.8, 8.4, .5, 1], // well (beside the cottage) and gate
  [4.2, -6.9, .9, .6], // pier
]);

/** The height the camera must clear at (x, z). */
export function valleyGround(x, z) {
  const c = V.cottage;
  const dx = x - c.x, dz = z - c.z, cos = Math.cos(c.yaw), sin = Math.sin(c.yaw);
  if (Math.abs(dx * cos - dz * sin) < 2 && Math.abs(dx * sin + dz * cos) < 1.8) return 4.2;
  for (const [tx, tz, h] of V.trees) if (Math.hypot(x - tx, z - tz) < 1.8) return h + 1;
  for (const [px, pz, r, h] of VALLEY_PROPS) if (Math.hypot(x - px, z - pz) < r) return h;
  return .2;
}

/**
 * Builds the valley. `quiet` leaves out the sheep, the farm life and the sunrise disc.
 * The cottage comes in parts (`cottageParts`: walls, roof, trim) so a scene can build it up.
 */
export function createValley(THREE, scene, kit, { quiet = false } = {}) {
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
  const walls = addGroup(THREE, cottage, 'Cottage walls'), roof = addGroup(THREE, cottage, 'Cottage roof'), trim = addGroup(THREE, cottage, 'Cottage trim');
  mesh(box, matte(0xc8bca4), 0, 1, 0, 3, 2, 2.6, walls);
  for (const side of [-1, 1]) mesh(box, matte(side < 0 ? 0x7a9a4a : 0x6a8a44), 0, 2.55, side * .72, 3.4, .28, 1.9, roof).rotation.x = side * .65;
  for (let i = 0; i < 8; i++) mesh(round, matte([0xf2d060, 0xe86a8a, 0xffffff][i % 3]), -1.3 + i * .37, 2.75 + (i % 2) * .15, .4 + (i % 3) * .2, .07, .07, .07, roof);
  const door = addGroup(THREE, cottage, 'Cottage door', -.5, 0, 1.31);
  mesh(new THREE.CylinderGeometry(.42, .42, .06, 12, 1, false, 0, Math.PI), matte(0x7a5a3e), .42, .9, 0, 1, 1, 1, door).rotation.set(Math.PI / 2, 0, Math.PI / 2);
  mesh(box, matte(0x7a5a3e), .42, .45, 0, .84, .9, .06, door);
  mesh(box, matte(0xffe2a0), .75, 1.2, 1.31, .55, .5, .05, trim);
  mesh(box, matte(0x8a8276), .9, 2.9, -.4, .4, 1, .4, roof);
  const smoke = [0, 1, 2].map(i => {
    const puff = mesh(round, matte(0xe8e4dc), 0, 0, 0, .2, .2, .2, scene);
    puff.name = 'Chimney smoke';
    return { puff, phase: i / 3 };
  });
  const chimneyTop = new THREE.Vector3(.9, 3.5, -.4).applyAxisAngle(new THREE.Vector3(0, 1, 0), c.yaw).add(new THREE.Vector3(c.x, 0, c.z));
  // A bench by the cottage.
  mesh(box, matte(0x7a5a3e), -1.6, .4, 1.9, 1.2, .1, .4, trim);
  for (const x of [-2.1, -1.1]) mesh(box, matte(0x6a4a34), x, .2, 1.9, .1, .4, .3, trim);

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
  const sheep = (quiet ? [] : V.sheep).map(([x, z, yaw], i) => {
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
  // Trees round the edge, and the rising sun.
  const trees = addGroup(THREE, scene, 'Valley trees');
  V.trees.forEach(([x, z, h], i) => (i % 3 === 1 ? addBirch(kit, trees, x, z, h) : addOak(kit, trees, x, z, h, i)));
  if (!quiet) {
    const sun = addGroup(THREE, scene, 'Rising sun', ...V.sun);
    mesh(new THREE.CircleGeometry(4, 18), new THREE.MeshBasicMaterial({ color: 0xffd47a, fog: false }), 0, 0, 0, 1, 1, 1, sun);
    sun.lookAt(0, 3, 0);
  }
  // A little garden in front of the cottage: a picket fence and rows of flowers, and
  // a lit window.
  const garden = addGroup(THREE, trim, 'Cottage garden', 0, 0, 2.3);
  for (let i = 0; i < 9; i++) mesh(box, matte(0xf1e8d8), -1.6 + i * .4, .3, .55, .08, .6, .05, garden);
  mesh(box, matte(0xf1e8d8), 0, .45, .55, 3.3, .06, .04, garden);
  for (let i = 0; i < 14; i++) {
    const x = -1.5 + (i % 7) * .5, z = i < 7 ? -.2 : .2;
    mesh(round, matte(0x5a8a44), x, .12, z, .14, .12, .14, garden);
    mesh(round, matte([0xf06a8a, 0xf2d060, 0xb88ad8, 0xffffff][i % 4]), x, .26, z, .07, .06, .07, garden);
  }
  mesh(box, new THREE.MeshBasicMaterial({ color: 0xffd88a }), .75, 1.2, 1.34, .45, .4, .02, trim);
  // Birds flying high over the meadow.
  const birds = addGroup(THREE, scene, 'Flying birds', 0, 9, -8);
  for (let i = 0; i < 4; i++) {
    const bird = addGroup(THREE, birds, 'Bird', i * 1.4 - 2, (i % 2) * .6, i * .5);
    for (const side of [-1, 1]) mesh(box, matte(0x4a4038), side * .14, 0, 0, .28, .03, .07, bird).rotation.z = side * .35;
  }
  const { well, bucket } = addValleyWell(THREE, scene, kit);
  const life = quiet ? null : addValleyLife(THREE, scene, kit, cottage);
  return { cottage, cottageParts: { walls, roof, trim }, door, smoke, chimneyTop, lake, ducks, sheep, flowers, blooms, birds, well, bucket, ...life };
}

// An old stone well beside the cottage, its bucket on a rope.
function addValleyWell(THREE, scene, kit) {
  const { mesh, matte, box, facet } = kit;
  const wood = matte(0x7a5a3e), [x, z] = VALLEY_PROPS[10];
  const well = addGroup(THREE, scene, 'Well', x, 0, z, .4);
  for (let k = 0; k < 10; k++) mesh(facet, matte(k % 2 ? 0xa8a090 : 0x948c80), Math.cos(k * .63) * .55, .25, Math.sin(k * .63) * .55, .3, .5, .24, well).rotation.y = -k * .63;
  mesh(new THREE.CircleGeometry(.45, 12), matte(0x3a5a7a), 0, .4, 0, 1, 1, 1, well).rotation.x = -Math.PI / 2;
  for (const side of [-1, 1]) mesh(box, wood, side * .6, .8, 0, .07, 1.1, .07, well);
  mesh(new THREE.ConeGeometry(.85, .45, 4), matte(0xa8523a), 0, 1.55, 0, 1, 1, .7, well).rotation.y = Math.PI / 4;
  mesh(new THREE.CylinderGeometry(.06, .06, 1.2, 8), wood, 0, 1.15, 0, 1, 1, 1, well).rotation.z = Math.PI / 2;
  const bucket = addGroup(THREE, well, 'Well bucket', 0, .85, 0);
  mesh(new THREE.CylinderGeometry(.1, .08, .16, 8), matte(0x8a6a48), 0, 0, 0, 1, 1, 1, bucket);
  mesh(box, matte(0xc8bfa8), 0, .2, 0, .02, .28, .02, bucket);
  return { well, bucket };
}

// The busier valley (user, 2026-12-19): hens and chicks by the cottage, a washing line
// with clothes in the breeze, beehives with bees, a vegetable patch with a scarecrow,
// a cat asleep on the bench, a fence and gate, a haystack and a hay cart, a
// goat, deer at the far edge, a rowboat at a little pier with lily pads, rabbits,
// flower clumps, songbirds and butterflies, morning mist and a windmill on a far hill.
function addValleyLife(THREE, scene, kit, cottage) {
  const { mesh, matte, box, round, facet } = kit;
  const life = addGroup(THREE, scene, 'Valley life');
  const P = VALLEY_PROPS;
  const wood = matte(0x7a5a3e), pale = matte(0xe8dcc0);
  // Hens and chicks pecking by the cottage.
  addHen(THREE, kit, life, -5.9, .3, 1.2, { pecking: true });
  addHen(THREE, kit, life, -6.5, -.5, 2.6, { color: 0xb8642e });
  addHen(THREE, kit, life, -5.3, 1.2, -.4, { pecking: true, color: 0xd8a050 });
  for (const [x, z, yaw] of [[-5.6, .8, 1], [-5.9, .95, 2], [-6.15, .6, .3]]) addChick(THREE, kit, life, x, z, yaw);
  // A washing line with clothes flapping in the morning breeze.
  const [a, b] = [P[0], P[1]];
  for (const [x, z] of [a, b]) mesh(box, wood, x, .95, z, .08, 1.9, .08, life);
  const line = addGroup(THREE, scene, 'Washing line', a[0], 1.8, a[1], Math.atan2(b[0] - a[0], b[1] - a[1]));
  const lineLength = Math.hypot(b[0] - a[0], b[1] - a[1]);
  mesh(box, pale, 0, 0, lineLength / 2, .015, .015, lineLength, line);
  const clothes = [[0xe86a8a, .5, .55], [0x6a9ae8, .4, .4], [0xf2d060, .55, .5], [0xffffff, .6, .35], [0x8ac06a, .35, .45]].map(([color, w, h], i) => {
    const cloth = addGroup(THREE, line, 'Flapping cloth', 0, 0, .45 + i * .62);
    mesh(box, matte(color), 0, -h / 2, 0, .02, h, w, cloth);
    return cloth;
  });
  // Beehives (straw skeps) on a bench, with bees circling.
  mesh(box, wood, (P[2][0] + P[3][0]) / 2, .25, (P[2][1] + P[3][1]) / 2, .5, .06, 1.7, life).rotation.y = .73;
  for (const [x, z] of [P[2], P[3]]) {
    for (let k = 0; k < 3; k++) mesh(new THREE.CylinderGeometry(.24 - k * .07, .28 - k * .07, .16, 10), matte(k % 2 ? 0xd8b060 : 0xc8a050), x, .36 + k * .14, z, 1, 1, 1, life);
    mesh(box, matte(0x3a2a20), x + .2, .34, z - .18, .1, .06, .02, life).rotation.y = .73;
  }
  const bees = addGroup(THREE, scene, 'Bees', (P[2][0] + P[3][0]) / 2, .9, (P[2][1] + P[3][1]) / 2);
  for (let i = 0; i < 5; i++) {
    const bee = addGroup(THREE, bees, 'Bee', Math.cos(i * 1.26) * (.5 + i * .08), (i % 3) * .15, Math.sin(i * 1.26) * (.5 + i * .08), i * 1.26);
    mesh(round, matte(0xf2c040), 0, 0, 0, .04, .035, .05, bee);
    mesh(box, matte(0xffffff), 0, .03, 0, .08, .005, .03, bee);
  }
  // A vegetable patch with cabbages, carrots and pumpkins, and a scarecrow.
  const patch = addGroup(THREE, scene, 'Vegetable patch', -4.6, 0, 5.9, .3);
  mesh(box, matte(0x8a6a4a), 0, .01, 0, 2.2, .04, 1.4, patch);
  for (let i = 0; i < 12; i++) {
    const x = -.85 + (i % 4) * .56, z = -.45 + Math.floor(i / 4) * .45;
    if (i % 4 === 3) mesh(round, matte(0xe8842a), x, .12, z, .15, .11, .15, patch);
    else if (i % 2) mesh(round, matte(0x7aa85a), x, .1, z, .12, .1, .12, patch);
    else for (let k = 0; k < 3; k++) mesh(box, matte(0x5a9a44), x + (k - 1) * .05, .1, z, .02, .2, .02, patch).rotation.z = (k - 1) * .4;
  }
  const crow = addGroup(THREE, scene, 'Scarecrow', P[4][0], 0, P[4][1], 2.6);
  mesh(box, wood, 0, .85, 0, .07, 1.7, .07, crow);
  mesh(box, wood, 0, 1.3, 0, 1.1, .06, .06, crow);
  mesh(box, matte(0x5a7ac0), 0, 1.15, 0, .4, .5, .2, crow);
  for (const side of [-1, 1]) mesh(box, matte(0xe0c070), side * .58, 1.3, 0, .1, .08, .08, crow);
  mesh(round, matte(0xe8d8a8), 0, 1.6, 0, .13, .14, .13, crow);
  mesh(new THREE.ConeGeometry(.24, .26, 8), matte(0xc8a050), 0, 1.8, 0, 1, 1, 1, crow);
  mesh(new THREE.CylinderGeometry(.3, .3, .02, 10), matte(0xc8a050), 0, 1.69, 0, 1, 1, 1, crow);
  addSongbird(THREE, kit, crow, .5, 1.34, 0, 1.6, { color: 0x3a3a44, breast: 0x5a5a64 });
  // A cat asleep on the bench by the cottage door, and a basket of apples.
  addCat(THREE, kit, cottage, -1.95, .45, 1.9, .3);
  mesh(new THREE.CylinderGeometry(.18, .14, .2, 10), matte(0xa8844a), -1.25, .55, 1.9, 1, 1, 1, cottage);
  for (let k = 0; k < 4; k++) mesh(round, matte(k % 2 ? 0xd8423a : 0xe86a3a), -1.25 + Math.cos(k * 1.6) * .07, .67, 1.9 + Math.sin(k * 1.6) * .07, .06, .06, .06, cottage);
  // A fence along the meadow with a gate.
  for (let k = 0; k < 18; k++) {
    const x = -8.2 + k * .8;
    if (Math.abs(x - P[11][0]) < .6) continue;
    mesh(box, wood, x, .4, 8.6 + Math.sin(k) * .1, .07, .8, .07, life);
    if (k < 17 && Math.abs(x + .4 - P[11][0]) > .6) mesh(box, wood, x + .4, .55, 8.6, .8, .06, .04, life);
  }
  const gate = addGroup(THREE, scene, 'Field gate', P[11][0] - .5, 0, P[11][1] + .2, -.5);
  for (const y of [.3, .6]) mesh(box, matte(0x8a6a48), .5, y, 0, 1, .07, .04, gate);
  for (const x of [0, 1]) mesh(box, matte(0x8a6a48), x, .4, 0, .06, .7, .05, gate);
  // A haystack, a hay cart and a goat.
  for (let k = 0; k < 4; k++) mesh(round, matte(k % 2 ? 0xe0c070 : 0xd4b060), P[5][0] + (k - 1.5) * .1, .45 + k * .4, P[5][1], 1.1 - k * .22, .55, 1.1 - k * .22, life);
  const cart = addGroup(THREE, scene, 'Hay cart', P[6][0], 0, P[6][1], .9);
  mesh(box, wood, 0, .55, 0, .9, .1, 1.4, cart);
  for (const side of [-1, 1]) {
    mesh(box, wood, side * .45, .75, 0, .05, .3, 1.4, cart);
    mesh(new THREE.CylinderGeometry(.32, .32, .06, 12), matte(0x6a4a34), side * .5, .32, -.2, 1, 1, 1, cart).rotation.z = Math.PI / 2;
    mesh(box, wood, side * .14, .45, 1.1, .05, .05, .9, cart);
  }
  for (let k = 0; k < 4; k++) mesh(round, matte(k % 2 ? 0xe0c070 : 0xd4b060), (k % 2 - .5) * .3, .85, (k - 1.5) * .3, .32, .2, .3, cart);
  addGoat(THREE, kit, life, P[9][0], P[9][1], -2.1, { grazing: true });
  // A doe and her fawn at the far edge, and rabbits in the grass.
  addDeer(THREE, kit, life, P[7][0], P[7][1], 1.2);
  addDeer(THREE, kit, life, P[8][0], P[8][1], 1.6, { scale: .65 });
  addRabbit(THREE, kit, life, 3.4, 5.8, -2.4);
  addRabbit(THREE, kit, life, -.6, 7.4, .4, { color: 0xe8e0d4 });
  addRabbit(THREE, kit, life, 9.6, -5.2, -1);
  // A rowboat tied at a little pier on the far side of the lake, and lily pads.
  const pier = addGroup(THREE, scene, 'Lake pier', P[12][0], 0, P[12][1], -.2);
  mesh(box, matte(0x8a6a48), 0, .22, .6, .7, .06, 1.6, pier);
  for (const [x, z] of [[-.3, 0], [.3, 0], [-.3, 1.2], [.3, 1.2]]) mesh(box, wood, x, .1, z, .07, .4, .07, pier);
  const boat = addGroup(THREE, scene, 'Rowboat', P[12][0] + 1, .04, P[12][1] + 1.1, -.4);
  mesh(box, matte(0xa8523a), 0, .1, 0, .6, .2, 1.3, boat);
  mesh(box, matte(0xe8dcc0), 0, .16, 0, .5, .06, 1.2, boat);
  mesh(box, wood, 0, .2, 0, .58, .04, .14, boat);
  mesh(box, wood, .2, .22, .3, .05, .03, .9, boat).rotation.y = .3;
  for (const [x, z] of [[3.2, -4.8], [6.3, -4.9], [5.4, -3.2], [3.9, -3.4]]) {
    for (let k = 0; k < 2; k++) mesh(new THREE.CylinderGeometry(.2, .2, .02, 9), matte(k ? 0x5f9a52 : 0x4f8a4a), x + k * .3, .04, z + k * .15, 1, 1, 1, life);
    mesh(round, matte(0xf8e0ec), x + .3, .08, z + .15, .06, .04, .06, life);
  }
  // Flower clumps, stones and grass tufts round the meadow, off the paths.
  const clumps = [[0xf2d060, 0xffffff], [0xe86a8a, 0xf8c0d8], [0x9a7ae0, 0xffffff], [0xf29a4a, 0xf2d060]];
  for (let i = 0; i < 30; i++) {
    const ang = i * 2.39996, r = 5.2 + (i % 8) * .85;
    const x = Math.sin(ang) * r, z = Math.cos(ang) * r;
    if (valleyGround(x, z) > .21 || (x > -4.5 && x < 8 && z > -4 && z < 2.6) || Math.hypot(x - V.lake.x, (z - V.lake.z) * 1.5) < 4) continue;
    if (i % 4 === 3) addRock(kit, life, x, z, .32, ang, { moss: 0x8aa052 });
    else addFlowerClump(kit, life, x, z, clumps[i % 4], { count: 6, spread: .3, h: .26, stem: 0x5a8a44 });
  }
  // Butterflies and songbirds.
  const flutter = addGroup(THREE, scene, 'Butterflies', 2.8, 0, 5.6);
  [[0xf2a03a, .9, .4], [0x6a9ae8, -.7, .7], [0xf2e07a, .2, -.9]].forEach(([color, x, z], i) => addButterfly(THREE, kit, flutter, x, .7 + i * .15, z, i * 2, color));
  addSongbird(THREE, kit, life, P[0][0], 1.92, P[0][1], 1.2, { color: 0xc8524a, breast: 0xf0d0a0 });
  addSongbird(THREE, kit, life, P[11][0] + .6, .65, P[11][1], 3, { color: 0x5a8ac8 });
  // Morning mist lying low over the lake and the far meadow, drifting slowly.
  const mist = addGroup(THREE, scene, 'Morning mist');
  const mistMat = new THREE.MeshBasicMaterial({ color: 0xfff2e0, transparent: true, opacity: .35, depthWrite: false });
  for (const [x, z, w] of [[0, -10.6, 3.2], [9.6, -8.6, 4], [-9.6, -10, 4.4], [13, -4, 3.6], [-14, 0, 4]]) mesh(round, mistMat, x, .25, z, w, .16, w * .45, mist);
  // A windmill on a far hill, its sails turning slowly.
  const mill = addGroup(THREE, scene, 'Windmill', -24, 6.2, -21, .7);
  mesh(new THREE.CylinderGeometry(.9, 1.4, 4.4, 8), matte(0xe8dcc8), 0, 2.2, 0, 1, 1, 1, mill);
  mesh(new THREE.ConeGeometry(1.15, 1.4, 8), matte(0xa8523a), 0, 5.1, 0, 1, 1, 1, mill);
  const sails = addGroup(THREE, mill, 'Windmill sails', 0, 4.3, 1.1);
  for (let k = 0; k < 4; k++) mesh(box, matte(0xf4ecdc), 0, 1.4, 0, .5, 2.8, .05, addGroup(THREE, sails, 'Sail arm', 0, 0, 0)).parent.rotation.z = k * Math.PI / 2;
  return { clothes, bees, flutter, mist, sails };
}
