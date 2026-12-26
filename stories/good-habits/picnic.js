import { addGroup } from '../../core/geometry.js';
import { chance, createInstances, lambert, shapesOf } from './props.js';
import { createVillage } from './village.js';

// The meadow with the big old tree (scene 8): a checked blanket under it, a lake and hills behind.
export const MEADOW = Object.freeze({ front: 9, back: -9, tree: Object.freeze([-1.4, -5.2]) });

export function createPicnic(THREE, scene, kit) {
  const meadow = addGroup(THREE, scene, 'Meadow'), { box, ball, pipe } = shapesOf(THREE, kit)(meadow), flat = color => new THREE.MeshBasicMaterial({ color, fog: false }), BARK = 0x9a6a3c, [tx, tz] = MEADOW.tree;
  // The village lies round the meadow and the lake.
  createVillage(THREE, scene, kit, 'day', { garden: false, lane: false, land: -.05, keep: (x, z) => (Math.abs(x) > 17 || z < -15) && ((x - 8) / 14) ** 2 + ((z + 19) / 7.6) ** 2 > 1 });
  // The blanket: red, cream and pink squares with a fringe.
  const COLS = 14, ROWS = 7, S = .62, cloth = createInstances(THREE, meadow, 'Picnic blanket', kit.box, lambert(THREE, 0xffffff), COLS * ROWS); for (let i = 0; i < COLS; i++) for (let j = 0; j < ROWS; j++) { const n = i * ROWS + j; cloth.put(n, [(i - 6.5) * S, -.02, -1.2 + j * S], [S, .07, S]); cloth.color(n, i % 2 && j % 2 ? 0xf2705a : i % 2 || j % 2 ? 0xffb0a0 : 0xfff6e4); } for (let i = 0; i < 44; i++) for (const s of [-1, 1]) if (i % 2) box(0xfff6e4, -4.3 + i * .2, -.03, 1 - .34 + s * 2.27, .07, .04, .2);
  // The old tree: trunk, roots, two branches and a wide crown.
  pipe(BARK, tx, 2.1, tz, .55, .85, 4.4, 11); for (let i = 0; i < 6; i++) { const a = i * 1.05 + .3; ball(BARK, tx + Math.sin(a) * .95, .05, tz + Math.cos(a) * .95, .5, .24, .24).rotation.y = a - Math.PI / 2; } for (const [dx, y, tilt, long] of [[1.7, 4.2, -1.1, 3.2], [-1.6, 4.4, 1, 3]]) pipe(BARK, tx + dx, y, tz + .3, .17, .3, long, 8).rotation.z = tilt;
  for (const [dx, y, dz, r, tint] of [[0, 6.6, 0, 2.5, 0x74c25a], [-2.5, 5.8, .3, 1.9, 0x68b650], [2.6, 5.9, .2, 2, 0x86cf62], [-1.2, 7.9, -.3, 1.8, 0x86cf62], [1.5, 7.8, -.2, 1.8, 0x74c25a], [4.2, 5.3, .3, 1.3, 0x74c25a], [-4.1, 5.2, .4, 1.25, 0x7ecb62], [.4, 5.6, 1.3, 1.5, 0x7ecb62]]) ball(tint, tx + dx, y, tz + dz, r, r * .78, r * .9);
  // Grass and flowers in the meadow.
  const grass = createInstances(THREE, meadow, 'Grass', new THREE.ConeGeometry(.07, .36, 4).translate(0, .16, 0), lambert(THREE, 0xffffff), 230); for (let i = 0; i < 230; i++) { const a = i * 2.39996, r = 5.6 + 8 * chance(i); grass.put(i, [Math.sin(a) * r, -.06, Math.cos(a) * r * .8 + .4], .7 + .9 * chance(i + 7), [.15, a, 0]); grass.color(i, [0x86c654, 0x94d462, 0x74b848][i % 3]); }
  const blooms = createInstances(THREE, meadow, 'Meadow flowers', new THREE.SphereGeometry(1, 7, 5), lambert(THREE, 0xffffff), 90); for (let i = 0; i < 90; i++) { const a = i * 1.7, r = 5.4 + 7.5 * chance(i + 90); blooms.put(i, [Math.sin(a) * r, .1, Math.cos(a) * r * .8 + .4], [.1, .07, .1]); blooms.color(i, [0xffffff, 0xffd24a, 0xff8fb4, 0xc8a0f0, 0xff9a5a][i % 5]); }
  // The lake, hills, trees, clouds and the afternoon sun.
  ball(0x6acbee, 8, -.1, -19, 11, .16, 4.6); for (let i = 0; i < 7; i++) ball(0xd8f6ff, 1.5 + i * 2.1, .06, -18 - (i % 3) * 1.4, .9, .03, .08);
  for (const [x, z, r, tint] of [[-13, -10.5, 1.8, 0x68b650], [-9.6, -13, 1.6, 0x86cf62], [3.6, -13.2, 1.3, 0x74c25a], [14, -11, 1.8, 0x86cf62], [-14.4, 0, 1.5, 0x7ecb62], [14.6, .4, 1.5, 0x74c25a], [-14, 7, 1.4, 0x86cf62], [14.2, 7.2, 1.4, 0x68b650]]) { pipe(BARK, x, 1.1 * r / 1.5, z, .18, .28, 2.2 * r / 1.5, 7); for (const [dx, dy, dz, k] of [[0, 2.3, 0, 1], [-.72, 1.95, .2, .66], [.72, 2, 0, .7], [.1, 2.95, .1, .62]]) ball(tint, x + dx * r, dy * r, z + dz, r * k, r * k * .92, r * k); }
  const sky = addGroup(THREE, meadow, 'Sky'), puff = new THREE.SphereGeometry(1, 12, 8), white = flat(0xfffaf0); for (const [x, y, z, r] of [[-16, 13, -38, 2.6], [9, 17, -40, 2.9], [23, 12, -36, 2.2]]) for (const [dx, dy, k] of [[0, 0, 1], [-1.1, -.25, .7], [1.1, -.2, .75], [.4, .35, .7]]) kit.mesh(puff, white, x + dx * r, y + dy * r, z, r * k, r * k * .7, r * k * .5, sky).name = 'Cloud'; kit.mesh(puff, flat(0xffdc6a), 15, 14, -42, 2.8, 2.8, 2.8, sky).name = 'Sun';
}
