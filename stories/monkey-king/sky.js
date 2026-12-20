import { addGroup } from '../../core/geometry.js';

/**
 * The Monkey King's sky: a gradient dome (horizon rising to `top`, vertex colours, no
 * fog) with soft painted-looking cloud bands, and an optional sun disc. `sun` is
 * { direction: [x, y, z], color, size }. Returns { dome, sun }.
 */
export function addMonkeySky(THREE, scene, { top, horizon, below = horizon, sun = null, clouds = 0xffffff, radius = 95 }) {
  const geometry = new THREE.SphereGeometry(radius, 24, 12);
  const colors = [], c = new THREE.Color(), high = new THREE.Color(top), low = new THREE.Color(horizon), under = new THREE.Color(below);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i) / radius;
    if (y < 0) c.copy(low).lerp(under, Math.min(1, -y * 4));
    else c.copy(low).lerp(high, Math.pow(y, .55));
    colors.push(c.r, c.g, c.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.name = 'Sky dome';
  dome.renderOrder = -2;
  scene.add(dome);
  // Long flat cloud bands near the horizon, like clouds in an old scroll painting.
  const band = new THREE.MeshBasicMaterial({ color: clouds, fog: false, depthWrite: false });
  const bands = addGroup(THREE, scene, 'Cloud bands');
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2 + .3, r = radius * .86, y = 10 + (i * 37 % 9);
    const cloud = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6), band);
    cloud.position.set(Math.sin(a) * r, y, Math.cos(a) * r);
    cloud.scale.set(9 + (i % 3) * 3, 1.1, 2.4);
    cloud.lookAt(0, y, 0);
    cloud.renderOrder = -1;
    bands.add(cloud);
  }
  let disc = null;
  if (sun) {
    const [dx, dy, dz] = sun.direction, length = Math.hypot(dx, dy, dz), r = radius * .9;
    disc = new THREE.Mesh(new THREE.CircleGeometry(sun.size ?? 4, 24), new THREE.MeshBasicMaterial({ color: sun.color, fog: false, depthWrite: false }));
    disc.name = 'Sky sun';
    disc.position.set(dx / length * r, dy / length * r, dz / length * r);
    disc.lookAt(0, 0, 0);
    disc.renderOrder = -1;
    scene.add(disc);
  }
  return { dome, sun: disc };
}
