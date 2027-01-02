import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';

// The crafted parts of the dwarfs' cottage (cottage.js): shingles, stones, roses, herbs, carved
// beds. Each set is one painted mesh, so a rich house costs few draw calls.
const TAU = Math.PI * 2;
/** Each dwarf's own colour, in the order of `DWARFS`: the bed, the chair and the mug. */
export const DWARF_COLORS = Object.freeze([0x8b9f82, 0xc59b73, 0xc18e93, 0x83a7b3, 0x9b91b7, 0xd0b771, 0x7e9d9a]);
const STONES = [0xb7aa96, 0xa39682, 0xc4b8a4, 0x958a7a], noise = i => Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;

/** Rows of uneven wooden shingles on both slopes of the roof, and a ridge. */
export function shingles(THREE, room, { half, ridge, low, depth, z }) {
  const paint = createPainter(THREE), slab = new THREE.BoxGeometry(1, 1, 1), angle = Math.atan2(ridge, half), rows = 11, across = 15, tints = [0x8f5a4e, 0xa0685a, 0x7e4d45, 0x96604f];
  for (const s of [-1, 1]) for (let r = 0; r < rows; r++) for (let i = 0; i < across + r % 2; i++) {
    const u = (r + .5) / rows, x = half * (1 - u) + .06, w = depth / across, n = noise(r * 31 + i * 7 + s), edge = r % 2 && (i === 0 || i === across);
    const at = z - depth / 2 + (i + (r % 2 ? 0 : .5)) * w + (edge ? (i ? -.25 : .25) * w : 0);
    paint.add(slab, tints[Math.floor(n * 4)], { at: [s * x, low + ridge * u + .12 + .02 * n, at], turn: [0, 0, -s * (angle - .1)], scale: [Math.hypot(half, ridge) / rows * 1.28, .075, w * (edge ? .48 : .95)] });
  }
  for (let i = 0; i < 10; i++) paint.add(slab, tints[i % 2], { at: [0, low + ridge + .22, z + (i - 4.5) * depth / 10], turn: [0, 0, Math.PI / 4], scale: [.34, .34, depth / 10 - .03] });
  return paint.mesh('Cottage roof shingles', room, { flatShading: true });
}

/** Round field stones along the foot of a wall or round a hearth: [x, y, z, width, height, depth]. */
export function stones(THREE, parent, name, list) {
  const paint = createPainter(THREE), rock = new THREE.DodecahedronGeometry(.5, 0);
  list.forEach(([x, y, z, w, h, d], i) => paint.add(rock, STONES[i % 4], { at: [x, y, z], turn: [.3 * noise(i), noise(i + 3) * 3, .3 * noise(i + 9)], scale: [w, h, d] }));
  return paint.mesh(name, parent, { flatShading: true });
}

/** Climbing roses: leaves and blooms along `lines` of [x, y, z] points. */
export function roses(THREE, parent, name, lines) {
  const paint = createPainter(THREE), ball = new THREE.IcosahedronGeometry(1, 0), stem = new THREE.CylinderGeometry(.018, .026, 1, 5);
  let n = 0;
  for (const line of lines) for (let j = 1; j < line.length; j++) {
    const a = new THREE.Vector3(...line[j - 1]), b = new THREE.Vector3(...line[j]), way = b.clone().sub(a), long = way.length(), turn = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.clone().normalize()), 'YXZ');
    paint.add(stem, 0x7c6248, { at: a.clone().lerp(b, .5).toArray(), turn: [turn.x, turn.y, turn.z], scale: [1, long, 1] });
    for (let i = 0; i < long * 15; i++, n++) { const p = a.clone().lerp(b, noise(n)), r = .17 * noise(n + 50), t = noise(n + 20) * TAU, bloom = n % 5 === 0; p.x += Math.cos(t) * r; p.y += Math.sin(t) * r; p.z += .05 + .09 * noise(n + 70);
      const s = bloom ? .07 + .03 * noise(n + 4) : .075; paint.add(ball, bloom ? [0xe58a9c, 0xf6d3d2, 0xd35f78][n % 3] : [0x5f8a4c, 0x76a05a, 0x4f7a45][n % 3], { at: p.toArray(), turn: [t, t * 2, 0], scale: bloom ? [s, s, s * .8] : [s * 1.25, s * .8, s * .4] }); }
  }
  return paint.mesh(name, parent, { flatShading: true });
}

/** Bundles of drying herbs, onions and copper pots on a rail from `x0` to `x1`. */
export function hanging(THREE, kit, parent, [x0, x1], y, z) {
  const rail = addGroup(THREE, parent, 'Hanging herbs and pots'), paint = createPainter(THREE), ball = new THREE.IcosahedronGeometry(1, 1), cone = new THREE.ConeGeometry(1, 1, 7), rod = new THREE.CylinderGeometry(.5, .5, 1, 7), pot = new THREE.CylinderGeometry(.13, .1, .13, 14), count = 7;
  paint.add(rod, 0x654a3e, { at: [(x0 + x1) / 2, y, z], turn: [0, 0, Math.PI / 2], scale: [.055, x1 - x0, .055] });
  for (let i = 0; i < count; i++) {
    const x = x0 + (x1 - x0) * (i + .5) / count, kind = i % 3, drop = .12 + .06 * (i % 2);
    paint.add(rod, 0xc7ad7b, { at: [x, y - drop / 2, z], scale: [.018, drop, .018] });
    if (kind === 0) for (let j = 0; j < 7; j++) paint.add(cone, j % 2 ? 0x7f9a5d : 0xa8a0c6, { at: [x + .05 * Math.cos(j), y - drop - .15, z + .05 * Math.sin(j)], turn: [.25 * Math.sin(j), 0, .25 * Math.cos(j)], scale: [.035, .3, .035] });
    else if (kind === 1) { paint.add(pot, 0xc07a4e, { at: [x, y - drop - .16, z], scale: [1.1, 1.1, 1.1] }); paint.add(rod, 0x8d5638, { at: [x, y - drop - .02, z], scale: [.03, .16, .05] }); }
    else for (let j = 0; j < 4; j++) paint.add(ball, [0xd9a25c, 0xe3c08a][j % 2], { at: [x + .04 * (j % 2 ? 1 : -1), y - drop - .05 - j * .08, z], scale: [.055, .06, .055] });
  }
  paint.mesh('Herbs and pots', rail); return rail;
}

/** Seven little hats on pegs along a side wall: their owners are out (`x` the wall's face). */
export function hatPegs(THREE, parent, x, y, z0, step) {
  const paint = createPainter(THREE), cone = new THREE.ConeGeometry(.5, 1, 10), rod = new THREE.BoxGeometry(1, 1, 1), ring = new THREE.TorusGeometry(.5, .12, 6, 12).rotateX(Math.PI / 2), s = Math.sign(x);
  paint.add(rod, 0x916243, { at: [x, y + .12, z0 + step * 3], scale: [.06, .16, step * 7.1] });
  for (let i = 0; i < 7; i++) { const z = z0 + i * step; paint.add(rod, 0x654a3e, { at: [x - s * .08, y + .12, z], scale: [.14, .05, .05] }); paint.add(cone, DWARF_COLORS[i], { at: [x - s * .13, y - .05, z], turn: [0, 0, -s * .16], scale: [.24, .42, .27] }); paint.add(ring, 0xf1e4c8, { at: [x - s * .15, y - .24, z], scale: [.25, .26, .28] }); }
  return paint.mesh('Seven little hats', parent);
}

/** One carved bed: an arched headboard with the owner's sign, a puffed pillow, a patchwork quilt. */
export function carvedBed(THREE, kit, room, i, { x, z, width = 1.04, length = 1.7 }) {
  const { mesh, matte, box, round } = kit, g = addGroup(THREE, room, 'Dwarf bed ' + (i + 1), x, 0, z), half = length / 2, W = width / 2, wood = 0x916243, oak = 0xb58b5f, dark = 0x654a3e, color = DWARF_COLORS[i];
  const b = (t, px, py, pz, sx, sy, sz, parent = g) => mesh(box, matte(t), px, py, pz, sx, sy, sz, parent), arch = new THREE.CylinderGeometry(1, 1, 1, 18, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { b(dark, sx * (W - .05), .2 + (sz < 0 ? .3 : .12), sz * (half - .07), .11, sz < 0 ? 1 : .64, .11, g); mesh(round, matte(oak), sx * (W - .05), sz < 0 ? 1.03 : .67, sz * (half - .07), .085, .085, .085, g); }
  b(wood, 0, .3, 0, width, .19, length); b(0xf3e6cd, 0, .46, 0, width - .09, .19, length - .11);
  b(wood, 0, .62, -half + .06, width - .1, .74, .1); mesh(arch, matte(wood), 0, .98, -half + .06, W - .08, .3, .1, g); mesh(arch, matte(oak), 0, .98, -half + .085, W - .17, .21, .1, g); b(wood, 0, .44, half - .06, width - .12, .34, .1);
  // The owner's sign: a leaf, a star, a heart, … as one painted shape on the arch.
  const sign = matte(color), at = -half + .15, shapes = [[[0, 0, 1, 1.5]], [[0, .04, .9, .9], [-.05, -.02, .6, .6], [.05, -.02, .6, .6]], [[-.035, .02, .8, .8], [.035, .02, .8, .8], [0, -.035, .7, .9]], [[0, 0, 1.3, .8]], [[-.05, 0, .7, .7], [.05, 0, .7, .7], [0, .05, .7, .7]], [[0, 0, 1.1, 1.1]], [[0, .05, .6, 1], [0, -.05, .6, 1]]];
  for (const [px, py, sx, sy] of shapes[i]) mesh(round, sign, px, 1.07 + py, at, .055 * sx, .055 * sy, .03, g);
  const quilt = addGroup(THREE, g, 'Bed quilt ' + (i + 1), 0, .56, .17), long = length - .5, cols = 4, rows = Math.round(long / .25), light = new THREE.Color(color).lerp(new THREE.Color(0xfff6e4), .45).getHex(), deep = new THREE.Color(color).lerp(new THREE.Color(0x5a4450), .22).getHex();
  b(color, 0, 0, 0, width - .03, .1, long, quilt);
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) b([light, color, deep][(c + r * 2) % 3], -(width - .08) / 2 + (c + .5) * (width - .08) / cols, .055, -long / 2 + (r + .5) * long / rows, (width - .08) / cols - .02, .02, long / rows - .02, quilt);
  for (const s of [-1, 1]) b(deep, s * (W + .005), -.07, 0, .03, .2, long, quilt);
  const pillow = mesh(round, matte(0xfff6e2), 0, .61, -half + .36, W * .74, .105, .2, g); pillow.name = 'Bed pillow ' + (i + 1);
  return { object: g, quilt, pillow };
}
