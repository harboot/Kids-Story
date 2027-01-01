import { createPainter } from '../../core/painter.js';
import { TAU, chance, createInstances, lambert } from './props.js';

// What makes the roof a home and the city a city (scene 5), painted into a few meshes: low
// pots, cushions and rugs on the terrace, things on the neighbours' roofs, the streets below
// with their awnings and trees, smoke from the chimneys, and the dunes round the city.
const at = (deg, r) => [Math.sin(deg * TAU / 360) * r, Math.cos(deg * TAU / 360) * r];

export function addRooftopHome(THREE, parent) {
  const paint = createPainter(THREE), cube = new THREE.BoxGeometry(1, 1, 1), ball = new THREE.IcosahedronGeometry(1, 1), leaf = new THREE.ConeGeometry(.5, 1, 4).translate(0, .5, 0), pot = new THREE.CylinderGeometry(1, .7, 1, 11).translate(0, .5, 0), pipe = new THREE.CylinderGeometry(1, 1, 1, 9).translate(0, .5, 0), pad = new THREE.SphereGeometry(1, 10, 6), jar = new THREE.LatheGeometry([[0, 0], [.16, 0], [.3, .26], [.27, .46], [.12, .62], [.17, .72]].map(([r, y]) => new THREE.Vector2(r, y)), 11);
  const GREEN = [0x4a9a48, 0x6ab854, 0x3a8a5a], POT = [0xc8643c, 0x2a8a9a, 0xe0a03c, 0xa84a6a], CLOTH = [0xb8304a, 0x2a7a9a, 0xe8a83c, 0x7a4a9a, 0x3a9a7a];
  // On the terrace everything stays lower than the wall: herbs and flowers along it, cushions by the table.
  for (let i = 0; i < 22; i++) {
    const [x, z] = at(i * 360 / 22 + 7, 6.15), s = .17 + .07 * chance(i); paint.add(pot, POT[i % 4], { at: [x, 0, z], scale: [s, s * 1.3, s] });
    for (let n = 0; n < 7; n++) paint.add(leaf, GREEN[(i + n) % 3], { at: [x, s * 1.2, z], turn: [.25 + .5 * chance(i * 9 + n), n * 2.4, 0], scale: [.11, .26 + .14 * chance(n + i), .05] });
    if (i % 2) for (let n = 0; n < 4; n++) { const a = n * 1.6 + i; paint.add(ball, [0xff7a9a, 0xffd24a, 0xf4f0ff, 0xf08a3c][(i + n) % 4], { at: [x + .12 * Math.sin(a), s * 1.3 + .24 + .05 * (n % 2), z + .12 * Math.cos(a)], scale: [.055, .05, .055] }); }
  }
  for (const [deg, r, n] of [[-118, 3.9, 0], [-62, 4.1, 1], [62, 4.1, 2], [115, 3.9, 3], [180, 4.6, 4]]) { const [x, z] = at(deg, r), yaw = deg * TAU / 360; paint.add(cube, CLOTH[n], { at: [x, .012 + n * .002, z], turn: [0, yaw, 0], scale: [1.9, .025, 1.3] }).add(cube, 0xffe0a0, { at: [x, .02 + n * .002, z], turn: [0, yaw, 0], scale: [1.66, .025, 1.06] }).add(cube, CLOTH[n], { at: [x, .028 + n * .002, z], turn: [0, yaw, 0], scale: [1.5, .025, .9] }); paint.add(pad, CLOTH[(n + 2) % 5], { at: [x + .1, .15, z], turn: [0, yaw + .3, .06], scale: [.34, .13, .3] }); }
  // The neighbours: a low wall round every roof, a stair house, jars and a rug over the edge.
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * TAU + TAU / 18, c = Math.cos(a), s = Math.sin(a), put = (shape, tint, x, y, z, scale, turn = 0) => paint.add(shape, tint, { at: [s * 11.9 + x * c + z * s, y, c * 11.9 - x * s + z * c], turn: [0, a + turn, 0], scale });
    for (const side of [-1, 1]) put(cube, 0xf0d0a8, side * 2.62, .1, 0, [.18, .36, 4.8]);
    put(cube, 0xf0d0a8, 0, .1, 2.32, [5.4, .36, .18]); put(cube, 0xf0d0a8, 0, .02, -2.32, [5.4, .2, .18]);
    const side = i % 2 ? 1 : -1; put(cube, [0xe4b484, 0xd8a474, 0xeec498][i % 3], side * 1.75, .9, 1.7, [1.5, 1.9, 1.1]); put(cube, 0xf4dcb4, side * 1.75, 1.9, 1.7, [1.7, .14, 1.3]); put(cube, [0x2a8a9a, 0x8a4a3c, 0x5a5aa8][i % 3], side * 1.75, .68, 1.12, [.66, 1.36, .06]);
    for (let n = 0; n < 3; n++) put(jar, POT[(i + n) % 4], -side * (1.9 - .5 * n), -.06, 1.9 - .15 * n, [.9, .9 + .3 * chance(i + n), .9]);
    put(cube, CLOTH[i % 5], -side * 1.1, -.55, -2.44, [1.2, 1.3, .05]); for (const y of [-.2, -.9]) put(cube, 0xffe0a0, -side * 1.1, y, -2.47, [1.2, .12, .05]);
  }
  // The streets below: awnings along the houses, trees in the lanes and carts.
  for (let i = 0; i < 30; i++) { const [x, z] = at(i * 12 + 4, 15.4 + .5 * chance(i)), yaw = i * 12 * TAU / 360; if (i % 3) for (let n = 0; n < 4; n++) paint.add(cube, n % 2 ? 0xfff0d8 : CLOTH[i % 5], { at: [x + Math.cos(yaw) * (n - 1.5) * .55, -4.4, z - Math.sin(yaw) * (n - 1.5) * .55], turn: [.3, yaw, 0], scale: [.55, .07, 1.3] }); else { paint.add(pipe, 0x8a5c3c, { at: [x, -7.5, z], scale: [.13, 3.6, .13] }); for (let n = 0; n < 4; n++) paint.add(ball, GREEN[n % 3], { at: [x + .6 * Math.sin(n * 1.7 + i), -3.5 + .3 * n, z + .6 * Math.cos(n * 1.7 + i)], scale: [.95, .8, .95] }); } }
  // Slim towers between the houses, and beyond the last of them the dunes.
  for (let i = 0; i < 9; i++) { const [x, z] = at(i * 40 + 21, 30 + 9 * chance(i)), tall = 11 + 6 * chance(i + 4); paint.add(pipe, 0xf0d4ac, { at: [x, -7, z], scale: [.95, tall, .95] }).add(pipe, 0xfae8c4, { at: [x, tall - 9, z], scale: [1.35, .35, 1.35] }).add(pad, [0x2a98a0, 0xe8b04a, 0x5a78c8][i % 3], { at: [x, tall - 6.9, z], scale: [1, 1.3, 1] }).add(leaf, 0xffc93c, { at: [x, tall - 5.7, z], scale: [.3, 1.1, .3] }); }
  for (let i = 0; i < 46; i++) { const [x, z] = at(i * 137.5, 43 + 20 * ((i * .618) % 1)), h = 3.4 + 3.4 * chance(i); paint.add(cube, [0xc89470, 0xb8845f, 0xd4a07c, 0xc08a68][i % 4], { at: [x, -7.6 + h / 2, z], turn: [0, i, 0], scale: [5 + 3 * chance(i + 7), h, 5.2] }); if (i % 3 === 0) paint.add(pad, [0x2a98a0, 0xd8a04a][i % 2], { at: [x, -7.6 + h, z], scale: [1.9, 1.9, 1.9] }); }
  for (let i = 0; i < 18; i++) { const [x, z] = at(i * 20 + 5, 80); paint.add(ball, [0xc88a68, 0xb87a60, 0xd49874][i % 3], { at: [x, -11, z], turn: [0, i, 0], scale: [19, 8 + 6 * chance(i + 2), 15] }); }
  paint.mesh('Rooftop scenery', parent, { flatShading: true });
  // Smoke curls from a few chimneys.
  const from = [150, 205, 250, 110].map((deg, i) => [...at(deg, 21 + 4 * (i % 2)), i]), each = 7, puffs = createInstances(THREE, parent, 'Chimney smoke', ball, lambert(THREE, 0xffffff, { emissive: 0x5a4a60 }), from.length * each);
  return time => from.forEach(([x, z, n]) => { for (let i = 0; i < each; i++) { const u = (time * .07 + i / each + n * .21) % 1; puffs.put(n * each + i, [x + 1.6 * u + .3 * Math.sin(time * .5 + u * 6 + n), .6 + 5.5 * u, z], Math.max(.0001, (.2 + .6 * u) * Math.min(1, 7 * u, 3 * (1 - u)))); } });
}
