import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { batchStaticMeshes } from '../../core/static-batch.js';
import { hash2 } from '../../core/terrain.js';
import { createSetGround, parkTint } from './ground.js';
import { addAppleTree, addFlowers, addHills, addLilyPad, addReeds, addShrub, addStone, addWillow } from './flora.js';
import { leafShape } from './leaves.js';
import { addNature } from './nature.js';

// The set of scenes 9 and 10: the park lake on a bright golden spring day. The lake lies in a basin
// cut into the lawn (so a reflection can show beneath its clear water), weeping willows
// hang over it, lily pads float near the banks, a little arched wooden bridge crosses
// the brook at the east end, and a park bench and flower beds stand on the south bank
// where two children come to feed the swans.
export const PARK = Object.freeze({
  center: [0, -4], radius: [9, 6],
  bridge: { x: 12.6, z: -4 },
  bench: { x: -2.6, z: 4.8 },
  // A white bandstand over the water, a picnic on the lawn, lamps along the path.
  bandstand: { x: -6.6, z: -18.4 },
  picnic: { x: 1.9, z: 6.4 },
  lamps: [[-6.2, 7.6], [5.4, 7.4]],
  willows: [[-8.4, 3, 6.4, .2], [-11.4, -6.4, 6.6, .25], [7.6, -11.8, 6.2, -.2], [-3, -12.4, 6.6, .1], [12.4, 3.2, 6, -.25]],
  blossoms: [[-9.9, -9.2, 4.8, .45], [2.8, -16.7, 4.6, -.6], [13.9, -7.8, 4.5, .9]],
  lilies: [[-4.2, -1.6, .5, 0xffffff], [-5.2, -2.6, .45, 0], [-3.6, -3, .4, 0xf6c6dc], [4.6, -7.4, .5, 0], [5.6, -6.6, .45, 0xffffff], [-6.4, -6.2, .5, 0xf6c6dc]],
  frog: [-4.2, -1.6],
  reeds: [[-8.6, -2.4], [8.4, -6.6], [-7.6, -8], [6.6, -9.6]],
});
const C = PARK.center, R = PARK.radius;
export const PARK_BROOK = Object.freeze({ x: 13, z: C[1], w: 8.4, d: 1.6 });
const BROOK = PARK_BROOK;
const shore = [R[0] + .5, R[1] + .5];
const bridgeHalfLength = 2.35;
const deckHeight = z => .15 + .64 * (1 - (z / bridgeHalfLength) ** 2);

const shoreStones = Array.from({ length: 48 }, (_, i) => {
  const angle = (i + .34 * Math.sin(i * 2.37)) * Math.PI * 2 / 48;
  const x = C[0] + Math.cos(angle) * shore[0];
  const z = C[1] + Math.sin(angle) * shore[1];
  if (x > C[0] && Math.abs(z - BROOK.z) < BROOK.d * .7) return null;
  const size = i % 7 === 0 ? .78 : i % 3 === 0 ? .44 : .26;
  return { x, z, angle, size };
}).filter(Boolean);
export const inPark = (x, z, grow = 0) => ((x - C[0]) / (R[0] + grow)) ** 2 + ((z - C[1]) / (R[1] + grow)) ** 2 < 1;

/** Clearance around the trees, stone shore, and bridge in both lake views. */
export function parkLakeGround(x, z) {
  for (const [tx, tz, h] of PARK.willows) if (Math.hypot(x - tx, z - tz) < 2.4) return h;
  for (const [tx, tz, h] of PARK.blossoms) if (Math.hypot(x - tx, z - tz) < 2) return h;
  for (const [rx, rz] of PARK.reeds) if (Math.hypot(x - rx, z - rz) < 1) return 1.7;
  if (Math.abs(x - PARK.bridge.x) < 1.45 && Math.abs(z - PARK.bridge.z) < 2.7) return 1.85;
  for (const stone of shoreStones) if (Math.hypot(x - stone.x, z - stone.z) < stone.size) return stone.size * .65;
  return inPark(x, z) ? .02 : 0;
}

export function parkGround(x, z) {
  if (Math.hypot(x - PARK.bench.x, z - PARK.bench.z) < 1.4) return 1.1;
  if (Math.hypot(x - PARK.bandstand.x, z - PARK.bandstand.z) < 3.2) return 5;
  for (const [lx, lz] of PARK.lamps) if (Math.hypot(x - lx, z - lz) < .5) return 3;
  if (Math.hypot(x - PARK.picnic.x, z - PARK.picnic.z) < 1) return .5;
  return parkLakeGround(x, z);
}

function addParkBridge(THREE, kit, parent) {
  const { mesh, matte, box } = kit;
  const { x, z } = PARK.bridge;
  const bridge = addGroup(THREE, parent, 'Wooden bridge', x, 0, z);
  const planks = [matte(0xa57648), matte(0xb08150), matte(0xb98e5f)];
  const rails = matte(0x744d36), caps = matte(0xc59663), stone = matte(0x827b70);
  const board = bridgeHalfLength * 2 / 14;
  for (let i = 0; i < 14; i++) {
    const z = -bridgeHalfLength + (i + .5) * board;
    const grade = -1.28 * z / bridgeHalfLength ** 2;
    mesh(box, planks[i % planks.length], 0, deckHeight(z), z, 2.16, .12, board * .982, bridge).rotation.x = -Math.atan(grade);
  }
  for (const end of [-1, 1]) {
    mesh(box, stone, 0, .035, end * 2.22, 2.3, .28, .55, bridge);
    mesh(box, caps, 0, .14, end * 2.47, 2.3, .09, .20, bridge);
  }
  for (const side of [-1, 1]) {
    const x = side * 1.02;
    for (const z of [-2.34, -1.56, -.78, 0, .78, 1.56, 2.34]) {
      const y = deckHeight(z);
      mesh(box, rails, x, y + .40, z, .12, .87, .12, bridge);
      if (Math.abs(z) > 2) mesh(box, caps, x, y + .85, z, .19, .08, .19, bridge);
    }
    for (const [rise, thickness] of [[.78, .061], [.38, .038], [-.12, .09]]) {
      const points = Array.from({ length: 9 }, (_, i) => {
        const z = bridgeHalfLength * (i / 4 - 1);
        return new THREE.Vector3(x, deckHeight(z) + rise, z);
      });
      const curve = new THREE.CatmullRomCurve3(points);
      mesh(new THREE.TubeGeometry(curve, 20, thickness, 6, false), rails, 0, 0, 0, 1, 1, 1, bridge);
    }
  }
  return bridge;
}

/** The same shore, planting, and east bridge seen from the orchard and from the park. */
export function createParkLake(THREE, kit, parent, { offsetX = 0, offsetZ = 0, reflective = true } = {}) {
  const { mesh, matte, box } = kit;
  const grounds = addGroup(THREE, parent, 'Park lake grounds', offsetX, 0, offsetZ);
  if (reflective) {
    const wall = new THREE.CylinderGeometry(1, 1, 1, 64, 1, true);
    const basin = mesh(wall, new THREE.MeshLambertMaterial({ color: 0x4a7a6a, side: THREE.BackSide }), C[0], -1.4, C[1], shore[0], 2.8, shore[1], grounds);
    basin.name = 'Lake basin';
    mesh(new THREE.CylinderGeometry(1, 1, .04, 64), matte(0x3a6a5e), C[0], -2.8, C[1], shore[0], 1, shore[1], grounds);
  }
  // Lighter shallows turn gradually blue toward the center, each facet its own shade;
  // the layer is clear enough to show a reflection beneath it.
  const surface = new THREE.RingGeometry(0, 1, 64, 9).toNonIndexed(), points = surface.getAttribute('position');
  const deep = new THREE.Color(0x4a94c0), shallow = new THREE.Color(0xa4d8c8), tint = new THREE.Color(), colors = [];
  for (let i = 0; i < points.count; i += 3) {
    const cx = (points.getX(i) + points.getX(i + 1) + points.getX(i + 2)) / 3, cy = (points.getY(i) + points.getY(i + 1) + points.getY(i + 2)) / 3;
    tint.copy(deep).lerp(shallow, THREE.MathUtils.smoothstep(Math.hypot(cx, cy), .45, .98)).multiplyScalar(.95 + .1 * hash2(cx * 9, cy * 9));
    for (let k = 0; k < 3; k++) colors.push(tint.r, tint.g, tint.b);
  }
  surface.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const water = new THREE.MeshLambertMaterial({
    vertexColors: true, emissive: 0x0b2435, transparent: reflective,
    opacity: reflective ? .66 : 1, depthWrite: !reflective,
  });
  const lake = mesh(surface, water, C[0], .014, C[1], shore[0], shore[1], 1, grounds);
  lake.rotation.x = -Math.PI / 2;
  lake.name = 'Park lake';
  const brookWater = new THREE.MeshLambertMaterial({ color: 0x8fc3bf, emissive: 0x0b2435 });
  mesh(box, brookWater, BROOK.x, .004, BROOK.z, BROOK.w, .02, BROOK.d, grounds);
  const rim = addGroup(THREE, grounds, 'Rocky shoreline');
  const stoneColors = [0x8b938c, 0x9b8b7e, 0xb1ada2, 0x798886];
  shoreStones.forEach(({x, z, angle, size}, i) => {
    addStone(THREE, kit, rim, x, z, size, { y: -.09, stone: stoneColors[i % 4], moss: i % 3 === 0 ? 0x759452 : 0 });
    if (i % 2 === 0) {
      const side = i % 4 ? 1 : -1;
      addStone(THREE, kit, rim, x + Math.cos(angle) * .34 - Math.sin(angle) * .22 * side,
        z + Math.sin(angle) * .34 + Math.cos(angle) * .22 * side,
        .17 + .06 * (i % 3), { y: -.04, stone: stoneColors[(i + 2) % 4], moss: 0 });
    }
  });
  // Glints that lengthen and shrink on the water.
  const glints = new THREE.InstancedMesh(box, new THREE.MeshBasicMaterial({ color: 0xe6fbff }), 34), at = new THREE.Matrix4();
  glints.name = 'Lake glints';
  glints.frustumCulled = false;
  grounds.add(glints);
  const update = time => {
    for (let i = 0; i < 34; i++) {
      const angle = i * 2.39996, r = .2 + .7 * hash2(i, 31);
      at.makeScale(.1 + .42 * Math.abs(Math.sin(time * .7 + i * 1.7)), .005, .024).setPosition(C[0] + Math.cos(angle) * r * R[0] + .12 * Math.sin(time * .5 + i), .027, C[1] + Math.sin(angle) * r * R[1]);
      glints.setMatrixAt(i, at);
    }
    glints.instanceMatrix.needsUpdate = true;
  };
  update(0);
  for (const [x, z, s, flower] of PARK.lilies) addLilyPad(THREE, kit, grounds, x, .03, z, s, flower);
  for (const [x, z, h, lean] of PARK.willows) addWillow(THREE, kit, grounds, x, z, h, { season: 'spring', lean });
  for (const [x, z, h, yaw] of PARK.blossoms) addAppleTree(THREE, kit, grounds, x, z, h, { yaw });
  for (const [x, z] of PARK.reeds) addReeds(THREE, kit, grounds, x, z, 1.5, { count: 7, cattails: 2 });
  const bridge = addParkBridge(THREE, kit, grounds);
  return { lake, bridge, update };
}

/** A white bandstand with a red and cream roof, on the far bank. */
function addBandstand(THREE, parent) {
  const { x, z } = PARK.bandstand, paint = createPainter(THREE), drum = new THREE.CylinderGeometry(1, 1, 1, 8), box = new THREE.BoxGeometry(1, 1, 1), ball = new THREE.IcosahedronGeometry(1, 1);
  paint.add(drum, 0xcfc4b0, { at: [0, .2, 0], scale: [2.5, .4, 2.5] }).add(drum, 0xe8dcc4, { at: [0, .42, 0], scale: [2.36, .06, 2.36] });
  for (let i = 0; i < 8; i++) {
    const a = (i + .5) * Math.PI / 4, b = i * Math.PI / 4;
    paint.add(drum, 0xfbf7ec, { at: [Math.sin(b) * 2.15, 1.6, Math.cos(b) * 2.15], scale: [.09, 2.4, .09] });
    if (i) { for (const y of [.75, 1.1]) paint.add(box, 0xfbf7ec, { at: [Math.sin(a) * 1.99, y, Math.cos(a) * 1.99], turn: [0, a, 0], scale: [1.55, .06, .06] }); }
    paint.add(box, 0xfbf7ec, { at: [Math.sin(a) * 2.02, 2.76, Math.cos(a) * 2.02], turn: [0, a, 0], scale: [1.7, .16, .1] });
  }
  let corner = 0; // three corners for each slice of the striped roof
  paint.add(new THREE.ConeGeometry(2.75, 1.5, 16, 1, true), () => (Math.floor(corner++ / 3) % 2 ? 0xd85a4a : 0xfbf0dc), { at: [0, 3.55, 0] });
  paint.add(ball, 0xe8b84a, { at: [0, 4.38, 0], scale: [.13, .18, .13] });
  paint.mesh('Bandstand', parent, { side: THREE.DoubleSide, flatShading: true }).position.set(x, 0, z);
}

/** A slatted park bench on curled iron legs, a picnic, and two lamps. */
function addParkThings(THREE, kit, parent, bench) {
  const { box, round } = kit, wood = createPainter(THREE), rest = createPainter(THREE), pole = new THREE.CylinderGeometry(1, 1, 1, 8), curl = new THREE.TorusGeometry(.12, .025, 5, 10, Math.PI * 1.5);
  for (let i = 0; i < 4; i++) wood.add(box, [0xb07c4a, 0xa47040, 0xba8854, 0xa8764a][i], { at: [0, .5 - .012 * Math.abs(i - 1.5), -.17 + i * .14], scale: [1.9, .05, .12] });
  for (let i = 0; i < 3; i++) wood.add(box, [0xa47040, 0xb88652, 0xac7a48][i], { at: [0, .68 + i * .15, -.27 - i * .03], turn: [0, 0, 0], scale: [1.9, .12, .045] });
  for (const side of [-1, 1]) {
    wood.add(box, 0x35373e, { at: [side * .84, .25, .22], scale: [.06, .5, .06] }).add(box, 0x35373e, { at: [side * .84, .5, -.28], scale: [.06, 1.02, .06] }).add(box, 0x35373e, { at: [side * .84, .46, 0], scale: [.05, .05, .52] });
    wood.add(box, 0x35373e, { at: [side * .84, .74, .02], scale: [.07, .045, .5] }).add(curl, 0x35373e, { at: [side * .84, .62, .24], turn: [0, Math.PI / 2, 0] });
  }
  wood.mesh('Bench wood', bench);
  const P = PARK.picnic, checks = [0xe0584e, 0xfdf3e4, 0xf2a29a];
  for (let i = 0; i < 6; i++) for (let k = 0; k < 6; k++) rest.add(box, checks[(i % 2) + (k % 2) === 2 ? 0 : (i + k) % 2 ? 2 : 1], { at: [P.x - .75 + i * .3, .015, P.z - .75 + k * .3], scale: [.3, .02, .3] });
  rest.add(pole, 0xb98a50, { at: [P.x - .25, .17, P.z - .2], scale: [.27, .28, .2] }).add(pole, 0xd0a468, { at: [P.x - .25, .32, P.z - .2], scale: [.29, .05, .22] });
  rest.add(new THREE.TorusGeometry(.22, .022, 5, 12, Math.PI), 0x9a6e3c, { at: [P.x - .25, .33, P.z - .2] });
  for (const [dx, dz] of [[.2, .1], [.32, -.05], [.12, -.12]]) rest.add(round, [0xd8433a, 0x8cbc4a, 0xe8703a][Math.round(dx * 10) % 3], { at: [P.x + dx, .09, P.z + dz], scale: [.075, .07, .075] });
  rest.add(round, 0xd89a52, { at: [P.x - .1, .1, P.z + .42], turn: [.5, 0, 0], scale: [.24, .08, .09] });
  for (const [x, z] of PARK.lamps) {
    rest.add(pole, 0x35373e, { at: [x, .08, z], scale: [.14, .16, .14] }).add(pole, 0x35373e, { at: [x, 1.2, z], scale: [.045, 2.3, .045] });
    rest.add(pole, 0xfff1c0, { at: [x, 2.52, z], scale: [.13, .32, .13] }).add(pole, 0x35373e, { at: [x, 2.35, z], scale: [.17, .05, .17] }).add(new THREE.ConeGeometry(.21, .2, 8), 0x35373e, { at: [x, 2.78, z] });
  }
  rest.mesh('Picnic and lamps', parent);
}

/** The whole park; `tint` recolours the far scenery (nature.js SEASONS) for another hour. Returns { lake, bridge, bench, air }. */
export function createPark(THREE, scene, kit, { tint, keep = () => true } = {}) {
  const land = addGroup(THREE, scene, 'Park');
  createSetGround(THREE, land, { size: 120, tint: parkTint(PARK, BROOK), hole: { x: C[0], z: C[1], rx: shore[0], rz: shore[1] }, y: -.01, name: 'Lawn' });
  const { lake, bridge, update } = createParkLake(THREE, kit, land);
  // On the south bank: a bench, a picnic and lamps along the path; flower beds and bushes.
  const B = PARK.bench, bench = addGroup(THREE, scene, 'Park bench', B.x, 0, B.z, Math.PI);
  addParkThings(THREE, kit, land, bench);
  addBandstand(THREE, land);
  for (const [x, z] of [[-5.6, 4.4], [3.6, 4.2], [-8.6, 6.4], [6.8, -12.6], [-2, -12.6], [-9.6, -14.6], [-3.6, -15.4]])
    addFlowers(THREE, kit, land, x, z, [0xf6d24a, 0xf08aa8, 0xffffff, 0xe85a6a, 0xd0a0e8], { count: 9, spread: .7, h: .4 });
  for (const [x, z, s] of [[-7.6, 5.2, .8], [6.6, 4.4, .8], [-12.4, -1, 1], [11.6, -9, .9], [2.6, -13.2, 1]]) addShrub(THREE, kit, land, x, z, s, 0x5a9a4a, [0xf6c6dc, 0xffffff]);
  const HILLS = [[-34, -26, 18, 6, 12, 0x7ab452], [8, -42, 26, 7, 12, 0x86bc5c], [36, -12, 16, 5, 12, 0x7cb456],
    [32, 22, 16, 5, 12, 0x82ba5a], [0, 38, 24, 6, 12, 0x7ab452], [-34, 18, 16, 5, 12, 0x86bc5c]];
  addHills(THREE, kit, land, HILLS);
  batchStaticMeshes(THREE, land);
  const nature = addNature(THREE, scene, kit, { season: 'spring', hills: HILLS, from: 20, reach: 15, grass: 2000, tint,
    woods: (x, z) => !(x > 8 && Math.abs(z - BROOK.z) < 2), open: (x, z) => keep(x, z) && !inPark(x, z, 1) && !(x > 8 && Math.abs(z - BROOK.z) < 1.1)
      && Math.hypot(x - B.x, z - B.z) > 1.3 && Math.max(Math.abs(x - PARK.picnic.x), Math.abs(z - PARK.picnic.z)) > 1 });
  let time = 0;
  const air = { update(dt) { time += dt; update(time); nature.update(dt); }, reset() { time = 0; update(0); nature.reset(); } };
  return { lake, bridge, bench, air };
}
