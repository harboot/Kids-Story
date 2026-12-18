import { addGroup } from '../../core/geometry.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { around, place } from './layout.js';
import { createRandom } from './moon-base.js';

// Scene 2, the magic forest at dusk: a round mossy clearing ringed by giant trees, a
// small pond, glowing mushrooms and flowers, ferns, mossy rocks, a path leading in at
// 0° and fireflies drifting everywhere. The camera stands on a big flat tree stump in
// the middle. Static parts sit straight under a few groups so mergeRigidParts turns
// each group into a handful of meshes.
export const CLEARING = 13; // the flat, open part round the camera
export const STUMP = Object.freeze({ radius: 1.25, top: .35 });
export const POND = Object.freeze({ ...around(310, 11.2), radius: 2.7, level: .05 });
export const FOREST_SPOTS = Object.freeze({
  path: 0,
  fence: around(44, 9.6),
  basket: around(19, 8.2),
  snag: around(140, 9),
  squirrelTree: around(272, 8),
  bush: around(205, 6),
  stump: around(120, 7.5),
  mushrooms: around(68, 6),
  flowers: around(342, 5.4),
  fireflies: { ...around(55, 5.6), y: 2.1 },
});

const smoothstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** The forest floor: flat in the clearing, rising into soft mounds under the trees. */
export function forestGround(x, z) {
  const r = Math.hypot(x, z);
  if (r < CLEARING) return 0;
  const rise = smoothstep(CLEARING, CLEARING + 10, r);
  const bumps = .35 * Math.sin(x * .31 + z * .17) * Math.cos(z * .27 - x * .11) + .2 * Math.sin(x * .7 + 1.3) * Math.sin(z * .63);
  return rise * (1.1 + bumps + smoothstep(30, 60, r) * 1.5);
}

function createSky(THREE, scene) {
  const geometry = new THREE.SphereGeometry(100, 28, 14);
  const colors = [], c = new THREE.Color();
  const stops = [[-1, 0x1e2134], [-.05, 0x3a3150], [0, 0xffa765], [.12, 0xf27a7a], [.3, 0xa85a9a], [.6, 0x4a3478], [1, 0x1f1d4a]];
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i) / 100;
    let k = stops.findIndex(([at]) => at >= y);
    if (k <= 0) k = 1;
    const [a, ca] = stops[k - 1], [b, cb] = stops[k];
    c.set(ca).lerp(new THREE.Color(cb), Math.max(0, Math.min(1, (y - a) / (b - a))));
    // Warmer towards the sunset (around 330°), cooler behind.
    const toward = Math.max(0, (-position.getZ(i) * .87 - position.getX(i) * .5) / 100);
    c.lerp(new THREE.Color(0xffb36a), toward * .35 * Math.max(0, 1 - Math.abs(y) * 2.5));
    colors.push(c.r, c.g, c.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const sky = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  sky.name = 'Dusk sky';
  sky.renderOrder = -1;
  scene.add(sky);
  // The first stars, high up, and a thin crescent moon.
  const random = createRandom(21), count = 140;
  const stars = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xfff6dc, fog: false }), count);
  stars.name = 'First stars';
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  for (let i = 0; i < count; i++) {
    const a = random() * Math.PI * 2, up = .45 + random() * .5;
    p.set(Math.cos(a) * Math.cos(up), Math.sin(up), Math.sin(a) * Math.cos(up)).multiplyScalar(94);
    s.setScalar(.12 + random() * .22);
    stars.setMatrixAt(i, m.compose(p, q, s));
  }
  scene.add(stars);
  const moon = new THREE.Shape();
  moon.absarc(0, 0, 3.2, Math.PI * .3, Math.PI * 1.7, false);
  moon.absarc(1.3, 0, 2.7, Math.PI * 1.62, Math.PI * .38, true);
  const crescent = new THREE.Mesh(new THREE.ShapeGeometry(moon, 16), new THREE.MeshBasicMaterial({ color: 0xfff3c4, fog: false }));
  crescent.name = 'Crescent moon';
  const spot = around(200, 82, 48);
  crescent.position.set(spot.x, spot.y, spot.z);
  crescent.lookAt(0, 1.6, 0);
  scene.add(crescent);
}

function createFloor(THREE, scene) {
  const geometry = new THREE.PlaneGeometry(150, 150, 110, 110).rotateX(-Math.PI / 2);
  const position = geometry.attributes.position, colors = [], c = new THREE.Color();
  const moss = [0x4f7f45, 0x5d8f4d, 0x46733f, 0x6a9450];
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), z = position.getZ(i);
    position.setY(i, forestGround(x, z) - .01);
    const shade = (Math.sin(x * 1.7) * Math.cos(z * 1.3) + Math.sin(x * .5 + z * .8)) * .25 + .5;
    c.set(moss[Math.floor(Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 4)]).multiplyScalar(.85 + .25 * shade);
    if (Math.hypot(x, z) > 20) c.lerp(new THREE.Color(0x35503a), .4);
    colors.push(c.r, c.g, c.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const floor = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  floor.name = 'Forest floor';
  scene.add(floor);
}

/**
 * A giant forest tree (a kind no other story uses): a thick trunk flaring into big
 * roots with a mossy collar, and a crown of large faceted lumps in deep teal, some
 * with a purple tint. Parts go straight into `parent`, positioned in its space.
 */
export function addGiantTree(THREE, kit, parent, x, z, size, random, { crown = true } = {}) {
  const { mesh, matte, facet } = kit;
  const bark = matte(random() < .5 ? 0x6b4a3a : 0x5c4234), root = matte(0x5a3f31), moss = matte(0x5f8f48);
  const y = forestGround(x, z), height = (7 + random() * 3) * size;
  mesh(new THREE.CylinderGeometry(.55 * size, .95 * size, height, 8), bark, x, y + height / 2 - .2, z, 1, 1, 1, parent);
  mesh(new THREE.CylinderGeometry(1, 1, 1, 8), moss, x, y + .25 * size, z, 1.0 * size, .5 * size, 1.0 * size, parent);
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2 + random();
    const flare = mesh(facet, root, x + Math.cos(a) * .95 * size, y + .2 * size, z + Math.sin(a) * .95 * size, .75 * size, .45 * size, .35 * size, parent);
    flare.rotation.y = -a;
  }
  if (!crown) return height;
  const leaves = [0x2f6b5a, 0x3a7d63, 0x2b5e57, 0x46708a, 0x4b5f8a];
  const top = y + height;
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2 + random(), out = i === 0 ? 0 : (1.6 + random()) * size;
    const r = (i === 0 ? 3.2 : 2.3 + random()) * size;
    const lump = mesh(facet, matte(leaves[Math.floor(random() * leaves.length)]), x + Math.cos(a) * out, top + (i === 0 ? .8 : -.6 + random()) * size, z + Math.sin(a) * out, r, r * .75, r, parent);
    lump.rotation.set(random(), random() * 6, random());
  }
  return height;
}

function addFern(THREE, kit, parent, x, z, size, random) {
  const leaf = kit.matte(random() < .5 ? 0x4c8a46 : 0x5c9c4c), y = forestGround(x, z);
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2 + random() * .4;
    const blade = kit.mesh(kit.box, leaf, x + Math.cos(a) * .35 * size, y + .25 * size, z + Math.sin(a) * .35 * size, .7 * size, .04, .2 * size, parent);
    blade.rotation.set(0, -a, .55);
  }
}

/** A small glowing mushroom with a dome cap (blue or pink). */
export function addGlowMushroom(THREE, kit, parent, x, z, size, cap, y = forestGround(x, z)) {
  kit.mesh(new THREE.CylinderGeometry(.06, .09, .35, 6), kit.matte(0xf2e6cf), x, y + .17 * size, z, size, size, size, parent);
  kit.mesh(new THREE.SphereGeometry(.22, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), cap, x, y + .33 * size, z, size, size * .8, size, parent);
}

function createFireflies(THREE, scene, random, count = 150) {
  const flies = new THREE.InstancedMesh(new THREE.OctahedronGeometry(.05, 0), new THREE.MeshBasicMaterial({ color: 0xf1ff8a, fog: false }), count);
  flies.name = 'Fireflies';
  const seeds = Array.from({ length: count }, () => {
    const spot = around(random() * 360, 3 + random() ** .7 * 22);
    return { x: spot.x, z: spot.z, y: .5 + random() * 4.5, a: random() * 6.3, r: .3 + random() * .9, rate: .2 + random() * .35 };
  });
  scene.add(flies);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3();
  const update = time => {
    seeds.forEach((f, i) => {
      const a = f.a + time * f.rate;
      p.set(f.x + Math.cos(a) * f.r, forestGround(f.x, f.z) + f.y + .3 * Math.sin(a * 1.7), f.z + Math.sin(a * 1.3) * f.r);
      s.setScalar(.6 + .5 * Math.max(0, Math.sin(a * 3 + i)));
      flies.setMatrixAt(i, m.compose(p, q, s));
    });
    flies.instanceMatrix.needsUpdate = true;
  };
  update(0);
  return { flies, update };
}

export function createForestSet(THREE, scene, kit) {
  const { mesh, matte, box, round, facet } = kit;
  const lights = setupSceneLighting(THREE, scene, {
    sky: 0x2c2458, fog: [24, 95], fogColor: 0x5b4a78,
    hemisphere: [0xd2c2ff, 0x3a4a30, 1.8],
    sun: { color: 0xffb27a, intensity: 1.6, position: [-10, 7, -12] },
  });
  createSky(THREE, scene);
  createFloor(THREE, scene);
  const random = createRandom(31);

  // The flat stump the child stands on, with its rings and roots.
  const stump = addGroup(THREE, scene, 'Camera stump');
  mesh(new THREE.CylinderGeometry(STUMP.radius, STUMP.radius * 1.12, STUMP.top + .1, 14), matte(0x7a5238), 0, STUMP.top / 2 - .05, 0, 1, 1, 1, stump);
  [[.95, 0xd7b483], [.7, 0xc9a273], [.45, 0xd7b483], [.2, 0xb98f60]].forEach(([r, color], i) =>
    mesh(new THREE.CylinderGeometry(r * STUMP.radius, r * STUMP.radius, .01, 14), matte(color), 0, STUMP.top + .002 + i * .002, 0, 1, 1, 1, stump));
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2 + .3;
    mesh(facet, matte(0x6b4630), Math.cos(a) * 1.35, .12, Math.sin(a) * 1.35, .55, .22, .3, stump).rotation.y = -a;
  }

  // The forest wall: giant trees all round, a gap where the path leads in.
  const wall = addGroup(THREE, scene, 'Forest wall');
  for (let i = 0; i < 26; i++) {
    const angle = i / 26 * 360 + random() * 6;
    if (angle < 9 || angle > 351) continue;
    const spot = around(angle, 19 + random() * 6);
    addGiantTree(THREE, kit, wall, spot.x, spot.z, .9 + random() * .35, random);
  }
  const far = addGroup(THREE, scene, 'Far forest');
  for (let i = 0; i < 30; i++) {
    const spot = around(i / 30 * 360 + random() * 8, 31 + random() * 16);
    addGiantTree(THREE, kit, far, spot.x, spot.z, 1.3 + random() * .5, random);
  }

  // The path from the forest to the clearing.
  const path = addGroup(THREE, scene, 'Forest path');
  const dirt = matte(0x7d6650), dirtDark = matte(0x725b46);
  for (let d = 2.4; d < 30; d += .9) {
    const wiggle = Math.sin(d * .3) * .6, spot = around(wiggle * 4 / Math.max(3, d) * 10, d);
    mesh(round, d % 1.8 < .9 ? dirt : dirtDark, spot.x, forestGround(spot.x, spot.z) + .005, spot.z, .7, .02, .55, path).rotation.y = spot.yaw + random() * .3;
  }

  // Ferns, mossy rocks, glowing mushrooms and flower bushes round the clearing's edge.
  const plants = addGroup(THREE, scene, 'Forest plants');
  const glowBlue = new THREE.MeshLambertMaterial({ color: 0x6fdcff, emissive: 0x2a86b0, flatShading: true });
  const glowPink = new THREE.MeshLambertMaterial({ color: 0xff8ad8, emissive: 0xa03a80, flatShading: true });
  const keepClear = (angle, d) => (d < 5.5 && (angle < 25 || angle > 335)) || Math.abs(((angle + 180) % 360) - 180) < 6;
  for (let i = 0; i < 70; i++) {
    const angle = random() * 360, d = 6 + random() * 13;
    if (keepClear(angle, d)) continue;
    const spot = around(angle, d);
    if (Math.hypot(spot.x - POND.x, spot.z - POND.z) < POND.radius + .6) continue;
    const kind = random();
    if (kind < .45) addFern(THREE, kit, plants, spot.x, spot.z, .8 + random() * .9, random);
    else if (kind < .7) {
      const s = .3 + random() * .6;
      mesh(facet, matte(random() < .5 ? 0x6f7a72 : 0x5f6a63), spot.x, forestGround(spot.x, spot.z) + s * .3, spot.z, s * 1.3, s * .8, s, plants).rotation.y = random() * 6;
      mesh(facet, matte(0x5f8f48), spot.x, forestGround(spot.x, spot.z) + s * .75, spot.z, s * .9, s * .3, s * .7, plants);
    } else addGlowMushroom(THREE, kit, plants, spot.x, spot.z, .8 + random() * 1.2, random() < .5 ? glowBlue : glowPink);
  }
  for (let i = 0; i < 14; i++) {
    const spot = around(random() * 360, 13 + random() * 5);
    const bush = mesh(facet, matte(random() < .5 ? 0x3f7a4a : 0x467f52), spot.x, forestGround(spot.x, spot.z) + .5, spot.z, 1.3, .8, 1.1, plants);
    bush.rotation.y = random() * 6;
    for (let k = 0; k < 4; k++) mesh(round, random() < .5 ? glowPink : matte(0xfff0a8), spot.x + (random() - .5) * 1.8, forestGround(spot.x, spot.z) + .8 + random() * .4, spot.z + (random() - .5) * 1.4, .1, .1, .1, plants);
  }

  // The low fence and a basket of mushrooms by the signpost.
  const props = addGroup(THREE, scene, 'Forest props');
  const wood = matte(0x9a6a42), woodDark = matte(0x6e4a2e);
  const fence = place(addGroup(THREE, props, 'Low fence'), FOREST_SPOTS.fence);
  for (let k = 0; k < 4; k++) mesh(box, wood, -1.5 + k, .45, 0, .14, .9, .14, fence);
  for (const y of [.35, .7]) mesh(box, woodDark, 0, y, .08, 3.2, .1, .05, fence);
  const basket = place(addGroup(THREE, props, 'Mushroom basket'), FOREST_SPOTS.basket);
  mesh(new THREE.CylinderGeometry(.35, .27, .3, 10), matte(0xb88a52), 0, .15, 0, 1, 1, 1, basket);
  mesh(new THREE.TorusGeometry(.3, .03, 4, 12, Math.PI), matte(0x8a6238), 0, .3, 0, 1, 1, 1, basket);
  for (let k = 0; k < 4; k++) mesh(round, matte(0xe0503c), -.15 + k * .1, .33, (k % 2) * .1 - .05, .09, .06, .09, basket);

  // The dead snag the owl sits on, the squirrel's tree and the alien's hollow stump.
  const snag = place(addGroup(THREE, props, 'Owl snag'), FOREST_SPOTS.snag);
  mesh(new THREE.CylinderGeometry(.42, .6, 3, 8), matte(0x6a5444), 0, 1.5, 0, 1, 1, 1, snag);
  mesh(new THREE.ConeGeometry(.42, .35, 8), matte(0x8a7058), 0, 3.12, 0, 1, 1, 1, snag);
  mesh(box, matte(0x6a5444), .7, 2.2, 0, 1, .16, .16, snag).rotation.z = .5;
  mesh(new THREE.CylinderGeometry(1, 1, 1, 8), matte(0x5f8f48), 0, .2, 0, .7, .4, .7, snag);
  const tree = place(addGroup(THREE, props, 'Squirrel tree'), FOREST_SPOTS.squirrelTree);
  mesh(new THREE.CylinderGeometry(.42, .55, 7.5, 9), matte(0x6b4a3a), 0, 3.75, 0, 1, 1, 1, tree);
  for (const [x, y, z, r, color] of [[0, 8.2, 0, 2.4, 0x3a7d63], [1.4, 7.2, .4, 1.7, 0x2f6b5a], [-1.3, 7.5, -.3, 1.8, 0x46708a]])
    mesh(facet, matte(color), x, y, z, r, r * .8, r, tree);
  mesh(new THREE.CylinderGeometry(1, 1, 1, 9), matte(0x5f8f48), 0, .2, 0, .7, .4, .7, tree);
  const hollow = place(addGroup(THREE, props, 'Hollow stump'), FOREST_SPOTS.stump);
  const shell = new THREE.MeshLambertMaterial({ color: 0x74503a, flatShading: true, side: THREE.DoubleSide });
  mesh(new THREE.CylinderGeometry(.62, .72, .78, 10, 1, true), shell, 0, .39, 0, 1, 1, 1, hollow);
  mesh(new THREE.TorusGeometry(.62, .07, 4, 12), matte(0xb98f60), 0, .78, 0, 1, 1, 1, hollow).rotation.x = Math.PI / 2;
  mesh(new THREE.CylinderGeometry(.6, .6, .01, 10), matte(0x2a1e18), 0, .02, 0, 1, 1, 1, hollow);
  mesh(facet, matte(0x5f8f48), .45, .78, .2, .25, .1, .2, hollow);

  // The pond: a still, softly lit surface with a stony shore, lily pads and reeds.
  const pond = place(addGroup(THREE, scene, 'Pond'), POND);
  const water = new THREE.MeshLambertMaterial({ color: 0x4a6aaa, emissive: 0x1a2a58, flatShading: true });
  const surface = mesh(new THREE.CylinderGeometry(POND.radius, POND.radius, .04, 24), water, 0, POND.level, 0, 1, 1, 1, pond);
  surface.name = 'Pond water';
  for (let i = 0; i < 22; i++) {
    const a = i / 22 * Math.PI * 2, s = .2 + random() * .25;
    mesh(facet, matte(i % 2 ? 0x7a8278 : 0x6a7268), Math.cos(a) * (POND.radius + .1), .08, Math.sin(a) * (POND.radius + .1), s * 1.3, s * .7, s, pond).rotation.y = random() * 6;
  }
  const pad = matte(0x4f9a4a);
  for (const [x, z, r] of [[-1.2, -1, .45], [.9, -1.6, .35], [1.6, .2, .4]])
    mesh(new THREE.CylinderGeometry(r, r, .02, 10, 1, false, .3, Math.PI * 1.8), pad, x, POND.level + .03, z, 1, 1, 1, pond);
  for (let i = 0; i < 12; i++) {
    const a = 3.6 + i * .17, d = POND.radius + .2 + random() * .4, h = .8 + random() * .7;
    mesh(new THREE.CylinderGeometry(.025, .03, h, 4), matte(0x6c9a4a), Math.cos(a) * d, h / 2, Math.sin(a) * d, 1, 1, 1, pond);
    if (i % 3 === 0) mesh(new THREE.CylinderGeometry(.06, .06, .24, 6), matte(0x7a4f30), Math.cos(a) * d, h - .05, Math.sin(a) * d, 1, 1, 1, pond);
  }

  const fireflies = createFireflies(THREE, scene, random);
  return { lights, stump, pond, surface, water, snag, tree, hollow, fireflies, glowBlue, glowPink };
}
