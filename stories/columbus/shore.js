import { addGroup } from '../../core/geometry.js';
import { TAU, chance, createInstances, lambert, shapeOf, shapesOf } from './props.js';

// The coast of Portugal where Christopher comes ashore: a sandy beach round the middle, the
// sea on the far side (-z), golden cliffs, a white fishing village and umbrella pines.
export const SHORE_Z = -4.5;
export const WATER_Y = -.35;
const EDGE = 84;
const ramp = (a, b, v) => Math.max(0, Math.min(1, (v - a) / (b - a)));
/** Height of the sand: under water beyond the shore line, dunes and hills far from the middle. */
export const sandAt = (x, z) => -1.3 * ramp(0, 1, (SHORE_Z + 1.5 - z) / 3.5) +
  ramp(20, 46, Math.hypot(x, z)) * ramp(SHORE_Z + 1, SHORE_Z + 14, z) * (6 + 2.6 * Math.sin(x * .1) * Math.cos(z * .08 + 1));

/** `keep` lists spots [x, z, radius] without pebbles, grass, houses or trees. */
export function createShore(THREE, scene, kit, { keep = [] } = {}) {
  const { matte, mesh } = kit, land = addGroup(THREE, scene, 'Shore'), color = new THREE.Color();
  const free = (x, z, gap = 0) => !keep.some(([kx, kz, r]) => Math.hypot(x - kx, z - kz) < r + gap);

  // Sand, darker where it is wet, turning to grass up the hills.
  const sands = [0xf2d498, 0xeacb8c, 0xf6dca4, 0xe6c484].map(hex => new THREE.Color(hex)), wet = new THREE.Color(0xc4a06a), greens = [0x6a9a48, 0x7eaa50, 0x5a8a40].map(hex => new THREE.Color(hex));
  const corners = [], colors = [];
  const tile = (x, z, w, d) => [[[x, z], [x, z + d], [x + w, z + d]], [[x, z], [x + w, z + d], [x + w, z]]].forEach((face, n) => {
    const seed = Math.round((x + 90) * 31 + (z + 90) * 7) * 2 + n;
    color.copy(sands[seed % 4]).lerp(wet, ramp(SHORE_Z + 2.5, SHORE_Z + .5, z));
    if (sandAt(x + w / 2, z + d / 2) > .8) color.copy(greens[seed % 3]);
    for (const [px, pz] of face) { corners.push([px, sandAt(px, pz), pz]); colors.push(color.r, color.g, color.b); }
  });
  for (let x = -14; x < 14; x++) for (let z = -9; z < 14; z++) tile(x, z, 1, 1);
  for (let x = -86; x < 86; x += 4) for (let z = -9; z < 86; z += 4) if (!(x >= -14 && x < 14 && z < 14) && Math.hypot(x, z) < EDGE) tile(x, z, 4, 4);
  for (let x = -14; x < 14; x += 4) for (let z = 14; z < 84; z += 4) tile(x, z, 4, 4);
  const floor = shapeOf(THREE, corners); floor.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  mesh(floor, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 0, 0, 0, 1, 1, 1, land).name = 'Sand';

  // Pebbles, shells and tufts of beach grass.
  const pebbles = [], tufts = [], blade = [[-.05, 0, 0], [.05, 0, 0], [.02, 1, .2], [-.05, 0, 0], [.02, 1, .2], [-.02, .9, .12]];
  for (let i = 0; i < 260; i++) { const r = 2.4 + 17 * Math.sqrt(chance(i + 20)), a = i * 2.39996, x = Math.sin(a) * r, z = Math.cos(a) * r; if (z > SHORE_Z + .6 && free(x, z, .2)) pebbles.push([x, z, i]); }
  for (let i = 0; i < 700; i++) { const r = 11 + 22 * chance(i + 700), a = i * 2.39996 + 1, x = Math.sin(a) * r, z = Math.cos(a) * r; if (z > SHORE_Z + 3 && free(x, z, .3)) tufts.push([x, z, i]); }
  const stones = createInstances(THREE, land, 'Pebbles', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xffffff), pebbles.length), grass = createInstances(THREE, land, 'Beach grass', shapeOf(THREE, blade), new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide }), tufts.length * 3);
  pebbles.forEach(([x, z, seed], i) => { const s = .05 + .09 * chance(seed + 5); stones.put(i, [x, sandAt(x, z) + s * .3, z], [s, s * .5, s * .8], [0, seed, 0]); stones.color(i, [0xffffff, 0xffc0b0, 0xc0a890, 0xfff0c8, 0x9a9490][seed % 5]); });
  tufts.forEach(([x, z, seed], i) => { for (let n = 0; n < 3; n++) { grass.put(i * 3 + n, [x + .08 * (n - 1), sandAt(x, z) - .02, z], [1.6, .35 + .4 * chance(seed * 3 + n), 1], [(chance(seed + n) - .5) * .4, n * 2.1 + seed, 0]); grass.color(i * 3 + n, [0x8aaa4a, 0xa4bc5c, 0x6a9440][seed % 3]); } });

  // Golden sea cliffs at both ends of the beach.
  const rocks = createInstances(THREE, land, 'Cliffs', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffffff), 44);
  for (let i = 0; i < 44; i++) {
    const side = i % 2 ? 1 : -1, n = Math.floor(i / 2), x = side * (15 + n * 1.35 + 2.4 * chance(i)), z = -3 - 11 * chance(i + 40), s = 2 + 2.6 * chance(i + 80);
    rocks.put(i, [x, s * .3 - .6, z], [s, s * (1 + .8 * chance(i + 3)), s * .9], [0, i, .1 * chance(i + 9)]); rocks.color(i, [0xd89a58, 0xc8844a, 0xe4ac68, 0xb87a48][i % 4]);
  }

  // The fishing village: white houses with red roofs and blue doors.
  const spots = [];
  for (let i = 0; i < 34; i++) {
    const a = -1.9 + 3.8 * i / 34 + .08 * chance(i), r = 17 + 7 * (i % 3) + 2 * chance(i + 7), x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (z > SHORE_Z + 3 && free(x, z, 2)) spots.push({ x, z, yaw: a + Math.PI, w: 2.2 + chance(i + 11), h: 1.9 + 1.4 * chance(i + 13), seed: i });
  }
  const walls = createInstances(THREE, land, 'House walls', kit.box, lambert(THREE, 0xffffff), spots.length), roofs = createInstances(THREE, land, 'House roofs', new THREE.CylinderGeometry(0, .72, 1, 4).rotateY(Math.PI / 4), matte(0xd0603a), spots.length);
  const doors = createInstances(THREE, land, 'House doors', kit.box, matte(0x2f6aa8), spots.length), panes = createInstances(THREE, land, 'House windows', kit.box, matte(0x3f5a78), spots.length * 2);
  spots.forEach(({ x, z, yaw, w, h }, i) => {
    const y = sandAt(x, z) - .15, sin = Math.sin(yaw), cos = Math.cos(yaw), at = (side, up, out) => [x + cos * side + sin * out, y + up, z - sin * side + cos * out];
    walls.put(i, at(0, h / 2, 0), [w, h, 2.2], [0, yaw, 0]); walls.color(i, [0xfff8ec, 0xfdeec8, 0xffffff, 0xf6dcc0][i % 4]);
    roofs.put(i, at(0, h + .5, 0), [w * 1.15, 1, 2.7], [0, yaw, 0]); doors.put(i, at(0, .6, 1.12), [.6, 1.2, .08], [0, yaw, 0]);
    for (const s of [0, 1]) panes.put(i * 2 + s, at((s ? .3 : -.3) * w, h - .6, 1.12), [.38, .45, .06], [0, yaw, 0]);
  });

  // Umbrella pines on the hills.
  const trees = [];
  for (let i = 0; i < 300; i++) { const r = 24 + 46 * Math.sqrt(chance(i + 1500)), a = i * 2.39996 + .5, x = Math.sin(a) * r, z = Math.cos(a) * r; if (z > SHORE_Z + 3) trees.push([x, z, i]); }
  const trunks = createInstances(THREE, land, 'Pine trunks', new THREE.CylinderGeometry(.13, .22, 1, 5).translate(0, .5, 0), matte(0x8a5a38), trees.length), crowns = createInstances(THREE, land, 'Pine crowns', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffffff), trees.length);
  trees.forEach(([x, z, seed], i) => {
    const y = sandAt(x, z) - .1, h = 1.8 + 1.8 * chance(seed + 4), s = 1 + chance(seed + 9);
    trunks.put(i, [x, y, z], [1, h, 1]); crowns.put(i, [x, y + h + .3, z], [1.7 * s, .62 * s, 1.7 * s]); crowns.color(i, [0x3f7a40, 0x52903f, 0x2f6a3c, 0x6a9a44][seed % 4]);
  });

  // Driftwood.
  const wood = shapesOf(THREE, kit)(land);
  for (const [x, z, a] of [[-7.5, -2.2, .4], [8.2, 1.4, 2], [-3, 9.5, 1.1]]) { const log = wood.pipe(0xb08a64, x, .1, z, .13, .17, 1.7, 7); log.rotation.set(Math.PI / 2, 0, a); }
  for (let i = 0; i < 9; i++) { const a = i * 2.39996, r = 3 + 3 * chance(i + 66), x = Math.sin(a) * r, z = Math.abs(Math.cos(a) * r); for (let n = 0; n < 5; n++) wood.ball(0xff9a6a, x + Math.sin(n / 5 * TAU) * .1, .03, z + Math.cos(n / 5 * TAU) * .1, .1, .03, .045).rotation.y = n / 5 * TAU + Math.PI / 2; }
}
