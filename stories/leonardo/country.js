// What lies round Leonardo's rooms (scenes 2, 3, 6 and 7) and squares (4, 5, 8 and 10): a city with towers, the river, vines,
// villas and cypresses, up to the hills. Nothing stands in front of the open rooms, where the camera is.
import { createOutside } from '../../core/outside.js';
import { TAU, chance, shapesOf } from './props.js';

const GRASS = [0x9cb860, 0xa8c068, 0x90ae58, 0xb4c874], DUSK = [0x6a6a50, 0x727056, 0x606248, 0x7a765a], DARK = [0x2c3a50, 0x32405a, 0x283448, 0x36465e];
/** `glass`: windows by day, or lit ones. Scene 6 colours its own background, so it has no dome. */
const TIMES = Object.freeze({
  day: { sky: { below: 0xc8d8c8, horizon: 0xf4ecd8, above: 0x5aa8e4 }, tints: GRASS, edge: 0xb8ccc0, glass: 0x5a4a5a, cloud: 0xffffff },
  gold: { sky: { below: 0xc8b890, horizon: 0xffe0a4, above: 0x7cb0dc }, tints: [0xb0b05c, 0xbcb864, 0xa4a854, 0xc4bc6c], edge: 0xd0bc88, glass: 0x5a4a5a, cloud: 0xfff0d0 },
  evening: { sky: { below: 0x8a5a60, horizon: 0xffb068, above: 0x4a3f80 }, tints: DUSK, edge: 0x8a6468, glass: 0xffd888, cloud: 0xf08a80, tone: { color: 0x4a3458, amount: .42 } },
  night: { sky: { below: 0x22305c, horizon: 0x3a4a80, above: 0x141c40 }, tints: DARK, edge: 0x2a3660, glass: 0xffd888, cloud: 0x4a588c, tone: { color: 0x1c2850, amount: .66 } },
  painting: { tints: GRASS, edge: 0xb8c0a0, glass: 0x5a4a5a, cloud: 0xfff4e4 },
});
const PLASTER = [0xf4d8a0, 0xe8b880, 0xf6e6c8, 0xe0a878, 0xf0c8a0], ROOFS = [0xc4533a, 0xd8673f, 0xb84a34];
const inFront = (x, z) => z > -2 && Math.abs(x) < 15;

/**
 * `keep(x, z)` is false where a scene has something of its own, `land` is the height of the ground.
 * `round` also fills the side in front, for a camera that turns all the way. `indoor` is for a camera
 * that stays inside a room: only what the windows show, no city.
 */
export function createCountry(THREE, scene, kit, time = 'day', { land, round = false, indoor = false, keep = () => true } = {}) {
  const { sky, tints, edge, glass, cloud, tone } = TIMES[time], out = createOutside(THREE, scene, shapesOf(THREE, kit), { sky, tints, edge, tone, land }), { own, raw, local } = out;
  /** A plain town house with a hipped roof and two rows of windows toward the room. */
  const home = (x, z, w, h, i) => {
    const o = local(x, z, Math.atan2(-x, -z) + .5 * (chance(i + 9) - .5));
    o.box(PLASTER[i % 5], 0, h / 2, 0, w, h, w * .9); for (let k = 0; k < 3; k++) o.box(ROOFS[i % 3], 0, h + .14 + k * .28, 0, (w + .5) * (1 - k * .28), .3, (w * .9 + .5) * (1 - k * .28));
    for (let y = 1.1; y < h - .4; y += 1.3) for (const dx of [-.27, .27]) (chance(i * 3 + y) > .35 ? o.light : o.box)(chance(i * 3 + y) > .35 ? glass : 0x5a4a5a, dx * w, y, w * .45 + .03, w * .16, .62, .05);
  };
  /** The sun or the moon, low over the hills. */
  const skyLight = () => {
    if (time !== 'night' && time !== 'evening') return;
    const stars = new THREE.InstancedMesh(new THREE.OctahedronGeometry(.34, 0), new THREE.MeshBasicMaterial({ color: 0xfff6d0, fog: false }), 120), at = new THREE.Matrix4();
    for (let i = 0; i < 120; i++) { const a = chance(i) * TAU, h = .3 + .95 * chance(i + 200); stars.setMatrixAt(i, at.makeTranslation(Math.sin(a) * Math.cos(h) * 88, Math.sin(h) * 88, Math.cos(a) * Math.cos(h) * 88)); }
    stars.name = 'Far stars'; stars.frustumCulled = false; scene.add(stars);
    const [tint, x, y, z, size] = time === 'night' ? [0xfff6d0, -17, 21, -72, 3.4] : [0xffe08a, -19, 9.5, -76, 3.4];
    const light = new THREE.Mesh(new THREE.SphereGeometry(size, 18, 12), new THREE.MeshBasicMaterial({ color: tint, fog: false })); light.name = time === 'night' ? 'Moon' : 'Setting sun'; light.position.set(x, y, z); scene.add(light);
  };
  if (indoor) { // a few neighbours, cypresses and hills behind the windows, nothing more
    for (let i = 0; i < 16; i++) { const a = Math.PI + (i / 15 - .5) * 4.2, r = 16 + 3 * chance(i), x = Math.sin(a) * r, z = Math.cos(a) * r; if (Math.abs(x - .2415 * z + .65) >= 2.4) home(x, z, 2 + chance(i + 40), 2.4 + 2.2 * chance(i + 80), i); out.cypress(Math.sin(a + .13) * 21, Math.cos(a + .13) * 21, 1 + .5 * chance(i + 5)); }
    out.hills([0x8aa468, 0x9ab078, 0x7c9a74], 24, 6); out.clouds(cloud, 8); skyLight();
    return out;
  }
  // The town: streets of houses behind the room and at both sides, higher toward the middle.
  let n = 0;
  for (const [near, count, spread] of [[15, 15, 1.05], [19.5, 20, 1.2], [24, 25, 1.35], [29, 28, 1.4]]) for (let i = 0; i < count; i++) { const a = Math.PI + (i / (count - 1) - .5) * 2 * spread * 1.3, r = near + 1.6 * (chance(n) - .5), x = Math.sin(a) * r, z = Math.cos(a) * r; n++; if (Math.abs(x - .2415 * z + .65) < 2.4 || inFront(x, z) || !keep(x, z)) continue; /* a lane toward the sun and the moon */ home(x, z, 2 + 1.1 * chance(n + 40), 2.4 + 2.6 * chance(n + 80), n); }
  // Towers, a church with a round dome, and the town wall with its gate.
  for (const [x, z, tall] of [[13, -24, 11], [-17, -21, 9.5], [21, -14, 10], [-24, -7, 12]]) { if (!keep(x, z)) continue; const o = local(x, z, .3); o.box(0xe0c090, 0, tall / 2, 0, 1.8, tall, 1.8); o.box(0xc89870, 0, tall + .3, 0, 2.3, .6, 2.3); for (const dx of [-.85, 0, .85]) for (const dz of [-.85, .85]) o.box(0xe0c090, dx, tall + .85, dz, .42, .5, .42); o.light(glass, 0, tall - 1.4, .92, .5, 1, .05); }
  own.box(0xf4e4c4, 3, 3, -35, 9, 6, 7); own.pipe(0xf6e6c8, 3, 7, -35, 3.2, 3.2, 2.4, 8); own.ball(0xc4533a, 3, 8.2, -35, 3.3, 3.6, 3.3); own.pipe(0xf6e6c8, 3, 12.2, -35, .5, .6, 1.2, 8); own.ball(0xf0c860, 3, 13, -35, .4); for (let i = 0; i < 8; i++) own.box(0xffffff, 3 + Math.sin(i * TAU / 8) * 3.2, 9.4, -35 + Math.cos(i * TAU / 8) * 3.2, .2, 2.4, .2);
  for (let i = 0; i < 44; i++) { const a = Math.PI + (i / 43 - .5) * 3.9, r = 41; if (Math.abs(i - 21) < 1 || !keep(Math.sin(a) * r, Math.cos(a) * r)) continue; const o = local(Math.sin(a) * r, Math.cos(a) * r, a); o.box(0xd8b888, 0, 1.7, 0, 4, 3.4, 1); for (const dx of [-1.3, 0, 1.3]) o.box(0xd8b888, dx, 3.7, 0, .7, .6, 1); }
  // The river, two bridges and little boats, across the land at one side.
  for (let i = 0; i < 40; i++) own.pipe(i % 2 ? 0x6ab4dc : 0x74bce2, -46 + 3 * Math.sin(i * .35), .03, -62 + i * 3.2, 4.6, 4.6, .06, 14);
  for (const z of [-24, 10]) { own.box(0xf0e4cc, -46, 1.7, z, 13, .4, 2.2); for (const dx of [-4.4, 0, 4.4]) own.box(0xc89870, -46 + dx, .8, z, .9, 1.6, 2); }
  // Vines and olive trees in rows, villas on the slopes and cypress lanes.
  for (const side of [-1, 1]) for (let row = 0; row < 7; row++) for (let i = 0; i < 12; i++) { const x = side * (22 + row * 2), z = 6 + i * 2.1; own.pipe(0x8a6a48, x, .5, z, .05, .07, 1, 5); own.ball(row % 2 ? 0x7a9a48 : 0x8aa850, x, 1, z, .5, .42, .8); if ((i + row) % 3 === 0) own.ball(0x6a3a7a, x - side * .4, .8, z, .14, .22, .14); }
  for (const [x, z, yaw] of [[-34, 20, 1.9], [36, 24, -2], [47, -12, -1.4], [30, 44, 2.6], [-26, 46, 2.5], [50, 8, -1.6]]) { out.house(x, z, yaw, { w: 6, h: 3.6, d: 4.4, wall: 0xf4d8a0, roof: 0xc4533a, glass, door: 0x6a4428 }); for (let i = 0; i < 6; i++) out.cypress(x + 5 + (i % 2) * 2, z - 5 + i * 1.8, 1.1 + .4 * chance(i + x)); }
  for (let i = 0; i < 26; i++) for (const side of [-1, 1]) out.cypress(side * (17 + .22 * i * (i % 2 ? 1 : .9)), 1 + i * 1.9, .9 + .5 * chance(i));
  out.trees(90, 44, 62, [0x7a9a5a, 0x8aa868, 0x5f8a50], (x, z) => Math.abs(x + 46) > 8 && keep(x, z));
  if (round) { // a meadow with flowers, trees and a pond on the near side
    own.pipe(0xd8c890, 3, .02, 32, 8.6, 8.6, .05, 28); own.pipe(0x6ab4dc, 3, .05, 32, 8, 8, .06, 28);
    for (let i = 0; i < 46; i++) { const x = -19 + 38 * chance(i + 300), z = 17 + 26 * chance(i + 350); if (Math.hypot(x - 3, z - 32) > 10.5 && Math.abs(Math.abs(x) - 19) > 1) out.tree(x, z, .9 + .5 * chance(i + 7), [0x7a9a5a, 0x8aa868, 0x5f8a50][i % 3], i % 5 === 0); }
    for (let i = 0; i < 160; i++) { const a = (chance(i + 400) - .5) * 2.6, r = 11 + 14 * chance(i + 600); own.ball([0xffffff, 0xffd23a, 0xd86aa8, 0x8a9aff][i % 4], Math.sin(a) * r, .14, Math.cos(a) * r, .13, .1, .13); }
  }
  // Near hills with a town on top, and pale ones behind.
  out.hills([0x8aa468, 0x9ab078, 0x7c9a74], 24, 6); for (const [x, z] of [[-38, -52], [40, -48], [60, 12]]) for (let i = 0; i < 8; i++) { const dx = -4 + i * 1.2, high = 1.6 + 2.6 * chance(i + x); own.box(PLASTER[i % 5], x + dx, 6 + high / 2, z, 1.1, high + 5, 1.1); own.cone(ROOFS[i % 3], x + dx, 8.9 + high, z, .95, .8, 4); }
  for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + .1; own.ball([0x8aa8c4, 0x9ab4cc][i % 2], Math.sin(a) * 82, -1, Math.cos(a) * 82, 13, 12 + 5 * chance(i + 19), 6); }
  out.clouds(cloud, 14);
  skyLight();
  return out;
}
