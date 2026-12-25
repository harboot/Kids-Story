import { addGroup } from '../../core/geometry.js';
import { HANGING, NEST, createHiveTree, createNest } from './hivetree.js';
import { TAU, chance, createInstances, lambert } from './props.js';
import { addSky } from './sky.js';
import { addBushes, addFerns, addForest, addMountains } from './woods.js';

// The breakfast table (scene 10), seen by a bee: as wide as a village square, in a garden
// with the old hive tree, woods and mountains. The top of the table is height 0; everything
// tall stays outside CLEAR.
export const CLEAR = 9;
export const TABLE = 11.2;
export const CUP = Object.freeze({ height: 1.3, radius: 1.25 });
export const SUGAR = Object.freeze([-2.2, .9, .8, 1.15]);
const LOW = -10, TREE = Object.freeze({ side: 3.12, far: 40, size: 1.35 });
export const tableGround = (x, z) => (Math.hypot(x, z) < CLEAR ? 1.65 : 6);

/** The garden and the table; returns the hives (`hives.object`, `hives.swing(k, time)`). */
export function createGarden(THREE, scene, kit) {
  const { mesh, round, box, matte } = kit, sky = addSky(THREE, scene, { top: 0x4faaf0, mid: 0xa8dcfa, horizon: 0xfff2d4, sun: { size: 7, color: 0xfff4c0, direction: [40, 46, -50] } });
  const land = addGroup(THREE, scene, 'Garden', 0, LOW, 0), [tx, tz] = [Math.sin(TREE.side) * TREE.far, Math.cos(TREE.side) * TREE.far], flat = () => 0, freeAt = (x, z, gap = 0) => Math.hypot(x, z) > 17 + gap && Math.hypot(x - tx, z - tz + 10) > 13 + gap; mesh(new THREE.CircleGeometry(95, 40).rotateX(-Math.PI / 2), matte(0x5a9a40), 0, 0, 0, 1, 1, 1, land);
  addForest(THREE, land, kit, { groundAt: flat, freeAt: (x, z, gap) => freeAt(x, z, gap) && Math.abs(Math.atan2(x, z) - Math.PI) > .1 }); addMountains(THREE, land, kit); addBushes(THREE, land, { groundAt: flat, freeAt, clear: 12 }); addFerns(THREE, land, { groundAt: flat, freeAt, clear: 12 });
  const blooms = []; for (let i = 0; i < 400 && blooms.length < 150; i++) { const r = 18 + 26 * Math.sqrt(chance(i + 11)), a = i * 2.39996, x = Math.sin(a) * r, z = Math.cos(a) * r; if (freeAt(x, z, -.5)) blooms.push([x, z, 1.6 + 2.4 * chance(i + 70), i]); } const stems = createInstances(THREE, land, 'Garden stems', new THREE.CylinderGeometry(.07, .1, 1, 5).translate(0, .5, 0), matte(0x4a9440), blooms.length), petals = createInstances(THREE, land, 'Garden petals', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffffff), blooms.length * 6); blooms.forEach(([x, z, h, n], i) => { stems.put(i, [x, 0, z], [1, h, 1]); for (let k = 0; k < 6; k++) { const a = k / 5 * TAU; petals.put(i * 6 + k, k < 5 ? [x + Math.sin(a) * .45, h, z + Math.cos(a) * .45] : [x, h + .12, z], k < 5 ? [.36, .16, .36] : .24); petals.color(i * 6 + k, k < 5 ? [0xff7ab0, 0xffffff, 0xb48af4, 0xff9a5a, 0xffe05a][n % 5] : 0xffc62a); } });
  // The old tree with its hives stands between the two people.
  const grove = addGroup(THREE, land, 'Hive grove', tx, 0, tz); grove.scale.setScalar(TREE.size); createHiveTree(THREE, grove, kit, flat); const homes = addGroup(THREE, grove, 'Hanging hives'), nests = [createNest(THREE, homes, kit, { at: [0, NEST.top, 0], ledge: true }), ...HANGING.map(([x, y, z, size, yaw]) => createNest(THREE, homes, kit, { at: [x, y, z], yaw, size }))];

  // The table: a chequered cloth with a scalloped edge.
  mesh(new THREE.CylinderGeometry(TABLE, TABLE, .5, 44), matte(0xfffaf0), 0, -.27, 0, 1, 1, 1, scene).name = 'Table cloth'; const checks = []; for (let i = -10; i <= 10; i++) for (let k = -10; k <= 10; k++) { const x = i * 1.1, z = k * 1.1; if ((i + k) % 2 === 0 && Math.hypot(x, z) < TABLE - .8) checks.push([x, z, i % 2 === 0]); } const cloth = createInstances(THREE, scene, 'Cloth checks', new THREE.PlaneGeometry(1.1, 1.1).rotateX(-Math.PI / 2), lambert(THREE, 0xffffff), checks.length); checks.forEach(([x, z, deep], i) => { cloth.put(i, [x, .01, z]); cloth.color(i, deep ? 0x8cc4ec : 0xc4e2f8); });
  const edge = createInstances(THREE, scene, 'Cloth edge', new THREE.SphereGeometry(1, 10, 8), lambert(THREE, 0xffffff), 40); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; edge.put(i, [Math.sin(a) * TABLE, -.7, Math.cos(a) * TABLE], [.92, .95, .16], [0, a, 0]); edge.color(i, i % 2 ? 0xfffaf0 : 0x8cc4ec); } mesh(new THREE.CylinderGeometry(1.2, 2.6, 9.6, 12), matte(0x9a6840), 0, -5.2, 0, 1, 1, 1, scene).name = 'Table leg';
  // Bibi stands on a small cup that was turned over, and Titi on a lump of sugar.
  const china = matte(0xfff6f8), rose = matte(0xff8ab8), C = CUP; mesh(new THREE.CylinderGeometry(C.radius + .75, C.radius + .55, .14, 24), china, 0, .08, 0, 1, 1, 1, scene); mesh(new THREE.TorusGeometry(C.radius + .7, .06, 5, 28).rotateX(Math.PI / 2), rose, 0, .16, 0, 1, 1, 1, scene); mesh(new THREE.CylinderGeometry(C.radius * .94, C.radius + .16, C.height - .16, 22), china, 0, C.height / 2 + .04, 0, 1, 1, 1, scene); mesh(new THREE.CylinderGeometry(C.radius, C.radius * .94, .1, 22), rose, 0, C.height - .05, 0, 1, 1, 1, scene); mesh(new THREE.TorusGeometry(.34, .1, 6, 14), china, 1.42, .72, 0, 1, 1, 1, scene); for (let i = 0; i < 6; i++) { const a = (i + .5) / 6 * TAU; for (let n = 0; n < 5; n++) mesh(round, rose, Math.sin(a) * 1.28 + Math.cos(a) * Math.sin(n / 5 * TAU) * .13, .66 + Math.cos(n / 5 * TAU) * .13, Math.cos(a) * 1.28 - Math.sin(a) * Math.sin(n / 5 * TAU) * .13, .08, .08, .08, scene); mesh(round, matte(0xffd23c), Math.sin(a) * 1.32, .66, Math.cos(a) * 1.32, .07, .07, .07, scene); }
  const [sx, sh, sz, wide] = SUGAR; mesh(box, matte(0xffffff), sx, sh / 2, sz, wide, sh, wide, scene).rotation.y = .3; mesh(box, matte(0xf4f0ff), sx - .5, .3, sz + 1.05, .6, .6, .6, scene).rotation.y = .9;
  for (let i = 0; i < 22; i++) { const a = i * 2.39996, r = 3 + 5.4 * chance(i + 5); mesh(round, matte([0xffb8d0, 0xffffff, 0xe0a860, 0xffe07a][i % 4]), Math.sin(a) * r, .05, Math.cos(a) * r, .17, .04, .12, scene).rotation.y = i; } // petals and crumbs
  return { hives: homes, update(dt) { sky.update(dt); }, reset() { sky.reset(); }, swing(k, time) { nests.forEach(({ object, body }, i) => { object.rotation.z = (.02 + .1 * k) * Math.sin(time * 1.6 + i); body.scale.setScalar(1 + .012 * Math.sin(time * 2 + i) + .05 * k); }); } };
}
