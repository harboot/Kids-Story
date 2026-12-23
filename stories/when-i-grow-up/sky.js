import { addGroup } from '../../core/geometry.js';

/** The sky over the town: a gradient dome without fog, a sun and slow, puffy clouds. */
export function addSky(THREE, scene, { top, horizon, cloud = 0xffffff, sun, radius = 95 }) {
  const geometry = new THREE.SphereGeometry(radius, 24, 14), at = geometry.attributes.position;
  const low = new THREE.Color(horizon), high = new THREE.Color(top), c = new THREE.Color(), colors = [];
  for (let i = 0; i < at.count; i++) { c.copy(low).lerp(high, Math.pow(Math.max(0, at.getY(i) / radius), .6)); colors.push(c.r, c.g, c.b); }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.name = 'Sky dome'; dome.renderOrder = -2; scene.add(dome);
  if (sun) {
    const disc = new THREE.Mesh(new THREE.CircleGeometry(sun.size, 28), new THREE.MeshBasicMaterial({ color: sun.color, fog: false, depthWrite: false }));
    disc.name = 'Sun'; disc.renderOrder = -1;
    disc.position.set(...sun.direction).normalize().multiplyScalar(radius * .9); disc.lookAt(0, 0, 0); scene.add(disc);
  }
  const clouds = addGroup(THREE, scene, 'Clouds'), white = new THREE.MeshBasicMaterial({ color: cloud, fog: false });
  const puffs = [];
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2 + (i % 3) * .2, r = 66 + i % 4 * 5, y = 20 + (i * 5 % 13);
    for (const [d, up, s] of [[-3.6, 0, 2.2], [0, .9, 3.3], [3.4, .1, 2.5], [6, -.3, 1.5]]) puffs.push([Math.sin(a + d / r) * r, y + up, Math.cos(a + d / r) * r, s]);
  }
  const mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), white, puffs.length), matrix = new THREE.Matrix4();
  puffs.forEach(([x, y, z, s], i) => mesh.setMatrixAt(i, matrix.makeScale(s * 1.3, s * .62, s * 1.3).setPosition(x, y, z)));
  mesh.name = 'Cloud puffs'; mesh.frustumCulled = false; clouds.add(mesh);
  return { update(dt) { clouds.rotation.y += dt * .006; }, reset() { clouds.rotation.y = 0; } };
}
