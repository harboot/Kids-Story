import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { flowerShape, petalLook, petalShape } from './blossom.js';
import { TAU, chance, createInstances, lambert, shapeOf } from './props.js';
import { addBushes, addFerns, addForest, addMountains, limbShape } from './woods.js';

// Spring in the orchard of scene 4, seen from high in the oldest apple tree. Bibi's bough
// passes under the origin; the trunk stands behind it. Everything tall stays outside CLEAR.
export const CLEAR = 9.6;
export const TRUNK = Object.freeze({ x: -1, z: -15.5, front: -13.1 });
/** The top of the bough at the origin. */
export const BOUGH = 8.95;
/** Bibi's flower in the middle, the first flower (later Titi's), and the one that becomes an apple: [x, top of the heart, z]. */
export const FLOWERS = Object.freeze({ home: Object.freeze([0, 9.55, 0]), first: Object.freeze([-3.35, 9.2, 1.1]), apple: Object.freeze([2.7, 8.7, -2.4]) });
/** The ring of buds round Bibi: angle, height. */
export const BUDS = Object.freeze([[-.52, 9.1], [0, 8.95], [.5, 8.9], [1, 9.05], [1.52, 8.95], [3, 9.1], [3.5, 8.95], [4, 9.1], [4.4, 9]].map(entry => Object.freeze(entry)));
export const BUD_RING = 4;
export const HOMES = Object.freeze({ nest: [8.4, 9.5, -8], dormouse: [-10.4, 9, -5.4], caterpillar: [-11.4, 8.7, 3.4], swing: [11.6, 16.2, 1.4], sheep: [4, 0, 23], windmill: [27, 0, -27] });
const BOUGHS = Object.freeze({
  left: [[-1, 8, -15], [-6, 8.6, -11], [-10.4, 8.2, -5], [-11.6, 7.9, 3], [-10.6, 7.7, 8]],
  right: [[-1, 10, -15], [5, 9.2, -12], [8.8, 8.7, -8], [12.4, 8.4, -2], [13.6, 8, 5]],
  highLeft: [[-1, 14, -15], [-8, 17.8, -11], [-13.4, 17.4, -1], [-12, 17, 8]],
  highRight: [[-1, 14, -15], [6.5, 17.6, -11], [11.8, 16.9, 0], [11, 16.6, 8]],
  back: [[-1, 13, -16], [2, 18, -20], [5, 20, -25]],
});

export const orchardAt = (x, z) => { const far = smooth((Math.hypot(x, z) - 26) / 42); return .3 * Math.sin(x * .24 + 1) * Math.cos(z * .21) + far * (6 + 3 * Math.sin(x * .08 + 1) * Math.cos(z * .07)); };
/** What the camera must clear at (x, z): the flowers and buds round Bibi, the tree outside. */
export const pollenGround = (x, z) => (Math.hypot(x, z) < CLEAR ? 9.9 : 12);
const freeAt = (x, z, gap = 0) => Math.hypot(x - TRUNK.x, z - TRUNK.z) > 4 + gap && [HOMES.sheep, HOMES.windmill].every(([hx, , hz]) => Math.hypot(x - hx, z - hz) > 5.5 + gap);

export function createOrchard(THREE, scene, kit) {
  const { mesh, round, matte } = kit, land = addGroup(THREE, scene, 'Orchard'), tree = addGroup(THREE, scene, 'Old apple tree'), color = new THREE.Color();
  // The ground: deep green grass with bare earth, and yellow dandelion fields on the hills.
  const greens = [0x2c6a36, 0x3a7c38, 0x4a8e3e, 0x589a42].map(hex => new THREE.Color(hex)), earth = [0x76503a, 0x8a6040].map(hex => new THREE.Color(hex)), gold = new THREE.Color(0xe0c040), corners = [], colors = [];
  for (let x = -84; x < 84; x += 3) for (let z = -84; z < 84; z += 3) if (Math.hypot(x, z) < 84) [[[x, z], [x, z + 3], [x + 3, z + 3]], [[x, z], [x + 3, z + 3], [x + 3, z]]].forEach((face, n) => {
    const seed = Math.round((x + 90) * 71 + (z + 90) * 11) + n, patch = Math.max(0, Math.min(2.99, 1.5 + Math.sin(x * .24 + 1.5 * Math.sin(z * .19)) + .6 * (chance(seed) - .5))), low = Math.floor(patch);
    color.copy(greens[low]).lerp(greens[low + 1], patch - low).lerp(earth[seed % 2], .85 * Math.max(0, Math.min(1, (Math.sin(x * .37 + 2 * Math.sin(z * .2)) * Math.cos(z * .33) - .25) * 3)));
    if (Math.hypot(x, z) > 32 && Math.sin(x * .1 + 2) * Math.cos(z * .09) > .35) color.lerp(gold, .4 + .4 * chance(seed + 3));
    for (const [px, pz] of face) { corners.push([px, orchardAt(px, pz), pz]); colors.push(color.r, color.g, color.b); }
  });
  const lawn = shapeOf(THREE, corners); lawn.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); mesh(lawn, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 0, 0, 0, 1, 1, 1, land).name = 'Orchard ground';

  // The old tree: roots, trunk, boughs, and the bough that carries Bibi's flowers.
  const bark = matte(0x76523e), pale = matte(0x8e6850), limb = (points, thick, thin, look = bark) => mesh(limbShape(THREE, points, thick, thin), look, 0, 0, 0, 1, 1, 1, tree), T = TRUNK, low = orchardAt(T.x, T.z);
  limb([[T.x, low - .5, T.z], [T.x + .5, 6, T.z], [T.x - .3, 12, T.z], [T.x, 20, T.z - .6]], 2.8, 1.5); limb([[T.x, 5.5, T.z + 1], [-3.2, 7.7, -9], [-1.2, 8.1, -3.6], [0, BOUGH - .75, 0], [3.4, 7.7, 3.4], [8, 6.9, 5.8]], 1.35, .2);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .3, r = 5 + 1.6 * chance(i), x = T.x + Math.sin(a) * r, z = T.z + Math.cos(a) * r; limb([[T.x + Math.sin(a) * 1.5, low + 2.6, T.z + Math.cos(a) * 1.5], [T.x + Math.sin(a) * 3, low + .8, T.z + Math.cos(a) * 3], [x, orchardAt(x, z) - .4, z]], 1, .3, i % 2 ? bark : pale); }
  for (const [key, points] of Object.entries(BOUGHS)) limb(points, key.startsWith('high') ? 1.2 : 1, .22);
  for (const [i, [x, y, z]] of Object.values(FLOWERS).entries()) if (i) limb([[x * .1, 8.2, z * .1], [x * .55, y - 1, z * .55], [x, y - .3, z]], .3, .16, pale); else mesh(new THREE.CylinderGeometry(.2, .34, .5, 8), pale, x, y - .5, z, 1, 1, 1, tree);
  for (const [i, [a, y]] of BUDS.entries()) { const x = Math.sin(a) * BUD_RING, z = Math.cos(a) * BUD_RING; limb([[x * .12, 8.1, z * .12], [x * .55, y - .9, z * .55], [x, y - .12, z]], .2, .08, i % 2 ? pale : bark); mesh(round, matte(0x62a848), x * .72, y - .55, z * .72, .3, .06, .62, tree).rotation.set(.2, a + .7, 0); }
  mesh(new THREE.CircleGeometry(1, 18), matte(0x35241e), T.x, 12.4, T.front + .32, 1.15, 1.35, 1, tree); mesh(new THREE.TorusGeometry(1, .17, 6, 20), pale, T.x, 12.4, T.front + .34, 1.15, 1.35, 1, tree); // the squirrel's door

  // Leaves and hundreds of blossoms along the boughs and in the crown.
  const balls = [], point = new THREE.Vector3(); for (const [key, points] of Object.entries(BOUGHS)) { const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), high = key.startsWith('high') || key === 'back'; for (let i = 0; i < 9; i++) { curve.getPointAt(.24 + .76 * i / 8, point); const a = i * 2.4, s = high ? 1.8 + .7 * chance(i + 5) : .9 + .4 * chance(i + 9), out = Math.hypot(point.x, point.z) < 12.4 && !high ? 1.5 : 0, r = Math.hypot(point.x, point.z); balls.push([point.x * (1 + out / r) + (high ? Math.sin(a) : 0), point.y + (high ? .9 : -1), point.z * (1 + out / r) + (high ? Math.cos(a) : 0), s]); } }
  for (let i = 0; i < 26; i++) { const a = i * 2.39996, r = 8 * Math.sqrt((i + .5) / 26); balls.push([T.x + Math.sin(a) * r, 21 + 4.5 * (1 - (r / 8) ** 2), T.z - 1 + Math.cos(a) * r, 2.6 + .8 * chance(i)]); }
  const crown = createInstances(THREE, tree, 'Tree crown', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffffff), balls.length); balls.forEach(([x, y, z, s], i) => { crown.put(i, [x, y, z], [s, s * .78, s], [0, i, 0]); crown.color(i, [0x5fa848, 0x7cbc54, 0x4c9640][i % 3]); });
  const BLOOMS = 560, blooms = createInstances(THREE, tree, 'Tree blossoms', flowerShape(THREE), petalLook(THREE), BLOOMS); for (let i = 0; i < BLOOMS; i++) { const [x, y, z, s] = balls[i % balls.length], up = .95 - 1.6 * chance(i + 300), a = i * 2.39996 + chance(i), side = Math.sqrt(1 - up * up); blooms.put(i, [x + Math.sin(a) * side * s, y + up * s * .78, z + Math.cos(a) * side * s], .55 + .35 * chance(i + 40), [Math.acos(up), a, 0]); }

  // Rows of younger apple trees in blossom: a sea of pink and white under Bibi.
  const rows = []; for (let ix = -5; ix <= 5; ix++) for (let iz = -5; iz <= 5; iz++) { const n = ix * 31 + iz * 17 + 400, x = ix * 7.6 + 1.6 * chance(n), z = iz * 7.6 + 1.6 * chance(n + 7), r = Math.hypot(x, z); if (r > 4 && r < 41 && freeAt(x, z, 2.4)) rows.push([x, z, (r < 14 ? 4.6 : 5.6) + 1.4 * chance(n + 3), n]); }
  const trunks = createInstances(THREE, land, 'Orchard trunks', new THREE.CylinderGeometry(.22, .36, 1, 7).translate(0, .5, 0), matte(0x7a5642), rows.length), puffs = createInstances(THREE, land, 'Orchard crowns', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffffff), rows.length * 6), flecks = createInstances(THREE, land, 'Orchard blossoms', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xffffff), rows.length * 14);
  rows.forEach(([x, z, h, n], i) => { const y = orchardAt(x, z); trunks.put(i, [x, y - .2, z], [1, h * .55, 1]); [[0, .8, 0, .27], [-.24, .62, .06, .22], [.24, .64, -.06, .22], [.04, .6, .25, .21], [-.04, .62, -.25, .22], [.16, .88, .14, .17]].forEach(([dx, up, dz, s], k) => { puffs.put(i * 6 + k, [x + dx * h, y + up * h, z + dz * h], [s * h, s * h * .82, s * h], [0, n + k, 0]); puffs.color(i * 6 + k, [0xffd6e6, 0xfff2f6, 0xffbcd6, 0xffe4ee, 0x9ccc6a][(n + k * 2) % 5]); }); for (let k = 0; k < 14; k++) { const a = k * 2.39996 + n, up = .1 + .85 * chance(n * 3 + k), side = Math.sqrt(1 - up * up); flecks.put(i * 14 + k, [x + Math.sin(a) * side * .44 * h, y + h * (.66 + up * .38), z + Math.cos(a) * side * .44 * h], [.26, .12, .26], [0, a, 0]); flecks.color(i * 14 + k, k % 3 ? 0xffffff : 0xff9cc4); } });
  const FLOWERS_LOW = 420, stems = createInstances(THREE, land, 'Meadow flowers', new THREE.OctahedronGeometry(1, 0), lambert(THREE, 0xffffff), FLOWERS_LOW); for (let i = 0; i < FLOWERS_LOW; i++) { const r = 2 + 34 * Math.sqrt(chance(i + 7000)), a = i * 2.39996 + .5, x = Math.sin(a) * r, z = Math.cos(a) * r; stems.put(i, [x, orchardAt(x, z) + .55, z], [.26, .12, .26], [0, a, 0]); stems.color(i, [0xffe04a, 0xffffff, 0xffc83a, 0xb48af0][i % 4]); }
  const BLADES = 1300, grass = createInstances(THREE, land, 'Orchard grass', new THREE.ConeGeometry(.13, 1, 3).translate(0, .5, 0), lambert(THREE, 0xffffff), BLADES); for (let i = 0; i < BLADES; i++) { const r = 1 + 37 * Math.sqrt(chance(i + 8000)), a = i * 2.39996 + .9, x = Math.sin(a) * r, z = Math.cos(a) * r; grass.put(i, [x, orchardAt(x, z) - .05, z], [1.4, .7 + 1.2 * chance(i + 8600), 1.4], [.25 * (chance(i + 1) - .5), a, 0]); grass.color(i, [0x5cae48, 0x72bc50, 0x489a40][i % 3]); }
  addBushes(THREE, land, { groundAt: orchardAt, freeAt, clear: CLEAR }); addFerns(THREE, land, { groundAt: orchardAt, freeAt, clear: CLEAR, shade: [T.x, 0, T.z] }); addForest(THREE, land, { matte }, { groundAt: orchardAt, freeAt }); addMountains(THREE, addGroup(THREE, land, 'Mountain range', 0, 0, 0, 3.4), kit);

  const DRIFT = 46, drift = createInstances(THREE, scene, 'Drifting petals', petalShape(THREE), petalLook(THREE), DRIFT);
  let time = 0;
  const orchard = {
    object: land, tree,
    update(dt) { time += dt; for (let i = 0; i < DRIFT; i++) { const fall = (time * (.035 + .02 * chance(i)) + chance(i + 30)) % 1, a = i * 2.39996 + .5 * Math.sin(time * .3 + i), r = 9.8 + 9 * chance(i + 60); drift.put(i, [Math.sin(a) * r + 1.2 * Math.sin(time * .7 + i), 19 * (1 - fall), Math.cos(a) * r], .42 * Math.min(1, 8 * fall, 8 * (1 - fall)) + .001, [time * .8 + i, time * .6 + i * 2, 0]); } },
    reset() { time = 0; orchard.update(0); },
  };
  orchard.reset();
  return orchard;
}

/** The buds round Bibi, one tap target; `open[i]` (0..1) opens each one. */
export function createBuds(THREE, parent, kit) {
  const object = addGroup(THREE, parent, 'Buds'), count = BUDS.length, petals = createInstances(THREE, object, 'Bud petals', petalShape(THREE, 0xff7cb0), petalLook(THREE), count * 5), dots = createInstances(THREE, object, 'Bud hearts', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffd040, { emissive: 0x4a3000 }), count), spots = BUDS.map(([a, y]) => [Math.sin(a) * BUD_RING, y, Math.cos(a) * BUD_RING]);
  for (const [x, y, z] of spots) kit.mesh(kit.round, kit.matte(0x7cb050), x, y - .08, z, .2, .16, .2, object);
  let time = 0;
  const buds = { object, spots, open: BUDS.map(() => 0),
    update(dt) { time += dt; spots.forEach(([x, y, z], i) => { const k = smooth(buds.open[i]), s = .62 + .28 * k; dots.put(i, [x, y + .06, z], .06 + .12 * k); for (let n = 0; n < 5; n++) petals.put(i * 5 + n, [x, y, z], s, [-1.4 + 1.2 * k + .03 * Math.sin(time * 1.4 + i), n / 5 * TAU + i, 0]); }); },
    reset() { time = 0; buds.open.fill(0); buds.update(0); } };
  buds.reset(); return buds;
}
