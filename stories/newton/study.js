import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone } from '../../core/terrain.js';
import { TAU, createInstances, createPropSet, lambert } from './props.js';

// Isaac's study, dimly lit and open at the front like a doll's house: a sunny window with a
// curtain, the table with the prism's stand, shelves of books, a candle and an inkwell.
export const STUDY = Object.freeze({
  half: 5.2, back: -3.8, front: 4.2, height: 4.8, window: Object.freeze({ x: -3.2, y: 2.7, width: 1.5, tall: 1.8 }),
  table: Object.freeze([0, -.7]), shelf: Object.freeze([4.55, -1.4]), desk: Object.freeze([-3.9, .7]), globe: Object.freeze([3.9, 1.5]),
  fire: Object.freeze([-4.85, -1.4]), cat: Object.freeze([-2.1, 2.3]), chest: Object.freeze([-4.2, 2.6]),
});
const R = STUDY;

/** What the camera must clear at (x, z). */
export function studyGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (z < R.front + .4 && (Math.abs(x) > R.half - .5 || z < R.back + .5)) return 9;
  if (near(R.table, 1.2)) return 2.2;
  if (near(R.shelf, 1)) return 3.2;
  if (near(R.desk, 1)) return 1.8;
  if (near(R.fire, 1.1)) return 2.6;
  if (near(R.cat, .7) || near(R.chest, .9)) return 1;
  return near(R.globe, .7) ? 1.7 : 0;
}

/** `wide` makes the table a big one for the great book of scene 9, without the prism's stand. */
export function createStudy(THREE, scene, kit, { sound = () => {}, wide = false } = {}) {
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

  // The table with the prism's little stand, papers and a quill; or the big table of scene 9.
  const [tx, tz] = R.table;
  if (wide) {
    mesh(box, wood, tx, .92, tz, 3.4, .12, 1.7); for (const dx of [-1.55, 1.55]) for (const dz of [-.7, .7]) mesh(box, dark, tx + dx, .44, tz + dz, .2, .88, .2);
    mesh(box, dark, tx, .78, tz, 3.2, .16, 1.5);
  } else {
    mesh(box, wood, tx, .92, tz, 1.9, .1, .95); for (const dx of [-.85, .85]) for (const dz of [-.38, .38]) mesh(box, dark, tx + dx, .44, tz + dz, .11, .88, .11);
    mesh(drum(.12, .17, .06), brass, tx, 1, tz); mesh(drum(.03, .03, .24, 8), brass, tx, 1.12, tz);
    for (let i = 0; i < 4; i++) mesh(box, cream, tx - .6 + .07 * i, .98 + .006 * i, tz + .12, .38, .006, .3).rotation.y = .25 * i - .4;
    mesh(drum(.07, .09, .11), matte(0x2a2a3a), tx + .62, 1.03, tz + .2); mesh(new THREE.ConeGeometry(.035, .42, 4), cream, tx + .66, 1.24, tz + .2).rotation.z = -.4;
  }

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

  // Over the table: a shelf of jars and bottles, framed drawings and bunches of herbs.
  mesh(box, wood, -.5, 3.78, R.back + .22, 3, .07, .4);
  for (let i = 0; i < 9; i++) { const x = -1.85 + i * .34, tall = .22 + .16 * hash2(i, 3), tint = matte([0x6ab0c8, 0xc87a9a, 0x8ac06a, 0xe0b050, 0x9a8ad0][i % 5]); mesh(drum(.1, .11, tall, 10), tint, x, 3.82 + tall / 2, R.back + .22); mesh(drum(.045, .045, .1, 8), cream, x, 3.87 + tall, R.back + .22); }
  const frame = (x, y, w, h, draw) => { mesh(box, brass, x, y, R.back + .03, w + .14, h + .14, .05); mesh(box, cream, x, y, R.back + .065, w, h, .02); draw(x, y, R.back + .09); };
  frame(-1.75, 2.45, .7, .9, (x, y, z) => { for (let i = 0; i < 5; i++) mesh(box, spines[i], x + .02, y - .24 + i * .12, z, .5, .025, .01).rotation.z = .12 * (i - 2); mesh(new THREE.CircleGeometry(.12, 3), matte(0x6ab0c8), x - .24, y, z + .005); });
  frame(-.55, 2.75, 1, .7, (x, y, z) => { for (const r of [.1, .2, .3]) mesh(new THREE.TorusGeometry(r, .01, 4, 30), dark, x, y, z); mesh(new THREE.CircleGeometry(.06, 14), matte(0xf2b030), x, y, z + .005); for (const [dx, dy] of [[.1, 0], [-.14, .14], [.05, -.3]]) mesh(round, matte(0x3a6a8a), x + dx, y + dy, z + .01, .035, .035, .02); });
  frame(.65, 2.4, .65, .8, (x, y, z) => { mesh(new THREE.CircleGeometry(.2, 20), matte(0xb8b4c8), x, y + .08, z); for (let i = 0; i < 4; i++) mesh(box, dark, x, y - .18 - i * .06, z, .45, .015, .01); });
  for (let i = 0; i < 6; i++) { const x = 1.5 + i * .5; mesh(box, dark, x, 4.3, R.back + .14, .015, .34, .015); for (let j = 0; j < 4; j++) mesh(new THREE.ConeGeometry(.07, .3, 5), matte([0x6a8a4a, 0x8a9a5a, 0xa88ab0][(i + j) % 3]), x + .06 * Math.cos(j * 2), 4.02 - .02 * j, R.back + .14 + .06 * Math.sin(j * 2)).rotation.x = Math.PI; }
  // A chest of scrolls, a plant on the sill and a hanging lamp.
  const [hx, hz] = R.chest;
  mesh(box, wood, hx, .3, hz, 1.1, .6, .7); mesh(box, brass, hx, .45, hz + .36, .14, .18, .03); for (const dx of [-.42, .42]) mesh(box, dark, hx + dx, .3, hz, .08, .62, .72);
  for (let i = 0; i < 5; i++) mesh(drum(.07, .07, .62, 8).rotateZ(Math.PI / 2), cream, hx + .06 * (i % 2), .67 + .1 * Math.floor(i / 3), hz - .2 + (i % 3) * .2);
  mesh(drum(.14, .1, .2, 9), matte(0xb4663e), W.x - .45, wy0 + .12, R.back + .2); for (let i = 0; i < 7; i++) mesh(round, matte(0x5e9c4a), W.x - .45 + .1 * Math.cos(i), wy0 + .3 + .03 * i, R.back + .2 + .08 * Math.sin(i), .09, .06, .09);
  mesh(box, dark, -2.1, 4.3, .2, .02, 1, .02); mesh(round, matte(0xffd060, { emissive: 0xc08020 }), -2.1, 3.75, .2, .16, .2, .16); mesh(new THREE.ConeGeometry(.28, .2, 8), brass, -2.1, 3.98, .2);

  prop('clock', 'Wall clock', [4.35, R.back + .2], 0, { y: 3.1, radius: .6 }, 'stop', object => {
    mesh(box, dark, 0, 2.75, 0, .7, 1.7, .22, object); mesh(drum(.3, .3, .05, 24).rotateX(Math.PI / 2), cream, 0, 3.2, .13, 1, 1, 1, object); mesh(new THREE.TorusGeometry(.31, .035, 6, 28), brass, 0, 3.2, .16, 1, 1, 1, object); mesh(new THREE.ConeGeometry(.45, .35, 4), dark, 0, 3.75, 0, 1, 1, .4, object).rotation.y = Math.PI / 4;
    const hand = addGroup(THREE, object, 'Clock hand', 0, 3.2, .19); mesh(box, dark, 0, .1, 0, .03, .22, .02, hand);
    const swing = addGroup(THREE, object, 'Pendulum', 0, 2.8, .15); mesh(box, brass, 0, -.35, 0, .025, .7, .02, swing); mesh(round, brass, 0, -.72, 0, .12, .12, .04, swing);
    let turn = 0, last = 0;
    return (amount, time) => { const dt = Math.max(0, Math.min(.1, time - last)); last = time; turn += dt * (.3 + 5 * amount); hand.rotation.z = -turn; swing.rotation.z = .3 * Math.sin(time * 2.6); };
  });
  prop('fire', 'Fireplace', R.fire, Math.PI / 2, { y: .9, radius: .9 }, 'fire', object => {
    const brick = [matte(0xb4664a), matte(0x9a5640)];
    for (const x of [-.75, .75]) for (let i = 0; i < 6; i++) mesh(box, brick[(i + (x > 0 ? 1 : 0)) % 2], x, .14 + i * .27, 0, .34, .25, .5, object); mesh(box, dark, 0, 1.76, .05, 2.1, .18, .64, object); mesh(box, matte(0x241a20), 0, .8, -.2, 1.2, 1.6, .06, object); mesh(box, brick[1], 0, 3, -.1, 1.4, 2.4, .3, object); mesh(box, matte(0x6a5a5a), 0, .04, .2, 1.8, .08, .9, object);
    for (const [x, turn] of [[-.18, .3], [.18, -.3]]) mesh(drum(.09, .09, .8, 8).rotateZ(Math.PI / 2), wood, x, .18, .05, 1, 1, 1, object).rotation.y = turn;
    const flames = [[-.25, .5, 0xff8020], [0, .72, 0xffb030], [.25, .45, 0xffe070]].map(([x, h, tint]) => { const flame = addGroup(THREE, object, 'Flame tongue', x, .22, .05); mesh(new THREE.ConeGeometry(.16, h, 6), matte(tint, { emissive: tint }), 0, h / 2, 0, 1, 1, 1, flame); return flame; });
    mesh(drum(.12, .1, .26, 10), matte(0x3a6a8a), -.6, 1.98, .1, 1, 1, 1, object); mesh(drum(.09, .12, .05), brass, .55, 1.87, .1, 1, 1, 1, object); mesh(drum(.03, .03, .26, 8), cream, .55, 2.02, .1, 1, 1, 1, object); mesh(round, matte(0xffd060, { emissive: 0xd08020 }), .55, 2.2, .1, .035, .07, .035, object);
    return (amount, time) => flames.forEach((flame, i) => { flame.scale.set(1 + .3 * amount, 1 + .5 * amount + .12 * Math.sin(time * 9 + i * 2), 1 + .3 * amount); });
  });
  prop('cat', 'Sleeping cat', R.cat, .7, { y: .3, radius: .7 }, 'purr', object => {
    mesh(drum(.55, .55, .09, 18), matte(0x3a5a6a), 0, .07, 0, 1, 1, .8, object);
    const body = addGroup(THREE, object, 'Cat body'), fur = matte(0x6a6470), pale = matte(0xf0e8e0), black = matte(0x241c1c);
    mesh(round, fur, 0, .27, 0, .34, .2, .28, body); const head = addGroup(THREE, body, 'Cat head', .28, .3, .14); mesh(round, fur, 0, 0, 0, .17, .14, .16, head); mesh(round, pale, .11, -.05, .03, .07, .05, .09, head); for (const s of [-1, 1]) { mesh(new THREE.ConeGeometry(.06, .11, 4), fur, 0, .14, s * .09, 1, 1, 1, head); mesh(box, black, .155, .02, s * .065, .012, .012, .06, head); }
    const tail = addGroup(THREE, body, 'Cat tail', -.3, .2, 0); for (let i = 0; i < 7; i++) mesh(round, i === 6 ? pale : fur, .02 + .075 * i, 0, .22 + .09 * Math.sin(i * .5), .07, .06, .07, tail);
    return (amount, time, phase) => { head.position.y = .3 + .2 * amount; tail.rotation.y = .1 * Math.sin(time * 1.2) + .35 * amount * Math.sin(phase * .6); body.scale.y = 1 + .04 * Math.sin(time * 2); };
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
