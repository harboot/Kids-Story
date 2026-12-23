import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { buildPalm, createRicePot, createTrays } from './plants.js';
import { TAU, addLetters, arc, chance, createInstances, createPropSet, lambert } from './props.js';
import { ROAD } from './village.js';

// The seed shop of scene 1 and its yard. The shop is open to the front (z = SHOP.front);
// everything for sale stands outside, low enough for the camera to pass over it.
export const SHOP = Object.freeze({
  half: 5.2, front: -7, back: -11, height: 3.7,
  counter: Object.freeze([-.5, -4.95]), top: 1.02, bowl: Object.freeze([.42, 1.1, -4.95]),
  sack: Object.freeze([.24, -3.54]), sackTop: .78,
  sacks: Object.freeze([2.6, -5.1]), rack: Object.freeze([-3.5, -5.2]), scale: Object.freeze([4.9, -4.5]), bench: Object.freeze([6, -.6]),
  cart: Object.freeze([2.75, .3]), bed: .84, pot: Object.freeze([.95, 2.05]),
  bicycle: Object.freeze([-6.4, -1.3]), scarecrow: Object.freeze([-6.6, -4.6]), pinwheels: Object.freeze([6.5, 2.3]), palm: Object.freeze([7.7, -4.9]), palmHeight: 6.6,
});
const near = (x, z, [px, pz], r) => Math.hypot(x - px, z - pz) < r;
/** The height the camera must clear at (x, z). */
export function shopGround(x, z) {
  const S = SHOP;
  if (Math.abs(x) < S.half + 1.2 && z < S.front + .8 && z > S.back - 1) return 6.4;
  if (near(x, z, S.palm, .9)) return S.palmHeight + 1;
  if (near(x, z, S.scarecrow, 1)) return 2.5;
  if (near(x, z, S.pinwheels, 1) || near(x, z, S.bench, 1.1) || near(x, z, S.rack, 1.3)) return 1.9;
  if (Math.abs(z - ROAD.z) < ROAD.half) return 2;
  if (near(x, z, S.scale, .9)) return 1.6;
  if (near(x, z, S.cart, 1.5) || near(x, z, S.sacks, 1.7) || near(x, z, S.counter, 1.6) || near(x, z, S.bicycle, 1.2)) return 1.35;
  return 0;
}
const GRAINS = Object.freeze([0xf4c44a, 0xfff4d8, 0xb8603c, 0x5a4048]); // golden, white, red and black rice

export function createSeedShop(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, S = SHOP, H = S.height, F = S.front, mid = (S.front + S.back) / 2, depth = S.front - S.back, wide = S.half * 2;
  const shop = addGroup(THREE, scene, 'Seed shop'), wood = 0xa8703c, dark = 0x7a4c2a, cream = 0xfdf0d4, green = 0x3f9a5c, red = 0xd8553c, sun = 0xffd24a, leaf = 0x5ab05a;
  const block = (tint, x, y, z, w, h, d, parent = shop) => mesh(box, matte(tint), x, y, z, w, h, d, parent), ball = (tint, x, y, z, a, b = a, c = a, parent = shop) => mesh(round, matte(tint), x, y, z, a, b, c, parent);
  const tube = (tint, x, y, z, top, bottom, h, sides = 12, parent = shop) => mesh(new THREE.CylinderGeometry(top, bottom, h, sides), matte(tint), x, y, z, 1, 1, 1, parent);

  // The yard: sand, flagstones, a path to the road, flower beds along its edge.
  tube(0xe4c894, 0, -.05, -1, 8.6, 8.8, .1, 40); block(0xe4c894, -2.2, -.05, 7.2, 3.6, .1, 2);
  const stones = createInstances(THREE, shop, 'Flagstones', new THREE.CylinderGeometry(.42, .44, .03, 7), matte(0xffffff), 46);
  for (let i = 0; i < 46; i++) { const a = i * 2.39996, r = 7.6 * Math.sqrt((i + .5) / 46), s = .75 + .5 * chance(i); stones.put(i, [Math.sin(a) * r, .008, -1 + Math.cos(a) * r], [s, 1, s * (.7 + .4 * chance(i + 60))], [0, a, 0]); stones.color(i, [0xf2dcb0, 0xd8b884, 0xeccf9c, 0xe0c4a0][i % 4]); }
  const bed = [2.2, 2.5, 2.8, 3.5, 3.8, 4.1, 4.4, 1, 1.3, .7].map(a => [Math.sin(a) * 8.5, -1 + Math.cos(a) * 8.5]).filter(([, z]) => z > -6.4);
  bed.forEach(([x, z], i) => { ball(leaf, x, .24, z, .55, .36, .55); for (let k = 0; k < 6; k++) ball([0xff7a9a, sun, 0xffffff, 0xff8a4a][(i + k) % 4], x + Math.sin(k * 1.05) * .4, .42 + k % 2 * .1, z + Math.cos(k * 1.05) * .4, .11); });

  // The building: plank floor, back and side walls, shelves full of jars, sacks and tools.
  block(wood, 0, .06, mid, wide + .6, .16, depth + .5); block(cream, 0, H / 2, S.back, wide, H, .2);
  for (const s of [-1, 1]) { block(cream, s * S.half, H / 2, mid, .2, H, depth); block(green, s * (S.half + .02), .5, mid, .22, 1, depth + .02); block(wood, s * S.half, H / 2, F, .34, H, .34); block(wood, s * 1.9, H / 2 + .2, F, .2, H - .4, .2); }
  for (const y of [1.1, 1.95, 2.8]) { block(dark, 0, y, S.back + .4, wide - .6, .08, .6); for (let i = 0; i < 13; i++) { const x = -4.4 + i * .73, n = Math.round(y * 7) + i; if (n % 3) { tube(0xd8f0f0, x, y + .24, S.back + .4, .19, .19, .38, 10); tube(GRAINS[n % 4], x, y + .16, S.back + .4, .2, .2, .24, 10); tube([red, sun, green][n % 3], x, y + .46, S.back + .4, .16, .16, .08, 10); } else { ball(0xd8b078, x, y + .24, S.back + .4, .25, .24, .2); ball(red, x, y + .44, S.back + .4, .08, .06, .08); } } }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = s * (S.half - .3), z = S.back + 1 + i * .7; ball(0xc89858, x - s * .1, .5, z, .36, .42, .32); ball(0xb08040, x - s * .1, .92, z, .14, .09, .14); }
  for (let i = 0; i < 6; i++) { const x = -3.9 + i * 1.56; for (let k = 0; k < 4; k++) ball(i % 2 ? sun : 0xf4e8f0, x + (k % 2 - .5) * .14, H - .45 - k * .13, F - .5, .09, i % 2 ? .15 : .1, .09); block(dark, x, H - .22, F - .5, .02, .4, .02); } // corn and garlic
  // Roof of red tiles, striped awning, the sign with two ears of rice.
  const tiles = matte(0xc0583a), slope = (z, tilt) => { const one = mesh(box, tiles, 0, H + .72, z, wide + 1.4, .16, depth / 2 + 1.1); one.rotation.x = tilt; shop.add(one); };
  slope(mid + depth / 4 + .1, .5); slope(mid - depth / 4 - .1, -.5); block(0xa04830, 0, H + 1.36, mid, wide + 1.5, .2, .4);
  for (let i = 0; i < 15; i++) for (const s of [-1, 1]) { const rib = mesh(box, matte(0xd06a48), -5.6 + i * .8, H + .83, mid + s * (depth / 4 + .1), .12, .08, depth / 2 + 1.1); rib.rotation.x = s * .5; shop.add(rib); }
  for (let i = 0; i < 13; i++) { const x = -5.2 + i * .8667; block(i % 2 ? cream : green, x, H - .34, F + .42, .8667, .07, .9).rotation.x = .32; mesh(new THREE.CylinderGeometry(.433, .433, .06, 8, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2), matte(i % 2 ? cream : green), x, H - .48, F + .84, 1, .7, 1, shop); }
  block(dark, 0, H + 1.25, F + .42, 8.6, 1.36, .12); block(0x2f7a4a, 0, H + 1.25, F + .46, 8.3, 1.1, .12); for (const s of [-1, 1]) block(dark, s * 3.2, H + .45, F + .36, .16, 1.2, .1); addLetters(kit, shop, 'RICE SEEDS', 0xfff6d8, 0, H + 1.25, F + .56, .155);
  for (const s of [-1, 1]) for (let n = 0; n < 9; n++) ball(sun, s * (3.45 + .3 * Math.sin(n * .3)) + (n % 2 ? .06 : -.06), H + .88 + n * .085, F + .56, .06, .09, .05);
  // Bunting from the shop to the palm and to a pole on the left; it sways.
  const flags = createInstances(THREE, shop, 'Bunting', new THREE.CylinderGeometry(.2, .001, .36, 3).scale(1, 1, .12).translate(0, -.18, 0), matte(0xffffff), 26), ropes = [[[-5.4, H + .1, F + .8], [-8, 3.9, -1.2]], [[5.4, H + .1, F + .8], [S.palm[0] + .1, 4.3, S.palm[1]]]];
  tube(wood, -8, 1.95, -1.2, .06, .08, 3.9, 8); for (let i = 0; i < 26; i++) flags.color(i, [red, sun, 0x4a9ae0, 0x5ac07a, 0xff8ab0][i % 5]);
  const sway = time => { for (let i = 0; i < 26; i++) { const [a, b] = ropes[i < 17 ? 0 : 1], u = i < 17 ? (i + .5) / 17 : (i - 16.5) / 9, turn = Math.atan2(b[0] - a[0], b[2] - a[2]) - Math.PI / 2; flags.put(i, [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - 1.6 * u * (1 - u), a[2] + (b[2] - a[2]) * u], 1, [.25 * Math.sin(time * 1.8 + i * .6), turn, 0]); } };

  // The counter: a bowl for the coins, a little plant.
  const [cx, cz] = S.counter; block(wood, cx, S.top - .05, cz, 2.5, .1, .8); block(green, cx, (S.top - .1) / 2, cz, 2.3, S.top - .1, .62); for (const s of [-1, 0, 1]) { block(0x5ab878, cx + s * .74, .46, cz + .32, .62, .62, .03); ball(sun, cx + s * .74, .46, cz + .34, .1, .1, .03); }
  mesh(new THREE.CylinderGeometry(.19, .11, .1, 14, 1, true), lambert(THREE, 0x4a9ae0, { side: THREE.DoubleSide }), S.bowl[0], S.top + .05, S.bowl[2], 1, 1, 1, shop).name = 'Coin bowl'; tube(0x3f86c8, S.bowl[0], S.top + .012, S.bowl[2], .12, .12, .02, 14);

  // Open sacks: a rolled rim round a heap of grain.
  const heaps = [], sack = (parent, x, z, r, h, tint) => { tube(0xd8b078, x, h * .46, z, r * 1.02, r * .84, h * .92, 14, parent); ball(0xcfa468, x, h * .3, z, r * 1.08, h * .34, r * 1.08, parent); mesh(new THREE.TorusGeometry(r, .06, 6, 18).rotateX(Math.PI / 2), matte(0xe8c890), x, h * .94, z, 1, 1, 1, parent); ball(tint, x, h * .9, z, r * .93, h * .16, r * .93, parent); heaps.push([parent, x, z, r, h, tint]); };
  sack(shop, S.sack[0], S.sack[1], .46, S.sackTop, GRAINS[0]);

  const { targets, prop, update, reset } = createPropSet(THREE, scene, sound), trays = createTrays(THREE, kit);
  const own = object => [(tint, x, y, z, w, h, d) => block(tint, x, y, z, w, h, d, object), (tint, x, y, z, a, b = a, c = a) => ball(tint, x, y, z, a, b, c, object), (tint, x, y, z, t, b, h, sides) => tube(tint, x, y, z, t, b, h, sides, object)];
  prop('seed-sacks', 'Seed sacks', S.sacks, -.12, { y: .5, radius: 1.5 }, 'seeds', object => { // a tap sends up a small fountain of grain
    GRAINS.forEach((tint, i) => sack(object, -1.2 + i * .82, i % 2 * -.3 + .1, .4, .72 + i % 2 * .12, tint));
    const [part] = own(object); GRAINS.forEach((tint, i) => { const x = -1.2 + i * .82, z = i % 2 * -.3 + .52; part(dark, x, .86, z, .025, .5, .025); part(0xfff6e0, x, 1.12, z + .01, .34, .24, .03); part(tint, x, 1.12, z + .03, .2, .1, .02); });
    const jet = createInstances(THREE, object, 'Grain fountain', new THREE.IcosahedronGeometry(.05, 0), matte(0xffffff), 64); for (let i = 0; i < 64; i++) jet.color(i, GRAINS[i % 4]);
    return (k, t) => { jet.mesh.visible = k > .01; for (let i = 0; i < 64; i++) { const n = i % 4, u = (t * .8 + i / 64) % 1, a = chance(i) * TAU, r = .34 * u; jet.put(i, [-1.2 + n * .82 + Math.sin(a) * r, .8 + arc(u, 1.1 * k), n % 2 * -.3 + .1 + Math.cos(a) * r], Math.max(.001, k)); } };
  });
  prop('seedlings', 'Tray rack', S.rack, .25, { y: .9, radius: 1.3 }, 'sprout', object => { // three shelves of young rice; a tap makes it grow in a wave
    const [part] = own(object), shelves = []; for (const s of [-1, 1]) for (const d of [-1, 1]) part(wood, s * 1.02, .7, d * .28, .08, 1.4, .08);
    [.3, .78, 1.26].forEach((y, row) => { part(dark, 0, y, 0, 2.14, .06, .66); for (const s of [-1, 1]) shelves.push({ ...trays.add(object, s * .5, y + .03, 0), n: row * 2 + (s > 0) }); });
    return (k, t) => shelves.forEach(({ blades, n }) => { blades.scale.set(1, 1 + .45 * k * (.5 + .5 * Math.sin(t * 5 - n * .7)), 1); blades.rotation.z = .05 * Math.sin(t * 1.3 + n); });
  });
  prop('scale', 'Scale', S.scale, -.6, { y: .8, radius: 1 }, 'ding', object => {
    const [part, dot, pipe] = own(object); part(0x4a9ae0, 0, .1, 0, .95, .2, .85); part(0xe4e8ec, 0, .23, .1, .85, .05, .6); part(0x4a9ae0, 0, .75, -.34, .14, 1.1, .12); pipe(0x4a9ae0, 0, 1.38, -.32, .4, .4, .16, 20); object.children.at(-1).rotation.x = Math.PI / 2;
    pipe(0xfffdf4, 0, 1.38, -.22, .34, .34, .04, 20); object.children.at(-1).rotation.x = Math.PI / 2; for (let i = 0; i < 8; i++) part(dark, Math.sin(i * .7 - 2.45) * .27, 1.38 + Math.cos(i * .7 - 2.45) * .27, -.19, .03, .03, .02);
    const load = addGroup(THREE, object, 'Weighed sack', 0, .26, .1); ball(0xd8b078, 0, .34, 0, .36, .36, .3, load); ball(red, 0, .68, 0, .12, .05, .12, load); ball(0xd8b078, 0, .76, 0, .16, .09, .14, load);
    const hand = addGroup(THREE, object, 'Scale hand', 0, 1.38, -.17); part(red, 0, 0, 0, .001, .001, .001); mesh(box, matte(red), 0, .12, 0, .035, .26, .02, hand); dot(dark, 0, 1.38, -.16, .04, .04, .03);
    return (k, t, phase) => { hand.rotation.z = -.9 - 1.2 * k * (.6 + .4 * Math.sin(phase * .8)); load.position.y = .26 + .22 * k * Math.sin(phase * .7) ** 2; };
  });
  let bounce = 0;
  prop('cart', 'Hand cart', S.cart, 0, { y: .7, radius: 1.3 }, 'creak', object => { // wheels at the sides, handles towards the front
    const [part] = own(object), frame = addGroup(THREE, object, 'Cart frame'), put = (tint, ...rest) => block(tint, ...rest, frame);
    put(wood, 0, S.bed - .05, 0, 1.24, .1, 2); for (let i = 0; i < 5; i++) put(0xc08850, -.48 + i * .24, S.bed, 0, .2, .02, 1.96); for (const s of [-1, 1]) { put(red, s * .62, S.bed + .1, 0, .06, .2, 2); put(sun, s * .655, S.bed + .1, 0, .012, .06, 1.8); put(dark, s * .42, S.bed - .02, 1.45, .07, .07, 1.1); put(dark, s * .5, .4, .85, .07, .75, .07); } put(red, 0, S.bed + .1, -1, 1.24, .2, .06); put(dark, 0, .5, -.2, 1.3, .08, .08); put(dark, 0, S.bed - .02, 1.95, .9, .06, .06);
    ball(0xd8b078, .25, S.bed + .26, -.62, .32, .27, .27, frame); ball(red, .25, S.bed + .5, -.62, .11, .05, .11, frame); put(0x8a9aa8, .46, S.bed + .06, .72, .24, .03, .22); put(wood, .46, S.bed + .06, .2, .05, .05, 1.1);
    const wheels = [-1, 1].map(s => { const wheel = addGroup(THREE, object, 'Cart wheel', s * .76, .5, -.2); mesh(new THREE.TorusGeometry(.46, .05, 6, 20).rotateY(Math.PI / 2), matte(dark), 0, 0, 0, 1, 1, 1, wheel); for (let i = 0; i < 4; i++) block(sun, 0, 0, 0, .05, .9, .05, wheel).rotation.x = i * Math.PI / 4; ball(red, 0, 0, 0, .08, .1, .1, wheel); return wheel; });
    part(wood, 0, .06, -.66, .9, .12, .16);
    return (k, t, phase) => { bounce = .1 * k * Math.sin(phase * .9) ** 2; frame.position.y = bounce; for (const wheel of wheels) wheel.rotation.x = .5 * k * Math.sin(phase * .5); };
  });
  prop('bicycle', 'Bicycle', S.bicycle, .9, { y: .7, radius: 1.1 }, 'bike', object => {
    const lean = addGroup(THREE, object, 'Bicycle frame'), black = matte(0x2f3a4a), chrome = matte(0xd8dee4); lean.rotation.z = -.12;
    const bar = (x, y, z, length, tilt, material = black, thick = .035) => { mesh(new THREE.CylinderGeometry(thick, thick, length, 7), material, x, y, z, 1, 1, 1, lean).rotation.x = tilt; };
    bar(0, .72, .02, .95, Math.PI / 2 - .12); bar(0, .55, .22, .85, .85); bar(0, .62, -.28, .66, -.2); bar(0, .48, -.42, .62, 1.5); bar(0, .74, .62, .82, -.28); mesh(box, matte(0x7a4a2c), 0, 1, -.36, .2, .08, .34, lean); mesh(new THREE.CylinderGeometry(.022, .022, .62, 6).rotateZ(Math.PI / 2), chrome, 0, 1.14, .5, 1, 1, 1, lean); for (const s of [-1, 1]) mesh(box, matte(0x7a4a2c), s * .3, 1.14, .47, .12, .05, .06, lean); mesh(box, chrome, 0, .82, -.72, .3, .03, .5, lean);
    mesh(round, matte(leaf), 0, 1.02, -.72, .3, .24, .28, lean); mesh(round, matte(0x8acc58), .08, 1.12, -.62, .2, .18, .2, lean); mesh(box, matte(0xc89858), 0, .88, -.72, .46, .16, .46, lean); mesh(round, matte(0xffd84a), 0, 1.02, .78, .08, .08, .06, lean);
    const wheels = [-.72, .74].map(z => { const wheel = addGroup(THREE, lean, 'Bicycle wheel', 0, .42, z); mesh(new THREE.TorusGeometry(.4, .03, 6, 22).rotateY(Math.PI / 2), black, 0, 0, 0, 1, 1, 1, wheel); for (let i = 0; i < 4; i++) mesh(box, chrome, 0, 0, 0, .012, .78, .012, wheel).rotation.x = i * Math.PI / 4; return wheel; });
    let spin = 0; return (k, t, phase, dt) => { spin = dt ? spin + dt * 5 * k : 0; for (const wheel of wheels) wheel.rotation.x = spin; lean.rotation.z = -.12 + .06 * k * Math.sin(phase); };
  });
  prop('scarecrow', 'Scarecrow', S.scarecrow, .7, { y: 1.3, radius: 1.1 }, 'rustle', object => { // for sale; he goes to work in the field
    const [, , pipe] = own(object); pipe(wood, 0, .7, 0, .05, .06, 1.4, 7);
    const top = addGroup(THREE, object, 'Scarecrow body', 0, 1.1, 0), put = (tint, ...rest) => block(tint, ...rest, top); put(0x4a9ae0, 0, .18, 0, .5, .62, .26); put(sun, .1, .1, .14, .16, .16, .02); ball(0xf0d8a0, 0, .74, 0, .25, .27, .24, top); for (const s of [-1, 1]) ball(0x3a2a2a, s * .09, .78, .22, .03, .035, .02, top); put(red, 0, .66, .225, .16, .03, .02); mesh(new THREE.ConeGeometry(.42, .3, 16), matte(0xe8c070), 0, 1.02, 0, 1, 1, 1, top); put(red, 0, .5, 0, .34, .08, .3);
    const arms = [-1, 1].map(s => { const arm = addGroup(THREE, top, 'Scarecrow arm', s * .22, .4, 0); block(0x4a9ae0, s * .36, 0, 0, .72, .18, .2, arm); for (const a of [-.4, 0, .4]) block(0xf0d070, s * .8, a * .12, a * .1, .22, .03, .03, arm).rotation.z = s * a; return { arm, s }; });
    return (k, t, phase) => { top.rotation.y = .7 * k * Math.sin(phase * .6); top.rotation.z = .03 * Math.sin(t * 1.2); for (const { arm, s } of arms) arm.rotation.z = s * (.06 * Math.sin(t * 1.1) + k * (.5 + .35 * Math.sin(phase * .9))); };
  });
  prop('pinwheels', 'Pinwheels', S.pinwheels, -1.2, { y: 1.1, radius: 1.1 }, 'breeze', object => {
    const [part, , pipe] = own(object), wheels = []; part(wood, 0, .3, 0, 1.7, .6, .4); part(sun, 0, .34, .21, 1.5, .2, .02);
    [[-.6, 1.35], [-.2, 1.8], [.25, 1.45], [.65, 1.85]].forEach(([x, y], i) => { pipe(0xfff6e0, x, (y + .5) / 2, 0, .02, .02, y - .5, 6); const wheel = addGroup(THREE, object, 'Pinwheel', x, y, .08); for (let n = 0; n < 4; n++) { const sail = mesh(new THREE.CylinderGeometry(.17, .17, .03, 3).rotateX(Math.PI / 2), matte([red, sun, 0x4a9ae0, 0x5ac07a][(i + n) % 4]), Math.sin(n * TAU / 4) * .16, Math.cos(n * TAU / 4) * .16, 0, 1, 1, 1, wheel); sail.rotation.z = -n * TAU / 4 + .5; } ball(0xffffff, 0, 0, .03, .045, .045, .03, wheel); wheels.push(wheel); });
    let spin = 0; return (k, t, phase, dt) => { spin = dt ? spin + dt * (1.6 + 4 * k) : 0; wheels.forEach((wheel, i) => { wheel.rotation.z = -spin * (1 - i * .1) - i; }); };
  });
  prop('coconut-palm', 'Coconut palm', S.palm, 2.4, { y: 2.6, radius: 1.4 }, 'coconut', object => { // the coconuts drop, bounce and hop back up
    const { crown, nuts } = buildPalm(THREE, kit, object, S.palmHeight), home = nuts.map(nut => nut.position.clone());
    return (k, t) => { crown.rotation.set(.04 * Math.sin(t * .9) + .09 * k * Math.sin(t * 4), 0, .05 * Math.sin(t * .7)); nuts.forEach((nut, i) => { const fall = smooth(k * 1.25 - i * .12); nut.position.set(home[i].x + fall * (.5 + i * .4), home[i].y + (.22 - home[i].y) * fall * fall, home[i].z * (1 + 1.6 * fall)); nut.rotation.z = -1.3 * fall; }); };
  }, { duration: 3.4 });
  const pot = createRicePot(THREE, scene, kit, { x: S.pot[0], z: S.pot[1] });

  // The bench where Grandpa sits, with a glass of tea.
  const [bx, bz] = S.bench, bench = addGroup(THREE, shop, 'Bench', bx, 0, bz, -1.33); block(wood, 0, .33, 0, 1.9, .1, .5, bench); for (const s of [-1, 1]) for (const d of [-1, 1]) block(dark, s * .8, .15, d * .17, .09, .3, .09, bench); tube(0xd88a3a, .62, .49, .02, .08, .065, .2, 10, bench); tube(0xffffff, .62, .39, .02, .15, .12, .02, 12, bench);

  // Loose grains on every heap.
  const loose = new Map(); for (const [parent, x, z, r, h, tint] of heaps) { if (!loose.has(parent)) loose.set(parent, []); for (let i = 0; i < 46; i++) { const a = i * 2.39996, q = Math.sqrt((i + .5) / 46) * .9; loose.get(parent).push([x + Math.sin(a) * r * q, h * (.9 + .165 * Math.sqrt(1 - q * q * .9)), z + Math.cos(a) * r * q, a, tint]); } }
  for (const [parent, list] of loose) { const grains = createInstances(THREE, parent, 'Loose grains', new THREE.IcosahedronGeometry(.035, 0).scale(.6, .6, 1.1), matte(0xffffff), list.length), tint = new THREE.Color(); list.forEach(([x, y, z, a, hex], i) => { grains.put(i, [x, y, z], 1, [0, a, 0]); grains.color(i, tint.set(hex).multiplyScalar(i % 3 ? 1.12 : .82)); }); }

  const tray = trays.add(scene, cx, S.top, cz); let time = 0;
  return {
    targets, pot, tray, /** How far the cart hops now, for what lies on it. */ get bounce() { return bounce; },
    update(dt) { time += dt; update(dt); sway(time); tray.blades.rotation.z = .04 * Math.sin(time * 1.6); },
    reset() { time = 0; reset(); pot.reset(); sway(0); },
  };
}
