import { createPainter } from '../../core/painter.js';
import { smooth } from '../../core/story-timeline.js';
import { TAU, chance, createInstances } from './props.js';

// The land round the magician's hideout (scene 9): the sand hills, the great gate of the old
// temple with its stairs and stone guards, an oasis with a pool, fallen columns and rocks, rugs
// and small magic things on the floor, and torches. Still things are painted into one mesh.
// On the temple floor everything stays under .45; the front (z > 6.2) stays under 1.1.

/** The height of the sand `r` from the middle: flat round the temple, then rolling hills. */
const duneHeight = (a, r) => -.3 + (r < 30 ? 0 : (1 - Math.exp(-(r - 30) / 16)) * (4.6 + 3 * Math.sin(a * 5 + r * .06) + 2.2 * Math.sin(a * 8 - r * .11 + 1)));
const TORCHES = Object.freeze([[-4.6, -12.3], [4.6, -12.3], [-11.9, -5.6], [12, -5.4]]), turned = (a, r) => [Math.sin(a) * r, Math.cos(a) * r];

function addDunes(THREE, parent) {
  const corners = [], colors = [], tint = new THREE.Color(), low = new THREE.Color(0xa07c6c), high = new THREE.Color(0xd8a888), around = 90, rings = 32, far = i => 27.5 + 84 * (i / rings) ** 1.25;
  const at = (i, j) => { const a = j / around * TAU, r = far(i), [x, z] = turned(a, r); return [x, duneHeight(a, r), z]; };
  for (let i = 0; i < rings; i++) for (let j = 0; j < around; j++) for (const three of [[at(i, j), at(i + 1, j), at(i + 1, j + 1)], [at(i, j), at(i + 1, j + 1), at(i, j + 1)]]) { tint.copy(low).lerp(high, Math.max(0, Math.min(1, .15 + .08 * (three[0][1] + three[1][1]) * .5 + .2 * chance(i * around + j)))); for (const p of three) { corners.push(...p); colors.push(tint.r, tint.g, tint.b); } }
  const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(corners, 3)); geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); geometry.computeVertexNormals();
  const sand = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); sand.name = 'Night sand'; parent.add(sand);
}

export function addHideoutLand(THREE, parent) {
  addDunes(THREE, parent);
  const paint = createPainter(THREE), cube = new THREE.BoxGeometry(1, 1, 1), ball = new THREE.IcosahedronGeometry(1, 1), bead = new THREE.IcosahedronGeometry(1, 0), pipe = new THREE.CylinderGeometry(.92, 1, 1, 10).translate(0, .5, 0), lying = new THREE.CylinderGeometry(1, 1, 1, 10).rotateZ(Math.PI / 2), blade = new THREE.ConeGeometry(.5, 1, 4).translate(0, .5, 0), disc = new THREE.CylinderGeometry(1, 1, 1, 18);
  const STONE = [0xd8c4a8, 0xc4ae98, 0xe6d4b8], ROCK = [0x9a7a78, 0xb08c7c, 0x86686e], TEAL = 0x3a9a98, GOLD = 0xe8b03c, LEAF = [0x4a9a68, 0x5cb070, 0x3c8660], put = (shape, color, at, scale, turn) => paint.add(shape, color, { at, scale, turn });
  // The great gate behind the chair: wide steps, two towers of blocks, and carved signs.
  for (let i = 0; i < 4; i++) put(cube, STONE[i % 3], [0, .1 + i * .28, -17.2 - i * .75], [11 - i * .9, .3, 4.4 - i * .7]);
  for (const s of [-1, 1]) { for (let y = 0; y < 9; y++) for (let n = 0; n < 2; n++) { if (y === 8 && (n + s) % 2 === 0) continue; put(cube, STONE[(y + n * 2 + 1) % 3], [s * (4.5 + (n - .5) * (1.9 - y * .07)), 1.2 + y * 1.02, -21], [1.9 - y * .07, 1, 3 - y * .12], [0, .03 * (chance(y * 3 + n) - .5), 0]); } for (let y = 0; y < 4; y++) { put(cube, y % 2 ? GOLD : TEAL, [s * 4.5, 2.3 + y * 1.7, -19.42 - y * .1], [.72, .72, .16], [0, 0, Math.PI / 4]); put(bead, 0xfff0c8, [s * 4.5, 2.3 + y * 1.7, -19.3 - y * .1], [.18, .18, .1]); } }
  put(cube, STONE[2], [0, 9.9, -21], [13, 1.2, 2.6], [0, 0, .025]); put(cube, GOLD, [0, 10.6, -21], [13.4, .24, 2.8], [0, 0, .025]); put(disc, GOLD, [0, 9.9, -19.64], [1, .14, 1], [Math.PI / 2, 0, 0]); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; put(blade, GOLD, [Math.sin(a) * 1.02, 9.9 + Math.cos(a) * 1.02, -19.66], [.3, .55, .1], [0, 0, -a]); } put(disc, 0x2a5a7a, [0, 9.9, -19.58], [.6, .1, .6], [Math.PI / 2, 0, 0]);
  put(cube, 0x24304e, [0, 5.2, -22.6], [7, 8.6, .4]);
  // Two stone cats sit at both sides of the steps.
  for (const s of [-1, 1]) { const x = s * 7.3, z = -16.4; put(cube, STONE[1], [x, .5, z], [2.2, 1.1, 3]); put(ball, STONE[2], [x, 1.9, z - .4], [.8, 1, 1]); put(ball, STONE[2], [x, 3.1, z + .25], [.66, .64, .62]); for (const e of [-1, 1]) { put(blade, STONE[1], [x + e * .36, 3.45, z + .2], [.42, .62, .24]); put(pipe, STONE[2], [x + e * .36, 1.05, z + .75], [.2, 1.1, .2]); put(ball, STONE[0], [x + e * .36, 1.12, z + .95], [.26, .16, .36]); put(bead, TEAL, [x + e * .24, 3.18, z + .84], [.1, .12, .06]); } put(cube, GOLD, [x, 2.55, z + .1], [1.15, .2, 1.1]); put(bead, 0x8a5a4a, [x, 2.96, z + .88], [.09, .06, .06]); }
  // Fallen drums of columns, and rocks with dry grass.
  for (const [x, z, turn, n] of [[-13.6, 2.4, .7, 4], [13.8, .4, -.5, 4], [-16, -3, 1.3, 3], [17, 4.6, .2, 5]]) for (let i = 0; i < n; i++) put(lying, STONE[(i + n) % 3], [x + Math.cos(turn) * i * 1.06, .42, z - Math.sin(turn) * i * 1.06], [.98, .56, .56], [.3 * i, turn + .08 * (chance(i + n) - .5), 0]);
  for (let i = 0; i < 70; i++) { const a = i * 2.39996 + .5, r = 13.4 + 30 * ((i * .618) % 1), [x, z] = turned(a, r); if (z < -13 && Math.abs(x) < 10) continue; const front = z > 6.2, s = front ? .3 + .35 * chance(i) : .5 + .9 * chance(i), y = r > 30 ? duneHeight(a, r) : -.1; put(ball, ROCK[i % 3], [x, y + s * .2, z], [s * 1.25, s * .85, s], [0, i, 0]); for (let n = 0; n < 4; n++) put(blade, [0xb8a468, 0x8a9a60][n % 2], [x + s * 1.2 * Math.sin(n * 1.9 + i), y, z + s * 1.2 * Math.cos(n * 1.9 + i)], [.1, .45 + .3 * chance(i + n), .1], [.35, n * 2.1, 0]); }
  // An oasis on the left: a pool, reeds and palms.
  const ox = -21, oz = -6; put(disc, 0x6a8a58, [ox, -.1, oz], [6.4, .12, 5]); put(disc, 0x3a98b8, [ox, -.03, oz], [4.6, .1, 3.4]); put(disc, 0x8ad8e8, [ox + .6, .01, oz - .4], [2.2, .06, 1.1]);
  for (let i = 0; i < 46; i++) { const a = i / 46 * TAU, r = .98 + .16 * chance(i); for (let n = 0; n < 2; n++) put(blade, LEAF[(i + n) % 3], [ox + Math.sin(a) * 4.8 * r, -.1, oz + Math.cos(a) * 3.6 * r], [.13, .7 + .7 * chance(i + n * 9), .13], [.2, i + n, .15 * (n - .5)]); }
  const palm = (x, z, y, h, i) => { for (let n = 0; n < 5; n++) put(pipe, n % 2 ? 0x7a5848 : 0x8c6852, [x + .05 * n * n, y + h * n / 5, z], [.22 - .018 * n, h / 5 + .05, .22 - .018 * n]); for (let n = 0; n < 8; n++) put(blade, LEAF[n % 3], [x + .8, y + h, z], [.7, 2.3, .15], [1.35 + .28 * (n % 2), n / 8 * TAU + i, 0]); for (let n = 0; n < 4; n++) put(bead, 0xb86a3c, [x + .8 + .24 * Math.sin(n * 1.6), y + h - .2, z + .24 * Math.cos(n * 1.6)], [.16, .18, .16]); };
  [[-25.5, -8.5, 5], [-23, -11, 5.8], [-17.6, -9.8, 4.8], [-26, -3, 5.4], [-19.4, -1.4, 4.4], [19, -9, 5.2], [22, -6, 4.6], [17.6, -12.4, 5.8]].forEach(([x, z, h], i) => palm(x, z, -.2, h, i)); for (let i = 0; i < 20; i++) { const a = i * 2.39996 + 2, r = 34 + 16 * chance(i), [x, z] = turned(a, r); palm(x, z, duneHeight(a, r) - .2, 4 + 1.6 * chance(i + 3), i); }
  // Far off: half-buried towers and a little moonlit town.
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + .3, r = 50 + 9 * chance(i), [x, z] = turned(a, r), y = duneHeight(a, r) - .8, h = 4 + 6 * chance(i + 3); put(pipe, ROCK[i % 3], [x, y, z], [1.5, h, 1.5], [.08 * (chance(i) - .5), i, .08]); put(cube, STONE[i % 3], [x, y + h, z], [3.4, .5, 3.4], [0, i, .05]); for (let n = 0; n < 3; n++) put(cube, ROCK[(i + n) % 3], [x + 3.4 * Math.sin(n * 2 + i), y + .7, z + 3.4 * Math.cos(n * 2 + i)], [2.6, 1.7 + chance(n + i), 2.4], [0, n + i, 0]); }
  // On the floor: a round rug under the chair, spilled scrolls, candles in the cracks, and little plants.
  for (const [r, y, tint] of [[1.75, .012, 0x5a3a8a], [1.6, .02, GOLD], [1.5, .028, 0x2a6a88]]) put(disc, tint, [2.05, y, -1.45], [r, .03, r]); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; put(bead, 0xffe0a0, [2.05 + Math.sin(a) * 1.3, .045, -1.45 + Math.cos(a) * 1.3], [.1, .012, .1]); }
  for (const [x, z, turn] of [[3.9, -.5, .4], [4.3, -1.9, 1.5], [.2, -3.4, 2.4], [-3.6, -3.1, .9]]) { put(cube, 0xfff0d0, [x, .03, z], [.8, .02, .44], [0, turn, 0]); for (const e of [-1, 1]) put(lying, 0xf0d8a8, [x + Math.sin(turn) * .24 * e, .07, z + Math.cos(turn) * .24 * e], [.84, .06, .06], [0, turn, 0]); for (let n = 0; n < 3; n++) put(cube, 0x8a5a7a, [x + Math.sin(turn) * (n - 1) * .1, .045, z + Math.cos(turn) * (n - 1) * .1], [.5, .012, .03], [0, turn, 0]); }
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + .1, r = 7.9 + .5 * chance(i), [x, z] = turned(a, r); if (i % 3 === 0) { for (let n = 0; n < 3; n++) { const h = .16 + .12 * chance(i + n), u = x + .16 * Math.sin(n * 2.1), v = z + .16 * Math.cos(n * 2.1); put(pipe, 0xfff4e0, [u, -.02, v], [.055, h, .055]); } } else for (let n = 0; n < 5; n++) put(blade, LEAF[(i + n) % 3], [x, -.06, z], [.09, .2 + .18 * chance(i + n), .05], [.5, n * 1.3, 0]); }
  for (const [x, z] of TORCHES) { put(pipe, 0x6a4a44, [x, 0, z], [.07, 2.3, .07]); put(blade, GOLD, [x, 2.75, z], [.7, .55, .7], [Math.PI, 0, 0]); for (let n = 0; n < 3; n++) put(pipe, 0x6a4a44, [x + .25 * Math.sin(n * 2.1), 0, z + .25 * Math.cos(n * 2.1)], [.04, 1, .04], [-.25, n * 2.1, 0]); }
  paint.mesh('Hideout scenery', parent, { flatShading: true });
  const each = 6, flames = createInstances(THREE, parent, 'Torch flames', new THREE.OctahedronGeometry(.2, 0).scale(1, 1.6, 1), new THREE.MeshBasicMaterial({ color: 0xffffff }), TORCHES.length * each); for (let i = 0; i < TORCHES.length * each; i++) flames.color(i, [0x8affd8, 0xffe08a, 0xffa84a][i % 3]);
  return time => TORCHES.forEach(([x, z], j) => { for (let i = 0; i < each; i++) { const u = (time * .9 + i / each + j * .27) % 1; flames.put(j * each + i, [x + .1 * Math.sin(i * 2.4 + time * 2) * (1 - u), 2.75 + .75 * u, z + .1 * Math.cos(i * 2.4 + time * 2) * (1 - u)], Math.max(.0001, Math.min(1, 5 * u) * (1 - u) * 1.5), [0, i + time, 0]); } });
}
