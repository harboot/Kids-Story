import { addGroup } from '../../core/geometry.js';
import { addAlder, addBurdock, addFence, addFlowers, addHills, addLilyPad, addReeds, addShrub, addStone, addWillow } from './flora.js';

// Scene 1's set: the grassy bank of an old farmhouse's moat on an early summer
// morning. Mother Duck's nest sits at the centre under big burdock leaves; the moat
// runs north–south to the west (x < -3.4) with lily pads, reeds and a willow leaning
// over the water; across it stand the old farmhouse and its stone wall. Meadow,
// alders, a fence and a hay cart fill the other sides.
export const MOAT = Object.freeze({
  water: { x: -6.4, width: 5.6, y: .012 },
  nest: { x: 0, z: 0, r: 1.25 },
  willow: { x: -3.6, z: -3.4, h: 6.6 },
  frogStone: { x: -4.3, z: 1.4 },
  lilies: { x: -5.6, z: -.6 },
  dragonfly: { x: -3, z: .8 },
  // Burdock clumps behind and beside the nest, [x, z, size]: the first is the tap target.
  burdocks: [[-.9, -2.1, 1.15], [1.4, -1.9, .9], [-2.3, -.8, .8]],
  alders: [[6.4, -6.2, 6], [9.4, -1.4, 5.4], [8.2, 4.6, 6.2], [3.4, 9.6, 5.6], [-3.2, 10.6, 6], [12.6, -8.2, 6.4], [13.2, 6.8, 5.8], [0, -10.8, 6.2], [5.6, -11.6, 5.4]],
  farmhouse: { x: -14.5, z: -2.5 },
  cart: { x: 6.2, z: 1.2 },
});
const M = MOAT;

/** The moat's west bank line at z (it bends a little). */
export const moatEdge = z => M.water.x + M.water.width / 2 + .5 * Math.sin(z * .22);

/** The height the camera must clear at (x, z). */
export function moatGround(x, z) {
  if (Math.hypot(x - M.nest.x, z - M.nest.z) < M.nest.r + .15) return .5;
  for (const [bx, bz, size] of M.burdocks) if (Math.hypot(x - bx, z - bz) < size * 1.9) return size * 2.4;
  if (Math.hypot(x - (M.willow.x - 1), z - M.willow.z) < 3) return M.willow.h;
  for (const [ax, az, h] of M.alders) if (Math.hypot(x - ax, z - az) < 1.8) return h;
  if (Math.hypot(x - M.cart.x, z - M.cart.z) < 1.8) return 1.6;
  if (x < -11) return 6; // the farmhouse and its wall across the moat
  if (x < moatEdge(z) + .5 && x > moatEdge(z) - 1.2) return 1.7; // reeds along the bank
  return 0;
}

export function createMoatBank(THREE, scene, kit) {
  const { mesh, matte, box, round, facet } = kit;
  const land = addGroup(THREE, scene, 'Moat bank');
  mesh(box, matte(0x86ad5a), 0, -.19, 0, 100, .35, 100, land);
  // Lighter patches of grass and clover, and a worn path to the water.
  for (let i = 0; i < 18; i++) {
    const a = i * 2.3, r = 2.4 + (i % 6) * 1.5;
    mesh(round, matte(i % 2 ? 0x9cc066 : 0x7aa452), Math.sin(a) * r + 1, .004, Math.cos(a) * r, 1, .02, .7, land);
  }
  for (let i = 0; i < 6; i++) mesh(round, matte(0xb9a77c), -1.2 - i * .45, .006, .9 + i * .1, .35, .02, .25, land);

  // The moat: a long band of water on a darker bed, laid in pieces that follow its bend.
  const water = new THREE.MeshLambertMaterial({ color: 0x6cb2c4 });
  const moat = addGroup(THREE, scene, 'Moat water');
  const step = 1.5;
  for (let z = -40; z < 40; z += step) {
    const x0 = moatEdge(z) - M.water.width / 2, x1 = moatEdge(z + step) - M.water.width / 2;
    const yaw = Math.atan2(x1 - x0, step), length = Math.hypot(step, x1 - x0) + .1;
    mesh(box, matte(0x5e7a5a), (x0 + x1) / 2, -.004, z + step / 2, M.water.width + .6, .02, length, land).rotation.y = yaw;
    mesh(box, water, (x0 + x1) / 2, M.water.y, z + step / 2, M.water.width, .02, length, moat).rotation.y = yaw;
  }
  const sparkle = new THREE.MeshBasicMaterial({ color: 0xeefcff });
  for (let i = 0; i < 26; i++) {
    const z = -18 + i * 1.4, x = moatEdge(z) - M.water.width / 2 - 2 + (i * .73) % 4;
    mesh(box, sparkle, x, .03, z, .04, .01, .5, moat);
  }
  for (const [x, z, s, f] of [[-5.2, -.2, .5, 0xf6c6dc], [-5.9, -1.3, .42, 0], [-6.6, .4, .55, 0xffffff], [-4.8, 2.6, .4, 0], [-7.2, -2.6, .5, 0xf6c6dc],
    [-5.4, 4.4, .45, 0], [-6.8, 3.2, .38, 0xffffff], [-4.9, -3.6, .44, 0], [-7.6, 6, .5, 0], [-6.2, -5.6, .46, 0xf6c6dc]]) addLilyPad(THREE, kit, moat, x, .03, z, s, f);
  // Reeds and cattails along both banks, and stones at the water's edge.
  for (let i = 0; i < 20; i++) {
    const z = -14 + i * 1.5 + (i % 3) * .3;
    if (Math.abs(z - .6) < 2.4) continue; // the path down to the water stays open
    addReeds(THREE, kit, land, moatEdge(z) - .15 + (i % 2) * .25, z, 1.5 + (i % 3) * .2, { cattails: i % 2 ? 2 : 1 });
    addReeds(THREE, kit, land, moatEdge(z) - M.water.width - .2, z + .7, 1.6, { cattails: 1 });
  }
  for (let i = 0; i < 9; i++) {
    const z = -6 + i * 1.6;
    addStone(kit, land, moatEdge(z) + .35, z + .4, .28 + (i % 3) * .08, { moss: i % 2 ? 0x6d8d58 : 0 });
  }

  // The willow leaning over the water, and the stone the frog sits on.
  addWillow(THREE, kit, land, M.willow.x, M.willow.z, M.willow.h, { lean: .2 });
  addStone(kit, land, M.frogStone.x, M.frogStone.z, .6, { y: -.1, moss: 0x6d8d58 });

  // Burdock clumps around the nest: big heart-shaped leaves (the first is tappable).
  const burdocks = M.burdocks.map(([x, z, size], i) => addBurdock(THREE, kit, i ? land : scene, x, z, size, { name: i ? 'Burdock' : 'Big burdock', yaw: i }));

  // The nest: a ring of woven twigs and straw, lined with soft down.
  const nest = addGroup(THREE, scene, 'Nest', M.nest.x, 0, M.nest.z);
  mesh(new THREE.CylinderGeometry(M.nest.r, M.nest.r * .9, .12, 14), matte(0xa88a5a), 0, .04, 0, 1, 1, 1, nest);
  mesh(new THREE.TorusGeometry(M.nest.r - .1, .2, 5, 16), matte(0x8a6a44), 0, .16, 0, 1, 1, 1, nest).rotation.x = Math.PI / 2;
  mesh(new THREE.TorusGeometry(M.nest.r - .2, .12, 5, 16), matte(0xb8995e), 0, .3, 0, 1, 1, 1, nest).rotation.x = Math.PI / 2;
  for (let i = 0; i < 16; i++) {
    const a = i * .39;
    mesh(box, matte(i % 2 ? 0xc9ad6e : 0x7a5c3a), Math.cos(a) * (M.nest.r - .05), .3, Math.sin(a) * (M.nest.r - .05), .7, .04, .04, nest).rotation.set(0, -a + 1.2, .3);
  }
  for (let i = 0; i < 6; i++) mesh(round, matte(0xf4efe6), Math.cos(i) * .6, .14, Math.sin(i) * .6, .1, .05, .08, nest);

  // Across the moat: the old farmhouse with its stone wall and red tiled roof.
  const farm = addGroup(THREE, scene, 'Old farmhouse', M.farmhouse.x, 0, M.farmhouse.z, Math.PI / 2);
  mesh(box, matte(0xd8c8a8), 0, 2.2, 0, 9, 4.4, 4.6, farm);
  for (let i = 0; i < 5; i++) mesh(box, matte(0x8a6a4a), -3.6 + i * 1.8, 2.2, 2.31, .14, 4.4, .02, farm);
  const roof = matte(0xb4553a);
  for (const side of [-1, 1]) mesh(box, roof, 0, 5.2, side * 1.3, 9.6, .25, 3.2, farm).rotation.x = side * .72;
  mesh(box, matte(0x8a7a6a), 3, 6.4, 0, .7, 1.8, .7, farm);
  for (const wx of [-2.7, 0, 2.7]) {
    mesh(box, matte(0xffe6a8), wx, 2.8, 2.32, .9, 1, .04, farm);
    mesh(box, matte(0x6a4a34), wx, 2.8, 2.35, .06, 1, .04, farm);
  }
  mesh(box, matte(0x6a4a34), 1.3, 1, 2.33, 1, 2, .04, farm);
  const wall = matte(0xa09a8c);
  for (let i = 0; i < 16; i++) mesh(box, i % 2 ? wall : matte(0x8e887a), -10.4, .6, -14 + i * 1.75, .9, 1.2 + (i % 3) * .1, 1.7, land);
  addShrub(kit, land, -12.2, 3.2, 1.2, 0x5d8a42, [0xf3c6d6, 0xffffff]);
  addShrub(kit, land, -12.4, -7.8, 1.3, 0x5d8a42);

  // Meadow sides: alders, a fence with a gate, a hay cart, flowers and butterflies.
  for (const [x, z, h] of M.alders) addAlder(THREE, kit, land, x, z, h);
  addFence(kit, land, 3, 7.6, 11, 4.4);
  addFence(kit, land, 11, 4.4, 12.4, -5);
  const cart = addGroup(THREE, scene, 'Hay cart', M.cart.x, 0, M.cart.z, -.5);
  mesh(box, matte(0x9a6e46), 0, .75, 0, 1.6, .14, 2.4, cart);
  for (const side of [-1, 1]) {
    mesh(new THREE.CylinderGeometry(.5, .5, .1, 10), matte(0x6a4a34), side * .85, .5, -.4, 1, 1, 1, cart).rotation.z = Math.PI / 2;
    mesh(box, matte(0x8a6a44), side * .75, 1, 0, .08, .4, 2.4, cart);
  }
  mesh(round, matte(0xe0c46a), 0, 1.2, 0, .75, .45, 1.1, cart);
  mesh(box, matte(0x8a6a44), 0, .6, 1.9, .08, .08, 1.6, cart).rotation.x = .3;
  const colors = [[0xf6d24a, 0xffffff], [0xd0a0e8, 0xf6c6dc], [0xffffff, 0xf2b24a], [0xe86a6a, 0xf6d24a]];
  for (let i = 0; i < 16; i++) {
    const a = i * 2.1 + .5, r = 3.6 + (i % 5) * 1.3, x = Math.sin(a) * r + 1, z = Math.cos(a) * r;
    if (x < moatEdge(z) + 1 || Math.hypot(x, z) < 2.4) continue;
    addFlowers(kit, land, x, z, colors[i % 4], { count: 6 });
  }
  for (const [x, z, s] of [[4.4, -3.6, .8], [-1.8, 6.4, .9], [7.6, -3.4, .7], [2.2, 5.2, .6]]) addShrub(kit, land, x, z, s, 0x6f9a4a, [0xffffff, 0xf6d24a]);
  addHills(kit, land, [[-30, -24, 18, 6, 12, 0x86a066], [4, -32, 24, 7, 12, 0x7c9862], [30, -14, 14, 6, 12, 0x8aa46a],
    [30, 14, 16, 5, 12, 0x7f9a64], [4, 32, 22, 6, 12, 0x8aa06a], [-30, 20, 16, 6, 12, 0x809a66]]);
  // A few still butterflies on the flowers.
  for (const [x, z, c] of [[3.2, 3.6, 0xf2a03a], [-1.2, 4.8, 0xffffff], [5.4, -2, 0xf6d24a]]) {
    const fly = addGroup(THREE, land, 'Still butterfly', x, .55, z, x);
    for (const side of [-1, 1]) mesh(box, matte(c), side * .07, .02, 0, .13, .01, .11, fly).rotation.z = side * .5;
  }
  return { burdock: burdocks[0], nest, cart };
}
