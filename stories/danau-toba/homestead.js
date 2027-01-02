import { addGroup } from '../../core/geometry.js';
import { scatter } from '../../core/greenery.js';
import { createPainter } from '../../core/painter.js';
import { hash2, pickTone } from '../../core/terrain.js';
import { createHitBox } from '../../core/story-scene.js';
import { createActionClock } from '../../core/story-timeline.js';

// Where people live: Toba's first hut, the family's Ruma Bolon with its saddle roof, and what
// stands round them. Every building is one painted mesh.
const WOOD = [0x7a5138, 0x6a4430, 0x8b6044], CANE = [0xd6b477, 0xc6a265, 0xe0c48d], THATCH = [0x6b5138, 0x7b5f41, 0x5b4430, 0x866a4a], RED = 0xa8382f, IVORY = 0xf5e6c4, BLACK = 0x2f2624, GOLD = 0xdda848;

/** A curved roof: `half(t)`, `ridge(t)`, `eave(t)` along t = -1..1; rows of thatch, darker under the rim. */
function addRoof(THREE, paint, { length, lean = 0, half, ridge, eave, along = 12, rows = 7, thick = .12 }) {
  const shape = (points, colors) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); g.computeVertexNormals(); paint.add(g, colors); };
  const at = (t, k, side, lift = 0) => { const sag = k + .12 * Math.sin(Math.PI * k); return [side * half(t) * k, ridge(t) + (eave(t) - ridge(t)) * sag + lift, t * (length + lean * (1 - k))]; };
  for (const side of [-1, 1]) for (let i = 0; i < along; i++) for (let r = 0; r < rows; r++) {
    const a = -1 + 2 * i / along, b = -1 + 2 * (i + 1) / along, k = r / rows, m = (r + 1.12) / rows, jag = .05 * hash2(i, r), A = at(a, k, side), B = at(b, k, side), C = at(a, m, side, thick * .55), D = at(b, m, side, thick * .55 - jag);
    const way = side < 0 ? [A, C, B, B, C, D] : [A, B, C, B, D, C]; shape(way.flat(), pickTone(THATCH, hash2(i * 1.7 + side, r * 2.3)));
    const E = at(a, m, side, -thick * .4), G = at(b, m, side, -thick * .4); shape((side < 0 ? [C, E, D, D, E, G] : [C, D, E, D, G, E]).flat(), 0x4b3626); // the rim of each course
    const u = [at(a, k, side, -thick), at(b, k, side, -thick), at(a, m, side, -thick), at(b, m, side, -thick)]; shape((side < 0 ? [u[0], u[1], u[2], u[1], u[3], u[2]] : [u[0], u[2], u[1], u[1], u[2], u[3]]).flat(), 0x4a3527);
  }
  for (const t of [-1, 1]) for (const side of [-1, 1]) for (let r = 0; r < rows; r++) { const a = at(t, r / rows, side, .1), b = at(t, (r + 1) / rows, side, .1); board(THREE, paint, a, b, .09, .17, 0x5b4430); }
  for (let i = 0; i < along; i++) board(THREE, paint, at(-1 + 2 * i / along, 0, 1, .06), at(-1 + 2 * (i + 1) / along, 0, 1, .06), .2, .15, THATCH[i % 2]);
}
/** A beam from `a` to `b`. */
function board(THREE, paint, a, b, wide, high, color) {
  const d = b.map((v, i) => v - a[i]), flat = Math.hypot(d[0], d[2]), long = Math.hypot(flat, d[1]);
  paint.add(new THREE.BoxGeometry(wide, high, long * 1.03), color, { at: a.map((v, i) => v + d[i] / 2), turn: [-Math.atan2(d[1], flat), Math.atan2(d[0], d[2]), 0] });
}

/** The bamboo hut, its door to +z: 3 wide, 2.6 deep, 4 tall. */
export function hutGeometry(THREE) {
  const paint = createPainter(THREE), box = new THREE.BoxGeometry(1, 1, 1), add = (color, x, y, z, w, h, d, turn) => paint.add(box, color, { at: [x, y, z], scale: [w, h, d], turn }), pole = new THREE.CylinderGeometry(.5, .5, 1, 7);
  for (const x of [-1.35, 0, 1.35]) for (const z of [-1.1, 1.1]) { paint.add(pole, WOOD[0], { at: [x, .32, z], scale: [.19, .72, .19] }); paint.add(pole, 0x9a958a, { at: [x, .05, z], scale: [.36, .14, .36] }); }
  add(WOOD[1], 0, .68, 0, 3.1, .12, 2.6); for (let i = 0; i < 11; i++) add(CANE[i % 3], -1.5 + i * .3, .75, 1.55, .27, .07, .85);
  for (const x of [-1.5, 1.5]) paint.add(pole, WOOD[0], { at: [x, .55, 1.88], scale: [.12, 1.1, .12] });
  for (let i = 0; i < 15; i++) { const x = -1.4 + i * .2; paint.add(pole, CANE[i % 3], { at: [x, 1.55, -1.14], scale: [.19, 1.65, .13] }); if (Math.abs(x) > .48) paint.add(pole, CANE[(i + 1) % 3], { at: [x, 1.55, 1.14], scale: [.19, 1.65, .13] }); }
  for (const s of [-1, 1]) for (let i = 0; i < 12; i++) paint.add(pole, CANE[(i + s + 3) % 3], { at: [s * 1.43, 1.55, -1.1 + i * .2], scale: [.13, 1.65, .19] });
  for (const y of [1.05, 2.05]) { for (const s of [-1, 1]) { add(WOOD[2], s * 1.5, y, 0, .05, .08, 2.4); add(WOOD[2], s * .97, y, 1.22, .92, .08, .05); } }
  add(0x38281f, 0, 1.45, 1.06, .98, 1.5, .04); for (const s of [-1, 1]) add(WOOD[0], s * .5, 1.5, 1.2, .1, 1.6, .12); add(WOOD[0], 0, 2.32, 1.2, 1.16, .12, .14);
  add(0xc8554a, -.25, 1.66, 1.17, .42, 1.15, .03); add(0xf0dcae, -.25, 1.22, 1.19, .42, .08, .03); // a cloth in the doorway
  addRoof(THREE, paint, { length: 1.75, half: () => 2.05, ridge: t => 3.55 + .12 * t * t, eave: () => 2.25, along: 8, rows: 6 });
  const gable = new THREE.BufferGeometry(); gable.setAttribute('position', new THREE.Float32BufferAttribute([-1.45, 2.35, 0, 1.45, 2.35, 0, 0, 3.4, 0, 1.45, 2.35, -2.28, -1.45, 2.35, -2.28, 0, 3.4, -2.28], 3)); gable.computeVertexNormals(); paint.add(gable, CANE[1], { at: [0, 0, 1.14] });
  for (let i = 0; i < 4; i++) add(WOOD[i % 2], 0, .12 + i * .17, 2.55 - i * .15, .95, .1, .22); for (const s of [-1, 1]) board(THREE, paint, [s * .5, 0, 2.75], [s * .5, .78, 1.95], .08, .1, WOOD[0]);
  for (const [x, c] of [[1.05, 0xd98a3a], [1.25, 0xe8b04a]]) { paint.add(new THREE.IcosahedronGeometry(.13, 1), c, { at: [x, 1.78, 1.45], scale: [.8, 1.2, .8] }); paint.add(pole, WOOD[2], { at: [x, 2.1, 1.45], scale: [.02, .5, .02] }); } // drying gourds
  return paint.geometry();
}

/** A Ruma Bolon, its front to +z: about 4.4 wide, 8 long and 7 tall. */
export function bolonGeometry(THREE) {
  const paint = createPainter(THREE), box = new THREE.BoxGeometry(1, 1, 1), pole = new THREE.CylinderGeometry(.5, .5, 1, 8), add = (color, x, y, z, w, h, d, turn) => paint.add(box, color, { at: [x, y, z], scale: [w, h, d], turn });
  for (const x of [-1.6, -.55, .55, 1.6]) for (const z of [-2.1, -.7, .7, 2.1]) { if (Math.abs(x) < 1 && Math.abs(z) < 1) continue; paint.add(pole, WOOD[0], { at: [x, .75, z], scale: [.28, 1.5, .28] }); paint.add(pole, 0x9a958a, { at: [x, .07, z], scale: [.5, .18, .5] }); }
  for (const y of [.55, 1.05]) { for (const x of [-1.6, 1.6]) add(WOOD[2], x, y, 0, .1, .14, 4.5); for (const z of [-2.1, 2.1]) add(WOOD[2], 0, y, z, 3.5, .14, .1); }
  add(WOOD[1], 0, 1.52, 0, 3.9, .22, 5); for (const s of [-1, 1]) { add(RED, s * 1.97, 1.56, 0, .05, .2, 5.1); for (let i = 0; i < 15; i++) add(i % 2 ? IVORY : GOLD, s * 2.0, 1.56, -2.3 + i * .33, .02, .1, .1, [.785, 0, 0]); }
  // Walls that lean outward, in planks.
  for (const s of [-1, 1]) for (let i = 0; i < 14; i++) add(pickTone([0xa96d48, 0x9b6242, 0xb67a53], hash2(i, s)), s * 1.87, 2.45, -2.15 + i * .331, .1, 1.72, .32, [0, 0, -s * .12]);
  for (const f of [-1, 1]) for (let i = 0; i < 12; i++) { const x = -1.65 + i * .3; if (f > 0 && Math.abs(x) < .46) continue; add(pickTone([0xa96d48, 0x9b6242, 0xb67a53], hash2(i, f + 5)), x, 2.45, f * 2.3, .29, 1.72, .1); }
  for (const s of [-1, 1]) for (const z of [-1.1, 1.1]) { add(BLACK, s * 1.93, 2.5, z, .1, .66, .6, [0, 0, -s * .12]); for (let k = -1; k <= 1; k++) add(GOLD, s * 1.98, 2.5, z + k * .17, .08, .66, .05, [0, 0, -s * .12]); }
  // The front: a carved door, panels in red, white and black.
  add(0x35251d, 0, 2.3, 2.27, .86, 1.45, .06); for (const s of [-1, 1]) { add(RED, s * .5, 2.35, 2.37, .13, 1.6, .1); add(IVORY, s * .5, 2.35, 2.43, .05, 1.5, .02); } add(RED, 0, 3.12, 2.37, 1.2, .16, .12);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const x = s * (.86 + i * .36), c = [RED, BLACK, IVORY][i]; add(c, x, 2.4, 2.37, .28, .28, .03, [0, 0, .785]); add([IVORY, GOLD, RED][i], x, 2.4, 2.39, .15, .15, .03, [0, 0, .785]); add(IVORY, x, 1.95, 2.37, .3, .05, .02); add(IVORY, x, 2.85, 2.37, .3, .05, .02); }
  add(WOOD[0], 0, 3.33, 2.4, 4.2, .2, .26); for (let i = 0; i < 13; i++) add([RED, IVORY, BLACK][i % 3], -1.92 + i * .32, 3.33, 2.55, .17, .17, .03, [0, 0, .785]);
  // The saddle roof: the ridge dips in the middle and both ends reach up and out.
  const ridge = t => 5.05 + 1.75 * Math.abs(t) ** 2.2, eave = t => 3.25 + .42 * t * t, half = t => 2.5 + .12 * t * t; addRoof(THREE, paint, { length: 2.75, lean: 1.15, half, ridge, eave, along: 14, rows: 8, thick: .15 });
  // The painted gables, leaning out under the roof.
  for (const f of [-1, 1]) {
    const z0 = 2.45, z1 = 3.45, edge = k => [(1 - k) * 2.1, 3.4 + k * 2.75, f * (z0 + (z1 - z0) * k)], g = (a, b, c, color) => { const s = new THREE.BufferGeometry(); s.setAttribute('position', new THREE.Float32BufferAttribute((f > 0 ? [...a, ...b, ...c] : [...a, ...c, ...b]), 3)); s.computeVertexNormals(); paint.add(s, color); };
    for (let i = 0; i < 6; i++) { const [x, y, z] = edge(i / 6), [X, Y, Z] = edge(Math.min(.97, (i + 1) / 6)), c = [0x8a4a36, RED, 0x8a4a36, BLACK, RED, GOLD][i]; g([-x, y, z], [x, y, z], [X, Y, Z], c); g([-x, y, z], [X, Y, Z], [-X, Y, Z], c); for (let k = 0; k < 6 - i; k++) add(k % 2 ? GOLD : IVORY, (k - (5 - i) / 2) * .52, (y + Y) / 2, (z + Z) / 2 + f * .03, .15, .15, .03, [-f * .34, 0, .785]); }
    for (const s of [-1, 1]) board(THREE, paint, [s * 2.25, 3.35, f * 2.55], [0, 6.35, f * 3.62], .1, .2, RED);
    paint.add(new THREE.IcosahedronGeometry(.2, 0), BLACK, { at: [0, 6.75, f * 3.85], scale: [.8, 1, .8] }); for (const s of [-1, 1]) { board(THREE, paint, [s * .1, 6.85, f * 3.85], [s * .5, 7.1, f * 3.9], .09, .09, IVORY); board(THREE, paint, [s * .5, 7.1, f * 3.9], [s * .55, 7.45, f * 3.9], .06, .06, IVORY); } // buffalo horns
  }
  for (let i = 0; i < 7; i++) add(WOOD[i % 2], 0, .16 + i * .21, 3.75 - i * .19, 1.15, .12, .3); for (const s of [-1, 1]) board(THREE, paint, [s * .62, .05, 3.95], [s * .62, 1.55, 2.55], .1, .14, WOOD[0]);
  return paint.geometry();
}
const solid = (THREE, parent, geometry, name, x, y, z, yaw, size) => { const mesh = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); mesh.name = name; mesh.position.set(x, y, z); mesh.rotation.y = yaw; mesh.scale.setScalar(size); parent.add(mesh); return mesh; };
export const createHut = (THREE, parent, { x, z, yaw = 0, y = 0, size = 1 }) => solid(THREE, parent, hutGeometry(THREE), 'Toba’s hut', x, y, z, yaw, size);
export const createBolonHouse = (THREE, parent, { x, z, yaw = 0, y = 0, size = 1 }) => solid(THREE, parent, bolonGeometry(THREE), 'Ruma Bolon', x, y, z, yaw, size);
/** A village: `houses` [[x, z, yaw, size], …] as copies of one Ruma Bolon. */
export const createVillage = (THREE, parent, houses, height = () => 0) => scatter(THREE, parent, bolonGeometry(THREE), 'Village houses', houses.map(([x, z, yaw, s = .9]) => [x, height(x, z) - .05, z, s, s, s, yaw, 0xffffff]), { painted: true });
/** Is (x, z) within `wide` by `deep` of a house at { x, z, yaw }? */
export function nearHouse({ x: hx, z: hz, yaw = 0, size = 1 }, x, z, wide, deep) { const dx = x - hx, dz = z - hz, c = Math.cos(yaw), s = Math.sin(yaw); return Math.abs(dx * c - dz * s) < wide * size && Math.abs(dx * s + dz * c) < deep * size; }

/** A bamboo fence along [[x, z], …]. */
export function createFence(THREE, parent, line, height = () => 0) {
  const paint = createPainter(THREE), pole = new THREE.CylinderGeometry(.045, .055, 1, 6), rail = new THREE.CylinderGeometry(.03, .03, 1, 5);
  for (let i = 1; i < line.length; i++) { const [ax, az] = line[i - 1], [bx, bz] = line[i], long = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(long / .5)), yaw = Math.atan2(bx - ax, bz - az);
    for (let k = 0; k <= n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n, y = height(x, z); paint.add(pole, CANE[(k + i) % 3], { at: [x, y + .42, z], scale: [1, .95 + .1 * hash2(k, i), 1] }); }
    for (const y of [.32, .68]) paint.add(rail, CANE[1], { at: [(ax + bx) / 2, y + height((ax + bx) / 2, (az + bz) / 2), (az + bz) / 2], turn: [Math.PI / 2, yaw, 0], scale: [1, long, 1] }); }
  return paint.mesh('Bamboo fence', parent, { flatShading: true });
}

/** Rows of corn and cassava, one unit-high geometry each. */
export function createCrops(THREE, parent, { corn = [], cassava = [] }, height = () => 0) {
  const leaf = new THREE.OctahedronGeometry(1, 0), stem = new THREE.CylinderGeometry(.018, .026, 1, 5), a = createPainter(THREE), b = createPainter(THREE);
  a.add(stem, 0x8da65a, { at: [0, .5, 0] }); for (let i = 0; i < 7; i++) a.add(leaf, i % 2 ? 0x7fae4c : 0x6a9a44, { at: [Math.sin(i * 2.4) * .14, .25 + i * .1, Math.cos(i * 2.4) * .14], turn: [-.35, i * 2.4, 0], scale: [.035, .012, .2] }); a.add(new THREE.IcosahedronGeometry(1, 0), 0xf0c250, { at: [.06, .6, .03], scale: [.045, .11, .045], turn: [0, 0, -.3] }); for (let i = 0; i < 4; i++) a.add(leaf, 0xd8b76a, { at: [Math.sin(i * 1.6) * .04, 1.04, Math.cos(i * 1.6) * .04], scale: [.01, .08, .01], turn: [.3, i * 1.6, 0] });
  b.add(stem, 0xa5745a, { at: [0, .45, 0], scale: [1.1, .9, 1.1] }); for (let i = 0; i < 6; i++) for (let k = -2; k <= 2; k++) b.add(leaf, k % 2 ? 0x6fa04c : 0x86b65a, { at: [Math.sin(i * 1.9 + k * .28) * .25, .62 + i * .06, Math.cos(i * 1.9 + k * .28) * .25], turn: [.15, i * 1.9 + k * .45, 0], scale: [.03, .012, .14] });
  for (const [list, paint, name] of [[corn, a, 'Corn'], [cassava, b, 'Cassava']]) if (list.length) scatter(THREE, parent, paint.geometry(), name, list.map(([x, z, s]) => [x, height(x, z), z, s, s, s, x * 5 + z, 0xffffff]), { painted: true });
}

/** Fireflies over (x, z); a tap sends them up in a spiral. `up` 0..1 does the same in a film. */
export function createFireflies({ THREE, scene, sound }, x, z, { count = 16, y = 1 } = {}) {
  const swarm = addGroup(THREE, scene, 'Fireflies', x, y, z), flies = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xfff3a0 }), count), halos = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffdf70, transparent: true, opacity: .2, depthWrite: false }), count), dummy = new THREE.Object3D(), act = createActionClock(3); let time = 0;
  flies.name = 'Firefly'; halos.name = 'Firefly glow'; for (const one of [flies, halos]) { one.frustumCulled = false; swarm.add(one); }
  const api = { up: 0, target: { id: 'fireflies', object: swarm, hit: createHitBox(THREE, swarm, { radius: .95, y: 0 }), onTap() { if (!act.active) act.start(); sound('flutter'); } },
    update(dt) { time += dt; const t = act.update(dt), lift = Math.max(api.up, t < 0 ? 0 : Math.sin(Math.PI * t / 3));
      for (let i = 0; i < count; i++) { const a = i * 1.9 + time * (.4 + i % 3 * .12), r = .5 + .28 * Math.sin(a * .7 + i) + .35 * lift, glow = .55 + .45 * Math.sin(time * 2.4 + i * 1.7); dummy.position.set(Math.cos(a) * r, .28 * Math.sin(a * 1.3) + 1.2 * lift * (i % 5) / 4, Math.sin(a) * r); dummy.scale.setScalar(.018 + .016 * glow); dummy.updateMatrix(); flies.setMatrixAt(i, dummy.matrix); dummy.scale.setScalar(.035 + .075 * glow); dummy.updateMatrix(); halos.setMatrixAt(i, dummy.matrix); } flies.instanceMatrix.needsUpdate = halos.instanceMatrix.needsUpdate = true; },
    reset() { time = 0; api.up = 0; act.reset(); } };
  api.update(0); return api;
}

/** An oil lamp on a carved post; a tap makes it flare. */
export function createOilLamp({ THREE, scene, kit, sound }, x, z) {
  const { mesh, matte } = kit, lamp = addGroup(THREE, scene, 'Oil lamp post', x, 0, z), flare = createActionClock(2.2), top = 1.55, brass = matte(0xd29a3e); let time = 0;
  mesh(new THREE.CylinderGeometry(.055, .09, top, 7), matte(WOOD[0]), 0, top / 2, 0, 1, 1, 1, lamp); mesh(new THREE.CylinderGeometry(.2, .2, .05, 10), matte(WOOD[2]), 0, top, 0, 1, 1, 1, lamp); mesh(new THREE.CylinderGeometry(.15, .08, .12, 12), brass, 0, top + .08, 0, 1, 1, 1, lamp); mesh(new THREE.ConeGeometry(.05, .16, 8), brass, .17, top + .12, 0, 1, 1, 1, lamp).rotation.z = -1.2;
  const flame = mesh(new THREE.OctahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffd27a }), 0, top + .25, 0, .06, .14, .06, lamp), glow = [[.3, .28], [.62, .12]].map(([r, opacity]) => { const ball = mesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffc062, transparent: true, opacity, depthWrite: false }), 0, top + .24, 0, r, r, r, lamp); ball.name = 'Lamp glow'; ball.userData.r = r; return ball; }); flame.name = 'Lamp flame';
  return { target: { id: 'oil-lamp', object: lamp, hit: createHitBox(THREE, lamp, { radius: .5, y: 1.35 }), onTap() { if (!flare.active) flare.start(); sound('magic'); } },
    update(dt) { time += dt; const t = flare.update(dt), big = t < 0 ? 0 : Math.sin(Math.PI * t / 2.2); flame.scale.set(.06 * (1 + .5 * big), .14 * (1 + .1 * Math.sin(time * 9) + .05 * Math.sin(time * 23) + .8 * big), .06 * (1 + .5 * big)); for (const ball of glow) ball.scale.setScalar(ball.userData.r * (1 + .05 * Math.sin(time * 5) + .5 * big)); }, reset() { time = 0; flare.reset(); } };
}
