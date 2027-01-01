import { createGroundMesh } from '../../core/terrain.js';
import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { createSplash } from '../../core/effects/splash.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { seededRandom } from '../../core/random.js';
import { surfaceHeight } from './night-sea.js';
import { batchStaticMeshes } from '../../core/static-batch.js';

// Scene 5's morning beach: sand rising inland (−X) from the sea (+X), a small
// white chapel with a bell, an orange tree, a big rock at the water's edge, the
// sea at sunrise and a soft morning sky.
export const BEACH = Object.freeze({ shore: 3.6, sand: 0xf0d9a4, wetSand: 0xc9b07c, grass: 0x8bbf6a, sea: 0x3f9fc4,
  horizon: 0xffd2a8, sky: 0x8fcff2, fog: 0xf5dcc0 });
const TAU = Math.PI * 2;
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };

/**
 * Ground height: dry sand above the water inland, sloping under the sea past the
 * shore. `shore` (where the sand meets the water) and `top` (the highest land) let
 * later scenes reuse the same coast.
 */
export function beachHeight(x, z, shore = BEACH.shore, top = 2) {
  const dunes = .08 * Math.sin(x * .9 + z * .4) + .05 * Math.sin(z * 1.3 - x * .5);
  const land = Math.min(top, (shore - x) * .2);
  return x < shore ? land + dunes * Math.min(1, (shore - x) / 2) : Math.max(-2.5, -(x - shore) * .3);
}

/**
 * The coast: sand, sea, sky, sun and clouds. Options let a later scene reuse it:
 * `palette` (colors, as BEACH), `shore` and `top` (see beachHeight), `sun` (its
 * position in the sky) and `rock` (the big shore rock, or null for none).
 */
export function createBeach({ THREE, scene, kit, reducedMotion = () => false },
  { palette = BEACH, shore = BEACH.shore, top = 2, sun: sunAt = [55, 9, -20], sunColor = 0xfff0b8, rock: rockAt = { x: 4.4, z: 2.2 }, seed = 5, pilot = false } = {}) {
  const { mesh, matte } = kit;
  const random = seededRandom(seed);
  const height = (x, z) => beachHeight(x, z, shore, top);
  const sand = new THREE.Color(palette.sand), wet = new THREE.Color(palette.wetSand), grass = new THREE.Color(palette.grass);
  const ground = createGroundMesh(THREE, {
    size: [90, 90], segments: [64, 64], height, name: 'Beach',
    tint(x, z, color) {
      color.copy(sand).lerp(wet, Math.max(0, Math.min(1, 1 - (shore - x) / 1.4)));
      return color.lerp(grass, Math.max(0, Math.min(1, (-x - 5) / 4)) * .8);
    },
  });
  if (pilot) {
    // Fine tonal grain across the same sand/grass mesh; keep existing height.
    ground.material.map = sandGrain(THREE);
    ground.material.flatShading = false;
  }
  scene.add(ground);

  // The sea: a gently rolling plane at the waterline (the land rises above it).
  const waterGeometry = new THREE.PlaneGeometry(90, 90, pilot ? 72 : 48, 48).rotateX(-Math.PI / 2);
  const waterOptions = { color: palette.sea, emissive: palette.seaGlow ?? 0x0b2a3a, flatShading: true };
  const water = new THREE.Mesh(waterGeometry, pilot
    ? new THREE.MeshPhongMaterial({ ...waterOptions, color: 0xffffff, vertexColors: true, shininess: 35, specular: 0x91c6cd })
    : new THREE.MeshLambertMaterial(waterOptions));
  water.name = 'Morning sea';
  water.frustumCulled = false;
  scene.add(water);
  const wp = waterGeometry.attributes.position;
  const waterColors = pilot ? new THREE.BufferAttribute(new Float32Array(wp.count * 3), 3).setUsage(THREE.DynamicDrawUsage) : null;
  const deepWater = new THREE.Color(palette.sea), shallow = new THREE.Color(0x74d8cb), foam = new THREE.Color(0xf0f7e9);
  if (waterColors) {
    for (let i = 0; i < wp.count; i++) waterColors.setXYZ(i, deepWater.r, deepWater.g, deepWater.b);
    waterGeometry.setAttribute('color', waterColors);
  }

  // Morning sky with the sun just above the sea.
  const domeGeometry = new THREE.SphereGeometry(80, 24, 12);
  const low = new THREE.Color(palette.horizon), high = new THREE.Color(palette.sky), c = new THREE.Color(), colors = [];
  const dp = domeGeometry.attributes.position;
  for (let i = 0; i < dp.count; i++) { c.copy(low).lerp(high, Math.max(0, Math.min(1, dp.getY(i) / 35))); colors.push(c.r, c.g, c.b); }
  domeGeometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(domeGeometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.name = 'Morning sky';
  dome.renderOrder = -1;
  scene.add(dome);
  const sun = new THREE.Mesh(pilot ? new THREE.SphereGeometry(3.5, 24, 16) : new THREE.IcosahedronGeometry(3.5, 1), new THREE.MeshBasicMaterial({ color: sunColor, fog: false }));
  sun.name = 'Rising sun';
  sun.position.set(...sunAt);
  scene.add(sun);
  const puffs = pilot ? new THREE.InstancedMesh(kit.round, new THREE.MeshLambertMaterial({ color: palette.cloud ?? 0xfff4ea }), 24) : null;
  const matrix = new THREE.Matrix4(), puff = new THREE.Object3D();
  if (puffs) { puffs.name = 'Instanced morning clouds'; scene.add(puffs); }
  for (let i = 0; i < 6; i++) { // a few soft morning clouds
    const cloud = addGroup(THREE, scene, 'Morning cloud', -30 + i * 14, 16 + random() * 6, -40 + random() * 15);
    for (let k = 0; k < 4; k++) {
      const x = (k - 1.5) * 2, y = random(), z = random();
      if (puffs) {
        puff.position.set(cloud.position.x + x, cloud.position.y + y, cloud.position.z + z);
        puff.scale.set(2.4, 1.1, 1.6); puff.updateMatrix();
        puffs.setMatrixAt(i * 4 + k, matrix.copy(puff.matrix));
      } else mesh(kit.facet, matte(palette.cloud ?? 0xfff4ea), x, y, z, 2.4, 1.1, 1.6, cloud);
    }
    if (puffs) scene.remove(cloud);
  }

  // The big rock at the water's edge (the Little Mermaid hides behind it).
  const stone = [0x7d8794, 0x6c7684, 0x8d96a2].map(matte);
  let rock = null;
  if (rockAt) {
    rock = addGroup(THREE, scene, 'Shore rock', rockAt.x, height(rockAt.x, rockAt.z) - .2, rockAt.z);
    mesh(kit.facet, stone[0], 0, 1, 0, 1.5, 1.6, 1.2, rock).rotation.y = .4;
    mesh(kit.facet, stone[1], .6, .55, .7, .9, .9, .8, rock);
    mesh(kit.facet, stone[2], -.5, .4, -.7, .8, .7, .7, rock);
  }
  for (const [x, z] of [[-6, 4], [-2, -7], [2.5, -4], [-7, -3], [1.5, 5.5]]) if (x < shore) mesh(kit.facet, stone[(x + 9) % 3 | 0], x, height(x, z) + .1, z, .4, .25, .35, scene);

  const splash = createSplash(THREE, scene, { count: 48 });
  const sparkles = createSparkles(THREE, scene, { count: 32 });
  let t = 0;
  return {
    splash, sparkles, rock, ground: height,
    height: (x, z) => Math.max(height(x, z), surfaceHeight(x, z, t, .6)),
    seaHeight: (x, z) => surfaceHeight(x, z, t, .6),
    update(dt) {
      t += reducedMotion() ? dt * .4 : dt;
      for (let i = 0; i < wp.count; i++) {
        const x = wp.getX(i), z = wp.getZ(i), h = surfaceHeight(x, z, t, .6) - .02;
        wp.setY(i, h);
        if (waterColors) {
          // The coastal color band lives on the water grid, not an overlapping plane.
          const near = Math.max(0, Math.min(1, 1 - (x - shore) / 8));
          const edge = shore + .9 + h * 2.5;
          const white = Math.max(0, 1 - Math.abs(x - edge) / 1.25) * .85;
          c.copy(deepWater).lerp(shallow, near).lerp(foam, white * white);
          waterColors.setXYZ(i, c.r, c.g, c.b);
        }
      }
      if (waterColors) waterColors.needsUpdate = true;
      wp.needsUpdate = true;
      splash.update(dt); sparkles.update(dt);
    },
    reset() { t = 0; splash.clear(); sparkles.clear(); },
  };
}

// Small deterministic sRGB grain tile, shared by the sand/grass surface.
function sandGrain(THREE) {
  const size = 128, bytes = new Uint8Array(size * size * 4), random = seededRandom(21);
  for (let i = 0; i < size * size; i++) {
    const v = 216 + Math.round(random() * 39);
    bytes.set([v, v, v, 255], i * 4);
  }
  const map = new THREE.DataTexture(bytes, size, size, THREE.RGBAFormat);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(24, 24);
  map.generateMipmaps = true;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.magFilter = THREE.LinearFilter;
  map.needsUpdate = true;
  return map;
}

/** The small white chapel; its bell swings and rings when the tower is tapped. */
export function createChapel({ THREE, scene, kit, sparkles, sound = () => {}, reducedMotion = () => false }, { x, z, yaw = 0 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Chapel', x, beachHeight(x, z) - .05, z, yaw);
  const white = matte(0xf7f3ea), roof = matte(0xc8644a), door = matte(0x8a5a3c), glass = matte(0x8fc8e8);
  mesh(kit.box, white, 0, 1, 0, 2.8, 2, 2.2, root);
  const roofShape = new THREE.CylinderGeometry(0, 1.75, 1.1, 4, 1).rotateY(Math.PI / 4);
  mesh(roofShape, roof, 0, 2.55, 0, 1.15, 1, .9, root);
  mesh(kit.box, door, 0, .55, 1.11, .6, 1.1, .05, root);
  for (const wx of [-.9, .9]) mesh(kit.box, glass, wx, 1.2, 1.11, .4, .55, .05, root);
  // Bell tower at one end.
  const tower = addGroup(THREE, root, 'Bell tower', -1.6, 0, 0);
  mesh(kit.box, white, 0, 1.6, 0, .9, 3.2, .9, tower);
  mesh(kit.box, white, -.35, 3.6, 0, .18, .8, .9, tower); mesh(kit.box, white, .35, 3.6, 0, .18, .8, .9, tower);
  mesh(new THREE.ConeGeometry(.7, .9, 4).rotateY(Math.PI / 4), roof, 0, 4.45, 0, 1, 1, 1, tower);
  const bell = addGroup(THREE, tower, 'Bell', 0, 3.95, 0);
  const bronze = matte(0xd9a441);
  mesh(new THREE.CylinderGeometry(.14, .3, .45, 8).translate(0, -.25, 0), bronze, 0, 0, 0, 1, 1, 1, bell);
  mesh(kit.round, bronze, 0, -.5, 0, .06, .06, .06, bell);
  const hit = createHitBox(THREE, tower, { radius: 1.8, y: 3.2, name: 'bell hit area' }); // large: the chapel stands far away
  let swingClock = 0, swing = 0;
  const reaction = createTapReaction({ duration: 2.6, variations: 1, apply(t) { swing = pulse(t) * (reducedMotion() ? .25 : .7); }, rest() { swing = 0; } });
  const at = new THREE.Vector3();
  return {
    id: 'bell', root, object: tower, hit,
    onTap() { reaction.trigger(); sound('bell'); sparkles?.emit(bell.getWorldPosition(at), { amount: 6, spread: .6, tint: 0xffe08a }); },
    update(dt) { reaction.update(dt); swingClock += dt * 4.2; bell.rotation.z = Math.sin(swingClock) * swing; },
    reset() { reaction.reset(); },
  };
}

/** The orange tree: an orange drops, bounces and rolls a little down the sand. */
export function createOrangeTree({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false }, { x, z }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Orange tree', x, beachHeight(x, z) - .05, z);
  const bark = matte(0x8a5e3b), leaf = [0x3f8f4e, 0x4fa35a, 0x357d44].map(matte), orange = matte(0xff9a2e);
  mesh(new THREE.CylinderGeometry(.13, .2, 1, 6).translate(0, .5, 0), bark, 0, 0, 0, 1, 1.8, 1, root);
  const crown = addGroup(THREE, root, 'Tree crown', 0, 2.3, 0);
  for (const [cx, cy, cz, s] of [[0, 0, 0, 1], [.7, -.2, .2, .7], [-.6, -.1, -.3, .75], [.1, .5, -.2, .65]]) mesh(kit.facet, leaf[(cx * 10 + 3) % 3 | 0], cx, cy, cz, s * 1.1, s * .9, s * 1.1, crown);
  const fruits = [];
  for (let k = 0; k < 7; k++) {
    const a = k / 7 * TAU;
    fruits.push(mesh(kit.round, orange, Math.sin(a) * .9, -.2 + (k % 3) * .3, Math.cos(a) * .9, .13, .13, .13, crown));
  }
  // The one that falls: a separate orange that starts where fruit 0 hangs.
  const falling = mesh(kit.round, orange, 0, 0, 0, .14, .14, .14, root);
  falling.visible = false;
  const start = fruits[0].position.clone().add(crown.position);
  const hit = createHitBox(THREE, root, { radius: 1.3, y: 2, name: 'orange tree hit area' });
  let drop = -1, shake = 0, rustle = 0;
  const reaction = createTapReaction({ duration: 2.6, variations: 1,
    apply(t) { drop = t; shake = pulse(Math.min(1, t * 2.5)); },
    rest() { drop = -1; shake = 0; } });
  return {
    id: 'orange-tree', root, object: root, hit,
    onTap() { reaction.trigger(); sound('orange'); },
    update(dt, time) {
      reaction.update(dt);
      rustle += dt * 3.2; // a phase clock: the crown sways, it never shakes
      crown.rotation.z = Math.sin(rustle) * .07 * shake + Math.sin(time * .7) * .015;
      fruits[0].visible = drop < 0 || drop > .95;
      falling.visible = drop >= 0 && drop <= .95;
      if (!falling.visible) return;
      // Fall (0–.25), a bounce (.25–.4), then roll toward the sea and fade back to the branch.
      const fall = Math.min(1, drop / .25), bounce = drop > .25 ? pulse(Math.min(1, (drop - .25) / .15)) * .3 : 0;
      const roll = Math.max(0, Math.min(1, (drop - .3) / .55));
      const gx = start.x + roll * 1.6, gz = start.z + roll * .4;
      const groundY = beachHeight(x + gx, z + gz) - beachHeight(x, z) + .19;
      falling.position.set(gx, start.y + (groundY - start.y) * fall * fall + bounce, gz);
      falling.rotation.z = -roll * 6;
      falling.scale.setScalar(.14 * (drop > .85 ? 1 - (drop - .85) / .1 : 1));
    },
    reset() { reaction.reset(); },
  };
}

/**
 * Scene 5's backdrop: big rocks along the shore, boulders on the sand, palms and
 * round trees inland, and a little village of houses far away. Not tap targets.
 * Trees and houses stand beyond the portrait camera (r > 16.5) or well inside the
 * orbit; everything is baked into instanced batches.
 */
export function createShoreScenery({ THREE, scene, kit }, { rocks = [], seed = 9, shore = BEACH.shore, top = 2, village = true, pilot = false } = {}) {
  const { mesh, matte } = kit;
  const random = seededRandom(seed);
  const height = (x, z) => beachHeight(x, z, shore, top), shift = shore - BEACH.shore; // the land and its things follow the shore line
  const group = addGroup(THREE, scene, 'Shore scenery');
  const stone = [0x7d8794, 0x6c7684, 0x8d96a2, 0x767060].map(matte);
  for (const { x, z, s } of rocks) {
    const y = height(x, z);
    mesh(kit.facet, stone[0], x, y + .45 * s, z, 1.2 * s, 1.1 * s, 1 * s, group).rotation.y = random() * 3;
    mesh(kit.facet, stone[1], x + .6 * s, y + .25 * s, z + .4 * s, .7 * s, .6 * s, .6 * s, group);
    mesh(kit.facet, stone[2], x - .5 * s, y + .2 * s, z - .45 * s, .55 * s, .5 * s, .5 * s, group);
  }
  // Pebbles and small stones on the sand.
  for (let i = 0; i < 22; i++) {
    const x = shift - 8 + random() * 11, z = -8 + random() * 16, s = .12 + random() * .2;
    if (!shift && Math.hypot(x - .5, z - .8) < 2.2) continue; // clear of the prince and the girl
    mesh(kit.facet, stone[i % 4], x, height(x, z) + s * .3, z, s * 1.3, s, s, group);
  }
  // Trees: palms and round trees.
  const trunk = matte(0x8a6440), palmLeaf = [0x3f9a52, 0x4fae5c].map(color => pilot ? new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide }) : matte(color)), crownLeaf = [0x3f8f4e, 0x55a85c, 0x357d44].map(matte);
  const frond = pilot ? palmBlade(THREE) : new THREE.ConeGeometry(.35, 2.2, 4).rotateZ(Math.PI / 2).translate(1.1, 0, 0);
  const palm = (x, z, h) => {
    const y = height(x, z), lean = (random() - .5) * .4;
    for (let k = 0; k < 4; k++) mesh(kit.round, trunk, x + lean * k * .3, y + h * (k + .5) / 4, z, .16 - k * .015, h / 7, .16 - k * .015, group);
    const top = { x: x + lean * 1.2, y: y + h, z };
    for (let k = 0; k < 7; k++) {
      const leaf = mesh(frond, palmLeaf[k % 2], top.x, top.y, top.z, 1, pilot ? 1 : .25, 1, group);
      leaf.rotation.set(0, k / 7 * TAU, -.35);
    }
  };
  const roundTree = (x, z, h) => {
    const y = height(x, z);
    mesh(kit.round, trunk, x, y + h * .35, z, .18, h * .35, .18, group);
    for (let k = 0; k < 3; k++) mesh(kit.facet, crownLeaf[k], x + (k - 1) * .5, y + h * .8 + (k % 2) * .4, z + (k - 1) * .2, h * .32, h * .28, h * .32, group);
  };
  const spots = [];
  for (let i = 0; i < 26; i++) {
    const a = Math.PI / 2 + .25 + random() * (Math.PI - .5), r = 17.5 + random() * 8; // inland, behind the beach (−X)
    spots.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  spots.forEach(([x, z], i) => (i % 3 ? roundTree : palm)(x, z, 2.6 + random() * 2.2));
  for (const [x, z] of [[-10.4, 8.8], [-10.6, -9.4], [-6.5, -12.6], [.5, -13.4], [-13, 2.4]]) palm(x + shift, z, 3 + random());
  // The village far away.
  if (village) {
  const walls = [0xf4ead8, 0xf2d6b8, 0xe8eef2, 0xf6e3c4].map(matte), roofs = [0xc8644a, 0x4f7fa8, 0xd08a4a].map(matte), door = matte(0x8a5a3c), glass = matte(0x8fc8e8);
  const roof = new THREE.CylinderGeometry(0, 1, 1, 4, 1).rotateY(Math.PI / 4);
  [[-21, 4, .4], [-19.5, 9.5, .9], [-23, -3, -.2], [-20, -12.5, -.6], [-17, 15, 1.2], [-24.5, 9, .3]].forEach(([x, z, yaw], i) => {
    const house = addGroup(THREE, group, 'House', x, height(x, z) - .05, z, yaw + Math.PI / 2);
    const w = 2 + (i % 3) * .5, d = 1.8, h = 1.6 + (i % 2) * .7;
    mesh(kit.box, walls[i % 4], 0, h / 2, 0, w, h, d, house);
    mesh(roof, roofs[i % 3], 0, h + .5, 0, w * .78, 1, d * .78, house);
    mesh(kit.box, door, 0, .45, d / 2 + .01, .45, .9, .04, house);
    for (const wx of [-w * .3, w * .3]) mesh(kit.box, glass, wx, h * .6, d / 2 + .01, .35, .35, .04, house);
  });
  }
  batchStaticMeshes(THREE, group);
  return group;
}

// A small indexed leaf with tapered edges and a gently arching midrib.
function palmBlade(THREE) {
  const geometry = new THREE.PlaneGeometry(2.2, .65, 8, 2);
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = Math.max(0, Math.min(1, (p.getX(i) + 1.1) / 2.2)), v = p.getY(i) / .325;
    p.setXYZ(i, u * 2.2, .4 * Math.sin(Math.PI * u) - .25 * u * u - Math.abs(v) * .08 * Math.sin(Math.PI * u), v * .325 * Math.max(.02, Math.sin(Math.PI * u) ** .8));
  }
  // The original plane normals point +Z, now oriented by the leaf coordinates.
  geometry.computeVertexNormals();
  return geometry;
}

/** A pelican on a rock. Taps: it spreads its wings and beats them slowly, then opens its big beak and gulps. */
export function createPelican({ THREE, scene, kit, sparkles, sound = () => {}, reducedMotion = () => false }, { x, y, z, yaw = 0 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Pelican', x, y, z, yaw);
  root.scale.setScalar(.72); // about 2 long: smaller than the Little Mermaid
  const white = matte(0xf4f1ea), grey = matte(0xb9b6b0), beakColor = matte(0xf2b544), pouchColor = matte(0xf0915a), legColor = matte(0xe08a4a), dark = matte(0x2a2a2a);
  for (const side of [-1, 1]) mesh(new THREE.CylinderGeometry(.04, .04, .45, 5), legColor, side * .12, .22, 0, 1, 1, 1, root);
  const body = addGroup(THREE, root, 'Pelican body', 0, .62, 0);
  mesh(kit.round, white, 0, 0, 0, .34, .3, .55, body);
  mesh(new THREE.ConeGeometry(.2, .45, 5).rotateX(-Math.PI / 2 - .3), grey, 0, .02, -.6, 1, 1, 1, body); // tail
  const neck = addGroup(THREE, body, 'Pelican neck', 0, .15, .38);
  neck.rotation.x = -.35;
  mesh(new THREE.CylinderGeometry(.08, .11, .5, 6).translate(0, .25, 0), white, 0, 0, 0, 1, 1, 1, neck);
  const head = addGroup(THREE, neck, 'Pelican head', 0, .52, 0);
  head.rotation.x = .35;
  mesh(kit.round, white, 0, 0, 0, .14, .13, .17, head);
  for (const side of [-1, 1]) mesh(kit.round, dark, side * .1, .04, .07, .03, .03, .03, head);
  mesh(kit.box, beakColor, 0, .01, .42, .1, .05, .6, head); // upper beak
  const jaw = addGroup(THREE, head, 'Pelican jaw', 0, -.03, .1);
  mesh(kit.box, beakColor, 0, -.01, .32, .09, .03, .58, jaw);
  const pouch = mesh(kit.round, pouchColor, 0, -.06, .3, .06, .06, .26, jaw);
  const wings = [-1, 1].map(side => {
    const hinge = addGroup(THREE, body, 'Pelican wing', side * .3, .12, .05);
    mesh(kit.facet, grey, side * .45, 0, -.1, .55, .06, .32, hinge);
    mesh(kit.facet, dark, side * .95, 0, -.12, .2, .04, .22, hinge); // black wing tips
    return { hinge, side };
  });
  const hit = createHitBox(THREE, root, { radius: .85, y: .7, name: 'pelican hit area' });
  let open = 0, beat = 0, beatSpeed = 0, gulp = 0, idle = 0;
  const reaction = createTapReaction({ duration: 2.6, variations: 2,
    apply(t, variation) {
      const calm = reducedMotion() ? .3 : 1, hold = (a, b) => smooth((t - a) / .2) * (1 - smooth((t - b) / .2));
      open = variation ? 0 : hold(0, .8) * calm;
      beatSpeed = 4.5 * open;
      gulp = variation ? hold(0, .75) : 0;
    },
    rest() { open = 0; beatSpeed = 0; gulp = 0; } });
  const at = new THREE.Vector3();
  return {
    id: 'pelican', object: root, hit,
    onTap() {
      const variation = reaction.trigger();
      sound(variation ? 'pelicanGulp' : 'pelican');
      if (variation) sparkles?.emit(head.getWorldPosition(at), { amount: 5, spread: .3, tint: 0xdff4ff });
    },
    update(dt) {
      reaction.update(dt);
      beat += dt * beatSpeed;
      idle += dt * .8;
      for (const { hinge, side } of wings) hinge.rotation.z = side * (.08 + open * (1 + Math.sin(beat) * .35));
      neck.rotation.x = -.35 - .45 * gulp + Math.sin(idle) * .04;
      head.rotation.x = .35 - .35 * gulp;
      jaw.rotation.x = .55 * gulp;
      pouch.scale.set(.06 + gulp * .1, .06 + gulp * .16, .26);
      body.position.y = .62 + open * .06;
    },
    reset() { reaction.reset(); },
  };
}
