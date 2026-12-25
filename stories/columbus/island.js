import { addGroup } from '../../core/geometry.js';
import { createSea } from './harbour.js';
import { TAU, chance, createInstances, shapesOf } from './props.js';

// The beach of Guanahani: white sand, a turquoise sea, palms and the round houses (bohíos)
// of the Taíno with their cone roofs of palm leaves.
export const ISLAND = Object.freeze({ shore: -10, sea: -.3 });
export const HOUSES = Object.freeze([[-15, 7], [14, 10], [-6, 17], [6, 19], [-19, -3], [18, -1]]);
export const PALMS = Object.freeze([[-11.5, -8], [11.5, -7], [-13.5, 3], [13, 3.5], [-10.5, 12.5], [9.5, 13.5], [0, 15], [-18, 13], [19, 9], [-22, 4], [22, -6]]);

export function createPalm(THREE, kit, parent, x, z, n) {
  const own = shapesOf(THREE, kit), tree = addGroup(THREE, parent, 'Palm', x, 0, z, n), trunk = own(tree), bend = .5 + chance(n) * .5;
  for (let i = 0; i < 6; i++) trunk.pipe(i % 2 ? 0x9a7248 : 0x8a6440, bend * (i / 6) ** 2 * 2, .4 + i * .72, 0, .15 - i * .01, .18 - i * .01, .76, 7);
  const top = addGroup(THREE, tree, 'Palm leaves', bend * 1.9, 4.6, 0), leaves = own(top);
  for (let i = 0; i < 7; i++) { const leaf = addGroup(THREE, top, 'Frond'); leaf.rotation.y = i / 7 * TAU; const blade = leaves.ball(i % 2 ? 0x3f9a48 : 0x52b054, 0, 0, 0, .38, .07, 1.35, leaf); blade.position.set(0, -.12, 1.15); blade.rotation.x = .32; }
  for (const s of [-1, 1]) leaves.ball(0x9a6a34, s * .17, -.25, .1, .2);
  return top;
}

export function createIsland(THREE, scene, kit, { today = false } = {}) {
  const { mesh, matte } = kit, group = addGroup(THREE, scene, 'Guanahani'), own = shapesOf(THREE, kit)(group);
  const sea = createSea(THREE, scene, { edge: ISLAND.shore + .6, level: ISLAND.sea });
  own.box(0xf6e2b0, 0, -.45, 25, 120, .9, 70);
  own.ball(0xfff0c8, 0, -.12, ISLAND.shore, 40, .16, 1.4);
  const pebbles = createInstances(THREE, group, 'Shells on the sand', new THREE.IcosahedronGeometry(1, 0), matte(0xfffaf0), 70);
  for (let i = 0; i < 70; i++) { const a = chance(i) * TAU, r = 3.4 + 14 * chance(i + 100); pebbles.put(i, [Math.sin(a) * r, .02, Math.max(ISLAND.shore + .8, Math.cos(a) * r)], [.08, .03, .1]); }
  for (const [i, [x, z]] of HOUSES.entries()) {
    if (today) { // bright wooden houses with tin roofs
      const facing = Math.atan2(-x, -z), house = addGroup(THREE, group, 'House', x, 0, z, facing), h = shapesOf(THREE, kit)(house);
      h.box([0x4ac0d8, 0xf6a04a, 0xe86a8a, 0x8acb5a, 0xffd23a, 0xa88ae0][i % 6], 0, 1.3, 0, 3.4, 2.6, 3); for (const s of [-1, 1]) h.box(0xd8452e, s * .92, 3.05, 0, 2.1, .14, 3.4).rotation.z = -s * .5; h.box(0x5a3a22, 0, .8, 1.52, .8, 1.6, .08); for (const s of [-1, 1]) h.box(0xfff4dc, s * 1.1, 1.5, 1.52, .7, .7, .06);
      continue;
    }
    own.pipe(0xc89a5c, x, 1.1, z, 2.1, 2.1, 2.2, 14); own.cone(0xb8924a, x, 3.3, z, 2.9, 2.3, 14); own.cone(0xa88440, x, 4.5, z, .7, .9, 8);
    const facing = Math.atan2(-x, -z); own.box(0x5a3a22, x + Math.sin(facing) * 2.06, .75, z + Math.cos(facing) * 2.06, .9, 1.5, .12).rotation.y = facing;
  }
  PALMS.forEach(([x, z], i) => createPalm(THREE, kit, group, x, z, i + 1));
  const bushes = createInstances(THREE, group, 'Island bushes', new THREE.IcosahedronGeometry(1, 1), matte(0x3f9a50), 90);
  for (let i = 0; i < 90; i++) { const a = (i / 90) * TAU, r = 22 + 8 * chance(i + 9), s = 1 + 1.6 * chance(i + 31), z = Math.cos(a) * r; bushes.put(i, [Math.sin(a) * r, z < ISLAND.shore ? -9 : s * .4, z], [s, s * .9, s]); }
  return { sea };
}
