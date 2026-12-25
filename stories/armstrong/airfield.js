import { addGroup } from '../../core/geometry.js';
import { createPatternGround, pickTone, waves } from '../../core/terrain.js';
import { STRIP } from './flight.js';
import { TAU, chance, createInstances, shapesOf } from './props.js';

// A grass airfield in Ohio on a summer morning: hangars, a farm, fields of corn and wheat, a
// water tower and flags. The strip and the field behind it stay free: the plane flies there low.
export const FIELD = Object.freeze({ hangar: Object.freeze([17, 1]), shed: Object.freeze([15.5, 9.5]), barn: Object.freeze([-17.5, 6]), house: Object.freeze([-15, 14]), tower: Object.freeze([20, 16]) });
/** What the camera must clear: the buildings and the trees far out. */
export const fieldGround = (x, z) => ([[FIELD.hangar, 5, 6], [FIELD.shed, 3.4, 4], [FIELD.barn, 5.5, 7.5], [FIELD.house, 4, 6], [FIELD.tower, 3, 10]].reduce((top, [[px, pz], r, h]) => (Math.hypot(x - px, z - pz) < r ? Math.max(top, h) : top), Math.hypot(x, z) > 15 && z > -4 ? 5 : 0));

/** A wide morning sky with drifting clouds. */
export function createSky(THREE, scene) {
  const R = 130, geometry = new THREE.SphereGeometry(R, 24, 18), at = geometry.attributes.position, colors = [], c = new THREE.Color(), low = new THREE.Color(0xfff0d0), middle = new THREE.Color(0xa4dcf8), high = new THREE.Color(0x3a8ce0);
  for (let i = 0; i < at.count; i++) { const h = Math.max(0, at.getY(i) / R); if (h < .22) c.copy(low).lerp(middle, h / .22); else c.copy(middle).lerp(high, Math.min(1, (h - .22) / .5)); colors.push(c.r, c.g, c.b); }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); dome.name = 'Sky dome'; dome.renderOrder = -2; scene.add(dome);
  const rings = [[11, 104, 34, 12, 1.35, .006], [8, 88, 58, 12, 1.5, -.008]].map(([count, r, base, range, size, drift], ring) => {
    const group = addGroup(THREE, scene, 'Clouds'), puffs = createInstances(THREE, group, 'Cloud puffs', new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x868e98, flatShading: true, fog: false }), count * 5);
    for (let i = 0; i < count; i++) { const a = (i + .4 * chance(i + ring * 9)) / count * TAU, y = base + range * chance(i + 30 + ring * 9), s = size * (.8 + .5 * chance(i + 50)); [[-4.4, -.1, 1.6], [-2.2, .6, 2.4], [.3, 1.1, 3], [2.7, .5, 2.3], [4.7, -.1, 1.5]].forEach(([d, up, big], n) => { const b = a + d * s / r; puffs.put(i * 5 + n, [Math.sin(b) * r, y + up * s, Math.cos(b) * r], [big * s, big * s * .64, big * s]); }); }
    return { group, drift };
  });
  return { update(dt) { for (const { group, drift } of rings) group.rotation.y += dt * drift; }, reset() { for (const { group } of rings) group.rotation.y = 0; } };
}

/** `keep`: spots [x, z, radius] without flowers, hay or trees. */
export function createAirfield(THREE, scene, kit, { keep = [] } = {}) {
  const { mesh, matte } = kit, world = addGroup(THREE, scene, 'Airfield'), own = shapesOf(THREE, kit), all = own(world);
  const free = (x, z, r = 0) => keep.every(([px, pz, radius]) => Math.hypot(x - px, z - pz) > radius + r), strip = z => Math.abs(z - STRIP.z);
  // The fields: patches of corn, wheat, clover and ploughed earth, like a quilt seen from above.
  const quilt = [[0xe8c860, 0xdcb84e, 0xf0d678], [0x5f9a44, 0x548c3c, 0x6caa4e], [0xa8cc62, 0x9cc056, 0xb6d872], [0xb0885a, 0xa47c50, 0xbc9466]];
  const field = (x, z) => { const u = Math.floor((x + 5) / 13), v = Math.floor((z + 3) / 11); return quilt[Math.floor(chance(u * 7 + v * 13 + 3) * 4)]; };
  scene.add(createPatternGround(THREE, { size: 190, segments: 150, jitter: .3, name: 'Airfield ground', tint(x, z, h) {
    if (strip(z) < 2.8 && x > -24 && x < 24) return pickTone([0xc4d88a, 0xb8ce7c, 0xd0e298], h);
    if (Math.hypot(x, z) < 2.4 + .4 * h || (Math.abs(x + 1.4 + z * .12) < 1.1 && z < 0 && z > -11)) return pickTone([0xe6d09a, 0xdcc48c, 0xeedcae], h);
    if (Math.hypot(x, z + 2) < 21 || (z < -8 && z > -20 && Math.abs(x) < 26)) return pickTone([0x86c05a, 0x92ca62, 0x7ab450, 0xa0d470], waves(x * .5, z * .5) * .6 + h * .4);
    return pickTone(field(x, z), h);
  } }));
  // White markers and little flags along the strip.
  for (let i = -5; i <= 5; i++) for (const s of [-1, 1]) all.box(0xffffff, i * 4.2, .06, STRIP.z + s * 3.1, .9, .1, .3);
  // Rows of corn in some far fields, low enough to fly over; hay bales; hedges between the fields.
  const corn = createInstances(THREE, scene, 'Corn rows', new THREE.ConeGeometry(.34, 1.5, 5), matte(0x5c9c42), 420); let n = 0;
  for (let row = 0; row < 12 && n < 420; row++) for (let i = 0; i < 35; i++) corn.put(n++, [-4 + i * .8 + .2 * chance(n), .7, -20.5 - row * 1.35 + .2 * chance(n + 9)], [1, .8 + .4 * chance(n + 4), 1], [0, chance(n) * 3, 0]);
  for (let i = 0; i < 12; i++) { const x = -26 + 5.2 * (i % 4) + 1.4 * chance(i), z = -21 - 5 * Math.floor(i / 4) - chance(i + 6); const bale = all.pipe(0xe0b850, x, .75, z, .75, .75, 1.3, 14); bale.rotation.set(Math.PI / 2, 0, chance(i) * 3); }
  // Woods and hills all round, far enough for the plane and for the camera beside it.
  const trunks = createInstances(THREE, scene, 'Tree trunks', new THREE.CylinderGeometry(.22, .32, 2, 6), matte(0x7a5236), 90), crowns = createInstances(THREE, scene, 'Tree crowns', new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }), 270), greens = [0x4f8a3e, 0x5f9a44, 0x74ac50, 0x468238];
  for (let i = 0; i < 90; i++) {
    const a = i / 90 * TAU + .03 * chance(i), front = Math.cos(a) > -.25, r = front ? 23 + 16 * chance(i + 2) : 56 + 12 * chance(i + 2), x = Math.sin(a) * r, z = Math.cos(a) * r, s = (front ? 1.5 : 2.2) + chance(i + 5), ok = free(x, z, 1.5) && !Object.values(FIELD).some(([px, pz]) => Math.hypot(x - px, z - pz) < 6);
    trunks.put(i, [x, ok ? 1 : -9, z]); [[0, 0, 1], [.7, -.4, .72], [-.65, -.35, .74]].forEach(([dx, dy, k], j) => { crowns.put(i * 3 + j, [x + dx * s, (ok ? 1.6 : -12) + s + dy * s, z + dx * .3 * s], s * k); crowns.color(i * 3 + j, greens[(i + j) % 4]); });
  }
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + .2; all.ball(i % 2 ? 0x8cbc62 : 0x78ac56, Math.sin(a) * 84, -3, Math.cos(a) * 84, 27, 9 + 5 * chance(i), 14); }
  // The big hangar with a round roof, its doors open; a petrol shed; a string of flags between them.
  const hangar = own(addGroup(THREE, world, 'Hangar', ...[FIELD.hangar[0], 0, FIELD.hangar[1]], -Math.PI / 2));
  hangar.box(0xc8d4dc, 0, 2, -1, 8.6, 4, 6); hangar.pipe(0xd8573c, 0, 3.9, -1, 4.4, 4.4, 6.3, 20).rotation.x = Math.PI / 2; hangar.box(0x46505c, 0, 1.8, 2.02, 6.2, 3.6, .08); hangar.box(0xffd23a, 0, 3.75, 2.06, 6.6, .24, .1); for (const s of [-1, 1]) { hangar.box(0xf4ead2, s * 3.6, 1.8, 2.12, 1.3, 3.5, .12); hangar.box(0xd8573c, s * 3.6, 1.8, 2.2, 1.1, .16, .06).rotation.z = s * .9; } hangar.pipe(0xffffff, 0, 5.6, 2.2, .9, .9, .12, 18).rotation.x = Math.PI / 2; hangar.pipe(0x2f6ac4, 0, 5.6, 2.28, .6, .6, .1, 18).rotation.x = Math.PI / 2; for (const s of [-1, 1]) hangar.box(0xffffff, s * .3, 5.6, 2.36, .7, .16, .05).rotation.z = s * .22;
  const shed = own(addGroup(THREE, world, 'Shed', FIELD.shed[0], 0, FIELD.shed[1], -2.2)); shed.box(0xf4ead2, 0, 1.2, 0, 3.2, 2.4, 2.6); for (const s of [-1, 1]) shed.box(0x3f7a5a, 0, 2.75, s * .72, 3.7, .14, 1.75).rotation.x = s * .5; shed.box(0x8a5a38, -.7, .9, 1.32, .8, 1.8, .08); shed.box(0x9adcf4, .7, 1.4, 1.32, .9, .8, .06); shed.box(0xffffff, .7, 1.4, 1.36, .06, .8, .05); for (const px of [2.2, 2.9]) { shed.pipe(0xd8452e, px, .6, 1, .32, .32, 1.2, 12); shed.pipe(0xffd23a, px, .85, 1, .335, .335, .14, 12); }
  // The farm over the fence: a red barn with a silo, and a white house.
  const barn = own(addGroup(THREE, world, 'Barn', FIELD.barn[0], 0, FIELD.barn[1], 1.35)); barn.box(0xc8452e, 0, 1.9, 0, 5, 3.8, 5.4); for (const s of [-1, 1]) { barn.box(0x5a4a4e, s * 2.15, 4.5, 0, 1.9, .2, 6).rotation.z = -s * 1.05; barn.box(0x5a4a4e, s * .85, 5.65, 0, 2, .2, 6).rotation.z = -s * .42; } barn.box(0xc8452e, 0, 4.4, 0, 3.4, 1.6, 5.3); barn.box(0xfff4dc, 0, 1.4, 2.73, 2.3, 2.8, .08); barn.box(0xc8452e, 0, 1.4, 2.78, 2, 2.5, .06); for (const s of [-1, 1]) barn.box(0xfff4dc, 0, 1.4, 2.83, .16, 3.1, .05).rotation.z = s * .68; barn.box(0xfff4dc, 0, 4.2, 2.68, .9, .9, .08); barn.box(0x46505c, 0, 4.2, 2.73, .66, .66, .06);
  barn.pipe(0xd8dee4, 4.4, 3, -1, 1.3, 1.3, 6, 16); mesh(new THREE.SphereGeometry(1.32, 16, 8, 0, TAU, 0, Math.PI / 2), matte(0xb8c4cc), 4.4, 6, -1, 1, 1, 1, world.children.at(-1)); for (const y of [1.2, 2.8, 4.4]) barn.pipe(0x9aa6b0, 4.4, y, -1, 1.33, 1.33, .1, 16);
  const house = own(addGroup(THREE, world, 'Farmhouse', FIELD.house[0], 0, FIELD.house[1], 2.2)); house.box(0xffffff, 0, 1.7, 0, 4.4, 3.4, 3.4); for (const s of [-1, 1]) house.box(0x4a6a8e, 0, 3.95, s * .95, 4.9, .16, 2.4).rotation.x = s * .62; house.box(0xffffff, 0, 3.8, 0, 4.2, .9, 1.4); house.box(0xb8705a, 1.4, 5, 0, .5, 1.3, .5); house.box(0xd8452e, 0, 1, 1.73, .8, 2, .07); for (const px of [-1.4, 1.4]) for (const y of [1.2, 2.6]) { house.box(0x4a6a8e, px, y, 1.72, 1, .8, .06); house.box(0xbfe8f8, px, y, 1.76, .6, .7, .05); } house.box(0xe0d4c0, 0, .15, 2.3, 4.4, .3, 1.2); for (const px of [-2, -.8, .8, 2]) house.box(0xffffff, px, 1.1, 2.75, .12, 1.9, .12); house.box(0x4a6a8e, 0, 2.1, 2.35, 4.7, .12, 1.4);
  // A water tower on long legs.
  const tower = own(addGroup(THREE, world, 'Water tower', FIELD.tower[0], 0, FIELD.tower[1])); for (const x of [-1, 1]) for (const z of [-1, 1]) { const leg = tower.pipe(0x8a96a2, x * 1.2, 3, z * 1.2, .1, .13, 6.2, 6); leg.rotation.set(-z * .08, 0, x * .08); } for (const y of [2, 4]) for (const s of [-1, 1]) { tower.box(0x8a96a2, 0, y, s * 1.15, 2.4, .08, .08); tower.box(0x8a96a2, s * 1.15, y, 0, .08, .08, 2.4); } tower.pipe(0xf4ead2, 0, 7.1, 0, 1.8, 1.8, 2.2, 18); tower.pipe(0xd8452e, 0, 7.1, 0, 1.84, 1.84, .4, 18); tower.cone(0x4a6a8e, 0, 8.8, 0, 2.1, 1.3, 18);
  // White fences and strings of coloured flags for the great day.
  const rail = (x0, z0, x1, z1) => { const long = Math.hypot(x1 - x0, z1 - z0), posts = Math.round(long / 1.5), yaw = Math.atan2(-(z1 - z0), x1 - x0); for (let i = 0; i <= posts; i++) all.box(0xffffff, x0 + (x1 - x0) * i / posts, .5, z0 + (z1 - z0) * i / posts, .13, 1, .13); for (const y of [.45, .8]) all.box(0xffffff, (x0 + x1) / 2, y, (z0 + z1) / 2, long, .1, .06).rotation.y = yaw; };
  rail(-12.6, -7.5, -12.6, 1); rail(-12.6, 5.4, -10.6, 12.6); rail(-10.6, 13.6, -2, 14.8); rail(2, 14.8, 10, 13.6);
  const flags = [0xe8503a, 0xffd23a, 0x3f9ad8, 0xffffff, 0x5fb85a], bunting = (x0, z0, x1, z1, high = 3.4) => { const count = Math.round(Math.hypot(x1 - x0, z1 - z0) / .62), yaw = Math.atan2(-(z1 - z0), x1 - x0); for (const [x, z] of [[x0, z0], [x1, z1]]) { all.pipe(0xd8b484, x, high / 2, z, .07, .08, high, 6); all.ball(0xffd23a, x, high + .08, z, .13); } for (let i = 0; i < count; i++) { const k = (i + .5) / count, one = all.cone(flags[i % 5], x0 + (x1 - x0) * k, high - .3 - 1.7 * k * (1 - k), z0 + (z1 - z0) * k, .2, .42, 3); one.scale.z = .15; one.rotation.set(Math.PI, yaw, 0, 'YXZ'); } };
  bunting(9, 12.8, 13, 5.4); bunting(-9.4, 12.6, -1.6, 14); bunting(13.2, -3.4, 13.2, -7.6);
  // Telephone poles along the road in front.
  for (let i = 0; i < 7; i++) { const x = -27 + i * 9; all.pipe(0x7a5236, x, 2.6, 18.6, .1, .13, 5.2, 6); all.box(0x7a5236, x, 4.7, 18.6, 1.5, .12, .12); for (const s of [-.6, .6]) all.pipe(0xbfe8f8, x + s, 4.85, 18.6, .06, .06, .18, 6); }
  // Flowers, clover and tufts of grass.
  const petals = [0xffffff, 0xffd23a, 0xf08ab0, 0x9a8af0, 0xe8503a], blooms = createInstances(THREE, scene, 'Meadow flowers', new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }), 260), tufts = createInstances(THREE, scene, 'Grass tufts', new THREE.ConeGeometry(1, 1, 3), matte(0x5f9a44), 300);
  for (let i = 0; i < 300; i++) { const a = chance(i + 20) * TAU, r = 2.8 + 14 * Math.sqrt(chance(i + 40)), x = Math.sin(a) * r, z = Math.cos(a) * r, ok = free(x, z) && strip(z) > 3.4 && !(Math.abs(x + 1.4) < 1.6 && z < 0); if (i < 260) { blooms.put(i, [x, ok ? .2 : -3, z], [.09, .06, .09]); blooms.color(i, petals[i % 5]); } tufts.put(i, [x + .24, ok ? .14 : -3, z + .12], [.05, .3, .05], [.2 * (chance(i) - .5), a, .3 * (chance(i + 3) - .5)]); }
}
