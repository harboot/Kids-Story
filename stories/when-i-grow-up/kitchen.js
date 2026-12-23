import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createBirds, createInstances, createReaction } from './ambient.js';
import { addLetters } from './clinic.js';
import { TOWERS, createMeadow, createSkyline } from './skyline.js';
import { addHouse } from './town.js';
import { createVehicle } from './vehicles.js';

// The pizzeria of scene 7 on a golden afternoon: one high kitchen under a closed ceiling,
// open to the front, with a brick oven, a stove, a table for the guests and a window on the
// street. The facade with its awning and sign is above the opening. The back wall is at z = -5.
export const KITCHEN = Object.freeze({
  half: 6.8, back: -5, front: 4.6, height: 6.6, floor: 10.4,
  table: Object.freeze([.3, .35, 2.7, 1.05, 1.02]), // x, z, width, depth, height of the chef's table
  oven: Object.freeze([3.5, -3.9]), mouth: Object.freeze([3.5, 1.16, -2.64]), stove: Object.freeze([-1.3, -4.4]), guests: Object.freeze([-4.5, -1.5]),
  window: Object.freeze([-5.9, -2.7, 1.8, 4.7]), basket: Object.freeze([2.75, 2.3]), mill: Object.freeze([5.3, 2.4]), bell: Object.freeze([5.7, -.3]), pans: Object.freeze([.6, 4.9, -3]),
});
export const STREET_HOUSES = Object.freeze([ // x, z, yaw, width, depth, height, wall, roof
  [-15, -17, .2, 5, 4.2, 4.6, 0xf4b8a8, 0x8a4a3a], [-9, -17.6, .05, 5, 4.2, 5, 0xf6d9a8, 0xc8553c], [-3, -17.4, 0, 5, 4.2, 4.4, 0xbcd4f0, 0x3f5f86], [3.4, -17.6, 0, 5, 4.2, 5, 0xc8e0c0, 0x4a7a5a], [9.8, -17.2, -.1, 5, 4.2, 4.6, 0xf8ecc8, 0xb8583c],
]);
const TREES = Object.freeze([[-12, -14.4], [-6.1, -14.4], [.2, -14.4], [6.6, -14.4], [-10.6, 3], [-11.4, 8.4], [10.6, 3], [11.4, 8.4], [-10.4, -4], [10.4, -4], [-15, 12], [15, 12]]);

/** The height the camera must clear at (x, z): it stays in front of or between the walls. */
export function kitchenGround(x, z) {
  const C = KITCHEN, [tx, tz, tw, td, th] = C.table;
  if (z > C.front + .5) return 0;
  if (Math.abs(x) > C.half - .5 || z < C.back + .5) return C.height + 5;
  if (Math.abs(x - tx) < tw / 2 + .2 && Math.abs(z - tz) < td / 2 + .2) return th + .2;
  if (Math.hypot(x - C.oven[0], z - C.oven[1]) < 2) return C.height;
  return 0;
}

export function createKitchen(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, C = KITCHEN, H = C.height, F = C.front, room = addGroup(THREE, scene, 'Kitchen');
  const lights = new Map(), glow = color => { if (!lights.has(color)) lights.set(color, new THREE.MeshLambertMaterial({ color, emissive: new THREE.Color(color).multiplyScalar(.5), flatShading: true })); return lights.get(color); };
  const block = (color, x, y, z, w, h, d, parent = room) => mesh(box, matte(color), x, y, z, w, h, d, parent), ball = (color, x, y, z, a, b = a, c = a, parent = room) => mesh(round, matte(color), x, y, z, a, b, c, parent);
  const tube = (color, x, y, z, rt, rb, h, sides = 12, parent = room) => mesh(new THREE.CylinderGeometry(rt, rb, h, sides), matte(color), x, y, z, 1, 1, 1, parent);
  const cream = 0xfdf0d8, white = 0xfffaf0, red = 0xe0503c, green = 0x4a9a58, wood = 0xc08850, dark = 0x3a3038, copper = 0xe08a50, steel = 0xc4ccd4, sun = 0xffd24a, leaf = 0x5ab05a, tomato = 0xf0483a, bricks = [0xd07a58, 0xc26a4a, 0xdc8a66];
  const mid = (C.back + F) / 2, depth = F - C.back, wide = C.half * 2 + .5, matrix = new THREE.Matrix4();

  // Outside: meadows, the street with houses and trees behind the window, the city far away.
  tube(0x86c266, 0, -.28, 0, 58, 58, .2, 40); block(0x8a8690, 0, -.1, -10.4, 116, .08, 3.6); for (let i = 0; i < 18; i++) block(0xf8f4ea, -34 + i * 4, -.05, -10.4, 1.4, .02, .12); block(0xe4d8c0, 0, -.08, -13.4, 116, .1, 2.2); block(0xe8d4b0, 0, -.16, 14, 18, .1, 11);
  const blocked = (x, z) => (Math.abs(x) < 9.4 && z > 0) || (z < -8 && z > -21) || TOWERS.some(([tx, tz, w]) => Math.hypot(x - tx, z - tz) < w);
  createMeadow(THREE, room, kit, { half: 9, paved: false, blocked }); createSkyline(THREE, room, kit, TOWERS.filter(([, z]) => z < -24)); block(0x8a8690, 0, -.02, -10.4, 116, .06, 3.6); block(0xe4d8c0, 0, 0, -13.4, 116, .06, 2.2);
  STREET_HOUSES.forEach((spec, i) => addHouse(THREE, kit, room, spec, [0, red, 0, 0x4a9ae0, 0][i]));
  const scatter = (name, geometry, color, list) => { const m = createInstances(THREE, room, name, geometry, matte(color), list.length); list.forEach(([x, y, z, s, h = s], i) => m.setMatrixAt(i, matrix.makeScale(s, h, s).setPosition(x, y, z))); };
  scatter('Street trunks', new THREE.CylinderGeometry(.16, .24, 2, 6), 0x8a6448, TREES.map(([x, z]) => [x, .8, z, 1])); scatter('Street trees', new THREE.IcosahedronGeometry(1, 1), 0x62ae58, TREES.flatMap(([x, z], i) => [[x, 2.7, z, 1.2 + i % 3 * .12], [x + .35, 3.6, z, .85]]));

  // Floor in checks, walls with a tiled band, the window, the closed ceiling with beams and lamps.
  block(0xf0d8b0, 0, -.1, (C.back + C.floor) / 2, wide, .18, C.floor - C.back + .4); for (let i = 0; i < 8; i++) for (let j = 0; j < 10; j++) if ((i + j) % 2) block(0xdd8f6c, -5.95 + i * 1.7, -.008, C.back + .75 + j * 1.5, 1.7, .01, 1.5);
  const [wx0, wx1, wy0, wy1] = C.window, zb = C.back - .12; block(cream, (-wide / 2 + wx0) / 2, H / 2, zb, wx0 + wide / 2, H, .25); block(cream, (wx1 + wide / 2) / 2, H / 2, zb, wide / 2 - wx1, H, .25); block(cream, (wx0 + wx1) / 2, wy0 / 2, zb, wx1 - wx0, wy0, .25); block(cream, (wx0 + wx1) / 2, (wy1 + H) / 2, zb, wx1 - wx0, H - wy1, .25);
  for (const y of [wy0, wy1]) block(wood, (wx0 + wx1) / 2, y, zb + .06, wx1 - wx0 + .3, .16, .4); for (const x of [wx0, (wx0 + wx1) / 2, wx1]) block(wood, x, (wy0 + wy1) / 2, zb + .04, .13, wy1 - wy0, .3); for (let i = 0; i < 8; i++) block(i % 2 ? white : red, wx0 + (i + .5) * (wx1 - wx0) / 8, wy1 - .22, zb + .3, (wx1 - wx0) / 8, .5, .05); for (let i = 0; i < 6; i++) { ball(leaf, wx0 + .4 + i * .48, wy0 + .2, zb + .26, .18, .16, .14); if (i % 2) ball(red, wx0 + .4 + i * .48, wy0 + .36, zb + .3, .08); }
  for (const s of [-1, 1]) { block(cream, s * (C.half + .12), H / 2, mid, .25, H, depth); block(green, s * (C.half - .01), 1.25, mid, .05, .12, depth); for (let i = 0; i < 12; i++) block(i % 2 ? white : 0xbfe0c4, s * (C.half - .01), .62, C.back + .4 + i * .8, .04, 1.14, .8); } block(green, 0, 1.25, C.back + .03, wide - .5, .12, .06); for (let i = 0; i < 17; i++) block(i % 2 ? white : 0xbfe0c4, -6.4 + i * .8, .62, C.back + .02, .8, 1.14, .04);
  block(white, 0, H + .12, mid, wide, .2, depth + .3); for (let i = 0; i < 6; i++) block(wood, 0, H - .06, C.back + .8 + i * 1.62, wide, .22, .22); for (const x of [-4.2, 4.2]) for (const z of [-1.4, 2.6]) { tube(dark, x, H - .55, z, .025, .025, .8, 5); mesh(new THREE.CylinderGeometry(.14, .5, .34, 14), matte(red), x, H - 1.05, z, 1, 1, 1, room); mesh(round, glow(0xffe6a0), x, H - 1.24, z, .2, .16, .2, room); }

  // The facade: pillars, the striped awning, the sign, windows with shutters, a giant slice on the roof.
  for (const s of [-1, 1]) { block(white, s * (C.half + .1), H / 2, F + .1, .7, H, .6); block(red, s * (C.half + .1), .3, F + .1, .8, .6, .7); for (const y of [2.2, 4.4]) block(green, s * (C.half + .1), y, F + .1, .74, .16, .64); }
  block(0xe8a070, 0, H + 1.9, mid, wide, 3.4, depth + .2); block(white, 0, H + .22, F + .16, wide + .5, .3, .5); for (let i = 0; i < 18; i++) { const x = -6.6 + i * .776; block(i % 2 ? white : red, x, H + .06, F + .7, .776, .08, 1.1).rotation.x = .3; mesh(new THREE.CylinderGeometry(.388, .388, .08, 8, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2), matte(i % 2 ? white : red), x, H - .1, F + 1.22, 1, 1, 1, room); }
  block(green, 0, H + 1.12, F + .16, 5.6, 1.3, .16); block(sun, 0, H + 1.12, F + .13, 5.8, 1.5, .14); addLetters(THREE, kit, room, 'PIZZA', 0xfff6d8, 0, H + 1.12, F + .28, .2, glow(0xfff6d8));
  for (const x of [-5.4, -3.8, 3.8, 5.4, -1.8, 0, 1.8]) { const y = Math.abs(x) < 3 ? H + 2.75 : H + 2.3; if (Math.abs(x) < 3) { mesh(new THREE.CylinderGeometry(.36, .36, .1, 16).rotateX(Math.PI / 2), glow(0xffe6a0), x, y + .05, F + .16, 1, 1, 1, room); continue; } mesh(box, glow(0xffe6a0), x, y, F + .14, .8, 1.3, .1, room); block(white, x, y, F + .2, .06, 1.3, .06); for (const s of [-1, 1]) block(green, x + s * .56, y, F + .16, .3, 1.36, .08); block(wood, x, y - .8, F + .28, 1.1, .18, .28); for (let k = 0; k < 5; k++) ball(k % 2 ? red : leaf, x - .42 + k * .21, y - .64, F + .3, .12); }
  block(red, 0, H + 3.7, mid, wide + .7, .26, depth + .9); block(0xf08060, 0, H + 3.92, mid, wide + .3, .2, depth + .5); const slice = addGroup(THREE, room, 'Giant slice', 0, H + 6.3, F - .4); mesh(new THREE.CylinderGeometry(2.3, 2.3, .3, 10, 1, false, Math.PI - .42, .84).rotateX(-Math.PI / 2), matte(sun), 0, .95, 0, 1, 1, 1, slice); block(0xd89048, 0, 1.12, 0, 2, .34, .44, slice); for (const [x, y] of [[-.35, .55], [.35, .4], [0, -.1]]) mesh(new THREE.CylinderGeometry(.21, .21, .4, 12).rotateX(Math.PI / 2), matte(tomato), x, y, 0, 1, 1, 1, slice); ball(leaf, .05, .75, .18, .16, .1, .06, slice); block(dark, 0, -1.7, 0, .12, 1, .12, slice);
  for (const s of [-1, 1]) for (const z of [6.6, 8.8]) { tube(0xd07a58, s * 6.4, .28, z, .42, .3, .56, 10); ball(leaf, s * 6.4, .95, z, .5, .55, .5); for (let k = 0; k < 6; k++) ball(tomato, s * 6.4 + Math.sin(k * 1.05) * .42, .8 + k % 3 * .2, z + Math.cos(k * 1.05) * .42, .1); }

  // The chef's table: a wooden top on a painted cupboard, flour, a rolling pin, bowls.
  const [tx, tz, tw, td, th] = C.table; block(wood, tx, th - .06, tz, tw, .12, td); block(green, tx, (th - .12) / 2, tz, tw - .24, th - .12, td - .2); for (const s of [-1, 0, 1]) { block(0x6ab878, tx + s * .8, .48, tz + td / 2 - .1, .7, .68, .04); ball(sun, tx + s * .8, .72, tz + td / 2 - .06, .05); } tube(white, tx, th + .006, tz - .05, .78, .78, .012, 24);
  mesh(new THREE.CylinderGeometry(.07, .07, .6, 10).rotateX(Math.PI / 2), matte(0xe0b080), tx + 1.18, th + .07, tz, 1, 1, 1, room); for (const [x, z, fill] of [[-1.1, .22, tomato], [-1.1, -.24, 0xfff0b0]]) { tube(0x8ac4e8, tx + x, th + .08, tz + z, .2, .13, .16); ball(fill, tx + x, th + .15, tz + z, .17, .07, .17); }

  // The brick oven: base, dome, arch, chimney, wood below, and the fire in its mouth.
  const [ox, oz] = C.oven, oven = addGroup(THREE, scene, 'Oven', ox, 0, oz); block(0xe8d8c0, 0, .5, .05, 3, 1, 2.2, oven); block(bricks[1], 0, 1.03, .1, 3.2, .1, 2.4, oven); mesh(new THREE.SphereGeometry(1.4, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), matte(0xf4e2c8), 0, 1.06, -.05, 1, 1.05, .8, oven); block(0xf4e2c8, 0, 1.7, .95, 1.9, 1.3, .5, oven); tube(0xf4e2c8, 0, 4.3, -.3, .38, .5, 4.6, 10, oven);
  for (let i = 0; i < 11; i++) { const a = (i / 10) * Math.PI, one = block(bricks[i % 3], Math.cos(a) * .82, 1.08 + Math.sin(a) * .86, 1.2, .26, .3, .2, oven); one.rotation.z = a - Math.PI / 2; } mesh(new THREE.CircleGeometry(.72, 18, 0, Math.PI), matte(0x3a1c18), 0, 1.08, 1.215, 1, 1, 1, oven); for (let i = 0; i < 14; i++) block(bricks[i % 3], -1.3 + i % 7 * .43, .28 + Math.floor(i / 7) * .3, 1.16, .38, .24, .04, oven); mesh(new THREE.CylinderGeometry(.42, .42, .06, 16, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2), matte(dark), 0, .1, 1.18, 1, 1, 1, oven); for (let i = 0; i < 5; i++) mesh(new THREE.CylinderGeometry(.08, .08, .3, 7).rotateX(Math.PI / 2), matte(i % 2 ? 0x9a6a44 : 0xb07c50), -.24 + i % 3 * .24 + (i > 2 ? .12 : 0), .2 + (i > 2 ? .15 : 0), 1.16, 1, 1, 1, oven);
  const hot = new THREE.MeshLambertMaterial({ color: 0xff8a2a, emissive: 0xff6a10, emissiveIntensity: .7 }), embers = mesh(new THREE.CircleGeometry(.6, 16, 0, Math.PI), hot, 0, 1.09, 1.225, 1, 1, 1, oven); embers.name = 'Embers';
  const flames = createInstances(THREE, oven, 'Oven flames', new THREE.ConeGeometry(.11, .5, 6).translate(0, .25, 0), new THREE.MeshBasicMaterial({ color: 0xffd04a }), 8);

  // The stove with three copper pots under a hood; pans on a rail; shelves with spices.
  const [sx, sz] = C.stove, stove = addGroup(THREE, scene, 'Pots', sx, 0, sz); block(steel, 0, .5, 0, 2.5, 1, 1, stove); block(dark, 0, 1.02, 0, 2.5, .06, 1, stove); for (const s of [-1, 0, 1]) { block(0x8a949e, s * .78, .48, .51, .66, .56, .03, stove); ball(red, s * .78, .87, .52, .06, .06, .04, stove); }
  block(copper, sx, 3.5, sz + .05, 2.4, .24, 1.1); mesh(new THREE.CylinderGeometry(.5, 1.3, 1, 4).rotateY(Math.PI / 4), matte(copper), sx, 4.1, sz, 1, 1, .5, room); tube(copper, sx, 5.6, sz, .3, .3, 2, 10);
  const lids = [-.78, 0, .78].map((x, i) => { const h = [.42, .56, .36][i], r = [.33, .3, .34][i]; tube(copper, x, 1.05 + h / 2, 0, r, r * .92, h, 14, stove); for (const s of [-1, 1]) block(dark, x + s * (r + .06), 1.05 + h * .75, 0, .14, .05, .08, stove); const lid = addGroup(THREE, stove, 'Pot lid', x, 1.07 + h, 0); ball(copper, 0, 0, 0, r, .09, r, lid); ball(dark, 0, .11, 0, .06, .06, .06, lid); return lid; });
  const [px, py, pz] = C.pans, rail = addGroup(THREE, scene, 'Hanging pans', px, py, pz); mesh(new THREE.CylinderGeometry(.03, .03, 2.9, 6).rotateZ(Math.PI / 2), matte(dark), 0, 0, 0, 1, 1, 1, rail); for (const s of [-1, 1]) tube(dark, s * 1.3, .8, 0, .02, .02, 1.6, 5, rail);
  const pans = [0, 1, 2, 3, 4].map(i => { const pan = addGroup(THREE, rail, 'Pan', -1.12 + i * .56, 0, 0); block(dark, 0, -.24, 0, .06, .5, .03, pan); const r = .2 + i % 3 * .04; mesh(new THREE.CylinderGeometry(r, r * .9, .1, 16).rotateX(Math.PI / 2), matte(i % 2 ? steel : copper), 0, -.48 - r, 0, 1, 1, 1, pan); return pan; });
  for (const y of [2.1, 2.9]) { block(wood, 6.45, y, -2.4, .5, .08, 2.8); for (let i = 0; i < 6; i++) { tube([red, sun, green, 0x9a6ac0, 0xf0a040, 0x5ab0e0][(i + (y > 2.5 ? 3 : 0)) % 6], 6.45, y + .2, -3.5 + i * .44, .12, .12, .32); tube(white, 6.45, y + .39, -3.5 + i * .44, .1, .1, .07); } }

  // The guests' round table with a checked cloth, plates and candle.
  const [gx, gz] = C.guests; tube(wood, gx, .45, gz, .1, .3, .9, 10); tube(red, gx, .92, gz, .95, .95, .05, 24); tube(white, gx, .93, gz, .78, .78, .05, 24); for (const s of [-1, 1]) { tube(0x8ac4e8, gx + s * .42, .975, gz - .3, .24, .2, .04, 16); tube(0xffe0b0, gx + s * .15, 1.06, gz + .3, .07, .06, .2, 8); } tube(green, gx, 1.08, gz, .07, .1, .26, 8); mesh(round, glow(sun), gx, 1.28, gz, .045, .09, .045, room);
  for (const [x, z] of [[gx - .65, gz - .85], [gx + .75, gz - .85]]) { block(wood, x, .47, z, .56, .08, .56); block(wood, x, .95, z - .26, .56, .9, .07); for (const a of [-1, 1]) for (const b of [-1, 1]) block(wood, x + a * .22, .23, z + b * .22, .07, .46, .07); }

  // The vegetable basket, the giant pepper mill, the order bell on its counter.
  const [vx, vz] = C.basket, basket = addGroup(THREE, scene, 'Vegetable basket', vx, 0, vz); tube(0xd8a058, 0, .28, 0, .72, .56, .56, 14, basket); mesh(new THREE.TorusGeometry(.72, .06, 6, 18).rotateX(Math.PI / 2), matte(wood), 0, .56, 0, 1, 1, 1, basket);
  const vegetables = Array.from({ length: 9 }, (_, i) => { const a = i * 2.4, r = i ? .2 + i % 3 * .14 : 0, one = addGroup(THREE, basket, 'Vegetable', Math.sin(a) * r, .66, Math.cos(a) * r); if (i % 4 === 0) { ball(tomato, 0, 0, 0, .19, .17, .19, one); ball(leaf, 0, .16, 0, .09, .03, .09, one); } else if (i % 4 === 1) { mesh(new THREE.ConeGeometry(.1, .5, 8).rotateX(Math.PI), matte(0xff8a2a), 0, .02, 0, 1, 1, 1, one); ball(leaf, 0, .32, 0, .1, .12, .1, one); } else if (i % 4 === 2) { ball(0x5ab84a, 0, 0, 0, .15, .19, .15, one); block(0x3a7a3a, 0, .21, 0, .04, .1, .04, one); } else { ball(0x8a4ab0, 0, .04, 0, .13, .23, .13, one); ball(green, 0, .25, 0, .1, .05, .1, one); } return one; });
  const [mx, mz] = C.mill, mill = addGroup(THREE, scene, 'Pepper mill', mx, 0, mz); tube(wood, 0, .1, 0, .34, .38, .2, 14, mill); tube(0xa86a3c, 0, .5, 0, .2, .32, .62, 14, mill); tube(0xa86a3c, 0, .95, 0, .3, .2, .3, 14, mill); const crank = addGroup(THREE, mill, 'Mill top', 0, 1.12, 0); ball(wood, 0, .12, 0, .3, .2, .3, crank); ball(sun, 0, .36, 0, .09, .09, .09, crank); block(dark, .22, .34, 0, .44, .05, .07, crank); ball(red, .44, .42, 0, .08, .1, .08, crank);
  const [bx, bz] = C.bell, counter = addGroup(THREE, scene, 'Order bell', bx, 0, bz, -.5); block(green, 0, .5, 0, 1.2, 1, .8, counter); block(wood, 0, 1.03, 0, 1.36, .08, .94, counter); const bell = addGroup(THREE, counter, 'Bell', 0, 1.1, 0); mesh(new THREE.SphereGeometry(.32, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), matte(sun), 0, .02, 0, 1, 1, 1, bell); tube(dark, 0, 0, 0, .36, .38, .05, 16, bell); ball(dark, 0, .37, 0, .07, .07, .07, bell); block(white, -.42, 1.2, .2, .26, .3, .02, counter).rotation.x = -.3;

  const steam = createInstances(THREE, scene, 'Steam', new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff }), 20);
  const fan = mesh(box, matte(wood), 0, H - .75, 1.2, 2.8, .05, .3, room), fan2 = mesh(box, matte(wood), 0, H - .75, 1.2, .3, .05, 2.8, room); fan.name = fan2.name = 'Ceiling fan'; tube(dark, 0, H - .5, 1.2, .06, .1, .6, 8);
  const cars = [createVehicle(THREE, scene, kit, 'car', { x: -20, z: -11.2, yaw: Math.PI / 2 }), createVehicle(THREE, scene, kit, 'van', { x: 20, z: -9.6, yaw: -Math.PI / 2 })], birds = createBirds(THREE, scene, { radius: 26, height: 15 });
  const taps = Object.fromEntries([['oven', 'fire'], ['pots', 'lids'], ['pans', 'clang'], ['basket', 'boing'], ['mill', 'grind'], ['bell', 'orderBell']].map(([id, cue]) => [id, createReaction(() => sound(cue))]));
  const target = (id, object, radius, y) => ({ id, object, hit: createHitBox(THREE, object, { radius, y, name: `${object.name} hit area` }), onTap: taps[id].onTap });
  let time = 0, burn = 0, turn = 0;
  const kitchen = {
    /** Driven by the scene: how hot the oven burns, the bell, and steam from the pizza at `hot` (x, y, z). */
    fire: 0, ring: 0, steam: 0, hot: [0, 0, 0],
    targets: [target('oven', oven, 1.6, 1.6), target('pots', stove, 1.2, 1.2), target('pans', rail, 1.3, -.4), target('basket', basket, .85, .6), target('mill', mill, .75, .8), target('bell', counter, .8, 1)],
    update(dt) {
      const k = Object.fromEntries(Object.entries(taps).map(([id, tap]) => [id, tap.step(dt)])), fire = Math.max(kitchen.fire, k.oven); time += dt; burn += dt * (4 + 4 * fire); hot.emissiveIntensity = .7 + .5 * fire + .12 * Math.sin(burn);
      for (let i = 0; i < 8; i++) { const x = (i - 3.5) * .15, s = (.5 + .6 * fire) * (.75 + .25 * Math.sin(burn * 1.3 + i * 2.2)) * (1 - Math.abs(x) * .7); flames.setMatrixAt(i, matrix.makeScale(.8 + .4 * fire, s, .5).setPosition(x, 1.09, 1.24)); } flames.instanceMatrix.needsUpdate = true;
      lids.forEach((lid, i) => { const hop = Math.sin(time * 5.5 + i * 1.7) ** 2; lid.position.y = 1.07 + [.42, .56, .36][i] + hop * (.03 + .26 * k.pots); lid.rotation.z = .16 * k.pots * Math.sin(time * 5.5 + i); });
      pans.forEach((pan, i) => { pan.rotation.z = .03 * Math.sin(time * 1.2 + i) + .4 * k.pans * Math.sin(time * 4.2 - i * .5); });
      vegetables.forEach((one, i) => { one.position.y = .66 + .55 * k.basket * Math.sin(time * 4.6 + i * .8) ** 2; one.rotation.z = .3 * k.basket * Math.sin(time * 4 + i); });
      turn += dt * 5 * k.mill; crank.rotation.y = turn; const ring = Math.max(kitchen.ring, k.bell); bell.rotation.z = .16 * ring * Math.sin(time * 7); bell.position.y = 1.1 + .05 * ring * Math.sin(time * 7) ** 2; fan.rotation.y = fan2.rotation.y = time * 1.4;
      for (let i = 0; i < 20; i++) { const u = (time * .32 + i * .37) % 1, own = i < 12, a = own ? .5 + .5 * k.pots : kitchen.steam, [x, y, z] = own ? [sx + (i % 3 - 1) * .78, 1.7, sz] : kitchen.hot; steam.setMatrixAt(i, matrix.makeScale(...Array(3).fill(Math.max(.001, .13 * a * Math.sin(u * Math.PI)))).setPosition(x + .16 * Math.sin(time + i * 2.1) + (own ? 0 : .4 * Math.sin(i * 2.4)), y + u * 1.3, z + (own ? 0 : .35 * Math.cos(i * 2.4)))); } steam.instanceMatrix.needsUpdate = true;
      cars[0].object.position.x = (time * 3.4 + 14) % 68 - 34; cars[1].object.position.x = 34 - (time * 2.8 + 30) % 68; for (const car of cars) car.update(dt); birds.update(dt);
    },
    reset() { for (const tap of Object.values(taps)) tap.reset(); time = burn = turn = 0; Object.assign(kitchen, { fire: 0, ring: 0, steam: 0 }); for (const car of cars) car.reset(); birds.reset(); kitchen.update(0); },
  };
  kitchen.reset();
  return kitchen;
}
