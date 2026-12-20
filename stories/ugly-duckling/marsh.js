import { addGroup } from '../../core/geometry.js';
import { addAlder, addFence, addFlowers, addHills, addLilyPad, addReeds, addStone, addWillow } from './flora.js';

// Scene 3's set: a wide reed marsh in the golden late afternoon. Pools of still water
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
  // Reed clumps away from the duckling's path, the log and the camera's corner.
  clumps: [[-5.6, 1.4], [-3.4, 4.4], [-1.2, 3.4], [-6.6, -2.8], [-2.2, -1.6], [-.6, -2.6], [1.4, 6.4], [6.6, 4.8], [7.8, -.2],
    [-9.2, 2.6], [-10.6, -4.6], [-.9, -7.6], [5.6, -6.4], [8.8, -3.6], [9.6, 4.4], [1.6, 6.8], [-5.2, 7.4], [-12, 1], [-6.4, -9.2], [2, -9.6]],
  trees: [[-14, 9, 6], [13, -8, 5.6], [12.6, 8.6, 6.2], [-4, 14, 5.6], [5.4, 14.6, 6], [-15, -6, 5.8]],
});
const M = MARSH;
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
  const { mesh, matte, box, round, facet } = kit;
  const land = addGroup(THREE, scene, 'Marsh');
  mesh(box, matte(0x8aa05a), 0, -.19, 0, 100, .35, 100, land);
  for (let i = 0; i < 16; i++) {
    const a = i * 2.3, r = 2 + (i % 6) * 1.6;
    mesh(round, matte(i % 2 ? 0x9aae62 : 0x7a9250), Math.sin(a) * r, .004, Math.cos(a) * r, 1.1, .02, .8, land);
  }
  // Pools of still water that catch the sunset, each on a muddy rim.
  // Lilac-blue water lit warm by the sunset (not grey), with golden glints.
  const water = new THREE.MeshLambertMaterial({ color: 0x9aa4dc, emissive: 0x4a2a2a });
  const pools = addGroup(THREE, scene, 'Marsh pools');
  const disc = new THREE.CylinderGeometry(1, 1, .02, 22);
  for (const [x, z, rx, rz] of M.pools) {
    mesh(disc, matte(0x6a5e44), x, .004, z, rx + .35, 1, rz + .35, land);
    mesh(disc, water, x, .012, z, rx, 1, rz, pools);
  }
  const glint = new THREE.MeshBasicMaterial({ color: 0xffd08a });
  for (const [x, z, rx, rz] of M.pools) for (let i = 0; i < 4; i++)
    mesh(box, glint, x - rx * .45 + i * rx * .3, .026, z - rz * .4 + (i % 2) * rz * .5, rx * .22, .01, .06, pools).rotation.y = .15 * (i % 2 ? 1 : -1);
  for (const [x, z, s, f] of [[2.4, -2.6, .42, 0], [4.6, -4.4, .5, 0xffffff], [-3, -6, .4, 0], [6.8, 1.2, .38, 0xf6c6dc], [-8.4, -.6, .45, 0], [1, -4.6, .36, 0]])
    addLilyPad(THREE, kit, pools, x, .028, z, s, f);
  // Reeds and cattails: thick clumps, and short tufts between them.
  M.clumps.forEach(([x, z], i) => {
    addReeds(THREE, kit, land, x, z, 1.7 + (i % 3) * .2, { count: 9, cattails: 2 + (i % 2) });
    addReeds(THREE, kit, land, x + .45, z - .3, 1.2, { count: 5, cattails: 1, dry: i % 3 === 0 });
  });
  for (let i = 0; i < 26; i++) {
    const a = i * 1.9, r = 3 + (i % 7) * 1.6, x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (inPool(x, z)) continue;
    addReeds(THREE, kit, land, x, z, .7, { count: 4, cattails: 0, color: 0x8aa050 });
  }
  // The fallen log by the water, with moss, a stub branch and mushrooms.
  const L = M.log;
  const log = addGroup(THREE, scene, 'Fallen log', L.x, 0, L.z, L.yaw);
  const bark = matte(0x6e5640);
  mesh(new THREE.CylinderGeometry(.3, .34, L.length, 9), bark, 0, .3, 0, 1, 1, 1, log).rotation.z = Math.PI / 2;
  for (const side of [-1, 1]) mesh(new THREE.CylinderGeometry(.29, .29, .02, 9), matte(0xc8a878), side * L.length / 2, .3, 0, 1, 1, 1, log).rotation.z = Math.PI / 2;
  mesh(round, matte(0x6d8d50), -.5, .55, 0, .5, .08, .25, log);
  mesh(box, bark, .8, .6, .1, .1, .45, .1, log).rotation.z = -.5;
  for (const [x, c] of [[-1.1, 0xe8d8b8], [-.9, 0xd88a5a]]) {
    mesh(new THREE.CylinderGeometry(.03, .03, .12, 5), matte(0xf4ecd8), x, .06, .36, 1, 1, 1, log);
    mesh(round, matte(c), x, .13, .36, .09, .05, .09, log);
  }
  // The end of the farm's old fence, with a gap under the bottom rail.
  addFence(kit, land, M.gap[0] - 4, M.gap[1] + 2.6, M.gap[0] - .9, M.gap[1] + .6, { color: 0x8a7458 });
  addFence(kit, land, M.gap[0] + .9, M.gap[1] - .6, M.gap[0] + 3.6, M.gap[1] - 2.4, { color: 0x8a7458 });
  mesh(box, matte(0x8a7458), M.gap[0] - .2, .95, M.gap[1] + .3, .07, .1, 2, land).rotation.set(0, -1, .1);
  // Stones, wild flowers, a willow and alders on the far edges, low hills.
  for (const [x, z, s] of [[-.8, 1.2, .35], [3.4, .6, .4], [-4.6, -3.8, .5], [6.6, -2.4, .45], [-2.4, 6, .5]]) addStone(kit, land, x, z, s);
  for (const [x, z] of [[2, 1.4], [-1.6, 5.6], [5.4, 5.2], [-6, 5.6]]) addFlowers(kit, land, x, z, [0xd0a0e8, 0xf6d24a, 0xffffff], { count: 5, h: .35 });
  addWillow(THREE, kit, land, -10.6, -9, 6.4, { lean: -.15 });
  for (const [x, z, h] of M.trees) addAlder(THREE, kit, land, x, z, h);
  addHills(kit, land, [[-32, -20, 18, 5, 12, 0x7a8e5a], [0, -34, 26, 6, 12, 0x748a56], [30, -14, 16, 5, 12, 0x7e9058],
    [30, 16, 16, 5, 12, 0x7a8c56], [2, 32, 22, 5, 12, 0x7e9058], [-30, 20, 16, 5, 12, 0x788c56]]);
  return { log, pools };
}
