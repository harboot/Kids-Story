import { addGroup } from '../../core/geometry.js';
import { groundAt } from './garden.js';
import { MILKWEEDS, PLANT } from './milkweed.js';
import { TAU, chance, createInstances, lambert, shapeOf } from './props.js';

// Scene 10 is by a quiet lake at twilight, not in the garden of scene 1: bare sandy soil and
// dark grass, a wide lake with lotus and reeds, blue hills, a big moon, stars and fireflies.
export const LAKE = Object.freeze({ x: 4, z: -33, rx: 30, rz: 15, level: -.35 });
const inLake = (x, z) => Math.hypot((x - LAKE.x) / LAKE.rx, (z - LAKE.z) / LAKE.rz);
/** Height of the land: that of the garden near the plant, sinking under the water of the lake. */
export const lakeGround = (x, z) => groundAt(x, z) - Math.max(0, Math.min(1, (1.12 - inLake(x, z)) * 5)) * 2.4;
export const POND_PADS = Object.freeze([[-7, -23.5, 1.5], [-3.6, -26, 1.1], [1, -22.4, 1.3], [8.4, -24, 1.7], [12.4, -27.5, 1.2], [-12, -28, 1.4], [5, -30, 1], [-1, -33, 1.6]]);

export function createLakeside(THREE, scene, kit, { keep = [] } = {}) {
  const { mesh, round, matte } = kit, land = addGroup(THREE, scene, 'Lakeside'), color = new THREE.Color();
  // The ground: dark grass with wide patches of bare soil, and sand along the water.
  const greens = [0x2f6440, 0x39734a, 0x45824a, 0x2a5a3c].map(hex => new THREE.Color(hex)), soil = [0x8a5e46, 0x9a6e50, 0x74503e].map(hex => new THREE.Color(hex)), sand = new THREE.Color(0xd8b284), corners = [], colors = [];
  const tile = (x, z, cell) => [[[x, z], [x, z + cell], [x + cell, z + cell]], [[x, z], [x + cell, z + cell], [x + cell, z]]].forEach((face, n) => {
    const seed = Math.abs(Math.round((x + 80) * 91 + (z + 80) * 7)) + n, patch = .5 + .5 * Math.sin(x * .29 + 1.5 * Math.sin(z * .23)), cx = x + cell / 2, cz = z + cell / 2;
    color.copy(greens[Math.min(3, Math.floor(patch * 2.6 + chance(seed) * 1.4))]);
    const dirt = Math.max(0, Math.min(1, (Math.sin(cx * .5 + 2 * Math.sin(cz * .2)) * Math.cos(cz * .46 - cx * .12) - .05) * 2.4)), near = Math.max(0, Math.min(1, 1.6 - Math.hypot(cx + 1.4, cz) / 4.4));
    color.lerp(soil[seed % 3], Math.max(dirt, near) * .92);
    if (inLake(cx, cz) < 1.28) color.lerp(sand, .9);
    for (const [px, pz] of face) { corners.push([px, lakeGround(px, pz), pz]); colors.push(color.r, color.g, color.b); }
  });
  for (let x = -12; x < 12; x += 1.2) for (let z = -12; z < 12; z += 1.2) tile(+x.toFixed(1), +z.toFixed(1), 1.2);
  for (let x = -72; x < 72; x += 3) for (let z = -72; z < 72; z += 3) if (Math.hypot(x + 2, z + 2) < 74 && !(x >= -12 && x < 12 && z >= -12 && z < 12)) tile(x, z, 3);
  const floor = shapeOf(THREE, corners); floor.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  mesh(floor, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 0, 0, 0, 1, 1, 1, land).name = 'Shore';

  // The water, with the light of the moon lying on it.
  mesh(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x5a6cc0, emissive: 0x262a5c }), LAKE.x, LAKE.level, LAKE.z, LAKE.rx * 1.05, 1, LAKE.rz * 1.05, land).name = 'Lake water';
  const GLINTS = 40, glints = createInstances(THREE, land, 'Moon glints', new THREE.IcosahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xfff0c0 }), GLINTS);

  // Lotus pads and flowers.
  POND_PADS.forEach(([x, z, r], i) => {
    mesh(new THREE.CircleGeometry(1, 16, .3, TAU - .6).rotateX(-Math.PI / 2), matte(i % 2 ? 0x4a9a5a : 0x5aaa60), x, LAKE.level + .06, z, r, 1, r, land);
    if (i % 2 === 0) { for (let n = 0; n < 8; n++) { const a = n / 8 * TAU; mesh(round, matte(n % 2 ? 0xffb0d0 : 0xff8abc), x + Math.sin(a) * .38, LAKE.level + .4, z + Math.cos(a) * .38, .22, .5, .22, land).rotation.set(Math.cos(a) * .6, 0, -Math.sin(a) * .6); } mesh(round, matte(0xffd850), x, LAKE.level + .45, z, .24, .2, .24, land); }
  });

  // Reeds and cattails at the water's edge, dark grass on land.
  const reeds = Array.from({ length: 240 }, (_, i) => { const a = i * 2.39996, k = 1.04 + .16 * chance(i + 20); return [LAKE.x + Math.sin(a) * LAKE.rx * k, LAKE.z + Math.cos(a) * LAKE.rz * k]; }).filter(([x, z]) => Math.hypot(x, z) > 13 && Math.hypot(x, z) < 62);
  const stalks = createInstances(THREE, land, 'Reeds', new THREE.ConeGeometry(.12, 1, 4).translate(0, .5, 0), lambert(THREE, 0x6a9a50), reeds.length), heads = createInstances(THREE, land, 'Cattails', new THREE.CylinderGeometry(.17, .17, .9, 6), matte(0x7a4a34), Math.ceil(reeds.length / 3));
  reeds.forEach(([x, z], i) => { const y = lakeGround(x, z), h = 1.4 + 2.2 * chance(i + 60); stalks.put(i, [x, y, z], [1, h, 1], [.12 * Math.sin(i), 0, .12 * Math.cos(i * 1.7)]); if (i % 3 === 0) heads.put(i / 3, [x, y + h * .92, z], 1); });
  const busy = [...MILKWEEDS.map(([x, z]) => [x, z, .8]), [PLANT.x, PLANT.z, 1], ...keep];
  const tufts = Array.from({ length: 620 }, (_, i) => { const r = 3 + 27 * Math.sqrt(chance(i + 400)), a = i * 2.39996; return [Math.sin(a) * r, Math.cos(a) * r, r]; }).filter(([x, z]) => inLake(x, z) > 1.3 && !busy.some(([kx, kz, near]) => Math.hypot(x - kx, z - kz) < near));
  const blades = createInstances(THREE, land, 'Grass', new THREE.ConeGeometry(.11, 1, 4).translate(0, .5, 0), lambert(THREE, 0xffffff), tufts.length);
  tufts.forEach(([x, z, r], i) => { blades.color(i, [0x34783c, 0x458c44, 0x2a6434, 0x5a9a4a][i % 4]); blades.put(i, [x, groundAt(x, z) - .05, z], [1, r < 9 ? .3 + .5 * chance(i) : 1.2 + 2.4 * chance(i), 1], [.3 * Math.sin(i), i, .3 * Math.cos(i * 2.1)]); });

  // Stones on the sand, then dark trees to the sides and blue hills beyond the water.
  const stones = createInstances(THREE, land, 'Pebbles', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xffffff), 60);
  for (let i = 0; i < 60; i++) { const r = 2 + 10 * chance(i + 500), a = i * 2.39996 + 1, x = Math.sin(a) * r, z = Math.cos(a) * r, s = .12 + .4 * chance(i + 540) ** 2; stones.put(i, [x, groundAt(x, z) + s * .2, z], [s * 1.3, s * .8, s], [0, i, 0]); stones.color(i, [0x8c84a0, 0xb4aab8, 0x6e6684][i % 3]); }
  [[-44, -20, 15], [-38, -38, 19], [40, -26, 17], [46, -6, 14], [-48, 6, 15], [-34, 34, 17], [2, 48, 15], [36, 30, 18], [44, -40, 13]].forEach(([x, z, h], i) => { const y = groundAt(x, z); mesh(new THREE.CylinderGeometry(.5, .8, h * .5, 6), matte(0x4a3440), x, y + h * .25, z, 1, 1, 1, land); [[0, .55, 6], [0, .78, 4.8], [0, .98, 3.2]].forEach(([, up, s], n) => mesh(new THREE.ConeGeometry(1, 1.4, 8), matte((i + n) % 2 ? 0x2a5a52 : 0x336a5a), x, y + h * up, z, s, s, s, land)); });
  [[-52, -62, 26, 15], [-20, -70, 30, 21], [16, -68, 28, 13], [48, -58, 27, 18]].forEach(([x, z, r, h], i) => mesh(new THREE.ConeGeometry(1, 1, 7), lambert(THREE, i % 2 ? 0x5a5aa0 : 0x6c68ac, { emissive: 0x1c1a3c }), x, h / 2 - 1, z, r, h, r, land).name = 'Far hill');

  // A big pale moon over the hills, stars, and fireflies over the grass.
  const face = tint => new THREE.MeshBasicMaterial({ color: tint, fog: false, depthWrite: false }), moon = addGroup(THREE, land, 'Evening moon', 22, 30, -78);
  mesh(new THREE.CircleGeometry(6, 30), face(0xfff6d0), 0, 0, 0, 1, 1, 1, moon).renderOrder = -1;
  for (const [x, y, r] of [[-1.8, 1.4, 1.1], [1.6, -.8, 1.4], [-.6, -2.4, .8]]) mesh(new THREE.CircleGeometry(r, 14), face(0xeadfb8), x, y, .05, 1, 1, 1, moon);
  const STARS = 110, stars = createInstances(THREE, land, 'Stars', new THREE.OctahedronGeometry(.3, 0), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), STARS);
  const FLIES = 34, flies = createInstances(THREE, land, 'Fireflies', new THREE.IcosahedronGeometry(.1, 0), new THREE.MeshBasicMaterial({ color: 0xfff48a }), FLIES);
  let time = 0;
  const lake = {
    update(dt) {
      time += dt;
      for (let i = 0; i < GLINTS; i++) glints.put(i, [LAKE.x + 8 + 3 * Math.sin(i * 2.7) * (1 + i / GLINTS), LAKE.level + .04, LAKE.z - 11 + i * .55], [Math.max(.001, .5 + .4 * Math.sin(time * 1.6 + i * 1.9)), .02, .08]);
      for (let i = 0; i < STARS; i++) { const a = TAU * chance(i + 3), up = .2 + .78 * chance(i + 900), side = Math.sqrt(1 - up * up); stars.put(i, [Math.sin(a) * side * 88, up * 88, Math.cos(a) * side * 88], (.5 + .6 * chance(i + 40)) * (.8 + .2 * Math.sin(time * 2 + i))); }
      for (let i = 0; i < FLIES; i++) { const r = 6 + 11 * chance(i + 700), a = i * 2.39996 + time * .06 * (i % 2 ? 1 : -1); flies.put(i, [Math.sin(a) * r, 1 + 5 * chance(i + 720) + .6 * Math.sin(time * .8 + i), Math.cos(a) * r], Math.max(.001, .6 + .6 * Math.sin(time * 2.2 + i * 1.3))); }
    },
    reset() { time = 0; lake.update(0); },
  };
  lake.reset();
  return lake;
}

/** A frog on a lily pad by the shore and a duck paddling on the lake. */
export function addLakeLife(THREE, set, kit) {
  const { mesh, round, matte } = kit, eye = (parent, x, y, z) => { mesh(round, matte(0xffffff), x, y, z, .24, .26, .16, parent); mesh(round, matte(0x1c1820), x, y, z + .14, .12, .15, .06, parent); };
  set.prop('frog', 'Frog', [8.4, LAKE.level + .1, -20.6], -.3, { y: 1, radius: 2.2 }, 'ribbit', object => {
    mesh(new THREE.CircleGeometry(1.9, 16).rotateX(-Math.PI / 2), matte(0x5aaa60), 0, .02, 0, 1, 1, 1, object);
    const frog = addGroup(THREE, object, 'Frog body'), green = matte(0x6cc04a), pale = matte(0xe4f4b0);
    mesh(round, green, 0, .8, 0, 1, .8, .9, frog); mesh(round, pale, 0, .65, .5, .68, .5, .5, frog); mesh(round, green, 0, 1.45, .35, .8, .55, .6, frog);
    for (const s of [-1, 1]) { eye(frog, s * .4, 1.9, .55); mesh(round, green, s * .9, .3, .3, .42, .26, .65, frog); mesh(round, matte(0xff9a90), s * .55, 1.35, .9, .14, .09, .07, frog); }
    mesh(new THREE.TorusGeometry(.28, .045, 4, 12, Math.PI).rotateZ(Math.PI), matte(0x3a6a2a), 0, 1.4, .94, 1, 1, 1, frog);
    return (k, time, phase) => { frog.position.y = 1.5 * k * Math.sin(phase * .5) ** 2; frog.scale.y = 1 + .04 * Math.sin(time * 2.2); };
  });
  set.prop('duck', 'Duck', [-7.5, LAKE.level, -21.5], .5, { y: 1.2, radius: 2.4 }, 'giggle', object => {
    const duck = addGroup(THREE, object, 'Duck body'), white = matte(0xfff6e8), gold = matte(0xffb42e);
    mesh(round, white, 0, .7, -.2, 1.1, .8, 1.5, duck); mesh(round, white, 0, 1.2, -1.4, .4, .45, .5, duck); const head = addGroup(THREE, duck, 'Duck head', 0, 1.9, .9);
    mesh(round, white, 0, 0, 0, .65, .65, .65, head); mesh(round, gold, 0, -.15, .7, .32, .16, .4, head); for (const s of [-1, 1]) { eye(head, s * .28, .16, .5); mesh(round, matte(0xf0e8d8), s * 1, .8, -.3, .24, .5, .95, duck); }
    return (k, time, phase) => { duck.position.set(1.1 * Math.sin(time * .3), .08 * Math.sin(time * 1.5) + .4 * k * Math.sin(phase * .5) ** 2, 0); duck.rotation.z = .1 * k * Math.sin(phase); head.rotation.x = .1 * Math.sin(time) + .5 * k * Math.sin(phase * .6) ** 2; };
  });
}
