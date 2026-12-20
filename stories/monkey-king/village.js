import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth } from '../../core/story-timeline.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { createBambooGrove } from './flora.js';
import { createPatternGround, hash2, waves } from './ground.js';
import { addRoof } from './temple.js';

// The village on the road west (scene 8): a little market to the west (a bun stall with
// stacked bamboo steamers, a lantern stall, strings of red lanterns, baskets and jars),
// a clear river running north to south under a stone arch bridge, rice terraces climbing
// the east side, a bamboo grove to the north-west, willows along the river, village
// houses with dark tiled roofs round the edge, ducks on the water, and blue mountains far
// to the north where the road goes. The afternoon sun is golden.
const TAU = Math.PI * 2;
export const VILLAGE_LAYOUT = Object.freeze({
  bridge: { z: 2.5, half: 1.15, span: 5.4, rise: .9 },
  bunStall: [-7.4, 2.6], lanternStall: [-8.6, -1.8], fruitStall: [-6.4, 7.2],
  lanternPoles: [[-4.4, -.8], [-4.6, 6.4]],
  terraces: { from: 7.6, step: 1.7, rise: .42, count: 5 },
  bamboo: [[-10.4, -11.2], [-12.8, -8.2], [-7.4, -13.6], [-14, -4.6], [-9.2, -14.4]],
  willows: [[1, -9.6], [-1.4, -5.8], [6.8, -8.6]],
  houses: [[-17.6, 3.4, 1.4], [-16.8, -5.6, 1.7], [-12.6, 13.4, 2.4], [-4.2, 17.6, 3.1], [14.4, 12, -2.4]],
  ducks: [3.6, -4.2],
});
const L = VILLAGE_LAYOUT;

/** The river's centre line (x for a given z), running north to south east of the market. */
export const riverX = z => 3 + Math.sin(z * .25);
const RIVER_HALF = 1.6;
export const BRIDGE_X = riverX(L.bridge.z);

/** The terrace step at (x, z): 0 off the terraces, else 1.. count. */
const terraceStep = (x, z) => {
  const T = L.terraces;
  if (x < T.from || Math.hypot(x, z) > 18) return 0;
  return Math.min(T.count, 1 + Math.floor((x - T.from) / T.step));
};

/** The ground: flat village, the river sunk into it, terraces stepping up to the east, hills beyond. */
export function villageTerrain(x, z) {
  let h = 0;
  const d = Math.abs(x - riverX(z));
  if (d < RIVER_HALF) h = -.8 * smooth((RIVER_HALF - d) / .6);
  const step = terraceStep(x, z);
  if (step) h = step * L.terraces.rise;
  const r = Math.hypot(x, z);
  if (r > 17) h = Math.max(h, (r - 17) * 1.1);
  return h;
}

/** The height of the bridge deck at (x, z), or 0 off it. */
export function bridgeDeck(x, z) {
  const B = L.bridge;
  if (Math.abs(z - B.z) > B.half || Math.abs(x - BRIDGE_X) > B.span / 2) return 0;
  return B.rise * Math.cos((x - BRIDGE_X) / (B.span / 2) * Math.PI / 2) + .12;
}

/** The height the camera must clear at (x, z): terraces, bridge, stalls, lantern poles, trees, houses, hills. */
export function villageGround(x, z) {
  let h = Math.max(villageTerrain(x, z), 0);
  if (Math.abs(z - L.bridge.z) < L.bridge.half + .4 && Math.abs(x - BRIDGE_X) < L.bridge.span / 2 + .4) h = Math.max(h, L.bridge.rise + 1);
  for (const [sx, sz] of [L.bunStall, L.lanternStall, L.fruitStall]) if (Math.hypot(x - sx, z - sz) < 2) h = Math.max(h, 2.8);
  for (const [px, pz] of L.lanternPoles) if (Math.hypot(x - px, z - pz) < .6) h = Math.max(h, 3.4);
  if (L.bamboo.some(([bx, bz]) => Math.hypot(x - bx, z - bz) < 1.6)) h = Math.max(h, 6.6);
  for (const [wx, wz] of L.willows) if (Math.hypot(x - wx, z - wz) < 2.2) h = Math.max(h, 4.6);
  const r = Math.hypot(x, z);
  if (r > 16.5) h = Math.max(h, (r - 16.5) * 3);
  return h;
}

const onRoad = (x, z) => {
  // The road: up from the south to the market, east to the bridge, north along the east bank.
  if (z > 2.5 && Math.abs(x - (-3.4 - .2 * Math.sin(z * .4))) < 1.1) return true;
  if (Math.abs(z - (2.5 + .4 * Math.sin(x * .5))) < 1.1 && x > -4.6 && x < BRIDGE_X) return true;
  if (z < 3 && Math.abs(x - (5.8 + .3 * Math.sin(z * .35))) < 1 && x > riverX(z) + 1) return true;
  return false;
};
const inMarket = (x, z) => x < -4.6 && x > -11 && z > -4 && z < 9;

/** Floor colours: meadow, the beaten road, cobbled market squares, flooded rice terraces, river banks. */
function villageTint() {
  const greens = [0x8cbc5a, 0x9ac464, 0x7eb052, 0xa6cc6c];
  const rice = [0x8ad06a, 0x9adc72, 0x7cc45e];
  return (x, z, h) => {
    const y = villageTerrain(x, z);
    if (y < -.05) return h < .5 ? 0x8a8a76 : 0x9a9480;
    const step = terraceStep(x, z);
    if (step) {
      // The edge of each terrace (an earth wall), then water with rows of green rice.
      const along = (x - L.terraces.from) % L.terraces.step;
      if (along < .45) return h < .5 ? 0x9a7a4a : 0x8a6a40;
      if (Math.floor(z * 1.3) % 2 && h < .55) return 0x8ac8c8;
      return rice[Math.floor(h * 3) % 3];
    }
    if (Math.hypot(x, z) > 17) return h < .5 ? 0x6a9a4a : 0x5a8a44;
    if (Math.abs(x - riverX(z)) < RIVER_HALF + .5) return h < .5 ? 0xb8ac88 : 0xa89c7a;
    if (inMarket(x, z)) {
      const u = Math.floor((x + 60) / 1.1), v = Math.floor((z + 60) / 1.1), k = hash2(u * 2.3, v * 1.9);
      return [0xc8b89a, 0xbcac8e, 0xd2c4a6, 0xb4a486][Math.floor(k * 4)];
    }
    if (onRoad(x, z)) return h < .5 ? 0xc8a878 : 0xbe9e6e;
    if (h < .04) return 0xf6d24a;
    if (h < .06) return 0xffffff;
    return greens[Math.max(0, Math.min(3, Math.floor((waves(x, z) * .7 + h * .3) * 4)))];
  };
}

/**
 * Builds the village. Returns the parts with taps (bun pile, lanterns, ducks), and
 * update/reset; the scene adds people and animals.
 */
export function createVillage(THREE, scene, kit) {
  const { mesh, matte, round, box, facet } = kit;
  scene.add(createPatternGround(THREE, { size: 110, segments: 100, tint: villageTint(), jitter: .3, height: villageTerrain,
    smooth: (x, z) => inMarket(x, z), name: 'Village ground' }));
  const wood = matte(0x8a5a30), wood2 = matte(0x6a4428), red = matte(0xc0322a), cloth = matte(0xe8c86a), cloth2 = matte(0x3a6aa0);
  const stone = matte(0xb8b0a0), stone2 = matte(0x9a9282), straw = matte(0xd8b46a), bun = matte(0xfaf4e8), wall = matte(0xf0e8d8), dark = matte(0x3a3a44);
  const glowMat = new THREE.MeshLambertMaterial({ color: 0xff6a4a, emissive: 0x8a1a0a, flatShading: true });
  const gold = matte(0xe0b041);

  // The river water and its banks.
  const waterMat = new THREE.MeshLambertMaterial({ color: 0x6ac0e0, emissive: 0x0a2a3a, flatShading: true });
  const strip = [];
  for (let i = 0; i <= 40; i++) { const z = -28 + i * 1.4, x = riverX(z); strip.push(x - RIVER_HALF + .2, -.42, z, x + RIVER_HALF - .2, -.42, z); }
  const waterGeo = new THREE.BufferGeometry();
  waterGeo.setAttribute('position', new THREE.Float32BufferAttribute(strip, 3));
  const index = [];
  for (let i = 0; i < 40; i++) { const a = i * 2; index.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  waterGeo.setIndex(index);
  waterGeo.computeVertexNormals();
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.name = 'River water';
  scene.add(water);

  // The stone arch bridge: a curved deck of slabs, low stone rails with round posts, a stone arch below.
  const B = L.bridge;
  const bridge = addGroup(THREE, scene, 'Stone bridge', BRIDGE_X, 0, B.z);
  for (let i = 0; i < 12; i++) {
    const x0 = -B.span / 2 + i * B.span / 12, x1 = x0 + B.span / 12;
    const y0 = bridgeDeck(BRIDGE_X + x0, B.z), y1 = bridgeDeck(BRIDGE_X + x1, B.z);
    const seg = mesh(box, i % 2 ? stone : stone2, (x0 + x1) / 2, (y0 + y1) / 2 - .06, 0, Math.hypot(x1 - x0, y1 - y0) + .04, .14, B.half * 2, bridge);
    seg.rotation.z = Math.atan2(y1 - y0, x1 - x0);
    for (const s of [-1, 1]) {
      mesh(box, stone2, (x0 + x1) / 2, (y0 + y1) / 2 + .25, s * (B.half - .06), Math.hypot(x1 - x0, y1 - y0) + .04, .1, .12, bridge).rotation.z = seg.rotation.z;
      if (i % 3 === 0) { mesh(box, stone, x0, y0 + .2, s * (B.half - .06), .16, .5, .16, bridge); mesh(round, stone2, x0, y0 + .5, s * (B.half - .06), .1, .1, .1, bridge); }
    }
  }
  const arch = mesh(new THREE.TorusGeometry(1.5, .35, 5, 12, Math.PI), stone2, 0, -.9, 0, 1, 1, B.half * 2.6, bridge);
  arch.name = 'Bridge arch';

  // The bun stall: a table, stacked bamboo steamers, a pile of buns (Bajie eats them), an awning.
  const [bx, bz] = L.bunStall;
  const stall = addGroup(THREE, scene, 'Bun stall', bx, 0, bz, Math.PI / 2);
  mesh(box, wood, 0, .8, 0, 2.2, .1, 1, stall);
  for (const [px, pz] of [[-1, -.4], [1, -.4], [-1, .4], [1, .4]]) mesh(box, wood2, px, .4, pz, .08, .8, .08, stall);
  for (const [px, pz] of [[-1.15, -.6], [1.15, -.6], [-1.15, .7], [1.15, .7]]) mesh(new THREE.CylinderGeometry(.04, .04, 2.4, 5), wood2, px, 1.2, pz, 1, 1, 1, stall);
  const awning = mesh(box, cloth, 0, 2.4, .05, 2.6, .06, 1.6, stall);
  awning.rotation.x = -.15;
  for (let k = 0; k < 6; k++) mesh(box, k % 2 ? red : cloth, -1.1 + k * .44, 2.3, .86, .44, .25, .02, stall);
  for (let k = 0; k < 4; k++) {
    mesh(new THREE.CylinderGeometry(.3, .3, .16, 10), straw, -.6, .95 + k * .17, -.1, 1, 1, 1, stall);
    mesh(new THREE.CylinderGeometry(.31, .31, .03, 10), wood, -.6, 1.03 + k * .17, -.1, 1, 1, 1, stall);
  }
  // Steam from the steamers.
  const steamMat = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: .55, depthWrite: false });
  const steam = Array.from({ length: 4 }, (_, i) => { const s = new THREE.Mesh(kit.round, steamMat); s.name = 'Steam'; stall.add(s); return { s, phase: i / 4 }; });
  const buns = [];
  for (let k = 0; k < 7; k++) {
    const a = k * 1.1, r = k ? .2 : 0;
    const b = addGroup(THREE, stall, 'Bun', .5 + Math.cos(a) * r, .92 + (k > 4 ? .1 : 0), Math.sin(a) * r);
    mesh(round, bun, 0, 0, 0, .1, .07, .1, b);
    mesh(round, matte(0xe0503a), 0, .065, 0, .02, .01, .02, b);
    buns.push(b);
  }
  // The lantern stall: red and gold lanterns hanging from a frame.
  const [lx, lz] = L.lanternStall;
  const lstall = addGroup(THREE, scene, 'Lantern stall', lx, 0, lz, Math.PI / 2);
  mesh(box, wood, 0, .75, 0, 2, .08, .8, lstall);
  for (const s of [-1, 1]) for (const t of [-1, 1]) mesh(box, wood2, s * .95, 1.1, t * .35, .07, 2.2, .07, lstall);
  mesh(box, wood2, 0, 2.2, -.35, 2, .07, .07, lstall);
  const swingers = [];
  for (let k = 0; k < 4; k++) {
    const lan = addGroup(THREE, lstall, 'Stall lantern', -.75 + k * .5, 2.15, -.35);
    mesh(round, k % 2 ? glowMat : matte(0xf0c040), 0, -.35, 0, .18, .22, .18, lan);
    mesh(new THREE.CylinderGeometry(.1, .1, .05, 8), gold, 0, -.12, 0, 1, 1, 1, lan);
    mesh(box, red, 0, -.62, 0, .03, .14, .03, lan);
    swingers.push(lan);
  }
  for (let k = 0; k < 5; k++) mesh(round, k % 2 ? glowMat : matte(0xf0c040), -.8 + k * .4, .95, .1, .14, .16, .14, lstall);
  // The fruit stall: baskets of peaches, oranges and greens under a blue awning.
  const [fx, fz] = L.fruitStall;
  const fstall = addGroup(THREE, scene, 'Fruit stall', fx, 0, fz, Math.PI * .6);
  mesh(box, wood, 0, .7, 0, 1.8, .08, .9, fstall);
  for (const [px, pz] of [[-.85, -.4], [.85, -.4], [-.85, .4], [.85, .4]]) mesh(box, wood2, px, .35, pz, .07, .7, .07, fstall);
  mesh(box, cloth2, 0, 2.2, 0, 2.2, .06, 1.4, fstall).rotation.x = -.12;
  for (const [px, pz] of [[-.95, -.55], [.95, -.55], [-.95, .6], [.95, .6]]) mesh(new THREE.CylinderGeometry(.04, .04, 2.2, 5), wood2, px, 1.1, pz, 1, 1, 1, fstall);
  [[0xf6a46a, -.55], [0xf0a030, 0], [0x7ab84a, .55]].forEach(([c, px]) => {
    mesh(new THREE.CylinderGeometry(.26, .2, .16, 8), straw, px, .82, 0, 1, 1, 1, fstall);
    for (let k = 0; k < 5; k++) mesh(round, matte(c), px + Math.sin(k * 1.3) * .12, .94, Math.cos(k * 1.3) * .12, .08, .08, .08, fstall);
  });
  // Baskets, jars and crates round the market.
  [[-9.6, 5.2], [-5.8, -2.6], [-10.2, 1], [-5.2, 8.8], [-9.4, -3.4]].forEach(([x, z], i) => {
    const g = addGroup(THREE, scene, 'Market goods', x, 0, z, i);
    if (i % 2) { mesh(round, matte(0x8a5a3a), 0, .35, 0, .3, .36, .3, g); mesh(new THREE.CylinderGeometry(.16, .2, .1, 8), matte(0x6a4428), 0, .72, 0, 1, 1, 1, g); }
    else { mesh(new THREE.CylinderGeometry(.32, .26, .4, 8), straw, 0, .2, 0, 1, 1, 1, g); for (let k = 0; k < 4; k++) mesh(round, matte(k % 2 ? 0xf0a030 : 0x7ab84a), Math.sin(k) * .14, .44, Math.cos(k) * .14, .09, .09, .09, g); }
  });
  // Strings of lanterns between two tall poles over the market (tap: they swing and glow).
  const lanternString = addGroup(THREE, scene, 'Lantern string');
  const [[ax, az], [cx, cz]] = L.lanternPoles;
  for (const [px, pz] of L.lanternPoles) {
    mesh(new THREE.CylinderGeometry(.07, .09, 3.4, 6), red, px, 1.7, pz, 1, 1, 1, lanternString);
    mesh(round, gold, px, 3.45, pz, .12, .12, .12, lanternString);
  }
  const strLen = Math.hypot(cx - ax, cz - az), strYaw = Math.atan2(cx - ax, cz - az);
  mesh(new THREE.CylinderGeometry(.012, .012, strLen, 4).rotateX(Math.PI / 2), dark, (ax + cx) / 2, 3.15, (az + cz) / 2, 1, 1, 1, lanternString).rotation.y = strYaw;
  const stringLanterns = [];
  for (let k = 1; k < 7; k++) {
    const f = k / 7, sag = .5 * Math.sin(f * Math.PI);
    const lan = addGroup(THREE, lanternString, 'String lantern', ax + (cx - ax) * f, 3.15 - sag, az + (cz - az) * f);
    mesh(round, k % 2 ? glowMat : matte(0xf0c040), 0, -.28, 0, .17, .21, .17, lan);
    mesh(box, red, 0, -.55, 0, .03, .13, .03, lan);
    stringLanterns.push(lan);
  }
  let swing = 0, swingClock = 0;
  const lanternTap = createTapReaction({ duration: 2.4, apply(p) { swing = pulse(p); }, rest() { swing = 0; } });

  // Rice terrace walls, little rice tufts, a scarecrow.
  const T = L.terraces;
  const terr = addGroup(THREE, scene, 'Rice terraces');
  const tuftMat = matte(0x6ab84a);
  const tufts = new THREE.InstancedMesh(new THREE.ConeGeometry(.06, .3, 4), tuftMat, 150);
  tufts.name = 'Rice tufts';
  const m4 = new THREE.Matrix4();
  let n = 0;
  for (let i = 0; i < 300 && n < 150; i++) {
    const x = T.from + .6 + hash2(i, 1) * T.step * T.count, z = -12 + hash2(i, 2) * 24;
    const step = terraceStep(x, z);
    if (!step || (x - T.from) % T.step < .6) continue;
    tufts.setMatrixAt(n++, m4.makeTranslation(x, step * T.rise + .12, z));
  }
  tufts.count = n;
  terr.add(tufts);
  const crow = addGroup(THREE, scene, 'Scarecrow', T.from + T.step * 2.5, T.rise * 3, 7.4, -.6);
  mesh(new THREE.CylinderGeometry(.04, .05, 1.6, 5), wood2, 0, .8, 0, 1, 1, 1, crow);
  mesh(box, wood2, 0, 1.25, 0, 1, .05, .05, crow);
  mesh(box, cloth2, 0, 1.1, 0, .4, .5, .2, crow);
  mesh(round, straw, 0, 1.65, 0, .16, .16, .16, crow);
  mesh(new THREE.ConeGeometry(.36, .2, 8), straw, 0, 1.82, 0, 1, 1, 1, crow);

  // The bamboo grove, willows along the river, village houses round the edge.
  createBambooGrove(THREE, scene, kit, L.bamboo, { name: 'Village bamboo' });
  const willowLeaf = matte(0x8ac45a), willowLeaf2 = matte(0x9cd06a);
  const willows = L.willows.map(([x, z], i) => {
    const w = addGroup(THREE, scene, 'Willow', x, 0, z, i * 2);
    mesh(new THREE.CylinderGeometry(.18, .3, 2.6, 6), wood2, 0, 1.3, 0, 1, 1, 1, w).rotation.z = .12;
    const crown = addGroup(THREE, w, 'Willow crown', .2, 2.9, 0);
    mesh(round, willowLeaf, 0, 0, 0, 1.4, .7, 1.4, crown);
    for (let k = 0; k < 10; k++) {
      const a = k / 10 * TAU;
      mesh(new THREE.CylinderGeometry(.08, .03, 1.6, 4), k % 2 ? willowLeaf : willowLeaf2, Math.sin(a) * 1.15, -.8, Math.cos(a) * 1.15, 1, 1, 1, crown);
    }
    return crown;
  });
  for (const [x, z, yaw] of L.houses) {
    const house = addGroup(THREE, scene, 'Village house', x, 0, z, yaw);
    mesh(box, stone2, 0, .2, 0, 4.4, .4, 3.4, house);
    mesh(box, wall, 0, 1.6, 0, 4, 2.4, 3, house);
    for (const s of [-1, 1]) mesh(box, wood2, s * 2, 1.6, 1.52, .14, 2.4, .1, house);
    mesh(box, wood, 0, 1.25, 1.52, .9, 1.7, .06, house);
    for (const s of [-1, 1]) { mesh(box, dark, s * 1.2, 1.9, 1.52, .7, .6, .05, house); mesh(box, wood2, s * 1.2, 1.9, 1.55, .72, .06, .05, house); }
    addRoof(THREE, kit, house, { y: 2.8, w: 4.8, d: 3.8, h: 1.2, color: 0x4a4e5a, edge: 0x3a3e48, gold: 0xc0322a });
    mesh(round, glowMat, 1.6, 2.3, 1.7, .16, .2, .16, house);
  }
  // Mountains far to the north (where the road goes), and hills round about.
  const far = addGroup(THREE, scene, 'Far mountains');
  for (let i = 0; i < 18; i++) {
    const a = i / 18 * TAU, north = Math.cos(a) < -.3, r = north ? 44 + (i % 3) * 7 : 36 + (i % 2) * 6, h = north ? 18 + (i * 37 % 9) : 8 + (i % 4);
    mesh(new THREE.ConeGeometry(north ? 10 : 7, h, 6), i % 2 ? matte(0x7a94b0) : matte(0x6a86a4), Math.sin(a) * r, h / 2 - 1, Math.cos(a) * r, 1, 1, 1, far);
    if (north) mesh(new THREE.ConeGeometry(3.4, 4, 6), matte(0xf4f6fa), Math.sin(a) * r, h - 2.4, Math.cos(a) * r, 1, 1, 1, far);
  }

  // Ducks on the river (tap: they paddle in a little circle and quack).
  const ducks = addGroup(THREE, scene, 'Ducks', L.ducks[0], -.42, L.ducks[1]);
  const duckList = [[0, 0, 1], [.55, .4, .8], [-.5, .45, .7]].map(([dx, dz, s], i) => {
    const d = addGroup(THREE, ducks, 'Duck', dx, 0, dz, i);
    d.scale.setScalar(s);
    mesh(round, i ? matte(0xb08a5a) : matte(0xffffff), 0, .12, 0, .2, .14, .28, d);
    mesh(round, i ? matte(0x8a6a4a) : matte(0x2f7a4a), 0, .32, .2, .11, .11, .11, d);
    mesh(new THREE.ConeGeometry(.04, .12, 4), matte(0xf0a030), 0, .3, .33, 1, 1, 1, d).rotation.x = Math.PI / 2;
    mesh(round, matte(0xfaf6ee), 0, .2, -.26, .1, .06, .08, d);
    return { d, dx, dz, phase: i * 2 };
  });
  let paddle = 0;
  const duckTap = createTapReaction({ duration: 2.4, apply(p) { paddle = p; }, rest() { paddle = 0; } });

  let time = 0;
  const village = {
    buns, stall,
    lanterns: { object: lanternString, hit: createHitBox(THREE, addGroup(THREE, scene, 'Lantern spot', (ax + cx) / 2, 0, (az + cz) / 2), { y: 2.6, radius: 1.6, name: 'Lantern hit area' }), tap: lanternTap },
    ducks: { object: ducks, hit: createHitBox(THREE, ducks, { y: .3, radius: 1, name: 'Ducks hit area' }), tap: duckTap },
    update(dt) {
      if (!(dt > 0)) return;
      time += dt;
      lanternTap.update(dt); duckTap.update(dt);
      swingClock += dt * 3;
      stringLanterns.forEach((lan, i) => { lan.rotation.z = (.04 + .3 * swing) * Math.sin(swingClock + i); });
      swingers.forEach((lan, i) => { lan.rotation.z = .05 * Math.sin(time * 1.4 + i); });
      glowMat.emissive.setRGB(.54 + .3 * swing, .1 + .1 * swing, .04);
      for (const { s, phase } of steam) {
        const k = (time * .3 + phase) % 1;
        s.position.set(-.6 + .1 * Math.sin(k * 6 + phase * 5), 1.7 + k * 1.2, -.1);
        s.scale.setScalar(.1 + k * .28);
      }
      willows.forEach((crown, i) => { crown.rotation.z = .03 * Math.sin(time * .7 + i); });
      duckList.forEach(({ d, dx, dz, phase }) => {
        const a = paddle * TAU + phase, r = .35 * Math.sin(Math.PI * paddle);
        d.position.set(dx + Math.sin(a) * r, .02 * Math.sin(time * 2 + phase), dz + Math.cos(a) * r + .15 * Math.sin(time * .3 + phase));
        d.rotation.y = phase + paddle * TAU;
      });
    },
    reset() {
      time = 0; swing = 0; swingClock = 0; paddle = 0;
      lanternTap.reset(); duckTap.reset();
      for (const b of buns) b.visible = true;
      village.update(1e-6);
    },
  };
  village.reset();
  return village;
}
