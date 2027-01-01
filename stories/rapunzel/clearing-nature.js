import { addGroup } from '../../core/geometry.js';
import { hash2, pickTone, waves } from '../../core/terrain.js';
import { clearingHeight } from './ground.js';
import { createPainter } from './painted.js';
import { addLeafyTree, grassTuft, join, scatter } from './valley-land.js';

// The forest round the tower's clearing (scenes 2, 4 and 8) up to the horizon: ragged pines
// near and far, a few birches at the edge, grass and wild flowers. Everything that repeats
// is instanced; `day` (0..1) dims the greens of the dusk and the night.

/** A pine one unit tall with ragged, drooping tiers: light tips over a dark inside. */
export function pineGeometry(THREE, tiers = 6, sides = 10) {
  const painter = createPainter(THREE);
  painter.add(new THREE.CylinderGeometry(.016, .032, .34, 6), 0x6a4f3c, { at: [0, .16, 0] });
  for (let k = 0; k < tiers; k++) {
    const v = k / (tiers - 1), wide = .2 * (1 - v) ** .85 + .035, high = .27 - .1 * v, y = .17 + .66 * v;
    const skirt = new THREE.ConeGeometry(wide, high, sides, 1, true), points = skirt.attributes.position;
    for (let i = 0; i < points.count; i++) if (points.getY(i) < 0) {
      const a = Math.atan2(points.getX(i), points.getZ(i)), tooth = Math.round(a / (Math.PI * 2) * sides) % 2 ? .76 : 1.1;
      points.setXYZ(i, points.getX(i) * tooth, points.getY(i) - (tooth > 1 ? .03 : -.012), points.getZ(i) * tooth);
    }
    skirt.computeVertexNormals();
    painter.add(skirt, (x, py) => (py > 0 ? [0x2c5240, 0x356049][k % 2] : Math.hypot(x, 0) > wide * .3 ? 0x5c8a62 : 0x4b7a55), { at: [0, y + high / 2, 0], turn: [0, k * .7, 0] });
  }
  return painter.geometry();
}

/** Pines at `list` of [x, z, height] as one instanced mesh. */
export function addPines(THREE, parent, name, list, { day = 1, tiers, sides, height = clearingHeight } = {}) {
  const shade = hex => [16, 8, 0].reduce((sum, bit) => sum + (Math.round((hex >> bit & 255) * day) << bit), 0);
  const mesh = scatter(THREE, parent, pineGeometry(THREE, tiers, sides), name, list.map(([x, z, h]) => {
    const n = hash2(x * 3, z * 3), w = h * (.92 + n * .3);
    return [x, height(x, z) - .05, z, w, h, w, n * 6, shade(pickTone([0xd6e0d8, 0xffffff, 0xe6f0cf, 0xc4d6d4], hash2(z, x)))];
  }));
  mesh.material.vertexColors = true;
  return mesh;
}

/** Grass tufts and drifts of wild flowers round (0, 0), from `inner` to `radius`. */
export function addUndergrowth(THREE, parent, { open, stage = () => false, tint = hex => hex, count = 1900, inner = 2.4, radius = 17.4,
  grass = [0x648a4e, 0x739a56, 0x86aa60, 0x9ab568], blooms = [0xf6e7a0, 0xffffff, 0xd9a0d6, 0x93b4f0] }) {
  const tufts = [], stems = [], heads = [];
  for (let i = 0; i < count; i++) {
    const a = i * 2.39996, r = inner + (radius - inner) * Math.sqrt((i + .5) / count), h = hash2(i, 7), x = Math.cos(a) * r + (h - .5) * .5, z = Math.sin(a) * r + (hash2(7, i) - .5) * .5;
    if (!open(x, z)) continue;
    const drift = waves(x * 3 + 8, z * 3), low = stage(x, z);
    if (!low && drift > .6 && h < .5) {
      const high = .17 + .16 * h;
      stems.push([x, high / 2, z, .016, high, .016, 0, tint(0x55804a)]);
      heads.push([x, high, z, .055, .04, .055, h * 6, tint(pickTone(blooms, (waves(x * 2 - 9, z * 2) - .2) * 1.7))]);
    } else if (h < (low ? .25 : .5)) tufts.push([x, -.01, z, 1, (low ? .4 : .7) + h, 1, h * 40, tint(pickTone(grass, hash2(x, z)))]);
  }
  scatter(THREE, parent, grassTuft(THREE), 'Grass tufts', tufts);
  scatter(THREE, parent, new THREE.BoxGeometry(1, 1, 1), 'Flower stems', stems);
  scatter(THREE, parent, new THREE.IcosahedronGeometry(1, 0), 'Wild flower heads', heads);
}

/** `open(x, z)`: may grass grow here? `stage(x, z)`: only short grass, no flowers. */
export function addClearingNature(THREE, scene, kit, { pines, young, day, open, stage }) {
  const nature = addGroup(THREE, scene, 'Pine forest');
  const dim = hex => [16, 8, 0].reduce((sum, bit) => sum + (Math.round((hex >> bit & 255) * day) << bit), 0);
  addPines(THREE, nature, 'Tall pines', [...pines, ...young], { day });
  // The forest goes on over the rising ground, thinner in detail the farther it is.
  const far = [];
  for (let i = 0; i < 330; i++) {
    const a = i * 2.39996 + .5, r = 31 + 17 * Math.sqrt((i + .5) / 330), x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (Math.abs(x) < 49 && Math.abs(z) < 49) far.push([x, z, 6.5 + 5 * hash2(x, z)]);
  }
  addPines(THREE, nature, 'Far pines', far, { day: day * .96, tiers: 4, sides: 6 });
  if (day > .9) for (const [x, z, h] of [[-15.6, -8.4, 7], [16.4, -4.6, 6.4], [-17.2, 5.6, 6.2], [14.6, 11.6, 7.2], [5.5, -18, 6.8], [-7.5, 17, 6.6]]) addLeafyTree(THREE, kit, nature, x, 0, z, h, 'birch', 'Edge birch');

  addUndergrowth(THREE, nature, { open, stage, tint: dim });
  return nature;
}

/** Mountains behind the forest and, with `cloud`, heaps of cloud that drift together. */
export function addClearingHorizon(THREE, scene, kit, { mountain, snow, cloud = null, glow = 0 }) {
  const painter = createPainter(THREE);
  for (const [x, z, s] of [[-60, -26, 1], [-42, -50, 1.3], [-12, -62, 1.05], [16, -58, 1.35], [44, -44, 1], [62, -14, 1.2], [56, 26, 1], [26, 58, 1.25], [-8, 62, 1], [-40, 48, 1.3], [-62, 20, 1.05]]) {
    const cone = new THREE.ConeGeometry(14 * s, 24 * s, 8, 3), points = cone.attributes.position;
    for (let i = 0; i < points.count; i++) if (Math.abs(points.getY(i)) < 11.9 * s) { const k = .86 + .3 * hash2(Math.round(points.getX(i) * 3), Math.round(points.getZ(i) * 3)); points.setXYZ(i, points.getX(i) * k, points.getY(i), points.getZ(i) * k); }
    cone.computeVertexNormals();
    painter.add(cone, (px, py) => (py > 7.5 * s ? snow : mountain), { at: [x, 10 * s, z], turn: [0, x, 0] });
  }
  painter.mesh('Misty mountains', scene, { flatShading: true, fog: false });
  if (!cloud) return null;
  const puffs = [];
  for (const [x, y, z, s] of [[-36, 30, -44, 1], [4, 36, -60, 1.3], [42, 29, -40, 1.05], [56, 33, 14, 1.2], [12, 31, 58, 1.1], [-50, 34, 26, 1.2]])
    for (const [px, py, r] of [[-5, -.4, 1.8], [-2.2, .4, 2.6], [1.2, .7, 3], [4.4, 0, 2.3], [7, -.5, 1.4]]) puffs.push(new THREE.IcosahedronGeometry(r * s, 1).scale(1.35, .55, .9).translate(x + px * s, y + py * s, z));
  const clouds = new THREE.Mesh(join(THREE, puffs), new THREE.MeshLambertMaterial({ color: cloud, emissive: glow, fog: false }));
  clouds.name = 'Clouds';
  scene.add(clouds);
  return clouds;
}

