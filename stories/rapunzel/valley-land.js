import { addGroup } from '../../core/geometry.js';
import { createPatternGround, distanceToPath, hash2, pickTone, waves } from '../../core/terrain.js';

// The land of the faraway valley (scenes 7 and 9): one patterned floor whose edges rise
// into hills (every triangle has its own colour, no flat patches laid on top), woods on
// the hills, snow-topped mountains, clouds, the valley's own trees, and the grass and
// wild flowers of the meadow. Everything repeated many times is instanced.
const FLAT = 15; // the meadow is level this far from the middle
//   x, z, height, half-width, half-depth
const HILLS = [[-26, -26, 6.4, 12, 9], [0, -36, 8, 13, 9], [28, -20, 5, 9, 8], [33, 12, 6, 11, 11], [6, 35, 6.5, 14, 9], [-31, 15, 5.6, 11, 9]];
// Where the sun stands low (scene 7 in the west, scene 9 in the east): no woods there.
const SUN_GAPS = [[[0, 0], [-46, -23]], [[0, 0], [26, -48]]];
const smooth = k => { const t = Math.max(0, Math.min(1, k)); return t * t * (3 - 2 * t); };

/** The height of the land at (x, z): level in the middle, hills all round. */
export function valleyHeight(x, z) {
  const rise = smooth((Math.hypot(x, z) - FLAT) / 9);
  if (!rise) return 0;
  let h = .4 + .3 * Math.sin(x * .23) * Math.cos(z * .27);
  for (const [hx, hz, top, w, d] of HILLS) h += top * Math.exp(-(((x - hx) / w) ** 2) - ((z - hz) / d) ** 2);
  return h * rise;
}

function valleyTint({ lake, cottage, path, worn }) {
  const greens = [0x7f9f48, 0x8aaa50, 0x97b459, 0xa5be64], hills = [0x74924a, 0x7f9c50, 0x8ba658, 0x99ae62];
  const trail = worn ? [0xc2a673, 0xb8996a, 0xccb27e] : [0xa9ae68, 0xb3b26e, 0x9fa862]; // a real path, or only trodden grass
  const wobble = (x, z) => Math.sin(x * 1.3 + z * .7) * .5 + Math.sin(z * 1.9 - x * .4) * .5;
  return (x, z, h) => {
    const shore = Math.hypot((x - lake.x) / (lake.rx + .5), (z - lake.z) / (lake.rz + .5));
    if (shore < 1) return h < .5 ? 0xb5a67c : 0xa99a70; // sand
    if (shore < 1.2 + .06 * wobble(x, z)) return h < .5 ? 0x6b8f42 : 0x749848; // lush grass at the water
    if (Math.hypot(x, z) > FLAT + 2) return h < .06 ? 0xb4b866 : pickTone(hills, waves(x * 1.4, z * 1.4) + (h - .5) * .45);
    const way = distanceToPath(path, x, z);
    if (way < .5 + .14 * wobble(x, z)) return pickTone(trail, h);
    if (way < .95 && h < .4) return 0xa3ac62;
    const home = Math.hypot(x - cottage.x, z - cottage.z);
    if (home < 2.9 + .3 * wobble(x, z)) return h < .45 ? 0xa39a62 : 0x94a058; // worn ground round the cottage
    if (h < .03) return 0xf0ead0; // daisies
    if (h < .06) return 0xb9d078; // clover
    return pickTone(greens, waves(x * 1.5, z * 1.5) + (h - .5) * .5);
  };
}

/** Instances of one geometry at `list` of [x, y, z, sx, sy, sz, yaw, colour]. */
export function scatter(THREE, parent, geometry, name, list) {
  const mesh = new THREE.InstancedMesh(geometry, new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }), list.length);
  const matrix = new THREE.Matrix4(), turn = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), color = new THREE.Color();
  list.forEach(([x, y, z, sx, sy, sz, yaw, tone], i) => {
    mesh.setMatrixAt(i, matrix.compose(new THREE.Vector3(x, y, z), turn.setFromAxisAngle(up, yaw), new THREE.Vector3(sx, sy, sz)));
    mesh.setColorAt(i, color.set(tone));
  });
  mesh.name = name;
  mesh.computeBoundingSphere();
  parent.add(mesh);
  return mesh;
}

/** One geometry out of several (each moved into place already). */
export function join(THREE, parts) {
  const flat = parts.map(part => (part.index ? part.toNonIndexed() : part));
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(flat.flatMap(part => [...part.attributes.position.array]), 3));
  geometry.computeVertexNormals();
  return geometry;
}

/** A tuft of four grass blades. */
export function grassTuft(THREE) {
  const blade = (x, z, lean, h) => new THREE.ConeGeometry(.028, h, 3).translate(0, h / 2, 0).rotateZ(lean).translate(x, 0, z);
  return join(THREE, [blade(0, 0, 0, .34), blade(.05, .03, -.35, .27), blade(-.05, -.02, .38, .28), blade(.01, .06, .15, .22)]);
}

/**
 * Builds the land. `layout` gives the lake, the cottage, the `path` ([[x, z], …]), whether
 * it is `worn`, and `open(x, z)`: whether grass and flowers may grow there.
 */
export function createValleyLand(THREE, scene, kit, layout) {
  const { mesh, matte } = kit;
  const land = addGroup(THREE, scene, 'Valley meadow');
  land.add(createPatternGround(THREE, { size: 112, segments: 128, tint: valleyTint(layout), height: valleyHeight, y: -.015, name: 'Valley ground' }));

  // Woods on the hills: round crowns and pointed firs in many greens.
  const round = [], firs = [];
  for (let i = 0; i < 420; i++) {
    const a = i * 2.39996, r = 18.5 + 27 * Math.sqrt((i + .5) / 420), x = Math.cos(a) * r, z = Math.sin(a) * r, h = hash2(x, z);
    if (waves(x * 2.6, z * 2.6) < .5 || SUN_GAPS.some(gap => distanceToPath(gap, x, z) < 5)) continue;
    const size = 1.1 + .8 * h, y = valleyHeight(x, z);
    if (hash2(z, x) < .6) round.push([x, y + size * .95, z, size, size * 1.05, size, h * 6, pickTone([0x5f8042, 0x6d8e48, 0x7c9a4e, 0x8fa354, 0xa8a24e], hash2(x + 3, z))]);
    else firs.push([x, y + size * 1.5, z, size * .8, size * 3.2, size * .8, h * 6, pickTone([0x4a6e48, 0x557a4c, 0x628450], hash2(x + 3, z))]);
  }
  scatter(THREE, land, new THREE.IcosahedronGeometry(1, 1), 'Hill woods', round);
  scatter(THREE, land, new THREE.ConeGeometry(1, 1, 7), 'Hill firs', firs);

  // Far mountains in two hazy layers, the nearer peaks topped with snow.
  for (const [x, z, s, tone] of [[-30, -50, 1, 0x8f93b4], [-14, -56, 1.35, 0x9a9cbc], [4, -54, 1.1, 0x8f93b4], [46, -34, 1, 0x9a9cbc], [54, -10, 1.2, 0x8f93b4],
    [-56, -6, 1.05, 0x9a9cbc], [-52, 26, 1.2, 0x8f93b4], [-22, 54, 1.1, 0x9a9cbc], [20, 56, 1.3, 0x8f93b4], [48, 34, 1.1, 0x9a9cbc]]) {
    const height = 17 * s;
    mesh(new THREE.ConeGeometry(11 * s, height, 7), matte(tone), x, height / 2 - 1, z, 1, 1, 1, land).rotation.y = x;
    mesh(new THREE.ConeGeometry(11 * s * .3, height * .3, 7), matte(0xf0f0f6), x, height * .85 - .95, z, 1.03, 1, 1.03, land).rotation.y = x;
  }

  // Clouds: soft flat-bottomed heaps, all one mesh, drifting together.
  const puffs = [];
  for (const [x, y, z, s] of [[-34, 25, -46, 1], [6, 31, -58, 1.3], [40, 24, -40, 1], [54, 28, 14, 1.2], [8, 27, 56, 1.1], [-52, 29, 24, 1.2]]) {
    for (const [px, py, pr] of [[-4.4, -.3, 2], [-1.8, .5, 2.8], [1.4, .8, 3.1], [4.4, -.1, 2.2]]) puffs.push(new THREE.IcosahedronGeometry(pr * s, 1).scale(1.25, .6, .9).translate(x + px * s, y + py * s, z));
  }
  const cloudMaterial = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x8a8480, fog: false });
  const clouds = new THREE.Mesh(join(THREE, puffs), cloudMaterial);
  clouds.name = 'Clouds';
  scene.add(clouds);

  // Meadow grass in tufts and drifts of wild flowers.
  const tuft = grassTuft(THREE);
  const tufts = [], stems = [], heads = [];
  for (let i = 0; i < 1500; i++) {
    const a = i * 2.39996, r = 14.6 * Math.sqrt((i + .5) / 1500), h = hash2(i, 7), x = Math.cos(a) * r + (h - .5) * .5, z = Math.sin(a) * r + (hash2(7, i) - .5) * .5;
    if (!layout.open(x, z)) continue;
    const drift = waves(x * 3 + 4, z * 3);
    if (drift > .63 && h < .55) {
      const height = .2 + .16 * h, tone = pickTone([0xf2d060, 0xffffff, 0xe87a98, 0xa98ae0], (waves(x * 2 - 9, z * 2) - .2) * 1.7);
      stems.push([x, height / 2, z, .018, height, .018, 0, 0x5f8a44]);
      heads.push([x, height, z, .062, .045, .062, h * 6, tone]);
    } else if (h < .42) tufts.push([x, -.01, z, 1, .75 + h, 1, h * 40, pickTone([0x6d9040, 0x7c9e48, 0x92b056, 0xb0b764], hash2(x, z))]);
  }
  scatter(THREE, land, tuft, 'Grass tufts', tufts);
  scatter(THREE, land, new THREE.BoxGeometry(1, 1, 1), 'Flower stems', stems);
  scatter(THREE, land, new THREE.IcosahedronGeometry(1, 1), 'Wild flower heads', heads);
  return { land, clouds };
}

// --- The valley's own trees -------------------------------------------------------

const trunk = (THREE, h, bottom, top) => new THREE.CylinderGeometry(top, bottom, h, 7);

/** A leaning limb from (0, y, 0) of `tree` outward along angle `a`. */
function limb(THREE, kit, tree, bark, y, a, length, thick) {
  const piece = kit.mesh(new THREE.CylinderGeometry(thick * .55, thick, length, 5).translate(0, length / 2, 0), bark, 0, y, 0, 1, 1, 1, tree);
  piece.rotation.set(Math.sin(a) * .75, 0, -Math.cos(a) * .75);
}

/** A crown of faceted leaf clumps: dark below, light on top. `clumps`: [x, y, z, size]. */
function crown(kit, tree, tones, clumps) {
  const ys = clumps.map(c => c[1]), low = Math.min(...ys), high = Math.max(...ys);
  clumps.forEach(([x, y, z, s], i) => {
    const tone = pickTone(tones, (y - low) / (high - low || 1) * .8 + hash2(x + i, z) * .25);
    kit.mesh(kit.leafClump, kit.matte(tone), x, y, z, s, s * .84, s, tree).rotation.y = i * 1.3;
  });
}

const TREES = {
  // An old broad oak: a thick trunk with roots, limbs and a wide, uneven crown.
  broad(THREE, kit, tree, h) {
    const bark = kit.matte(0x6a5140), w = h * .2;
    kit.mesh(trunk(THREE, h * .55, h * .062, h * .042), bark, 0, h * .27, 0, 1, 1, 1, tree);
    for (let k = 0; k < 4; k++) kit.mesh(kit.facet, bark, Math.cos(k * 1.6) * h * .055, .06, Math.sin(k * 1.6) * h * .055, h * .045, .14, h * .045, tree);
    for (let k = 0; k < 4; k++) limb(THREE, kit, tree, bark, h * .42, k * 1.6 + .5, h * .24, h * .022);
    const clumps = [[0, h * .9, 0, w * .85], [0, h * .68, 0, w * 1.1]];
    for (let k = 0; k < 6; k++) clumps.push([Math.cos(k * 1.05) * w * 1.05, h * (.58 + (k % 2) * .1), Math.sin(k * 1.05) * w * 1.05, w * (.78 + (k % 3) * .08)]);
    for (let k = 0; k < 3; k++) clumps.push([Math.cos(k * 2.1 + .6) * w * .6, h * .81, Math.sin(k * 2.1 + .6) * w * .6, w * .75]);
    crown(kit, tree, [0x55733a, 0x638442, 0x74964a, 0x8aaa56], clumps);
  },
  // A birch: a slim white trunk with dark marks, light leaves in loose tiers.
  birch(THREE, kit, tree, h) {
    kit.mesh(trunk(THREE, h * .9, h * .022, h * .011), kit.matte(0xece6da), 0, h * .45, 0, 1, 1, 1, tree);
    for (let k = 0; k < 7; k++) kit.mesh(kit.box, kit.matte(0x4a4540), Math.cos(k * 2) * h * .014, h * (.08 + k * .065), Math.sin(k * 2) * h * .014, h * .02, .035, h * .02, tree).rotation.y = k;
    const clumps = [[0, h * .97, 0, h * .08]];
    for (let k = 0; k < 9; k++) { const y = .5 + k * .05, out = h * .13 * (1.25 - y * .75); clumps.push([Math.cos(k * 2.4) * out, h * y, Math.sin(k * 2.4) * out, h * (.125 - k * .005)]); }
    crown(kit, tree, [0x86a048, 0x9ab354, 0xb2c063, 0xc8c66e], clumps);
  },
  // A poplar: a tall narrow flame of leaves.
  poplar(THREE, kit, tree, h) {
    kit.mesh(trunk(THREE, h * .3, h * .026, h * .02), kit.matte(0x73614c), 0, h * .14, 0, 1, 1, 1, tree);
    const clumps = [];
    for (let k = 0; k < 9; k++) { const u = k / 8, s = h * (.05 + .062 * Math.sin(Math.PI * (.22 + u * .72))); clumps.push([Math.cos(k * 2.4) * s * .35, h * (.24 + u * .7), Math.sin(k * 2.4) * s * .35, s]); }
    crown(kit, tree, [0x4f7440, 0x5f8646, 0x71974e, 0x86a858], clumps);
  },
  // A wild apple: a short crooked trunk, a low round crown, pink-white blossom.
  apple(THREE, kit, tree, h) {
    const bark = kit.matte(0x6e5442), w = h * .24;
    kit.mesh(trunk(THREE, h * .45, h * .05, h * .034), bark, 0, h * .21, 0, 1, 1, 1, tree).rotation.z = .1;
    for (let k = 0; k < 3; k++) limb(THREE, kit, tree, bark, h * .36, k * 2.1, h * .26, h * .024);
    const clumps = [[0, h * .84, 0, w * .85]];
    for (let k = 0; k < 6; k++) clumps.push([Math.cos(k * 1.05) * w * .95, h * (.6 + (k % 2) * .09), Math.sin(k * 1.05) * w * .95, w * .74]);
    crown(kit, tree, [0x6c8f48, 0x7ea252, 0x93b45e], clumps);
    for (let k = 0; k < 26; k++) {
      const a = k * 2.4, up = -.25 + 1.2 * ((k * .618) % 1), out = Math.sqrt(Math.max(0, 1 - up * up)) * w * 1.62;
      kit.mesh(kit.facet, kit.matte(k % 3 ? 0xfaeef0 : 0xf2bccb), Math.cos(a) * out, h * .66 + up * h * .34, Math.sin(a) * out, .1, .08, .1, tree);
    }
  },
};

/** A tree of the valley, `h` tall. kind: 'broad' | 'birch' | 'poplar' | 'apple'. */
export function addValleyTree(THREE, kit, parent, x, z, h, kind) {
  return addLeafyTree(THREE, kit, parent, x, valleyHeight(x, z) - .03, z, h, kind, `Valley ${kind} tree`);
}

/** The same trees for another scene, on ground of height `y`. */
export function addLeafyTree(THREE, kit, parent, x, y, z, h, kind, name = `${kind} tree`) {
  kit.leafClump ??= new THREE.IcosahedronGeometry(1, 1);
  const tree = addGroup(THREE, parent, name, x, y, z, hash2(x, z) * 6);
  TREES[kind](THREE, kit, tree, h);
  return tree;
}
