import { addGroup } from '../../core/geometry.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createPatternGround, distanceToPath, hash2, pickTone, waves } from '../../core/terrain.js';
import { createClouds, createMeadowPlants, createWoods } from './land.js';
import { createBolon } from './valley.js';

// Scene 3: the flower garden of the family's new Bolon house. A frangipani tree in
// bloom, a mud pool for the buffalo, and terraced hills all round;
// the tallest one, at the back on the right, is the hill Samosir climbs later.
export const HOUSE = Object.freeze({ x: -4.4, z: -8.2, yaw: .3 });
/** Where Samosir plays: the middle of the scene, which the camera circles. */
export const PLAY = Object.freeze({ x: -.5, z: .9 });
export const BLOOM_TREE = Object.freeze({ x: 2.2, z: -6.9 });
export const POOL = Object.freeze({ x: 5.4, z: -3.9, rx: 1.9, rz: 1.45 });
const PATH = [[-3.4, -4.6], [-2.6, -2.6], [-1.6, -.4], [-.6, 2], [.4, 7], [2, 15]];
//   x, z, height, half-width, half-depth
const HILLS = [[-28, -24, 8, 13, 9], [-5, -37, 9, 14, 9], [21, -30, 16, 9, 8], [37, -6, 8, 9, 12], [27, 25, 7, 12, 10], [-4, 36, 7, 15, 9], [-34, 10, 8, 10, 13]];
const smooth = k => { const t = Math.max(0, Math.min(1, k)); return t * t * (3 - 2 * t); };

/** The garden is level; terraced hills rise beyond it. */
export function homeHeight(x, z) {
  const rise = smooth((Math.hypot(x, z + 2) - 13) / 10);
  if (!rise) return 0;
  let h = .3;
  for (const [hx, hz, top, w, d] of HILLS) h += top * Math.exp(-(((x - hx) / w) ** 2) - ((z - hz) / d) ** 2);
  return h * rise;
}

/** Height the camera must clear: the house, the tree, the buffalo, the land. */
export function homeGround(x, z) {
  if (Math.hypot(x - HOUSE.x, z - HOUSE.z) < 3.7) return 5.6;
  if (Math.hypot(x - BLOOM_TREE.x, z - BLOOM_TREE.z) < 2.2) return 4.4;
  if (Math.hypot(x - POOL.x, z - POOL.z) < 1.3) return 1.7;
  return homeHeight(x, z);
}

function tint(x, z, h) {
  const pool = Math.hypot((x - POOL.x) / (POOL.rx + .4), (z - POOL.z) / (POOL.rz + .4));
  if (pool < 1) return h < .5 ? 0x8a6f4c : 0x7d6444;
  if (distanceToPath(PATH, x, z) < .5 + .16 * Math.sin(x * 2 + z * 1.6)) return pickTone([0xb99767, 0xc6a573, 0xad8c5f], h);
  const land = homeHeight(x, z);
  if (land > 1.1) { // rice terraces: bands of young green and ripe gold along the contours
    const step = land / .85, edge = step - Math.floor(step);
    if (edge < .2) return h < .5 ? 0x5f7f43 : 0x6b8a48;
    return pickTone(Math.floor(step) % 3 ? [0x84a850, 0x92b45a, 0x9fbd62] : [0xc2b65c, 0xcdbf66, 0xb7ad55], h);
  }
  if (Math.hypot(x - PLAY.x, z - PLAY.z) < 2.3 + .3 * Math.sin(x * 3 + z * 2)) return pickTone([0x9aa35a, 0xa8a964, 0x8f9d52], h); // trodden grass
  if (h < .04) return 0xc3d37c;
  return pickTone([0x6f9643, 0x7ca24b, 0x8aad53, 0x99b85d], waves(x * 1.6, z * 1.6) + (h - .5) * .5);
}

export function createHomeYard(THREE, scene, kit) {
  const { mesh, round, box, facet, matte } = kit;
  const lights = setupSceneLighting(THREE, scene, {
    sky: 0x9fd6ee, fog: [30, 82], fogColor: 0xc4e3e4,
    hemisphere: [0xfff3da, 0x86a05c, 1.55],
    sun: { color: 0xfff0cc, intensity: 2.1, position: [6, 12, 9] },
  });
  scene.add(createPatternGround(THREE, { size: 104, segments: 104, tint, height: homeHeight, name: 'Garden ground' }));
  createBolon(THREE, scene, kit, HOUSE.x, HOUSE.z, 1, HOUSE.yaw);

  // The buffalo's pool.
  mesh(new THREE.CylinderGeometry(1, 1, .02, 22), matte(0x8fa79a), POOL.x, .02, POOL.z, POOL.rx, 1, POOL.rz);
  for (let i = 0; i < 13; i++) {
    const a = i * Math.PI * 2 / 13, s = .12 + .1 * hash2(i, 3);
    mesh(facet, matte(i % 2 ? 0x9b9780 : 0x87876f), POOL.x + Math.cos(a) * (POOL.rx + .1), .04, POOL.z + Math.sin(a) * (POOL.rz + .1), s * 1.3, s, s).rotation.y = a;
  }

  // The frangipani: a short forked trunk and rounded crowns full of white-pink flowers.
  const tree = addGroup(THREE, scene, 'Frangipani tree', BLOOM_TREE.x, 0, BLOOM_TREE.z);
  const bark = matte(0x8d7f70);
  mesh(new THREE.CylinderGeometry(.17, .27, 1.7, 8), bark, 0, .85, 0, 1, 1, 1, tree);
  const crown = addGroup(THREE, tree, 'Frangipani crown', 0, 1.6, 0);
  const leaf = [0x4f7f43, 0x5f9149, 0x73a352].map(matte), petal = matte(0xfff4ea), blush = matte(0xf3a6b2), heart = matte(0xf6c84e);
  for (let i = 0; i < 6; i++) {
    const a = i * 1.047 + .3, out = i % 2 ? 1.15 : .8, top = i % 2 ? 1.0 : 1.55;
    const limb = new THREE.Vector3(Math.cos(a) * out, top, Math.sin(a) * out);
    mesh(new THREE.CylinderGeometry(.06, .12, limb.length(), 6), bark, limb.x / 2, limb.y / 2, limb.z / 2, 1, 1, 1, crown)
      .quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), limb.clone().normalize());
    mesh(round, leaf[i % 3], limb.x, limb.y + .2, limb.z, .82, .5, .78, crown);
    for (let k = 0; k < 7; k++) {
      const b = k * 2.4 + i, r = .32 + .1 * (k % 3);
      const fx = limb.x + Math.cos(b) * r * 1.5, fy = limb.y + .56 - r * .42 + (k % 2) * .06, fz = limb.z + Math.sin(b) * r * 1.5;
      mesh(facet, k % 3 ? petal : blush, fx, fy, fz, .13, .06, .13, crown).rotation.y = b;
      mesh(facet, heart, fx, fy + .05, fz, .04, .03, .04, crown);
    }
  }
  mesh(round, leaf[2], 0, 1.95, 0, .85, .5, .85, crown);

  // A woven bamboo fence with hibiscus bushes along the sides of the garden.
  const cane = [0xc2a36b, 0xad8d56].map(matte), red = matte(0xd9483f);
  for (const [fromX, fromZ, toX, toZ] of [[-7.6, -4.2, -7.2, 4.6], [7.6, -5.6, 7.4, 3.6]]) for (let i = 0; i <= 10; i++) {
    const t = i / 10, x = fromX + (toX - fromX) * t, z = fromZ + (toZ - fromZ) * t;
    mesh(box, cane[1], x, .42, z, .08, .84, .08);
    if (i < 10) for (const y of [.3, .62]) mesh(box, cane[0], x, y, z + (toZ - fromZ) / 20, .05, .06, .98);
    if (i % 3 === 1) {
      const inward = x < 0 ? .7 : -.7;
      mesh(round, leaf[i % 2], x + inward, .42, z, .55, .48, .55);
      for (let k = 0; k < 5; k++) mesh(facet, red, x + inward + .45 * Math.cos(k * 1.3 + i), .5 + .08 * (k % 3), z + .45 * Math.sin(k * 1.3 + i), .1, .09, .1);
    }
  }

  const plants = [];
  for (let i = 0; i < 620; i++) {
    const a = i * 2.39996, r = 1.6 + 11.5 * Math.sqrt(i / 620), x = Math.cos(a) * r, z = -1 + Math.sin(a) * r;
    if (distanceToPath(PATH, x, z) < .8 || Math.hypot(x - HOUSE.x, z - HOUSE.z) < 3.3 || Math.hypot((x - POOL.x) / 2.5, (z - POOL.z) / 2) < 1) continue;
    if (Math.hypot(x - PLAY.x, z - PLAY.z) < 2.9) continue; // where the family plays
    if (waves(x * 3, z * 3) > .36) plants.push([x, z]);
  }
  createMeadowPlants(THREE, scene, plants, homeHeight);
  const woods = [];
  for (let i = 0; i < 130; i++) {
    const a = i * 2.39996, r = 13 + 26 * Math.sqrt(i / 130), x = Math.cos(a) * r, z = Math.sin(a) * r - 2;
    if (waves(x * 2.4, z * 2.4) > .47 && distanceToPath(PATH, x, z) > 2) woods.push([x, z, 1.15 + .9 * hash2(x, z)]);
  }
  createWoods(THREE, scene, woods, homeHeight);
  const clouds = createClouds(THREE, scene, [[-30, 24, -44, 1], [10, 29, -54, 1.25], [44, 25, -18, 1.1], [30, 27, 42, 1.1], [-42, 26, 26, 1.2]]);
  return { ...lights, clouds, tree, crown };
}
