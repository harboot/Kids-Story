import { addGroup } from '../../core/geometry.js';
import { TAU, chance, createInstances, lambert, shapeOf } from './props.js';

// Milkweed, the only plant a monarch caterpillar eats: a thick stem, big soft leaves with a
// pale middle rib, and round heads of pink flowers.

/** Height of a leaf's middle surface: u 0..1 from its stalk to its tip, v -1..1 across. */
export const leafRise = (u, v, { rise, droop, fold }) => rise * Math.sin(Math.PI * .9 * u) - droop * u * u + fold * v * v;
const leafHalf = (u, width) => width / 2 * Math.sin(Math.PI * Math.min(1, .03 + .97 * u ** .85)) ** .72;
export const EGG_LEAF = Object.freeze({ length: 7, width: 4.4, rise: .55, droop: .9, fold: .35 });
/** Half the width of the egg's leaf at u. */
export const leafSpan = u => leafHalf(u, EGG_LEAF.width);
const THICK = .05;

/**
 * A leaf from the origin along +x: its upper side, its under side, and its veins (raised a
 * little on both sides). One set of shapes serves many leaves.
 */
export function leafShapes(THREE, leaf) {
  const along = 16, across = 8, side = s => {
    const corners = [], at = (i, j) => { const u = i / along, v = j / across * 2 - 1; return [u * leaf.length, leafRise(u, v, leaf) + s * THICK * (1 - v ** 4), v * leafHalf(u, leaf.width)]; };
    for (let i = 0; i < along; i++) for (let j = 0; j < across; j++) {
      const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1);
      if (s > 0) corners.push(a, d, c, a, c, b); else corners.push(a, c, d, a, b, c);
    }
    return shapeOf(THREE, corners);
  };
  const veins = [], point = (u, v, s, shift = 0) => [Math.min(1, u) * leaf.length + shift, leafRise(u, v, leaf) + s * (THICK * (1 - v ** 4) + .03), v * leafHalf(Math.min(1, u), leaf.width)];
  for (const s of [-1, 1]) for (let k = 0; k < 9; k++) for (const w of [-1, 1]) {
    const u = .06 + k * .095, line = n => [u + .1 * n, w * .86 * n], thin = n => .05 * (1 - .7 * n);
    for (let n = 0; n < 5; n++) { const [u0, v0] = line(n / 5), [u1, v1] = line((n + 1) / 5), a = point(u0, v0, s, -thin(n / 5)), b = point(u0, v0, s, thin(n / 5)), c = point(u1, v1, s, thin((n + 1) / 5)), d = point(u1, v1, s, -thin((n + 1) / 5)); veins.push(a, b, c, a, c, d); }
  }
  const rib = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => new THREE.Vector3(i / 8 * leaf.length * .98 - (i ? 0 : .35), leafRise(i / 8, 0, leaf) - .02, 0))), 20, .085, 6);
  return { top: side(1), under: side(-1), veins: shapeOf(THREE, veins), rib };
}
export function leafMaterials(THREE, { top = 0x86d445, under = 0xc4e884 } = {}) {
  return { top: lambert(THREE, top, { emissive: 0x10240a }), under: lambert(THREE, under, { emissive: 0x3c5e20 }), veins: lambert(THREE, 0xd8eeb0, { side: THREE.DoubleSide, emissive: 0x3a4a20 }) };
}
export function addLeaf(THREE, parent, kit, name, shapes, looks, [x, y, z], yaw = 0, size = 1) {
  const leaf = addGroup(THREE, parent, name, x, y, z, yaw), blade = addGroup(THREE, leaf, 'Leaf blade'); blade.scale.setScalar(size);
  kit.mesh(shapes.top, looks.top, 0, 0, 0, 1, 1, 1, blade); kit.mesh(shapes.under, looks.under, 0, 0, 0, 1, 1, 1, blade);
  kit.mesh(shapes.veins, looks.veins, 0, 0, 0, 1, 1, 1, blade); kit.mesh(shapes.rib, looks.veins, 0, 0, 0, 1, 1, 1, blade);
  return leaf;
}

/** A round head of little pink flowers: returns its spots round [x, y, z] with radius r. */
const headSpots = ([x, y, z], r, count) => Array.from({ length: count }, (_, i) => { const up = 1 - (i + .5) / count * 1.7, a = i * 2.39996, k = Math.sqrt(1 - up * up); return [x + Math.sin(a) * k * r, y + up * r, z + Math.cos(a) * k * r]; });

export const PLANT = Object.freeze({ x: -3.5, z: 0, leafY: 4.93, step: Object.freeze({ y: 1.7, yaw: .9, size: .72 }), top: 12 });
/** Height of the under side of the egg's leaf. */
export const underLeaf = (u, v = 0) => PLANT.leafY + leafRise(u, v, EGG_LEAF) - .05;
/** The same under a world spot (x, z). */
export const underAt = (x, z) => { const u = (x - PLANT.x) / EGG_LEAF.length; return underLeaf(u, z / leafHalf(u, EGG_LEAF.width)); };
/** Where Otto sits on his leaf, `u` of the way along it. */
export const onStep = u => { const { y, yaw, size } = PLANT.step, r = u * EGG_LEAF.length * size; return [PLANT.x + Math.cos(yaw) * r, y + (leafRise(u, 0, EGG_LEAF) + .05) * size, PLANT.z - Math.sin(yaw) * r]; };
/** Other milkweeds round the garden: x, z, height, yaw. */
export const MILKWEEDS = Object.freeze([[-10.5, -9.5, 8, .4], [11.5, -10, 9, 2.2], [13, 7.5, 7.6, 3.5], [-12.6, 9.5, 8.6, 1.2]]);

/**
 * Mila's own plant with the leaf the egg hangs from (`leaf`, which sways: `sway` adds to it)
 * and the lower leaf Otto lives on (`step`), and more milkweeds round the garden.
 */
export function createMilkweed(THREE, scene, kit) {
  const { mesh, matte } = kit, object = addGroup(THREE, scene, 'Milkweed'), shapes = leafShapes(THREE, EGG_LEAF), looks = leafMaterials(THREE), { x, z, leafY, step, top } = PLANT;
  const stalk = (points, r) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), 18, r, 8), matte(0x7cba58), 0, 0, 0, 1, 1, 1, object);
  stalk([[x - .2, -.3, z], [x - .32, 3, z], [x - .3, 5, z], [x - .1, 8.6, z + .1], [x + .3, top, z]], .25);
  const leaf = addLeaf(THREE, object, kit, 'Egg leaf', shapes, looks, [x, leafY, z]), low = addLeaf(THREE, object, kit, 'Otto leaf', shapes, looks, [x, step.y, z], step.yaw, step.size);
  for (const [y, yaw, size] of [[8.2, 2.5, .72], [8.3, -.9, .6], [10, 1.1, .5], [10.1, 4.1, .5]]) addLeaf(THREE, object, kit, 'Upper leaf', shapes, looks, [x - .1, y, z], yaw, size);
  const heads = [[[x + .3, top + .7, z], 1.15]];
  for (const [mx, mz, h, yaw] of MILKWEEDS) {
    stalk([[mx, -.3, mz], [mx + .3, h * .5, mz], [mx + .1, h, mz + .2]], .2); heads.push([[mx + .1, h + .5, mz + .2], 1]);
    for (let i = 0; i < 4; i++) addLeaf(THREE, object, kit, 'Milkweed leaf', shapes, looks, [mx + .2, h * (.3 + .16 * i), mz], yaw + i * 1.9, .62 - .07 * i);
  }
  const each = 46, buds = createInstances(THREE, object, 'Milkweed flowers', new THREE.IcosahedronGeometry(.24, 0), lambert(THREE, 0xffffff), heads.length * each), pinks = [0xf48ab8, 0xffb4d2, 0xe86aa4, 0xffd4e4];
  heads.forEach(([middle, r], h) => headSpots(middle, r, each).forEach((at, i) => { const n = h * each + i; buds.put(n, at, .8 + .4 * chance(n), [chance(n + 9) * TAU, chance(n + 5) * TAU, 0]); buds.color(n, pinks[n % 4]); }));
  let time = 0;
  const plant = {
    object, leaf, low, sway: 0,
    update(dt) { time += dt; leaf.rotation.z = .012 * Math.sin(time * .9) + plant.sway; leaf.rotation.x = .014 * Math.sin(time * .7 + 1); low.rotation.z = .01 * Math.sin(time * .8 + 2); },
    reset() { time = plant.sway = 0; plant.update(0); },
  };
  plant.reset();
  return plant;
}
