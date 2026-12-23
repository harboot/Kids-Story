import { addGroup } from '../../core/geometry.js';

/**
 * A soft gradient sky dome (horizon colour rising to `top`) with an optional low sun
 * disc and its glow. The dome ignores fog and sits behind everything, so a scene's
 * dusk or morning reads as a sky rather than one flat colour. `sun` is
 * { direction: [x, y, z], color, glow, size }.
 */
export function addSkyDome(THREE, scene, { top, horizon, below = horizon, sun = null, radius = 90 }) {
  const geometry = new THREE.SphereGeometry(radius, 24, 12);
  const colors = [], c = new THREE.Color(), high = new THREE.Color(top), low = new THREE.Color(horizon), under = new THREE.Color(below);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i) / radius;
    if (y < 0) c.copy(low).lerp(under, Math.min(1, -y * 4));
    else c.copy(low).lerp(high, Math.pow(y, .6));
    colors.push(c.r, c.g, c.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.name = 'Sky dome';
  dome.renderOrder = -2;
  scene.add(dome);
  let disc = null;
  if (sun) {
    const [dx, dy, dz] = sun.direction, length = Math.hypot(dx, dy, dz), r = radius * .92;
    disc = addGroup(THREE, scene, 'Sky sun', dx / length * r, dy / length * r, dz / length * r);
    disc.lookAt(0, 0, 0);
    const basic = (color, opacity) => new THREE.MeshBasicMaterial({ color, fog: false, depthWrite: false, transparent: opacity < 1, opacity });
    const face = new THREE.Mesh(new THREE.CircleGeometry(sun.size ?? 5, 24), basic(sun.color, 1));
    face.name = 'Sun face';
    disc.add(face);
    for (const [scale, opacity] of [[1.8, .35], [2.8, .16]]) {
      const halo = new THREE.Mesh(new THREE.CircleGeometry((sun.size ?? 5) * scale, 24), basic(sun.glow ?? sun.color, opacity));
      halo.name = 'Sun glow';
      halo.position.z = -.1 * scale;
      disc.add(halo);
    }
    disc.traverse(node => { node.renderOrder = -1; });
  }
  return { dome, sun: disc };
}

/** Stars over the upper half of the sky, hidden until a scene raises `material.opacity`. */
export function addStars(THREE, scene, { count = 110, radius = 84 } = {}) {
  const points = [];
  for (let i = 0; i < count; i++) {
    const a = i * 2.39996, up = .16 + .8 * ((i * .618) % 1), flat = Math.sqrt(1 - up * up);
    points.push(Math.cos(a) * flat * radius, up * radius, Math.sin(a) * flat * radius);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  const stars = new THREE.Points(geometry, new THREE.PointsMaterial({ color: 0xfff8e8, size: 1.1, fog: false, transparent: true, opacity: 0, depthWrite: false }));
  stars.name = 'Stars';
  scene.add(stars);
  return stars;
}
