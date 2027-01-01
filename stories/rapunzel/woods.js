import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { distanceToPath, hash2, pickTone, waves } from '../../core/terrain.js';
import { addBush, addButterfly, addDeer, addDuck, addFern, addFlowerClump, addFrog, addHedgehog, addRabbit, addRock, addSnail, addSongbird } from './critters.js';
import { addPines, addUndergrowth } from './clearing-nature.js';
import { addWoodsGround } from './ground.js';
import { createPainter } from './painted.js';
import { TOWER } from './tower.js';
import { addTower } from './tower-build.js';
import { addLeafyTree, scatter } from './valley-land.js';
import { addBridge, addStream } from './woods-bridge.js';

// Scene 3's set: a forest road crossing a clear stream on a humped stone bridge, at
// midday with light through the leaves. The stream runs along x; the bridge spans it
// along z at x = 0. Far away to the north-east the tower's roof shows above the trees.
export const WOODS = Object.freeze({
  stream: { z: -1.5, width: 2.4 },
  bridge: { from: -3.6, to: .6, rise: .72, width: 1.7 },
  rabbit: { x: -3.6, z: 2.2 }, ducks: { x: 3.6, z: -1.3 }, fish: { x: -2.2, z: -1.6 }, flowers: { x: 4.6, z: .55 },
  // The dirt road: to the bridge from both sides, and on through the wood to the tower.
  road: [[[0, 9.6], [0, .2]], [[0, -3.2], [0, -14]], [[.4, 1.8], [3.4, 2], [5.4, 2.9], [8, 4.3], [12, 4.7], [20, 4], [30, 2]]],
  farTower: { x: 30, z: -8 },
  // Trees this close to the tower are pines, as round it in scenes 2 and 4.
  towerWood: 22,
  trees: [[-6.5, -6, 5], [-3.2, -8.4, 5.6], [3.6, -7.6, 5.2], [7.2, -4.8, 4.6], [-8.2, 1.2, 4.8], [8.4, 2.2, 5],
    [-7.6, 8, 4.6], [5.6, 7.6, 4.4], [-.2, 11.4, 5], [10.6, -9.4, 5.4], [-11, -4, 5.2], [11.6, 6.4, 4.8], [-10.4, 9.8, 5]],
  // A denser ring further out (a gap to the east lets the far tower show).
  backTrees: Object.freeze(Array.from({ length: 22 }, (_, i) => {
    const a = i * 2.39996 + .4, r = 14.5 + (i % 4) * 1.6;
    return [Math.sin(a) * r, Math.cos(a) * r, 4.6 + (i % 3) * .7];
  }).filter(([x, z]) => !(x > 8 && Math.abs(z + 2) < 6))),
});
const W = WOODS, TOWER_SIZE = { ...TOWER, x: 0, z: 0 };
// The busier wood's taller props, [x, z, radius, height], away from the road, the
// bridge and the camera's corner of the bank.
export const WOODS_PROPS = Object.freeze([
  [11.2, 2.1, .9, 1.2], // a deer drinking from the stream
  [-7.4, -3, .5, 1.1], // a heron wading
  [-1.7, -5.2, .35, 1.5], // a signpost by the road
  [-9.4, 4.6, .9, 1.1], [9.8, -4.6, .9, 1.1], [-5.2, -10.2, .9, 1.1], [4.2, 9.4, .9, 1.1], [-12.4, -6.4, .9, 1.1], // berry and flowering bushes
  [-9.8, -.4, .9, .9], [7.6, -7.4, .8, .8], // boulders
]);

/** The bridge deck's height at z (0 off the bridge). */
export function bridgeHeight(z) {
  const { from, to, rise } = W.bridge;
  if (z <= from || z >= to) return 0;
  return rise * Math.sin(Math.PI * (z - from) / (to - from));
}

/** The height the camera must clear at (x, z). */
export function woodsGround(x, z) {
  if (Math.abs(x) < W.bridge.width / 2 + .25 && z > W.bridge.from && z < W.bridge.to) return bridgeHeight(z) + .7;
  for (const [tx, tz, h] of [...W.trees, ...W.backTrees]) if (Math.hypot(x - tx, z - tz) < 1.8) return h + 1;
  for (const [px, pz, r, h] of WOODS_PROPS) if (Math.hypot(x - px, z - pz) < r) return h;
  return .2;
}

/** The stream's centre line at x: straight under the bridge, winding away from it. */
export function streamZ(x) {
  const k = Math.min(1, Math.max(0, (Math.abs(x) - 2.5) / 5));
  return W.stream.z + 1.8 * Math.sin(x * .13) * k * k * (3 - 2 * k);
}

/** The wood's floor rises outside, except along the stream, with a low hill under the tower. */
export function woodsHeight(x, z) {
  const ease = k => { const u = Math.max(0, Math.min(1, k)); return u * u * (3 - 2 * u); };
  const r = Math.hypot(x, z), dry = ease((Math.abs(z - streamZ(x)) - 2.2) / 7);
  const hill = 3.2 * Math.exp(-(((x - W.farTower.x - 2) / 9) ** 2) - ((z - W.farTower.z + 3) / 8) ** 2);
  return dry * (ease((r - 22) / 18) * (2.6 + 3.4 * waves(x * .5, z * .5)) + ease((r - 20) / 6) * hill);
}

export function createWoods(THREE, scene, kit) {
  const { mesh, matte, box, round, facet } = kit;
  const land = addGroup(THREE, scene, 'Forest road and stream');
  const S = W.stream;
  addWoodsGround(THREE, land, { road: W.road, streamZ, width: S.width, height: woodsHeight });
  const { stream, flow } = addStream(THREE, scene, kit, { streamZ, width: S.width, x0: -46, x1: 46 });
  const bridge = addBridge(THREE, scene, { ...W.bridge, z: S.z, height: bridgeHeight }), moss = matte(0x6d8d50);

  // Oaks and birches by the road, a denser ring behind them, and the wood that goes on over
  // the rising ground to the horizon. Round the tower the trees are pines.
  const trees = addGroup(THREE, scene, 'Forest trees');
  const byTower = (x, z) => Math.hypot(x - W.farTower.x, z - W.farTower.z) < W.towerWood, pines = [];
  [...W.trees, ...W.backTrees].forEach(([x, z, h], i) => (byTower(x, z) ? pines.push([x, z, h * 1.3])
    : addLeafyTree(THREE, kit, trees, x, 0, z, h * 1.3, i % 4 === 3 ? 'birch' : 'broad', 'Forest tree')));
  const crowns = [], firs = [];
  for (let i = 0; i < 620; i++) {
    const a = i * 2.39996, r = 20 + 28 * Math.sqrt((i + .5) / 620), x = Math.cos(a) * r, z = Math.sin(a) * r, h = hash2(x, z);
    if (Math.abs(x) > 48 || Math.abs(z) > 48 || Math.abs(z - streamZ(x)) < 3 || distanceToPath([[6, 0], [W.farTower.x, W.farTower.z + 2]], x, z) < 2.6 || Math.hypot(x - W.farTower.x, z - W.farTower.z) < 3.6) continue;
    const size = 1.5 + 1.1 * h, y = woodsHeight(x, z);
    if (byTower(x, z) || hash2(z, x) < .25) { if (i % 2) pines.push([x, z, 5 + 3 * h]); continue; }
    crowns.push([x, y + size * 1.25, z, size, size * 1.1, size, h * 6, pickTone([0x5a7f40, 0x689047, 0x779f50, 0x8cad59], hash2(x + 3, z))]);
    firs.push([x, y + size * .3, z, .16, size, .16, 0, 0x6a5140]);
  }
  scatter(THREE, trees, new THREE.IcosahedronGeometry(1, 1), 'Far crowns', crowns);
  scatter(THREE, trees, new THREE.CylinderGeometry(1, 1.3, 1, 5), 'Far trunks', firs);
  addPines(THREE, trees, 'Pines round the tower', pines, { tiers: 5, sides: 8, height: woodsHeight });
  addUndergrowth(THREE, land, { count: 1800, inner: 1.6, radius: 17, grass: [0x6d9450, 0x7ca258, 0x8fb263, 0xa3be6c], blooms: [0xf2d060, 0xffffff, 0xe86a8a, 0x9a8ae0],
    open: (x, z) => Math.min(...W.road.map(line => distanceToPath(line, x, z))) > .95 && Math.abs(z - streamZ(x)) > S.width / 2 + .25 && !(Math.abs(x) < 1.3 && z > W.bridge.from - .2 && z < W.bridge.to + .2),
    stage: (x, z) => Math.hypot(x + 1.9, z - 4.3) < 2 });
  // Undergrowth: ferns, bushes, mossy rocks, mushrooms and a fallen log.
  const greens = [matte(0x4f7a42), matte(0x5d8a4a), matte(0x46703c)];
  for (let i = 0; i < 26; i++) {
    const a = i * 1.7, r = 6.2 + (i % 5) * 1.1, x = Math.sin(a) * r, z = Math.cos(a) * r + .5;
    if (Math.abs(z - streamZ(x)) < 2 || (Math.abs(x) < 1.6 && z > -9)) continue;
    mesh(round, greens[i % 3], x, .35, z, .7, .5, .6, land);
    for (let k = 0; k < 3; k++) mesh(new THREE.ConeGeometry(.16, .55, 4), greens[(i + k) % 3], x + .5 + k * .18, .2, z - .35 + k * .2, 1, 1, 1, land).rotation.z = (k - 1) * .5;
  }
  for (const [x, z, sx] of [[-4.6, 4.8, .5], [5.4, 4.6, .4], [-6, -3.6, .55], [4.8, -5, .45], [-2.6, -7.2, .35]]) {
    mesh(facet, matte(0x8f8a80), x, .2, z, sx, sx * .7, sx * .8, land);
    mesh(round, moss, x, .2 + sx * .6, z, sx * .7, .08, sx * .6, land);
  }
  for (const [x, z] of [[-4.2, 5.4], [5.9, 4.1], [-5.5, -4.2]]) for (let k = 0; k < 3; k++) {
    mesh(box, matte(0xf1e8d4), x + k * .16, .08, z + (k % 2) * .12, .04, .16, .04, land);
    mesh(new THREE.SphereGeometry(.09, 7, 3, 0, Math.PI * 2, 0, Math.PI / 2), matte(k % 2 ? 0xd24a3c : 0xe08a3c), x + k * .16, .15, z + (k % 2) * .12, 1, .8, 1, land);
  }
  const log = addGroup(THREE, scene, 'Fallen log', -6.4, 0, 3.2, .5);
  mesh(new THREE.CylinderGeometry(.26, .3, 2.4, 9), matte(0x6a5444), 0, .26, 0, 1, 1, 1, log).rotation.z = Math.PI / 2;
  mesh(new THREE.CylinderGeometry(.24, .24, .02, 9), matte(0xc9a36e), 1.21, .26, 0, 1, 1, 1, log).rotation.z = Math.PI / 2;
  for (let i = 0; i < 3; i++) mesh(round, moss, -.7 + i * .6, .5, .04, .28, .08, .2, log);

  // The tower far away above the trees, pale in the haze, with birds circling its roof.
  const far = addGroup(THREE, scene, 'Far tower', W.farTower.x, woodsHeight(W.farTower.x, W.farTower.z) - .2, W.farTower.z, -1.1);
  addTower(THREE, far, kit, TOWER_SIZE, { windowLight: 0xffe6b0, roomGlow: 0xe8c08a });
  const birds = addGroup(THREE, far, 'Tower birds', 0, 14, 0);
  const birdList = [0, 1, 2].map(i => {
    const bird = addGroup(THREE, birds, 'Tower bird');
    for (const side of [-1, 1]) mesh(box, matte(0x4a4658), side * .22, 0, 0, .45, .04, .12, bird).rotation.z = side * .35;
    return { bird, phase: i * 2.1 };
  });

  // A rabbit by a burrow.
  const rabbit = addGroup(THREE, scene, 'Rabbit by its burrow', W.rabbit.x, 0, W.rabbit.z, .8);
  const bunny = addRabbit(THREE, kit, rabbit, 0, 0, 0);
  bunny.scale.setScalar(1.35);
  mesh(round, matte(0x6b5843), -.55, .05, -.35, .38, .17, .32, rabbit);
  mesh(round, matte(0x2f261f), -.45, .08, -.2, .17, .13, .16, rabbit);

  // Ducks paddling on the stream.
  const ducks = addGroup(THREE, scene, 'Duck family', W.ducks.x, -.03, streamZ(W.ducks.x));
  const duckList = [0, 1, 2].map(i => {
    const duck = addDuck(THREE, kit, ducks, -i * .55, 0, (i % 2) * .2, 1.57, { small: i > 0, drake: !i });
    return duck;
  });

  // A fish that leaps from the stream.
  const fish = addGroup(THREE, scene, 'Leaping fish', W.fish.x, 0, W.fish.z);
  const scales = createPainter(THREE), lump = new THREE.SphereGeometry(1, 10, 7);
  scales.add(lump, (x, y) => (y > .2 ? 0x8a93b8 : y < -.3 ? 0xf0dcd8 : 0xd29aa8), { scale: [.065, .1, .23] });
  for (const side of [-1, 1]) {
    scales.add(lump, 0xb0809a, { at: [0, side * .07, -.27], turn: [side * .7, 0, 0], scale: [.014, .035, .1] });
    scales.add(lump, 0xb0809a, { at: [side * .065, -.03, .05], turn: [0, side * -.6, .4], scale: [.05, .012, .035] });
    scales.add(lump, 0x1e1a18, { at: [side * .05, .02, .15], scale: [.012, .016, .016] });
  }
  scales.add(lump, 0x8a93b8, { at: [0, .11, -.02], turn: [-.4, 0, 0], scale: [.01, .05, .08] });
  scales.mesh('Fish scales', fish);
  fish.visible = false;

  // Wild flowers with butterflies.
  const flowerBed = addGroup(THREE, scene, 'Wild flowers', W.flowers.x, 0, W.flowers.z);
  for (let i = 0; i < 12; i++) {
    const a = i * 2.1, r = .2 + (i % 4) * .18;
    mesh(box, matte(0x5a8a44), Math.cos(a) * r, .15, Math.sin(a) * r, .02, .3, .02, flowerBed);
    mesh(round, matte([0xf2d060, 0xe86a8a, 0xffffff, 0x9a7ae0][i % 4]), Math.cos(a) * r, .32, Math.sin(a) * r, .06, .05, .06, flowerBed);
  }
  const butterflies = [0, 1].map(i => {
    const fly = addGroup(THREE, flowerBed, 'Butterfly');
    const wings = [-1, 1].map(side => {
      const wing = addGroup(THREE, fly, 'Butterfly wing');
      mesh(box, matte(i ? 0xf2a03a : 0x6a9ae8), side * .07, 0, 0, .13, .01, .1, wing);
      return wing;
    });
    return { fly, wings, phase: i * 3 };
  });
  const wanderers = addWoodsLife(THREE, scene, kit);
  // The whole set is still: everything that shares a group becomes one mesh.
  mergeColoredParts(THREE, scene);
  return { wanderers, flow, stream, bridge, rabbit, bunny, ducks, duckList, fish, flowerBed, butterflies, birds: birdList };
}

// The busier wood (user, 2026-12-19): a deer drinking, a heron, frogs on the lily pads,
// dragonflies, rocks in the water, a signpost, bushes, ferns, flowers and small animals.
function addWoodsLife(THREE, scene, kit) {
  const { mesh, matte, box, round, facet } = kit;
  const life = addGroup(THREE, scene, 'Woods life');
  const P = WOODS_PROPS, S = W.stream;
  const offRoad = (x, z) => Math.min(...W.road.map(line => distanceToPath(line, x, z))) > 1.15 && !(Math.abs(x) < 1.5 && z > W.bridge.from - .3 && z < W.bridge.to + .3);
  const onBank = (x, z) => Math.abs(z - streamZ(x)) < S.width / 2 + .3;

  addDeer(THREE, kit, life, P[0][0], P[0][1], Math.PI, { drinking: true });
  // The heron: long legs in the water, an S neck and a dagger bill.
  const heron = addGroup(THREE, life, 'Heron', P[1][0], 0, P[1][1], .9);
  const grey = matte(0x9aa4b0), pale = matte(0xe8ecf0);
  for (const side of [-1, 1]) mesh(box, matte(0xc8a050), side * .05, .25, 0, .025, .5, .025, heron);
  mesh(round, grey, 0, .62, 0, .14, .14, .26, heron);
  mesh(box, pale, 0, .82, .14, .05, .3, .05, heron).rotation.x = .35;
  mesh(round, pale, 0, .98, .2, .06, .06, .08, heron);
  mesh(box, matte(0x2a2a32), 0, 1, .16, .02, .02, .14, heron).rotation.x = -.3;
  mesh(facet, matte(0xe0a43c), 0, .97, .33, .02, .02, .1, heron);
  // Frogs on the bare lily pads, dragonflies and stones in the stream.
  for (const [x, dz, yaw] of [[-6.3, -.3, 1], [5.2, -.6, -2], [-9.4, .2, 2.6]]) addFrog(THREE, kit, life, x, .04, streamZ(x) + dz, yaw);
  for (const [x, dz, y, color] of [[-4.4, .3, .5, 0x3a8ad8], [3.2, -.4, .45, 0x4ac8a0], [7.6, .5, .55, 0x3a8ad8], [-11, -.2, .5, 0xd84a6a]]) {
    const fly = addGroup(THREE, life, 'Dragonfly', x, y, streamZ(x) + dz, x);
    mesh(box, matte(color), 0, 0, 0, .02, .02, .16, fly);
    for (const side of [-1, 1]) mesh(box, matte(0xdaf0f8), side * .07, .005, .02, .12, .005, .035, fly);
  }
  const foam = new THREE.MeshBasicMaterial({ color: 0xeefcff });
  for (const [x, dz, s] of [[-3.4, .4, .3], [-2.7, -.5, .22], [3.4, .5, .26], [4.4, -.3, .32], [-14, .2, .35], [12.6, -.4, .3]]) {
    mesh(facet, matte(0x8d877b), x, .06, streamZ(x) + dz, s, s * .5, s * .8, life);
    mesh(round, foam, x - s * .9, .025, streamZ(x) + dz, s * .5, .01, s * .7, life);
  }
  // A signpost by the road pointing the way to the tower.
  const [sx, sz] = P[2];
  mesh(box, matte(0x5e4434), sx, .75, sz, .08, 1.5, .08, life);
  for (const [y, yaw] of [[1.3, Math.PI / 2 - .3], [1.05, -Math.PI / 2 + .2]]) {
    const board = addGroup(THREE, life, 'Signpost board', sx, y, sz, yaw);
    mesh(box, matte(0x8a6544), .3, 0, 0, .6, .14, .03, board);
    mesh(new THREE.ConeGeometry(.1, .14, 3), matte(0x8a6544), .66, 0, 0, 1, 1, .3, board).rotation.z = -Math.PI / 2;
  }
  // Bushes, boulders and a songbird on each.
  P.slice(3, 8).forEach(([x, z], i) => addBush(kit, life, x, z, .62, [0x4f7d48, 0x568a4c, 0x46703c][i % 3], [[0xd24a4a], [0x3a5f9a], [0xf2f0e6, 0xf6d0e0], [0xf2d060], [0xe86a9a]][i]));
  P.slice(8).forEach(([x, z, r, h], i) => { addRock(kit, life, x, z, h * 1.2, i + .6); addRock(kit, life, x + r * .7, z + r * .5, h * .55, i, { moss: 0 }); });
  addSongbird(THREE, kit, life, P[8][0], P[8][3] * 1.2 * .7 + .02, P[8][1], 1.4, { color: 0xc8524a, breast: 0xf0d0a0 });
  addSongbird(THREE, kit, life, W.bridge.width / 2 - .08, bridgeHeight(-3.1) + .45, -3.1, Math.PI / 2, { color: 0x5a8ac8 });
  // Flowers along both banks and in the glades, ferns under the trees, more toadstools.
  const clumps = [[0x8ab0f0, 0xffffff], [0xf2d060, 0xffffff], [0xe86a8a, 0xf6c6dc], [0x9a7ae0, 0xf2f0e6]];
  for (let i = 0; i < 30; i++) {
    const x = -15 + i * 1.03 + (i % 3) * .3, side = i % 2 ? 1 : -1, z = streamZ(x) + side * (S.width / 2 + .7 + (i % 4) * .25);
    if (Math.abs(x) < 1.8 || !offRoad(x, z) || woodsGround(x, z) > .21) continue;
    addFlowerClump(kit, life, x, z, clumps[i % 4], { count: 5, spread: .25, h: .28 });
  }
  for (let i = 0; i < 40; i++) {
    const a = i * 2.39996, r = 4 + (i % 10) * .9, x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (!offRoad(x, z) || onBank(x, z) || woodsGround(x, z) > .21) continue;
    if (i % 4 === 0) addFern(THREE, kit, life, x, z, 1);
    else if (i % 4 === 3) for (let k = 0; k < 3; k++) {
      mesh(box, matte(0xf1e8d4), x + k * .15, .07, z + (k % 2) * .1, .035, .14, .035, life);
      mesh(new THREE.SphereGeometry(.08, 7, 3, 0, Math.PI * 2, 0, Math.PI / 2), matte(k % 2 ? 0xc8964a : 0xd24a3c), x + k * .15, .13, z + (k % 2) * .1, 1, .8, 1, life);
    }
    else addFlowerClump(kit, life, x, z, clumps[(i + 1) % 4], { count: 6, spread: .3, h: .24 });
  }
  // Small animals: rabbits, a hedgehog, a snail on the log, a squirrel, butterflies.
  addRabbit(THREE, kit, life, -4.8, 7.4, -.8, { color: 0xe8e0d4 });
  addRabbit(THREE, kit, life, 6.4, 5.6, 2.6);
  addHedgehog(THREE, kit, life, -5.4, 6.2, 1.2);
  addHedgehog(THREE, kit, life, 5.6, -4.4, -2);
  addSnail(THREE, kit, life, -6.6, .52, 3.1, 2);
  const squirrel = addGroup(THREE, life, 'Squirrel', -6.1, .52, 3.4, 1.2);
  const red = matte(0xb8642e);
  mesh(round, red, 0, .12, 0, .08, .12, .08, squirrel);
  mesh(round, red, 0, .26, .03, .06, .06, .06, squirrel);
  for (const side of [-1, 1]) mesh(new THREE.ConeGeometry(.02, .05, 4), red, side * .03, .32, .02, 1, 1, 1, squirrel);
  mesh(round, matte(0xc8743a), 0, .18, -.1, .07, .18, .05, squirrel);
  const flies = [];
  for (const [x, y, z, color] of [[-4.2, .7, 6, 0xf2e07a], [5.8, .8, 6.4, 0xe86a9a], [-8.6, .9, -5.8, 0x6a9ae8], [9.4, .7, -2.6, 0xf2a03a]]) flies.push(addButterfly(THREE, kit, life, x, y, z, x, color));
  return flies;
}
