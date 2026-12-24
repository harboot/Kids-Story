import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { TAU, chance, createInstances } from './props.js';

/**
 * Sun, moon and stars that go round behind the twig. `set(angle)`: 0 sunrise on the left,
 * PI / 2 noon, PI sunset on the right; the moon follows half a turn later. Returns how much
 * night it is, 0..1.
 */
export function createDays(THREE, scene) {
  const far = 84, disc = (name, size, tint) => { const group = addGroup(THREE, scene, name), face = new THREE.Mesh(new THREE.CircleGeometry(size, 30), new THREE.MeshBasicMaterial({ color: tint, fog: false, depthWrite: false })); face.name = `${name} disc`; face.renderOrder = -1; group.add(face); return group; };
  const sun = disc('Day sun', 7, 0xfff3b0), moon = disc('Moon', 5.6, 0xf4f0d8);
  for (const [x, y, r] of [[-1.8, 1.4, 1.1], [1.6, -.6, 1.5], [-.8, -2.2, .8], [2, 2.4, .6]]) { const spot = new THREE.Mesh(new THREE.CircleGeometry(r, 14), new THREE.MeshBasicMaterial({ color: 0xdcd6bc, fog: false, depthWrite: false })); spot.position.set(x, y, .05); spot.renderOrder = 0; moon.add(spot); }
  const COUNT = 150, stars = createInstances(THREE, scene, 'Stars', new THREE.OctahedronGeometry(.36, 0), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), COUNT), low = new THREE.Vector3();
  const place = (body, a) => { low.set(-Math.cos(a), .72 * Math.sin(a), -.95).normalize().multiplyScalar(far); body.position.copy(low); body.lookAt(0, 4, 0); body.visible = Math.sin(a) > -.35; };
  return {
    set(angle, time = 0) {
      place(sun, angle); place(moon, angle - Math.PI);
      const night = smooth((.12 - Math.sin(angle)) / .5);
      for (let i = 0; i < COUNT; i++) { const a = TAU * chance(i + 3), up = .12 + .85 * chance(i + 900), side = Math.sqrt(1 - up * up); stars.put(i, [Math.sin(a) * side * 88, up * 88, Math.cos(a) * side * 88], Math.max(.001, night * (.6 + .6 * chance(i + 40)) * (.8 + .2 * Math.sin(time * 2 + i)))); }
      return night;
    },
  };
}
