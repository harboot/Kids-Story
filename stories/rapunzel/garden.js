import { addGroup } from '../../core/geometry.js';
import { addBush, addButterfly, addChick, addDuck, addFern, addFlowerClump, addFrog, addHedgehog, addHen, addRabbit, addRock, addSheep, addSnail, addSongbird } from './critters.js';
import { addCottage, addFarCottage, addWitchHouse } from './garden-houses.js';
import { addGardenNature } from './garden-nature.js';
import { addRosette } from './garden-props.js';
import { addGardenGround } from './ground.js';
import { addLeafyTree } from './valley-land.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { distanceToPath, hash2 } from '../../core/terrain.js';

// The set of scenes 1 and 10: the parents' thatched cottage beside the witch's walled garden at dusk.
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
// The lane comes up from the south, past the well, to the garden wall.
const LANE = [[-3.4, 16], [-2.2, 9], [-1.2, 3.4], [-.2, -2.2]];

// A spot beside the cottage, given in the cottage's own frame (its door faces local +z).
const byCottage = (lx, lz) => {
  const { x, z, yaw } = G.cottage;
  return [x + lx * Math.cos(yaw) + lz * Math.sin(yaw), z - lx * Math.sin(yaw) + lz * Math.cos(yaw)];
};
// The busier set's taller props, [x, z, radius, height], kept clear by the camera.
export const GARDEN_PROPS = Object.freeze([
  [6.5, -3.05, .45, .95], // birdbath
  [7.5, -5.45, .45, .8], // bee skeps
  [...byCottage(1.95, 1.1), .5, .85], // rain barrel
  [...byCottage(-2.2, .1), 1, .9], // woodpile
  [...byCottage(-1.5, 1.95), .7, .55], // bench by the door
  [-8.4, -4.6, .3, 1.8], [-8.7, -.9, .3, 1.8], // washing-line posts
  [1.3, 3.5, .35, 1.5], // signpost
  [7.3, 2.4, 1.6, .9], // duck pond with reeds
  [1.8, 7.4, .6, .9], [3.1, 8.4, .6, .9], [-4.4, 10.2, .6, .9], [6.2, 9.4, .6, .9], // sheep
  [9, -2.6, .9, 1.4], [9.1, -6.2, .9, 1.4], [-1.6, -10.4, .9, 1.4], [-7.4, 6.2, .9, 1.4], [8.4, -10.2, .9, 1.4], // lilac and berry bushes
]);
// Sunflowers stand in a row just behind the garden's back wall.
const SUNFLOWER_ROW = { z: -9.7, from: .2, to: 7.7 };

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
  for (const [px, pz, r, h] of GARDEN_PROPS) if (Math.hypot(x - px, z - pz) < r) return h;
  if (Math.abs(z - SUNFLOWER_ROW.z) < .4 && x > SUNFLOWER_ROW.from - .3 && x < SUNFLOWER_ROW.to + .3) return 2;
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
      // Field stones: no two quite the same size, a few set askew.
      const h = hash2(s + x1, r + z1);
      const stone = mesh(box, stones[Math.floor(h * 2.999)], x1 + ux * centre, (r + .5) * height / rows,
        z1 + uz * centre, size - .03 - h * .06, height / rows - .02 - h * .02, .38 + h * .08, parent);
      stone.rotation.set(0, -yaw + (h - .5) * .07, (h - .5) * .05);
    }
  }
  // A mossy cap along the top, with tufts of moss and ivy hanging over it.
  const pieces = gate ? [[0, gate.x - gate.width / 2 - x1], [gate.x + gate.width / 2 - x1, length]] : [[0, length]];
  const greens = [0x66783f, 0x7a8a4c, 0x58703e].map(matte);
  for (const [a, b] of pieces) {
    const m = (a + b) / 2;
    mesh(box, cap, x1 + ux * m, height + .04, z1 + uz * m, b - a, .09, .48, parent).rotation.y = -yaw;
    for (let s = a + .3, i = 0; s < b - .2; s += .46, i++) {
      const h = hash2(s, x1 + z2);
      mesh(kit.facet, greens[i % 3], x1 + ux * s, height + .07, z1 + uz * s, .2 + h * .12, .05 + h * .03, .2, parent).rotation.y = h * 3;
      if (h < .4) for (const side of [-1, 1]) for (let k = 0; k < 3; k++) mesh(kit.facet, greens[(i + k) % 3], x1 + ux * (s + (k - 1) * .09) - uz * side * .22, height - .06 - k * .13, z1 + uz * (s + (k - 1) * .09) + ux * side * .22, .1, .11, .06, parent).rotation.y = -yaw;
    }
  }
}

export function addOak(kit, parent, x, z, h, i) {
  const { mesh, matte, round, trunk } = kit;
  mesh(trunk, matte(0x6b4f3a), x, h * .35, z, .3, h * .7, .3, parent);
  mesh(round, matte(0x6b4f3a), x, .02, z, .46, .2, .46, parent);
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
  // One patterned floor: grass, the garden's dark soil inside the walls, the dirt lane past
  // the cottage, and rolling hills on every side, beyond the fog's edge.
  addGardenGround(THREE, land, { wall: W, cottage: G.cottage, lane: LANE });

  addCottage(THREE, kit, scene, G.cottage);
  const thatchDark = matte(0xa98245), timber = matte(0x5e4434);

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
    rosettes.push(addRosette(THREE, kit, rapunzel, 'Rapunzel rosette', -1 + k * .5 + (r % 2) * .06, 0, -.45 + r * .45, .78 + .12 * hash2(r, k)));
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

  // The witch's tall stone house beyond the back wall.
  addWitchHouse(THREE, kit, scene, G.witchHouse);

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
  // A round stone wall with a flat rim, dark water, two posts outside it carrying a
  // winch and a little roof, and the bucket on its rope.
  const stones = [matte(0x9a8f80), matte(0x857b6d), matte(0xa89c8a)];
  mesh(new THREE.CylinderGeometry(.95, 1, .07, 12), stones[1], 0, .035, 0, 1, 1, 1, well);
  mesh(new THREE.CylinderGeometry(.66, .66, .78, 12, 1, true), new THREE.MeshLambertMaterial({ color: 0x6a6258, flatShading: true, side: THREE.DoubleSide }), 0, .44, 0, 1, 1, 1, well);
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 12; i++) {
      const a = (i + (row % 2) * .5) / 12 * Math.PI * 2;
      mesh(box, stones[(i + row) % 3], Math.sin(a) * .72, .17 + row * .24, Math.cos(a) * .72, .36, .22, .14, well).rotation.y = a;
    }
  }
  for (let i = 0; i < 12; i++) {
    const a = (i + .5) / 12 * Math.PI * 2;
    mesh(box, stones[i % 2 ? 2 : 0], Math.sin(a) * .73, .83, Math.cos(a) * .73, .4, .1, .24, well).rotation.y = a;
  }
  mesh(new THREE.CylinderGeometry(.66, .66, .05, 12), matte(0x3a5a6a), 0, .5, 0, 1, 1, 1, well);
  for (const side of [-1, 1]) mesh(box, timber, side * .9, 1.1, 0, .11, 2.14, .11, well);
  mesh(box, timber, 0, 2.12, 0, 1.95, .1, .12, well);
  mesh(new THREE.CylinderGeometry(.075, .075, 1.72, 8), timber, 0, 1.75, 0, 1, 1, 1, well).rotation.z = Math.PI / 2;
  mesh(new THREE.CylinderGeometry(.095, .095, .2, 8), matte(0xc8bfa8), 0, 1.75, 0, 1, 1, 1, well).rotation.z = Math.PI / 2;
  mesh(box, timber, 1.0, 1.66, 0, .05, .24, .05, well);
  mesh(box, timber, 1.07, 1.56, 0, .18, .05, .05, well);
  mesh(new THREE.ConeGeometry(1.4, .55, 4), thatchDark, 0, 2.43, 0, 1, 1, .72, well).rotation.y = Math.PI / 4;
  const bucket = addGroup(THREE, well, 'Well bucket', 0, 1.35, 0);
  mesh(box, matte(0xc8bfa8), 0, .65, 0, .022, 1.02, .022, bucket);
  mesh(new THREE.CylinderGeometry(.15, .12, .24, 10), matte(0x8a6a48), 0, 0, 0, 1, 1, 1, bucket);
  for (const y of [-.07, .08]) mesh(new THREE.TorusGeometry(.142, .012, 4, 12), matte(0x4a4440), 0, y, 0, 1, 1, 1, bucket).rotation.x = Math.PI / 2;
  mesh(new THREE.TorusGeometry(.14, .012, 4, 10, Math.PI), matte(0x4a4440), 0, .11, 0, 1, 1, 1, bucket);

  // The wooden garden gate (it creaks open on a tap).
  const gate = addGroup(THREE, scene, 'Garden gate', G.gate.x - G.gate.width / 2, 0, W.front);
  const door = addGroup(THREE, gate, 'Gate door');
  for (let i = 0; i < 5; i++) mesh(box, matte(i % 2 ? 0x8a6544 : 0x7a5a3e), .13 + i * .26, .5, 0, .2, 1 - (i % 2) * .08, .05, door);
  for (const y of [.25, .75]) mesh(box, plank, .65, y, .04, 1.3, .08, .04, door);

  // The lane side: a haystack, a wooden fence (open where the lane goes through), a
  // cart and flowers.
  const lane2 = addGroup(THREE, scene, 'Lane things');
  mesh(round, straw, 3.6, .8, 5.2, 1.4, 1.1, 1.3, lane2);
  mesh(round, matte(0xcaa152), 4.6, .5, 5.8, .9, .7, .9, lane2);
  for (let i = 0; i < 10; i++) {
    mesh(box, plank, -6.5 + i * 1.1, .5, 4.4, .08, 1, .08, lane2);
    if (i < 9 && i !== 5) for (const y of [.35, .75]) mesh(box, plank, -5.95 + i * 1.1, y, 4.4, 1.1, .06, .05, lane2);
  }
  mesh(box, matte(0x8a6544), -4.2, .7, 6.6, 1.6, .4, 1, lane2);
  for (const side of [-1, 1]) mesh(new THREE.CylinderGeometry(.42, .42, .08, 10), timber, -4.2, .42, 6.6 + side * .55, 1, 1, 1, lane2).rotation.x = Math.PI / 2;
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4, r = 6 + (i % 4) * .9;
    mesh(round, matte([0xe7a0c0, 0xf2e07a, 0xffffff, 0xb08ae0][i % 4]), Math.cos(a) * r - 1, .12, Math.abs(Math.sin(a)) * r * .7 + 2.5, .1, .08, .1, lane2);
  }

  // Trees all round (the valley's oaks, birches and wild apples), and distant cottages.
  const trees = addGroup(THREE, scene, 'Oaks and birches');
  G.trees.forEach(([x, z, h], i) => addLeafyTree(THREE, kit, trees, x, -.03, z, h, i % 3 === 2 ? 'birch' : i % 4 === 1 ? 'apple' : 'broad'));
  for (const spot of [[-14, 10, 1, .6], [-9, 14, .9, .2], [12, 12, 1.1, -.5], [17, 2, .9, -1.2]]) addFarCottage(THREE, kit, scene, spot);
  const { clouds } = addGardenNature(THREE, scene, kit, { sun: [-1, .2],
    open: (x, z) => gardenGround(x, z) < .31 && !(x > W.left - .4 && x < W.right + .4 && z < W.front + .4 && z > W.back - .4)
      && distanceToPath(LANE, x, z) > 1.1 && Math.hypot(x - G.cottage.x, z - G.cottage.z) > 3.1 && Math.hypot(x - 3.9, z - 5.4) > 2 });
  // Smoke from both chimneys, birds flying home, and fireflies by the hedge (the scene animates them).
  const smokeMat = new THREE.MeshLambertMaterial({ color: 0xe8ddd4, transparent: true, opacity: .55, flatShading: true });
  const puffs = [];
  const cottageChimney = new THREE.Vector3(1.1, 4.5, -.5).applyAxisAngle(new THREE.Vector3(0, 1, 0), G.cottage.yaw).add(new THREE.Vector3(G.cottage.x, 0, G.cottage.z));
  for (const [origin, count] of [[cottageChimney, 4], [new THREE.Vector3(G.witchHouse.x - 1.2, 7.3, G.witchHouse.z + .35), 4]]) {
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
  const alive = addGardenLife(THREE, scene, kit);
  // The whole set is still: everything that shares a group becomes one mesh.
  mergeColoredParts(THREE, scene);
  return { ...alive, clouds, puffs, birds, fireflies, rapunzel, rosettes, leafTurns: rosettes.map(rosette => rosette.rotation.y), scarecrow, scareArms, scareHat, crow, cat, catBody, catHead, catTail, well, bucket, gate, door, hedge };
}

/**
 * One frame of the garden's air: smoke curls from the chimneys, birds fly home and
 * fireflies wake by the hedge (`glow` 0..1). `idle` is the scene's running time.
 */
export function moveGardenAir(set, idle, glow) {
  for (const { puff, origin, phase } of set.puffs) {
    const k = (idle * .18 + phase) % 1;
    puff.position.set(origin.x + .5 * k + .1 * Math.sin(k * 9), origin.y + 2.2 * k, origin.z - .3 * k);
    puff.scale.setScalar(.18 + .4 * k);
  }
  set.birds.forEach(({ bird, wings, phase }) => {
    const a = idle * .07 + phase * .3;
    bird.position.set(-14 + ((idle * 1.1 + phase * 6) % 30), 7.5 + phase + .4 * Math.sin(a * 5), -10 - phase * 2);
    bird.rotation.y = Math.PI / 2;
    wings.forEach((wing, i) => { wing.rotation.z = (i ? -1 : 1) * .45 * Math.sin(idle * 6 + phase); });
  });
  // Small lives: hens peck, ducks swim round, butterflies dance (not by night), the dog breathes.
  for (const { thing, yaw, phase } of set.hens) {
    thing.rotation.set(.3 * Math.max(0, Math.sin(idle * 2.6 + phase)) * Math.max(0, Math.sin(idle * .45 + phase)), yaw + .35 * Math.sin(idle * .3 + phase), 0);
  }
  set.ducks.forEach(({ thing, home }, i) => {
    const a = -idle * .14 + i * .36, rx = 1.02, rz = .68;
    thing.position.set(home.x + Math.cos(a) * rx, .012 * Math.sin(idle * 1.6 + i), home.z + Math.sin(a) * rz);
    thing.rotation.y = Math.atan2(Math.sin(a) * rx, -Math.cos(a) * rz);
  });
  for (const { thing, home, yaw, phase } of set.butterflies) {
    thing.position.set(home.x + .35 * Math.sin(idle * .7 + phase), home.y + .16 * Math.sin(idle * 1.9 + phase), home.z + .3 * Math.sin(idle * .5 + phase * 2));
    thing.rotation.set(.2 * Math.sin(idle * 2.3 + phase), yaw + .8 * Math.sin(idle * .4 + phase), .35 * Math.sin(idle * 5 + phase));
  }
  for (const { thing, phase } of set.sunflowers) thing.rotation.set(.25 + .04 * Math.sin(idle * .9 + phase), .06 * Math.sin(idle * .6 + phase), 0);
  set.dog.scale.y = 1 + .05 * Math.sin(idle * 1.5);
  set.fireflies.forEach(({ fly, phase, x, z }) => {
    fly.visible = glow > .05;
    fly.position.set(x + .3 * Math.sin(idle * .7 + phase), .5 + .6 * glow + .25 * Math.sin(idle * 1.1 + phase * 2), z + .3 * Math.cos(idle * .6 + phase));
  });
}

// The busier garden (user, 2026-12-19): sunflowers over the back wall, pumpkins, a
// birdbath, bee skeps, hens by the cottage, a woodpile, a bench and a washing line, a
// duck pond, sheep in the meadow, flowering bushes, rocks and little animals.
function addGardenLife(THREE, scene, kit) {
  const alive = { hens: [], ducks: [], butterflies: [], sunflowers: [], dog: null };
  const keep = (list, thing) => { thing.rotation.order = 'YXZ'; list.push({ thing, home: thing.position.clone(), yaw: thing.rotation.y, phase: list.length * 1.9 }); };
  const { mesh, matte, box, round, facet } = kit;
  const life = addGroup(THREE, scene, 'Garden life');
  const W = G.wall, wood = matte(0x7a5a3e), woodDark = matte(0x5e4434), stone = matte(0x9a948a);
  const cylinder = (top, bottom, height, open = false) => new THREE.CylinderGeometry(top, bottom, height, 10, 1, open);

  // Sunflowers peeping over the back wall, faces to the garden.
  for (let i = 0, x = SUNFLOWER_ROW.from; x <= SUNFLOWER_ROW.to; i++, x += .58) {
    const h = 1.45 + (i % 3) * .18, z = SUNFLOWER_ROW.z + (i % 2) * .12;
    mesh(box, matte(0x4f7d48), x, h / 2, z, .05, h, .05, life);
    for (const side of [-1, 1]) mesh(facet, matte(0x5d8a4a), x + side * .12, h * .55, z, .16, .05, .1, life);
    const head = addGroup(THREE, life, 'Sunflower head', x, h, z + .04);
    head.rotation.x = .25;
    keep(alive.sunflowers, head);
    for (let k = 0; k < 10; k++) {
      const a = k / 10 * Math.PI * 2;
      mesh(facet, matte(k % 2 ? 0xf6c83a : 0xf2b02a), Math.cos(a) * .16, Math.sin(a) * .16, 0, .07, .07, .02, head);
    }
    mesh(new THREE.CylinderGeometry(.1, .1, .04, 10), matte(0x6a4a2a), 0, 0, .01, 1, 1, 1, head).rotation.x = Math.PI / 2;
  }
  // Pumpkins and marrows along the outside of the front wall, by the gate.
  for (const [x, z, s] of [[6, -1.15, .22], [6.5, -1.05, .17], [7.1, -1.2, .24], [7.6, -1.05, .16], [2.6, -1.1, .18], [3.1, -1.2, .14]]) {
    mesh(round, matte(s > .2 ? 0xe8822e : 0xf0a040), x, s * .8, z, s * 1.15, s * .8, s, life);
    mesh(box, matte(0x5e6a34), x, s * 1.6, z, .03, .08, .03, life);
    mesh(facet, matte(0x5d8a4a), x + s, .05, z + .05, s * .8, .04, s * .6, life);
  }
  // A stone birdbath with a bird on its rim.
  const [bx, bz] = GARDEN_PROPS[0];
  mesh(cylinder(.08, .14, .7), stone, bx, .35, bz, 1, 1, 1, life);
  mesh(cylinder(.34, .2, .14), stone, bx, .76, bz, 1, 1, 1, life);
  mesh(cylinder(.28, .28, .02), matte(0x7fb8d0), bx, .83, bz, 1, 1, 1, life);
  addSongbird(THREE, kit, life, bx + .3, .82, bz, -1.4);
  addSongbird(THREE, kit, life, bx - .1, .82, bz - .29, 2.6, { color: 0x8a6a4a, breast: 0xe8d0b0 });
  // Straw bee skeps on a little bench by the scarecrow, with bees about.
  const [kx, kz] = GARDEN_PROPS[1];
  mesh(box, wood, kx, .22, kz, .9, .06, .4, life);
  for (const side of [-1, 1]) mesh(box, woodDark, kx + side * .38, .1, kz, .06, .2, .34, life);
  for (const side of [-1, 1]) {
    for (let r = 0; r < 4; r++) mesh(cylinder(.16 - r * .035, .18 - r * .035, .1), matte(r % 2 ? 0xd8b25e : 0xc8a050), kx + side * .22, .3 + r * .09, kz, 1, 1, 1, life);
    mesh(box, matte(0x3a2c24), kx + side * .22, .3, kz + .17, .06, .04, .02, life);
  }
  for (let i = 0; i < 6; i++) mesh(round, matte(i % 2 ? 0xf2c83a : 0x2a2420), kx - .5 + i * .2, .7 + (i % 3) * .12, kz + .3 + (i % 2) * .15, .025, .02, .03, life);
  // A hedgehog by the hedge, a snail on the back wall, butterflies over the borders.
  addHedgehog(THREE, kit, life, G.hedge.x + 1.5, G.hedge.z - .35, -2.2);
  addSnail(THREE, kit, life, 1.5, W.height + .09, W.back, 1.4);
  addSnail(THREE, kit, life, W.left, W.height + .09, -6.1, .1);
  for (const [x, y, z, yaw, color] of [[1.4, .55, -2.2, .6, 0xf2a03a], [.4, .6, -5.2, 2, 0x6a9ae8], [6.2, .9, -7.4, 1, 0xf2e07a], [3.9, 1.1, -8.8, -1, 0xe86a9a]]) keep(alive.butterflies, addButterfly(THREE, kit, life, x, y, z, yaw, color));
  // Herbs in pots along the inside of the left wall, and a basket of picked carrots.
  for (let i = 0; i < 4; i++) {
    const z = -7.2 - i * .45;
    mesh(cylinder(.12, .09, .18), matte(0xc0704a), W.left + .4, .09, z, 1, 1, 1, life);
    mesh(round, matte(i % 2 ? 0x6fa04c : 0x86b05a), W.left + .4, .24, z, .12, .1, .12, life);
  }

  // By the cottage: a rain barrel, a woodpile with a chopping block, a bench, flower pots,
  // hens and chicks, and a dog asleep by the door.
  const [rx, rz] = GARDEN_PROPS[2];
  mesh(cylinder(.3, .26, .8), matte(0x8a6544), rx, .4, rz, 1, 1, 1, life);
  for (const y of [.18, .62]) mesh(cylinder(.31, .31, .05), matte(0x4a4440), rx, y, rz, 1, 1, 1, life);
  mesh(cylinder(.27, .27, .02), matte(0x5a8aa0), rx, .79, rz, 1, 1, 1, life);
  const pile = addGroup(THREE, life, 'Woodpile', ...[GARDEN_PROPS[3][0], 0, GARDEN_PROPS[3][1]], G.cottage.yaw);
  for (let r = 0; r < 4; r++) for (let k = 0; k < 6 - r; k++) {
    const log = mesh(cylinder(.1, .1, .7), r % 2 ? matte(0x8a6a48) : matte(0x7a5a40), 0, .1 + r * .18, -.5 + k * .2 + r * .1, 1, 1, 1, pile);
    log.rotation.z = Math.PI / 2;
    mesh(cylinder(.09, .09, .01), matte(0xd8b88a), .36, .1 + r * .18, -.5 + k * .2 + r * .1, 1, 1, 1, pile).rotation.z = Math.PI / 2;
  }
  const [cx, cz] = byCottage(-2.4, 1.6);
  mesh(cylinder(.24, .26, .4), matte(0x7a5a40), cx, .2, cz, 1, 1, 1, life);
  mesh(cylinder(.23, .23, .01), matte(0xd8b88a), cx, .405, cz, 1, 1, 1, life);
  mesh(box, matte(0x8a6544), cx + .05, .55, cz, .04, .4, .04, life).rotation.z = -.4;
  mesh(box, matte(0x9aa0a8), cx + .13, .74, cz, .14, .1, .02, life).rotation.z = -.4;
  const bench = addGroup(THREE, life, 'Cottage bench', GARDEN_PROPS[4][0], 0, GARDEN_PROPS[4][1], G.cottage.yaw);
  mesh(box, wood, 0, .42, 0, 1.1, .06, .32, bench);
  for (const side of [-1, 1]) mesh(box, woodDark, side * .45, .2, 0, .08, .4, .28, bench);
  mesh(new THREE.CylinderGeometry(.1, .08, .14, 10), matte(0xc0704a), .3, .52, 0, 1, 1, 1, bench);
  mesh(round, matte(0xe86a7a), .3, .64, 0, .1, .08, .1, bench);
  for (const [lx, color] of [[-.05, 0xf2d060], [.25, 0xe58fb0]]) {
    const [px, pz] = byCottage(lx, 1.75);
    mesh(cylinder(.13, .1, .22), matte(0xc0704a), px, .11, pz, 1, 1, 1, life);
    addFlowerClump(kit, life, px, pz, [color, 0xffffff], { count: 5, spread: .1, h: .34 });
  }
  const [dx, dz] = byCottage(.6, 2.05);
  const dog = addGroup(THREE, life, 'Sleeping dog', dx, 0, dz, G.cottage.yaw + 1.6);
  alive.dog = dog;
  const coat = matte(0xb07a48), light = matte(0xf0dcc0);
  mesh(round, coat, 0, .14, 0, .18, .14, .32, dog);
  mesh(round, light, .06, .1, .1, .12, .08, .16, dog);
  mesh(round, coat, .12, .12, .32, .11, .1, .12, dog);
  mesh(round, light, .14, .09, .42, .06, .05, .06, dog);
  for (const side of [-1, 1]) mesh(round, matte(0x7a4a2a), .12 + side * .08, .14, .3, .04, .07, .06, dog);
  mesh(box, coat, -.12, .06, -.34, .05, .05, .26, dog).rotation.y = .6;
  for (const [lx, lz, yaw, pecking, color] of [[-2.9, 2.7, 1, true, 0xf2ece0], [-3.6, 3.3, -.4, false, 0xb8642e], [-2.4, 3.6, 2.4, true, 0xf2ece0], [-4.2, 2.6, .5, true, 0x8a5a34]]) {
    const [hx, hz] = byCottage(lx, lz);
    keep(alive.hens, addHen(THREE, kit, life, hx, hz, yaw, { pecking, color }));
  }
  for (const [lx, lz] of [[-3, 3.1], [-3.15, 3.25], [-2.8, 3.3]]) addChick(THREE, kit, life, ...byCottage(lx, lz), lx * 2);
  for (let i = 0; i < 9; i++) { const [gx, gz] = byCottage(-3.6 + (i % 3) * .5, 2.6 + Math.floor(i / 3) * .4); mesh(round, matte(0xe8d08a), gx, .01, gz, .03, .01, .03, life); }
  // A washing line behind the cottage with little clothes on it.
  const [[ax, az], [lx2, lz2]] = [GARDEN_PROPS[5], GARDEN_PROPS[6]];
  for (const [px, pz] of [[ax, az], [lx2, lz2]]) mesh(box, woodDark, px, .85, pz, .08, 1.7, .08, life);
  const lineLength = Math.hypot(lx2 - ax, lz2 - az), lineYaw = Math.atan2(lx2 - ax, lz2 - az);
  const line = addGroup(THREE, life, 'Washing line', ax, 1.6, az, lineYaw);
  mesh(box, matte(0xe8e2d4), 0, 0, lineLength / 2, .01, .01, lineLength, line);
  for (const [t, w, h, color] of [[.15, .4, .45, 0xe8e2d4], [.32, .3, .5, 0x6a8ac8], [.5, .45, .35, 0xe86a6a], [.68, .25, .3, 0xf2d060], [.84, .35, .4, 0x9ad08a]]) {
    mesh(box, matte(color), 0, -h / 2, t * lineLength, .02, h, w, line);
  }
  mesh(new THREE.CylinderGeometry(.24, .18, .2, 10, 1, true), matte(0xb08850), ax + .3, .1, az + .5, 1, 1, 1, life);

  // The lane: a signpost, a duck pond with reeds and a frog, sheep in the meadow.
  const [sx, sz] = GARDEN_PROPS[7];
  mesh(box, woodDark, sx, .75, sz, .08, 1.5, .08, life);
  for (const [y, yaw] of [[1.3, .3], [1.05, -2.4]]) {
    const board = addGroup(THREE, life, 'Signpost board', sx, y, sz, yaw);
    mesh(box, wood, .3, 0, 0, .6, .14, .03, board);
    mesh(new THREE.ConeGeometry(.1, .14, 3), wood, .66, 0, 0, 1, 1, .3, board).rotation.z = -Math.PI / 2;
  }
  const [ox, oz] = GARDEN_PROPS[8];
  mesh(cylinder(1.3, 1.3, .03), matte(0x5e7a5a), ox, -.005, oz, 1.2, 1, .8, life);
  mesh(cylinder(1.15, 1.15, .02), new THREE.MeshLambertMaterial({ color: 0x6fb0c8 }), ox, .012, oz, 1.2, 1, .8, life);
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    mesh(facet, matte(i % 2 ? 0x9a948a : 0xb2ab9c), ox + Math.cos(a) * 1.55, .05, oz + Math.sin(a) * 1.05, .2, .12, .16, life);
  }
  for (let i = 0; i < 6; i++) {
    const a = 2.2 + i * .25, rx2 = ox + Math.cos(a) * 1.5, rz2 = oz + Math.sin(a) * 1;
    mesh(box, matte(0x6a8a44), rx2, .4, rz2, .03, .8, .03, life);
    if (i % 2) mesh(cylinder(.035, .035, .16), matte(0x6a4a2a), rx2, .82, rz2, 1, 1, 1, life);
  }
  for (const [dx2, dz2] of [[-.6, .3], [.5, -.25]]) mesh(cylinder(.2, .2, .02), matte(0x5f9a4a), ox + dx2, .03, oz + dz2, 1, 1, 1, life);
  addFrog(THREE, kit, life, ox + .5, .04, oz - .25, 2.6);
  // The ducks swim round the pond in a row, the little ones last.
  keep(alive.ducks, addDuck(THREE, kit, life, ox, 0, oz, 0, { drake: true }));
  keep(alive.ducks, addDuck(THREE, kit, life, ox, 0, oz, 0));
  for (let i = 0; i < 3; i++) keep(alive.ducks, addDuck(THREE, kit, life, ox, 0, oz, 0, { small: true }));
  for (const [i, prop] of GARDEN_PROPS.slice(9, 13).entries()) addSheep(THREE, kit, life, prop[0], prop[1], i * 1.7 + .4, { grazing: i % 2 === 0 });
  addSheep(THREE, kit, life, 4.6, 10.6, -2.1, { grazing: true });
  // Flowering bushes round the garden, rocks, ferns, rabbits and flower clumps in the grass.
  GARDEN_PROPS.slice(13).forEach(([x, z], i) => addBush(kit, life, x, z, .65, [0x5f8a4a, 0x4f7d48, 0x568a4c][i % 3], i % 2 ? [0xb08ae0, 0xd8b0f0] : [0xd24a4a, 0xf2f0e6]));
  for (const [x, z, s, yaw] of [[-6.4, 4.9, .5, .4], [5.4, 3.6, .4, 1.2], [9.4, .4, .55, 2], [-9.6, 2.8, .6, .9], [2.8, -11.2, .5, .3], [-3, 5.3, .35, 1.6]]) addRock(kit, life, x, z, s, yaw);
  for (const [x, z] of [[8.7, -4.3], [8.7, -7.8], [-.9, -9.6], [-6.8, -4.2], [-5.6, 5.6], [5.2, 4.2]]) addFern(THREE, kit, life, x, z, 1.1);
  addRabbit(THREE, kit, life, 9.6, -5, -1.2);
  addRabbit(THREE, kit, life, 9.9, -4.5, 2.4, { color: 0xe8e0d4 });
  addRabbit(THREE, kit, life, -6.6, 7.6, .8);
  const clumps = [[0xf2f0e6, 0xf2d060], [0xe58fb0, 0xffffff], [0x9a7ad8, 0xf2f0e6], [0xf2e07a, 0xe86a6a]];
  for (let i = 0; i < 18; i++) {
    const a = i * 2.39996 + .7, r = 5.5 + (i % 6) * 1.1;
    const x = Math.cos(a) * r + 1.5, z = Math.sin(a) * r * .9 + 2.5;
    if (z < -1.2 || gardenGround(x, z) > .31) continue;
    addFlowerClump(kit, life, x, z, clumps[i % 4], { count: 6, spread: .28, h: .26 });
  }
  return alive;
}
