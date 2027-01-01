import { addGroup } from '../../core/geometry.js';
import { TAU, chance, createInstances, lambert } from './props.js';

// The golden city by the desert: a round paved square, two rings of clay houses with domes and
// wind towers, a palace far away, the dunes, bunting over the square and the people who stroll by.
export const CITY = Object.freeze({ square: 14.6, near: 17.6, far: 25.5, lanes: Object.freeze([12.2, 13.1]), poles: 11.5 });
const CLAY = [0xf0c890, 0xe8b87c, 0xf6d8a8, 0xe4a878, 0xf4cc9c, 0xdcb088], BASE = [0xd09a62, 0xc88c5c, 0xd8a870], RUGS = [[0xb8304a, 0xffc93c], [0x2a6a8a, 0xfff0d0], [0x7a3a6a, 0xf0b030]], DOMES = [0x2aa8a8, 0xf4e4c4, 0x3f88c8, 0xe8a83c, 0x2aa8a8];
/** A point given in a building's own space ([x, y, z], z toward its front) as world coordinates. */
const seen = (spot, x, y, z) => [spot.x + x * Math.cos(spot.yaw) + z * Math.sin(spot.yaw), y, spot.z - x * Math.sin(spot.yaw) + z * Math.cos(spot.yaw)];

/** The doors and windows of the city: an arch one wide and 1.4 high, standing on y = 0. */
function archShape(THREE) {
  const shape = new THREE.Shape(); shape.moveTo(-.5, 0); shape.lineTo(.5, 0); shape.lineTo(.5, .9); shape.absarc(0, .9, .5, 0, Math.PI, false); shape.lineTo(-.5, 0);
  return new THREE.ExtrudeGeometry(shape, { depth: .1, bevelEnabled: false, curveSegments: 7 });
}

/** The sand under and round the city: flat to the last houses, then long ripples up to the dunes. */
function sandGround(THREE) {
  const AROUND = 64, rows = [0, 8, 14, 18, 24, 31, 39, 48, 57, 67, 79, 94, 120], points = [], colors = [], index = [], c = new THREE.Color(), pale = new THREE.Color(0xf4d6a0), deep = new THREE.Color(0xdda766);
  rows.forEach((r, row) => { for (let i = 0; i < AROUND; i++) {
    const a = i / AROUND * TAU, x = Math.sin(a) * r, z = Math.cos(a) * r, far = Math.max(0, Math.min(1, (r - 34) / 30)), wave = Math.sin(x * .16 + z * .09) * Math.cos(z * .13 - x * .05);
    points.push(x, -.08 + 1.3 * far * (wave + .15), z); c.copy(deep).lerp(pale, .5 + .32 * wave * (.35 + far) + .18 * (chance(row * 71 + i) - .5)); colors.push(c.r, c.g, c.b);
  } });
  for (let row = 0; row + 1 < rows.length; row++) for (let i = 0; i < AROUND; i++) { const a = row * AROUND + i, b = row * AROUND + (i + 1) % AROUND; index.push(a, a + AROUND, b, b, a + AROUND, b + AROUND); }
  const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); geometry.setIndex(index); geometry.computeVertexNormals();
  const ground = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true })); ground.name = 'Sand ground'; return ground;
}

function paveSquare(THREE, city, kit) {
  const { mesh, matte } = kit, tiles = [];
  city.add(sandGround(THREE)); // its top is at -.08 in the city
  for (let r = 2, ring = 0; r < CITY.square; r += .96, ring++) {
    const n = Math.round(TAU * r / 1.05), wide = TAU * (r - .46) / n * .985;
    for (let i = 0; i < n; i++) { const a = (i + ring % 2 / 2) / n * TAU; tiles.push({ a, r, wide, ring, i }); }
  }
  const paving = createInstances(THREE, city, 'Paving', new THREE.BoxGeometry(1, .08, .9), matte(0xffffff), tiles.length);
  tiles.forEach(({ a, r, wide, ring, i }, n) => {
    paving.put(n, [Math.sin(a) * r, -.04, Math.cos(a) * r], [wide, 1, 1], [0, a, 0]);
    paving.color(n, ring % 4 === 2 ? (i % 2 ? 0xe09a5c : 0xf8e4bc) : [0xf0d8b0, 0xe8cca0, 0xf4e0bc, 0xe4c496][Math.floor(chance(n) * 4)]);
  });
  // A star in the middle; every layer lies a little higher than the last.
  mesh(new THREE.CylinderGeometry(1.5, 1.5, .06, 32), matte(0x2a9a9c), 0, -.066, 0, 1, 1, 1, city);
  for (const [turn, top] of [[0, -.024], [Math.PI / 4, -.012]]) mesh(kit.box, matte(0xfff0cc), 0, top - .03, 0, 1.86, .06, 1.86, city).rotation.y = turn;
  mesh(new THREE.CylinderGeometry(.62, .62, .06, 8), matte(0xe8703c), 0, -.03, 0, 1, 1, 1, city);
}

function buildHouses(THREE, city, kit) {
  const { matte } = kit, walls = [], domes = [], arches = [], trims = [], awnings = [], logs = [];
  const house = (spot, w, d, h, n) => {
    const clay = CLAY[n % CLAY.length], front = d / 2;
    const block = (x, y, z, bw, bh, bd, tint) => walls.push({ at: seen(spot, x, y, z), size: [bw, bh, bd], yaw: spot.yaw, tint });
    block(0, 0, 0, w, h, d, clay); block(0, h, 0, w + .24, .26, d + .24, 0xfff0d0); block(0, 0, 0, w + .1, .42, d + .1, BASE[n % 3]);
    if (n % 2) block(0, h * .52, 0, w + .06, .1, d + .06, 0xfff0d0); // a band round the wall
    if (n % 4 === 2) { const [field, edge] = RUGS[n % 3]; trims.push({ at: seen(spot, w * .2, h - 1.25, front + .06), size: [1.15, 1.5, .06], yaw: spot.yaw, tint: field }); for (const y of [-1.1, -.55, 0]) trims.push({ at: seen(spot, w * .2, h + y, front + .075), size: [1.15, .12, .06], yaw: spot.yaw, tint: edge }); } // a rug airs over the edge of the roof
    /** A window or a door: a pale frame, the opening, and a wooden lattice in front of it. */
    const opening = (x, y, wide, high, tint, lattice) => {
      arches.push({ at: seen(spot, x, y - .05, front - .07), size: [wide * 1.3, high * 1.16, 1], yaw: spot.yaw, tint: 0xfff0d0 }); arches.push({ at: seen(spot, x, y, front - .04), size: [wide, high, 1], yaw: spot.yaw, tint });
      if (lattice) { for (const s of [-.25, 0, .25]) trims.push({ at: seen(spot, x + s * wide, y, front + .07), size: [.045, high * 1.24, .03], yaw: spot.yaw, tint: 0x8a5636 }); for (const s of [.3, .75]) trims.push({ at: seen(spot, x, y + s * high, front + .08), size: [wide, .045, .03], yaw: spot.yaw, tint: 0x8a5636 }); trims.push({ at: seen(spot, x, y - .12, front + .12), size: [wide * 1.35, .1, .28], yaw: spot.yaw, tint: 0xd09a62 }); }
      else { trims.push({ at: seen(spot, x, y, front + .07), size: [.05, high * 1.3, .03], yaw: spot.yaw, tint: 0xf0b83c }); trims.push({ at: seen(spot, x, 0, front + .2), size: [wide * 1.5, .14, .5], yaw: spot.yaw, tint: 0xe0b884 }); }
    };
    for (let i = 0; i < 5; i++) if (n % 2) block((i / 4 - .5) * (w - .3), h + .26, front - .1, .5, .34, .36, clay);
    if (n % 3 === 0) { block(0, h + .26, 0, w * .56, .7, w * .56, clay); domes.push({ at: seen(spot, 0, h + .96, 0), size: w * .3, tint: DOMES[n % 5] }); }
    if (n % 3 === 1) { const tall = 2.6 + 1.4 * chance(n); block(w * .24, h, -d * .2, 1.3, tall, 1.3, CLAY[(n + 2) % 6]); block(w * .24, h + tall, -d * .2, 1.6, .22, 1.6, 0xfff0d0); for (const s of [-.3, .3]) trims.push({ at: seen(spot, w * .24 + s, h + tall - 1.5, -d * .2 + .67), size: [.3, 1.1, .08], yaw: spot.yaw, tint: 0x7a4a34 }); }
    opening(-w * .22, 0, 1.3, 1.6, [0x2a8a98, 0x8a4a2c, 0x3f6ab0, 0xa83f54][n % 4], false);
    for (let y = 2.9; y < h - 1; y += 2) for (const x of [-.3, 0, .3]) opening(w * x, y, .62, .8, chance(n * 9 + y * 3 + x * 7) > .7 ? 0xffe09a : 0x5a4a6a, true);
    opening(w * .24, .7, .9, .9, 0x5a4a6a, true);
    for (let i = 0; i < 5; i++) logs.push({ at: seen(spot, (i / 4 - .5) * (w - .7), h - .4, front + .12), yaw: spot.yaw });
    for (let i = 0; i < 6; i++) awnings.push({ at: seen(spot, w * .24 + (i - 2.5) * .36, 2.32, front + .42), yaw: spot.yaw, tint: i % 2 ? 0xfff4dc : [0xe8504a, 0x2a9a9c, 0xf0a030, 0x8a5ab8][n % 4] });
  };
  for (let i = 0; i < 15; i++) { const a = (i + .5) / 15 * TAU, r = CITY.near + .7 * chance(i); house({ x: Math.sin(a) * r, z: Math.cos(a) * r, yaw: a + Math.PI }, 5 + 1.4 * chance(i + 3), 4.4, 3.8 + 2.4 * chance(i + 7), i); }
  for (let i = 0; i < 17; i++) { const a = i / 17 * TAU, r = CITY.far + 2 * chance(i + 40); house({ x: Math.sin(a) * r, z: Math.cos(a) * r, yaw: a + Math.PI }, 6 + 2 * chance(i + 13), 5, 7 + 4 * chance(i + 17), i + 4); }
  // The rest of the city, up to its edge: plain houses, and slim towers that stand over them.
  for (let i = 0; i < 64; i++) {
    const a = i * 2.39996, r = 33 + 21 * ((i * .618) % 1), x = Math.sin(a) * r, z = Math.cos(a) * r, w = 4.5 + 3 * chance(i + 80), h = 3.6 + 4.6 * chance(i + 90), clay = CLAY[i % 6], yaw = a + Math.PI + .3 * (chance(i) - .5);
    if (Math.hypot(x + 13, z + 50) < 21) continue; // the palace
    const spot = { x, z, yaw }; walls.push({ at: [x, -.1, z], size: [w, h, w * .9], yaw, tint: clay }, { at: [x, h - .1, z], size: [w + .3, .3, w * .9 + .3], yaw, tint: 0xfff0d0 });
    for (const s of [-.25, .25]) for (const y of [1.2, 3.1]) if (y < h - 1.2) arches.push({ at: seen(spot, s * w, y, w * .45 - .04), size: [.8, 1, 1], yaw, tint: 0x6a5272 });
    if (i % 4 === 1) domes.push({ at: [x, h + .2, z], size: w * .28, tint: DOMES[i % 5] });
    if (i % 8 === 3) { const tall = h + 6 + 3 * chance(i); walls.push({ at: [x, 0, z], size: [1.7, tall, 1.7], yaw, tint: 0xfbe2b8 }, { at: [x, tall - 2, z], size: [2.5, .35, 2.5], yaw, tint: 0xfff0d0 }); domes.push({ at: [x, tall, z], size: 1.05, tint: DOMES[(i + 2) % 5] }); }
  }
  const unit = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), white = matte(0xffffff);
  const draw = (name, geometry, list, scaleOf) => { const all = createInstances(THREE, city, name, geometry, white, list.length); list.forEach((one, i) => { all.put(i, one.at, scaleOf(one), [one.tilt ?? 0, one.yaw ?? 0, 0]); all.color(i, one.tint ?? 0x9a6a44); }); };
  draw('City walls', unit, walls, one => one.size); draw('City trims', unit, trims, one => one.size);
  draw('City arches', archShape(THREE), arches, one => one.size);
  draw('City domes', new THREE.SphereGeometry(1, 16, 7, 0, TAU, 0, Math.PI / 2), domes, one => [one.size, one.size * 1.12, one.size]);
  draw('Dome tips', new THREE.ConeGeometry(.12, .8, 6).translate(0, .4, 0), domes.map(({ at: [x, y, z], size }) => ({ at: [x, y + size * 1.1, z], tint: 0xffc93c })), () => 1);
  draw('Roof logs', new THREE.CylinderGeometry(.09, .09, .5, 6).rotateX(Math.PI / 2), logs, () => 1);
  draw('House awnings', new THREE.BoxGeometry(.35, .06, 1.1), awnings.map(one => ({ ...one, tilt: .38 })), () => 1);
}

/** The palace far away over the roofs: its great dome is the first thing one sees of it. */
export function buildPalace(THREE, city, kit) {
  const { mesh, box, matte } = kit, palace = addGroup(THREE, city, 'Far palace', -13, 0, -50, .25), cream = matte(0xfff0d4), gold = matte(0xffc23a), blue = matte(0x2f9ab8), dome = new THREE.SphereGeometry(1, 20, 12);
  mesh(box, cream, 0, 6, 0, 30, 12, 12, palace); mesh(box, gold, 0, 12.2, 0, 31, .7, 13, palace); mesh(box, cream, 0, 15, 0, 13, 6, 10, palace);
  mesh(dome, blue, 0, 20.5, 0, 6, 6.6, 6, palace); mesh(new THREE.ConeGeometry(.7, 4, 8), gold, 0, 28.6, 0, 1, 1, 1, palace); mesh(new THREE.TorusGeometry(6, .4, 6, 26).rotateX(Math.PI / 2), gold, 0, 18.4, 0, 1, 1, 1, palace);
  for (const x of [-14, -8.5, 8.5, 14]) { const high = Math.abs(x) > 10 ? 21 : 15; mesh(new THREE.CylinderGeometry(1.5, 1.8, high, 10), cream, x, high / 2, 3, 1, 1, 1, palace); mesh(dome, blue, x, high + .6, 3, 2, 2.3, 2, palace); mesh(new THREE.ConeGeometry(.24, 1.8, 6), gold, x, high + 3.6, 3, 1, 1, 1, palace); }
}

export function buildCity(THREE, scene, kit) {
  const { matte } = kit, city = addGroup(THREE, scene, 'City'); paveSquare(THREE, city, kit); buildHouses(THREE, city, kit); buildPalace(THREE, city, kit);
  const dunes = createInstances(THREE, city, 'Dunes', new THREE.IcosahedronGeometry(1, 2), matte(0xffffff), 20);
  for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, r = 66 + 14 * chance(i + 60); dunes.put(i, [Math.sin(a) * r, -3, Math.cos(a) * r], [17 + 9 * chance(i), 9 + 6 * chance(i + 5), 13], [0, a, 0]); dunes.color(i, [0xf4c884, 0xecb870, 0xf8d498][i % 3]); }
  // Bunting from pole to pole, sagging in the middle, and date palms between the houses.
  const poles = createInstances(THREE, city, 'Bunting poles', new THREE.CylinderGeometry(.07, .1, 5, 8).translate(0, 2.5, 0), matte(0x9a6440), 10), knobs = createInstances(THREE, city, 'Pole knobs', new THREE.IcosahedronGeometry(.17, 1), matte(0xffc93c), 10), flags = createInstances(THREE, city, 'Bunting', new THREE.ConeGeometry(.26, .5, 3).scale(1, 1, .16).rotateX(Math.PI), lambert(THREE, 0xffffff, { emissive: 0x181410 }), 100);
  const pole = i => { const a = (i + .5) / 10 * TAU; return [Math.sin(a) * CITY.poles, Math.cos(a) * CITY.poles]; };
  for (let i = 0; i < 10; i++) {
    const [x, z] = pole(i), [nx, nz] = pole(i + 1); poles.put(i, [x, 0, z]); knobs.put(i, [x, 5.05, z]);
    for (let n = 0; n < 10; n++) { const u = (n + .5) / 10; flags.put(i * 10 + n, [x + (nx - x) * u, 4.62 - 3.4 * u * (1 - u), z + (nz - z) * u], 1, [0, Math.atan2(-(nz - z), nx - x), 0]); flags.color(i * 10 + n, [0xe8504a, 0xffc93c, 0x2aa8a8, 0xf07a3c, 0x7a5ac8][(n + i) % 5]); }
  }
  const spots = Array.from({ length: 8 }, (_, i) => { const a = i / 8 * TAU + .1; return [Math.sin(a) * 14.9, Math.cos(a) * 14.9, 4.6 + 1.6 * chance(i)]; });
  const trunks = createInstances(THREE, city, 'Palm trunks', new THREE.CylinderGeometry(.14, .24, 1, 8).translate(0, .5, 0), matte(0xa87848), 8), dates = createInstances(THREE, city, 'Dates', new THREE.IcosahedronGeometry(.2, 1).scale(1, 1.5, 1), matte(0xb8542c), 16);
  const leaf = new THREE.ConeGeometry(.34, 2.5, 4).scale(1, 1, .14).translate(0, 1.25, 0), leaves = createInstances(THREE, city, 'Palm leaves', leaf, matte(0xffffff), 72);
  spots.forEach(([x, z, h], i) => { trunks.put(i, [x, 0, z], [1, h, 1]); for (const n of [0, 1]) dates.put(i * 2 + n, [x + .26 * (n * 2 - 1), h - .3, z + .12]); });
  const sway = time => spots.forEach(([x, z, h], i) => { for (let n = 0; n < 9; n++) leaves.put(i * 9 + n, [x, h - .05, z], 1, [1.05 + .42 * (n % 2) + .05 * Math.sin(time * .9 + i + n), n / 9 * TAU, 0]); });
  for (let i = 0; i < 72; i++) leaves.color(i, i % 2 ? 0x5aa844 : 0x7cc452);
  let time = 0; sway(0);
  return { update(dt) { time += dt; sway(time); }, reset() { time = 0; sway(0); } };
}

/** People of the city who stroll round the square in two directions, some with a basket on their head. */
export function createStrollers(THREE, scene, kit) {
  const many = 24, white = kit.matte(0xffffff), crowd = addGroup(THREE, scene, 'Strollers'), make = (name, geometry, count = many) => createInstances(THREE, crowd, name, geometry, white, count);
  const robes = make('Stroller robes', new THREE.CylinderGeometry(.17, .36, 1.28, 10).translate(0, .7, 0)), belts = make('Stroller belts', new THREE.CylinderGeometry(.262, .275, .09, 10).translate(0, .86, 0)), arms = make('Stroller arms', new THREE.CylinderGeometry(.06, .075, .56, 6).translate(0, -.28, 0), many * 2), heads = make('Stroller heads', new THREE.IcosahedronGeometry(.18, 1)), hats = make('Stroller turbans', new THREE.SphereGeometry(.21, 10, 6, 0, TAU, 0, Math.PI * .55)), eyes = make('Stroller eyes', new THREE.IcosahedronGeometry(.026, 0), many * 2), loads = make('Stroller baskets', new THREE.CylinderGeometry(.27, .19, .2, 10)), fruit = make('Basket fruit', new THREE.IcosahedronGeometry(.1, 0), many * 3);
  const robe = [0xe8604a, 0x3f8ac8, 0xf0b030, 0x8a5ab8, 0x2f9a7a, 0xfff0d8, 0xd8578a, 0x4ab8c8];
  for (let i = 0; i < many; i++) {
    robes.color(i, robe[i % 8]); belts.color(i, robe[(i + 5) % 8]); hats.color(i, robe[(i * 3 + 2) % 8]); heads.color(i, [0xd29a6c, 0xa86c46, 0xb87e54, 0xe0b084][i % 4]); loads.color(i, 0xc8925a);
    for (const n of [0, 1]) { arms.color(i * 2 + n, robe[i % 8]); eyes.color(i * 2 + n, 0x2a1c1a); } for (const n of [0, 1, 2]) fruit.color(i * 3 + n, [0xf07a2c, 0xc83c4a, 0x9ac84a][(i + n) % 3]);
  }
  function show(time) {
    for (let i = 0; i < many; i++) {
      const lane = i % 2, way = lane ? -1 : 1, r = CITY.lanes[lane] + .22 * Math.sin(i * 1.7), a = i / many * TAU + way * time * (.045 + .006 * (lane ? 1 : -1)), step = time * 5.4 + i * 1.9, x = Math.sin(a) * r, z = Math.cos(a) * r, yaw = a + way * Math.PI / 2, y = .035 * Math.abs(Math.sin(step)), roll = .035 * Math.sin(step), tall = .9 + .2 * chance(i + 21), carries = i % 3 === 0;
      const at = (dx, dy, dz) => [x + (dx * Math.cos(yaw) + dz * Math.sin(yaw)) * tall, y + dy * tall, z + (-dx * Math.sin(yaw) + dz * Math.cos(yaw)) * tall];
      robes.put(i, [x, y, z], tall, [0, yaw, roll]); belts.put(i, [x, y, z], tall, [0, yaw, roll]); heads.put(i, at(0, 1.5, .02), tall, [0, yaw, 0]); hats.put(i, at(0, 1.54, -.01), tall, [-.12, yaw, 0]);
      for (const n of [0, 1]) { const s = n * 2 - 1; arms.put(i * 2 + n, at(s * .2, 1.27, 0), tall, [.45 * s * Math.sin(step), yaw, s * .2]); eyes.put(i * 2 + n, at(s * .065, 1.53, .185), tall, [0, yaw, 0]); }
      loads.put(i, at(0, 1.86, 0), carries ? tall : .0001, [0, yaw, 0]); for (let n = 0; n < 3; n++) fruit.put(i * 3 + n, at(.1 * Math.sin(n * TAU / 3), 1.99, .1 * Math.cos(n * TAU / 3)), carries ? tall : .0001);
    }
  }
  let time = 0; show(0);
  return { update(dt) { time += dt; show(time); }, reset() { time = 0; show(0); } };
}
