import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone, waves } from '../../core/terrain.js';
import { TAU, createInstances, createPropSet, lambert } from './props.js';

// The family's land at Woolsthorpe on a bright morning: the stone farmhouse, a field fence
// with its gate left open, a corn field, the old oak, a pond with ducks and hay on a cart.
export const FARM = Object.freeze({
  log: Object.freeze([0, .55]), oak: Object.freeze([-4.6, -2.6]), corn: Object.freeze([5.4, -4.2]), pond: Object.freeze([-4.3, 3.4]),
  cart: Object.freeze([4.8, 2.4]), gate: -5.2, house: Object.freeze([-9.5, -9]),
});
const R = FARM;

/** What the camera must clear at (x, z). */
export function farmGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (near(R.oak, 2.4)) return 4.6;
  if (near(R.corn, 2.4)) return 1.8;
  if (near(R.cart, 1.3)) return 1.6;
  return Math.abs(z - R.gate) < .5 ? 1 : 0;
}

export function createFarm(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props;
  const drum = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n);
  const wood = matte(0x9a6c40), dark = matte(0x6b4428), stone = [matte(0xc4b398), matte(0xb3a288), matte(0xd2c3a8)], leaf = [matte(0x5f9a44), matte(0x74ac50), matte(0x4f8a3e)], straw = matte(0xe0b860), red = matte(0xc0513c), white = matte(0xfaf4e6), iron = matte(0x47454e);

  scene.add(createPatternGround(THREE, { size: 100, segments: 120, jitter: .3, name: 'Farm ground',
    tint: (x, z, h) => {
      if (Math.hypot(x - R.corn[0], (z - R.corn[1]) * 1.2) < 3) return pickTone([0xa8824e, 0x987444, 0xb68e58], h);
      if (Math.abs(x) < 1 + .4 * h && z < -3.5) return pickTone([0xc0a878, 0xb09a6c], h);
      return pickTone([0x86bc52, 0x94c65c, 0x7ab04a, 0xa2cc66], waves(x * .5, z * .5) * .6 + h * .4);
    } }));
  // The fence across the field, with its gate swung wide open.
  for (let i = -12; i <= 12; i++) { const x = i * .9; if (Math.abs(x) < 1.6) continue; mesh(box, dark, x, .45, R.gate, .14, .9, .14); }
  for (const s of [-1, 1]) { for (const y of [.35, .68]) mesh(box, wood, s * 6.3, y, R.gate, 9.2, .1, .07); mesh(box, dark, s * 1.62, .6, R.gate, .22, 1.2, .22); }
  const gate = addGroup(THREE, scene, 'Field gate', -1.55, 0, R.gate, -1.9);
  for (const y of [.25, .55, .85]) mesh(box, wood, 1.3, y, 0, 2.6, .1, .06, gate); for (const x of [.08, 1.3, 2.52]) mesh(box, wood, x, .55, 0, .1, .78, .08, gate); mesh(box, wood, 1.3, .55, .04, 2.65, .08, .04, gate).rotation.z = .24;

  // The farmhouse, barn, hills, trees and hedges all round.
  const gable = new THREE.CylinderGeometry(1, 1, 1, 3).rotateZ(Math.PI / 2);
  const house = (x, z, yaw, w, wall, roof, name) => {
    const h = addGroup(THREE, scene, name, x, 0, z, yaw);
    mesh(box, wall, 0, 1.6, 0, w, 3.2, 3.4, h); mesh(gable, roof, 0, 4.1, 0, w + .3, 2.2, 2.3, h).rotation.x = -Math.PI / 2; mesh(box, stone[1], w * .3, 5, 0, .6, 1.6, .6, h);
    for (let i = 0; i < 3; i++) for (const y of [1, 2.4]) if (!(i === 1 && y === 1)) mesh(box, dark, -w * .3 + i * w * .3, y, 1.72, .6, .7, .05, h); mesh(box, dark, 0, .85, 1.72, .8, 1.7, .05, h);
  };
  house(R.house[0], R.house[1], .7, 6, stone[0], matte(0x8a5a44), 'Farmhouse'); house(11, -11, -.7, 4.6, matte(0xb4664c), matte(0x6e6a70), 'Barn');
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + .3; mesh(round, matte(i % 2 ? 0x86b85a : 0x74a850), Math.sin(a) * 46, -1.5, Math.cos(a) * 46, 17, 6 + 3 * hash2(i, 2), 10); }
  for (let i = 0; i < 40; i++) { const a = i / 40 * TAU + .11, r = 18 + 8 * hash2(i, 3), x = Math.sin(a) * r, z = Math.cos(a) * r, s = 1.1 + hash2(i, 4); if (Math.hypot(x - R.house[0], z - R.house[1]) < 5 || Math.hypot(x - 11, z + 11) < 5) continue; mesh(drum(.16, .24, 1.3, 6), dark, x, .65, z); for (const [dx, dy, k] of [[0, 0, 1], [.6, -.35, .7], [-.55, -.3, .72]]) mesh(round, leaf[i % 3], x + dx * s, 1.2 + s + dy * s, z, s * k, s * k, s * k); }
  for (let i = 0; i < 70; i++) { const a = 1.9 + i / 70 * 4.4, r = 11.5 + hash2(i, 5); mesh(round, leaf[i % 3], Math.sin(a) * r, .45, Math.cos(a) * r, .75, .6 + .3 * hash2(i, 6), .75); }
  const petals = [white, matte(0xf2c14e), matte(0xe88aa0), matte(0x8aa8e8)];
  for (let i = 0; i < 120; i++) { const a = hash2(i, 11) * TAU, r = 2 + 9 * hash2(i, 12), x = Math.sin(a) * r, z = Math.cos(a) * r; if (farmGround(x, z) || Math.hypot(x - R.pond[0], z - R.pond[1]) < 2) continue; mesh(drum(.012, .016, .2, 4), leaf[2], x, .1, z); mesh(round, petals[i % 4], x, .22, z, .065, .045, .065); }
  for (let i = 0; i < 120; i++) { const a = hash2(i, 13) * TAU, r = 2 + 12 * hash2(i, 14), x = Math.sin(a) * r, z = Math.cos(a) * r; if (Math.hypot(x - R.pond[0], z - R.pond[1]) < 2) continue; for (const lean of [-.35, 0, .35]) mesh(new THREE.ConeGeometry(.035, .3, 3), leaf[i % 3], x + lean * .2, .14, z).rotation.z = lean; }

  // The log Isaac sits on, with his satchel and a heel of bread.
  const [lx, lz] = R.log;
  mesh(drum(.23, .23, 1.3, 12).rotateZ(Math.PI / 2), dark, lx, .23, lz - .12); for (const s of [-1, 1]) mesh(drum(.19, .19, .02, 12).rotateZ(Math.PI / 2), matte(0xd2a870), lx + s * .66, .23, lz - .12);
  mesh(box, matte(0x8a5a34), lx - 1, .18, lz + .1, .45, .35, .2).rotation.y = .4; mesh(round, matte(0xd8964a), lx - .95, .1, lz + .55, .18, .1, .12);

  // The old oak.
  prop('oak', 'Old oak', R.oak, 0, { y: 2.6, radius: 1.7 }, 'leaves', object => {
    mesh(drum(.35, .55, 2.6, 9), dark, 0, 1.3, 0, 1, 1, 1, object); for (const [x, y, rz] of [[-.6, 2.5, .9], [.6, 2.7, -.8]]) mesh(drum(.1, .18, 1.3, 7), dark, x, y, 0, 1, 1, 1, object).rotation.z = rz;
    const crown = addGroup(THREE, object, 'Oak crown', 0, 3.4, 0); for (const [x, y, z, s] of [[0, .4, 0, 1.5], [-1.2, 0, .2, 1.1], [1.2, .1, -.1, 1.15], [.3, -.2, 1, .95], [-.3, .2, -1, 1], [.1, 1.4, 0, .9]]) mesh(round, leaf[(s * 10 | 0) % 3], x, y, z, s, s * .85, s, crown);
    for (let i = 0; i < 9; i++) mesh(round, matte(0xc89048), Math.sin(i * 2.2) * 1.5, -.35 + .2 * (i % 3), Math.cos(i * 2.2) * 1.2, .09, .12, .09, crown);
    return (amount, time, phase) => { crown.rotation.z = .02 * Math.sin(time * .9) + .06 * amount * Math.sin(phase * .7); crown.scale.setScalar(1 + .04 * amount * Math.sin(phase) ** 2); };
  });
  // The corn field.
  prop('corn', 'Corn field', R.corn, 0, { y: 1, radius: 1.5 }, 'leaves', object => {
    const stalks = [];
    for (let i = 0; i < 46; i++) { const a = i * 2.4, r = .35 * Math.sqrt(i), x = Math.sin(a) * r, z = Math.cos(a) * r * .8, stalk = addGroup(THREE, object, 'Corn stalk', x, 0, z), h = 1.1 + .35 * hash2(i, 8);
      mesh(drum(.03, .045, h, 5), leaf[1], 0, h / 2, 0, 1, 1, 1, stalk); mesh(round, straw, .07, h * .62, 0, .07, .2, .07, stalk); for (const s of [-1, 1]) mesh(round, leaf[2], s * .16, h * .45 + s * .1, 0, .22, .035, .07, stalk).rotation.z = s * .6; mesh(new THREE.ConeGeometry(.05, .24, 5), straw, 0, h + .1, 0, 1, 1, 1, stalk); stalks.push(stalk); }
    return (amount, time, phase) => stalks.forEach((stalk, i) => { stalk.rotation.z = .04 * Math.sin(time * 1.4 + i) + .2 * amount * Math.sin(phase - i * .6); });
  });
  // The pond and its ducks.
  prop('pond', 'Duck pond', R.pond, .4, { y: .5, radius: 1.3 }, 'duck', object => {
    mesh(drum(1.55, 1.55, .04, 28), matte(0x6fb8dc), 0, .025, 0, 1, 1, .72, object); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; mesh(round, stone[i % 3], Math.sin(a) * 1.58, .07, Math.cos(a) * 1.15, .22, .13, .18, object); }
    for (let i = 0; i < 8; i++) mesh(drum(.015, .015, .7, 4), leaf[0], -1.3 + .09 * i, .35, -.55 - .1 * (i % 3), 1, 1, 1, object);
    const ducks = [0, 1, 2].map(i => { const duck = addGroup(THREE, object, 'Duck'), s = i ? .65 : 1, body = i ? matte(0xf8d850) : white; mesh(round, body, 0, .17, 0, .27 * s, .17 * s, .19 * s, duck); mesh(round, body, .2 * s, .38 * s, 0, .12 * s, .12 * s, .12 * s, duck); mesh(new THREE.ConeGeometry(.05 * s, .14 * s, 5).rotateZ(-Math.PI / 2), matte(0xf08a3a), .36 * s, .37 * s, 0, 1, 1, 1, duck); for (const z of [-1, 1]) mesh(round, iron, .27 * s, .42 * s, z * .08 * s, .02 * s, .025 * s, .02 * s, duck); return duck; });
    let turn = 0, last = 0;
    return (amount, time) => { const dt = Math.max(0, Math.min(.1, time - last)); last = time; turn += dt * (.25 + 1.4 * amount); ducks.forEach((duck, i) => { const a = turn - i * .65; duck.position.set(Math.sin(a) * .95, .02 + .03 * Math.sin(time * 2 + i), Math.cos(a) * .62); duck.rotation.y = Math.atan2(-Math.sin(a) * .62, Math.cos(a) * .95); }); };
  });
  // A hay cart.
  prop('cart', 'Hay cart', R.cart, -.6, { y: .9, radius: 1.1 }, 'hay', object => {
    mesh(box, wood, 0, .62, 0, 1.7, .14, 1, object); for (const z of [-.52, .52]) { mesh(box, wood, 0, .9, z, 1.7, .1, .07, object); for (const x of [-.8, 0, .8]) mesh(box, dark, x, .76, z, .07, .34, .07, object); }
    const wheels = [-1, 1].map(s => { const wheel = addGroup(THREE, object, 'Cart wheel', 0, .48, s * .66); mesh(new THREE.TorusGeometry(.45, .055, 6, 22), dark, 0, 0, 0, 1, 1, 1, wheel); for (let i = 0; i < 4; i++) mesh(box, wood, 0, 0, 0, .05, .9, .04, wheel).rotation.z = i * Math.PI / 4; return wheel; });
    for (const z of [-.3, .3]) mesh(box, dark, 1.35, .5, z, 1.3, .08, .08, object).rotation.z = -.3;
    const hay = addGroup(THREE, object, 'Cart hay', 0, .98, 0); for (const [x, y, z, s] of [[-.4, 0, 0, .55], [.35, .02, .05, .5], [0, .3, -.05, .45]]) mesh(round, straw, x, y, z, s, s * .65, s, hay);
    return (amount, time, phase) => { hay.position.y = .98 + .25 * amount * Math.sin(phase * .7) ** 2; wheels.forEach(wheel => { wheel.rotation.z = .5 * amount * Math.sin(phase * .4); }); };
  });

  // Butterflies and birds.
  const flutter = createInstances(THREE, scene, 'Butterflies', new THREE.OctahedronGeometry(1, 0), lambert(THREE, 0xffb040, { emissive: 0x603000 }), 16);
  let time = 0;
  const drift = () => { for (let i = 0; i < 16; i++) { const pair = i >> 1, a = pair * .9 + time * .12, r = 3 + pair % 4; flutter.put(i, [Math.sin(a) * r + (i % 2 ? .07 : -.07), .8 + .4 * Math.sin(time * 1.5 + pair), Math.cos(a) * r], [.08, .012, .1], [0, a, (i % 2 ? 1 : -1) * .9 * Math.sin(time * 12 + pair)]); } };
  drift();
  return { targets: props.targets, update(dt) { time += dt; props.update(dt); drift(); }, reset() { time = 0; props.reset(); drift(); } };
}
