import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { crowdBeeShape, createBee, footing } from './bee.js';
import { HANGING, NEST, createHiveTree, createNest } from './hivetree.js';
import { TAU, chance, createInstances, lambert, shapeOf } from './props.js';

// The green valley, seen from the air in front of the great tree where the hives hang:
// lavender in rows, sunflowers, a pond, bushes, blossoming apple trees and a cottage, with
// a forest all round and blue mountains behind it. The middle of the valley
// stays low, because the camera turns there (CLEAR); everything tall stands outside it.
export const CLEAR = 9.4;
export const HIVE = Object.freeze({ x: -13, z: -12, yaw: Math.atan2(13, 12) });
/** A spot of Bibi's hive (its own x, y, z, see hivetree.js) in the valley. */
export const atHive = (x, y, z) => [HIVE.x + Math.cos(HIVE.yaw) * x + Math.sin(HIVE.yaw) * z, y, HIVE.z - Math.sin(HIVE.yaw) * x + Math.cos(HIVE.yaw) * z];
export const POND = Object.freeze({ x: 13.5, z: 11.5, radius: 6 });
const COTTAGE = Object.freeze({ x: 15, z: -41 }), LADYBIRD = Object.freeze([3.8, -3.2]);
const TREES = Object.freeze([[-29, 9, 9], [-21, 23, 8], [30, 1, 9.5], [27, 25, 8.5], [-9, -37, 9], [5, 34, 9], [-11, 33, 7.6], [33, -14, 8], [-35, -14, 9], [-31, 27, 9.5], [30, -38, 9]]);

const wet = (x, z) => smooth(1 - (Math.hypot(x - POND.x, z - POND.z) - POND.radius + 1.4) / 2);
/** The height of the lawn: gentle bumps, hills far away, a hollow for the pond. */
export const landAt = (x, z) => { const r = Math.hypot(x, z), far = smooth((r - 26) / 46); return (.22 * Math.sin(x * .3 + .5) * Math.cos(z * .27) + far * (5 + 4 * Math.sin(x * .07 + 1) * Math.cos(z * .06))) * (1 - wet(x, z)) - .5 * wet(x, z); };
/** What the camera must clear at (x, z). */
export const yardGround = (x, z) => (Math.hypot(x - HIVE.x, z - HIVE.z) < 9 ? 14 : Math.hypot(x, z) > CLEAR ? 7 : 3.3);

const lavenderRow = (row, u) => { const x = 9 + 19 * u, z = -10 - row * 2.3 - 2.2 * Math.sin(u * 2.2 + .4); return [x, z]; };

/** Whether something with radius `gap` may grow at (x, z): not on the path, in the water, or where a prop stands. */
const freeAt = (x, z, gap = 0) => wet(x, z) < .05 && Math.hypot(x - POND.x, z - POND.z) > POND.radius + gap && pathAway(x, z) > 1.8 + gap && Math.hypot(x - LADYBIRD[0], z - LADYBIRD[1]) > 1.4 + gap &&
  Math.hypot(x + 14, z - 9) > 3.6 + gap && !(x > 6.5 - gap && x < 30 + gap && z < -7 + gap && z > -29 - gap) && !(Math.abs(x - COTTAGE.x) < 9 + gap && z < -29 && z > -48);
const pathAway = (x, z) => { const u = Math.max(0, Math.min(1, (x + 8) / 23)); return Math.abs(z - (-13 - 26 * u - 4 * Math.sin(u * Math.PI))) + (x < -8 || x > 15 ? 9 : 0); };

/** Mountains all round, in one mesh: forest at their feet, blue rock, and snow on top. */
function addMountains(THREE, land, mesh) {
  const corners = [], colors = [], color = new THREE.Color(), forest = [0x4f8f58, 0x5f9c66], rock = [0x7488b4, 0x8698c0, 0x687ca8], snow = [0xffffff, 0xe8f2ff], SIDES = 11, LEVELS = [0, .2, .42, .62, .8, 1];
  const peaks = Array.from({ length: 17 }, (_, i) => { const a = i / 17 * TAU + .16 * (chance(i + 11) - .5), r = 74 + 8 * chance(i + 31); return [Math.sin(a) * r, Math.cos(a) * r, 19 + 6 * chance(i + 51), 27 + 17 * chance(i + 71), i]; });
  for (const [x, z, wide, high, n] of peaks) {
    const at = (side, level) => { const s = side % SIDES, u = LEVELS[level], a = s / SIDES * TAU + n + .12 * level, r = level === 5 ? 0 : wide * (1 - u) ** .85 * (.8 + .28 * chance(n * 91 + s * 7) + .1 * chance(n * 91 + s * 7 + level * 3)); return [x + Math.sin(a) * r, 2 + high * u * (level && level < 5 ? .93 + .14 * chance(n * 53 + s * 5 + level) : 1), z + Math.cos(a) * r]; };
    for (let level = 0; level < 5; level++) for (let s = 0; s < SIDES; s++) for (const [k, face] of [[at(s, level), at(s + 1, level), at(s + 1, level + 1)], [at(s, level), at(s + 1, level + 1), at(s, level + 1)]].entries()) {
      if (level === 4 && k === 0) continue; // the top has one triangle a side
      const shade = chance(n * 37 + s * 3 + level), list = level < 1 ? forest : level < 3 || (level === 3 && shade < .45) ? rock : snow; color.set(list[Math.floor(shade * list.length)]);
      const points = level === 4 ? [at(s, 4), at(s + 1, 4), at(s, 5)] : face; for (const point of points) { corners.push(point); colors.push(color.r, color.g, color.b); }
    }
  }
  const shape = shapeOf(THREE, corners); shape.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  mesh(shape, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 0, 0, 0, 1, 1, 1, land).name = 'Mountains';
}

export function createYard(THREE, scene, kit) {
  const { mesh, box, round, matte } = kit, land = addGroup(THREE, scene, 'Garden'), color = new THREE.Color();
  // The lawn: deep greens with bare earth, a sandy path from the cottage to the hive.
  const greens = [0x2f6e34, 0x3d7f38, 0x4c913d, 0x5a9e44].map(hex => new THREE.Color(hex)), earth = [0x7a5238, 0x8e6542].map(hex => new THREE.Color(hex)), sand = new THREE.Color(0xd8b680), mud = new THREE.Color(0x6a5a3c), corners = [], colors = [];
  const tile = (x, z, cell) => [[[x, z], [x, z + cell], [x + cell, z + cell]], [[x, z], [x + cell, z + cell], [x + cell, z]]].forEach((face, n) => {
    const seed = Math.round((x + 90) * 83 + (z + 90) * 7) + n, patch = Math.max(0, Math.min(2.99, 1.4 + .9 * Math.sin(x * .21 + 1.4 * Math.sin(z * .17)) + .5 * Math.sin(z * .3 - x * .12) + .7 * (chance(seed) - .5))), low = Math.floor(patch);
    color.copy(greens[low]).lerp(greens[low + 1], patch - low);
    color.lerp(earth[seed % 2], .85 * Math.max(0, Math.min(1, (Math.sin(x * .5 + 2 * Math.sin(z * .23)) * Math.cos(z * .41) - .35) * 3)));
    if (Math.hypot(x, z) < 60) color.lerp(sand, .9 * (1 - smooth((pathAway(x, z) - 1.2) / .8)));
    color.lerp(mud, wet(x, z));
    for (const [px, pz] of face) { corners.push([px, landAt(px, pz), pz]); colors.push(color.r, color.g, color.b); }
  });
  const inner = (x, z) => x >= -24 && x < 24 && z >= -24 && z < 24;
  for (let x = -24; x < 24; x += 1.5) for (let z = -24; z < 24; z += 1.5) tile(x, z, 1.5);
  for (let x = -84; x < 84; x += 4) for (let z = -84; z < 84; z += 4) if (!inner(x, z) && Math.hypot(x, z) < 84) tile(x, z, 4);
  const lawn = shapeOf(THREE, corners); lawn.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  mesh(lawn, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 0, 0, 0, 1, 1, 1, land).name = 'Lawn';
  mesh(new THREE.CircleGeometry(POND.radius + .3, 28).rotateX(-Math.PI / 2), lambert(THREE, 0x4ab0d8, { emissive: 0x0e3a54 }), POND.x, -.16, POND.z, 1, 1, 1, land).name = 'Pond';
  for (const [x, z, s] of [[-3, 1.5, 1.1], [2.6, 3, .9], [3.4, -1.6, 1.2], [-.6, 4, .7]]) { mesh(new THREE.CylinderGeometry(s, s, .08, 12, 1, false, .4, TAU - .7), matte(0x4f9e48), POND.x + x, -.08, POND.z + z, 1, 1, 1, land); mesh(round, matte(0xffb0d4), POND.x + x + s * .3, .1, POND.z + z, .3, .24, .3, land); }

  // Little wild flowers and grass on the low ground in the middle and all round it.
  const spots = []; for (let i = 0; i < 620; i++) { const r = 2 + 32 * Math.sqrt(chance(i)), a = i * 2.39996, x = Math.sin(a) * r, z = Math.cos(a) * r; if (wet(x, z) < .05 && pathAway(x, z) > 2 && Math.hypot(x - HIVE.x, z - HIVE.z) > 7 && !(x > 7 && z < -7) && Math.hypot(x - LADYBIRD[0], z - LADYBIRD[1]) > 1.6) spots.push([x, z, (r < CLEAR ? .6 : 1) + (r < CLEAR ? 1.3 : 1.9) * chance(i + 400), i]); }
  const stems = createInstances(THREE, land, 'Flower stems', new THREE.CylinderGeometry(.05, .07, 1, 5).translate(0, .5, 0), matte(0x7cc05a), spots.length), petals = createInstances(THREE, land, 'Wild petals', new THREE.OctahedronGeometry(1, 0), lambert(THREE, 0xffffff), spots.length * 6), hearts = createInstances(THREE, land, 'Flower hearts', new THREE.IcosahedronGeometry(1, 0), matte(0xffd040), spots.length), tints = [0xffffff, 0xff6a5a, 0xff9ccc, 0x8ab0ff, 0xffb84a, 0xc49aff];
  spots.forEach(([x, z, h, n], i) => { const y = landAt(x, z), s = .24 + .16 * chance(n + 90); stems.put(i, [x, y, z], [1, h, 1]); hearts.put(i, [x, y + h + .05, z], [s * .55, s * .4, s * .55]); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + n; petals.put(i * 6 + k, [x + Math.sin(a) * s, y + h, z + Math.cos(a) * s], [s * .5, s * .16, s * .62], [0, a, 0]); petals.color(i * 6 + k, tints[n % 6]); } });
  const BLADES = 1900, grass = createInstances(THREE, land, 'Grass', new THREE.ConeGeometry(.09, 1, 3).translate(0, .5, 0), lambert(THREE, 0xffffff), BLADES);
  for (let i = 0; i < BLADES; i++) { const r = 1 + 37 * Math.sqrt(chance(i + 1000)), a = i * 2.39996 + .7, x = Math.sin(a) * r, z = Math.cos(a) * r, bare = wet(x, z) > .05 || pathAway(x, z) < 1.8; grass.put(i, [x, landAt(x, z) - .05, z], bare ? .001 : [1.3, .5 + .9 * chance(i + 2000), 1.3], [.2 * (chance(i + 7) - .5), a, .3 * (chance(i + 9) - .5)]); grass.color(i, [0x5cae48, 0x72bc50, 0x489a40][i % 3]); }

  // Apple trees in blossom, the cottage with its fence, and more hives in a row.
  const trunks = createInstances(THREE, land, 'Tree trunks', new THREE.CylinderGeometry(.55, .85, 1, 7).translate(0, .5, 0), matte(0x7a5640), TREES.length), crowns = createInstances(THREE, land, 'Blossom crowns', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffffff), TREES.length * 6);
  TREES.forEach(([x, z, h], i) => { const y = landAt(x, z); trunks.put(i, [x, y - .3, z], [1, h * .7, 1]); [[0, 1.02, 0, 3.6], [-2.7, .84, .8, 2.7], [2.6, .86, -.7, 2.8], [.5, .8, 2.6, 2.6], [-.4, .82, -2.6, 2.6], [.7, 1.24, .3, 2.4]].forEach(([dx, up, dz, s], n) => { crowns.put(i * 6 + n, [x + dx, y + h * up, z + dz], [s, s * .8, s]); crowns.color(i * 6 + n, [0xffc4da, 0xfff0f4, 0xf8a8c8, 0x8cc46a, 0xffd6e6, 0xffffff][(n + i) % 6]); }); });
  // The great hive tree, in the space of Bibi's hive.
  const treeSpot = addGroup(THREE, land, 'Hive tree place', HIVE.x, 0, HIVE.z, HIVE.yaw);
  createHiveTree(THREE, treeSpot, kit, (x, z) => { const [wx, , wz] = atHive(x, 0, z); return landAt(wx, wz); });
  addMountains(THREE, land, mesh);

  // Bushes, some with berries or blossom: low ones in the middle, big ones further out.
  const bushes = []; for (let i = 0; i < 260 && bushes.length < 120; i++) { const r = 3 + 35 * Math.sqrt(chance(i + 3000)), a = i * 2.39996 + 1.3, x = Math.sin(a) * r, z = Math.cos(a) * r, s = r < CLEAR + 2.5 ? .55 + .3 * chance(i + 3300) : 1 + 1.1 * chance(i + 3300); if (freeAt(x, z, s) && Math.hypot(x - HIVE.x, z - HIVE.z) > 4) bushes.push([x, z, s, i]); }
  const bush = createInstances(THREE, land, 'Bushes', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffffff), bushes.length * 4), berries = createInstances(THREE, land, 'Bush berries', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xffffff), bushes.length * 9);
  bushes.forEach(([x, z, s, n], i) => {
    const y = landAt(x, z), tint = [0xff5a6a, 0xffffff, 0xffa0cc, 0xffd84a, 0x8a7cf0][n % 5];
    [[0, .55, 0, 1], [-.8, .4, .2, .7], [.75, .42, -.2, .75], [.1, .38, .75, .7]].forEach(([dx, up, dz, r], k) => { bush.put(i * 4 + k, [x + dx * s, y + up * s, z + dz * s], [r * s, r * s * .85, r * s], [0, n + k, 0]); bush.color(i * 4 + k, [0x3f8c42, 0x57a347, 0x2f7a40, 0x72b550][(n + k) % 4]); });
    for (let k = 0; k < 9; k++) { const a = k * 2.39996 + n, up = .35 + .6 * chance(n * 11 + k), side = Math.sqrt(1 - up * up); berries.put(i * 9 + k, [x + Math.sin(a) * side * s * 1.02, y + s * (.55 + up * .87), z + Math.cos(a) * side * s * 1.02], .1 + .05 * s); berries.color(i * 9 + k, tint); }
  });
  // Ferns: fans of long leaves in the shade of the big tree and between the bushes.
  const ferns = []; for (let i = 0; i < 260 && ferns.length < 100; i++) { const shade = i % 2, r = shade ? 4 + 9 * chance(i + 4000) : 4 + 30 * Math.sqrt(chance(i + 4000)), a = i * 2.39996, [cx, , cz] = shade ? atHive(1, 0, -7) : [0, 0, 0], x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r; if (freeAt(x, z, .6)) ferns.push([x, z, (Math.hypot(x, z) < CLEAR + 1 ? .9 : 1.5) + .7 * chance(i + 4300), i]); }
  const fronds = createInstances(THREE, land, 'Ferns', new THREE.ConeGeometry(.2, 1, 4).scale(1, 1, .2).translate(0, .5, 0), lambert(THREE, 0xffffff), ferns.length * 8); ferns.forEach(([x, z, s, n], i) => { for (let k = 0; k < 8; k++) { fronds.put(i * 8 + k, [x, landAt(x, z), z], s, [.75 + .25 * (k % 2), k / 8 * TAU + n, 0]); fronds.color(i * 8 + k, [0x6cc04c, 0x4fa544, 0x8ad05a][(n + k) % 3]); } });
  // The forest at the foot of the mountains: round trees and pines on every side.
  const woods = []; for (let i = 0; i < 520 && woods.length < 210; i++) { const r = 39 + 27 * chance(i + 5000), a = i * 2.39996 + .4, x = Math.sin(a) * r, z = Math.cos(a) * r; if (freeAt(x, z, 2.5) && !TREES.some(([tx, tz]) => Math.hypot(x - tx, z - tz) < 6)) woods.push([x, z, 5.5 + 5 * chance(i + 5600), i]); }
  const wood = createInstances(THREE, land, 'Forest trunks', new THREE.CylinderGeometry(.3, .45, 1, 6).translate(0, .5, 0), matte(0x6a4a38), woods.length), round1 = woods.filter(([, , , n]) => n % 5 > 1), pines = woods.filter(([, , , n]) => n % 5 < 2), rounds = createInstances(THREE, land, 'Forest crowns', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffffff), round1.length * 3), cones = createInstances(THREE, land, 'Forest pines', new THREE.ConeGeometry(1, 1, 7), lambert(THREE, 0xffffff), pines.length * 3);
  woods.forEach(([x, z, h], i) => wood.put(i, [x, landAt(x, z) - .4, z], [1, h * .6, 1]));
  round1.forEach(([x, z, h, n], i) => [[0, .82, 0, .36], [-.22, .62, .1, .27], [.22, .64, -.1, .28]].forEach(([dx, up, dz, s], k) => { rounds.put(i * 3 + k, [x + dx * h, landAt(x, z) + up * h, z + dz * h], [s * h, s * h * .9, s * h], [0, n, 0]); rounds.color(i * 3 + k, [0x4f9a48, 0x66ae50, 0x3c8544, 0x86c25a][(n + k) % 4]); }));
  pines.forEach(([x, z, h, n], i) => [[.45, .3, .5], [.72, .23, .46], [.98, .15, .4]].forEach(([up, r, tall], k) => { cones.put(i * 3 + k, [x, landAt(x, z) + up * h * 1.1, z], [r * h, tall * h, r * h], [0, n + k, 0]); cones.color(i * 3 + k, [0x2f7a50, 0x3a8a58, 0x28704a][(n + k) % 3]); }));

  // Clouds of blossom drift by.
  const DRIFT = 40, drift = createInstances(THREE, land, 'Drifting blossom', new THREE.CircleGeometry(.11, 6), lambert(THREE, 0xffd8e6, { side: THREE.DoubleSide, emissive: 0x4a3038 }), DRIFT);
  let time = 0;
  const yard = {
    object: land,
    update(dt) { time += dt; for (let i = 0; i < DRIFT; i++) { const a = i * 2.39996 + time * (.03 + .03 * chance(i)), r = 9 + 13 * chance(i + 60), y = 2 + (chance(i + 90) * 11 + 40 - time * .35 * (.6 + chance(i + 30))) % 11; drift.put(i, [Math.sin(a) * r, y, Math.cos(a) * r], Math.max(.001, Math.min(1, (13 - y) * 1.5, (y - 2) * 1.5)), [time * .8 + i, a, time * .5 + i]); } },
    reset() { time = 40; yard.update(0); },
  };
  yard.reset();
  return yard;
}

/** Everybody in the garden who can be tapped, except Bibi and Titi. */
export function addYardLife(THREE, set, kit) {
  const { mesh, box, round, matte } = kit, dark = 0x3b2630;
  const eyes = (parent, x, y, z, s) => { for (const e of [-1, 1]) { mesh(round, matte(dark), e * x, y, z, s, s * 1.35, s * .6, parent); mesh(round, matte(0xffffff), e * x - s * .25, y + s * .45, z + s * .5, s * .32, s * .36, s * .2, parent); } };
  const smile = (parent, y, z, r) => mesh(new THREE.TorusGeometry(r, r * .22, 4, 10, Math.PI).rotateZ(Math.PI), matte(dark), 0, y, z, 1, 1, 1, parent);

  // Bibi's own hive: knock, and it hums and swells while her sisters swirl round it.
  set.prop('hive', 'Bibi\'s hive', [HIVE.x, 0, HIVE.z], HIVE.yaw, { y: 6.5, radius: 5 }, 'knock', object => {
    const { body } = createNest(THREE, object, kit, { at: [0, NEST.top, 0], ledge: true }), COUNT = 18, swirl = createInstances(THREE, object, 'Swirling bees', crowdBeeShape(THREE), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), COUNT);
    return (k, time, phase) => {
      const swell = .04 * k * Math.sin(phase * .9); body.scale.set(1 + swell, 1 - swell * .5, 1 + swell); body.position.y = -NEST.top * (1 - swell * .5);
      for (let i = 0; i < COUNT; i++) { const a = i / COUNT * TAU + time * 1.6, out = smooth(k * 1.3 - .3 * chance(i)), r = 1 + 4.4 * out; swirl.put(i, [Math.sin(a) * r, 7.4 + (2.4 * chance(i + 4) - .4) * out, Math.cos(a) * r], Math.max(.001, out), [-Math.PI / 2, a - Math.PI / 2, 0]); }
    };
  });
  // The other hives sway on their boughs, each with a few bees round it.
  set.prop('hanging-hives', 'Hanging hives', [HIVE.x, 0, HIVE.z], HIVE.yaw, { y: -30, radius: .1 }, 'hum', object => {
    const nests = HANGING.map(([x, y, z, size, yaw], i) => { const { object: nest } = createNest(THREE, object, kit, { at: [x, y, z], yaw, size }), touch = mesh(new THREE.SphereGeometry(5, 8, 6), new THREE.MeshBasicMaterial({ visible: false }), 0, -5.5, 0, 1, 1, 1, nest); touch.name = 'Hanging hive touch area'; return { nest, x, y, z, size, yaw, i }; });
    const EACH = 6, bees = createInstances(THREE, object, 'Bees of the hanging hives', crowdBeeShape(THREE), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), nests.length * EACH);
    return (k, time) => { for (const { nest, x, y, z, size, yaw, i } of nests) { nest.rotation.set(.03 * Math.sin(time * .8 + i), yaw, .04 * Math.sin(time * .7 + i * 2) + .16 * k * Math.sin(time * 2.2 + i)); for (let n = 0; n < EACH; n++) { const a = n / EACH * TAU + time * (.6 + .1 * i), r = 5.2 * size + .5 * chance(i * 9 + n) + .8 * k; bees.put(i * EACH + n, [x + Math.sin(a) * r, y - 5.6 * size + 1.2 * Math.sin(time * .9 + n * 2), z + Math.cos(a) * r], .6 + .15 * k, [-Math.PI / 2, a - Math.PI / 2, 0]); } } };
  });
  // The guard at the door, with a blade of grass for a spear.
  const [gx, gy, gz] = atHive(-1.95, NEST.board, 5);
  set.prop('guard', 'Guard bee', [gx, gy, gz], HIVE.yaw + .3, { y: .8, radius: 1 }, 'salute', object => {
    const bee = createBee(THREE, object, kit, { name: 'Worker bee', size: .76, colors: { fur: 0xf8b838, collar: 0xff8a6a } }), spear = addGroup(THREE, object, 'Grass spear', -.5, 0, .3);
    mesh(new THREE.ConeGeometry(.05, 1.7, 5).translate(0, .85, 0), matte(0x6cc050), 0, 0, 0, 1, 1, 1, spear); let before = 0;
    return (k, time, phase) => { Object.assign(bee, { rear: .9, wave: k, flap: .5 * k }); const hop = .35 * k * Math.sin(phase * .5) ** 2; bee.object.position.y = footing(.76, .9) + hop; spear.position.y = hop; bee.update(Math.max(0, time - before)); before = time; };
  });
  set.prop('ladybird', 'Ladybird', [LADYBIRD[0], landAt(...LADYBIRD), LADYBIRD[1]], -.5, { y: 2.8, radius: 1.1 }, 'hops', object => {
    mesh(new THREE.CylinderGeometry(.09, .13, 2.4, 6).translate(0, 1.2, 0), matte(0x7cc05a), 0, 0, 0, 1, 1, 1, object); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; mesh(round, matte(0xffffff), Math.sin(a) * .85, 2.4, Math.cos(a) * .85, .24, .07, .46, object).rotation.y = a; } mesh(round, matte(0xffce3a), 0, 2.42, 0, .55, .17, .55, object);
    const bug = addGroup(THREE, object, 'Ladybird bug', 0, 2.55, 0); bug.scale.setScalar(1.45); mesh(round, matte(dark), 0, .2, .38, .27, .25, .24, bug); mesh(round, matte(dark), 0, .12, 0, .45, .16, .5, bug); eyes(bug, .11, .27, .58, .06);
    const shells = [-1, 1].map(s => { const shell = addGroup(THREE, bug, 'Ladybird shell', s * .04, .2, .28); mesh(round, matte(0xf0483c), s * .2, .08, -.36, .27, .3, .5, shell); for (const [x, y, z] of [[.24, .33, -.2], [.3, .3, -.55], [.1, .36, -.45]]) mesh(round, matte(dark), s * x, y, z, .085, .06, .085, shell); return { shell, s }; });
    return (k, time, phase) => { bug.position.y = 2.55 + .75 * k * Math.sin(phase * .5) ** 2; bug.rotation.y = .5 * Math.sin(time * .4); for (const { shell, s } of shells) shell.rotation.set(0, s * -.75 * k, s * .35 * k); };
  });
  set.prop('dragonfly', 'Dragonfly', [POND.x - 1, 3.6, POND.z - 1], -2.4, { y: 0, radius: 1.8 }, 'whirr', object => {
    const fly = addGroup(THREE, object, 'Dragonfly body'), teal = matte(0x2ab8b0); mesh(round, teal, 0, 0, .3, .34, .34, .42, fly); for (let i = 0; i < 6; i++) mesh(round, matte(i % 2 ? 0x2ab8b0 : 0x7af0d0), 0, 0, -.2 - i * .38, .19 - i * .012, .19 - i * .012, .26, fly);
    mesh(round, teal, 0, .06, .78, .32, .28, .26, fly); eyes(fly, .2, .13, .95, .12); const glass = lambert(THREE, 0xd8f8ff, { emissive: 0x486a74 });
    const wings = [-1, 1].flatMap(s => [.35, -.05].map((z, i) => { const wing = addGroup(THREE, fly, 'Dragonfly wing', s * .18, .24, z); mesh(round, glass, s * .85, 0, 0, .85, .02, .2, wing).rotation.y = s * (i ? .22 : -.12); return { wing, s, i }; }));
    let around = 0, before = 0;
    return (k, time) => { around = time ? around + Math.max(0, time - before) * (.35 + 1.1 * k) : 0; before = time; fly.position.set(2.6 * Math.sin(around), .4 * Math.sin(time * 1.3) + 1.1 * k, 1.8 * Math.sin(around * 2) * .6); fly.rotation.set(0, .8 * Math.sin(around + 1), -.3 * Math.cos(around) * k); for (const { wing, s, i } of wings) wing.rotation.z = s * (.1 + .3 * Math.sin(time * 15 + i * 2)); };
  });
  set.prop('frog', 'Frog', [POND.x - 4, -.05, POND.z - 2.6], -2.3, { y: .8, radius: 1.3 }, 'croak', object => {
    mesh(new THREE.CylinderGeometry(1.35, 1.35, .1, 14, 1, false, .4, TAU - .6), matte(0x3f9244), 0, 0, 0, 1, 1, 1, object); const frog = addGroup(THREE, object, 'Frog body', 0, .1, 0), green = matte(0x9ade4a);
    mesh(round, green, 0, .5, -.05, .65, .48, .62, frog); mesh(round, matte(0xf0ffc4), 0, .4, .22, .48, .36, .42, frog); for (const s of [-1, 1]) { mesh(round, green, s * .34, .98, .16, .23, .23, .22, frog); mesh(round, green, s * .62, .24, -.1, .26, .22, .46, frog); mesh(round, matte(0x72bc3a), s * .5, .08, .45, .22, .07, .24, frog); } eyes(frog, .35, 1, .37, .1); smile(frog, .62, .6, .17);
    const throat = mesh(round, matte(0xffd8a0), 0, .32, .52, .2, .16, .16, frog); throat.name = 'Frog throat';
    return (k, time, phase) => { const puff = .5 + .5 * Math.sin(phase * .8); throat.scale.set(.2 + .2 * k * puff, .16 + .18 * k * puff, .16 + .18 * k * puff); frog.position.y = .1 + .7 * k * Math.sin(phase * .4) ** 2; frog.scale.y = 1 + .03 * Math.sin(time * 1.8); };
  });
  // Sunflowers that turn their faces to whoever taps them.
  set.prop('sunflowers', 'Sunflowers', [-14, landAt(-14, 9), 9], 2.1, { y: 4.6, radius: 3.4 }, 'bloom', object => {
    const heads = [[0, 0, 6.2, 1.5], [-2.8, .6, 4.9, 1.2], [2.7, .4, 5.3, 1.3], [1.1, 2, 3.7, 1], [-1.4, 2.2, 3.9, 1]].map(([x, z, h, s], i) => { mesh(new THREE.CylinderGeometry(.14, .2, h, 6).translate(0, h / 2, 0), matte(0x6ab04a), x, 0, z, 1, 1, 1, object); for (const [e, u] of [[-1, .35], [1, .55]]) mesh(round, matte(0x58a042), x + e * .7, h * u, z, .75, .1, .42, object).rotation.z = e * .4; const head = addGroup(THREE, object, 'Sunflower head', x, h, z); head.scale.setScalar(s); for (let n = 0; n < 14; n++) { const a = n / 14 * TAU; mesh(round, matte(n % 2 ? 0xffc21e : 0xffd84a), Math.sin(a) * .82, Math.cos(a) * .82, 0, .2, .42, .07, head).rotation.z = -a; } mesh(round, matte(0x8a4e28), 0, 0, .06, .6, .6, .2, head); eyes(head, .2, .1, .25, .08); smile(head, -.1, .26, .13); return { head, i }; });
    return (k, time, phase) => { for (const { head, i } of heads) head.rotation.set(-.15 + .05 * Math.sin(time * .9 + i), .25 * Math.sin(time * .35) + .35 * k * Math.sin(phase * .5 + i), .06 * Math.sin(time * .8 + i * 2) + .28 * k * Math.sin(phase * .6)); };
  });
  // Rows of lavender: a tap sends a wave through them.
  set.prop('lavender', 'Lavender field', [0, 0, 0], 0, { y: -9, radius: .1 }, 'breeze', object => {
    const ROWS = 7, EACH = 22, plants = []; for (let row = 0; row < ROWS; row++) for (let i = 0; i < EACH; i++) { const [x, z] = lavenderRow(row, i / (EACH - 1)); plants.push([x, landAt(x, z), z, row, i]); }
    const bushes = createInstances(THREE, object, 'Lavender bushes', new THREE.IcosahedronGeometry(1, 0), matte(0x6a9a68), plants.length), spikes = createInstances(THREE, object, 'Lavender spikes', new THREE.ConeGeometry(.13, 1.2, 5).translate(0, .6, 0), lambert(THREE, 0xffffff, { emissive: 0x20103a }), plants.length * 5); plants.forEach(([x, y, z], i) => { bushes.put(i, [x, y + .3, z], [.62, .5, .62]); for (let n = 0; n < 5; n++) spikes.color(i * 5 + n, [0x9a72e8, 0xb48af4, 0x8460d8][(i + n) % 3]); });
    const [tx, tz] = lavenderRow(3, .5), touch = mesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ visible: false }), tx, 1, tz, 9, 2, 8, object); touch.name = 'Lavender touch area';
    return (k, time, phase) => plants.forEach(([x, y, z, row, i], p) => { const sway = .06 * Math.sin(time * 1.2 + i * .5 + row) + .4 * k * Math.sin(phase * .6 - i * .45); for (let n = 0; n < 5; n++) { const a = n / 5 * TAU + p; spikes.put(p * 5 + n, [x + Math.sin(a) * .3, y + .6 + .5 * k * Math.max(0, Math.sin(phase * .6 - i * .45)), z + Math.cos(a) * .3], 1, [.18 * Math.cos(a), 0, -.18 * Math.sin(a) + sway]); } });
  });
  set.prop('balloon', 'Hot-air balloon', [10, 15.5, -28], .3, { y: 0, radius: 4.6 }, 'burner', object => {
    const ship = addGroup(THREE, object, 'Balloon ship'), tints = [0xff6a6a, 0xfff0d8, 0x4ab8e0, 0xffd04a]; for (let i = 0; i < 12; i++) mesh(new THREE.SphereGeometry(3.6, 2, 12, i / 12 * TAU, TAU / 12), matte(tints[i % 4]), 0, 1.2, 0, 1, 1.12, 1, ship);
    mesh(new THREE.CylinderGeometry(1.3, .8, .7, 12, 1, true), lambert(THREE, 0xff6a6a, { side: THREE.DoubleSide }), 0, -2.95, 0, 1, 1, 1, ship); mesh(box, matte(0xb87a44), 0, -5, 0, 1.6, 1.1, 1.6, ship); mesh(box, matte(0x8a5630), 0, -4.4, 0, 1.8, .2, 1.8, ship); for (const x of [-.7, .7]) for (const z of [-.7, .7]) mesh(new THREE.CylinderGeometry(.04, .04, 1.4, 4), matte(0x8a5630), x, -3.8, z, 1, 1, 1, ship);
    mesh(round, matte(0xfff0e0), 0, -4, 0, .5, .45, .45, ship); for (const s of [-1, 1]) mesh(round, matte(0xfff0e0), s * .2, -3.35, 0, .12, .42, .1, ship); eyes(ship, .17, -3.95, .42, .07); // a rabbit on a journey
    const flame = mesh(new THREE.ConeGeometry(.35, 1, 7), lambert(THREE, 0xffb02a, { emissive: 0xff7a10 }), 0, -2.7, 0, .01, .01, .01, ship); flame.name = 'Balloon flame';
    return (k, time) => { ship.position.set(.8 * Math.sin(time * .23), .5 * Math.sin(time * .5) + 2.2 * k, 0); ship.rotation.z = .04 * Math.sin(time * .6) + .08 * k * Math.sin(time * 2); const f = Math.max(.01, k * (1 + .2 * Math.sin(time * 11))); flame.scale.set(f, f * 1.3, f); };
  });
  set.prop('cloud', 'Sleepy cloud', [-4, 15.5, -28], .14, { y: 0, radius: 4 }, 'puff', object => {
    const cloud = addGroup(THREE, object, 'Cloud body'), white = lambert(THREE, 0xffffff, { emissive: 0x5a6470 }); for (const [x, y, z, s] of [[0, .3, 0, 2.3], [-2.2, -.3, 0, 1.6], [2.3, -.2, 0, 1.7], [-1, 1.2, -.3, 1.5], [1.1, 1.3, -.3, 1.6], [-3.4, -.7, 0, 1], [3.6, -.7, 0, 1.1]]) mesh(round, white, x, y, z, s, s * .85, s * .8, cloud); eyes(cloud, .7, .3, 1.85, .2); smile(cloud, -.15, 1.9, .32); for (const s of [-1, 1]) mesh(round, matte(0xffb8cc), s * 1.25, -.2, 1.62, .3, .18, .12, cloud);
    const COUNT = 26, drops = createInstances(THREE, object, 'Rainbow drops', new THREE.IcosahedronGeometry(.17, 1).scale(1, 1.4, 1), lambert(THREE, 0xffffff, { emissive: 0x2a2a2a }), COUNT); for (let i = 0; i < COUNT; i++) drops.color(i, [0xff6a7a, 0xffa84a, 0xffe45a, 0x8ae06a, 0x5ac4ff, 0xb48aff][i % 6]);
    return (k, time, phase) => { cloud.scale.set(1 + .02 * Math.sin(time) + .1 * k * Math.sin(phase * .7), 1 - .1 * k * Math.sin(phase * .7), 1); cloud.position.x = .6 * Math.sin(time * .3); for (let i = 0; i < COUNT; i++) { const u = (time * .55 + chance(i)) % 1; drops.put(i, [(i / COUNT - .5) * 6.4, -1.2 - 5 * u, 0], Math.max(.001, k * Math.sin(Math.PI * u))); } };
  });
  set.prop('cottage', 'Cottage', [COTTAGE.x, landAt(COTTAGE.x, COTTAGE.z), COTTAGE.z], -.35, { y: 5, radius: 7 }, 'chime', object => {
    const put = (tint, x, y, z, w, h, d) => mesh(box, matte(tint), x, y, z, w, h, d, object); put(0xfff2da, 0, 3, 0, 11, 7, 8); mesh(new THREE.CylinderGeometry(.6, 7.8, 4.6, 4).rotateY(Math.PI / 4), matte(0xc8603c), 0, 8.7, 0, 1.12, 1, .86, object); put(0xa8583c, 3.2, 9.6, -.5, 1.2, 3.6, 1.2); put(0x4a90a8, 0, 2, 4.05, 2, 4, .2); mesh(round, matte(0xffd84a), .65, 2, 4.2, .14, .14, .14, object);
    const glow = lambert(THREE, 0x9ad8f0, { emissive: 0x000000 }); glow.userData.recolors = true; for (const x of [-3.6, 3.6]) { put(0xffffff, x, 3.4, 4.05, 2.5, 2.5, .16); mesh(box, glow, x, 3.4, 4.14, 2, 2, .1, object); put(0xffffff, x, 3.4, 4.2, .16, 2, .08); put(0x8a5a38, x, 1.9, 4.4, 2.5, .6, .7); for (let i = -2; i <= 2; i++) mesh(round, matte([0xff6a8a, 0xffd04a, 0xffffff][(i + 2) % 3]), x + i * .45, 2.35, 4.5, .3, .3, .3, object); }
    for (let i = -9; i <= 9; i++) if (Math.abs(i) > 1) put(0xfffaf0, i * 1.1, .9, 8, .4, 2, .18); for (const y of [.7, 1.4]) for (const s of [-1, 1]) put(0xf0e8da, s * 6, y, 7.95, 8.6, .2, .1);
    const COUNT = 7, smoke = createInstances(THREE, object, 'Cottage smoke', round, lambert(THREE, 0xffffff, { emissive: 0x6a6a70 }), COUNT), cool = new THREE.Color(0), warm = new THREE.Color(0xc88a20);
    return (k, time) => { glow.emissive.copy(cool).lerp(warm, k); for (let i = 0; i < COUNT; i++) { const u = (time * .14 + i / COUNT) % 1; smoke.put(i, [3.2 + 1.8 * u + .3 * Math.sin(time + i), 11.4 + 5 * u, -.5], Math.max(.001, Math.sin(Math.PI * u) * (.7 + u) * (1 + .7 * k))); } };
  });
}
