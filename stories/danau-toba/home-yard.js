import { createFrangipani } from './farmyard.js';
import { createHighlands, placeAt } from './highlands.js';
import { createBolonHouse, createCrops, createFence, createVillage, nearHouse } from './homestead.js';
import { HOME_PLACE } from './promise-scene.js';

// The yard of the family's Ruma Bolon, the same in scenes 3, 4 and 7: the house, the frangipani,
// the corn, the path that leads off to the right, and the village up the slope behind.
export const place = placeAt(HOME_PLACE, 11), HOUSE = Object.freeze({ x: -4.6, z: -7.6, yaw: .42 }), TREE = Object.freeze([2.7, -4]), POOL = Object.freeze({ x: -6, z: -1.1 });
const VILLAGE = [[4.5, -19.5, .15, .9], [-5.5, -21, .3, .95], [-15, -17, .7, .9], [12.5, -24, -.1, .85], [-.5, -28, .1, .9], [-12, -27, .45, .95], [-20, -8, 1.1, .9]];
const inVillage = (x, z) => VILLAGE.some(([hx, hz]) => Math.hypot(x - hx, z - hz) < 4.4);
/** The middle of the path to the fields at x. */
export const pathZ = x => 1.6 + .1 * x;
export const yardGround = (x, z) => (nearHouse(HOUSE, x, z, 2.9, 4.4) ? 7 : Math.hypot(x - TREE[0], z - TREE[1]) < 2.1 ? 4.2 : place.wet(x, z) + (inVillage(x, z) ? 7 : 0));
const mud = (x, z) => Math.hypot((x - POOL.x) / 2.3, (z - POOL.z) / 1.7) < 1, field = (x, z) => x > 5 && x < 11 && z > -6 && z < -1.5;
const path = (x, z) => Math.hypot(x, (z - .9) * 1.05) < 2.7 + .3 * Math.sin(x * 2 + z * 1.4) || (Math.abs(x + 1.9 + (z + 1.2) * -.42) < .62 && z < -1 && z > -4.6) || (x > 2 && Math.abs(z - pathZ(x)) < .7 && x < 15.5);

export function createHomeYard({ THREE, scene, sound }, { mood = 'day', petals = [.9, -.9, 2.6], clear = () => false, pool = false } = {}) {
  const corn = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) corn.push([5.6 + c * .9, -5.4 + r * 1.1, 1.8 + .25 * Math.sin(r * 3 + c)]);
  const land = createHighlands(THREE, scene, { mood, place, path, paint: (x, z, h) => (pool && mud(x, z) ? (h > .5 ? 0x8a6a48 : 0x7b5d40) : field(x, z) ? (h > .5 ? 0x8f6b47 : 0xa17a52) : null),
    clear: (x, z) => (pool && mud(x, z)) || field(x, z) || inVillage(x, z) || nearHouse(HOUSE, x, z, 3, 4.6) || Math.hypot(x - TREE[0], z - TREE[1]) < 1.1 || clear(x, z),
    plants: { banana: [[-8.2, -4.9, 3.2], [-8.9, -5.9, 3.6], [-.9, -9.2, 3.2], [-.1, -9.9, 3.6]], palm: [[6.4, -9.2, 7.2], [-9.8, 3.4, 6.6], [14.2, 5.6, 6.8]], bamboo: [[-9.6, -10.6, 6.4], [3.4, -11, 6.2]] }, near: [[-11.6, -3, 5.6], [12.4, -6.4, 6], [12.8, 8.8, 4.8]] });
  createBolonHouse(THREE, scene, HOUSE); createVillage(THREE, scene, VILLAGE, place.height); createCrops(THREE, scene, { corn }, place.height); createFence(THREE, scene, [[4.7, .2], [4.7, -1.3], [11.2, -1.3]], place.height); createFence(THREE, scene, [[-3.6, 3.1], [-5.4, 3.6], [-8.4, 3]], place.height);
  const tree = createFrangipani({ THREE, scene, sound }, ...TREE, { size: 1.15, area: petals });
  return { tree, update(dt) { land.update(dt); tree.update(dt); }, reset() { land.reset(); tree.reset(); } };
}
