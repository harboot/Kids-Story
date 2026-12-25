import { addGroup } from '../../core/geometry.js';
import { createPatternGround, pickTone, waves } from '../../core/terrain.js';
import { TAU, chance, createInstances, shapesOf } from './props.js';

// Neil's home town in Ohio, a Saturday in August 1946: a main street with four shops on the left,
// a grass airfield with a wooden hangar, and high corn all round. Behind the strip stays low.
export const KONETA_STRIP = Object.freeze({ x: -1, z: -11.5 });
/** The way on the bicycle from the shop to the plane, along the lane. */
export const RIDE = Object.freeze([[-13.4, 4.6], [-10, 3], [-6, -3], [-3.2, -8.2]]);
export const TOWN = Object.freeze({ front: -17, sidewalk: -14.5, street: -11.2, shop: 4, hangar: Object.freeze([17, 3]), office: Object.freeze([14.5, 11.5]), tower: Object.freeze([-7, 25]) });
/** What the camera must clear: the shops, the hangar, the corn and the trees. */
export const konetaGround = (x, z) => (x < -15.3 && z > -4.5 && z < 18 ? 6 : Math.hypot(x - TOWN.hangar[0], z - TOWN.hangar[1]) < 5 ? 5.6 : Math.hypot(x - TOWN.office[0], z - TOWN.office[1]) < 2.8 ? 4 : z > 14 || (x > 13 && z > -7) ? 3 : z < -27 ? 1.7 : 0);

export function createKoneta(THREE, scene, kit, { keep = [] } = {}) {
  const { matte } = kit, world = addGroup(THREE, scene, 'Home town'), own = shapesOf(THREE, kit), all = own(world), WHITE = 0xfff8ea, DARK = 0x5a4030;
  const free = (x, z, r = 0) => keep.every(([px, pz, radius]) => Math.hypot(x - px, z - pz) > radius + r);
  const lane = (x, z) => RIDE.some(([ax, az], i) => { const next = RIDE[i + 1]; if (!next || x < TOWN.street) return false; const dx = next[0] - ax, dz = next[1] - az, u = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - ax - u * dx, z - az - u * dz) < .9; });
  scene.add(createPatternGround(THREE, { size: 190, segments: 150, jitter: .3, name: 'Home town ground', tint(x, z, h) {
    if (x > TOWN.sidewalk && x < TOWN.street && z > -9 && z < 40) return pickTone([0x8a8e98, 0x80848e, 0x949aa4], h);
    if (Math.abs(z - KONETA_STRIP.z) < 2.6 && x > -13 && x < 22) return pickTone([0xc8dc8c, 0xbcd27e, 0xd4e49a], h);
    if (Math.hypot(x, z) < 2.3 + .4 * h || lane(x, z) || (Math.abs(x + .2) < 1 && z < 0 && z > -9.6)) return pickTone([0xe6d09a, 0xdcc48c, 0xeedcae], h);
    if (z < -28 || z > 15 || x > 21) return pickTone([[0x7a9a3e, 0x6e8e36, 0x86a648], [0xe8c860, 0xdcb84e, 0xf0d678], [0xa8cc62, 0x9cc056, 0xb6d872]][Math.floor(chance(Math.floor(x / 14) * 7 + Math.floor(z / 12) * 13) * 3)], h);
    return pickTone([0x86c05a, 0x92ca62, 0x7ab450, 0xa0d470], waves(x * .5, z * .5) * .6 + h * .4);
  } }));
  // The sidewalk, the kerb and the dashes on the street.
  all.box(0xe0d8c8, -15.75, .07, 6.4, 2.5, .14, 22.4); all.box(0xf4ecdc, TOWN.sidewalk, .08, 6.4, .16, .17, 22.4); for (let i = 0; i < 10; i++) all.box(WHITE, -12.85, .02, -6 + i * 4, .16, .03, 1.7);
  // White boards along the strip.
  for (let i = -3; i <= 5; i++) for (const s of [-1, 1]) all.box(0xffffff, i * 3.6, .06, KONETA_STRIP.z + s * 2.8, .8, .1, .26);

  // Four shops. In a shop's own space the street is along +z; the signs are pictures, no words.
  const shop = (z, wall, trim, awning, tall, sign) => {
    const s = own(addGroup(THREE, world, 'Shop', TOWN.front - 2, 0, z, Math.PI / 2)); s.box(wall, 0, tall / 2, 0, 4.3, tall, 4); s.box(trim, 0, tall + .1, .1, 4.5, .3, 4.1); s.box(trim, 0, 3.15, 2.03, 4.3, .22, .12);
    s.box(DARK, 0, .3, 2.03, 4, .6, .1); s.box(0xbfe8f8, -.75, 1.45, 2.04, 2.3, 1.7, .08); s.box(WHITE, -.75, 1.45, 2.07, .08, 1.7, .08); s.box(trim, 1.25, 1.2, 2.05, 1, 2.4, .1); s.box(0xbfe8f8, 1.25, 1.5, 2.1, .66, 1.3, .06); s.ball(0xffd23a, .92, 1.1, 2.14, .06);
    for (const x of [-1.2, 0, 1.2]) { s.box(WHITE, x, 4.3, 2.02, .8, 1.1, .08); s.box(0x8ac4e4, x, 4.3, 2.06, .6, .9, .06); s.box(WHITE, x, 4.3, 2.1, .6, .06, .05); s.box(trim, x, 3.7, 2.12, .9, .1, .2); }
    for (let i = 0; i < 8; i++) s.box(i % 2 ? WHITE : awning, -1.93 + i * .55, 2.72, 2.55, .55, .07, 1.2).rotation.x = .42;
    sign(own(addGroup(THREE, world, 'Shop sign', TOWN.front + .12, tall - .35, z, Math.PI / 2)));
  };
  const board = o => { o.box(0xfff4dc, 0, 0, 0, 1.9, .9, .1); };
  shop(-.6, 0xe8a878, 0x7a4e30, 0xe8a030, 5.6, o => { board(o); o.pipe(0x2f6ac4, 0, 0, .06, .36, .36, .08, 18).rotation.x = Math.PI / 2; o.pipe(WHITE, 0, 0, .09, .3, .3, .08, 18).rotation.x = Math.PI / 2; o.box(DARK, 0, .1, .15, .04, .22, .02); o.box(DARK, .08, 0, .15, .18, .04, .02); }); // clocks
  shop(TOWN.shop, 0xf4ead2, 0x2f7a5a, 0x3fa070, 6, o => { board(o); o.pipe(0x2f7a5a, 0, -.12, .1, .28, .18, .34, 12); o.pipe(0x2f7a5a, 0, -.32, .1, .2, .24, .08, 12); o.pipe(0xffc42e, .16, .16, .1, .045, .06, .5, 8).rotation.z = -.5; }); // the drugstore: mortar and pestle
  shop(8.6, 0xc8604a, WHITE, 0xf0b040, 5.4, o => { board(o); o.ball(0xe0a050, 0, 0, .06, .55, .24, .12); for (const x of [-.24, 0, .24]) o.box(0xb8762e, x, .06, .17, .05, .26, .03).rotation.z = -.4; }); // the baker
  shop(13.2, 0x9ab8d0, 0x4a5a80, 0xd8452e, 5.8, o => { board(o); for (const s of [-1, 1]) { o.box(0x8a96a2, 0, 0, .08, 1.1, .08, .04).rotation.z = s * .4; o.pipe(0xd8452e, -.55, -s * .24, .08, .13, .13, .05, 12).rotation.x = Math.PI / 2; } }); // the barber
  for (let i = 0; i < 7; i++) all.pipe(i % 2 ? WHITE : i % 4 ? 0xd8452e : 0x2f6ac4, -16.75, 1 + i * .2, 11.2, .12, .12, .2, 10);
  // Bottles in the drugstore's window, loaves next door; lamps, tubs of flowers and a red hydrant.
  for (let i = 0; i < 5; i++) { all.pipe([0xe8503a, 0x3fa070, 0x3f9ad8, 0xffc42e, 0x9a6ad8][i], -16.72, .92, 4.1 + i * .32, .08, .1, .36, 9); all.ball(0xe0a050, -16.72, .8, 8.5 + i * .34, .1, .09, .15); }
  for (const z of [-2.6, 10.9, 16.6]) { all.pipe(0x3a5a4e, -14.8, 1.7, z, .06, .09, 3.4, 8); all.ball(0xfff4c8, -14.8, 3.6, z, .24); all.pipe(0x3a5a4e, -14.8, 3.86, z, .05, .2, .12, 8); }
  for (const z of [1.9, 6.4, 11.6]) { all.pipe(0x9a6a38, -16.4, .4, z, .32, .25, .5, 10); for (let i = 0; i < 6; i++) all.ball([0xe8503a, 0xffd23a, 0xf08ab0][i % 3], -16.4 + .2 * Math.sin(i), .74 + .05 * (i % 2), z + .2 * Math.cos(i), .11); }
  all.pipe(0xd8452e, -14.8, .42, -1.2, .14, .17, .6, 10); all.ball(0xd8452e, -14.8, .74, -1.2, .16, .13, .16); all.ball(0xffd23a, -14.62, .5, -1.2, .08);

  // The wooden hangar with a round roof, open to the field, and the little office beside it.
  const hangar = own(addGroup(THREE, world, 'Wooden hangar', TOWN.hangar[0], 0, TOWN.hangar[1], -Math.PI / 2)); for (let i = 0; i < 12; i++) hangar.box(i % 2 ? 0xb07a4a : 0xa26e40, -3.85 + i * .7, 1.8, -1, .7, 3.6, 5.4); hangar.pipe(0x7a9a8e, 0, 3.5, -1, 4.25, 4.25, 5.8, 20).rotation.x = Math.PI / 2; hangar.box(0x46403c, 0, 1.6, 1.72, 5.8, 3.2, .08); for (const s of [-1, 1]) { hangar.box(0xc48e58, s * 3.4, 1.6, 1.86, 1.3, 3.2, .1); hangar.box(WHITE, s * 3.4, 1.6, 1.93, 1.5, .14, .05).rotation.z = s * 1.1; } hangar.box(0xffc42e, 0, 3.32, 1.78, 6.4, .2, .12); hangar.ball(0xffc42e, 0, 5.2, 1.86, .16, .16, .2); for (const s of [-1, 1]) hangar.ball(0xffc42e, s * .75, 5.25, 1.86, .7, .16, .06); // a pair of wings
  const office = own(addGroup(THREE, world, 'Flying school', TOWN.office[0], 0, TOWN.office[1], -2.3)); office.box(WHITE, 0, 1.2, 0, 3.4, 2.4, 2.6); for (const s of [-1, 1]) office.box(0xd8573c, 0, 2.75, s * .72, 3.9, .14, 1.75).rotation.x = s * .5; office.box(0x2f6ac4, -.8, .95, 1.33, .85, 1.9, .08); office.box(0x8ac4e4, .7, 1.4, 1.33, 1.1, .8, .07); office.box(0xb8705a, 1, 3.3, -.4, .4, .9, .4);
  // The water tower behind the town, white with a red stripe.
  const tower = own(addGroup(THREE, world, 'Water tower', TOWN.tower[0], 0, TOWN.tower[1])); for (const x of [-1, 1]) for (const z of [-1, 1]) tower.pipe(0x8a96a2, x * 1.2, 3.4, z * 1.2, .1, .13, 6.8, 6); for (const y of [2.2, 4.6]) for (const s of [-1, 1]) { tower.box(0x8a96a2, 0, y, s * 1.2, 2.4, .08, .08); tower.box(0x8a96a2, s * 1.2, y, 0, .08, .08, 2.4); } tower.ball(WHITE, 0, 7.9, 0, 2.2, 1.7, 2.2); tower.pipe(0xd8452e, 0, 7.9, 0, 2.22, 2.22, .3, 18);

  // Corn: high round the field, low enough to fly over behind the strip. Ears of gold in between.
  const stalks = [], add = (x, z, high) => { if (free(x, z, .4) && Math.hypot(x - TOWN.office[0], z - TOWN.office[1]) > 3.4 && Math.hypot(x - TOWN.hangar[0], z - TOWN.hangar[1]) > 6 && Math.hypot(x - TOWN.tower[0], z - TOWN.tower[1]) > 2.6) stalks.push([x + .2 * chance(stalks.length), z + .2 * chance(stalks.length + 5), high]); };
  for (let row = 0; row < 7; row++) for (let i = 0; i < 40; i++) add(-10 + i * .82, 15.4 + row * 1.15, 1);
  for (let row = 0; row < 6; row++) for (let i = 0; i < 36; i++) add(-16 + i * .95, -29 - row * 1.4, .7);
  for (let row = 0; row < 5; row++) for (let i = 0; i < 18; i++) add(22.6 + row * 1.2, -12 + i * 1.1, 1);
  const corn = createInstances(THREE, scene, 'Corn', new THREE.ConeGeometry(.3, 2, 5), matte(0x5c9c42), stalks.length), leaves = createInstances(THREE, scene, 'Corn leaves', new THREE.OctahedronGeometry(1, 0), matte(0x7ab850), stalks.length), ears = createInstances(THREE, scene, 'Corn ears', new THREE.OctahedronGeometry(1, 0), matte(0xffcc3a), stalks.length);
  stalks.forEach(([x, z, high], i) => { const h = high * (.9 + .25 * chance(i)), a = chance(i + 8) * TAU; corn.put(i, [x, h, z], [1, h, 1], [0, a, 0]); leaves.put(i, [x, h * 1.05, z], [.5, .05, .1], [0, a, .5]); ears.put(i, [x + .18 * Math.sin(a), h * 1.2, z + .18 * Math.cos(a)], [.08, .2, .08], [.3, a, 0]); });
  // Sunflowers beside the lane and at the fence.
  for (const [x, z] of [[-10.4, -3.4], [-10.6, -8.6], [-10.9, -4.6], [-10.8, -7.4], [11.6, -8.2], [12.5, -7.6], [13.2, -8.6], [-5.6, 13], [-4.6, 13.4], [-6.6, 13.5]]) { const h = 1.5 + .5 * chance(x * 3 + z); all.pipe(0x5c9c42, x, h / 2, z, .04, .05, h, 5); all.ball(0x7ab850, x + .16, h * .5, z, .2, .04, .1); all.pipe(0xffc42e, x, h, z + .06, .34, .34, .06, 12).rotation.x = Math.PI / 2 - .2; all.ball(0x6a4428, x, h, z + .1, .17, .17, .06); }
  // A white fence round the field.
  const rail = (x0, z0, x1, z1) => { const long = Math.hypot(x1 - x0, z1 - z0), posts = Math.round(long / 1.5), yaw = Math.atan2(-(z1 - z0), x1 - x0); for (let i = 0; i <= posts; i++) all.box(0xffffff, x0 + (x1 - x0) * i / posts, .45, z0 + (z1 - z0) * i / posts, .13, .9, .13); for (const y of [.4, .74]) all.box(0xffffff, (x0 + x1) / 2, y, (z0 + z1) / 2, long, .1, .06).rotation.y = yaw; };
  rail(-10, 13.9, -1, 14.3); rail(5.4, 14.3, 11.6, 13.9);
  // Woods and hills far out.
  const trunks = createInstances(THREE, scene, 'Tree trunks', new THREE.CylinderGeometry(.22, .32, 2, 6), matte(0x7a5236), 80), crowns = createInstances(THREE, scene, 'Tree crowns', new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }), 240), greens = [0x4f8a3e, 0x5f9a44, 0x74ac50, 0x468238];
  for (let i = 0; i < 80; i++) { const a = i / 80 * TAU, r = 42 + 14 * chance(i + 2), x = Math.sin(a) * r, z = Math.cos(a) * r, s = 2 + 1.2 * chance(i + 5); trunks.put(i, [x, 1, z]); [[0, 0, 1], [.7, -.4, .72], [-.65, -.35, .74]].forEach(([dx, dy, k], j) => { crowns.put(i * 3 + j, [x + dx * s, 1.6 + s + dy * s, z + dx * .3 * s], s * k); crowns.color(i * 3 + j, greens[(i + j) % 4]); }); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + .2; all.ball(i % 2 ? 0x8cbc62 : 0x78ac56, Math.sin(a) * 84, -3, Math.cos(a) * 84, 27, 8 + 4 * chance(i), 14); }
  // Flowers and tufts of grass on the field.
  const petals = [0xffffff, 0xffd23a, 0xf08ab0, 0x9a8af0, 0xe8503a], blooms = createInstances(THREE, scene, 'Meadow flowers', new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }), 220), tufts = createInstances(THREE, scene, 'Grass tufts', new THREE.ConeGeometry(1, 1, 3), matte(0x5f9a44), 260);
  for (let i = 0; i < 260; i++) { const a = chance(i + 20) * TAU, r = 2.9 + 10.5 * Math.sqrt(chance(i + 40)), x = Math.sin(a) * r, z = Math.cos(a) * r, ok = free(x, z) && Math.abs(z - KONETA_STRIP.z) > 3.2 && !lane(x, z) && !(Math.abs(x + .2) < 1.3 && z < 0) && x > TOWN.street + .4; if (i < 220) { blooms.put(i, [x, ok ? .2 : -3, z], [.09, .06, .09]); blooms.color(i, petals[i % 5]); } tufts.put(i, [x + .24, ok ? .14 : -3, z + .12], [.05, .3, .05], [.2 * (chance(i) - .5), a, .3 * (chance(i + 3) - .5)]); }
}
