import { addGroup } from '../../core/geometry.js';
import { createPatternGround, pickTone, waves } from '../../core/terrain.js';
import { TAU, chance, createInstances, shapesOf } from './props.js';

// The practice field near Houston in May: flat grass, a round landing pad, long concrete aprons,
// hangars and the city far off. The middle and the sky over the pad stay clear.
export const FIELD = Object.freeze({ pad: Object.freeze([0, -12]), fall: Object.freeze([6, -18]), hangar: Object.freeze([-20, -16]), hangar2: Object.freeze([22, -12]), shed: Object.freeze([-17, 8]) });
export const houstonGround = (x, z) => (Math.hypot(x - FIELD.hangar[0], z - FIELD.hangar[1]) < 6 || Math.hypot(x - FIELD.hangar2[0], z - FIELD.hangar2[1]) < 6 ? 6 : Math.hypot(x - FIELD.shed[0], z - FIELD.shed[1]) < 3 ? 3.5 : 0);

export function createHouston(THREE, scene, kit, { keep = [] } = {}) {
  const { matte } = kit, world = addGroup(THREE, scene, 'Practice field'), own = shapesOf(THREE, kit), all = own(world);
  const free = (x, z, r = 0) => keep.every(([px, pz, radius]) => Math.hypot(x - px, z - pz) > radius + r);
  scene.add(createPatternGround(THREE, { size: 200, segments: 150, jitter: .3, name: 'Houston ground', tint(x, z, h) {
    const d = Math.hypot(x - FIELD.pad[0], z - FIELD.pad[1]);
    if (d < 4.4) return pickTone(Math.abs(d - 3.4) < .25 || (Math.abs(x) < .3 && d < 2.6) || (Math.abs(z - FIELD.pad[1]) < .3 && d < 2.6) ? [0xffd23a] : [0xc8c8cc, 0xbcbcc2, 0xd2d2d6], h);
    if ((z > -3 && z < 4 && x > -10 && x < 10) || Math.abs(x - 13) < 3 || Math.abs(x + 14) < 2.4) return pickTone([0xbab6b0, 0xc4c0ba, 0xb0ada6], h);
    return pickTone([0x8ec25a, 0x98cc62, 0x82b450, 0xa8d470], waves(x * .5, z * .5) * .6 + h * .4);
  } }));
  for (let i = -6; i <= 6; i++) { all.box(0xffffff, i * 1.5, .03, 4.5, .8, .03, .18); all.box(0xffd23a, 13, .03, i * 2.4, .16, .03, 1.2); }
  // Flags on poles to show the wind, and lamps round the pad.
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .3, x = FIELD.pad[0] + Math.sin(a) * 5.3, z = FIELD.pad[1] + Math.cos(a) * 5.3; all.pipe(0x8a96a2, x, .2, z, .1, .14, .4, 8); all.ball(i % 2 ? 0xff7a2e : 0xffffff, x, .46, z, .13); }
  // Two hangars and a small office.
  for (const [[x, z], turn, wall] of [[FIELD.hangar, .7, 0xc8d4dc], [FIELD.hangar2, -.8, 0xd8ccb8]]) { const g = own(addGroup(THREE, world, 'Hangar', x, 0, z, turn)); g.box(wall, 0, 2, -1, 9, 4, 6); g.pipe(0x8a9ab0, 0, 3.9, -1, 4.6, 4.6, 6.4, 18).rotation.x = Math.PI / 2; g.box(0x46505c, 0, 1.8, 2.02, 6.6, 3.6, .08); g.box(0xd8452e, 0, 3.75, 2.06, 7, .24, .1); for (const s of [-1, 1]) g.box(0xf4ead2, s * 3.7, 1.8, 2.12, 1.3, 3.5, .12); }
  const shed = own(addGroup(THREE, world, 'Office', FIELD.shed[0], 0, FIELD.shed[1], 1.9)); shed.box(0xffffff, 0, 1.2, 0, 3.6, 2.4, 2.8); shed.box(0xb8705a, 0, 2.55, 0, 4, .3, 3.2); shed.box(0x2f6ac4, -.8, .95, 1.42, .85, 1.9, .08); shed.box(0x8ac4e4, .8, 1.4, 1.42, 1.2, .8, .08); shed.pipe(0x8a96a2, 1.2, 3.6, -.5, .03, .03, 2.2, 6); shed.ball(0xd8452e, 1.2, 4.75, -.5, .1);
  // A white fence, barrels and cones.
  const rail = (x0, z0, x1, z1) => { const long = Math.hypot(x1 - x0, z1 - z0), posts = Math.round(long / 1.5), yaw = Math.atan2(-(z1 - z0), x1 - x0); for (let i = 0; i <= posts; i++) all.box(0xffffff, x0 + (x1 - x0) * i / posts, .45, z0 + (z1 - z0) * i / posts, .13, .9, .13); for (const y of [.4, .74]) all.box(0xffffff, (x0 + x1) / 2, y, (z0 + z1) / 2, long, .1, .06).rotation.y = yaw; };
  rail(-10, 13.5, 10, 13.8);
  for (const [x, z] of [[-3.6, -5.6], [3.8, -5.8], [-5, -8], [5.2, -8.4]]) { all.cone(0xff7a2e, x, .34, z, .22, .68, 10); all.box(0xffffff, x, .32, z, .28, .08, .28); }
  for (const [x, z] of [[12.4, 4.6], [13.2, 4.8], [12.8, 5.5]]) { all.pipe(0x3f7a6a, x, .5, z, .34, .34, 1, 12); all.pipe(0xd8dee4, x, .75, z, .355, .355, .07, 12); }
  // Trees, the skyline far off, wild flowers.
  const trunks = createInstances(THREE, scene, 'Tree trunks', new THREE.CylinderGeometry(.22, .32, 2, 6), matte(0x7a5236), 70), crowns = createInstances(THREE, scene, 'Tree crowns', new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }), 210), greens = [0x4f8a3e, 0x5f9a44, 0x74ac50, 0x468238];
  for (let i = 0; i < 70; i++) { const a = i / 70 * TAU, r = 38 + 16 * chance(i + 2), x = Math.sin(a) * r, z = Math.cos(a) * r, s = 1.6 + chance(i + 5); trunks.put(i, [x, 1, z]); [[0, 0, 1], [.7, -.4, .72], [-.65, -.35, .74]].forEach(([dx, dy, k], j) => { crowns.put(i * 3 + j, [x + dx * s, 1.6 + s + dy * s, z + dx * .3 * s], s * k); crowns.color(i * 3 + j, greens[(i + j) % 4]); }); }
  for (let i = 0; i < 26; i++) { const x = -40 + i * 3.2, h = 6 + 16 * chance(i + 70) * (Math.abs(x) < 25 ? 1 : .5); all.box([0xa8b8d0, 0xc0c8d8, 0xb8b0c8][i % 3], x, h / 2 - .5, -84 - 4 * chance(i), 2.6, h, 2); for (let y = 1.6; y < h - 1; y += 2.2) all.box(0xe8f4ff, x, y, -83 - 4 * chance(i), 2, .5, .1); }
  const blooms = createInstances(THREE, scene, 'Bluebonnets', new THREE.ConeGeometry(.1, .34, 5), matte(0x4a6ae0), 200), white = createInstances(THREE, scene, 'Flower tips', new THREE.IcosahedronGeometry(1, 0), matte(0xf4f4ff), 200);
  for (let i = 0; i < 200; i++) { const a = chance(i + 20) * TAU, r = 3.2 + 17 * Math.sqrt(chance(i + 40)), x = Math.sin(a) * r, z = Math.cos(a) * r, ok = free(x, z) && Math.hypot(x - FIELD.pad[0], z - FIELD.pad[1]) > 6 && Math.abs(x - 13) > 3.5 && Math.abs(x + 14) > 3 && !(z > -3.5 && z < 4.8 && Math.abs(x) < 10.5); blooms.put(i, [x, ok ? .18 : -3, z], 1); white.put(i, [x, ok ? .38 : -3, z], .045); }
}
