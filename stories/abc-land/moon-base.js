import { addGroup } from '../../core/geometry.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { around, place } from './layout.js';

// The Moon round the camera: grey-blue ground with craters, rocks and low hills on
// the horizon, the metal deck the child stands on, and a starry sky with Earth and a
// ringed planet. Everything stays within 100 units (the camera's far plane is 115).
export const DECK = Object.freeze({ radius: 2.4, top: .14 });
// The rocky hill the radio telescope (D) stands on.
export const HILL = Object.freeze({ ...around(215, 17), radius: 5, top: 1.3 });
export const SKY = Object.freeze({
  earth: { ...around(345, 82, 17), radius: 8 },
  planet: { ...around(170, 72, 27.8), radius: 6 },
});

export function createRandom(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

/** The height the camera must clear at (x, z): the deck, the hill, else the ground. */
export function moonGround(x, z) {
  if (Math.hypot(x, z) < DECK.radius) return DECK.top;
  if (Math.hypot(x - HILL.x, z - HILL.z) < HILL.radius) return HILL.top;
  return Math.hypot(x, z) > 40 ? 6 : 0;
}

export function createMoonSurface(THREE, scene, kit) {
  const { mesh, matte, facet } = kit;
  const lights = setupSceneLighting(THREE, scene, {
    sky: 0x070a1c,
    hemisphere: [0x9fb2ff, 0x3a3f55, 1.6],
    sun: { color: 0xfff3dc, intensity: 2.3, position: [8, 12, 6] },
  });
  const ground = addGroup(THREE, scene, 'Moon ground');
  const dust = matte(0x8e93a3), shade = matte(0x767b8c), pale = matte(0xa9adbb), rock = matte(0x6c7183);
  mesh(new THREE.CylinderGeometry(1, 1, 1, 48), dust, 0, -.5, 0, 98, 1, 98, ground);

  const deck = addGroup(THREE, scene, 'Landing deck');
  mesh(new THREE.CylinderGeometry(1, 1.05, 1, 16), matte(0x9aa3b5), 0, DECK.top / 2, 0, DECK.radius, DECK.top, DECK.radius, deck);
  mesh(new THREE.CylinderGeometry(1, 1, 1, 16), matte(0xf09a3e), 0, DECK.top + .005, 0, DECK.radius * .55, .01, DECK.radius * .55, deck);
  mesh(new THREE.CylinderGeometry(1, 1, 1, 16), matte(0x9aa3b5), 0, DECK.top + .01, 0, DECK.radius * .42, .012, DECK.radius * .42, deck);

  // Craters: a low rim round a darker floor. Kept clear of the letters' spots.
  const rim = new THREE.TorusGeometry(1, .28, 5, 14), floor = new THREE.CylinderGeometry(1, 1, 1, 14);
  const craters = [[60, 6, 1.4], [120, 7.5, 1.6], [150, 15, 3.2], [175, 9, 1.8], [245, 8, 1.5], [255, 20, 3.6],
    [320, 14, 2.4], [5, 22, 3], [75, 24, 2.8], [130, 30, 4], [195, 28, 3.4], [300, 26, 3]];
  for (const [angle, distance, size] of craters) {
    const spot = around(angle, distance);
    mesh(rim, pale, spot.x, .02, spot.z, size, size * .9, size * .35, ground).rotation.x = Math.PI / 2;
    mesh(floor, shade, spot.x, .01, spot.z, size * .92, .02, size * .92, ground);
  }

  // Rocks scattered round, more of them further out.
  const random = createRandom(11);
  for (let i = 0; i < 70; i++) {
    const angle = random() * 360, distance = 4 + random() ** .7 * 34, size = .15 + random() ** 2 * (distance > 15 ? 1.4 : .5);
    const spot = around(angle, distance);
    if (Math.hypot(spot.x - HILL.x, spot.z - HILL.z) < HILL.radius) continue;
    const stone = mesh(facet, random() < .5 ? rock : shade, spot.x, size * .3, spot.z, size * (1 + random() * .6), size * (.6 + random() * .5), size * (1 + random() * .6), ground);
    stone.rotation.set(random(), random() * 6, random());
  }

  // The rocky hill under the radio telescope.
  const hill = place(addGroup(THREE, scene, 'Telescope hill'), HILL);
  mesh(facet, shade, 0, -.9, 0, HILL.radius, HILL.top + .9, HILL.radius * .8, hill);
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2;
    mesh(facet, rock, Math.cos(a) * HILL.radius * .8, .3, Math.sin(a) * HILL.radius * .6, .9, .7, .8, hill).rotation.y = a;
  }

  // Low hills and ridges on the horizon all round.
  const hills = addGroup(THREE, scene, 'Horizon hills');
  for (let i = 0; i < 26; i++) {
    const angle = i / 26 * 360 + random() * 8, distance = 48 + random() * 26, size = 7 + random() * 9;
    const spot = around(angle, distance);
    const peak = mesh(facet, i % 3 ? shade : pale, spot.x, -1, spot.z, size, 3 + random() * 6, size * .7, hills);
    peak.rotation.y = random() * 6;
  }
  return { lights, ground, deck, hill };
}

/** Stars as one instanced mesh on a far dome, with a band of coloured stars (a faint nebula). */
export function createStarDome(THREE, scene, { count = 1100, radius = 96, seed = 7 } = {}) {
  const random = createRandom(seed);
  const stars = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), count);
  stars.name = 'Stars';
  const matrix = new THREE.Matrix4(), color = new THREE.Color();
  const tints = [0xffffff, 0xfff1c9, 0xcfe0ff, 0xffffff], band = [0xb48cff, 0xff9bd2, 0x8fb4ff];
  for (let i = 0; i < count; i++) {
    const inBand = i % 4 === 0;
    const a = random() * Math.PI * 2;
    // The band arcs over the sky from the left to behind the child.
    const up = inBand ? Math.min(.98, Math.abs(Math.sin(a)) * .8 + .1 + (random() - .5) * .14) : .03 + random() * .97;
    const k = Math.sqrt(1 - up * up), size = (inBand ? .16 : .14) + random() ** 3 * .5;
    matrix.makeScale(size, size, size).setPosition(Math.cos(a) * k * radius, up * radius, Math.sin(a) * k * radius);
    stars.setMatrixAt(i, matrix);
    stars.setColorAt(i, color.set((inBand ? band : tints)[i % 3]));
  }
  scene.add(stars);
  return stars;
}

/** Earth on the horizon ahead and a ringed planet high behind. */
export function createSkyBodies(THREE, scene, kit) {
  const { mesh } = kit;
  const sphere = new THREE.IcosahedronGeometry(1, 2), blob = new THREE.IcosahedronGeometry(1, 1);
  const earth = addGroup(THREE, scene, 'Earth', SKY.earth.x, SKY.earth.y, SKY.earth.z);
  const globe = addGroup(THREE, earth, 'Earth globe');
  const r = SKY.earth.radius;
  mesh(sphere, new THREE.MeshLambertMaterial({ color: 0x3f86e0, flatShading: true, emissive: 0x0c2450 }), 0, 0, 0, r, r, r, globe);
  const land = new THREE.MeshLambertMaterial({ color: 0x5dbb63, flatShading: true, emissive: 0x10331a });
  const cloud = new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true, emissive: 0x404858 });
  const random = createRandom(23);
  for (let i = 0; i < 9; i++) {
    const u = random() * 2 - 1, a = random() * Math.PI * 2, k = Math.sqrt(1 - u * u), s = r * (.25 + random() * .25);
    mesh(blob, i % 3 === 2 ? cloud : land, Math.cos(a) * k * r * .82, u * r * .82, Math.sin(a) * k * r * .82, s, s * .7, s, globe);
  }

  const planet = addGroup(THREE, scene, 'Ringed planet', SKY.planet.x, SKY.planet.y, SKY.planet.z);
  const pr = SKY.planet.radius;
  mesh(sphere, new THREE.MeshLambertMaterial({ color: 0xe0a35c, flatShading: true, emissive: 0x3a2410 }), 0, 0, 0, pr, pr, pr, planet);
  mesh(new THREE.CylinderGeometry(1, 1, 1, 18), new THREE.MeshLambertMaterial({ color: 0xc77b45, flatShading: true, emissive: 0x2a160a }), 0, pr * .3, 0, pr * 1.01, pr * .18, pr * 1.01, planet);
  const ring = addGroup(THREE, planet, 'Planet ring');
  ring.rotation.set(.5, 0, .35);
  mesh(new THREE.TorusGeometry(1, .09, 3, 40), new THREE.MeshLambertMaterial({ color: 0xf2d9a6, flatShading: true, emissive: 0x4a3a20 }), 0, 0, 0, pr * 1.8, pr * 1.8, pr * .5, ring).rotation.x = Math.PI / 2;
  mesh(new THREE.TorusGeometry(1, .05, 3, 40), new THREE.MeshLambertMaterial({ color: 0xbfa6ff, flatShading: true, emissive: 0x2a2050 }), 0, 0, 0, pr * 2.15, pr * 2.15, pr * .5, ring).rotation.x = Math.PI / 2;
  return { earth, globe, planet, ring };
}
