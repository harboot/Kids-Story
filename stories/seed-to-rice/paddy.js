import { addGroup } from '../../core/geometry.js';
import { createPathMover } from '../../core/path-mover.js';
import { smooth } from '../../core/story-timeline.js';
import { buildCart } from './cart.js';
import { bladesOf, createTrays } from './plants.js';
import { TAU, arc, chance, createInstances, createPropSet, lambert, shapeOf } from './props.js';

// Pak Tani's flooded field (scene 2; harvest.js shows the same place in gold for scene 3): two sheets
// of water behind low mud banks, rows of rice, and the things that live and stand there.
export const PADDY = Object.freeze({
  left: -7, right: 7, back: -7.3, front: 4.6, water: .26, bank: .36, path: -2.8, // the bank between the two fields runs along x = path
  rows: 7, columns: 8, first: -3.4, step: .55, // the big block: front row, distance between rows
  extra: Object.freeze({ rows: 3, hills: 7, x: 3.05, z: .5, across: .5, along: .37 }), // the rows Pak Tani throws
  egret: Object.freeze([5.3, 1.1]), frogs: Object.freeze([-5, 3]), wheel: Object.freeze([-4.6, -9]), hut: Object.freeze([4.4, -10]), kite: Object.freeze([-7.6, -11.6]), cart: Object.freeze([-4.9, 6.5]), bed: .8,
});
const P = PADDY;
/** Where hill `i` of row `row` stands. */
export const hillAt = (row, i) => [(i - (P.columns - 1) / 2) * .5, P.first - row * P.step];
export const extraAt = (row, i) => [P.extra.x + row * P.extra.across, P.extra.z + i * P.extra.along];
/** The height the camera has to clear. */
export const paddyGround = (x, z) => (Math.hypot(x - P.wheel[0], z - P.wheel[1]) < 2.4 ? 4 : Math.hypot(x - P.hut[0], z - P.hut[1]) < 2.8 ? 4.4 : Math.hypot(x + 5.2, z + 2.2) < 1 ? 2 : Math.hypot(x - 4.3, z + 1.6) < 1.8 ? 1.5 : Math.hypot(x - P.cart[0], z - P.cart[1]) < 2 ? 1.4 : .5);

/** Rings that widen on the water and melt into its colour. `emit(x, z, size)`. */
export function createRipples(THREE, scene, count = 40) {
  const rings = createInstances(THREE, scene, 'Ripples', new THREE.RingGeometry(.86, 1, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff }), count), white = new THREE.Color(0xf4feff), water = new THREE.Color(0xb4dce4), tint = new THREE.Color();
  const pool = Array.from({ length: count }, () => ({ age: 9, x: 0, z: 0, size: 1 })); let next = 0;
  const ripples = {
    emit(x, z, size = .6) { Object.assign(pool[next], { age: 0, x, z, size }); next = (next + 1) % count; },
    update(dt) { pool.forEach((ring, i) => { ring.age += dt; const u = Math.min(1, ring.age / 1.5), r = u < 1 ? .05 + ring.size * (1 - (1 - u) ** 2) : .0001; rings.put(i, [ring.x, P.water + .03 + i * .0004, ring.z], r); rings.color(i, tint.copy(white).lerp(water, u)); }); rings.mesh.instanceColor.needsUpdate = true; },
    reset() { for (const ring of pool) ring.age = 9; next = 0; ripples.update(0); },
  };
  ripples.reset();
  return ripples;
}

/** The hills of rice, one instanced mesh. Every hill has `grow` 0..1 and may be on its way (`fly` 0..1 from `from`). */
function createRice(THREE, scene) {
  const geometry = bladesOf(THREE, [[0, 0], [.045, .03], [-.04, .035], [.005, -.05]], { height: .62, width: .035, leaves: 4, bend: .4 });
  const main = [], extra = [], all = [], add = ([x, z], list, grow = 0) => { const hill = { x, z, grow, start: grow, fly: 1, from: [x, 0, z], n: all.length }; all.push(hill); list?.push(hill); return hill; };
  for (let row = 0; row < P.rows; row++) for (let i = 0; i < P.columns; i++) add(hillAt(row, i), main);
  for (let row = 0; row < P.extra.rows; row++) for (let i = 0; i < P.extra.hills; i++) add(extraAt(row, i), extra);
  for (let row = 0; row < 6; row++) for (let i = 0; i < 6; i++) add([-6.5 + i * .5, -1.72 + row * .52], null, 1); // the neighbour's
  const plants = createInstances(THREE, scene, 'Rice hills', geometry, lambert(THREE, 0xffffff, { side: THREE.DoubleSide, emissive: 0x1a3408 }), all.length);
  all.forEach((_, i) => plants.color(i, [0x86d844, 0x9ae454, 0x78cc3e][i % 3]));
  let time = 0;
  const rice = {
    main, extra, tall: 0, wave: 0,
    update(dt) {
      time += dt;
      for (const hill of all) {
        const u = smooth(hill.fly), g = hill.grow <= .001 ? .0001 : 1, size = g * (.45 + .55 * smooth(hill.grow)) * (.9 + .25 * chance(hill.n)), sway = Math.sin(time * 1.5 + hill.x * .9 + hill.z * .5);
        const hop = rice.wave * Math.max(0, Math.sin(time * 5 - hill.x * .9 + hill.z * .6));
        plants.put(hill.n, [hill.from[0] + (hill.x - hill.from[0]) * u, hill.from[1] + (P.water - .06 - hill.from[1]) * u + arc(hill.fly, 1.3), hill.from[2] + (hill.z - hill.from[2]) * u],
          [size, size * (1 + .55 * rice.tall + .3 * hop), size], [.07 * sway + (hill.fly < 1 ? TAU * u : 0), chance(hill.n + 50) * TAU, .09 * sway]);
      }
    },
    reset() { time = rice.tall = rice.wave = 0; for (const hill of all) { hill.grow = hill.start; hill.fly = 1; } rice.update(0); },
  };
  rice.reset();
  return rice;
}

/** Water that mirrors the morning sky: soft patches of blue, gold and mud, with drifting reflections of the clouds. */
function createWater(THREE, scene) {
  const corners = [], colors = [], tones = [0x8ec8de, 0xa8dce8, 0xc4e8ea, 0xf0e8c4].map(hex => new THREE.Color(hex)), mud = new THREE.Color(0xb09a74), c = new THREE.Color(), nx = 20, nz = 18, w = (P.right - P.left) / nx, d = (P.front - P.back) / nz;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const x = P.left + i * w, z = P.back + j * d;
    [[[x, z], [x, z + d], [x + w, z + d]], [[x, z], [x + w, z + d], [x + w, z]]].forEach((face, n) => {
      const at = Math.max(0, Math.min(2.99, 1.5 + Math.sin(x * .7 + z * .3) + .5 * Math.sin(z * 1.3 - x * .4) + .5 * chance(i * 40 + j * 2 + n))), low = Math.floor(at);
      c.copy(tones[low]).lerp(tones[low + 1], at - low).lerp(mud, .3 * chance(i * 13 + j * 7 + n) ** 2);
      for (const [px, pz] of face) { corners.push([px, 0, pz]); colors.push(c.r, c.g, c.b); }
    });
  }
  const geometry = shapeOf(THREE, corners); geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const sheet = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, emissive: 0x1c3a44 })); sheet.name = 'Field water'; sheet.position.y = P.water; scene.add(sheet);
  const clouds = createInstances(THREE, scene, 'Cloud reflections', new THREE.CircleGeometry(1, 18).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xeaf8fa }), 24), glints = createInstances(THREE, scene, 'Water glints', new THREE.CircleGeometry(1, 4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff }), 46);
  const from = P.path + .6, long = P.right - from; let time = 0;
  const water = {
    update(dt) {
      time += dt;
      for (let i = 0; i < 24; i++) { const n = Math.floor(i / 4), part = i % 4, u = (n / 6 + time * .008) % 1, x = from + long * u + (part - 1.5) * .52, edge = smooth(Math.min(x - from, P.right - .3 - x) / .8), z = P.back + 1.6 + (n * 3 % 6) * 1.75 + (part % 2) * .16, r = (.36 + .2 * (part === 1 || part === 2)) * edge; clouds.put(i, [x, P.water + .008 + i * .0003, z], [Math.max(.0001, r * 1.35), 1, Math.max(.0001, r * .62)]); }
      for (let i = 0; i < 46; i++) { const s = Math.max(.0001, Math.sin(time * 1.4 + i * 2.1)); glints.put(i, [P.left + .4 + (P.right - P.left - .8) * chance(i + 9), P.water + .02, P.back + .5 + (P.front - P.back - 1) * chance(i + 77)], [.13 * s, 1, .025 * s]); }
    },
    reset() { time = 0; water.update(0); },
  };
  water.reset();
  return water;
}

export function buildBanks(THREE, scene, kit) {
  const { mesh, box, matte } = kit, banks = addGroup(THREE, scene, 'Mud banks'), midX = (P.left + P.right) / 2, midZ = (P.back + P.front) / 2, wide = P.right - P.left + 1.2, deep = P.front - P.back + 1.2;
  // [x, z, width, depth, top]: crossing banks differ a little in height, so their tops never share a level.
  for (const [x, z, w, d, top] of [[midX, P.back - .2, wide, .8, P.bank + .03], [midX, P.front + .25, wide, .9, P.bank + .03], [P.left - .2, midZ, .8, deep, P.bank + .015], [P.right + .2, midZ, .8, deep, P.bank + .015], [P.path, midZ, 1, deep - .4, P.bank]]) {
    mesh(box, matte(0x9a7448), x, (top - .06 - .2) / 2, z, w, top - .06 + .2, d, banks); mesh(box, matte(0x7cc054), x, top - .03, z, w - .12, .06, d - .12, banks);
  }
  const edge = []; for (let i = 0; i < 120; i++) { const u = chance(i * 3.1), k = i % 5; edge.push(k === 0 ? [P.left + u * (P.right - P.left), P.back - .2] : k === 1 ? [P.left + u * (P.right - P.left), P.front + .25] : k === 2 ? [P.left - .2, P.back + u * (P.front - P.back)] : k === 3 ? [P.right + .2, P.back + u * (P.front - P.back)] : [P.path + (i % 2 ? .4 : -.4), P.back + u * (P.front - P.back)]); }
  const tufts = createInstances(THREE, banks, 'Bank grass', new THREE.ConeGeometry(.07, .3, 4).translate(0, .13, 0), matte(0xffffff), 120), flowers = createInstances(THREE, banks, 'Bank flowers', new THREE.IcosahedronGeometry(.06, 0), matte(0xffffff), 40);
  edge.forEach(([x, z], i) => { const s = .7 + .7 * chance(i + 30), dx = (chance(i + 8) - .5) * .2; tufts.put(i, [x + dx, P.bank - .02, z + dx], s); tufts.color(i, [0x4f9c48, 0x68b24c, 0xb8d874][i % 3]); if (i < 40) { flowers.put(i, [x - dx, P.bank + .14, z + .12], 1); flowers.color(i, [0xffffff, 0xffd84a, 0xff8ab0][i % 3]); } });
}

/** Short ways to add a box, a ball and a pipe to an object. */
export const shapesOf = (THREE, { mesh, box, round, matte }) => object => [(tint, x, y, z, w, h, d) => mesh(box, matte(tint), x, y, z, w, h, d, object), (tint, x, y, z, a, b = a, c = a) => mesh(round, matte(tint), x, y, z, a, b, c, object), (tint, x, y, z, t, b, h, sides = 8) => mesh(new THREE.CylinderGeometry(t, b, h, sides), matte(tint), x, y, z, 1, 1, 1, object)];

/** What stands round the field in every season: water wheel, hut, kite and hand cart (`load` fills the cart). */
export function addLandmarks(THREE, kit, prop, load = () => {}) {
  const { mesh, box, matte } = kit, own = shapesOf(THREE, kit), wood = 0xa8703c, dark = 0x7a4c2a, bamboo = 0xd8b45a, red = 0xd8553c, sun = 0xffd24a, straw = 0xe4c070;
  prop('water-wheel', 'Water wheel', P.wheel, 0, { y: 1.9, radius: 1.9 }, 'wheel', object => { // lifts water into a bamboo pipe
    const [part, , pipe] = own(object), wheel = addGroup(THREE, object, 'Bamboo wheel', 0, 1.95, 0), H = 1.95;
    for (const z of [-.5, .5]) for (const s of [-1, 1]) { const leg = pipe(dark, s * .5, H / 2, z, .07, .09, H + .3); leg.rotation.z = s * .26; }
    pipe(dark, 0, H, 0, .08, .08, 1.3).rotation.x = Math.PI / 2;
    for (const z of [-.24, .24]) { mesh(new THREE.TorusGeometry(1.6, .05, 6, 28), matte(bamboo), 0, 0, z, 1, 1, 1, wheel); mesh(new THREE.TorusGeometry(.8, .035, 5, 20), matte(bamboo), 0, 0, z, 1, 1, 1, wheel); for (let i = 0; i < 6; i++) mesh(box, matte(wood), 0, 0, z, .07, 3.2, .05, wheel).rotation.z = i * Math.PI / 6; }
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, bucket = mesh(new THREE.CylinderGeometry(.11, .1, .56, 8).rotateX(Math.PI / 2), matte(i % 2 ? 0x9cc05a : 0xb4cc68), Math.sin(a) * 1.66, Math.cos(a) * 1.66, 0, 1, 1, 1, wheel); bucket.rotation.z = -a; }
    part(0x7ab8d0, 0, .02, .1, 4, .12, 1.1); for (const z of [-.55, .75]) part(0x9a7448, 0, .04, z, 4.1, .24, .22); // the little stream
    const spout = pipe(bamboo, .9, 2.5, .9, .1, .1, 2.2); spout.rotation.x = 1.2; pipe(dark, .9, .95, 1.6, .05, .06, 1.9);
    const drops = createInstances(THREE, object, 'Wheel drops', new THREE.IcosahedronGeometry(.055, 0), new THREE.MeshLambertMaterial({ color: 0xdcf6ff, emissive: 0x3a6070 }), 26); let spin = 0;
    return (k, t, phase, dt) => { spin = dt ? spin + dt * (.5 + 1.9 * k) : 0; wheel.rotation.z = -spin; for (let i = 0; i < 26; i++) { const u = (t * .7 + i / 26) % 1; drops.put(i, i % 2 ? [.9 + .1 * Math.sin(i), 2.05 - 1.75 * u * u, 1.95 + .5 * u] : [1.2 + .5 * chance(i), 3 - 2.8 * u * u, (chance(i + 4) - .5) * .5], .7 + .6 * k); } };
  });
  prop('hut', 'Field hut', P.hut, -.35, { y: 1.8, radius: 2 }, 'knock', object => { // the place to rest; a tap rings the bamboo bell
    const [part, ball, pipe] = own(object); for (const x of [-1.3, 1.3]) for (const z of [-1, 1]) pipe(wood, x, 1.3, z, .07, .09, 2.7);
    part(0xc08850, 0, .8, 0, 2.9, .12, 2.3); for (let i = 0; i < 6; i++) part(i % 2 ? 0xd8a864 : 0xc89858, -1.2 + i * .48, .875, 0, .44, .04, 2.2); for (const x of [-1.3, 1.3]) part(bamboo, x, 1.2, 0, .06, .06, 2); part(bamboo, 0, 1.2, -1, 2.6, .06, .06);
    const roof = (radius, top, h, tint, y) => mesh(new THREE.CylinderGeometry(top, radius, h, 4).rotateY(Math.PI / 4), matte(tint), 0, y, 0, 3.7, 1, 3.1, object); roof(.74, .42, .7, straw, 2.85); roof(.5, .06, .8, 0xd0a858, 3.45);
    part(0x6a9ad8, -.55, .915, .1, 1.1, .04, .7); ball(0xb8603c, .6, 1.05, -.4, .18, .2, .18); pipe(0xb8603c, .6, 1.27, -.4, .07, .09, .12); ball(bamboo, .55, .98, .4, .24, .12, .2); part(red, .55, 1.1, .4, .3, .05, .26); // jug, lunch basket
    for (let i = 0; i < 3; i++) part(dark, 0, .2 + i * .22, 1.3 + (2 - i) * .16, .8, .06, .16);
    const bell = addGroup(THREE, object, 'Bamboo bell', .7, 2.5, 1.1); mesh(new THREE.CylinderGeometry(.13, .13, .55, 10), matte(0xc89a48), 0, -.5, 0, 1, 1, 1, bell); mesh(box, matte(dark), 0, -.5, .125, .05, .34, .03, bell); mesh(box, matte(dark), 0, -.12, 0, .02, .26, .02, bell);
    return (k, t, phase) => { bell.rotation.z = .06 * Math.sin(t * 1.2) + .5 * k * Math.sin(phase); };
  });
  prop('kite', 'Kite', P.kite, .3, { y: 8.6, radius: 1.7 }, 'breeze', object => { // a tap: it loops the loop
    const [, , pipe] = own(object); pipe(wood, -2.6, .5, 1.2, .05, .06, 1.2); // the post stands to one side, so the string never hangs straight
    const kite = addGroup(THREE, object, 'Kite sail'), string = addGroup(THREE, object, 'Kite string', -2.6, 1, 1.2), sail = (tint, points) => mesh(shapeOf(THREE, points), lambert(THREE, tint, { side: THREE.DoubleSide, emissive: 0x402010 }), 0, 0, 0, 1, 1, 1, kite);
    sail(0xf0503c, [[0, 1, 0], [-.75, .2, 0], [0, .2, .12]]); sail(0xffc83a, [[0, 1, 0], [0, .2, .12], [.75, .2, 0]]); sail(0x4a9ae0, [[-.75, .2, 0], [0, -1, 0], [0, .2, .12]]); sail(0x5ac07a, [[0, .2, .12], [0, -1, 0], [.75, .2, 0]]);
    mesh(box, matte(0xfaf4e4), 0, 0, .5, .018, .018, 1, string).name = 'String';
    const bows = Array.from({ length: 5 }, (_, i) => { const bow = addGroup(THREE, object, 'Kite tail'); mesh(box, matte([0xff7a9a, sun, 0x7ac8f5][i % 3]), 0, 0, 0, .34, .12, .03, bow); return bow; }), at = new THREE.Vector3(), aim = new THREE.Vector3();
    let around = 0;
    return (k, t, phase, dt) => {
      around = dt ? around + dt * 3 * k : 0; if (k < .01) around = 0; const a = TAU * smooth(Math.min(1, around / 4.4));
      at.set(.5 * Math.sin(t * .6) + 1.3 * Math.sin(a), 8.6 + .3 * Math.sin(t * .9) + 1.3 * (1 - Math.cos(a)), 0); kite.position.copy(at); kite.rotation.set(-.3, 0, .14 * Math.sin(t * .8) - a);
      bows.forEach((bow, i) => { const r = 1.25 + i * .34, tilt = kite.rotation.z + .18 * Math.sin(t * 2 - i * .8); bow.position.set(at.x + Math.sin(tilt) * r, at.y - Math.cos(tilt) * r, -.1); bow.rotation.z = .5 * Math.sin(t * 1.8 - i); });
      aim.copy(at).sub(string.position); string.rotation.set(-Math.atan2(aim.y, Math.hypot(aim.x, aim.z)), Math.atan2(aim.x, aim.z), 0, 'YXZ'); string.scale.z = aim.length();
    };
  });
  prop('cart', 'Hand cart', P.cart, -1.5, { y: .7, radius: 1.3 }, 'creak', object => {
    const { frame, wheels } = buildCart(THREE, kit, object, P.bed); load(frame);
    return (k, t, phase) => { frame.position.y = .1 * k * Math.sin(phase * .9) ** 2; for (const wheel of wheels) wheel.rotation.x = .5 * k * Math.sin(phase * .5); };
  });
}

export function createPaddy(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, round, matte } = kit, own = shapesOf(THREE, kit);
  buildBanks(THREE, scene, kit);
  const water = createWater(THREE, scene), rice = createRice(THREE, scene), ripples = createRipples(THREE, scene), { targets, prop, update, reset } = createPropSet(THREE, scene, sound), trays = createTrays(THREE, kit);

  addLandmarks(THREE, kit, prop, frame => { for (const z of [-.1, .5]) trays.add(frame, -.12, P.bed + .012, z); });
  prop('frogs', 'Frogs', P.frogs, 0, { y: .5, radius: 1.1 }, 'croak', object => { // three on their lily pads, hopping one after another
    const [, ball] = own(object), W = P.water, frogs = [[-.65, .1, 1.1, 0x6cc83c], [.1, -.35, 1.3, 0x4fae44], [.72, .3, 1, 0x9ad848]].map(([x, z, s, tint], i) => {
      mesh(new THREE.CylinderGeometry(.44, .4, .04, 14, 1, false, .3, TAU - .5), matte(i % 2 ? 0x4a9a50 : 0x5cb058), x, W + .05, z, 1, 1, 1, object);
      const frog = addGroup(THREE, object, 'Frog', x, W + .07, z, .3 - i * .3), put = (color, px, py, pz, a, b = a, c = a) => mesh(round, matte(color), px, py, pz, a, b, c, frog); frog.scale.setScalar(s);
      put(tint, 0, .13, 0, .17, .13, .19); put(0xf4f0b8, 0, .1, .07, .13, .09, .13); for (const e of [-1, 1]) { put(tint, e * .08, .26, .08, .06); put(0xffffff, e * .085, .275, .115, .04); put(0x1a1a20, e * .085, .28, .148, .02); put(tint, e * .15, .06, -.05, .07, .06, .13); put(tint, e * .12, .02, .15, .05, .02, .06); } put(0xd8604a, 0, .165, .165, .07, .01, .02);
      const throat = addGroup(THREE, frog, 'Frog throat', 0, .08, .15); mesh(round, matte(0xfff8d0), 0, 0, 0, .06, .05, .05, throat); return { frog, throat, i };
    });
    ball(0xff9ac0, -.25, W + .16, .5, .11, .13, .11); for (let i = 0; i < 6; i++) ball(0xffc4dc, -.25 + Math.sin(i * 1.047) * .13, W + .11, .5 + Math.cos(i * 1.047) * .13, .08, .07, .08);
    return (k, t, phase) => frogs.forEach(({ frog, throat, i }) => { frog.position.y = W + .07 + .55 * k * Math.max(0, Math.sin(phase * .75 - i * .9)) ** 2; throat.scale.setScalar(1 + .7 * Math.max(0, Math.sin(t * 2.2 + i * 1.9)) ** 3 + .5 * k); });
  });
  prop('egret', 'Egret', P.egret, -1.1, { y: .9, radius: .95 }, 'wings', object => { // flies up, looks round and lands again
    const bird = addGroup(THREE, object, 'Egret body', 0, .95, 0), white = 0xfffefa, put = (parent, tint, x, y, z, a, b = a, c = a) => mesh(round, matte(tint), x, y, z, a, b, c, parent), legs = addGroup(THREE, bird, 'Egret legs', 0, -.1, -.02);
    put(bird, white, 0, 0, 0, .19, .2, .36); put(bird, 0xf0f0ec, 0, .02, -.38, .1, .06, .2); for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(.018, .018, .85, 6), matte(0x3a3a40), s * .07, -.45, 0, 1, 1, 1, legs);
    const neck = addGroup(THREE, bird, 'Egret neck', 0, .08, .26); for (let i = 0; i < 6; i++) put(neck, white, 0, .06 + i * .085, .05 * Math.sin(i * 1.1), .062, .07, .062); put(neck, white, 0, .57, .06, .08, .075, .11); mesh(new THREE.ConeGeometry(.032, .3, 6).rotateX(Math.PI / 2), matte(0xffb02e), 0, .56, .3, 1, 1, 1, neck); for (const s of [-1, 1]) put(neck, 0x1a1a20, s * .065, .59, .1, .015);
    const wings = [-1, 1].map(s => { const wing = addGroup(THREE, bird, 'Egret wing', s * .13, .1, 0); mesh(shapeOf(THREE, [[0, 0, .24], [s * .75, 0, .08], [0, 0, -.3], [s * .75, 0, .08], [s * .95, 0, -.22], [0, 0, -.3]]), lambert(THREE, white, { side: THREE.DoubleSide, emissive: 0x404040 }), 0, 0, 0, 1, 1, 1, wing); return { wing, s }; });
    return (k, t, phase) => { const up = smooth(k); bird.position.set(.5 * up * Math.sin(phase * .25), .95 + 1.5 * up, 0); for (const { wing, s } of wings) wing.rotation.z = s * (-1.45 * (1 - up) + up * .55 * Math.sin(phase * 1.1)); legs.rotation.x = .9 * up; neck.rotation.x = (1 - up) * (.18 + .3 * Math.max(0, Math.sin(t * .7)) ** 4) + .4 * up; };
  }, { duration: 3 });
  createDucks(prop, { THREE, kit, ripples });

  const tray = trays.add(scene, 0, 0, 0); tray.object.scale.setScalar(.85);
  let drip = 0;
  return {
    targets, rice, ripples, tray,
    update(dt) { water.update(dt); rice.update(dt); update(dt); tray.blades.rotation.z = .03 * Math.sin((drip += dt) * 1.6); ripples.update(dt); },
    reset() { drip = 0; water.reset(); rice.reset(); ripples.reset(); reset(); },
  };
}

/** One duck (i 0: the white mother; others: yellow ducklings) with the parts that move. */
export function buildDuck(THREE, kit, object, size, i) {
  const { mesh, round, matte } = kit;
  const duck = addGroup(THREE, object, 'Duck'), body = addGroup(THREE, duck, 'Duck body'), tint = i ? 0xffe05a : 0xfffdf4, put = (parent, color, x, y, z, a, b = a, c = a) => mesh(round, matte(color), x, y, z, a, b, c, parent); duck.scale.setScalar(size);
  put(body, tint, 0, .12, 0, .2, .17, .3); put(body, tint, 0, .22, -.28, .1, .08, .12); const head = addGroup(THREE, body, 'Duck head', 0, .24, .2); put(head, tint, 0, .06, 0, .08, .14, .08); put(head, tint, 0, .2, .02, .13, .125, .14); put(head, 0xff9a2e, 0, .17, .17, .075, .03, .1); for (const s of [-1, 1]) put(head, 0x1a1a20, s * .1, .235, .09, .02);
  const wings = [-1, 1].map(s => { const wing = addGroup(THREE, body, 'Duck wing', s * .17, .19, .04); put(wing, i ? 0xf4c840 : 0xe8ecec, s * .02, -.05, -.06, .045, .11, .2); return { wing, s }; });
  return { duck, body, head, wings, i };
}

/** The ducks' lane goes all the way round Pak Tani, clear of the rice, the egret and the buffalo's track. */
export const DUCK_LANE = Object.freeze([[-1.95, 0, 2.6], [-1.95, 0, -2], [-1.3, 0, -2.75], [5.6, 0, -2.75], [6.4, 0, -2.1], [6.4, 0, 2.8], [5.7, 0, 3.5], [-1.2, 0, 3.5]]);
function createDucks(prop, { THREE, kit, ripples }) {
  const { mesh, round, matte } = kit, lane = createPathMover(DUCK_LANE, { closed: true });
  prop('ducks', 'Ducks', [0, 0], 0, { y: P.water + .3, radius: 1.1 }, 'quack', object => {
    const ducks = [1.25, .62, .58, .64, .6].map((size, i) => buildDuck(THREE, kit, object, size, i));
    let gone = 0, wake = 0;
    return (k, t, phase, dt) => {
      gone = dt ? gone + dt * (.8 + .5 * k) : 0; wake += dt; const lead = lane.at(gone - 3.9).position; object.position.set(lead[0], 0, lead[2]);
      for (const { duck, body, head, wings, i } of ducks) {
        const { position: [x, , z], yaw } = lane.at(gone - 3.9 - (i ? .15 + i * .42 : 0)); duck.position.set(x - lead[0], P.water - .02 + .03 * Math.sin(t * 2.2 + i) + .22 * k * Math.max(0, Math.sin(phase - i * .8)) ** 2, z - lead[2]); duck.rotation.y = yaw;
        body.rotation.z = .07 * Math.sin(t * 3 + i); head.rotation.x = .12 * Math.sin(t * 2.6 + i); for (const { wing, s } of wings) wing.rotation.z = s * k * (.7 + .5 * Math.sin(phase + i));
      }
      if (wake > .55) { wake = 0; ripples.emit(lead[0], lead[2], .55); }
    };
  });
}
