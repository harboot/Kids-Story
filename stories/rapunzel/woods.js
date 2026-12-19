import { addGroup } from '../../core/geometry.js';
import { addBirch, addOak } from './garden.js';

// Scene 3's set: a forest road crossing a clear stream on a humped stone bridge, at
// midday with light through the leaves. The stream runs along x; the bridge spans it
// along z at x = 0. Far away to the north-east the tower's roof shows above the trees.
export const WOODS = Object.freeze({
  stream: { z: -1.5, width: 2.4 },
  bridge: { from: -3.6, to: .6, rise: .72, width: 1.7 },
  rabbit: { x: -3.6, z: 2.2 }, ducks: { x: 3.6, z: -1.3 }, fish: { x: -2.2, z: -1.6 }, flowers: { x: 3.4, z: 2.6 },
  farTower: { x: 26, z: -24 },
  trees: [[-6.5, -6, 5], [-3.2, -8.4, 5.6], [3.6, -7.6, 5.2], [7.2, -4.8, 4.6], [-8.2, 1.2, 4.8], [8.4, 2.2, 5],
    [-7.6, 8, 4.6], [5.6, 7.6, 4.4], [-.2, 11.4, 5], [10.6, -9.4, 5.4], [-11, -4, 5.2], [11.6, 6.4, 4.8], [-10.4, 9.8, 5]],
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
  for (const [tx, tz, h] of W.trees) if (Math.hypot(x - tx, z - tz) < 1.8) return h + 1;
  return .2;
}

export function createWoods(THREE, scene, kit) {
  const { mesh, matte, box, round, facet } = kit;
  const land = addGroup(THREE, scene, 'Forest road and stream');
  const S = W.stream, B = W.bridge;
  // Grass banks either side of the stream, the stream bed and its water.
  for (const side of [-1, 1]) {
    const depth = 48;
    mesh(box, matte(0x7a9a5c), 0, -.19, S.z + side * (S.width / 2 + depth / 2), 100, .35, depth, land);
  }
  mesh(box, matte(0x5e7a6a), 0, -.5, S.z, 100, .3, S.width, land);
  const water = new THREE.MeshLambertMaterial({ color: 0x6fb4c8, transparent: true, opacity: .85 });
  const stream = addGroup(THREE, scene, 'Stream');
  mesh(box, water, 0, -.18, S.z, 100, .04, S.width, stream);
  const sparkle = matte(0xd8f2f6);
  for (let i = 0; i < 22; i++) mesh(box, sparkle, -20 + i * 1.9 + (i % 3) * .4, -.15, S.z - .8 + (i * .37) % 1.6, .5, .01, .04, stream);
  // Pebbles and reeds on the banks.
  for (let i = 0; i < 30; i++) {
    const x = -14 + i * .95, side = i % 2 ? 1 : -1;
    if (Math.abs(x) < 1.4) continue;
    mesh(facet, matte(i % 3 ? 0x9a958a : 0xb2ab9c), x, -.05, S.z + side * (S.width / 2 + .05), .2, .12, .16, land);
    if (i % 3 === 0) mesh(box, matte(0x6a8a44), x + .3, .3, S.z + side * (S.width / 2 + .25), .04, .7, .04, land);
  }
  // The dirt road runs to the bridge from both sides.
  const road = matte(0xbba27a);
  mesh(box, road, 0, -.005, B.to + 4.5, 1.6, .02, 9, land);
  mesh(box, road, 0, -.005, B.from - 4.5, 1.6, .02, 9, land);
  mesh(box, road, 3.5, -.004, B.to + 1.2, 6, .02, 1.3, land);

  // The humped stone bridge: a deck of slabs following the arch, parapets, and the arch below.
  const bridge = addGroup(THREE, scene, 'Stone bridge');
  const stone = matte(0xa49e90), stoneDark = matte(0x8d877b);
  const slabs = 12;
  for (let i = 0; i < slabs; i++) {
    const z0 = B.from + (i / slabs) * (B.to - B.from), z1 = B.from + ((i + 1) / slabs) * (B.to - B.from);
    const y0 = bridgeHeight(z0 + 1e-3), y1 = bridgeHeight(z1 - 1e-3), mid = (z0 + z1) / 2;
    const slope = Math.atan2(y1 - y0, z1 - z0), length = Math.hypot(y1 - y0, z1 - z0) + .03;
    mesh(box, i % 2 ? stone : stoneDark, 0, (y0 + y1) / 2 - .08, mid, B.width, .18, length, bridge).rotation.x = -slope;
    for (const side of [-1, 1]) {
      mesh(box, stoneDark, side * (B.width / 2 - .08), (y0 + y1) / 2 + .22, mid, .18, .45, length, bridge).rotation.x = -slope;
    }
  }
  for (const side of [-1, 1]) {
    mesh(new THREE.TorusGeometry(1.25, .22, 4, 10, Math.PI), stoneDark, side * (B.width / 2 - .25), -.45, S.z, 1, .55, 1, bridge).rotation.y = Math.PI / 2;
  }

  // Trees: oaks and birches, with sun patches on the ground.
  const trees = addGroup(THREE, scene, 'Forest trees');
  W.trees.forEach(([x, z, h], i) => (i % 4 === 3 ? addBirch(kit, trees, x, z, h) : addOak(kit, trees, x, z, h, i)));
  const sun = matte(0xa9c27a);
  for (let i = 0; i < 12; i++) {
    const a = i * 2.3, r = 3 + (i % 5) * 1.3;
    mesh(round, sun, Math.sin(a) * r, -.015, Math.cos(a) * r + 1.5, .8, .02, .6, land);
  }
  // Ferns and bushes.
  for (let i = 0; i < 16; i++) {
    const a = i * 1.7, r = 6 + (i % 4);
    mesh(round, matte(i % 2 ? 0x4f7a42 : 0x5d8a4a), Math.sin(a) * r, .35, Math.cos(a) * r + .5, .7, .5, .6, land);
  }

  // The tower roof far away above the trees, faint in the haze.
  const far = addGroup(THREE, scene, 'Far tower', W.farTower.x, 0, W.farTower.z);
  mesh(new THREE.CylinderGeometry(1.4, 1.6, 9, 10), matte(0xa49d92), 0, 4.5, 0, 1, 1, 1, far);
  mesh(new THREE.CylinderGeometry(1.8, 1.5, 2.4, 10), matte(0x9a948a), 0, 10, 0, 1, 1, 1, far);
  mesh(new THREE.ConeGeometry(2.3, 3, 10), matte(0x5a5476), 0, 12.7, 0, 1, 1, 1, far);
  for (const [x, z, h] of [[18, -16, 7], [21, -19, 8], [30, -18, 7.5], [24, -28, 8], [33, -26, 9]]) addOak(kit, far, x - W.farTower.x, z - W.farTower.z, h, 2);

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
  const ducks = addGroup(THREE, scene, 'Duck family', W.ducks.x, -.16, W.ducks.z);
  const duckList = [0, 1, 2].map(i => {
    const duck = addGroup(THREE, ducks, 'Duck', -i * .55, 0, (i % 2) * .2);
    const size = i ? .6 : 1;
    mesh(round, matte(i ? 0xe8d070 : 0xf1ece2), 0, .1 * size, 0, .16 * size, .11 * size, .24 * size, duck);
    mesh(round, matte(i ? 0xe8d070 : 0x3a7a4a), 0, .25 * size, .15 * size, .09 * size, .09 * size, .09 * size, duck);
    mesh(facet, matte(0xe8963a), 0, .24 * size, .26 * size, .04 * size, .02 * size, .06 * size, duck);
    return duck;
  });

  // A fish that leaps from the stream.
  const fish = addGroup(THREE, scene, 'Leaping fish', W.fish.x, -.2, W.fish.z);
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
  return { stream, bridge, rabbit, bunny, ducks, duckList, fish, flowerBed, butterflies };
}
