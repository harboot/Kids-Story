import { addGroup } from '../../core/geometry.js';
import { chance, createInstances, lambert, shapesOf } from './props.js';
import { createVillage } from './village.js';

// The bank of the little river (scene 6): a lawn with a path, a fence all along the water, the
// river from left to right, and the far bank with trees and hills.
export const RIVER = Object.freeze({ front: 9, fence: -2.9, near: -3.6, far: -10.5, water: -.4 });

export function createRiver(THREE, scene, kit) {
  const land = addGroup(THREE, scene, 'River bank'), { box, ball, pipe } = shapesOf(THREE, kit)(land), { near: N, far: F, water: W } = RIVER, flat = color => new THREE.MeshBasicMaterial({ color, fog: false }), WOOD = 0xd8a868, DARK = 0x9a6a3c;
  box(0x9ad46a, 0, -1.05, N + 45, 184, 2, 90); box(0x8ccc60, 0, -1, F - 42, 184, 2, 84); box(0x6a8a6a, 0, -2.4, (N + F) / 2, 184, 1, 10);
  createVillage(THREE, scene, kit, 'day', { garden: false, floor: false, land: 0, keep: (x, z) => (Math.abs(x) > 17 || z < -18) && (z < F - 2.4 || z > N + 2.4) });
  // Two bridges carry the lane over the water.
  for (const s of [-1, 1]) { const x = s * 20.2, mid = (N + F) / 2, long = N - F; box(WOOD, x, .32, mid, 2.6, .18, long + 1.6); for (const e of [-1, 1]) { box(DARK, x + e * 1.25, 1.2, mid, .1, .1, long + 1.2); for (let i = 0; i < 6; i++) box(DARK, x + e * 1.25, .75, F + .3 + i * (long - .6) / 5, .12, .9, .12); box(DARK, x, -.6, mid + e * 1.6, 2.2, 1.7, .3); } }
  // A path of flat stones, and round stones along both edges of the water.
  for (let i = 0; i < 13; i++) { const x = -12 + i * 2; box([0xf4dcb0, 0xecd0a0][i % 2], x, -.06, .1 + .25 * Math.sin(i * 1.3), 1.9, .1, 2.7); }
  const stones = createInstances(THREE, land, 'Bank stones', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xffffff), 90); for (let i = 0; i < 90; i++) { const far = i % 2, r = .26 + .2 * chance(i); stones.put(i, [-17 + i * .38, -.2, (far ? F : N) + .2 * (chance(i + 5) - .5)], [r * 1.3, r, r], [0, i, 0]); stones.color(i, [0xc8c4bc, 0xb0aca8, 0xdcd6ca][i % 3]); }
  // The river and its little waves, which run to the right.
  const surface = new THREE.MeshLambertMaterial({ color: 0xffffff }); surface.userData.recolors = true; const river = kit.mesh(kit.box, surface, 0, W - .1, (N + F) / 2, 184, .2, N - F, land); river.name = 'River';
  const COUNT = 60, waves = createInstances(THREE, land, 'Waves', new THREE.SphereGeometry(1, 8, 5), new THREE.MeshBasicMaterial({ color: 0xe8fbff }), COUNT), dull = new THREE.Color(0x7fa898), bright = new THREE.Color(0x4cc4ec); let time = 0;
  // Fence: posts with round heads and two rails.
  for (let i = -9; i <= 9; i++) { const x = .5 + i * 1.4; pipe(DARK, x, .5, RIVER.fence, .11, .12, 1, 8); ball(0xffd24a, x, 1.06, RIVER.fence, .13, .1, .13); } for (const y of [.42, .8]) box(WOOD, .5, y, RIVER.fence, 25.4, .13, .09);
  // Grass and flowers on this side, trees, bushes and hills on the other.
  const grass = createInstances(THREE, land, 'Grass', new THREE.ConeGeometry(.07, .34, 4).translate(0, .16, 0), lambert(THREE, 0xffffff), 200); for (let i = 0; i < 200; i++) { const back = i % 3 === 0, x = -12 + 24 * chance(i), z = back ? -2.7 - .5 * chance(i + 50) : 2 + 6 * chance(i + 50); grass.put(i, [x, -.05, z], .7 + .7 * chance(i + 9), [0, i, 0]); grass.color(i, [0x7cc452, 0x8ad05e, 0x6ab546][i % 3]); }
  const daisies = createInstances(THREE, land, 'Daisies', new THREE.SphereGeometry(1, 7, 5), lambert(THREE, 0xffffff), 60); for (let i = 0; i < 60; i++) { const x = -11 + 22 * chance(i + 200); daisies.put(i, [x, .04, i % 2 ? 2.2 + 5 * chance(i + 70) : -1.9 - .6 * chance(i + 70)], [.1, .05, .1]); daisies.color(i, [0xffffff, 0xffd24a, 0xff8fb4, 0xc8a0f0][i % 4]); }
  for (const [x, z, r, tint] of [[-12, -14, 1.7, 0x74c25a], [-8, -15.5, 1.9, 0x8ad05e], [-3.4, -16, 1.6, 0x68b650], [1.2, -15.4, 1.8, 0x7ecb62], [11.6, -14.4, 1.8, 0x8ad05e], [15.5, -13.5, 1.6, 0x74c25a], [-13.5, 1, 1.5, 0x7ecb62], [13.5, 1.6, 1.5, 0x74c25a], [-13, 7, 1.4, 0x8ad05e], [13, 7.2, 1.4, 0x68b650]]) {
    pipe(DARK, x, 1.1 * r / 1.5, z, .18, .28, 2.2 * r / 1.5, 7); for (const [dx, dy, dz, k] of [[0, 2.3, 0, 1], [-.72, 1.95, .2, .66], [.72, 2, 0, .7], [.1, 2.95, .1, .62]]) ball(tint, x + dx * r, dy * r, z + dz, r * k, r * k * .92, r * k);
  }
  for (let i = 0; i < 14; i++) ball([0x7cc452, 0x68b650, 0x8ad05e][i % 3], -14 + i * 2.1, .2, F - 1 - (i % 2) * .5, .7 + .25 * (i % 3), .55, .6);
  const sky = addGroup(THREE, land, 'Sky'), puff = new THREE.SphereGeometry(1, 12, 8), white = flat(0xffffff); for (const [x, y, z, r] of [[-14, 14, -36, 2.5], [4, 17, -38, 2.8], [19, 13, -34, 2.2]]) for (const [dx, dy, k] of [[0, 0, 1], [-1.1, -.25, .7], [1.1, -.2, .75], [.4, .35, .7]]) kit.mesh(puff, white, x + dx * r, y + dy * r, z, r * k, r * k * .7, r * k * .5, sky).name = 'Cloud';
  kit.mesh(puff, flat(0xffe27a), -11, 18, -40, 2.4, 2.4, 2.4, sky).name = 'Sun';
  const api = {
    /** 0 is dull water, 1 is clear water. */
    clean(k) { surface.color.copy(dull).lerp(bright, k); },
    update(dt) { time += dt; for (let i = 0; i < COUNT; i++) { const x = (i * 5.37 + time * (.7 + .25 * (i % 3))) % 34 - 17, z = N - .6 - (N - F - 1.2) * chance(i + 300); waves.put(i, [x, W + .01, z], [(.3 + .35 * chance(i)) * Math.min(1, (17 - Math.abs(x)) * .5), .015, .035]); } },
    reset() { time = 0; api.update(0); },
  };
  api.reset(); api.clean(0);
  return api;
}
