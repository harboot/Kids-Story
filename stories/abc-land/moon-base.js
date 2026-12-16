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

// Craters dug into the ground: [angle, distance, radius]. Kept clear of the letters,
// the base and the cast; the alien hides in the one at 120°.
export const CRATERS = Object.freeze([[60, 6.4, 1.3], [120, 7.5, 1.6], [150, 15, 3.2], [175, 9, 1.8], [245, 8, 1.5],
  [255, 20, 3.6], [320, 14, 2.4], [5, 22, 3], [75, 24, 2.8], [130, 30, 4], [195, 28, 3.4], [300, 26, 3],
  [140, 4.6, .7], [200, 5, .6], [235, 12, 1], [100, 16, 1.2], [160, 22, 1.6], [338, 18, 1.4], [30, 30, 2.2],
  [270, 6, .8], [165, 5.5, .55], [225, 26, 2], [345, 30, 2.6], [110, 36, 3], [60, 15.5, 1]].map(([a, d, r]) => ({ ...around(a, d), r })));

// Smooth value noise for the ground's gentle rolls.
const hash = (x, z) => { const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return n - Math.floor(n); };
function noise(x, z) {
  const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz;
  const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  const a = hash(ix, iz), b = hash(ix + 1, iz), c = hash(ix, iz + 1), d = hash(ix + 1, iz + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/** The Moon's ground height at (x, z): gentle rolls (flat round the deck) and craters. */
export function terrainHeight(x, z) {
  const r = Math.hypot(x, z);
  const roll = Math.min(1, Math.max(0, (r - 3) / 4)) * (r < 14 ? .1 : .1 + Math.min(.5, (r - 14) * .03));
  let h = roll * (noise(x * .35, z * .35) * .7 + noise(x * 1.1, z * 1.1) * .3 - .5) * 2;
  for (const c of CRATERS) {
    const d = Math.hypot(x - c.x, z - c.z) / c.r;
    if (d > 1.7) continue;
    const depth = .22 * c.r ** .6;
    h += d < 1 ? -depth * (1 - d * d) : 0;
    h += .5 * depth * Math.exp(-(((d - 1) / .28) ** 2));
  }
  return h;
}

/** The height the camera must clear at (x, z): the deck, the hill, else the ground. */
export function moonGround(x, z) {
  if (Math.hypot(x, z) < DECK.radius) return DECK.top;
  if (Math.hypot(x - HILL.x, z - HILL.z) < HILL.radius) return HILL.top;
  return Math.hypot(x, z) > 40 ? 6 : Math.max(0, terrainHeight(x, z));
}

/** The ground as one faceted mesh: dense near the child, coarser far away, with dust tones. */
function createTerrain(THREE, parent) {
  const segments = 180, reach = 98, geometry = new THREE.PlaneGeometry(2, 2, segments, segments);
  geometry.rotateX(-Math.PI / 2);
  const position = geometry.attributes.position, colors = new Float32Array(position.count * 3);
  const dust = new THREE.Color(0x8f93a4), dark = new THREE.Color(0x646a7d), light = new THREE.Color(0xb3b6c3), tone = new THREE.Color();
  const spread = u => Math.sign(u) * reach * Math.abs(u) ** 1.7;
  for (let i = 0; i < position.count; i++) {
    const x = spread(position.getX(i)), z = spread(position.getZ(i)), y = terrainHeight(x, z);
    position.setXYZ(i, x, y, z);
    let bowl = 0;
    for (const c of CRATERS) { const d = Math.hypot(x - c.x, z - c.z) / c.r; if (d < 1) bowl = Math.max(bowl, 1 - d); }
    const speck = noise(x * 2.3, z * 2.3);
    tone.copy(dust).lerp(light, Math.max(0, speck - .55) * 1.6).lerp(dark, Math.min(1, bowl * 1.6 + Math.max(0, .4 - speck) * 1.4));
    tone.toArray(colors, i * 3);
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const terrain = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  terrain.name = 'Moon terrain';
  parent.add(terrain);
  return terrain;
}

/** Thousands of pebbles as one instanced mesh, more of them near the child. */
function createPebbles(THREE, parent, random, count = 420) {
  const pebbles = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ flatShading: true }), count);
  pebbles.name = 'Pebbles';
  const matrix = new THREE.Matrix4(), turn = new THREE.Quaternion(), euler = new THREE.Euler(), place = new THREE.Vector3(), size = new THREE.Vector3();
  const color = new THREE.Color(), tones = [0x7a7f90, 0x8a8e9e, 0x666b7c, 0xa3a7b4];
  for (let i = 0; i < count; i++) {
    const a = random() * Math.PI * 2, d = 3.2 + random() ** 1.4 * 30, x = Math.sin(a) * d, z = -Math.cos(a) * d, s = .04 + random() ** 2 * .16;
    if (d < 5.5 && Math.abs(Math.atan2(x, -z)) < .55) { pebbles.setMatrixAt(i, matrix.makeScale(0, 0, 0)); continue; } // clear round the kid and the robot
    place.set(x, terrainHeight(x, z) + s * .3, z);
    turn.setFromEuler(euler.set(random() * 3, random() * 3, random() * 3));
    pebbles.setMatrixAt(i, matrix.compose(place, turn, size.set(s * (1 + random() * .6), s * .6, s * (1 + random() * .5))));
    pebbles.setColorAt(i, color.set(tones[i % tones.length]));
  }
  parent.add(pebbles);
  return pebbles;
}

export function createMoonSurface(THREE, scene, kit) {
  const { mesh, matte, facet } = kit;
  const lights = setupSceneLighting(THREE, scene, {
    sky: 0x070a1c,
    hemisphere: [0x9fb2ff, 0x3a3f55, 1.6],
    sun: { color: 0xfff3dc, intensity: 2.3, position: [8, 12, 6] },
  });
  const ground = addGroup(THREE, scene, 'Moon ground');
  const shade = matte(0x767b8c), pale = matte(0xa9adbb), rock = matte(0x6c7183);
  createTerrain(THREE, ground);

  const deck = addGroup(THREE, scene, 'Landing deck');
  const metal = matte(0x9aa3b5), dark = matte(0x5f6678);
  mesh(new THREE.CylinderGeometry(1, 1.05, 1, 20), metal, 0, DECK.top / 2, 0, DECK.radius, DECK.top, DECK.radius, deck);
  mesh(new THREE.CylinderGeometry(1, 1, 1, 20), matte(0xf09a3e), 0, DECK.top + .005, 0, DECK.radius * .55, .01, DECK.radius * .55, deck);
  mesh(new THREE.CylinderGeometry(1, 1, 1, 20), metal, 0, DECK.top + .01, 0, DECK.radius * .42, .012, DECK.radius * .42, deck);
  for (let i = 0; i < 24; i++) {
    const a = i / 24 * Math.PI * 2;
    mesh(kit.round, dark, Math.sin(a) * DECK.radius * .93, DECK.top + .01, Math.cos(a) * DECK.radius * .93, .035, .02, .035, deck);
  }

  // Rocks scattered round, more of them further out, sitting on the rolling ground.
  const random = createRandom(11);
  createPebbles(THREE, ground, random);
  for (let i = 0; i < 70; i++) {
    const angle = random() * 360, distance = 4 + random() ** .7 * 34, size = .1 + random() ** 2 * (distance > 15 ? 1.4 : distance > 8 ? .45 : .2);
    const spot = around(angle, distance);
    if (Math.hypot(spot.x - HILL.x, spot.z - HILL.z) < HILL.radius) continue;
    if (distance < 5.5 && (angle < 30 || angle > 330)) continue; // clear round the kid and the robot
    if (CRATERS.some(c => Math.hypot(spot.x - c.x, spot.z - c.z) < c.r * .9)) continue;
    const stone = mesh(facet, random() < .5 ? rock : shade, spot.x, terrainHeight(spot.x, spot.z) + size * .3, spot.z, size * (1 + random() * .6), size * (.6 + random() * .5), size * (1 + random() * .6), ground);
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
  // Footprints from the rocket to where the little astronaut stands, and the rover's tracks.
  const print = matte(0x6a6f80);
  const steps = [around(-4, 6.6), around(-16, 3.6)];
  for (let i = 0; i <= 8; i++) {
    const k = i / 8, x = steps[0].x + (steps[1].x - steps[0].x) * k, z = steps[0].z + (steps[1].z - steps[0].z) * k;
    const heading = Math.atan2(steps[1].x - steps[0].x, steps[1].z - steps[0].z), side = i % 2 ? .13 : -.13;
    const foot = mesh(kit.round, print, x + Math.cos(heading) * side, terrainHeight(x, z) + .005, z - Math.sin(heading) * side, .07, .012, .12, ground);
    foot.rotation.y = heading;
  }
  for (const side of [-.62, .62]) for (let i = 0; i < 26; i++) {
    const a = 196 + 4 - i * .9, d = 9 + i * .38 + side * .2, spot = around(a, d);
    mesh(kit.box, print, spot.x, terrainHeight(spot.x, spot.z) + .005, spot.z, .22, .012, .14, ground).rotation.y = spot.yaw;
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
