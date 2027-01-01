import { addGroup } from '../../core/geometry.js';
import { createPainter } from './painted.js';

// The furniture and pretty things of the tower room (room.js). Each tappable piece is a group
// of its own; everything that never moves is painted into a few meshes.
const TAU = Math.PI * 2;

/** A block whose front face swells out of sloping edges: a stone, a quilt patch, a cushion. */
export function puffed(THREE, edge = .1) {
  const shape = new THREE.BoxGeometry(1, 1, 1, 3, 3, 1), at = shape.attributes.position;
  const pull = value => (Math.abs(value) > .4 ? value : Math.sign(value) * (.5 - edge));
  for (let i = 0; i < at.count; i++) {
    const x = at.getX(i), y = at.getY(i), rim = Math.abs(x) > .4 || Math.abs(y) > .4;
    at.setXYZ(i, pull(x), pull(y), at.getZ(i) > 0 ? (rim ? .28 : .5) : -.5);
  }
  const flat = shape.toNonIndexed();
  flat.computeVertexNormals();
  return flat;
}

/** `painter.add` in a frame of its own: at `origin`, turned `yaw`. */
export function within(painter, origin, yaw = 0) {
  const s = Math.sin(yaw), c = Math.cos(yaw);
  return (shape, color, { at = [0, 0, 0], turn = [0, 0, 0], scale } = {}) => painter.add(shape, color, {
    at: [origin[0] + at[0] * c + at[2] * s, origin[1] + at[1], origin[2] - at[0] * s + at[2] * c], turn: [turn[0], turn[1] + yaw, turn[2]], scale });
}

const shapes = THREE => ({
  ball: new THREE.SphereGeometry(1, 10, 7), disc: new THREE.CircleGeometry(1, 12), rod: new THREE.CylinderGeometry(1, 1, 1, 8), box: new THREE.BoxGeometry(1, 1, 1), puff: puffed(THREE, .14),
  turned: (points, segments = 10) => new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), segments),
});
// A turned post one metre tall: rings and swellings, as from a lathe.
const POST = [[0, 0], [.05, 0], [.05, .1], [.032, .14], [.045, .22], [.032, .3], [.028, .62], [.046, .7], [.03, .76], [.03, .86], [.05, .9], [.056, .95], [.03, 1], [0, 1.01]];

export function addFurniture(THREE, scene, kit, R, { day, onWall, candleFlame }) {
  const S = shapes(THREE), { ball, box, rod, puff, disc } = S, post = S.turned(POST);
  const WOOD = 0x8a6444, DARK = 0x5e4434, PALE = 0xa87c52, BRASS = 0xc8a05a, IRON = 0x3a3340, CREAM = 0xf4ecd8;

  // The bed: turned posts, a carved headboard, a feather mattress and a patchwork quilt.
  const bed = addGroup(THREE, scene, 'Bed', R.bed.x, 0, R.bed.z, R.bed.yaw), b = createPainter(THREE);
  for (const x of [-.74, .74]) { b.add(post, DARK, { at: [x, 0, -1.2], scale: [1.3, 1.45, 1.3] }); b.add(post, DARK, { at: [x, 0, 1.2], scale: [1.3, .95, 1.3] }); }
  for (const x of [-.72, .72]) b.add(box, WOOD, { at: [x, .34, 0], scale: [.07, .2, 2.34] });
  b.add(box, WOOD, { at: [0, .68, -1.2], scale: [1.42, .62, .05] }).add(rod, WOOD, { at: [0, .98, -1.2], turn: [Math.PI / 2, 0, 0], scale: [.52, .05, .26] });
  b.add(box, WOOD, { at: [0, .5, 1.2], scale: [1.42, .42, .05] });
  for (let i = 0; i < 5; i++) b.add(ball, [0xe86a8a, 0xf2d060, 0xf1e8d8, 0xf2d060, 0xe86a8a][i], { at: [-.4 + i * .2, .96 + .09 * Math.cos((i - 2) * .7), -1.16], scale: [.05, .05, .02] });
  for (const side of [-1, 1]) for (let i = 0; i < 3; i++) b.add(ball, 0x6a9a58, { at: [side * (.16 + i * .18), .86 - i * .02, -1.165], turn: [0, 0, side * .6], scale: [.075, .03, .015] });
  b.add(box, 0xf1e8d8, { at: [0, .44, 0], scale: [1.38, .2, 2.26] });
  b.add(ball, 0xfbf6ea, { at: [0, .62, -.86], scale: [.56, .13, .25] }).add(ball, 0xe9c9c4, { at: [.14, .68, -.74], turn: [.25, .2, 0], scale: [.3, .11, .18] });
  const PATCH = [0xd86a6a, 0xe8c45a, 0x6a9ad8, 0x7ab86a, 0xe89a5a, 0xb88ad8, 0xf1e0c0];
  for (let row = 0; row < 6; row++) for (let i = 0; i < 5; i++) {
    b.add(puff, PATCH[(i * 3 + row * 2) % 7], { at: [-.58 + i * .29, .575, -.42 + row * .29], turn: [-Math.PI / 2, 0, 0], scale: [.285, .285, .1] });
  }
  for (const side of [-1, 1]) for (let row = 0; row < 6; row++) b.add(puff, PATCH[(row * 3 + side + 2) % 7], { at: [side * .745, .44, -.42 + row * .29], turn: [0, side * Math.PI / 2, 0], scale: [.285, .24, .08] });
  b.add(box, 0xfbf6ea, { at: [0, .6, -.58], scale: [1.46, .06, .16] });
  b.mesh('Bed frame', bed);

  // The spinning wheel: a slanted bench on three legs, a spoked wheel, a bobbin and a distaff
  // of wool. The wheel and the treadle turn together on a tap.
  const spinner = addGroup(THREE, scene, 'Spinning wheel', R.wheel.x, 0, R.wheel.z, R.wheel.yaw), sp = createPainter(THREE);
  sp.add(box, WOOD, { at: [0, .48, .05], turn: [-.16, 0, 0], scale: [.2, .06, 1.05] });
  for (const [x, z, lean] of [[-.13, -.38, -.1], [.13, -.38, .1], [0, .46, 0]]) sp.add(post, DARK, { at: [x * 1.5, 0, z * 1.08], turn: [z > 0 ? -.1 : .1, 0, lean], scale: [.7, z > 0 ? .54 : .44, .7] });
  for (const x of [-.09, .09]) sp.add(post, WOOD, { at: [x, .44, -.25], scale: [.6, .68, .6] });
  for (const x of [-.09, .09]) sp.add(post, WOOD, { at: [x, .54, .38], scale: [.5, .3, .5] });
  sp.add(rod, CREAM, { at: [0, .78, .38], turn: [0, 0, Math.PI / 2], scale: [.055, .15, .055] }).add(rod, DARK, { at: [0, .78, .38], turn: [0, 0, Math.PI / 2], scale: [.012, .34, .012] });
  for (const x of [-.08, .08]) sp.add(rod, DARK, { at: [x, .78, .38], turn: [0, 0, Math.PI / 2], scale: [.075, .014, .075] });
  sp.add(rod, DARK, { at: [.2, .92, .38], scale: [.012, .8, .012] }).add(ball, 0xfaf3e0, { at: [.2, 1.22, .38], scale: [.085, .2, .085] }).add(ball, 0xf1e6cc, { at: [.21, 1.14, .41], scale: [.08, .12, .07] });
  for (const y of [1.14, 1.3]) sp.add(rod, 0xd86a8a, { at: [.2, y, .38], scale: [.087 - (y - 1.14) * .1, .016, .087 - (y - 1.14) * .1] });
  for (const x of [-.022, .022]) sp.add(box, 0xf1e8d8, { at: [x, 1.1, .06], turn: [.72, 0, 0], scale: [.006, .006, .78] });
  sp.mesh('Spinning wheel frame', spinner);
  const wheel = addGroup(THREE, spinner, 'Spinning wheel rim', 0, 1.05, -.25), rim = createPainter(THREE);
  rim.add(new THREE.TorusGeometry(.42, .03, 6, 28), DARK, { turn: [0, Math.PI / 2, 0], scale: [1, 1, 1.5] }).add(new THREE.TorusGeometry(.33, .01, 5, 24), PALE, { turn: [0, Math.PI / 2, 0] });
  for (let i = 0; i < 10; i++) rim.add(post, WOOD, { turn: [i / 10 * TAU, 0, 0], scale: [.34, .41, .34] });
  rim.add(rod, DARK, { turn: [0, 0, Math.PI / 2], scale: [.06, .1, .06] }).add(ball, BRASS, { at: [.06, 0, 0], scale: [.03, .03, .03] }).add(box, 0xd86a8a, { at: [0, .42, 0], scale: [.075, .03, .05] });
  rim.mesh('Spokes', wheel);

  // The bookshelf: a cornice, three shelves of books with gold bands, and little treasures.
  const a = R.shelf.angle, sr = R.radius - .45;
  const shelf = addGroup(THREE, scene, 'Bookshelf', Math.sin(a) * sr, 0, Math.cos(a) * sr, a + Math.PI), sh = createPainter(THREE);
  sh.add(box, 0x4a352a, { at: [0, 1.1, -.17], scale: [1.26, 2.1, .04] });
  for (const x of [-.64, .64]) sh.add(box, DARK, { at: [x, 1.1, 0], scale: [.07, 2.16, .42] });
  for (const y of [.08, .74, 1.4, 2.08]) sh.add(box, WOOD, { at: [0, y, 0], scale: [1.3, .06, .4] });
  sh.add(box, DARK, { at: [0, 2.16, .02], scale: [1.46, .09, .5] }).add(box, DARK, { at: [0, .03, .02], scale: [1.4, .07, .46] });
  const COVERS = [0xb84a4a, 0x4a6ab8, 0x5a9a5a, 0xd8a84a, 0x8a5ab8, 0xc87a4a, 0x3f7f86];
  for (let s = 0; s < 3; s++) {
    let x = -.57;
    for (let i = 0; x < (s === 1 ? .3 : .5); i++) {
      const wide = .065 + .028 * ((i * 5 + s * 3) % 4) / 3, tall = .4 + .1 * ((i * 7 + s) % 5) / 4, lean = i % 6 === 5 ? .16 : 0, y = .11 + s * .66;
      const skip = s === 2 && x + wide > .0 && x < .2; // the sliding book stands here
      if (!skip) {
        sh.add(box, COVERS[(i * 3 + s * 2) % 7], { at: [x + wide / 2 + lean * .18, y + tall / 2, .04], turn: [0, 0, lean], scale: [wide, tall, .26] });
        for (const k of [.2, .8]) sh.add(box, 0xe8cf8a, { at: [x + wide / 2 + lean * (.1 + .3 * k), y + tall * k, .172], turn: [0, 0, lean], scale: [wide * .96, .018, .006] });
      }
      x += wide + .012 + lean * .5;
    }
  }
  sh.add(S.turned([[0, 0], [.07, 0], [.1, .1], [.07, .2], [.045, .24], [.06, .28]], 12), 0x6a9ab8, { at: [.44, .77, .03] });
  for (let i = 0; i < 5; i++) sh.add(ball, [0xe86a8a, 0xf2d060, 0xf1e8d8][i % 3], { at: [.44 + .06 * Math.sin(i * 1.3), 1.1 + .04 * (i % 2), .03 + .06 * Math.cos(i * 1.3)], scale: [.045, .04, .045] });
  sh.mesh('Shelves and books', shelf);
  const book = addGroup(THREE, shelf, 'Sliding book', .1, 1.69, .12), bk = createPainter(THREE);
  bk.add(box, 0xe8b84a, { scale: [.15, .48, .26] }).add(box, CREAM, { at: [0, 0, -.006], scale: [.12, .49, .25] }).add(box, 0x8a3a4a, { at: [0, .12, .131], scale: [.151, .05, .006] }).add(ball, 0x8a3a4a, { at: [0, -.06, .131], scale: [.04, .05, .006] });
  bk.mesh('Yellow book', book);

  // The round table: a turned foot, a lace cloth, a brass candlestick, a book and a teacup.
  const table = addGroup(THREE, scene, 'Candle table', R.table.x, 0, R.table.z), t = createPainter(THREE);
  t.add(rod, WOOD, { at: [0, .8, 0], scale: [.5, .055, .5] }).add(post, DARK, { at: [0, .05, 0], scale: [1.7, .76, 1.7] });
  for (let i = 0; i < 3; i++) { const q = i / 3 * TAU; t.add(box, DARK, { at: [Math.sin(q) * .2, .09, Math.cos(q) * .2], turn: [.3, q, 0], scale: [.06, .07, .4] }); t.add(ball, DARK, { at: [Math.sin(q) * .38, .04, Math.cos(q) * .38], scale: [.05, .04, .05] }); }
  t.add(rod, day ? 0xfaf3e4 : 0xe2d6c4, { at: [0, .831, 0], scale: [.42, .008, .42] });
  for (let i = 0; i < 20; i++) { const q = i / 20 * TAU; t.add(disc, day ? 0xfaf3e4 : 0xe2d6c4, { at: [Math.sin(q) * .42, .836, Math.cos(q) * .42], turn: [-Math.PI / 2, 0, 0], scale: [.07, .07, 1] }); }
  t.add(S.turned([[0, 0], [.13, 0], [.14, .02], [.05, .03], [.035, .09], [.06, .12], [.045, .14], [0, .14]], 14), BRASS, { at: [0, .835, 0] });
  t.add(rod, CREAM, { at: [0, 1.06, 0], scale: [.042, .18, .042] }).add(ball, CREAM, { at: [.04, 1.06, .015], scale: [.014, .05, .014] }).add(ball, CREAM, { at: [-.03, 1.02, .03], scale: [.012, .035, .012] }).add(rod, IRON, { at: [0, 1.16, 0], scale: [.005, .03, .005] });
  const pages = within(t, [-.2, .84, -.16], .5);
  pages(box, 0x8a3a4a, { at: [0, .004, 0], scale: [.38, .01, .25] });
  for (const side of [-1, 1]) { pages(box, CREAM, { at: [side * .09, .018, 0], turn: [0, 0, side * .1], scale: [.17, .022, .22] }); for (let i = 0; i < 4; i++) pages(box, 0xa89a88, { at: [side * .09, .032 + .001 * side, -.07 + i * .045], turn: [0, 0, side * .1], scale: [.12, .003, .008] }); }
  const cup = S.turned([[0, 0], [.03, 0], [.05, .03], [.055, .07], [.048, .07], [.04, .03], [0, .02]], 12);
  t.add(rod, 0xf2f0e6, { at: [.14, .842, -.28], scale: [.085, .01, .085] }).add(cup, 0xf2f0e6, { at: [.14, .845, -.28] }).add(disc, 0xa86a3a, { at: [.14, .9, -.28], turn: [-Math.PI / 2, 0, 0], scale: [.046, .046, 1] }).add(new THREE.TorusGeometry(.02, .006, 4, 8), 0xf2f0e6, { at: [.2, .88, -.28] });
  t.add(rod, 0xb0603a, { at: [.3, .87, .12], scale: [.09, .07, .09] });
  for (let i = 0; i < 4; i++) t.add(ball, i % 2 ? 0xd84a3a : 0xe0a030, { at: [.3 + .045 * Math.cos(i * 1.6), .925 + (i === 3 ? .03 : 0), .12 + .045 * Math.sin(i * 1.6)], scale: [.045, .043, .045] });
  t.mesh('Table and tea', table);
  const flame = candleFlame(table, 0, 1.23, 0, 'Candle flame');
  flame.visible = true;

  // A basket of yarn by the wheel, woven, with balls of wool wound round and round.
  const basket = addGroup(THREE, scene, 'Yarn basket', R.basket.x, 0, R.basket.z), yarn = createPainter(THREE);
  for (let row = 0; row < 5; row++) for (let i = 0; i < 16; i++) {
    const q = (i + (row % 2) / 2) / 16 * TAU, r = .24 + row * .016;
    yarn.add(ball, (i + row) % 2 ? 0xc89a58 : 0xa87a42, { at: [Math.sin(q) * r, .035 + row * .062, Math.cos(q) * r], turn: [0, q, 0], scale: [.056, .036, .022] });
  }
  yarn.add(new THREE.TorusGeometry(.31, .025, 5, 20), 0x8a5a3a, { at: [0, .33, 0], turn: [Math.PI / 2, 0, 0] }).add(rod, 0x6a4a2e, { at: [0, .14, 0], scale: [.23, .24, .23] });
  const thread = new THREE.TorusGeometry(1, .09, 4, 14);
  for (const [x, z, c, y] of [[-.1, 0, 0xf2e6c8, .33], [.11, .08, 0xd86a8a, .34], [.02, -.13, 0x6a9ad8, .35]]) {
    yarn.add(ball, c, { at: [x, y, z], scale: [.11, .105, .11] });
    for (let i = 0; i < 4; i++) yarn.add(thread, new THREE.Color(c).multiplyScalar(.86).getHex(), { at: [x, y, z], turn: [i * .7 + x * 5, i * .5, .4], scale: [.11, .11, .11] });
  }
  yarn.mesh('Yarn', basket);

  // The mirror: an oval of pale glass in a carved, gilded frame, above the bed's foot.
  const mirror = onWall(.95, .17, 1.75, 'Mirror'), m = createPainter(THREE);
  m.add(new THREE.TorusGeometry(.4, .05, 6, 24), 0xb07a40, { scale: [1, 1.3, 1] }).add(new THREE.TorusGeometry(.35, .018, 5, 24), 0xe0b860, { at: [0, 0, .035], scale: [1, 1.32, 1] });
  for (let i = 0; i < 18; i++) { const q = i / 18 * TAU; m.add(ball, i % 3 ? 0xd8a84a : 0xe8a0a8, { at: [Math.cos(q) * .43, Math.sin(q) * .56, .03], turn: [0, 0, q], scale: [.045, .028, .02] }); }
  m.mesh('Gilded frame', mirror);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(.37, 24), new THREE.MeshBasicMaterial({ color: day ? 0xdcecf2 : 0x7a90b8 }));
  glass.scale.y = 1.32; glass.position.z = .012; mirror.add(glass);
  const shine = new THREE.Mesh(new THREE.PlaneGeometry(.07, .5), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .4 }));
  shine.position.set(-.1, .1, .02); shine.rotation.z = -.5; mirror.add(shine);
  return { bed, spinner, wheel, shelf, book, table, flame, basket, mirror };
}

/** Everything else: hangings, paintings, plants, candles, the chest and her easel. */
export function addRoomDecor(THREE, scene, kit, R, { day, candleFlame, shelf }) {
  const S = shapes(THREE), { ball, box, rod, puff, disc } = S, { mesh, matte } = kit;
  const decor = addGroup(THREE, scene, 'Room decor'), all = createPainter(THREE), dim = day ? 1 : .86;
  const wall = (angle, inset, y) => within(all, [Math.sin(angle) * (R.radius - inset), y, Math.cos(angle) * (R.radius - inset)], angle + Math.PI);
  const IRON = 0x3a3340, CREAM = 0xf4ecd8;

  // The woven tapestry: a tree in fruit, two birds, a border of diamonds, and tassels.
  const hang = wall(0, .2, 2);
  hang(rod, 0x6a3a5a, { at: [0, .98, .02], turn: [0, 0, Math.PI / 2], scale: [.035, 1.7, .035] });
  for (const side of [-1, 1]) hang(ball, 0xd8a84a, { at: [side * .88, .98, .02], scale: [.06, .06, .06] });
  hang(box, day ? 0xb8584a : 0x8a3a3a, { scale: [1.4, 1.84, .03] });
  hang(box, 0xecd49a, { at: [0, 0, .012], scale: [1.16, 1.58, .02] });
  for (let i = 0; i < 9; i++) for (const y of [-.855, .855]) hang(box, i % 2 ? 0xf0dfb4 : 0x6f9a8a, { at: [-.6 + i * .15, y, .017], turn: [0, 0, Math.PI / 4], scale: [.055, .055, .01] });
  for (let i = 0; i < 11; i++) for (const x of [-.64, .64]) hang(box, i % 2 ? 0xf0dfb4 : 0x6f9a8a, { at: [x, -.7 + i * .14, .017], turn: [0, 0, Math.PI / 4], scale: [.05, .05, .01] });
  hang(disc, 0x7fa860, { at: [0, -.76, .024], scale: [.52, .14, 1] });
  hang(box, 0x7a5a3e, { at: [0, -.42, .027], scale: [.1, .6, .01] });
  for (const side of [-1, 1]) hang(box, 0x7a5a3e, { at: [side * .14, -.16, .027], turn: [0, 0, side * -.8], scale: [.05, .36, .01] });
  for (let i = 0; i < 30; i++) {
    const a = i * 2.4, r = .075 * Math.sqrt(i) * 1.12;
    hang(disc, [0x5a9a4a, 0x6aac56, 0x4a863e][i % 3], { at: [Math.cos(a) * r, .22 + Math.sin(a) * r * .9, .03 + i * .0004], turn: [0, 0, a], scale: [.12, .07, 1] });
    if (i % 5 === 1) hang(disc, 0xe05a4a, { at: [Math.cos(a) * r, .2 + Math.sin(a) * r * .9, .046], scale: [.04, .045, 1] });
  }
  for (const side of [-1, 1]) { hang(disc, 0x4a6ab8, { at: [side * .4, -.3, .034], turn: [0, 0, side * .3], scale: [.1, .06, 1] }); hang(disc, 0x4a6ab8, { at: [side * .32, -.23, .036], scale: [.045, .045, 1] }); hang(disc, 0xf2a03a, { at: [side * .27, -.23, .035], scale: [.03, .014, 1] }); hang(disc, 0x2f4a8a, { at: [side * .44, -.28, .038], turn: [0, 0, side * .8], scale: [.07, .03, 1] }); }
  for (let i = 0; i < 14; i++) hang(rod, i % 2 ? 0xd86a6a : 0xe8c47a, { at: [-.63 + i * .097, -.99, .01], scale: [.014, .14, .014] });

  // Dried flowers in bunches on a rail, and two hanging plants that spill over their pots.
  const dried = wall(-.95, .22, 2.4);
  dried(rod, 0x7a5a3e, { at: [0, .05, 0], turn: [0, 0, Math.PI / 2], scale: [.022, 1.15, .022] });
  for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) {
    const x = -.4 + i * .27, a = k * 1.05;
    dried(rod, 0x8a9a5a, { at: [x + Math.cos(a) * .025, -.14, .05 + Math.sin(a) * .025], turn: [Math.sin(a) * -.16, 0, Math.cos(a) * .16], scale: [.007, .34, .007] });
    dried(ball, [0xd88aa8, 0xe8c45a, 0xb88ad8, 0xe8a07a][i], { at: [x + Math.cos(a) * .065, -.34 - .05 * (k % 2), .05 + Math.sin(a) * .065], scale: [.045, .06, .045] });
    if (!k) dried(rod, 0xd86a6a, { at: [x, -.06, .05], scale: [.04, .025, .04] });
  }
  const pot = S.turned([[0, 0], [.11, 0], [.15, .15], [.18, .17], [.18, .21], [.15, .21], [.14, .17], [0, .17]], 12);
  for (const [angle, y] of [[-2.65, 2.5], [2.42, 2.7]]) {
    const plant = wall(angle, .5, y);
    for (let i = 0; i < 3; i++) { const q = i / 3 * TAU; plant(rod, 0xb09a78, { at: [Math.sin(q) * .085, .42, Math.cos(q) * .085], turn: [-.24, q, 0], scale: [.007, .7, .007] }); }
    plant(pot, 0xb86a4a, { at: [0, -.1, 0] });
    for (let i = 0; i < 8; i++) for (let k = 0; k < 4 + (i % 3); k++) {
      const q = i / 8 * TAU + k * .12, r = .13 + .05 * Math.min(k, 2);
      plant(ball, (i + k) % 3 ? 0x5a9a4a : 0x74b45c, { at: [Math.sin(q) * r, .15 - .11 * k + .04 * (k ? 0 : 1), Math.cos(q) * r], turn: [.6, q, 0], scale: [.05, .065, .02] });
      if (k === 2 && i % 2) plant(ball, 0xf4d8e4, { at: [Math.sin(q) * (r + .03), .0, Math.cos(q) * (r + .03)], scale: [.025, .025, .025] });
    }
  }
  // Wall candles in iron arms.
  for (const angle of [-1.65, 1.95]) {
    const at = wall(angle, .2, 1.7);
    at(disc, IRON, { at: [0, -.02, .03], scale: [.07, .1, 1] });
    at(new THREE.TorusGeometry(.08, .012, 5, 10, Math.PI), IRON, { at: [0, -.01, .1], turn: [0, Math.PI / 2, Math.PI] });
    at(S.turned([[0, 0], [.03, 0], [.1, .03], [.1, .045], [0, .03]], 12), IRON, { at: [0, 0, .18] });
    at(rod, CREAM, { at: [0, .15, .18], scale: [.045, .22, .045] });
    at(ball, CREAM, { at: [.042, .18, .2], scale: [.014, .06, .014] });
    const x = Math.sin(angle) * (R.radius - .2), z = Math.cos(angle) * (R.radius - .2);
    candleFlame(addGroup(THREE, decor, 'Wall candle', x, 1.7, z, angle + Math.PI), 0, .32, .18, 'Wall candle flame');
  }
  // Rapunzel's own paintings: climbing vines, a sun, a moon with stars, and a frieze of flowers.
  const bloomAt = (put, x, y, petals, heart, s) => {
    for (let k = 0; k < 5; k++) put(disc, petals, { at: [x + Math.cos(k * 1.257) * s, y + Math.sin(k * 1.257) * s, .01 + k * .0006], scale: [s * .8, s * .8, 1] });
    put(disc, heart, { at: [x, y, .016], scale: [s * .55, s * .55, 1] });
  };
  for (const [angle, petals, heart] of [[-.45, 0xe86a8a, 0xf2d060], [.32, 0x8ab0f0, 0xf2f0e6], [-2.42, 0xf2a03a, 0xe86a8a], [2.2, 0xb88ad8, 0xf2d060]]) {
    const vine = wall(angle, .135, 0);
    for (let i = 0; i < 18; i++) {
      const y = .3 + i * .135, x = Math.sin(i * .55) * .13, next = Math.sin((i + 1) * .55) * .13;
      vine(box, 0x5a8a4a, { at: [(x + next) / 2, y + .0675, 0], turn: [0, 0, -Math.atan2(next - x, .135)], scale: [.028, Math.hypot(next - x, .135) + .01, .006] });
      vine(disc, i % 2 ? 0x6aa05a : 0x4f8a48, { at: [x + (i % 2 ? .085 : -.085), y + .03, .006], turn: [0, 0, i % 2 ? .6 : -.6], scale: [.075, .036, 1] });
      if (i % 5 === 3) bloomAt(vine, x, y + .03, petals, heart, .062);
    }
  }
  const sun = wall(1.62, .135, 2.85);
  sun(disc, 0xf2c048, { at: [0, 0, .01], scale: [.24, .24, 1] });
  for (let i = 0; i < 12; i++) sun(new THREE.ConeGeometry(1, 1, 3), i % 2 ? 0xf2a03a : 0xe8b83a, { at: [Math.cos(i * .5236) * .33, Math.sin(i * .5236) * .33, 0], turn: [0, 0, i * .5236 - Math.PI / 2], scale: [.05, i % 2 ? .13 : .18, .01] });
  for (const x of [-.08, .08]) { sun(disc, 0x8a5a2a, { at: [x, .04, .014], scale: [.02, .026, 1] }); sun(disc, 0xf09a6a, { at: [x * 1.6, -.04, .014], scale: [.035, .024, 1] }); }
  sun(new THREE.TorusGeometry(.07, .01, 4, 8, Math.PI), 0x8a5a2a, { at: [0, -.03, .014], turn: [0, 0, Math.PI] });
  const night = wall(-1.38, .135, 2.8);
  night(disc, 0x4a5a9a, { at: [0, 0, .006], scale: [.4, .4, 1] });
  night(disc, 0xf4e8b0, { at: [0, 0, .012], scale: [.23, .23, 1] });
  night(disc, 0x4a5a9a, { at: [.09, .05, .016], scale: [.2, .2, 1] });
  for (const [x, y, s] of [[-.52, .25, .05], [.25, .2, .035], [-.25, -.25, .03], [.52, -.2, .045], [.1, -.3, .03], [.14, .04, .03]]) for (let k = 0; k < 2; k++) night(box, 0xf2e07a, { at: [x, y, .02], turn: [0, 0, k * Math.PI / 2 + .4], scale: [s * 2, s * .5, .006] });
  for (let i = 0; i < 26; i++) {
    const angle = (i + .5) / 26 * TAU - Math.PI;
    const flower = wall(angle, .135, 3.32);
    bloomAt(flower, 0, 0, [0xe86a8a, 0x8ab0f0, 0xf2d060, 0xb88ad8][i % 4], 0xffffff, .05);
    flower(box, 0x5a8a4a, { at: [.25, -.03, 0], turn: [0, 0, .2], scale: [.24, .018, .006] });
    for (const side of [-1, 1]) flower(disc, 0x6aa05a, { at: [.26, -.03 + side * .035, .004], turn: [0, 0, side * .5], scale: [.05, .022, 1] });
  }
  // Bunting under the rafters and a lantern on a chain.
  const flags = [0xe86a8a, 0xf2d060, 0x6a9ad8, 0x7ab86a, 0xf2a03a, 0xb88ad8], flag = new THREE.ConeGeometry(.12, .24, 3);
  for (let i = 0; i < 30; i++) {
    const a = i / 30 * TAU, sag = Math.abs(Math.sin(i / 30 * Math.PI * 5)) * .18, y = 3.34 - sag, x = Math.sin(a) * 3.1, z = Math.cos(a) * 3.1;
    all.add(box, 0xf1e8d4, { at: [x, y + .02, z], turn: [0, a, 0], scale: [.66, .012, .012] });
    all.add(flag, flags[i % 6], { at: [x, y - .12, z], turn: [0, a, Math.PI], scale: [1, 1, .15] });
    all.add(box, 0xf6eed8, { at: [x, y - .07, z], turn: [0, a, 0], scale: [.15, .02, .045] });
  }
  for (let i = 0; i < 13; i++) all.add(new THREE.TorusGeometry(.03, .008, 4, 8), IRON, { at: [0, 3.5 + i * .05, 0], turn: [0, i % 2 * Math.PI / 2, 0], scale: [.8, 1.2, 1] });
  all.add(new THREE.ConeGeometry(.2, .14, 6), IRON, { at: [0, 3.4, 0] }).add(rod, IRON, { at: [0, 3.04, 0], scale: [.16, .03, .16] });
  for (let i = 0; i < 6; i++) all.add(rod, IRON, { at: [Math.sin(i * 1.047) * .145, 3.18, Math.cos(i * 1.047) * .145], scale: [.01, .28, .01] });
  mesh(new THREE.CylinderGeometry(.12, .135, .25, 6), day ? matte(0xd8c8a0) : new THREE.MeshBasicMaterial({ color: 0xffd27a }), 0, 3.18, 0, 1, 1, 1, decor);
  if (!day) mesh(new THREE.SphereGeometry(.4, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffc060, transparent: true, opacity: .16, depthWrite: false }), 0, 3.18, 0, 1, 1, 1, decor);

  // The wall shelf of jars above the chest; the chest with iron bands, quilts and her lute.
  const jars = wall(.62, .32, 1.6), jar = S.turned([[0, 0], [.05, 0], [.062, .25], [.062, .7], [.04, .85], [.045, 1], [0, 1]], 10);
  jars(box, 0x7a5a3e, { scale: [.9, .05, .26] });
  for (const side of [-1, 1]) jars(box, 0x5e4434, { at: [side * .38, -.1, -.05], turn: [.5, 0, 0], scale: [.04, .24, .06] });
  [[-.32, .2, 0xb8d8c8], [-.14, .16, 0xe8a07a], [.04, .23, 0xd8c060], [.22, .15, 0x8ab0f0], [.36, .18, 0xc86a6a]].forEach(([x, h, c]) => { jars(jar, c, { at: [x, .025, 0], scale: [1, h, 1] }); jars(rod, 0xb08a5a, { at: [x, .04 + h, 0], scale: [.042, .035, .042] }); jars(box, 0xf6eed8, { at: [x, .025 + h * .45, .062], scale: [.06, .05, .006] }); });
  const chest = within(all, [R.chest.x, 0, R.chest.z], .4);
  chest(box, 0x8a5a3a, { at: [0, .3, 0], scale: [1, .56, .58] });
  for (let i = 0; i < 3; i++) chest(box, 0x754a30, { at: [0, .12 + i * .18, -.293], scale: [.98, .012, .01] });
  chest(box, 0xa0714a, { at: [0, .615, 0], scale: [1.06, .07, .64] });
  for (const x of [-.38, .38]) { chest(box, IRON, { at: [x, .33, 0], scale: [.07, .62, .605] }); chest(box, IRON, { at: [x, .62, 0], scale: [.07, .08, .66] }); }
  chest(box, 0xd8a84a, { at: [0, .5, -.3], scale: [.14, .16, .03] });
  for (let i = 0; i < 3; i++) chest(puff, [0x6a9ad8, 0xe8c45a, 0xd86a6a][i], { at: [-.22, .69 + i * .07, 0], turn: [-Math.PI / 2, 0, 0], scale: [.44, .42, .085] });
  chest(ball, 0xc8884a, { at: [.2, .69, .05], scale: [.14, .05, .18] });
  chest(box, 0x8a5a3a, { at: [.2, .71, -.2], scale: [.04, .025, .26] });
  chest(box, 0x5e4434, { at: [.2, .71, -.35], scale: [.07, .03, .08] });
  chest(disc, 0x3a2a24, { at: [.2, .742, .03], turn: [-Math.PI / 2, 0, 0], scale: [.04, .04, 1] });
  for (const x of [-.01, .01]) chest(box, 0xf1e8d4, { at: [.2 + x, .745, -.08], scale: [.003, .003, .42] });

  // Candles on top of the bookshelf, lit at night.
  const top = within(all, [shelf.position.x, 2.2, shelf.position.z], shelf.rotation.y);
  for (const x of [-.4, -.22, .42]) {
    const h = x > 0 ? .18 : .26 + x * .2;
    top(rod, 0xc8a05a, { at: [x, .012, 0], scale: [.07, .02, .07] });
    top(rod, CREAM, { at: [x, h / 2 + .01, 0], scale: [.04, h, .04] });
    candleFlame(shelf, x, 2.28 + h, 0, 'Shelf candle flame');
  }
  // Her easel with a half-painted picture of the tower in the forest, and paint pots.
  const e = R.easel, easel = within(all, [e.x, 0, e.z], Math.atan2(-e.x, -e.z));
  for (const side of [-1, 1]) easel(box, 0x8a6a48, { at: [side * .26, .75, 0], turn: [0, 0, side * .12], scale: [.05, 1.55, .05] });
  easel(box, 0x8a6a48, { at: [0, .7, -.28], turn: [.2, 0, 0], scale: [.05, 1.45, .05] });
  easel(box, 0x7a5a3e, { at: [0, .62, .05], scale: [.62, .05, .1] });
  easel(box, CREAM, { at: [0, 1, .06], scale: [.56, .66, .03] });
  easel(box, 0x9ac8e8, { at: [0, 1.15, .078], scale: [.5, .32, .004] });
  easel(box, 0x6aa05a, { at: [0, .82, .078], scale: [.5, .24, .004] });
  for (let i = 0; i < 5; i++) easel(disc, i % 2 ? 0x3f7a4a : 0x4f8a52, { at: [-.2 + i * .1, .93 + .02 * (i % 2), .082 + i * .0004], scale: [.05, .09, 1] });
  easel(box, 0xb09a84, { at: [.08, 1.04, .086], scale: [.08, .34, .004] });
  easel(new THREE.ConeGeometry(1, 1, 3), 0x6a5a8a, { at: [.08, 1.26, .088], scale: [.08, .12, .004] });
  easel(disc, 0xf2c048, { at: [-.15, 1.24, .086], scale: [.05, .05, 1] });
  easel(box, 0xf2c048, { at: [.085, .98, .09], turn: [0, 0, .04], scale: [.012, .24, .004] });
  for (const [x, z, c] of [[-.35, .25, 0xd86a6a], [-.18, .34, 0x6a9ad8], [.02, .3, 0xf2d060], [.2, .36, 0x7ab86a]]) { easel(rod, 0xe8e0d0, { at: [x, .04, z], scale: [.05, .08, .05] }); easel(rod, c, { at: [x, .08, z], scale: [.042, .01, .042] }); easel(ball, c, { at: [x + .05, .06, z + .02], scale: [.012, .03, .012] }); }
  easel(rod, 0x8a6a48, { at: [.32, .09, .3], turn: [Math.PI / 2, .6, 0], scale: [.012, .26, .012] });
  // Cushions, a stack of books, her slippers, and the cushion and flower pot on the sill.
  const spot = (angle, r) => [Math.sin(angle) * r, 0, Math.cos(angle) * r];
  const soft = within(all, spot(-1.45, 3.45), .3);
  soft(ball, day ? 0xe8a07a : 0xa85a5a, { at: [0, .1, 0], scale: [.34, .1, .34] });
  soft(ball, day ? 0x8ab0a0 : 0x5a7a72, { at: [.05, .26, -.05], scale: [.28, .09, .28] });
  soft(ball, 0xe8c47a, { at: [.05, .35, -.05], scale: [.03, .012, .03] });
  const pile = within(all, spot(-1.85, 3.45));
  for (let i = 0; i < 5; i++) { pile(box, [0xb84a4a, 0x4a6ab8, 0xd8a84a, 0x5a9a5a, 0x8a5ab8][i], { at: [0, .04 + i * .075, 0], turn: [0, i * .25, 0], scale: [.36 - (i % 2) * .05, .07, .26] }); pile(box, CREAM, { at: [.01, .04 + i * .075, .004], turn: [0, i * .25, 0], scale: [.35 - (i % 2) * .05, .05, .262] }); }
  for (const side of [-1, 1]) { all.add(ball, 0xd86a8a, { at: [2.2 + side * .1, .045, 1.95], scale: [.06, .045, .13] }).add(ball, 0xf2f0e6, { at: [2.2 + side * .1, .075, 1.9], scale: [.045, .028, .06] }).add(ball, 0xf2d060, { at: [2.2 + side * .1, .085, 2.02], scale: [.02, .015, .02] }); }
  const sill = within(all, [0, R.window.sill, -R.radius]);
  sill(ball, day ? 0xe8a07a : 0xa85a5a, { at: [.35, .055, .28], scale: [.25, .055, .16] });
  sill(pot, 0xb86a4a, { at: [-.55, .01, .2] });
  for (let i = 0; i < 12; i++) { const q = i * 2.4, r = .03 + .012 * i; sill(rod, 0x4f8a48, { at: [-.55 + Math.sin(q) * r * .6, .28, .2 + Math.cos(q) * r * .6], turn: [.3 * Math.cos(q), 0, -.3 * Math.sin(q)], scale: [.006, .22, .006] }); sill(ball, i % 3 ? [0xe86a8a, 0xf6b0c0][i % 2] : 0x5a9a4a, { at: [-.55 + Math.sin(q) * r, .36 + .05 * (i % 3), .2 + Math.cos(q) * r], scale: [.04, .032, .04] }); }
  const material = all.mesh('Painted decor', decor, { side: THREE.DoubleSide }).material;
  material.color.setScalar(dim);
}
