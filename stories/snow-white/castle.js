// The royal castle of scenes 1 and 10 and of the coloring page (user, 2026-12-28): grand, high
// on a rocky hill behind the garden, a crowd of slender towers with rose roofs, corner turrets,
// a raised keep, a waterfall, a winding road up to the gate and a little town at the foot.
// An original design.
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { hash2 } from '../../core/terrain.js';

export const CASTLE_Z = -32, HILL = 7; // where the hill stands, and how high it is
const TAU = Math.PI * 2;
const HILL_TOP = 11.5, HILL_FOOT = 15.5, DEEP = .8; // radii of the hill; it is less deep than wide
// One color per kind of part: the coloring page tells the parts apart by it.
export const CASTLE_COLORS = Object.freeze({
  wall: 0xf4ead6, side: 0xd9cbb8, trim: 0xfff6e4, window: 0x514a63, gold: 0xf2c45c, flag: 0x5b8fd6, door: 0x7d5644, road: 0xd8c3a5, water: 0x8fd3ea, foam: 0xeafaff,
  roofs: Object.freeze([0xd9587a, 0xe8849a, 0xc44766]), rock: Object.freeze([0x8c6b72, 0x9d7b7c, 0x7b5d6a]), grass: Object.freeze([0x7fb06a, 0x97c072, 0x6a9d63]),
});
// Each tower: x, z (from the castle's middle), radius, wall height, roof height.
const TOWERS = Object.freeze([
  [0, -3.6, 1.35, 16.5, 6.4], [-2.9, -2.2, 1, 11.8, 4.2], [3, -2.6, .95, 13, 4.3],
  [-5.3, -1, .85, 8.6, 3.4], [5.4, -.6, .9, 9.6, 3.6], [-1.6, .2, .6, 9.8, 2.9], [1.9, .6, .55, 8.6, 2.6],
  [-9, 2.8, 1.15, 6.2, 3.2], [9, 2.8, 1.15, 6.6, 3.2], [-7.6, -3.4, .9, 8, 3.2], [7.6, -3.4, .9, 7.4, 3],
  [-2.1, 5.3, .8, 5.6, 2.5], [2.1, 5.3, .8, 5.6, 2.5],
].map(Object.freeze));
// The road, from the garden up to the gate, in the castle's space (x, y, z).
const ROAD = Object.freeze([[-9, .06, 21], [-15.5, 1.2, 14.4], [-13.6, 3.2, 12.6], [-7, 4.9, 12.2], [-1.6, 6.3, 11.2], [0, HILL + .06, 8.2]]);

/** `drawing` is the coloring page's castle: at the origin, without the town, with fewer and wider shapes. */
export function createRoyalCastle(THREE, scene, kit, { drawing = false } = {}) {
  const { mesh, box, round, facet, matte } = kit;
  const castle = addGroup(THREE, scene, 'Royal castle', 0, 0, drawing ? 0 : CASTLE_Z);
  castle.scale.setScalar(.8); // low enough that the towers show from the garden
  const C = CASTLE_COLORS;
  const stone = matte(C.wall), shade = matte(C.side), trim = matte(C.trim), dark = matte(C.window), gold = matte(C.gold), banner = matte(C.flag);
  const roofs = C.roofs.map(color => matte(color)), rock = C.rock.map(color => matte(color));
  const grass = C.grass.map(color => matte(color)), wood = matte(C.door), paving = matte(C.road);
  const cylinder = new THREE.CylinderGeometry(1, 1, 1, 14), cone = new THREE.ConeGeometry(1, 1, 14), pyramid = new THREE.ConeGeometry(1, 1, 4);

  /** A rough rock: a tapering drum whose rim goes in and out. */
  function crag(top, foot, height, material, x, y, z, seed) {
    const geometry = new THREE.CylinderGeometry(top, foot, height, 30, 4), at = geometry.attributes.position;
    for (let i = 0; i < at.count; i++) {
      const px = at.getX(i), pz = at.getZ(i), level = Math.round((at.getY(i) / height + .5) * 4);
      if (!px && !pz) continue;
      const out = 1 + (hash2(Math.round(Math.atan2(px, pz) * 30 / TAU) + seed, level) - .5) * (level === 4 ? .05 : .16);
      at.setX(i, px * out); at.setZ(i, pz * out);
    }
    geometry.computeVertexNormals();
    return mesh(geometry, material, x, y, z, 1, 1, DEEP, castle);
  }
  const top = drawing ? 10.4 : HILL_TOP, foot = drawing ? 12 : HILL_FOOT;
  crag(top, foot, HILL, rock[0], 0, HILL / 2, 0, 1);
  crag(top + .35, top + .15, drawing ? .9 : .45, grass[0], 0, HILL - .16, 0, 7);
  // Ledges, boulders and shrubs make the cliff read as a mountain.
  // The coloring page has a few large rocks and bushes; the story's hill has many small ones.
  if (drawing) for (const side of [-1, 1]) {
    mesh(facet, rock[1], side * 7, 2.6, 10, 2.2, 2.6, 1, castle);
    mesh(round, grass[1], side * 10, .9, 11, 2.6, 1.8, 1.4, castle);
  } else for (let i = 0; i < 40; i++) {
    const a = i / 40 * TAU + .07, up = .4 + hash2(i, 3) * (HILL - 1.4), r = HILL_FOOT - (HILL_FOOT - HILL_TOP) * up / HILL;
    mesh(facet, rock[1 + i % 2], Math.sin(a) * r, up, Math.cos(a) * r * DEEP, .5 + hash2(i, 5) * .7, 1 + hash2(i, 9) * 1.5, .6, castle).rotation.y = a;
    if (i % 2) mesh(round, grass[i % 3], Math.sin(a) * (HILL_TOP + .1), HILL + .05, Math.cos(a) * (HILL_TOP + .1) * DEEP, .9, .65, .7, castle);
    if (i % 3 === 0) mesh(round, grass[(i + 1) % 3], Math.sin(a) * HILL_FOOT, .35, Math.cos(a) * HILL_FOOT * DEEP, 1.3, .9, 1.1, castle);
  }

  /** A dark window with a round top and a pale sill, facing the garden. */
  function window(x, y, z, w, h) {
    if (drawing) { w *= 1.35; h *= 1.25; }
    mesh(box, dark, x, y, z, w, h, .12, castle);
    mesh(round, dark, x, y + h / 2, z, w / 2, w / 2, .06, castle);
    if (!drawing) mesh(box, trim, x, y - h / 2 - .05, z + .05, w * 1.5, .1, .2, castle);
  }
  function flag(x, y, z) {
    mesh(cylinder, gold, x, y + .55, z, .05, 1.1, .05, castle);
    mesh(round, gold, x, y + 1.14, z, .11, .11, .11, castle);
    mesh(box, banner, x + .42, y + .85, z, .8, .42, .05, castle);
  }
  TOWERS.forEach(([x, z, r, h, roof], i) => {
    if (drawing && [5, 6, 9, 10].includes(i)) return; // towers that only crowd the drawing
    const tint = roofs[i % 3];
    mesh(cylinder, i % 4 === 3 ? shade : stone, x, HILL + h / 2, z, r, h, r, castle);
    mesh(cylinder, trim, x, HILL + h - .12, z, r * 1.2, .34, r * 1.2, castle);
    if (!drawing) {
      mesh(cylinder, trim, x, HILL + h * .55, z, r * 1.07, .16, r * 1.07, castle);
      mesh(cylinder, roofs[2], x, HILL + h + .12, z, r * 1.42, .18, r * 1.42, castle);
    }
    mesh(cone, tint, x, HILL + h + .2 + roof / 2, z, r * 1.36, roof, r * 1.36, castle);
    flag(x, HILL + h + roof, z);
    for (const at of drawing ? [h - 1.3] : [h - 1.3, h * .34]) window(x, HILL + at, z + r + .01, r * .4, r * .75);
  });
  // Corner turrets that hang from the big towers and the keep.
  for (const [x, z, y] of [[-1.15, -2.7, 12.5], [1.15, -2.7, 12.5], [-9.9, 3.5, 4.6], [9.9, 3.5, 5], [-3.6, .5, 6.6], [3.6, .5, 6.6]]) {
    if (drawing) break;
    mesh(cone, shade, x, HILL + y - .55, z, .55, 1.1, .55, castle).rotation.x = Math.PI;
    mesh(cylinder, stone, x, HILL + y + .7, z, .55, 1.5, .55, castle);
    mesh(cylinder, trim, x, HILL + y + 1.5, z, .66, .2, .66, castle);
    mesh(cone, roofs[1], x, HILL + y + 2.65, z, .75, 2.2, .75, castle);
    mesh(round, gold, x, HILL + y + 3.85, z, .16, .22, .16, castle);
    window(x, HILL + y + .75, z + .56, .22, .45);
  }
  /** A hall with a steep hipped roof. */
  function hall(x, z, w, h, d, roof, tint) {
    mesh(box, stone, x, HILL + h / 2, z, w, h, d, castle);
    mesh(box, trim, x, HILL + h, z, w + .35, .3, d + .35, castle);
    const top = mesh(pyramid, tint, x, HILL + h + .12 + roof / 2, z, 1, 1, 1, castle);
    top.scale.set(w * .76, roof, d * .76); top.rotation.y = Math.PI / 4;
    mesh(round, gold, x, HILL + h + roof + .2, z, .2, .26, .2, castle);
  }
  hall(0, -2, 7.4, 8.2, 4.6, 4.2, roofs[0]);
  hall(-5.6, .6, 5, 5, 3.8, 2.8, roofs[2]);
  hall(5.6, .6, 5, 5.6, 3.8, 3, roofs[1]);
  for (const x of drawing ? [-2.2, 2.2] : [-2.4, -.8, .8, 2.4]) for (const y of drawing ? [5.9] : [3.2, 5.9]) window(x, HILL + y, .33, .55, 1);
  for (const side of [-1, 1]) for (const x of drawing ? [4.6, 6.6] : [4.3, 5.6, 6.9]) window(side * x, HILL + 2.9, 2.53, .5, .9);

  // Dormers on the great roof, a rose window, and a balcony over the gate.
  for (const x of drawing ? [] : [-1.9, 0, 1.9]) {
    mesh(box, stone, x, HILL + 8.95, -.2, .85, .9, .9, castle);
    mesh(pyramid, roofs[2], x, HILL + 9.85, -.2, .75, .95, .75, castle).rotation.y = Math.PI / 4;
    window(x, HILL + 8.95, .27, .36, .42);
  }
  mesh(new THREE.TorusGeometry(.75, .16, 8, 20), trim, 0, HILL + 7.3, .36, 1, 1, 1, castle);
  mesh(round, dark, 0, HILL + 7.3, .33, .66, .66, .06, castle);
  for (const turn of [0, Math.PI / 4, Math.PI / 2, -Math.PI / 4]) mesh(box, trim, 0, HILL + 7.3, .42, 1.35, .09, .05, castle).rotation.z = turn;
  if (!drawing) {
    mesh(box, trim, 0, HILL + 4.75, .7, 3.4, .22, .9, castle);
    for (let x = -1.6; x <= 1.65; x += .4) mesh(cylinder, trim, x, HILL + 5.15, 1.08, .07, .6, .07, castle);
    mesh(box, trim, 0, HILL + 5.5, 1.08, 3.4, .14, .16, castle);
  }

  // The curtain wall with its battlements, and the gatehouse with the great door.
  for (const side of [-1, 1]) {
    mesh(box, shade, side * 5.6, HILL + 1.3, 4.6, 6.4, 2.6, .8, castle);
    mesh(box, shade, side * 9, HILL + 1.2, -.3, .8, 2.4, 6, castle);
    const [gap, wide] = drawing ? [1.8, 1] : [.9, .46];
    for (let x = 2.9; x <= 8.4; x += gap) mesh(box, stone, side * x, HILL + 2.85, 4.6, wide, drawing ? .8 : .55, .86, castle);
  }
  mesh(box, stone, 0, HILL + 2.1, 5.2, 4, 4.2, 1.8, castle);
  mesh(box, trim, 0, HILL + 4.25, 5.2, 4.4, .3, 2.2, castle);
  for (let x = -1.6; x <= 1.7; x += drawing ? 1.6 : .8) mesh(box, stone, x, HILL + 4.65, 5.9, drawing ? .9 : .42, drawing ? .8 : .55, .5, castle);
  mesh(box, wood, 0, HILL + 1.05, 6.12, 1.9, 2.1, .12, castle);
  mesh(cylinder, wood, 0, HILL + 2.1, 6.12, .95, .12, .95, castle).rotation.x = Math.PI / 2;
  mesh(new THREE.TorusGeometry(1.05, .14, 8, 20, Math.PI), trim, 0, HILL + 2.1, 6.2, 1, 1, 1, castle);
  if (drawing) mesh(round, gold, .35, HILL + 1.1, 6.22, .2, .2, .06, castle);
  else for (let x = -.6; x <= .6; x += .4) mesh(box, gold, x, HILL + 1.2, 6.2, .06, 2.2, .04, castle);

  // Long pennants by the door, and a waterfall that leaves the rock for a pool.
  for (const x of [-1.45, 1.45]) {
    mesh(box, gold, x, HILL + 3.55, 6.16, .8, .1, .08, castle);
    mesh(box, banner, x, HILL + 2.5, 6.15, .62, 1.9, .06, castle);
    mesh(cone, banner, x, HILL + 1.37, 6.15, .31, .4, .04, castle).rotation.x = Math.PI;
  }
  const water = matte(C.water), foam = matte(C.foam), falls = 9.6, ahead = 12.4 * DEEP;
  mesh(box, water, falls, HILL - .05, ahead - 2.1, 1.5, .18, 3, castle);
  for (const [dx, width] of drawing ? [[0, 1.7]] : [[-.45, .55], [.15, .75], [.65, .4]]) mesh(box, water, falls + dx, HILL / 2, ahead + 1.5, width, HILL + .3, .3, castle).rotation.x = -.2;
  mesh(cylinder, water, falls, .12, ahead + 3.4, 3, .2, 2.2, castle);
  for (const [dx, dz, r] of [[-.9, -.6, .7], [0, -.3, .9], [.9, -.7, .6]]) mesh(round, foam, falls + dx, .35, ahead + 3.2 + dz, r, r * .55, r * .8, castle);

  if (drawing) {
    // One broad stair from the ground to the gate, in place of the winding road.
    const rise = HILL, run = 4.5, stair = mesh(box, paving, 0, rise / 2, 8.6 + run / 2, 3.4, .3, Math.hypot(rise, run), castle);
    stair.rotation.x = Math.atan2(rise, run);
    mergeColoredParts(THREE, castle);
    return castle;
  }
  // The winding road on its arches, with a low parapet on both sides.
  const way = new THREE.CatmullRomCurve3(ROAD.map(point => new THREE.Vector3(...point)));
  const steps = 44, points = way.getSpacedPoints(steps);
  for (let i = 0; i < steps; i++) {
    const a = points[i], b = points[i + 1], middle = a.clone().add(b).multiplyScalar(.5), long = a.distanceTo(b) + .12;
    const part = addGroup(THREE, castle, 'Castle road', middle.x, middle.y, middle.z);
    part.rotation.order = 'YXZ';
    part.rotation.set(-Math.asin((b.y - a.y) / a.distanceTo(b)), Math.atan2(b.x - a.x, b.z - a.z), 0);
    mesh(box, paving, 0, -.18, 0, 2.1, .36, long, part);
    for (const side of [-1, 1]) mesh(box, shade, side * 1.12, .2, 0, .24, .5, long, part);
    if (i % 4 === 1 && middle.y > 1) {
      mesh(box, shade, middle.x, (middle.y - .3) / 2, middle.z, .8, middle.y - .3, .8, castle);
      mesh(round, shade, middle.x, middle.y - .5, middle.z, .95, .4, .95, castle);
    }
  }
  // The town at the foot of the hill, and a few pines between the houses, in a group of its
  // own that stays when the coloring page puts its painted castle here.
  const town = addGroup(THREE, castle, 'Castle town');
  castle.userData.town = town;
  for (const side of [-1, 1]) for (let i = 0; i < 7; i++) {
    const x = side * (18.5 + (i % 3) * 3.2), z = 10 - i * 3.3, w = 1.8 + (i % 2) * .5, h = 1.4 + (i % 3) * .35;
    mesh(box, i % 2 ? stone : shade, x, h / 2, z, w, h, w, town);
    const top = mesh(pyramid, roofs[(i + side + 3) % 3], x, h + .65, z, w * .78, 1.3, w * .78, town);
    top.rotation.y = Math.PI / 4;
    mesh(box, dark, x, h * .55, z + w / 2 + .01, .34, .46, .12, town);
    const px = side * (16.5 + (i % 2) * 9), pz = z - 1.6;
    for (let k = 0; k < 3; k++) mesh(cone, grass[2], px, 1 + k * .75, pz, 1.2 - k * .28, 1.5, 1.2 - k * .28, town);
  }
  mergeColoredParts(THREE, castle);
  return castle;
}
