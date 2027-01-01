import { addGroup } from '../../core/geometry.js';
import { softLayer } from '../../core/sky-dome.js';
import { batchStaticMeshes } from '../../core/static-batch.js';
import { hash2 } from '../../core/terrain.js';
import { createSetGround, marshTint } from './ground.js';
import { addAlder, addFence, addFlowers, addHills, addLilyPad, addReeds, addStone, addShrub, addWillow } from './flora.js';
import { leafShape } from './leaves.js';
import { addNature, scatter } from './nature.js';
import { addPools, shore } from './water.js';

// Scene 4's set: a wide reed marsh in the golden late afternoon. Pools of still water
// spread to the west, where the sun sets; tall reeds and cattails stand in clumps on
// soft green ground; a fallen log lies by the water's edge (the duckling sits on it).
// To the south-west the farm's old fence ends, with a gap he slips through.
export const MARSH = Object.freeze({
  pools: [[3.2, -3.6, 4.6, 2.4], [-3.6, -6.4, 3.4, 2], [7.4, 1.6, 2.2, 1.6], [-8.6, -1.2, 2.6, 1.8]],
  log: { x: 1.3, z: -.5, yaw: .3, top: .5, length: 2.8 },
  gap: [-7.6, 4.6],
  snail: { x: 2.25, z: -.8 },
  frog: { x: 4.8, z: -2.2 },
  reeds: { x: -2.2, z: -1.6 },
  heron: { x: -3.1, z: -5.6 },
  // Reed clumps away from the duckling's path, the log and the camera's corner.
  clumps: [[-5.6, 1.4], [-3.4, 4.4], [-1.2, 3.4], [-6.6, -2.8], [-2.2, -1.6], [-.6, -2.6], [1.4, 6.4], [6.6, 4.8], [7.8, -.2],
    [-9.2, 2.6], [-10.6, -4.6], [-.9, -7.6], [5.6, -6.4], [8.8, -3.6], [9.6, 4.4], [1.6, 6.8], [-5.2, 7.4], [-12, 1], [-6.4, -9.2], [2, -9.6]],
  trees: [[-14, 9, 6], [13, -8, 5.6], [12.6, 8.6, 6.2], [-4, 14, 5.6], [5.4, 14.6, 6], [-15, -6, 5.8]],
});
const M = MARSH;
const HILLS = [[-32, -20, 18, 5, 12, 0x7a8e5a], [0, -34, 26, 6, 12, 0x748a56], [30, -14, 16, 5, 12, 0x7e9058],
  [30, 16, 16, 5, 12, 0x7a8c56], [2, 32, 22, 5, 12, 0x7e9058], [-30, 20, 16, 5, 12, 0x788c56]];
export const inPool = (x, z) => M.pools.some(([px, pz, rx, rz]) => ((x - px) / rx) ** 2 + ((z - pz) / rz) ** 2 < 1);

/** The height the camera must clear at (x, z). */
export function marshGround(x, z) {
  for (const [cx, cz] of M.clumps) if (Math.hypot(x - cx, z - cz) < .9) return 1.9;
  if (Math.hypot(x - M.log.x, z - M.log.z) < M.log.length / 2 + .3) return .7;
  for (const [tx, tz, h] of M.trees) if (Math.hypot(x - tx, z - tz) < 2) return h;
  if (Math.hypot(x - M.gap[0], z - M.gap[1]) < 2.4) return 1.1; // the old fence
  if (inPool(x, z)) return .01;
  return 0;
}

export function createMarsh(THREE, scene, kit) {
  const { mesh, matte, box, round } = kit, lump = leafShape(THREE, kit, 'lump');
  const land = addGroup(THREE, scene, 'Marsh');
  // One patterned floor: warm greens, dry sedge, damp ground under the reeds and by the
  // water, and the pools' muddy rims.
  createSetGround(THREE, land, { size: 100, tint: marshTint(M) });
  // Pools of still water that mirror the evening sky: lilac, and gold on the side of the sunset.
  const pools = addGroup(THREE, scene, 'Marsh pools'), gold = new THREE.Color(0xffc27a);
  const water = addPools(THREE, kit, pools, M.pools, { name: 'Marsh', tones: [0x7f8ccb, 0x8f9ad4, 0xa6a8dc, 0xc6b8dc], emissive: 0x30202a, glint: 0xffd08a, glints: 10,
    tint: (tone, x, z) => tone.lerp(gold, .5 * Math.max(0, Math.min(1, (3 - x - .4 * z) / 12)) ** 1.2) });
  for (const [x, z, s, f] of [[2.4, -2.6, .42, 0], [4.6, -4.4, .5, 0xffffff], [-3, -6, .4, 0], [6.8, 1.2, .38, 0xf6c6dc], [-8.4, -.6, .45, 0], [1, -4.6, .36, 0], [5.6, -3, .4, 0xf6c6dc], [1.7, -3.5, .3, 0xffffff], [-4.6, -7.2, .36, 0xffffff], [-9.4, -1.8, .34, 0]])
    addLilyPad(THREE, kit, pools, x, .04, z, s, f);
  const stones = [];
  for (const pool of M.pools) for (let i = 0; i < 20; i++) {
    const a = i / 20 * Math.PI * 2, h = hash2(i, pool[0]), [x, , z] = shore(pool, a, 1.05 + .05 * h);
    if (h > .5) stones.push([x, 0, z, .14 + .16 * h, .07 + .09 * h, .12 + .1 * h, h * 9, [0x8d8672, 0x9a927c, 0x7d7f62, 0xa69c84][i % 4]]);
  }
  scatter(THREE, land, lump, 'Shore stones', stones);
  // Reeds and cattails: thick clumps, and short tufts between them.
  M.clumps.forEach(([x, z], i) => {
    addReeds(THREE, kit, land, x, z, 1.7 + (i % 3) * .2, { count: 11, cattails: 3 + (i % 2) });
    addReeds(THREE, kit, land, x + .45, z - .3, 1.2, { count: 6, cattails: 1, dry: i % 3 === 0 });
  });
  for (let i = 0; i < 30; i++) {
    const a = i * 1.9, r = 3 + (i % 7) * 1.6, x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (inPool(x, z) || Math.hypot(x - M.log.x, z - M.log.z) < 2) continue;
    addReeds(THREE, kit, land, x, z, .7, { count: 4, cattails: 0, color: 0x8aa050 });
  }
  // The fallen log by the water: ridged bark, rings on its cut ends, a broken branch, moss,
  // ferns at its foot, and mushrooms.
  const L = M.log, log = addGroup(THREE, scene, 'Fallen log', L.x, 0, L.z, L.yaw);
  const bark = matte(0x6e5640), ridge = [0x7d6349, 0x614a36, 0x8a7054].map(matte);
  mesh(new THREE.CylinderGeometry(.27, .32, L.length, 12), bark, 0, .3, 0, 1, 1, 1, log).rotation.z = Math.PI / 2;
  for (let i = 0; i < 13; i++) for (let k = 0; k < 4; k++) {
    const a = i / 13 * Math.PI * 2, h = hash2(i, k);
    mesh(box, ridge[(i + k) % 3], (k - 1.5) * .68 + .2 * (h - .5), .3 + Math.sin(a) * .285, Math.cos(a) * .285, .5 + .22 * h, .05, .09, log).rotation.x = -a + Math.PI / 2;
  }
  for (const side of [-1, 1]) for (const [r, c, d] of [[.3, 0x8a6a4a, 0], [.25, 0xd2b184, .012], [.17, 0xb89262, .02], [.11, 0xd2b184, .028], [.05, 0xa47c50, .036]])
    mesh(new THREE.CylinderGeometry(1, 1, .03, 12), matte(c), side * (L.length / 2 + d), .3, 0, r, 1, r, log).rotation.z = Math.PI / 2;
  for (const [x, y, z, s] of [[-.75, .55, .05, .34], [-.35, .57, -.08, .26], [.62, .55, .1, .22], [-1.1, .5, -.1, .2], [.2, .42, -.24, .24]]) mesh(lump, matte([0x6d8d50, 0x7d9c58][s > .25 ? 1 : 0]), x, y, z, s, .07, s * .6, log);
  const branch = new THREE.CylinderGeometry(.55, 1, 1, 7);
  mesh(branch, bark, .98, .66, -.1, .09, .5, .09, log).rotation.set(-.3, 0, -.5);
  mesh(branch, bark, 1.17, .95, -.2, .05, .28, .05, log).rotation.set(-.8, 0, -.2);
  mesh(leafShape(THREE, kit, 'heart'), matte(0x8aa84e), 1.24, 1.06, -.3, .1, .13, .1, log).rotation.set(-.8, .5, 0);
  for (const [x, y, z, s, c] of [[-1.15, 0, .42, 1, 0xd8603c], [-.95, 0, .5, .7, 0xe07a4a], [-1.28, 0, .52, .55, 0xd8603c], [.72, .52, .2, .55, 0xe8d0a0], [.85, .5, .24, .4, 0xf0dcb4]]) {
    mesh(branch, matte(0xf4ecd8), x, y + .07 * s, z, .035 * s, .15 * s, .035 * s, log);
    mesh(new THREE.SphereGeometry(1, 9, 4, 0, Math.PI * 2, 0, Math.PI / 2), matte(c), x, y + .13 * s, z, .1 * s, .085 * s, .1 * s, log);
    for (let k = 0; k < 4; k++) mesh(round, matte(0xfff6e4), x + Math.sin(k * 1.9) * .06 * s, y + .19 * s, z + Math.cos(k * 1.9) * .06 * s, .014 * s, .01 * s, .014 * s, log);
  }
  for (const [x, z, turn] of [[1.3, .36, 0], [-1.45, -.35, 2], [.1, -.5, 4]]) for (let k = 0; k < 7; k++)
    mesh(leafShape(THREE, kit, 'frond'), matte(k % 2 ? 0x6f9a44 : 0x86ae52), x, .02, z, .9, .62 + .1 * (k % 3), .9, log).rotation.set(Math.PI - .75, k * .9 + turn, 0, 'YXZ');
  // The end of the farm's old fence, with a gap under the bottom rail.
  const old = { color: 0x8a7458 };
  addFence(kit, land, M.gap[0] - 4, M.gap[1] + 2.6, M.gap[0] - .9, M.gap[1] + .6, old);
  addFence(kit, land, M.gap[0] + .9, M.gap[1] - .6, M.gap[0] + 3.6, M.gap[1] - 2.4, old);
  mesh(box, matte(0x8a7458), M.gap[0] - .2, .95, M.gap[1] + .3, .07, .1, 2, land).rotation.set(0, -1, .1);
  // Stones, wild flowers, low bushes, a willow and alders on the far edges, low hills.
  for (const [x, z, s] of [[-.8, 1.2, .35], [3.4, .6, .4], [-4.6, -3.8, .5], [6.6, -2.4, .45], [-2.4, 6, .5]]) addStone(THREE, kit, land, x, z, s);
  for (const [x, z] of [[2, 1.4], [-1.6, 5.6], [5.4, 5.2], [-6, 5.6], [3.2, 2.8], [-7.6, 7]]) addFlowers(THREE, kit, land, x, z, [0xd0a0e8, 0xf6d24a, 0xffffff], { count: 6, h: .4 });
  for (const [x, z, s] of [[-12.4, 5.6, 1.2], [11, 2.6, 1.1], [-3, -12, 1.3], [9.4, -9.6, 1.2], [3, 11.6, 1.1]]) addShrub(THREE, kit, land, x, z, s, 0x7c9148, [0xf2c060, 0xe89a5a]);
  addWillow(THREE, kit, land, -10.6, -9, 6.4, { lean: -.15 });
  for (const [x, z, h] of M.trees) addAlder(THREE, kit, land, x, z, h);
  addHills(THREE, kit, land, HILLS);
  batchStaticMeshes(THREE, land);
  batchStaticMeshes(THREE, log);
  const nature = addNature(THREE, scene, kit, { season: 'golden', hills: HILLS, sun: [-1, -.45], reach: 17, grass: 1500,
    open: (x, z) => !M.pools.some(([px, pz, rx, rz]) => ((x - px) / (rx + .5)) ** 2 + ((z - pz) / (rz + .5)) ** 2 < 1) && Math.hypot(x - L.x, z - L.z) > 1.7 });
  // Thin mist that drifts over the water.
  const veil = softLayer(THREE, 0xffe2c4, .2), sheet = new THREE.PlaneGeometry(1, 1);
  const mist = [[3, -5.4, 9, 1.3, 0], [-4, -8, 8, 1.4, .3], [-9.4, -2.4, 7, 1.2, 1.1], [8.4, .4, 6, 1.1, -1.2]].map(([x, z, wide, high, yaw], i) => {
    const layer = new THREE.Mesh(sheet, veil);
    layer.name = 'Marsh mist';
    layer.scale.set(wide, high, 1);
    layer.position.set(x, high * .42, z);
    layer.rotation.y = yaw;
    pools.add(layer);
    return { layer, x, i };
  });
  let time = 0;
  const show = () => { water.update(time); for (const { layer, x, i } of mist) layer.position.x = x + .7 * Math.sin(time * .13 + i * 2); };
  show();
  /** What moves by itself: glints on the water, mist, clouds. */
  const air = { update(dt) { time += dt; show(); nature.update(dt); }, reset() { time = 0; show(); nature.reset(); } };
  return { log, pools, air };
}
