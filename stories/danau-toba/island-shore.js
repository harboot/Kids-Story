import { addGroup } from '../../core/geometry.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createPatternGround, hash2, pickTone, waves } from '../../core/terrain.js';
import { createLakeRidges } from './lake-ridges.js';
import { createClouds, createMeadowPlants, createWoods } from './land.js';
import { createBolon } from './valley.js';

// Scene 10: a quiet beach of Samosir Island. A little bay on the right where the golden
// fish swims, a bamboo jetty on the left, water lilies between them, the wide lake and
// its caldera ridges ahead, and the green island with a new house behind the camera.
export const STONE = Object.freeze({ x: -.75, z: 0, top: .16 });
export const BAY = Object.freeze({ x: 1.95, z: -.45, radius: .5 });
export const JETTY = Object.freeze({ x: -3.6, from: 1, to: -3.3, deck: .34 });
export const LOTUS = Object.freeze({ x: .15, z: -2.2 });
const HOME = Object.freeze({ x: -9.5, z: 9.5, yaw: 2.2 });
const smooth = k => { const t = Math.max(0, Math.min(1, k)); return t * t * (3 - 2 * t); };

/** Where the beach meets the water: land at larger z, the lake at smaller z. */
export const shoreZ = x => -.5 + .03 * x * x + 1.6 * Math.exp(-(((x - 2.1) / 1.3) ** 2)) + .12 * Math.sin(x * 1.7);

/** The island: a sandy beach that rises to a green hill; below 0 it is the lake bed. */
export function islandHeight(x, z) {
  const inland = Math.min(z - shoreZ(x), 31 - z - .01 * x * x);
  if (inland <= 0) return Math.max(-1.1, .14 * inland);
  const mound = (cx, cz, w, d) => Math.exp(-(((x - cx) / w) ** 2) - ((z - cz) / d) ** 2);
  const hill = 7.5 * mound(3, 19, 13, 8) + 3.6 * mound(-13, 19, 8, 7);
  return .1 * Math.min(4, inland) + smooth((inland - 4.5) / 8) * (.4 + hill);
}

/** Height the camera must clear: the water, the land, the house, the jetty. */
export function islandGround(x, z) {
  if (Math.hypot(x - HOME.x, z - HOME.z) < 3.7) return islandHeight(HOME.x, HOME.z) + 5.6;
  if (Math.abs(x - JETTY.x) < .7 && z > JETTY.to - .2 && z < JETTY.from) return JETTY.deck + .4;
  return Math.max(0, islandHeight(x, z));
}

function landTint(x, z, h) {
  const inland = z - shoreZ(x);
  if (inland < -.9) return h < .5 ? 0x5f8f86 : 0x6b988a;
  if (inland < .25) return pickTone([0xc3a978, 0xb79c6d, 0xcdb485], h); // wet sand
  if (inland < 2.1 + .5 * Math.sin(x * 1.1) + .25 * Math.sin(x * 2.7 + z)) return h < .06 ? 0xf4ead0 : pickTone([0xe3cd9c, 0xdac28f, 0xebd8ab], h);
  if (inland < 2.8 + .5 * Math.sin(x * 1.1)) return h < .5 ? 0xb7b872 : 0xa5b065;
  return pickTone([0x6b9345, 0x79a04d, 0x89ae56, 0x9aba62], waves(x * 1.5, z * 1.5) + (h - .5) * .5);
}

function lakeTint(x, z, h) {
  if (h < .035) return 0xd9efe6; // morning light on the ripples
  const shallow = Math.max(0, 1 + (z - shoreZ(x)) / 5);
  if (shallow > .55 + .2 * h) return h < .5 ? 0x8fd0c4 : 0x9ed9ca;
  if (shallow > .1 + .2 * h) return h < .5 ? 0x6fbcbd : 0x7cc5c2;
  return pickTone([0x468fa6, 0x4f9bb0, 0x5aa6b8, 0x68b1be], waves(x * 1.2, z * 2.2) + (h - .5) * .45);
}

export function createIslandShore(THREE, scene, kit) {
  const { mesh, round, box, facet, matte } = kit;
  const lights = setupSceneLighting(THREE, scene, {
    sky: 0xb9e2ee, fog: [34, 96], fogColor: 0xd3e8e2,
    hemisphere: [0xfff4e0, 0x7fa27a, 1.55],
    sun: { color: 0xfff0cf, intensity: 2.1, position: [9, 10, 6] },
  });
  scene.add(createPatternGround(THREE, { size: 66, segments: 100, tint: landTint, height: islandHeight, name: 'Island ground' }));
  scene.add(createPatternGround(THREE, { size: 150, segments: 88, tint: lakeTint, name: 'Lake Toba' }));
  createLakeRidges(THREE, kit);

  // Slow lines of light on the water.
  const glints = Array.from({ length: 26 }, (_, i) => {
    const x = -15 + (i * 7.3 % 30), z = -3.4 - (i * 4.7 % 17);
    const glint = mesh(round, matte(i % 2 ? 0xc9ebe4 : 0xa5d8d6), x, .012, z, .5, .008, .045);
    glint.name = 'Lake glint';
    return { glint, x, size: .4 + i % 4 * .16, i };
  });

  // The flat stone Samosir stands on, and rocks along the waterline.
  mesh(new THREE.CylinderGeometry(.46, .54, .2, 9), matte(0xa7a28f), STONE.x, STONE.top - .1, STONE.z, 1, 1, .85).rotation.y = .4;
  for (let i = 0; i < 30; i++) {
    const x = -13 + i * .92 + .4 * hash2(i, 2), size = .13 + .2 * hash2(i, 5);
    if (Math.abs(x - JETTY.x) < .9 || Math.abs(x - STONE.x) < .8 || x > .4 && x < 3.4 && i % 2) continue;
    const z = shoreZ(x) + .5 * (hash2(3, i) - .5);
    mesh(facet, matte([0x9b9a89, 0xb1ab95, 0x868b7c][i % 3]), x, .04, z, size * 1.4, size, size * 1.1).rotation.y = i;
  }

  // The bamboo jetty where the boats tie up.
  const jetty = addGroup(THREE, scene, 'Bamboo jetty', JETTY.x, 0, 0);
  const cane = [0xc2a767, 0xb09556, 0xd0b87a].map(matte), post = matte(0x7a6040), rope = matte(0xe3d3a8);
  const count = Math.round((JETTY.from - JETTY.to) / .16);
  for (let i = 0; i <= count; i++) mesh(box, cane[i % 3], .02 * Math.sin(i * 3), JETTY.deck, JETTY.from - i * .16, 1.05, .06, .14, jetty);
  const posts = [];
  for (const side of [-1, 1]) for (let i = 0; i < 4; i++) {
    const z = JETTY.from - .35 - i * 1.25, top = i % 2 ? .95 : .72;
    mesh(new THREE.CylinderGeometry(.06, .075, top + 1, 7), post, side * .55, (top - 1) / 2, z, 1, 1, 1, jetty);
    mesh(new THREE.TorusGeometry(.075, .02, 5, 9), rope, side * .55, top - .12, z, 1, 1, 1, jetty).rotation.x = Math.PI / 2;
    if (i % 2) posts.push([JETTY.x + side * .55, top, z]);
  }

  // Areca palms on the beach, with drooping fronds.
  const fronds = [];
  for (const [x, z, size] of [[-6.6, 3.2, 1], [-7.8, 5.2, 1.25], [6.6, 3.6, 1.1], [8.4, 5.6, .95], [4.6, 7.4, 1.2]]) {
    const palm = addGroup(THREE, scene, 'Areca palm', x, islandHeight(x, z), z, x);
    palm.scale.setScalar(size);
    for (let i = 0; i < 7; i++) mesh(new THREE.CylinderGeometry(.075, .095, .52, 7), matte(i % 2 ? 0x9a8c72 : 0x877a63), .05 * Math.sin(i * .5), .25 + i * .5, 0, 1, 1, 1, palm);
    const head = addGroup(THREE, palm, 'Palm crown', .02, 3.6, 0);
    for (let i = 0; i < 8; i++) {
      const frond = addGroup(THREE, head, 'Palm frond', 0, 0, 0, i * Math.PI / 4 + size);
      for (const [d, y, lean, w] of [[.38, .16, -.3, .2], [.95, .12, .32, .3], [1.42, -.2, .85, .2]]) mesh(box, matte(i % 2 ? 0x5a9148 : 0x6fa352), 0, y, d, w, .03, .62, frond).rotation.x = lean;
    }
    for (let i = 0; i < 5; i++) mesh(round, matte(0xe39a3f), .13 * Math.cos(i * 1.26), -.12, .13 * Math.sin(i * 1.26), .07, .09, .07, head);
    fronds.push(head);
  }

  // The new house on the island (the Bolon builder sets its own height, so a group lifts it).
  const lift = addGroup(THREE, scene, 'Island home', 0, islandHeight(HOME.x, HOME.z), 0);
  createBolon(THREE, lift, kit, HOME.x, HOME.z, .95, HOME.yaw);

  const plants = [], woods = [];
  for (let i = 0; i < 900; i++) {
    const a = i * 2.39996, r = 21 * Math.sqrt(i / 900), x = Math.cos(a) * r, z = 11 + Math.sin(a) * r;
    if (z - shoreZ(x) < 2.8 || Math.hypot(x - HOME.x, z - HOME.z) < 3.3 || waves(x * 3, z * 3) < .42) continue;
    plants.push([x, z]);
  }
  createMeadowPlants(THREE, scene, plants, islandHeight);
  for (let i = 0; i < 90; i++) {
    const a = i * 2.39996, r = 17 * Math.sqrt(i / 90), x = 1 + Math.cos(a) * r, z = 18 + Math.sin(a) * r * .75;
    if (Math.min(z - shoreZ(x), 31 - z - .01 * x * x) < 6 || Math.hypot(x - HOME.x, z - HOME.z) < 5 || Math.hypot(x, z - 5) < 7) continue;
    if (waves(x * 3, z * 3) > .4) woods.push([x, z, 1 + .8 * hash2(x, z)]);
  }
  createWoods(THREE, scene, woods, islandHeight);
  const clouds = createClouds(THREE, scene, [[-26, 23, -58, 1.1], [16, 27, -62, 1.3], [48, 26, -22, 1.1], [-46, 25, 14, 1.1], [14, 30, 56, 1.2]]);
  return {
    ...lights, clouds, posts,
    update(time) {
      clouds.position.x = 1.5 * Math.sin(time * .04);
      for (const { glint, x, size, i } of glints) {
        glint.position.x = x + .35 * Math.sin(time * .6 + i * 1.3);
        glint.scale.x = size * (1 + .4 * Math.sin(time * .9 + i));
      }
      fronds.forEach((head, i) => { head.rotation.z = .035 * Math.sin(time * .8 + i); });
    },
  };
}

/** Water lilies: floating pads and three pink flowers whose petals open wide on a tap. */
export function createWaterLilies(THREE, scene, kit) {
  const { mesh, round, facet, matte } = kit;
  const pond = addGroup(THREE, scene, 'Water lilies', LOTUS.x, .02, LOTUS.z);
  const pad = [0x4f8f52, 0x62a05b, 0x3f7d4a].map(matte), vein = matte(0x8fc07a);
  const leaf = new THREE.CylinderGeometry(1, .96, .03, 14, 1, false, .22, Math.PI * 2 - .44);
  for (const [i, [x, z, r]] of [[-.55, .1, .34], [.15, -.45, .4], [.75, .12, .36], [.05, .42, .27], [-.95, -.5, .3], [1.25, -.5, .28]].entries()) {
    mesh(leaf, pad[i % 3], x, .012 + i * .002, z, r, 1, r, pond).rotation.y = i * 1.9;
    mesh(round, vein, x, .03 + i * .002, z, r * .16, .012, r * .16, pond);
  }
  const pink = [0xf4a3bd, 0xfbc4d3].map(matte), gold = matte(0xf6cc52);
  const petal = new THREE.OctahedronGeometry(1, 0).translate(0, 1, 0);
  const flowers = [[-.5, .08, 1], [.2, -.42, 1.2], [.78, .1, .95]].map(([x, z, size], f) => {
    const flower = addGroup(THREE, pond, 'Lily flower', x, .06, z, f);
    flower.scale.setScalar(size);
    mesh(facet, gold, 0, .07, 0, .06, .06, .06, flower);
    const petals = Array.from({ length: 11 }, (_, i) => {
      const inner = i > 6, turn = addGroup(THREE, flower, 'Lily petal', 0, .02, 0, inner ? i * Math.PI / 2 : i * Math.PI * 2 / 7);
      const hinge = addGroup(THREE, turn, 'Lily petal hinge', 0, 0, .04);
      mesh(petal, pink[inner ? 1 : 0], 0, 0, 0, .058, inner ? .1 : .13, .022, hinge);
      return { hinge, inner };
    });
    return petals;
  });
  return {
    object: pond,
    /** `open` 0..1: from a half-open cup to a wide star. */
    update(time, open) {
      pond.position.y = .02 + .012 * Math.sin(time * 1.1);
      flowers.forEach((petals, f) => petals.forEach(({ hinge, inner }) => { hinge.rotation.x = (inner ? .22 : .5) + (inner ? .4 : .75) * open + .03 * Math.sin(time * .9 + f); }));
    },
  };
}
