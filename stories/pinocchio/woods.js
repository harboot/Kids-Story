import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { seededRandom } from '../../core/random.js';
import { createHalo, createJoinery, leafGeometry, lobeGeometry, paintedGeometry, strandGeometry, woodMaterial } from './finish.js';

// The woods of "Pinocchio" (scene 5): Stella's giant tree with its tree house (spiral
// stairs, a round window, lanterns, a rope bridge to a smaller tree), an old oak with
// a squirrel's hole, big mushrooms, a little stream with fish, a deer, and a forest
// of chestnut trees and cypresses at the edge. This story's own trees: crowns are bumpy
// lobes shaded from dark below to sunlit on top, baked into one geometry and instanced.
const TAU = Math.PI * 2;
const ease = (value, target, dt, rate = 7, speed = 2.4) => value + Math.max(-dt * speed, Math.min(dt * speed, (target - value) * Math.min(1, dt * rate)));
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const hold = (t, a, b, edge = .2) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));


const LEAF = Object.freeze({ dark: 0x35602c, mid: 0x6c9c40, sun: 0xa9bf52 });
const painted = (THREE, extra = {}) => new THREE.MeshLambertMaterial({ vertexColors: true, ...extra });
const put = (THREE, parent, geometry, material, name, cast = true) => {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = name; mesh.castShadow = cast;
  parent.add(mesh);
  return mesh;
};
/** Instances of one geometry; `places` are [x, y, z, size (number or [x, y, z]), yaw, tint?, pitch?, roll?]. */
function scatter(THREE, parent, geometry, material, places, name) {
  const batch = new THREE.InstancedMesh(geometry, material, places.length), spot = new THREE.Object3D(), color = new THREE.Color();
  places.forEach(([x, y, z, size = 1, yaw = 0, tint = 0xffffff, pitch = 0, roll = 0], i) => {
    spot.position.set(x, y, z); spot.rotation.set(pitch, yaw, roll); spot.scale.set(...(Array.isArray(size) ? size : [size, size, size])); spot.updateMatrix();
    batch.setMatrixAt(i, spot.matrix); batch.setColorAt(i, color.set(tint));
  });
  batch.name = name;
  batch.computeBoundingSphere();
  parent.add(batch);
  return batch;
}
/** A crown of lobes [[x, y, z, radius], …] in one geometry, darker low down and sunlit on top. */
function crownGeometry(THREE, lobes, { dark = LEAF.dark, mid = LEAF.mid, sun = LEAF.sun, detail = 3, flat = .8 } = {}) {
  const geometry = paintedGeometry(THREE, lobes.map(([x, y, z, r], k) => ({ geometry: lobeGeometry(THREE, k * 1.7 + 1, detail), color: mid, at: [x, y, z], size: [r, r * flat, r] })));
  geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox, p = geometry.attributes.position, n = geometry.attributes.normal, c = geometry.attributes.color;
  const a = new THREE.Color(dark), b = new THREE.Color(mid), d = new THREE.Color(sun), out = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const high = (p.getY(i) - min.y) / (max.y - min.y), lit = high * .55 + (n.getY(i) * .5 + .5) * .45, dapple = .1 * Math.sin(p.getX(i) * 9) * Math.sin(p.getZ(i) * 8 + p.getY(i) * 7);
    const t = Math.max(0, Math.min(1, lit + dapple));
    if (t < .5) out.copy(a).lerp(b, t * 2); else out.copy(b).lerp(d, t * 2 - 1);
    c.setXYZ(i, out.r, out.g, out.b);
  }
  return geometry;
}
/** A trunk with bark ridges that spreads into roots: `rows` are [y, radius], `ridges` round it. */
function trunkGeometry(THREE, rows, { ridges = 7, sides = ridges * 4, flare = .5, color = 0x7a5836, dark = 0x4c3522 } = {}) {
  const positions = [], colors = [], index = [], a = new THREE.Color(dark), b = new THREE.Color(color), c = new THREE.Color();
  rows.forEach(([y, r, x = 0, z = 0], row) => {
    const root = flare * Math.max(0, 1 - y / (rows[0][1] * 1.1)) ** 2;
    for (let i = 0; i <= sides; i++) {
      const at = i / sides * TAU, ridge = Math.cos(at * ridges + row * .35), fine = Math.sin(at * ridges * 2 + row);
      const reach = r * (1 + .07 * ridge + .025 * fine + root * (.35 + Math.max(0, ridge)));
      positions.push(x + Math.sin(at) * reach, y, z + Math.cos(at) * reach);
      c.copy(a).lerp(b, .55 + .4 * ridge); colors.push(c.r, c.g, c.b);
    }
    if (row) for (let i = 0; i < sides; i++) { const p = (row - 1) * (sides + 1) + i, q = p + sides + 1; index.push(p, p + 1, q, p + 1, q + 1, q); }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}
/** Loose leaves over the outside of a crown's lobes, so its outline is never a plain ball. */
function crownLeaves(THREE, parent, lobes, count, { length = .5, seed = 3, tints = [0x6c9c40, 0x8fb04a, 0xb4bc58], name = 'Crown leaves' } = {}) {
  const random = seededRandom(seed), places = [];
  for (let i = 0; i < count; i++) {
    const [x, y, z, r] = lobes[i % lobes.length], a = random() * TAU, up = random() * 1.5 - .6, flat = Math.cos(up);
    places.push([x + Math.sin(a) * flat * r * .98, y + Math.sin(up) * r * .8, z + Math.cos(a) * flat * r * .98, .7 + random() * .7, a, tints[i % tints.length], .6 + random() * 1.1, random() - .5]);
  }
  const leaves = scatter(THREE, parent, leafGeometry(THREE, length, length * .5), new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide }), places, name);
  return leaves;
}
/** A mushroom with a domed, spotted cap, pale gills under it and a ring round its stalk (`r` cap, `h` stalk). */
export function mushroomGeometry(THREE, { h, r, cap = 0xd8403a, shade = 0xa82c2a, spots = 9 }) {
  const lathe = points => new THREE.LatheGeometry(points.map(p => new THREE.Vector2(...p)), 16);
  const parts = [
    { geometry: lathe([[r * .42, 0], [r * .36, h * .1], [r * .25, h * .45], [r * .24, h * .8], [r * .3, h]]), color: 0xfff8e8, low: 0xd8cba8 },
    { geometry: lathe([[r * .26, h * .68], [r * .42, h * .6], [r * .28, h * .74]]), color: 0xfff6e0 },
    { geometry: lathe([[r * .28, h * .98], [r * .7, h * .9], [r * .97, h * .94]]), color: 0xe8d4b0, low: 0xb89c78 },
    { geometry: lathe([[r * .95, h * .92], [r * 1.02, h * .97], [r * .98, h + r * .12], [r * .8, h + r * .42], [r * .46, h + r * .64], [0, h + r * .7]]), color: cap, low: shade },
  ];
  for (let k = 0; k < spots; k++) {
    const a = k * 2.4, high = .35 + .6 * ((k * .618) % 1), flat = Math.cos(high * 1.45);
    parts.push({ geometry: new THREE.IcosahedronGeometry(r * (.08 + .05 * ((k * .37) % 1)), 1), color: 0xfffaf0, at: [Math.sin(a) * r * flat * .97, h + r * .7 * Math.sin(high * 1.45) ** .9, Math.cos(a) * r * flat * .97], size: [1, .5, 1] });
  }
  return paintedGeometry(THREE, parts);
}

/**
 * The forest all round (decoration, instanced): chestnut trees and cypresses from `inner`
 * outwards, bushes, ferns, grass, flowers, stones and fallen logs; slanting sunbeams and
 * leaves that float down. `free(x, z)` says where the small plants may grow.
 */
export function createForest({ THREE, scene, reducedMotion = () => false }, { inner = 17, outer = 34, count = 70, seed = 7, cypress, free = () => true } = {}) {
  const random = seededRandom(seed);
  const group = addGroup(THREE, scene, 'Forest scenery');
  const crowns = [
    crownGeometry(THREE, [[0, .74, 0, .27], [.17, .62, .05, .19], [-.15, .64, -.07, .19], [.03, .6, .18, .16], [.02, .64, -.17, .17]], { detail: 2 }),
    crownGeometry(THREE, [[0, .8, 0, .2], [.11, .64, .08, .21], [-.14, .6, .04, .19], [0, .6, -.15, .18]], { detail: 2, flat: .95 }),
  ];
  const trunk = trunkGeometry(THREE, [[0, .055], [.03, .045], [.12, .036], [.34, .03], [.66, .018]], { ridges: 5, sides: 10 });
  const green = [0xffffff, 0xf2ecc0, 0xffe0a0, 0xdcf0c8, 0xffd088], places = [[], [], [], []];
  for (let i = 0; i < count; i++) {
    const a = random() * TAU, r = inner + random() * (outer - inner), h = 5 + random() * 4;
    const x = Math.sin(a) * r, z = Math.cos(a) * r, yaw = random() * TAU;
    if (i % 4 === 3 && cypress) places[3].push([x, 0, z, [h * .3, h * 1.1, h * .3], yaw, i % 8 === 3 ? 0x3f6a3a : 0x4a7642]);
    else { places[i % 2].push([x, 0, z, [h * (.95 + random() * .25), h, h * (.95 + random() * .25)], yaw, green[i % green.length]]); places[2].push([x, 0, z, h, yaw]); }
  }
  const leafy = painted(THREE);
  crowns.forEach((crown, k) => scatter(THREE, group, crown, leafy, places[k], 'Chestnut crowns'));
  scatter(THREE, group, trunk, leafy, places[2], 'Chestnut trunks');
  if (places[3].length) scatter(THREE, group, cypress, new THREE.MeshLambertMaterial({ color: 0xffffff }), places[3], 'Cypresses');

  // Closer in: bushes, ferns, grass and flowers, stones, fallen logs.
  const spot = (near, far) => { for (let k = 0; k < 12; k++) { const a = random() * TAU, r = near + random() * (far - near), x = Math.sin(a) * r, z = Math.cos(a) * r; if (free(x, z)) return [x, z]; } return null; };
  const grow = (n, near, far, make) => Array.from({ length: n }, (_, i) => { const at = spot(near, far); return at && make(...at, i); }).filter(Boolean);
  scatter(THREE, group, crownGeometry(THREE, [[0, .4, 0, .62], [.5, .28, .1, .42], [-.45, .3, .15, .45], [.05, .3, -.4, .42]], { detail: 2 }), leafy, grow(26, 9.5, 17, (x, z, i) => [x, 0, z, .75 + random() * .6, random() * TAU, green[i % green.length]]), 'Bushes');
  const fern = paintedGeometry(THREE, Array.from({ length: 8 }, (_, k) => ({ geometry: leafGeometry(THREE, .85, .24).rotateX(.75 + (k % 2) * .25), color: 0x8cb84c, low: 0x3c6e30, turn: [0, k / 8 * TAU, 0] })));
  const thin = painted(THREE, { side: THREE.DoubleSide });
  scatter(THREE, group, fern, thin, grow(46, 6.5, 17, (x, z) => [x, 0, z, .6 + random() * .6, random() * TAU]), 'Ferns');
  const blade = new THREE.BufferGeometry();
  blade.setAttribute('position', new THREE.Float32BufferAttribute([-.02, 0, 0, .02, 0, 0, 0, .3, .07], 3)); blade.setAttribute('normal', new THREE.Float32BufferAttribute([0, .9, .4, 0, .9, .4, 0, .9, .4], 3));
  const tuft = paintedGeometry(THREE, Array.from({ length: 9 }, (_, k) => ({ geometry: blade, color: 0xb6c65c, low: 0x5a8038, at: [Math.sin(k * 2.4) * .05, 0, Math.cos(k * 2.4) * .05], turn: [0, k * 2.4, 0], size: [1, .7 + (k % 3) * .2, 1 + (k % 2)] })));
  scatter(THREE, group, tuft, thin, grow(190, 2.6, 15, (x, z) => [x, 0, z, .7 + random() * .7, random() * TAU]), 'Grass tufts');
  const bloom = paintedGeometry(THREE, [
    { geometry: new THREE.CylinderGeometry(.008, .012, .24, 4), color: 0x6a9a3a, at: [0, .12, 0] },
    ...Array.from({ length: 6 }, (_, k) => ({ geometry: leafGeometry(THREE, .075, .045).rotateX(1.25), color: 0xffffff, at: [0, .24, 0], turn: [0, k / 6 * TAU, 0] })),
    { geometry: new THREE.IcosahedronGeometry(.022, 0), color: 0xffd84a, at: [0, .25, 0] }]);
  scatter(THREE, group, bloom, thin, grow(64, 2.8, 14, (x, z, i) => [x, 0, z, .8 + random() * .6, random() * TAU, [0xffffff, 0xffc0d8, 0xc8b8ff, 0xffe08a][i % 4]]), 'Forest flowers');
  const rock = lobeGeometry(THREE, 2.3, 1);
  scatter(THREE, group, rock, new THREE.MeshLambertMaterial({ color: 0xffffff }), grow(20, 7, 18, (x, z, i) => [x, .08, z, [.26 + random() * .4, .2 + random() * .2, .28 + random() * .3], random() * TAU, i % 2 ? 0xa8a694 : 0x94988a]), 'Mossy stones');
  const log = paintedGeometry(THREE, [
    { geometry: trunkGeometry(THREE, [[-1.3, .33], [0, .3], [1.3, .34]], { flare: 0 }).rotateZ(Math.PI / 2), color: 0x8a6844, low: 0x4c3522 },
    ...[-1, 1].map(s => ({ geometry: new THREE.CircleGeometry(.32, 14).rotateY(s * Math.PI / 2), color: 0xd8b07a, at: [s * 1.3, 0, 0] })),
    { geometry: lobeGeometry(THREE, 4, 2), color: 0x7ea044, low: 0x56803a, at: [.3, .22, 0], size: [.75, .16, .26] }]);
  scatter(THREE, group, log, leafy, [0, 1, 2, 3].map(i => { const a = i * 1.7 + .5, r = 12 + i; return [Math.sin(a) * r, .3, Math.cos(a) * r, 1, a]; }), 'Fallen logs');

  // Slanting beams of the low sun, brightest high up and gone before the ground.
  const beams = [], shade = [], index = [], turned = new THREE.Object3D(), v = new THREE.Vector3();
  for (let i = 0; i < 6; i++) {
    turned.position.set(-14 + i * 2.6, 6, -9 + (i % 3) * 3); turned.rotation.set(.15, 0, -.85); turned.updateMatrix();
    const width = .5 + (i % 3) * .2, base = beams.length / 3;
    for (const [y, k] of [[8, 0], [3, 1], [-3, .55], [-8, 0]]) for (let s = 0; s <= 8; s++) {
      const a = s / 8 * TAU, r = width * (1.5 - y * .07);
      v.set(Math.sin(a) * r, y, Math.cos(a) * r).applyMatrix4(turned.matrix); beams.push(v.x, v.y, v.z);
      shade.push(k, k, k);
    }
    for (let y = 0; y < 3; y++) for (let s = 0; s < 8; s++) { const a = base + y * 9 + s, b = a + 9; index.push(a, a + 1, b, a + 1, b + 1, b); }
  }
  const light = new THREE.BufferGeometry();
  light.setAttribute('position', new THREE.Float32BufferAttribute(beams, 3)); light.setAttribute('color', new THREE.Float32BufferAttribute(shade, 3)); light.setIndex(index);
  const rays = put(THREE, scene, light, new THREE.MeshBasicMaterial({ color: 0xffdc96, vertexColors: true, transparent: true, opacity: .11, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide }), 'Sunbeams', false);
  rays.raycast = () => {};

  // Golden leaves that float down.
  const drift = Array.from({ length: 22 }, () => ({ x: random() * 18 - 9, z: random() * 15 - 7, phase: random() * 9, speed: .32 + random() * .25 }));
  const falling = scatter(THREE, scene, leafGeometry(THREE, .15, .08), new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide }), drift.map((_, i) => [0, -5, 0, 1, 0, [0xd8a83a, 0xe8c04a, 0xa8b048][i % 3]]), 'Falling leaves');
  falling.frustumCulled = false; falling.raycast = () => {};
  let clock = 0;
  return {
    update(dt) {
      clock += dt * (reducedMotion() ? .4 : 1);
      rays.material.opacity = .11 + .02 * Math.sin(clock * .5);
      drift.forEach((leaf, i) => {
        const fall = (leaf.phase + clock * leaf.speed) % 7, sway = clock * 1.3 + leaf.phase;
        turned.position.set(leaf.x + Math.sin(sway) * .45, 7 - fall, leaf.z + Math.cos(sway * .8) * .3);
        turned.rotation.set(sway, leaf.phase + sway * .4, Math.sin(sway) * .8);
        turned.scale.setScalar(Math.min(1, (7 - fall) * 2, fall * 2)); turned.updateMatrix();
        falling.setMatrixAt(i, turned.matrix);
      });
      falling.instanceMatrix.needsUpdate = true;
    },
    reset() {},
  };
}

/**
 * Stella's giant tree (scenery) with the tree house on a plank deck: a round plaster cottage
 * with a shingled, curling roof, a round window that glows and a door, spiral stairs round the
 * trunk, a rope bridge to a smaller tree with its own platform, and four lanterns under the
 * deck (a tap target: they light up one after another). Returns the lanterns' target, the
 * window point and the deck height.
 */
export function createTreeHouse({ THREE, scene, sound = () => {}, sparkles, reducedMotion }, { x, z, deck = 4.2, second }) {
  const root = addGroup(THREE, scene, 'Giant tree', x, 0, z), tree = addGroup(THREE, root, 'Giant tree body');
  const paint = painted(THREE), wood = createJoinery(THREE, tree, woodMaterial(THREE), { name: 'Tree house woodwork' });
  const plank = 0xc89a62, board = 0xb88a54, rail = 0x8e6238;
  // The trunk with its roots, great boughs, and the crown.
  const bough = (points, radii) => ({ geometry: strandGeometry(THREE, points, radii, { sides: 9 }), color: 0x7a5836, low: 0x5a4028 });
  const boughs = Array.from({ length: 5 }, (_, k) => { const a = k / 5 * TAU + .8, s = Math.sin(a), c = Math.cos(a); return bough([[s * .5, 7.4, c * .5], [s * 1.2, 8.5, c * 1.2], [s * 2.1, 9.5, c * 2.1], [s * 2.7, 10.6, c * 2.7]], [.5, .38, .26, .12]); });
  put(THREE, tree, trunkGeometry(THREE, [[0, 1.45], [.25, 1.38], [.7, 1.3], [1.5, 1.2], [3, 1.1], [5, 1.02], [7, .98], [8.6, .9], [10.6, .5]], { ridges: 9 }), paint, 'Giant trunk');
  put(THREE, tree, paintedGeometry(THREE, boughs), paint, 'Boughs');
  const lobes = [[0, 11.6, 0, 3.4], [2.9, 10.2, .8, 2.2], [-2.8, 10.3, -.6, 2.3], [.7, 10.1, 2.8, 2.1], [-.7, 10.5, -2.8, 2.2], [2, 12.3, -1.6, 1.9], [-1.8, 12.4, 1.6, 1.9], [2.3, 10.4, -2, 1.7], [-2, 9.9, 1.9, 1.7]];
  put(THREE, tree, crownGeometry(THREE, lobes), paint, 'Giant crown');
  crownLeaves(THREE, tree, lobes, 210, { length: .75 });
  // The deck: planks side by side, a ring of posts with a rope rail, slanting props.
  for (let px = -2.7; px <= 2.71; px += .45) { const long = 2 * Math.sqrt(Math.max(.4, 2.95 ** 2 - px * px)); wood.box(Math.round(px * 20) % 2 ? plank : board, px, deck, 0, .43, .14, long, tree); }
  const post = (px, py, pz, h = .8) => wood.turned(rail, [[0, 0], [.055, 0], [.045, h * .5], [.06, h - .1], [.065, h - .04], [0, h]], px, py, pz, tree, 7);
  for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; if (k !== 3) post(Math.sin(a) * 2.78, deck + .06, Math.cos(a) * 2.78); }
  const ropes = [], rope = points => ropes.push({ geometry: strandGeometry(THREE, points, points.map(() => .022), { sides: 5 }), color: 0xe0c890, low: 0xc0a468 });
  for (let k = 0; k < 16; k++) if (k !== 3 && k !== 2) for (const y of [.42, .76]) rope([0, .5, 1].map(t => { const a = (k + t) / 16 * TAU; return [Math.sin(a) * 2.78, deck + .06 + y - (t === .5 ? .07 : 0), Math.cos(a) * 2.78]; }));
  for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + .4, prop = wood.box(rail, Math.sin(a) * 1.85, deck - .85, Math.cos(a) * 1.85, .13, 2.1, .13, tree); prop.rotation.set(Math.cos(a) * .72, 0, -Math.sin(a) * .72); }
  // The cottage: round plaster walls, a curling roof of teal shingles, a glowing window.
  const house = addGroup(THREE, tree, "Stella's cottage", -1.25, deck + .07, 1.05, -.45);
  const lathe = points => new THREE.LatheGeometry(points.map(p => new THREE.Vector2(...p)), 20);
  const shingles = [], rows = 7;
  for (let row = 0; row < rows; row++) { // overlapping rings, each a little smaller; the tip leans like a hat
    const t = row / rows, u = (row + 1.25) / rows, r = 1.32 * (1 - t) ** 1.25 + .05, up = 1.3 * (1 - Math.min(1, u)) ** 1.25 + .03;
    shingles.push({ geometry: lathe([[r * .96, 1.5 + t * 1.65 - .05], [r, 1.5 + t * 1.65], [up, 1.5 + Math.min(1, u) * 1.65]]), color: row % 2 ? 0x3c8494 : 0x4a98a6, low: 0x24586a, at: [t * t * .16, 0, 0] });
  }
  const petals = [0xe8404a, 0xf6d83a, 0xf08aa0, 0xffffff];
  put(THREE, house, paintedGeometry(THREE, [
    { geometry: lathe([[.95, 0], [.97, .12], [.93, .5], [.93, 1.1], [.98, 1.56]]), color: 0xfff0cc, low: 0xd8bc8a },
    ...shingles,
    { geometry: new THREE.TorusGeometry(.37, .07, 7, 20), color: 0xa87848, low: 0x7a5230, at: [0, .95, .92] },
    { geometry: new THREE.BoxGeometry(.05, .68, .04), color: 0x8e6238, at: [0, .95, .95] }, { geometry: new THREE.BoxGeometry(.68, .05, .04), color: 0x8e6238, at: [0, .95, .95] },
    { geometry: new THREE.BoxGeometry(.56, 1, .08), color: 0x9a64a4, low: 0x744a80, at: [Math.sin(1.25) * .92, .54, Math.cos(1.25) * .92], turn: [0, 1.25, 0] },
    { geometry: new THREE.CylinderGeometry(.28, .28, .08, 14, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2), color: 0x9a64a4, at: [Math.sin(1.25) * .92, 1.03, Math.cos(1.25) * .92], turn: [0, 1.25, 0] },
    { geometry: new THREE.IcosahedronGeometry(.035, 1), color: 0xf2c23a, at: [Math.sin(1.05) * .98, .56, Math.cos(1.05) * .98] },
    { geometry: new THREE.BoxGeometry(.74, .15, .18), color: 0xa06a3c, low: 0x7a4a28, at: [0, .47, 1.02] },
    ...Array.from({ length: 7 }, (_, k) => ({ geometry: new THREE.IcosahedronGeometry(.055, 1), color: petals[k % 4], at: [-.3 + k * .1, .59 + (k % 2) * .04, 1.05] })),
    ...Array.from({ length: 6 }, (_, k) => ({ geometry: leafGeometry(THREE, .16, .07), color: 0x7eb04a, at: [-.28 + k * .11, .5, 1.1], turn: [1.9, (k % 3 - 1) * .5, 0] })),
    { geometry: new THREE.CylinderGeometry(.11, .13, .5, 8), color: 0xc88a68, low: 0x98604a, at: [-.55, 2.1, -.1] },
  ]), painted(THREE, { side: THREE.DoubleSide }), 'Cottage walls and roof');
  const pane = put(THREE, house, new THREE.CircleGeometry(.35, 18), new THREE.MeshLambertMaterial({ color: 0xffdc90, emissive: 0xffb850, emissiveIntensity: .75 }), 'Cottage window', false);
  pane.position.set(0, .95, .94);
  const star = put(THREE, house, new THREE.OctahedronGeometry(.13, 0), new THREE.MeshLambertMaterial({ color: 0xffdc5a, emissive: 0xf2b020, emissiveIntensity: .6 }), 'Roof star', false);
  star.position.set(.15, 3.3, 0); star.scale.set(1, 1.3, .5);
  createHalo(THREE, house, { color: 0xffc870, size: 1.9, opacity: .32, position: [0, .95, 1.1] });
  // Spiral stairs round the trunk, from the ground up to the deck, with a rope to hold.
  const steps = 16, hold3 = [];
  for (let k = 0; k < steps; k++) {
    const a = .9 + k * .38, r = 1.8, y = (k + 1) * deck / (steps + 1);
    wood.box(k % 2 ? plank : board, Math.sin(a) * r, y, Math.cos(a) * r, 1.15, .1, .44, tree).rotation.y = a + Math.PI / 2;
    if (k % 2 === 0) { post(Math.sin(a) * (r + .5), y, Math.cos(a) * (r + .5), .75); }
    hold3.push([Math.sin(a) * (r + .5), y + .7 - (k % 2) * .06, Math.cos(a) * (r + .5)]);
  }
  rope(hold3);
  // A rope bridge to the smaller tree, which has a little platform of its own.
  const from = new THREE.Vector3(Math.sin(1.1) * 2.9, deck, Math.cos(1.1) * 2.9), to = new THREE.Vector3(second.x - x, deck - .4, second.z - z);
  const small = addGroup(THREE, root, 'Small tree', to.x, 0, to.z), crown = [[0, 6.7, 0, 1.8], [1.1, 5.9, .4, 1.25], [-1, 6, -.3, 1.3], [.1, 5.9, 1, 1.1], [0, 6, -1.1, 1.1]];
  put(THREE, small, trunkGeometry(THREE, [[0, .5], [.3, .46], [1.5, .4], [3.4, .36], [6, .25]], { ridges: 6 }), paint, 'Small trunk');
  put(THREE, small, crownGeometry(THREE, crown), paint, 'Small crown');
  crownLeaves(THREE, small, crown, 70, { length: .55, seed: 9 });
  for (let px = -.9; px <= .91; px += .36) wood.box(board, to.x + px, deck - .4, to.z, .34, .12, 2 * Math.sqrt(1.15 ** 2 - px * px), tree);
  const sag = .6, count = 14;
  to.add(new THREE.Vector3().subVectors(from, to).normalize().multiplyScalar(1.1));
  const yaw = Math.atan2(to.x - from.x, to.z - from.z), lines = [[], []];
  for (let k = 0; k <= count; k++) {
    const t = k / count, p = new THREE.Vector3().lerpVectors(from, to, t);
    p.y -= Math.sin(Math.PI * t) * sag;
    wood.box(k % 2 ? plank : board, p.x, p.y, p.z, .74, .07, .22, tree).rotation.y = yaw;
    if (k % 2 === 0) for (const s of [-1, 1]) { const q = [p.x + Math.cos(yaw) * s * .36, p.y, p.z - Math.sin(yaw) * s * .36]; lines[s > 0 ? 1 : 0].push([q[0], q[1] + .62, q[2]]); rope([q, [q[0], q[1] + .62, q[2]]]); }
  }
  lines.forEach(rope);
  put(THREE, tree, paintedGeometry(THREE, ropes), paint, 'Ropes', false);
  wood.build();
  // Lanterns hanging along the front of the deck. Tap: they light up one by one.
  const lanterns = addGroup(THREE, root, 'Lanterns');
  const iron = new THREE.MeshLambertMaterial({ color: 0x4a3c34 });
  const cage = paintedGeometry(THREE, [
    { geometry: new THREE.CylinderGeometry(.012, .012, .34, 5), color: 0xffffff, at: [0, -.1, 0] },
    { geometry: lathe([[.03, -.2], [.06, -.23], [.17, -.31], [.18, -.33]]), color: 0xffffff }, { geometry: lathe([[.13, -.63], [.15, -.6], [.1, -.67], [0, -.68]]), color: 0xffffff },
    ...Array.from({ length: 5 }, (_, k) => ({ geometry: new THREE.CylinderGeometry(.01, .01, .3, 4), color: 0xffffff, at: [Math.sin(k / 5 * TAU) * .155, -.47, Math.cos(k / 5 * TAU) * .155] }))]);
  const lights = [-.75, -.25, .25, .75].map((a, k) => {
    const lantern = addGroup(THREE, lanterns, 'Lantern', Math.sin(a) * 2.75, deck - .05, Math.cos(a) * 2.75);
    put(THREE, lantern, cage, iron, 'Lantern cage');
    const glow = new THREE.MeshLambertMaterial({ color: 0xffd27a, emissive: 0xffb040, emissiveIntensity: .35 });
    const flame = put(THREE, lantern, new THREE.IcosahedronGeometry(.12, 2), glow, 'Lantern light', false);
    flame.position.y = -.47; flame.scale.y = 1.25;
    const halo = createHalo(THREE, lantern, { color: 0xffc060, size: 1, opacity: .2, position: [0, -.47, 0] });
    return { lantern, glow, halo, k };
  });
  const hit = createHitBox(THREE, lanterns, { radius: 1.2, y: deck - .5, name: 'lanterns hit area' });
  hit.position.z = 2.6;
  const at = new THREE.Vector3();
  let clock = 0, light = 0, want = 0, sweep = 0;
  const reaction = createTapReaction({ duration: 2.4, variations: 1, apply(t) { want = 1; sweep = t; }, rest() { want = 0; } });
  const windowPoint = root.localToWorld(new THREE.Vector3(-1.25 + Math.sin(-.45) * .95, deck + 1.02, 1.05 + Math.cos(-.45) * .95));
  return {
    root, deck, windowPoint,
    lanterns: {
      id: 'lanterns', object: lanterns, hit,
      onTap() { reaction.trigger(); sound('lanterns'); sparkles?.emit(lanterns.localToWorld(at.set(0, deck - .5, 2.7)), { amount: 14, spread: 1, speed: .5, size: .09, life: 1.6, tint: 0xffd27a }); },
      update(dt) {
        reaction.update(dt);
        const calm = reducedMotion?.() ? .4 : 1;
        light = ease(light, want, dt, 5);
        clock += dt;
        star.rotation.y = clock * .6 * calm;
        for (const { lantern, glow, halo, k } of lights) {
          const on = light * smooth((sweep * 4 - k * .6) / .4); // one after another
          glow.emissiveIntensity = .35 + .9 * on + Math.sin(clock * 3 + k) * .05;
          halo.material.opacity = .2 + .55 * on; halo.scale.setScalar(1 + on * .7);
          lantern.rotation.z = Math.sin(clock * 1.3 + k) * .06 * calm + Math.sin(clock * 7 + k) * .1 * on * calm;
        }
      },
      reset() { reaction.reset(); light = want = sweep = 0; },
    },
  };
}

/**
 * The old oak with a hole in its trunk, where a squirrel lives. Idle: she peeks
 * out now and then. Tap: she pops out with an acorn and nibbles it, then hides.
 */
export function createOakWithSquirrel({ THREE, scene, sound = () => {}, reducedMotion }, { x, z, yaw = 0 }) {
  const root = addGroup(THREE, scene, 'Old oak', x, 0, z, yaw), tree = addGroup(THREE, root, 'Oak body'), paint = painted(THREE);
  const oak = { color: 0x77664c, dark: 0x473a2a };
  const limbs = Array.from({ length: 4 }, (_, k) => { const a = k * 1.6 + .5, s = Math.sin(a), c = Math.cos(a); return { geometry: strandGeometry(THREE, [[s * .2, 3.1, c * .2], [s * .7, 3.9, c * .7], [s * 1, 4.5, c * 1], [s * 1.5, 5, c * 1.5]], [.3, .24, .17, .08], { sides: 8 }), color: oak.color, low: oak.dark }; });
  put(THREE, tree, trunkGeometry(THREE, [[0, .84], [.2, .8], [.6, .74], [1.4, .68], [2.4, .6], [3.4, .52], [4.6, .34]], { ridges: 7, flare: .6, ...oak }), paint, 'Oak trunk');
  put(THREE, tree, paintedGeometry(THREE, [...limbs,
    { geometry: new THREE.CircleGeometry(.26, 16), color: 0x1e140e, at: [0, 1.7, .73], size: [1, 1.3, 1] }, // the hole and its rim of bark
    { geometry: new THREE.TorusGeometry(.28, .075, 7, 18), color: 0x8a765a, low: 0x5a4a36, at: [0, 1.7, .69], size: [1, 1.28, 1.2] },
    ...[[.55, .9, .5], [-.5, 2.5, .36]].map(at => ({ geometry: new THREE.CylinderGeometry(.16, .05, .07, 10), color: 0xe0a860, low: 0xa8743c, at }))]), paint, 'Oak limbs and hole');
  const lobes = [[0, 5.8, 0, 2.1], [1.4, 5.1, .4, 1.4], [-1.3, 5.2, -.3, 1.5], [.2, 5.3, 1.4, 1.3], [-.2, 5.4, -1.4, 1.35]];
  put(THREE, tree, crownGeometry(THREE, lobes, { dark: 0x3c5c28, mid: 0x7a9438, sun: 0xc0b04c }), paint, 'Oak crown');
  crownLeaves(THREE, tree, lobes, 90, { length: .5, seed: 5, tints: [0x7a9438, 0xa8a444, 0xc8a840], name: 'Oak leaves' });
  // The squirrel (in the hole's space): a pear of a body, tufted ears and a big curling tail.
  const squirrel = addGroup(THREE, root, 'Squirrel', 0, 1.55, .55), red = 0xd07a3c, deep = 0xa85424, cream = 0xf8e6c4, black = 0x1e1614;
  const ball = (r, detail = 2) => new THREE.IcosahedronGeometry(r, detail);
  put(THREE, squirrel, paintedGeometry(THREE, [
    { geometry: strandGeometry(THREE, [[0, -.17, 0], [0, -.1, .01], [0, .02, .01], [0, .13, .02], [0, .19, .03]], [.07, .155, .15, .1, .05], { sides: 12 }), color: red, low: deep },
    { geometry: ball(.11), color: cream, at: [0, -.02, .08], size: [.85, 1.15, .7] },
    { geometry: ball(.125), color: red, low: deep, at: [0, .25, .04], size: [1, .95, 1.05] },
    { geometry: ball(.06), color: cream, at: [0, .21, .135], size: [1.1, .8, .9] }, { geometry: ball(.018, 1), color: black, at: [0, .235, .188] },
    ...[-1, 1].flatMap(s => [
      { geometry: leafGeometry(THREE, .13, .075), color: red, low: deep, at: [s * .075, .33, .02], turn: [0, 0, -s * .25] }, { geometry: ball(.026), color: black, at: [s * .062, .28, .14] }, { geometry: ball(.008, 1), color: 0xffffff, at: [s * .056, .29, .164] },
      { geometry: strandGeometry(THREE, [[s * .11, .08, .06], [s * .12, .04, .13], [s * .05, .07, .19]], [.035, .03, .024], { sides: 7 }), color: red, low: deep },
      { geometry: ball(.06), color: red, low: deep, at: [s * .09, -.15, .08], size: [.8, .6, 1.5] }]),
  ]), painted(THREE, { side: THREE.DoubleSide }), 'Squirrel body');
  const tail = addGroup(THREE, squirrel, 'Squirrel tail', 0, -.08, -.12);
  put(THREE, tail, paintedGeometry(THREE, [{ geometry: strandGeometry(THREE, [[0, 0, 0], [0, .08, -.1], [0, .24, -.15], [0, .4, -.11], [0, .47, -.01], [0, .42, .04]], [.03, .07, .105, .11, .075, .01], { sides: 10 }), color: 0xe89850, low: deep }]), paint, 'Squirrel tail fur');
  const acorn = put(THREE, squirrel, paintedGeometry(THREE, [
    { geometry: ball(.05), color: 0xd09a4a, low: 0xa06c2c, size: [1, 1.25, 1] }, { geometry: ball(.055), color: 0x7a5430, at: [0, .04, 0], size: [1, .5, 1] }, { geometry: new THREE.CylinderGeometry(.008, .008, .04, 5), color: 0x5a3c20, at: [0, .08, 0] }]), paint, 'Acorn');
  acorn.position.set(0, .1, .2);
  const hit = createHitBox(THREE, root, { radius: 1, y: 1.8, name: 'squirrel hit area' });
  hit.position.z = .6;
  let clock = Math.abs(x), out = 0, want = 0, nibble = 0;
  const reaction = createTapReaction({ duration: 2.4, variations: 1, apply(t) { want = hold(t, 0, .8); }, rest() { want = 0; } });
  return {
    id: 'squirrel', object: root, hit,
    get busy() { return reaction.active; },
    onTap() { reaction.trigger(); sound('squirrel'); },
    update(dt) {
      reaction.update(dt);
      const calm = reducedMotion?.() ? .4 : 1;
      clock += dt;
      const peek = Math.max(0, Math.sin(clock * .5)) > .92 ? .35 : 0; // now and then a little peek
      out = ease(out, Math.max(want, peek), dt, 5);
      nibble += dt * 9;
      squirrel.position.set(0, 1.55 + out * .15, .4 + out * .5);
      squirrel.scale.setScalar(Math.max(.01, smooth(out * 1.6)));
      squirrel.rotation.set(Math.sin(nibble) * .04 * want * calm, Math.sin(clock * 1.1) * .35 * out * calm, 0);
      squirrel.visible = out > .02;
      acorn.visible = want > .1 || out > .6;
      acorn.position.y = .1 + Math.sin(nibble) * .02 * want * calm;
      tail.rotation.x = -.15 + Math.sin(clock * 3) * .16 * out * calm;
    },
    reset() { reaction.reset(); out = want = 0; },
  };
}

/** A cluster of big spotted mushrooms. Tap: they bounce one after another and puff glittering spores. */
export function createMushrooms({ THREE, scene, sound = () => {}, sparkles, reducedMotion }, { x, z }) {
  const root = addGroup(THREE, scene, 'Mushrooms', x, 0, z), paint = painted(THREE, { side: THREE.DoubleSide });
  const caps = [[0xe04a40, 0xa82c2a], [0xf07e42, 0xb84e26], [0xd85a68, 0x983446]];
  const shrooms = [[0, 0, 1.1, .55], [.68, .3, .75, .4], [-.55, .38, .6, .35], [.2, -.6, .5, .3], [-.3, .78, .26, .17], [.42, .72, .2, .14]].map(([mx, mz, h, r], k) => {
    const m = addGroup(THREE, root, 'Mushroom', mx, 0, mz);
    put(THREE, m, mushroomGeometry(THREE, { h, r, cap: caps[k % 3][0], shade: caps[k % 3][1], spots: k < 4 ? 9 : 4 }), paint, 'Mushroom body');
    m.userData.lean = [(k % 3 - 1) * .07, (k % 2 - .5) * .1];
    m.rotation.set(m.userData.lean[0], 0, m.userData.lean[1]);
    return { m, k, h };
  });
  const hit = createHitBox(THREE, root, { radius: .9, y: .6, name: 'mushrooms hit area' });
  const at = new THREE.Vector3();
  let t0 = -1;
  const reaction = createTapReaction({ duration: 2.2, variations: 1, apply(t) { t0 = t; }, rest() { t0 = -1; } });
  let bounce = shrooms.map(() => 0);
  return {
    id: 'mushrooms', object: root, hit,
    onTap() { reaction.trigger(); sound('spores'); sparkles?.emit(at.set(x, 1.4, z), { amount: 16, spread: .6, speed: .5, size: .07, life: 1.8, tint: 0xfff2c0 }); },
    update(dt) {
      reaction.update(dt);
      const calm = reducedMotion?.() ? .4 : 1;
      bounce = bounce.map((b, k) => ease(b, t0 >= 0 ? pulse((t0 - k * .1) * 2.5) : 0, dt, 9, 4));
      for (const { m, k } of shrooms) m.scale.set(1 + bounce[k] * .15 * calm, 1 - bounce[k] * .2 * calm, 1 + bounce[k] * .15 * calm);
    },
    reset() { reaction.reset(); t0 = -1; bounce = bounce.map(() => 0); },
  };
}

/**
 * A little stream winding across the forest floor (`path(t)` gives points) between sandy
 * banks, with stepping stones and reeds. Tap: a small fish jumps out in an arc and splashes back.
 */
export function createStream({ THREE, scene, sound = () => {}, sparkles, reducedMotion }, { path, width = 1.3, fishAt = .55 }) {
  const root = addGroup(THREE, scene, 'Stream'), paint = painted(THREE);
  const n = 60, sides = Array.from({ length: n + 1 }, (_, i) => {
    const [x, z] = path(i / n), [ax, az] = path(Math.max(0, i / n - .01)), [bx, bz] = path(Math.min(1, i / n + .01)), d = Math.hypot(bx - ax, bz - az);
    return { x, z, nx: (bz - az) / d, nz: -(bx - ax) / d };
  });
  const ribbon = (bands, name, material) => { // bands: [offset across, height, colour]
    const positions = [], colors = [], index = [], c = new THREE.Color(), m = bands.length;
    sides.forEach(({ x, z, nx, nz }, i) => bands.forEach(([off, y, color], k) => {
      const wander = k === 0 || k === m - 1 ? Math.sin(i * 1.3 + k) * .1 : 0;
      positions.push(x + nx * (off + wander), y, z + nz * (off + wander)); c.set(color); colors.push(c.r, c.g, c.b);
      if (i && k) { const a = (i - 1) * m + k - 1, b = a + m; index.push(a, b, a + 1, a + 1, b, b + 1); }
    }));
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3)); geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); geometry.setIndex(index); geometry.computeVertexNormals();
    return put(THREE, root, geometry, material, name, false);
  };
  const w = width / 2;
  ribbon([[-w - .42, .004, 0x8a9448], [-w - .16, .05, 0xc8ac72], [-w + .06, .015, 0x9a7c50], [w - .06, .015, 0x9a7c50], [w + .16, .05, 0xc8ac72], [w + .42, .004, 0x8a9448]], 'Stream ground', painted(THREE, { side: THREE.DoubleSide }));
  ribbon([[-w, .034, 0xb8e8f0], [-w * .7, .034, 0x62b8d4], [0, .034, 0x3a90ba], [w * .7, .034, 0x62b8d4], [w, .034, 0xb8e8f0]], 'Stream water', painted(THREE, { side: THREE.DoubleSide, transparent: true, opacity: .88 }));
  const shine = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .35, depthWrite: false });
  const glints = scatter(THREE, root, new THREE.CircleGeometry(.5, 8).rotateX(-Math.PI / 2), shine, Array.from({ length: 26 }, () => [0, 0, 0]), 'Water glints');
  glints.raycast = () => {};
  const reeds = [], stones = [];
  for (let i = 2; i < n; i += 4) for (const s of [-1, 1]) {
    const p = sides[i], off = s * (w + .2 + (i % 3) * .08);
    (i % 8 === 2 ? reeds : stones).push(i % 8 === 2 ? [p.x + p.nx * off, 0, p.z + p.nz * off, .8 + (i % 5) * .12, i * 1.9] : [p.x + p.nx * off, .05, p.z + p.nz * off, [.16 + (i % 3) * .05, .11, .14], i, s > 0 ? 0xb4ae9c : 0x989c92]);
  }
  for (const t of [.3, .33, .36]) { const [sx, sz] = path(t); stones.push([sx + (t - .33) * 8, .07, sz, [.34, .13, .28], t * 40, 0xc0baa6]); } // stepping stones
  scatter(THREE, root, lobeGeometry(THREE, 2.3, 1), new THREE.MeshLambertMaterial({ color: 0xffffff }), stones, 'Stream stones');
  scatter(THREE, root, paintedGeometry(THREE, [
    ...Array.from({ length: 6 }, (_, k) => ({ geometry: leafGeometry(THREE, .7 + (k % 3) * .12, .05).rotateX(.12 + (k % 2) * .16), color: 0x9ab850, low: 0x4a7834, at: [Math.sin(k * 2) * .06, 0, Math.cos(k * 2) * .06], turn: [0, k * 1.1, 0] })),
    ...[0, 1].flatMap(k => [{ geometry: new THREE.CylinderGeometry(.01, .012, .85, 4), color: 0x7a9a42, at: [k * .1 - .05, .42, 0] }, { geometry: new THREE.CapsuleGeometry(.03, .14, 3, 7), color: 0x7a4a2a, at: [k * .1 - .05, .9, 0] }])]), painted(THREE, { side: THREE.DoubleSide }), reeds, 'Reeds');
  // The fish.
  const [fx, fz] = path(fishAt);
  const fish = addGroup(THREE, root, 'Fish', fx, 0, fz);
  put(THREE, fish, paintedGeometry(THREE, [
    { geometry: strandGeometry(THREE, [[0, 0, .23], [0, .005, .14], [0, .01, .02], [0, 0, -.12], [0, 0, -.2]], [.02, .075, .1, .05, .02], { sides: 10 }), color: 0xf69a3e, low: 0xffe0a8, size: [.8, 1.15, 1] },
    ...[.6, 2.55].map(a => ({ geometry: leafGeometry(THREE, .16, .09).rotateY(Math.PI / 2), color: 0xf2702c, at: [0, 0, -.19], turn: [-a, 0, 0] })),
    { geometry: leafGeometry(THREE, .12, .12).rotateY(Math.PI / 2), color: 0xf2702c, at: [0, .09, .02], turn: [-.7, 0, 0] },
    ...[-1, 1].flatMap(s => [{ geometry: new THREE.IcosahedronGeometry(.024, 1), color: 0xffffff, at: [s * .05, .03, .15] }, { geometry: new THREE.IcosahedronGeometry(.014, 1), color: 0x1a1a1a, at: [s * .065, .032, .16] }])]), painted(THREE, { side: THREE.DoubleSide }), 'Fish body');
  fish.visible = false;
  const rings = [0, 1].map(k => { const ring = put(THREE, root, new THREE.RingGeometry(.8, 1, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xe8fbff, transparent: true, opacity: 0, depthWrite: false }), 'Ripple', false); ring.raycast = () => {}; ring.position.set(fx - .5 + k, .045, fz); ring.visible = false; return ring; });
  const hit = createHitBox(THREE, root, { radius: 1.1, y: .2, name: 'stream hit area' });
  hit.position.set(fx, 0, fz);
  const at = new THREE.Vector3(), spot = new THREE.Object3D(), FLIGHT = .36; // of 2 s: a natural little leap
  let leap = -1, clock = 0, splashed = false;
  const splash = dx => sparkles?.emit(at.set(fx + dx, .2, fz), { amount: 12, spread: .25, speed: .9, size: .07, life: .8, tint: 0xd0f0ff });
  const reaction = createTapReaction({ duration: 2, variations: 1, apply(t) { leap = t; }, rest() { leap = -1; } });
  return {
    id: 'stream', object: root, hit,
    onTap() { reaction.trigger(); sound('fish'); splashed = false; splash(-.5); },
    update(dt) {
      reaction.update(dt);
      clock += dt * (reducedMotion?.() ? .4 : 1);
      for (let i = 0; i < 26; i++) { // light slides along with the water
        const t = (i / 26 + clock * .012) % 1, [gx, gz] = path(t), [hx, hz] = path(Math.min(1, t + .01)), size = Math.sin(t * Math.PI) ** .2 * (.6 + .4 * Math.sin(clock * 2 + i * 2.1));
        spot.position.set(gx + Math.sin(i * 2.7) * w * .7, .046, gz); spot.rotation.y = Math.atan2(hx - gx, hz - gz); spot.scale.set(.05 * size + .001, 1, .5 * size + .001); spot.updateMatrix();
        glints.setMatrixAt(i, spot.matrix);
      }
      glints.instanceMatrix.needsUpdate = true;
      const arc = leap >= 0 ? Math.min(1, leap / FLIGHT) : 0;
      fish.visible = leap >= 0 && leap < FLIGHT;
      fish.position.set(fx - .5 + arc, 4 * arc * (1 - arc) * (reducedMotion?.() ? .4 : .75), fz);
      fish.rotation.set((arc - .5) * 2, Math.PI / 2, 0, 'YXZ');
      rings.forEach((ring, k) => {
        const age = leap < 0 ? 1 : (leap - k * FLIGHT) / .4;
        ring.visible = age > 0 && age < 1; ring.scale.setScalar(.1 + Math.max(0, age) * .5); ring.material.opacity = .6 * (1 - Math.min(1, Math.max(0, age)));
      });
      if (leap >= FLIGHT && !splashed) { splashed = true; splash(.5); }
    },
    reset() { reaction.reset(); leap = -1; fish.visible = false; },
  };
}

/**
 * A doe: a gentle deer grazing. Tap: she lifts her head and flicks her ears, or
 * gives a little hop with her white tail up.
 */
export function createDeer({ THREE, scene, sound = () => {}, reducedMotion }, { x, z, yaw = 0 }) {
  const root = addGroup(THREE, scene, 'Deer', x, 0, z, yaw), paint = painted(THREE, { side: THREE.DoubleSide });
  const fur = 0xc88c52, deep = 0x9a6436, light = 0xf8e6c4, dark = 0x33241c;
  const body = addGroup(THREE, root, 'Deer body', 0, 0, 0), ball = (r, detail = 2) => new THREE.IcosahedronGeometry(r, detail);
  const strand = (points, radii, sides = 10, flat = 1) => strandGeometry(THREE, points, radii, { sides, flat });
  const spots = Array.from({ length: 12 }, (_, k) => { const s = k % 2 ? 1 : -1, pz = -.5 + Math.floor(k / 2) * .16, a = .5 + (k % 3) * .28; return { geometry: ball(.032, 1), color: light, at: [s * Math.sin(a) * .262, 1.04 + Math.cos(a) * .275, pz], size: [.8, .8, 1] }; });
  const torso = put(THREE, body, paintedGeometry(THREE, [
    { geometry: strand([[0, 1.06, -.74], [0, 1.08, -.62], [0, 1.04, -.38], [0, 1, 0], [0, 1.02, .3], [0, 1.1, .52], [0, 1.18, .62]], [.05, .2, .275, .26, .275, .22, .12], 14), color: fur, low: 0xe8c898 }, ...spots]), paint, 'Deer torso');
  const legs = [[-.14, .4, 0], [.14, .4, 1], [-.15, -.5, 1], [.15, -.5, 0]].map(([lx, lz, pair]) => {
    const leg = addGroup(THREE, body, 'Deer leg', lx, .95, lz), back = lz < 0;
    put(THREE, leg, paintedGeometry(THREE, [
      { geometry: strand(back ? [[0, .08, .04], [0, -.15, .05], [0, -.42, -.07], [0, -.68, -.01], [0, -.9, .01]] : [[0, .08, 0], [0, -.18, .01], [0, -.45, .02], [0, -.7, 0], [0, -.9, .01]], back ? [.13, .11, .05, .036, .04] : [.1, .08, .045, .034, .038], 9), color: fur, low: deep },
      { geometry: strand([[0, -.86, .01], [0, -.94, .045]], [.042, .052], 8), color: dark }]), paint, 'Deer leg shape');
    return { leg, pair, back };
  });
  const tail = addGroup(THREE, body, 'Deer tail', 0, 1.14, -.7);
  put(THREE, tail, paintedGeometry(THREE, [{ geometry: strand([[0, .02, 0], [0, -.02, -.07], [0, -.14, -.09], [0, -.2, -.08]], [.03, .06, .05, .005], 8, .6), color: light }]), paint, 'Deer tail shape');
  const neck = addGroup(THREE, body, 'Deer neck', 0, 1.14, .5);
  put(THREE, neck, paintedGeometry(THREE, [{ geometry: strand([[0, -.06, -.06], [0, .14, .04], [0, .38, .1], [0, .58, .14]], [.19, .145, .1, .09], 12), color: fur, low: fur }, { geometry: strand([[0, -.04, .1], [0, .16, .15], [0, .36, .19]], [.1, .07, .03], 8), color: light }]), paint, 'Deer neck shape');
  const head = addGroup(THREE, neck, 'Deer head', 0, .62, .16);
  put(THREE, head, paintedGeometry(THREE, [
    { geometry: strand([[0, .02, -.14], [0, .03, -.05], [0, .01, .08], [0, -.04, .2], [0, -.07, .3], [0, -.07, .34]], [.06, .13, .125, .078, .062, .03], 12), color: fur, low: 0xe8c898 },
    { geometry: ball(.04), color: dark, at: [0, -.045, .335], size: [1.1, .8, .7] },
    ...[-1, 1].flatMap(s => [{ geometry: ball(.036), color: light, at: [s * .1, .035, .09], size: [.6, 1.3, 1.3] }, { geometry: ball(.033), color: dark, at: [s * .112, .035, .1], size: [.6, 1.1, 1.1] }, { geometry: ball(.009, 1), color: 0xffffff, at: [s * .13, .05, .112] }, { geometry: strand([[s * .088, .1, .06], [s * .118, .085, .1], [s * .1, .07, .145]], [.006, .01, .004], 5), color: dark }])]), paint, 'Deer head shape');
  const ears = [-1, 1].map(s => { const ear = addGroup(THREE, head, 'Deer ear', s * .09, .1, -.05); put(THREE, ear, paintedGeometry(THREE, [{ geometry: leafGeometry(THREE, .24, .13), color: fur, low: deep, turn: [0, 0, -s * .95] }, { geometry: leafGeometry(THREE, .19, .08), color: 0xf2c0a0, at: [0, .01, .012], turn: [0, 0, -s * .95] }]), paint, 'Deer ear shape'); return { ear, s }; });
  const hit = createHitBox(THREE, root, { radius: .85, y: 1, name: 'deer hit area' });
  let clock = x + z, graze = 0, w = { look: 0, hop: 0 }, want = { ...w };
  const reaction = createTapReaction({ duration: 2.2, variations: 2,
    apply(t, v) { want = { look: v ? 0 : hold(t, 0, .8), hop: v ? Math.sin(Math.PI * Math.min(1, t / .3)) : 0 }; },
    rest() { want = { look: 0, hop: 0 }; } });
  return {
    id: 'deer', root, object: root, hit,
    get busy() { return reaction.active; },
    onTap() { const v = reaction.trigger(); sound(v ? 'hop' : 'deer'); },
    update(dt) {
      reaction.update(dt);
      for (const key of Object.keys(w)) w[key] = ease(w[key], want[key], dt, 9);
      const calm = reducedMotion?.() ? .4 : 1;
      clock += dt;
      // Idle: grazing (head down), lifting it now and then to look round.
      graze = ease(graze, (Math.sin(clock * .45) > -.2 ? 1 : 0) * (1 - w.look) * (1 - w.hop), dt, 2, .8);
      neck.rotation.x = 1.5 * graze - .2 * w.look + Math.sin(clock * 3.4) * .03 * graze * calm;
      head.rotation.set(.35 * graze, Math.sin(clock * .7) * .3 * (1 - graze) * calm, .18 * w.look);
      torso.scale.set(1 + Math.sin(clock * 1.7) * .012 * calm, 1, 1); // breathing
      for (const { ear, s } of ears) ear.rotation.z = s * (Math.sin(clock * 6) * .25 * w.look + .1 + .2 * Math.max(0, Math.sin(clock * .9 + s) - .93) * 14 * calm * .1);
      for (const { leg, pair, back } of legs) leg.rotation.x = w.hop * (back ? .55 : -.6) * calm + (pair ? .03 : -.03) * graze; // gathered under her, then stretched out
      body.position.y = w.hop * .4 * calm;
      body.rotation.x = -w.hop * .12;
      tail.rotation.x = 1.9 * Math.max(w.hop, w.look * .5) + Math.max(0, Math.sin(clock * .8) - .9) * 4 * Math.sin(clock * 16) * calm;
    },
    reset() { reaction.reset(); for (const key of Object.keys(w)) w[key] = want[key] = 0; graze = 0; },
  };
}
