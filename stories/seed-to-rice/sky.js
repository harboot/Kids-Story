import { addGroup } from '../../core/geometry.js';

/**
 * The sky over the village: a gradient dome without fog (warm `horizon`, light `mid`, blue
 * `top`), a sun, and three rings of puffy clouds, from small ones low over the mountains to
 * big ones high up, each ring drifting at its own pace. One instanced mesh per ring.
 */
export function addSky(THREE, scene, { top, mid = horizonMix(THREE, top), horizon, sun, clouds = { color: 0xffffff, emissive: 0x8a9098 }, radius = 95 }) {
  const geometry = new THREE.SphereGeometry(radius, 24, 20), at = geometry.attributes.position;
  const low = new THREE.Color(horizon), middle = new THREE.Color(mid), high = new THREE.Color(top), c = new THREE.Color(), colors = [];
  for (let i = 0; i < at.count; i++) {
    const h = Math.max(0, at.getY(i) / radius);
    if (h < .22) c.copy(low).lerp(middle, h / .22); else c.copy(middle).lerp(high, Math.min(1, (h - .22) / .55));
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
  const white = new THREE.MeshLambertMaterial({ ...clouds, flatShading: true, fog: false });
  const puff = new THREE.IcosahedronGeometry(1, 1), matrix = new THREE.Matrix4();
  // [clouds, distance, lowest, height range, size, drift (radians a second)]
  const rings = [[14, 80, 13, 7, .8, .006], [11, 72, 25, 11, 1.15, .010], [8, 58, 40, 12, 1.4, .015]].map(([count, r, base, range, size, drift], ring) => {
    const group = addGroup(THREE, scene, 'Clouds'), puffs = [];
    for (let i = 0; i < count; i++) {
      const a = (i + .35 * Math.sin(i * 2.7 + ring)) / count * Math.PI * 2 + ring * .4, y = base + (i * 5 % 7) / 6 * range, s = size * (.8 + (i * 3 % 5) * .12);
      const shape = [[-4.6, -.1, 1.5], [-2.5, .5, 2.3], [.2, 1.1, 3], [2.8, .5, 2.4], [4.9, -.1, 1.6], [1.4, -.2, 2.2]].slice(0, i % 3 ? 6 : 5);
      for (const [d, up, size1] of shape) { const b = a + d * s / r; puffs.push([Math.sin(b) * r, y + up * s, Math.cos(b) * r, size1 * s]); }
    }
    const mesh = new THREE.InstancedMesh(puff, white, puffs.length);
    puffs.forEach(([x, y, z, s], i) => mesh.setMatrixAt(i, matrix.makeScale(s, s * .66, s).setPosition(x, y, z)));
    mesh.name = 'Cloud puffs'; mesh.frustumCulled = false; group.add(mesh);
    return { group, drift };
  });
  return {
    update(dt) { for (const { group, drift } of rings) group.rotation.y += dt * drift; },
    reset() { for (const { group } of rings) group.rotation.y = 0; },
  };
}
const horizonMix = (THREE, top) => new THREE.Color(top).lerp(new THREE.Color(0xffffff), .5);
