// What lies round the scenes of Kirana's day: gardens (only at the rooms, scenes 1, 2, 3, 9 and 10), a village lane,
// rice fields, palms, the sea and a volcano. Nothing stands in front of the open rooms, where the camera is.
import { createOutside } from '../../core/outside.js';
import { TAU, chance, shapesOf } from './props.js';

const GREEN = [0x8fd070, 0x86c868, 0x98d67a, 0x7fc062];
const TIMES = Object.freeze({
  // The bedroom colours its own sky (bedroom-friends.js).
  dawn: { tints: GREEN, edge: 0xb8d8a8, glass: 0x8fc8e8, cloud: 0xfff4ec },
  day: { sky: { below: 0x9fcf9a, horizon: 0xe4f6ff, above: 0x5cb8f4 }, tints: GREEN, edge: 0xb0dcb0, glass: 0x8fc8e8, cloud: 0xffffff },
  rain: { sky: { below: 0x6f8c84, horizon: 0xaabfce, above: 0x6f88a4 }, tints: [0x6aa06c, 0x629864, 0x74a876, 0x5a8e5e], edge: 0x8aa6a4, glass: 0xffdf90, cloud: 0x8fa2b6, tone: { color: 0x6a8090, amount: .3 } },
  night: { tints: [0x2f4a5c, 0x345064, 0x2a4354, 0x3a586c], edge: 0x2c3c6c, glass: 0xffdf90, cloud: 0x4a588c, tone: { color: 0x1f2a5a, amount: .58 } },
});
const WALLS = [0xfff0d8, 0xf8d0a8, 0xc8e8e0, 0xf6e08a, 0xf8c8c0, 0xd8e8f8], ROOFS = [0xd8644a, 0xc4563c, 0xe07a4a, 0xb85a4a];
const inFront = (x, z) => z > -2 && Math.abs(x) < 15;

/**
 * `garden`: the garden close to the house. `keep(x, z)` is false where a scene has something of its own,
 * `lane` and `floor` false leave out the lane and the ground, `land` is the height of the ground.
 */
export function createVillage(THREE, scene, kit, time = 'day', { garden = true, lane = true, floor = true, land, keep = () => true } = {}) {
  const { sky, tints, edge, glass, cloud, tone } = TIMES[time], out = createOutside(THREE, scene, shapesOf(THREE, kit), { sky, tints, edge, tone, floor, land }), { own, raw, local } = out;
  // The garden at both sides of the house: banana plants, flowers, a hen house and washing.
  if (garden) for (const side of [-1, 1]) {
    out.fence(side * 15, -9, 26, true, 0xfff4e0);
    for (let i = 0; i < 40; i++) { const x = side * (11.6 + 2.8 * chance(i + side + 3)), z = -8 + 13 * chance(i + 31); own.pipe(0x4f9a4a, x, .24, z, .03, .03, .48, 5); own.ball([0xff6a8a, 0xffd23a, 0xffffff, 0xff8a3a][i % 4], x, .52, z, .16, .12, .16); }
    for (const z of [-6.4, 6.6]) { const x = side * 13; own.pipe(0x9ab86a, x, 1, z, .16, .24, 2, 8); for (let i = 0; i < 7; i++) { const leaf = own.ball(i % 2 ? 0x6cbc4c : 0x5aa844, x + Math.sin(i * .9) * .85, 2.3, z + Math.cos(i * .9) * .85, .3, .06, 1); leaf.rotation.order = 'YXZ'; leaf.rotation.y = i * .9; leaf.rotation.x = -.35; } }
  }
  if (garden) { const coop = local(12.6, .4, -Math.PI / 2); coop.box(0xc08a58, 0, .8, 0, 1.9, 1, 1.3); coop.box(0xd8644a, 0, 1.45, 0, 2.2, .3, 1.6); coop.box(0x5a3a28, 0, .7, .66, .5, .6, .04); for (let i = 0; i < 4; i++) { const x = 11.2 + .5 * (i % 2), z = -1.4 + i * 1.1; own.ball(i % 2 ? 0xffffff : 0xc8744a, x, .3, z, .22, .2, .3); own.ball(i % 2 ? 0xffffff : 0xc8744a, x, .56, z + .22, .12); own.ball(0xe8402f, x, .7, z + .22, .04, .08, .08); } }
  // A lane round the back with lamps, a stall, bicycles, and houses with red roofs on both sides of it.
  if (lane) for (let i = 0; i < 46; i++) { const a = Math.PI + (i / 45 - .5) * 4, x = Math.sin(a) * 21, z = Math.cos(a) * 21; if (keep(x, z)) own.pipe(0xe0c89a, x, .02, z, 1.7, 1.7, .05, 9); }
  if (lane) for (let i = 0; i < 12; i++) { const a = Math.PI + (i / 11 - .5) * 3.8, x = Math.sin(a) * 18.8, z = Math.cos(a) * 18.8; if (!keep(x, z)) continue; own.pipe(0x5a6478, x, 1.5, z, .06, .09, 3, 7); raw.ball(0xfff2c0, x, 3.1, z, .24); }
  for (const [near, count] of [[25.5, 12], [32, 15], [39, 17]]) for (let i = 0; i < count; i++) { const a = Math.PI + (i / (count - 1) - .5) * 4, x = Math.sin(a) * near, z = Math.cos(a) * near; if (Math.abs(a - Math.PI) < .34 && near > 30 || !keep(x, z)) continue; out.house(x, z, Math.atan2(-x, -z), { w: 4 + chance(i + near), h: 2.3 + .6 * chance(i + 7), d: 3.4, wall: WALLS[(i + count) % 6], roof: ROOFS[i % 4], glass, door: 0x5fa89a }); if (i % 2) out.palm(x + 3.4, z + 1.2, 4.6 + 2 * chance(i + 50)); }
  if (keep(-15, -14.5)) { const stall = local(-15, -14.5, .8); stall.box(0xc08a58, 0, .6, 0, 2.6, 1.2, 1); for (let i = 0; i < 6; i++) stall.box(i % 2 ? 0xffffff : 0xe8493f, -1.25 + i * .5, 2.5, .2, .5, .1, 1.8); for (const dx of [-1.3, 1.3]) stall.pipe(0x8a5a38, dx, 1.25, .9, .05, .05, 2.5, 6); for (let i = 0; i < 12; i++) stall.ball([0xffb52e, 0xe8402f, 0x7fcb54][i % 3], -1 + (i % 6) * .4, 1.32, i > 5 ? .25 : -.15, .17); }
  // Rice fields in steps with ditches of water, and buffaloes.
  for (const side of [-1, 1]) for (let row = 0; row < 5; row++) for (let i = 0; i < 4; i++) { const x = side * (21 + row * 5.4), z = 6 + i * 7.6; own.box(0x8a6a48, x, .1, z, 5.1, .24, 7.2); own.box(0x8fd0d8, x, .2, z, 4.7, .1, 6.8); for (let k = 0; k < 40; k++) own.cone((row + i) % 2 ? 0xb4d858 : 0x8cc850, x - 2 + (k % 8) * .57, .5, z - 2.8 + Math.floor(k / 8) * 1.4, .17, .62, 4); }
  for (const [x, z, yaw] of [[18, 12, .4], [-18.4, 16, 2.4], [18.2, 24, -.5]]) { const o = local(x, z, yaw); o.ball(0x6a6470, 0, 1.05, 0, 1.1, .68, .6); o.ball(0x6a6470, 1.25, 1.3, 0, .42, .38, .34); for (const dz of [-.36, .36]) { o.ball(0xe8e0d0, 1.15, 1.72, dz, .3, .07, .16); for (const dx of [-.65, .65]) o.pipe(0x5a5460, dx, .36, dz, .14, .14, .75, 6); } }
  // Palms and round trees, the sea with little boats, hills and the volcano.
  for (let i = 0; i < 60; i++) { const a = i * 2.39996, r = 42 + 14 * chance(i + 12), x = Math.sin(a) * r, z = Math.cos(a) * r; if (keep(x, z) && !inFront(x, z) && Math.hypot(x, z + 78) > 30) out.palm(x, z, 5 + 3 * chance(i + 90)); }
  out.trees(110, 23, 58, [0x5fae52, 0x4f9a4a, 0x74bc5a], (x, z) => keep(x, z) && !inFront(x, z) && !(Math.abs(x) > 17 && Math.abs(x) < 46 && z > 1 && z < 34) && Math.abs(Math.hypot(x, z) - 25.5) > 3.2 && Math.abs(Math.hypot(x, z) - 32) > 3 && Math.abs(Math.hypot(x, z) - 39) > 2.8 && Math.hypot(x, z + 78) > 31);
  own.pipe(0xf4e0a8, 0, .02, -78, 33, 33, .05, 40); own.pipe(0x5cc0dc, 0, .05, -80, 32, 32, .06, 40); for (let i = 0; i < 40; i++) own.box(0xc8f0f8, -20 + 40 * chance(i + 3), .12, -52 - 20 * chance(i + 60), 1.6, .05, .14);
  for (const [x, z, tint] of [[-6, -54, 0xffffff], [5, -58, 0xffd24a], [12, -53, 0xff8fb4]]) { own.ball(0x8a5a38, x, .3, z, 1.8, .5, .6); own.pipe(0x6a4428, x, 2, z, .05, .06, 3.4, 5); own.cone(tint, x + .5, 2.4, z, .9, 2.4, 3); }
  for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, x = Math.sin(a) * 68, z = Math.cos(a) * 68; if (z > -52) own.ball([0x8ac07a, 0x9acb88, 0x7cb48a][i % 3], x, -.5, z, 11, 5 + 4 * chance(i + 4), 9); }
  for (const [x, z, k] of [[44, -62, 1], [-62, -40, .8]]) { own.cone(0x7a94b4, x, 9 * k, z, 20 * k, 19 * k, 18); own.cone(0xe8eef4, x, 16.6 * k, z, 4.2 * k, 4 * k, 18); }
  out.clouds(cloud, 13);
  return out;
}

/** Rain over the whole village: streaks that repeat every STEP units of height, so no seam shows. */
export function createVillageRain(THREE, scene) {
  const STEP = 6, COUNT = 240, streaks = new THREE.InstancedMesh(new THREE.BoxGeometry(.035, .9, .035), new THREE.MeshBasicMaterial({ color: 0xc4d8e8 }), COUNT * 3), at = new THREE.Matrix4();
  for (let i = 0; i < COUNT; i++) { const a = Math.PI + ((i * .618034) % 1 - .5) * 4.4, r = 12 + 30 * Math.sqrt((i * .4142) % 1), up = (i * 2.7) % STEP; for (let k = 0; k < 3; k++) streaks.setMatrixAt(i * 3 + k, at.makeTranslation(Math.sin(a) * r, up + k * STEP, Math.cos(a) * r)); }
  streaks.name = 'Falling rain'; streaks.frustumCulled = false; scene.add(streaks);
  return time => { streaks.position.y = -(time * 11) % STEP; };
}
