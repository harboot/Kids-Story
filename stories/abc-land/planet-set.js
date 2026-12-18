import { addGroup } from '../../core/geometry.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { around, place } from './layout.js';
import { createRandom } from './moon-base.js';

// Scene 5, the alien's home planet in the daytime: violet-teal ground, a pink sky with
// two moons, bubble houses on stilts with round windows, stalk plants with glowing
// bulbs, spiral plants, crystals, a bubble geyser and rocky islands floating far off.
// The camera stands on a round glowing landing pad in the middle. Static parts sit
// under a few groups so mergeRigidParts merges them.
export const PLAZA = 15;
export const PLANET_SPOTS = Object.freeze({
  saucer: around(0, 9),
  house: around(108, 12.5),
  pet: around(78, 6),
  floaters: { ...around(192, 7), y: 2.1 },
  bird: around(262, 7.5),
  geyser: around(284, 7),
  bulbs: around(350, 6),
  ringMoon: around(30, 80, 38),
  smallMoon: around(250, 84, 44),
});
const smoothstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** The ground: a flat plaza, then soft swells further out. */
export function planetGround(x, z) {
  const r = Math.hypot(x, z);
  if (r < PLAZA) return 0;
  return smoothstep(PLAZA, PLAZA + 14, r) * (1.4 + .9 * Math.sin(x * .12) * Math.cos(z * .1 + 1) + .4 * Math.sin(x * .27 + z * .2));
}

function createSky(THREE, scene) {
  const geometry = new THREE.SphereGeometry(100, 24, 12);
  const colors = [], c = new THREE.Color(), top = new THREE.Color(0x8a5ad8), horizon = new THREE.Color(0xffc0e0), below = new THREE.Color(0xd8a0e0);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i) / 100;
    if (y < 0) c.copy(horizon).lerp(below, Math.min(1, -y * 5));
    else c.copy(horizon).lerp(top, Math.pow(y, .65));
    colors.push(c.r, c.g, c.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const sky = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  sky.name = 'Planet sky';
  sky.renderOrder = -1;
  scene.add(sky);
  // A big ringed pink moon and a small teal one.
  const ringMoon = addGroup(THREE, scene, 'Ringed moon', PLANET_SPOTS.ringMoon.x, PLANET_SPOTS.ringMoon.y, PLANET_SPOTS.ringMoon.z);
  const pink = new THREE.MeshLambertMaterial({ color: 0xffa0c8, emissive: 0x8a3a6a, flatShading: true, fog: false });
  const globe = new THREE.Mesh(new THREE.IcosahedronGeometry(9, 2), pink);
  globe.name = 'Ringed moon globe';
  ringMoon.add(globe);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(14, .9, 3, 40), new THREE.MeshLambertMaterial({ color: 0xfff0b0, emissive: 0x8a7a30, flatShading: true, fog: false }));
  ring.name = 'Moon ring';
  ring.rotation.set(1.2, 0, .4);
  ringMoon.add(ring);
  const small = new THREE.Mesh(new THREE.IcosahedronGeometry(4.5, 1), new THREE.MeshLambertMaterial({ color: 0x7af0e0, emissive: 0x1a7a70, flatShading: true, fog: false }));
  small.name = 'Small moon';
  small.position.set(PLANET_SPOTS.smallMoon.x, PLANET_SPOTS.smallMoon.y, PLANET_SPOTS.smallMoon.z);
  scene.add(small);
  return { ringMoon, ring, globe };
}

function createGround(THREE, scene) {
  const geometry = new THREE.PlaneGeometry(170, 170, 100, 100).rotateX(-Math.PI / 2);
  const position = geometry.attributes.position, colors = [], c = new THREE.Color();
  const tones = [0x7a6ad0, 0x6a8ad8, 0x8a70c8, 0x5aa0c8];
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), z = position.getZ(i);
    position.setY(i, planetGround(x, z) - .01);
    c.set(tones[Math.floor(Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 4)]);
    if (Math.sin(x * .4) * Math.cos(z * .35) > .6) c.lerp(new THREE.Color(0x60d8c0), .45);
    colors.push(c.r, c.g, c.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const ground = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  ground.name = 'Planet ground';
  scene.add(ground);
}

/** A stalk plant with a glowing bulb on top (this story's own alien plant). */
export function addBulbPlant(THREE, kit, parent, x, z, size, bulb, y = planetGround(x, z)) {
  const { mesh, matte, round } = kit;
  mesh(new THREE.CylinderGeometry(.05 * size, .09 * size, 1.6 * size, 5), matte(0x3aa08a), x, y + .8 * size, z, 1, 1, 1, parent);
  mesh(new THREE.SphereGeometry(.25 * size, 6, 3), matte(0x4ac0a0), x + .15 * size, y + .6 * size, z, 1.4, .3, .8, parent);
  mesh(round, bulb, x, y + 1.75 * size, z, .26 * size, .26 * size, .26 * size, parent);
}

/** A bubble house on stilts: a dome with round windows, a door and an antenna ball. */
function addBubbleHouse(THREE, kit, parent, spot, size, colors, windowGlow) {
  const { mesh, matte, round } = kit;
  const house = place(addGroup(THREE, parent, 'Bubble house'), spot);
  house.scale.setScalar(size);
  for (let k = 0; k < 4; k++) {
    const a = k / 4 * Math.PI * 2 + .4;
    mesh(new THREE.CylinderGeometry(.08, .1, 1.2, 5), matte(0x9aa0c0), Math.cos(a) * 1.2, .6, Math.sin(a) * 1.2, 1, 1, 1, house);
  }
  mesh(new THREE.CylinderGeometry(1.6, 1.4, .3, 14), matte(colors[1]), 0, 1.25, 0, 1, 1, 1, house);
  mesh(new THREE.SphereGeometry(1.6, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), matte(colors[0]), 0, 1.4, 0, 1, 1.1, 1, house);
  for (const a of [-.7, .7]) mesh(new THREE.CylinderGeometry(.28, .28, .1, 12), windowGlow, Math.sin(a) * 1.45, 2.15, Math.cos(a) * 1.45, 1, 1, 1, house).rotation.set(Math.PI / 2, 0, 0);
  mesh(new THREE.CylinderGeometry(.03, .03, .6, 4), matte(0x9aa0c0), 0, 3.4, 0, 1, 1, 1, house);
  mesh(round, matte(0xfff06a), 0, 3.75, 0, .14, .14, .14, house);
  return house;
}

export function createPlanetSet(THREE, scene, kit) {
  const { mesh, matte, round, facet, box } = kit;
  const lights = setupSceneLighting(THREE, scene, {
    sky: 0xe8a8e0, fog: [40, 115], fogColor: 0xe8b8e8,
    hemisphere: [0xffe0ff, 0x5a4a9a, 2.1],
    sun: { color: 0xfff0e0, intensity: 1.7, position: [8, 12, 6] },
  });
  const random = createRandom(71);
  const sky = createSky(THREE, scene);
  createGround(THREE, scene);

  // The glowing landing pad under the camera.
  const pad = addGroup(THREE, scene, 'Landing pad');
  mesh(new THREE.CylinderGeometry(1.25, 1.35, .3, 18), matte(0xc8cce0), 0, .15, 0, 1, 1, 1, pad);
  const padGlow = new THREE.MeshLambertMaterial({ color: 0x7af0e0, emissive: 0x2a9a90, flatShading: true });
  mesh(new THREE.TorusGeometry(1.05, .06, 4, 24), padGlow, 0, .31, 0, 1, 1, 1, pad).rotation.x = Math.PI / 2;
  mesh(new THREE.CylinderGeometry(.45, .45, .02, 12), padGlow, 0, .31, 0, 1, 1, 1, pad);

  const bulbs = [0xfff06a, 0xff8ad8, 0x7af0e0].map((color, i) => new THREE.MeshLambertMaterial({ color, emissive: [0x9a8a10, 0x9a2a7a, 0x1a8a80][i], flatShading: true }));
  const windowGlow = new THREE.MeshLambertMaterial({ color: 0xfff0a0, emissive: 0x8a7020, flatShading: true });

  // Bubble houses: the alien's own (bigger) and its neighbours'.
  const village = addGroup(THREE, scene, 'Alien village');
  const home = addBubbleHouse(THREE, kit, scene, PLANET_SPOTS.house, 1.15, [0x8ae0a0, 0x5aa0d8], windowGlow);
  home.name = 'Alien home';
  mesh(box, matte(0x3a2a5a), 0, 1.85, 1.58, .74, .94, .04, home);
  const door = addGroup(THREE, home, 'Alien home door', -.37, 1.4, 1.63);
  mesh(box, matte(0xff8ad8), .37, .45, 0, .72, .9, .06, door);
  mesh(round, matte(0xfff06a), .62, .45, .05, .05, .05, .03, door);
  for (const [angle, d, size, a, b] of [[62, 17, 1, 0xffb0d8, 0x9a7ae8], [160, 18, .9, 0x7ad8f0, 0xe88ad8], [262, 19, 1.1, 0xffe08a, 0x6ac0a0], [345, 18, .95, 0xb8a0ff, 0x5ac0e0]])
    addBubbleHouse(THREE, kit, village, around(angle, d), size, [a, b], windowGlow);

  // Glowing bulb plants, spiral plants and crystals round the plaza.
  const plants = addGroup(THREE, scene, 'Alien plants');
  const spiral = matte(0x5ad8b0), crystalPink = matte(0xffa0e0), crystalBlue = matte(0x8ae0ff);
  for (let i = 0; i < 60; i++) {
    const angle = random() * 360, d = 5.5 + random() * 14;
    if (d < 7 && (angle < 25 || angle > 335)) continue;
    const spot = around(angle, d), y = planetGround(spot.x, spot.z), kind = random();
    if (kind < .45) addBulbPlant(THREE, kit, plants, spot.x, spot.z, .7 + random() * .9, bulbs[Math.floor(random() * 3)]);
    else if (kind < .7) {
      for (let k = 0; k < 8; k++) {
        const a = k * .9, h = k * .18;
        mesh(round, spiral, spot.x + Math.cos(a) * .25, y + .2 + h, spot.z + Math.sin(a) * .25, .12, .12, .12, plants);
      }
    } else {
      for (let k = 0; k < 3; k++) {
        const c = mesh(new THREE.CylinderGeometry(0, .2, .9 + random() * .8, 6), random() < .5 ? crystalPink : crystalBlue, spot.x + (k - 1) * .25, y + .4, spot.z, 1, 1, 1, plants);
        c.rotation.z = (k - 1) * .35;
      }
    }
  }
  // Rocky mesas and floating islands far off.
  const far = addGroup(THREE, scene, 'Far mesas');
  for (let i = 0; i < 16; i++) {
    const spot = around(i / 16 * 360 + random() * 10, 50 + random() * 22), r = 6 + random() * 6, h = 6 + random() * 10;
    mesh(new THREE.CylinderGeometry(r, r * 1.2, h, 7), matte(i % 2 ? 0x9a70c0 : 0x8a80d0), spot.x, h / 2 - 1, spot.z, 1, 1, 1, far);
    mesh(new THREE.CylinderGeometry(r * 1.02, r, .6, 7), matte(0x5ad0b0), spot.x, h - .8, spot.z, 1, 1, 1, far);
  }
  const islands = addGroup(THREE, scene, 'Floating islands');
  for (let i = 0; i < 7; i++) {
    const spot = around(i / 7 * 360 + 20, 34 + random() * 14, 10 + random() * 10);
    const island = addGroup(THREE, islands, `Floating island ${i + 1}`, spot.x, spot.y, spot.z);
    const s = 1.5 + random() * 1.5;
    mesh(new THREE.ConeGeometry(1.4 * s, 2.2 * s, 6), matte(0x8a70b8), 0, -1.1 * s, 0, 1, 1, 1, island).rotation.x = Math.PI;
    mesh(new THREE.CylinderGeometry(1.45 * s, 1.4 * s, .35 * s, 6), matte(0x5ad0b0), 0, 0, 0, 1, 1, 1, island);
    addBulbPlant(THREE, kit, island, 0, 0, s * .8, bulbs[i % 3], .15 * s);
  }

  // The bubble geyser's pool.
  const geyser = place(addGroup(THREE, scene, 'Bubble geyser'), PLANET_SPOTS.geyser);
  mesh(new THREE.CylinderGeometry(.7, .9, .3, 10), matte(0x9a90c0), 0, .15, 0, 1, 1, 1, geyser);
  mesh(new THREE.CylinderGeometry(.5, .5, .02, 10), new THREE.MeshLambertMaterial({ color: 0x8af0ff, emissive: 0x2a8a9a, flatShading: true }), 0, .31, 0, 1, 1, 1, geyser);

  return { lights, sky, pad, padGlow, bulbs, windowGlow, home, door, islands, geyser };
}
