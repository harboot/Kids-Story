import { addGroup } from '../../core/geometry.js';
import { createSetGround, parkTint } from './ground.js';
import { addAppleTree, addFlowers, addHills, addLilyPad, addReeds, addShrub, addStone, addWillow } from './flora.js';

// The set of scenes 9 and 10: the park lake on a bright golden spring day. The lake lies in a basin
// cut into the lawn (so a reflection can show beneath its clear water), weeping willows
// hang over it, lily pads float near the banks, a little arched wooden bridge crosses
// the brook at the east end, and a park bench and flower beds stand on the south bank
// where two children come to feed the swans.
export const PARK = Object.freeze({
  center: [0, -4], radius: [9, 6],
  bridge: { x: 12.6, z: -4 },
  bench: { x: -2.6, z: 4.8 },
  willows: [[-8.4, 3, 6.4, .2], [-11.4, -6.4, 6.6, .25], [7.6, -11.8, 6.2, -.2], [-3, -12.4, 6.6, .1], [12.4, 3.2, 6, -.25]],
  blossoms: [[-9.9, -9.2, 4.8, .45], [2.8, -16.7, 4.6, -.6], [13.9, -7.8, 4.5, .9]],
  lilies: [[-4.2, -1.6, .5, 0xffffff], [-5.2, -2.6, .45, 0], [-3.6, -3, .4, 0xf6c6dc], [4.6, -7.4, .5, 0], [5.6, -6.6, .45, 0xffffff], [-6.4, -6.2, .5, 0xf6c6dc]],
  frog: [-4.2, -1.6],
  reeds: [[-8.6, -2.4], [8.4, -6.6], [-7.6, -8], [6.6, -9.6]],
});
const C = PARK.center, R = PARK.radius;
export const PARK_BROOK = Object.freeze({ x: 13, z: C[1], w: 8.4, d: 1.6 });
const BROOK = PARK_BROOK;
const shore = [R[0] + .5, R[1] + .5];
const bridgeHalfLength = 2.35;
const deckHeight = z => .15 + .64 * (1 - (z / bridgeHalfLength) ** 2);

const shoreStones = Array.from({ length: 48 }, (_, i) => {
  const angle = (i + .34 * Math.sin(i * 2.37)) * Math.PI * 2 / 48;
  const x = C[0] + Math.cos(angle) * shore[0];
  const z = C[1] + Math.sin(angle) * shore[1];
  if (x > C[0] && Math.abs(z - BROOK.z) < BROOK.d * .7) return null;
  const size = i % 7 === 0 ? .78 : i % 3 === 0 ? .44 : .26;
  return { x, z, angle, size };
}).filter(Boolean);
export const inPark = (x, z, grow = 0) => ((x - C[0]) / (R[0] + grow)) ** 2 + ((z - C[1]) / (R[1] + grow)) ** 2 < 1;

/** Clearance around the trees, stone shore, and bridge in both lake views. */
export function parkLakeGround(x, z) {
  for (const [tx, tz, h] of PARK.willows) if (Math.hypot(x - tx, z - tz) < 2.4) return h;
  for (const [tx, tz, h] of PARK.blossoms) if (Math.hypot(x - tx, z - tz) < 2) return h;
  for (const [rx, rz] of PARK.reeds) if (Math.hypot(x - rx, z - rz) < 1) return 1.7;
  if (Math.abs(x - PARK.bridge.x) < 1.45 && Math.abs(z - PARK.bridge.z) < 2.7) return 1.85;
  for (const stone of shoreStones) if (Math.hypot(x - stone.x, z - stone.z) < stone.size) return stone.size * .65;
  return inPark(x, z) ? .02 : 0;
}

export function parkGround(x, z) {
  if (Math.hypot(x - PARK.bench.x, z - PARK.bench.z) < 1.4) return 1.1;
  return parkLakeGround(x, z);
}

function addParkBridge(THREE, kit, parent) {
  const { mesh, matte, box } = kit;
  const { x, z } = PARK.bridge;
  const bridge = addGroup(THREE, parent, 'Wooden bridge', x, 0, z);
  const planks = [matte(0xa57648), matte(0xb08150), matte(0xb98e5f)];
  const rails = matte(0x744d36), caps = matte(0xc59663), stone = matte(0x827b70);
  const board = bridgeHalfLength * 2 / 14;
  for (let i = 0; i < 14; i++) {
    const z = -bridgeHalfLength + (i + .5) * board;
    const grade = -1.28 * z / bridgeHalfLength ** 2;
    mesh(box, planks[i % planks.length], 0, deckHeight(z), z, 2.16, .12, board * .982, bridge).rotation.x = -Math.atan(grade);
  }
  for (const end of [-1, 1]) {
    mesh(box, stone, 0, .035, end * 2.22, 2.3, .28, .55, bridge);
    mesh(box, caps, 0, .14, end * 2.47, 2.3, .09, .20, bridge);
  }
  for (const side of [-1, 1]) {
    const x = side * 1.02;
    for (const z of [-2.34, -1.56, -.78, 0, .78, 1.56, 2.34]) {
      const y = deckHeight(z);
      mesh(box, rails, x, y + .40, z, .12, .87, .12, bridge);
      if (Math.abs(z) > 2) mesh(box, caps, x, y + .85, z, .19, .08, .19, bridge);
    }
    for (const [rise, thickness] of [[.78, .061], [.38, .038], [-.12, .09]]) {
      const points = Array.from({ length: 9 }, (_, i) => {
        const z = bridgeHalfLength * (i / 4 - 1);
        return new THREE.Vector3(x, deckHeight(z) + rise, z);
      });
      const curve = new THREE.CatmullRomCurve3(points);
      mesh(new THREE.TubeGeometry(curve, 20, thickness, 6, false), rails, 0, 0, 0, 1, 1, 1, bridge);
    }
  }
  return bridge;
}

/** The same shore, planting, and east bridge seen from the orchard and from the park. */
export function createParkLake(THREE, kit, parent, { offsetX = 0, offsetZ = 0, reflective = true } = {}) {
  const { mesh, matte, box } = kit;
  const grounds = addGroup(THREE, parent, 'Park lake grounds', offsetX, 0, offsetZ);
  if (reflective) {
    const wall = new THREE.CylinderGeometry(1, 1, 1, 64, 1, true);
    const basin = mesh(wall, new THREE.MeshLambertMaterial({ color: 0x4a7a6a, side: THREE.BackSide }), C[0], -1.4, C[1], shore[0], 2.8, shore[1], grounds);
    basin.name = 'Lake basin';
    mesh(new THREE.CylinderGeometry(1, 1, .04, 64), matte(0x3a6a5e), C[0], -2.8, C[1], shore[0], 1, shore[1], grounds);
  }
  // Lighter shallows turn gradually blue toward the center; preserve the reflection layer.
  const surface = new THREE.RingGeometry(0, 1, 64, 5);
  const points = surface.getAttribute('position');
  const deep = new THREE.Color(0x5198bf), shallow = new THREE.Color(0x9bcfc2);
  const tint = new THREE.Color(), colors = [];
  for (let i = 0; i < points.count; i++) {
    const radius = Math.hypot(points.getX(i), points.getY(i));
    tint.copy(deep).lerp(shallow, THREE.MathUtils.smoothstep(radius, .52, 1));
    colors.push(tint.r, tint.g, tint.b);
  }
  surface.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const water = new THREE.MeshLambertMaterial({
    vertexColors: true, emissive: 0x0b2435, transparent: reflective,
    opacity: reflective ? .66 : 1, depthWrite: !reflective,
  });
  const lake = mesh(surface, water, C[0], .014, C[1], shore[0], shore[1], 1, grounds);
  lake.rotation.x = -Math.PI / 2;
  lake.name = 'Park lake';
  const brookWater = new THREE.MeshLambertMaterial({ color: 0x8fc3bf, emissive: 0x0b2435 });
  mesh(box, brookWater, BROOK.x, .004, BROOK.z, BROOK.w, .02, BROOK.d, grounds);
  const rim = addGroup(THREE, grounds, 'Rocky shoreline');
  const stoneColors = [0x8b938c, 0x9b8b7e, 0xb1ada2, 0x798886];
  shoreStones.forEach(({x, z, angle, size}, i) => {
    addStone(THREE, kit, rim, x, z, size, { y: -.09, stone: stoneColors[i % 4], moss: i % 3 === 0 ? 0x759452 : 0 });
    if (i % 2 === 0) {
      const side = i % 4 ? 1 : -1;
      addStone(THREE, kit, rim, x + Math.cos(angle) * .34 - Math.sin(angle) * .22 * side,
        z + Math.sin(angle) * .34 + Math.cos(angle) * .22 * side,
        .17 + .06 * (i % 3), { y: -.04, stone: stoneColors[(i + 2) % 4], moss: 0 });
    }
  });
  const glint = new THREE.MeshBasicMaterial({ color: 0xbbdee0 });
  for (let i = 0; i < 16; i++) {
    const angle = i * 2.399, r = .26 + .13 * (i % 4);
    const x = C[0] + Math.cos(angle) * r * R[0], z = C[1] + Math.sin(angle) * r * R[1];
    mesh(box, glint, x, .027, z, .24 + (i % 4) * .18, .007, .022, grounds).rotation.y = -.12;
  }
  for (const [x, z, s, flower] of PARK.lilies) addLilyPad(THREE, kit, grounds, x, .03, z, s, flower);
  for (const [x, z, h, lean] of PARK.willows) addWillow(THREE, kit, grounds, x, z, h, { season: 'spring', lean });
  for (const [x, z, h, yaw] of PARK.blossoms) addAppleTree(THREE, kit, grounds, x, z, h, { yaw });
  for (const [x, z] of PARK.reeds) addReeds(THREE, kit, grounds, x, z, 1.5, { count: 7, cattails: 2 });
  const bridge = addParkBridge(THREE, kit, grounds);
  return { lake, bridge };
}

export function createPark(THREE, scene, kit) {
  const { mesh, matte, box } = kit;
  const land = addGroup(THREE, scene, 'Park');
  createSetGround(THREE, land, { size: 120, tint: parkTint(PARK, BROOK), hole: { x: C[0], z: C[1], rx: shore[0], rz: shore[1] }, y: -.01, name: 'Lawn' });
  const { lake, bridge } = createParkLake(THREE, kit, land);
  const wood = matte(0xa8784a);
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
    addFlowers(THREE, kit, land, x, z, [0xf6d24a, 0xf08aa8, 0xffffff, 0xe85a6a, 0xd0a0e8], { count: 8, spread: .7, h: .4 });
  for (const [x, z, s] of [[-6.8, 5.6, .9], [5.8, 4.6, .8], [-12.4, -1, 1], [11.6, -9, .9], [2.6, -13.2, 1]]) addShrub(THREE, kit, land, x, z, s, 0x5a9a4a, [0xf6c6dc, 0xffffff]);
  addHills(THREE, kit, land, [[-34, -26, 18, 6, 12, 0x7ab452], [8, -42, 26, 7, 12, 0x86bc5c], [36, -12, 16, 5, 12, 0x7cb456],
    [32, 22, 16, 5, 12, 0x82ba5a], [0, 38, 24, 6, 12, 0x7ab452], [-34, 18, 16, 5, 12, 0x86bc5c]]);
  return { lake, bridge, bench };
}
