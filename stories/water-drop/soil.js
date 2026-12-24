import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { TAU, chance, createInstances, lambert, lerp } from './props.js';

// The forest of scene 6 and the wide hollow in the soil below it. DEPTH is the way from
// the forest floor down to the ground water, WALL the distance to the layers of soil.
export const DEPTH = 14, WALL = 25;
const REACH = 92, pick = (list, n) => list[Math.floor(chance(n) * list.length)], clamp = v => Math.max(0, Math.min(1, v));
/** Layers from top to bottom: [down to this height, colours]. */
const LAYERS = [[12.2, [0x5a3e2a, 0x66472f, 0x523624]], [8.6, [0x94613a, 0xa06c42, 0x8a5834]], [5, [0xc08a50, 0xcc985c, 0xb47e46]], [2, [0xa8765a, 0xb48468, 0x9c6a50]], [-9, [0x7c8494, 0x8a92a2, 0x707888]]];
const wave = (a, y) => .55 * Math.sin(a * 3 + y) + .35 * Math.sin(a * 7 + 2);

/** A tapering tube along `points`, from radius `from` to `to`; used for every root. */
export function rootGeometry(THREE, points, from, to, { steps = 22, sides = 7 } = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), tube = new THREE.TubeGeometry(curve, steps, 1, sides), at = tube.attributes.position, middle = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i <= steps; i++) { curve.getPointAt(i / steps, middle); const r = lerp(from, to, i / steps); for (let j = 0; j <= sides; j++) { const n = i * (sides + 1) + j; v.fromBufferAttribute(at, n).sub(middle).multiplyScalar(r).add(middle); at.setXYZ(n, v.x, v.y, v.z); } }
  tube.computeVertexNormals(); return { geometry: tube, curve };
}

const painted = (THREE, geometry, color) => { const flat = geometry.index ? geometry.toNonIndexed() : geometry, p = flat.attributes.position, colors = [], c = new THREE.Color(); for (let i = 0; i < p.count; i += 3) { c.set(color((p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3, i)); for (let k = 0; k < 3; k++) colors.push(c.r, c.g, c.b); } flat.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); flat.computeVertexNormals(); return flat; };

/** The hollow: soil walls in layers, a stony floor with ground water, the underside of the forest floor and thin roots. */
export function createSoil(THREE, world) {
  const paint = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), white = lambert(THREE, 0xffffff), solid = (geometry, name, y = 0) => { const mesh = new THREE.Mesh(geometry, paint); mesh.name = name; mesh.position.y = y; world.add(mesh); return mesh; };
  const wall = new THREE.CylinderGeometry(WALL, WALL, DEPTH + 2, 64, 22, true), at = wall.attributes.position; wall.scale(-1, 1, 1); // seen from inside
  for (let i = 0; i < at.count; i++) { const x = at.getX(i), y = at.getY(i), z = at.getZ(i), a = Math.atan2(x, z), k = 1 + .025 * Math.sin(a * 9 + y * 1.3) + .02 * Math.sin(a * 4 - y); at.setXYZ(i, x * k, y, z * k); }
  solid(painted(THREE, wall, (x, y, z, i) => { const high = y + DEPTH / 2 + wave(Math.atan2(x, z), y * .2); return pick(LAYERS.find(([low]) => high > low)[1], i); }), 'Soil layers', DEPTH / 2);
  solid(painted(THREE, new THREE.RingGeometry(.01, WALL + 2, 48, 14).rotateX(-Math.PI / 2), (x, y, z, i) => pick(Math.hypot(x, z) < 6.4 ? [0xc8b088, 0xd4bc94, 0xbca47c] : [0x9c8468, 0xa89074, 0x907a60], i)), 'Hollow floor');
  solid(painted(THREE, new THREE.CircleGeometry(WALL + 2, 40).rotateX(Math.PI / 2), (x, y, z, i) => pick([0x5a3e2a, 0x66472f, 0x4c3222], i)), 'Hollow ceiling', DEPTH - .12);
  const edge = new THREE.Shape(); for (let i = 0; i <= 44; i++) { const a = i / 44 * TAU, r = 4.7 + .25 * Math.sin(a * 4) + .15 * Math.sin(a * 7 + 1); edge[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  const water = new THREE.Mesh(new THREE.ShapeGeometry(edge).rotateX(-Math.PI / 2), new THREE.MeshPhongMaterial({ color: 0x4ab4d8, emissive: 0x0c3448, specular: 0xe0f6ff, shininess: 90 })); water.name = 'Ground water'; water.position.y = .02; world.add(water);
  const pebbles = createInstances(THREE, world, 'Pebbles', new THREE.IcosahedronGeometry(.3, 1), white, 120); for (let i = 0; i < 120; i++) { const a = i * 2.39996, r = 5.1 + 18 * chance(i) ** 1.4, s = .5 + 1 * chance(i + 4); pebbles.put(i, [Math.sin(a) * r, .04, Math.cos(a) * r], [s * 1.2, s * .7, s], [0, i, 0]); pebbles.color(i, pick([0xe4d8c4, 0xb8c0cc, 0xd0a888, 0x9ca8b8, 0xf0e8dc], i + 9)); }
  const rocks = createInstances(THREE, world, 'Buried stones', new THREE.DodecahedronGeometry(1, 0), white, 60); for (let i = 0; i < 60; i++) { const a = i * 2.39996, y = .5 + 11.5 * chance(i + 3), s = .5 + 1.1 * chance(i + 7); rocks.put(i, [Math.sin(a) * (WALL - .3), y, Math.cos(a) * (WALL - .3)], [s * 1.2, s * .8, s], [i, i * 2, 0]); rocks.color(i, pick([0xa4acb8, 0xc8bca8, 0x8c98ac, 0xd8b090], i)); }
  const clods = createInstances(THREE, world, 'Clods', new THREE.DodecahedronGeometry(1, 0), white, 90); for (let i = 0; i < 90; i++) { const a = i * 2.39996, r = (WALL - 1) * Math.sqrt((i + 6) / 96), s = .7 + 1.1 * chance(i + 2); clods.put(i, [Math.sin(a) * r, DEPTH - .2, Math.cos(a) * r], [s * 1.4, s * .7, s * 1.3], [0, i, 0]); clods.color(i, pick([0x5a3e2a, 0x6a4a32, 0x4c3222], i)); }
  const fibre = lambert(THREE, 0xe0c49c); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU + .2 * chance(i), r = 14 + 8 * chance(i + 5), x = Math.sin(a) * r, z = Math.cos(a) * r, low = 5 + 6 * chance(i + 8), bend = n => 1.6 * (chance(i * 3 + n) - .5); world.add(new THREE.Mesh(rootGeometry(THREE, [[x, DEPTH, z], [x + bend(1), lerp(DEPTH, low, .35), z + bend(2)], [x + bend(3) * 1.5, lerp(DEPTH, low, .7), z + bend(4) * 1.5], [x + bend(5) * 2, low, z + bend(6) * 2]], .2 + .2 * chance(i), .03, { steps: 10, sides: 5 }).geometry, fibre)); }
  const stars = createInstances(THREE, world, 'Glow stars', new THREE.IcosahedronGeometry(.13, 0), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), 130), spots = Array.from({ length: 130 }, (_, i) => { stars.color(i, pick([0x9cf4ff, 0xfff2a0, 0xb8ffc8, 0xffc8f0], i)); const a = i * 2.39996; return i < 90 ? [Math.sin(a) * (WALL - 1.6), 1.5 + 11 * chance(i), Math.cos(a) * (WALL - 1.6)] : [Math.sin(a) * 20 * chance(i), DEPTH - 1.2, Math.cos(a) * 20 * chance(i)]; }); let time = 0;
  const soil = { glow: 0, // 0..1: small lights twinkle in the walls
    update(dt) { time += dt; stars.mesh.visible = soil.glow > .01; if (stars.mesh.visible) spots.forEach((spot, i) => stars.put(i, spot, Math.max(.0001, soil.glow * (.75 + .45 * Math.sin(time * 1.6 + i))))); },
    reset() { time = soil.glow = 0; } };
  return soil;
}

/** The forest on top, at height DEPTH: big trunks, ferns, toadstools and fallen leaves. The view from +z stays open. */
export function createForest(THREE, world) {
  const forest = addGroup(THREE, world, 'Forest', 0, DEPTH, 0), white = lambert(THREE, 0xffffff), open = (x, z) => z > 0 && Math.abs(x) < z * 1.1 && z < 20, spread = (count, from, to, seed) => { const list = []; for (let i = 0; list.length < count; i++) { const a = i * 2.39996 + seed, r = lerp(from, to, Math.sqrt(chance(i + seed * 57))), x = Math.sin(a) * r, z = Math.cos(a) * r; if (!open(x, z)) list.push([x, z]); } return list; };
  const ground = new THREE.Mesh(painted(THREE, new THREE.RingGeometry(.01, REACH, 48, 26).rotateX(-Math.PI / 2), (x, y, z, i) => pick([0x6c9c48, 0x7cac54, 0x88703c, 0x5c8c40, 0x94b860], i)), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); ground.name = 'Forest floor'; forest.add(ground);
  const trees = [[-1.5, -13.6], ...spread(44, 13, 60, 1)], trunks = createInstances(THREE, forest, 'Trunks', new THREE.CylinderGeometry(.8, 1.35, 26, 9).translate(0, 13, 0), white, trees.length), crowns = createInstances(THREE, forest, 'Tree crowns', new THREE.IcosahedronGeometry(5, 1), white, trees.length * 2); trees.forEach(([x, z], i) => { const s = i ? .7 + .6 * chance(i) : 1.4; trunks.put(i, [x, -.2, z], [s, 1, s], [0, i, 0]); trunks.color(i, pick([0x8a5c3c, 0x7a5034, 0x9c6c48], i)); for (const k of [0, 1]) { crowns.put(i * 2 + k, [x + 2.4 * (k - .5), 17 + 5 * k + 3 * chance(i + 3), z + 1.5 * k], [1.2, .75, 1.2], [0, i, 0]); crowns.color(i * 2 + k, pick([0x4c9c48, 0x68b454, 0x3c8c48, 0x84c45c], i * 2 + k)); } });
  const fronds = spread(26, 7.5, 30, 2), ferns = createInstances(THREE, forest, 'Ferns', new THREE.ConeGeometry(.22, 2.6, 4).scale(1, 1, .25).translate(0, 1.2, 0), white, fronds.length * 7); fronds.forEach(([x, z], i) => { for (let k = 0; k < 7; k++) { ferns.put(i * 7 + k, [x, 0, z], .7 + .5 * chance(i), [.95, k / 7 * TAU + i, 0]); ferns.color(i * 7 + k, pick([0x5cb04c, 0x78c85c, 0x489c44], i + k)); } });
  const litter = createInstances(THREE, forest, 'Fallen leaves', new THREE.OctahedronGeometry(.3, 0).scale(.7, .1, 1.2), white, 150); for (let i = 0; i < 150; i++) { const a = i * 2.39996, r = 1.6 + 24 * Math.sqrt(chance(i + 6)); litter.put(i, [Math.sin(a) * r, .05, Math.cos(a) * r], .6 + .8 * chance(i), [.2 * chance(i), i, .15]); litter.color(i, pick([0xe08c3c, 0xd06038, 0xf0bc4c, 0xa8703c, 0xb8c050], i)); }
  const caps = spread(18, 7, 26, 3), stems = createInstances(THREE, forest, 'Toadstool stems', new THREE.CylinderGeometry(.14, .2, .9, 7).translate(0, .45, 0), lambert(THREE, 0xfff2dc), 18), hats = createInstances(THREE, forest, 'Toadstool hats', new THREE.SphereGeometry(.6, 10, 5, 0, TAU, 0, Math.PI / 2).scale(1, .75, 1).translate(0, .8, 0), white, 18); caps.forEach(([x, z], i) => { const s = .8 + .9 * chance(i); stems.put(i, [x, 0, z], s); hats.put(i, [x, 0, z], s); hats.color(i, pick([0xe04c40, 0xf0a03c, 0xd87898], i)); });
  // The leaf that catches Plip.
  const plant = addGroup(THREE, forest, 'Landing leaf', 1.9, 0, -.5), leaf = addGroup(THREE, plant, 'Landing blade', 1.1, 1.7, 0), blade = new THREE.CircleGeometry(1.35, 14).scale(1.15, .8, 1).rotateX(-Math.PI / 2).translate(-1.1, 0, 0), green = lambert(THREE, 0x6cc850, { side: THREE.DoubleSide }); leaf.add(new THREE.Mesh(blade, green)); const rib = new THREE.Mesh(new THREE.BoxGeometry(2.6, .05, .07), lambert(THREE, 0xc4f090)); rib.position.x = -1.1; leaf.add(rib); plant.add(new THREE.Mesh(rootGeometry(THREE, [[1.6, 0, -.3], [1.7, .9, -.2], [1.1, 1.7, 0]], .1, .06, { steps: 8, sides: 6 }).geometry, lambert(THREE, 0x58a044)));
  return { object: forest, bend: 0, update() { leaf.rotation.z = .05 + .45 * this.bend; }, reset() { this.bend = 0; } };
}

/** A thin root that comes down from the ceiling over the middle to sip: `reach` 0..1, `lump` 0..1 how high the swallowed drop is. */
export function createSipRoot(THREE, scene) {
  const top = DEPTH + 1, low = 2.35, group = addGroup(THREE, scene, 'Sip root'), { geometry, curve } = rootGeometry(THREE, [[0, 0, 0], [.1, .8, 0], [-.25, 3, .1], [.3, 6, -.1], [0, 9, 0], [.1, 13, 0]], .2, .5, { steps: 30, sides: 8 }), skin = lambert(THREE, 0xe8cca0); group.add(new THREE.Mesh(geometry, skin));
  for (const [y, s] of [[1.2, 1], [2.4, -1], [4, 1], [5.4, -1]]) group.add(new THREE.Mesh(rootGeometry(THREE, [[0, y, 0], [s * .5, y - .15, .1], [s * .9, y - .6, .1]], .09, .02, { steps: 6, sides: 5 }).geometry, skin));
  const lump = new THREE.Mesh(new THREE.IcosahedronGeometry(.62, 2), new THREE.MeshPhongMaterial({ color: 0x58bcf8, emissive: 0x104468, shininess: 80 })); lump.name = 'Lump'; group.add(lump); const p = new THREE.Vector3();
  const sip = { low, reach: 0, lump: 0, full: 0, update() { group.visible = sip.reach > .01; group.position.y = lerp(top, low, smooth(sip.reach)); curve.getPointAt(clamp(sip.lump) * .8, p); lump.position.copy(p); lump.visible = sip.full > .02; lump.scale.setScalar(Math.max(.001, sip.full)); }, reset() { sip.reach = sip.lump = sip.full = 0; } };
  return sip;
}
