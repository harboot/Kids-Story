import { addGroup } from '../../core/geometry.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';

// The Moon's surface round the camera: grey-blue ground, the metal deck the child
// stands on, and a starry sky. Later stages add craters, hills, Earth and the base.
export const DECK = Object.freeze({ radius: 2.4, top: .14 });

/** The height the camera must clear at (x, z): the deck, else the ground. */
export const moonGround = (x, z) => (Math.hypot(x, z) < DECK.radius ? DECK.top : 0);

export function createMoonSurface(THREE, scene, kit) {
  const { mesh, matte } = kit;
  const lights = setupSceneLighting(THREE, scene, {
    sky: 0x070a1c,
    hemisphere: [0x9fb2ff, 0x3a3f55, 1.6],
    sun: { color: 0xfff3dc, intensity: 2.3, position: [8, 12, 6] },
  });
  const ground = addGroup(THREE, scene, 'Moon ground');
  mesh(new THREE.CylinderGeometry(1, 1, 1, 48), matte(0x8e93a3), 0, -.5, 0, 90, 1, 90, ground);
  const deck = addGroup(THREE, scene, 'Landing deck');
  mesh(new THREE.CylinderGeometry(1, 1.05, 1, 16), matte(0x9aa3b5), 0, DECK.top / 2, 0, DECK.radius, DECK.top, DECK.radius, deck);
  mesh(new THREE.CylinderGeometry(1, 1, 1, 16), matte(0xf09a3e), 0, DECK.top + .005, 0, DECK.radius * .55, .01, DECK.radius * .55, deck);
  return { lights, ground, deck };
}

/** Thousands of stars as one instanced mesh on a far dome (above the horizon). */
export function createStarDome(THREE, scene, { count = 900, radius = 140, seed = 7 } = {}) {
  let s = seed;
  const random = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const geometry = new THREE.OctahedronGeometry(1, 0);
  const stars = new THREE.InstancedMesh(geometry, new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), count);
  stars.name = 'Stars';
  const matrix = new THREE.Matrix4(), color = new THREE.Color();
  const tints = [0xffffff, 0xfff1c9, 0xcfe0ff, 0xffd6f0];
  for (let i = 0; i < count; i++) {
    const a = random() * Math.PI * 2, up = .04 + random() * .96, k = Math.sqrt(1 - up * up), size = .18 + random() ** 3 * .55;
    matrix.makeScale(size, size, size).setPosition(Math.cos(a) * k * radius, up * radius, Math.sin(a) * k * radius);
    stars.setMatrixAt(i, matrix);
    stars.setColorAt(i, color.set(tints[i % tints.length]));
  }
  scene.add(stars);
  return stars;
}
