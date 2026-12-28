// The royal castle of scenes 1 and 10 (user, 2026-12-28): grand, high on a rocky hill behind
// the garden, a crowd of slender towers with rose roofs, a winding road up to the gate and
// a little town at the foot. An original design.
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { hash2 } from '../../core/terrain.js';

export const CASTLE_Z = -32, HILL = 7; // where the hill stands, and how high it is
const TAU = Math.PI * 2;
const HILL_TOP = 11.5, HILL_FOOT = 15.5, DEEP = .8; // radii of the hill; it is less deep than wide
// Each tower: x, z (from the castle's middle), radius, wall height, roof height.
const TOWERS = Object.freeze([
  [0, -3.6, 1.35, 15.5, 5.2], [-2.9, -2.2, 1, 11.8, 4.2], [3, -2.6, .95, 13, 4.3],
  [-5.3, -1, .85, 8.6, 3.4], [5.4, -.6, .9, 9.6, 3.6], [-1.6, .2, .6, 9.8, 2.9], [1.9, .6, .55, 8.6, 2.6],
  [-9, 2.8, 1.15, 6.2, 3.2], [9, 2.8, 1.15, 6.6, 3.2], [-7.6, -3.4, .9, 8, 3.2], [7.6, -3.4, .9, 7.4, 3],
  [-2.1, 5.3, .8, 5.6, 2.5], [2.1, 5.3, .8, 5.6, 2.5],
].map(Object.freeze));
// The road, from the garden up to the gate, in the castle's space (x, y, z).
const ROAD = Object.freeze([[-9, .06, 21], [-15.5, 1.2, 14.4], [-13.6, 3.2, 12.6], [-7, 4.9, 12.2], [-1.6, 6.3, 11.2], [0, HILL + .06, 8.2]]);

export function createRoyalCastle(THREE, scene, kit) {
  const { mesh, box, round, facet, matte } = kit;
  const castle = addGroup(THREE, scene, 'Royal castle', 0, 0, CASTLE_Z);
  castle.scale.setScalar(.8); // low enough that the towers show from the garden
  const stone = matte(0xf4ead6), shade = matte(0xd9cbb8), trim = matte(0xfff6e4), dark = matte(0x514a63), gold = matte(0xf2c45c);
  const roofs = [matte(0xd9587a), matte(0xe8849a), matte(0xc44766)], rock = [matte(0x8c6b72), matte(0x9d7b7c), matte(0x7b5d6a)];
  const grass = [matte(0x7fb06a), matte(0x97c072), matte(0x6a9d63)], wood = matte(0x7d5644);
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
  crag(HILL_TOP, HILL_FOOT, HILL, rock[0], 0, HILL / 2, 0, 1);
  crag(HILL_TOP + .35, HILL_TOP + .15, .45, grass[0], 0, HILL - .16, 0, 7);
  // Ledges, boulders and shrubs make the cliff read as a mountain.
  for (let i = 0; i < 40; i++) {
    const a = i / 40 * TAU + .07, up = .4 + hash2(i, 3) * (HILL - 1.4), r = HILL_FOOT - (HILL_FOOT - HILL_TOP) * up / HILL;
    mesh(facet, rock[1 + i % 2], Math.sin(a) * r, up, Math.cos(a) * r * DEEP, .5 + hash2(i, 5) * .7, 1 + hash2(i, 9) * 1.5, .6, castle).rotation.y = a;
    if (i % 2) mesh(round, grass[i % 3], Math.sin(a) * (HILL_TOP + .1), HILL + .05, Math.cos(a) * (HILL_TOP + .1) * DEEP, .9, .65, .7, castle);
    if (i % 3 === 0) mesh(round, grass[(i + 1) % 3], Math.sin(a) * HILL_FOOT, .35, Math.cos(a) * HILL_FOOT * DEEP, 1.3, .9, 1.1, castle);
  }

  /** A dark window with a round top and a pale sill, facing the garden. */
  function window(x, y, z, w, h) {
    mesh(box, dark, x, y, z, w, h, .12, castle);
    mesh(round, dark, x, y + h / 2, z, w / 2, w / 2, .06, castle);
    mesh(box, trim, x, y - h / 2 - .05, z + .05, w * 1.5, .1, .2, castle);
  }
  function flag(x, y, z, material) {
    mesh(cylinder, gold, x, y + .55, z, .05, 1.1, .05, castle);
    mesh(round, gold, x, y + 1.14, z, .11, .11, .11, castle);
    mesh(box, material, x + .42, y + .85, z, .8, .42, .05, castle);
  }
  TOWERS.forEach(([x, z, r, h, roof], i) => {
    const tint = roofs[i % 3];
    mesh(cylinder, i % 4 === 3 ? shade : stone, x, HILL + h / 2, z, r, h, r, castle);
    mesh(cylinder, trim, x, HILL + h - .12, z, r * 1.2, .34, r * 1.2, castle);
    mesh(cylinder, trim, x, HILL + h * .55, z, r * 1.07, .16, r * 1.07, castle);
    mesh(cylinder, roofs[2], x, HILL + h + .12, z, r * 1.42, .18, r * 1.42, castle);
    mesh(cone, tint, x, HILL + h + .2 + roof / 2, z, r * 1.36, roof, r * 1.36, castle);
    flag(x, HILL + h + roof, z, roofs[(i + 1) % 3]);
    for (const at of [h - 1.3, h * .34]) window(x, HILL + at, z + r + .01, r * .4, r * .75);
  });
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
  for (const x of [-2.4, -.8, .8, 2.4]) for (const y of [3.2, 5.9]) window(x, HILL + y, .33, .55, 1);
  for (const side of [-1, 1]) for (const x of [4.3, 5.6, 6.9]) window(side * x, HILL + 2.9, 2.53, .5, .9);

  // The curtain wall with its battlements, and the gatehouse with the great door.
  for (const side of [-1, 1]) {
    mesh(box, shade, side * 5.6, HILL + 1.3, 4.6, 6.4, 2.6, .8, castle);
    mesh(box, shade, side * 9, HILL + 1.2, -.3, .8, 2.4, 6, castle);
    for (let x = 2.9; x <= 8.4; x += .9) mesh(box, stone, side * x, HILL + 2.85, 4.6, .46, .55, .86, castle);
  }
  mesh(box, stone, 0, HILL + 2.1, 5.2, 4, 4.2, 1.8, castle);
  mesh(box, trim, 0, HILL + 4.25, 5.2, 4.4, .3, 2.2, castle);
  for (let x = -1.6; x <= 1.7; x += .8) mesh(box, stone, x, HILL + 4.65, 5.9, .42, .55, .5, castle);
  mesh(box, wood, 0, HILL + 1.05, 6.12, 1.9, 2.1, .12, castle);
  mesh(cylinder, wood, 0, HILL + 2.1, 6.12, .95, .12, .95, castle).rotation.x = Math.PI / 2;
  mesh(new THREE.TorusGeometry(1.05, .14, 8, 20, Math.PI), trim, 0, HILL + 2.1, 6.2, 1, 1, 1, castle);
  for (let x = -.6; x <= .6; x += .4) mesh(box, gold, x, HILL + 1.2, 6.2, .06, 2.2, .04, castle);

  // The winding road on its arches, with a low parapet on both sides.
  const way = new THREE.CatmullRomCurve3(ROAD.map(point => new THREE.Vector3(...point)));
  const steps = 44, points = way.getSpacedPoints(steps);
  for (let i = 0; i < steps; i++) {
    const a = points[i], b = points[i + 1], middle = a.clone().add(b).multiplyScalar(.5), long = a.distanceTo(b) + .12;
    const part = addGroup(THREE, castle, 'Castle road', middle.x, middle.y, middle.z);
    part.rotation.order = 'YXZ';
    part.rotation.set(-Math.asin((b.y - a.y) / a.distanceTo(b)), Math.atan2(b.x - a.x, b.z - a.z), 0);
    mesh(box, matte(0xd8c3a5), 0, -.18, 0, 2.1, .36, long, part);
    for (const side of [-1, 1]) mesh(box, shade, side * 1.12, .2, 0, .24, .5, long, part);
    if (i % 4 === 1 && middle.y > 1) {
      mesh(box, shade, middle.x, (middle.y - .3) / 2, middle.z, .8, middle.y - .3, .8, castle);
      mesh(round, shade, middle.x, middle.y - .5, middle.z, .95, .4, .95, castle);
    }
  }
  // The town at the foot of the hill, and a few pines between the houses.
  for (const side of [-1, 1]) for (let i = 0; i < 7; i++) {
    const x = side * (18.5 + (i % 3) * 3.2), z = 10 - i * 3.3, w = 1.8 + (i % 2) * .5, h = 1.4 + (i % 3) * .35;
    mesh(box, i % 2 ? stone : shade, x, h / 2, z, w, h, w, castle);
    const top = mesh(pyramid, roofs[(i + side + 3) % 3], x, h + .65, z, w * .78, 1.3, w * .78, castle);
    top.rotation.y = Math.PI / 4;
    window(x, h * .55, z + w / 2 + .01, .34, .46);
    const px = side * (16.5 + (i % 2) * 9), pz = z - 1.6;
    for (let k = 0; k < 3; k++) mesh(cone, grass[2], px, 1 + k * .75, pz, 1.2 - k * .28, 1.5, 1.2 - k * .28, castle);
  }
  mergeColoredParts(THREE, castle);
  return castle;
}
