import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth } from '../../core/story-timeline.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { addButterflies } from './decor.js';
import { createPatternGround, hash2, waves } from './ground.js';

// The Five Elements Mountain and its valley (scene 6, reused in scene 7): five rock
// peaks shaped like the fingers of a giant hand rise from a rocky palm to the north,
// with little pines on their ledges and a golden seal on the middle peak; a river winds
// across the valley under a wooden bridge, a path climbs to the foot of the mountain,
// trees and pines ring the meadow, and far hills close the view. Everything follows the
// seasons (`setSeason(s)`, s from 0 to 4: spring, summer, autumn, winter, spring again):
// the ground's colours (four palettes blended per triangle, on one surface), leaves,
// snow caps, falling petals, leaves or snow, butterflies in summer, ice on the river,
// the light and the fog.
const TAU = Math.PI * 2;
export const SEASONS = Object.freeze(['spring', 'summer', 'autumn', 'winter']);
export const FIVE_LAYOUT = Object.freeze({
  palm: { x: 0, z: -11.5, rx: 8, ry: 3.2, rz: 6.2 },
  fingers: [[-5.4, -12.4, 8.2, .18], [-2.7, -13.4, 10.4, .08], [0, -13.8, 11.4, 0], [2.7, -13.4, 10.2, -.08], [6.2, -9.8, 6.6, -.42]],
  wukong: [.5, -4.6], slab: [.5, -5.25],
  bridge: { x: -2, half: 1.1 },
  trees: [[-10.4, -1.6, 1], [-13.4, 5.2, 1.1], [10.8, -2.4, 1.05], [13.2, 5.6, 1], [-8.4, 11.6, .95], [8.8, 12.2, 1.1], [-14.6, -7.4, 1.15], [14.8, -7.6, 1]],
  pines: [[-6.8, -6.8, 1.05], [8.4, -6, .95], [-12.2, 10.4, 1], [12.6, 11, 1.05], [-15.4, .4, 1.1], [15.6, 1.2, 1]],
  pine: [-6.8, -6.8],
  rocks: [[3.6, -4.4, .7], [-2.8, -4.8, .9], [-4.6, -2.4, .5], [5.4, -2.6, .6], [11.6, 2.2, .8], [-11.2, 2.4, .7], [2.2, 9.6, .5], [-6.2, 8.4, .6]],
  perch: [2.6, -4.2],
});
const L = FIVE_LAYOUT;

/** The river's centre line (z for a given x), winding west to east across the south of the valley. */
export const riverZ = x => 5 + 1.3 * Math.sin(x * .22 + .6);
const RIVER_HALF = 1.5;

/** The valley floor: flat, the river sunk into it, hills rising beyond r 16.5. */
export function fiveTerrain(x, z) {
  let h = 0;
  const d = Math.abs(z - riverZ(x));
  if (d < RIVER_HALF) h = -.7 * smooth((RIVER_HALF - d) / .6);
  const r = Math.hypot(x, z);
  if (r > 16.8) h = Math.max(h, (r - 16.8) * 1.1 + .4 * Math.sin(x * .3) * Math.min(1, (r - 16.8) / 3));
  return h;
}

/** The height the camera must clear at (x, z): the palm and its five peaks, the trees, the bridge, the hills. */
export function fiveGround(x, z) {
  let h = Math.max(fiveTerrain(x, z), 0);
  const P = L.palm;
  const e = ((x - P.x) / (P.rx + 1)) ** 2 + ((z - P.z) / (P.rz + 1)) ** 2;
  if (e < 1) h = Math.max(h, (P.ry + .6) * Math.sqrt(1 - e));
  for (const [fx, fz, fh] of L.fingers) if (Math.hypot(x - fx, z - fz) < 3.4) h = Math.max(h, fh + 1.6);
  if (Math.hypot(x - L.slab[0], z - L.slab[1]) < 1.6) h = Math.max(h, 1.1);
  for (const [tx, tz, s] of L.trees) if (Math.hypot(x - tx, z - tz) < 2 * s) h = Math.max(h, 4.2 * s);
  for (const [px, pz, s] of L.pines) if (Math.hypot(x - px, z - pz) < 1.8 * s) h = Math.max(h, 4.4 * s);
  if (Math.abs(x - L.bridge.x) < L.bridge.half + .4 && Math.abs(z - riverZ(L.bridge.x)) < 2.4) h = Math.max(h, 1.2);
  const r = Math.hypot(x, z);
  if (r > 16.5) h = Math.max(h, (r - 16.5) * 3);
  return h;
}

const onPath = (x, z) => z > -4.2 && Math.abs(x - (L.bridge.x + (z - riverZ(L.bridge.x)) * .12 + .5 * Math.sin(z * .3))) < .9;

/** One season's palette for the ground: meadow, path, river bank, hills. */
function seasonTint(season) {
  const meadow = [
    [0x8cc464, 0x9ccc6c, 0x7fb85a, 0xa6d474], // spring: fresh greens
    [0x5fa04a, 0x6aac52, 0x55964a, 0x73b45a], // summer: deep greens
    [0xc8a04a, 0xd4b058, 0xb8903e, 0xa8803a], // autumn: golden grass
    [0xf4f6fa, 0xe8eef6, 0xffffff, 0xdfe6f0], // winter: snow
  ][season];
  const dots = [[0xf6a8c0, 0xffffff], [0xf6d24a, 0x4f8a3a], [0xd8482a, 0xe8782a], [0xc8d4e4, 0xffffff]][season];
  const path = [0xc8a878, 0xc0a070, 0xb8946a, 0xe6e2dc][season], bank = [0x7a9a5a, 0x5f8a4a, 0x9a8a5a, 0xdfe4ec][season];
  const hill = [[0x7fb05a, 0x6a9e4e], [0x4f8a42, 0x5a964a], [0xb87a3a, 0xc8903e], [0xeef2f8, 0xd8e0ea]][season];
  return (x, z, h) => {
    const y = fiveTerrain(x, z);
    if (y < -.05) return season === 3 ? (h < .5 ? 0xcfe0ea : 0xdce8f0) : (h < .5 ? 0x8a8a7a : 0x7a7c6c);
    if (y > .3) return hill[h < .5 ? 0 : 1];
    if (Math.abs(z - riverZ(x)) < RIVER_HALF + .5) return bank;
    if (onPath(x, z)) return h < .3 ? path : (season === 3 ? 0xdcd8d2 : path - 0x080808);
    if (h < .035) return dots[0];
    if (h < .05) return dots[1];
    return meadow[Math.max(0, Math.min(3, Math.floor((waves(x, z) * .7 + h * .3) * 4)))];
  };
}

/**
 * Builds the valley and the mountain. `scene` gets everything; returns the parts the
 * scenes animate or tap (mountain, golden hand, seal, river fish, pine), `setSeason(s)`,
 * `rise(k)` (the mountain growing out of the hand, 0..1), and update/reset.
 */
export function createFiveElementsMountain(THREE, scene, kit, { lights = null } = {}) {
  const { mesh, matte, round, box, facet } = kit;
  // The ground: built with spring's colours, the other seasons' colours kept to blend.
  const ground = createPatternGround(THREE, { size: 110, segments: 100, tint: seasonTint(0), jitter: .3, height: fiveTerrain, name: 'Valley ground' });
  scene.add(ground);
  const colorAttr = ground.geometry.attributes.color, position = ground.geometry.attributes.position;
  const palettes = [0, 1, 2, 3].map(season => {
    const tint = seasonTint(season), out = new Float32Array(colorAttr.array.length), c = new THREE.Color();
    for (let i = 0; i < position.count; i += 3) {
      const cx = (position.getX(i) + position.getX(i + 1) + position.getX(i + 2)) / 3;
      const cz = (position.getZ(i) + position.getZ(i + 1) + position.getZ(i + 2)) / 3;
      c.setHex(tint(cx, cz, hash2(cx * 1.7, cz * 1.3)));
      for (let k = 0; k < 3; k++) { out[(i + k) * 3] = c.r; out[(i + k) * 3 + 1] = c.g; out[(i + k) * 3 + 2] = c.b; }
    }
    return out;
  });

  const rock = matte(0x8a8276), rock2 = matte(0x7a7266), rock3 = matte(0x9a9284), moss = matte(0x6a8a4a), bark = matte(0x6a4a34);
  const snow = matte(0xf8fafc), gold = new THREE.MeshLambertMaterial({ color: 0xffd65a, emissive: 0x6a4a00, flatShading: true }), paper = matte(0xf2d26a), ink = matte(0xc0322a);
  const pineGreen = matte(0x3f6e48), pineGreen2 = matte(0x527f50);
  const leaf = matte(0xf3a9bd), leaf2 = matte(0xf8c6d2);
  const LEAVES = [[0xf3a9bd, 0xf8c6d2], [0x5fa04a, 0x73b45a], [0xe0782a, 0xd8482a], [0xf4f6fa, 0xe6ecf4]].map(pair => pair.map(c => new THREE.Color(c)));
  const snowCaps = [];
  const addSnow = (parent, x, y, z, sx, sy, sz) => { const cap = mesh(round, snow, x, y, z, sx, sy, sz, parent); cap.name = 'Snow cap'; snowCaps.push({ cap, sx, sy, sz }); return cap; };

  // The mountain: a rocky palm and five finger peaks, with ledges, little pines and snow caps.
  const mountain = addGroup(THREE, scene, 'Five Elements Mountain');
  const rising = addGroup(THREE, mountain, 'Mountain rise');
  const P = L.palm;
  mesh(facet, rock2, P.x, 0, P.z, P.rx, P.ry, P.rz, rising);
  mesh(facet, rock, P.x - 2, .4, P.z + 1.4, P.rx * .6, P.ry * .8, P.rz * .55, rising);
  mesh(facet, rock3, P.x + 2.6, .3, P.z + 1, P.rx * .5, P.ry * .7, P.rz * .5, rising);
  addSnow(rising, P.x, P.ry * .82, P.z - .6, P.rx * .7, P.ry * .3, P.rz * .62);
  L.fingers.forEach(([fx, fz, fh, lean], i) => {
    const finger = addGroup(THREE, rising, 'Mountain finger', fx, 0, fz);
    finger.rotation.z = lean;
    const m = i % 2 ? rock : rock3;
    mesh(new THREE.CylinderGeometry(1.25, 2.1, fh, 7), m, 0, fh / 2, 0, 1, 1, 1, finger);
    mesh(round, m, 0, fh, 0, 1.3, 1.1, 1.3, finger);
    for (let k = 0; k < 3; k++) {
      const y = fh * (.28 + k * .22), a = k * 2.1 + i;
      mesh(facet, rock2, Math.sin(a) * 1.4, y, Math.cos(a) * 1.4, .9, .35, .7, finger);
      // A little pine on the ledge.
      mesh(new THREE.ConeGeometry(.35, .9, 6), pineGreen, Math.sin(a) * 1.7, y + .6, Math.cos(a) * 1.7, 1, 1, 1, finger);
      addSnow(finger, Math.sin(a) * 1.7, y + .95, Math.cos(a) * 1.7, .22, .1, .22);
    }
    // A knuckle line of moss and a snow cap on top.
    mesh(new THREE.TorusGeometry(1.5, .14, 4, 10).rotateX(Math.PI / 2), moss, 0, fh * .55, 0, 1, 1, 1, finger);
    addSnow(finger, 0, fh + .55, 0, 1.15, .6, 1.15);
  });
  // The golden seal on the middle peak: a paper talisman with red marks, glowing.
  const [mx, mz, mh] = L.fingers[2];
  const seal = addGroup(THREE, rising, 'Golden seal', mx, mh + .3, mz + 1.2);
  mesh(box, paper, 0, 0, 0, .7, 1.1, .05, seal);
  for (let k = 0; k < 3; k++) mesh(box, ink, 0, .3 - k * .3, .03, .4, .08, .02, seal);
  mesh(new THREE.TorusGeometry(.42, .04, 4, 14), gold, 0, 0, .04, 1, 1.4, 1, seal);
  const sealGlow = mesh(round, gold, 0, 0, -.1, .5, .7, .1, seal);
  sealGlow.name = 'Seal glow';
  // The rock slab that pins Wukong at the foot of the mountain, with boulders.
  const slab = addGroup(THREE, rising, 'Pinning rock', L.slab[0], 0, L.slab[1]);
  mesh(facet, rock, 0, .35, -.2, 1.5, .75, 1, slab);
  mesh(facet, rock3, -.9, .2, .2, .6, .45, .6, slab);
  mesh(facet, rock2, 1, .22, .25, .55, .4, .6, slab);
  mesh(round, moss, -.4, .78, -.3, .5, .1, .4, slab);
  addSnow(slab, 0, .95, -.25, 1.1, .2, .7);

  // Boulders round the valley.
  for (const [x, z, s] of L.rocks) {
    const b = addGroup(THREE, scene, 'Boulder', x, 0, z, x);
    mesh(facet, x % 2 ? rock : rock3, 0, .3 * s, 0, s, .7 * s, s * .9, b);
    mesh(round, moss, .2 * s, .6 * s, 0, .4 * s, .1 * s, .3 * s, b);
    addSnow(b, 0, .7 * s, 0, .75 * s, .15 * s, .65 * s);
  }

  // Trees of the meadow: their crowns change colour with the seasons (shared materials).
  const crowns = [];
  for (const [x, z, s] of L.trees) {
    const tree = addGroup(THREE, scene, 'Valley tree', x, 0, z, x * 1.3);
    tree.scale.setScalar(s);
    mesh(new THREE.CylinderGeometry(.16, .26, 1.8, 6), bark, 0, .9, 0, 1, 1, 1, tree).rotation.z = .1;
    mesh(new THREE.CylinderGeometry(.08, .12, 1, 6), bark, .35, 1.9, 0, 1, 1, 1, tree).rotation.z = -.6;
    mesh(new THREE.CylinderGeometry(.07, .1, .9, 6), bark, -.3, 2, .1, 1, 1, 1, tree).rotation.z = .6;
    const crown = addGroup(THREE, tree, 'Tree crown', 0, 2.7, 0);
    for (const [px, py, pz, k, m] of [[0, 0, 0, 1, leaf], [.75, -.15, .2, .75, leaf2], [-.7, -.1, -.1, .8, leaf], [.1, .45, -.35, .7, leaf2], [-.2, .25, .55, .65, leaf]])
      mesh(round, m, px, py, pz, k, k * .8, k, crown);
    addSnow(crown, 0, .7, 0, .9, .25, .9);
    crowns.push({ crown, phase: x + z });
  }
  // Pines (green all year, with snow on their pads in winter).
  const pines = L.pines.map(([x, z, s], i) => {
    const pine = addGroup(THREE, scene, i === 0 ? 'Old pine' : 'Valley pine', x, 0, z, i * 1.7);
    pine.scale.setScalar(s);
    const sway = addGroup(THREE, pine, 'Pine sway');
    mesh(new THREE.CylinderGeometry(.14, .26, 2.2, 6), bark, 0, 1.1, 0, 1, 1, 1, sway);
    for (const [py, w] of [[1.6, 1.3], [2.4, 1.05], [3.1, .8], [3.7, .5]]) {
      mesh(new THREE.ConeGeometry(w, .9, 7), py > 3 ? pineGreen2 : pineGreen, 0, py, 0, 1, 1, 1, sway);
      addSnow(sway, 0, py + .3, 0, w * .62, .14, w * .62);
    }
    return { pine, sway };
  });

  // The river: water in the channel (one strip following the bank), turning to ice in winter.
  const waterMat = new THREE.MeshLambertMaterial({ color: 0x6ab8d8, emissive: 0x0a2a3a, flatShading: true });
  const strip = [];
  for (let i = 0; i <= 40; i++) {
    const x = -28 + i * 1.4, z = riverZ(x);
    strip.push(x, -.36, z - RIVER_HALF + .2, x, -.36, z + RIVER_HALF - .2);
  }
  const waterGeo = new THREE.BufferGeometry();
  waterGeo.setAttribute('position', new THREE.Float32BufferAttribute(strip, 3));
  const index = [];
  for (let i = 0; i < 40; i++) { const a = i * 2; index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  waterGeo.setIndex(index);
  waterGeo.computeVertexNormals();
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.name = 'River water';
  scene.add(water);
  // The wooden bridge on the path.
  const bz = riverZ(L.bridge.x);
  const bridge = addGroup(THREE, scene, 'Wooden bridge', L.bridge.x, 0, bz);
  for (let k = 0; k < 9; k++) mesh(box, k % 2 ? matte(0x9a6a3a) : matte(0x8a5a30), 0, .2 + Math.sin(k / 8 * Math.PI) * .25, -2 + k * .5, L.bridge.half * 2, .1, .46, bridge);
  for (const s of [-1, 1]) for (let k = 0; k < 5; k++) mesh(new THREE.CylinderGeometry(.05, .05, .7, 5), bark, s * L.bridge.half, .45 + Math.sin(k / 4 * Math.PI) * .25, -2 + k, 1, 1, 1, bridge);
  for (const s of [-1, 1]) mesh(box, bark, s * L.bridge.half, .78 + .1, 0, .06, .06, 4.2, bridge);
  addSnow(bridge, 0, .55, 0, L.bridge.half * .9, .06, 1.6);
  // A fish that jumps when the river is tapped.
  const fish = addGroup(THREE, scene, 'River fish', 3.4, -.4, riverZ(3.4));
  const fishBody = addGroup(THREE, fish, 'Fish body');
  mesh(round, matte(0xf08a3a), 0, 0, 0, .14, .16, .34, fishBody);
  mesh(new THREE.ConeGeometry(.14, .22, 4), matte(0xf6c04a), 0, 0, -.38, 1, .3, 1, fishBody).rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) mesh(round, matte(0x1e1e24), s * .09, .05, .22, .03, .03, .02, fishBody);
  fish.visible = false;
  const riverSpot = addGroup(THREE, scene, 'River spot', 3.4, 0, riverZ(3.4));
  let jump = 0;
  const fishTap = createTapReaction({ duration: 2, apply(p) { jump = p; }, rest() { jump = 0; } });

  // Far hills and peaks beyond the valley.
  const far = addGroup(THREE, scene, 'Far hills');
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * TAU + .2, r = 34 + (i % 3) * 6, h = 7 + (i * 37 % 7);
    mesh(new THREE.ConeGeometry(6 + (i % 4), h, 6), i % 2 ? matte(0x7a9a8a) : matte(0x6a8a7e), Math.sin(a) * r, h / 2 - 1, Math.cos(a) * r, 1, 1, 1, far);
    addSnow(far, Math.sin(a) * r, h - 1.6, Math.cos(a) * r, 2.2, 1, 2.2);
  }

  // The golden hand of light that comes down from the clouds (only in the opening).
  const handMat = new THREE.MeshBasicMaterial({ color: 0xffd65a, transparent: true, opacity: 0, depthWrite: false, fog: false });
  const hand = addGroup(THREE, scene, 'Golden hand', P.x, 30, P.z - 1);
  mesh(round, handMat, 0, 3, 0, 5.2, 4, 1.6, hand);
  L.fingers.forEach(([fx, , fh, lean], i) => {
    const finger = mesh(new THREE.CylinderGeometry(.9, 1.2, fh * .75, 8), handMat, fx * .95, 6 + fh * .3 - (i === 4 ? 2.4 : 0), 0, 1, 1, 1, hand);
    finger.rotation.z = lean * 1.6;
    mesh(round, handMat, fx * .95 - Math.sin(lean * 1.6) * fh * .37, 6 + fh * .67 - (i === 4 ? 2.4 : 0), 0, .95, .95, .95, hand);
  });
  const cloudMat = new THREE.MeshLambertMaterial({ color: 0xfff4d8, emissive: 0x6a5a30, flatShading: true });
  const heavenCloud = addGroup(THREE, scene, 'Golden clouds', P.x, 24, P.z);
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; mesh(round, cloudMat, Math.sin(a) * 6, (i % 3) * .5, Math.cos(a) * 3, 3, 1.4, 2.2, heavenCloud); }
  hand.visible = false; heavenCloud.visible = false;

  // Falling petals, leaves or snow (one InstancedMesh), butterflies in summer.
  const flakeCount = 70;
  const flakes = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.07, 0), new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }), flakeCount);
  flakes.name = 'Season flakes';
  scene.add(flakes);
  const seeds = Array.from({ length: flakeCount }, (_, i) => [(hash2(i, 1) - .5) * 30, hash2(i, 2), (hash2(i, 3) - .5) * 26, hash2(i, 4) * TAU]);
  const butterflyGroup = addGroup(THREE, scene, 'Summer butterflies');
  const butterflies = addButterflies(THREE, butterflyGroup, kit, [[-4, 2], [4.4, 1.4], [-8, -3], [7.6, 7.6], [-6, 7]]);
  const FLAKE = [0xf6a8c0, 0xffffff, 0xe0782a, 0xffffff].map(c => new THREE.Color(c));
  const FLAKE_AMOUNT = [.7, 0, .9, 1];
  const FOG = [0xf0e8ea, 0xe0f0e8, 0xf0dcc0, 0xe8eef6].map(c => new THREE.Color(c));
  const WATER = [0x6ab8d8, 0x4aa0c8, 0x6a9ab0, 0xcfe4f0].map(c => new THREE.Color(c));

  const matrix = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(), e3 = new THREE.Euler();
  let time = 0, season = -1, flakeAmount = 0, winter = 0, riseK = 1, handK = 0;
  const flakeColor = new THREE.Color();

  function setSeason(s) {
    const value = ((s % 4) + 4) % 4;
    if (Math.abs(value - season) < .002) return;
    season = value;
    const a = Math.floor(value) % 4, b = (a + 1) % 4, f = smooth(value - Math.floor(value));
    const A = palettes[a], B = palettes[b], out = colorAttr.array;
    for (let i = 0; i < out.length; i++) out[i] = A[i] + (B[i] - A[i]) * f;
    colorAttr.needsUpdate = true;
    leaf.color.copy(LEAVES[a][0]).lerp(LEAVES[b][0], f);
    leaf2.color.copy(LEAVES[a][1]).lerp(LEAVES[b][1], f);
    winter = a === 3 ? 1 - f : b === 3 ? f : 0;
    for (const { cap, sx, sy, sz } of snowCaps) { cap.visible = winter > .02; cap.scale.set(sx, sy * winter, sz); }
    flakeAmount = FLAKE_AMOUNT[a] + (FLAKE_AMOUNT[b] - FLAKE_AMOUNT[a]) * f;
    flakeColor.copy(FLAKE[a]).lerp(FLAKE[b], f);
    flakes.material.color.copy(flakeColor);
    butterflyGroup.visible = (a === 1 ? 1 - f : b === 1 ? f : 0) > .3;
    waterMat.color.copy(WATER[a]).lerp(WATER[b], f);
    if (scene.fog) scene.fog.color.copy(FOG[a]).lerp(FOG[b], f);
    if (lights?.hemisphere) lights.hemisphere.intensity = 2.2 + .3 * winter;
  }

  const set = {
    mountain, rising, seal, sealGlow, hand, ground, pines,
    get season() { return season; },
    get winter() { return winter; },
    mountainHit: createHitBox(THREE, mountain, { y: 4, radius: 5.5, name: 'Mountain hit area' }),
    river: { object: riverSpot, fish, hit: createHitBox(THREE, riverSpot, { y: .2, radius: 1.4, name: 'River hit area' }), tap: fishTap },
    setSeason,
    /** The mountain grows out of the ground (0: none, 1: standing). */
    rise(k) { riseK = k; rising.scale.set(1, Math.max(.001, k), 1); rising.visible = k > .002; },
    /** The golden hand: `down` 0 (high in the clouds) to 1 (on the ground), `glow` its opacity. */
    handAt(down, glow, clouds) {
      handK = glow;
      hand.visible = glow > .01; heavenCloud.visible = clouds > .01;
      hand.position.y = 30 * (1 - down);
      handMat.opacity = .85 * glow;
      heavenCloud.scale.setScalar(Math.max(.001, clouds));
    },
    update(dt) {
      if (!(dt > 0)) return;
      time += dt;
      fishTap.update(dt);
      // The fish leaps out of the river in an arc.
      fish.visible = jump > 0;
      if (jump > 0) {
        const k = Math.min(1, jump / .8);
        fish.position.set(3.4 - .8 + 1.6 * k, -.4 + 2.2 * 4 * k * (1 - k), riverZ(3.4));
        fishBody.rotation.set(0, Math.PI / 2, 0);
        fishBody.rotation.x = -1.2 + 2.4 * k;
      }
      for (const { crown, phase } of crowns) crown.rotation.z = .03 * Math.sin(time * .8 + phase);
      sealGlow.scale.setScalar(1 + .1 * Math.sin(time * 2.4));
      // Flakes drift down (petals and leaves flutter, snow falls straight).
      for (let i = 0; i < flakeCount; i++) {
        const [x0, y0, z0, ph] = seeds[i];
        const shown = i / flakeCount < flakeAmount;
        const y = 8 - ((y0 * 8 + time * (winter > .5 ? .9 : .6)) % 8);
        v.set(x0 + Math.sin(time * .7 + ph) * .8, shown ? y : -20, z0 + Math.cos(time * .5 + ph) * .5);
        q.setFromEuler(e3.set(time + ph, ph, time * .6));
        sc.set(1.4, winter > .5 ? 1.2 : .35, 1.1);
        matrix.compose(v, q, sc);
        flakes.setMatrixAt(i, matrix);
      }
      flakes.instanceMatrix.needsUpdate = true;
      if (butterflyGroup.visible) butterflies(time);
    },
    reset() {
      time = 0; fishTap.reset(); jump = 0; fish.visible = false;
      season = -1; setSeason(0);
      set.rise(1); set.handAt(0, 0, 0);
      for (const { sway } of pines) sway.rotation.set(0, 0, 0);
      set.update(1e-6);
    },
  };
  set.reset();
  return set;
}

/** The old pine's tap: it shakes, and a puff of needles (or snow) falls. Returns a tap reaction driving `sway`. */
export function createPineShake(pine) {
  let shake = 0, clock = 0;
  const tap = createTapReaction({ duration: 2.2, apply(p) { shake = pulse(p); }, rest() { shake = 0; } });
  return {
    tap,
    update(dt) {
      if (!(dt > 0)) return;
      clock += dt * 6;
      tap.update(dt);
      pine.sway.rotation.z = .06 * shake * Math.sin(clock);
      pine.sway.rotation.x = .04 * shake * Math.sin(clock * .8);
    },
    reset() { tap.reset(); shake = 0; clock = 0; pine.sway.rotation.set(0, 0, 0); },
  };
}
