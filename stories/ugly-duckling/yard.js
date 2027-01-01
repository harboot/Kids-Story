import { addGroup } from '../../core/geometry.js';
import { batchStaticMeshes } from '../../core/static-batch.js';
import { hash2, pickTone } from '../../core/terrain.js';
import { createPig } from './farm-animals.js';
import { createSetGround, yardTint } from './ground.js';
import { addAlder, addFence, addFlowers, addHills, addLilyPad, addReeds, addShrub, addStone } from './flora.js';
import { leafShape } from './leaves.js';
import { addButterflies, addNature, addSwallows, scatter } from './nature.js';

// Scene 3's set: the farmyard at hot midday. A worn dirt yard in the middle, a red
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
  silo: { x: -8.6, z: -11.6 },
  laundry: { x: 9.3, z0: -.4, z1: 4.4 },
  trees: [[-13, -9, 6.4], [13.4, -3, 6], [-14, 6, 5.8], [10, 11.6, 6.2], [-4, 14.2, 5.6], [15.6, 6.4, 6.6], [4, -15, 6.2], [-11, -15.4, 6]],
});
const Y = YARD;
const HILLS = [[-30, -24, 18, 7, 12, 0x8aa462], [4, -34, 26, 8, 12, 0x82a05e], [30, -14, 16, 6, 12, 0x8ea866],
  [30, 16, 16, 6, 12, 0x86a262], [2, 32, 22, 6, 12, 0x8aa466], [-30, 20, 16, 6, 12, 0x84a060]];
const inPond = (x, z, grow = 0) => ((x - Y.pond.x) / (Y.pond.rx + grow)) ** 2 + ((z - Y.pond.z) / (Y.pond.rz + grow)) ** 2 < 1;

/** The height the camera must clear at (x, z). */
export function yardGround(x, z) {
  const B = Y.barn;
  if (Math.abs(x - B.x) < B.w / 2 + 1 && Math.abs(z - B.z) < B.d / 2 + 1) return B.h;
  if (Math.hypot(x - Y.silo.x, z - Y.silo.z) < 2.4) return 9;
  if (Math.abs(x - Y.laundry.x) < .7 && z > Y.laundry.z0 - .5 && z < Y.laundry.z1 + .5) return 2.2;
  if (inPond(x, z)) return .01;
  // Reeds round the pond, but not where the ducks go in from the yard.
  if (inPond(x, z, .7)) { const a = Math.atan2((z - Y.pond.z) / Y.pond.rz, (x - Y.pond.x) / Y.pond.rx); return Math.cos(a) < -.6 && Math.sin(a) > -.2 ? .2 : 1.4; }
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

/** Planks laid side by side over a wall: `count` boards across `width`, each a little different. */
function addPlanks(kit, parent, tones, { x = 0, y, z, width, height, count, thick = .06, yaw = 0 }) {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  for (let i = 0; i < count; i++) {
    const k = (i + .5) / count - .5;
    kit.mesh(kit.box, kit.matte(pickTone(tones, hash2(i, width + yaw))), x + k * width * c, y, z - k * width * s, width / count * .95, height, thick * (1 + .5 * hash2(i, 3)), parent).rotation.y = yaw;
  }
}
/** A roof slope of overlapping shingles from `top` [y, z] down to `low` [y, z], `width` along x. */
function addShingles(kit, parent, tones, { x = 0, top, low, width, rows, columns }) {
  const length = Math.hypot(low[0] - top[0], low[1] - top[1]), lean = Math.atan2(top[0] - low[0], low[1] - top[1]);
  for (let row = 0; row < rows; row++) for (let i = 0; i < columns; i++) {
    const k = (row + .5) / rows, tone = pickTone(tones, hash2(i * 3 + row, row + width));
    kit.mesh(kit.box, kit.matte(tone), x + ((i + .5 + (row % 2) * .18 - .09) / columns - .5) * width, top[0] + (low[0] - top[0]) * k, top[1] + (low[1] - top[1]) * k, width / columns * .96, .07, length / rows * 1.22, parent).rotation.x = lean + .06;
  }
}

export function createFarmyard(THREE, scene, kit) {
  const { mesh, matte, box, round } = kit, lump = leafShape(THREE, kit, 'lump'), tuft = leafShape(THREE, kit, 'tuft');
  const drum = new THREE.CylinderGeometry(1, 1, 1, 14), hoop = new THREE.TorusGeometry(1, .04, 4, 16);
  const land = addGroup(THREE, scene, 'Farmyard');
  // One patterned floor: the trodden dirt yard (darker scuffs, spilled grain), the sunny
  // gate path, the pond's muddy rim, the pig pen's mud and the grass round it all.
  createSetGround(THREE, land, { size: 100, tint: yardTint(Y) });
  scatter(THREE, land, box, 'Spilled grain', Array.from({ length: 90 }, (_, i) => { const a = i * 2.4, r = 1 + 6 * hash2(i, 4); return [Math.sin(a) * r, .008, Math.cos(a) * r - 1, .05, .02, .03, a, i % 3 ? 0xf0d890 : 0xe0bf6a]; }));
  scatter(THREE, land, lump, 'Yard pebbles', Array.from({ length: 60 }, (_, i) => { const a = i * 2.4 + 1, r = 2 + 7 * hash2(i, 8), q = .04 + .07 * hash2(i, 9); return [Math.sin(a) * r, .01, Math.cos(a) * r, q * 1.3, q * .7, q, a, [0xa89878, 0x948a78, 0xc0b090][i % 3]]; }));

  // The red barn: boarded walls, a broken-backed roof of shingles, white trim, one big door
  // ajar, a hay loft with a hoist, and a weathercock on the lantern.
  const B = Y.barn, barn = addGroup(THREE, scene, 'Red barn', B.x, 0, B.z), reds = [0xb8423a, 0xae3c34, 0xc04a40, 0xa63a33], white = matte(0xf4efe6), dark = matte(0x35251f), planed = matte(0x8a6a48);
  const eave = 4.1, knee = [5.9, B.w * .31], ridge = 7.2, front = B.d / 2, gable = new THREE.Shape([[-B.w / 2, 0], [B.w / 2, 0], [B.w / 2, eave], [knee[1], knee[0]], [0, ridge], [-knee[1], knee[0]], [-B.w / 2, eave]].map(q => new THREE.Vector2(...q)));
  mesh(new THREE.ExtrudeGeometry(gable, { depth: B.d - .1, bevelEnabled: false }), matte(0xa63a33), 0, 0, -front + .05, 1, 1, 1, barn);
  mesh(box, matte(0x8e877b), 0, .2, 0, B.w + .2, .42, B.d + .2, barn);
  addPlanks(kit, barn, reds, { y: 2.2, z: front, width: B.w, height: 3.8, count: 22 });
  for (const side of [-1, 1]) addPlanks(kit, barn, reds, { x: side * B.w / 2, y: 2.2, z: 0, width: B.d, height: 3.8, count: 15, yaw: Math.PI / 2 });
  for (let i = 0; i < 16; i++) { // the gable's boards, each cut to the slope
    const x = (i - 7.5) * .5, top = Math.abs(x) > knee[1] ? eave + (knee[0] - eave) * (B.w / 2 - Math.abs(x)) / (B.w / 2 - knee[1]) : knee[0] + (ridge - knee[0]) * (1 - Math.abs(x) / knee[1]);
    mesh(box, matte(pickTone(reds, hash2(i, 77))), x, (top + eave) / 2 - .1, front, .47, Math.max(.1, top - eave - .1), .07, barn);
  }
  const shingles = [0x5e4d47, 0x6b5850, 0x544540, 0x75635a], half = addGroup(THREE, barn, 'Barn roof', 0, 0, 0, Math.PI / 2);
  for (const side of [-1, 1]) {
    addShingles(kit, half, shingles, { top: [ridge + .08, side * .05], low: [knee[0] + .08, side * (knee[1] + .06)], width: B.d + .7, rows: 5, columns: 9 });
    addShingles(kit, half, shingles, { top: [knee[0] + .1, side * (knee[1] + .02)], low: [eave - .2, side * (B.w / 2 + .32)], width: B.d + .7, rows: 5, columns: 9 });
    // White boards along the gable's edge.
    for (const [a, b] of [[[0, ridge], [knee[1], knee[0]]], [[knee[1], knee[0]], [B.w / 2 + .1, eave - .06]]]) {
      const dx = b[0] - a[0], dy = b[1] - a[1];
      mesh(box, white, side * (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, front + .12, Math.hypot(dx, dy) + .08, .2, .08, barn).rotation.z = side * Math.atan2(dy, dx);
    }
    mesh(box, white, side * (B.w / 2 - .05), 2.1, front + .07, .22, 4.1, .1, barn);
  }
  mesh(box, matte(0x4a3b36), 0, ridge + .12, 0, .34, .14, B.d + .8, barn);
  mesh(box, white, 0, eave - .02, front + .07, B.w, .16, .08, barn);
  // The doorway: dark inside with straw on the floor; the left leaf stands open.
  mesh(box, white, 0, 1.72, front + .05, 3.3, 3.5, .06, barn);
  mesh(box, dark, 0, 1.6, front + .08, 2.9, 3.2, .04, barn);
  for (let i = 0; i < 5; i++) mesh(lump, matte([0xd8b45c, 0xc8a24c][i % 2]), -1 + i * .28, .22 + .1 * (i % 2), front + .12, .34, .28, .1, barn);
  const leaf = (x, z, yaw) => {
    const door = addGroup(THREE, barn, 'Barn door', x, 1.6, z, yaw);
    addPlanks(kit, door, [0x93332c, 0x8a2f2a, 0x9c3a32], { y: 0, z: 0, width: 1.42, height: 3.16, count: 5 });
    for (const y of [-1.45, 0, 1.45]) mesh(box, white, 0, y, .06, 1.42, .14, .05, door);
    for (const side of [-1, 1]) mesh(box, white, side * .64, 0, .06, .14, 3.16, .05, door);
    for (const y of [-.73, .73]) mesh(box, white, 0, y, .055, 1.78, .12, .04, door).rotation.z = Math.sign(y) * .8;
    mesh(box, matte(0x3a3a3c), x > 0 ? -.5 : .5, -.1, .1, .05, .3, .05, door);
  };
  leaf(.73, front + .13, 0);
  leaf(-2.02, front + .62, -1.05);
  for (const x of [-3, 3]) {
    mesh(box, white, x, 2.75, front + .08, 1.06, 1.16, .07, barn);
    mesh(box, matte(0x6e9ab0), x, 2.75, front + .11, .84, .94, .04, barn);
    mesh(box, white, x, 2.75, front + .135, .07, .94, .03, barn);
    mesh(box, white, x, 2.75, front + .135, .84, .07, .03, barn);
    mesh(box, planed, x, 2.08, front + .24, 1.1, .2, .3, barn);
    for (let k = 0; k < 6; k++) mesh(lump, matte([0xe86a6a, 0x6f9a4a, 0xf6d24a, 0xffffff, 0x6f9a4a, 0xe86a6a][k]), x - .42 + k * .17, 2.24 + .05 * (k % 2), front + .26, .12, .12, .12, barn);
  }
  mesh(box, white, 0, 5.15, front + .07, 1.5, 1.4, .06, barn);
  mesh(box, dark, 0, 5.1, front + .1, 1.24, 1.18, .04, barn);
  for (let i = 0; i < 7; i++) mesh(lump, matte([0xe6c868, 0xd4b04e, 0xf0d888][i % 3]), -.42 + i * .14, 4.66 + .12 * (i % 3), front + .14, .24, .2, .16, barn);
  mesh(box, planed, 0, 6.5, front + .5, .16, .16, 1.2, barn);
  mesh(box, matte(0xb8a070), 0, 6.02, front + .96, .035, .84, .035, barn);
  mesh(hoop, matte(0x3a3a3c), 0, 5.52, front + .96, .1, .1, .1, barn);
  // The lantern on the ridge.
  mesh(box, white, 0, ridge + .55, 0, .9, .8, .9, barn);
  for (const [x, z, yaw] of [[0, .46, 0], [0, -.46, 0], [.46, 0, Math.PI / 2], [-.46, 0, Math.PI / 2]]) for (let k = 0; k < 4; k++) mesh(box, matte(0x6a5a50), x, ridge + .32 + k * .15, z, .62, .07, .03, barn).rotation.y = yaw;
  mesh(new THREE.ConeGeometry(.86, .6, 4), matte(0x5e4d47), 0, ridge + 1.22, 0, 1, 1, 1, barn).rotation.y = Math.PI / 4;
  const vane = addGroup(THREE, scene, 'Weathercock', B.x, ridge + 1.5, B.z);
  const cock = new THREE.Shape([[-.5, 0], [-.3, .12], [-.52, .42], [-.34, .5], [-.14, .24], [.1, .2], [.16, .42], [.24, .54], [.32, .44], [.42, .4], [.33, .34], [.28, .1], [.1, -.06], [-.1, -.08]].map(q => new THREE.Vector2(...q)));
  mesh(drum, matte(0x3f4448), 0, .1, 0, .025, .7, .025, vane);
  mesh(new THREE.ExtrudeGeometry(cock, { depth: .04, bevelEnabled: false }), matte(0xd8a640), 0, .5, -.02, 1, 1, 1, vane);
  mesh(box, matte(0x3f4448), 0, .3, 0, 1.1, .035, .035, vane);

  // The silo behind the barn.
  const silo = addGroup(THREE, land, 'Silo', Y.silo.x, 0, Y.silo.z);
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; mesh(box, matte(i % 2 ? 0xc9bfae : 0xbdb3a2), Math.sin(a) * 1.62, 3.5, Math.cos(a) * 1.62, .64, 7, .1, silo).rotation.y = a; }
  for (let y = 1; y < 7; y += 1.5) mesh(hoop, matte(0x7e7a74), 0, y, 0, 1.68, 1.68, 1, silo).rotation.x = Math.PI / 2;
  mesh(new THREE.SphereGeometry(1.72, 12, 5, 0, Math.PI * 2, 0, Math.PI / 2), matte(0x8f9ba3), 0, 7, 0, 1, .8, 1, silo);

  // Sunflowers along the barn's sunny side: ringed petals, a seeded heart and broad leaves.
  const petals = leafShape(THREE, kit, 'bloom');
  for (let i = 0; i < 6; i++) {
    const x = Y.sunflowers.x - .9 + i * .4, z = Y.sunflowers.z + (i % 2) * .35, h = 1.7 + (i * 5 % 4) * .22, lean = .05 * (i % 3 - 1);
    mesh(drum, matte(0x5d8a3c), x, h / 2, z, .035, h, .035, land).rotation.z = lean;
    for (let k = 0; k < 4; k++) mesh(leafShape(THREE, kit, 'heart'), matte(k % 2 ? 0x6f9e46 : 0x5f8c3c), x + Math.sin(k * 2.2 + i) * .17, h * (.3 + .15 * k), z + Math.cos(k * 2.2 + i) * .17, .17, .2, .17, land).rotation.set(-1, k * 2.2 + i, 0, 'YXZ');
    for (let ring = 0; ring < 3; ring++) mesh(petals, matte([0xf6c83a, 0xf0b42c, 0xffd858][ring]), x - lean * h * .5, h, z + .06 + ring * .012, .3 - ring * .03, .22, .3 - ring * .03, land).rotation.set(1.25, 0, 0).z = ring * .35;
    mesh(round, matte(0x5d3d22), x - lean * h * .5, h + .015, z + .09, .13, .13, .06, land);
    mesh(round, matte(0x7a5430), x - lean * h * .5, h + .02, z + .115, .08, .08, .05, land);
  }

  // The duck pond: pale shallows round deep water, a ring of stones, reeds, lilies and a little jetty.
  const P = Y.pond, pond = addGroup(THREE, scene, 'Duck pond'), tone = new THREE.Color(), places = [], colors = [], rim = 30;
  const shore = (a, k) => { const wave = 1 + .035 * Math.sin(a * 3 + 1) + .025 * Math.sin(a * 5); return [P.x + Math.cos(a) * P.rx * k * wave, 0, P.z + Math.sin(a) * P.rz * k * wave]; };
  for (let ring = 0; ring < 4; ring++) for (let i = 0; i < rim; i++) {
    const a = i / rim * Math.PI * 2, b = (i + 1) / rim * Math.PI * 2, [p, q, r, t] = [shore(a, ring / 4), shore(b, ring / 4), shore(a, (ring + 1) / 4), shore(b, (ring + 1) / 4)];
    for (const corners of ring ? [[p, q, r], [q, t, r]] : [[p, t, r]]) {
      for (const corner of corners) places.push(...corner);
      tone.setHex([0x4f9db4, 0x5ca9bc, 0x72b9c6, 0x94cfd2][ring]).multiplyScalar(.95 + .1 * hash2(i, ring));
      for (let k = 0; k < 3; k++) colors.push(tone.r, tone.g, tone.b);
    }
  }
  const sheet = new THREE.BufferGeometry();
  sheet.setAttribute('position', new THREE.Float32BufferAttribute(places, 3));
  sheet.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  sheet.computeVertexNormals();
  const surface = new THREE.Mesh(sheet, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  surface.name = 'Pond water';
  surface.position.y = .022;
  pond.add(surface);
  const glints = new THREE.InstancedMesh(box, new THREE.MeshBasicMaterial({ color: 0xeefcff }), 12), spark = new THREE.Matrix4();
  glints.name = 'Pond glints';
  glints.frustumCulled = false;
  pond.add(glints);
  const stones = [];
  for (let i = 0; i < 34; i++) {
    const a = i / 34 * Math.PI * 2;
    if (Math.cos(a) < -.6 && Math.sin(a) > -.2) continue; // the ducks' way in from the yard stays open
    const [x, , z] = shore(a, 1.05), h = hash2(i, 12);
    stones.push([x, .02, z, .2 + .1 * h, .12 + .08 * h, .18 + .06 * h, h * 6, [0xb0a894, 0x989080, 0xc2b8a2, 0x8c9478][i % 4]]);
    if (i % 3 === 0) addReeds(THREE, kit, land, P.x + Math.cos(a) * (P.rx + .3), P.z + Math.sin(a) * (P.rz + .3), 1.15 + .25 * h, { cattails: 1 + i % 2, count: 6 });
  }
  scatter(THREE, land, lump, 'Pond stones', stones);
  for (const [dx, dz, size, flower] of [[1.3, .7, .3, 0xffffff], [-.3, -1.3, .26, 0], [1.7, -.6, .28, 0xf6c6dc], [.9, 1.2, .22, 0]]) addLilyPad(THREE, kit, pond, P.x + dx, .035, P.z + dz, size, flower);

  // The well: a ring of round stones, a shingled roof on posts, a winch with its rope and bucket.
  const well = addGroup(THREE, scene, 'Well', Y.well.x, 0, Y.well.z, .35);
  mesh(drum, matte(0x6f6a60), 0, .42, 0, .74, .84, .74, well);
  for (let row = 0; row < 4; row++) for (let i = 0; i < 13; i++) { const a = (i + (row % 2) * .5) / 13 * Math.PI * 2; mesh(lump, matte([0xa29c8f, 0x8f897c, 0xb5ae9e, 0x9aa08a][(i + row * 2) % 4]), Math.sin(a) * .78, .13 + row * .23, Math.cos(a) * .78, .21, .14, .13, well).rotation.y = a; }
  mesh(drum, matte(0x2f4c5c), 0, .86, 0, .62, .04, .62, well);
  for (const side of [-1, 1]) mesh(box, planed, side * .74, 1.5, 0, .12, 2.1, .12, well);
  const wellRoof = [0xa4553a, 0xb4623f, 0x954a33];
  for (const side of [-1, 1]) addShingles(kit, well, wellRoof, { top: [2.95, side * .02], low: [2.3, side * .84], width: 2, rows: 4, columns: 6 });
  mesh(box, matte(0x7d3f2c), 0, 2.98, 0, 2.05, .1, .14, well);
  mesh(drum, matte(0x7a5a3e), 0, 1.85, 0, .09, 1.5, .09, well).rotation.z = Math.PI / 2;
  for (let i = 0; i < 5; i++) mesh(hoop, matte(0xc8b080), -.16 + i * .08, 1.85, 0, .11, .11, .8, well).rotation.y = Math.PI / 2;
  mesh(box, matte(0x4a4a4c), .86, 1.72, 0, .05, .3, .05, well);
  mesh(box, matte(0x4a4a4c), .95, 1.58, 0, .2, .05, .05, well);
  mesh(box, matte(0xc8b080), 0, 1.45, .11, .03, .7, .03, well);
  mesh(drum, planed, 0, 1.02, .11, .17, .26, .17, well);

  // The hen house on legs: boards, a shingled roof, a round window, a ramp with rungs, and a nest box.
  const coop = addGroup(THREE, scene, 'Hen house', Y.coop.x, 0, Y.coop.z, Math.PI / 2), straw = [0xe8d8b0, 0xdfcca0, 0xf0e2be];
  mesh(box, matte(0xd8c69a), 0, 1.3, 0, 2.1, 1.36, 1.5, coop);
  addPlanks(kit, coop, straw, { y: 1.3, z: .77, width: 2.2, height: 1.4, count: 9 });
  for (const side of [-1, 1]) addPlanks(kit, coop, straw, { x: side * 1.08, y: 1.3, z: 0, width: 1.54, height: 1.4, count: 6, yaw: Math.PI / 2 });
  for (const side of [-1, 1]) addShingles(kit, coop, [0x8a3a32, 0x9a463a, 0x7c332c], { top: [2.62, side * .02], low: [1.94, side * 1.02], width: 2.6, rows: 4, columns: 7 });
  for (const side of [-1, 1]) mesh(new THREE.ConeGeometry(.78, .66, 4, 1), matte(0xdfcca0), side * .96, 2.24, 0, .25, 1, 1.35, coop).rotation.y = 0;
  for (const [x, z] of [[-.95, -.62], [.95, -.62], [-.95, .62], [.95, .62]]) mesh(box, planed, x, .32, z, .12, .66, .12, coop);
  mesh(box, dark, -.3, 1.14, .82, .5, .74, .03, coop);
  for (const [x, y, w, h] of [[-.58, 1.14, .08, .84], [-.02, 1.14, .08, .84], [-.3, 1.55, .64, .08]]) mesh(box, white, x, y, .84, w, h, .05, coop);
  mesh(drum, white, .62, 1.5, .8, .24, .05, .24, coop).rotation.x = Math.PI / 2;
  mesh(drum, matte(0x6e9ab0), .62, 1.5, .82, .18, .05, .18, coop).rotation.x = Math.PI / 2;
  const ramp = addGroup(THREE, coop, 'Hen ramp', -.3, .38, 1.34);
  ramp.rotation.x = .58;
  mesh(box, planed, 0, 0, 0, .5, .05, 1.28, ramp);
  for (let i = 0; i < 6; i++) mesh(box, matte(0xa9865c), 0, .04, -.5 + i * .2, .5, .03, .05, ramp);

  // Bales of hay: bound with twine, loose stalks sticking out.
  const hay = [0xe0c46a, 0xd4b458, 0xecd486].map(matte);
  const bale = (x, y, z, yaw) => {
    const b = addGroup(THREE, land, 'Hay bale', x, y, z, yaw);
    mesh(box, hay[0], 0, 0, 0, 1.36, .84, .86, b);
    for (let i = 0; i < 8; i++) mesh(box, hay[i % 3], (i % 4 - 1.5) * .34, i < 4 ? .2 : -.18, .02, .33, .38, .9, b).rotation.x = .03 * (i % 3 - 1);
    for (const side of [-.38, .38]) mesh(box, matte(0xa8743e), side, 0, 0, .035, .87, .92, b);
    for (let i = 0; i < 8; i++) mesh(tuft, hay[i % 3], -.6 + i * .17, .34, (i % 2 ? 1 : -1) * .38, .8, .7, .8, b).rotation.set((i % 2 ? 1 : -1) * 1.1, i, .3);
  };
  Y.bales.forEach(([x, z], i) => bale(x, .44, z, x + i));
  bale(-5.6, 1.27, 7.5, .4);
  for (const [x, z, sx] of [[-6.6, -7.2, 1.2], [-6, -6.5, .85], [-7.2, -6.7, .7]]) {
    mesh(lump, hay[0], x, .2, z, sx, .62, sx * .85, land);
    for (let i = 0; i < 7; i++) mesh(tuft, hay[i % 3], x + Math.sin(i * 2.4) * sx * .6, .5 * sx, z + Math.cos(i * 2.4) * sx * .5, 1.4, 1.1, 1.4, land).rotation.set(Math.cos(i * 2.4) * .8, i, -Math.sin(i * 2.4) * .8);
  }
  mesh(drum, planed, -5.9, 1.05, -6.1, .025, 1.7, .025, land).rotation.set(.3, 0, .3); // a hay fork
  for (const side of [-.1, 0, .1]) mesh(box, matte(0x4a4a4c), -6.16 + side, 1.98, -5.84, .02, .34, .02, land).rotation.set(.3, 0, .3);

  // The trough with a hand pump.
  const trough = addGroup(THREE, land, 'Water trough', Y.trough.x, 0, Y.trough.z);
  for (const side of [-1, 1]) { mesh(box, planed, 0, .4, side * .33, 1.9, .5, .07, trough).rotation.x = side * .12; mesh(box, matte(0x6e5238), side * .92, .4, 0, .08, .56, .74, trough); mesh(box, matte(0x6e5238), side * .6, .1, 0, .12, .2, .8, trough); }
  mesh(box, matte(0x74b8c8), 0, .56, 0, 1.78, .04, .62, trough);
  const iron = matte(0x4d6a5c);
  mesh(drum, iron, -1.25, .62, 0, .09, 1.24, .09, trough);
  mesh(round, iron, -1.25, 1.28, 0, .13, .1, .13, trough);
  mesh(box, iron, -1.02, 1.02, 0, .4, .09, .09, trough);
  mesh(box, iron, -1.52, 1.36, 0, .6, .05, .06, trough).rotation.z = .5;

  // The pig pen: a rail fence, a shelter with straw, and the sow asleep.
  const pen = addGroup(THREE, land, 'Pig pen', Y.pen.x, 0, Y.pen.z);
  addFence(kit, pen, -2, -1.6, 2, -1.6);
  addFence(kit, pen, -2, -1.6, -2, 1.6);
  addFence(kit, pen, -2, 1.6, .6, 1.6);
  const shelter = addGroup(THREE, pen, 'Pig shelter', 1.25, 0, -.75);
  for (const side of [-1, 1]) addPlanks(kit, shelter, [0x9a6e46, 0x8a6240, 0xa97b50], { x: side * .74, y: .55, z: 0, width: 1.3, height: 1.1, count: 4, yaw: Math.PI / 2 });
  addPlanks(kit, shelter, [0x9a6e46, 0x8a6240, 0xa97b50], { y: .55, z: -.62, width: 1.5, height: 1.1, count: 5 });
  addShingles(kit, shelter, [0x7a6a5a, 0x8a7866, 0x6c5d4f], { top: [1.48, -.8], low: [1.14, .86], width: 1.8, rows: 4, columns: 5 });
  for (let i = 0; i < 6; i++) mesh(lump, hay[i % 3], -.5 + (i % 3) * .5, .1, -.2 + Math.floor(i / 3) * .5, .38, .16, .32, shelter);
  mesh(box, planed, -1.35, .18, 1.05, .8, .26, .4, pen);
  for (let i = 0; i < 4; i++) mesh(lump, matte([0xd8723a, 0x8fb35a, 0xe0a04a, 0xc8503a][i]), -1.6 + i * .17, .33, 1.05, .11, .1, .11, pen);
  const sow = createPig(THREE, scene, kit, Y.pen.x + .9, Y.pen.z + .15, 2.2, { name: 'Sleeping sow', size: 1.45, adult: true });

  // The rail fence round the yard, open at the gate between two tall posts, and trees beyond.
  const gateAt = Y.fence / Math.hypot(...Y.gate);
  for (let i = 0; i < 20; i++) {
    const a0 = i / 20 * Math.PI * 2, a1 = (i + 1) / 20 * Math.PI * 2;
    const x0 = Math.sin(a0) * Y.fence, z0 = Math.cos(a0) * Y.fence, x1 = Math.sin(a1) * Y.fence, z1 = Math.cos(a1) * Y.fence;
    if (Math.hypot((x0 + x1) / 2 - Y.gate[0] * gateAt, (z0 + z1) / 2 - Y.gate[1] * gateAt) < 2.5) continue;
    addFence(kit, land, x0, z0, x1, z1, { posts: 2 });
  }
  for (const [x, z, h] of Y.trees) addAlder(THREE, kit, land, x, z, h);
  for (const [x, z, s] of [[-9.6, -6.6, 1.1], [9.8, 6.2, 1], [-3.2, 9.6, .9], [11, -1, 1.2]]) addShrub(THREE, kit, land, x, z, s, 0x6f9a4a, [0xf6d24a, 0xffffff]);
  for (const [x, z] of [[-5.6, 8.6], [4.6, 8.4], [-9.2, 4.4], [9.4, -4]]) addFlowers(THREE, kit, land, x, z, [0xf6d24a, 0xffffff, 0xe86a6a], { count: 6 });
  for (const [x, z] of [[-3.6, -5.4], [7.2, -.2]]) addStone(THREE, kit, land, x, z, .5, { moss: 0 });
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * Math.PI * 2 + .2, x = Math.sin(a) * (Y.fence - .6), z = Math.cos(a) * (Y.fence - .6);
    if (Math.hypot(x - Y.gate[0], z - Y.gate[1]) < 2.6 || Math.hypot(x - Y.pen.x, z - Y.pen.z) < 3) continue;
    addFlowers(THREE, kit, land, x, z, [[0xf6d24a, 0xffffff], [0xe86a6a, 0xf4a0c8], [0xb08ae0, 0xffffff]][i % 3], { count: 5, h: .45 });
  }
  // A wheelbarrow of pumpkins, sacks of grain, crates of apples and milk churns.
  const barrow = addGroup(THREE, land, 'Wheelbarrow', 3.8, 0, -5.6, .4), blue = matte(0x6a8aa0);
  mesh(box, blue, 0, .42, 0, .72, .06, 1.05, barrow);
  for (const side of [-1, 1]) { mesh(box, blue, side * .4, .58, 0, .05, .34, 1.1, barrow).rotation.z = side * -.25; mesh(box, planed, side * .3, .42, -.55, .07, .07, 1.3, barrow); mesh(box, planed, side * .3, .2, -.42, .06, .42, .06, barrow); }
  for (const z of [-.52, .52]) mesh(box, blue, 0, .58, z, .76, .32, .05, barrow);
  mesh(hoop, matte(0x3a3a3a), 0, .24, .78, .2, .2, 1.6, barrow).rotation.y = Math.PI / 2;
  for (const [x, y, z, r] of [[-.15, .68, .2, .23], [.18, .66, -.16, .2], [-.14, .66, -.3, .17]]) { for (let k = 0; k < 6; k++) mesh(round, matte(k % 2 ? 0xe8863a : 0xdc7630), x + Math.sin(k * 1.047) * r * .45, y, z + Math.cos(k * 1.047) * r * .45, r * .6, r * .8, r * .6, barrow); mesh(box, matte(0x5f7a3a), x, y + r * .85, z, .05, .12, .05, barrow); }
  for (const [x, z, yaw] of [[-7.5, -5.9, .3], [-8, -6.4, -.4], [3, -7.2, .8]]) { mesh(lump, matte(0xd8c8a0), x, .34, z, .34, .44, .28, land).rotation.y = yaw; mesh(lump, matte(0xe4d6b2), x, .74, z, .14, .1, .12, land); mesh(hoop, matte(0xa8743e), x, .68, z, .1, .1, .5, land).rotation.x = Math.PI / 2; }
  for (const [x, z, y, yaw] of [[-9.3, 3.1, .22, .2], [-8.6, 3.5, .22, -.3], [-8.95, 3.3, .67, .1]]) {
    const crate = addGroup(THREE, land, 'Apple crate', x, y, z, yaw);
    for (const side of [-1, 1]) for (const h of [-.12, .1]) { mesh(box, matte(0xb08a5a), 0, h, side * .28, .64, .16, .04, crate); mesh(box, matte(0xa17c4e), side * .3, h, 0, .04, .16, .56, crate); }
    mesh(box, matte(0x6e5238), 0, -.12, 0, .58, .16, .52, crate);
    for (let k = 0; k < 9; k++) mesh(round, matte([0xd8403a, 0xe2584a, 0xa8c24e][k % 3]), (k % 3 - 1) * .17, .1, (Math.floor(k / 3) - 1) * .16, .09, .09, .09, crate);
  }
  for (const [x, z] of [[2.3, -6.6], [2.78, -6.42]]) { mesh(drum, matte(0xc8ccd0), x, .28, z, .19, .56, .19, land); mesh(drum, matte(0xb4babf), x, .62, z, .11, .16, .11, land); mesh(drum, matte(0xd8dcdf), x, .72, z, .14, .05, .14, land); mesh(hoop, matte(0x9aa0a6), x, .3, z, .195, .195, .6, land).rotation.x = Math.PI / 2; }
  addHills(THREE, kit, land, HILLS);
  for (const part of [land, barn, well, coop]) batchStaticMeshes(THREE, part);

  // The washing on its line, moving in the breeze.
  const W = Y.laundry, washing = addGroup(THREE, scene, 'Washing line', W.x, 0, 0), cloths = [];
  for (const z of [W.z0, W.z1]) { mesh(box, planed, 0, 1, z, .1, 2, .1, washing); mesh(box, planed, 0, 1.95, z, .6, .08, .08, washing); }
  mesh(box, matte(0xe8e0cc), 0, 1.93, (W.z0 + W.z1) / 2, .02, .02, W.z1 - W.z0, washing);
  [[.5, .8, .9, 0xffffff], [1.55, .7, .72, 0x7fb2d8], [2.5, .62, .95, 0xf6d878], [3.3, .5, .6, 0xe8857a], [4.1, .7, .84, 0xfff6ea]].forEach(([at, w, h, color]) => {
    const cloth = addGroup(THREE, washing, 'Hanging cloth', 0, 1.92, W.z0 + at);
    cloths.push([.5, 1].map(k => { // the lower half follows the upper one
      const piece = addGroup(THREE, k === .5 ? cloth : cloths.pivot, 'Cloth fold', 0, k === .5 ? 0 : -h / 2, 0);
      mesh(box, matte(color), 0, -h / 4, 0, .025, h / 2 + .015, w, piece);
      cloths.pivot = piece;
      return piece;
    }));
    for (const side of [-1, 1]) mesh(box, planed, 0, 1.92, W.z0 + at + side * w * .36, .05, .12, .035, washing);
  });

  const inYard = (x, z) => Math.hypot(x, z) < 9.4;
  const nature = addNature(THREE, scene, kit, { season: 'summer', hills: HILLS, sun: [.2, .55], reach: 18, grass: 1700,
    open: (x, z) => !inYard(x, z) && Math.abs(Math.hypot(x, z) - Y.fence) > .2 && !(Math.abs(x - B.x) < B.w / 2 + .4 && Math.abs(z - B.z) < B.d / 2 + .4) && Math.hypot(x - Y.silo.x, z - Y.silo.z) > 1.9,
    woods: (x, z) => Math.hypot(x - Y.silo.x, z - Y.silo.z) > 4 });
  const butterflies = addButterflies(THREE, scene, kit, [[-5.4, 6.2, 0xf6d24a], [5.4, 6, 0xffffff], [2.9, -7.4, 0xf2a03a]]);
  const swallows = addSwallows(THREE, scene, kit, { center: [-2, 8, -7], reach: [9, 6] });
  let time = 0;
  const show = () => {
    for (let i = 0; i < glints.count; i++) {
      const a = i * 2.4, r = .25 + .6 * hash2(i, 31);
      spark.makeScale(.08 + .34 * Math.abs(Math.sin(time * .8 + i * 1.7)), .006, .03).setPosition(P.x + Math.cos(a) * P.rx * r + .1 * Math.sin(time * .5 + i), .034, P.z + Math.sin(a) * P.rz * r);
      glints.setMatrixAt(i, spark);
    }
    glints.instanceMatrix.needsUpdate = true;
    vane.rotation.y = .5 + .5 * Math.sin(time * .32) + .12 * Math.sin(time * 1.1);
    cloths.forEach((folds, i) => folds.forEach((fold, k) => { fold.rotation.z = .1 + .12 * Math.sin(time * 1.5 + i * .9 - k * 1.1) + .05 * Math.sin(time * 3.1 + i); }));
  };
  show();
  /** The life round the edge: water, washing, weathercock, the sow, clouds, butterflies and swallows. */
  const air = {
    update(dt) { time += dt; show(); sow.pose(dt); for (const life of [nature, butterflies, swallows]) life.update(dt); },
    reset() { time = 0; show(); sow.reset(); sow.pose(0); for (const life of [nature, butterflies, swallows]) life.reset(); },
  };
  return { pond, air };
}
