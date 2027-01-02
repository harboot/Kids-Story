import { addUndergrowth, createClimbTree, createFruitPile, createLand, createWater, rolling } from './land.js';
import { distanceToPath, hash2 } from '../../core/terrain.js';

// Home: the clearing with the two mango trees (scenes 1 and 10). The branches Miko uses reach out in
// front of the leaves, and their tops are at `branchY`.
export const TREES = Object.freeze([
  Object.freeze({ x: -2.95, z: -2.35, side: 1, branchX: -1.62, branchZ: -1.25, branchY: 2.74 }),
  Object.freeze({ x: 2.95, z: -2.35, side: -1, branchX: 1.62, branchZ: -1.25, branchY: 2.74 }),
]);
const STREAM = [[-60, -22], [-30, -16], [-15, -12], [-6, -10.5], [4, -11.5], [14, -9.5], [26, -13], [60, -24]];
const PATH = [[-14, 6], [-7, 3.6], [-2, 2.4], [3, 2.6], [8, 4.8], [15, 9]];
export const groundHeight = (x, z) => { const d = distanceToPath(STREAM, x, z); return rolling(x, z) * Math.min(1, d / 9) - .5 * Math.max(0, 1 - d / 2.6); };
export function groveCameraGround(x, z) { for (const tree of TREES) if (Math.hypot(x - tree.x, z - tree.z) < .75) return 8; return groundHeight(x, z); }

/** One of the two mango trees; `info` is an entry of TREES. */
export function createMangoTree(THREE, scene, info, index, sound) {
  const { x, z, side } = info, s = side;
  return createClimbTree(THREE, scene, { id: `tree-${index + 1}`, name: `Mango tree ${index + 1}`, x, z, sound, phase: index * .9,
    boughs: [
      [[[0, -.1, 0], [.03, .8, 0], [0, 1.9, .02], [-s * .08, 3.2, -.04], [-s * .2, 4.8, -.1], [-s * .1, 6.6, -.25]], [.62, .5, .44, .4, .32, .16]],
      // The branch he walks on: out to the front, then sideways over the clearing.
      [[[0, 2.3, .15], [0, 2.5, .6], [s * .1, 2.53, 1.0], [s * .75, 2.55, 1.14], [s * 1.5, 2.56, 1.16], [s * 1.95, 2.66, 1.1]], [.27, .23, .21, .2, .18, .07]],
      [[[-s * .1, 3.7, 0], [-s * .9, 4.5, .15], [-s * 1.7, 5.5, .2]], [.26, .2, .1]], [[[-s * .15, 4.3, 0], [s * .7, 5.1, -.1], [s * 1.5, 6.1, -.2]], [.24, .18, .09]], [[[-s * .15, 4.6, -.1], [0, 5.3, -.9], [.1, 6.1, -1.6]], [.22, .17, .08]],
    ],
    crown: [[-s * .2, 7.1, -.3, 1.75], [-s * 1.9, 6.2, .1, 1.35], [s * 1.55, 6.55, -.1, 1.4], [0, 6.2, -1.75, 1.35], [-s * .3, 6.15, 1.1, 1.3], [-s * 1.1, 7.6, -.9, 1.25], [s * .9, 7.7, .2, 1.3], [-s * 2.6, 5.7, -.8, .95], [s * 2.3, 6.1, -.9, .95], [0, 8.4, -.3, 1.15]],
    fruit: [[-s * 1.9, 4.95, .6], [-s * .7, 4.95, 1.5], [s * .25, 4.9, 1.6], [s * 1.5, 5.3, .7], [s * 2.3, 5.1, -.3], [-s * 2.6, 4.75, -.3]] });
}

export function createGrove(THREE, scene, { sound, time = 'morning', fruit = [.25, 2.7] }) {
  const clear = (x, z) => distanceToPath(STREAM, x, z) > 3;
  createLand(THREE, scene, { time, height: groundHeight, path: PATH, open: (x, z) => clear(x, z) && Math.hypot(x, z) > 2.4, trees: (x, z) => clear(x, z) && Math.hypot(x, z) > 15,
    greenery: { from: 15, pines: .05, poplars: .15, near: [[-9.5, -6.5, 5.6], [9.8, -5.8, 5.2], [-11, 2, 4.8], [11.5, 1.5, 5], [-3, -14.8, 6.2], [5.5, -15.4, 5.8], [0, -18, 6.6], [-10.5, 9.5, 4.6], [11, 9.8, 4.6]] } });
  createWater(THREE, scene, { time, y: -.16, line: STREAM, width: 1.9, name: 'Stream water' });
  const ring = (n, r, wide, seed) => Array.from({ length: n }, (_, i) => { const a = i * 2.39996 + seed, d = r + wide * hash2(i, seed); return [Math.sin(a) * d, Math.cos(a) * d, .5 + .5 * hash2(seed, i)]; }).filter(([x, z]) => clear(x, z) && distanceToPath(PATH, x, z) > 1.3);
  addUndergrowth(THREE, scene, { time, height: groundHeight, stones: [...ring(13, 7, 5, 1), [-4.6, -9.1, .7], [1, -9.3, .6], [7.4, -8.2, .8]], plants: [...ring(20, 6.3, 5, 2), [-4.7, -2.9, 1.1], [4.8, -3, 1.1], [0, -4.6, 1]], mushrooms: [[-3.9, -1.2, .55], [-4.3, -1.5, .4], [4, -1.1, .5], [6.1, 1.2, .5]],
    blooms: ring(22, 5.4, 6, 3).map(([x, z, s], i) => [x, z, s * 1.1, [0xff8fb8, 0xffc24a, 0xffffff, 0xb48af0][i % 4]]) });
  return { trees: TREES.map((info, i) => createMangoTree(THREE, scene, info, i, sound)), mangoes: createFruitPile(THREE, scene, { x: fruit[0], z: fruit[1], sound }) };
}
