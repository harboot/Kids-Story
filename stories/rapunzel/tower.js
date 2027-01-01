import { addGroup } from '../../core/geometry.js';
import { addBush, addButterfly, addDeer, addFern, addFlowerClump, addHedgehog, addRabbit, addRock, addSnail, addSongbird } from './critters.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { addClearingNature } from './clearing-nature.js';
import { addClearingGround } from './ground.js';
import { addTower } from './tower-build.js';

// The tall tower in the forest clearing (scenes 2, 4 and 7): a round stone tower with
// no door and no stairs, one window at the top facing +z, and a steep slate roof. The
// clearing is ringed by tall pines (this story's own tree), with mossy rocks, a ring of
// mushrooms, a nest in a dead tree and a squirrel on a stump.
export const TOWER = Object.freeze({
  x: 0, z: -1, radius: 1.6, height: 7.6, roomRadius: 1.95, sill: 8.25, lintel: 9.95, top: 10.3,
  nest: { x: -5.6, z: 3.2 }, stump: { x: 5.2, z: 3.6 }, mushrooms: { x: -3.6, z: -4.6 },
});
const T = TOWER;
// Pines stand outside the camera's orbit (about 12.5) and its portrait step back, so it never passes through them.
export const PINES = Object.freeze(Array.from({ length: 30 }, (_, i) => {
  const a = i * 2.39996, r = 21.5 + (i % 5) * 2.6;
  return [Math.sin(a) * r, Math.cos(a) * r - 1, 6.5 + (i % 4) * 1.4];
}));

// Young pines in a closer ring (still outside every camera's path), so the forest
// feels near rather than a far fence of trees.
export const YOUNG_PINES = Object.freeze(Array.from({ length: 12 }, (_, i) => {
  const a = i * 2.39996 + 1.1, r = 17.2 + (i % 3) * 1.3;
  return [Math.sin(a) * r, Math.cos(a) * r - 1, 3.4 + (i % 3) * .8];
}));
export const LOG = Object.freeze({ x: 6.6, z: -4.6, yaw: .7 });
// The busier clearing's taller props, [x, z, radius, height]: outside the characters'
// ground in front of the tower and off scene 4's stream.
export const TOWER_PROPS = Object.freeze([
  [9.5, -7.6, .9, 1.7], [10.5, -6.6, .7, 1.2], // a doe and her fawn
  [-11, 8, .9, 1.7], // a stag at the forest edge
  [-9.6, -7.6, 1.2, 1.1], [6.2, -8.2, 1, .9], [-8.6, 10.6, .9, .8], [12.2, 3.2, 1, 1], // boulders
  [-8.6, 6.8, .9, 1.3], [7.8, 7.4, .9, 1.3], [-6.4, -10.2, .9, 1.3], [-3.8, 9.9, .9, 1.3], [-11.2, -2.8, .9, 1.3], [1.6, -7.4, .9, 1.3], // flowering bushes
]);
// Scene 4's stream runs here, so the low plants keep off it (see climb-scene.js).
const STREAM_PATH = [[-22, 5], [-12, 1.5], [-7.5, -2.5], [-4.5, -7.5], [1, -10.5], [8, -12], [22, -13]];
const nearStream = (x, z, gap) => STREAM_PATH.slice(1).some(([x1, z1], i) => {
  const [x0, z0] = STREAM_PATH[i], dx = x1 - x0, dz = z1 - z0;
  const t = Math.max(0, Math.min(1, ((x - x0) * dx + (z - z0) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(x - x0 - dx * t, z - z0 - dz * t) < gap;
});
// Where the characters walk and stand in scenes 2, 4 and 7 (in front of the tower).
const stage = (x, z) => (x > -7.5 && x < 11.5 && z > -1.8 && z < 5.6) || Math.hypot(x - T.x, z - T.z) < 4.2;

/** The height the camera must clear at (x, z). */
export function towerGround(x, z) {
  if (Math.hypot(x - T.x, z - T.z) < T.roomRadius + .6) return T.top + 3.2;
  for (const [px, pz, h] of PINES) if (Math.hypot(x - px, z - pz) < 2.2) return h + 1;
  for (const [px, pz, h] of YOUNG_PINES) if (Math.hypot(x - px, z - pz) < 1.6) return h + 1;
  if (Math.hypot(x - LOG.x, z - LOG.z) < 1.4) return .8;
  if (Math.hypot(x - T.nest.x, z - T.nest.z) < 1.2) return 4.6;
  if (Math.hypot(x - T.stump.x, z - T.stump.z) < .9) return 1.2;
  for (const [px, pz, r, h] of TOWER_PROPS) if (Math.hypot(x - px, z - pz) < r) return h;
  return .2;
}

/** The shared cone and cylinders the pines are built from. */
export function pineShapes(THREE) {
  const cylinders = new Map();
  return {
    cone: new THREE.ConeGeometry(1, 1, 8),
    cylinder: (top, bottom) => {
      const key = `${top}/${bottom}`;
      if (!cylinders.has(key)) cylinders.set(key, new THREE.CylinderGeometry(top, bottom, 1, 9));
      return cylinders.get(key);
    },
  };
}

export function addPine(kit, shapes, parent, x, z, h, shade) {
  const { mesh, matte } = kit;
  mesh(shapes.cylinder(.14, .26), matte(0x5c4434), x, h * .14, z, 1, h * .28, 1, parent);
  const greens = [matte(0x2f5a45), matte(0x386650), matte(0x2a4f3d)];
  for (let k = 0; k < 4; k++) {
    const w = (1.7 - k * .32) * (h / 8);
    mesh(shapes.cone, greens[(k + shade) % 3], x, h * (.3 + k * .17), z, w, h * .3, w, parent);
  }
}

/**
 * Builds the clearing and the tower. `palette` sets the grass and stone tints of the
 * time of day, `stream` its damp banks (scene 4); `windowLight` and `roomGlow` tint the warm room seen through the window.
 */
export function createTowerClearing(THREE, scene, kit, { grass = 0x7f9c66, moss = 0x6d8d58, windowLight = 0xffe0a0, roomGlow = 0xc89a68, stream = null } = {}) {
  const { mesh, matte, box, round, facet } = kit;
  const shapes = pineShapes(THREE);
  const land = addGroup(THREE, scene, 'Forest clearing');
  addClearingGround(THREE, land, { grass, moss, tower: T, stream });
  // Mossy boulders, ferns and flowers round the clearing.
  for (let i = 0; i < 9; i++) {
    const a = i * .7 + .4, r = 9 + (i % 3) * 1.2;
    mesh(facet, matte(i % 2 ? 0x8b8a84 : 0x9a978e), Math.sin(a) * r, .25, Math.cos(a) * r - 1, .7 + (i % 3) * .2, .5, .6, land);
    mesh(round, matte(moss), Math.sin(a) * r, .52, Math.cos(a) * r - 1, .45, .12, .4, land);
  }

  const { tower, flag } = addTower(THREE, scene, kit, T, { windowLight, roomGlow });

  // Pines all round, young pines closer in, grass, a fallen log and berry bushes.
  const day = Math.min(1, (grass >> 8 & 255) / 0x9c);
  const forest = addClearingNature(THREE, scene, kit, { pines: PINES, young: YOUNG_PINES, day, stage,
    open: (x, z) => Math.hypot(x - T.x, z - T.z) > 2.7 && !(z > T.z && Math.hypot(x - T.x, (z - T.z - 3) * .7) < 1.3) && !(stream && nearStream(x, z, 1.2)) });
  const log = addGroup(THREE, scene, 'Fallen log', LOG.x, 0, LOG.z, LOG.yaw);
  mesh(shapes.cylinder(.3, .34), matte(0x6a5444), 0, .3, 0, 1, 2.6, 1, log).rotation.z = Math.PI / 2;
  mesh(new THREE.CylinderGeometry(.28, .28, .02, 9), matte(0xc9a36e), 1.31, .3, 0, 1, 1, 1, log).rotation.z = Math.PI / 2;
  for (let i = 0; i < 4; i++) mesh(round, matte(moss), -.9 + i * .55, .58, .05, .3, .1, .22, log);
  for (let i = 0; i < 3; i++) mesh(new THREE.SphereGeometry(.12, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), matte(0xe0b85a), -.6 + i * .4, .62, .18, 1, .7, 1, log);
  const berries = matte(0x3a5f9a), bush = matte(0x4a7a44), redBerry = matte(0xd24a4a);
  for (const [x, z, k] of [[-6.8, -2.4, 0], [4.2, 6.4, 1], [-3.2, 6.8, 2], [7.4, 1.8, 3], [-7.6, -6.6, 4]]) {
    for (let i = 0; i < 3; i++) mesh(facet, bush, x + Math.cos(i * 2.1) * .35, .32, z + Math.sin(i * 2.1) * .35, .5, .45, .5, forest);
    for (let i = 0; i < 6; i++) mesh(round, k % 2 ? redBerry : berries, x + Math.cos(i * 1.1) * .45, .45 + (i % 2) * .15, z + Math.sin(i * 1.1) * .45, .06, .06, .06, forest);
  }

  // A dead tree with a nest of chicks.
  const nestTree = addGroup(THREE, scene, 'Nest tree', T.nest.x, 0, T.nest.z);
  mesh(shapes.cylinder(.16, .3), matte(0x6a5444), 0, 1.8, 0, 1, 3.6, 1, nestTree);
  mesh(box, matte(0x6a5444), .4, 3.2, 0, .9, .12, .12, nestTree).rotation.z = .5;
  const nest = addGroup(THREE, nestTree, 'Bird nest', .7, 3.5, 0);
  mesh(new THREE.CylinderGeometry(.32, .22, .18, 9), matte(0x8a6a44), 0, 0, 0, 1, 1, 1, nest);
  const chicks = [-1, 0, 1].map(k => {
    const chick = addGroup(THREE, nest, 'Chick', k * .13, .05, 0);
    mesh(round, matte(0xf2d56a), 0, .06, 0, .08, .08, .08, chick);
    mesh(facet, matte(0xe08a3a), 0, .07, .08, .025, .02, .04, chick);
    return chick;
  });

  // A stump with a squirrel.
  const stump = addGroup(THREE, scene, 'Tree stump', T.stump.x, 0, T.stump.z);
  mesh(shapes.cylinder(.45, .55), matte(0x7a5a40), 0, .3, 0, 1, .6, 1, stump);
  mesh(new THREE.CylinderGeometry(.43, .43, .02, 9), matte(0xc9a36e), 0, .61, 0, 1, 1, 1, stump);
  const squirrel = addGroup(THREE, stump, 'Squirrel', 0, .62, 0, -.6);
  const red = matte(0xb8642e);
  const squirrelBody = addGroup(THREE, squirrel, 'Squirrel body');
  mesh(round, red, 0, .2, 0, .13, .2, .13, squirrelBody);
  mesh(round, red, 0, .42, .05, .1, .1, .1, squirrelBody);
  for (const side of [-1, 1]) mesh(new THREE.ConeGeometry(.03, .08, 4), red, side * .05, .52, .04, 1, 1, 1, squirrelBody);
  const squirrelTail = addGroup(THREE, squirrel, 'Squirrel tail', 0, .12, -.12);
  mesh(round, matte(0xc8743a), 0, .25, -.05, .11, .3, .09, squirrelTail);
  const acorn = addGroup(THREE, squirrelBody, 'Acorn', 0, .3, .14);
  mesh(round, matte(0x9a6a34), 0, 0, 0, .04, .05, .04, acorn);

  // A ring of red-capped mushrooms.
  const ring = addGroup(THREE, scene, 'Mushroom ring', T.mushrooms.x, 0, T.mushrooms.z);
  const caps = [];
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * Math.PI * 2;
    const shroom = addGroup(THREE, ring, 'Mushroom', Math.cos(a) * .8, 0, Math.sin(a) * .8);
    mesh(shapes.cylinder(.05, .07), matte(0xf1e8d4), 0, .15, 0, 1, .3, 1, shroom);
    mesh(new THREE.SphereGeometry(.17, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), matte(i % 2 ? 0xd24a3c : 0xe0663c), 0, .28, 0, 1, .8, 1, shroom);
    caps.push(shroom);
  }
  const butterflies = addClearingLife(THREE, scene, kit);
  // The whole set is still: everything that shares a group becomes one mesh.
  mergeColoredParts(THREE, scene);
  return { butterflies, tower, flag, nestTree, nest, chicks, stump, squirrel, squirrelBody, squirrelTail, ring, caps };
}

// The busier clearing (user, 2026-12-19): deer at the forest edge, boulders, flowering
// bushes, ferns, flower clumps, toadstools, fallen leaves and small animals.
function addClearingLife(THREE, scene, kit) {
  const { mesh, matte, round, facet } = kit;
  const life = addGroup(THREE, scene, 'Clearing life');
  const P = TOWER_PROPS;
  addDeer(THREE, kit, life, P[0][0], P[0][1], -2.3);
  addDeer(THREE, kit, life, P[1][0], P[1][1], -2.8, { scale: .65 });
  addDeer(THREE, kit, life, P[2][0], P[2][1], 2.4);
  const stag = life.children.at(-1);
  for (const side of [-1, 1]) {
    const antler = addGroup(THREE, stag, 'Antler', side * .07, 1.68, .56);
    mesh(kit.box, matte(0xd8c8a8), 0, .14, 0, .03, .28, .03, antler).rotation.z = side * -.4;
    mesh(kit.box, matte(0xd8c8a8), side * .1, .26, 0, .03, .16, .03, antler).rotation.z = side * -1.1;
  }
  P.slice(3, 7).forEach(([x, z, r, h], i) => {
    addRock(kit, life, x, z, h * 1.2, i * 1.3, { moss: 0x6d8d58 });
    addRock(kit, life, x + r * .8, z - r * .4, h * .6, i, { moss: 0 });
    addFern(THREE, kit, life, x - r * .9, z + r * .5, 1);
  });
  P.slice(7).forEach(([x, z], i) => addBush(kit, life, x, z, .62, [0x4f7d48, 0x568a4c, 0x5f8a4a][i % 3],
    [[0xf2f0e6, 0xf6d0e0], [0xd24a4a], [0xf2d060, 0xffffff], [0x3a5f9a]][i % 4]));
  // Low plants all round the clearing's edge, off the stage and the stream.
  const clumps = [[0xf2e6a8, 0xffffff], [0xd9a0d6, 0xf2f0e6], [0x8ab0f0, 0xffffff], [0xf2a0a0, 0xf2e6a8]];
  for (let i = 0; i < 46; i++) {
    const a = i * 2.39996, r = 5 + (i % 9) * .85;
    const x = Math.sin(a) * r + T.x, z = Math.cos(a) * r + T.z;
    if (stage(x, z) || nearStream(x, z, 1.8) || towerGround(x, z) > .21) continue;
    if (i % 3 === 0) addFern(THREE, kit, life, x, z, .9 + (i % 4) * .1);
    else if (i % 3 === 1) addFlowerClump(kit, life, x, z, clumps[i % 4], { count: 6, spread: .3, h: .24 });
    else for (let k = 0; k < 3; k++) {
      mesh(kit.box, matte(0xf1e8d4), x + k * .15, .07, z + (k % 2) * .1, .035, .14, .035, life);
      mesh(new THREE.SphereGeometry(.08, 7, 3, 0, Math.PI * 2, 0, Math.PI / 2), matte(k % 2 ? 0xc8964a : 0xd24a3c), x + k * .15, .13, z + (k % 2) * .1, 1, .8, 1, life);
    }
  }
  // Fallen leaves and grass tufts scattered over the grass.
  for (let i = 0; i < 40; i++) {
    const a = i * 1.618 * Math.PI, r = 3.6 + (i % 10) * .9;
    const x = Math.sin(a) * r + T.x, z = Math.cos(a) * r + T.z;
    if (nearStream(x, z, 1.4)) continue;
    if (i % 2) mesh(facet, matte([0xc8964a, 0xb8642e, 0xd8b25e][i % 3]), x, .01, z, .09, .01, .06, life).rotation.y = a;
    else for (let k = 0; k < 3; k++) mesh(kit.box, matte(0x5f8a4a), x + (k - 1) * .05, .1, z, .02, .2, .02, life).rotation.z = (k - 1) * .4;
  }
  // Small animals: rabbits, a hedgehog, a snail on the log, birds and butterflies.
  addRabbit(THREE, kit, life, -8.2, -5.2, .6);
  addRabbit(THREE, kit, life, -7.7, -5.7, 2.2, { color: 0xe8e0d4 });
  addRabbit(THREE, kit, life, 8.6, 6.2, -2.4);
  addHedgehog(THREE, kit, life, -3.4, 7.6, 1.8);
  addHedgehog(THREE, kit, life, 3.4, -6.2, -1.4);
  addSnail(THREE, kit, life, LOG.x - .2, .6, LOG.z + .1, LOG.yaw + 1.57);
  addSongbird(THREE, kit, life, T.stump.x + .3, .61, T.stump.z - .2, -1, { color: 0xc8524a, breast: 0xf0d0a0 });
  addSongbird(THREE, kit, life, P[3][0], P[3][2] * 1.2 * .7 + .02, P[3][1], 1.2, { color: 0x5a8ac8 });
  const flies = [];
  for (const [x, y, z, color] of [[-6.4, .7, 7.4, 0xf2a03a], [8.4, .8, 7.8, 0x6a9ae8], [-5.6, .9, -10.8, 0xf2e07a], [-10.6, .8, -2.2, 0xe86a9a]]) flies.push(addButterfly(THREE, kit, life, x, y, z, x, color));
  return flies;
}
