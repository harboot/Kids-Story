import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { hash2 } from '../../core/terrain.js';
import { createSky } from './sky.js';
import { scatter, treeGeometry } from './greenery.js';

// The rooms of the castle (scenes 5, 6 and 8): 16 wide, 18 deep, open in front. Everything that
// never moves is a few painted meshes; flames, crystals and the windows' trees are instanced.
const TAU = Math.PI * 2;
export const ROOM = Object.freeze({ half: 8, back: -6, front: 12 });
export const palaceGround = (x, z) => (Math.abs(x) > 7.4 || z < -5.5 ? 9 : 0);
/** For createSunShadows: walls, floor and ceiling only catch shadows. */
export const keepRoom = node => { for (let one = node; one; one = one.parent) if (one.name === 'Palace room' || one.name === 'Palace view') return false; return true; };

/**
 * `wall` [light, dark] panels, `wood`, `gold`, `floor` [a, b, line], `drapes`, `rug` [edge, middle, motif] or
 * null, `night` for the sky, `back`: 'windows' (three tall ones) or 'plain'.
 */
export function createRoom({ THREE, scene }, { wall = [0x7f9fb0, 0x6a8a9d], wood = 0x6b4344, gold = 0xddb063, floor = [0xf0dfc4, 0xcfa98a, 0xb98c70], drapes = 0xa8435f, rug = [0x8c3a55, 0xb9566c, 0xe8c27e], night = false, height = 10.4, back = 'windows', columns = true, side = true, windows = [-5, 0, 5] } = {}) {
  const room = addGroup(THREE, scene, 'Palace room'), view = addGroup(THREE, scene, 'Palace view'), paint = createPainter(THREE), cube = new THREE.BoxGeometry(1, 1, 1), ball = new THREE.IcosahedronGeometry(1, 1);
  const block = (tone, x, y, z, w, h, d, turn) => paint.add(cube, tone, { at: [x, y, z], scale: [w, h, d], turn });
  const { half: W, back: B, front: Z } = ROOM, holes = back === 'windows' ? windows : [], deep = Z - B, mid = (Z + B) / 2, sill = 1.15, top = 6.4, wide = 2.5;
  // Floor: big marble squares set cornerwise with small dark diamonds between.
  const marble = createPainter(THREE), slab = new THREE.BoxGeometry(1, .08, 1); marble.add(cube, floor[2], { at: [0, -.11, mid], scale: [2 * W, .1, deep] });
  for (let i = 0; i < 16; i++) for (let j = 0; j < deep; j++) { const h = hash2(i, j); marble.add(slab, h > .5 ? floor[(i + j) % 2] : new THREE.Color(floor[(i + j) % 2]).multiplyScalar(.965).getHex(), { at: [i - W + .5, -.05, B + j + .5], scale: [.97, 1, .97] }); }
  for (let i = 1; i < 16; i += 2) for (let j = 1; j < deep; j += 2) marble.add(cube, floor[2], { at: [i - W, -.012, B + j], turn: [0, Math.PI / 4, 0], scale: [.26, .02, .26] });
  const ground = marble.mesh('Palace floor', room, { flatShading: true }); ground.receiveShadow = true;
  // Back wall with its windows, side walls with panels, a dado, a cornice and a coffered ceiling.
  let from = -W; for (const c of [...holes, null]) { const to = c === null ? W : c - wide / 2; block(wall[0], (from + to) / 2, height / 2, B, to - from, height, .4); if (c !== null) { block(wall[0], c, sill / 2, B, wide, sill, .4); block(wall[0], c, (top + height) / 2, B, wide, height - top, .4); from = c + wide / 2; } }
  for (const s of [-1, 1]) block(wall[0], s * W, height / 2, mid, .4, height, deep);
  const frame = (x, y, z, w, h, turn) => { const c = Math.cos(turn), q = Math.sin(turn), at = (d, out) => [x + d * c + out * q, z - d * q + out * c], [px, pz] = at(0, 0); block(wall[1], px, y, pz, w, h, .03, [0, turn, 0]); for (const k of [-1, 1]) { const [ax, az] = at(k * w / 2, .02); block(gold, ax, y, az, .06, h + .06, .06, [0, turn, 0]); const [bx, bz] = at(0, .02); block(gold, bx, y + k * h / 2, bz, w + .06, .06, .06, [0, turn, 0]); } };
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const z = B + 1.5 + i * 3; if (side) { frame(s * (W - .22), 4, z, 1.9, 4.4, -s * Math.PI / 2); frame(s * (W - .22), 7.9, z, 1.9, 1.9, -s * Math.PI / 2); } block(wood, s * (W - .24), .62, z, .08, 1.1, 2.9); frame(s * (W - .3), .62, z, 2.1, .6, -s * Math.PI / 2); }
  if (holes.length === 3) for (const x of [-7.1, -2.5, 2.5, 7.1]) { frame(x, 4, B + .22, x > -3 && x < 3 ? 1.6 : 1, 4.4, 0); }
  for (const [y, h, tone, out] of [[.11, .22, wood, .34], [1.24, .12, gold, .32], [height - 1, .12, gold, .3], [height - .5, .5, wall[1], .36], [height - .2, .2, gold, .5]]) { for (const s of [-1, 1]) block(tone, s * (W - .14), y, mid, out, h, deep); if (!holes.length) block(tone, 0, y, B + .14, 2 * W, h, out); else if (y > top || y < sill) block(tone, 0, y, B + .14, 2 * W, h, out); }
  block(wall[1], 0, height + .15, mid, 2 * W + .4, .3, deep); for (let j = 0; j <= 6; j++) block(wood, 0, height - .12, B + j * 3, 2 * W, .26, .3); for (let i = -2; i <= 2; i++) block(wood, i * 3.2, height - .12, mid, .3, .24, deep);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++) paint.add(ball, gold, { at: [i * 3.2 - 6.4, height - .02, B + 1.5 + j * 3], scale: [.3, .08, .3] });
  // Windows: gilded bars, a round head, drapes tied back.
  for (const c of holes) {
    for (const x of [-wide / 2, -wide / 6, wide / 6, wide / 2]) block(gold, c + x, (sill + top) / 2, B, Math.abs(x) > 1 ? .13 : .05, top - sill, .46); for (let y = sill; y <= top + .01; y += (top - sill) / 5) block(gold, c, y, B, wide, y === sill || y > top - .1 ? .13 : .05, .46);
    block(0xefe3d0, c, sill - .1, B + .35, wide + .5, .14, .5); for (let i = 0; i < 9; i++) { const a = (i + .5) / 9 * Math.PI; block(i % 2 ? gold : 0xefe3d0, c + Math.cos(a) * 1.45, top + .1 + Math.sin(a) * .95, B + .25, .42, .3, .16, [0, 0, a + Math.PI / 2]); } paint.add(ball, gold, { at: [c, top + .45, B + .26], scale: [.5, .32, .1] });
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const x = s * (1.28 + i * .13); paint.add(ball, i % 2 ? drapes : new THREE.Color(drapes).multiplyScalar(.84).getHex(), { at: [c + x, 5, B + .42], scale: [.11, 1.75, .13] }); paint.add(ball, i % 2 ? drapes : new THREE.Color(drapes).multiplyScalar(.84).getHex(), { at: [c + s * (1.5 + i * .07), 2.1, B + .42], scale: [.1, 1.75, .12] }); } for (const s of [-1, 1]) paint.add(ball, gold, { at: [c + s * 1.64, 3.35, B + .45], scale: [.28, .09, .17] });
    for (let i = 0; i < 9; i++) paint.add(ball, drapes, { at: [c - 1.6 + i * .4, top + .05 - .25 * Math.sin(i / 8 * Math.PI * 4) ** 2, B + .46], scale: [.25, .32, .12] }); block(gold, c, top + .38, B + .44, 3.7, .09, .1);
  }
  if (columns) for (const s of [-1, 1]) for (const z of [-4.4, -.6, 3.4, 7.4]) createColumn(THREE, paint, [s * 6.5, 0, z], height - .3, { shaft: 0xf6ead6, gold });
  if (rug) { const disk = new THREE.CylinderGeometry(1, 1, .012, 40); for (const [r, y, tone] of [[3.9, .006, rug[0]], [3.66, .01, rug[2]], [3.56, .014, rug[1]], [2.1, .018, rug[2]], [2.02, .022, rug[0]]]) paint.add(disk, tone, { at: [0, y, .3], scale: [r, 1, r * .82] }); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; paint.add(cube, rug[2], { at: [Math.sin(a) * 2.85, .018, .3 + Math.cos(a) * 2.85 * .82], turn: [0, a + .785, 0], scale: [.3, .012, .3] }); } for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; paint.add(ball, rug[2], { at: [Math.sin(a) * 1.05, .026, .3 + Math.cos(a) * .86], turn: [0, a, 0], scale: [.2, .006, .5] }); } }
  const walls = paint.mesh('Palace walls', room, { flatShading: true }); walls.receiveShadow = true;
  // What the windows show: the sky, hills and the tree tops of the park.
  const sky = createSky(THREE, view, night ? { top: 0x16264f, horizon: 0x6a5f95, below: 0x2c3a5c, cloud: 0x5a6494, sun: { direction: [-.34, .36, -.9], color: 0xfff6d8, glow: 0xb8c0ea, size: 4.5 } } : { top: 0x6ab0e0, horizon: 0xfbe7cc, below: 0x94b48a, sun: { direction: [.5, .42, -.8], color: 0xfff3cc, glow: 0xffe2a0, size: 5 } });
  const trees = [], tone = night ? [0x6c80a8, 0x5c709c] : [0xffffff, 0xe6f0d8]; for (let i = 0; i < 44; i++) { const x = (i - 21.5) * 1.5 + hash2(i, 1), z = -15 - 13 * hash2(i, 2), h = 4 + 3 * hash2(i, 3); trees.push([x, -2, z, h, h, h, i, tone[i % 2]]); } scatter(THREE, view, treeGeometry(THREE, 'round'), 'Park trees', trees, { painted: true });
  const land = new THREE.Mesh(new THREE.CircleGeometry(90, 32).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: night ? 0x3d5470 : 0x94b878 })); land.name = 'Park ground'; land.position.y = -2; view.add(land);
  return { room, sky, update(dt) { sky.update(dt); }, reset() { sky.reset(); } };
}

export function createColumn(THREE, paint, [x, y, z], height, { shaft = 0xf6ead6, gold = 0xddb063, r = .25 } = {}) {
  const pipe = new THREE.CylinderGeometry(1, 1.14, 1, 14), disk = new THREE.CylinderGeometry(1, 1, 1, 14), cube = new THREE.BoxGeometry(1, 1, 1), ball = new THREE.IcosahedronGeometry(1, 0);
  paint.add(pipe, shaft, { at: [x, y + height / 2, z], scale: [r, height, r] }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; paint.add(cube, new THREE.Color(shaft).multiplyScalar(.88).getHex(), { at: [x + Math.sin(a) * r * 1.05, y + height / 2, z + Math.cos(a) * r * 1.05], turn: [0, a, 0], scale: [.03, height * .86, .03] }); }
  paint.add(cube, shaft, { at: [x, y + .16, z], scale: [r * 3, .32, r * 3] }); for (const [h, k] of [[.4, 1.5], [height - .7, 1.25]]) paint.add(disk, gold, { at: [x, y + h, z], scale: [r * k, .13, r * k] }); paint.add(cube, gold, { at: [x, y + height - .12, z], scale: [r * 3.2, .2, r * 3.2] });
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; paint.add(ball, gold, { at: [x + Math.sin(a) * r * 1.25, y + height - .38, z + Math.cos(a) * r * 1.25], turn: [0, a, 0], scale: [.1, .24, .07] }); }
}

/** Flames for candles at `spots` [x, y, z, size]: `show(time, i => 0..1)` lights each one. */
export function createFlames(THREE, parent, spots, name = 'Candle flames') {
  const flames = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff }), spots.length * 2), dummy = new THREE.Object3D(), tone = new THREE.Color(); flames.name = name; flames.frustumCulled = false; parent.add(flames);
  spots.forEach((_, i) => { flames.setColorAt(i, tone.set(0xffc04e)); flames.setColorAt(i + spots.length, tone.set(0xfff3c4)); });
  return { mesh: flames, show(time, lit = () => 1) { spots.forEach(([x, y, z, s = 1], i) => { const k = Math.max(.001, lit(i)) * s, f = 1 + .13 * Math.sin(time * 7 + i * 2.1) + .07 * Math.sin(time * 13 + i); for (const [n, w, h, up] of [[0, .042, .095, .08], [1, .02, .048, .062]]) { dummy.position.set(x, y + up * k, z + n * .02); dummy.scale.set(w * k, h * k * f, w * k); dummy.updateMatrix(); flames.setMatrixAt(i + n * spots.length, dummy.matrix); } }); flames.instanceMatrix.needsUpdate = true; } };
}

/** Standing candelabra at `places` [x, z]; five candles each. Returns the flame spots. */
export function createCandelabra(THREE, parent, places, { gold = 0xddb063, tall = 1.9 } = {}) {
  const paint = createPainter(THREE), pipe = new THREE.CylinderGeometry(.03, .045, 1, 8), disk = new THREE.CylinderGeometry(1, 1, 1, 12), wax = new THREE.CylinderGeometry(.035, .035, .26, 8), arc = new THREE.TorusGeometry(1, .07, 6, 14, Math.PI), ball = new THREE.IcosahedronGeometry(1, 1), spots = [];
  for (const [x, z] of places) { paint.add(pipe, gold, { at: [x, tall / 2, z], scale: [1, tall, 1] }); paint.add(disk, gold, { at: [x, .05, z], scale: [.24, .1, .24] }); for (const y of [.35, 1.1, 1.6]) paint.add(ball, gold, { at: [x, y, z], scale: [.075, .06, .075] }); for (const r of [.17, .33]) paint.add(arc, gold, { at: [x, tall, z], turn: [0, 0, Math.PI], scale: [r, r * .8, .4] }); for (const dx of [-.33, -.17, 0, .17, .33]) { const y = tall + (dx ? 0 : .1); paint.add(disk, gold, { at: [x + dx, y, z], scale: [.06, .03, .06] }); paint.add(wax, 0xfff6e2, { at: [x + dx, y + .14, z] }); spots.push([x + dx, y + .28, z, 1]); } }
  paint.mesh('Candelabra', parent, { flatShading: true });
  return spots;
}

/** A chandelier in its own group (so that it may turn or sink): gilded rings, crystals and candles. */
export function createChandelier(THREE, parent, [x, y, z], { rings = [[1.6, 0, 12], [1, .55, 8]], drop = 3, gold = 0xddb063, name = 'Chandelier' } = {}) {
  const lamp = addGroup(THREE, parent, name, x, y, z), paint = createPainter(THREE), ball = new THREE.IcosahedronGeometry(1, 1), wax = new THREE.CylinderGeometry(.04, .04, .24, 7), cube = new THREE.BoxGeometry(1, 1, 1), crystals = [], spots = [];
  paint.add(new THREE.CylinderGeometry(.04, .04, drop, 8), gold, { at: [0, drop / 2, 0] }); for (const [h, r] of [[.9, .17], [.3, .24], [-.15, .15]]) paint.add(ball, gold, { at: [0, h, 0], scale: [r, r * .9, r] });
  for (const [r, h, n] of rings) { paint.add(new THREE.TorusGeometry(r, .05, 7, 36), gold, { at: [0, h, 0], turn: [Math.PI / 2, 0, 0] }); for (let i = 0; i < n; i++) { const a = i / n * TAU, px = Math.sin(a) * r, pz = Math.cos(a) * r; if (i % 2 === 0) paint.add(cube, gold, { at: [px / 2, h + .06, pz / 2], turn: [0, a, 0], scale: [.035, .035, r] }); paint.add(ball, gold, { at: [px, h + .05, pz], scale: [.1, .05, .1] }); paint.add(wax, 0xfff6e2, { at: [px, h + .2, pz] }); spots.push([px, h + .32, pz, 1.25]); for (const d of [0, 1, 2]) crystals.push([px, h - .14 - d * .15, pz, .045 - d * .008, .075, .045 - d * .008, a, [0xf4fbff, 0xcfeaf6, 0xffe9c4][d]]); const b = a + Math.PI / n; crystals.push([Math.sin(b) * r, h - .16, Math.cos(b) * r, .035, .09, .035, b, 0xe6f6ff]); } }
  paint.mesh('Chandelier brass', lamp, { flatShading: true }); const glass = scatter(THREE, lamp, new THREE.OctahedronGeometry(1, 0), 'Crystals', crystals); glass.material.emissive.setHex(0x6a6250);
  const flames = createFlames(THREE, lamp, spots, 'Chandelier flames');
  return { object: lamp, show: flames.show, glass };
}
