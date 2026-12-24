import { addGroup } from '../../core/geometry.js';
import { MILKWEEDS, PLANT } from './milkweed.js';
import { TAU, chance, createInstances, lambert, shapeOf } from './props.js';

// The garden as an insect sees it: grass as tall as trees, flowers like towers, a fence
// like a mountain range and a house far away. Everything tall stays outside CLEAR, the
// ring the camera turns in.
export const CLEAR = 8.7;
/** The soft bumps of the lawn; things stand at this height. */
export const groundAt = (x, z) => .2 * Math.sin(x * .42 + .6) * Math.cos(z * .36) + .1 * Math.sin(z * .9 + x * .3) + Math.max(0, Math.hypot(x, z) - 14) * .035;

/** Flowers: x, z, height, size, kind. */
export const FLOWERS = Object.freeze([
  [5, -8.4, 4.7, 1.5, 'pink'], [-6.4, -8.2, 6.2, 1.25, 'daisy'], [1.4, -11.5, 7.4, 1.5, 'poppy'], [-2.6, -13.6, 5.6, 1.2, 'blue'], [9.4, -6.2, 6.6, 1.3, 'daisy'], [15.5, -4.5, 7.6, 1.6, 'gold'],
  [10.4, 3.4, 5.8, 1.2, 'poppy'], [9.2, 8.4, 6.8, 1.4, 'daisy'], [4.4, 11.4, 5.4, 1.3, 'blue'], [-1.2, 10.4, 6.4, 1.35, 'gold'], [-6.2, 10.8, 7.4, 1.5, 'daisy'], [-11.6, 5.8, 5.6, 1.2, 'pink'],
  [-10.8, -2.4, 7, 1.4, 'poppy'], [-15.6, -5.6, 6, 1.5, 'gold'], [-15, 1.8, 7.8, 1.5, 'blue'], [1.8, 15.2, 7.8, 1.6, 'pink'], [15.4, 12.4, 7, 1.5, 'daisy'], [7.4, -14.4, 6.8, 1.5, 'gold'], [-9, -15, 7.4, 1.5, 'pink'], [-8.4, 16, 6.6, 1.5, 'poppy'],
]);
const KINDS = Object.freeze({ daisy: [0xffffff, 0xffc93a, 14, .2], poppy: [0xff5a4a, 0x4a3040, 7, .42], blue: [0x7a9cff, 0xffe27a, 11, .24], gold: [0xffc83c, 0xa8602c, 13, .22], pink: [0xff9ccc, 0xffe48a, 9, .32] });
export const PERCH = Object.freeze([FLOWERS[0][0], FLOWERS[0][2] + .75, FLOWERS[0][1]]); // where Mila's mother rests
export const CAN = Object.freeze([-14, -17]);

/** What the camera must clear at (x, z): the lawn inside the ring, flowers and grass outside it. */
export const gardenGround = (x, z) => {
  const r = Math.hypot(x, z), base = Math.max(0, groundAt(x, z));
  if (r > CLEAR) return FLOWERS.some(([fx, fz, , size]) => Math.hypot(x - fx, z - fz) < size + .6) || MILKWEEDS.some(([mx, mz]) => Math.hypot(x - mx, z - mz) < 2.6) ? 10 : 6.6;
  return base;
};
const inWay = (x, z, gap = 0) => FLOWERS.some(([fx, fz]) => Math.hypot(x - fx, z - fz) < .5 + gap) || MILKWEEDS.some(([mx, mz]) => Math.hypot(x - mx, z - mz) < .6 + gap) || Math.hypot(x - CAN[0], z - CAN[1]) < 4.6 + gap;

/** Far away on every side: a white fence, trees, a house with a red roof. */
export function createFar(THREE, land, kit) {
  const { mesh, box, matte } = kit;
  const pickets = 64, fence = createInstances(THREE, land, 'Fence', new THREE.BoxGeometry(2.1, 13, .5).translate(0, 6.5, 0), matte(0xfaf6ec), pickets), points = createInstances(THREE, land, 'Fence points', new THREE.ConeGeometry(1.48, 1.7, 4).rotateY(Math.PI / 4).scale(1, 1, .24), matte(0xfaf6ec), pickets);
  for (let i = 0; i < pickets; i++) { const a = i / pickets * TAU, x = Math.sin(a) * 41, z = Math.cos(a) * 41; fence.put(i, [x, 0, z], 1, [0, a, 0]); points.put(i, [x, 13.8, z], 1, [0, a, 0]); }
  for (const y of [4.4, 9.6]) mesh(new THREE.TorusGeometry(41.6, .42, 4, 64).rotateX(Math.PI / 2), matte(0xe8e0d0), 0, y, 0, 1, 1, 1, land);
  const trees = Array.from({ length: 22 }, (_, i) => { const a = (i + .4 * chance(i + 700)) / 22 * TAU, r = 56 + 9 * chance(i + 720); return [Math.sin(a) * r, Math.cos(a) * r, 15 + 8 * chance(i + 740)]; }).filter(([x, z]) => Math.hypot(x + 20, z + 52) > 17);
  const trunks = createInstances(THREE, land, 'Tree trunks', new THREE.CylinderGeometry(.8, 1.2, 1, 7).translate(0, .5, 0), matte(0x8a6448), trees.length), crowns = createInstances(THREE, land, 'Tree crowns', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffffff), trees.length * 4), leaves = [0x6aae5a, 0x82c066, 0x5a9e5e, 0x9cce78];
  trees.forEach(([x, z, h], i) => { trunks.put(i, [x, 0, z], [1, h, 1]); [[0, 1.1, 0, 6.4], [-4, .92, 1, 4.6], [4, .95, -1, 4.8], [.6, 1.34, .6, 4.4]].forEach(([dx, up, dz, s], n) => { crowns.put(i * 4 + n, [x + dx, h * up, z + dz], [s, s * .85, s]); crowns.color(i * 4 + n, leaves[(i + n) % 4]); }); });
  const house = addGroup(THREE, land, 'Far house', -20, 0, -52, .36), put = (tint, x, y, z, w, h, d) => mesh(box, matte(tint), x, y, z, w, h, d, house);
  put(0xffeccc, 0, 11, 0, 22, 22, 14); mesh(new THREE.CylinderGeometry(1.2, 13.4, 10, 4).rotateY(Math.PI / 4), matte(0xd8604a), 0, 27, 0, 1.2, 1, .85, house); put(0xb8503c, 6, 31, 0, 2.4, 7, 2.4);
  for (const [x, y] of [[-6, 17], [6, 17], [-6, 8], [6, 8]]) { put(0xffffff, x, y, 7.1, 4.6, 5, .3); put(0x9cd8f4, x, y, 7.3, 3.8, 4.2, .3); put(0xffffff, x, y, 7.5, .3, 4.2, .3); }
}

/** `keep` lists more spots [x, z, radius] where a scene puts its own things: no grass there. */
export function createGarden(THREE, scene, kit, { keep = [] } = {}) {
  const { mesh, box, matte } = kit, land = addGroup(THREE, scene, 'Garden'), color = new THREE.Color();

  // The lawn: patches of many greens, brown earth round the milkweed, never one flat colour.
  const greens = [0x3c7434, 0x47863a, 0x54963e, 0x629e44, 0x35682f].map(hex => new THREE.Color(hex)), earth = [0x80573a, 0x946a44, 0x6a4830].map(hex => new THREE.Color(hex)), corners = [], colors = [];
  const tile = (x, z, cell) => [[[x, z], [x, z + cell], [x + cell, z + cell]], [[x, z], [x + cell, z + cell], [x + cell, z]]].forEach((face, n) => {
    const seed = Math.round((x + 80) * 91 + (z + 80) * 7) + n, patch = .5 + .25 * Math.sin(x * .33 + 1.6 * Math.sin(z * .24)) + .25 * Math.sin(z * .41 - x * .17), at = Math.max(0, Math.min(3.99, patch * 3.2 + chance(seed) * .9)), low = Math.floor(at);
    color.copy(greens[low]).lerp(greens[low + 1], at - low);
    const bare = Math.max(0, Math.min(1, 1.5 - Math.hypot(x + 1.4, z) / 4.6 + .5 * Math.sin(x * 1.3) * Math.cos(z * 1.1)));
    // Patches of bare soil all over, so that leaves and grass stand out against them.
    const dirt = Math.max(0, Math.min(1, (Math.sin(x * .55 + 2 * Math.sin(z * .21)) * Math.cos(z * .47 - x * .13) - .25) * 3));
    color.lerp(earth[seed % 3], Math.max(bare, dirt) * .9);
    for (const [px, pz] of face) { corners.push([px, groundAt(px, pz), pz]); colors.push(color.r, color.g, color.b); }
  });
  for (let x = -12; x < 12; x += 1.2) for (let z = -12; z < 12; z += 1.2) tile(+x.toFixed(1), +z.toFixed(1), 1.2);
  for (let x = -72; x < 72; x += 4) for (let z = -72; z < 72; z += 4) if (Math.hypot(x + 2, z + 2) < 72 && !(x >= -12 && x < 12 && z >= -12 && z < 12)) tile(x, z, 4);
  const lawn = shapeOf(THREE, corners); lawn.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  mesh(lawn, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 0, 0, 0, 1, 1, 1, land).name = 'Lawn';

  // Grass: short tufts inside the ring, a tall forest of blades outside it.
  const blade = [], width = n => .09 * (1 - n ** 2) + .004, lean = n => .32 * n * n;
  for (let i = 0; i < 4; i++) { const a = i / 4, b = (i + 1) / 4, p = [[-width(a), a, lean(a)], [width(a), a, lean(a)], [width(b), b, lean(b)], [-width(b), b, lean(b)]]; blade.push(p[0], p[1], p[2], p[0], p[2], p[3]); }
  const grassGreens = [0x3f8a30, 0x4f9a36, 0x2f7028, 0x62a63c, 0x35752f], grass = [], add = (r0, r1, count, h0, h1, thick, seed) => {
    for (let i = 0; i < count; i++) {
      const r = Math.sqrt(r0 * r0 + (r1 * r1 - r0 * r0) * chance(seed + i)), a = i * 2.39996 + chance(seed + i * 3), x = Math.sin(a) * r, z = Math.cos(a) * r;
      if (!inWay(x, z) && !keep.some(([kx, kz, near]) => Math.hypot(x - kx, z - kz) < near) && Math.hypot(x - PLANT.x, z - PLANT.z) > .8) grass.push([x, z, h0 + (h1 - h0) * chance(seed + i * 7), thick * (.8 + .5 * chance(seed + i * 11)), chance(seed + i * 13) * TAU]);
    }
  };
  add(2, CLEAR, 420, .25, .9, .7, 1); add(CLEAR + .5, 15, 460, 1.6, 5, 1.9, 5001); add(15, 34, 900, 3, 7, 3, 9001);
  const blades = createInstances(THREE, land, 'Grass', shapeOf(THREE, blade), new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide }), grass.length);
  grass.forEach(([x, z, h, thick, yaw], i) => { blades.put(i, [x, groundAt(x, z) - .05, z], [thick, h, h * .8], [0, yaw, 0]); blades.color(i, grassGreens[i % 5]); });

  // Clover, pebbles and fallen petals on the ground.
  const clovers = Array.from({ length: 60 }, (_, i) => { const r = 3.2 + 8 * chance(i + 300), a = i * 2.39996; return [Math.sin(a) * r, Math.cos(a) * r, .35 + .5 * chance(i + 340)]; }).filter(([x, z]) => Math.hypot(x - PLANT.x, z) > 1.2);
  const leaflets = createInstances(THREE, land, 'Clover', new THREE.IcosahedronGeometry(1, 1), matte(0x3f8c42), clovers.length * 3), stems = createInstances(THREE, land, 'Clover stems', new THREE.CylinderGeometry(.03, .04, 1, 5).translate(0, .5, 0), matte(0x8cc868), clovers.length);
  clovers.forEach(([x, z, h], i) => { const y = groundAt(x, z); stems.put(i, [x, y, z], [1, h, 1]); for (let n = 0; n < 3; n++) { const a = n / 3 * TAU + i; leaflets.put(i * 3 + n, [x + Math.sin(a) * .2, y + h, z + Math.cos(a) * .2], [.17, .035, .19], [.18, a, 0]); } });
  const pebbles = createInstances(THREE, land, 'Pebbles', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xffffff), 70), stone = [0xb8b4ac, 0xd4ccc0, 0x9a94a0, 0xc8b090];
  for (let i = 0; i < 70; i++) { const r = 1.6 + 10 * chance(i + 500), a = i * 2.39996 + 1, x = Math.sin(a) * r, z = Math.cos(a) * r, s = .1 + .3 * chance(i + 540) ** 2; pebbles.put(i, [x, groundAt(x, z) + s * .2, z], [s * 1.3, s * .8, s], [0, i, 0]); pebbles.color(i, stone[i % 4]); }

  // Flowers that nod in the breeze.
  const petalCount = FLOWERS.reduce((sum, [, , , , kind]) => sum + KINDS[kind][2], 0), petals = createInstances(THREE, land, 'Flower petals', new THREE.IcosahedronGeometry(1, 1).translate(0, 0, .98), lambert(THREE, 0xffffff), petalCount);
  const hearts = createInstances(THREE, land, 'Flower hearts', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffffff), FLOWERS.length), stalks = createInstances(THREE, land, 'Flower stalks', new THREE.CylinderGeometry(.11, .16, 1, 7).translate(0, .5, 0), matte(0x66ae4a), FLOWERS.length);
  const greenery = createInstances(THREE, land, 'Flower leaves', new THREE.IcosahedronGeometry(1, 1).translate(0, 0, .95), matte(0x5aa848), FLOWERS.length * 3);
  let p = 0;
  FLOWERS.forEach(([x, z, h, size, kind], i) => {
    const [tint, heart, count] = KINDS[kind]; hearts.color(i, heart);
    for (let n = 0; n < count; n++) { color.set(tint).lerp(new THREE.Color(0xffffff), n % 2 * .16); petals.color(p++, color); }
    for (let n = 0; n < 3; n++) greenery.put(i * 3 + n, [x, groundAt(x, z) + h * (.14 + .15 * n), z], [.3, .05, .95 - .12 * n], [-.5, i + n * 2.3, 0]);
  });
  function nod(time) {
    let n = 0;
    FLOWERS.forEach(([x, z, h, size, kind], i) => {
      const [, , count, broad] = KINDS[kind], base = groundAt(x, z), still = i === 0 ? .2 : 1, tx = .035 * still * Math.sin(time * .8 + i * 1.7), tz = .035 * still * Math.sin(time * .66 + i * 2.3), top = [x - Math.sin(tz) * h, base + h, z + Math.sin(tx) * h];
      stalks.put(i, [x, base, z], [size * .8, h, size * .8], [tx, 0, tz]); hearts.put(i, [top[0], top[1] + .05, top[2]], [size * .3, size * .2, size * .3]);
      for (let k = 0; k < count; k++) petals.put(n++, top, [size * broad * .62, size * .055, size * .5], [-.22 - .05 * (k % 2), k / count * TAU, 0]);
    });
  }

  createFar(THREE, land, kit);

  // Dandelion seeds and little butterflies drift by.
  const fluff = createInstances(THREE, land, 'Drifting seeds', new THREE.IcosahedronGeometry(.09, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), 26);
  const flutters = [[0xffe45a, 11, 6.4, .16, 0], [0xffffff, 13, 8, -.13, 2], [0x9cc4ff, 10.5, 7.4, .14, 4], [0xffb0d8, 16, 9.6, -.1, 1]].map(([tint, r, y, speed, start]) => {
    const one = addGroup(THREE, land, 'Little butterfly'), look = lambert(THREE, tint, { side: THREE.DoubleSide, emissive: 0x2a2a2a });
    const wings = [-1, 1].map(s => { const wing = addGroup(THREE, one, 'Little wing'); for (const [x, z, w] of [[.3, .13, .32], [.24, -.2, .24]]) mesh(new THREE.CircleGeometry(1, 7).rotateX(-Math.PI / 2), look, s * x, 0, z, w, 1, w, wing); return { wing, s }; });
    mesh(kit.round, matte(0x4a3a3a), 0, 0, 0, .05, .05, .24, one);
    return { one, wings, r, y, speed, start };
  });
  let time = 0;
  const garden = {
    object: land,
    update(dt) {
      time += dt; nod(time);
      for (let i = 0; i < 26; i++) { const a = i * 2.39996 + time * (.03 + .02 * chance(i)), r = 9.4 + 8 * chance(i + 60); fluff.put(i, [Math.sin(a) * r, 3 + 7 * chance(i + 90) + .7 * Math.sin(time * .5 + i), Math.cos(a) * r]); }
      for (const { one, wings, r, y, speed, start } of flutters) { const a = start + time * speed; one.position.set(Math.sin(a) * r, y + .8 * Math.sin(time * .9 + start), Math.cos(a) * r); one.rotation.y = a + Math.sign(speed) * Math.PI / 2; for (const { wing, s } of wings) wing.rotation.z = s * (.4 + .7 * Math.sin(time * 8 + start)); }
    },
    reset() { time = 0; garden.update(0); },
  };
  garden.reset();
  return garden;
}
