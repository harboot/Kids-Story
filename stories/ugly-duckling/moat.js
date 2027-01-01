import { addGroup } from '../../core/geometry.js';
import { batchStaticMeshes } from '../../core/static-batch.js';
import { distanceToPath, hash2, pickTone } from '../../core/terrain.js';
import { createSetGround, moatTint } from './ground.js';
import { addAlder, addBurdock, addFence, addFlowers, addHills, addLilyPad, addReeds, addShrub, addStone, addWillow } from './flora.js';
import { leafShape } from './leaves.js';
import { addButterflies, addNature, scatter } from './nature.js';

// The set of scenes 1 and 2: the grassy bank of an old farmhouse's moat on an early summer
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
const HILLS = [[-30, -24, 18, 6, 12, 0x86a066], [4, -32, 24, 7, 12, 0x7c9862], [30, -14, 14, 6, 12, 0x8aa46a],
  [30, 14, 16, 5, 12, 0x7f9a64], [4, 32, 22, 6, 12, 0x8aa06a], [-30, 20, 16, 6, 12, 0x809a66]];

const PADS = [[-5.2, -.2, .5, 0xf6c6dc], [-5.9, -1.3, .42, 0], [-6.6, .4, .55, 0xffffff], [-4.8, 2.6, .4, 0], [-7.2, -2.6, .5, 0xf6c6dc],
  [-5.4, 4.4, .45, 0], [-6.8, 3.2, .38, 0xffffff], [-4.9, -3.6, .44, 0], [-7.6, 6, .5, 0], [-6.2, -5.6, .46, 0xf6c6dc]];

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
  // Reeds along the bank, open where the path comes down to the water by the frog's stone.
  if (x < moatEdge(z) + .5 && x > moatEdge(z) - 1.2) return Math.abs(z - .6) > 2 ? 1.7 : Math.hypot(x - M.frogStone.x, z - M.frogStone.z) < .7 ? .9 : .1;
  return 0;
}

/**
 * The set. `pads` replaces the lily pads on the water ([x, z, size, flower] each) where a scene
 * needs room to swim; `keep(x, z)` can leave out trees and shrubs that would hide a nearby figure,
 * and `bare(x, z)` also the fence, flower beds, wild flowers and grass (the puzzle).
 */
export function createMoatBank(THREE, scene, kit, { pads = PADS, keep = () => true, bare = () => false } = {}) {
  const { mesh, matte, box, round } = kit;
  const land = addGroup(THREE, scene, 'Moat bank');
  // One patterned floor: greens, clover, daisies, a worn path to the water and the moat's bed.
  createSetGround(THREE, land, { size: 100, tint: moatTint(M, moatEdge) });

  // The moat: one ribbon of water that follows its bend, deep blue in the middle and pale along the banks.
  const moat = addGroup(THREE, scene, 'Moat water'), positions = [], colors = [], tone = new THREE.Color(), across = 7, step = 1.1;
  const deep = new THREE.Color(0x4f9fbb), pale = new THREE.Color(0x8fcbd0);
  for (let z = -46; z < 46; z += step) for (let i = 0; i < across; i++) {
    const at = (k, far) => [moatEdge(z + far) - M.water.width * (1 - k / across), 0, z + far];
    const a = at(i, 0), b = at(i + 1, 0), c = at(i, step), d = at(i + 1, step);
    for (const corners of i % 2 ? [[a, c, b], [b, c, d]] : [[a, c, d], [a, d, b]]) {
      for (const corner of corners) positions.push(...corner);
      const mid = (i + .5) / across, h = hash2(corners[1][0], corners[1][2]);
      tone.copy(pale).lerp(deep, Math.sin(Math.PI * mid) ** 1.4).multiplyScalar(.95 + .1 * h);
      for (let k = 0; k < 3; k++) colors.push(tone.r, tone.g, tone.b);
    }
  }
  const ribbon = new THREE.BufferGeometry();
  ribbon.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  ribbon.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  ribbon.computeVertexNormals();
  const surface = new THREE.Mesh(ribbon, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  surface.name = 'Moat water surface';
  surface.position.y = M.water.y + .01;
  moat.add(surface);
  // Glints that lengthen and shrink as the water moves.
  const glints = new THREE.InstancedMesh(box, new THREE.MeshBasicMaterial({ color: 0xeefcff }), 30), spark = new THREE.Matrix4();
  glints.name = 'Water glints';
  glints.frustumCulled = false;
  moat.add(glints);
  const shimmer = time => {
    for (let i = 0; i < glints.count; i++) {
      const z = -20 + i * 1.35, x = moatEdge(z) - 1 - (i * .73) % 1 * 3.8;
      spark.makeScale(.035, .008, .1 + .5 * Math.abs(Math.sin(time * .7 + i * 1.9))).setPosition(x, .03, z + .2 * Math.sin(time * .4 + i));
      glints.setMatrixAt(i, spark);
    }
    glints.instanceMatrix.needsUpdate = true;
  };
  for (const [x, z, s, f] of pads) addLilyPad(THREE, kit, moat, x, .03, z, s, f);
  // Reeds and cattails along both banks, and stones at the water's edge.
  for (let i = 0; i < 20; i++) {
    const z = -14 + i * 1.5 + (i % 3) * .3;
    if (Math.abs(z - .6) < 2.4) continue; // the path down to the water stays open
    addReeds(THREE, kit, land, moatEdge(z) - .15 + (i % 2) * .25, z, 1.5 + (i % 3) * .2, { cattails: i % 2 ? 2 : 1 });
    addReeds(THREE, kit, land, moatEdge(z) - M.water.width - .2, z + .7, 1.6, { cattails: 1 });
  }
  for (let i = 0; i < 9; i++) {
    const z = -6 + i * 1.6;
    addStone(THREE, kit, land, moatEdge(z) + .35, z + .4, .28 + (i % 3) * .08, { moss: i % 2 ? 0x6d8d58 : 0 });
  }

  // The willow leaning over the water, and the stone the frog sits on.
  const willow = addWillow(THREE, kit, scene, M.willow.x, M.willow.z, M.willow.h, { lean: .2 });
  addStone(THREE, kit, land, M.frogStone.x, M.frogStone.z, .6, { y: -.1, moss: 0x6d8d58 });

  // Burdock clumps around the nest: big heart-shaped leaves (the first is tappable).
  const burdocks = M.burdocks.map(([x, z, size], i) => addBurdock(THREE, kit, i ? land : scene, x, z, size, { name: i ? 'Burdock' : 'Big burdock', yaw: i }));

  // The nest: woven twigs laid round in rings, straw poking out, and a lining of soft down.
  const nest = addGroup(THREE, scene, 'Nest', M.nest.x, 0, M.nest.z), twig = new THREE.TorusGeometry(1, .026, 4, 6, 1.15);
  mesh(new THREE.CylinderGeometry(M.nest.r, M.nest.r * .9, .12, 16), matte(0xa88a5a), 0, .04, 0, 1, 1, 1, nest);
  mesh(new THREE.TorusGeometry(M.nest.r - .1, .17, 5, 18), matte(0x7a5c3a), 0, .15, 0, 1, 1, 1, nest).rotation.x = Math.PI / 2;
  mesh(new THREE.TorusGeometry(M.nest.r - .19, .1, 5, 18), matte(0xa88a5a), 0, .27, 0, 1, 1, 1, nest).rotation.x = Math.PI / 2;
  const bark = [0x8a6a44, 0xa9824f, 0x6a4d31, 0xc9ad6e].map(matte);
  for (let i = 0; i < 72; i++) {
    const row = i % 4, r = M.nest.r - [.02, .06, .16, .24][row] + .05 * hash2(i, 1);
    mesh(twig, bark[(i * 5 + row) % 4], 0, [.12, .22, .32, .36][row] + .05 * hash2(i, 2), 0, r, r, 1.2, nest)
      .rotation.set(Math.PI / 2 + .07 * (hash2(i, 3) - .5), .07 * (hash2(i, 4) - .5), i * 2.39996);
  }
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4, r = M.nest.r - .1 + .12 * (i % 3);
    mesh(box, matte(i % 2 ? 0xe0c67e : 0xcfae62), Math.cos(a) * r, .28 + .04 * (i % 4), Math.sin(a) * r, .42, .018, .02, nest).rotation.set(0, -a + 1.2 + (i % 3) * .4, .45 * (hash2(i, 5) - .3));
  }
  const feather = leafShape(THREE, kit, 'heart');
  for (let i = 0; i < 20; i++) mesh(i % 3 ? round : feather, matte(i % 2 ? 0xf7f2e8 : 0xe9e1d2), Math.cos(i * 2.4) * (.25 + .035 * i), .12, Math.sin(i * 2.4) * (.25 + .035 * i), .1, .045, .09, nest).rotation.y = i;

  // Across the moat: the old farmhouse, its timber frame, tiled roof and flower boxes.
  const farm = addGroup(THREE, scene, 'Old farmhouse', M.farmhouse.x, 0, M.farmhouse.z, Math.PI / 2);
  const wood = matte(0x7a5a40), white = matte(0xe2d4b6);
  mesh(box, white, 0, 2.2, 0, 9, 4.4, 4.6, farm);
  mesh(box, matte(0x9a9488), 0, .3, 0, 9.16, .6, 4.76, farm);
  const gable = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-2.3, 0), new THREE.Vector2(2.3, 0), new THREE.Vector2(0, 1.95)]), { depth: 9, bevelEnabled: false });
  mesh(gable, white, -4.5, 4.35, 0, 1, 1, 1, farm).rotation.y = Math.PI / 2;
  for (let i = 0; i < 6; i++) mesh(box, wood, -4.4 + i * 1.76, 2.3, 2.31, .15, 4, .05, farm);
  for (const y of [1.55, 4.25]) mesh(box, wood, 0, y, 2.32, 9, .15, .05, farm);
  for (const [x, lean] of [[-3.52, .5], [3.52, -.5]]) mesh(box, wood, x, 3, 2.31, .12, 2.7, .04, farm).rotation.z = lean;
  const roof = [0xb4553a, 0xa64a32, 0xc2654a].map(matte);
  for (const side of [-1, 1]) for (let row = 0; row < 7; row++) for (let i = 0; i < 8; i++) {
    const k = (row + .5) / 7, tile = mesh(box, roof[(i * 3 + row * 2 + (side > 0 ? 1 : 0)) % 3], -4.2 + i * 1.2, 6.32 - 2.16 * k, side * (.12 + 2.5 * k), 1.19, .1, .58, farm);
    tile.rotation.x = side * (.72 + .05);
  }
  mesh(box, matte(0x8f3f2c), 0, 6.42, 0, 9.7, .18, .34, farm);
  mesh(box, matte(0x8a7a6a), 3, 6.5, 0, .8, 2, .8, farm);
  mesh(box, matte(0x6e6054), 3, 7.55, 0, 1, .18, 1, farm);
  for (const wx of [-2.64, 0, 2.64]) {
    mesh(box, wood, wx, 2.9, 2.34, 1.1, 1.2, .05, farm);
    mesh(box, matte(0xffe6a8), wx, 2.9, 2.37, .92, 1.02, .04, farm);
    mesh(box, wood, wx, 2.9, 2.4, .06, 1.02, .03, farm);
    mesh(box, wood, wx, 2.9, 2.4, .92, .06, .03, farm);
    for (const side of [-1, 1]) mesh(box, matte(0x5f8a8e), wx + side * .74, 2.9, 2.37, .36, 1.2, .05, farm);
    mesh(box, matte(0x8a6a44), wx, 2.2, 2.5, 1.1, .2, .3, farm);
    for (let k = 0; k < 4; k++) mesh(leafShape(THREE, kit, 'lump'), matte([0xe86a6a, 0xf6d24a, 0xffffff, 0xe86a6a][k]), wx - .36 + k * .24, 2.38, 2.52, .13, .12, .13, farm);
  }
  mesh(box, matte(0x5f4634), 1.32, 1, 2.33, 1.1, 2, .06, farm);
  mesh(box, matte(0x8a5f42), 1.32, .98, 2.37, .92, 1.86, .05, farm);
  mesh(round, matte(0xd8b25a), 1.62, 1, 2.42, .05, .05, .05, farm);
  const puffs = Array.from({ length: 4 }, (_, i) => {
    const puff = mesh(round, matte(0xf1efea), 3, 8, 0, .3, .3, .3, farm);
    puff.name = 'Chimney smoke';
    return { puff, i };
  });
  // The old wall in front of it: rough stones in three courses.
  const stones = [];
  for (let row = 0; row < 3; row++) for (let i = 0; i < 46; i++) {
    const z = -14.6 + i * .62 + (row % 2) * .3, h = hash2(i, row);
    stones.push([-10.4 + .1 * (h - .5), .22 + row * .38, z, .42, .25 + .05 * h, .38, h * 6, pickTone([0xa8a294, 0x969082, 0xb4ae9e, 0x8b8a78], hash2(row, i))]);
  }
  scatter(THREE, land, leafShape(THREE, kit, 'lump'), 'Wall stones', stones);
  addShrub(THREE, kit, land, -12.2, 3.2, 1.2, 0x5d8a42, [0xf3c6d6, 0xffffff]);
  addShrub(THREE, kit, land, -12.4, -7.8, 1.3, 0x5d8a42);

  // Meadow sides: alders, a fence with a gate, a hay cart, flowers and butterflies.
  for (const [x, z, h] of M.alders) if (keep(x, z)) addAlder(THREE, kit, land, x, z, h);
  for (const [x0, z0, x1, z1] of [[3, 7.6, 11, 4.4], [11, 4.4, 12.4, -5]]) if (!bare((x0 + x1) / 2, (z0 + z1) / 2)) addFence(kit, land, x0, z0, x1, z1);
  const cart = addGroup(THREE, scene, 'Hay cart', M.cart.x, 0, M.cart.z, -.5);
  mesh(box, matte(0x9a6e46), 0, .75, 0, 1.6, .14, 2.4, cart);
  for (const side of [-1, 1]) {
    const wheel = addGroup(THREE, cart, 'Cart wheel', side * .88, .52, -.4);
    mesh(new THREE.TorusGeometry(.46, .06, 5, 14), matte(0x6a4a34), 0, 0, 0, 1, 1, 1, wheel).rotation.y = Math.PI / 2;
    for (let k = 0; k < 4; k++) mesh(box, matte(0x8a6a44), 0, 0, 0, .05, .9, .06, wheel).rotation.x = k * Math.PI / 4;
    mesh(round, matte(0x5a4030), 0, 0, 0, .1, .1, .1, wheel);
    for (const y of [.95, 1.2]) mesh(box, matte(0x8a6a44), side * .78, y, 0, .07, .1, 2.4, cart);
    for (const z of [-1.1, 0, 1.1]) mesh(box, matte(0x7a5a3e), side * .74, 1, z, .08, .6, .08, cart);
  }
  const hay = [0xe6cd76, 0xd8b95c, 0xf0dc90].map(matte);
  for (let i = 0; i < 9; i++) mesh(leafShape(THREE, kit, 'lump'), hay[i % 3], (i % 3 - 1) * .4, 1.12 + (i % 2) * .22, -.9 + Math.floor(i / 3) * .85, .48, .36, .55, cart).rotation.y = i;
  for (let i = 0; i < 16; i++) mesh(leafShape(THREE, kit, 'tuft'), hay[i % 3], Math.sin(i * 2.4) * .6, 1.3, Math.cos(i * 2.4) * .95, 1.3, 1, 1.3, cart).rotation.set(.5 * Math.cos(i), i, .6 * Math.sin(i));
  mesh(box, matte(0x8a6a44), 0, .6, 1.9, .08, .08, 1.6, cart).rotation.x = .3;
  const beds = [[0xf6d24a, 0xffffff], [0xd0a0e8, 0xf6c6dc], [0xffffff, 0xf2b24a], [0xe86a6a, 0xf6d24a]];
  for (let i = 0; i < 16; i++) {
    const a = i * 2.1 + .5, r = 3.6 + (i % 5) * 1.3, x = Math.sin(a) * r + 1, z = Math.cos(a) * r;
    if (x < moatEdge(z) + 1 || Math.hypot(x, z) < 2.4 || bare(x, z)) continue;
    addFlowers(THREE, kit, land, x, z, beds[i % 4], { count: 6 });
  }
  for (const [x, z, s] of [[4.4, -3.6, .8], [-1.8, 6.4, .9], [7.6, -3.4, .7], [2.2, 5.2, .6]]) if (keep(x, z)) addShrub(THREE, kit, land, x, z, s, 0x6f9a4a, [0xffffff, 0xf6d24a]);
  addHills(THREE, kit, land, HILLS);
  batchStaticMeshes(THREE, land);
  batchStaticMeshes(THREE, willow);
  const path = [[-1, .85], [-3.6, 1.5]];
  const nature = addNature(THREE, scene, kit, { season: 'summer', hills: HILLS, sun: [1, .35],
    open: (x, z) => !bare(x, z) && x > moatEdge(z) + .6 && Math.hypot(x - M.nest.x, z - M.nest.z) > 1.7 && distanceToPath(path, x, z) > .6 && Math.hypot(x - M.cart.x, z - M.cart.z) > 1.3,
    woods: (x, z) => keep(x, z) && Math.abs(x - moatEdge(z) + 2.8) > 4.6 && !(x < -9 && x > -21 && Math.abs(z - M.farmhouse.z) < 9) });
  const butterflies = addButterflies(THREE, scene, kit, [[3.2, 3.6, 0xf2a03a], [-1.2, 4.8, 0xffffff], [5.4, -2, 0xf6d24a], [2.6, -3.4, 0x9ac4f0]]);
  let time = 0;
  const show = () => {
    shimmer(time);
    for (const { puff, i } of puffs) {
      const k = (time * .16 + i / puffs.length) % 1;
      puff.position.set(3 + .9 * k + .1 * Math.sin(time + i), 7.7 + 2.6 * k, .3 * k);
      puff.scale.setScalar(.05 + .42 * Math.sin(Math.PI * Math.min(1, k * 1.05)));
    }
  };
  show();
  /** The life round the edge: water, smoke, clouds and butterflies. */
  const air = {
    update(dt) { time += dt; show(); nature.update(dt); butterflies.update(dt); },
    reset() { time = 0; show(); nature.reset(); butterflies.reset(); },
  };
  return { burdock: burdocks[0], nest, cart, willow, air };
}
