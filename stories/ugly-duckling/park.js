import { addGroup } from '../../core/geometry.js';
import { addFlowers, addHills, addLilyPad, addReeds, addShrub, addStone, addWillow } from './flora.js';

// Scene 8's set: the park lake on a bright golden spring day. The lake lies in a basin
// cut into the lawn (so a reflection can show beneath its clear water), weeping willows
// hang over it, lily pads float near the banks, a little arched wooden bridge crosses
// the brook at the east end, and a park bench and flower beds stand on the south bank
// where two children come to feed the swans.
export const PARK = Object.freeze({
  center: [0, -4], radius: [9, 6],
  bridge: { x: 12.6, z: -4 },
  bench: { x: -2.6, z: 4.8 },
  willows: [[-8.4, 3, 6.4, .2], [-11.4, -6.4, 6.6, .25], [7.6, -11.8, 6.2, -.2], [-3, -12.4, 6.6, .1], [12.4, 3.2, 6, -.25]],
  lilies: [[-4.2, -1.6, .5, 0xffffff], [-5.2, -2.6, .45, 0], [-3.6, -3, .4, 0xf6c6dc], [4.6, -7.4, .5, 0], [5.6, -6.6, .45, 0xffffff], [-6.4, -6.2, .5, 0xf6c6dc]],
  frog: [-4.2, -1.6],
  reeds: [[-8.6, -2.4], [8.4, -6.6], [-7.6, -8], [6.6, -9.6]],
});
const C = PARK.center, R = PARK.radius;
export const inPark = (x, z, grow = 0) => ((x - C[0]) / (R[0] + grow)) ** 2 + ((z - C[1]) / (R[1] + grow)) ** 2 < 1;

/** The height the camera must clear at (x, z). */
export function parkGround(x, z) {
  for (const [tx, tz, h] of PARK.willows) if (Math.hypot(x - tx, z - tz) < 2.4) return h;
  for (const [rx, rz] of PARK.reeds) if (Math.hypot(x - rx, z - rz) < 1) return 1.7;
  if (Math.abs(x - PARK.bridge.x) < 1.8 && Math.abs(z - PARK.bridge.z) < 2.4) return 1.6;
  if (Math.hypot(x - PARK.bench.x, z - PARK.bench.z) < 1.4) return 1.1;
  return inPark(x, z) ? .02 : 0;
}

export function createPark(THREE, scene, kit) {
  const { mesh, matte, box, round } = kit;
  const land = addGroup(THREE, scene, 'Park');
  // The lawn: a big flat sheet with an oval hole, and a basin under the hole.
  const lawn = new THREE.Shape([new THREE.Vector2(-60, -60), new THREE.Vector2(60, -60), new THREE.Vector2(60, 60), new THREE.Vector2(-60, 60)]);
  const hole = new THREE.Path();
  hole.absellipse(C[0], -C[1], R[0] + .5, R[1] + .5, 0, Math.PI * 2, true);
  lawn.holes.push(hole);
  const sheet = mesh(new THREE.ShapeGeometry(lawn, 40), matte(0x8ccc5c), 0, 0, 0, 1, 1, 1, land);
  sheet.rotation.x = -Math.PI / 2;
  sheet.name = 'Lawn';
  const wall = new THREE.CylinderGeometry(1, 1, 1, 40, 1, true);
  const basin = mesh(wall, new THREE.MeshLambertMaterial({ color: 0x4a7a6a, side: THREE.BackSide }), C[0], -1.4, C[1], R[0] + .5, 2.8, R[1] + .5, land);
  basin.name = 'Lake basin';
  mesh(new THREE.CylinderGeometry(1, 1, .04, 40), matte(0x3a6a5e), C[0], -2.8, C[1], R[0] + .5, 1, R[1] + .5, land);
  // A stony rim round the water, and the clear water itself (a little see-through).
  for (let i = 0; i < 34; i++) {
    const a = i / 34 * Math.PI * 2;
    addStone(kit, land, C[0] + Math.cos(a) * (R[0] + .55), C[1] + Math.sin(a) * (R[1] + .55), .34 + (i % 3) * .06, { y: -.12, moss: i % 2 ? 0x7ab452 : 0 });
  }
  const water = new THREE.MeshLambertMaterial({ color: 0x8ad0ec, emissive: 0x10304a, transparent: true, opacity: .62, depthWrite: false });
  const lake = mesh(new THREE.CylinderGeometry(1, 1, .02, 40), water, C[0], .004, C[1], R[0] + .5, 1, R[1] + .5, land);
  lake.name = 'Park lake';
  const glint = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (let i = 0; i < 10; i++) mesh(box, glint, C[0] - 6 + i * 1.3, .03, C[1] - 3.6 + (i % 3) * .5, .6, .01, .05, land);
  for (const [x, z, s, f] of PARK.lilies) addLilyPad(THREE, kit, land, x, .03, z, s, f);
  // The brook at the east end and its little arched bridge.
  mesh(box, water, 13, .004, C[1], 8.4, .02, 1.6, land);
  const Br = PARK.bridge;
  const bridge = addGroup(THREE, scene, 'Wooden bridge', Br.x, 0, Br.z);
  const wood = matte(0xa8784a), rail = matte(0x8a5e3a);
  for (let i = 0; i < 9; i++) {
    const k = (i - 4) / 4, y = .55 * (1 - k * k) + .12;
    mesh(box, wood, 0, y, k * 1.9, 1.5, .1, .48, bridge).rotation.x = -k * .5;
  }
  for (const side of [-1, 1]) for (let i = 0; i < 5; i++) {
    const k = (i - 2) / 2, y = .55 * (1 - k * k) + .12;
    mesh(box, rail, side * .7, y + .4, k * 1.8, .08, .8, .08, bridge);
  }
  for (const side of [-1, 1]) {
    const arc = mesh(new THREE.TorusGeometry(2.4, .05, 4, 16, 1.6), rail, side * .7, -1.25, 0, 1, 1, 1, bridge);
    arc.rotation.set(0, Math.PI / 2, Math.PI / 2 - .8);
  }
  // A park bench on the south bank, flower beds, bushes, willows, low hills.
  const B = PARK.bench;
  const bench = addGroup(THREE, scene, 'Park bench', B.x, 0, B.z, Math.PI);
  for (const z of [-.15, .05, .25]) mesh(box, wood, 0, .5, z, 1.8, .06, .16, bench);
  for (const y of [.75, .95]) mesh(box, wood, 0, y, -.3, 1.8, .14, .05, bench);
  for (const side of [-1, 1]) {
    mesh(box, matte(0x3a3a3e), side * .8, .25, .05, .08, .5, .5, bench);
    mesh(box, matte(0x3a3a3e), side * .8, .7, -.3, .06, .5, .06, bench);
  }
  for (const [x, z] of [[-5.6, 4.4], [1.6, 4.6], [4.6, 3.4], [-8.6, 6.4], [6.8, -12], [-2, -12.6]])
    addFlowers(kit, land, x, z, [0xf6d24a, 0xf08aa8, 0xffffff, 0xe85a6a, 0xd0a0e8], { count: 8, spread: .7, h: .4 });
  for (const [x, z, s] of [[-6.8, 5.6, .9], [5.8, 4.6, .8], [-12.4, -1, 1], [11.6, -9, .9], [2.6, -13.2, 1]]) addShrub(kit, land, x, z, s, 0x5a9a4a, [0xf6c6dc, 0xffffff]);
  for (const [x, z, h, lean] of PARK.willows) addWillow(THREE, kit, land, x, z, h, { season: 'spring', lean });
  for (const [x, z] of PARK.reeds) addReeds(THREE, kit, land, x, z, 1.5, { count: 7, cattails: 2 });
  addHills(kit, land, [[-34, -26, 18, 6, 12, 0x7ab452], [8, -42, 26, 7, 12, 0x86bc5c], [36, -12, 16, 5, 12, 0x7cb456],
    [32, 22, 16, 5, 12, 0x82ba5a], [0, 38, 24, 6, 12, 0x7ab452], [-34, 18, 16, 5, 12, 0x86bc5c]]);
  return { lake, bridge, bench };
}
