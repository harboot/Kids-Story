import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { hash2, pickTone, waves } from '../../core/terrain.js';

// The green round every outdoor place of the story: long grass, wild flowers, bushes, three
// kinds of trees and two ridges of hills at the horizon. Everything is instanced and painted,
// so a whole landscape costs about eight draw calls.
const TAU = Math.PI * 2;
/** Colours by the time of day: blades, leaves (multiplied with the tree's own greens), the two ridges. */
export const SEASONS = Object.freeze({
  day: Object.freeze({ blades: [0x7ca544, 0x94b854, 0xa9c863, 0x86ae4c], leaves: [0xffffff, 0xe4edcf, 0xf7ecc8, 0xd4e4c8], ridges: [0x8fbf86, 0xa9cfc0], flowers: [0xffffff, 0xf6cf62, 0xf3a6b4, 0xc9a2e0, 0xef8a6a] }),
  dusk: Object.freeze({ blades: [0x4c7a62, 0x5c8a68, 0x6d9870, 0x456f62], leaves: [0xc8c0d8, 0xb4b8d4, 0xe0c8cc, 0xa8b4cc], ridges: [0x6a5c86, 0x8c7098], flowers: [0xe8dcff, 0xc8b0ec, 0xf4c0c8, 0xffe0a8], ground: [0x4d7266, 0x587e6c, 0x456a63, 0x618671], road: [0xa88c7e, 0xb89a86], pine: [0x2c5660, 0x457a74, 0x6a9a84] }),
  morning: Object.freeze({ blades: [0x7fae5a, 0x98c069, 0xb0cf7c, 0x8ab862], leaves: [0xffffff, 0xf2f4d8, 0xfff0cc, 0xdcecd2], ridges: [0x9cc4a0, 0xbcd8d0], flowers: [0xffffff, 0xffe08a, 0xf8b4c4, 0xd0b0e8], ground: [0x8fbb72, 0x9dc67e, 0x86b26c, 0xa8cf88], road: [0xd9c6a4, 0xe4d4b6], pine: [0x3f7558, 0x5b9468, 0x86b97c] }),
  evening: Object.freeze({ blades: [0x5f8a70, 0x74997a, 0x86a886, 0x557f6c], leaves: [0xd4cce4, 0xc4c8e0, 0xe8d4d4, 0xb8c4d8], ridges: [0x77719a, 0x9a8aae], flowers: [0xf0e4ff, 0xd8c0f0, 0xf4ccd0, 0xffe6b8], ground: [0x66907a, 0x729c82, 0x5d8774, 0x7ea68a], road: [0xb5a49c, 0xc4b2a6], pine: [0x376465, 0x52867c, 0x7aa890] }),
  snow: Object.freeze({ blades: [0xdfe9f2, 0xcfdde9, 0xf2f6fb, 0xb9c9bd], leaves: [0xffffff, 0xf0f5fc, 0xffffff, 0xe6eefa], ridges: [0xc4d4e6, 0xdbe6f2], flowers: [0xffffff, 0xd8e6f6, 0xf6dfe4, 0xfff4d8], ground: [0xf4f8fd, 0xffffff, 0xeaf1fa, 0xf8fbff], road: [0xd6e2ee, 0xdfe8f2], pine: [0x3f6f70, 0xf2f7fc, 0xffffff] }),
});

/** Many copies of one geometry; spots are [x, y, z, sx, sy, sz, turn, colour]. */
export function scatter(THREE, parent, geometry, name, spots, { painted = false, sway = 0 } = {}) {
  const mesh = new THREE.InstancedMesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: painted, flatShading: true }), Math.max(1, spots.length));
  const matrix = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), at = new THREE.Vector3(), size = new THREE.Vector3(), tone = new THREE.Color();
  spots.forEach(([x, y, z, sx, sy, sz, turn, color], i) => { mesh.setMatrixAt(i, matrix.compose(at.set(x, y, z), q.setFromEuler(e.set(sway * Math.sin(i), turn, 0)), size.set(sx, sy, sz))); mesh.setColorAt(i, tone.set(color)); });
  mesh.count = spots.length; mesh.name = name; mesh.computeBoundingSphere(); parent.add(mesh);
  return mesh;
}

const ROUND = [[0, .62, 0, .3], [.17, .5, .06, .2], [-.18, .53, -.04, .21], [.03, .48, -.18, .19], [-.05, .5, .18, .2], [.06, .8, -.02, .2]];
const POPLAR = [[0, .34, 0, .15], [.02, .55, .02, .17], [-.02, .76, -.01, .13], [0, .92, 0, .08]];
/** A tree one unit tall, darker underneath: 'round', 'poplar' or 'pine'. */
export function treeGeometry(THREE, kind = 'round', { detail = 0, greens = [0x4f7f3c, 0x6f9f48, 0x9cc460], bark = 0x7a5638 } = {}) {
  const paint = createPainter(THREE), ball = new THREE.IcosahedronGeometry(1, detail);
  paint.add(new THREE.CylinderGeometry(.022, .045, .45, 6, 1, true).translate(0, .22, 0), bark);
  if (kind === 'pine') [[.3, .26, .36], [.5, .21, .32], [.7, .15, .28], [.86, .09, .22]].forEach(([y, r, h], i) => paint.add(new THREE.ConeGeometry(r, h, 7), (x, py) => (py < 0 ? greens[0] : greens[1]), { at: [0, y, 0], turn: [0, i * .6, 0] }));
  else {
    if (kind === 'round') for (const s of [-1, 1]) paint.add(new THREE.CylinderGeometry(.012, .022, .24, 5, 1, true), bark, { at: [s * .06, .42, 0], turn: [0, 0, -s * .6] });
    for (const [x, y, z, r] of kind === 'poplar' ? POPLAR : ROUND) paint.add(ball, (px, py) => greens[py < -.25 ? 0 : py < .45 ? 1 : 2], { at: [x, y, z], turn: [x * 9, y * 7, 0], scale: [r, r * (kind === 'poplar' ? 1.25 : .85), r] });
  }
  return paint.geometry();
}

/** A ridge of hills all round at the distance `r`, up to `height` tall. */
function ridge(THREE, parent, { r, height, color, seed, low = -2 }) {
  const n = 96, points = [], colors = [], index = [], base = new THREE.Color(color), top = base.clone().multiplyScalar(1.1);
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU, h = height * (.35 + .3 * Math.sin(a * 3 + seed) ** 2 + .25 * Math.sin(a * 7 + seed * 2) ** 2 + .1 * hash2(i, seed));
    for (const [out, y, c] of [[-7, low, base], [0, h, top], [5, low, base]]) { points.push(Math.sin(a) * (r + out), y, Math.cos(a) * (r + out)); colors.push(c.r, c.g, c.b); }
    for (let k = 0; k < 2; k++) { const p = i * 3 + k, q = (i + 1) % n * 3 + k; index.push(p, p + 1, q, q, p + 1, q + 1); }
  }
  const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); geometry.setIndex(index); geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide })); mesh.name = 'Hills'; parent.add(mesh);
}

/**
 * The landscape. `open(x, z)` is true where grass may grow (near the middle), `trees(x, z)` where
 * a tree may stand (beyond `from`), `season` a key of SEASONS, `pines` the share of pines.
 */
export function createGreenery(THREE, scene, { season = 'day', open, trees, from = 19, to = 54, count = 190, near = [], tufts = 1500, reach = 19, pines = .2, poplars = .2, hills = true, tall = 1, height = () => 0 }) {
  const { blades, leaves, ridges, flowers, pine = [0x3c6a44, 0x528256, 0x6c9c60] } = SEASONS[season], land = addGroup(THREE, scene, 'Countryside'), pick = (list, v) => pickTone(list, Math.max(0, Math.min(.999, v)));
  const kinds = { round: [], poplar: [], pine: [] };
  for (let i = 0; i < count; i++) {
    const a = i * 2.39996 + .4 * hash2(i, 4), r = from + (to - from) * Math.sqrt((i + .5) / count), x = Math.sin(a) * r, z = Math.cos(a) * r, h = hash2(i, 9);
    if (!trees(x, z)) continue;
    const kind = h < pines ? 'pine' : h < pines + poplars ? 'poplar' : 'round', s = (kind === 'poplar' ? 6.2 : kind === 'pine' ? 5.4 : 4.6) * (.8 + .5 * hash2(i, 2)) * tall;
    kinds[kind].push([x, height(x, z) - .05, z, s, s * (.9 + .25 * hash2(i, 6)), s, h * 9, pick(leaves, hash2(i, 8))]);
  }
  for (const [x, z, s, kind = 'round'] of near) kinds[kind].push([x, height(x, z) - .05, z, s, s, s, x + z, leaves[0]]);
  for (const kind of ['round', 'poplar', 'pine']) if (kinds[kind].length) scatter(THREE, land, treeGeometry(THREE, kind, { greens: kind === 'pine' ? pine : undefined }), `Trees (${kind})`, kinds[kind], { painted: true });

  const blade = createPainter(THREE), leaf = new THREE.ConeGeometry(.05, 1, 3, 1, true).translate(0, .5, 0);
  for (const [a, tilt, s] of [[0, .16, 1], [2.1, .38, .78], [4.2, .34, .86], [5.4, .55, .6]]) blade.add(leaf, (x, y) => (y < .2 ? 0xb9c89a : 0xffffff), { at: [Math.sin(a) * .05, 0, Math.cos(a) * .05], turn: [tilt, a, 0], scale: [1, s, 1] });
  const bloom = createPainter(THREE), petal = new THREE.OctahedronGeometry(1, 0); bloom.add(new THREE.ConeGeometry(.02, 1, 3, 1, true).translate(0, .5, 0), 0x6f9a50);
  for (let k = 0; k < 5; k++) bloom.add(petal, 0xffffff, { at: [Math.sin(k * TAU / 5) * .15, 1, Math.cos(k * TAU / 5) * .15], turn: [.25, k * TAU / 5, 0], scale: [.085, .05, .11] });
  bloom.add(petal, 0xf3c04a, { at: [0, 1.04, 0], scale: [.075, .06, .075] });
  const grass = [], wild = [], bushes = [];
  for (let i = 0; i < tufts; i++) {
    const a = i * 2.39996, r = 1.5 + reach * Math.sqrt((i + .5) / tufts), x = Math.sin(a) * r + hash2(i, 1) - .5, z = Math.cos(a) * r + hash2(1, i) - .5, h = hash2(i, 7);
    if (!open(x, z)) continue;
    const drift = waves(x * 4 + 9, z * 4), y = height(x, z);
    if (drift > .6 && h < .42) { const s = .2 + .3 * h; wild.push([x, y, z, s * 1.1, s, s * 1.1, h * 6, pick(flowers, (waves(x * 2 - 9, z * 2) - .2) * 1.7)]); }
    else { const s = .15 + .22 * h * (r > 7 ? 1.3 : 1); grass.push([x, y - .01, z, .9, s, .9, h * 6, pick(blades, hash2(7, i))]); }
  }
  for (let i = 0; i < 90; i++) { const a = i * 2.39996 + 1, r = from - 2 + 22 * Math.sqrt((i + .5) / 90), x = Math.sin(a) * r, z = Math.cos(a) * r, s = .5 + .7 * hash2(i, 3); if (trees(x, z)) bushes.push([x, height(x, z) + s * .35, z, s * 1.2, s * .8, s, i, pick(blades, hash2(i, 5))]); }
  scatter(THREE, land, blade.geometry(), 'Grass tufts', grass, { painted: true }); scatter(THREE, land, bloom.geometry(), 'Wild flowers', wild, { painted: true }); scatter(THREE, land, new THREE.IcosahedronGeometry(1, 1), 'Bushes', bushes);
  if (hills) { ridge(THREE, land, { r: 78, height: 9, color: ridges[1], seed: 2 }); ridge(THREE, land, { r: 62, height: 5.5, color: ridges[0], seed: 5 }); }
  return land;
}
