import { addGroup } from '../../core/geometry.js';
import { shapesOf } from './bazaar.js';
import { TAU, arc, chance, createInstances, createPropSet, lambert } from './props.js';

// Aladdin's painting corner (scene 8): an easel with a big picture of the genie that grows
// stroke by stroke, a low table with pots of paint, and the brush and the palette in his hands.
export const STUDIO = Object.freeze({ easel: Object.freeze({ x: -1.7, z: .1, yaw: .95 }), table: Object.freeze({ x: -2.15, z: 1.75, top: .5 }) });
const near = (x, z, p, r) => Math.hypot(x - p.x, z - p.z) < r;
/** The height the camera must clear. */
export const studioGround = (x, z) => (near(x, z, STUDIO.easel, .9) ? 2.5 : near(x, z, STUDIO.table, .7) ? 1 : 0);

// The strokes of the picture, in the order he paints them: x, y, half width, half height, colour.
const VIOLET = 0x9a5cdc, LIGHT = 0xc490f4, GOLD = 0xffc93c, CLOUD = 0xfff4ff, INK = 0x2a1840;
const STROKES = [
  [-.34, .5, .2, .12, 0x4a5ad0], [.3, .52, .24, .1, 0x5a6ae0], [-.4, .1, .13, .22, 0x4a5ad0], [.42, .08, .12, .24, 0x5a6ae0], [-.32, -.42, .2, .16, 0x3a4ab8], [.34, -.4, .2, .18, 0x4a5ad0],
  [.1, -.58, .05, .06, GOLD], [.05, -.5, .07, .07, VIOLET], [-.03, -.41, .1, .08, LIGHT], [.03, -.31, .14, .09, VIOLET], [0, -.16, .2, .15, VIOLET], [0, .02, .25, .15, LIGHT], [0, -.24, .19, .035, GOLD],
  [-.3, -.02, .07, .16, VIOLET], [.3, .12, .07, .16, VIOLET], [.34, .28, .07, .07, LIGHT], [-.31, -.18, .07, .06, LIGHT], [0, .27, .17, .16, VIOLET],
  [-.12, .18, .08, .07, CLOUD], [.12, .18, .08, .07, CLOUD], [0, .12, .1, .09, CLOUD], [0, .42, .15, .06, GOLD], [0, .49, .04, .04, 0xe8406a],
  [-.065, .3, .034, .042, CLOUD], [.065, .3, .034, .042, CLOUD], [-.06, .295, .017, .024, INK], [.06, .295, .017, .024, INK], [0, .205, .06, .022, 0xe0486e],
  [-.42, .34, .035, .035, GOLD], [.2, .62, .03, .03, GOLD], [-.12, .6, .035, .035, GOLD], [.44, .4, .03, .03, GOLD],
];

export function createStudio(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, matte } = kit, own = shapesOf(THREE, kit), set = createPropSet(THREE, scene, sound), { easel, table } = STUDIO;
  let painted = 0;
  set.prop('easel', 'Easel', [easel.x, easel.z], easel.yaw, { y: 1.4, radius: .72 }, 'brush', object => { // the painted genie wobbles with joy
    const [part] = own(object), wood = 0x9a6238;
    for (const s of [-1, 1]) part(wood, s * .5, 1.08, -.1, .08, 2.3, .08).rotation.z = s * .12;
    part(wood, 0, .95, -.45, .08, 2.05, .08).rotation.x = .32; part(wood, 0, .62, .02, 1.36, .08, .2);
    const board = addGroup(THREE, object, 'Picture', 0, 1.42, .03), [frame] = own(board); board.rotation.x = -.08;
    frame(0xffc93c, 0, 0, -.03, 1.24, 1.6, .06); frame(0x34409a, 0, 0, .012, 1.12, 1.48, .04);
    const strokes = createInstances(THREE, board, 'Painted genie', new THREE.CylinderGeometry(1, 1, 1, 14).rotateX(Math.PI / 2), matte(0xffffff), STROKES.length); STROKES.forEach(([, , , , tint], i) => strokes.color(i, tint));
    return (k, t, phase) => { board.rotation.z = .05 * k * Math.sin(phase * .9); STROKES.forEach(([x, y, w, h], i) => { const on = Math.max(0, Math.min(1, painted * (STROKES.length + 2) - i)), wave = k * Math.sin(phase * 1.1 + y * 5); strokes.put(i, [x + .05 * wave, y + .02 * k * Math.abs(Math.sin(phase)), .036 + i * .0012], [Math.max(.0001, w * on), Math.max(.0001, h * on), .012], [0, 0, 0]); }); };
  });
  set.prop('paint-table', 'Paint table', [table.x, table.z], .5, { y: .5, radius: .62 }, 'paint', object => { // the colours jump in their pots
    const [, ball, pipe] = own(object); pipe(0x7a4a2c, 0, table.top - .05, 0, .6, .6, .08, 18); pipe(0x9a6238, 0, .22, 0, .1, .26, .42, 10);
    const pots = [0xe0486e, 0xffc93c, 0x4a90e0, 0x5cc878, 0x9a5cdc].map((tint, i) => { const a = i / 5 * TAU, x = Math.sin(a) * .38, z = Math.cos(a) * .38; pipe(0xfff0dc, x, table.top + .08, z, .11, .09, .16, 12); return { x, z, i, blob: addBlob(THREE, kit, object, tint) }; }); ball(0xfff0dc, 0, table.top + .02, 0, .14, .03, .14);
    return (k, t, phase) => { for (const { x, z, i, blob } of pots) blob.position.set(x, table.top + .16 + .55 * k * Math.abs(Math.sin(phase * .7 + i * 1.2)), z); };
  });

  const brush = addGroup(THREE, scene, 'Paint brush'), palette = addGroup(THREE, scene, 'Palette'); mesh(new THREE.CylinderGeometry(.022, .016, .5, 7), matte(0xc87840), 0, .08, 0, 1, 1, 1, brush); mesh(new THREE.CylinderGeometry(.035, .03, .08, 8), matte(0xffc93c), 0, .35, 0, 1, 1, 1, brush); mesh(new THREE.ConeGeometry(.045, .15, 8), matte(0xe0486e), 0, .46, 0, 1, 1, 1, brush);
  mesh(new THREE.CylinderGeometry(.24, .24, .03, 18), matte(0xe0a868), 0, 0, 0, 1, 1, .78, palette); [0xe0486e, 0xffc93c, 0x4a90e0, 0x5cc878, 0x9a5cdc].forEach((tint, i) => { const a = i / 5 * TAU; mesh(kit.round, matte(tint), Math.sin(a) * .15, .025, Math.cos(a) * .11, .045, .025, .045, palette); });
  const from = new THREE.Vector3(), REST = { brush: [table.x + .12, table.top + .07, table.z + .1], palette: [table.x - .02, table.top + .06, table.z - .02] };
  return {
    targets: set.targets,
    /** How much of the picture is there, 0..1. */
    get painted() { return painted; }, set painted(value) { painted = value; },
    /** Brush and palette: in his hands (`thrown` 0), or on the table (1); they fly over in an arc. */
    hold(right, left, yaw, thrown) {
      const k = thrown, sin = Math.sin(yaw), cos = Math.cos(yaw), put = (node, hand, ahead, up, rest, high) => { from.set(hand.x + sin * ahead, hand.y + up, hand.z + cos * ahead); node.position.set(from.x + (rest[0] - from.x) * k, from.y + (rest[1] - from.y) * k + arc(k, high), from.z + (rest[2] - from.z) * k); };
      put(brush, right, .06, .04, REST.brush, 1); put(palette, left, .14, .05, REST.palette, .7);
      brush.rotation.set((1 - k) * 1.15 + k * Math.PI / 2, yaw * (1 - k) + .7 * k, 0, 'YXZ'); palette.rotation.set(.3 * (1 - k), yaw * (1 - k), 0, 'YXZ');
    },
    update: set.update, reset() { painted = 0; set.reset(); },
  };
}
const addBlob = (THREE, kit, object, tint) => { const blob = addGroup(THREE, object, 'Paint blob'); kit.mesh(kit.round, lambert(THREE, tint, { emissive: tint, emissiveIntensity: .25 }), 0, 0, 0, .09, .06, .09, blob); return blob; };

/** What else stands in the hall: things on the carpet, along the wall and on the columns. Nothing here moves or can be tapped. */
export function addHallDecor(THREE, room, kit, { columns }) {
  const { mesh, matte } = kit, own = shapesOf(THREE, kit), white = matte(0xffffff), gold = lambert(THREE, 0xffc93c, { emissive: 0x6a4000, emissiveIntensity: .55 }), bright = lambert(THREE, 0xffffff, { emissive: 0xff9a30, emissiveIntensity: .8 }), around = (i, off, r) => { const a = (i + off) / columns * TAU; return [Math.sin(a) * r, Math.cos(a) * r, a]; }, many = (name, geometry, material, n) => createInstances(THREE, room, name, geometry, material, n), TINTS = [0xe0486e, 0x2aa8a8, 0xffb03c, 0x8a5ad8, 0x4a90e0, 0x5cb870];
  // Under every window a bench with cushions; on every column a banner and a potted palm in front of every other one.
  const bench = many('Window benches', new THREE.BoxGeometry(1, 1, 1), white, columns * 2), pads = many('Bench cushions', new THREE.SphereGeometry(1, 9, 6), white, columns * 3), banner = many('Column banners', new THREE.CylinderGeometry(.62, .62, 2.6, 8, 1, true, -.75, 1.5), lambert(THREE, 0xffffff, { side: THREE.DoubleSide }), columns), tassels = many('Banner stars', new THREE.OctahedronGeometry(.22, 0).scale(1, 1.4, .4), gold, columns);
  for (let i = 0; i < columns; i++) {
    const [x, z, a] = around(i, 0, 15.6), [u, v, b] = around(i, .5, 16.4); bench.put(i * 2, [x, .24, z], [3, .48, .95], [0, a, 0]); bench.color(i * 2, 0x7a4a5c); bench.put(i * 2 + 1, [x, .54, z], [2.94, .14, .9], [0, a, 0]); bench.color(i * 2 + 1, TINTS[i % 6]);
    for (let m = 0; m < 3; m++) { const side = (m - 1) * .95; pads.put(i * 3 + m, [x + Math.cos(a) * side, .86, z - Math.sin(a) * side], [.32, .3, .15], [.25, a + Math.PI, 0]); pads.color(i * 3 + m, TINTS[(i + m * 2 + 1) % 6]); }
    banner.put(i, [u, 5.9, v], 1, [0, b + Math.PI, 0]); banner.color(i, TINTS[(i + 2) % 6]); tassels.put(i, [u - Math.sin(b) * .66, 5.9, v - Math.cos(b) * .66], 1, [0, b, 0]);
  }
  const plants = Math.floor(columns / 2), pots = many('Palm pots', new THREE.CylinderGeometry(.5, .34, .7, 12).translate(0, .35, 0), white, plants), stems = many('Palm stems', new THREE.CylinderGeometry(.07, .11, 1.7, 7).translate(0, 1.4, 0), matte(0x9a6a4a), plants), leaves = many('Indoor palm leaves', new THREE.SphereGeometry(1, 7, 5).scale(.16, .05, .7).translate(0, 0, .62), matte(0x5ab878), plants * 8); for (let i = 0; i < plants; i++) { const [x, z] = around(i * 2, .5, 14.9); pots.put(i, [x, 0, z]); pots.color(i, TINTS[(i + 1) % 6]); stems.put(i, [x, 0, z]); for (let m = 0; m < 8; m++) leaves.put(i * 8 + m, [x, 2.25, z], 1, [m % 2 ? .55 : -.15, m / 8 * TAU + i, 0]); }
  // A great chandelier of three golden rings high over the carpet.
  const lamp = addGroup(THREE, room, 'Chandelier', 0, 7.6, 0); mesh(new THREE.CylinderGeometry(.05, .05, 5, 6), gold, 0, 2.9, 0, 1, 1, 1, lamp); mesh(kit.round, gold, 0, -.35, 0, .3, .42, .3, lamp); [[2.3, 0], [1.6, .55], [.9, 1.05]].forEach(([r, y]) => mesh(new THREE.TorusGeometry(r, .06, 6, 36).rotateX(Math.PI / 2), gold, 0, y, 0, 1, 1, 1, lamp)); for (let i = 0; i < 3; i++) mesh(new THREE.BoxGeometry(4.6, .05, .05), gold, 0, 0, 0, 1, 1, 1, lamp).rotation.y = i / 3 * Math.PI;
  const lights = many('Chandelier lights', new THREE.OctahedronGeometry(.17, 1).scale(1, 1.5, 1), bright, 30), drops = many('Chandelier drops', new THREE.OctahedronGeometry(.1, 0).scale(1, 1.8, 1), new THREE.MeshBasicMaterial({ color: 0xc8f0ff }), 30); for (let i = 0; i < 30; i++) { const ring = i < 14 ? 0 : i < 24 ? 1 : 2, n = [14, 10, 6][ring], a = (i - [0, 14, 24][ring]) / n * TAU, r = [2.3, 1.6, .9][ring], y = 7.6 + [0, .55, 1.05][ring]; lights.put(i, [Math.sin(a) * r, y + .24, Math.cos(a) * r]); lights.color(i, [0xffe08a, 0xffb0c8, 0xffd070][i % 3]); drops.put(i, [Math.sin(a) * r, y - .28, Math.cos(a) * r]); }
  // Next to the divan: a small table with fruit, a tall lantern, a stack of books, his shoes and floor cushions.
  const side = addGroup(THREE, room, 'Fruit table', -2.55, 0, -1.75), [, dot, pipe] = own(side); pipe(0x7a4a2c, 0, .55, 0, .46, .46, .07, 16); pipe(0xffc93c, 0, .28, 0, .07, .24, .52, 9); pipe(0x4a88c8, 0, .66, 0, .32, .16, .16, 14); [[-.12, .8, .06, 0xe0486e], [.13, .8, .05, 0xffa03c], [0, .8, -.12, 0x7ac85c], [.01, .92, .02, 0xffd84a]].forEach(([x, y, z, tint]) => dot(tint, x, y, z, .12));
  const tower = addGroup(THREE, room, 'Tall lantern', 2.75, 0, -2.35), [, bead, post] = own(tower); post(0xffc93c, 0, .06, 0, .3, .36, .12, 12); post(0xffc93c, 0, .85, 0, .04, .05, 1.6, 8); mesh(new THREE.OctahedronGeometry(.3, 1).scale(1, 1.35, 1), bright, 0, 1.98, 0, 1, 1, 1, tower); mesh(new THREE.ConeGeometry(.26, .28, 8), gold, 0, 2.42, 0, 1, 1, 1, tower); bead(0xe0486e, 0, 1.2, 0, .1);
  const books = addGroup(THREE, room, 'Stack of books', -3.25, 0, -.7), [slab] = own(books); [0xe0486e, 0x2aa8a8, 0xffb03c, 0x8a5ad8].forEach((tint, i) => { slab(tint, 0, .07 + i * .13, 0, .56 - .04 * i, .11, .42).rotation.y = .3 * Math.sin(i * 2.1); slab(0xfff6e4, .02, .07 + i * .13, .02, .52 - .04 * i, .07, .42).rotation.y = .3 * Math.sin(i * 2.1); });
  const floor = many('Floor cushions', new THREE.SphereGeometry(1, 12, 7).scale(.46, .16, .46), white, 7); [[3.3, .9], [3.6, 1.9], [2.7, 2.6], [-3.5, .55], [-3.3, 2.9], [-1.2, 3.4], [1.3, 3.5]].forEach(([x, z], i) => { floor.put(i, [x, .16, z], .9 + .2 * chance(i), [0, i, 0]); floor.color(i, TINTS[(i * 5 + 1) % 6]); });
}
