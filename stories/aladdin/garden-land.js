import { createPainter } from '../../core/painter.js';
import { TAU, chance, createInstances, lambert } from './props.js';

// What makes the palace garden rich (scene 6): clipped hedges with flower squares, lamps and
// benches, orange trees in front of the cypresses, fountains and lilies in the long pool, the
// carved front of the palace, and the city with its palms and sand hills beyond the wall.
// Still things are painted into one mesh. Near the court everything is lower than .45.
export const JETS = Object.freeze([-8.6, -10.6, -12.6]);
const turned = (a, r) => [Math.sin(a) * r, Math.cos(a) * r];
/** Flat outside the garden wall, then hills of sand. */
const dune = (a, r) => -.32 + (r < 42 ? 0 : (1 - Math.exp(-(r - 42) / 22)) * (5 + 3.4 * Math.sin(a * 5 + r * .05) + 2.2 * Math.sin(a * 9 - r * .09)));

function addSand(THREE, parent) {
  const corners = [], colors = [], tint = new THREE.Color(), light = new THREE.Color(0xe6c48c), deep = new THREE.Color(0xcfa26a), around = 84, rings = 28, far = i => 27 + 85 * (i / rings) ** 1.35;
  const at = (i, j) => { const a = j / around * TAU, r = far(i), [x, z] = turned(a, r); return [x, dune(a, r), z]; };
  for (let i = 0; i < rings; i++) for (let j = 0; j < around; j++) for (const three of [[at(i, j), at(i + 1, j), at(i + 1, j + 1)], [at(i, j), at(i + 1, j + 1), at(i, j + 1)]]) { tint.copy(deep).lerp(light, Math.min(1, .25 + .09 * Math.max(0, three[0][1]) + .25 * chance(i * 84 + j))); for (const p of three) { corners.push(...p); colors.push(tint.r, tint.g, tint.b); } }
  const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(corners, 3)); geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); geometry.computeVertexNormals();
  const sand = new THREE.Mesh(geometry, lambert(THREE, 0xffffff, { vertexColors: true })); sand.name = 'Sand round the garden'; parent.add(sand);
}

export function addGardenLand(THREE, parent) {
  addSand(THREE, parent);
  const paint = createPainter(THREE), cube = new THREE.BoxGeometry(1, 1, 1), ball = new THREE.IcosahedronGeometry(1, 1), bead = new THREE.IcosahedronGeometry(1, 0), pipe = new THREE.CylinderGeometry(1, 1, 1, 10).translate(0, .5, 0), cone = new THREE.ConeGeometry(1, 1, 8).translate(0, .5, 0), blade = new THREE.ConeGeometry(.5, 1, 4).translate(0, .5, 0), dome = new THREE.SphereGeometry(1, 14, 7, 0, TAU, 0, Math.PI / 2);
  const HEDGE = [0x3f8a3c, 0x4c9a44, 0x36803e], PETAL = [0xf0486a, 0xffb0c8, 0xff9a3c, 0xb880f0, 0xfff0f4, 0xffe07a], CREAM = [0xfdf0dc, 0xf4dcc4, 0xeccba8], GOLD = 0xffc23a;
  const put = (shape, color, at, scale, turn) => paint.add(shape, color, { at, scale, turn });
  const bloom = (x, y, z, n, s = .1) => put(bead, PETAL[n % PETAL.length], [x, y, z], [s, s * .75, s], [0, n, 0]);

  // Squares of low hedge with flowers and a clipped bush in the middle.
  for (const [cx, cz, turn, half] of [[4.9, 9.9, -.45, 1.5], [-4.9, 9.9, .45, 1.5], [9.9, 1, Math.PI / 2, .8], [-9.9, 1.6, Math.PI / 2, .8], [4.6, 13.6, -.3, 1.2], [-4.6, 13.6, .3, 1.2]]) {
    const c = Math.cos(turn), s = Math.sin(turn), to = (x, z) => [cx + x * c + z * s, cz - x * s + z * c];
    for (let side = 0; side < 4; side++) for (let i = 0; i < 6; i++) { const u = (i + .5) / 6 * 2 - 1, [x, z] = to(...(side < 2 ? [u * half, (side ? 1 : -1) * half] : [(side > 2 ? 1 : -1) * half, u * half])); put(cube, HEDGE[(i + side) % 3], [x, .08, z], side < 2 ? [half / 3 + .02, .36, .3] : [.3, .36, half / 3 + .02], [0, turn, 0]); put(bead, HEDGE[(i + 1) % 3], [x, .25, z], [.2, .12, .2], [0, i, 0]); }
    { const [x, z] = to(0, 0); put(ball, HEDGE[1], [x, .1, z], [.36, .32, .36]); }
    for (let i = 0; i < 34; i++) { const a = i * 2.39996, r = half * (.35 + .5 * Math.sqrt(chance(i + cx))), [x, z] = to(Math.sin(a) * r, Math.cos(a) * r), h = .14 + .12 * chance(i); put(blade, HEDGE[i % 3], [x, -.1, z], [.16, h + .14, .16], [.1, i, 0]); bloom(x, h + .05, z, Math.floor(i / 6) + Math.round(cx), .085); }
  }
  // Tufts of grass and small wild flowers on the lawn.
  for (let i = 0; i < 130; i++) { const a = i * 2.39996, r = 8.6 + 7.4 * ((i * .618) % 1), [x, z] = turned(a, r); if (Math.abs(x) < 2.1 || Math.abs(z) < 1.2) continue; for (let n = 0; n < 3; n++) put(blade, [0x5a9440, 0x6aa84a, 0x4a8a3c][(i + n) % 3], [x + .07 * (n - 1), -.1, z], [.07, .2 + .14 * chance(i + n), .07], [.3 * (n - 1), n * 2, .2]); if (i % 3 === 0) bloom(x, .14, z, i, .06); }
  // Orange trees in front of the cypresses, and benches between them.
  for (let i = 0; i < 20; i++) {
    const a = Math.PI + .78 + (i + .5) / 20 * (TAU - 1.56), [x, z] = turned(a, 16.4), s = .85 + .25 * chance(i); if (Math.abs(Math.sin(a)) < .2 || Math.abs(Math.cos(a)) < .09) continue;
    put(pipe, 0x8a5c3c, [x, -.1, z], [.15, 1.7 * s, .15], [.05, i, .05]);
    for (let n = 0; n < 6; n++) { const b = n * 1.257 + i, r = n < 5 ? .62 * s : 0; put(ball, [0x4c9a44, 0x62ae4c, 0x3f8a3c][n % 3], [x + Math.sin(b) * r, (n < 5 ? 1.95 : 2.5) * s, z + Math.cos(b) * r], [.66 * s, .6 * s, .66 * s], [n, i, 0]); }
    for (let n = 0; n < 12; n++) { const b = n * 2.4 + i, y = (n / 12 - .35) * 1.3; put(bead, 0xff9a2c, [x + Math.sin(b) * 1.18 * s, 2.05 * s + y * .7, z + Math.cos(b) * 1.18 * s], [.12, .12, .12]); }
  }
  for (const a of [.5, -.5, 2.25, -2.25]) { const [x, z] = turned(a, 15.2), c = Math.cos(a), s = Math.sin(a); put(cube, 0xf4ead8, [x, .42, z], [2, .14, .6], [0, a, 0]); for (const d of [-.7, .7]) put(cube, 0xe4d4bc, [x + d * c, .15, z - d * s], [.2, .5, .5], [0, a, 0]); for (const d of [-.5, .45]) put(ball, d < 0 ? 0xd8406a : 0x3a7ac0, [x + d * c, .58, z - d * s], [.3, .16, .24], [0, a, 0]); }
  // Lamps of brass along the paths.
  for (const [x, z] of [[1.45, 8.2], [-1.45, 8.2], [1.45, 11.4], [-1.45, 11.4], [1.45, 14.6], [-1.45, 14.6]]) { put(pipe, 0xb8843c, [x, -.1, z], [.05, .34, .05]); put(bead, 0xfff0a0, [x, .32, z], [.11, .13, .11]); put(cone, GOLD, [x, .42, z], [.13, .14, .13]); }
  // Lilies on the pool, and a stone bowl under each fountain.
  for (let i = 0; i < 16; i++) { const x = (i % 2 ? 1 : -1) * (.62 + .5 * chance(i)), z = -6.9 - i * .44; put(pipe, i % 3 ? 0x4cae5a : 0x6cc45c, [x, .135, z], [.2 + .08 * chance(i + 3), .02, .2], [0, i, 0]); if (i % 3 === 0) for (let n = 0; n < 6; n++) put(blade, n % 2 ? 0xffc0d8 : 0xfff0f6, [x + .05 * Math.sin(n), .15, z + .05 * Math.cos(n)], [.09, .2, .04], [.6, n / 6 * TAU, 0]); }
  for (const z of JETS) { put(pipe, 0xf4ead8, [0, .1, z], [.34, .1, .34]); put(pipe, GOLD, [0, .18, z], [.09, .16, .09]); }
  // The front of the palace: steps, slender columns, balconies, tiles and pennants.
  const P = -22; for (let i = 0; i < 4; i++) put(cube, CREAM[i % 2], [0, -.02 + .1 * (3 - i), P + 2.9 - .0 + .45 * (i - 1)], [7.4 + i * .7, .2 + .2 * (3 - i) * .5, .5]);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) { const x = s * (5.15 + i * 2.9); put(pipe, 0xfffaf0, [x, 0, P + .05], [.16, 3.6, .16]); put(cube, GOLD, [x, 3.7, P + .05], [.5, .2, .5]); put(cube, 0xe8a8b0, [x, .12, P + .05], [.5, .3, .5]); }
    for (let i = 0; i < 5; i++) { const x = s * (6.6 + i * 2.9); put(cube, 0xfffaf0, [x, 4.5, P + .05], [1.9, .14, 1]); for (let n = 0; n < 6; n++) put(pipe, GOLD, [x - .8 + n * .32, 4.55, P + .5], [.04, .5, .04]); put(cube, GOLD, [x, 5.08, P + .5], [1.9, .08, .1]); for (let n = 0; n < 5; n++) { put(ball, HEDGE[n % 3], [x - .7 + n * .35, 4.52, P + .62], [.2, .2 + .1 * chance(n + i), .16]); bloom(x - .7 + n * .35, 4.62, P + .8, n + i, .1); } }
    for (let i = 0; i < 26; i++) put(cube, [0x3a7ac0, 0x2aa8a8, 0xf4ead8][i % 3], [s * (5.2 + i * .58), 6.75, P - .44], [.36, .36, .1], [0, 0, Math.PI / 4]);
    for (const x of [8.6, 13.8]) for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r = x < 9 ? 1.72 : 2.12; put(bead, GOLD, [s * x + Math.sin(a) * r, 8.25, P - 3 + Math.cos(a) * r], [.16, .16, .16]); }
    put(pipe, 0xb8843c, [s * 18.6, 17, P - .8], [.07, 2.2, .07]); put(cone, 0xd8406a, [s * 18.6, 18.7, P - .8], [.4, 1.7, .06], [0, 0, -Math.PI / 2]);
  }
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; put(cube, i % 2 ? GOLD : 0x8ac8f0, [Math.sin(a) * 3.1, 14.3, P - 1.6 + Math.cos(a) * 3.1], [.26, 2.2, .1], [-.62, a, 0]); }
  // Beyond the wall: palms, the houses of the city and, far off, towers.
  for (let i = 0; i < 30; i++) {
    const a = .62 + Math.PI + (i + .5) / 30 * (TAU - 1.24), r = 23.6 + 3.2 * chance(i), [x, z] = turned(a, r), h = 4.6 + 2.2 * chance(i + 9);
    for (let n = 0; n < 5; n++) put(pipe, n % 2 ? 0x9a6c44 : 0xb07e50, [x + .1 * n * n * .3, -.3 + h * n / 5, z], [.24 - .02 * n, h / 5 + .05, .24 - .02 * n]);
    for (let n = 0; n < 8; n++) put(blade, [0x4a9a48, 0x5cae50, 0x3c8a44][n % 3], [x + .48, h - .2, z], [.75, 2.3, .16], [1.35 + .25 * (n % 2), n / 8 * TAU, 0]);
  }
  for (let i = 0; i < 64; i++) {
    const a = .5 + Math.PI + (i + .5) / 64 * (TAU - 1), r = 31 + 16 * ((i * .618) % 1), [x, z] = turned(a, r), y = dune(a, r), w = 3 + 2 * chance(i), h = 2.6 + 3.6 * chance(i + 5), c = CREAM[i % 3], f = (u, v, d = 0) => [x + u * Math.cos(a) - (w / 2 + d) * Math.sin(a), y + v, z - u * Math.sin(a) - (w / 2 + d) * Math.cos(a)];
    put(cube, c, [x, y + h / 2 - .4, z], [w, h + .8, w], [0, a, 0]); put(cube, 0xfff4e0, [x, y + h, z], [w + .3, .22, w + .3], [0, a, 0]);
    put(cube, [0x2a7a9a, 0x8a4a3c, 0x5a5aa8][i % 3], f(0, .75, .03), [.8, 1.5, .08], [0, a, 0]); for (const u of [-.3, .3]) put(cube, 0x5a4a6a, f(u * w, h * .68, .02), [.45, .65, .08], [0, a, 0]);
    if (i % 4 === 0) put(dome, [0x2a98a0, 0x3a7ac0, 0xe8b04a][i / 4 % 3], [x, y + h, z], [w * .42, w * .46, w * .42]); if (i % 4 === 2) put(cube, PETAL[i % 6], f(0, 1.9, .5), [1.9, .1, 1.1], [.25, a, 0]);
  }
  for (let i = 0; i < 10; i++) { const a = .7 + Math.PI + (i + .5) / 10 * (TAU - 1.4), r = 50 + 6 * chance(i), [x, z] = turned(a, r), h = 13 + 5 * chance(i + 2), y = dune(a, r) - .5; put(pipe, CREAM[i % 2], [x, y, z], [1.1, h, 1.1]); put(pipe, GOLD, [x, y + h * .72, z], [1.5, .3, 1.5]); put(dome, [0x2a98a0, 0x3a7ac0][i % 2], [x, y + h, z], [1.3, 1.7, 1.3]); put(cone, GOLD, [x, y + h + 1.5, z], [.16, 1.2, .16]); }
  paint.mesh('Garden scenery', parent, { flatShading: true });

  // The fountains play all the time.
  const each = 22, drops = createInstances(THREE, parent, 'Fountain drops', new THREE.IcosahedronGeometry(.05, 0), lambert(THREE, 0xd4f4ff, { emissive: 0x307090 }), JETS.length * each);
  return time => JETS.forEach((z, j) => { const high = 1.1 + .22 * Math.sin(time * .8 + j); for (let i = 0; i < each; i++) { const u = (time * .62 + i / each + j * .3) % 1, a = i * 2.39996; drops.put(j * each + i, [Math.sin(a) * .55 * u, .32 + 4 * high * u * (1 - u) * .8 + .1 * (1 - u), z + Math.cos(a) * .55 * u], Math.max(.0001, Math.min(1, 8 * u, 6 * (1 - u)) * 1.1)); } });
}
