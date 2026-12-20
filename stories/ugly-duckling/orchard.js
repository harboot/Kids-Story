import { addGroup } from '../../core/geometry.js';
import { addAppleTree, addFence, addFlowers, addHills, addReeds, addShrub, addStone, addWillow } from './flora.js';

// Scene 7's set: a fresh spring morning on the farm. The farmer's little barn stands on
// the meadow with its doors open to the east; blossoming apple trees grow between it and
// a grassy knoll to the north, and beyond the knoll, lower down, lies the park lake
// where three swans swim. A brook runs from the orchard to the lake.
export const ORCHARD = Object.freeze({
  barn: { x: -7, z: 3.6, yaw: Math.PI / 2 },
  knoll: { x: 3, z: -8.4, r: 3.2, top: 1.25 },
  lake: { x: 3.4, z: -21, rx: 10, rz: 5.6 },
  // Apple trees round the flight's path, clear of the cameras (the shaking tree is the scene's own).
  trees: [[-3.6, -1.6, 4.2], [-5.2, 7.6, 4], [-1.6, 11.6, 4.4], [8.4, 5.8, 4.2], [-6.8, -3.6, 4.4], [7.6, -2.4, 4], [-9.6, -1, 4.2], [-6.6, -9, 4]],
  shaker: { x: -.5, z: -.5, h: 4.2 },
  lamb: { x: -4.6, z: 6.4 },
  rabbit: { x: 5.6, z: -6.2 },
  nest: { x: 6.2, z: -8.6 },
  flowers: { x: 1.4, z: -7.4 },
  swans: [[1.4, -18.4], [3.8, -17.6], [6.2, -18.6]],
  // Round the knoll: flowering bushes, a beehive on a stand, a haystack and a little cart.
  bushes: [[6.4, -12.6, .8, 0xf6c6dc], [-.4, -12.8, .7, 0xffffff], [7.6, -6.4, .7, 0xf6d24a], [-2.6, -10.8, .65, 0xd0a0e8]],
  hive: { x: 8, z: -9.6 },
  hay: [[-4.8, -.6], [-3.6, 7.4]],
});
const O = ORCHARD;
export const knollHeight = (x, z) => {
  const r = Math.hypot(x - O.knoll.x, z - O.knoll.z) / O.knoll.r;
  return r < 1 ? O.knoll.top * (1 - r * r) : 0;
};

/** The height the camera must clear at (x, z). */
export function orchardGround(x, z) {
  for (const [tx, tz, h] of [...O.trees, [O.shaker.x, O.shaker.z, O.shaker.h]]) if (Math.hypot(x - tx, z - tz) < 2.3) return h + .2;
  const B = O.barn;
  if (Math.abs(x - B.x) < 3.4 && Math.abs(z - B.z) < 3.8) return 5;
  if (Math.hypot(x - O.knoll.x, z - O.knoll.z) < O.knoll.r + .3) return O.knoll.top + .1;
  if (Math.hypot(x - O.nest.x, z - O.nest.z) < .8) return 1.6;
  for (const [bx, bz, s] of O.bushes) if (Math.hypot(x - bx, z - bz) < s + .6) return 1.4 * s + .2;
  if (Math.hypot(x - O.hive.x, z - O.hive.z) < .8) return 1.3;
  for (const [hx, hz] of O.hay) if (Math.hypot(x - hx, z - hz) < 1.4) return 1.6;
  return 0;
}

export function createOrchard(THREE, scene, kit) {
  const { mesh, matte, box, round, facet } = kit;
  const land = addGroup(THREE, scene, 'Spring meadow');
  mesh(box, matte(0x8cc45c), 0, -.19, 0, 120, .35, 120, land);
  for (let i = 0; i < 22; i++) {
    const a = i * 2.3, r = 3 + (i % 7) * 2.2;
    mesh(round, matte(i % 2 ? 0x9fd068 : 0x7ab452), Math.sin(a) * r, .004, Math.cos(a) * r, 1.4, .02, .9, land);
  }
  // The grassy knoll overlooking the lake, with wild flowers and a stone.
  const K = O.knoll;
  mesh(round, matte(0x92c85e), K.x, 0, K.z, K.r, K.top, K.r, land);
  addStone(kit, land, K.x + 1.6, K.z + .9, .45, { y: .6, moss: 0x7ab452 });
  // The park lake below, with willows on its banks and a few reeds.
  const P = O.lake, disc = new THREE.CylinderGeometry(1, 1, .02, 28);
  mesh(disc, matte(0x7a8a54), P.x, .004, P.z, P.rx + .6, 1, P.rz + .6, land);
  const lake = mesh(disc, new THREE.MeshLambertMaterial({ color: 0x8ac4e0, emissive: 0x10304a }), P.x, .014, P.z, P.rx, 1, P.rz, land);
  lake.name = 'Park lake';
  const glint = new THREE.MeshBasicMaterial({ color: 0xeaf8ff });
  for (let i = 0; i < 10; i++) mesh(box, glint, P.x - 6 + i * 1.3, .03, P.z + (i % 3) * 1.2 - 1, .7, .01, .05, land);
  for (const [x, z, h, lean] of [[-8.6, -20, 6, .2], [14, -19, 6.4, -.2], [-2, -28, 6, .1], [9, -28.4, 6.2, -.1]])
    addWillow(THREE, kit, land, x, z, h, { season: 'spring', lean });
  for (const [x, z] of [[-6, -17.6], [12.6, -22], [8.4, -16.4]]) addReeds(THREE, kit, land, x, z, 1.5, { count: 7, cattails: 2 });
  // A brook from the orchard down to the lake.
  const brook = new THREE.MeshLambertMaterial({ color: 0x8ac4e0, emissive: 0x10304a });
  [[10, 2], [10.6, -2.6], [10.2, -7.4], [9.2, -12], [7.8, -15.6]].forEach(([x, z], i, all) => {
    if (!i) return;
    const [px, pz] = all[i - 1];
    mesh(box, brook, (x + px) / 2, .012, (z + pz) / 2, .7, .02, Math.hypot(x - px, z - pz) + .4, land).rotation.y = Math.atan2(x - px, z - pz);
  });
  // The farmer's little barn, doors open to the morning sun, hay inside.
  const B = O.barn;
  const barn = addGroup(THREE, scene, 'Barn', B.x, 0, B.z, B.yaw);
  const plank = matte(0xa8483a), trim = matte(0xf4ead6);
  mesh(box, plank, -2, 1.4, 0, .16, 2.8, 4.6, barn);
  mesh(box, plank, 2, 1.4, 0, .16, 2.8, 4.6, barn);
  mesh(box, plank, 0, 1.4, -2.3, 4.1, 2.8, .16, barn);
  for (const side of [-1, 1]) mesh(box, plank, side * 1.35, 1.4, 2.3, 1.4, 2.8, .16, barn);
  mesh(box, plank, 0, 2.55, 2.3, 1.3, .5, .16, barn);
  for (const side of [-1, 1]) {
    const roof = mesh(box, matte(0x6a4a3e), side * 1.15, 3.35, 0, 2.6, .14, 5, barn);
    roof.rotation.z = side * -.62;
  }
  const gableShape = new THREE.Shape([new THREE.Vector2(-2.08, 0), new THREE.Vector2(2.08, 0), new THREE.Vector2(0, 1.45)]);
  const gable = new THREE.ShapeGeometry(gableShape);
  for (const side of [-1, 1]) mesh(gable, plank, 0, 2.8, side * 2.32, 1, 1, 1, barn).rotation.y = side < 0 ? Math.PI : 0;
  for (const side of [-1, 1]) {
    const door = mesh(box, matte(0xb85a48), side * 1.95, 1.1, 2.3 + .2, 1.1, 2.2, .06, barn);
    door.rotation.y = side * -.2;
    mesh(box, trim, side * 1.95, 1.1, 2.3 + .24, 1, .08, .02, barn).rotation.set(0, side * -.2, side * .9);
  }
  mesh(box, matte(0x7a5a40), 0, .02, 0, 3.8, .04, 4.4, barn);
  for (const [x, z, s] of [[-1.2, -1.4, .8], [-.4, -1.7, .7], [1.1, -1.2, .75]]) mesh(round, matte(0xe8c868), x, s * .45, z, s, s * .55, s * .7, barn);
  // Apple trees, a fence, flowers, low hills.
  for (const [x, z, h] of O.trees) addAppleTree(THREE, kit, land, x, z, h, { yaw: x });
  addFence(kit, land, -9.6, 9.2, -2.4, 10.4);
  addFence(kit, land, 9.2, 6.6, 11.6, 1.6);
  for (const [x, z] of [[-1.6, 3.8], [2.8, 3], [-4.6, .4], [4.8, -1], [.2, -3.6], [-8, 6.6], [4.4, 6.6], [-.6, -9.2], [6, -10.4]])
    addFlowers(kit, land, x, z, [0xf6d24a, 0xffffff, 0xd0a0e8, 0xf08aa8], { count: 6, h: .35 });
  // Flowering bushes, a beehive with bees' door, haystacks and wild flowers round the knoll.
  for (const [x, z, s, bloom] of O.bushes) addShrub(kit, land, x, z, s, 0x5a9a48, [bloom, 0xffffff]);
  const hive = addGroup(THREE, land, 'Beehive', O.hive.x, 0, O.hive.z, -.6);
  mesh(box, matte(0x8a6a4a), 0, .25, 0, .6, .5, .6, hive);
  for (let i = 0; i < 3; i++) mesh(box, matte(i % 2 ? 0xe8c060 : 0xf0d078), 0, .62 + i * .26, 0, .74 - i * .08, .24, .74 - i * .08, hive);
  mesh(new THREE.ConeGeometry(.5, .3, 4), matte(0x8a5a3a), 0, 1.4, 0, 1, 1, 1, hive).rotation.y = Math.PI / 4;
  mesh(box, matte(0x3a2a20), 0, .58, .35, .2, .06, .02, hive);
  for (const [x, z] of O.hay) {
    mesh(round, matte(0xe8c868), x, .55, z, 1.1, .8, 1, land);
    mesh(new THREE.ConeGeometry(.9, .8, 7), matte(0xd8b858), x, 1.45, z, 1, 1, 1, land);
  }
  for (const [x, z] of [[1.2, -11.2], [5.4, -9.6], [-1.6, -7.2], [4.2, -12.4], [7.4, -8.2], [.6, -6]])
    addFlowers(kit, land, x, z, [0xf08aa8, 0xffffff, 0xf6d24a], { count: 5, h: .3 });
  addHills(kit, land, [[-34, -26, 18, 6, 12, 0x7ab452], [10, -44, 26, 7, 12, 0x86bc5c], [36, -12, 16, 5, 12, 0x7cb456],
    [32, 22, 16, 5, 12, 0x82ba5a], [0, 38, 24, 6, 12, 0x7ab452], [-34, 18, 16, 5, 12, 0x86bc5c]]);
  return { barn, lake };
}
