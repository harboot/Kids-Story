import { addGroup } from '../../core/geometry.js';
import { addRapunzelCottage, addStoneWell, paintFlower } from './cottage.js';
import { addBush, addButterfly, addDeer, addDuck, addFern, addFrog, addHedgehog, addRabbit, addRock, addSongbird, createSheep } from './critters.js';
import { distanceToPath } from '../../core/terrain.js';
import { createPainter } from './painted.js';
import { addValleyFarm } from './valley-farm.js';
import { addValleyTree, createValleyLand } from './valley-land.js';

// The set of scenes 7 and 9: a wide meadow in a faraway valley with Rapunzel's little
// cottage, a well, a lake with ducks, wild flowers and hills; no tower anywhere. Scene 9
// (sunrise) adds sheep and a busy little farm; scene 7 is `quiet`, before all that.
export const VALLEY = Object.freeze({
  cottage: { x: -4.4, z: -3.4, yaw: .45 },
  lake: { x: 5, z: -4.2, rx: 3.2, rz: 2 },
  sheep: [[2.4, 4.6, .8], [6, .6, -1.2], [-3.4, 3.8, 2.2]],
  flowers: { x: -1.4, z: 2.4 },
  // Low in the east, behind the meadow seen from the camera's place.
  sun: [24, 6.5, -44],
  //   x, z, height, kind (valley-land.js)
  trees: [[-9.6, -8, 5.4, 'broad'], [-12.4, 1, 5, 'birch'], [-9, 9.6, 5, 'broad'], [2, 13, 5.2, 'broad'], [11, 9, 5, 'birch'],
    [13, -1.6, 5.4, 'broad'], [10.5, -10, 5.2, 'broad'], [-1, -13, 5.8, 'birch'], [-13.5, -9.5, 4.6, 'apple'], [14, 5, 4.8, 'broad'],
    [-6.6, -8.6, 6.8, 'poplar'], [-4.6, -9.8, 7.4, 'poplar'], [-2.6, -9.2, 6.4, 'poplar'], [2.4, -10.2, 4.2, 'apple'], [3.9, -13.6, 5.6, 'broad'],
    [12.4, -7.2, 5, 'birch'], [-9.8, -4.8, 3.5, 'apple'], [-13.4, 5.6, 5.2, 'broad'], [-4.4, 12.6, 5, 'birch'], [7, 12.8, 4.2, 'apple']],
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

// Her cottage's path: a worn one to the gate, or (while the valley is quiet) a faint
// trail of trodden grass where Rapunzel walks in.
const WORN_PATH = [[6.4, 6.2], [2, 2.4], [-1.2, .4], [-2.6, -1.2], [-3.7, -2]], TRAIL = [[14, 3.4], [6.6, 1.2], [3, -.2], [.4, -.6], [-1.4, -2.5]];

/** Where grass and flowers may grow: off the water, the cottage, the paths and the props. */
function meadowOpen(x, z, path) {
  const L = V.lake, c = V.cottage;
  if (Math.hypot((x - L.x) / (L.rx + .5), (z - L.z) / (L.rz + .5)) < 1 || Math.hypot(x - c.x, z - c.z) < 3.4 || distanceToPath(path, x, z) < .7) return false;
  if (Math.hypot(x - V.flowers.x, z - V.flowers.z) < 1.1) return false;
  return !VALLEY_PROPS.some(([px, pz, r]) => Math.hypot(x - px, z - pz) < r + .1) && !V.trees.some(([tx, tz]) => Math.hypot(x - tx, z - tz) < .5);
}

/**
 * Builds the valley. `quiet` leaves out the sheep, the farm life and the sunrise disc.
 * The cottage comes in parts (`cottageParts`: walls, roof, trim) so a scene can build it up.
 */
export function createValley(THREE, scene, kit, { quiet = false } = {}) {
  const { mesh, matte, box, round, facet } = kit;
  // The patterned meadow, hills with woods, far mountains, clouds, grass and wild flowers.
  const path = quiet ? TRAIL : WORN_PATH;
  const { clouds } = createValleyLand(THREE, scene, kit, { lake: V.lake, cottage: V.cottage, path, worn: !quiet, open: (x, z) => meadowOpen(x, z, path) });

  const c = V.cottage, { cottage, cottageParts, door, pane } = addRapunzelCottage(THREE, scene, c), { trim } = cottageParts;
  const smoke = [0, 1, 2].map(i => {
    const puff = mesh(round, matte(0xe8e4dc), 0, 0, 0, .2, .2, .2, scene);
    puff.name = 'Chimney smoke';
    return { puff, phase: i / 3 };
  });
  const chimneyTop = new THREE.Vector3(.9, 3.75, -.4).applyAxisAngle(new THREE.Vector3(0, 1, 0), c.yaw).add(new THREE.Vector3(c.x, 0, c.z));
  const { lake, ducks, ripple } = addLake(THREE, scene, kit);

  const sheep = (quiet ? [] : V.sheep).map(([x, z, yaw], i) => ({ ...createSheep(THREE, kit, scene, x, z, yaw), phase: i * 1.7 }));

  // Wild flowers.
  const flowers = addGroup(THREE, scene, 'Meadow flowers', V.flowers.x, 0, V.flowers.z);
  const blooms = [];
  const ball = new THREE.SphereGeometry(1, 7, 5), stalk = new THREE.CylinderGeometry(.009, .012, 1, 5), stems = createPainter(THREE);
  for (let i = 0; i < 18; i++) {
    const a = i * 2.4, r = .12 + .16 * Math.sqrt(i) * 1.1, h = .24 + (i % 4) * .05, x = Math.cos(a) * r, z = Math.sin(a) * r;
    stems.add(stalk, 0x5a8a44, { at: [x, h / 2, z], scale: [1, h, 1] }).add(ball, 0x6f9c4e, { at: [x + .05, h * .4, z], turn: [0, 0, .7], scale: [.06, .014, .025] });
    const bloom = addGroup(THREE, flowers, 'Meadow bloom', x, h, z), head = createPainter(THREE);
    paintFlower(head, ball, 0, 0, 0, .1, [0xf2d060, 0xe86a8a, 0xffffff, 0x9a7ae0, 0xf29a4a][i % 5], i % 5 ? 0xf6e08a : 0xb8743a, true);
    head.mesh('Petals', bloom);
    blooms.push(bloom);
  }
  stems.mesh('Flower stalks', flowers);
  addLakeside(THREE, scene, kit);
  // Trees round the edge, and the rising sun.
  const trees = addGroup(THREE, scene, 'Valley trees');
  V.trees.forEach(([x, z, h, kind]) => addValleyTree(THREE, kit, trees, x, z, h, kind));
  if (!quiet) {
    const sun = addGroup(THREE, scene, 'Rising sun', ...V.sun);
    mesh(new THREE.CircleGeometry(4, 18), new THREE.MeshBasicMaterial({ color: 0xffd47a, fog: false }), 0, 0, 0, 1, 1, 1, sun);
    sun.lookAt(0, 3, 0);
  }
  // Birds flying high over the meadow.
  const birds = addGroup(THREE, scene, 'Flying birds', 0, 9, -8);
  const flock = Array.from({ length: 5 }, (_, i) => {
    const bird = addGroup(THREE, birds, 'Bird', -Math.abs(i - 2) * .9, (i % 2) * .3, (i - 2) * 1.1, Math.PI / 2);
    mesh(round, matte(0x4a4038), 0, 0, 0, .05, .05, .17, bird);
    return [-1, 1].map(side => {
      const wing = addGroup(THREE, bird, 'Bird wing', side * .03, .02, 0);
      mesh(round, matte(0x5a4e44), side * .17, 0, .02, .18, .015, .07, wing);
      mesh(round, matte(0x4a4038), side * .38, 0, -.03, .13, .012, .04, wing);
      return { wing, side, phase: i * 1.3 };
    });
  }).flat();
  const flyBirds = time => {
    birds.position.x = -18 + ((time * 1.6) % 40);
    flock.forEach(({ wing, side, phase }) => { wing.rotation.z = side * (.12 + .5 * Math.sin(time * 5 + phase)); });
  };
  const { well, bucket } = addStoneWell(THREE, scene, VALLEY_PROPS[10][0], VALLEY_PROPS[10][1]);
  const life = quiet ? addWildLife(THREE, scene, kit) : addValleyFarm(THREE, scene, kit, { cottage, props: VALLEY_PROPS, ground: valleyGround, lake: V.lake });
  return { cottage, cottageParts, door, pane, smoke, chimneyTop, lake, ducks, ripple, sheep, flowers, blooms, flyBirds, clouds, well, bucket, ...life };
}

// The lake: clear shallows, deeper blue in the middle, glints that come and go, and a family of ducks.
function addLake(THREE, scene, kit) {
  const L = V.lake, lake = addGroup(THREE, scene, 'Valley lake', L.x, 0, L.z), water = createPainter(THREE);
  [[1.06, 0xc2b48c], [1, 0x9fd0d4], [.9, 0x86c0cc], [.74, 0x6eadc4], [.52, 0x5a9abb]].forEach(([k, color], i) => {
    const shape = new THREE.CircleGeometry(1, 40), at = shape.attributes.position;
    for (let n = 1; n < at.count; n++) { const a = Math.atan2(at.getY(n), at.getX(n)), r = k * (1 + .03 * Math.sin(a * 3 + i) + .02 * Math.sin(a * 5)); at.setXY(n, Math.cos(a) * r, Math.sin(a) * r); }
    water.add(shape, color, { at: [0, .004 + i * .006, 0], turn: [-Math.PI / 2, 0, 0], scale: [L.rx, L.rz, 1] });
  });
  water.mesh('Lake water', lake);
  const glints = [0, 1].map(set => {
    const light = createPainter(THREE), drop = new THREE.CircleGeometry(1, 8);
    for (let i = 0; i < 9; i++) { const a = i * 2.4 + set, r = .2 + .075 * i; light.add(drop, 0xffffff, { at: [Math.cos(a) * L.rx * r, .036, Math.sin(a) * L.rz * r], turn: [-Math.PI / 2, 0, 0], scale: [.2 + .05 * (i % 3), .018, 1] }); }
    return light.mesh('Water glints', lake, { transparent: true, opacity: .5, depthWrite: false });
  });
  const ducks = addGroup(THREE, lake, 'Lake ducks', 0, .01, 0);
  [[0, 1.25, {}], [-.45, 1.2, { small: true }], [-.72, 1.3, { small: true }], [-.98, 1.16, { small: true }], [2.9, 1.1, { drake: true }]].forEach(([a, r, kind]) => addDuck(THREE, kit, ducks, Math.cos(a) * r, 0, -Math.sin(a) * r, a + Math.PI, kind));
  return { lake, ducks, ripple(time) { glints.forEach((glint, i) => { glint.material.opacity = .15 + .4 * Math.sin(time * .9 + i * Math.PI / 2) ** 2; glint.position.x = .08 * Math.sin(time * .4 + i); }); } };
}

// The lake's edge: stones, reeds and lily pads.
function addLakeside(THREE, scene, kit) {
  const { mesh, matte, box, facet, round } = kit, L = V.lake;
  const side = addGroup(THREE, scene, 'Lakeside');
  for (let i = 0; i < 22; i++) {
    const a = i * .2856 + .1 * Math.sin(i * 5), s = .1 + .09 * ((i * .618) % 1);
    mesh(facet, matte([0x9c968a, 0x87827a, 0xb2aa9a][i % 3]), L.x + Math.cos(a) * (L.rx + .18), s * .35, L.z + Math.sin(a) * (L.rz + .18), s * 1.3, s * .8, s, side).rotation.y = i;
  }
  const spike = new THREE.ConeGeometry(1, 1, 3);
  for (const [a, count] of [[-2.7, 9], [-2.2, 7], [-.4, 9], [.15, 6]]) for (let k = 0; k < count; k++) {
    const x = L.x + Math.cos(a) * L.rx + Math.cos(k * 2.4) * .28, z = L.z + Math.sin(a) * L.rz + Math.sin(k * 2.4) * .24, h = .7 + (k % 3) * .2;
    mesh(spike, matte(k % 2 ? 0x6f9444 : 0x88a852), x, h / 2, z, .035, h, .035, side).rotation.z = .1 * Math.sin(k);
    if (k % 3 === 0) { mesh(box, matte(0x7d8f4a), x + .05, .5, z, .02, 1, .02, side); mesh(box, matte(0x6a4a2e), x + .05, 1, z, .06, .22, .06, side); }
  }
  for (const [x, z, bloom] of [[3.7, -5.1, 1], [4.1, -4.8, 0], [6.6, -3.6, 1], [6.2, -3.3, 0], [3.4, -3.8, 0]]) {
    mesh(new THREE.CylinderGeometry(.24, .24, .02, 9, 1, false, .4, Math.PI * 2 - .5), matte(bloom ? 0x5f9a52 : 0x74aa58), x, .045, z, 1, 1, 1, side).rotation.y = x * 3;
    if (bloom) { for (let k = 0; k < 5; k++) mesh(round, matte(0xf8dce8), x + Math.cos(k * 1.26) * .07, .09, z + Math.sin(k * 1.26) * .07, .055, .035, .055, side); mesh(round, matte(0xf6d24a), x, .11, z, .035, .03, .035, side); }
  }
}

// What is taller in the quiet valley only: [x, z, radius, height].
export const WILD_PROPS = Object.freeze([
  [5.8, 4.4, 1, 1], [-6.9, 2.6, .9, .9], // fallen log, mossy boulders
  [8.4, 5.9, .9, 1.7], [9.5, 6.6, .7, 1.2], // a doe and her fawn
  [-8, -1.8, .8, 1.2], [-6.9, -6.4, .8, 1.2], [.9, -7.6, .8, 1.2], [9, -1.2, .8, 1.2], [-5.6, 6.6, .8, 1.2], // bushes
]);

// The valley before anyone lives in it: a fallen log, boulders, bushes and wild animals.
function addWildLife(THREE, scene, kit) {
  const { mesh, matte, round, facet } = kit;
  const wild = addGroup(THREE, scene, 'Wild valley'), W = WILD_PROPS;
  const log = addGroup(THREE, wild, 'Fallen log', W[0][0], .24, W[0][1], .5);
  mesh(new THREE.CylinderGeometry(.22, .27, 1.9, 9), matte(0x73583f), 0, 0, 0, 1, 1, 1, log).rotation.z = Math.PI / 2;
  mesh(new THREE.CylinderGeometry(.2, .2, .02, 9), matte(0xc9a97c), -.96, 0, 0, 1, 1, 1, log).rotation.z = Math.PI / 2;
  for (let k = 0; k < 4; k++) mesh(facet, matte(k % 2 ? 0x6d8f48 : 0x7da054), -.6 + k * .4, .2, .04, .24, .07, .16, log);
  for (const [x, s] of [[-.3, 1], [-.12, .7], [.5, .85]]) { mesh(round, matte(0xf0e6d2), x, .27, .16, .03 * s, .09 * s, .03 * s, log); mesh(round, matte(0xc8553f), x, .36, .16, .09 * s, .05 * s, .09 * s, log); }
  for (const [dx, dz, s] of [[0, 0, .95], [.7, .35, .55], [-.5, .5, .45]]) addRock(kit, wild, W[1][0] + dx, W[1][1] + dz, s, dx * 3, { moss: 0x7a9a50 });
  for (const [x, z, s] of [[2.6, 1.9, .3], [8.7, -6.4, .5], [-2.6, 5.6, .42], [.9, 6.8, .5], [2.1, -7, .36], [-10.8, 3.2, .6]]) addRock(kit, wild, x, z, s, x, { moss: 0x7a9a50 });
  addDeer(THREE, kit, wild, W[2][0], W[2][1], -1.9);
  addDeer(THREE, kit, wild, W[3][0], W[3][1], -1.4, { scale: .65 });
  W.slice(4).forEach(([x, z], i) => addBush(kit, wild, x, z, .55, [0x5f8a42, 0x6d9448, 0x557e3e][i % 3], i % 2 ? [0xf6e8ee, 0xf2bccb] : [0xd24a4a, 0xe8743a]));
  for (const [x, z] of [[-6.2, 3.3], [-7.6, 3.2], [6.8, 4.9], [.2, -6.9], [-7.5, -5.8], [9.7, -2.2]]) addFern(THREE, kit, wild, x, z, 1.15, 0x6a9046);
  addHedgehog(THREE, kit, wild, 5.1, 3.5, -2.2);
  addRabbit(THREE, kit, wild, -5.4, 4.2, 2.2);
  addFrog(THREE, kit, wild, 4.1, .055, -4.8, .6);
  addSongbird(THREE, kit, wild, W[0][0] - .5, .46, W[0][1] + .3, -2.4);
  for (const [x, z, color] of [[-1.1, 2.6, 0xf2a03a], [2.9, 2.2, 0x6a9ae8], [-3.2, 3.4, 0xf2e07a]]) addButterfly(THREE, kit, wild, x, .6, z, x * 2, color);
  return {};
}
