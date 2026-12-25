import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSea } from './harbour.js';
import { TAU, chance, createInstances, lambert, shapeOf, shapesOf } from './props.js';

// The village on the beach of Guanahani: a turquoise sea, sand that turns into earth and
// grass, coconut palms, great trees, green mountains, and the round houses (bohíos) of the
// Taíno: walls of upright poles and high roofs of thatched palm leaves.
export const ISLAND = Object.freeze({ shore: -10, sea: -.3 });
export const HOUSES = Object.freeze([[-15, 7], [14, 10], [-7, 18], [7, 19], [-19, -3], [18, -1]]);
export const PALMS = Object.freeze([[-11.5, -8], [11.5, -7], [-13.5, 3], [13, 3.5], [-10.5, 12.5], [9.5, 13.5], [0, 15], [-19, 13], [20, 9], [-23, 4], [23, -6]]);
/** Racks and woodpiles: [x, z, radius, height]. */
const DECOR = Object.freeze([[-15.5, -5.5, 1.8, 2.2], [15, -5, 1.8, 2.2], [-3.5, 15, 1.6, 1.2]]);
/** How high the camera must stay over the village's own things (-1 where there is nothing). */
export const islandBulk = (x, z) => Math.max(-1,
  ...PALMS.map(([px, pz]) => (Math.hypot(x - px, z - pz) < 2 ? 7.2 : -1)),
  ...HOUSES.map(([px, pz]) => (Math.hypot(x - px, z - pz) < 3.6 ? 6 : -1)),
  ...DECOR.map(([px, pz, r, h]) => (Math.hypot(x - px, z - pz) < r ? h : -1)));

const up = (THREE, from, to) => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3().subVectors(to, from).normalize());

/** A frond: a long pointed leaf with a ragged edge that arches out along +z and droops. */
function frondShape(THREE) {
  const N = 12, spine = k => [0, .9 * k - 2.1 * k * k, 2.9 * k], wide = (k, i) => .55 * Math.sin(Math.PI * Math.min(.96, k * .9 + .08)) * (i % 2 ? .62 : 1);
  const corners = [];
  for (let i = 0; i < N; i++) {
    const a = spine(i / N), b = spine((i + 1) / N), wa = wide(i / N, i), wb = wide((i + 1) / N, i + 1);
    for (const s of [-1, 1]) { const ea = [s * wa, a[1] - wa * .35, a[2]], eb = [s * wb, b[1] - wb * .35, b[2]]; corners.push(a, ea, eb, a, eb, b); }
  }
  return shapeOf(THREE, corners);
}

export function createPalm(THREE, kit, parent, x, z, n) {
  const { mesh, matte } = kit, own = shapesOf(THREE, kit), tree = addGroup(THREE, parent, 'Palm', x, 0, z, n * 2.4);
  const bend = .9 + chance(n) * .9, tall = 5 + chance(n + 7) * .7, at = k => new THREE.Vector3(bend * k * k, tall * k, 0);
  // The trunk: rings that lean along one smooth curve, each a little inside the next.
  const STEPS = 9;
  for (let i = 0; i < STEPS; i++) {
    const a = at(i / STEPS), b = at((i + 1) / STEPS), r = .25 - .1 * i / STEPS;
    const ring = mesh(new THREE.CylinderGeometry(r * .82, r, a.distanceTo(b) * 1.08, 8), matte(i % 2 ? 0xa57c50 : 0x8a6440), 0, 0, 0, 1, 1, 1, tree);
    ring.position.addVectors(a, b).multiplyScalar(.5); ring.quaternion.copy(up(THREE, a, b));
  }
  const head = at(1), top = addGroup(THREE, tree, 'Palm leaves', head.x, head.y, 0), leaves = own(top), shape = frondShape(THREE);
  const greens = [0x2f8a3c, 0x46a84a, 0x5cbc4e].map(tint => lambert(THREE, tint, { side: THREE.DoubleSide }));
  for (let i = 0; i < 9; i++) {
    const leaf = mesh(shape, greens[i % 3], 0, .1 * (i % 3), 0, 1, 1, .8 + .25 * chance(n * 11 + i), top);
    leaf.rotation.set(-.35 * (i % 3) + .1, i / 9 * TAU, 0, 'YXZ');
  }
  for (let i = 0; i < 4; i++) leaves.ball(i % 2 ? 0x9a6a34 : 0x7aa040, Math.sin(i * 1.7) * .22, -.22, Math.cos(i * 1.7) * .22, .2, .23, .2);
  leaves.ball(0x6a8a34, 0, .05, 0, .22, .28, .22);
  return top;
}

/** The sand by the sea, earth round the houses and grass behind them, in soft patches. */
function createGround(THREE, group, dim) {
  const W = 120, D = 62, geometry = new THREE.PlaneGeometry(W, D, 80, 52).rotateX(-Math.PI / 2).translate(0, 0, ISLAND.shore + D / 2), at = geometry.attributes.position;
  const sand = new THREE.Color(0xf2dca4), earth = new THREE.Color(0xc99a62), grass = new THREE.Color(0x7cab4a), deep = new THREE.Color(0x5d8c3c), c = new THREE.Color(), colors = [];
  for (let i = 0; i < at.count; i++) {
    const x = at.getX(i), z = at.getZ(i), r = Math.hypot(x, z), n = .5 + .5 * Math.sin(x * .53 + Math.sin(z * .31) * 2) * Math.cos(z * .47 + Math.sin(x * .23) * 2);
    const smooth = (a, b, v) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
    c.copy(sand).lerp(earth, .65 * smooth(.62, .82, n) + .4 * smooth(8, 15, r) * smooth(-7, -1, z));
    c.lerp(grass, smooth(12, 17, r + 6 * n - 3) * smooth(-7, -2, z)).lerp(deep, smooth(.55, .9, n) * smooth(18, 26, r));
    c.multiplyScalar(dim * (.94 + .12 * chance(i + 5)));
    colors.push(c.r, c.g, c.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const ground = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true }));
  ground.name = 'Village ground'; group.add(ground);
}

/** A bohío: stones, a wall of upright poles bound with cords, three tiers of thatch, a porch. */
function createHouse(THREE, kit, group, x, z, n) {
  const house = addGroup(THREE, group, 'House', x, 0, z, Math.atan2(-x, -z)), { mesh } = kit, { box, pipe, cone, ball } = shapesOf(THREE, kit)(house);
  const big = n % 3 === 0 ? 1.12 : 1, R = 2.1 * big;
  pipe(0x8a8078, 0, .12, 0, R + .2, R + .3, .24, 18); pipe(0x8a6238, 0, 1.2, 0, R - .12, R - .12, 2.2, 18);
  for (let i = 0; i < 34; i++) { const a = i / 34 * TAU; if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < .3) continue; pipe(i % 3 === 0 ? 0xb98a54 : i % 3 === 1 ? 0xcaa066 : 0xa87a46, Math.sin(a) * R, 1.18, Math.cos(a) * R, .12, .13, 2.15, 6); }
  for (const y of [.55, 1.75]) mesh(new THREE.TorusGeometry(R + .08, .06, 5, 30), kit.matte(0x6a4428), 0, y, 0, 1, 1, 1, house).rotation.x = Math.PI / 2;
  // The thatch: each tier with a ragged fringe of leaves hanging from its edge.
  [[2.25, R + .95, 1.5, 0xc7a052], [3.05, R + .25, 1.45, 0xb8904a], [3.9, R - .65, 1.3, 0xc7a052]].forEach(([y, r, h, tint], tier) => {
    cone(tint, 0, y + h / 2, 0, r, h, 18);
    const count = 36 - tier * 8;
    for (let i = 0; i < count; i++) { const a = (i + .3 * tier) / count * TAU, drop = .34 + .16 * chance(n * 50 + tier * 40 + i), leaf = mesh(new THREE.ConeGeometry(.19, drop, 4), kit.matte(i % 2 ? 0xd4ae60 : 0xa8843e), Math.sin(a) * (r - .06), y - drop * .3, Math.cos(a) * (r - .06), 1, 1, .4, house); leaf.rotation.set(Math.PI, a, 0, 'YXZ'); }
  });
  cone(0x9a7a38, 0, 5.3, 0, .42, .75, 9); pipe(0x6a4428, 0, 5.8, 0, .05, .06, .55, 6); ball(0x6a4428, 0, 6.1, 0, .13);
  // The doorway: dark inside, two carved posts, a lintel and a woven mat before it.
  box(0x3a241a, 0, .98, R - .04, .95, 1.72, .14); for (const s of [-1, 1]) { pipe(0x6a4428, s * .58, 1, R + .16, .1, .12, 2, 7); ball(0xd8452e, s * .58, 1.6, R + .27, .08); ball(0xf4ead2, s * .58, 1.3, R + .27, .07); }
  box(0x6a4428, 0, 2.05, R + .16, 1.45, .14, .2);
  for (let i = 0; i < 5; i++) box(i % 2 ? 0xd8452e : 0xe8c890, 0, .26, R + .45 + i * .18, 1.1, .03, .18);
  // A clay pot and a basket by the door.
  ball(0xb8623a, 1.35, .45, R + .2, .3, .34, .3); pipe(0xa8522e, 1.35, .82, R + .2, .17, .14, .14, 10); pipe(0xc08a4c, -1.35, .42, R + .2, .34, .26, .36, 10); for (let i = 0; i < 3; i++) ball(0xf0c040, -1.45 + i * .11, .66, R + .2 + (i % 2) * .1, .11);
}

function createDecor(THREE, kit, group) {
  const { box, pipe, ball, cone } = shapesOf(THREE, kit)(group), [left, right, wood] = DECOR;
  // Drying racks with fish.
  for (const [x, z] of [left, right]) {
    for (const s of [-1, 1]) pipe(0x6a4428, x + s * 1.3, 1, z, .08, .1, 2, 6); for (const y of [1.3, 1.9]) box(0x8a6440, x, y, z, 2.8, .08, .08);
    for (let i = 0; i < 6; i++) { ball(i % 2 ? 0x8ab8d8 : 0xa8c4c0, x - 1 + i * .4, 1.65, z, .08, .2, .05); cone(0x7aa0b8, x - 1 + i * .4, 1.4, z, .09, .14, 4); }
  }
  // Firewood and a log to sit on.
  const [x, z] = wood; for (let i = 0; i < 6; i++) pipe(0x9a7248, x - .4 + (i % 3) * .4 + Math.floor(i / 3) * .2, .18 + Math.floor(i / 3) * .3, z, .17, .17, 1.4, 8).rotation.x = Math.PI / 2;
  pipe(0x8a6440, x + 1.1, .24, z, .24, .24, 1.8, 9).rotation.z = Math.PI / 2;
}

export function createIsland(THREE, scene, kit, { dim = 1 } = {}) {
  const { matte } = kit, group = addGroup(THREE, scene, 'Guanahani'), own = shapesOf(THREE, kit)(group);
  const sea = createSea(THREE, scene, { edge: ISLAND.shore + .6, level: ISLAND.sea });
  createGround(THREE, group, dim);
  own.box(0xe8d29a, 0, -.5, 26, 120, .9, 72);
  own.ball(0xfff0c8, 0, -.12, ISLAND.shore, 46, .16, 1.3);
  for (const [i, [x, z]] of HOUSES.entries()) createHouse(THREE, kit, group, x, z, i);
  createDecor(THREE, kit, group);
  PALMS.forEach(([x, z], i) => createPalm(THREE, kit, group, x, z, i + 1));

  const scatter = (name, geometry, material, count, from, to, place) => {
    const items = createInstances(THREE, group, name, geometry, material, count);
    for (let i = 0; i < count; i++) {
      const a = chance(i * 3 + count) * TAU, r = from + (to - from) * chance(i * 7 + count + 1), x = Math.sin(a) * r, z = Math.max(ISLAND.shore + 1.4, Math.cos(a) * r);
      place(items, i, x, z, chance(i + count + 2));
    }
    return items;
  };
  // Tufts of grass, little flowers, pebbles and leafy plants: low, so the camera passes over.
  const blade = new THREE.ConeGeometry(1, 1, 4).translate(0, .5, 0);
  const tufts = scatter('Grass tufts', blade, matte(0xffffff), 520, 4, 26, (items, i, x, z, k) => { items.put(i, [x + (i % 4) * .09, 0, z], [.05, .2 + .22 * k, .05], [.5 * (chance(i) - .5), 0, .5 * (chance(i + 9) - .5)]); items.color(i, [0x6a9a3a, 0x86b448, 0x9ac050][i % 3]); });
  tufts.mesh.instanceColor.needsUpdate = true;
  scatter('Flowers', new THREE.IcosahedronGeometry(1, 0), matte(0xffffff), 130, 6, 24, (items, i, x, z, k) => { items.put(i, [x, .12 + .1 * k, z], .07 + .05 * k); items.color(i, [0xff5a6a, 0xffd23a, 0xffffff, 0xff8ab4, 0xa878e8][i % 5]); });
  scatter('Pebbles', new THREE.IcosahedronGeometry(1, 0), matte(0xc8b898), 90, 3.5, 17, (items, i, x, z, k) => items.put(i, [x, .02, z], [.07 + .1 * k, .05, .08 + .08 * k], [0, k * 6, 0]));
  const leaf = frondShape(THREE).scale(.55, .55, .42);
  const ferns = createInstances(THREE, group, 'Ferns', leaf, lambert(THREE, 0x3f9a48, { side: THREE.DoubleSide }), 34 * 6);
  for (let i = 0; i < 34; i++) { const a = (i + .5 * chance(i)) / 34 * TAU, r = 14.5 + 6 * chance(i + 40), x = Math.sin(a) * r, z = Math.cos(a) * r; for (let j = 0; j < 6; j++) ferns.put(i * 6 + j, [x, z < ISLAND.shore + 1 ? -9 : .25, z], .7 + .5 * chance(i + 80), [-.5, j / 6 * TAU, 0]); }
  // The conuco: heaps of earth with cassava and maize.
  const heaps = createInstances(THREE, group, 'Garden heaps', new THREE.IcosahedronGeometry(1, 0), matte(0x9a6a40), 48), stems = createInstances(THREE, group, 'Garden plants', new THREE.IcosahedronGeometry(1, 0), matte(0x5aa838), 48 * 3);
  [[-12, 14], [12, -2.5], [-12.5, -2.5], [3, 14]].forEach(([gx, gz], g) => { for (let i = 0; i < 12; i++) { const n = g * 12 + i, x = gx + (i % 4) * .8 - 1.2, z = gz + Math.floor(i / 4) * .8 - .8; heaps.put(n, [x, 0, z], [.34, .18, .34]); for (let j = 0; j < 3; j++) stems.put(n * 3 + j, [x + .12 * Math.sin(j * 2.1), .3 + .14 * j, z + .12 * Math.cos(j * 2.1)], [.2 - .04 * j, .06, .09], [0, j * 2.1, .4]); } });
  // Great round trees and thick bushes behind, then green mountains on the land side.
  const trunks = createInstances(THREE, group, 'Tree trunks', new THREE.CylinderGeometry(.7, 1, 1, 7), matte(0x7a5a3a), 26), crowns = createInstances(THREE, group, 'Tree crowns', new THREE.IcosahedronGeometry(1, 1), matte(0xffffff), 26 * 4);
  for (let i = 0; i < 26; i++) {
    const a = (i + .6 * chance(i + 3)) / 26 * TAU, r = 25 + 7 * chance(i + 5), x = Math.sin(a) * r, z = Math.cos(a) * r, h = 3 + 2.4 * chance(i + 11), y = z < ISLAND.shore + 2 ? -30 : 0;
    trunks.put(i, [x, y + h / 2, z], [.45, h, .45]);
    [[0, 0, 0, 2.3], [1.5, -.4, .3, 1.6], [-1.4, -.3, -.4, 1.7], [.2, 1.1, .2, 1.5]].forEach(([dx, dy, dz, s], j) => { crowns.put(i * 4 + j, [x + dx, y + h + dy + .6, z + dz], [s, s * .78, s]); crowns.color(i * 4 + j, [0x2f7a3a, 0x3f9246, 0x56a84a, 0x74b84e][(i + j) % 4]); });
  }
  const hills = createInstances(THREE, group, 'Mountains', new THREE.ConeGeometry(1, 1, 9), matte(0xffffff), 16);
  for (let i = 0; i < 16; i++) { const a = -2.05 + i * .273, r = 58 + 9 * chance(i + 2), h = 13 + 13 * chance(i + 8); hills.put(i, [Math.sin(a) * r, h / 2 - 1, Math.cos(a) * r], [11 + 6 * chance(i + 4), h, 11], [0, chance(i) * 6, 0]); hills.color(i, [0x4f8a5a, 0x3f7452, 0x669a6a, 0x5a8878][i % 4]); }
  // The many colours of all these fixed things become one mesh each.
  mergeColoredParts(THREE, group);
  return { sea };
}
