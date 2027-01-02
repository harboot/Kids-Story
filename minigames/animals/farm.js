// The animal farm that stands still: barn, silo, pond, fences, orchard, fields and hills.
import { scatter, treeGeometry } from '../../core/greenery.js';
import { addSkyDome } from '../../core/sky-dome.js';
import { BENCH, trayX } from './films.js';

const TAU = Math.PI * 2;
/** The line of animals: the first stands in front of the child, the fourth still inside the barn. */
export const SLOTS = Object.freeze([[0, 0], [-2.9, -3.1], [-5.7, -5.9], [-8.9, -8.8], [-10.4, -10.2]].map(Object.freeze));
const DOOR = 1.5, TURN = Math.atan2(SLOTS[2][0] - SLOTS[3][0], SLOTS[2][1] - SLOTS[3][1]);
export const TRAYS = Object.freeze([0x63bca1, 0xf2be52, 0xef8a6a, 0x6aa5e3]);

export function buildFarm(THREE, make, scene, parent) {
  const { box, tube, ball, lathe, ring, add } = make;
  addSkyDome(THREE, scene, { top: 0x58b4ec, horizon: 0xe2f5fb, radius: 190, sun: { direction: [.5, .45, -1], color: 0xfff3c4, glow: 0xffe9a8, size: 8 } });
  const disk = (x, y, z, sx, sz, color, turn = 0) => { const m = add(new THREE.CircleGeometry(1, 48), color, x, y, z, parent, false); m.rotation.set(-Math.PI / 2, 0, turn); m.scale.set(sx, sz, 1); return m; };
  disk(0, 0, 0, 190, 190, 0x86c25a); disk(.5, .02, -1, 15, 10, 0x9ccf68);
  // The sandy path: out of the barn, to the front, and away to the right.
  const path = [...SLOTS.slice(0, 4), [3.5, -.4], [7.5, -.9], [12, -1.4], [17, -2.2], [23, -3.6]];
  for (let i = 0; i < 3; i++) for (const k of [0, .14, .28, .42, .56, .7, .84]) { const [a, b] = [SLOTS[i], SLOTS[i + 1]]; disk(a[0] + (b[0] - a[0]) * k, .035 + i * .0015 + k * .001, a[1] + (b[1] - a[1]) * k, 1.9, 1.55, 0xead29a); }
  disk(0, .05, .2, 3.1, 2.1, 0xf1dcaa); path.slice(4).forEach(([x, z], i) => { disk(x, .04 + i * .002, z, 2.9, 1.25, 0xead29a); disk(x + 2, .039 + i * .002, z - .3, 2.9, 1.2, 0xead29a); });

  // The barn, its front open: the line comes out of the door.
  const barn = new THREE.Group(); barn.name = 'Barn'; barn.position.set(SLOTS[3][0] + Math.sin(TURN) * DOOR, 0, SLOTS[3][1] + Math.cos(TURN) * DOOR); barn.rotation.y = TURN; parent.add(barn);
  const red = 0xd9574a, trim = 0xfff3df, dark = 0x54403a, half = 1.85, high = 4.3;
  for (const side of [-1, 1]) { box(2.9, 6, .3, side * (half + 1.45), 3, 0, red, barn); box(.3, 6, 8, side * 4.6, 3, -4, red, barn); box(.32, 6, .14, side * 4.55, 3, .2, trim, barn); box(.26, high, .16, side * (half + .1), high / 2, .2, trim, barn);
    // The door's wings stand open against the wall.
    box(1.7, 3.8, .14, side * 3.2, 2, .26, 0xc24a3f, barn); for (const turn of [-1, 1]) box(.15, 4, .08, side * 3.2, 2, .36, trim, barn).rotation.z = turn * .4; for (const y of [.2, 3.8]) box(1.7, .16, .08, side * 3.2, y, .36, trim, barn); }
  box(half * 2, 6 - high, .3, 0, high + (6 - high) / 2, 0, red, barn); box(half * 2 + .5, .26, .16, 0, high, .2, trim, barn); box(9.2, 6, .3, 0, 3, -8, red, barn);
  box(8.9, .04, 7.7, 0, .06, -4, 0xb98d57, barn, false); box(8.8, 5.9, .1, 0, 3, -7.7, dark, barn, false); for (const side of [-1, 1]) box(.1, 5.9, 7.6, side * 4.4, 3, -4, dark, barn, false); box(8.8, .1, 7.6, 0, 5.95, -4, dark, barn, false);
  const gable = new THREE.Shape([[-4.75, 0], [4.75, 0], [3.3, 2.5], [0, 4], [-3.3, 2.5]].map(p => new THREE.Vector2(...p)));
  add(new THREE.ExtrudeGeometry(gable, { depth: 8.3, bevelEnabled: false }), red, 0, 6, -8.15, barn);
  for (const side of [-1, 1]) { box(3.2, .28, 9.2, side * 4.2, 7.25, -4, 0x6a5148, barn).rotation.z = -side * 1.05; box(3.95, .28, 9.2, side * 1.72, 9.36, -4, 0x7a5f54, barn).rotation.z = -side * .43; }
  box(1.7, 1.7, .12, 0, 7.5, .2, trim, barn); box(1.3, 1.3, .1, 0, 7.5, .27, 0x6a5148, barn); for (const [w, h] of [[.12, 1.3], [1.3, .12]]) box(w, h, .08, 0, 7.5, .33, trim, barn);
  tube(1.9, 11, -7, 5.5, -5, 0xdfe7ec, barn); for (const y of [2, 4.5, 7, 9.5]) tube(1.96, .2, -7, y, -5, 0xb9c7d0, barn); add(new THREE.SphereGeometry(1.95, 20, 8, 0, TAU, 0, Math.PI / 2), 0x6aa5e3, -7, 11, -5, barn);

  // A pond with reeds and lilies, hay, a cart of pumpkins and a well.
  disk(9.2, .05, -8.6, 4.9, 2.7, 0xd9c48c, .1); disk(9.2, .08, -8.6, 4.5, 2.35, 0x74cdea, .1); disk(8.6, .09, -8.8, 2.9, 1.2, 0x9be0f3, .1);
  for (const [x, z] of [[11.4, -8], [7.2, -9.6], [10.3, -9.7]]) { disk(x, .11, z, .5, .42, 0x5aa84e); ball(.18, .16, .18, x + .1, .2, z, 0xf7a6c0, parent); }
  for (let i = 0; i < 12; i++) { const x = 12.6 + .9 * Math.sin(i * 3.3), z = -9.6 + 1.4 * Math.cos(i * 2.1), h = 1.3 + .5 * Math.sin(i * 1.9); tube(.04, h, x, h / 2, z, 0x5f9a45, parent); ball(.09, .26, .09, x, h, z, 0x8a5f3c, parent); }
  for (const [x, z, y] of [[5.6, -4.9, .95], [7.9, -5.3, .95], [6.7, -5.1, 2.65]]) { const bale = tube(.95, 1.9, x, y, z, 0xe9c65d, parent); bale.rotation.x = Math.PI / 2; for (const r of [.7, .4]) ring(r, .045, x, y, z + .96, 0xc99f3e, parent); }
  const well = new THREE.Group(); well.position.set(-13.6, 0, -2.6); parent.add(well);
  lathe([[1.1, 0], [1.1, 1.2], [.85, 1.2], [.85, .2], [0, .2]], 0, 0, 0, 0xb9b3a8, well); for (const side of [-1, 1]) { box(.16, 2.6, .16, side * .95, 1.6, 0, 0x8a5f3c, well); const roof = box(1.5, .14, 1.9, side * .62, 3.1, 0, 0xd9574a, well); roof.rotation.z = -side * .55; } tube(.09, 1.9, 0, 2.3, 0, 0xa9744a, well).rotation.z = Math.PI / 2; tube(.26, .4, 0, 1.55, 0, 0xc99561, well);

  // White fences: behind the yard, and round a paddock on the right.
  const fence = (x0, z0, x1, z1) => {
    const long = Math.hypot(x1 - x0, z1 - z0), n = Math.round(long / 1.9), turn = -Math.atan2(z1 - z0, x1 - x0);
    for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; box(.24, 1.6, .22, x, .8, z, 0xfffaf0, parent).rotation.y = turn; add(new THREE.ConeGeometry(.18, .2, 4), 0xfffaf0, x, 1.7, z, parent).rotation.y = turn + Math.PI / 4; }
    for (const y of [.6, 1.2]) box(long, .17, .11, (x0 + x1) / 2, y, (z0 + z1) / 2, 0xf4ead6, parent).rotation.y = turn;
  };
  fence(-2.6, -12.6, 44, -12.6); fence(-46, -12.6, -17, -12.6);

  // Striped fields, an orchard, poplars, hills and clouds to the horizon.
  for (const [x, z, w, d, turn, one, two] of [[-30, -38, 24, 22, .12, 0xe3c65a, 0xd3b048], [4, -44, 26, 24, -.05, 0x6fae49, 0x83c05a], [36, -38, 26, 22, -.16, 0xc9a06a, 0x8fbf52]]) {
    const field = new THREE.Group(); field.position.set(x, .07, z); field.rotation.y = turn; parent.add(field);
    for (let i = 0; i < 9; i++) box(w / 9, .1, d, (i - 4) * w / 9, 0, 0, i % 2 ? one : two, field, false);
  }
  for (const [x, z, r, h, color] of [[-66, -96, 46, 17, 0x93c48c], [-14, -112, 54, 21, 0x9ccaa4], [50, -102, 50, 18, 0x86bb86], [-108, -70, 40, 15, 0x9ccaa4], [108, -66, 42, 15, 0x93c495], [22, -86, 30, 9, 0x78b36c], [-36, -84, 28, 8, 0x7cb570]]) ball(r, h, r * .6, x, -1, z, color, parent).castShadow = false;
  for (const [x, y, z, s] of [[-30, 40, -122, 6], [20, 48, -125, 7], [62, 36, -120, 5], [-76, 34, -110, 5], [-4, 30, -126, 4.2]])
    for (const [dx, dy, r] of [[-1.3, -.1, .8], [-.4, .25, 1.05], [.6, .1, .95], [1.5, -.15, .65]]) ball(s * r, s * r * .62, s * .5, x + dx * s, y + dy * s, z, WHITE, parent).castShadow = false;
  const trees = [[4, -17, 7.5], [9.5, -19, 8.5], [15, -16.5, 7.8], [20.5, -19, 9], [26, -16, 8.4], [33, -19, 10], [0, -22, 9], [7, -25, 9], [13, -24, 8.6], [-22, -8, 8.5], [-28, -14, 10], [-25, -22, 10], [-35, -18, 9], [-44, -26, 11], [43, -24, 11], [52, -30, 12], [24, -28, 9], [19, -6, 7]];
  scatter(THREE, parent, treeGeometry(THREE, 'round'), 'Trees', trees.map(([x, z, s], i) => [x, 0, z, s, s, s, i * 1.3, [WHITE, 0xf0f4d4, 0xe2efd2][i % 3]]), { painted: true });
  scatter(THREE, parent, treeGeometry(THREE, 'poplar'), 'Far trees', Array.from({ length: 46 }, (_, i) => { const s = 6 + 2.5 * Math.sin(i * 3.1); return [(i - 22.5) * 4.1 + 1.6 * Math.sin(i * 7), 0, -62 - 6 * Math.sin(i * 1.7), s, s, s, i, i % 2 ? 0xe2efd2 : 0xd4e4c8]; }), { painted: true });
  // Grass and flowers everywhere but where animals walk, stand or dance.
  const clear = (x, z) => Math.hypot(x / 6.4, (z + .6) / 3.8) < 1 || (x > 0 && Math.abs(z + .5 + x * .1) < 1.9) || (x < 0 && x > -15 && Math.abs(z - x) < 2.9) || Math.hypot((x - 9.2) / 5, (z + 8.6) / 2.9) < 1 || Math.hypot(x + 11, z + 13) < 7;
  const around = (count, seed) => Array.from({ length: count }, (_, i) => [34 * Math.sin(i * 12.9898 + seed), 3.4 - 8 * (1 + Math.cos(i * 4.137 + seed))]).filter(([x, z]) => !clear(x, z));
  scatter(THREE, parent, new THREE.ConeGeometry(.09, .55, 3).translate(0, .27, 0), 'Grass', around(760, 1).map(([x, z], i) => [x, 0, z, 1.2, .7 + .5 * Math.abs(Math.sin(i)), 1.2, i, [0x6ea544, 0x7cb44c, 0x94c65c][i % 3]]), { sway: .18 });
  const blooms = around(190, 2);
  scatter(THREE, parent, new THREE.CylinderGeometry(.03, .03, .42, 4).translate(0, .21, 0), 'Stems', blooms.map(([x, z]) => [x, 0, z, 1, 1, 1, 0, 0x5f9a45]));
  scatter(THREE, parent, new THREE.IcosahedronGeometry(.18, 0), 'Flowers', blooms.map(([x, z], i) => [x, .46, z, 1, .6, 1, i, [WHITE, 0xf6cf62, 0xf3a6b4, 0xc9a2e0, 0xef8a6a][i % 5]]));
}
const WHITE = 0xffffff;

/** The low bench with four colored crates; the foods stand in them. */
export function buildBench(THREE, make, parent) {
  const { box, tube, ring } = make, { y, z, step } = BENCH;
  for (let i = 0; i < 3; i++) box(step * 4 + .12, .12, .48, 0, y - .06, z + (i - 1) * .5, i % 2 ? 0xd9a86e : 0xe2b57e, parent);
  for (const x of [-3, -1, 1, 3]) box(.24, y - .1, 1.2, x, (y - .1) / 2, z, 0xa9744a, parent);
  TRAYS.forEach((color, i) => { const bowl = tube(.74, .2, trayX(i), y + .1, z, color, parent); bowl.scale.z = .64; const rim = ring(.74, .06, trayX(i), y + .2, z, 0xfffaf0, parent); rim.rotation.x = Math.PI / 2; rim.scale.y = .865; });
}
