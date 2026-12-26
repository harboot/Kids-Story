import { addGroup } from '../../core/geometry.js';
import { TAU, chance, createInstances, lambert, shapeOf, shapesOf } from './props.js';

// The hills round the village of Vinci: flat meadow in the middle, a stream at the back
// with a stone bridge, olive trees, vineyards and cypresses, farmhouses, and the village
// with its castle tower on a hill.
export const STREAM_Z = -11.5;
const EDGE = 84;
/** The middle of the stream at x. */
export const streamAt = x => STREAM_Z + 1.3 * Math.sin(x * .11);
/** The height of the land: flat near the middle, rolling hills all round. */
export function hillAt(x, z) {
  const r = Math.hypot(x, z), rise = Math.max(0, Math.min(1, (r - 20) / 20));
  return rise * (3.6 + 2.6 * Math.sin(x * .085 + 1) * Math.cos(z * .075) + 1.2 * Math.sin((x + z) * .14));
}

/** `keep` lists spots [x, z, radius] without flowers, trees or houses. */
export function createHills(THREE, scene, kit, { keep = [] } = {}) {
  const { matte, mesh, box } = kit, land = addGroup(THREE, scene, 'Hills of Vinci'), color = new THREE.Color();
  const free = (x, z, gap = 0) => Math.abs(z - streamAt(x)) > 1.6 + gap && !keep.some(([kx, kz, r]) => Math.hypot(x - kx, z - kz) < r + gap);

  // The ground, in facets of spring green with a dusty path up to the village.
  const greens = [0x7ab848, 0x8cc454, 0x6aa83e, 0x9ccc5c, 0x86b84a].map(hex => new THREE.Color(hex)), dust = new THREE.Color(0xd8b878);
  const corners = [], colors = [], N = 84, step = EDGE * 2 / N, road = z => 2.4 * Math.sin(z * .13) - 1.5;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const x = -EDGE + i * step, z = -EDGE + j * step;
    if (Math.hypot(x + 1, z + 1) > EDGE) continue;
    [[[x, z], [x, z + step], [x + step, z + step]], [[x, z], [x + step, z + step], [x + step, z]]].forEach((face, f) => {
      const cx = (face[0][0] + face[1][0] + face[2][0]) / 3, cz = (face[0][1] + face[1][1] + face[2][1]) / 3;
      const seed = i * 131 + j * 17 + f, onRoad = cz < -3 && cz > -30 && Math.abs(cx - road(cz)) < 1.3;
      color.copy(onRoad ? dust : greens[seed % 5]).multiplyScalar(.94 + .12 * chance(seed));
      for (const [px, pz] of face) { corners.push([px, hillAt(px, pz), pz]); colors.push(color.r, color.g, color.b); }
    });
  }
  const floor = shapeOf(THREE, corners); floor.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  mesh(floor, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 0, 0, 0, 1, 1, 1, land).name = 'Meadow';

  // The stream with its stony banks and the sparkles that run along it.
  const water = [], pale = lambert(THREE, 0x5ab4e0, { side: THREE.DoubleSide });
  for (let x = -26; x < 26; x += 1) {
    const a = streamAt(x), b = streamAt(x + 1);
    water.push([x, .03, a - 1.1], [x, .03, a + 1.1], [x + 1, .03, b + 1.1], [x, .03, a - 1.1], [x + 1, .03, b + 1.1], [x + 1, .03, b - 1.1]);
  }
  mesh(shapeOf(THREE, water), pale, 0, 0, 0, 1, 1, 1, land).name = 'Stream';
  const pebbles = createInstances(THREE, land, 'Pebbles', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xffffff), 180);
  for (let i = 0; i < 180; i++) { const x = -26 + (i % 90) * .58, side = i < 90 ? -1 : 1; pebbles.put(i, [x, .05, streamAt(x) + side * (1.2 + .25 * chance(i))], [.2 + .16 * chance(i + 3), .12, .18 + .14 * chance(i + 7)], [0, i, 0]); pebbles.color(i, [0xc8b8a0, 0xa89c8c, 0xe0d4bc][i % 3]); }
  const glints = createInstances(THREE, land, 'Glints', box, matte(0xe8f8ff), 60);

  // The arched stone bridge.
  const own = shapesOf(THREE, kit)(land), bx = -6, bz = streamAt(bx);
  for (let i = 0; i < 9; i++) {
    const t = (i - 4) / 4, y = .12 + .55 * (1 - t * t);
    own.box(i % 2 ? 0xd8c4a0 : 0xc8b490, bx, y, bz + t * 1.9, 1.7, .22, .5);
    for (const s of [-1, 1]) own.box(0xb09c7c, bx + s * .82, y + .32, bz + t * 1.9, .16, .42, .46);
  }

  // Farmhouses with red roofs, and the village on its hill with the castle tower.
  const house = (x, z, w, h, d, yaw, tint) => {
    const one = addGroup(THREE, land, 'Stone house', x, hillAt(x, z) - .25, z, yaw), o = shapesOf(THREE, kit)(one);
    o.box(tint, 0, h / 2, 0, w, h, d);
    mesh(new THREE.CylinderGeometry(0, .72, 1, 4).rotateY(Math.PI / 4), matte(0xc4623a), 0, h + .5, 0, w * 1.12, 1, d * 1.15, one);
    o.box(0x6a4428, -w * .18, .65, d / 2 + .02, .6, 1.3, .06);
    for (const [wx, wy] of [[.22, .5], [.24, .8], [-.22, .8]]) { o.box(0x3f5a78, wx * w, wy * h, d / 2 + .02, .38, .48, .05); o.box(0x8a5a38, wx * w, wy * h - .3, d / 2 + .06, .5, .08, .1); }
    o.box(0xb89878, w * .3, h + .8, 0, .3, .8, .3);
  };
  house(-14.5, -5.5, 3.6, 2.8, 3, 1.1, 0xf0d8a8); house(15, -2, 3, 2.6, 2.6, -1.35, 0xe8c890); house(-13, 12, 3.2, 2.6, 2.8, 2.4, 0xf4e0b4); house(13, 13, 3.4, 3, 2.8, -2.4, 0xe0c498);
  for (let i = 0; i < 16; i++) {
    const x = -9 + (i % 8) * 2.6 + 1.2 * chance(i), z = -31 - (i >> 3) * 3.4 - 1.5 * chance(i + 5);
    if (Math.abs(x - 1) > 2) house(x, z, 2 + chance(i + 9), 2.2 + 1.6 * chance(i + 11), 2.2, .3 * (chance(i + 13) - .5), [0xf0d8a8, 0xe0c090, 0xf4e4c0, 0xd8a880][i % 4]);
  }
  const tower = addGroup(THREE, land, 'Castle tower', 1, hillAt(1, -33) - .3, -33), t = shapesOf(THREE, kit)(tower);
  t.box(0xd8bc8c, 0, 4, 0, 2.6, 8, 2.6); t.box(0xc4a878, 0, 8.2, 0, 3, .5, 3);
  for (const s of [-1, 0, 1]) for (const d of [-1, 1]) { t.box(0xd8bc8c, s * 1.15, 8.8, d * 1.3, .5, .7, .4); t.box(0xd8bc8c, d * 1.3, 8.8, s * 1.15, .4, .7, .5); }
  for (const y of [3, 5.6]) t.box(0x3f4a5a, 0, y, 1.32, .5, .9, .05);
  t.cone(0xc4533a, 0, 10, 0, 1.4, 1.6, 4); t.pipe(0x6a4428, 0, 11.3, 0, .05, .05, 1.2, 5); t.box(0xd8452e, .45, 11.6, 0, .8, .45, .04);

  // Olive trees (silver green), round trees and tall cypresses.
  const trees = [];
  for (let i = 0; i < 520; i++) {
    const r = 12.5 + 58 * Math.sqrt(chance(i + 500)), a = i * 2.39996, x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (free(x, z, .8) && !(Math.abs(x) < 13 && z < -27 && z > -39) && !(Math.abs(x - road(z)) < 2.4 && z < 0 && z > -30) && !(Math.hypot(x, z) < 17 && z > 8 && Math.abs(x) < 7)) trees.push([x, z, i]);
  }
  const trunks = createInstances(THREE, land, 'Trunks', new THREE.CylinderGeometry(.14, .24, 1, 5).translate(0, .5, 0), matte(0x8a6448), trees.length), crowns = createInstances(THREE, land, 'Crowns', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffffff), trees.length * 2);
  trees.forEach(([x, z, seed], i) => {
    const y = hillAt(x, z) - .1, tall = seed % 4 === 0, s = .75 + .6 * chance(seed + 9);
    const tint = tall ? [0x2f6a3c, 0x3a7a44][seed % 2] : [0x8aa878, 0x9cb888, 0x7a9c6c, 0x5a9a40][seed % 4];
    trunks.put(i, [x, y, z], [1, tall ? .7 : 1.2, 1]);
    crowns.put(i * 2, [x, y + (tall ? 2.1 * s : 1.3 + s * .5), z], tall ? [.55 * s, 2.1 * s, .55 * s] : [1.2 * s, .85 * s, 1.2 * s]); crowns.color(i * 2, tint);
    crowns.put(i * 2 + 1, [x + (tall ? 0 : .7 * s), y + (tall ? 3 * s : 1.7 + s * .7), z + (tall ? 0 : .2)], tall ? [.36 * s, 1.3 * s, .36 * s] : [.75 * s, .6 * s, .75 * s]); crowns.color(i * 2 + 1, tint);
  });

  // Rows of vines on both sides.
  const vines = [];
  for (const [cx, cz] of [[-20, 4], [20, 6]]) for (let row = 0; row < 6; row++) for (let n = 0; n < 9; n++) vines.push([cx + (row - 2.5) * 1.5, cz + (n - 4) * .9, row + n]);
  const stakes = createInstances(THREE, land, 'Vine stakes', box, matte(0x8a5a38), vines.length), leaves = createInstances(THREE, land, 'Vine leaves', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0x5a9a40), vines.length), grapes = createInstances(THREE, land, 'Grapes', new THREE.IcosahedronGeometry(.14, 0), lambert(THREE, 0x7a4a9a), vines.length);
  vines.forEach(([x, z, seed], i) => { const y = hillAt(x, z); stakes.put(i, [x, y + .4, z], [.1, .8, .1]); leaves.put(i, [x, y + .85, z], [.42, .32, .55], [0, seed, 0]); grapes.put(i, [x + .38, y + .65, z]); });

  // Spring flowers and grass tufts all over the meadow.
  const blooms = createInstances(THREE, land, 'Meadow flowers', new THREE.IcosahedronGeometry(.09, 0), lambert(THREE, 0xffffff), 520), tufts = createInstances(THREE, land, 'Grass tufts', new THREE.ConeGeometry(.12, .34, 4).translate(0, .17, 0), matte(0x5a9a34), 420);
  for (let i = 0, n = 0; n < 520 && i < 2000; i++) {
    const r = 2.4 + 19 * Math.sqrt(chance(i + 900)), a = i * 2.39996, x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (!free(x, z)) continue;
    blooms.put(n, [x, hillAt(x, z) + .14, z]); blooms.color(n, [0xffffff, 0xffd23a, 0xff6a7a, 0xc98ae0, 0xff9a3a][i % 5]);
    if (n < 420) tufts.put(n, [x + .3, hillAt(x + .3, z) - .02, z + .2], .7 + .6 * chance(i), [0, i, 0]);
    n++;
  }

  let time = 0;
  const flow = () => { for (let i = 0; i < 60; i++) { const x = ((i * 1.87 + time * 1.6) % 50) - 25; glints.put(i, [x, .05, streamAt(x) + 1.6 * (chance(i) - .5)], [.34, .015, .05]); } };
  flow();
  return { update(dt) { time += dt; flow(); }, reset() { time = 0; flow(); } };
}
