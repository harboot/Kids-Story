import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone, waves } from '../../core/terrain.js';
import { TAU, createInstances, createPropSet, lambert } from './props.js';

// A flat lead roof in the market town of Grantham on a windy day, with the roofs, the church
// spire and a real windmill on its hill all round.
export const ROOF = Object.freeze({ half: 4.6, drop: 6, sundial: Object.freeze([-2.7, 2]), cock: Object.freeze([3.3, 2.1]), chimney: Object.freeze([-3.6, -3.4]), bench: Object.freeze([.2, -3.5]) });
const R = ROOF;

/** What the camera must clear at (x, z): the chimney and the things on the roof. */
export function roofGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (near(R.chimney, 1.2)) return 3.2;
  if (near(R.cock, .6)) return 2.6;
  if (near(R.sundial, 1)) return 1.8;
  return near(R.bench, 1.2) ? 1.2 : 0;
}

export function createRooftop(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props;
  const drum = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n), H = R.half, low = -R.drop;
  const stone = [matte(0xc9b79a), matte(0xb9a78a), matte(0xd6c6a8)], wood = matte(0x94603a), dark = matte(0x6b432a), iron = matte(0x47454e), gold = lambert(THREE, 0xeebe4c, { emissive: 0x3a2604 }), cream = matte(0xfaf0dc), white = matte(0xffffff);

  // The lead roof with its seams, a low parapet, and the house under it.
  scene.add(createPatternGround(THREE, { size: H * 2, segments: 46, jitter: .15, name: 'Roof floor', tint: (x, z, h) => (Math.abs(x % 1.15) < .1 ? 0x8d98a8 : pickTone([0xa9b4c2, 0xa0abba, 0xb2bcc9], waves(x, z) * .4 + h * .6)) }));
  mesh(box, matte(0xd9b98a), 0, low / 2 - .06, 0, H * 2 + .1, R.drop, H * 2 + .1);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) for (const y of [-1.6, -3.9]) { const u = -3.4 + i * 1.7; mesh(box, dark, u, y, s * (H + .07), .7, 1.1, .08); mesh(box, dark, s * (H + .07), y, u, .08, 1.1, .7); }
  for (let i = 0; i < 4; i++) {
    const side = addGroup(THREE, scene, 'Parapet', 0, 0, 0, i * Math.PI / 2);
    mesh(box, stone[i % 3], 0, .18, H + .02, H * 2 + .5, .36, .34, side); mesh(box, stone[2], 0, .42, H + .02, H * 2 + .6, .12, .46, side);
    for (let j = 0; j < 5; j++) mesh(box, stone[1], -3.6 + j * 1.8, .56, H + .02, .5, .18, .4, side);
  }

  // The town below: houses with steep roofs, the church and its spire, fields beyond.
  scene.add(createPatternGround(THREE, { size: 110, segments: 80, jitter: .3, name: 'Town ground', y: low, tint: (x, z, h) => (Math.hypot(x, z) < 26 ? pickTone([0xb9a888, 0xaa9a7c, 0xc6b696], h) : pickTone([0x7fae58, 0x92bc62, 0x6c9c4c, 0xc8b860], hash2(Math.floor(x / 7), Math.floor(z / 7)) * .8 + h * .2)) }));
  const walls = [matte(0xeedcb6), matte(0xd9c29a), matte(0xc98a6a), matte(0xf2e6cc)], tiles = [matte(0xb4523c), matte(0x9a4634), matte(0x6e6a78), matte(0xc4683e)];
  const gable = new THREE.CylinderGeometry(1, 1, 1, 3).rotateZ(Math.PI / 2); // a prism lying along x
  for (let i = 0; i < 34; i++) {
    const a = i / 34 * TAU * 2 + .2, r = (i < 17 ? 10 : 17) + 3 * hash2(i, 1), w = 2.6 + 1.6 * hash2(i, 2), h = 2.4 + 2 * hash2(i, 3), d = 2.4 + hash2(i, 4);
    const house = addGroup(THREE, scene, 'Town house', Math.sin(a) * r, low, Math.cos(a) * r, a + (i % 2) * 1.57);
    mesh(box, walls[i % 4], 0, h / 2, 0, w, h, d, house); mesh(gable, tiles[i % 4], 0, h + d * .29, 0, w + .2, d * .62, d * .66, house).rotation.x = -Math.PI / 2;
    mesh(box, dark, -w * .2, h * .55, d / 2 + .02, .5, .7, .05, house); mesh(box, dark, w * .22, .6, d / 2 + .02, .6, 1.2, .05, house); mesh(box, stone[1], w * .3, h + d * .6, 0, .4, 1, .4, house);
  }
  const church = addGroup(THREE, scene, 'Church', -13, low, -20, .5);
  mesh(box, stone[0], 4, 3, 0, 8, 6, 4.5, church); mesh(gable, tiles[2], 4, 7.2, 0, 8.2, 2.4, 2.8, church).rotation.x = -Math.PI / 2; mesh(box, stone[2], -1.2, 5.5, 0, 3, 11, 3, church);
  mesh(new THREE.ConeGeometry(1.6, 9, 8), stone[1], -1.2, 15.5, 0, 1, 1, 1, church); mesh(round, gold, -1.2, 20.1, 0, .22, .22, .22, church);
  for (const s of [-1, 1]) { mesh(box, dark, -1.2 + s * .6, 8.6, 1.52, .5, 1.2, .05, church); for (let i = 0; i < 3; i++) mesh(box, dark, 2.4 + i * 2, 2.6, s * 2.27, .7, 2, .05, church); }
  for (let i = 0; i < 46; i++) { const a = i / 46 * TAU, r = 28 + 7 * hash2(i, 6); if (Math.abs(a - 3.8) < .3) continue; const s = 1.2 + hash2(i, 7); mesh(drum(.15, .2, 1, 6), dark, Math.sin(a) * r, low + .5, Math.cos(a) * r); mesh(round, matte(i % 2 ? 0x5f9446 : 0x78a850), Math.sin(a) * r, low + .8 + s, Math.cos(a) * r, s, s * 1.2, s); }
  // The great windmill the boy watched being built, on its hill.
  const hill = addGroup(THREE, scene, 'Mill hill', 15, low, -24, -.5);
  mesh(round, matte(0x86b45c), 0, 0, 0, 9, 3, 7, hill); mesh(drum(1.1, 1.8, 6, 8), cream, 0, 5.6, 0, 1, 1, 1, hill); mesh(new THREE.ConeGeometry(1.45, 1.6, 8), tiles[1], 0, 9.4, 0, 1, 1, 1, hill);
  const farSails = addGroup(THREE, hill, 'Far sails', 0, 7.8, 1.5);
  for (let i = 0; i < 4; i++) { const arm = addGroup(THREE, farSails, 'Far arm', 0, 0, 0); arm.rotation.z = i * Math.PI / 2 + .3; mesh(box, dark, 0, 2.3, 0, .14, 4.6, .1, arm); mesh(box, white, .42, 2.8, -.02, .7, 3.3, .04, arm); }

  // The chimney, smoking.
  prop('chimney', 'Chimney', R.chimney, .7, { y: 1.8, radius: 1 }, 'smoke', object => {
    mesh(box, matte(0xb4664c), 0, 1.1, 0, 1, 2.2, .8, object); mesh(box, stone[2], 0, 2.28, 0, 1.2, .18, 1, object); for (const s of [-1, 1]) mesh(drum(.16, .2, .45), matte(0xc4683e), s * .25, 2.6, 0, 1, 1, 1, object);
    for (let row = 0; row < 7; row++) mesh(box, cream, (row % 2 - .5) * .2, .2 + row * .3, .41, .7, .03, .02, object);
    const smoke = createInstances(THREE, object, 'Chimney smoke', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xf4f4f8, { emissive: 0x707078 }), 9);
    return (amount, time) => { for (let i = 0; i < 9; i++) { const u = (time * .22 + i / 9) % 1; smoke.put(i, [.25 + 1.6 * u * u, 2.9 + 1.7 * u, .12 * Math.sin(time + i)], (.08 + .22 * u) * Math.sin(Math.PI * u) * (1 + 1.2 * amount) + .001); } };
  });

  // A sundial on its stone: pegs in the wall tell the time by their shadows.
  prop('sundial', 'Sundial', R.sundial, .95, { y: 1.1, radius: .9 }, 'sundial', object => {
    mesh(box, stone[1], 0, .25, 0, 1.2, .5, .5, object); mesh(box, stone[2], 0, 1.15, 0, 1.45, 1.35, .22, object);
    for (let i = 0; i < 9; i++) { const a = Math.PI / 2 + i / 8 * Math.PI; mesh(box, dark, Math.sin(a) * .56, 1.5 + Math.cos(a) * .7, .13, .07, .07, .03, object); }
    const shadow = addGroup(THREE, object, 'Dial shadow', 0, 1.55, .125); mesh(box, matte(0x6e6254), 0, -.31, 0, .07, .62, .012, shadow);
    mesh(drum(.035, .035, .42, 6).rotateX(Math.PI / 2), wood, 0, 1.55, .32, 1, 1, 1, object); const sun = addGroup(THREE, object, 'Dial sun', 0, 2.08, .05); mesh(round, gold, 0, 0, 0, .12, .12, .06, sun);
    return (amount, time, phase) => { shadow.rotation.z = -.5 + .08 * Math.sin(time * .2) + 1.3 * amount * Math.sin(phase * .25); sun.scale.setScalar(1 + .8 * amount); };
  });

  // A weathercock that swings with the wind.
  const wind = { strength: 1 };
  prop('weathercock', 'Weathercock', R.cock, -.4, { y: 2.2, radius: .8 }, 'rooster', object => {
    mesh(drum(.05, .08, 2, 7), iron, 0, 1, 0, 1, 1, 1, object); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; mesh(box, iron, Math.sin(a) * .2, 1.45, Math.cos(a) * .2, .04, .04, .4, object).rotation.y = a; mesh(round, gold, Math.sin(a) * .42, 1.45, Math.cos(a) * .42, .06, .06, .06, object); }
    const cock = addGroup(THREE, object, 'Rooster', 0, 2.1, 0); mesh(box, iron, 0, -.08, 0, 1, .045, .045, cock); mesh(new THREE.ConeGeometry(.1, .22, 4).rotateZ(-Math.PI / 2), gold, .58, -.08, 0, 1, 1, .3, cock);
    mesh(round, gold, 0, .17, 0, .24, .18, .07, cock); mesh(round, gold, .2, .36, 0, .1, .12, .06, cock); mesh(round, matte(0xd8483a), .2, .5, 0, .07, .06, .03, cock); mesh(new THREE.ConeGeometry(.035, .12, 5).rotateZ(-Math.PI / 2), matte(0xf08a3a), .33, .36, 0, 1, 1, 1, cock);
    for (const [y, r] of [[.38, .7], [.27, 1.1], [.15, 1.45]]) mesh(round, gold, -.27, y, 0, .18, .05, .035, cock).rotation.z = -r + .9;
    let turn = 0, last = 0;
    return (amount, time) => { const dt = Math.max(0, Math.min(.1, time - last)); last = time; turn += dt * 5 * amount; cock.rotation.y = turn + (.12 + .3 * wind.strength) * Math.sin(time * 1.7) + 1.2 * (1 - wind.strength); };
  });

  // Isaac's workbench: a saw, a hammer and wood shavings.
  prop('bench', 'Workbench', R.bench, 0, { y: .9, radius: 1.1 }, 'tools', object => {
    mesh(box, wood, 0, .8, 0, 2, .14, .8, object); for (const x of [-1, 1]) for (const z of [-1, 1]) mesh(box, dark, x * .85, .37, z * .3, .12, .74, .12, object);
    const hammer = addGroup(THREE, object, 'Hammer', -.5, .93, 0); mesh(box, matte(0xc89a60), .2, 0, 0, .5, .07, .07, hammer); mesh(box, iron, -.08, 0, 0, .14, .14, .34, hammer);
    const saw = addGroup(THREE, object, 'Saw', .45, .9, .05); mesh(box, matte(0xc8ccd4), 0, 0, 0, .7, .03, .24, saw); mesh(box, dark, .45, .03, 0, .24, .09, .22, saw); for (let i = 0; i < 8; i++) mesh(new THREE.ConeGeometry(.035, .07, 3).rotateX(Math.PI / 2), matte(0xc8ccd4), -.3 + i * .085, 0, .15, 1, 1, 1, saw);
    for (let i = 0; i < 7; i++) mesh(new THREE.TorusGeometry(.07, .022, 4, 10, 4.5).rotateX(Math.PI / 2), matte(0xe8c088), -.7 + i * .22, .9, .26 - .06 * (i % 3), 1, 1, 1, object);
    return (amount, time, phase) => { hammer.rotation.z = .9 * amount * Math.max(0, Math.sin(phase)); saw.position.x = .45 + .2 * amount * Math.sin(phase * .8); };
  });

  const birds = addGroup(THREE, scene, 'Birds');
  const flock = [0, 1, 2, 3, 4].map(i => { const bird = addGroup(THREE, birds, 'Bird'); mesh(round, iron, 0, 0, 0, .12, .1, .26, bird); const wings = [-1, 1].map(s => { const wing = addGroup(THREE, bird, 'Bird wing'); mesh(box, iron, s * .28, 0, 0, .52, .03, .2, wing); return { wing, s }; }); return { bird, wings, i }; });
  let time = 0, mill = 0;
  const fly = () => { farSails.rotation.z = -mill; for (const { bird, wings, i } of flock) { const a = time * .14 + i * .35; bird.position.set(Math.sin(a) * (13 + i * .7), 3.4 + .4 * i + .3 * Math.sin(time + i), Math.cos(a) * (13 + i * .7)); bird.rotation.y = a + Math.PI / 2; for (const { wing, s } of wings) wing.rotation.z = s * .5 * Math.sin(time * 7 + i); } };
  fly();
  return { wind, targets: props.targets,
    update(dt) { time += dt; mill += dt * .5 * (.25 + .75 * wind.strength); props.update(dt); fly(); }, reset() { time = mill = 0; wind.strength = 1; props.reset(); fly(); } };
}
