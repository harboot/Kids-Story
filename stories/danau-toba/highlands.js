import { addGroup } from '../../core/geometry.js';
import { createGreenery, scatter } from '../../core/greenery.js';
import { addSkyDome, softLayer } from '../../core/sky-dome.js';
import { hash2, pickTone, waves } from '../../core/terrain.js';
import { createFlora } from './flora.js';
import { hillHeight, riverCenter } from './valley.js';

// The valley of the story as one painted landscape: the river in its bed, the meadows, Samosir's
// hill and the mountains all round, which later hold the lake. Everything is one ground mesh, one
// strip of water and instanced plants.
const ease = (v, a, b) => { const u = Math.max(0, Math.min(1, (v - a) / (b - a))); return u * u * (3 - 2 * u); };
export const WATER = -.61, BANK = 2.06; // the river's level; the edge of the bank from the middle of the river

export const MOODS = Object.freeze({
  mist: Object.freeze({ sky: { top: 0x8fbad0, horizon: 0xf6e3c6, sun: { direction: [-9, 4.2, -14], color: 0xfff3cf, glow: 0xffdf9e, size: 5 } }, season: 'dawn',
    grass: [0x8fa85a, 0x9db565, 0x86a257, 0xabbf70], dry: [0xc3b377, 0xb5a468], rock: [0x9c9a94, 0x8a8a88, 0xb0aca2], peak: [0x7f9c96, 0x8ca8a2, 0x9ab4ac], water: [0x7db6b4, 0x8fc4bd, 0x6fa9ac], glint: 0xfff0cc }),
  day: Object.freeze({ sky: { top: 0x5fb0de, horizon: 0xe2f1ea, sun: { direction: [-8, 12, 6], color: 0xfff6d8, glow: 0xffe9a8, size: 4 } }, season: 'day',
    grass: [0x86b04c, 0x94bb55, 0x7aa547, 0xa3c560], dry: [0xc9b56c, 0xb9a660], rock: [0xa39f97, 0x8f8c86, 0xb7b2a6], peak: [0x6f9c78, 0x7fab86, 0x93b99a], water: [0x59aebb, 0x6cbcc4, 0x4b9fb2], glint: 0xffffff }),
});

/** Height of the land `off` units from the middle of the river at (x, z). */
function rise(x, z, off) {
  const far = Math.hypot(x, z), a = Math.atan2(x, z), gap = ease(off, 6, 20);
  const ridge = 8 + 6 * Math.sin(a * 3 + .8) ** 2 + 4.5 * Math.sin(a * 7 + 2) ** 2 + 2.5 * hash2(Math.round(a * 14), 3);
  return hillHeight(x, z) * ease(off, 2.4, 6) + ease(far, 38, 68) * ridge * gap + .35 * ease(off, 5, 14) * waves(x * 3, z * 3);
}
const BED = [[0, -1.3], [1, -1.22], [1.6, -1.05], [1.92, -.72], [BANK, 0]];
/** The ground of the landscape; with `wet` the water counts as ground (for cameras). */
export function landHeight(x, z, { wet = false } = {}) {
  const off = Math.abs(x - riverCenter(z));
  if (off >= BANK) return rise(x, z, off);
  for (let i = 1; i < BED.length; i++) if (off <= BED[i][0]) { const [a, p] = BED[i - 1], [b, q] = BED[i], y = p + (q - p) * (off - a) / (b - a); return wet ? Math.max(WATER, y) : y; }
  return 0;
}
export const riverGround = (x, z) => landHeight(x, z, { wet: true });
/** x of the bank, `off` units outside the edge of the water on the left (-1) or right (1) side. */
export const bankX = (z, off = 0, side = -1) => riverCenter(z) + side * (BANK + off);

const COLUMNS = [1, 1.6, 1.92, BANK, 2.4, 2.9, 3.5, 4.2, 5, 6, 7.2, 8.6, 10.2, 12, 14, 16.5, 19.5, 23, 27, 32, 38, 45, 53, 62, 76];
const offsets = [...COLUMNS.map(o => -o).reverse(), 0, ...COLUMNS];
const rows = (() => { const list = []; for (let z = -14; z <= 14; z += .8) list.push(z); for (let z = 15.2, step = 1.2; z < 76; z += step *= 1.13) { list.push(z); list.unshift(-z); } return list; })();

function createLand(THREE, parent, mood, path) {
  const points = [], colors = [], tone = new THREE.Color(), grid = rows.map((z, r) => offsets.map((o, c) => {
    const inner = Math.abs(o) > 2.1 && Math.abs(o) < 70, size = inner ? Math.min(1.6, .18 * Math.abs(o)) : 0, px = riverCenter(z) + o + (hash2(c, r) - .5) * size * .7, pz = z + (inner ? (hash2(r + 3, c) - .5) * .5 : 0);
    return [px, landHeight(px, pz), pz];
  }));
  const shade = (x, y, z, h, steep) => {
    const off = Math.abs(x - riverCenter(z)), far = Math.hypot(x, z);
    if (off < 1.75) return h > .5 ? 0x7d7458 : 0x8a8062;
    if (off < 2.02) return h > .5 ? 0x8a6a48 : 0x9a7752;
    if (path?.(x, z)) return h > .5 ? 0xc9a673 : 0xbb9866;
    if (off < 2.55) return h > .6 ? 0xc2ab78 : h > .25 ? 0xae9a68 : pickTone(mood.grass, h * 4);
    if (far > 34 && y > 2.5) return steep > .62 && h > .45 ? pickTone(mood.rock, (h - .45) / .55) : pickTone(mood.peak, h);
    const drift = waves(x * 2, z * 2);
    return drift > .72 && h > .35 ? pickTone(mood.dry, h) : pickTone(mood.grass, .55 * h + .45 * drift);
  };
  const face = (a, b, c) => {
    const x = (a[0] + b[0] + c[0]) / 3, y = (a[1] + b[1] + c[1]) / 3, z = (a[2] + b[2] + c[2]) / 3, rise = Math.max(a[1], b[1], c[1]) - Math.min(a[1], b[1], c[1]);
    tone.setHex(shade(x, y, z, hash2(x * 1.7, z * 1.3), rise / 6)); points.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) colors.push(tone.r, tone.g, tone.b);
  };
  for (let r = 1; r < rows.length; r++) for (let c = 1; c < offsets.length; c++) { const a = grid[r - 1][c - 1], b = grid[r - 1][c], d = grid[r][c - 1], e = grid[r][c]; if ((r + c) % 2) { face(a, d, b); face(b, d, e); } else { face(a, d, e); face(a, e, b); } }
  const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); geometry.computeVertexNormals();
  const land = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); land.name = 'Valley ground'; parent.add(land);
}

function createRiver(THREE, parent, mood, level) {
  const points = [], colors = [], tone = new THREE.Color(), across = [-2.04, -1.2, -.4, .4, 1.2, 2.04], spot = (r, c) => [riverCenter(rows[r]) + across[c], level, rows[r]];
  for (let r = 1; r < rows.length; r++) for (let c = 1; c < across.length; c++) for (const tri of [[spot(r - 1, c - 1), spot(r, c - 1), spot(r - 1, c)], [spot(r - 1, c), spot(r, c - 1), spot(r, c)]]) { tone.setHex(pickTone(mood.water, hash2(tri[0][0] * 3 + tri[2][0], tri[0][2]))); for (const p of tri) { points.push(...p); colors.push(tone.r, tone.g, tone.b); } }
  const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); geometry.computeVertexNormals();
  const water = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: .86 })); water.name = 'River water'; parent.add(water);
  // Glints that drift with the stream.
  const n = 46, glints = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: mood.glint, transparent: true, opacity: .62, depthWrite: false }), n), dummy = new THREE.Object3D(); glints.name = 'River glints'; glints.frustumCulled = false; parent.add(glints);
  const update = time => {
    for (let i = 0; i < n; i++) {
      const z = -20 + (i * 1.37 + time * .42) % 34, edge = Math.min(1, (z + 20) / 3, (14 - z) / 3), size = Math.max(.001, edge * (.6 + .4 * Math.sin(time * 1.4 + i * 2)));
      dummy.position.set(riverCenter(z) + 1.65 * Math.sin(i * 2.41), level + .012, z); dummy.rotation.y = .19 * Math.cos(z * .19); dummy.scale.set(.035 * size, .004, (.16 + .1 * (i % 3)) * size); dummy.updateMatrix(); glints.setMatrixAt(i, dummy.matrix);
    }
    glints.instanceMatrix.needsUpdate = true;
  };
  update(0);
  return update;
}

/**
 * The landscape in a `mood`. `clear(x, z)` keeps plants away, `path(x, z)` paints a footpath,
 * `plants` adds to the flora ({ palm: [[x, z, size]], … }), `fog` is the amount of drifting mist.
 */
export function createHighlands(THREE, scene, { mood: key = 'day', level = WATER, clear = () => false, path, plants = {}, near = [], mist = 0, trees = 170, tufts = 1700, stones = 46 } = {}) {
  const mood = MOODS[key], group = addGroup(THREE, scene, 'Highlands'), off = (x, z) => Math.abs(x - riverCenter(z));
  addSkyDome(THREE, scene, mood.sky); createLand(THREE, group, mood, path); const flow = createRiver(THREE, group, mood, level);
  const free = (x, z) => off(x, z) > 2.25 && !clear(x, z) && !path?.(x, z);
  createGreenery(THREE, group, { season: mood.season, open: free, trees: (x, z) => off(x, z) > 4.2 && !clear(x, z), from: 13, to: 46, count: trees, tufts, reach: 22, pines: .34, poplars: .1, hills: false, height: landHeight, near });
  const flora = { palm: [], bamboo: [], banana: [], reed: [], fern: [] };
  for (let i = 0; i < 34; i++) { const z = -26 + i * 1.5, side = i % 2 ? 1 : -1, x = bankX(z, .02 + .3 * hash2(i, 1), side); if (!clear(x, z)) flora.reed.push([x, z, .75 + .5 * hash2(i, 5)]); }
  for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 6 + 15 * Math.sqrt((i + .5) / 40), x = Math.sin(a) * r, z = Math.cos(a) * r; if (free(x, z)) flora.fern.push([x, z, .7 + .6 * hash2(i, 2)]); }
  for (let i = 0; i < 26; i++) { const a = i * 2.4 + 1, r = 14 + 22 * Math.sqrt((i + .5) / 26), x = Math.sin(a) * r, z = Math.cos(a) * r; if (off(x, z) > 4 && !clear(x, z)) flora[i % 3 ? 'palm' : 'bamboo'].push([x, z, i % 3 ? 6 + 2 * hash2(i, 4) : 5 + hash2(i, 4)]); }
  for (const [kind, list] of Object.entries(plants)) flora[kind].push(...list);
  createFlora(THREE, group, flora, landHeight);
  const rocks = [];
  for (let i = 0; i < stones; i++) { const z = -22 + i * .9, side = hash2(i, 7) > .5 ? 1 : -1, wet = hash2(i, 9) > .55, x = bankX(z, wet ? -.5 - .4 * hash2(i, 3) : .12 + .5 * hash2(i, 3), side), s = .12 + .22 * hash2(i, 2) ** 2; if (!clear(x, z)) rocks.push([x, wet ? level : 0, z, s * 1.3, s * .8, s, i, pickTone(mood.rock, hash2(i, 6))]); }
  scatter(THREE, group, new THREE.IcosahedronGeometry(1, 0), 'River stones', rocks);
  const puffs = [];
  if (mist) { const layer = softLayer(THREE, 0xfff6e6, .5), plane = new THREE.PlaneGeometry(1, 1); for (let i = 0; i < mist; i++) { const puff = new THREE.Mesh(plane, layer); puff.name = 'Morning mist'; puff.scale.set(9 + i % 3 * 2.5, 1.5 + .5 * (i % 2), 1); group.add(puff); puffs.push(puff); } }
  let time = 0;
  const update = dt => { time += dt; flow(time); puffs.forEach((puff, i) => { const z = -5.5 - i * 3.4; puff.position.set(riverCenter(z) + 1.6 * Math.sin(i * 2.3 + time * .07), level + .85 + .2 * (i % 3), z); }); };
  update(0);
  return { group, update, reset() { time = 0; update(0); } };
}
