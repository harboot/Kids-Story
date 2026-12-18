import { addGroup } from '../../core/geometry.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { around, place } from './layout.js';
import { createRandom } from './moon-base.js';

// Scene 4, a snowy mountain village in the afternoon: a snowy square with a little
// sledging hill ahead (0°), a log cabin with lit windows and a smoking chimney, snowy
// pines (this story's own kind), a frozen pond, a fence, stacks of ice blocks, snowy
// mountains far off, and snow falling softly all round. The camera stands on a round
// snowy wooden deck in the middle. Static parts sit under a few groups to be merged.
export const SQUARE = 14; // the flat snowy square round the camera
export const SNOW_SPOTS = Object.freeze({
  hill: around(0, 21),
  sled: around(-9, 10),
  cabin: around(56, 15),
  reindeer: around(82, 9),
  hare: around(66, 6),
  snowman: around(126, 6.5),
  mound: around(146, 7.5),
  fox: around(166, 10.5),
  fence: around(200, 9.6),
  birds: around(216, 9.6),
  pond: { ...around(246, 9.5), radius: 2.9 },
  chicks: around(266, 6.2),
  snowballs: around(312, 7),
  pine: around(322, 11),
  penguins: around(334, 6.4),
});
const smoothstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** The snowy ground: a flat square, the sledging hill ahead, gentle drifts further out. */
export function snowGround(x, z) {
  const r = Math.hypot(x, z);
  const hill = SNOW_SPOTS.hill, h = Math.hypot(x - hill.x, z - hill.z);
  const mound = h < 8 ? 3 * (1 - smoothstep(0, 8, h)) : 0;
  if (r < SQUARE) return mound;
  const rise = smoothstep(SQUARE, SQUARE + 12, r);
  return Math.max(mound, rise * (1 + .6 * Math.sin(x * .13 + 2) * Math.cos(z * .11) + .3 * Math.sin(x * .3 - z * .2)));
}

function createSky(THREE, scene) {
  const geometry = new THREE.SphereGeometry(100, 24, 12);
  const colors = [], c = new THREE.Color(), top = new THREE.Color(0x7aa6d8), horizon = new THREE.Color(0xeef2f8), below = new THREE.Color(0xdde6f0);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i) / 100;
    if (y < 0) c.copy(horizon).lerp(below, Math.min(1, -y * 5));
    else c.copy(horizon).lerp(top, Math.pow(y, .7));
    colors.push(c.r, c.g, c.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const sky = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  sky.name = 'Snow sky';
  sky.renderOrder = -1;
  scene.add(sky);
}

function createGround(THREE, scene) {
  const geometry = new THREE.PlaneGeometry(170, 170, 110, 110).rotateX(-Math.PI / 2);
  const position = geometry.attributes.position, colors = [], c = new THREE.Color();
  const snow = [0xf6f9fd, 0xeef4fb, 0xe6eef8, 0xf2f6fc];
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), z = position.getZ(i);
    position.setY(i, snowGround(x, z) - .01);
    c.set(snow[Math.floor(Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 4)]);
    colors.push(c.r, c.g, c.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const ground = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  ground.name = 'Snow ground';
  scene.add(ground);
}

/** A snowy pine (this story's own kind): a short trunk and three stacked green tiers capped with snow. */
export function addSnowPine(THREE, kit, parent, x, z, size, random, y = snowGround(x, z)) {
  const { mesh, matte } = kit;
  const green = matte(random() < .5 ? 0x2e6a4e : 0x37755a), snow = matte(0xf4f8fc);
  mesh(new THREE.CylinderGeometry(.18 * size, .25 * size, 1 * size, 6), matte(0x6a4a34), x, y + .5 * size, z, 1, 1, 1, parent);
  for (let k = 0; k < 3; k++) {
    const r = (1.5 - k * .38) * size, h = (1.6 - k * .2) * size, base = y + (.8 + k * 1.05) * size;
    mesh(new THREE.ConeGeometry(r, h, 7), green, x, base + h / 2, z, 1, 1, 1, parent);
    mesh(new THREE.ConeGeometry(r * .62, h * .45, 7), snow, x, base + h * .78, z, 1, 1, 1, parent);
  }
}

function createSnowfall(THREE, scene, random, count = 260) {
  const flakes = new THREE.InstancedMesh(new THREE.OctahedronGeometry(.045, 0), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), count);
  flakes.name = 'Snowfall';
  const seeds = Array.from({ length: count }, () => {
    const spot = around(random() * 360, 2.5 + random() ** .6 * 20);
    return { x: spot.x, z: spot.z, y: random() * 12, rate: .45 + random() * .4, sway: random() * 6.3 };
  });
  scene.add(flakes);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(1, 1, 1);
  const update = time => {
    seeds.forEach((f, i) => {
      const y = 12 - ((12 - f.y + time * f.rate) % 12);
      p.set(f.x + .4 * Math.sin(time * .7 + f.sway), y, f.z + .4 * Math.cos(time * .6 + f.sway));
      flakes.setMatrixAt(i, m.compose(p, q, s));
    });
    flakes.instanceMatrix.needsUpdate = true;
  };
  update(0);
  return { flakes, update };
}

/** A plain penguin standing (decoration and the base of the tappable ones). */
export function addPenguin(THREE, kit, parent, x, z, scale = 1, { name = 'Penguin', y = 0 } = {}) {
  const { mesh, matte, round } = kit;
  const penguin = addGroup(THREE, parent, name, x, y, z);
  penguin.scale.setScalar(scale);
  const black = matte(0x22262e), white = matte(0xf8f8f4), orange = matte(0xf09a2a);
  const body = addGroup(THREE, penguin, `${name} body`, 0, 0, 0);
  mesh(round, black, 0, .42, 0, .3, .42, .27, body);
  mesh(round, white, 0, .38, .1, .23, .34, .2, body);
  mesh(round, black, 0, .9, 0, .2, .19, .19, body);
  mesh(round, white, 0, .88, .1, .13, .12, .1, body);
  for (const side of [-1, 1]) {
    mesh(round, matte(0x101018), side * .07, .93, .17, .03, .03, .02, body);
    mesh(round, orange, side * .1, .02, .1, .09, .03, .13, body);
  }
  mesh(new THREE.ConeGeometry(.05, .14, 4), orange, 0, .86, .24, 1, 1, 1, body).rotation.x = Math.PI / 2;
  const flippers = [-1, 1].map(side => {
    const flipper = addGroup(THREE, body, `${name} flipper ${side < 0 ? 'left' : 'right'}`, side * .28, .62, 0);
    mesh(round, black, side * .03, -.18, 0, .06, .22, .12, flipper);
    return flipper;
  });
  return { penguin, body, flippers };
}

export function createSnowSet(THREE, scene, kit) {
  const { mesh, matte, box, round, facet } = kit;
  const lights = setupSceneLighting(THREE, scene, {
    sky: 0xdfe8f2, fog: [32, 105], fogColor: 0xe4ecf5,
    hemisphere: [0xeef4ff, 0x9ab0c8, 2],
    sun: { color: 0xffe8d0, intensity: 1.5, position: [10, 8, -12] },
  });
  const random = createRandom(51);
  createSky(THREE, scene);
  createGround(THREE, scene);
  const snow = matte(0xf4f8fc), ice = matte(0xbfe6fa), wood = matte(0x8a5a3a), woodDark = matte(0x6a4430);

  // The snowy deck under the camera.
  const deck = addGroup(THREE, scene, 'Snowy deck');
  mesh(new THREE.CylinderGeometry(1.2, 1.25, .3, 14), wood, 0, .15, 0, 1, 1, 1, deck);
  mesh(new THREE.CylinderGeometry(1.15, 1.2, .08, 14), snow, 0, .32, 0, 1, 1, 1, deck);
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2;
    mesh(facet, snow, Math.cos(a) * 1.3, .1, Math.sin(a) * 1.3, .4, .18, .3, deck).rotation.y = -a;
  }

  // Snowy pines all round, mountains far off, and drifts.
  const forest = addGroup(THREE, scene, 'Snowy pines');
  for (let i = 0; i < 30; i++) {
    const angle = i / 30 * 360 + random() * 8;
    if (angle < 12 || angle > 348) continue; // the sledging hill
    const spot = around(angle, 17 + random() * 9);
    addSnowPine(THREE, kit, forest, spot.x, spot.z, 1.1 + random() * .6, random);
  }
  for (let i = 0; i < 26; i++) {
    const spot = around(random() * 360, 30 + random() * 16);
    addSnowPine(THREE, kit, forest, spot.x, spot.z, 1.6 + random() * .8, random);
  }
  for (const [angle, d, size] of [[-10, 19, .9], [8, 18, 1], [-4, 24, 1.2]]) {
    const spot = around(angle, d);
    addSnowPine(THREE, kit, forest, spot.x, spot.z, size, random);
  }
  const mountains = addGroup(THREE, scene, 'Snowy mountains');
  for (let i = 0; i < 16; i++) {
    const spot = around(i / 16 * 360 + random() * 12, 66 + random() * 18), size = 14 + random() * 10, height = 16 + random() * 16;
    mesh(new THREE.ConeGeometry(size, height, 6), matte(i % 2 ? 0x8aa0b8 : 0x7a92ac), spot.x, height / 2 - 2, spot.z, 1, 1, 1, mountains).rotation.y = random() * 6;
    mesh(new THREE.ConeGeometry(size * .42, height * .42, 6), matte(0xf6f9fd), spot.x, height * .79 - 2, spot.z, 1, 1, 1, mountains).rotation.y = random() * 6;
  }
  const drifts = addGroup(THREE, scene, 'Snow drifts');
  for (let i = 0; i < 26; i++) {
    const angle = random() * 360, d = 5 + random() * 9;
    if (d < 6 && (angle < 25 || angle > 335)) continue;
    const spot = around(angle, d), s = .3 + random() * .5;
    mesh(new THREE.SphereGeometry(1, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), snow, spot.x, 0, spot.z, s * 1.6, s * .5, s, drifts).rotation.y = random() * 6;
  }

  // The log cabin: log walls, a snowy roof, two lit windows, a door and a chimney.
  const cabin = place(addGroup(THREE, scene, 'Log cabin'), SNOW_SPOTS.cabin);
  for (let k = 0; k < 8; k++) {
    mesh(new THREE.CylinderGeometry(.16, .16, 5.2, 7), k % 2 ? wood : woodDark, 0, .16 + k * .32, 2.05, 1, 1, 1, cabin).rotation.z = Math.PI / 2;
    mesh(new THREE.CylinderGeometry(.16, .16, 4.2, 7), k % 2 ? woodDark : wood, -2.45, .16 + k * .32, 0, 1, 1, 1, cabin).rotation.x = Math.PI / 2;
    mesh(new THREE.CylinderGeometry(.16, .16, 4.2, 7), k % 2 ? woodDark : wood, 2.45, .16 + k * .32, 0, 1, 1, 1, cabin).rotation.x = Math.PI / 2;
  }
  mesh(box, woodDark, 0, 1.3, -1.9, 4.9, 2.6, .2, cabin);
  const gable = new THREE.Shape([[-2.6, 0], [2.6, 0], [0, 1.9]].map(([x, y]) => new THREE.Vector2(x, y)));
  mesh(new THREE.ExtrudeGeometry(gable, { depth: 4, bevelEnabled: false }).translate(0, 2.55, -2), wood, 0, 0, 0, 1, 1, 1, cabin);
  for (const side of [-1, 1]) {
    mesh(box, matte(0x7a3a32), side * 1.45, 3.55, 0, 3.4, .2, 4.8, cabin).rotation.z = side * -.63;
    mesh(box, snow, side * 1.42, 3.72, 0, 3.3, .2, 4.9, cabin).rotation.z = side * -.63;
  }
  const windowGlow = new THREE.MeshLambertMaterial({ color: 0xffd27a, emissive: 0x8a5a10, flatShading: true });
  for (const x of [-1.5, 1.5]) {
    mesh(box, windowGlow, x, 1.5, 2.2, .8, .8, .05, cabin);
    mesh(box, matte(0xf4f0e6), x, 1.5, 2.24, .9, .08, .03, cabin);
    mesh(box, matte(0xf4f0e6), x, 1.5, 2.24, .08, .9, .03, cabin);
    mesh(box, snow, x, 1.05, 2.3, 1, .1, .2, cabin);
  }
  mesh(box, matte(0x6a3a2a), 0, 1.05, 2.22, .9, 2, .06, cabin);
  mesh(round, matte(0xe8c040), .3, 1, 2.27, .05, .05, .03, cabin);
  mesh(box, matte(0x8a8a90), 1.4, 4.4, -.6, .6, 1.6, .6, cabin);
  mesh(box, snow, 1.4, 5.24, -.6, .7, .1, .7, cabin);
  const smoke = new THREE.MeshLambertMaterial({ color: 0xe8ecf2, transparent: true, opacity: .55, depthWrite: false });
  const puffs = [0, 1, 2, 3].map(i => {
    const puff = mesh(round, smoke, 1.4, 5.5, -.6, .3, .3, .3, cabin);
    puff.name = `Chimney smoke ${i + 1}`;
    return puff;
  });

  // The sledging hill's sled, the fence, the frozen pond and stacks of ice blocks.
  const fences = addGroup(THREE, scene, 'Snowy fences');
  for (let a = 186; a <= 222; a += 6) {
    const spot = around(a, 9.6);
    mesh(box, wood, spot.x, .5, spot.z, .14, 1, .14, fences);
    mesh(box, snow, spot.x, 1.03, spot.z, .18, .07, .18, fences);
    if (a + 6 > 222) break;
    const mid = around(a + 3, 9.6), next = around(a + 6, 9.6), length = Math.hypot(next.x - spot.x, next.z - spot.z);
    for (const y of [.4, .78]) mesh(box, woodDark, mid.x, y, mid.z, length, .09, .06, fences).rotation.y = mid.yaw;
    mesh(box, snow, mid.x, .85, mid.z, length, .05, .1, fences).rotation.y = mid.yaw;
  }
  const pond = place(addGroup(THREE, scene, 'Frozen pond'), SNOW_SPOTS.pond);
  const iceTop = new THREE.MeshLambertMaterial({ color: 0xb8e2f6, emissive: 0x2a5a7a, flatShading: true });
  mesh(new THREE.CylinderGeometry(SNOW_SPOTS.pond.radius, SNOW_SPOTS.pond.radius, .05, 22), iceTop, 0, .03, 0, 1, 1, 1, pond).name = 'Pond ice';
  for (let i = 0; i < 20; i++) {
    const a = i / 20 * Math.PI * 2, s = .2 + random() * .25;
    mesh(facet, snow, Math.cos(a) * (SNOW_SPOTS.pond.radius + .15), .08, Math.sin(a) * (SNOW_SPOTS.pond.radius + .15), s * 1.4, s * .6, s, pond).rotation.y = random() * 6;
  }
  for (const [x, z] of [[-2.1, .9], [1.7, 1.8], [2.4, -.8], [-1, 2.5]]) addPenguin(THREE, kit, pond, x, z, .55 + random() * .2, { name: 'Pond penguin' }).penguin.rotation.y = Math.atan2(-x, -z) + Math.PI;
  const blocks = addGroup(THREE, scene, 'Ice blocks');
  for (const [angle, d, n] of [[6, 9.5, 3], [44, 12, 2], [300, 13, 3]]) {
    const spot = around(angle, d);
    for (let k = 0; k < n; k++) mesh(box, ice, spot.x + (k - 1) * .62, .25 + (k === n - 1 && n === 3 ? .5 : 0), spot.z, .58, .48, .52, blocks).rotation.y = spot.yaw;
  }

  const snowfall = createSnowfall(THREE, scene, random);
  return { lights, cabin, windowGlow, puffs, smoke, pond, snowfall };
}
