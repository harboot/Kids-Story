import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone } from '../../core/terrain.js';
import { createPortHuron } from './country.js';
import { TAU, createInstances, createPropSet, lambert } from './props.js';

// The cellar of the Edisons' house in Port Huron, Michigan, one afternoon about 1857: a doll's
// house open at the front (z = CELLAR.front), with a high window on the garden and a stair up.
export const CELLAR = Object.freeze({
  half: 5.6, back: -4, front: 4.4, height: 6, window: Object.freeze({ x: .5, y: 3.2, width: 2.2, tall: 1.2 }),
  table: Object.freeze([1.75, -.15]), books: Object.freeze([-3.5, -3.45]), jars: Object.freeze([2.5, -3.55]),
  barrel: Object.freeze([-4.4, 1.3]), stair: Object.freeze([4.7, -.8]), stool: Object.freeze([-.75, .85]), chair: Object.freeze([-2.3, .15]),
});
const C = CELLAR;
export const TABLE_TOP = .84;

/** What the camera must clear at (x, z): walls and furniture. */
export function cellarGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (z < C.front + .4 && (Math.abs(x) > C.half - .4 || z < C.back + .4)) return 9;
  if (near(C.books, 1.4)) return 3.4;
  if (near(C.jars, 1.4)) return 3;
  if (near(C.stair, 1.5) || (x > C.stair[0] - 1.1 && z < -1.8)) return 6;
  if (near(C.table, 1.1)) return 2.1;
  return near(C.barrel, .9) ? 1.8 : 0;
}

/** The stone walls, the floor, the window with the garden behind it, the stair and the stores. */
export function createCellar(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props;
  const wood = matte(0x8a5a36), dark = matte(0x5e3a24), white = matte(0xf6f0e4), iron = matte(0x3c3a44), black = matte(0x2a2228),
    red = matte(0xb8443c), blue = matte(0x4a76a8), green = matte(0x3f7a4e), gold = matte(0xe0a83c), cream = matte(0xfaf0dc);
  const drum = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n);
  shell(THREE, scene, kit); createPortHuron(THREE, scene, kit);

  // The window high in the back wall: a squirrel peeks in from the garden.
  const W = C.window;
  prop('window', 'Cellar window', [W.x, C.back + .15], 0, { y: W.y, radius: .9 }, 'chirp', object => {
    for (const y of [-1, 1]) mesh(box, white, 0, W.y + y * (W.tall / 2 + .06), .02, W.width + .25, .12, .22, object);
    for (const x of [-1, 0, 1]) mesh(box, white, x * (W.width / 2 + .05), W.y, .02, .1, W.tall, .16, object);
    const peek = addGroup(THREE, object, 'Squirrel', .5, W.y - .75, -.25), fur = matte(0xc4743a);
    mesh(round, fur, 0, 0, 0, .2, .24, .16, peek); mesh(round, fur, 0, .27, .03, .17, .15, .14, peek); mesh(round, cream, 0, -.02, .12, .11, .15, .07, peek);
    for (const s of [-1, 1]) { mesh(new THREE.ConeGeometry(.05, .13, 5), fur, s * .1, .45, .02, 1, 1, 1, peek); mesh(round, black, s * .07, .3, .16, .024, .03, .016, peek); }
    for (let i = 0; i < 4; i++) mesh(round, fur, .22 + .04 * i, .02 + i * .12, -.06, .09 + .012 * i, .1, .09, peek);
    return (amount, time) => { peek.position.y = W.y - .42 + .28 * amount + .02 * Math.sin(time * 1.7); peek.position.x = .5 - .45 * amount; peek.rotation.z = .2 * amount * Math.sin(time * 7); };
  });

  // Shelves of books: one floats out and opens.
  prop('books', 'Bookshelf', C.books, 0, { y: 1.8, radius: 1.3 }, 'page', object => {
    mesh(box, dark, 0, 1.6, -.2, 2.3, 3.2, .08, object); for (const s of [-1, 1]) mesh(box, wood, s * 1.12, 1.6, 0, .1, 3.2, .5, object); mesh(box, wood, 0, 3.22, 0, 2.4, .12, .56, object);
    const covers = [red, blue, green, gold, matte(0x7a4a7a), cream];
    for (let row = 0; row < 4; row++) { const y = .25 + row * .74; mesh(box, wood, 0, y, 0, 2.2, .07, .48, object); for (let i = 0, x = -1.04; x < .98; i++) { const w = .1 + .08 * hash2(i, row + 20), h = .42 + .2 * hash2(i, row + 30); if (!(row === 2 && i > 5 && i < 9)) mesh(box, covers[Math.floor(hash2(i, row + 40) * 6)], x + w / 2, y + .035 + h / 2, .02, w * .9, h, .34, object); x += w; } }
    const book = addGroup(THREE, object, 'Open book', 0, 2, .1), halves = [-1, 1].map(s => { const half = addGroup(THREE, book, 'Book half'); mesh(box, red, s * .18, 0, 0, .36, .48, .03, half); mesh(box, cream, s * .17, 0, .03, .32, .43, .035, half); for (let i = 0; i < 4; i++) mesh(box, iron, s * .17, .12 - i * .08, .052, .22, .014, .004, half); return { half, s }; });
    return (amount, time, phase) => { book.position.set(0, 2 + .1 * amount * Math.sin(phase * .5), .1 + .9 * amount); for (const { half, s } of halves) half.rotation.y = -s * (1.4 - 1.15 * amount + .12 * amount * Math.sin(phase * .6)); };
  });

  // Jars of seeds, nails and buttons on a shelf: they hop.
  prop('jars', 'Jar shelf', C.jars, 0, { y: 2, radius: 1.2 }, 'clink', object => {
    for (const y of [1.1, 2.05]) { mesh(box, wood, 0, y, 0, 2.2, .09, .55, object); for (const s of [-1, 1]) mesh(box, dark, s * .9, y - .2, -.15, .08, .32, .25, object); }
    const tints = [0xd86a4a, 0x6ab0c8, 0xe0c050, 0x8ab85a, 0xa878c0];
    const jars = Array.from({ length: 10 }, (_, i) => { const y = i < 5 ? 1.15 : 2.1, jar = addGroup(THREE, object, 'Jar', -.84 + (i % 5) * .42, y, .02); mesh(drum(.14, .14, .34, 10), matte(tints[(i * 2) % 5]), 0, .17, 0, 1, 1, 1, jar); mesh(drum(.1, .12, .08, 10), cream, 0, .38, 0, 1, 1, 1, jar); mesh(box, white, 0, .17, .14, .15, .11, .02, jar); return { jar, y, i }; });
    return (amount, time, phase) => { for (const { jar, y, i } of jars) jar.position.y = y + .16 * amount * Math.abs(Math.sin(phase * .7 + i)); };
  });

  // The barrel with the house cat on it.
  prop('cat', 'House cat', C.barrel, 1.1, { y: 1.35, radius: .7 }, 'purr', object => {
    mesh(drum(.55, .48, 1.05), wood, 0, .53, 0, 1, 1, 1, object); for (const y of [.18, .88]) mesh(new THREE.TorusGeometry(.54, .035, 5, 18).rotateX(Math.PI / 2), iron, 0, y, 0, 1, 1, 1, object);
    const fur = matte(0x8a8690), stripe = matte(0x605c68), cat = addGroup(THREE, object, 'Cat', 0, 1.3, 0), head = addGroup(THREE, cat, 'Cat head', 0, .2, .3), tail = addGroup(THREE, cat, 'Cat tail', 0, 0, -.32);
    mesh(round, fur, 0, 0, 0, .27, .24, .38, cat); for (let i = 0; i < 3; i++) mesh(round, stripe, 0, .2, -.15 + i * .14, .2, .06, .04, cat);
    mesh(round, fur, 0, .08, .04, .2, .18, .18, head); for (const s of [-1, 1]) { mesh(new THREE.ConeGeometry(.07, .14, 5), fur, s * .12, .27, .03, 1, 1, 1, head); mesh(round, black, s * .075, .11, .21, .022, .03, .014, head); }
    mesh(round, matte(0xe8a0a0), 0, .05, .23, .03, .024, .02, head); for (let i = 0; i < 5; i++) mesh(round, i % 2 ? stripe : fur, 0, .04 + i * .11, -.05 - .02 * i, .065, .085, .065, tail);
    return (amount, time) => { cat.position.y = 1.3 + .3 * amount; head.rotation.y = .5 * amount; tail.rotation.z = .3 * Math.sin(time * 1.3) + .5 * amount * Math.sin(time * 5); };
  });

  return { targets: props.targets, update(dt) { props.update(dt); }, reset() { props.reset(); } };
}

/** Al's table of bottles. `brew` 0..1 makes them foam with coloured bubbles. */
export function createLabTable(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, [x, z] = C.table, object = addGroup(THREE, scene, 'Lab table', x, 0, z);
  const wood = matte(0x96612f), dark = matte(0x5e3a24), cork = matte(0xc89a5a), white = matte(0xf6f0e4);
  mesh(box, wood, 0, TABLE_TOP - .06, 0, 1.8, .12, .95, object); for (const sx of [-.8, .8]) for (const sz of [-.38, .38]) mesh(box, dark, sx, (TABLE_TOP - .1) / 2, sz, .1, TABLE_TOP - .1, .1, object); mesh(box, dark, 0, .25, 0, 1.65, .06, .7, object);
  const glass = new THREE.MeshLambertMaterial({ color: 0xeaf6ff, transparent: true, opacity: .34, depthWrite: false });
  const tints = [0xe8605a, 0x58b8e0, 0x8ad058, 0xf0c040, 0xb078d8];
  const flasks = [[-.64, .1, .2, .3], [-.3, -.18, .15, .46], [.06, .14, .22, .34], [.42, -.14, .14, .5], [.7, .16, .17, .28]].map(([fx, fz, r, h], i) => {
    const flask = addGroup(THREE, object, `Flask ${i + 1}`, fx, TABLE_TOP, fz), juice = lambert(THREE, tints[i], { emissive: tints[i], emissiveIntensity: .18 });
    mesh(new THREE.CylinderGeometry(r * .7, r * .92, h * .6, 10), juice, 0, h * .3, 0, 1, 1, 1, flask); mesh(new THREE.CylinderGeometry(r * .75, r, h, 10), glass, 0, h / 2, 0, 1, 1, 1, flask); mesh(new THREE.CylinderGeometry(.05, .06, .14, 8), glass, 0, h + .06, 0, 1, 1, 1, flask);
    mesh(box, white, 0, h * .35, r * .93, r * .9, .09, .015, flask); if (i % 2) mesh(new THREE.CylinderGeometry(.06, .05, .07, 8), cork, 0, h + .16, 0, 1, 1, 1, flask);
    return { flask, fx, fz, h, i };
  });
  mesh(box, matte(0xb8443c), .7, .34, .05, .36, .09, .28, object); mesh(box, matte(0x4a76a8), .68, .43, .03, .32, .08, .25, object);
  const bubbles = createInstances(THREE, object, 'Bubbles', round, new THREE.MeshLambertMaterial({ color: 0xf4fbff, emissive: 0x6a90a8, transparent: true, opacity: .82, depthWrite: false }), 40);
  const hit = new THREE.Mesh(new THREE.SphereGeometry(.95, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
  hit.name = 'Lab table hit area'; hit.position.set(0, TABLE_TOP + .2, 0); object.add(hit);
  let time = 0, extra = 0, wanted = 0, hidden = false;
  const table = {
    id: 'bottles', object, hit, brew: 0,
    onTap() { wanted = 2.2; sound('bubble'); },
    update(dt) {
      time += dt; wanted = Math.max(0, wanted - dt); extra += Math.max(-dt * 1.6, Math.min(dt * 1.6, Math.min(1, wanted) - extra));
      const brew = Math.max(table.brew, extra);
      if (brew < .01) { if (hidden) return; }
      for (let i = 0; i < 40; i++) {
        const f = flasks[i % 5], n = (time * (.5 + .3 * hash2(i, 3)) + hash2(i, 4)) % 1;
        bubbles.put(i, [f.fx + .2 * n * Math.sin(i * 2.3 + time), f.h + .14 + 1.25 * n * brew, f.fz + .16 * n * Math.cos(i * 1.7 + time)], brew < .01 ? .0001 : (.03 + .05 * hash2(i, 5)) * brew * (1 - .5 * n));
      }
      hidden = brew < .01;
      for (const { flask, fx, i } of flasks) flask.position.x = fx + .02 * brew * Math.sin(time * 9 + i);
    },
    reset() { time = extra = wanted = 0; hidden = false; table.brew = 0; table.update(0); },
  };
  table.update(0);
  return table;
}

function shell(THREE, scene, kit) {
  const { mesh, box, round, matte } = kit, H = C.half, T = C.height, W = C.window, depth = C.front - C.back, mid = (C.front + C.back) / 2;
  const mortar = matte(0x9a8e86), stones = [matte(0xb0a498), matte(0x9c9088), matte(0xbcae9c)], wood = matte(0x8a5a36), dark = matte(0x5e3a24), white = matte(0xf6f0e4);
  const radius = 80, geometry = new THREE.SphereGeometry(radius, 20, 14), at = geometry.attributes.position, colors = [], low = new THREE.Color(0xfbdca8), high = new THREE.Color(0x78b8ea), c = new THREE.Color();
  for (let i = 0; i < at.count; i++) { c.copy(low).lerp(high, Math.max(0, Math.min(1, at.getY(i) / radius / .4))); colors.push(c.r, c.g, c.b); }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.name = 'Afternoon sky'; dome.renderOrder = -2; scene.add(dome);
  scene.add(createPatternGround(THREE, { size: 44, segments: 88, jitter: .28, name: 'Cellar floor',
    tint(x, z, h) {
      if (Math.abs(x) < H + .3 && z > C.back && z < C.front) return pickTone([0xb08a64, 0xa27e5a, 0xbc966e], hash2(Math.floor(x / .8), Math.floor((z + 9) / .8)) * .8 + h * .2);
      return pickTone([0x6ca848, 0x78b450, 0x5e9a40], h);
    } }));
  // The back wall around the window, then the stones on all three walls.
  const wx0 = W.x - W.width / 2, wx1 = W.x + W.width / 2, wy0 = W.y - W.tall / 2, wy1 = W.y + W.tall / 2;
  const wall = (x0, x1, y0, y1) => mesh(box, mortar, (x0 + x1) / 2, (y0 + y1) / 2, C.back - .2, x1 - x0, y1 - y0, .3);
  wall(-H, wx0, 0, T); wall(wx0, wx1, 0, wy0); wall(wx0, wx1, wy1, T); wall(wx1, H, 0, T);
  for (const s of [-1, 1]) mesh(box, mortar, s * (H + .15), T / 2, mid, .3, T, depth);
  const blocked = (x, y) => x > wx0 - .45 && x < wx1 + .45 && y > wy0 - .3 && y < wy1 + .3;
  for (let row = 0; row < 12; row++) {
    const y = .26 + row * .5;
    for (let i = 0; i < 14; i++) { const x = -H + .35 + i * .8 + (row % 2) * .35; if (x < H - .2 && !blocked(x, y)) mesh(box, stones[Math.floor(hash2(i, row) * 3)], x, y, C.back - .03, .72, .42, .07); }
    for (const s of [-1, 1]) for (let i = 0; i < 10; i++) { const z = C.back + .45 + i * .84 + (row % 2) * .35; if (z < C.front - .2) mesh(box, stones[Math.floor(hash2(i + 20, row) * 3)], s * (H - .02), y, z, .07, .42, .74); }
  }
  // Grass and flowers just outside the window.
  for (let i = 0; i < 16; i++) { const x = wx0 + .1 + i * .13; mesh(new THREE.ConeGeometry(.07, .28 + .14 * hash2(i, 9), 5), matte(0x5e9a40), x, wy0 + .1, C.back - .42); }
  for (const x of [-.7, .15, 1.6]) mesh(round, matte(0xf8d040), x, wy0 + .34, C.back - .45, .08, .08, .05);
  // A wooden stair up to the house, with a rail.
  const [sx, sz] = C.stair;
  for (let i = 0; i < 9; i++) { mesh(box, wood, sx, .2 + i * .42, sz + 1.6 - i * .5, 1.6, .12, .55); mesh(box, dark, sx, (.2 + i * .42) / 2, sz + 1.6 - i * .5, 1.45, .2 + i * .42, .1); }
  for (let i = 0; i < 4; i++) mesh(box, dark, sx - .78, .7 + i * .84, sz + 1.6 - i, .08, 1, .08);
  mesh(box, wood, sx - .78, 2.5, sz + .1, .1, .1, 3.9).rotation.x = .7;
  // A landing at the top, and the door that leads up into the house.
  const top = .2 + 8 * .42, back = C.back + .12;
  mesh(box, wood, sx, top, C.back + .4, 1.6, .12, .8); mesh(box, dark, sx, top / 2, C.back + .1, .12, top, .12); mesh(box, dark, sx - .78, top + .5, C.back + .7, .08, 1, .08);
  mesh(box, white, sx, top + 1.1, back - .06, 1.34, 2.12, .08); mesh(box, matte(0x6a8a5a), sx, top + 1.06, back, 1.1, 1.98, .08);
  for (const y of [.55, 1.45]) mesh(box, matte(0x5a7a4c), sx, top + y, back + .05, .78, .66, .03); mesh(round, matte(0xe0a83c), sx - .38, top + 1, back + .1, .07, .07, .07);
  // Sacks, apples in a crate, onions and a lantern.
  for (const [x, z] of [[-4.8, -1.2], [-4.6, -2.1], [4.9, 3.3]]) { mesh(round, matte(0xc4a474), x, .36, z, .46, .4, .4); mesh(round, matte(0xc4a474), x, .8, z, .17, .15, .17); }
  mesh(box, wood, -4.2, .28, 3.2, .9, .5, .7); for (let i = 0; i < 12; i++) mesh(round, matte(i % 3 ? 0xc8483a : 0xe0a83c), -4.5 + (i % 4) * .2, .58 + .05 * (i % 2), 3 + Math.floor(i / 4) * .2, .11, .11, .11);
  for (const x of [-1.9, -1.5]) for (let i = 0; i < 4; i++) mesh(round, matte(0xd89a50), x + .05 * (i % 2), T - .45 - i * .22, C.back + .25, .13, .14, .13);
  const lamp = new THREE.MeshBasicMaterial({ color: 0xffd884 });
  mesh(box, matte(0x3c3a44), 3.6, T - .35, -1.6, .04, .7, .04); mesh(box, lamp, 3.6, T - .85, -1.6, .26, .34, .26); mesh(new THREE.ConeGeometry(.25, .2, 4), matte(0x3c3a44), 3.6, T - .6, -1.6);
  // Ceiling joists, and the house standing on the cellar.
  for (let i = 0; i < 5; i++) mesh(box, dark, -H + .4 + i * 2.6, T - .08, mid, .18, .18, depth);
  mesh(box, wood, 0, T + .14, mid, H * 2 + .7, .26, depth + .4);
  mesh(box, matte(0xe8d8b0), 0, T + 1.2, mid - .6, H * 2 - .6, 1.9, depth - 1.6);
  for (const x of [-3.4, -1.1, 1.1, 3.4]) { mesh(box, white, x, T + 1.2, C.front - 1.38, .92, 1.02, .04); mesh(box, matte(0x6aa0c8), x, T + 1.2, C.front - 1.35, .76, .86, .03); mesh(box, white, x, T + 1.2, C.front - 1.33, .05, .86, .02); }
  for (const s of [-1, 1]) mesh(box, matte(0x8a5a62), s * 2.8, T + 2.9, mid - .6, 6.3, .22, depth - 1.2).rotation.z = -s * .36;
  for (const s of [-1, 1]) mesh(box, white, s * (H + .2), T / 2, C.front + .05, .4, T + .1, .3);
  // The garden outside: trees and a fence.
  for (const [x, z, h] of [[-8.6, -5, 4.2], [8.8, -4, 4.4], [-9.4, 3, 3.6], [9.6, 3.5, 3.8], [-3, -10, 4.6], [4, -11, 5]]) {
    mesh(new THREE.CylinderGeometry(.14, .22, h * .5, 7), wood, x, h * .25, z);
    for (const [dx, dy, dz, r] of [[0, .72, 0, .3], [-.2, .56, .1, .23], [.21, .58, -.06, .24], [.04, .88, .04, .2]]) mesh(round, matte(dx > 0 ? 0x4f9a44 : 0x3f8a3c), x + dx * h, dy * h, z + dz * h, r * h, r * h * .85, r * h);
  }
  for (const s of [-1, 1]) for (let i = 0; i < 12; i++) { const x = s * (1.8 + i * .75); mesh(box, white, x, .5, 8.8, .16, 1, .06); mesh(new THREE.ConeGeometry(.11, .16, 4), white, x, 1.08, 8.8); }
}
