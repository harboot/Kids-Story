import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone } from '../../core/terrain.js';
import { TAU, createInstances, createPropSet, lambert } from './props.js';

// Isaac's study, dimly lit and open at the front like a doll's house: a sunny window with a
// curtain, the table with the prism's stand, shelves of books, a candle and an inkwell.
export const STUDY = Object.freeze({
  half: 5.2, back: -3.8, front: 4.2, height: 4.8, window: Object.freeze({ x: -3.2, y: 2.7, width: 1.5, tall: 1.8 }),
  table: Object.freeze([0, -.7]), shelf: Object.freeze([4.55, -1.4]), desk: Object.freeze([-3.9, .7]), globe: Object.freeze([3.9, 1.5]),
});
const R = STUDY;

/** What the camera must clear at (x, z). */
export function studyGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (z < R.front + .4 && (Math.abs(x) > R.half - .5 || z < R.back + .5)) return 9;
  if (near(R.table, 1.2)) return 2.2;
  if (near(R.shelf, 1)) return 3.2;
  if (near(R.desk, 1)) return 1.8;
  return near(R.globe, .7) ? 1.7 : 0;
}

export function createStudy(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props;
  const drum = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n), W = R.window, depth = R.front - R.back, mid = (R.front + R.back) / 2;
  const wood = matte(0x8a5a34), dark = matte(0x553622), plaster = matte(0x8c8094), beam = matte(0x4a2e20), cream = matte(0xfaf0dc), brass = lambert(THREE, 0xe6b440, { emissive: 0x3a2400 });
  const spines = [matte(0xa8443c), matte(0x3a6a8a), matte(0x5a7a3a), matte(0xb88a34), matte(0x6a4a7a)];

  scene.add(createPatternGround(THREE, { size: 40, segments: 80, jitter: .1, name: 'Study floor',
    tint(x, z, h) {
      const row = Math.floor(x / .55), board = hash2(row, Math.floor((z + row % 2) / 2.2));
      return Math.abs(x) < R.half + .3 && z > R.back - .3 ? pickTone([0x8a6244, 0x7c563a, 0x956c4c, 0x72503a], board * .85 + h * .15) : pickTone([0x2a2640, 0x302c48], h);
    } }));
  // Walls with a hole for the window, beams, a rug and the sunny day outside.
  const wall = (x0, x1, y0, y1) => mesh(box, plaster, (x0 + x1) / 2, (y0 + y1) / 2, R.back - .15, x1 - x0, y1 - y0, .3);
  const wx0 = W.x - W.width / 2, wx1 = W.x + W.width / 2, wy0 = W.y - W.tall / 2, wy1 = W.y + W.tall / 2;
  wall(-R.half, wx0, 0, R.height); wall(wx1, R.half, 0, R.height); wall(wx0, wx1, 0, wy0); wall(wx0, wx1, wy1, R.height);
  for (const s of [-1, 1]) { mesh(box, plaster, s * (R.half + .15), R.height / 2, mid, .3, R.height, depth); mesh(box, beam, s * (R.half + .1), R.height / 2, R.front, .4, R.height, .4); mesh(box, dark, s * (R.half - .03), .45, mid, .1, .9, depth); }
  mesh(box, dark, 0, .45, R.back + .06, R.half * 2, .9, .1); mesh(box, beam, 0, R.height + .1, R.front, R.half * 2 + .8, .4, .4);
  for (const x of [-R.half + .1, -1.2, R.half - .1]) mesh(box, beam, x, R.height / 2, R.back + .08, .2, R.height, .16);
  mesh(box, beam, 0, R.height - .1, R.back + .1, R.half * 2, .3, .2);
  mesh(box, matte(0xfff2b8, { emissive: 0xd0b860 }), W.x, W.y, R.back - .45, W.width + .4, W.tall + .4, .05);
  for (const [x, y, w, h] of [[W.x, wy0 - .06, W.width + .2, .14], [W.x, wy1 + .06, W.width + .2, .14], [wx0 - .06, W.y, .14, W.tall], [wx1 + .06, W.y, .14, W.tall], [W.x, W.y, .06, W.tall], [W.x, W.y, W.width, .06]]) mesh(box, wood, x, y, R.back + .02, w, h, .12);
  mesh(box, dark, W.x + .45, wy1 + .3, R.back + .14, W.width + 1.5, .06, .06);
  mesh(drum(2.1, 2.1, .02, 30), matte(0x8a3a44), 0, .012, .3, 1.2, 1, .8); mesh(drum(1.7, 1.7, .02, 30), matte(0xc8a05a), 0, .024, .3, 1.2, 1, .8); mesh(drum(1.3, 1.3, .02, 30), matte(0x3a5a6a), 0, .036, .3, 1.2, 1, .8);

  // The table with the prism's little stand, papers and a quill.
  const [tx, tz] = R.table;
  mesh(box, wood, tx, .92, tz, 1.9, .1, .95); for (const dx of [-.85, .85]) for (const dz of [-.38, .38]) mesh(box, dark, tx + dx, .44, tz + dz, .11, .88, .11);
  mesh(drum(.12, .17, .06), brass, tx, 1, tz); mesh(drum(.03, .03, .24, 8), brass, tx, 1.12, tz);
  for (let i = 0; i < 4; i++) mesh(box, cream, tx - .6 + .07 * i, .98 + .006 * i, tz + .12, .38, .006, .3).rotation.y = .25 * i - .4;
  mesh(drum(.07, .09, .11), matte(0x2a2a3a), tx + .62, 1.03, tz + .2); mesh(new THREE.ConeGeometry(.035, .42, 4), cream, tx + .66, 1.24, tz + .2).rotation.z = -.4;

  // A writing desk with a candle, and pictures of light rays pinned up.
  prop('candle', 'Candle desk', R.desk, .5, { y: 1.2, radius: .7 }, 'candle', object => {
    mesh(box, wood, 0, .85, 0, 1.2, .08, .7, object); for (const x of [-.52, .52]) mesh(box, dark, x, .42, 0, .09, .84, .55, object);
    for (let i = 0; i < 3; i++) mesh(box, spines[i], -.25, .93 + i * .08, 0, .5 - i * .05, .075, .34, object).rotation.y = i * .15;
    mesh(drum(.09, .12, .05), brass, .3, .92, 0, 1, 1, 1, object); mesh(drum(.035, .035, .28, 8), cream, .3, 1.08, 0, 1, 1, 1, object);
    const flame = addGroup(THREE, object, 'Candle flame', .3, 1.3, 0); mesh(round, matte(0xffd060, { emissive: 0xd08020 }), 0, 0, 0, .04, .08, .04, flame);
    return (amount, time) => flame.scale.set(1 + .6 * amount, 1 + .8 * amount + .12 * Math.sin(time * 9), 1 + .6 * amount);
  });
  // A tall shelf of books.
  prop('books', 'Bookshelf', R.shelf, -Math.PI / 2, { y: 1.7, radius: .9 }, 'page', object => {
    for (const x of [-.85, .85]) mesh(box, dark, x, 1.5, 0, .1, 3, .45, object); for (const y of [.1, .9, 1.7, 2.5, 3]) mesh(box, wood, 0, y, 0, 1.75, .07, .45, object);
    const rows = [.14, .94, 1.74, 2.54].map((y, row) => { const shelf = addGroup(THREE, object, 'Book row', 0, y, 0); for (let i = 0; i < 9; i++) { const h = .45 + .22 * hash2(i, row); mesh(box, spines[(i + row) % 5], -.7 + i * .175, h / 2, 0, .13, h, .32, shelf); } return shelf; });
    return (amount, time, phase) => rows.forEach((row, i) => { row.position.z = .12 * amount * Math.sin(phase * .7 - i) ** 2; });
  });
  // A globe.
  prop('globe', 'Globe', R.globe, 0, { y: 1.2, radius: .7 }, 'spinner', object => {
    mesh(drum(.28, .34, .08), dark, 0, .04, 0, 1, 1, 1, object); mesh(drum(.05, .07, .8, 8), wood, 0, .45, 0, 1, 1, 1, object); mesh(new THREE.TorusGeometry(.43, .025, 6, 26), brass, 0, 1.2, 0, 1, 1, 1, object);
    const ball = addGroup(THREE, object, 'Globe ball', 0, 1.2, 0); mesh(new THREE.IcosahedronGeometry(1, 2), matte(0x4a8ab8), 0, 0, 0, .38, .38, .38, ball);
    for (let i = 0; i < 9; i++) { const a = i * 2.4, h = -.8 + i * .2; mesh(round, matte(0x8ab85a), Math.sin(a) * .34 * Math.cos(h), .36 * Math.sin(h), Math.cos(a) * .34 * Math.cos(h), .11, .09, .11, ball); }
    let spin = 0, last = 0;
    return (amount, time) => { const dt = Math.max(0, Math.min(.1, time - last)); last = time; spin += dt * (.2 + 4 * amount); ball.rotation.y = spin; };
  });

  const motes = createInstances(THREE, scene, 'Dust motes', new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xfff0c0 }), 30);
  let time = 0;
  const drift = () => { for (let i = 0; i < 30; i++) { const u = (i + .5) / 30, a = time * .4 + i * 2.4; motes.put(i, [W.x + (R.table[0] - W.x) * u + .1 * Math.sin(a), W.y + (1.35 - W.y) * u + .12 * Math.cos(a * 1.3), R.back + .2 + (R.table[1] - R.back - .2) * u + .1 * Math.sin(a * .7)], .012); } };
  drift();
  return { targets: props.targets, motes: motes.mesh, update(dt) { time += dt; props.update(dt); drift(); }, reset() { time = 0; props.reset(); drift(); } };
}

/** A flat see-through fan from `apex` to the two points `a` and `b` (all [x, y, z]), built round its apex. */
export function createFan(THREE, parent, name, apex, a, b, color, opacity) {
  const group = addGroup(THREE, parent, name, ...apex), geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, ...a.map((v, i) => v - apex[i]), ...b.map((v, i) => v - apex[i])], 3));
  const fan = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false, fog: false }));
  fan.name = `${name} light`; group.add(fan);
  return group;
}
export const RAINBOW = Object.freeze([0xff4a4a, 0xff9a30, 0xffe040, 0x50d060, 0x40b0ff, 0x5060e0, 0xa050e0]);
