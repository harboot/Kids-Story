import { addGroup } from '../../core/geometry.js';
import { createBananas, createPalms } from './plants.js';
import { TAU, chance, createInstances, lambert, shapeOf } from './props.js';

// The country round the village: a road, patchwork rice fields with water that mirrors the
// sky, terraced hills, two blue volcanoes, houses with tiled roofs, palms and bananas.
// Made for scenes 1 to 6: a scene says where its own yard is.
export const ROAD = Object.freeze({ z: 10.6, half: 1.8, end: 58 });
export const HOUSES = Object.freeze([ // x, z, yaw, width, depth, wall, roof
  [-12.6, -10.5, .55, 5, 4, 0xf8e8c8, 0xc8603c], [13, -11, -.5, 5.2, 4.2, 0xbfe0d8, 0xb8503a], [-13.4, 3.6, 1.35, 4.6, 3.8, 0xf4c8a8, 0xa84a38], [14, 3.4, -1.4, 4.8, 3.8, 0xfaf0d8, 0xc8603c],
  [-9, 17.6, 2.9, 5, 4, 0xd4e4f4, 0xb8503a], [7.4, 17.8, 3.3, 4.8, 4, 0xf8dcb8, 0xa84a38],
]);
export const PALMS = Object.freeze([[-9.4, -8.4, 7], [-14.4, -5.8, 8], [9.6, -9.6, 7.6], [14.2, -5.4, 7], [-10.2, 6.4, 6.4], [10.8, 6.2, 6.8], [-14.6, 14.4, 7.4], [-3.6, 15.4, 7.8], [1.6, 17.4, 6.8], [13, 14.6, 7.6], [-6.4, -16.4, 8.2], [6, -17, 7.6], [-20.6, 14.4, 7], [20.6, 14.4, 7.8]]);
export const BANANAS = Object.freeze([[-9.4, -12.6, 1.5], [-10.4, 2.2, 1.35], [-8.7, -4.2, 1.2], [9.4, -6.2, 1.45], [11, 1, 1.3], [16.8, 5.6, 1.4], [-6.2, 13.9, 1.4], [4.4, 14.2, 1.3], [11.6, 15.6, 1.5], [-12.4, 13.8, 1.3], [-3.2, -14, 1.5], [2.6, -14.2, 1.4]]);
/** The rice fields: x, z, width, depth, how far the rice is (0 young .. 1 golden). */
export const FIELDS = Object.freeze([-1, 1].flatMap(side => [18.6, 26.4, 34.2, 42].flatMap((x, i) => [-24.4, -18.2, -12, -5.8, .4, 15.8, 22, 28.2, 34.4].map((z, j) =>
  Object.freeze([side * (z > 12 ? x + 7 : x), z, 7, 5.4, chance(i * 9 + j + (side + 1) * 40)])))).concat([-13.6, -4.6, 4.4, 13.4].flatMap((x, i) => [-23.6, -29.8].map((z, j) => Object.freeze([x, z, 8, 5.4, chance(i * 2 + j + 200)])))).filter(([x, z]) => Math.hypot(x, z) < 52));

/** True where the country is taken (road, houses, fields), for the scattered plants. */
const taken = (x, z, yard) => Math.abs(z - ROAD.z) < ROAD.half + 1 || Math.hypot(x, z + 2) < yard || HOUSES.some(([hx, hz]) => Math.hypot(x - hx, z - hz) < 4) || FIELDS.some(([fx, fz, w, d]) => Math.abs(x - fx) < w / 2 + .3 && Math.abs(z - fz) < d / 2 + .3);

/** A house on a raised floor: [x, z, yaw, width, depth, wall, roof]. */
export function buildHouse(THREE, kit, parent, [x, z, yaw, w, d, wall, roof]) {
  const { mesh, box, matte } = kit;
  const house = addGroup(THREE, parent, 'Village house', x, 0, z, yaw), put = (tint, x, y, z, w, h, d) => mesh(box, matte(tint), x, y, z, w, h, d, house);
  put(0xc8b8a0, 0, .12, .3, w + .8, .3, d + 1.6); put(wall, 0, 1.45, 0, w, 2.5, d); put(0xfffaf0, 0, .4, 0, w + .06, .3, d + .06);
  put(0x8a5a34, 0, 1.2, d / 2 + .02, 1, 1.9, .08); put(0x6a4228, .3, 1.2, d / 2 + .07, .1, .1, .06);
  for (const s of [-1, 1]) { put(0xfffaf0, s * w * .32, 1.6, d / 2 + .02, 1, 1, .08); put(0x9adcf0, s * w * .32, 1.6, d / 2 + .05, .8, .8, .08); put(0x8a5a34, s * w * .32, 1.6, d / 2 + .1, .06, .8, .04); put(0x8a5a34, s * (w / 2 + .2), 1.3, d / 2 + .85, .14, 2.4, .14); }
  const tile = matte(roof), prism = (radius, top, h) => new THREE.CylinderGeometry(top, radius, h, 4).rotateY(Math.PI / 4);
  mesh(prism(.76, .5, .7), tile, 0, 2.9, .3, w + .9, 1, d + 1.9, house); mesh(prism(.5, .12, 1.5), matte(new THREE.Color(roof).multiplyScalar(1.12).getHex()), 0, 3.95, .1, w, 1, d, house);
  return house;
}

/** `yard` is the radius round (0, -2) that a scene keeps for itself. */
export function createVillage(THREE, scene, kit, { yard = 9.4 } = {}) {
  const { mesh, box, matte } = kit, land = addGroup(THREE, scene, 'Village'), color = new THREE.Color();
  const block = (tint, x, y, z, w, h, d, parent = land) => mesh(box, matte(tint), x, y, z, w, h, d, parent);

  // Ground: soft patches of many greens, never one flat colour.
  const greens = [0x74ba54, 0x88c45e, 0x9ed068, 0xb8d874, 0x62aa4c].map(hex => new THREE.Color(hex)), corners = [], colors = [], cell = 2.6;
  for (let i = -23; i < 23; i++) for (let j = -23; j < 23; j++) {
    const x = i * cell, z = j * cell;
    if (Math.hypot(x, z) > 60) continue;
    [[[x, z], [x, z + cell], [x + cell, z + cell]], [[x, z], [x + cell, z + cell], [x + cell, z]]].forEach((face, n) => {
      const patch = .5 + .25 * Math.sin(x * .3 + 1.6 * Math.sin(z * .2)) + .25 * Math.sin(z * .37 - x * .15), at = Math.max(0, Math.min(3.99, patch * 3.2 + chance((i + 40) * 97 + j * 2 + n) * .9)), low = Math.floor(at);
      color.copy(greens[low]).lerp(greens[low + 1], at - low);
      for (const [px, pz] of face) { corners.push([px, -.07, pz]); colors.push(color.r, color.g, color.b); }
    });
  }
  const ground = shapeOf(THREE, corners); ground.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  mesh(ground, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 0, 0, 0, 1, 1, 1, land).name = 'Meadow';

  // The road: asphalt, sandy edges, a broken line.
  block(0xd8c098, 0, -.08, ROAD.z, ROAD.end * 2, .08, ROAD.half * 2 + 1.1); block(0x8c8a90, 0, -.05, ROAD.z, ROAD.end * 2, .08, ROAD.half * 2);
  const lines = createInstances(THREE, land, 'Road lines', new THREE.BoxGeometry(1.5, .02, .12), matte(0xfaf4e4), 30); for (let i = 0; i < 30; i++) lines.put(i, [-56 + i * 3.86, 0, ROAD.z]);

  // Rice fields: a sheet of water between low banks, with rows of rice in it.
  const water = new THREE.MeshLambertMaterial({ color: 0xa4dce6, emissive: 0x2a5a68 }), sheets = createInstances(THREE, land, 'Paddy water', new THREE.BoxGeometry(1, .1, 1), water, FIELDS.length), rows = 8, columns = 9;
  const banks = createInstances(THREE, land, 'Paddy banks', new THREE.BoxGeometry(1, .22, 1), matte(0xa88a58), FIELDS.length), rice = createInstances(THREE, land, 'Paddy rice', new THREE.ConeGeometry(.26, .8, 5).translate(0, .4, 0), matte(0xffffff), FIELDS.length * rows * columns);
  const young = new THREE.Color(0x8ad850), full = new THREE.Color(0x4fae44), gold = new THREE.Color(0xf4c840);
  FIELDS.forEach(([x, z, w, d, age], f) => {
    banks.put(f, [x, -.04, z], [w + .5, 1, d + .5]); sheets.put(f, [x, .05, z], [w, 1, d]);
    for (let i = 0; i < rows; i++) for (let j = 0; j < columns; j++) {
      const n = f * rows * columns + i * columns + j, size = .55 + .6 * age;
      rice.put(n, [x + (j - (columns - 1) / 2) * w / columns, .06, z + (i - (rows - 1) / 2) * d / rows], [size, size * (.9 + .25 * chance(n)), size]);
      if (age < .6) color.copy(young).lerp(full, age / .6); else color.copy(full).lerp(gold, (age - .6) / .4);
      rice.color(n, color);
    }
  });

  // Terraced hills behind the fields, and two volcanoes in the haze.
  for (const [hx, hz, r, steps] of [[-24, -45, 15, 5], [10, -47, 17, 6], [36, -40, 12, 4], [-46, -26, 11, 4], [-34, 48, 14, 5], [22, 50, 15, 5]]) for (let i = 0; i < steps; i++) {
    const size = r * (1 - i / (steps + 1.2));
    mesh(new THREE.CylinderGeometry(size - .5, size, 1.7, 22), matte([0x7cc254, 0x96cc5c, 0x68b24c, 0xb4d468][i % 4]), hx + i * .5, i * 1.6 + .5, hz - i * .4, 1, 1, .8, land);
    mesh(new THREE.CylinderGeometry(size - .75, size - .75, .06, 22), matte(i % 2 ? 0xbce6e0 : 0xd8e88a), hx + i * .5, i * 1.6 + 1.37, hz - i * .4, 1, 1, .8, land);
  }
  const far = lambert(THREE, 0x7fa4c8, { emissive: 0x3a5470, fog: false }), snow = lambert(THREE, 0xa8c4dc, { emissive: 0x50687e, fog: false });
  for (const [x, z, r, h] of [[-30, -78, 34, 27], [24, -82, 28, 21], [70, 44, 30, 20]]) { mesh(new THREE.CylinderGeometry(r * .12, r, h, 18), far, x, h / 2 - 1, z, 1, 1, .5, land); mesh(new THREE.CylinderGeometry(r * .118, r * .3, h * .2, 18), snow, x, h * .9 - .95, z, 1.02, 1, .52, land); }

  // Houses: raised floor, walls, a steep tiled roof with a flat skirt, a small porch.
  for (const house of HOUSES) buildHouse(THREE, kit, land, house);
  const palms = createPalms(THREE, land, kit, PALMS); createBananas(THREE, land, kit, BANANAS);

  // Tufts, flowers and round bushes wherever nothing else stands.
  const spots = (count, seed, near = 9.8, wide = 34) => { const list = []; for (let n = 0; list.length < count && n < count * 14; n++) { const a = chance(seed + n * 2.3) * TAU, r = near + wide * chance(seed + n * 3.7 + 9), x = Math.sin(a) * r, z = Math.cos(a) * r; if (!taken(x, z, yard)) list.push([x, z, .7 + .7 * chance(n + seed)]); } return list; };
  const scatter = (name, geometry, tint, list) => { const plants = createInstances(THREE, land, name, geometry, matte(tint), list.length); list.forEach(([x, z, s], i) => plants.put(i, [x, -.07, z], s)); };
  const blade = new THREE.ConeGeometry(.13, .46, 4).translate(0, .22, 0); scatter('Grass tufts', blade, 0x4f9c48, spots(220, 3)); scatter('Light grass tufts', blade, 0xc4e078, spots(180, 71));
  [0xffffff, 0xffd84a, 0xff7a9a, 0xb48af0].forEach((tint, i) => scatter('Field flowers', new THREE.IcosahedronGeometry(.12, 0).translate(0, .24, 0), tint, spots(60, 140 + i * 60, 9.6, 16)));
  scatter('Bushes', new THREE.IcosahedronGeometry(.8, 1).translate(0, .4, 0), 0x4a9a50, spots(24, 500, 10.4, 26)); scatter('Light bushes', new THREE.IcosahedronGeometry(.6, 1).translate(0, .32, 0), 0x8cc858, spots(24, 640, 10.4, 22));
  return palms;
}

const wingOf = THREE => shapeOf(THREE, [[0, 0, .22], [1, 0, -.1], [0, 0, -.22]]);
/** Pairs of beating wings, all in one instanced mesh; `at(i, time)` gives [x, y, z, yaw]. */
function createFlyers(THREE, scene, name, { count, size, beat, rate, tints, at }) {
  const wings = createInstances(THREE, scene, name, wingOf(THREE), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }), count * 2);
  for (let i = 0; i < count * 2; i++) wings.color(i, tints[(i >> 1) % tints.length]);
  let time = 0, flap = 0;
  const flyers = {
    update(dt) {
      time += dt; flap += dt * rate;
      for (let i = 0; i < count; i++) { const [x, y, z, yaw] = at(i, time), b = beat[0] + beat[1] * Math.sin(flap + i * .7); wings.put(i * 2, [x, y, z], size, [0, yaw, b]); wings.put(i * 2 + 1, [x, y, z], [-size, size, size], [0, yaw, -b]); }
    },
    reset() { time = flap = 0; flyers.update(0); },
  };
  flyers.reset();
  return flyers;
}
/** White egrets flying in a loose line over the fields, and butterflies round the flowers. */
export const createEgrets = (THREE, scene) => createFlyers(THREE, scene, 'Egret wings', { count: 9, size: .8, beat: [.12, .5], rate: 5.5, tints: [0xffffff, 0xf4f4f0],
  at(i, t) { const b = -t * .1 - i * .06, r = 23 + (i % 3) * 1.1; return [Math.sin(b) * r, 9.6 + .5 * Math.sin(t * .6 + i) + i % 2 * .5, Math.cos(b) * r, b - Math.PI / 2]; } });
export const createButterflies = (THREE, scene, spots) => createFlyers(THREE, scene, 'Butterfly wings', { count: 6, size: .17, beat: [.5, .6], rate: 11, tints: [0xffa03a, 0x7ac8f5, 0xffe05a],
  at(i, t) { const [x, z] = spots[i % spots.length], p = t * (.7 + i * .06) + i * 2.1; return [x + .8 * Math.sin(p), 1.2 + .25 * Math.sin(p * 1.7), z + .8 * Math.cos(p * .8), p * .9]; } });
