import { addGroup } from '../../core/geometry.js';
import { lambert } from './props.js';

/** The palace far away on its green hill, seen from the house; `lit` lights its windows. */
export function createFarPalace(THREE, parent, kit, { x, z, yaw = 0, lit = false }) {
  const { mesh, round, box, matte } = kit, palace = addGroup(THREE, parent, 'Far palace', x, 4.2, z, yaw), wall = matte(0xf6ead8), roof = matte(0x7a8fc8), gold = matte(0xf0c850);
  mesh(round, matte(0x9ccb8a), 0, -8.2, 0, 24, 9, 20, palace); mesh(box, wall, 0, 2.6, 0, 11, 5.4, 5, palace);
  for (const [tx, tz, r, h] of [[-5.5, 1.5, 1.4, 9], [5.5, 1.5, 1.4, 9], [-2.4, 0, 1.2, 11.5], [2.4, 0, 1.2, 11.5], [0, .5, 1.7, 14]]) { mesh(new THREE.CylinderGeometry(r, r, h, 10), wall, tx, h / 2, tz, 1, 1, 1, palace); mesh(new THREE.ConeGeometry(r * 1.35, r * 3, 10), roof, tx, h + r * 1.5, tz, 1, 1, 1, palace); mesh(round, gold, tx, h + r * 3.1, tz, .28, .4, .28, palace); mesh(box, matte(0x9a8aa8), tx, h * .72, tz + r, .5, 1.1, .1, palace); }
  if (lit) { const glow = lambert(THREE, 0xffe08a, { emissive: 0xc8912a }); for (const [wx, wy] of [[-4, 1.6], [-1.2, 1.6], [1.6, 1.6], [4.2, 1.6], [-4, 3.6], [4.2, 3.6]]) mesh(box, glow, wx, wy, 2.55, .6, .9, .1, palace); }
  return palace;
}
