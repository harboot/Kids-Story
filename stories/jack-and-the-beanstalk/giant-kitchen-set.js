import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { addSunbeams } from '../../core/sky-dome.js';
import { hash2, pickTone } from '../../core/terrain.js';
import { growingTube } from './beanstalk.js';
import { leafBall, leafy } from './farm-land.js';
import { dressWornKitchen } from './kitchen-wear.js';

// The giant's kitchen (scenes 5 and 6): laid stone, two tall windows, a hearth with a fire,
// a corridor he comes in by, and everything on the table as big as Jack.
export const KITCHEN_SIDE_WALL = { x: 9.37, backZ: -6.51, columns: 10, spacing: 1.01, frontZ: 3.245 };

export const KITCHEN_LAYOUT = Object.freeze({
  table: { x: 0, z: -1.25, y: 2.32 },
  chair: { x: .45, z: -4.06 },
  kettle: { x: -2.76, z: 1.51 },
  hen: { x: -1.34, y: 2.32, z: -.71 },
  harp: { x: 1.59, y: 2.32, z: -.9 },
});
/** The corridor in the right-hand wall, high enough for the giant. */
export const GIANT_ARCH = Object.freeze({ z: -4.75, half: 1.75, height: 6 });
const WINDOWS = [-2.05, 2.1], WINDOW = { y: 5.05, half: .78, tall: 1.3 };
const WALL = [0xb3a6a8, 0xc2b4ac, 0xa79ba4, 0xbcaea6, 0xcabcb0], FLOOR = [0xb5a596, 0xc5b3a0, 0xa99d98, 0xbba890, 0xcdbda8];
const WOOD = 0x815542, PLANK = 0xad7751, LIGHT = 0xbe9262, DARK = 0x5e4036, IRON = 0x545267, COPPER = 0xc38156, LINEN = 0xe6cfac;

/** Floor, back wall with its windows, side walls, the corridor and the skirting. */
function buildRoom(THREE, room, { box, round }) {
  const floor = createPainter(THREE), walls = createPainter(THREE);
  floor.add(box, 0x8b7e78, { at: [0, -.14, 0], scale: [20.6, .2, 15] });
  for (let x = -8; x <= 8; x++) for (let z = -6; z <= 6; z++) {
    const h = hash2(x, z), dx = (z % 2) * .3;
    floor.add(box, pickTone(FLOOR, h), { at: [x * 1.2 + dx, -.055 + .012 * h, z * 1.13], turn: [0, (h - .5) * .03, 0], scale: [1.16, .1, 1.09] });
  }
  floor.mesh('Kitchen ground slabs', room, { flatShading: true });

  walls.add(box, 0x8d8286, { at: [0, 3.9, -7.3], scale: [19, 7.9, .2] });
  for (let row = 0; row < 15; row++) {
    const y = row * .527 + .26;
    for (let i = -10; i <= 10; i++) {
      const x = i * .93 + (row % 2 ? .23 : -.23), h = hash2(i, row);
      if (Math.abs(x) > 9.3 || WINDOWS.some(w => Math.abs(x - w) < WINDOW.half + .42) && Math.abs(y - WINDOW.y) < WINDOW.tall + .2) continue;
      walls.add(box, pickTone(WALL, h), { at: [x, y, -7.14], scale: [.9, .5, .22 + .1 * h] });
    }
    for (let i = 0; i < 11; i++) for (const side of [-1, 1]) {
      const z = KITCHEN_SIDE_WALL.backZ + i * .93 + (row % 2) * .2, h = hash2(i + side * 30, row);
      if (side > 0 && Math.abs(z - GIANT_ARCH.z) < GIANT_ARCH.half + .1 && y < GIANT_ARCH.height) continue;
      if (z < KITCHEN_SIDE_WALL.frontZ) walls.add(box, pickTone(WALL, h), { at: [side * (KITCHEN_SIDE_WALL.x + .03), y, z], scale: [.22 + .08 * h, .5, .9] });
    }
  }
  walls.add(box, 0x8d8286, { at: [-9.5, 3.9, -1.7], scale: [.14, 7.9, 10.6] }).add(box, 0x8d8286, { at: [9.5, 3.9, .15], scale: [.14, 7.9, 6.2] });
  for (const side of [-1, 1]) walls.add(box, 0x9a8f93, { at: [side * 9.24, .12, side < 0 ? -1.7 : .2], scale: [.2, .26, side < 0 ? 9.8 : 6] });
  walls.add(box, 0x9a8f93, { at: [0, .12, -6.98], scale: [18.6, .26, .2] });
  // The corridor: a lit passage beyond an arch of cut stones.
  const { z, half, height } = GIANT_ARCH;
  walls.add(box, 0x6f5f66, { at: [14.2, 3.2, z], scale: [.2, 6.6, 4.4] }).add(box, 0x7d6c70, { at: [11.8, 3.2, z - half - .25], scale: [5, 6.6, .2] }).add(box, 0x85746f, { at: [11.8, 3.2, z + half + .25], scale: [5, 6.6, .2] })
    .add(box, 0x5f5259, { at: [11.8, 6.4, z], scale: [5, .2, 4.4] }).add(box, 0xa39489, { at: [11.8, -.06, z], scale: [5, .1, 4] });
  for (let k = 0; k < 9; k++) for (const side of [-1, 1]) walls.add(box, pickTone([0xd6c8b8, 0xcabba9], hash2(k, side)), { at: [9.3, k * .66 + .32, z + side * (half + .12)], scale: [.44, .62, .42] });
  for (let k = -3; k <= 3; k++) walls.add(box, pickTone([0xd6c8b8, 0xcabba9], hash2(k, 5)), { at: [9.3, height + .16 - k * k * .03, z + k * .52], turn: [k * .06, 0, 0], scale: [.46, .5, .5] });
  // Torches on both sides of the arch.
  for (const side of [-1, 1]) walls.add(new THREE.ConeGeometry(.16, .6, 8), DARK, { at: [9.06, 3.6, z + side * 2.25], turn: [0, 0, Math.PI - .2] }).add(round, 0xffb648, { at: [9.0, 4.02, z + side * 2.25], scale: [.15, .26, .15] }).add(round, 0xffe9a0, { at: [8.94, 3.97, z + side * 2.25], scale: [.08, .15, .09] });
  walls.mesh('Kitchen walls of stone', room, { flatShading: true });

  // The windows: a bright morning behind leaded panes, a deep sill with herbs and a cheese.
  const sky = createPainter(THREE), frame = createPainter(THREE), leaves = leafBall(THREE, 1), greens = leafy([0x6f9a4f, 0x8fb85f, 0xb0cf78]);
  const pane = new THREE.PlaneGeometry(1, 1, 1, 8);
  for (const [n, x] of WINDOWS.entries()) {
    sky.add(pane, (_x, y) => new THREE.Color(0xfdf0d6).lerp(new THREE.Color(0x8fc8ee), Math.max(0, Math.min(1, y + .5))).getHex(), { at: [x, WINDOW.y, -7.12], scale: [WINDOW.half * 2 + .3, WINDOW.tall * 2 + .3, 1] });
    for (const [dx, dy, r] of [[-.35, -.3, .3], [0, -.2, .36], [.4, -.36, .28]]) sky.add(round, 0xffffff, { at: [x + dx, WINDOW.y + dy - .2 * n, -7.1], scale: [r, r * .55, .01] });
    for (const side of [-1, 1]) {
      frame.add(box, 0xd2c3b2, { at: [x + side * (WINDOW.half + .1), WINDOW.y, -6.98], scale: [.24, WINDOW.tall * 2 + .2, .34] });
      for (let k = 0; k < 5; k++) frame.add(box, pickTone([0xd2c3b2, 0xc5b5a4], hash2(k, side)), { at: [x + side * (WINDOW.half + .1) * Math.cos(k * .36), WINDOW.y + WINDOW.tall + .08 + .32 * Math.sin(k * .36), -6.98], turn: [0, 0, -side * k * .16], scale: [.4, .3, .36] });
    }
    for (const k of [-1, 0, 1]) frame.add(box, IRON, { at: [x + k * .39, WINDOW.y, -7.04], scale: [.035, WINDOW.tall * 2, .04] });
    for (let k = -3; k <= 3; k++) frame.add(box, IRON, { at: [x, WINDOW.y + k * .37, -7.04], scale: [WINDOW.half * 2, .03, .04] });
    frame.add(box, 0xbfae9d, { at: [x, WINDOW.y - WINDOW.tall - .12, -6.78], scale: [2.1, .18, .8] });
    for (const dx of n ? [-.45, .5] : [.45]) {
      frame.add(new THREE.CylinderGeometry(.24, .17, .36, 10), 0xb9694a, { at: [x + dx, WINDOW.y - WINDOW.tall + .15, -6.68] });
      for (let k = 0; k < 7; k++) frame.add(leaves, greens, { at: [x + dx + Math.sin(k * 2.4) * .16, WINDOW.y - WINDOW.tall + .42 + (k % 3) * .11, -6.68 + Math.cos(k * 2.4) * .14], turn: [k, k, 0], scale: [.15, .13, .14] });
    }
    if (!n) frame.add(new THREE.CylinderGeometry(.34, .34, .3, 16, 1, false, .5, 5.4), 0xf0c452, { at: [x - .4, WINDOW.y - WINDOW.tall + .12, -6.68] });
  }
  const light = new THREE.Mesh(sky.geometry(), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }));
  light.name = 'Morning sky in the windows';
  room.add(light);
  frame.mesh('Window frames', room, { flatShading: true });
  addSunbeams(THREE, room, WINDOWS.map(x => [x + .9, -4.9, .1, 1.7]), { color: 0xffe7b0, opacity: .17, lean: .42, tall: 7.5, y: 3.5 });
}

function buildTable(THREE, room, { box, round }, L) {
  const table = addGroup(THREE, room, 'Giant oak table', L.table.x, 0, L.table.z), wood = createPainter(THREE);
  wood.add(box, WOOD, { at: [0, 2.13, 0], scale: [6.3, .24, 2.8] });
  for (let i = -2; i <= 2; i++) {
    wood.add(box, pickTone([PLANK, LIGHT, 0xb5825a], hash2(i, 3)), { at: [0, 2.265, i * .585], scale: [6.56, .1, .57] });
    for (let k = 0; k < 7; k++) wood.add(box, 0x94643f, { at: [-2.9 + k * .95 + .4 * hash2(i, k), 2.317, i * .585 + (hash2(k, i) - .5) * .4], scale: [.5 + .3 * hash2(k, 2), .003, .014] });
    for (const end of [-1, 1]) wood.add(round, IRON, { at: [end * 3.1, 2.315, i * .585], scale: [.04, .015, .04] });
  }
  const leg = new THREE.LatheGeometry([[.12, 0], [.25, .05], [.25, .3], [.15, .42], [.21, .8], [.24, 1.2], [.15, 1.5], [.25, 1.64], [.25, 2.1]].map(([r, y]) => new THREE.Vector2(r, y)), 12);
  for (const side of [-1, 1]) for (const end of [-1, 1]) wood.add(leg, WOOD, { at: [side * 2.79, 0, end * 1.1] });
  for (const end of [-1, 1]) wood.add(box, DARK, { at: [0, .5, end * 1.1], scale: [5.4, .18, .16] });
  // A runner with a red border and a fringe, hanging down in front.
  const cloth = (color, x, width, lift) => { wood.add(box, color, { at: [x, 2.325 + lift, -.02], scale: [width, .012, 2.94] }); for (let k = 0; k < 4; k++) wood.add(box, color, { at: [x, 2.25 - k * .15, 1.475 + lift + .012 * Math.sin(k * 1.4 + x * 3)], scale: [width, .16, .016] }); };
  cloth(LINEN, .02, .86, 0);
  for (const side of [-1, 1]) cloth(0xb9564a, .02 + side * .33, .07, .005);
  for (let k = 0; k < 15; k++) wood.add(box, 0xf2e1c2, { at: [-.39 + k * .0585, 1.64, 1.48], scale: [.022, .14, .014] });
  // A loaf, a wedge of cheese, two apples and a candle.
  const loaf = (x, y) => (Math.abs((x * 3.1 + 9) % 1 - .5) < .14 && y > .5 ? 0xf0cf95 : y > 0 ? 0xc98544 : 0xaa6a36);
  wood.add(new THREE.SphereGeometry(1, 18, 10), loaf, { at: [-2.55, 2.5, -.55], turn: [0, .3, 0], scale: [.52, .25, .3] }).add(box, 0x9a6a45, { at: [-2.55, 2.34, -.55], turn: [0, .3, 0], scale: [1.3, .05, .74] });
  wood.add(new THREE.CylinderGeometry(.4, .4, .3, 12, 1, false, 0, 1.1), 0xf1c552, { at: [-2.5, 2.47, .35] });
  for (const [dx, dy, dz] of [[.17, .04, .33], [.1, -.06, .36], [.28, -.02, .25]]) wood.add(round, 0xd9a63c, { at: [-2.5 + dx, 2.47 + dy, .35 + dz * .9], scale: [.045, .045, .03] });
  for (const [x, z, tone] of [[2.72, -.95, 0xcf4f3f], [2.98, -.72, 0xdd7a46]]) wood.add(round, tone, { at: [x, 2.49, z], scale: [.18, .17, .18] }).add(box, DARK, { at: [x, 2.68, z], turn: [0, 0, .2], scale: [.02, .1, .02] });
  wood.add(new THREE.CylinderGeometry(.24, .28, .06, 14), 0xb88a42, { at: [.42, 2.36, -1.02] }).add(new THREE.CylinderGeometry(.085, .095, .5, 10), 0xf6ead0, { at: [.42, 2.62, -1.02] }).add(round, 0xffc557, { at: [.42, 2.98, -1.02], scale: [.055, .12, .055] }).add(round, 0xf6ead0, { at: [.5, 2.78, -.96], scale: [.03, .09, .03] });
  wood.mesh('Oak table and supper', table, { flatShading: true });
}

function buildChair(THREE, room, { box, round }, L) {
  const chair = addGroup(THREE, room, 'Giant chair', L.chair.x, 0, L.chair.z), wood = createPainter(THREE);
  wood.add(box, WOOD, { at: [0, 1.57, 0], scale: [2.3, .18, 1.4] }).add(round, 0xa5524a, { at: [0, 1.68, .02], scale: [1.02, .12, .6] });
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) wood.add(new THREE.CylinderGeometry(.15, .11, 1.5, 9), WOOD, { at: [side * .9, .75, end * .53] });
    wood.add(box, WOOD, { at: [side * .98, 2.75, -.62], scale: [.2, 2.4, .22] }).add(round, LIGHT, { at: [side * .98, 4.02, -.62], scale: [.17, .17, .17] });
    wood.add(box, DARK, { at: [side * .9, .5, 0], scale: [.1, .1, 1] });
  }
  for (let k = -2; k <= 2; k++) wood.add(box, pickTone([PLANK, LIGHT], hash2(k, 1)), { at: [k * .35, 2.72, -.62], scale: [.26, 1.9, .1] });
  for (const [y, h] of [[1.95, .2], [3.62, .4]]) wood.add(box, WOOD, { at: [0, y, -.6], scale: [1.96, h, .17] });
  wood.add(round, LIGHT, { at: [0, 3.64, -.5], scale: [.3, .16, .04] });
  wood.mesh('Carved chair', chair, { flatShading: true });
  return chair;
}

function buildHearth(THREE, room, { box, round }) {
  const fireplace = addGroup(THREE, room, 'Kitchen hearth', -5.25, 0, -6.72), stone = createPainter(THREE), log = new THREE.CylinderGeometry(.14, .16, 1.5, 9);
  stone.add(box, 0x3d3439, { at: [0, 1.5, -.1], scale: [2.5, 2.9, .2] });
  for (let row = 0; row < 7; row++) for (const side of [-1, 1]) for (const k of [0, 1]) stone.add(box, pickTone(FLOOR, hash2(row, side * 3 + k)), { at: [side * (1.28 + k * .3 * (row % 2 ? 1 : .8)), .24 + row * .4, .18], scale: [.34, .38, .74 - k * .1] });
  for (let k = -3; k <= 3; k++) stone.add(box, pickTone(FLOOR, hash2(k, 8)), { at: [k * .38, 2.88 - k * k * .035, .22], turn: [0, 0, -k * .1], scale: [.4, .5, .74] });
  stone.add(box, WOOD, { at: [0, 3.27, .28], scale: [3.7, .26, .96] }).add(box, 0xa59a92, { at: [0, .1, .6], scale: [3.5, .22, 1.9] });
  for (let row = 0; row < 8; row++) for (let k = -1; k <= 1; k++) stone.add(box, pickTone(WALL, hash2(row, k + 4)), { at: [k * (.9 - row * .03), 3.7 + row * .52, -.02], scale: [.88 - row * .03, .5, .6] });
  for (const [x, y, z, yaw, roll] of [[-.35, .34, .3, .3, 1.5], [.35, .34, .25, -.3, 1.62], [0, .55, .25, .1, 1.45]]) stone.add(log, 0x5a3c30, { at: [x, y, z], turn: [0, yaw, roll] }).add(log, 0xd06a35, { at: [x, y + .02, z + .05], turn: [0, yaw, roll], scale: [.7, .7, .9] });
  // A black pot on a hook, a poker, and plates on the shelf above.
  stone.add(box, IRON, { at: [0, 2.3, .2], scale: [.05, .9, .05] }).add(round, 0x48455a, { at: [0, 1.5, .2], scale: [.52, .44, .46] }).add(new THREE.TorusGeometry(.42, .05, 6, 18), 0x67647c, { at: [0, 1.83, .2], turn: [Math.PI / 2, 0, 0] }).add(new THREE.TorusGeometry(.42, .025, 5, 14, Math.PI), IRON, { at: [0, 1.83, .2] });
  for (const k of [-1, 0, 1]) stone.add(new THREE.CylinderGeometry(.34, .3, .05, 18), [0x8dacaa, 0xe8d8bd, 0xc78975][k + 1], { at: [k * 1, 3.76, .1], turn: [1.35, 0, 0] }).add(new THREE.CylinderGeometry(.2, .2, .052, 16), 0xf4ead6, { at: [k * 1, 3.765, .13], turn: [1.35, 0, 0] });
  stone.mesh('Hearth stones', fireplace, { flatShading: true });
  const flames = [-.5, 0, .5].map((x, i) => {
    const flame = addGroup(THREE, fireplace, 'Hearth flame', x, .5, .34), paint = createPainter(THREE), tongue = new THREE.ConeGeometry(1, 1, 7, 3).translate(0, .5, 0);
    for (const [color, size, lean] of [[0xf08a3c, 1, 0], [0xf7b648, .68, .05], [0xffe9a0, .38, .08]]) paint.add(tongue, color, { at: [0, 0, lean], turn: [0, i, 0], scale: [.27 * size, (i === 1 ? .82 : .62) * size, .2 * size] });
    const fire = new THREE.Mesh(paint.geometry(), new THREE.MeshBasicMaterial({ vertexColors: true }));
    fire.name = 'Flame';
    flame.add(fire);
    return flame;
  });
  return flames;
}

function buildShelves(THREE, room, { box, round }) {
  const shelf = addGroup(THREE, room, 'Shelves of copper pans', 5.54, 0, -6.79), paint = createPainter(THREE), jar = new THREE.LatheGeometry([[0, 0], [.2, .01], [.25, .1], [.25, .32], [.18, .42], [.2, .47]].map(([r, y]) => new THREE.Vector2(r, y)), 12);
  for (const side of [-1, 1]) paint.add(box, WOOD, { at: [side * 1.72, 2.2, .24], scale: [.14, 4.4, .78] });
  for (const y of [.6, 1.9, 3.2, 4.4]) paint.add(box, PLANK, { at: [0, y, .25], scale: [3.5, .13, .82] });
  for (let i = -2; i <= 2; i++) {
    paint.add(jar, [0x8dacaa, 0xd9a35d, 0xb58aa0, 0xe2cfb0, 0x7f9a6a][i + 2], { at: [i * .64, .67, .3], scale: [1.15, 1.5, 1.15] }).add(round, LINEN, { at: [i * .64, 1.42, .3], scale: [.24, .08, .24] });
    paint.add(new THREE.CylinderGeometry(.27, .22, .32, 12), i % 2 ? COPPER : 0xb9795a, { at: [i * .64, 2.13, .32] }).add(new THREE.CylinderGeometry(.23, .23, .02, 12), 0x6b4a40, { at: [i * .64, 2.285, .32] }).add(box, IRON, { at: [i * .64, 2.25, .72], scale: [.06, .05, .42] });
    paint.add(new THREE.CylinderGeometry(.36, .3, .06, 16), [0x9bb4c0, 0xe7d9c2, 0xcf8f78, 0xe7d9c2, 0x9bb4c0][i + 2], { at: [i * .64, 3.64, .16], turn: [1.3, 0, 0] });
    paint.add(round, i % 2 ? 0xd98a3c : 0xc9742f, { at: [i * .66, 4.72, .3], scale: [.28, .24, .27] }).add(box, 0x6f8a4a, { at: [i * .66, 4.97, .3], turn: [0, 0, .2], scale: [.05, .12, .05] });
  }
  paint.mesh('Shelves and jars', shelf, { flatShading: true });
}

export function createKitchenSet(THREE, scene, kit) {
  const L = KITCHEN_LAYOUT, { mesh, matte, round, box } = kit;
  const room = addGroup(THREE, scene, 'Castle kitchen cutaway');
  buildRoom(THREE, room, kit);
  buildTable(THREE, room, kit, L);
  const chair = buildChair(THREE, room, kit, L), flames = buildHearth(THREE, room, kit);
  buildShelves(THREE, room, kit);

  for (const [n, [x, z, size]] of [[-6, 4.25, 1.13], [4.76, 2.31, 1.23], [5.85, 4.84, .83]].entries()) {
    const cup = addGroup(THREE, room, 'Barrel-sized cup', x, 0, z), trim = createPainter(THREE);
    const clay = matte(x < 0 ? 0xa97f92 : 0x789d9b);
    // A continuous profile joins the exterior, thick rim, inner wall and solid base.
    const lip = .57 + .54 * size;
    const profile = [[0, .021], [.49, .021], [.53, .075], [.6, lip * .5], [.63, lip],
      [.557, lip], [.461, .145], [0, .145]].map(([radius, y]) => new THREE.Vector2(radius * size, y));
    const ceramic = mesh(new THREE.LatheGeometry(profile, 24), clay, 0, 0, 0, 1, 1, 1, cup);
    ceramic.name = 'Ceramic cup shell';
    const ring = (y, r, tube, color) => trim.add(new THREE.TorusGeometry(r * size, tube, 6, 24), color, { at: [0, y, 0], turn: [Math.PI / 2, 0, 0] });
    ring(lip, .593, .04 * size, LINEN); ring(lip * .24, .55, .018, 0xf0dfc0); ring(lip * .78, .62, .018, 0xf0dfc0);
    for (let k = 0; k < 10; k++) { const a = k * .628; trim.add(round, k % 2 ? 0xe9b04e : 0xd8695a, { at: [Math.sin(a) * .605 * size, lip * .5, Math.cos(a) * .605 * size], turn: [0, a, 0], scale: [.075 * size, .075 * size, .02] }); }
    trim.add(new THREE.TorusGeometry(.345, .085, 8, 18), x < 0 ? 0xa97f92 : 0x789d9b, { at: [.67 * size, .62, 0] });
    if (n === 1) for (let k = 0; k < 2; k++) trim.add(new THREE.CylinderGeometry(.045, .045, 1.5, 6), LIGHT, { at: [.1 - k * .3, 1.05, 0], turn: [0, 0, .25 + k * .1] });
    trim.mesh('Cup trim', cup, { flatShading: true });
    if (!n) cup.rotation.y = 2.5; // its handle away from Jack's way
  }

  // The teapot Jack hides behind: hammered copper on a low stand.
  const kettle = addGroup(THREE, scene, 'Oversized teapot', L.kettle.x, 0, L.kettle.z), pot = createPainter(THREE), lidPaint = createPainter(THREE);
  const hammered = (x, y, z) => pickTone([0xc38156, 0xd08f62, 0xb8764d], hash2(Math.round(Math.atan2(x, z) * 4), Math.round(y * 6)));
  for (const side of [-1, 1]) { pot.add(box, WOOD, { at: [side * .8, .2, 0], scale: [.2, .4, 1.4] }); }
  for (let k = -2; k <= 2; k++) pot.add(box, pickTone([PLANK, LIGHT], hash2(k, 6)), { at: [0, .43, k * .29], scale: [1.92, .09, .28] });
  pot.add(new THREE.SphereGeometry(1, 24, 14), hammered, { at: [0, 1.17, 0], scale: [.93, .7, .74] }).add(new THREE.CylinderGeometry(.55, .62, .1, 20), 0x9c6140, { at: [0, .52, 0], scale: [1, 1, .8] }).add(new THREE.TorusGeometry(.6, .05, 7, 24), 0xe0aa6c, { at: [0, 1.77, 0], turn: [Math.PI / 2, 0, 0], scale: [1, .93, 1] });
  const line = points => new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  pot.add(growingTube(THREE, line([[.7, 1, 0], [1.02, 1.12, 0], [1.13, 1.45, 0], [1.3, 1.66, 0]]), 14, 10, t => .25 - .13 * t), 0xc07d52).add(new THREE.TorusGeometry(.13, .03, 6, 14), 0xe0aa6c, { at: [1.3, 1.66, 0], turn: [Math.PI / 2 - .2, 0, 0] });
  pot.add(growingTube(THREE, line([[-.72, 1.52, 0], [-1.1, 1.72, 0], [-1.3, 1.3, 0], [-1.05, .88, 0], [-.74, .9, 0]]), 20, 9, () => .1), IRON);
  for (let k = 0; k < 14; k++) pot.add(round, 0xe0aa6c, { at: [Math.sin(k * .449) * .93, 1.17, Math.cos(k * .449) * .74], scale: [.035, .035, .03] });
  pot.mesh('Hammered teapot', kettle, { flatShading: true });
  const lid = addGroup(THREE, kettle, 'Teapot lid', 0, 1.81, 0);
  lidPaint.add(round, hammered, { at: [0, .035, 0], scale: [.6, .165, .56] }).add(round, IRON, { at: [0, .235, 0], scale: [.11, .11, .11] }).add(new THREE.TorusGeometry(.1, .025, 6, 14), 0xe0aa6c, { at: [0, .17, 0], turn: [Math.PI / 2, 0, 0] }).mesh('Lid', lid, { flatShading: true });
  const worn = dressWornKitchen(THREE, kit, room);
  return {
    kettle, lid, chair,
    /** The fire flickers, the pans sway a little. */
    update(time) {
      flames.forEach((flame, i) => { flame.scale.set(1 + .08 * Math.sin(time * 5 + i * 2), 1 + .16 * Math.sin(time * 6.5 + i * 1.9) + .07 * Math.sin(time * 11 + i), 1); flame.rotation.z = .07 * Math.sin(time * 4 + i * 2.2); });
      worn.update(time);
    },
  };
}
/** Walls, ceiling and floor only catch the soft shadows. */
export const kitchenCaster = node => !/wall|ceiling|beam|window|flame|beam of|sunbeam|cobweb|chimney|slabs|hearth|shelves/i.test(`${node.name} ${node.parent?.name}`);
