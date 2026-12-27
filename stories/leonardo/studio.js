import { addGroup } from '../../core/geometry.js';
import { sideFrame, wallWithHoles } from '../../core/outside.js';
import { createCountry } from './country.js';
import { TAU, chance, createInstances, lambert, shapesOf } from './props.js';

// Leonardo's room in the evening, its front open (+z) behind the camera: a ceiling, a plank floor,
// stone walls, a window with the sunset over the hills, a door, shelves of jars and
// drawings pinned to the wall.
export const ROOM = Object.freeze({ half: 8.6, back: -6.4, front: 9.5, height: 8.4 });
export const WINDOW = Object.freeze({ x: -2.4, y: 3.5, w: 2.6, h: 2.4 });
export const DOOR = Object.freeze({ x: -5.6 });
/** The windows in each side wall: { c, y, w, h } (core/outside.js). */
const SIDE_WINDOWS = Object.freeze([Object.freeze({ c: 1.55, y: 3.9, w: 2.2, h: 2.4 }), Object.freeze({ c: 4.65, y: 3.9, w: 2.2, h: 2.4 })]);

export function createStudio(THREE, scene, kit) {
  const room = addGroup(THREE, scene, 'Studio'), own = shapesOf(THREE, kit)(room), { half: H, back: B, front: F, height: T } = ROOM;
  own.box(0x4a3020, 0, -.35, (B + F) / 2, H * 2 + .8, .4, F - B + .8); // under the planks: no sky in the gaps
  const planks = createInstances(THREE, room, 'Planks', kit.box, lambert(THREE, 0xffffff), 26 * 6);
  for (let i = 0; i < 26; i++) for (let j = 0; j < 6; j++) { const n = i * 6 + j; planks.put(n, [-H + .35 + i * .67, -.1, B + 1.4 + j * 2.8 - (i % 3) * .5], [.64, .2, 2.76]); planks.color(n, [0x8a5c36, 0x9a6a40, 0x7c5030, 0xa5744a][(n * 7 + j) % 4]); }
  own.box(0x3f6a78, .4, .015, -.6, 5.2, .02, 3.8); own.box(0xe0b050, .4, .03, -.6, 4.7, .012, 3.3); own.box(0x3f6a78, .4, .04, -.6, 4.4, .012, 3);

  const wall = (tint, x, y, z, w, h, d) => own.box(tint, x, y, z, w, h, d), { x: wx, y: wy, w: ww, h: wh } = WINDOW, left = wx - ww / 2, right = wx + ww / 2, low = wy - wh / 2, high = wy + wh / 2;
  wall(0xc8a880, (-H + left) / 2, T / 2, B - .2, left + H, T, .4); wall(0xc8a880, (H + right) / 2, T / 2, B - .2, H - right, T, .4); wall(0xc8a880, wx, low / 2, B - .2, ww, low, .4); wall(0xc8a880, wx, (high + T) / 2, B - .2, ww, T - high, .4);
  for (const s of [-1, 1]) { { const x = s * (H + .2); wallWithHoles(own, 0xb89870, 'z', { at: x, from: B, to: F, height: T, holes: SIDE_WINDOWS }); for (const hole of SIDE_WINDOWS) sideFrame(own, 0x5a3820, x, hole); } for (let z = B + .2; z < F; z += 3.1) wall(0x5a3820, s * (H - .06), T / 2, z, .2, T, .3); }
  wall(0x5a3820, 0, T - .1, B + .15, H * 2, .3, .4);
  // The ceiling with its beams, and posts that close the back corners. The camera stays below it.
  own.box(0xd8bc94, 0, T + .2, (B + F) / 2, H * 2 + .8, .2, F - B + .8);
  for (let z = B + 3.1; z < F; z += 3.1) wall(0x5a3820, 0, T - .02, z, H * 2, .24, .34);
  for (const s of [-1, 1]) wall(0x5a3820, s * (H + .1), T / 2, B - .1, .5, T, .5);
  // Stones that show through the plaster.
  const stones = createInstances(THREE, room, 'Wall stones', kit.box, lambert(THREE, 0xffffff), 90);
  for (let i = 0; i < 90; i++) { let x = -H + .5 + (2 * H - 1) * chance(i + 2), y = .3 + (T - .8) * chance(i + 41); if (Math.abs(x - wx) < ww / 2 + .5 && Math.abs(y - wy) < wh / 2 + .5) y = .4; stones.put(i, [x, y, B + .01], [.35 + .3 * chance(i), .2 + .12 * chance(i + 8), .04]); stones.color(i, [0xb09070, 0xd8bc94, 0xa88868][i % 3]); }
  // Window frame and sill; beyond it the country in the evening (country.js).
  for (const x of [left, wx, right]) wall(0x5a3820, x, wy, B + .08, x === wx ? .09 : .2, wh + .2, .16); for (const y of [low, wy, high]) wall(0x5a3820, wx, y, B + .1, ww + .2, y === wy ? .09 : .2, .16); wall(0x7a5030, wx, low - .13, B + .3, ww + .6, .12, .55);
  createCountry(THREE, scene, kit, 'evening', { indoor: true });
  // The door in its stone arch.
  own.box(0x6a4428, DOOR.x, 1.55, B + .04, 1.7, 3.1, .08); for (const s of [-1, 0, 1]) own.box(0x4a2e1c, DOOR.x + s * .45, 1.55, B + .09, .05, 3, .02); own.ball(0xf0c860, DOOR.x + .55, 1.5, B + .12, .09);
  for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + i / 8 * Math.PI; own.box(i % 2 ? 0xe0cca8 : 0xc8b490, DOOR.x + Math.sin(a) * 1.05, 3.05 + Math.cos(a) * .55, B + .1, .34, .3, .14); }
  for (const s of [-1, 1]) own.box(0xd8c4a0, DOOR.x + s * 1.02, 1.55, B + .1, .24, 3.1, .14);
  // Shelves with jars, books and shells; drawings pinned up.
  const jars = createInstances(THREE, room, 'Paint jars', new THREE.CylinderGeometry(.16, .2, .4, 8), lambert(THREE, 0xffffff), 30), books = createInstances(THREE, room, 'Books', kit.box, lambert(THREE, 0xffffff), 30);
  for (let level = 0; level < 3; level++) {
    const y = 2 + level * 1.2;
    wall(0x6a4428, 5.6, y, B + .4, 4.2, .1, .72); wall(0x5a3820, 3.7, y - .25, B + .3, .1, .45, .5); wall(0x5a3820, 7.5, y - .25, B + .3, .1, .45, .5);
    for (let i = 0; i < 10; i++) { const n = level * 10 + i, x = 3.8 + i * .4; jars.put(n, i < (level % 2 ? 4 : 7) ? [x, y + .25, B + .45] : [0, -3, 0], .7 + .4 * chance(n)); jars.color(n, [0xc4673f, 0x3f7a9a, 0xd8a040, 0x7a9a4a, 0x8a4a7a][n % 5]); const h = .5 + .3 * chance(n + 4); books.put(n, i >= (level % 2 ? 4 : 7) ? [x, y + .05 + h / 2, B + .45] : [0, -3, 0], [.2, h, .46]); books.color(n, [0xa8382e, 0x2f5a8a, 0x3f7a4a, 0xd8a040, 0x6a3a6a][n % 5]); }
  }
  const paper = (x, y, tilt, kind) => {
    const sheet = addGroup(THREE, room, 'Drawing', x, y, B + .05); sheet.rotation.z = tilt; const s = shapesOf(THREE, kit)(sheet);
    s.box(0xf4e4bc, 0, 0, 0, .95, 1.15, .02); s.ball(0xd8452e, 0, .5, .04, .05);
    if (kind === 0) { s.ball(0x8a5a38, 0, 0, .02, .1, .24, .02); for (const e of [-1, 1]) s.ball(0x8a5a38, e * .24, .06, .02, .2, .08, .02).rotation.z = e * .4; }
    else if (kind === 1) { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; s.ball(0x6a8a4a, Math.sin(a) * .19, Math.cos(a) * .19, .02, .1, .1, .02); } s.ball(0xd8a040, 0, 0, .03, .09, .09, .02); }
    else { s.ball(0x8a5a38, 0, -.05, .02, .3, .16, .02); s.ball(0x8a5a38, .28, .18, .02, .11, .2, .02); for (const e of [-.2, -.05, .1, .22]) s.box(0x8a5a38, e, -.28, .02, .04, .24, .01); }
  };
  paper(.2, 3.9, -.06, 0); paper(1.5, 3.3, .07, 1); paper(2.6, 4.3, -.04, 2);
  // Bunches of herbs from the beam.
  for (let i = 0; i < 6; i++) { const x = -1 + i * .8; own.pipe(0x6a4428, x, T - .55, B + .5, .015, .015, .6, 4); own.cone([0x7a9a4a, 0x9a8a4a][i % 2], x, T - 1.1, B + .5, .2, .6, 7).rotation.x = Math.PI; }
}
