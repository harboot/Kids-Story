import { addGroup } from '../../core/geometry.js';
import { createPatternGround, distanceToPath, hash2, pickTone, waves } from '../../core/terrain.js';
import { TAU, createInstances, createPropSet, lambert } from './props.js';
import { createSky } from './sky.js';
import { createVillagers } from './villagers.js';

// A village green in the highlands of Gayo, Aceh, on a misty morning: a wooden dance floor, a
// great carved house (umah) on its many posts, coffee gardens, pines, ponies, and far below the
// lake between the mountains.
// More great houses of the village, round the green: [x, z, turned toward it].
const HOUSES = Object.freeze([[-18.5, -12.5, .95], [17.5, -13.5, -.9], [-20.5, 9, 2.2], [20, 8, -2], [13, -21, -.5]]);
// Where the villagers stand to watch: behind the dance floor and along both sides of the green.
const CROWD = Object.freeze([
  ...Array.from({ length: 12 }, (_, i) => [-2.6 + i * .86 + (i % 2) * .15, -7.2 - (i % 3) * .55]),
  ...Array.from({ length: 10 }, (_, i) => [-4.4 + i * 1.25, -9.8 - (i % 2) * .7]),
  [7.4, -4.6], [8.5, -3.5], [8, -1.4], [9.4, -.6], [7.6, -6.4], [9.8, -4.8],
  [-8.6, -3.4], [-9.6, -4.6], [-8.2, -6.8], [-9.8, -7.6], [-8.4, .2], [-9.6, 1],
]);
export const HIGHLAND = Object.freeze({
  floor: Object.freeze({ x: 0, z: -2.9, width: 8.2, depth: 2.3, height: .62 }), house: Object.freeze({ x: .5, z: -16.2 }),
  coffee: Object.freeze([12.6, 1.6]), table: Object.freeze([5.4, .6]), pony: Object.freeze([-12.6, 3.4]), rooster: Object.freeze([5.7, 4.2]), pine: Object.freeze([-12.4, -6.4]), drums: Object.freeze([-6.4, 1.3]), bench: Object.freeze([-11.4, -1.6]),
});
/** Flat on the green, down to the lake on one side (-x, +z is behind), up to the hills on the others. */
export function highlandHeight(x, z) {
  const r = Math.hypot(x, z), out = Math.max(0, r - 21), side = Math.max(0, Math.min(1, (-x / Math.max(1, r) - .1) * 1.8)); // the lake lies to the left
  return out * (.16 * (1 - side) - .12 * side) * Math.min(1, out / 6);
}
export function highlandGround(x, z) {
  const { floor: f, house: h, coffee, table, pony, pine, drums, bench } = HIGHLAND, near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (Math.abs(x - f.x) < f.width / 2 + .4 && Math.abs(z - f.z) < f.depth / 2 + .4) return 2.4;
  if (Math.abs(x - h.x) < 7.6 && Math.abs(z - h.z) < 5) return 8;
  if (near(coffee, 2.2) || near(pony, 1.5)) return 2.2;
  if (near(table, 1) || near(drums, .9)) return 1.4;
  if (near(bench, 1.3)) return 2;
  if (HOUSES.some(([px, pz]) => near([px, pz], 4.5))) return 7;
  return near(pine, 1.8) ? 9 : highlandHeight(x, z);
}
const PATH = [[-18, 5], [-9, 2.6], [-3, 1.6], [0, 1.4], [4, 2], [9, -1], [11, -9]], LAKE = Object.freeze({ x: -52, z: -10, rx: 21, rz: 30 });

export function createHighland(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props;
  const drum = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n);
  const wood = matte(0x7a4c2e), oak = matte(0xa8703e), dark = matte(0x3a2a26), black = matte(0x2a262e), red = matte(0xd8302e), gold = matte(0xf2c03a), leaf = matte(0x3f9a50), cream = matte(0xfff2dc), stone = matte(0x8e948e);
  const sky = createSky(THREE, scene, kit, { low: 0xffe2c8, high: 0x6ab0dc, sun: [70, 26, -60], glow: 0xfff0b8, rise: .42, cloud: 0xfff8f4, shade: 0xa8a0a4 });
  const lake = (x, z) => Math.hypot((x - LAKE.x) / LAKE.rx, (z - LAKE.z) / LAKE.rz);
  scene.add(createPatternGround(THREE, { size: 170, segments: 124, jitter: .28, name: 'Highland', height: (x, z) => (lake(x, z) < 1 ? -4.2 : highlandHeight(x, z)),
    tint(x, z, h) {
      const r = Math.hypot(x, z), water = lake(x, z);
      if (water < .98) return pickTone([0x6ab8d0, 0x7ac4d8, 0x5eaec8], h);
      if (water < 1.1) return pickTone([0xc8c890, 0xb4bc7c], h);
      if (distanceToPath(PATH, x, z) < .8) return pickTone([0xb89470, 0xa88462, 0xc4a27c], h);
      if (r > 22 && x > -8) { const row = Math.abs(Math.floor(r / 1.5)) % 2; return pickTone(row ? [0x3f8a48, 0x4a9650] : [0x7a9a50, 0x6e8e48], h); } // coffee gardens round the hills
      if (r < 5) return pickTone([0x9ab868, 0xa8b070, 0x8cb45c], waves(x, z, 1.7) * .6 + h * .4);
      return pickTone([0x5eae52, 0x6cba5a, 0x54a24c, 0x7ac664], waves(x, z, 1.5) * .6 + h * .4);
    } }));
  // Mountains in layers, blue with distance, and banks of mist lying between them.
  for (let i = 0; i < 20; i++) { const a = i / 20 * TAU + .1, far = i % 2, r = far ? 88 : 68, h = (far ? 26 : 13) * (.7 + .6 * hash2(i, 41)), left = Math.sin(a) < -.5; mesh(new THREE.ConeGeometry(far ? 22 : 17, h, 7), matte((far ? [0x8ab0cc, 0x9abcd4] : [0x5e9a84, 0x6aa68c])[(i >> 1) % 2]), Math.sin(a) * (left ? r + 10 : r), h / 2 - 3, Math.cos(a) * (left ? r + 10 : r)).rotation.y = i; }
  const mist = createInstances(THREE, scene, 'Mist', new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0xb8b4b4, flatShading: true }), 40);
  const drift = time => { for (let i = 0; i < 40; i++) { const bank = i >> 2, a = bank / 10 * TAU + .3 * hash2(bank, 5) + .05 * Math.sin(time * .05 + bank), r = 50 + 7 * hash2(bank, 6), along = ((i % 4) - 1.5) * 4.4; mist.put(i, [Math.sin(a) * r + Math.cos(a) * along, 2.4 + 1.6 * hash2(bank, 7) + .3 * Math.sin(time * .3 + i), Math.cos(a) * r - Math.sin(a) * along], [4.4, .8 + .5 * hash2(i, 8), 2.4]); } };

  // Pines, coffee bushes with red cherries, grass and flowers.
  const PINES = 60, trunks = createInstances(THREE, scene, 'Pine trunks', drum(.13, .24, 4, 6).translate(0, 2, 0), lambert(THREE, 0x7a5a44), PINES), needles = createInstances(THREE, scene, 'Pine needles', new THREE.ConeGeometry(1, 1.9, 7), lambert(THREE, 0x2f7a54), PINES * 3);
  for (let i = 0; i < PINES; i++) { let a = hash2(i, 51) * TAU, r = 23 + 26 * hash2(i, 52), x = Math.sin(a) * r, z = Math.cos(a) * r; if (lake(x, z) < 1.25) { x += 34; z += 22; const near = Math.hypot(x, z); if (near < 24) { const out = (24 + 8 * hash2(i, 54)) / Math.max(.1, near); x *= out; z *= out; } } const y = highlandHeight(x, z), k = .9 + .8 * hash2(i, 53); trunks.put(i, [x, y, z], k); for (let j = 0; j < 3; j++) needles.put(i * 3 + j, [x, y + (2.7 + j * 1.15) * k, z], [(1.35 - j * .33) * k, k, (1.35 - j * .33) * k], [0, i + j, 0]); }
  const bushes = createInstances(THREE, scene, 'Coffee bushes', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0x2f8a48), 90), cherries = createInstances(THREE, scene, 'Coffee cherries', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xd8302e), 270);
  for (let i = 0; i < 90; i++) { const row = Math.floor(i / 15), a = .35 + (i % 15) * .19 + .03 * hash2(i, 61), r = 18 + row * 2.6, x = Math.sin(a) * r, z = Math.cos(a) * r, y = highlandHeight(x, z) - (HOUSES.some(([px, pz]) => Math.hypot(x - px, z - pz) < 5) ? 6 : 0); bushes.put(i, [x, y + .6, z], [.85, .8, .85], [0, i, 0]); for (let j = 0; j < 3; j++) { const b = i + j * 2.1; cherries.put(i * 3 + j, [x + Math.sin(b) * .8, y + .5 + .25 * j, z + Math.cos(b) * .8], .1); } }
  const spots = []; for (let i = 0; spots.length < 270; i++) { const a = hash2(i, 21) * TAU, r = 5.4 + 14 * Math.sqrt(hash2(i, 22)), x = Math.sin(a) * r, z = Math.cos(a) * r; if (distanceToPath(PATH, x, z) > 1 && highlandGround(x, z) < .3 && z > -11.4) spots.push([x, z]); }
  const grass = createInstances(THREE, scene, 'Grass', new THREE.ConeGeometry(.08, .5, 4).translate(0, .25, 0), lambert(THREE, 0x44984a), 170), violet = createInstances(THREE, scene, 'Violet flowers', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xa07ae0), 50), white = createInstances(THREE, scene, 'White flowers', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xfff4e4), 50), hearts = createInstances(THREE, scene, 'Flower hearts', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xf6c83a), 100);
  const nod = time => spots.forEach(([x, z], i) => { const lean = .14 * Math.sin(time * 1.7 + x * .5 + z * .3); if (i < 170) { grass.put(i, [x, 0, z], .7 + .7 * hash2(i, 31), [lean, hash2(i, 32) * 6, 0]); return; } const j = i - 170, y = .26 + .16 * hash2(i, 33); (j < 50 ? violet : white).put(j % 50, [x + lean * .3, y, z], [.13, .06, .13]); hearts.put(j, [x + lean * .3, y + .05, z], .05); });
  // Swallows over the green, and two fishing boats on the lake.
  const wings = createInstances(THREE, scene, 'Swallows', new THREE.CircleGeometry(.3, 3).scale(1, .5, 1).rotateX(-Math.PI / 2).translate(.22, 0, 0), new THREE.MeshLambertMaterial({ color: 0x3a4a6a, side: THREE.DoubleSide, flatShading: true }), 14);
  const fly = time => { for (let i = 0; i < 7; i++) { const a = time * (.3 + .05 * hash2(i, 71)) + i * .9, r = 11 + 4 * hash2(i, 72), x = Math.sin(a) * r, z = Math.cos(a) * r - 3, y = 8.5 + 1.5 * hash2(i, 73) + .5 * Math.sin(time * .8 + i), beat = .5 * Math.sin(time * 7 + i); wings.put(i * 2, [x, y, z], 1, [0, a + Math.PI / 2, beat]); wings.put(i * 2 + 1, [x, y, z], [-1, 1, 1], [0, a + Math.PI / 2, -beat]); } };
  const boats = [[-44, -4], [-50, 6]].map(([x, z], i) => { const boat = addGroup(THREE, scene, 'Lake boat', x, -4, z, i + .5); mesh(round, wood, 0, .1, 0, .7, .35, 2.4, boat); mesh(box, cream, 0, 1.5, 0, .06, 2.6, 1.7, boat); return boat; });
  for (const [x, z, yaw] of [[25, -16, -1], [-23, -21, .7], [22, 18, -2.3]]) { const home = addGroup(THREE, scene, 'Village house', x, highlandHeight(x, z), z, yaw); for (const a of [-1.7, 0, 1.7]) for (const b of [-1.1, 1.1]) mesh(drum(.12, .12, 1.2, 6), dark, a, .5, b, 1, 1, 1, home); mesh(box, oak, 0, 2, 0, 4.6, 1.9, 3.2, home); mesh(box, dark, 0, 1.9, 1.62, .8, 1.4, .05, home); gable(home, 2.95, 5.4, 4, 1.8); }

  /** A steep gabled roof, its ridge along x; the triangles at its ends are carved. */
  function gable(parent, y, w, d, rise, tint = 0x5a4a48) {
    const slope = Math.atan2(rise, d / 2), length = Math.hypot(rise, d / 2) + .35; for (const s of [-1, 1]) mesh(box, matte(tint), 0, y + rise / 2 - .06, s * (d / 4 + .06), w, .16, length, parent).rotation.x = s * slope;
    mesh(box, dark, 0, y + rise + .04, 0, w + .2, .16, .22, parent); const end = new THREE.Shape(); end.moveTo(-d / 2, 0); end.lineTo(d / 2, 0); end.lineTo(0, rise); end.closePath(); mesh(new THREE.ExtrudeGeometry(end, { depth: .1, bevelEnabled: false }).rotateY(Math.PI / 2), oak, w / 2 - .4, y, 0, 1, 1, 1, parent); mesh(new THREE.ExtrudeGeometry(end, { depth: .1, bevelEnabled: false }).rotateY(Math.PI / 2), oak, -w / 2 + .3, y, 0, 1, 1, 1, parent);
  }
  /** A row of the diamonds and curls of Gayo carving, `w` wide. */
  function carving(parent, x, y, z, w, n, size = .2) { mesh(box, black, x, y, z, w, size * 1.9, .05, parent); for (let i = 0; i < n; i++) { const px = x - w / 2 + (i + .5) * w / n; mesh(box, [red, gold, leaf, cream][i % 4], px, y, z + .04, size, size, .04, parent).rotation.z = Math.PI / 4; mesh(box, black, px, y, z + .065, size * .42, size * .42, .03, parent).rotation.z = Math.PI / 4; } for (const s of [-1, 1]) mesh(box, gold, x, y + s * size * .92, z + .03, w, .035, .04, parent); }

  // The great house on its posts, with an outside stair, and carving along the walls.
  const { x: hx, z: hz } = HIGHLAND.house;
  prop('umah', 'Great house', [hx, hz], 0, { y: 4, radius: 4 }, 'door', object => {
    for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { mesh(drum(.17, .19, 2, 8), wood, -5.6 + i * 1.4, 1, -2.7 + j * 1.8, 1, 1, 1, object); mesh(box, stone, -5.6 + i * 1.4, .08, -2.7 + j * 1.8, .5, .18, .5, object); } // thirty-six posts
    mesh(box, oak, 0, 2.1, 0, 12.4, .24, 6.6, object); mesh(box, oak, 0, 3.5, 0, 11.6, 2.6, 5.7, object); for (let i = 0; i < 20; i++) mesh(box, wood, -5.6 + i * .59, 3.5, 2.87, .05, 2.5, .04, object); gable(object, 4.75, 13, 7.2, 2.9);
    carving(object, 0, 2.5, 2.92, 11.5, 26); carving(object, 0, 4.55, 2.92, 11.5, 26); for (const s of [-1, 1]) for (const [y, w] of [[5.2, 4], [5.9, 2.7], [6.6, 1.3]]) { const panel = addGroup(THREE, object, 'Gable carving', s * 6.12, y, 0, s * Math.PI / 2); carving(panel, 0, 0, .06, w, Math.round(w * 2)); }
    mesh(box, dark, -3.4, 3.35, 2.9, 1.05, 1.7, .06, object); const door = addGroup(THREE, object, 'Umah door', -3.9, 2.55, 2.96); mesh(box, matte(0x8a5a34), .5, .8, 0, .98, 1.6, .07, door); mesh(round, gold, .86, .8, .07, .05, .05, .05, door);
    for (let i = 0; i < 5; i++) mesh(box, oak, -3.4, 2 - i * .42, 3.5 + i * .34, 1.5, .1, .4, object); for (const s of [-1, 1]) mesh(box, wood, -3.4 + s * .78, 1.1, 4.2, .1, .16, 2.7, object).rotation.x = .89;
    const shutters = [-.6, 1.8, 4.2].flatMap(x => { mesh(box, dark, x, 3.5, 2.9, 1.2, 1.1, .05, object); return [-1, 1].map(s => { const one = addGroup(THREE, object, 'Umah shutter', x + s * .6, 3.5, 2.96); mesh(box, red, -s * .3, 0, 0, .58, 1.1, .06, one); mesh(box, gold, -s * .3, 0, .035, .26, .26, .03, one).rotation.z = Math.PI / 4; return { one, s }; }); });
    return (amount, time) => { door.rotation.y = -1.6 * amount; for (const { one, s } of shutters) one.rotation.y = s * (.7 + .04 * Math.sin(time * .8) + 1.1 * amount); };
  });

  // The dance floor: planks with a red mat, and tall banners behind it.
  const f = HIGHLAND.floor, floor = addGroup(THREE, scene, 'Dance floor', f.x, 0, f.z);
  mesh(box, oak, 0, f.height - .09, 0, f.width, .14, f.depth, floor); for (let i = 0; i < 9; i++) for (const z of [-.95, .95]) mesh(drum(.09, .1, f.height - .14, 7), wood, -3.9 + i * .975, (f.height - .14) / 2, z, 1, 1, 1, floor); carving(floor, 0, .28, f.depth / 2 + .01, f.width - .2, 24, .17); mesh(box, red, 0, f.height - .012, 0, f.width - .3, .022, f.depth - .3, floor); for (const s of [-1, 1]) mesh(box, gold, 0, f.height - .004, s * (f.depth / 2 - .25), f.width - .4, .02, .07, floor); mesh(box, oak, 0, .16, f.depth / 2 + .32, 1.8, .3, .44, floor);
  const banners = [-3.7, -1.85, 1.85, 3.7].map((x, i) => { mesh(drum(.045, .06, 3.9, 6), gold, x, 1.95, -f.depth / 2 - .15, 1, 1, 1, floor); const flag = addGroup(THREE, floor, 'Banner', x, 3.8, -f.depth / 2 - .15); mesh(box, [red, leaf, gold, black][i], .3, -.75, 0, .58, 1.5, .03, flag); for (let j = 0; j < 3; j++) mesh(box, [gold, cream, red, gold][i], .3, -.35 - j * .42, .02, .2, .2, .02, flag).rotation.z = Math.PI / 4; return flag; });
  const wave = time => banners.forEach((flag, i) => { flag.rotation.y = .28 * Math.sin(time * 1.3 + i); flag.rotation.z = .05 * Math.sin(time * 1.7 + i * 2); });

  // Coffee: a bush that can be tapped, and a table with a pot of it.
  prop('coffee', 'Coffee bush', HIGHLAND.coffee, 0, { y: 1.1, radius: 1.4 }, 'berries', object => {
    const crown = addGroup(THREE, object, 'Coffee crown', 0, .2, 0); mesh(drum(.08, .12, .9, 6), wood, 0, .4, 0, 1, 1, 1, object); for (const [x, y, z, r] of [[0, 1, 0, .85], [-.55, .8, .3, .6], [.55, .75, .25, .62], [.1, .7, -.5, .6]]) mesh(round, matte(0x2f8a48), x, y, z, r, r * .85, r, crown);
    const berries = Array.from({ length: 14 }, (_, i) => { const a = i * 2.4, y = .5 + .09 * i, r = 1.02 - .35 * Math.abs(y - .8), one = addGroup(THREE, crown, 'Coffee cherry', Math.sin(a) * r, y, Math.cos(a) * r); mesh(round, i % 5 ? red : leaf, 0, 0, 0, .1, .11, .1, one); return { one, y, i }; });
    mesh(drum(.42, .32, .5, 12), oak, 1.5, .25, .5, 1, 1, 1, object); for (let i = 0; i < 9; i++) mesh(round, red, 1.5 + .24 * Math.sin(i * 2.3), .5, .5 + .24 * Math.cos(i * 2.3), .1, .09, .1, object);
    return (amount, time, phase) => { crown.rotation.z = .02 * Math.sin(time * 1.2) + .05 * amount * Math.sin(phase); for (const { one, y, i } of berries) one.position.y = y + .16 * amount * Math.abs(Math.sin(phase * .8 + i)); };
  });
  prop('coffee-pot', 'Coffee table', HIGHLAND.table, -.7, { y: .8, radius: .9 }, 'pour', object => {
    mesh(box, oak, 0, .62, 0, 1.5, .09, .9, object); for (const x of [-.65, .65]) for (const z of [-.35, .35]) mesh(box, wood, x, .3, z, .09, .6, .09, object); mesh(box, red, 0, .67, 0, .5, .015, .94, object);
    const pot = addGroup(THREE, object, 'Coffee pot', -.2, .68, 0), silver = matte(0xb8c4cc); mesh(drum(.12, .2, .4, 10), silver, 0, .2, 0, 1, 1, 1, pot); mesh(round, silver, 0, .42, 0, .12, .05, .12, pot); mesh(round, dark, 0, .48, 0, .035, .035, .035, pot); mesh(drum(.025, .045, .3, 6), silver, .24, .25, 0, 1, 1, 1, pot).rotation.z = -.8; mesh(new THREE.TorusGeometry(.12, .025, 5, 12, Math.PI), dark, -.17, .22, 0, 1, 1, 1, pot).rotation.z = Math.PI / 2;
    for (const [x, z] of [[.3, .2], [.5, -.15], [.12, -.3]]) { mesh(drum(.085, .065, .12, 10), cream, x, .74, z, 1, 1, 1, object); mesh(drum(.07, .07, .01, 10), dark, x, .8, z, 1, 1, 1, object); }
    const steam = Array.from({ length: 5 }, () => { const puff = addGroup(THREE, object, 'Steam'); mesh(round, cream, 0, 0, 0, 1, 1, 1, puff); return puff; });
    return (amount, time, phase) => { pot.rotation.z = -.55 * amount; pot.position.y = .68 + .25 * amount; steam.forEach((puff, i) => { const u = (time * .35 + i / 5) % 1; puff.position.set(.3 + .08 * Math.sin(time + i), .85 + u * .9, .1); puff.scale.setScalar(Math.max(.005, Math.sin(Math.PI * u) * (.05 + .05 * amount))); }); };
  });
  // The canang, small gongs in a row (they rest while the Saman is danced).
  prop('canang', 'Canang gongs', HIGHLAND.drums, .75, { y: .7, radius: .95 }, 'canang', object => {
    mesh(box, wood, 0, .42, 0, 1.7, .12, .55, object); for (const x of [-.75, .75]) mesh(box, dark, x, .2, 0, .12, .4, .6, object); const pots = [-.55, 0, .55].map((x, i) => { const one = addGroup(THREE, object, 'Canang', x, .56, 0); mesh(drum(.2 - i * .02, .23 - i * .02, .18, 14), matte(0xd8a030), 0, 0, 0, 1, 1, 1, one); mesh(round, matte(0xf2c860), 0, .1, 0, .07, .06, .07, one); return one; });
    return (amount, time, phase) => pots.forEach((one, i) => { one.position.y = .56 + .1 * amount * Math.max(0, Math.sin(phase * .9 - i * 1.4)); one.rotation.z = .08 * amount * Math.sin(phase + i); });
  });
  // A pine that drops its cones, a pony of the Gayo races and a rooster.
  prop('pine', 'Tall pine', HIGHLAND.pine, 0, { y: 4.4, radius: 2.2 }, 'leaves', object => {
    mesh(drum(.2, .36, 5, 8), wood, 0, 2.5, 0, 1, 1, 1, object); const crown = addGroup(THREE, object, 'Pine crown', 0, 2.6, 0); for (let j = 0; j < 5; j++) mesh(new THREE.ConeGeometry(2 - j * .33, 1.9, 8), matte(j % 2 ? 0x3a8a5e : 0x2f7a54), 0, .5 + j * 1.05, 0, 1, 1, 1, crown).rotation.y = j;
    const cones = Array.from({ length: 6 }, (_, i) => { const one = addGroup(THREE, object, 'Pine cone'); mesh(round, matte(0x9a6238), 0, 0, 0, .13, .18, .13, one); return { one, a: i * 1.1 }; });
    return (amount, time, phase) => { crown.rotation.z = .012 * Math.sin(time) + .035 * amount * Math.sin(phase * .9); cones.forEach(({ one, a }, i) => { const y = 2.9 - 2.7 * Math.min(1, amount * (1 + .1 * i)); one.position.set(Math.sin(a) * 1.7, y, Math.cos(a) * 1.7); }); };
  });
  prop('pony', 'Pony', HIGHLAND.pony, 1.2, { y: 1.2, radius: 1.4 }, 'neigh', object => {
    const body = addGroup(THREE, object, 'Pony body', 0, 1.12, 0), coat = matte(0xb8713e), mane = matte(0x4a2e22), pale = matte(0xf4e0c4); mesh(round, coat, 0, 0, 0, .4, .42, .85, body); mesh(box, red, 0, .39, -.05, .56, .06, .6, body); mesh(box, gold, 0, .43, -.05, .3, .05, .3, body);
    const legs = [[-.22, .52], [.22, .52], [-.22, -.52], [.22, -.52]].map(([x, z]) => { const one = addGroup(THREE, body, 'Pony leg', x, -.2, z); mesh(drum(.1, .07, .85, 7), coat, 0, -.42, 0, 1, 1, 1, one); mesh(drum(.085, .1, .12, 7), mane, 0, -.86, 0, 1, 1, 1, one); return one; });
    const neck = addGroup(THREE, body, 'Pony neck', 0, .2, .66); mesh(drum(.17, .27, .8, 8), coat, 0, .3, .12, 1, 1, 1, neck).rotation.x = .4; for (let i = 0; i < 5; i++) mesh(round, mane, 0, .15 + i * .16, -.1 + i * .06, .07, .13, .12, neck); const head = addGroup(THREE, neck, 'Pony head', 0, .68, .3); mesh(round, coat, 0, 0, .1, .17, .18, .3, head); mesh(round, pale, 0, -.04, .33, .12, .12, .13, head); for (const s of [-1, 1]) { mesh(round, dark, s * .13, .06, .16, .03, .045, .04, head); mesh(new THREE.ConeGeometry(.05, .16, 5), coat, s * .09, .22, -.02, 1, 1, 1, head); mesh(round, dark, s * .05, -.03, .45, .018, .02, .012, head); } mesh(round, mane, 0, .18, .08, .06, .1, .1, head); mesh(new THREE.TorusGeometry(.15, .018, 5, 14), red, 0, -.02, .24, 1, 1.05, 1, head);
    const tail = addGroup(THREE, body, 'Pony tail', 0, .2, -.8); mesh(round, mane, 0, -.3, -.08, .09, .42, .1, tail);
    return (amount, time, phase) => { neck.rotation.x = .16 * Math.sin(time * .8) + .1 - .3 * amount; tail.rotation.z = .3 * Math.sin(time * 1.7); body.position.y = 1.12 + .12 * amount * Math.abs(Math.sin(phase * .7)); body.rotation.x = -.14 * amount; legs.forEach((one, i) => { one.rotation.x = i < 2 ? .14 * amount + .55 * amount * Math.sin(phase * .7 + i * 2) : .14 * amount; }); };
  });
  prop('rooster', 'Rooster', HIGHLAND.rooster, -1.6, { y: .6, radius: .75 }, 'rooster', object => {
    const body = addGroup(THREE, object, 'Rooster body', 0, .52, 0), rust = matte(0xc8602e), green = matte(0x2a6a5a); mesh(round, rust, 0, 0, 0, .24, .24, .32, body); for (let i = 0; i < 4; i++) mesh(round, i % 2 ? green : black, 0, .2 + .05 * i, -.34 - .04 * i, .05, .26, .08, body).rotation.x = -.7 + .25 * i; for (const s of [-1, 1]) { mesh(round, green, s * .21, .02, -.02, .06, .15, .22, body); mesh(drum(.022, .022, .3, 5), gold, s * .09, -.36, .02, 1, 1, 1, body); mesh(box, gold, s * .09, -.5, .07, .1, .03, .17, body); }
    const head = addGroup(THREE, body, 'Rooster head', 0, .24, .24); mesh(drum(.09, .15, .24, 7), gold, 0, .02, 0, 1, 1, 1, head); mesh(round, rust, 0, .19, .03, .11, .11, .12, head); mesh(new THREE.ConeGeometry(.04, .12, 5).rotateX(Math.PI / 2), gold, 0, .18, .18, 1, 1, 1, head); for (let i = 0; i < 3; i++) mesh(round, red, 0, .31, .1 - i * .06, .02, .06, .04, head); mesh(round, red, 0, .08, .14, .03, .06, .03, head); for (const s of [-1, 1]) mesh(round, dark, s * .08, .21, .09, .018, .022, .016, head);
    return (amount, time, phase) => { head.rotation.x = .3 * Math.max(0, Math.sin(time * 1.3)) * (1 - amount) - .55 * amount; body.position.y = .52 + .1 * amount; body.rotation.z = .06 * amount * Math.sin(phase); object.rotation.y = -1.6 + .3 * Math.sin(time * .4); };
  });
  const [bx, bz] = HIGHLAND.bench, bench = addGroup(THREE, scene, 'Bench', bx, 0, bz, 1.5); mesh(box, oak, 0, .44, 0, 1.9, .08, .65, bench); for (const x of [-.8, .8]) mesh(box, wood, x, .21, 0, .1, .42, .55, bench); mesh(drum(.085, .065, .12, 10), cream, .65, .54, .05, 1, 1, 1, bench);

  // The other great houses, each on its posts, with its steps and its carved gable.
  for (const [i, [x, z, yaw]] of HOUSES.entries()) {
    const home = addGroup(THREE, scene, 'Gayo house', x, highlandHeight(x, z), z, yaw), wide = 6.4 + (i % 2) * 1.2;
    for (let a = 0; a < 5; a++) for (const b of [-1.6, 0, 1.6]) mesh(drum(.15, .17, 1.8, 6), wood, -wide / 2 + .3 + a * (wide - .6) / 4, .8, b, 1, 1, 1, home);
    mesh(box, oak, 0, 1.8, 0, wide + .5, .2, 4.3, home); mesh(box, i % 2 ? oak : matte(0x8a5a34), 0, 2.9, 0, wide, 2, 3.7, home);
    gable(home, 3.9, wide + 1.2, 4.8, 2.3, i % 2 ? 0x5a4a48 : 0x4a3a40);
    carving(home, 0, 2.25, 1.88, wide - .3, 14, .17); carving(home, 0, 3.6, 1.88, wide - .3, 14, .17);
    mesh(box, dark, -wide / 4, 2.75, 1.87, .9, 1.45, .05, home); for (const s of [.08, .34]) mesh(box, red, wide * s, 3, 1.87, .7, .8, .05, home);
    for (let k = 0; k < 5; k++) mesh(box, oak, -wide / 4, 1.7 - k * .36, 2.3 + k * .3, 1.3, .1, .36, home);
  }
  const crowd = createVillagers(THREE, scene, CROWD, { focus: [f.x, f.z], ground: highlandHeight });

  let time = 0;
  const draw = () => { crowd(time); sky.draw(time); drift(time); nod(time); fly(time); wave(time); boats.forEach((boat, i) => { boat.position.y = -4 + .08 * Math.sin(time + i); boat.rotation.z = .04 * Math.sin(time * .8 + i); }); };
  draw();
  return { targets: props.targets, update(dt) { time += Math.max(0, dt); props.update(dt); draw(); }, reset() { time = 0; props.reset(); draw(); } };
}
