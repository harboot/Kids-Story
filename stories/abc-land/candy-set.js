import { addGroup } from '../../core/geometry.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { around, place } from './layout.js';
import { createRandom } from './moon-base.js';

// Scene 6, Candy Land on a sunny day: pink and mint frosting ground, a chocolate river
// flowing across in front of the child (marshmallows drift on it), candy cane trees,
// gumdrops, lollipops, cotton candy clouds, a wafer bridge, and gumdrop hills and ice
// cream cone mountains far off. The child stands on a round cookie. Static parts sit
// under a few groups so mergeRigidParts merges them.
export const RIVER = Object.freeze({ z: -7, half: 1.6, surface: -.3 });
export const CANDY_SPOTS = Object.freeze({
  dock: { x: -2.5, y: 0, z: RIVER.z },
  gummies: around(80, 6.5),
  cupcakes: around(100, 6.2),
  alien: around(145, 7),
  cake: around(160, 13),
  lollipops: around(182, 7),
  jello: around(250, 7),
  ginger: around(268, 6.2),
  cloud: around(255, 42, 20),
});
const smoothstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** The ground: flat frosting, a channel for the chocolate river, soft swells far out. */
export function candyGround(x, z) {
  const d = Math.abs(z - RIVER.z);
  const channel = -.65 * (1 - smoothstep(RIVER.half - .3, RIVER.half + .7, d));
  const r = Math.hypot(x, z);
  const swell = r < 18 ? 0 : smoothstep(18, 32, r) * (1.2 + .8 * Math.sin(x * .13) * Math.cos(z * .11 + 2));
  return channel + swell * smoothstep(RIVER.half + 1, RIVER.half + 6, d);
}
/** True when a spot is too close to the river or to one of the scene's own things. */
export function crowded(x, z, keep = []) {
  if (Math.abs(z - RIVER.z) < RIVER.half + 1.2) return true;
  return keep.some(spot => Math.hypot(spot.x - x, spot.z - z) < (spot.r ?? 2.4));
}

function createSky(THREE, scene) {
  const geometry = new THREE.SphereGeometry(100, 24, 12);
  const colors = [], c = new THREE.Color(), top = new THREE.Color(0x7ac8ff), horizon = new THREE.Color(0xffd8f0), below = new THREE.Color(0xffe8f4);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i) / 100;
    if (y < 0) c.copy(horizon).lerp(below, Math.min(1, -y * 5));
    else c.copy(horizon).lerp(top, Math.pow(y, .6));
    colors.push(c.r, c.g, c.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const sky = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  sky.name = 'Candy sky';
  sky.renderOrder = -1;
  scene.add(sky);
}

/** A puffy cotton candy cloud of a few balls. */
export function addCottonCloud(THREE, kit, parent, x, y, z, size, color) {
  const material = kit.matte(color);
  for (const [dx, dy, r] of [[0, 0, 1], [-1.1, -.25, .75], [1.1, -.2, .8], [.45, .45, .7], [-.5, .35, .6]])
    kit.mesh(kit.round, material, x + dx * size, y + dy * size, z, r * size, r * size * .85, r * size * .8, parent);
}

/** A peppermint stick of red and white bands from (0, 0) up `length`, in the parent's frame. */
export function addPeppermint(THREE, kit, parent, length, radius, bands = 8) {
  const red = kit.matte(0xe8343a), white = kit.matte(0xfaf6f0);
  const geometry = new THREE.CylinderGeometry(radius, radius, length / bands, 8);
  for (let k = 0; k < bands; k++) kit.mesh(geometry, k % 2 ? red : white, 0, (k + .5) * length / bands, 0, 1, 1, 1, parent);
}

/** A candy cane tree: a striped stalk with a curled top and a fluffy cotton candy crown. */
function addCandyTree(THREE, kit, parent, x, z, size, crown) {
  const tree = addGroup(THREE, parent, 'Candy tree', x, candyGround(x, z), z);
  tree.scale.setScalar(size);
  addPeppermint(THREE, kit, tree, 2.4, .12, 6);
  addCottonCloud(THREE, kit, tree, 0, 3, 0, .8, crown);
}

/** A swirl lollipop on a stick (the disc faces +z). */
export function addLollipop(THREE, kit, parent, x, y, z, size, colors) {
  const { mesh, matte } = kit;
  mesh(new THREE.CylinderGeometry(.05 * size, .05 * size, 2 * size, 5), matte(0xfaf6f0), x, y + size, z, 1, 1, 1, parent);
  const disc = addGroup(THREE, parent, 'Lollipop', x, y + 2.3 * size, z);
  mesh(new THREE.CylinderGeometry(.55 * size, .55 * size, .14 * size, 16), matte(colors[0]), 0, 0, 0, 1, 1, 1, disc).rotation.x = Math.PI / 2;
  for (let k = 0; k < 3; k++) mesh(new THREE.TorusGeometry((.14 + k * .14) * size, .045 * size, 3, 16), matte(colors[1]), 0, 0, .07 * size, 1, 1, 1, disc);
  return disc;
}

function createGround(THREE, scene) {
  const geometry = new THREE.PlaneGeometry(170, 170, 110, 110).rotateX(-Math.PI / 2);
  const position = geometry.attributes.position, colors = [], c = new THREE.Color();
  const tones = [0xffc8e0, 0xc8f4dc, 0xfff0c0, 0xe0d0ff];
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), z = position.getZ(i);
    position.setY(i, candyGround(x, z) - .01);
    const wet = Math.abs(z - RIVER.z) < RIVER.half + .5;
    // Big soft patches of frosting colours in a checker pattern.
    c.set(wet ? 0x8a4a2a : tones[(Math.floor(x / 4) + Math.floor(z / 4) * 3 + 400) % 4]);
    colors.push(c.r, c.g, c.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const ground = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  ground.name = 'Candy ground';
  scene.add(ground);
}

export function createCandySet(THREE, scene, kit) {
  const { mesh, matte, round, box } = kit;
  const lights = setupSceneLighting(THREE, scene, {
    sky: 0xbfe4ff, fog: [45, 115], fogColor: 0xffe0f0,
    hemisphere: [0xffffff, 0xd08ab0, 2.2],
    sun: { color: 0xfff4e0, intensity: 1.8, position: [6, 12, 8] },
  });
  const random = createRandom(97);
  createSky(THREE, scene);
  createGround(THREE, scene);

  // The chocolate river: a glossy brown band across the whole scene, with marshmallows
  // drifting along it.
  const chocolate = new THREE.MeshLambertMaterial({ color: 0x6a3418, emissive: 0x2a1008, flatShading: true });
  const river = mesh(new THREE.PlaneGeometry(170, RIVER.half * 2 + .6, 60, 2).rotateX(-Math.PI / 2), chocolate, 0, RIVER.surface, RIVER.z, 1, 1, 1, scene);
  river.name = 'Chocolate river';
  const ripples = addGroup(THREE, scene, 'Chocolate ripples');
  const ripple = matte(0x8a4a24);
  for (let i = 0; i < 40; i++) mesh(box, ripple, -60 + random() * 120, RIVER.surface + .01, RIVER.z + (random() - .5) * 2.6, .9 + random(), .01, .08, ripples);
  const marshmallowSkin = [matte(0xfffaf4), matte(0xffd0e4)];
  const marshmallows = Array.from({ length: 12 }, (_, i) => {
    const piece = mesh(new THREE.CylinderGeometry(.16, .16, .26, 8), marshmallowSkin[i % 2], 0, RIVER.surface + .06, RIVER.z + (random() - .5) * 2.4, 1, 1, 1, scene);
    piece.name = `Marshmallow ${i + 1}`;
    piece.userData.offset = random() * 120;
    return piece;
  });

  // The round cookie under the camera, with chocolate chips.
  const cookie = addGroup(THREE, scene, 'Cookie platform');
  mesh(new THREE.CylinderGeometry(1.35, 1.4, .28, 18), matte(0xd8a060), 0, .14, 0, 1, 1, 1, cookie);
  for (let k = 0; k < 9; k++) {
    const a = k * 2.4, r = .3 + (k % 3) * .35;
    mesh(round, matte(0x4a2a18), Math.cos(a) * r, .29, Math.sin(a) * r, .09, .05, .09, cookie);
  }

  // A pink wafer bridge over the river, and the biscuit dock.
  const bridge = addGroup(THREE, scene, 'Wafer bridge', 11, 0, RIVER.z);
  for (let k = 0; k < 9; k++) {
    const a = (k / 8 - .5) * Math.PI * .7, x = Math.sin(a) * 3.4;
    mesh(box, matte(k % 2 ? 0xffb0d0 : 0xf8e0a8), 0, Math.cos(a) * 1.3 - .7, x * .95, 1.6, .2, .78, bridge).rotation.x = a * .8;
  }
  for (const side of [-.8, .8]) for (const z of [-2.6, 2.6]) addPeppermint(THREE, kit, addGroup(THREE, bridge, 'Bridge post', side, -.3, z), 1.3, .09, 4);
  const dock = addGroup(THREE, scene, 'Biscuit dock', CANDY_SPOTS.dock.x, 0, RIVER.z + RIVER.half + .3);
  mesh(box, matte(0xe0b070), 0, -.05, 0, 1.6, .16, 1.2, dock);
  for (const x of [-.7, .7]) addPeppermint(THREE, kit, addGroup(THREE, dock, 'Dock post', x, -.6, -.55), 1.3, .07, 4);

  // Gumdrops, candy cane trees, lollipops and sweets all round, away from the river
  // and the scene's own things.
  // Nothing stands between the child and a letter either.
  const sightLines = [[35, 13], [120, 10], [205, 9], [290, 9.5]].flatMap(([angle, d]) => [.45, .65, .85, 1].map(k => ({ ...around(angle, d * k), r: 2.2 })));
  const keep = [...Object.values(CANDY_SPOTS), { x: 0, z: 0, r: 4.2 }, ...sightLines, { ...CANDY_SPOTS.cake, r: 4.5 }];
  const sweets = addGroup(THREE, scene, 'Candy garden');
  const gumdrops = [0xff5a8a, 0xffd23a, 0x6ae06a, 0x5ab8ff, 0xb07af0].map(color => new THREE.MeshLambertMaterial({ color, emissive: new THREE.Color(color).multiplyScalar(.18), flatShading: true }));
  const crowns = [0xffb8dc, 0xb8e8ff, 0xfff0b8, 0xd8c0ff];
  for (let i = 0; i < 70; i++) {
    const angle = random() * 360, d = 5.5 + random() * 16;
    const spot = around(angle, d), kind = random();
    if (crowded(spot.x, spot.z, keep)) continue;
    const y = candyGround(spot.x, spot.z);
    if (kind < .4) mesh(new THREE.SphereGeometry(.4, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), gumdrops[Math.floor(random() * 5)], spot.x, y, spot.z, 1, 1.2 + random() * .4, 1, sweets);
    else if (kind < .65) addCandyTree(THREE, kit, sweets, spot.x, spot.z, .9 + random() * .7, crowns[Math.floor(random() * 4)]);
    else if (kind < .85) {
      const pop = addLollipop(THREE, kit, sweets, spot.x, y, spot.z, .5 + random() * .4, [[0xff6aa8, 0xfff0f8], [0x6ad8ff, 0xffffff], [0xffd23a, 0xff6a3a]][Math.floor(random() * 3)]);
      pop.rotation.y = spot.yaw;
    } else {
      // A wrapped sweet lying on the ground.
      const wrap = matte([0xff6a8a, 0x6ac8ff, 0xffc83a][Math.floor(random() * 3)]);
      mesh(round, wrap, spot.x, y + .2, spot.z, .3, .2, .2, sweets);
      for (const side of [-1, 1]) mesh(new THREE.ConeGeometry(.15, .25, 5), wrap, spot.x + side * .38, y + .2, spot.z, 1, 1, 1, sweets).rotation.z = side * Math.PI / 2;
    }
  }

  // Far away: gumdrop hills, ice cream cone mountains and cotton candy clouds.
  const far = addGroup(THREE, scene, 'Far candy hills');
  for (let i = 0; i < 18; i++) {
    const spot = around(i / 18 * 360 + random() * 8, 48 + random() * 22), r = 5 + random() * 6;
    if (i % 3 === 0) {
      const h = 10 + random() * 8;
      mesh(new THREE.ConeGeometry(r * .7, h, 8), matte(0xe8b870), spot.x, h / 2 - 1, spot.z, 1, 1, 1, far).rotation.x = Math.PI;
      mesh(round, matte([0xffb8d8, 0xfff4e0, 0xa8e8c0][i % 3 === 0 ? (i / 3) % 3 : 0]), spot.x, h + r * .3, spot.z, r * .85, r * .75, r * .85, far);
    } else {
      mesh(new THREE.SphereGeometry(r, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), gumdrops[i % 5], spot.x, -.5, spot.z, 1, 1.1 + random() * .5, 1, far);
    }
  }
  const clouds = addGroup(THREE, scene, 'Cotton candy clouds');
  for (let i = 0; i < 7; i++) {
    const spot = around(i / 7 * 360 + 40, 50 + random() * 15, 18 + random() * 10);
    addCottonCloud(THREE, kit, clouds, spot.x, spot.y, spot.z, 3 + random() * 2, crowns[i % 4]);
  }
  const sun = mesh(new THREE.IcosahedronGeometry(6, 1), new THREE.MeshBasicMaterial({ color: 0xfff4b0, fog: false }), ...Object.values(around(60, 85, 55)).slice(0, 3), 1, 1, 1, scene);
  sun.name = 'Candy sun';

  return { lights, river, chocolate, marshmallows, cookie, dock, keep,
    update(time) {
      for (const piece of marshmallows) {
        piece.position.x = ((piece.userData.offset + time * .8) % 120) - 60;
        piece.position.y = RIVER.surface + .06 + .03 * Math.sin(time * 2 + piece.userData.offset);
        piece.rotation.y = time * .3 + piece.userData.offset;
      }
    },
  };
}
