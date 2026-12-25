import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone, waves } from '../../core/terrain.js';
import { createHouse, houseMaterials } from './house.js';
import { TAU, createInstances, createPropSet, lambert } from './props.js';

// The orchard at Woolsthorpe at dusk: the great apple tree with its bench, younger trees,
// a basket of apples, a hedgehog, the moon already up and fireflies.
export const ORCHARD = Object.freeze({
  bench: Object.freeze([0, -.3]), tree: Object.freeze([-1.5, -2.2]), basket: Object.freeze([-2.6, 1]), hedgehog: Object.freeze([3, -.8]),
  swing: Object.freeze([-3.9, -2.4]), pumpkins: Object.freeze([4.4, -2.8]), rabbits: Object.freeze([-4.6, 2.8]), hive: Object.freeze([3.8, -4.6]), picnic: Object.freeze([3.2, 1.9]),
});
const R = ORCHARD;
const YOUNG = [[-7, -5], [5.2, -6], [8, -1], [-8, 1.5], [1, -9], [-4, -9], [10, -8]];

/** What the camera must clear at (x, z). */
export function orchardGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (near(R.tree, 2.8)) return 5.4;
  if (YOUNG.some(tree => near(tree, 1.6))) return 3.4;
  if (near(R.basket, .9)) return .9;
  if (near(R.swing, 1.2) || near(R.hive, 1)) return 3;
  if (near(R.pumpkins, 1.3) || near(R.picnic, 1.2) || near(R.rabbits, 1)) return 1;
  return 0;
}

/** `day` leaves out the evening things, darkens the windows and turns the fireflies into butterflies. */
export function createOrchard(THREE, scene, kit, { sound = () => {}, day = false } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props;
  const drum = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n);
  const bark = matte(0x6e4a32), dark = matte(0x4e3424), wood = matte(0x9a6c40), leaf = [matte(0x4c7a44), matte(0x5e8c4a), matte(0x3f6a42)], red = matte(0xd8483a), gold = matte(0xe8a83a);

  scene.add(createPatternGround(THREE, { size: 100, segments: 110, jitter: .3, name: 'Orchard ground',
    tint: (x, z, h) => pickTone([0x6a9a4c, 0x739f50, 0x5e8e48, 0x82a854], waves(x * .5, z * .5) * .6 + h * .4) }));
  const apple = (x, y, z, parent, size = .13) => { mesh(round, red, x, y, z, size, size * .92, size, parent); mesh(box, dark, x, y + size, z, .018, .08, .018, parent); };

  // Grass tufts, daisies and fallen leaves.
  for (let i = 0; i < 150; i++) { const a = hash2(i, 13) * TAU, r = 2 + 12 * hash2(i, 14), x = Math.sin(a) * r, z = Math.cos(a) * r; for (const lean of [-.35, 0, .35]) mesh(new THREE.ConeGeometry(.035, .3, 3), leaf[i % 3], x + lean * .2, .14, z).rotation.z = lean; }
  for (let i = 0; i < 80; i++) { const a = hash2(i, 11) * TAU, r = 2 + 9 * hash2(i, 12), x = Math.sin(a) * r, z = Math.cos(a) * r; if (orchardGround(x, z)) continue; mesh(round, i % 3 ? matte(0xf4ecd8) : gold, x, .1, z, .06, .04, .06); }
  // Younger trees, the hedge, the farmhouse with its lit windows and the far hills.
  for (const [n, [x, z]] of YOUNG.entries()) { mesh(drum(.14, .22, 1.7, 7), bark, x, .85, z); for (const [dx, dy, s] of [[0, 0, 1.1], [.65, -.3, .75], [-.6, -.25, .8], [0, .6, .7]]) mesh(round, leaf[n % 3], x + dx, 2.2 + dy, z, s, s * .85, s); for (let i = 0; i < 7; i++) apple(x + Math.sin(i * 2.4) * .9, 1.8 + .14 * i, z + .85 + .15 * Math.cos(i), scene, .09); }
  for (let i = 0; i < 80; i++) { const a = 1.7 + i / 80 * 4.8, r = 13 + hash2(i, 5); mesh(round, leaf[i % 3], Math.sin(a) * r, .45, Math.cos(a) * r, .8, .6 + .35 * hash2(i, 6), .8); }
  createHouse(THREE, scene, kit, houseMaterials(THREE, kit, { wall: day ? 0xd8c49c : 0xb4a488, roof: day ? 0x8a5040 : 0x6e463a, lit: !day }), { name: 'Farmhouse', x: -13, z: -12, yaw: .8, w: 6.4, h: 3.4, d: 3.6 });
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + .3; mesh(round, matte(i % 2 ? 0x4a6a58 : 0x3e5c52), Math.sin(a) * 47, -1.5, Math.cos(a) * 47, 17, 6 + 3 * hash2(i, 2), 10); }
  // The bench under the tree.
  const [bx, bz] = R.bench;
  mesh(box, wood, bx + .4, .43, bz - .12, 2, .1, .55); for (const x of [-.4, 1.2]) mesh(box, dark, bx + x, .2, bz - .12, .14, .4, .45);

  // The great apple tree.
  prop('tree', 'Apple tree', R.tree, 0, { y: 3.4, radius: 2 }, 'leaves', object => {
    mesh(drum(.36, .6, 2.9, 9), bark, 0, 1.45, 0, 1, 1, 1, object); for (const [x, y, rz] of [[-.7, 2.8, .9], [.8, 2.9, -.95]]) mesh(drum(.1, .2, 1.7, 7), bark, x, y, 0, 1, 1, 1, object).rotation.z = rz;
    const crown = addGroup(THREE, object, 'Apple crown', 0, 3.8, 0);
    for (const [x, y, z, s] of [[0, .3, 0, 1.5], [-1.3, 0, .2, 1.1], [1.35, .05, .1, 1.15], [.4, -.15, 1, .9], [-.4, .15, -1, 1], [.1, 1.25, 0, .95]]) mesh(round, leaf[(s * 10 | 0) % 3], x, y, z, s, s * .82, s, crown);
    for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 1.1 + .7 * hash2(i, 9); apple(Math.sin(a) * r, -.55 + 1.1 * hash2(i, 10), Math.cos(a) * r * .75 + .35, crown, .12); }
    return (amount, time, phase) => { crown.rotation.z = .018 * Math.sin(time * .9) + .05 * amount * Math.sin(phase * .7); };
  });
  // A basket of apples.
  prop('basket', 'Apple basket', R.basket, .3, { y: .4, radius: .7 }, 'rock', object => {
    mesh(drum(.5, .36, .45, 12), matte(0xb08048), 0, .23, 0, 1, 1, 1, object); mesh(new THREE.TorusGeometry(.5, .04, 6, 20).rotateX(Math.PI / 2), dark, 0, .45, 0, 1, 1, 1, object);
    const top = addGroup(THREE, object, 'Basket apples', 0, .48, 0); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .1 * Math.sqrt(i); apple(Math.sin(a) * r, .03 * (9 - i) / 3, Math.cos(a) * r, top); }
    return (amount, time, phase) => { top.position.y = .48 + .3 * amount * Math.sin(phase * .7) ** 2; };
  });
  // A hedgehog with an apple of its own.
  prop('hedgehog', 'Hedgehog', R.hedgehog, -.8, { y: .35, radius: .7 }, 'squeak', object => {
    const body = addGroup(THREE, object, 'Hedgehog body'), coat = matte(0x6a5444), face = matte(0xd8b890), black = matte(0x241c1c);
    mesh(round, coat, 0, .24, 0, .33, .24, .26, body); for (let i = 0; i < 34; i++) { const a = i * 2.4, t = (i % 7) / 7; mesh(new THREE.ConeGeometry(.035, .16, 4), dark, -.04 + Math.cos(a) * .27 * (1 - t * .4), .34 + .12 * t, Math.sin(a) * .2, 1, 1, 1, body).rotation.set(Math.sin(a) * .7, 0, -Math.cos(a) * .7); }
    mesh(round, face, .31, .17, 0, .14, .11, .12, body); mesh(round, black, .45, .18, 0, .032, .032, .032, body); for (const s of [-1, 1]) mesh(round, black, .38, .23, s * .08, .022, .026, .022, body);
    apple(-.05, .62, 0, body, .1);
    return (amount, time, phase) => { body.position.y = .25 * amount * Math.sin(phase * .6) ** 2; body.rotation.y = .5 * amount * Math.sin(phase * .4); body.scale.y = 1 + .02 * Math.sin(time * 3); };
  });
  if (!day) createEveningThings(THREE, scene, kit, prop);

  const flies = createInstances(THREE, scene, 'Fireflies', new THREE.OctahedronGeometry(1, 0), day ? lambert(THREE, 0xffa040, { emissive: 0x603000 }) : lambert(THREE, 0xfff0a0, { emissive: 0xc0a030 }), 36);
  let time = 0;
  const drift = () => { for (let i = 0; i < 36; i++) { const a = i * 2.4, r = 2.5 + (i % 9) * .8; flies.put(i, [Math.sin(a) * r + .4 * Math.sin(time * .7 + i), .6 + (i % 5) * .35 + .2 * Math.sin(time * 1.3 + i * 2), Math.cos(a) * r + .4 * Math.cos(time * .5 + i)], .028 * (.6 + .4 * Math.sin(time * 3 + i))); } };
  drift();
  return { targets: props.targets, update(dt) { time += dt; props.update(dt); drift(); }, reset() { time = 0; props.reset(); drift(); } };
}

/** What the evening orchard of scene 6 has besides: lamps in the tree, a swing, pumpkins,
 *  rabbits, a bee skep, a picnic, a fence with its ladder and toadstools. */
function createEveningThings(THREE, scene, kit, prop) {
  const { mesh, box, round, matte } = kit, drum = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n);
  const wood = matte(0x9a6c40), dark = matte(0x4e3424), straw = matte(0xd8b060), cream = matte(0xfaf0dc), green = matte(0x4c8a44), red = matte(0xd8483a);
  const glow = matte(0xffd070, { emissive: 0xc08020 });
  // Little lanterns hanging in the great tree.
  const [tx, tz] = R.tree;
  for (const [dx, y, dz] of [[-1.9, 2.5, .8], [-.6, 2.35, 1.35], [1.1, 2.55, 1.2], [2.1, 2.9, .3]]) { mesh(box, dark, tx + dx, y + .42, tz + dz, .02, .6, .02); mesh(round, glow, tx + dx, y, tz + dz, .14, .17, .14); mesh(new THREE.ConeGeometry(.19, .14, 6), dark, tx + dx, y + .2, tz + dz); mesh(drum(.1, .1, .05), dark, tx + dx, y - .17, tz + dz); }
  // A wooden fence behind, a ladder against the tree and a wheelbarrow of apples.
  for (let i = -9; i <= 9; i++) { const x = i * .95; mesh(box, dark, x, .5, -7.2, .14, 1, .14); mesh(new THREE.ConeGeometry(.1, .16, 4), dark, x, 1.08, -7.2); }
  for (const y of [.35, .72]) mesh(box, wood, 0, y, -7.2, 17.2, .09, .07);
  const ladder = addGroup(THREE, scene, 'Ladder', tx + 1, 0, tz + .25, .35); ladder.rotation.z = .3;
  for (const x of [-.22, .22]) mesh(box, wood, x, 1.3, 0, .07, 2.6, .07, ladder); for (let i = 0; i < 7; i++) mesh(box, wood, 0, .3 + i * .34, 0, .5, .05, .07, ladder);
  const barrow = addGroup(THREE, scene, 'Wheelbarrow', -4.9, 0, -.4, .5); mesh(box, wood, 0, .45, 0, .95, .34, .65, barrow); mesh(new THREE.TorusGeometry(.26, .06, 6, 18), dark, .62, .28, 0, 1, 1, 1, barrow); for (const z of [-.28, .28]) { mesh(box, dark, -.75, .5, z, .7, .06, .06, barrow); mesh(box, dark, -.35, .15, z, .07, .3, .07, barrow); } for (let i = 0; i < 11; i++) { const a = i * 2.4, r = .1 * Math.sqrt(i); mesh(round, red, Math.sin(a) * r, .68 + .02 * (11 - i) / 2, Math.cos(a) * r * .8, .12, .11, .12, barrow); }
  // Toadstools in the grass.
  for (const [x, z] of [[-3.2, 3.4], [-2.8, 3.7], [1.9, 3.3], [5.2, .9], [5.5, .5], [-5.6, -3.4]]) { mesh(drum(.05, .07, .22, 6), cream, x, .11, z); mesh(round, red, x, .25, z, .17, .1, .17); for (let i = 0; i < 3; i++) mesh(round, cream, x + .09 * Math.cos(i * 2), .33, z + .09 * Math.sin(i * 2), .025, .015, .025); }

  prop('swing', 'Swing', R.swing, .3, { y: 1.1, radius: .9 }, 'leaves', object => {
    for (const x of [-.75, .75]) mesh(drum(.07, .09, 2.8, 7), dark, x, 1.4, 0, 1, 1, 1, object); mesh(box, dark, 0, 2.82, 0, 1.75, .12, .14, object);
    const seat = addGroup(THREE, object, 'Swing seat', 0, 2.78, 0); for (const x of [-.34, .34]) mesh(box, straw, x, -1.05, 0, .025, 2.1, .025, seat); mesh(box, wood, 0, -2.12, 0, .85, .07, .3, seat);
    return (amount, time, phase) => { seat.rotation.x = .04 * Math.sin(time * 1.2) + .42 * amount * Math.sin(phase * .5); };
  });
  prop('pumpkins', 'Pumpkin patch', R.pumpkins, 0, { y: .45, radius: 1.1 }, 'rock', object => {
    const orange = [matte(0xf08a2a), matte(0xe0701e)];
    const lot = [[0, 0, .42], [.75, .35, .3], [-.65, .45, .26], [.3, -.65, .33], [-.55, -.4, .22]].map(([x, z, s], i) => { const one = addGroup(THREE, object, 'Pumpkin', x, s * .72, z); for (let j = 0; j < 6; j++) { const a = j / 6 * TAU; mesh(round, orange[j % 2], Math.sin(a) * s * .42, 0, Math.cos(a) * s * .42, s * .66, s * .72, s * .66, one); } mesh(drum(s * .08, s * .13, s * .4, 6), green, 0, s * .8, 0, 1, 1, 1, one); mesh(round, green, x > 0 ? .3 : -.3, -s * .5, .1, s * .8, .03, s * .5, one); return { one, base: s * .72, i }; });
    return (amount, time, phase) => lot.forEach(({ one, base, i }) => { one.position.y = base + .28 * amount * Math.sin(phase * .7 - i) ** 2; });
  });
  prop('rabbits', 'Rabbits', R.rabbits, .8, { y: .45, radius: .9 }, 'squeak', object => {
    const lot = [[-.3, 0, 1, 0xd8c0a0], [.4, .25, .75, 0xf4f0e8]].map(([x, z, s, tint], i) => { const one = addGroup(THREE, object, 'Rabbit', x, 0, z), fur = matte(tint), black = matte(0x241c1c);
      mesh(round, fur, 0, .24 * s, 0, .28 * s, .22 * s, .22 * s, one); mesh(round, fur, .24 * s, .48 * s, 0, .15 * s, .15 * s, .14 * s, one); mesh(round, cream, -.28 * s, .3 * s, 0, .09 * s, .09 * s, .09 * s, one); for (const side of [-1, 1]) { mesh(round, fur, .2 * s, .76 * s, side * .06 * s, .045 * s, .2 * s, .03 * s, one); mesh(round, black, .36 * s, .52 * s, side * .09 * s, .025 * s, .03 * s, .02 * s, one); } return { one, i }; });
    return (amount, time, phase) => lot.forEach(({ one, i }) => { one.position.y = .32 * amount * Math.sin(phase * .8 + i * 1.6) ** 2; one.rotation.z = .04 * Math.sin(time * 2 + i); });
  });
  prop('hive', 'Bee skep', R.hive, -.4, { y: .9, radius: .8 }, 'spinner', object => {
    mesh(box, wood, 0, .42, 0, .95, .1, .8, object); for (const x of [-.36, .36]) mesh(box, dark, x, .2, 0, .1, .4, .6, object);
    for (let i = 0; i < 6; i++) mesh(new THREE.TorusGeometry(.33 - i * i * .009, .085, 7, 20).rotateX(Math.PI / 2), straw, 0, .55 + i * .12, 0, 1, 1, 1, object); mesh(round, straw, 0, 1.24, 0, .14, .1, .14, object); mesh(round, dark, 0, .58, .38, .09, .07, .04, object);
    const bees = Array.from({ length: 5 }, () => { const bee = addGroup(THREE, object, 'Bee'); mesh(round, matte(0xf8c020, { emissive: 0x403000 }), 0, 0, 0, .06, .045, .045, bee); mesh(round, cream, 0, .06, 0, .04, .012, .06, bee); return bee; });
    let turn = 0, last = 0;
    const fly = (amount, time) => { const dt = Math.max(0, Math.min(.1, time - last)); last = time; turn += dt * (1.2 + 3 * amount); bees.forEach((bee, i) => { const a = turn + i * 1.26, r = .5 + .08 * i + .2 * amount; bee.position.set(Math.cos(a) * r, .9 + .2 * Math.sin(a * 2 + i), Math.sin(a) * r); bee.rotation.y = -a - Math.PI / 2; }); };
    return fly;
  });
  prop('picnic', 'Picnic', R.picnic, -.4, { y: .3, radius: 1 }, 'plates', object => {
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) mesh(box, (i + j) % 2 ? red : cream, -.6 + i * .3, .025, -.45 + j * .3, .3, .03, .3, object);
    mesh(round, matte(0xd8964a), -.35, .14, .1, .24, .12, .15, object); mesh(drum(.14, .1, .28), matte(0x8a6a9a), .3, .18, -.2, 1, 1, 1, object); for (let i = 0; i < 3; i++) mesh(box, matte([0x3a5a7a, 0x8a3a34, 0x5a7a3a][i]), .35, .07 + i * .08, .25, .36 - i * .04, .075, .27, object).rotation.y = i * .2;
    const cup = addGroup(THREE, object, 'Picnic cup', -.05, .1, .3); mesh(drum(.085, .065, .14), cream, 0, 0, 0, 1, 1, 1, cup);
    return (amount, time, phase) => { cup.position.y = .1 + .3 * amount * Math.sin(phase * .6) ** 2; };
  });
}
