import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { TAU, chance, createInstances, createPropSet, lambert, lerp, shapesOf } from './props.js';

// The land that rolls by far below the cloud in scene 4: seven strips, each `WIDTH` long
// (along x) and as deep as the view, that wrap round for ever. The cloud stays at x = 0.
export const LAND = -15, WIDTH = 28, STRIPS = Object.freeze(['sea', 'sea', 'beach', 'fields', 'town', 'windmills', 'forest']), ROUND = WIDTH * STRIPS.length;
const DEEP = 192, COLUMNS = 10, ROWS = 64;
/** Where strip `i` lies when the cloud has gone `gone` metres. */
export const stripAt = (i, gone) => { const x = i * WIDTH - gone + ROUND / 2; return x - Math.floor(x / ROUND) * ROUND - ROUND / 2; };
/** Which strip lies under the cloud. */
export const stripBelow = gone => STRIPS[((Math.round(gone / WIDTH) % STRIPS.length) + STRIPS.length) % STRIPS.length];

const river = z => 5 * Math.sin(z * .09) + 1.5 * Math.sin(z * .23), shore = z => -4 + 3 * Math.sin(z * .11) + 1.2 * Math.sin(z * .31);
const pick = (list, n) => list[Math.floor(chance(n) * list.length)], SEA = [0x2c94d4, 0x3aa2de, 0x2688c8, 0x48b0e4], GRASS = [0x8ccc62, 0x7cc058, 0x9cd46e, 0x84c65e], FIELD = [0xf2d264, 0xa4d860, 0x78bc54, 0xe8b850, 0xc4e078, 0xd8a868, 0x90cc5c], WOOD = [0x4e9c50, 0x5aa858, 0x46904a, 0x66b05e];
/** The colour of the ground at (x, z) in a strip; n numbers its triangle. */
const PAINT = {
  sea: (x, z, n) => pick(SEA, n),
  beach: (x, z, n) => { const d = x - shore(z); return d < -5 ? pick(SEA, n) : d < -1.4 ? pick([0x64ccdc, 0x74d6e0], n) : d < 0 ? 0xe8fbff : d < 7 ? pick([0xf6dfa4, 0xf0d698, 0xfae6b4], n) : pick(GRASS, n); },
  fields: (x, z, n) => { const row = Math.floor(z / 9), column = Math.floor((x + (row % 2) * 4) / 8.4); return Math.abs(z - Math.round(z / 36) * 36) < 1.5 ? 0xe4cfa0 : pick(FIELD, column * 13 + row * 7 + 90); },
  town: (x, z, n) => (Math.abs(z) > 54 ? pick(GRASS, n) : Math.abs(x) < 1.5 || Math.abs(z - Math.round(z / 18) * 18) < 1.5 ? 0x9aa0ac : pick([0xe6dfcc, 0xdcd6c4, 0xa8d47c], n)),
  windmills: (x, z, n) => { const d = Math.abs(x - river(z)); return d < 2.6 ? pick(SEA, n) : d < 4 ? 0xe4dca4 : z % 22 > 11 ? pick([0xff9ab4, 0xffd05c, 0xf47c6c], Math.floor(x / 2.8) + 40) : pick(GRASS, n); },
  forest: (x, z, n) => pick(WOOD, n),
};

function ground(THREE, kind) {
  const geometry = new THREE.PlaneGeometry(WIDTH + .04, DEEP, COLUMNS, ROWS).rotateX(-Math.PI / 2).toNonIndexed(), at = geometry.attributes.position, colors = [], c = new THREE.Color();
  for (let i = 0; i < at.count; i += 3) { const x = (at.getX(i) + at.getX(i + 1) + at.getX(i + 2)) / 3, z = (at.getZ(i) + at.getZ(i + 1) + at.getZ(i + 2)) / 3; c.set(PAINT[kind](x, z, i + kind.length * 1000)); for (let k = 0; k < 3; k++) colors.push(c.r, c.g, c.b); }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); return geometry;
}

export function createLand(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, matte } = kit, own = shapesOf(THREE, kit), paint = new THREE.MeshLambertMaterial({ vertexColors: true }), white = lambert(THREE, 0xffffff), sets = [], movers = [];
  const strips = STRIPS.map((kind, i) => { const strip = addGroup(THREE, scene, `Strip ${kind}`, 0, LAND, 0), floor = new THREE.Mesh(ground(THREE, kind), paint); floor.name = 'Ground'; strip.add(floor); return { kind, i, strip }; }), find = kind => strips.find(one => one.kind === kind).strip;
  const crown = new THREE.ConeGeometry(1, 2.4, 7).translate(0, 1.7, 0), ball = new THREE.IcosahedronGeometry(1, 0).translate(0, 1.6, 0), stem = new THREE.CylinderGeometry(.16, .2, .9, 5).translate(0, .45, 0);
  /** Trees at [x, z, size]; every third is a fir. */
  const trees = (strip, places, greens) => { const fir = places.filter((_, i) => i % 3 === 0), leafy = places.filter((_, i) => i % 3), stems = createInstances(THREE, strip, 'Tree stems', stem, lambert(THREE, 0x94683c), places.length); places.forEach(([x, z, s], i) => stems.put(i, [x, 0, z], s)); for (const [list, shape] of [[fir, crown], [leafy, ball]]) { const tops = createInstances(THREE, strip, 'Tree tops', shape, white, list.length); list.forEach(([x, z, s], i) => { tops.put(i, [x, 0, z], s, [0, i, 0]); tops.color(i, pick(greens, i + 3)); }); } };
  const scatter = (count, seed, keep) => Array.from({ length: count * 3 }, (_, i) => [(chance(i + seed) - .5) * 25, (chance(i + seed + 500) - .5) * 130, .8 + .7 * chance(i + seed + 900)]).filter(([x, z]) => keep(x, z)).slice(0, count);
  /** Houses at [x, z, width, height, depth, wall, roof]. */
  const houses = (strip, places) => { const walls = createInstances(THREE, strip, 'House walls', new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), white, places.length), roofs = createInstances(THREE, strip, 'House roofs', new THREE.ConeGeometry(.78, 1, 4).rotateY(Math.PI / 4).translate(0, .5, 0), white, places.length); places.forEach(([x, z, w, h, d, wall, roof], i) => { walls.put(i, [x, 0, z], [w, h, d]); walls.color(i, wall); roofs.put(i, [x, h, z], [w, 1.1 + w * .22, d]); roofs.color(i, roof); }); };
  const walls = [0xfff2dc, 0xffd8b8, 0xf8c8c0, 0xcfe4f4, 0xfae6a8], reds = [0xe0604a, 0xc84c40, 0xe8884a, 0x5a88b8, 0x4a9c88];

  // The sea: fishing boats and white caps.
  strips.filter(one => one.kind === 'sea').forEach(({ strip }, n) => { const boats = createInstances(THREE, strip, 'Boats', new THREE.CylinderGeometry(.6, .35, .5, 8).scale(2.2, 1, 1), white, 5), sails = createInstances(THREE, strip, 'Boat sails', new THREE.ConeGeometry(.9, 2.6, 3).scale(1, 1, .2).translate(0, 1.6, 0), white, 5), caps = createInstances(THREE, strip, 'White caps', box, white, 30); for (let i = 0; i < 5; i++) { const at = [(chance(i + n * 9) - .5) * 24, .2, -46 + i * 21 + 6 * chance(i + 4)]; boats.put(i, at, 1.3); boats.color(i, reds[i]); sails.put(i, at, 1.3); sails.color(i, [0xffffff, 0xffe08a][i % 2]); } for (let i = 0; i < 30; i++) caps.put(i, [(chance(i + n * 40) - .5) * 26, .05, (chance(i + 70 + n) - .5) * 120], [1.6 + chance(i), .06, .22]); });

  { // The beach: parasols, towels, palms; tapped, the parasols twirl.
    const strip = find('beach'), set = createPropSet(THREE, strip, sound); sets.push(set); trees(strip, scatter(26, 40, (x, z) => x - shore(z) > 8.5), [0x58b450, 0x74c45c]);
    set.prop('beach', 'Parasols', [3, -15], 0, { y: 1, radius: 4 }, 'beach', object => { const many = 9, tops = createInstances(THREE, object, 'Parasol tops', new THREE.ConeGeometry(1.35, .8, 8), white, many), poles = createInstances(THREE, object, 'Parasol poles', new THREE.CylinderGeometry(.06, .06, 2, 5), white, many), towels = createInstances(THREE, object, 'Towels', box, white, many), spots = Array.from({ length: many }, (_, i) => [(i % 3 - 1) * 2.4 + shore(-15) + 1.6, (Math.floor(i / 3) - 1) * 3.6]);
      spots.forEach(([x, z], i) => { poles.put(i, [x, 1, z]); towels.put(i, [x + 1.1, .06, z + .5], [.8, .06, 1.5]); towels.color(i, [0x5ac8f0, 0xffd050, 0xff8fa8][i % 3]); tops.color(i, [0xff6f6a, 0xffd050, 0x4ab8e8, 0xffffff][i % 4]); });
      return (k, t, phase) => spots.forEach(([x, z], i) => tops.put(i, [x, 2.1 + 1.2 * k * Math.abs(Math.sin(phase * .5 + i)), z], 1, [0, t * .2 + phase * k * .02 + 2.4 * k, .08 * Math.sin(t + i)])); });
  }

  { // Fields with farms.
    const strip = find('fields'); houses(strip, Array.from({ length: 7 }, (_, i) => [-8 + 16 * chance(i + 2), -56 + i * 18.6, 2.6, 2, 3.2, walls[i % 5], reds[i % 3]])); trees(strip, scatter(34, 140, (x, z) => Math.abs(z - Math.round(z / 36) * 36) > 2.6 && Math.abs((z + 180) % 18.6 - 12) > 3.4), GRASS);
    const bales = createInstances(THREE, strip, 'Hay bales', new THREE.CylinderGeometry(.6, .6, .9, 10).rotateX(Math.PI / 2).translate(0, .6, 0), lambert(THREE, 0xf0cc5c), 18); for (let i = 0; i < 18; i++) bales.put(i, [-11 + 22 * chance(i + 60), 0, -30 + 60 * chance(i + 80)], 1, [0, chance(i), 0]);
  }

  { // The town: houses in blocks, cars, and a clock tower that rings.
    const strip = find('town'), set = createPropSet(THREE, strip, sound), places = []; sets.push(set);
    for (let block = -3; block < 3; block++) for (const side of [-1, 1]) for (let i = 0; i < 6; i++) { const x = side * (3.6 + (i % 3) * 3.7), z = block * 18 + 5.2 + Math.floor(i / 3) * 7.4, n = block * 40 + side * 11 + i + 200; if (Math.hypot(x + 3.7, z + 12) < 4.4) continue; places.push([x, z, 2.6 + .6 * chance(n), 2.2 + 3.6 * chance(n + 1) ** 2, 3 + .8 * chance(n + 2), pick(walls, n + 3), pick(reds, n + 4)]); }
    houses(strip, places); trees(strip, scatter(16, 260, (x, z) => Math.abs(z) > 56), GRASS);
    const cars = createInstances(THREE, strip, 'Cars', new THREE.BoxGeometry(1.5, .7, .8).translate(0, .45, 0), white, 10); for (let i = 0; i < 10; i++) cars.color(i, [0xe8503c, 0xffc93c, 0x4aa8e8, 0xffffff, 0x58c878][i % 5]); movers.push(t => { for (let i = 0; i < 10; i++) { const way = i % 2 ? 1 : -1, u = (t * .05 * (1 + .4 * chance(i)) + chance(i + 5)) % 1; cars.put(i, i < 6 ? [way * .7, 0, way * (-52 + 104 * u)] : [way * (-13 + 26 * u), 0, ((i % 4) - 2) * 18 + way * .7], 1, [0, i < 6 ? Math.PI / 2 : 0, 0]); } });
    set.prop('clock', 'Clock tower', [-3.7, -12], 0, { y: 4.4, radius: 3.4 }, 'clock', object => { const { box: block, cone, ball: dot } = own(object); block(0xf6e4c4, 0, 3.4, 0, 2.3, 6.8, 2.3); block(0xe0b888, 0, 6.8, 0, 2.7, .3, 2.7); block(0xf6e4c4, 0, 7.8, 0, 2, 1.8, 2); cone(0x4a88b8, 0, 9.9, 0, 1.8, 2.5, 4).rotation.y = Math.PI / 4; dot(0xffd24a, 0, 11.3, 0, .2); const hands = [];
      for (let i = 0; i < 4; i++) { const face = addGroup(THREE, object, 'Clock face', Math.sin(i * TAU / 4) * 1.2, 5.4, Math.cos(i * TAU / 4) * 1.2, i * TAU / 4); mesh(new THREE.CylinderGeometry(.85, .85, .1, 18).rotateX(Math.PI / 2), matte(0xffffff), 0, 0, 0, 1, 1, 1, face); for (const [long, wide] of [[.62, .09], [.42, .13]]) { const hand = addGroup(THREE, face, 'Clock hand', 0, 0, .08); mesh(box, matte(0x35404e), 0, long / 2, 0, wide, long, .05, hand); hands.push([hand, long > .5 ? 1 : 1 / 12]); } }
      const bell = addGroup(THREE, object, 'Tower bell', 0, 8.3, 1.06); mesh(new THREE.CylinderGeometry(.14, .4, .6, 12), matte(0xffd24a), 0, -.3, 0, 1, 1, 1, bell); let turn = 0; return (k, t, phase, dt) => { turn = dt ? turn + dt * (.15 + 2.4 * k) : 0; for (const [hand, speed] of hands) hand.rotation.z = -turn * speed; bell.rotation.z = .8 * k * Math.sin(phase * .8); }; });
  }

  { // Windmills by the river, between flower fields.
    const strip = find('windmills'), set = createPropSet(THREE, strip, sound); sets.push(set); houses(strip, [[-10, 12, 3, 2, 3, walls[0], reds[0]], [10, -34, 3, 2.2, 3, walls[2], reds[3]], [-10, -46, 3, 2, 3, walls[1], reds[1]]]); trees(strip, scatter(26, 320, (x, z) => Math.abs(x - river(z)) > 5.4 && (z % 22 + 22) % 22 < 10 && Math.hypot(x, z + 16) > 9), GRASS);
    set.prop('windmills', 'Windmills', [0, -15], 0, { y: 4, radius: 5 }, 'windmill', object => { const sails = [[-7.5, 1, 0xfff2dc], [8.5, -3, 0xf8d4c0], [6.4, 7, 0xe4f0e0]].map(([x, z, wall], i) => { const { pipe, cone, box: block } = own(object); pipe(wall, x, 2.6, z, 1.1, 1.7, 5.2, 10); cone([0xc84c40, 0x4a88b8, 0x4a9c68][i], x, 6, z, 1.5, 1.7, 10); block(0x94683c, x, .8, z + 1.6, .8, 1.5, .2); const wheel = addGroup(THREE, object, 'Windmill sails', x, 5.4, z + 1.5); for (let n = 0; n < 4; n++) { const arm = addGroup(THREE, wheel, 'Windmill arm'); arm.rotation.z = n * TAU / 4 + i; mesh(box, matte(0x94683c), 0, 1.6, 0, .12, 3.2, .1, arm); mesh(box, matte(0xffffff), .36, 1.9, 0, .7, 2.3, .06, arm); } return wheel; }); let turn = 0; return (k, t, phase, dt) => { turn = dt ? turn + dt * (.7 + 2.6 * k) : 0; sails.forEach((wheel, i) => { wheel.rotation.z = turn * (1 - .12 * i); }); }; });
  }
  trees(find('forest'), scatter(170, 600, () => true).map(([x, z, s]) => [x, z, s * 1.35]), WOOD);

  const land = { targets: sets.flatMap(set => set.targets), gone: 0,
    update(dt) { land.time += dt; for (const { strip, i } of strips) strip.position.x = stripAt(i, land.gone); for (const move of movers) move(land.time); for (const set of sets) set.update(dt); }, time: 0,
    reset() { land.time = land.gone = 0; for (const set of sets) set.reset(); } };
  return land;
}

/** The mountains ahead, to the right of the Sun: `near` 0..1 lifts them over the horizon. */
export function createMountains(THREE, scene) {
  const range = addGroup(THREE, scene, 'Mountains'), snow = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x50586a, flatShading: true, fog: false }), rocks = [0x7f9cc8, 0x8fa8d0, 0x7090bc].map(color => new THREE.MeshLambertMaterial({ color, emissive: 0x1c2c48, flatShading: true, fog: false }));
  [[16, 78, 22, 25], [27, 82, 25, 32], [39, 76, 21, 27], [52, 80, 26, 34], [66, 78, 22, 26], [80, 80, 25, 31], [95, 78, 21, 24], [110, 80, 23, 28], [124, 78, 18, 20]].forEach(([deg, r, wide, high], i) => {
    const a = deg * Math.PI / 180, x = Math.sin(a) * r, z = -Math.cos(a) * r, sides = 7, peak = new THREE.Mesh(new THREE.ConeGeometry(wide * .72, high, sides), rocks[i % 3]), cap = new THREE.Mesh(new THREE.ConeGeometry(wide * .72 * .36, high * .345, sides), snow); peak.position.set(x, LAND + high / 2, z); cap.position.set(x, LAND + high - high * .345 / 2 + .25, z); peak.rotation.y = cap.rotation.y = i * 1.3; range.add(peak, cap);
  });
  return { near: 1, update() { const k = smooth(this.near); range.visible = k > .001; range.position.y = lerp(-27, 0, k); }, reset() { this.near = 1; } };
}
