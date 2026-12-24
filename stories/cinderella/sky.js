import { addGroup } from '../../core/geometry.js';
import { TAU, createInstances, lambert } from './props.js';

/**
 * The sky of the story: a gradient dome (`horizon`, `mid`, `top`), a sun or moon disc, and
 * two rings of puffy clouds that drift at their own pace.
 */
export function addSky(THREE, scene, { top, mid, horizon, sun, cloud = 0xffffff, shade = 0x8a8c94, radius = 95 }) {
  const geometry = new THREE.SphereGeometry(radius, 24, 20), at = geometry.attributes.position, colors = [];
  const low = new THREE.Color(horizon), middle = new THREE.Color(mid), high = new THREE.Color(top), c = new THREE.Color();
  for (let i = 0; i < at.count; i++) {
    const h = Math.max(0, at.getY(i) / radius);
    if (h < .2) c.copy(low).lerp(middle, h / .2); else c.copy(middle).lerp(high, Math.min(1, (h - .2) / .5));
    colors.push(c.r, c.g, c.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.name = 'Sky dome'; dome.renderOrder = -2; scene.add(dome);
  if (sun) {
    const disc = new THREE.Mesh(new THREE.CircleGeometry(sun.size, 28), new THREE.MeshBasicMaterial({ color: sun.color, fog: false, depthWrite: false }));
    disc.name = 'Sun'; disc.renderOrder = -1;
    disc.position.set(...sun.direction).normalize().multiplyScalar(radius * .9); disc.lookAt(0, 0, 0); scene.add(disc);
  }
  const puff = new THREE.IcosahedronGeometry(1, 1), white = lambert(THREE, cloud, { emissive: shade, fog: false });
  // [clouds, distance, lowest, height range, size, drift (radians a second)]
  const rings = [[12, 80, 15, 9, .9, .006], [9, 70, 32, 12, 1.25, .011]].map(([count, r, base, range, size, drift], ring) => {
    const group = addGroup(THREE, scene, 'Clouds'), puffs = [];
    for (let i = 0; i < count; i++) {
      const a = (i + .3 * Math.sin(i * 2.3 + ring)) / count * TAU + ring * .5, y = base + (i * 5 % 7) / 6 * range, s = size * (.8 + (i * 3 % 5) * .12);
      for (const [d, up, k] of [[-4.4, -.1, 1.5], [-2.3, .5, 2.2], [.2, 1.1, 2.9], [2.7, .5, 2.3], [4.7, -.1, 1.5]]) { const b = a + d * s / r; puffs.push([Math.sin(b) * r, y + up * s, Math.cos(b) * r, k * s]); }
    }
    const mesh = createInstances(THREE, group, 'Cloud puffs', puff, white, puffs.length);
    puffs.forEach(([x, y, z, s], i) => mesh.put(i, [x, y, z], [s, s * .66, s]));
    return { group, drift };
  });
  return {
    update(dt) { for (const { group, drift } of rings) group.rotation.y += dt * drift; },
    reset() { for (const { group } of rings) group.rotation.y = 0; },
  };
}
