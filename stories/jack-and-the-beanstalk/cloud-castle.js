import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { seededRandom } from '../../core/random.js';
import { createHitBox } from '../../core/story-scene.js';
import { createGroundMesh, hash2, pickTone, waves } from '../../core/terrain.js';
import { reactiveProp } from './farm-activities.js';
import { leafBall, leafy } from './farm-land.js';

// The giant's castle on its floating island, the stone bridge and the sea of clouds (scenes
// 4 and 7, and the coloring page). What never moves is painted into a few meshes.
export const BRIDGE_HEIGHT = 3.2;
export const CLOUD_GATE_Z = -5.77;
export const SKY_VINE = { x: -2.35, z: 2.58 };
const STONES = [0xb7b1b6, 0xc7bec0, 0xd6cdd0, 0xa9a4ae, 0xcfc4bf], ROOFS = [0x6e7fa9, 0x5f74a0, 0x7f8fb6, 0x586f93], GOLD = 0xe7b45a, MORTAR = 0x8f8998;

export function createSkyBird(THREE, parent, { round }, name) {
  const bird = addGroup(THREE, parent, name), body = createPainter(THREE), cone = new THREE.ConeGeometry(1, 1, 5);
  body.add(round, (x, y) => (y < -.3 ? 0xe4dccb : 0xfbf6ea), { scale: [.145, .12, .29] }).add(round, 0xfbf6ea, { at: [0, .075, .23], scale: [.105, .1, .11] })
    .add(cone, 0xe59a45, { at: [0, .055, .36], turn: [Math.PI / 2, 0, 0], scale: [.035, .11, .035] });
  for (const side of [-1, 1]) body.add(round, 0x3d3a46, { at: [side * .075, .1, .285], scale: [.018, .022, .018] });
  for (const k of [-1, 0, 1]) body.add(round, k ? 0xa6adba : 0xd8dbe2, { at: [k * .05, 0, -.33], turn: [0, k * .22, 0], scale: [.045, .018, .15] });
  body.mesh('Bird body', bird);
  const wings = [-1, 1].map(side => {
    const wing = addGroup(THREE, bird, 'Flying bird wing', .116 * side, .019, 0), feathers = createPainter(THREE);
    feathers.add(round, 0xfbf6ea, { at: [.16 * side, 0, .01], scale: [.2, .03, .1] });
    for (let k = 0; k < 5; k++) feathers.add(round, k > 2 ? 0x9aa2b2 : 0xe7e4e0, { at: [(.12 + k * .075) * side, -.006, -.08 + k * .012], turn: [0, side * (-.1 - k * .16), 0], scale: [.045, .016, .13 - k * .008] });
    feathers.mesh('Wing feathers', wing);
    return wing;
  });
  return { bird, wings };
}

/** Clouds as far as the eye can see: a rolling white sea with heaps of puffs on it. */
function createCloudSea(THREE, set) {
  const random = seededRandom(184), calm = (x, z) => Math.min(1, Math.max(0, (Math.hypot(x, z + 2) - 8) / 14));
  set.add(createGroundMesh(THREE, {
    size: [230, 230], segments: [64, 64], name: 'Cloud sea ground',
    height: (x, z) => -1.55 + calm(x, z) * (3.1 * (waves(x, z, 1.5) - .5) + .9 * Math.sin(x * .43 + z * .19) * Math.sin(z * .37)),
    tint: (x, z, color) => color.set(0xdde7f2).lerp(new THREE.Color(0xffffff), Math.min(1, .25 + waves(x + 7, z, 1.5) * .85)).lerp(new THREE.Color(0xf7e3dc), .35 * waves(z, x, .9)),
  }));
  const spots = [];
  for (let i = 0; i < 64; i++) spots.push([(random() - .5) * 46, (random() - .5) * 50, 1.6 + random() * 2.6, 0]);
  for (let i = 0; i < 90; i++) { const a = random() * Math.PI * 2, r = 30 + random() * 62; spots.push([Math.sin(a) * r, Math.cos(a) * r, 3.4 + random() * 4.6, 1]); }
  for (const [x, y, z] of [[-13, 7, -23], [15, 8.6, -25], [21, 6.4, 1], [-21, 5.6, 6], [7, 10.5, -33]]) for (let k = -2; k <= 2; k++) spots.push([x + k * 1.7, z + (k % 2) * .7, 2.1 - .35 * Math.abs(k), 2, y + .4 * (1 - Math.abs(k) * .5)]);
  const puffs = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshLambertMaterial({ color: 0xffffff }), spots.length);
  puffs.name = 'Cloud puffs over the sea';
  const matrix = new THREE.Matrix4(), turn = new THREE.Quaternion(), tone = new THREE.Color();
  spots.forEach(([x, z, size, kind, y], i) => {
    const lift = kind === 2 ? y : -1.35 + random() * .75 + kind * (random() * 1.6 - .1);
    matrix.compose(new THREE.Vector3(x, lift, z), turn, new THREE.Vector3(size * 1.25, size * (kind === 2 ? .42 : .36 + .1 * kind), size));
    puffs.setMatrixAt(i, matrix);
    puffs.setColorAt(i, tone.set(pickTone([0xffffff, 0xf7f4ee, 0xe9eef5, 0xfbeee8], hash2(i, 3))));
  });
  puffs.frustumCulled = false;
  set.add(puffs);
}

/** Small green islands afloat far away, some with a tower or a few trees. */
function createFarIslands(THREE, set) {
  const paint = createPainter(THREE), rock = leafBall(THREE, 1, .25), ball = leafBall(THREE, 1), greens = leafy([0x6f9f58, 0x8fb866, 0xb2cf7c]), cone = new THREE.ConeGeometry(1, 1, 8);
  for (const [n, [x, y, z, s]] of [[-34, 5, -38, 4.6], [30, 8, -48, 5.4], [46, 4, -12, 3.8], [-50, 7, -6, 4.4], [-28, 4, 34, 3.6], [36, 6, 32, 4], [4, 12, -66, 6]].entries()) {
    for (let k = 0; k < 4; k++) paint.add(rock, pickTone([0xa59aa2, 0xb9adb0, 0x92899a], hash2(n, k)), { at: [x + Math.sin(k * 2) * s * .18, y - s * (.28 + k * .26), z + Math.cos(k * 2) * s * .15], turn: [k, n, 0], scale: [s * (.95 - k * .22), s * .34, s * (.8 - k * .18)] });
    paint.add(ball, greens, { at: [x, y, z], scale: [s * 1.02, s * .17, s * .86] });
    for (let k = 0; k < 6; k++) { const a = k * 1.1 + n, r = s * (.35 + .3 * hash2(k, n)), h = s * (.2 + .1 * hash2(n, k)); paint.add(ball, greens, { at: [x + Math.sin(a) * r, y + h * 1.3, z + Math.cos(a) * r * .8], scale: [h, h * 1.3, h] }); }
    if (n % 2 === 0) paint.add(new THREE.CylinderGeometry(.16, .2, 1, 8), STONES[n % 5], { at: [x, y + s * .5, z], scale: [s, s * .9, s] }).add(cone, ROOFS[n % 4], { at: [x, y + s * 1.16, z], scale: [s * .26, s * .46, s * .26] });
  }
  paint.mesh('Floating islands far away', set, { flatShading: true });
}

/** The rock the castle stands on, its lawn, trees, flowers and the paved court before the gate. */
function createIsland(THREE, set, { round, facet, box }) {
  const base = addGroup(THREE, set, 'Floating castle island', 0, 0, -8.04), paint = createPainter(THREE), rock = leafBall(THREE, 2, .22);
  const stone = (x, y, z) => pickTone([0x9d95a2, 0xb0a7ae, 0xc3b8b8, 0x8d8796], hash2(Math.round(x * 4), Math.round(y * 6 + z * 4)));
  for (const [x, y, z, sx, sy, sz] of [[0, 1.9, 0, 6.7, 1.15, 3.6], [-2.4, .7, .2, 4, 1.5, 2.8], [2.6, .6, -.3, 3.8, 1.5, 2.7], [0, -.3, 0, 3.4, 1.9, 2.3], [-.6, -1.5, .1, 1.7, 1.5, 1.3]]) paint.add(rock, stone, { at: [x, y, z], scale: [sx, sy, sz] });
  const lawn = new THREE.CylinderGeometry(1, .98, 1, 40, 1), greens = leafy([0x7fa95a, 0x95bd66, 0xb0d07a]);
  paint.add(lawn, (x, y, z) => pickTone([0x8fb763, 0x9fc46f, 0x86ad5c], hash2(Math.round(x * 9), Math.round(z * 9))), { at: [0, 2.96, 0], scale: [6.5, .3, 3.5] });
  for (let i = 0; i < 46; i++) { const a = i * .1366 * 1.0 * Math.PI / 3.14, r = 1; paint.add(facet, pickTone([0x7fa95a, 0xa8ca74, 0xb0a7ae], hash2(i, 7)), { at: [Math.sin(a) * 6.45 * r, 2.92 + .1 * hash2(i, 1), Math.cos(a) * 3.46 * r], turn: [i, i, 0], scale: [.34, .22, .28] }); }
  // Cut stones from the bridge to the gate.
  paint.add(box, MORTAR, { at: [0, 3.02, 3.0], scale: [4.4, .3, 1.7] });
  for (let i = -5; i <= 5; i++) for (let k = 0; k < 4; k++) paint.add(box, pickTone(STONES, hash2(i, k + 9)), { at: [i * .39 + (k % 2) * .1, 3.135, 2.35 + k * .41], scale: [.37, .12 + .01 * hash2(k, i), .385] });
  const ball = leafBall(THREE, 1);
  for (const [x, z, s] of [[-5.3, .9, 1], [5.35, .7, 1.05], [-5.7, -.8, .8], [5.5, -1, .85], [-3.1, 2.55, .5], [3.15, 2.5, .52]]) {
    paint.add(new THREE.CylinderGeometry(.07, .11, 1, 6), 0x80604c, { at: [x, 3.1 + .5 * s, z], scale: [s, s, s] });
    for (let k = 0; k < 5; k++) paint.add(ball, greens, { at: [x + Math.sin(k * 2.4) * .22 * s, 3.1 + (.95 + k * .2) * s, z + Math.cos(k * 2.4) * .22 * s], turn: [k, k, 0], scale: [(.5 - k * .06) * s, .36 * s, (.5 - k * .06) * s] });
  }
  for (let i = 0; i < 60; i++) {
    const side = i % 2 ? 1 : -1, x = side * (2.5 + 3.3 * hash2(i, 4)), z = 1.9 + 1.1 * hash2(4, i) - Math.max(0, Math.abs(x) - 3.6) * .45;
    paint.add(round, [0xffffff, 0xf3a7b4, 0xf7d06a, 0xb7a5dc][i % 4], { at: [x, 3.2, z], scale: [.055, .05, .055] }).add(round, 0x7fa95a, { at: [x, 3.13, z], scale: [.05, .07, .05] });
  }
  paint.mesh('Island of rock', base, { flatShading: true });
  return base;
}

/** The bridge: two arches over nothing, cobbles, low walls and lamps on the posts. */
function createBridge(THREE, set, { box, round }) {
  const bridge = addGroup(THREE, set, 'Stone bridge', -.18, BRIDGE_HEIGHT, -1.61), paint = createPainter(THREE);
  paint.add(box, MORTAR, { at: [0, -.27, 0], scale: [2.5, .41, 8.43] });
  for (let j = 0; j < 21; j++) for (let i = 0; i < 6; i++) { const h = hash2(j, i); paint.add(box, pickTone(STONES, h), { at: [(i - 2.5) * .385 + (j % 2 - .5) * .08, -.065 + .018 * h, (j - 10) * .4], turn: [0, (h - .5) * .1, 0], scale: [.36, .13, .375] }); }
  for (let j = 0; j < 14; j++) {
    const z = (j - 6.5) * .59;
    if (z < -2.9) continue; // open court before the gate
    for (const side of [-1, 1]) for (const row of [0, 1]) paint.add(box, pickTone(STONES, hash2(j + row * 9, side)), { at: [side * 1.19, .07 + row * .22, z + row * .2], scale: [.25 - row * .03, .2, .56] });
  }
  for (const [z, low] of [[-2.75, 0], [3.95, .32]]) for (const side of [-1, 1]) { // (low: clear of the coloring camera)
    paint.add(box, STONES[1], { at: [side * 1.19, .36 - low, z], scale: [.34, .72, .34] }).add(box, STONES[2], { at: [side * 1.19, .76 - low, z], scale: [.42, .1, .42] })
      .add(round, 0xffe29a, { at: [side * 1.19, .93 - low, z], scale: [.1, .13, .1] }).add(new THREE.ConeGeometry(.15, .13, 6), ROOFS[1], { at: [side * 1.19, 1.11 - low, z] });
    for (let k = 0; k < 4; k++) paint.add(box, 0x59566a, { at: [side * 1.19 + Math.sin(k * 1.57 + .78) * .12, .93 - low, z + Math.cos(k * 1.57 + .78) * .12], scale: [.018, .26, .018] });
  }
  const span = new THREE.Shape().moveTo(-4.2, -.35).lineTo(4.2, -.35).lineTo(4.2, -2.6).lineTo(3.7, -2.6).absarc(2.05, -2.45, 1.6, 0, Math.PI, false).lineTo(-.4, -2.6).absarc(-2.05, -2.45, 1.6, 0, Math.PI, false).lineTo(-4.2, -2.6).closePath();
  paint.add(new THREE.ExtrudeGeometry(span, { depth: 1.9, bevelEnabled: false, curveSegments: 10 }).translate(0, 0, -.95).rotateY(Math.PI / 2), 0xaaa3ad);
  for (const side of [-1, 1]) for (const middle of [-2.05, 2.05]) for (let k = 0; k <= 10; k++) { const a = k / 10 * Math.PI; paint.add(box, pickTone(STONES, hash2(k, middle)), { at: [side * .98, -2.45 + Math.sin(a) * 1.72, middle + Math.cos(a) * 1.72], turn: [Math.PI / 2 - a, 0, 0], scale: [.12, .3, .44] }); }
  const ivy = leafBall(THREE, 0), greens = leafy([0x6f9a58, 0x8db565]);
  for (let i = 0; i < 26; i++) { const side = i % 2 ? 1 : -1, h = hash2(i, 2); paint.add(ivy, greens, { at: [side * 1.34, .3 - h * 1.1, -1.4 + (i % 9) * .55 + h * .2], scale: [.07, .16, .15] }); }
  paint.mesh('Bridge stones', bridge, { flatShading: true });
}

/** Walls of laid stone, five towers with tiled hats, lit windows and a wall walk. */
function createWalls(THREE, castle, { box, round }) {
  const paint = createPainter(THREE), block = (at, scale, h) => paint.add(box, pickTone(STONES, h), { at, scale });
  paint.add(box, MORTAR, { at: [0, 1.66, 0], scale: [6.36, 3.32, 3.96] });
  for (let row = 0; row < 10; row++) {
    const y = .17 + row * .332, shift = row % 2 * .27;
    for (let i = -6; i <= 6; i++) for (const face of [-1, 1]) {
      const x = i * .535 - .13 + shift;
      if (Math.abs(x) > 3.15 || face > 0 && Math.abs(x) < 1.28 && y < 3.05) continue;
      block([x, y, face * 2], [.515, .31, .08 + .05 * hash2(i, row)], hash2(i + face * 20, row));
    }
    for (let i = -3; i <= 3; i++) for (const side of [-1, 1]) { const z = i * .56 - .14 + shift; if (Math.abs(z) < 1.9) block([side * 3.2, y, z], [.08 + .05 * hash2(row, i), .31, .54], hash2(i, row + side * 20)); }
  }
  paint.add(box, 0xa9a4ae, { at: [0, 3.4, 0], scale: [6.7, .16, 4.3] }).add(box, 0xd6cdd0, { at: [0, 3.24, 0], scale: [6.58, .14, 4.18] });
  for (let i = -4; i <= 4; i++) for (const side of [-1, 1]) { block([i * .66, 3.72, side * 2], [.38, .46, .32], hash2(i, side)); paint.add(box, 0xa9a4ae, { at: [i * .66 + .33, 3.14, side * 2.12], scale: [.14, .2, .16] }); }
  const slit = (x, y, z, yaw, w, h) => {
    const sin = Math.sin(yaw), cos = Math.cos(yaw), part = (color, out, sx, sy, dy = 0) => paint.add(box, color, { at: [x + sin * out, y + dy, z + cos * out], turn: [0, yaw, 0], scale: [sx, sy, .05] });
    part(0xe4dbd6, .01, w + .16, h + .14); part(0xffdc8c, .035, w, h); part(0x6c5a5c, .05, .03, h); part(0x6c5a5c, .05, w, .03, h * .12);
    paint.add(round, 0xffdc8c, { at: [x + sin * .025, y + h / 2, z + cos * .025], turn: [0, yaw, 0], scale: [w / 2, w / 2, .03] });
  };
  for (const side of [-1, 1]) { slit(side * 2.52, 1.25, 2.05, 0, .26, .62); slit(side * 2.52, 2.5, 2.05, 0, .26, .55); slit(side * 3.24, 2.2, .2, side * Math.PI / 2, .3, .62); }
  const wall = new THREE.CylinderGeometry(.68, .82, 1, 14, 12), cone = new THREE.ConeGeometry(.98, 1, 14, 7), ring = new THREE.CylinderGeometry(.84, .74, .24, 14);
  for (const [x, z, h] of [[-3.04, 1.64, 4.03], [3.04, 1.64, 4.11], [-2.81, -1.56, 4.54], [2.81, -1.56, 4.54], [0, -.82, 5.67]]) {
    paint.add(wall, (px, py, pz) => pickTone(STONES, hash2(Math.round(Math.atan2(px, pz) * 2.2), Math.round(py * 12))), { at: [x, h / 2, z], scale: [1, h, 1] });
    paint.add(ring, 0xd6cdd0, { at: [x, h - .14, z] });
    for (let k = 0; k < 10; k++) paint.add(box, pickTone(STONES, hash2(k, h)), { at: [x + Math.sin(k * .628) * .8, h + .08, z + Math.cos(k * .628) * .8], turn: [0, k * .628, 0], scale: [.27, .25, .13] });
    paint.add(cone, (px, py, pz) => pickTone(ROOFS, hash2(Math.round(Math.atan2(px, pz) * 2.4), Math.round(py * 7))), { at: [x, h + .82, z], scale: [1, 1.5, 1] });
    paint.add(round, GOLD, { at: [x, h + 1.6, z], scale: [.07, .07, .07] }).add(box, GOLD, { at: [x, h + 1.8, z], scale: [.033, .42, .033] });
    const flag = new THREE.BufferGeometry().setFromPoints([[0, 0], [.55, -.11], [0, -.24], [0, -.24], [.55, -.11], [0, 0]].map(([a, b]) => new THREE.Vector3(a, b, 0)));
    flag.computeVertexNormals();
    paint.add(flag, x ? 0xc8635c : 0xe2b04f, { at: [x + .02, h + 2, z], turn: [0, .35, .05] });
    slit(x + Math.sin(0) * .74, h - .85, z + .72, 0, .19, .5); slit(x + (x < 0 ? -1 : 1) * .72, h - 1.2, z, (x < 0 ? -1 : 1) * Math.PI / 2, .17, .45);
  }
  const ivy = leafBall(THREE, 0), greens = leafy([0x5f8b50, 0x7aa65c, 0x9cc070]);
  for (let i = 0; i < 70; i++) { const h = hash2(i, 5), side = i % 3 ? -1 : 1, y = 2.9 * h; paint.add(ivy, greens, { at: [side * (1.62 + .5 * (1 - h) * Math.sin(i * 1.9)), y, 2.1], turn: [i, 0, 0], scale: [.13, .12, .07] }); }
  paint.mesh('Castle walls', castle, { flatShading: true });
}

/** The gate: an arch of cut stones, and a door of planks with iron bands that can open. */
function createGate(THREE, scene, { box, round }, sound) {
  const door = addGroup(THREE, scene, 'Enormous door', 0, BRIDGE_HEIGHT, CLOUD_GATE_Z), frame = createPainter(THREE), wood = createPainter(THREE);
  door.scale.set(1.28, 1.24, 1);
  const arch = new THREE.Shape().moveTo(-1.14, 0).lineTo(1.14, 0).lineTo(1.14, 1.88).quadraticCurveTo(1.14, 3, 0, 3.08).quadraticCurveTo(-1.14, 3, -1.14, 1.88).closePath();
  const inside = new THREE.Mesh(new THREE.ShapeGeometry(arch, 12), new THREE.MeshBasicMaterial({ color: 0x4a3230, fog: false }));
  inside.name = 'Dark hall behind the door';
  inside.position.z = .01;
  door.add(inside);
  const rim = [[-1.24, .2], [-1.24, .62], [-1.24, 1.04], [-1.24, 1.46], [-1.23, 1.88], [-1.14, 2.32], [-.92, 2.7], [-.58, 2.98], [-.2, 3.14]];
  rim.forEach(([x, y], i) => { for (const side of [-1, 1]) frame.add(box, pickTone(STONES, hash2(i, side)), { at: [-side * x, y, .05], turn: [0, 0, side * Math.max(0, i - 4) * .36], scale: [.26, .4, .3] }); });
  frame.add(box, 0xe6dcd4, { at: [0, 3.2, .1], scale: [.34, .44, .36] }).add(round, GOLD, { at: [0, 3.2, .28], scale: [.1, .12, .05] });
  frame.add(box, STONES[2], { at: [0, .01, .2], scale: [2.9, .05, .5] }).mesh('Gate arch', door, { flatShading: true });

  const leaf = addGroup(THREE, door, 'Door leaf', -1.14, 0, .06);
  wood.add(new THREE.ExtrudeGeometry(arch, { depth: .07, bevelEnabled: false, curveSegments: 12 }), 0x6c4e42, { at: [1.14, 0, -.03] });
  for (let i = -3; i <= 3; i++) { const top = 2.96 - .09 * i * i; wood.add(box, pickTone([0x977052, 0x896247, 0xa47c5b], hash2(i, 1)), { at: [1.14 + i * .305, top / 2 + .02, .05], scale: [.285, top, .035] }); for (let k = 0; k < 3; k++) wood.add(box, 0x7a5642, { at: [1.14 + i * .305 + (k - 1) * .07, .6 + k * .7 + .2 * hash2(i, k), .069], scale: [.012, .34, .004] }); }
  for (const y of [.48, 1.87]) {
    wood.add(box, 0x4d5570, { at: [1.1, y, .08], scale: [2.1, .11, .035] }).add(new THREE.ConeGeometry(.12, .3, 4), 0x4d5570, { at: [2.16, y, .08], turn: [0, 0, -Math.PI / 2], scale: [1, 1, .2] });
    for (let k = 0; k < 8; k++) wood.add(round, 0x8891a8, { at: [.16 + k * .27, y, .1], scale: [.035, .035, .025] });
  }
  wood.add(round, 0x4d5570, { at: [1.53, 1.53, .085], scale: [.17, .17, .035] }).mesh('Door planks', leaf, { flatShading: true });
  const ring = addGroup(THREE, leaf, 'Giant door knocker', 1.53, 1.51, .12), gold = createPainter(THREE);
  gold.add(new THREE.TorusGeometry(.181, .045, 7, 18), GOLD, { at: [0, -.16, .02] }).add(round, 0xf3c873, { at: [0, .03, 0], scale: [.11, .1, .07] }).add(round, 0xfbe0a0, { at: [0, -.34, .02], scale: [.065, .055, .06] });
  gold.mesh('Knocker', ring);
  const doorTap = reactiveProp('giant-door', door,
    createHitBox(THREE, door, { radius: 1.09, y: 1.48 }), () => sound('skyKnock'),
    (weight, t) => { ring.rotation.x = -.62 * weight * Math.sin(14 * t); }, () => { ring.rotation.x = 0; });
  return {
    doorTap,
    /** The film opens the door (0 to 1) and shakes it (0 to 1) when someone heavy walks inside. */
    pose(open, shake, time) {
      leaf.rotation.y = -1.02 * open - .012 * shake * Math.sin(time * 31);
      ring.rotation.x = -.34 * shake * Math.abs(Math.sin(time * 9));
    },
  };
}

export function createCloudCastle(THREE, scene, kit, sound) {
  const set = addGroup(THREE, scene, 'Above the clouds scenery');
  createCloudSea(THREE, set);
  createFarIslands(THREE, set);
  const rainbow = addGroup(THREE, set, 'Great rainbow', 0, 4.8, -13.3);
  [0xe87176, 0xf0a76c, 0xf4d77c, 0x98c588, 0x80b9e1, 0x8f94cf, 0xb7a2cb].forEach((color, i) => {
    const outer = 10.65 - i * .34;
    const geometry = new THREE.RingGeometry(outer - .35, outer, 64, 1, 0, Math.PI);
    rainbow.add(new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity: .72, depthWrite: false })));
  });
  const flock = [];
  for (let i = 0; i < 8; i++) {
    const { bird, wings } = createSkyBird(THREE, scene, kit, 'Flying castle bird');
    bird.scale.setScalar(.82 + i % 3 * .13);
    flock.push({ bird, wings });
  }
  const island = createIsland(THREE, set, kit);
  createBridge(THREE, set, kit);
  const castle = addGroup(THREE, set, 'Giant’s castle', 0, BRIDGE_HEIGHT, -7.85);
  castle.scale.set(1.4, 1.28, 1);
  createWalls(THREE, castle, kit);
  const gate = createGate(THREE, scene, kit, sound);

  // A brook runs off the island and falls into the clouds.
  const fall = createPainter(THREE), water = addGroup(THREE, island, 'Waterfall', -4.3, 3.05, 3.05);
  fall.add(new THREE.PlaneGeometry(.62, 4.6, 4, 10), (x, y) => pickTone([0xa9dcec, 0xd9f1f5, 0x8ecbe3], hash2(Math.round(x * 9), Math.round(y * 3))), { at: [0, -2.2, .25], turn: [-.06, 0, 0] })
    .add(kit.round, 0xbfe6ef, { at: [0, .03, -.25], scale: [.33, .06, .6] }).mesh('Falling water', water);
  const foam = Array.from({ length: 3 }, (_, i) => { const drop = kit.mesh(kit.round, kit.matte(0xf4fbfd), (i % 3 - 1) * .17, 0, .33, .11, .17, .05, water); drop.name = 'Foam'; return drop; });

  const banners = [-1, 1].map(side => {
    const flag = addGroup(THREE, castle, 'Hanging castle banner', side * 1.95, 2.95, 2.16), cloth = createPainter(THREE), tone = side < 0 ? 0xa36b87 : 0xad5f5f;
    for (let k = 0; k < 6; k++) cloth.add(kit.box, k % 5 ? tone : GOLD, { at: [0, -.07 - k * .15, .015 * Math.sin(k * 1.3)], scale: [.51, .155, .024] });
    for (const k of [-1, 1]) cloth.add(new THREE.ConeGeometry(.13, .22, 3), tone, { at: [k * .125, -1, 0], turn: [0, 0, Math.PI], scale: [1, 1, .12] });
    cloth.add(kit.round, GOLD, { at: [0, -.42, .025], scale: [.13, .16, .02] }).add(kit.round, tone, { at: [0, -.4, .035], scale: [.07, .09, .02] }).add(kit.box, GOLD, { at: [0, .025, .015], scale: [.64, .046, .049] });
    cloth.mesh('Banner cloth', flag);
    return flag;
  });
  return {
    doorTap: gate.doorTap, rainbow, gate: gate.pose,
    update(time) {
      banners.forEach((flag, i) => { flag.rotation.x = .05 + .06 * Math.sin(time * 1.7 + i); });
      foam.forEach((drop, i) => { drop.position.y = -(time * 1.5 + i * 1.47) % 4.4; });
      flock.forEach(({ bird, wings }, i) => {
        const pair = Math.floor(i / 2);
        const a = time * (.29 + pair * .019) + pair * 1.55 + i % 2 * .21 + .4;
        const radius = 6.9 + pair * .63, depth = 6.2 + pair * .19;
        bird.position.set(Math.cos(a) * radius, 8.45 + pair * .75 + .23 * Math.sin(time * 1.55 + i), -7.55 + Math.sin(a) * depth);
        bird.rotation.y = Math.atan2(-Math.sin(a) * radius, Math.cos(a) * depth);
        bird.rotation.z = -.16;
        const flap = (.34 + .2 * Math.sin(time * .9 + i)) * Math.sin(time * 9.4 + i * .62);
        wings[0].rotation.z = flap;
        wings[1].rotation.z = -flap;
      });
    },
  };
}
