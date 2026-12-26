import { addGroup } from '../../core/geometry.js';
import { TAU, chance, createInstances } from './props.js';

/** Sky dome and drifting clouds. */
export function createSky(THREE, scene) {
  const R = 95, geometry = new THREE.SphereGeometry(R, 24, 18), at = geometry.attributes.position, colors = [], c = new THREE.Color(), low = new THREE.Color(0xffe8c4), middle = new THREE.Color(0xa8ddf8), high = new THREE.Color(0x3f92e0);
  for (let i = 0; i < at.count; i++) { const h = Math.max(0, at.getY(i) / R); if (h < .25) c.copy(low).lerp(middle, h / .25); else c.copy(middle).lerp(high, Math.min(1, (h - .25) / .55)); colors.push(c.r, c.g, c.b); }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); dome.name = 'Sky dome'; dome.renderOrder = -2; scene.add(dome);
  const rings = [[10, 78, 22, 8, 1, .006], [8, 66, 38, 10, 1.2, -.009]].map(([count, r, base, range, size, drift], ring) => {
    const group = addGroup(THREE, scene, 'Clouds'), puffs = createInstances(THREE, group, 'Cloud puffs', new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x868e98, flatShading: true, fog: false }), count * 5);
    for (let i = 0; i < count; i++) { const a = (i + .4 * chance(i + ring * 9)) / count * TAU, y = base + range * chance(i + 30 + ring * 9), s = size * (.8 + .5 * chance(i + 50)); [[-4.4, -.1, 1.6], [-2.2, .6, 2.4], [.3, 1.1, 3], [2.7, .5, 2.3], [4.7, -.1, 1.5]].forEach(([d, up, big], n) => { const b = a + d * s / r; puffs.put(i * 5 + n, [Math.sin(b) * r, y + up * s, Math.cos(b) * r], [big * s, big * s * .64, big * s]); }); }
    return { group, drift };
  });
  return { update(dt) { for (const { group, drift } of rings) group.rotation.y += dt * drift; }, reset() { for (const { group } of rings) group.rotation.y = 0; } };
}

