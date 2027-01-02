import { addGroup } from '../../core/geometry.js';
import { addSkyDome } from '../../core/sky-dome.js';
import { scatter } from './greenery.js';

const TAU = Math.PI * 2;
/** The sky of every outdoor scene: a soft dome, a sun (or moon) and two rings of puffy clouds that drift at their own pace. */
export function createSky(THREE, scene, { top, horizon, below, sun, cloud = 0xffffff, clouds = 11, radius = 96 }) {
  const dome = addSkyDome(THREE, scene, { top, horizon, below, sun, radius });
  const puff = new THREE.IcosahedronGeometry(1, 1), rings = [[clouds, 80, 17, 9, .9, .005], [Math.round(clouds * .7), 70, 33, 12, 1.25, .009]].map(([count, r, base, range, size, drift], ring) => {
    const group = addGroup(THREE, scene, 'Clouds'), spots = [];
    for (let i = 0; i < count; i++) {
      const a = (i + .3 * Math.sin(i * 2.3 + ring)) / count * TAU + ring * .5, y = base + (i * 5 % 7) / 6 * range, s = size * (.8 + (i * 3 % 5) * .12);
      for (const [d, up, k] of [[-4.4, -.1, 1.5], [-2.3, .5, 2.2], [.2, 1.1, 2.9], [2.7, .5, 2.3], [4.7, -.1, 1.5]]) { const b = a + d * s / r; spots.push([Math.sin(b) * r, y + up * s, Math.cos(b) * r, k * s, k * s * .62, k * s, 0, cloud]); }
    }
    const mesh = scatter(THREE, group, puff, 'Cloud puffs', spots); mesh.material.fog = false; mesh.frustumCulled = false;
    return { group, drift, mesh };
  });
  return { ...dome, clouds: rings.map(ring => ring.mesh), update(dt) { for (const { group, drift } of rings) group.rotation.y += dt * drift; }, reset() { for (const { group } of rings) group.rotation.y = 0; } };
}
