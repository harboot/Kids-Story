import { createPainter } from '../../core/painter.js';
import { TAU, chance } from './props.js';

// The carved room of scene 8, painted into one mesh: tiles along the wall, ribs and rosettes
// in the high dome, a pattern in the carpet, and behind every window the sleeping city with
// its palms and hills. Nothing here stands on the floor.
export function addHallCarvings(THREE, room, { radius, columns }) {
  const paint = createPainter(THREE), cube = new THREE.BoxGeometry(1, 1, 1), disc = new THREE.CylinderGeometry(1, 1, 1, 12), drop = new THREE.OctahedronGeometry(1, 0), leaf = new THREE.ConeGeometry(.5, 1, 4).translate(0, .5, 0), dome = new THREE.SphereGeometry(1, 10, 5, 0, TAU, 0, Math.PI / 2);
  const GOLD = 0xffcf5a, TILE = [0x4a88c8, 0x2aa8a8, 0xe0486e, 0xf0e4fa], put = (shape, color, at, scale, turn) => paint.add(shape, color, { at, scale, turn });
  const wall = (a, side, y, inn) => [Math.sin(a) * (radius - inn) + Math.cos(a) * side, y, Math.cos(a) * (radius - inn) - Math.sin(a) * side];
  // Two bands of tiles: low along the wall and high under the dome.
  const m = 84; for (let i = 0; i < m; i++) { const a = i / m * TAU; put(cube, TILE[i % 2], wall(a, 0, .78, .16), [1.2, .66, .12], [0, a, 0]); put(cube, i % 2 ? GOLD : TILE[3], wall(a, 0, .78, .2), [.34, .34, .12], [0, a, Math.PI / 4]); put(cube, TILE[(i + 1) % 2], wall(a, 0, 8.15, .2), [1.2, .8, .12], [0, a, 0]); put(cube, i % 2 ? TILE[2] : GOLD, wall(a, 0, 8.15, .24), [.42, .42, .12], [0, a, Math.PI / 4]); put(cube, TILE[3], wall(a, 0, 1.15, .18), [1.3, .08, .2], [0, a, 0]); }
  // Ribs of gold up to the top of the dome, and a flower of stone in the middle.
  const r = radius - .3; for (let i = 0; i < columns; i++) { const a = (i + .5) / columns * TAU; for (let n = 0; n < 11; n++) { const e = (n + .5) / 11 * 1.42, x = Math.cos(e) * r, y = 8.9 + Math.sin(e) * r * .52; put(cube, n % 2 ? GOLD : 0xe8b04a, [Math.sin(a) * x, y, Math.cos(a) * x], [.26, .16, 2.35 - .7 * Math.sin(e)], [Math.atan2(.52 * Math.cos(e), Math.sin(e)), a, 0]); } put(drop, TILE[i % 3], [Math.sin(a) * r * .74, 8.9 + .67 * r * .52, Math.cos(a) * r * .74], [.3, .4, .3]); }
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; for (const [far, size, tint] of [[1.9, 1.05, TILE[i % 2]], [1.1, .7, TILE[2 + i % 2]]]) put(leaf, tint, [Math.sin(a) * far * .5, 17.55, Math.cos(a) * far * .5], [size * .7, far, .12], [Math.PI / 2, a, 0]); }
  put(drop, GOLD, [0, 17.4, 0], [.5, .5, .5]);
  // A star and a wreath of leaves woven into the carpet, flat on it.
  const Y = .037; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; put(leaf, [0xffd070, 0xe0486e][i % 2], [Math.sin(a) * 2.35, Y, Math.cos(a) * 2.35], [.42, .8, .008], [Math.PI / 2, a, 0]); put(disc, [0x4ac8c0, 0xff9ab8][i % 2], [Math.sin(a + .196) * 2.95, Y, Math.cos(a + .196) * 2.95], [.13, .008, .13]); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; put(leaf, [0x4ac8c0, 0xffd070][i % 2], [Math.sin(a) * .35, Y, Math.cos(a) * .35], [.62, 1.35, .008], [Math.PI / 2, a, 0]); } put(disc, 0xe0486e, [0, Y + .003, 0], [.4, .01, .4]);
  // Outside the windows: hills, roofs with a light here and there, palms; and thin golden bars.
  for (let i = 0; i < columns; i++) {
    const b = i / columns * TAU, at = (side, y, inn) => wall(b, side, y, inn + .45), turn = [0, b + Math.PI, 0];
    put(cube, 0x223a80, at(0, 1.85, .13), [2.9, 1, .04], turn); for (let n = 0; n < 3; n++) put(disc, [0x2c4690, 0x263e88][n % 2], at(-1 + n, 2.3 + .2 * chance(i + n), .12), [.62, .03, .5], [Math.PI / 2, b + Math.PI, 0].map((v, k) => (k === 1 ? b : v)));
    for (let n = 0; n < 5; n++) { const side = -1.16 + n * .58, h = .7 + 1.1 * chance(i * 5 + n), w = .46; put(cube, [0x4a5aa8, 0x5a68b4, 0x3e4e98][(i + n) % 3], at(side, 1.35 + h / 2, .17), [w, h, .05], turn); if ((i + n) % 2) put(dome, [0x3a7aa8, 0x7a6ac8][n % 2], at(side, 1.35 + h, .17), [w * .46, w * .55, .05], turn); for (let k = 0; k < 2; k++) if (chance(i * 11 + n * 3 + k) > .35) put(cube, 0xffd070, at(side - .1 + .2 * k, 1.35 + h * (.45 + .25 * k), .2), [.1, .16, .03], turn); }
    if (i % 3 !== 1) { const side = i % 2 ? .9 : -.85; put(cube, 0x182a60, at(side, 2.2, .22), [.07, 1.7, .03], turn); for (let n = 0; n < 7; n++) put(leaf, 0x1c3468, at(side, 3.05, .22), [.16, .62, .04], [0, b, -1.9 + n * .63]); }
    for (const side of [-.75, .75]) put(cube, GOLD, at(side, 3.9, .3), [.05, 5, .05], turn); for (const y of [2.5, 4, 5.4]) put(cube, GOLD, at(0, y, .3), [3, .05, .05], turn);
  }
  paint.mesh('Hall carvings', room, { flatShading: true, emissive: 0x181028 });
}
