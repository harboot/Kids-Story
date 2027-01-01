import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { batchStaticMeshes } from '../../core/static-batch.js';
import { hash2 } from '../../core/terrain.js';
import { createSetGround, orchardTint } from './ground.js';
import { addAppleTree, addFence, addFlowers, addHills, addShrub, addStone } from './flora.js';
import { leafShape } from './leaves.js';
import { addNature, scatter } from './nature.js';
import { createParkLake, PARK, PARK_BROOK, parkLakeGround } from './park.js';

// Scene 8's set: a fresh spring morning on the farm. The farmer's little barn stands on
// the meadow with its doors open to the east; blossoming apple trees grow between it and
// a grassy knoll to the north, and beyond the knoll, lower down, lies the park lake
// where three swans swim. A brook runs from the orchard to the lake.
export const ORCHARD = Object.freeze({
  barn: { x: -7, z: 3.6, yaw: Math.PI / 2 },
  knoll: { x: 3, z: -8.4, r: 3.2, top: 1.25 },
  lake: { x: 3.4, z: -21, rx: PARK.radius[0], rz: PARK.radius[1] },
  // Apple trees round the flight's path, clear of the cameras (the shaking tree is the scene's own).
  trees: [[-3.6, -1.6, 4.2], [-5, 8.6, 4], [-1.6, 11.6, 4.4], [8.4, 5.8, 4.2], [-6.8, -3.6, 4.4], [7.6, -2.4, 4], [-9.6, -1, 4.2], [-6.6, -9, 4]],
  shaker: { x: -.5, z: -.5, h: 4.2 },
  lamb: { x: 5.2, z: 3.4 },
  ewe: { x: 6.6, z: 2.4 },
  rabbit: { x: 5.6, z: -6.2 },
  nest: { x: 6.2, z: -8.6 },
  flowers: { x: 1.4, z: -7.4 },
  swans: [[1.4, -18.4], [3.8, -17.6], [6.2, -18.6]],
  // Round the knoll: flowering bushes, a beehive on a stand, a haystack and a little cart.
  bushes: [[6.4, -12.6, .8, 0xf6c6dc], [-.4, -12.8, .7, 0xffffff], [7.6, -6.4, .7, 0xf6d24a], [-2.6, -10.8, .65, 0xd0a0e8]],
  hive: { x: 8, z: -9.6 },
  hay: [[-10.4, -1.6], [-9.4, 8.4]],
});
const O = ORCHARD;
const lakeOffset = [O.lake.x - PARK.center[0], O.lake.z - PARK.center[1]];
const BROOK = [[10, 2], [10.6, -2.6], [11.2, -7.4], [15.9, -12], [19.1, -15.6],
  [lakeOffset[0] + PARK_BROOK.x + PARK_BROOK.w / 2 - .22, lakeOffset[1] + PARK_BROOK.z]];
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
  for (const sheep of [O.lamb, O.ewe]) if (Math.hypot(x - sheep.x, z - sheep.z) < 1) return 1.2;
  for (const [bx, bz, s] of O.bushes) if (Math.hypot(x - bx, z - bz) < s + .6) return 1.4 * s + .2;
  if (Math.hypot(x - O.hive.x, z - O.hive.z) < .8) return 1.3;
  for (const [hx, hz] of O.hay) if (Math.hypot(x - hx, z - hz) < 1.4) return 1.6;
  return parkLakeGround(x - lakeOffset[0], z - lakeOffset[1]);
}

const PATH = [[-4.8, 3.6], [-3.4, 3.4], [-.4, 3], [2.4, 2.4], [6.5, 4.5], [11, 7]];

/** The farmer's little red barn: plank walls, a shingle roof with a weathercock, its doors wide open. */
function addBarn(THREE, kit, scene) {
  const { box, round } = kit, B = O.barn, barn = addGroup(THREE, scene, 'Barn', B.x, 0, B.z, B.yaw), paint = createPainter(THREE);
  const reds = [0xb04a3a, 0xa64236, 0xbb5442, 0x9c3c32], trim = 0xf6ecd8, roofs = [0x6e5044, 0x7a5a4c, 0x62463c, 0x846252], rise = 1.45, half = 2.08;
  const top = x => 2.8 + rise * (1 - Math.abs(x) / half);
  const plank = (x, z, y0, y1, across, n) => paint.add(box, reds[Math.floor(hash2(n, y0 + 3) * 4)], { at: [x, (y0 + y1) / 2, z], scale: across ? [.29, y1 - y0, .12] : [.12, y1 - y0, .29] });
  for (let i = 0; i < 16; i++) { const z = -2.18 + i * .29; plank(-2, z, 0, 2.8, false, i); plank(2, z, 0, 2.8, false, i + 20); }
  for (let i = 0; i < 14; i++) {
    const x = -1.885 + i * .29;
    plank(x, -2.28, 0, top(x), true, i + 40);
    if (Math.abs(x) > 1.02) plank(x, 2.28, 0, top(x), true, i + 60); else plank(x, 2.28, 2.3, top(x), true, i + 60);
  }
  // White corner boards, the door frame, and a round loft window.
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) paint.add(box, trim, { at: [sx * 2.02, 1.4, sz * 2.3], scale: [.16, 2.8, .16] });
    paint.add(box, trim, { at: [sx * 1.04, 1.16, 2.36], scale: [.13, 2.34, .08] });
    paint.add(box, trim, { at: [sx * 1.1, 3.62, 2.52], turn: [0, 0, sx * -.609], scale: [2.72, .15, .08] });
  }
  paint.add(box, trim, { at: [0, 2.36, 2.36], scale: [2.3, .14, .08] });
  const ring = new THREE.TorusGeometry(.3, .05, 5, 14), disc = new THREE.CircleGeometry(.3, 14);
  paint.add(disc, 0x3c3038, { at: [0, 3.22, 2.35] }).add(ring, trim, { at: [0, 3.22, 2.37] }).add(box, trim, { at: [0, 3.22, 2.37], scale: [.04, .6, .03] }).add(box, trim, { at: [0, 3.22, 2.37], scale: [.6, .04, .03] });
  // Shingles in lapping rows, a ridge board and the weathercock.
  for (const side of [-1, 1]) for (let row = 0; row < 8; row++) for (let i = 0; i < 11; i++) {
    const d = .17 + row * .335, x = half + .3 - d * .82, y = 4.25 - x * (rise / half) + .09;
    paint.add(box, roofs[Math.floor(hash2(row * 3 + side, i) * 4)], { at: [side * x, y, -2.36 + (i + (row % 2) * .5) * .46], turn: [0, 0, side * -.52], scale: [.42, .05, .45] });
  }
  paint.add(box, 0x5a4038, { at: [0, 4.36, .02], scale: [.24, .1, 5.2] });
  paint.add(kit.trunk, 0x3a3a40, { at: [0, 4.75, 1.6], scale: [.03, .75, .03] }).add(box, 0x3a3a40, { at: [0, 4.9, 1.6], scale: [.5, .025, .025] });
  paint.add(round, 0xe0a83a, { at: [0, 5.2, 1.6], scale: [.05, .13, .2] }).add(round, 0xe0a83a, { at: [0, 5.36, 1.76], scale: [.04, .09, .07] }).add(round, 0xe0a83a, { at: [0, 5.34, 1.38], scale: [.03, .17, .07] }).add(round, 0xd04a3a, { at: [0, 5.46, 1.77], scale: [.025, .04, .05] });
  // Straw and bales inside, and a soft bed of hay where he slept all winter.
  paint.add(box, 0x8a6a48, { at: [0, .01, 0], scale: [3.9, .03, 4.5] });
  const hay = [0xe6ca72, 0xd8b85c, 0xf0da8c], lump = leafShape(THREE, kit, 'lump');
  for (const [x, y, z, yaw] of [[-1.35, .32, -1.6, 0], [-.45, .32, -1.7, .1], [-.95, .9, -1.65, .05], [1.35, .32, -1.5, 1.5]]) {
    paint.add(box, hay[0], { at: [x, y, z], turn: [0, yaw, 0], scale: [.86, .56, .6] });
    for (const d of [-.22, .22]) paint.add(box, 0xa87a3a, { at: [x + Math.cos(yaw) * d, y, z - Math.sin(yaw) * d], turn: [0, yaw, 0], scale: [.03, .58, .62] });
  }
  for (let i = 0; i < 9; i++) paint.add(lump, hay[i % 3], { at: [1 + .5 * Math.cos(i * 2.4), .1, .3 + .5 * Math.sin(i * 2.4)], scale: [.34, .13, .34] });
  for (let i = 0; i < 46; i++) paint.add(box, hay[i % 3], { at: [-1.7 + 3.4 * hash2(i, 1), .035, -2 + 5.6 * hash2(i, 2)], turn: [0, i * 1.7, 0], scale: [.02, .012, .3] });
  paint.mesh('Barn walls', barn);
  // The two leaves of the door stand wide open, braced with a white Z.
  for (const side of [-1, 1]) {
    const leaf = addGroup(THREE, barn, 'Barn door', side * 1.04, 0, 2.42, side * -.3), wood = createPainter(THREE);
    for (let i = 0; i < 4; i++) wood.add(box, reds[(i + 1) % 4], { at: [side * (.14 + i * .25), 1.16, 0], scale: [.24, 2.22, .06] });
    for (const y of [.16, 1.16, 2.16]) wood.add(box, trim, { at: [side * .515, y, .045], scale: [1, .11, .04] });
    for (const y of [.66, 1.66]) wood.add(box, trim, { at: [side * .515, y, .045], turn: [0, 0, side * .78], scale: [1.3, .09, .035] });
    for (const y of [.4, 1.9]) wood.add(box, 0x3a3438, { at: [side * .14, y, .07], scale: [.3, .06, .02] });
    wood.mesh('Barn door leaf', leaf);
  }
  return barn;
}

/** The brook from the orchard to the lake: one winding ribbon, pale at its edges, with stones along it. */
function addBrook(THREE, kit, parent) {
  const curve = new THREE.CatmullRomCurve3(BROOK.map(([x, z]) => new THREE.Vector3(x, 0, z))), spots = curve.getPoints(44), places = [], colors = [], stones = [];
  const tones = [0xb4dcd4, 0x7cbcc4, 0x69adbd, 0x7cbcc4, 0xb4dcd4].map(hex => new THREE.Color(hex));
  const rows = spots.map((p, i) => {
    const a = spots[Math.max(0, i - 1)], b = spots[Math.min(44, i + 1)], long = Math.hypot(b.x - a.x, b.z - a.z), nx = (b.z - a.z) / long, nz = -(b.x - a.x) / long, wide = .42 + .09 * Math.sin(i * .9);
    for (const side of [-1, 1]) { const h = hash2(i, side + 2); if (h > .45) stones.push([p.x + nx * side * (wide + .08), 0, p.z + nz * side * (wide + .08), .1 + .12 * h, .06 + .08 * h, .09 + .1 * h, h * 9, [0x9a9a8e, 0x868e88, 0xb0aa9c][i % 3]]); }
    return [-1, -.5, .0, .5, 1].map(k => [p.x + nx * k * wide, .014, p.z + nz * k * wide]);
  });
  for (let i = 0; i < 44; i++) for (let k = 0; k < 4; k++) for (const [r, c] of [[0, 0], [0, 1], [1, 0], [0, 1], [1, 1], [1, 0]]) {
    places.push(...rows[i + r][k + c]);
    const t = tones[k + c]; colors.push(t.r, t.g, t.b);
  }
  const ribbon = new THREE.BufferGeometry();
  ribbon.setAttribute('position', new THREE.Float32BufferAttribute(places, 3));
  ribbon.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  ribbon.computeVertexNormals();
  const water = new THREE.Mesh(ribbon, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  water.name = 'Brook water';
  parent.add(water);
  scatter(THREE, parent, leafShape(THREE, kit, 'lump'), 'Brook stones', stones);
}

export function createOrchard(THREE, scene, kit) {
  const { box } = kit, land = addGroup(THREE, scene, 'Spring meadow'), lump = leafShape(THREE, kit, 'lump');
  // One patterned floor, raised into the grassy knoll overlooking the lake: fresh greens,
  // daisies and buttercups, blossom fallen under the apple trees, trodden straw before the
  // barn, lush banks by the brook and the lake's grassy mud rim.
  createSetGround(THREE, land, { size: 120, tint: orchardTint(O, BROOK), height: knollHeight });
  const K = O.knoll;
  addStone(THREE, kit, land, K.x + 1.6, K.z + .9, .45, { y: .6, moss: 0x7ab452 });
  // The lake beyond the knoll is the same shore the duckling visits next.
  const { lake, update: glitter } = createParkLake(THREE, kit, land, { offsetX: lakeOffset[0], offsetZ: lakeOffset[1], reflective: false });
  addBrook(THREE, kit, land);
  const barn = addBarn(THREE, kit, scene);
  // Apple trees, fences, flowers, flowering bushes.
  for (const [x, z, h] of O.trees) addAppleTree(THREE, kit, land, x, z, h, { yaw: x });
  addFence(kit, land, -9.6, 11.4, -2.4, 12.4);
  addFence(kit, land, 9.2, 6.6, 11.6, 1.6);
  for (const [x, z] of [[-1.6, 5], [3.4, 5], [-2.6, .6], [4.8, -1], [-8, 7.6], [-.6, -9.2], [6, -10.4]])
    addFlowers(THREE, kit, land, x, z, [0xf6d24a, 0xffffff, 0xd0a0e8, 0xf08aa8], { count: 6, h: .35 });
  for (const [x, z, s, bloom] of O.bushes) addShrub(THREE, kit, land, x, z, s, 0x5a9a48, [bloom, 0xffffff]);
  for (const [x, z] of [[1.2, -11.9], [7.4, -8.2], [-1.6, -7.2]])
    addFlowers(THREE, kit, land, x, z, [0xf08aa8, 0xffffff, 0xf6d24a], { count: 5, h: .3 });
  // A straw beehive on its stand, and haystacks round their poles.
  const farm = createPainter(THREE), H = O.hive, coil = new THREE.TorusGeometry(1, .22, 6, 14), straw = [0xe8c868, 0xdcb856, 0xf2d984];
  for (const [dx, dz] of [[-.3, -.25], [.3, -.25], [-.3, .25], [.3, .25]]) farm.add(box, 0x8a6a4a, { at: [H.x + dx, .22, H.z + dz], scale: [.08, .46, .08] });
  farm.add(box, 0xa07c56, { at: [H.x, .46, H.z], scale: [.86, .07, .74] });
  for (let i = 0; i < 7; i++) { const r = [.31, .33, .325, .3, .25, .175, .07][i]; farm.add(coil, straw[i % 3], { at: [H.x, .55 + i * .088, H.z], turn: [Math.PI / 2, 0, 0], scale: [r, r, .28] }); }
  farm.add(kit.round, 0x3a2a20, { at: [H.x - .2, .6, H.z + .28], scale: [.07, .06, .05] });
  for (const [x, z] of O.hay) {
    farm.add(box, 0x7a5a3c, { at: [x, 1.25, z], scale: [.08, 2.5, .08] });
    for (let i = 0; i < 46; i++) { const k = i / 46, a = i * 2.39996, r = 1.02 * Math.sqrt(1 - k) * (k < .2 ? .92 : 1); farm.add(lump, straw[i % 3], { at: [x + Math.cos(a) * r * .72, .2 + 1.85 * k, z + Math.sin(a) * r * .72], turn: [-a, 0, 0], scale: [.42, .3, .36] }); }
  }
  farm.mesh('Hive and haystacks', land, { flatShading: true });
  const HILLS = [[-34, -26, 18, 6, 12, 0x7ab452], [10, -44, 26, 7, 12, 0x86bc5c], [36, -12, 16, 5, 12, 0x7cb456],
    [32, 22, 16, 5, 12, 0x82ba5a], [0, 38, 24, 6, 12, 0x7ab452], [-34, 18, 16, 5, 12, 0x86bc5c]];
  addHills(THREE, kit, land, HILLS);
  batchStaticMeshes(THREE, land);
  const inLake = (x, z, grow) => ((x - O.lake.x) / (O.lake.rx + grow)) ** 2 + ((z - O.lake.z) / (O.lake.rz + grow)) ** 2 < 1;
  const near = (points, x, z, wide) => points.some(([ax, az], i) => i && (() => { const [bx, bz] = points[i - 1], k = Math.max(0, Math.min(1, ((x - bx) * (ax - bx) + (z - bz) * (az - bz)) / ((ax - bx) ** 2 + (az - bz) ** 2))); return Math.hypot(x - bx - k * (ax - bx), z - bz - k * (az - bz)) < wide; })());
  const air = addNature(THREE, scene, kit, { season: 'spring', hills: HILLS, from: 20, reach: 16, grass: 2100,
    woods: (x, z) => !inLake(x, z, 5) && !near(BROOK, x, z, 2),
    open: (x, z) => !inLake(x, z, 1) && !near(BROOK, x, z, .8) && !near(PATH, x, z, .7) && Math.hypot(x - K.x, z - K.z) > K.r - .15 && !(Math.abs(x - O.barn.x) < 2.6 && Math.abs(z - O.barn.z) < 2.3) });
  // The knoll's own grass and daisies, standing on its slope.
  const tufts = [], daisies = [], hearts = [];
  for (let i = 0; i < 150; i++) {
    const a = i * 2.39996, r = K.r * Math.sqrt((i + .5) / 150), x = K.x + Math.cos(a) * r, z = K.z + Math.sin(a) * r, y = knollHeight(x, z), h = hash2(i, 9);
    if (i % 4 || r < .8) tufts.push([x, y - .03, z, .9, .5 + .5 * h, .9, h * 30, [0x86c056, 0x9ace64, 0x78b44c][i % 3]]);
    else { daisies.push([x, y + .12, z, .08, .06, .08, h * 6, [0xffffff, 0xf8d24a, 0xf4a0c8][(i / 4) % 3]]); hearts.push([x, y + .13, z, .024, .02, .024, 0, 0xe8b23a]); tufts.push([x, y - .03, z, .6, .45, .6, h * 30, 0x78b44c]); }
  }
  scatter(THREE, scene, leafShape(THREE, kit, 'tuft'), 'Knoll grass scenery', tufts);
  scatter(THREE, scene, leafShape(THREE, kit, 'bloom'), 'Knoll daisies scenery', daisies);
  scatter(THREE, scene, kit.facet, 'Daisy hearts scenery', hearts);
  let time = 0;
  return { barn, lake, air: { update(dt) { time += dt; glitter(time); air.update(dt); }, reset() { time = 0; glitter(0); air.reset(); } } };
}
