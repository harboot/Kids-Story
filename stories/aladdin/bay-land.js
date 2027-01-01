import { createPainter } from '../../core/painter.js';
import { TAU, chance } from './props.js';

// What makes the lantern bay a city at a party (scene 10): the hills behind it, a promenade with
// arches, doors, awnings and strings of flags, market tents and trees between the houses, and on
// the quay low tables with food, cushions and presents. Still things are painted into one mesh.
// On the quay everything stays under .6.
const turned = (a, r) => [Math.sin(a) * r, Math.cos(a) * r];

function addHills(THREE, parent, water) {
  const corners = [], colors = [], tint = new THREE.Color(), shoreTone = new THREE.Color(0x8a7088), hill = new THREE.Color(0x5a5a84), high = new THREE.Color(0xa88aac), around = 90, rings = 30, far = i => 32.6 + 80 * (i / rings) ** 1.25, height = (a, r) => water + .25 + (r < 56 ? 0 : (1 - Math.exp(-(r - 56) / 15)) * (11 + 5 * Math.sin(a * 4 + .8) + 3.4 * Math.sin(a * 9 - r * .08)));
  const at = (i, j) => { const a = j / around * TAU, r = far(i), [x, z] = turned(a, r); return [x, height(a, r), z]; };
  for (let i = 0; i < rings; i++) for (let j = 0; j < around; j++) for (const three of [[at(i, j), at(i + 1, j), at(i + 1, j + 1)], [at(i, j), at(i + 1, j + 1), at(i, j + 1)]]) { const y = three[0][1]; tint.copy(shoreTone).lerp(hill, Math.min(1, Math.max(0, y) / 4)).lerp(high, Math.min(1, Math.max(0, y - 9) / 8)).multiplyScalar(.9 + .2 * chance(i * around + j)); for (const p of three) { corners.push(...p); colors.push(tint.r, tint.g, tint.b); } }
  const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(corners, 3)); geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); geometry.computeVertexNormals();
  const land = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); land.name = 'Shore ground'; parent.add(land);
}

export function addBayLand(THREE, parent, water) {
  addHills(THREE, parent, water);
  const paint = createPainter(THREE), cube = new THREE.BoxGeometry(1, 1, 1), ball = new THREE.IcosahedronGeometry(1, 1), bead = new THREE.IcosahedronGeometry(1, 0), pipe = new THREE.CylinderGeometry(.94, 1, 1, 10).translate(0, .5, 0), cone = new THREE.ConeGeometry(1, 1, 8).translate(0, .5, 0), blade = new THREE.ConeGeometry(.5, 1, 4).translate(0, .5, 0), pad = new THREE.SphereGeometry(1, 10, 6);
  const CLOTH = [0xe0486e, 0x2aa8a8, 0xffb03c, 0x8a5ad8, 0x4a90e0, 0x5cb870], LEAF = [0x4a8a68, 0x5c9e70, 0x3e7a62], GOLD = 0xffc93c, glow = 0xffe08a, put = (shape, color, at, scale, turn) => paint.add(shape, color, { at, scale, turn });
  const ground = water + .25, behindPalace = a => Math.abs(Math.atan2(Math.sin(a - Math.PI), Math.cos(a - Math.PI))) < .46;
  // The quay: low tables with a feast, cushions round them, presents, and pots of flowers.
  for (const [a, n] of [[1.15, 0], [-1.3, 1], [2.35, 2], [-2.2, 3]]) {
    const [x, z] = turned(a, 5.5); put(pipe, 0x7a4a3c, [x, 0, z], [.2, .28, .2]); put(pipe, 0xa86a4c, [x, .27, z], [.72, .07, .72]); put(pipe, CLOTH[n], [x, .335, z], [.6, .012, .6]);
    put(pipe, 0xfff4e4, [x, .345, z], [.22, .04, .22]); for (let i = 0; i < 5; i++) put(bead, [0xff7a4a, 0xffd84a, 0x8ad060][i % 3], [x + .11 * Math.sin(i * 1.257), .44 + .06 * (i % 2), z + .11 * Math.cos(i * 1.257)], [.075, .075, .075]);
    for (let i = 0; i < 4; i++) { const b = i * 1.571 + .5; put(pipe, [0xfff4e4, GOLD][i % 2], [x + .43 * Math.sin(b), .345, z + .43 * Math.cos(b)], [.11, .03, .11]); put(ball, [0xe8a860, 0xffb0c8][i % 2], [x + .43 * Math.sin(b), .4, z + .43 * Math.cos(b)], [.07, .05, .07]); const [u, v] = [x + 1.12 * Math.sin(b + .78), z + 1.12 * Math.cos(b + .78)]; if (Math.hypot(u, v) < 6.6) put(pad, CLOTH[(i + n + 1) % 6], [u, .12, v], [.3, .12, .3]); }
  }
  for (const [a, r, n] of [[.62, 6, 0], [.74, 6.3, 1], [-.72, 6.1, 2], [-.85, 6.3, 3], [2.95, 5.9, 4], [-2.8, 6.1, 5]]) { const [x, z] = turned(a, r), s = .26 + .08 * chance(n); put(cube, CLOTH[n], [x, s * .5, z], [s * 1.2, s, s * 1.2], [0, n, 0]); for (const t of [0, Math.PI / 2]) put(cube, 0xfff0d0, [x, s * .505, z], [s * 1.23, s * 1.02, .06], [0, n + t, 0]); for (const e of [-1, 1]) put(ball, 0xfff0d0, [x + e * .07, s + .05, z], [.08, .05, .05]); }
  for (let i = 0; i < 20; i++) { const a = (i + .5) / 20 * TAU; if (Math.cos(a) < -.95) continue; const [x, z] = turned(a, 6.78); put(pipe, [0xc8643c, 0x4a88c8, 0xe0a840][i % 3], [x, 0, z], [.15, .18, .15]); for (let n = 0; n < 5; n++) put(blade, LEAF[n % 3], [x, .15, z], [.1, .25, .05], [.5, n * 1.26, 0]); for (let n = 0; n < 4; n++) put(bead, [0xff8ab0, 0xffe07a, 0xffffff][(i + n) % 3], [x + .09 * Math.sin(n * 1.6), .34, z + .09 * Math.cos(n * 1.6)], [.055, .05, .055]); }
  // The promenade: a wall with arches and lamps along the water.
  const m = 72; for (let i = 0; i < m; i++) { const a = (i + .5) / m * TAU, [x, z] = turned(a, 33); if (Math.cos(a) < -.995) continue; put(cube, [0xb898a4, 0xc8a8ac][i % 2], [x, water + .02, z], [2.9, .62, .4], [0, a, 0]); if (i % 3 === 0) { const [u, v] = turned(a, 33.1); put(pipe, 0x6a4a5c, [u, ground, v], [.07, 2.5, .07]); put(ball, glow, [u, ground + 2.65, v], [.26, .32, .26]); put(cone, GOLD, [u, ground + 2.9, v], [.24, .28, .24]); } }
  // Doors, awnings and balconies on the houses by the water, tents between them.
  for (let i = 0; i < 32; i++) { const a = i * 3 / 96 * TAU; if (behindPalace(a)) continue; const r = 34.9, [x, z] = turned(a, r), c = Math.cos(a), s = Math.sin(a), f = (u, y, d = 0) => [x + u * c - d * s, ground + y, z - u * s - d * c], turn = [0, a, 0];
    put(cube, CLOTH[i % 6], f(0, 1, 0), [1, 2, .1], turn); put(cube, 0xffe8c0, f(0, 2.1, 0), [1.3, .18, .14], turn); for (let n = 0; n < 5; n++) put(cube, n % 2 ? 0xfff4e4 : CLOTH[(i + 2) % 6], f((n - 2) * .55, 2.55, .45), [.55, .07, 1.1], [.35, a, 0]); }
  for (let i = 0; i < 26; i++) { const a = (i + .5) / 26 * TAU; if (behindPalace(a)) continue; const [x, z] = turned(a, 40.6), n = i % 6; for (let k = 0; k < 8; k++) { const b = k / 8 * TAU; put(blade, k % 2 ? 0xfff0e0 : CLOTH[n], [x + .75 * Math.sin(b), ground + 1.5, z + .75 * Math.cos(b)], [1.5, 1.5, .12], [-.75, b, 0]); } put(pipe, 0x8a5a4c, [x, ground, z], [.08, 2.9, .08]); put(ball, glow, [x, ground + 3.1, z], [.2, .24, .2]); for (let k = 0; k < 3; k++) put(ball, LEAF[k], [x + 2 * Math.sin(k * 2.1 + i), ground + .5, z + 2 * Math.cos(k * 2.1 + i)], [.8, .7, .8]); }
  // Strings of little flags from lamp to lamp.
  for (let i = 0; i < 24; i++) { const a = (i * 3 + .5) / m * TAU, b = ((i + 1) * 3 + .5) / m * TAU; if (Math.cos((a + b) / 2) < -.97) continue; for (let n = 0; n < 9; n++) { const u = (n + .5) / 9, q = a + (b - a) * u, [x, z] = turned(q, 33.1); put(blade, CLOTH[(i + n) % 6], [x, ground + 2.55 - 2.2 * u * (1 - u), z], [.42, .5, .06], [Math.PI, q, 0]); } }
  // Slim towers in the city, round trees, and houses with a light up on the hills.
  for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * TAU; if (behindPalace(a)) continue; const [x, z] = turned(a, 48), h = 11 + 5 * chance(i); put(pipe, [0xe0b8a0, 0xd0a8b0][i % 2], [x, ground, z], [1.1, h, 1.1]); for (const y of [.5, .8]) put(pipe, GOLD, [x, ground + h * y, z], [1.45, .3, 1.45]); for (let n = 0; n < 6; n++) { const b = n / 6 * TAU; put(cube, glow, [x + 1.07 * Math.sin(b), ground + h * .68, z + 1.07 * Math.cos(b)], [.34, .8, .1], [0, b, 0]); } put(ball, [0x2aa8a8, 0x8a6ad8][i % 2], [x, ground + h, z], [1.25, 1.6, 1.25]); put(cone, GOLD, [x, ground + h + 1.4, z], [.18, 1.3, .18]); }
  for (let i = 0; i < 40; i++) { const a = i * 2.39996, r = 62 + 14 * chance(i), [x, z] = turned(a, r), y = water + .25 + (1 - Math.exp(-(r - 56) / 15)) * (11 + 5 * Math.sin(a * 4 + .8) + 3.4 * Math.sin(a * 9 - r * .08)); put(cube, [0xb890a4, 0xc8a0a0][i % 2], [x, y + 1, z], [3, 3, 3], [0, a, 0]); put(cube, glow, [x - 1.52 * Math.sin(a), y + 1.3, z - 1.52 * Math.cos(a)], [.7, .9, .1], [0, a, 0]); for (let n = 0; n < 2; n++) put(ball, LEAF[n], [x + 3 * Math.cos(a) * (n ? 1 : -1), y + .8, z - 3 * Math.sin(a) * (n ? 1 : -1)], [1.4, 1.7, 1.4]); }
  paint.mesh('Bay scenery', parent, { flatShading: true });
}
