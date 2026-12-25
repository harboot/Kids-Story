import { hash2 } from '../../core/terrain.js';
import { TAU, createInstances } from './props.js';

/** The sky of a scene: a dome from `low` (the horizon) to `high`, the sun at `sun`, and slow clouds (`draw(time)`). */
export function createSky(THREE, scene, { mesh }, { low, high, sun, glow = 0xfff4c4, rise = .5, cloud = 0xffffff, shade = 0x9aa4ac, height = 24, banks = 12 }) {
  const geometry = new THREE.SphereGeometry(110, 24, 18), at = geometry.attributes.position, colors = [], a = new THREE.Color(low), b = new THREE.Color(high), c = new THREE.Color();
  for (let i = 0; i < at.count; i++) { c.copy(a).lerp(b, Math.max(0, Math.min(1, at.getY(i) / 110 / rise))); colors.push(c.r, c.g, c.b); }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); dome.name = 'Sky'; dome.renderOrder = -2; scene.add(dome);
  mesh(new THREE.CircleGeometry(5, 28), new THREE.MeshBasicMaterial({ color: glow, fog: false }), ...sun).lookAt(0, 0, 0);
  const puffs = [], clouds = createInstances(THREE, scene, 'Clouds', new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: cloud, emissive: shade, flatShading: true, fog: false }), banks * 6);
  for (let i = 0; i < banks; i++) { const turn = i / banks * TAU + .4 * hash2(i, 3), r = 68 + 14 * hash2(i, 5), y = height + 20 * hash2(i, 7); for (let j = 0; j < 6; j++) puffs.push([turn, r, y, (j - 2.5) * 3.3, (j % 2) * 1.6 + 1.2 * hash2(i, j), 2.6 + 2.2 * hash2(i + 9, j)]); }
  return { draw(time) { puffs.forEach(([turn, r, y, along, up, size], i) => { const now = turn + time * .006, x = Math.sin(now) * r + Math.cos(now) * along, z = Math.cos(now) * r - Math.sin(now) * along; clouds.put(i, [x, y + up, z], [size * 1.3, size * .72, size]); }); } };
}
