import { addGroup } from '../../core/geometry.js';

// Scene 1's set: the parents' thatched cottage beside the witch's walled garden at dusk.
// The garden lies behind a low stone wall (front at z = WALL.front) with beds of bright
// rapunzel leaves, a tall hedge, a scarecrow and a wooden gate; the witch's tall stone
// house stands beyond the back wall. A dirt lane, a well, a haystack, oaks and birches
// fill the rest of the round so every direction has something to see.
export const GARDEN = Object.freeze({
  wall: { front: -1.7, left: -.4, right: 8, back: -9.2, height: 1.05 },
  gate: { x: 4.6, width: 1.3 },
  cottage: { x: -4.6, z: -2.6, yaw: .35 },
  bed: { x: 2.2, z: -3.1 },
  hedge: { x: 4.3, z: -4.95, width: 2.4, depth: .9, height: 2.2 },
  scarecrow: { x: 7, z: -4.4 },
  well: { x: -1.9, z: 2.6 },
  cat: { x: 6.6, z: -1.7 },
  witchHouse: { x: 4.2, z: -11.6 },
  trees: [[-7.6, 2.2, 4.4], [-8.8, -6.2, 5], [-3.2, -8.4, 4.6], [10.4, -3.6, 4.8], [11, 3.4, 4.2],
    [5.6, 7.4, 4.5], [-5.2, 8.2, 4.1], [1.2, 10.6, 4.8], [-11.6, -1.2, 4.6], [12.6, -9.4, 5.2], [-1.2, -13.2, 5]],
});
const G = GARDEN;

/** The height the camera must clear at (x, z). */
export function gardenGround(x, z) {
  const W = G.wall, band = .25;
  const c = G.cottage;
  const dx = x - c.x, dz = z - c.z, cos = Math.cos(c.yaw), sin = Math.sin(c.yaw);
  if (Math.abs(dx * cos - dz * sin) < 2.1 && Math.abs(dx * sin + dz * cos) < 1.8) return 4.6;
  if (Math.abs(x - G.witchHouse.x) < 2.6 && Math.abs(z - G.witchHouse.z) < 2.4) return 7.5;
  if (Math.abs(x - G.hedge.x) < G.hedge.width / 2 + .2 && Math.abs(z - G.hedge.z) < G.hedge.depth / 2 + .2) return G.hedge.height;
  if (Math.hypot(x - G.scarecrow.x, z - G.scarecrow.z) < .9) return 2.1;
  if (Math.hypot(x - G.well.x, z - G.well.z) < 1) return 2.1;
  for (const [tx, tz, h] of G.trees) if (Math.hypot(x - tx, z - tz) < 1.8) return h + 1;
  const along = (v, a, b) => v > a - band && v < b + band;
  if (Math.abs(z - W.front) < band && along(x, W.left, W.right)) return W.height;
  if (Math.abs(z - W.back) < band && along(x, W.left, W.right)) return W.height;
  if ((Math.abs(x - W.left) < band || Math.abs(x - W.right) < band) && along(z, W.back, W.front)) return W.height;
  return .3;
}

function addStoneWall(THREE, kit, parent, x1, z1, x2, z2, height, gate) {
  const { mesh, matte, box } = kit;
  const stones = [matte(0x9a948a), matte(0x857f78), matte(0xaba393)], cap = matte(0x6f7a5a);
  const length = Math.hypot(x2 - x1, z2 - z1), ux = (x2 - x1) / length, uz = (z2 - z1) / length;
  const yaw = Math.atan2(uz, ux);
  const rows = 3, size = .62;
  for (let r = 0; r < rows; r++) {
    for (let s = (r % 2) * size / 2; s < length; s += size) {
      const centre = Math.min(s + size / 2, length - .15);
      if (gate && Math.abs(x1 + ux * centre - gate.x) < gate.width / 2) continue;
      const stone = mesh(box, stones[(r + Math.round(s / size)) % 3], x1 + ux * centre, (r + .5) * height / rows,
        z1 + uz * centre, size - .05, height / rows - .03, .42, parent);
      stone.rotation.y = -yaw;
    }
  }
  // A mossy cap along the top.
  const pieces = gate ? [[0, gate.x - gate.width / 2 - x1], [gate.x + gate.width / 2 - x1, length]] : [[0, length]];
  for (const [a, b] of pieces) {
    const m = (a + b) / 2;
    mesh(box, cap, x1 + ux * m, height + .04, z1 + uz * m, b - a, .09, .48, parent).rotation.y = -yaw;
  }
}

export function addOak(kit, parent, x, z, h, i) {
  const { mesh, matte, round, facet } = kit;
  mesh(facet, matte(0x6b4f3a), x, h * .32, z, .32, h * .36, .32, parent);
  const greens = [matte(0x5f7d45), matte(0x6f8a4a), matte(0x52703f)];
  for (let k = 0; k < 4; k++) {
    const a = k * 1.7 + i;
    mesh(round, greens[(k + i) % 3], x + Math.cos(a) * .7, h * .72 + (k % 2) * .45, z + Math.sin(a) * .7, 1.35, 1.1, 1.3, parent);
  }
}

export function addBirch(kit, parent, x, z, h) {
  const { mesh, matte, box, facet } = kit;
  mesh(box, matte(0xe8e2d4), x, h * .45, z, .16, h * .9, .16, parent);
  for (let k = 0; k < 3; k++) mesh(box, matte(0x3d3a36), x, h * (.2 + k * .22), z + .081, .1, .03, .01, parent);
  mesh(facet, matte(0xb7a55a), x, h * .92, z, .9, 1.3, .9, parent);
  mesh(facet, matte(0xc9b76a), x + .2, h * .78, z - .1, .7, .9, .7, parent);
}

export function createCottageGarden(THREE, scene, kit) {
  const { mesh, matte, box, round, facet } = kit;
  const W = G.wall;
  const land = addGroup(THREE, scene, 'Cottage and garden land');
  mesh(box, matte(0x77905a), 0, -.19, 0, 96, .35, 84, land);
  // The garden's dark soil inside the walls, and the dirt lane past the cottage.
  mesh(box, matte(0x6a5a44), (W.left + W.right) / 2, -.005, (W.front + W.back) / 2, W.right - W.left - .4, .02, W.front - W.back - .4, land);
  const lane = matte(0xb39a72);
  for (let i = 0; i < 9; i++) mesh(box, lane, -2.2 + i * .25, -.002, 9 - i * 1.4, 1.5, .02, 1.6, land).rotation.y = .18;
  // Rolling hills on every side, beyond the fog's edge.
  for (const [x, z, w, h, d, c] of [[-24, -22, 16, 6, 10, 0x7f9668], [2, -30, 22, 8, 12, 0x738c62], [26, -18, 14, 6.5, 10, 0x86986a],
    [30, 10, 14, 5, 12, 0x7b9265], [6, 30, 20, 6, 10, 0x87996b], [-26, 18, 16, 6, 12, 0x7c9366]]) {
    mesh(round, matte(c), x, -1.2, z, w, h, d, land);
  }

  // The parents' cottage: plaster walls, timber beams, a thick thatch and a lit window.
  const c = G.cottage;
  const cottage = addGroup(THREE, scene, 'Thatched cottage', c.x, 0, c.z, c.yaw);
  const plaster = matte(0xeadfc8), timber = matte(0x5e4434), thatch = matte(0xc39a55), thatchDark = matte(0xa98245);
  mesh(box, plaster, 0, 1.15, 0, 3.4, 2.3, 2.8, cottage);
  for (const x of [-1.68, -.55, .55, 1.68]) mesh(box, timber, x, 1.15, 1.41, .12, 2.3, .04, cottage);
  mesh(box, timber, 0, 2.25, 1.41, 3.5, .12, .05, cottage);
  for (const side of [-1, 1]) {
    const roof = mesh(box, side < 0 ? thatch : thatchDark, 0, 2.95, side * .78, 3.9, .32, 2.1, cottage);
    roof.rotation.x = side * .72;
  }
  mesh(box, thatch, 0, 3.67, 0, 3.95, .22, .34, cottage);
  mesh(box, matte(0x8a7a6c), 1.1, 3.6, -.5, .42, 1.1, .42, cottage);
  mesh(box, matte(0x6b4a34), -.6, .78, 1.42, .78, 1.56, .06, cottage);
  const glow = new THREE.MeshBasicMaterial({ color: 0xffd27a });
  mesh(box, glow, .95, 1.35, 1.42, .66, .6, .05, cottage);
  mesh(box, timber, .95, 1.35, 1.45, .06, .64, .04, cottage);
  mesh(box, matte(0xc06a5a), .95, .98, 1.55, .78, .14, .2, cottage);
  for (let i = 0; i < 4; i++) mesh(round, matte([0xe56b6b, 0xf0d070, 0xe58fb0, 0xf2f2f2][i]), .7 + i * .17, 1.1, 1.58, .07, .07, .07, cottage);

  // The witch's walled garden: stone walls, a gate gap, beds and a gravel path.
  const walls = addGroup(THREE, scene, 'Garden walls');
  addStoneWall(THREE, kit, walls, W.left, W.front, W.right, W.front, W.height, G.gate);
  addStoneWall(THREE, kit, walls, W.left, W.back, W.right, W.back, W.height);
  addStoneWall(THREE, kit, walls, W.left, W.front, W.left, W.back, W.height);
  addStoneWall(THREE, kit, walls, W.right, W.front, W.right, W.back, W.height);
  for (const side of [-1, 1]) {
    mesh(box, matte(0x7f786f), G.gate.x + side * (G.gate.width / 2 + .12), .7, W.front, .3, 1.4, .5, walls);
    mesh(round, matte(0x8f887d), G.gate.x + side * (G.gate.width / 2 + .12), 1.48, W.front, .2, .16, .2, walls);
  }
  const gravel = matte(0xb8ad97);
  mesh(box, gravel, G.gate.x, .01, (W.front + W.back) / 2, .9, .02, W.front - W.back - .5, walls);
  const beds = addGroup(THREE, scene, 'Vegetable beds');
  const plank = matte(0x7a5a3e), soil = matte(0x4e3f30);
  const bedSpots = [[G.bed.x, G.bed.z, 2.6, 1.4], [1.9, -6.2, 2.4, 1.3], [6.6, -6.4, 2, 1.3], [6.6, -8.2, 2, .9], [1.9, -8.2, 2.4, .9]];
  for (const [x, z, w, d] of bedSpots) {
    mesh(box, plank, x, .1, z, w + .12, .2, d + .12, beds);
    mesh(box, soil, x, .17, z, w, .1, d, beds);
  }
  // Cabbages, carrots tops and a bean frame in the other beds.
  const cabbage = matte(0x8fb06a), carrot = matte(0x6fa04c), bean = matte(0x527a3c);
  for (let i = 0; i < 6; i++) mesh(round, cabbage, .9 + (i % 3) * .9, .34, -6.5 + Math.floor(i / 3) * .6, .26, .2, .26, beds);
  for (let i = 0; i < 8; i++) mesh(facet, carrot, 5.9 + (i % 4) * .45, .32, -6.7 + Math.floor(i / 4) * .55, .08, .2, .08, beds);
  for (let i = 0; i < 4; i++) {
    mesh(box, plank, 1 + i * .6, .9, -8.2, .05, 1.6, .05, beds);
    mesh(round, bean, 1 + i * .6, 1.2, -8.15, .2, .5, .14, beds);
  }
  // The rapunzel bed: rows of bright green rosettes (the leaves Mother longs for).
  const rapunzel = addGroup(THREE, scene, 'Rapunzel bed', G.bed.x, .2, G.bed.z);
  const leafBright = matte(0x8ed05a), leafDeep = matte(0x5fae45);
  const rosettes = [];
  for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) {
    const rosette = addGroup(THREE, rapunzel, 'Rapunzel rosette', -1 + k * .5, 0, -.45 + r * .45);
    for (let l = 0; l < 5; l++) {
      const leaf = mesh(facet, l % 2 ? leafBright : leafDeep, Math.cos(l * 1.26) * .09, .1, Math.sin(l * 1.26) * .09, .08, .2, .045, rosette);
      leaf.rotation.set(Math.sin(l * 1.26) * .7, 0, -Math.cos(l * 1.26) * .7);
    }
    rosettes.push(rosette);
  }

  // The tall clipped hedge the witch steps out from behind, and a rose arch.
  const hedge = addGroup(THREE, scene, 'Tall hedge', G.hedge.x, 0, G.hedge.z);
  mesh(box, matte(0x3f6a3c), 0, G.hedge.height / 2, 0, G.hedge.width - .2, G.hedge.height - .15, G.hedge.depth - .2, hedge);
  // Leafy clumps all over its sides and top, dotted with little white flowers.
  const hedgeGreens = [matte(0x4a7a44), matte(0x3f6f3c), matte(0x568a4c)], bloom = matte(0xf4f1e4);
  for (let row = 0; row < 4; row++) for (let k = 0; k < 6; k++) {
    const x = -1.05 + k * .42 + (row % 2) * .2, y = .35 + row * .55;
    for (const side of [-1, 1]) {
      mesh(facet, hedgeGreens[(row + k + (side > 0 ? 1 : 0)) % 3], x, y, side * (G.hedge.depth / 2 - .04), .27, .26, .12, hedge);
      if ((row + k) % 2) mesh(round, bloom, x + .08, y + .1, side * (G.hedge.depth / 2 + .06), .04, .04, .03, hedge);
    }
  }
  for (const side of [-1, 1]) for (let row = 0; row < 4; row++) mesh(facet, hedgeGreens[row % 3], side * (G.hedge.width / 2 - .04), .35 + row * .55, 0, .13, .3, .5, hedge);
  for (let i = 0; i < 6; i++) mesh(facet, hedgeGreens[i % 3], -1 + i * .4, G.hedge.height - .06, 0, .3, .2, .5, hedge);
  const archZ = -7.3;
  for (const side of [-1, 1]) mesh(box, matte(0x6b4f3a), G.gate.x + side * .55, 1.1, archZ, .08, 2.2, .08, walls);
  const arch = new THREE.TorusGeometry(.55, .05, 4, 12, Math.PI);
  mesh(arch, matte(0x6b4f3a), G.gate.x, 2.2, archZ, 1, 1, 1, walls);
  for (let i = 0; i < 7; i++) {
    const a = i / 6 * Math.PI;
    mesh(round, matte(i % 2 ? 0xd2546a : 0x4d7a3e), G.gate.x + Math.cos(a) * .55, 2.2 + Math.sin(a) * .55, archZ, .12, .12, .12, walls);
  }

  // Garden life along the walls: foxgloves, lavender, daisies; stepping stones, a
  // watering can, a basket and a hoe leaning on the wall.
  const border = addGroup(THREE, scene, 'Garden borders');
  const spireColors = [matte(0xc77ac9), matte(0xe7a0c0), matte(0xf2f0e6)], stem = matte(0x4f7d48);
  for (let i = 0; i < 16; i++) {
    const x = W.left + .5 + i * .48;
    if (Math.abs(x - G.gate.x) < 1) continue;
    const z = W.front - .45 - (i % 2) * .12;
    mesh(facet, stem, x, .16, z, .07, .28, .07, border);
    if (i % 3 === 0) for (let k = 0; k < 4; k++) mesh(round, spireColors[i % 3], x, .28 + k * .08, z, .05 - k * .007, .04, .05 - k * .007, border);
    else mesh(round, spireColors[(i + 1) % 3], x, .32, z, .07, .05, .07, border);
  }
  for (let i = 0; i < 14; i++) {
    const z = W.front - .7 - i * .5;
    mesh(facet, stem, W.left + .45, .16, z, .08, .28, .08, border);
    mesh(round, i % 2 ? matte(0x9a7ad8) : matte(0xf2d060), W.left + .45, .33, z, .07, .06, .07, border);
  }
  const flagstone = matte(0xa49b88);
  for (const [x, z] of [[3.3, -3.4], [3.75, -3.95], [3.45, -4.55], [3.9, -5.6], [3.5, -6.1]]) mesh(facet, flagstone, x, .03, z, .42, .05, .36, border);
  const tin = matte(0x7f95a0);
  mesh(new THREE.CylinderGeometry(.14, .16, .28, 10), tin, .7, .14, -4.3, 1, 1, 1, border);
  mesh(box, tin, .9, .2, -4.3, .3, .04, .04, border).rotation.z = .5;
  mesh(new THREE.CylinderGeometry(.24, .18, .22, 10, 1, true), matte(0xb08850), 1.2, .11, -4.9, 1, 1, 1, border);
  for (let i = 0; i < 4; i++) mesh(facet, i % 2 ? leafBright : leafDeep, 1.12 + i * .05, .25, -4.9, .06, .14, .04, border);
  mesh(box, plank, 7.6, .75, -2.05, .05, 1.5, .05, border).rotation.x = -.25;
  mesh(box, matte(0x6e6a64), 7.6, .06, -2.3, .26, .1, .05, border);

  // The witch's tall stone house beyond the back wall: a steep slate roof, a crooked
  // chimney, ivy and a round window.
  const house = addGroup(THREE, scene, 'Witch’s stone house', G.witchHouse.x, 0, G.witchHouse.z);
  const stone = matte(0x8e8794), slate = matte(0x4e4a63);
  mesh(box, stone, 0, 2.2, 0, 3.6, 4.4, 3.2, house);
  mesh(new THREE.ConeGeometry(2.9, 3.2, 4), slate, 0, 6, 0, 1, 1, .9, house).rotation.y = Math.PI / 4;
  mesh(box, matte(0x6e6779), 1.1, 6.4, .4, .45, 1.8, .45, house).rotation.z = -.12;
  mesh(new THREE.CylinderGeometry(.42, .42, .06, 12), new THREE.MeshBasicMaterial({ color: 0xffcf6a }), 0, 3.3, 1.62, 1, 1, 1, house).rotation.x = Math.PI / 2;
  for (const x of [-1, 1]) mesh(box, new THREE.MeshBasicMaterial({ color: 0xffc35a }), x, 1.6, 1.61, .5, .6, .05, house);
  for (let i = 0; i < 5; i++) mesh(round, matte(i % 2 ? 0x6f9a58 : 0x8aa86a), -1.2 + i * .6, .18, 1.9, .26, .22, .22, house);
  mesh(box, matte(0x4f3a33), 0, .9, 1.61, .9, 1.8, .06, house);
  for (let i = 0; i < 9; i++) mesh(round, matte(i % 2 ? 0x4f7a42 : 0x3d6436), -1.5 + (i % 3) * .3, .6 + i * .38, 1.62, .25, .3, .1, house);

  // The scarecrow in the garden (a tap swings its arms; a crow hops off its hat).
  const scarecrow = addGroup(THREE, scene, 'Garden scarecrow', G.scarecrow.x, 0, G.scarecrow.z, -.5);
  const straw = matte(0xd8b25e), coat = matte(0x7a5b8a);
  mesh(box, plank, 0, .9, 0, .09, 1.8, .09, scarecrow);
  const scareArms = addGroup(THREE, scarecrow, 'Scarecrow arms', 0, 1.35, 0);
  mesh(box, plank, 0, 0, 0, 1.4, .08, .08, scareArms);
  mesh(box, coat, 0, -.1, 0, .6, .5, .26, scareArms);
  for (const side of [-1, 1]) mesh(facet, straw, side * .74, -.02, 0, .12, .1, .1, scareArms);
  mesh(round, matte(0xe8d4a0), 0, 1.78, 0, .2, .22, .2, scarecrow);
  const scareHat = addGroup(THREE, scarecrow, 'Scarecrow hat', 0, 1.95, 0);
  mesh(new THREE.CylinderGeometry(.32, .32, .03, 10), matte(0x5b4a3c), 0, 0, 0, 1, 1, 1, scareHat);
  mesh(new THREE.ConeGeometry(.17, .3, 8), matte(0x5b4a3c), 0, .15, 0, 1, 1, 1, scareHat);
  const crow = addGroup(THREE, scareHat, 'Crow', .08, .3, 0);
  mesh(round, matte(0x2c2a33), 0, .09, 0, .1, .1, .16, crow);
  mesh(round, matte(0x2c2a33), 0, .2, .1, .07, .07, .07, crow);
  mesh(facet, matte(0xe0a43c), 0, .2, .18, .02, .02, .05, crow);

  // The cat that sits on the garden wall.
  const cat = addGroup(THREE, scene, 'Wall cat', G.cat.x, W.height + .08, G.cat.z, .3);
  const fur = matte(0xd28a45), furLight = matte(0xf1d1a4);
  const catBody = addGroup(THREE, cat, 'Cat body');
  mesh(round, fur, 0, .2, 0, .2, .2, .3, catBody);
  mesh(round, furLight, 0, .2, .12, .14, .14, .14, catBody);
  const catHead = addGroup(THREE, catBody, 'Cat head', 0, .42, .2);
  mesh(round, fur, 0, 0, 0, .14, .13, .13, catHead);
  for (const side of [-1, 1]) mesh(new THREE.ConeGeometry(.05, .1, 4), fur, side * .08, .12, 0, 1, 1, 1, catHead);
  for (const side of [-1, 1]) mesh(round, matte(0x2a3a2a), side * .05, .02, .12, .02, .025, .01, catHead);
  const catTail = addGroup(THREE, catBody, 'Cat tail', 0, .2, -.28);
  mesh(box, fur, 0, .2, 0, .06, .4, .06, catTail);

  // The well by the lane, with a bucket on a rope.
  const well = addGroup(THREE, scene, 'Village well', G.well.x, 0, G.well.z);
  mesh(new THREE.CylinderGeometry(.7, .75, .8, 10, 1, true), matte(0x9a8f80), 0, .4, 0, 1, 1, 1, well);
  mesh(new THREE.TorusGeometry(.72, .08, 4, 12), matte(0x857b6d), 0, .82, 0, 1, 1, 1, well).rotation.x = Math.PI / 2;
  mesh(new THREE.CylinderGeometry(.68, .68, .05, 10), matte(0x3a5a6a), 0, .45, 0, 1, 1, 1, well);
  for (const side of [-1, 1]) mesh(box, timber, side * .7, 1.2, 0, .1, 1.6, .1, well);
  mesh(box, timber, 0, 1.95, 0, 1.6, .1, .1, well);
  mesh(new THREE.ConeGeometry(1.1, .6, 4), thatchDark, 0, 2.3, 0, 1, 1, .7, well).rotation.y = Math.PI / 4;
  const bucket = addGroup(THREE, well, 'Well bucket', 0, 1.35, 0);
  mesh(box, matte(0xc8bfa8), 0, .3, 0, .02, .6, .02, bucket);
  mesh(new THREE.CylinderGeometry(.14, .11, .22, 8), matte(0x8a6a48), 0, 0, 0, 1, 1, 1, bucket);

  // The wooden garden gate (it creaks open on a tap).
  const gate = addGroup(THREE, scene, 'Garden gate', G.gate.x - G.gate.width / 2, 0, W.front);
  const door = addGroup(THREE, gate, 'Gate door');
  for (let i = 0; i < 5; i++) mesh(box, matte(i % 2 ? 0x8a6544 : 0x7a5a3e), .13 + i * .26, .5, 0, .2, 1 - (i % 2) * .08, .05, door);
  for (const y of [.25, .75]) mesh(box, plank, .65, y, .04, 1.3, .08, .04, door);

  // The lane side: a haystack, a wooden fence, a cart and flowers.
  const lane2 = addGroup(THREE, scene, 'Lane things');
  mesh(round, straw, 3.6, .8, 5.2, 1.4, 1.1, 1.3, lane2);
  mesh(round, matte(0xcaa152), 4.6, .5, 5.8, .9, .7, .9, lane2);
  for (let i = 0; i < 10; i++) {
    mesh(box, plank, -6.5 + i * 1.1, .5, 4.4, .08, 1, .08, lane2);
    if (i < 9) for (const y of [.35, .75]) mesh(box, plank, -5.95 + i * 1.1, y, 4.4, 1.1, .06, .05, lane2);
  }
  mesh(box, matte(0x8a6544), -4.2, .7, 6.6, 1.6, .4, 1, lane2);
  for (const side of [-1, 1]) mesh(new THREE.CylinderGeometry(.42, .42, .08, 10), timber, -4.2, .42, 6.6 + side * .55, 1, 1, 1, lane2).rotation.x = Math.PI / 2;
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4, r = 6 + (i % 4) * .9;
    mesh(round, matte([0xe7a0c0, 0xf2e07a, 0xffffff, 0xb08ae0][i % 4]), Math.cos(a) * r - 1, .12, Math.abs(Math.sin(a)) * r * .7 + 2.5, .1, .08, .1, lane2);
  }

  // Trees all round (oaks and golden birches), and distant village roofs.
  const trees = addGroup(THREE, scene, 'Oaks and birches');
  G.trees.forEach(([x, z, h], i) => (i % 3 === 2 ? addBirch(kit, trees, x, z, h) : addOak(kit, trees, x, z, h, i)));
  for (const [x, z, s, yaw] of [[-14, 10, 1, .6], [-9, 14, .9, .2], [12, 12, 1.1, -.5], [17, 2, .9, -1.2]]) {
    const roof = addGroup(THREE, scene, 'Far cottage', x, 0, z, yaw);
    mesh(box, plaster, 0, 1 * s, 0, 2.6 * s, 2 * s, 2 * s, roof);
    mesh(new THREE.ConeGeometry(2.1 * s, 1.6 * s, 4), thatch, 0, 2.8 * s, 0, 1, 1, .8, roof).rotation.y = Math.PI / 4;
  }
  // Smoke from both chimneys, birds flying home, and fireflies by the hedge (the scene animates them).
  const smokeMat = new THREE.MeshLambertMaterial({ color: 0xe8ddd4, transparent: true, opacity: .55, flatShading: true });
  const puffs = [];
  const cottageChimney = new THREE.Vector3(1.1, 4.2, -.5).applyAxisAngle(new THREE.Vector3(0, 1, 0), c.yaw).add(new THREE.Vector3(c.x, 0, c.z));
  for (const [origin, count] of [[cottageChimney, 4], [new THREE.Vector3(G.witchHouse.x + 1.15, 7.4, G.witchHouse.z + .4), 4]]) {
    for (let i = 0; i < count; i++) {
      const puff = new THREE.Mesh(round, smokeMat);
      puff.name = 'Chimney smoke';
      scene.add(puff);
      puffs.push({ puff, origin, phase: i / count });
    }
  }
  const birds = [0, 1, 2].map(i => {
    const bird = addGroup(THREE, scene, 'Evening bird');
    const wings = [-1, 1].map(side => {
      const wing = addGroup(THREE, bird, 'Bird wing');
      mesh(box, matte(0x3a3442), side * .22, 0, 0, .44, .03, .12, wing);
      return wing;
    });
    return { bird, wings, phase: i * .9 };
  });
  const fireflyMat = new THREE.MeshBasicMaterial({ color: 0xffe45a });
  const fireflies = Array.from({ length: 10 }, (_, i) => {
    const fly = new THREE.Mesh(round, fireflyMat);
    fly.name = 'Firefly';
    fly.scale.setScalar(.022);
    scene.add(fly);
    return { fly, phase: i * 1.7, x: G.hedge.x - 1.6 + (i % 5) * .8, z: G.hedge.z + 1 - Math.floor(i / 5) * .4 };
  });
  return { puffs, birds, fireflies, rapunzel, rosettes, scarecrow, scareArms, scareHat, crow, cat, catBody, catHead, catTail, well, bucket, gate, door, hedge };
}
