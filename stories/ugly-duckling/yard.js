import { addGroup } from '../../core/geometry.js';
import { addAlder, addFence, addFlowers, addHills, addReeds, addShrub, addStone } from './flora.js';

// Scene 2's set: the farmyard at hot midday. A worn dirt yard in the middle, a red
// barn to the north, a duck pond to the east, the well, the hen house, hay bales, a
// water trough and the pig pen round the edge, all inside a rail fence whose gate
// (south-west) lets the duck family in.
export const YARD = Object.freeze({
  pond: { x: 4.8, z: -2.9, rx: 2.5, rz: 1.9 },
  barn: { x: -2.5, z: -10, w: 8, d: 5.5, h: 7.5 },
  well: { x: -6.2, z: -4.4 },
  coop: { x: -8.2, z: .8 },
  trough: { x: 1.4, z: -5.8 },
  pen: { x: 8, z: -7.2 },
  bales: [[-5.8, 7.6], [6, 4], [7, 2.6]],
  sunflowers: { x: 2.8, z: -8.4 },
  bucket: { x: 2.4, z: 3.4 },
  gate: [-7.4, 5.4],
  fence: 11.5,
  trees: [[-13, -9, 6.4], [13.4, -3, 6], [-14, 6, 5.8], [10, 11.6, 6.2], [-4, 14.2, 5.6], [15.6, 6.4, 6.6], [4, -15, 6.2], [-11, -15.4, 6]],
});
const Y = YARD;
const inPond = (x, z, grow = 0) => ((x - Y.pond.x) / (Y.pond.rx + grow)) ** 2 + ((z - Y.pond.z) / (Y.pond.rz + grow)) ** 2 < 1;

/** The height the camera must clear at (x, z). */
export function yardGround(x, z) {
  const B = Y.barn;
  if (Math.abs(x - B.x) < B.w / 2 + 1 && Math.abs(z - B.z) < B.d / 2 + 1) return B.h;
  if (inPond(x, z)) return .01;
  if (inPond(x, z, .7)) return 1.4; // reeds round the pond
  if (Math.hypot(x - Y.well.x, z - Y.well.z) < 1.5) return 2.6;
  if (Math.hypot(x - Y.coop.x, z - Y.coop.z) < 2.2) return 3;
  if (Math.hypot(x - Y.trough.x, z - Y.trough.z) < 1.4) return 1;
  if (Math.hypot(x - Y.pen.x, z - Y.pen.z) < 2.6) return 1.2;
  if (Math.hypot(x - Y.sunflowers.x, z - Y.sunflowers.z) < 1.6) return 2.4;
  for (const [bx, bz] of Y.bales) if (Math.hypot(x - bx, z - bz) < 1.3) return 1.2;
  for (const [tx, tz, h] of Y.trees) if (Math.hypot(x - tx, z - tz) < 1.8) return h;
  if (Math.abs(Math.hypot(x, z) - Y.fence) < .4) return 1.1;
  return 0;
}

export function createFarmyard(THREE, scene, kit) {
  const { mesh, matte, box, round, facet } = kit;
  const land = addGroup(THREE, scene, 'Farmyard');
  mesh(box, matte(0x8fb058), 0, -.19, 0, 100, .35, 100, land);
  // The trodden dirt yard, with darker patches, scattered grain and a few feathers.
  mesh(new THREE.CylinderGeometry(8.6, 8.6, .02, 24), matte(0xc8ac7a), 0, .001, 0, 1, 1, 1, land);
  for (let i = 0; i < 12; i++) {
    const a = i * 2.2, r = 1.5 + (i % 5) * 1.3;
    mesh(round, matte(i % 2 ? 0xb89c6a : 0xd4bc8c), Math.sin(a) * r, .006, Math.cos(a) * r, .8, .02, .55, land);
  }
  for (let i = 0; i < 30; i++) mesh(kit.box, matte(0xf0d890), Math.sin(i * 1.9) * (1 + (i % 7)), .02, Math.cos(i * 1.9) * (1 + (i % 7)) - 1, .05, .02, .05, land);
  // The gate path, bright with sun.
  for (let i = 0; i < 6; i++) mesh(round, matte(0xd8c49a), Y.gate[0] + i * .9, .008, Y.gate[1] - i * .7, .7, .02, .5, land);

  // The red barn with white trim, big doors and a hay loft.
  const B = Y.barn;
  const barn = addGroup(THREE, scene, 'Red barn', B.x, 0, B.z);
  mesh(box, matte(0xb8423a), 0, B.h * .35, 0, B.w, B.h * .7, B.d, barn);
  const roof = matte(0x5a4a44);
  for (const side of [-1, 1]) mesh(box, roof, side * B.w * .27, B.h * .82, 0, B.w * .62, .25, B.d + .5, barn).rotation.z = side * -.62;
  mesh(box, matte(0xb8423a), 0, B.h * .78, B.d / 2 - .02, B.w * .6, B.h * .2, .05, barn);
  const trim = matte(0xf4efe6);
  for (const x of [-B.w / 2, B.w / 2]) mesh(box, trim, x, B.h * .35, B.d / 2 + .02, .2, B.h * .7, .06, barn);
  // Big doors in a white frame with a white cross on each leaf (the cross sits in front of the door).
  mesh(box, trim, 0, 1.65, B.d / 2 + .03, 3.1, 3.4, .04, barn);
  mesh(box, matte(0x8a2f2a), 0, 1.6, B.d / 2 + .05, 2.8, 3.2, .04, barn);
  mesh(box, trim, 0, 1.6, B.d / 2 + .08, .1, 3.2, .03, barn);
  for (const leaf of [-.7, .7]) for (const r of [-1, 1]) mesh(box, trim, leaf, 1.6, B.d / 2 + .09, 3.2, .12, .03, barn).rotation.z = r * 1.16;
  // Plank lines and two small windows with white frames and flower boxes on the front.
  for (let i = 1; i < 6; i++) mesh(box, matte(0xa63a33), 0, i * B.h * .7 / 6, B.d / 2 + .015, B.w - .3, .04, .02, barn);
  for (const x of [-2.75, 2.75]) {
    mesh(box, trim, x, 3, B.d / 2 + .04, 1.1, 1, .04, barn);
    mesh(box, matte(0x3a2a24), x, 3, B.d / 2 + .06, .85, .75, .03, barn);
    mesh(box, trim, x, 3, B.d / 2 + .08, .06, .75, .02, barn);
    mesh(box, matte(0x7a5a3e), x, 2.42, B.d / 2 + .2, 1.1, .22, .3, barn);
    for (let k = 0; k < 4; k++) mesh(round, matte(k % 2 ? 0xe86a6a : 0xf6d24a), x - .36 + k * .24, 2.6, B.d / 2 + .22, .1, .09, .1, barn);
  }
  mesh(box, matte(0x3a2a24), 0, B.h * .78, B.d / 2 + .04, 1.2, 1, .03, barn);
  mesh(round, matte(0xe0c46a), 0, B.h * .72, B.d / 2 + .05, .5, .25, .1, barn);
  // Sunflowers along the barn's sunny side.
  for (let i = 0; i < 5; i++) {
    const x = Y.sunflowers.x - .8 + i * .45, z = Y.sunflowers.z + (i % 2) * .3, h = 1.8 + (i % 3) * .3;
    mesh(box, matte(0x5d8a3c), x, h / 2, z, .05, h, .05, land);
    mesh(new THREE.CylinderGeometry(.24, .24, .06, 10), matte(0xf2c23a), x, h, z + .05, 1, 1, 1, land).rotation.x = 1.3;
    mesh(new THREE.CylinderGeometry(.12, .12, .07, 8), matte(0x6a4a2a), x, h + .01, z + .08, 1, 1, 1, land).rotation.x = 1.3;
  }

  // The duck pond with a muddy rim, reeds and lily pads.
  const P = Y.pond;
  const pond = addGroup(THREE, scene, 'Duck pond');
  mesh(new THREE.CylinderGeometry(1, 1, .02, 20), matte(0x7a6a4a), P.x, .004, P.z, P.rx + .35, 1, P.rz + .35, land);
  mesh(new THREE.CylinderGeometry(1, 1, .02, 20), new THREE.MeshLambertMaterial({ color: 0x6cb2c4 }), P.x, .012, P.z, P.rx, 1, P.rz, pond);
  for (let i = 0; i < 6; i++) mesh(box, new THREE.MeshBasicMaterial({ color: 0xeefcff }), P.x - 1.4 + i * .55, .026, P.z - .8 + (i % 3) * .6, .4, .01, .04, pond);
  for (let i = 0; i < 10; i++) {
    const a = i * .63 + 2.2;
    if (Math.cos(a) < -.6 && Math.sin(a) > -.2) continue; // the ducks' way in from the yard stays open
    addReeds(THREE, kit, land, P.x + Math.cos(a) * (P.rx + .25), P.z + Math.sin(a) * (P.rz + .25), 1.2 + (i % 3) * .15, { cattails: i % 2 });
  }
  for (const [dx, dz] of [[1.2, .6], [-.4, -1.1], [1.6, -.8]]) mesh(new THREE.CylinderGeometry(.3, .3, .02, 8), matte(0x5f9a4a), P.x + dx, .028, P.z + dz, 1, 1, 1, pond);

  // The well with its little roof, bucket and rope.
  const well = addGroup(THREE, scene, 'Well', Y.well.x, 0, Y.well.z);
  mesh(new THREE.CylinderGeometry(.8, .85, .9, 10), matte(0x9a958a), 0, .45, 0, 1, 1, 1, well);
  mesh(new THREE.CylinderGeometry(.62, .62, .05, 10), matte(0x3a5a6a), 0, .88, 0, 1, 1, 1, well);
  for (const side of [-1, 1]) mesh(box, matte(0x7a5a3e), side * .7, 1.4, 0, .1, 1.9, .1, well);
  for (const side of [-1, 1]) mesh(box, matte(0xa4553a), side * .45, 2.45, 0, 1.1, .08, 1.4, well).rotation.z = side * -.6;
  mesh(box, matte(0x7a5a3e), 0, 1.9, 0, 1.5, .08, .08, well);
  // The hen house on short legs, with a ramp, and two hens pecking near it.
  const coop = addGroup(THREE, scene, 'Hen house', Y.coop.x, 0, Y.coop.z, Math.PI / 2);
  mesh(box, matte(0xe8d8b0), 0, 1.3, 0, 2.2, 1.4, 1.6, coop);
  for (const side of [-1, 1]) mesh(box, matte(0x8a3a32), 0, 2.2, side * .45, 2.4, .1, 1.1, coop).rotation.x = side * .6;
  for (const [x, z] of [[-.9, -.6], [.9, -.6], [-.9, .6], [.9, .6]]) mesh(box, matte(0x7a5a3e), x, .3, z, .1, .6, .1, coop);
  mesh(box, matte(0x7a5a3e), 0, .35, 1.2, .5, .05, 1.1, coop).rotation.x = .55;
  mesh(box, matte(0x3a2a24), 0, 1.2, .81, .5, .6, .02, coop);
  // Hay bales, a water trough and the pig pen.
  for (const [x, z] of Y.bales) {
    mesh(box, matte(0xe0c46a), x, .45, z, 1.4, .9, .9, land).rotation.y = x;
    mesh(box, matte(0xc8a84e), x, .46, z, 1.42, .06, .92, land).rotation.y = x;
  }
  mesh(box, matte(0x7a5a3e), Y.trough.x, .35, Y.trough.z, 1.8, .7, .7, land);
  mesh(box, matte(0x6cb2c4), Y.trough.x, .66, Y.trough.z, 1.6, .04, .5, land);
  const pen = addGroup(THREE, land, 'Pig pen', Y.pen.x, 0, Y.pen.z);
  mesh(new THREE.CylinderGeometry(2, 2, .02, 14), matte(0x8a6a4a), 0, .006, 0, 1, 1, 1, pen);
  addFence(kit, pen, -2, -1.6, 2, -1.6);
  addFence(kit, pen, -2, -1.6, -2, 1.6);
  addFence(kit, pen, -2, 1.6, .6, 1.6);
  mesh(box, matte(0x9a6e46), 1.2, .6, -1, .9, 1.2, .8, pen);
  // The rail fence round the yard, open at the gate, and trees and hills beyond.
  const gateAt = Y.fence / Math.hypot(...Y.gate);
  for (let i = 0; i < 20; i++) {
    const a0 = i / 20 * Math.PI * 2, a1 = (i + 1) / 20 * Math.PI * 2;
    const x0 = Math.sin(a0) * Y.fence, z0 = Math.cos(a0) * Y.fence, x1 = Math.sin(a1) * Y.fence, z1 = Math.cos(a1) * Y.fence;
    if (Math.hypot((x0 + x1) / 2 - Y.gate[0] * gateAt, (z0 + z1) / 2 - Y.gate[1] * gateAt) < 2.5) continue;
    addFence(kit, land, x0, z0, x1, z1, { posts: 2 });
  }
  for (const [x, z, h] of Y.trees) addAlder(THREE, kit, land, x, z, h);
  for (const [x, z, s] of [[-9.6, -6.6, 1.1], [9.8, 6.2, 1], [-3.2, 9.6, .9], [11, -1, 1.2]]) addShrub(kit, land, x, z, s, 0x6f9a4a, [0xf6d24a, 0xffffff]);
  for (const [x, z] of [[-5.6, 7.6], [4.6, 8.4], [-9.2, 3.8], [9.4, -4]]) addFlowers(kit, land, x, z, [0xf6d24a, 0xffffff, 0xe86a6a], { count: 6 });
  for (const [x, z] of [[-3.6, -5.4], [7.2, -.2]]) addStone(kit, land, x, z, .5, { moss: 0 });
  // A wheelbarrow and a farm cart by the barn.
  const barrow = addGroup(THREE, land, 'Wheelbarrow', 3.8, 0, -5.6, .4);
  mesh(box, matte(0x6a8aa0), 0, .55, 0, .8, .35, 1.1, barrow);
  mesh(new THREE.CylinderGeometry(.22, .22, .08, 10), matte(0x3a3a3a), 0, .22, .65, 1, 1, 1, barrow).rotation.z = Math.PI / 2;
  for (const side of [-1, 1]) mesh(box, matte(0x7a5a3e), side * .3, .45, -.7, .06, .06, .8, barrow);
  // Farm life round the edge (all low, away from the camera's paths): a heap of loose
  // hay and grain sacks by the barn, crates by the hen house, milk cans by the trough,
  // flowers along the fence, a puddle, and hens pecking.
  for (const [x, z, sx] of [[-6.6, -7.2, 1.3], [-6, -6.6, .9]]) mesh(round, matte(0xe8cc72), x, .2, z, sx, .5, sx * .8, land);
  for (const [x, z, r] of [[-7.4, -6.2, .3], [-7.9, -6.6, -.4]]) {
    mesh(round, matte(0xd8c8a0), x, .32, z, .32, .38, .26, land).rotation.y = r;
    mesh(box, matte(0xb8a880), x, .7, z, .12, .08, .12, land);
  }
  for (const [x, z, y, r] of [[-9.2, 3.1, .3, .2], [-8.6, 3.5, .3, -.3], [-8.9, 3.3, .85, .1]]) {
    mesh(box, matte(0xb08a5a), x, y, z, .6, .55, .6, land).rotation.y = r;
    mesh(box, matte(0x8a6a44), x, y, z, .62, .08, .62, land).rotation.y = r;
  }
  for (const [x, z] of [[2.3, -6.6], [2.75, -6.4]]) {
    mesh(new THREE.CylinderGeometry(.18, .22, .6, 10), matte(0xc8ccd0), x, .3, z, 1, 1, 1, land);
    mesh(new THREE.CylinderGeometry(.1, .14, .14, 8), matte(0xc8ccd0), x, .67, z, 1, 1, 1, land);
  }
  mesh(new THREE.CylinderGeometry(1, 1, .02, 14), new THREE.MeshLambertMaterial({ color: 0x9ac4d0 }), -4.4, .009, -2.6, .9, 1, .55, land);
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * Math.PI * 2 + .2, x = Math.sin(a) * (Y.fence - .6), z = Math.cos(a) * (Y.fence - .6);
    if (Math.hypot(x - Y.gate[0], z - Y.gate[1]) < 2.6 || Math.hypot(x - Y.pen.x, z - Y.pen.z) < 3) continue;
    addFlowers(kit, land, x, z, [[0xf6d24a, 0xffffff], [0xe86a6a, 0xf4a0c8], [0xb08ae0, 0xffffff]][i % 3], { count: 5, h: .45 });
  }
  for (const [x, z, yaw, peck] of [[-7.2, -1.6, 1.2, 1], [-6.4, -2.4, 2.4, 0], [6.8, 6.4, -2.4, 1]]) {
    const hen = addGroup(THREE, land, 'Pecking hen', x, 0, z, yaw);
    const brown = matte(0xa8643a);
    mesh(round, brown, 0, .32, 0, .2, .18, .26, hen);
    mesh(facet, matte(0x7a4428), 0, .42, -.24, .1, .16, .1, hen).rotation.x = -.5;
    mesh(round, brown, 0, peck ? .2 : .5, peck ? .26 : .22, .1, .1, .1, hen);
    mesh(round, matte(0xd83a2a), 0, peck ? .29 : .6, peck ? .26 : .22, .03, .05, .06, hen);
    mesh(facet, matte(0xf2b23a), 0, peck ? .17 : .48, peck ? .37 : .33, .03, .03, .05, hen);
    for (const side of [-1, 1]) mesh(box, matte(0xf2b23a), side * .07, .08, 0, .03, .16, .03, hen);
  }
  addHills(kit, land, [[-30, -24, 18, 7, 12, 0x8aa462], [4, -34, 26, 8, 12, 0x82a05e], [30, -14, 16, 6, 12, 0x8ea866],
    [30, 16, 16, 6, 12, 0x86a262], [2, 32, 22, 6, 12, 0x8aa466], [-30, 20, 16, 6, 12, 0x84a060]]);
  return { pond };
}
