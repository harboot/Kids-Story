import { addGroup } from '../../core/geometry.js';
import { addBirch, addOak } from './garden.js';

// Scene 3's set: a forest road crossing a clear stream on a humped stone bridge, at
// midday with light through the leaves. The stream runs along x; the bridge spans it
// along z at x = 0. Far away to the north-east the tower's roof shows above the trees.
export const WOODS = Object.freeze({
  stream: { z: -1.5, width: 2.4 },
  bridge: { from: -3.6, to: .6, rise: .72, width: 1.7 },
  rabbit: { x: -3.6, z: 2.2 }, ducks: { x: 3.6, z: -1.3 }, fish: { x: -2.2, z: -1.6 }, flowers: { x: 3.4, z: 2.6 },
  farTower: { x: 30, z: -8 },
  trees: [[-6.5, -6, 5], [-3.2, -8.4, 5.6], [3.6, -7.6, 5.2], [7.2, -4.8, 4.6], [-8.2, 1.2, 4.8], [8.4, 2.2, 5],
    [-7.6, 8, 4.6], [5.6, 7.6, 4.4], [-.2, 11.4, 5], [10.6, -9.4, 5.4], [-11, -4, 5.2], [11.6, 6.4, 4.8], [-10.4, 9.8, 5]],
  // A denser ring further out (a gap to the east lets the far tower show).
  backTrees: Object.freeze(Array.from({ length: 22 }, (_, i) => {
    const a = i * 2.39996 + .4, r = 14.5 + (i % 4) * 1.6;
    return [Math.sin(a) * r, Math.cos(a) * r, 4.6 + (i % 3) * .7];
  }).filter(([x, z]) => !(x > 8 && Math.abs(z + 2) < 6))),
});
const W = WOODS;

/** The bridge deck's height at z (0 off the bridge). */
export function bridgeHeight(z) {
  const { from, to, rise } = W.bridge;
  if (z <= from || z >= to) return 0;
  return rise * Math.sin(Math.PI * (z - from) / (to - from));
}

/** The height the camera must clear at (x, z). */
export function woodsGround(x, z) {
  if (Math.abs(x) < W.bridge.width / 2 + .25 && z > W.bridge.from && z < W.bridge.to) return bridgeHeight(z) + .7;
  for (const [tx, tz, h] of [...W.trees, ...W.backTrees]) if (Math.hypot(x - tx, z - tz) < 1.8) return h + 1;
  return .2;
}

/** The stream's centre line at x: straight under the bridge, winding away from it. */
export function streamZ(x) {
  const k = Math.min(1, Math.max(0, (Math.abs(x) - 2.5) / 5));
  return W.stream.z + 1.8 * Math.sin(x * .13) * k * k * (3 - 2 * k);
}

export function createWoods(THREE, scene, kit) {
  const { mesh, matte, box, round, facet } = kit;
  const land = addGroup(THREE, scene, 'Forest road and stream');
  const S = W.stream, B = W.bridge;
  // The forest floor, and the stream winding over it: water on a darker bed that shows
  // as a muddy edge, laid in short pieces that follow its bends.
  mesh(box, matte(0x7a9a5c), 0, -.19, 0, 100, .35, 100, land);
  const water = new THREE.MeshLambertMaterial({ color: 0x6fb4c8 });
  const stream = addGroup(THREE, scene, 'Stream');
  const bed = matte(0x5e7a5a), step = 1.4;
  for (let x = -44; x < 44; x += step) {
    const z0 = streamZ(x), z1 = streamZ(x + step), yaw = -Math.atan2(z1 - z0, step), length = Math.hypot(step, z1 - z0) + .12;
    mesh(box, bed, x + step / 2, -.005, (z0 + z1) / 2, length, .02, S.width + .5, land).rotation.y = yaw;
    mesh(box, water, x + step / 2, .012, (z0 + z1) / 2, length, .02, S.width, stream).rotation.y = yaw;
  }
  const sparkle = new THREE.MeshBasicMaterial({ color: 0xeefcff });
  for (let i = 0; i < 30; i++) {
    const x = -24 + i * 1.6 + (i % 3) * .4;
    mesh(box, sparkle, x, .03, streamZ(x) - .8 + (i * .37) % 1.6, .5, .01, .04, stream);
  }
  // White foam where the water meets the bridge's arch.
  for (let i = 0; i < 8; i++) mesh(round, sparkle, (i % 2 ? 1 : -1) * (.95 + (i % 4) * .12), .03, S.z - .9 + (i >> 1) * .55, .16, .03, .1, stream);
  // Lily pads with a flower or two, and stepping stones across a bend upstream.
  for (const [x, dz, flower] of [[-5.6, .5, true], [-6.3, -.3, false], [5.2, -.6, false], [6.1, .4, true], [-9.4, .2, false], [9.8, -.4, true]]) {
    mesh(new THREE.CylinderGeometry(.24, .24, .02, 8), matte(0x5f9a4a), x, .03, streamZ(x) + dz, 1, 1, 1, stream);
    if (flower) mesh(round, matte(0xf6c6dc), x + .05, .08, streamZ(x) + dz, .07, .05, .07, stream);
  }
  for (let i = 0; i < 4; i++) mesh(facet, matte(0x9a958a), -11.5 + (i % 2) * .2, .06, streamZ(-11.5) - .95 + i * .62, .3, .14, .26, land);
  // Pebbles and reeds along both banks.
  for (let i = 0; i < 44; i++) {
    const x = -21 + i * .97, side = i % 2 ? 1 : -1;
    if (Math.abs(x) < 1.4) continue;
    const z = streamZ(x);
    mesh(facet, matte(i % 3 ? 0x9a958a : 0xb2ab9c), x, .02, z + side * (S.width / 2 + .12), .2, .12, .16, land);
    if (i % 3 === 0) mesh(box, matte(0x6a8a44), x + .3, .35, z + side * (S.width / 2 + .3), .04, .7, .04, land);
    if (i % 5 === 1) mesh(round, matte(0x4f7a42), x - .2, .22, z + side * (S.width / 2 + .55), .45, .3, .4, land);
  }
  // The dirt road runs to the bridge from both sides.
  const road = matte(0xbba27a);
  mesh(box, road, 0, -.005, B.to + 4.5, 1.6, .02, 9, land);
  mesh(box, road, 0, -.005, B.from - 4.5, 1.6, .02, 9, land);
  mesh(box, road, 3.5, -.004, B.to + 1.2, 6, .02, 1.3, land);

  // The humped stone bridge: a deck of slabs following the arch, parapets, and the arch below.
  const bridge = addGroup(THREE, scene, 'Stone bridge');
  const stone = matte(0xa49e90), stoneDark = matte(0x8d877b), moss = matte(0x6d8d50);
  const slabs = 12;
  for (let i = 0; i < slabs; i++) {
    const z0 = B.from + (i / slabs) * (B.to - B.from), z1 = B.from + ((i + 1) / slabs) * (B.to - B.from);
    const y0 = bridgeHeight(z0 + 1e-3), y1 = bridgeHeight(z1 - 1e-3), mid = (z0 + z1) / 2;
    const slope = Math.atan2(y1 - y0, z1 - z0), length = Math.hypot(y1 - y0, z1 - z0) + .03;
    mesh(box, i % 2 ? stone : stoneDark, 0, (y0 + y1) / 2 - .08, mid, B.width, .18, length, bridge).rotation.x = -slope;
    for (const side of [-1, 1]) {
      mesh(box, stoneDark, side * (B.width / 2 - .08), (y0 + y1) / 2 + .22, mid, .18, .45, length, bridge).rotation.x = -slope;
      // Moss on a few parapet stones.
      if ((i + (side > 0 ? 1 : 0)) % 3 === 0) mesh(round, moss, side * (B.width / 2 - .08), (y0 + y1) / 2 + .46, mid, .12, .05, length * .4, bridge);
    }
  }
  for (const side of [-1, 1]) {
    mesh(new THREE.TorusGeometry(1.25, .22, 4, 10, Math.PI), stoneDark, side * (B.width / 2 - .25), -.45, S.z, 1, .55, 1, bridge).rotation.y = Math.PI / 2;
    // The keystone at the top of each arch, and ferns at its feet.
    mesh(box, stone, side * (B.width / 2 + .02), .2, S.z, .1, .26, .22, bridge);
    for (const end of [-1, 1]) {
      mesh(new THREE.ConeGeometry(.22, .5, 5), matte(0x4f7a42), side * (B.width / 2 + .15), .22, S.z + end * 1.45, 1, 1, 1, bridge);
      mesh(new THREE.ConeGeometry(.18, .42, 5), matte(0x5d8a4a), side * (B.width / 2 + .35), .19, S.z + end * 1.3, 1, 1, 1, bridge).rotation.z = side * .3;
    }
  }

  // Trees: oaks and birches, a denser ring behind them so no bare grass shows to the
  // horizon, and sun patches on the ground.
  const trees = addGroup(THREE, scene, 'Forest trees');
  W.trees.forEach(([x, z, h], i) => (i % 4 === 3 ? addBirch(kit, trees, x, z, h) : addOak(kit, trees, x, z, h, i)));
  W.backTrees.forEach(([x, z, h], i) => (i % 5 === 2 ? addBirch(kit, trees, x, z, h) : addOak(kit, trees, x, z, h, i + 1)));
  const sun = matte(0xb4cc7e);
  for (let i = 0; i < 16; i++) {
    const a = i * 2.3, r = 2.6 + (i % 6) * 1.2;
    mesh(round, sun, Math.sin(a) * r, .005, Math.cos(a) * r + 1.5, .8, .02, .6, land);
  }
  // Undergrowth: ferns, bushes, mossy rocks, mushrooms and a fallen log.
  const greens = [matte(0x4f7a42), matte(0x5d8a4a), matte(0x46703c)];
  for (let i = 0; i < 26; i++) {
    const a = i * 1.7, r = 6.2 + (i % 5) * 1.1, x = Math.sin(a) * r, z = Math.cos(a) * r + .5;
    if (Math.abs(z - streamZ(x)) < 2 || (Math.abs(x) < 1.6 && z > -9)) continue;
    mesh(round, greens[i % 3], x, .35, z, .7, .5, .6, land);
    for (let k = 0; k < 3; k++) mesh(new THREE.ConeGeometry(.16, .55, 4), greens[(i + k) % 3], x + .5 + k * .18, .2, z - .35 + k * .2, 1, 1, 1, land).rotation.z = (k - 1) * .5;
  }
  for (const [x, z, sx] of [[-4.6, 4.8, .5], [5.4, 4.6, .4], [-6, -3.6, .55], [4.8, -5, .45], [-2.6, -7.2, .35]]) {
    mesh(facet, matte(0x8f8a80), x, .2, z, sx, sx * .7, sx * .8, land);
    mesh(round, moss, x, .2 + sx * .6, z, sx * .7, .08, sx * .6, land);
  }
  for (const [x, z] of [[-4.2, 5.4], [5.9, 4.1], [-5.5, -4.2]]) for (let k = 0; k < 3; k++) {
    mesh(box, matte(0xf1e8d4), x + k * .16, .08, z + (k % 2) * .12, .04, .16, .04, land);
    mesh(new THREE.SphereGeometry(.09, 7, 3, 0, Math.PI * 2, 0, Math.PI / 2), matte(k % 2 ? 0xd24a3c : 0xe08a3c), x + k * .16, .15, z + (k % 2) * .12, 1, .8, 1, land);
  }
  const log = addGroup(THREE, scene, 'Fallen log', -6.4, 0, 3.2, .5);
  mesh(new THREE.CylinderGeometry(.26, .3, 2.4, 9), matte(0x6a5444), 0, .26, 0, 1, 1, 1, log).rotation.z = Math.PI / 2;
  mesh(new THREE.CylinderGeometry(.24, .24, .02, 9), matte(0xc9a36e), 1.21, .26, 0, 1, 1, 1, log).rotation.z = Math.PI / 2;
  for (let i = 0; i < 3; i++) mesh(round, moss, -.7 + i * .6, .5, .04, .28, .08, .2, log);

  // The tower far away above the trees, pale in the haze, with birds circling its roof.
  const far = addGroup(THREE, scene, 'Far tower', W.farTower.x, 0, W.farTower.z);
  mesh(new THREE.CylinderGeometry(1.4, 1.6, 9, 10), matte(0xc6c2c4), 0, 4.5, 0, 1, 1, 1, far);
  mesh(new THREE.CylinderGeometry(1.8, 1.5, 2.4, 10), matte(0xbab6ba), 0, 10, 0, 1, 1, 1, far);
  mesh(new THREE.ConeGeometry(2.3, 3, 10), matte(0x9a94b8), 0, 12.7, 0, 1, 1, 1, far);
  mesh(box, new THREE.MeshBasicMaterial({ color: 0xffe6b0 }), 0, 10, 1.75, .8, 1, .1, far);
  for (const [x, z, h] of [[-5, 3, 7], [-3.5, -3, 8], [4, 2.5, 7.5], [-1, 5, 6.5], [3.5, -4, 8.5], [-6, -1, 7.5]]) addOak(kit, far, x, z, h, 2);
  const birds = addGroup(THREE, far, 'Tower birds', 0, 14.5, 0);
  const birdList = [0, 1, 2].map(i => {
    const bird = addGroup(THREE, birds, 'Tower bird');
    for (const side of [-1, 1]) mesh(box, matte(0x4a4658), side * .22, 0, 0, .45, .04, .12, bird).rotation.z = side * .35;
    return { bird, phase: i * 2.1 };
  });

  // A rabbit by a burrow.
  const rabbit = addGroup(THREE, scene, 'Rabbit', W.rabbit.x, 0, W.rabbit.z, .8);
  const bunny = addGroup(THREE, rabbit, 'Rabbit body');
  const fur = matte(0xb8a48a);
  mesh(round, fur, 0, .2, 0, .17, .19, .23, bunny);
  mesh(round, fur, 0, .4, .15, .12, .12, .12, bunny);
  for (const side of [-1, 1]) mesh(round, fur, side * .05, .6, .12, .035, .13, .03, bunny);
  mesh(round, matte(0xf4efe6), 0, .22, -.22, .07, .07, .07, bunny);
  mesh(round, matte(0x5a4a3a), -.5, .05, -.3, .3, .12, .25, rabbit);

  // Ducks paddling on the stream.
  const ducks = addGroup(THREE, scene, 'Duck family', W.ducks.x, -.03, streamZ(W.ducks.x));
  const duckList = [0, 1, 2].map(i => {
    const duck = addGroup(THREE, ducks, 'Duck', -i * .55, 0, (i % 2) * .2);
    const size = i ? .6 : 1;
    mesh(round, matte(i ? 0xe8d070 : 0xf1ece2), 0, .1 * size, 0, .16 * size, .11 * size, .24 * size, duck);
    mesh(round, matte(i ? 0xe8d070 : 0x3a7a4a), 0, .25 * size, .15 * size, .09 * size, .09 * size, .09 * size, duck);
    mesh(facet, matte(0xe8963a), 0, .24 * size, .26 * size, .04 * size, .02 * size, .06 * size, duck);
    return duck;
  });

  // A fish that leaps from the stream.
  const fish = addGroup(THREE, scene, 'Leaping fish', W.fish.x, 0, W.fish.z);
  mesh(round, matte(0xc8a0b8), 0, 0, 0, .08, .1, .22, fish);
  mesh(facet, matte(0xb88aa8), 0, 0, -.24, .02, .1, .08, fish);
  fish.visible = false;

  // Wild flowers with butterflies.
  const flowerBed = addGroup(THREE, scene, 'Wild flowers', W.flowers.x, 0, W.flowers.z);
  for (let i = 0; i < 12; i++) {
    const a = i * 2.1, r = .2 + (i % 4) * .18;
    mesh(box, matte(0x5a8a44), Math.cos(a) * r, .15, Math.sin(a) * r, .02, .3, .02, flowerBed);
    mesh(round, matte([0xf2d060, 0xe86a8a, 0xffffff, 0x9a7ae0][i % 4]), Math.cos(a) * r, .32, Math.sin(a) * r, .06, .05, .06, flowerBed);
  }
  const butterflies = [0, 1].map(i => {
    const fly = addGroup(THREE, flowerBed, 'Butterfly');
    const wings = [-1, 1].map(side => {
      const wing = addGroup(THREE, fly, 'Butterfly wing');
      mesh(box, matte(i ? 0xf2a03a : 0x6a9ae8), side * .07, 0, 0, .13, .01, .1, wing);
      return wing;
    });
    return { fly, wings, phase: i * 3 };
  });
  return { stream, bridge, rabbit, bunny, ducks, duckList, fish, flowerBed, butterflies, birds: birdList };
}
