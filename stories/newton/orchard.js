import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone, waves } from '../../core/terrain.js';
import { TAU, createInstances, createPropSet, lambert } from './props.js';

// The orchard at Woolsthorpe at dusk: the great apple tree with its bench, younger trees,
// a basket of apples, a hedgehog, the moon already up and fireflies.
export const ORCHARD = Object.freeze({
  bench: Object.freeze([0, -.3]), tree: Object.freeze([-1.5, -2.2]), basket: Object.freeze([-2.6, 1]), hedgehog: Object.freeze([3, -.8]),
  moon: Object.freeze([5.5, 9, -13]),
});
const R = ORCHARD;
const YOUNG = [[-7, -5], [5.2, -6], [8, -1], [-8, 1.5], [1, -9], [-4, -9], [10, -8]];

/** What the camera must clear at (x, z). */
export function orchardGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (near(R.tree, 2.8)) return 5.4;
  if (YOUNG.some(tree => near(tree, 1.6))) return 3.4;
  if (near(R.basket, .9)) return .9;
  return 0;
}

/** `day` takes the moon away, darkens the windows and turns the fireflies into butterflies. */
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
  const house = addGroup(THREE, scene, 'Farmhouse', -13, 0, -12, .8);
  mesh(box, matte(0xb4a488), 0, 1.6, 0, 6, 3.2, 3.4, house); mesh(new THREE.CylinderGeometry(1, 1, 1, 3).rotateZ(Math.PI / 2), matte(0x6e463a), 0, 4.1, 0, 6.3, 2.2, 2.3, house).rotation.x = -Math.PI / 2;
  for (const x of [-1.9, 0, 1.9]) mesh(box, day ? matte(0x6a8aa8) : matte(0xffd070, { emissive: 0x906018 }), x, 1.8, 1.73, .65, .75, .04, house);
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
  // The moon, already up.
  if (!day) prop('moon', 'Moon', [R.moon[0], R.moon[2]], 0, { y: R.moon[1], radius: 1.7 }, 'star', object => {
    const moon = addGroup(THREE, object, 'Moon face', 0, R.moon[1], 0), pale = matte(0xfff4cc, { emissive: 0x9a8a50 }), spot = matte(0xe0d2a0, { emissive: 0x6a5a30 });
    mesh(new THREE.IcosahedronGeometry(1, 2), pale, 0, 0, 0, 1.2, 1.2, 1.2, moon);
    for (const [x, y, s] of [[-.4, .35, .24], [.45, -.1, .17], [-.05, -.5, .2], [.3, .55, .1]]) mesh(round, spot, x, y, 1.1 - .2 * (x * x + y * y), s, s, .07, moon);
    return (amount, time, phase) => { moon.scale.setScalar(1 + .12 * amount * Math.sin(phase * .7) ** 2 + .012 * Math.sin(time)); };
  });

  const flies = createInstances(THREE, scene, 'Fireflies', new THREE.OctahedronGeometry(1, 0), day ? lambert(THREE, 0xffa040, { emissive: 0x603000 }) : lambert(THREE, 0xfff0a0, { emissive: 0xc0a030 }), 36);
  let time = 0;
  const drift = () => { for (let i = 0; i < 36; i++) { const a = i * 2.4, r = 2.5 + (i % 9) * .8; flies.put(i, [Math.sin(a) * r + .4 * Math.sin(time * .7 + i), .6 + (i % 5) * .35 + .2 * Math.sin(time * 1.3 + i * 2), Math.cos(a) * r + .4 * Math.cos(time * .5 + i)], .028 * (.6 + .4 * Math.sin(time * 3 + i))); } };
  drift();
  return { targets: props.targets, update(dt) { time += dt; props.update(dt); drift(); }, reset() { time = 0; props.reset(); drift(); } };
}
