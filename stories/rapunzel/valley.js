import { addGroup } from '../../core/geometry.js';
import { addBush, addButterfly, addCat, addChick, addDeer, addFern, addFlowerClump, addFrog, addGoat, addHedgehog, addHen, addRabbit, addRock, addSongbird } from './critters.js';
import { distanceToPath } from '../../core/terrain.js';
import { addValleyTree, createValleyLand, valleyHeight } from './valley-land.js';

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

  // Rapunzel's little cottage: stone walls, a turf roof with flowers, a round door.
  const c = V.cottage;
  const cottage = addGroup(THREE, scene, 'Rapunzel’s cottage', c.x, 0, c.z, c.yaw);
  const walls = addGroup(THREE, cottage, 'Cottage walls'), roof = addGroup(THREE, cottage, 'Cottage roof'), trim = addGroup(THREE, cottage, 'Cottage trim');
  addCottageWalls(THREE, kit, walls);
  addCottageRoof(THREE, kit, roof);
  addCottageTrim(THREE, kit, trim);
  // The round-topped plank door, hinged on its left side.
  const door = addGroup(THREE, cottage, 'Cottage door', -.92, 0, 1.33);
  const arch = new THREE.CylinderGeometry(.42, .42, .06, 14, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2);
  mesh(arch, matte(0x8a5a38), .42, 1.1, 0, 1, 1, 1, door);
  mesh(box, matte(0x8a5a38), .42, .55, 0, .84, 1.1, .06, door);
  for (const x of [.14, .42, .7]) mesh(box, matte(0x6e4630), x, .62, .035, .02, 1.2, .01, door);
  for (const y of [.3, 1]) mesh(box, matte(0x3f3a3a), .38, y, .04, .66, .05, .02, door);
  mesh(round, matte(0xd6aa55), .72, .66, .07, .035, .035, .035, door);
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
  addLakeside(THREE, scene, kit);
  // Trees round the edge, and the rising sun.
  const trees = addGroup(THREE, scene, 'Valley trees');
  V.trees.forEach(([x, z, h, kind]) => addValleyTree(THREE, kit, trees, x, z, h, kind));
  if (!quiet) {
    const sun = addGroup(THREE, scene, 'Rising sun', ...V.sun);
    mesh(new THREE.CircleGeometry(4, 18), new THREE.MeshBasicMaterial({ color: 0xffd47a, fog: false }), 0, 0, 0, 1, 1, 1, sun);
    sun.lookAt(0, 3, 0);
  }
  // A little garden in front of the cottage: a picket fence and rows of flowers, and
  // a lit window.
  const garden = addGroup(THREE, trim, 'Cottage garden', 0, 0, 2.3);
  // The fence is open where the path comes in.
  for (let i = 0; i < 9; i++) if (i !== 5 && i !== 6) mesh(box, matte(0xf1e8d8), -1.6 + i * .4, .3, .55, .08, .6, .05, garden);
  for (const [x, w] of [[-.8, 1.7], [1.4, .5]]) mesh(box, matte(0xf1e8d8), x, .45, .55, w, .06, .04, garden);
  for (let i = 0; i < 14; i++) {
    const x = -1.5 + (i % 7) * .5, z = i < 7 ? -.2 : .2;
    if (x > .3 && x < 1.1) continue; // the path
    mesh(round, matte(0x5a8a44), x, .12, z, .14, .12, .14, garden);
    mesh(round, matte([0xf06a8a, 0xf2d060, 0xb88ad8, 0xffffff][i % 4]), x, .26, z, .07, .06, .07, garden);
  }
  // Birds flying high over the meadow.
  const birds = addGroup(THREE, scene, 'Flying birds', 0, 9, -8);
  for (let i = 0; i < 4; i++) {
    const bird = addGroup(THREE, birds, 'Bird', i * 1.4 - 2, (i % 2) * .6, i * .5);
    for (const side of [-1, 1]) mesh(box, matte(0x4a4038), side * .14, 0, 0, .28, .03, .07, bird).rotation.z = side * .35;
  }
  const { well, bucket } = addValleyWell(THREE, scene, kit);
  const life = quiet ? addWildLife(THREE, scene, kit) : addValleyLife(THREE, scene, kit, cottage);
  return { cottage, cottageParts: { walls, roof, trim }, door, smoke, chimneyTop, lake, ducks, sheep, flowers, blooms, birds, clouds, well, bucket, ...life };
}

// The cottage: field-stone walls with timber corners and gables, a thick turf roof with
// flowers, and (its trim) framed windows with shutters, a flower box and a climbing rose.
function addCottageWalls(THREE, kit, walls) {
  const { mesh, matte, box, facet } = kit;
  const plaster = matte(0xd9ccb0), timber = matte(0x6a4c36), stones = [matte(0xb3a78f), matte(0xa3977f), matte(0xc2b69e)];
  mesh(box, plaster, 0, 1, 0, 3, 2, 2.6, walls);
  const gable = new THREE.Shape();
  gable.moveTo(-1.24, 0); gable.lineTo(1.24, 0); gable.lineTo(0, .92); gable.closePath();
  mesh(new THREE.ExtrudeGeometry(gable, { depth: 3, bevelEnabled: false }).rotateY(Math.PI / 2), plaster, -1.5, 2, 0, 1, 1, 1, walls);
  // A foot of field stones all round, higher at the corners, leaving the doorway free.
  for (let k = 0; k < 13; k++) for (const side of [-1, 1]) {
    const x = -1.44 + k * .24, tall = k % 12 < 2 || k > 10;
    if (side > 0 && x > -1 && x < 0) continue;
    for (let row = 0; row < (tall ? 4 : 2); row++) mesh(facet, stones[(k + row) % 3], x + (row % 2) * .08, .12 + row * .2, side * 1.3, .15, .12, .07, walls);
  }
  for (let k = 0; k < 11; k++) for (const side of [-1, 1]) for (let row = 0; row < 2 + (k % 3 === 0 ? 1 : 0); row++) mesh(facet, stones[(k + row + 1) % 3], side * 1.5, .12 + row * .2, -1.2 + k * .24, .07, .12, .15, walls);
  for (const x of [-1.47, 1.47]) for (const z of [-1.27, 1.27]) mesh(box, timber, x, 1, z, .16, 2, .16, walls);
  for (const side of [-1, 1]) {
    mesh(box, timber, 0, 1.94, side * 1.31, 3.05, .12, .06, walls);
    mesh(box, timber, side * 1.51, 1.98, 0, .06, .12, 2.6, walls);
    mesh(box, timber, side * 1.51, 2.4, 0, .06, .8, .1, walls);
  }
}

function addCottageRoof(THREE, kit, roof) {
  const { mesh, matte, box, round, facet } = kit;
  const turf = [0x6d8f42, 0x7b9c4a, 0x8aa954];
  for (const side of [-1, 1]) {
    mesh(box, matte(0x6a4c36), 0, 2.44, side * .74, 3.5, .1, 1.98, roof).rotation.x = side * .65;
    mesh(box, matte(side < 0 ? 0x648540 : 0x6d8f42), 0, 2.56, side * .72, 3.4, .24, 1.9, roof).rotation.x = side * .65;
    // Tufts of turf in rows down each slope, so the roof is not one flat plane.
    for (let row = 0; row < 4; row++) for (let k = 0; k < 9; k++) {
      const down = .16 + row * .42;
      mesh(facet, matte(turf[(k * 2 + row) % 3]), -1.52 + k * .38 + (row % 2) * .1, 3.2 - down * .605, side * down * .796, .24, .1, .22, roof);
    }
  }
  for (let k = 0; k < 9; k++) mesh(facet, matte(turf[(k + 1) % 3]), -1.55 + k * .39, 3.24, 0, .25, .13, .2, roof);
  for (let i = 0; i < 16; i++) {
    const down = .25 + (i % 4) * .36;
    mesh(round, matte([0xf2d060, 0xe86a8a, 0xffffff, 0xa98ae0][i % 4]), -1.45 + i * .19, 3.33 - down * .605, down * .796, .055, .05, .055, roof);
  }
  // A stone chimney with a cap.
  mesh(box, matte(0x9a9080), .9, 2.95, -.4, .42, 1.1, .42, roof);
  for (let k = 0; k < 8; k++) mesh(facet, matte(k % 2 ? 0xb0a592 : 0x857b6c), .9 + (k % 2 ? .2 : -.2), 3 + Math.floor(k / 2) * .14, -.4 + (k % 4 < 2 ? .2 : -.2), .09, .08, .09, roof);
  mesh(box, matte(0x7d7466), .9, 3.5, -.4, .54, .08, .54, roof);
}

function addCottageTrim(THREE, kit, trim) {
  const { mesh, matte, box, round, facet } = kit;
  const frame = matte(0x6a4c36), shutter = matte(0x5f8f8a), glass = new THREE.MeshBasicMaterial({ color: 0xffd88a });
  mesh(box, glass, .75, 1.2, 1.32, .55, .52, .03, trim);
  for (const y of [.92, 1.48]) mesh(box, frame, .75, y, 1.35, .68, .06, .06, trim);
  for (const x of [.44, .75, 1.06]) mesh(box, frame, x, 1.2, 1.35, x === .75 ? .035 : .06, .56, .06, trim);
  mesh(box, frame, .75, 1.2, 1.35, .56, .035, .05, trim);
  for (const x of [.27, 1.23]) mesh(box, shutter, x, 1.2, 1.35, .24, .56, .04, trim);
  mesh(box, frame, .75, .82, 1.45, .74, .14, .2, trim);
  for (let i = 0; i < 7; i++) mesh(round, matte([0xe86a8a, 0xffffff, 0xf2d060][i % 3]), .45 + i * .1, .95 + (i % 2) * .05, 1.47, .06, .06, .06, trim);
  // The doorway's posts and lintel, and a doorstep.
  for (const x of [-.98, -.02]) mesh(box, frame, x, .6, 1.33, .1, 1.2, .1, trim);
  for (let k = 0; k <= 6; k++) { const a = k / 6 * Math.PI; mesh(box, frame, -.5 + Math.cos(a) * .48, 1.12 + Math.sin(a) * .48, 1.33, .1, .27, .1, trim).rotation.z = a; }
  mesh(box, matte(0xa3977f), -.5, .05, 1.62, .9, .1, .46, trim);
  // A rose climbing beside the door.
  for (let k = 0; k < 10; k++) {
    const y = .2 + k * .19, x = .12 + .07 * Math.sin(k * 1.4);
    mesh(facet, matte(k % 2 ? 0x55803f : 0x668f48), x, y, 1.37, .14, .13, .08, trim);
    if (k % 2) mesh(round, matte(0xe0607e), x + .05, y + .05, 1.45, .055, .055, .045, trim);
  }
}

// The lake's edge: stones, reeds and lily pads.
function addLakeside(THREE, scene, kit) {
  const { mesh, matte, box, facet, round } = kit, L = V.lake;
  const side = addGroup(THREE, scene, 'Lakeside');
  mesh(new THREE.CylinderGeometry(1, 1, .02, 20), matte(0x6aa6bf), L.x, .021, L.z, L.rx * .62, 1, L.rz * .6, side); // deeper water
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
  [8.8, 1.4, .9, 1.7], [9.8, .5, .7, 1.2], // a doe and her fawn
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
  const mill = addGroup(THREE, scene, 'Windmill', -24, valleyHeight(-24, -21) - .3, -21, .7);
  mesh(new THREE.CylinderGeometry(.9, 1.4, 4.4, 8), matte(0xe8dcc8), 0, 2.2, 0, 1, 1, 1, mill);
  mesh(new THREE.ConeGeometry(1.15, 1.4, 8), matte(0xa8523a), 0, 5.1, 0, 1, 1, 1, mill);
  const sails = addGroup(THREE, mill, 'Windmill sails', 0, 4.3, 1.1);
  for (let k = 0; k < 4; k++) mesh(box, matte(0xf4ecdc), 0, 1.4, 0, .5, 2.8, .05, addGroup(THREE, sails, 'Sail arm', 0, 0, 0)).parent.rotation.z = k * Math.PI / 2;
  return { clothes, bees, flutter, mist, sails };
}
