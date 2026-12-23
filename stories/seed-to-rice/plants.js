import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { TAU, chance, createInstances, lambert, shapeOf } from './props.js';

// The green things of "From Seed to Rice": rice from seedling to golden ear, palms, bananas.

/** A bundle of thin blades of grass: [x, z] spots, each with a few leaves that bend outward. */
export function bladesOf(THREE, spots, { height, width, leaves = 4, bend = .35 }) {
  const corners = [];
  spots.forEach(([x, z], n) => {
    for (let i = 0; i < leaves; i++) {
      const a = (i + chance(n * 7 + i)) / leaves * TAU, h = height * (.75 + .4 * chance(n * 13 + i)), out = h * bend, sx = Math.sin(a), sz = Math.cos(a), w = width / 2;
      const low = [[x - sz * w, 0, z + sx * w], [x + sz * w, 0, z - sx * w]], mid = [[x + sx * out * .35 - sz * w, h * .6, z + sz * out * .35 + sx * w], [x + sx * out * .35 + sz * w, h * .6, z + sz * out * .35 - sx * w]], tip = [x + sx * out, h, z + sz * out];
      corners.push(low[0], low[1], mid[1], low[0], mid[1], mid[0], mid[0], mid[1], tip);
    }
  });
  return shapeOf(THREE, corners);
}

export const TRAY = Object.freeze({ width: .86, depth: .52, height: .1 });

/** Trays of young rice: `add(parent, x, y, z, yaw)` returns one with its `blades` group. */
export function createTrays(THREE, kit) {
  const { mesh, box, matte } = kit, spots = [];
  for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) spots.push([(i - 4) * .088, (j - 2) * .09]);
  const geometry = bladesOf(THREE, spots, { height: .3, width: .022 }), green = lambert(THREE, 0x8fdc4a, { side: THREE.DoubleSide, emissive: 0x1c3a08 });
  return { add(parent, x, y, z, yaw = 0) {
    const tray = addGroup(THREE, parent, 'Rice tray', x, y, z, yaw), { width, depth, height } = TRAY;
    mesh(box, matte(0x6a4a34), 0, .02, 0, width, .04, depth, tray); mesh(box, matte(0x7a5a3e), 0, .06, 0, width - .04, .05, depth - .04, tray);
    for (const s of [-1, 1]) { mesh(box, matte(0xd8a864), s * width / 2, height / 2, 0, .035, height, depth + .035, tray); mesh(box, matte(0xd8a864), 0, height / 2, s * depth / 2, width, height, .035, tray); }
    const blades = addGroup(THREE, tray, 'Young rice', 0, .08, 0);
    mesh(geometry, green, 0, 0, 0, 1, 1, 1, blades).name = 'Rice blades';
    return { object: tray, blades };
  } };
}

/**
 * A clay pot with one rice plant that can grow before your eyes: `grow` 0..1 from bare soil
 * to a full green plant, `ripe` 0..1 brings out the ears and turns them golden.
 */
export function createRicePot(THREE, scene, kit, { x, z }) {
  const { mesh, box, round, matte } = kit, object = addGroup(THREE, scene, 'Rice pot', x, 0, z), SOIL = .5;
  // One turned shape with a real inside; the soil lies below the rim, so no two faces share a height.
  const side = new THREE.MeshLambertMaterial({ color: 0xc8693f, flatShading: true, side: THREE.DoubleSide }), turned = (points, material) => mesh(new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), 22), material, 0, 0, 0, 1, 1, 1, object);
  turned([[0, .01], [.29, .01], [.3, .03], [.41, .47]], side); turned([[.405, .46], [.47, .475], [.48, .53], [.47, .59], [.44, .605], [.4, .59], [.385, .44]], new THREE.MeshLambertMaterial({ color: 0xd87c50, flatShading: true, side: THREE.DoubleSide }));
  mesh(new THREE.CylinderGeometry(.39, .34, .16, 22), matte(0x5a3e2e), 0, SOIL - .08, 0, 1, 1, 1, object);
  for (let i = 0; i < 22; i++) { const a = i * 2.39996, r = .33 * Math.sqrt((i + .5) / 22), size = .022 + .024 * chance(i + 9); mesh(round, matte([0x6e4c38, 0x4c3426, 0x7a5640][i % 3]), Math.sin(a) * r, SOIL + size * .15, Math.cos(a) * r, size * 1.3, size * .75, size, object); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; mesh(box, matte(0xffe0a8), Math.sin(a) * .362, .27, Math.cos(a) * .362, .075, .075, .03, object).rotation.set(.24, a, Math.PI / 4, 'YXZ'); }
  const plant = addGroup(THREE, object, 'Rice plant', 0, SOIL, 0), leaf = lambert(THREE, 0x66b83c, { side: THREE.DoubleSide, emissive: 0x142c08 });
  mesh(bladesOf(THREE, [[0, 0], [.05, .03], [-.05, .02], [.01, -.05]], { height: 1.05, width: .05, leaves: 6, bend: .42 }), leaf, 0, 0, 0, 1, 1, 1, plant).name = 'Rice leaves';
  const grain = lambert(THREE, 0xffc83a, { emissive: 0x4a3000 }), ears = Array.from({ length: 6 }, (_, i) => {
    const a = i / 6 * TAU + .3, ear = addGroup(THREE, plant, 'Rice ear', Math.sin(a) * .1, .92, Math.cos(a) * .1, a), bow = addGroup(THREE, ear, 'Rice ear bow');
    for (let n = 0; n < 11; n++) { const u = n / 10, side = n % 2 ? 1 : -1; mesh(round, grain, side * .03 * (1 - u * .5), .12 + .2 * Math.sin(u * 2.5) - .12 * u, .03 + .36 * u, .026, .026, .046, bow); }
    return bow;
  });
  let time = x;
  const pot = {
    object, plant, grow: 0, ripe: 0,
    update(dt) {
      time += dt;
      const g = Math.max(.001, smooth(pot.grow)), r = Math.max(.001, smooth(pot.ripe));
      plant.visible = pot.grow > .004; plant.scale.set(.35 * Math.min(1, g * 4) + .65 * g, g, .35 * Math.min(1, g * 4) + .65 * g);
      plant.rotation.z = .05 * Math.sin(time * 1.4); plant.rotation.x = .04 * Math.sin(time * 1.1);
      for (const ear of ears) { ear.visible = pot.ripe > .004; ear.scale.setScalar(r); ear.rotation.x = .45 * r + .06 * Math.sin(time * 1.7 + ear.id); }
    },
    reset() { time = x; pot.grow = pot.ripe = 0; pot.update(0); },
  };
  pot.reset();
  return pot;
}

/** One crown of palm leaves, drawn as one geometry; the trunk's top is at the origin. */
function crownOf(THREE, { leaves = 11, length = 2.7 } = {}) {
  const corners = [];
  for (let i = 0; i < leaves; i++) {
    const a = i / leaves * TAU + .2 * chance(i), long = length * (.85 + .3 * chance(i + 40)), lift = i % 2 ? .75 : .35, sx = Math.sin(a), sz = Math.cos(a);
    const at = u => ({ r: long * u, y: long * (lift * u - (lift + .35) * u * u), w: .34 * Math.sin(Math.PI * Math.min(1, .12 + u * .9)) + .03 });
    for (let n = 0; n < 6; n++) {
      const p = at(n / 6), q = at((n + 1) / 6), point = ({ r, y, w }, side) => [sx * r + side * sz * w, y - Math.abs(side) * w * .55, sz * r - side * sx * w];
      for (const side of [-1, 1]) corners.push(point(p, 0), point(p, side), point(q, side), point(p, 0), point(q, side), point(q, 0));
    }
  }
  return shapeOf(THREE, corners);
}
const palmLeaf = THREE => lambert(THREE, 0x55a83e, { side: THREE.DoubleSide, emissive: 0x0e2408 });
const COCONUTS = Object.freeze([[.2, .1], [-.16, .18], [.02, -.24], [-.22, -.08]]);

/** A row of coconut palms [x, z, height]: instanced trunks and crowns that sway in the breeze. */
export function createPalms(THREE, parent, kit, palms) {
  const rings = 7, trunks = createInstances(THREE, parent, 'Palm trunks', new THREE.CylinderGeometry(.14, .19, 1, 7), kit.matte(0xa98662), palms.length * rings);
  const crowns = createInstances(THREE, parent, 'Palm crowns', crownOf(THREE), palmLeaf(THREE), palms.length), nuts = createInstances(THREE, parent, 'Palm coconuts', new THREE.IcosahedronGeometry(.17, 1), kit.matte(0x9a6a3c), palms.length * COCONUTS.length);
  const tops = palms.map(([x, z, h], i) => {
    const a = chance(i + 5) * TAU, bend = .09 * h, spot = u => [x + Math.sin(a) * bend * u * u, h * u, z + Math.cos(a) * bend * u * u];
    for (let n = 0; n < rings; n++) { const [px, py, pz] = spot((n + .5) / rings), s = 1.15 - n * .05; trunks.put(i * rings + n, [px, py, pz], [s, h / rings * 1.06, s]); }
    const top = spot(1);
    COCONUTS.forEach(([dx, dz], n) => nuts.put(i * COCONUTS.length + n, [top[0] + dx, top[1] - .14, top[2] + dz]));
    return { top, yaw: a };
  });
  let time = 0;
  const grove = {
    update(dt) { time += dt; tops.forEach(({ top, yaw }, i) => crowns.put(i, top, .95 + .2 * chance(i + 20), [.05 * Math.sin(time * .9 + i), yaw, .06 * Math.sin(time * .7 + i * 1.7)])); },
    reset() { time = 0; grove.update(0); },
  };
  grove.reset();
  return grove;
}

/** One palm close by, for a tap: `build(object)` returns its `crown` and three loose coconuts. */
export function buildPalm(THREE, kit, object, height) {
  const { mesh, round, matte } = kit;
  for (let n = 0; n < 8; n++) mesh(new THREE.CylinderGeometry(.17 - n * .008, .22 - n * .008, height / 8 * 1.05, 9), matte(n % 2 ? 0xa98662 : 0xb8956e), .06 * n * n / 8, height * (n + .5) / 8, 0, 1, 1, 1, object);
  const crown = addGroup(THREE, object, 'Palm crown', .43, height, 0);
  mesh(crownOf(THREE, { leaves: 12, length: 2.9 }), palmLeaf(THREE), 0, 0, 0, 1, 1, 1, crown).name = 'Palm leaves';
  const nuts = [[.55, .3], [.3, -.32], [.75, -.1]].map(([x, z]) => { const nut = addGroup(THREE, object, 'Coconut', x, height - .2, z); mesh(round, matte(0x8a5a30), 0, 0, 0, .2, .22, .2, nut); return nut; });
  return { crown, nuts };
}

/** Banana plants [x, z, height] as two instanced meshes. */
export function createBananas(THREE, parent, kit, plants) {
  const corners = [];
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * TAU, sx = Math.sin(a), sz = Math.cos(a), at = u => [1.25 * u, 1 + .95 * u - 1.05 * u * u, .3 * Math.sin(Math.PI * Math.min(1, .1 + .9 * u))];
    for (let n = 0; n < 4; n++) { const [r, y, w] = at(n / 4), [R, Y, W] = at((n + 1) / 4); for (const s of [-1, 1]) corners.push([sx * r, y, sz * r], [sx * r + s * sz * w, y + w * .3, sz * r - s * sx * w], [sx * R + s * sz * W, Y + W * .3, sz * R - s * sx * W], [sx * r, y, sz * r], [sx * R + s * sz * W, Y + W * .3, sz * R - s * sx * W], [sx * R, Y, sz * R]); }
  }
  const stems = createInstances(THREE, parent, 'Banana stems', new THREE.CylinderGeometry(.11, .17, 1.05, 7).translate(0, .52, 0), kit.matte(0x9cc05a), plants.length), leaves = createInstances(THREE, parent, 'Banana leaves', shapeOf(THREE, corners), lambert(THREE, 0x7cc648, { side: THREE.DoubleSide, emissive: 0x16300a }), plants.length);
  plants.forEach(([x, z, s], i) => { stems.put(i, [x, 0, z], s); leaves.put(i, [x, 0, z], s, [0, chance(i) * TAU, 0]); });
}
