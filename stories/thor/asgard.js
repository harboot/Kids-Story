import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createPatternGround, hash2, pickTone, waves } from '../../core/terrain.js';
import { TAU, arc, createInstances, createReaction, ease, lambert } from './props.js';

// Asgard, the home of the gods, on a high green plateau above a sea of clouds: the round
// training ground, Thor's hall with its roof of golden shields, the rainbow bridge Bifrost
// and the things round the ring. Built from parts so that later scenes can reuse them.
export const ASGARD = Object.freeze({
  edge: 23, arena: 7,
  hall: Object.freeze({ x: 0, z: -20 }),
  pillars: Object.freeze([.62, 1.32, 2.08, -.62, -1.32, -2.08].map(a => Object.freeze([Math.sin(a) * 13.6, Math.cos(a) * 13.6]))),
  tree: Object.freeze([-8.8, -4.2]), rune: Object.freeze([8.8, -5]), horn: Object.freeze([8.2, 4.9]), perch: Object.freeze([-8, 5.6]),
  bridge: Object.freeze({ x: 18.6, z: -11.4, yaw: 2.12 }),
  halls: Object.freeze([[-15.5, -12.5, .9, .42], [-18.2, 2, 1.5, .36], [-13, 14, 2.4, .36], [13.4, 13.6, -2.4, .38], [18, 3, -1.5, .34]].map(Object.freeze)),
});
const GOLD = 0xe8b23c;
/** Distance from the middle, on a plateau that reaches further back behind the hall. */
const reach = (x, z) => Math.hypot(x, z < 0 ? z * .82 : z);

/** What the camera must clear at (x, z): hall, pillars and the taller things round the ring. */
export function asgardGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r, A = ASGARD;
  if (Math.abs(x - A.hall.x) < 7.6 && Math.abs(z - A.hall.z) < 8.4) return 10.5;
  if (A.pillars.some(at => near(at, 1))) return 6.4;
  if (A.halls.some(([hx, hz]) => near([hx, hz], 4))) return 5;
  if (near(A.tree, 2.5)) return 5;
  if (near(A.rune, 1.2)) return 3.1;
  if (near(A.perch, 2.4)) return 3.2;
  if (near(A.horn, 1.2)) return 2;
  return 0;
}

/** Meadow in many greens, the paved ring with its golden knot band, and the road to the hall. */
function groundTint(x, z, h) {
  const r = Math.hypot(x, z), a = Math.atan2(x, z);
  if (r < ASGARD.arena) {
    if (r < 1.15) return h < .5 ? 0xe9c766 : 0xdfb955;
    if (r > 5.95 && r < 6.6) return Math.floor((a + Math.PI) / TAU * 32) % 2 ? 0xdcb250 : 0x5f97a6;
    if (Math.abs(r - 3.4 - .45 * Math.sin(a * 8)) < .24) return h < .5 ? 0xd9b45e : 0xcfa84e; // a woven ring
    const slab = hash2(Math.floor(r / 1.05), Math.floor((a + Math.PI) * Math.max(1, Math.floor(r)) * .9));
    return pickTone([0xc9c0b0, 0xd3cabb, 0xbfb6a8, 0xdad2c4], slab * .8 + h * .2);
  }
  if (z < 0 && Math.abs(x) < 1.75 + .15 * Math.sin(z * 2) && z > -13.5) return pickTone([0xcfc4ae, 0xc2b7a2, 0xd8cdb8, 0xb8ad9a], hash2(Math.floor(x / .9), Math.floor(z / .9)));
  if (reach(x, z) > ASGARD.edge - .4) return pickTone([0x9a9088, 0x8a8280, 0xa89c90], h);
  if (r < 7.9) return h < .5 ? 0xa3b06a : 0x93a860;
  if (h < .04) return 0xc4dc84;
  return pickTone([0x6aa352, 0x78b05a, 0x86bb60, 0x97c76c], waves(x * 1.6, z * 1.6) + (h - .5) * .4);
}

/** A long hall with carved posts, a steep roof laid with golden shields and dragon gables. */
export function createHall(THREE, parent, { x = 0, z = 0, yaw = 0, scale = 1, detail = true } = {}) {
  const hall = addGroup(THREE, parent, detail ? 'Hall of Thor' : 'Golden house', x, 0, z, yaw); hall.scale.setScalar(scale);
  const box = new THREE.BoxGeometry(1, 1, 1), ball = new THREE.IcosahedronGeometry(1, 1), colors = new Map();
  const paint = (color, extra) => { if (!colors.has(color)) colors.set(color, lambert(THREE, color, extra)); return colors.get(color); };
  const put = (geometry, color, px, py, pz, sx = 1, sy = 1, sz = 1, at = hall) => { const m = new THREE.Mesh(geometry, typeof color === 'number' ? paint(color) : color); m.position.set(px, py, pz); m.scale.set(sx, sy, sz); at.add(m); return m; };
  const W = 10, D = 12, wall = 3.4, rise = 5, over = .9, half = W / 2 + over, slope = Math.atan2(rise, half);
  const gold = paint(GOLD, { emissive: 0x2a1a00 });
  put(box, 0xb0a698, 0, .2, 0, W + 1.4, .4, D + 1.4); put(box, 0xc4baa8, 0, .5, 0, W + .7, .3, D + .7);
  put(box, 0xa06a3c, 0, wall / 2 + .5, 0, W, wall, D);
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { // carved posts along both sides
    put(new THREE.CylinderGeometry(.17, .21, wall, 8), 0x7c4c2a, s * (W / 2 + .06), wall / 2 + .5, -D / 2 + i * D / 6);
    if (detail) put(ball, gold, s * (W / 2 + .1), wall + .35, -D / 2 + i * D / 6, .22, .22, .22);
  }
  const gable = new THREE.Shape([new THREE.Vector2(-half, 0), new THREE.Vector2(half, 0), new THREE.Vector2(0, rise)]);
  const loft = new THREE.ExtrudeGeometry(gable, { depth: D + .2, bevelEnabled: false }).translate(0, 0, -D / 2 - .1);
  put(loft, 0x8a5630, 0, wall + .45, 0);
  // The roof: two slabs under rows of golden shields.
  const length = Math.hypot(half, rise), shield = new THREE.CylinderGeometry(.62, .66, .12, 9), rows = 8, cols = detail ? 13 : 8;
  const shields = createInstances(THREE, hall, 'Shield roof', shield, lambert(THREE, 0xffffff, { emissive: 0x2a1c04 }), rows * cols * 2);
  let n = 0;
  for (const s of [-1, 1]) {
    put(box, 0xb8842c, s * half / 2, wall + .5 + rise / 2, 0, length + .3, .14, D + 1).rotation.z = -s * slope;
    for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
      const k = (row + .55) / rows, px = s * half * (1 - k), py = wall + .5 + rise * k;
      const pz = (col + .5 + (row % 2 ? .25 : -.25)) / cols * (D + .6) - (D + .6) / 2;
      shields.put(n, [px + s * Math.sin(slope) * .16, py + Math.cos(slope) * .16, pz], [1, 1, (D + .6) / cols / 1.1], [0, 0, -s * (slope - .1)]);
      shields.color(n++, pickTone([0xf0c24a, 0xe2ac3a, 0xf6d06a, 0xd39a30], hash2(row + s * 7, col)));
    }
  }
  put(box, gold, 0, wall + .65 + rise, 0, .34, .3, D + 1.4);
  for (const f of detail ? [1, -1] : [1]) {
    const face = f * (D / 2 + .55);
    for (const s of [-1, 1]) {
      put(box, 0x7c4c2a, s * half / 2, wall + .55 + rise / 2, face, length + .5, .34, .2).rotation.z = -s * slope;
      // The gable boards cross at the top and end in dragon heads.
      const head = addGroup(THREE, hall, 'Dragon gable', s * .55, wall + 1.15 + rise, face); head.rotation.z = -s * .6;
      put(box, 0x7c4c2a, 0, 0, 0, .3, 1.3, .24, head); put(ball, gold, s * .18, .75, 0, .42, .26, .2, head);
      put(new THREE.ConeGeometry(.09, .42, 5), gold, -s * .12, 1.02, 0, 1, 1, 1, head).rotation.z = s * .5;
    }
  }
  // The front: a great door with a golden knot, round shields, a window in the gable.
  const front = D / 2 + .1, drum = (r, h, sides = 20) => new THREE.CylinderGeometry(r, r, h, sides).rotateX(Math.PI / 2);
  put(box, 0x5a3420, 0, 1.75, front, 2.5, 2.6, .2); put(drum(1.25, .2), 0x5a3420, 0, 3.05, front);
  put(new THREE.TorusGeometry(1.3, .12, 6, 20, Math.PI), gold, 0, 3.05, front + .1); for (const s of [-1, 1]) put(box, gold, s * 1.3, 1.75, front + .1, .22, 2.6, .22);
  put(new THREE.TorusGeometry(.55, .07, 6, 20), gold, 0, 2.5, front + .14); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; put(new THREE.TorusGeometry(.26, .05, 5, 14), gold, Math.sin(a) * .28, 2.5 + Math.cos(a) * .28, front + .15); }
  put(drum(.8, .16), 0xffe39a, 0, wall + 2.3, front + .06); put(new THREE.TorusGeometry(.82, .1, 6, 20), gold, 0, wall + 2.3, front + .14);
  if (detail) for (const s of [-1, 1]) {
    for (const [i, color] of [[0, 0x2b7d88], [1, 0xb8485a]]) { const px = s * (2.4 + i * 1.5); put(drum(.62, .14), color, px, 2.6, front + .08); put(new THREE.TorusGeometry(.6, .07, 5, 18), gold, px, 2.6, front + .16); put(ball, gold, px, 2.6, front + .18, .17, .17, .12); }
  }
  for (let i = 0; i < 3; i++) put(box, i % 2 ? 0xc4baa8 : 0xd3cabb, 0, .55 - i * .2, front + .75 + i * .5, 3.6 + i * .5, .2, .7);
  return hall;
}

/** Bifrost: seven bands of light in a high arc from a golden gate out over the clouds. */
function createBifrost(THREE, scene, kit, sound) {
  const { x, z, yaw } = ASGARD.bridge, object = addGroup(THREE, scene, 'Bifrost', x, 0, z, yaw), { mesh, round } = kit;
  const bands = [0xf0647a, 0xf79a56, 0xfbd45e, 0x86d47e, 0x62c4e8, 0x7a92ee, 0xb487e2], steps = 44, wide = .52, colors = [], corners = [];
  const point = (i, side) => { const k = i / steps; return [(side - bands.length / 2) * wide, .12 + 9 * Math.sin(Math.PI * k * .8), k * 58]; };
  const c = new THREE.Color();
  bands.forEach((hex, b) => {
    for (let i = 0; i < steps; i++) {
      const p = [point(i, b), point(i, b + 1), point(i + 1, b), point(i + 1, b + 1)];
      for (const j of [0, 2, 1, 1, 2, 3]) { corners.push(...p[j]); c.set(hex).lerp(new THREE.Color(0xfff4e4), .12 + .35 * i / steps); colors.push(c.r, c.g, c.b); }
    }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(corners, 3)); geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); geometry.computeVertexNormals();
  const road = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  road.name = 'Rainbow road'; object.add(road);
  // Its gate: two golden towers and an arch, at the edge of the cliff.
  const gold = lambert(THREE, GOLD, { emissive: 0x2a1a00 }), stone = kit.matte(0xd8cfc0);
  for (const s of [-1, 1]) {
    mesh(new THREE.CylinderGeometry(.55, .7, 4.6, 10), stone, s * 2.6, 2.3, 0, 1, 1, 1, object);
    for (const h of [.4, 2.4, 4.4]) mesh(new THREE.CylinderGeometry(.74, .74, .22, 10), gold, s * 2.6, h, 0, 1, 1, 1, object);
    mesh(new THREE.ConeGeometry(.8, 1.3, 10), gold, s * 2.6, 5.3, 0, 1, 1, 1, object); mesh(round, gold, s * 2.6, 6.05, 0, .18, .18, .18, object);
  }
  mesh(new THREE.TorusGeometry(2.6, .2, 7, 22, Math.PI), gold, 0, 4.3, 0, 1, 1, 1, object);
  // Lights that travel along the bridge; a tap sends them faster and brighter.
  const count = 21, lights = createInstances(THREE, object, 'Bridge lights', new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), count);
  const react = createReaction(() => sound('rainbow'), { duration: 2.6 });
  let run = 0;
  const bifrost = {
    id: 'bifrost', object, hit: createHitBox(THREE, object, { y: 3, radius: 3.2, name: 'Bifrost hit area' }), onTap: react.onTap,
    update(dt) {
      const amount = react.step(dt > 0 ? dt : 0);
      if (dt > 0) run += dt * (.035 + .16 * amount);
      for (let i = 0; i < count; i++) {
        const k = (run + i / count) % 1, side = (i * 3 % 7) + .5, [px, py, pz] = [(side - 3.5) * wide, .12 + 9 * Math.sin(Math.PI * k * .8), k * 58];
        const size = (.1 + .16 * amount) * Math.sin(Math.PI * Math.min(1, k * 1.2 + .02));
        lights.put(i, [px, py + .28 + .1 * Math.sin(run * 60 + i), pz], Math.max(.001, size), [0, run * 20 + i, 0]);
      }
    },
    reset() { react.reset(); run = 0; bifrost.update(0); },
  };
  bifrost.update(0);
  return bifrost;
}

/** The tree of golden apples (Idun's, who keeps the gods young). */
function createAppleTree(THREE, scene, kit, sound) {
  const { mesh, round, matte } = kit, [x, z] = ASGARD.tree, object = addGroup(THREE, scene, 'Golden apple tree', x, 0, z);
  const bark = matte(0x80583a), gold = lambert(THREE, 0xffc93c, { emissive: 0x5a3800 });
  mesh(new THREE.CylinderGeometry(.24, .42, 2.3, 8), bark, 0, 1.1, 0, 1, 1, 1, object);
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; mesh(new THREE.ConeGeometry(.16, .8, 5).rotateX(Math.PI / 2), bark, Math.sin(a) * .5, .08, Math.cos(a) * .5, 1, 1, 1, object).rotation.y = a; }
  for (const [s, tilt] of [[-1, .7], [1, .8]]) mesh(new THREE.CylinderGeometry(.09, .16, 1.3, 6), bark, s * .42, 2.3, 0, 1, 1, 1, object).rotation.z = -s * tilt;
  const crown = addGroup(THREE, object, 'Apple crown', 0, 2.2, 0);
  const greens = [0x5f9f4a, 0x72b254, 0x4f8f46, 0x88c262];
  [[0, 1.25, 0, 1.15], [-.95, .75, .25, .85], [.95, .8, .1, .9], [.1, .75, .95, .85], [-.1, .7, -.95, .85], [.5, 1.7, -.2, .75], [-.55, 1.6, .2, .7]].forEach(([px, py, pz, s], i) => mesh(round, matte(greens[i % 4]), px, py, pz, s, s * .82, s, crown));
  const apples = [[-1.25, .35, .85], [.45, .15, 1.6], [1.55, .45, .55], [-.45, 1.05, 1.18], [.95, 1.4, .72], [-1.6, .7, -.2], [1.3, .3, -.9], [-.5, .2, -1.5], [.2, 2.1, .55]].map(([px, py, pz], i) => {
    const apple = addGroup(THREE, crown, 'Golden apple', px, py, pz);
    mesh(round, gold, 0, -.16, 0, .17, .165, .17, apple); mesh(round, matte(0x9acb5a), .07, .02, 0, .08, .025, .04, apple);
    return { apple, y: py, i };
  });
  const react = createReaction(() => sound('apple'));
  let time = 0, sway = 0;
  const tree = {
    id: 'apple-tree', object, hit: createHitBox(THREE, object, { y: 2.8, radius: 1.8, name: 'Apple tree hit area' }), onTap: react.onTap,
    update(dt) {
      const step = dt > 0 ? dt : 0, amount = react.step(step);
      time += step; sway += step * 5;
      crown.rotation.z = .015 * Math.sin(time * .9) + .06 * amount * Math.sin(sway); crown.rotation.x = .012 * Math.sin(time * .7 + 1);
      for (const { apple, y, i } of apples) { apple.position.y = y + .12 * amount * Math.sin(sway + i); apple.rotation.z = .1 * Math.sin(time * 1.3 + i) + .4 * amount * Math.sin(sway + i * .8); apple.scale.setScalar(1 + .28 * amount); }
    },
    reset() { react.reset(); time = sway = 0; tree.update(0); },
  };
  return tree;
}

/** A standing stone with a carved ribbon; its runes light up one after another. */
function createRuneStone(THREE, scene, kit, sound) {
  const { mesh, box, matte } = kit, [x, z] = ASGARD.rune, object = addGroup(THREE, scene, 'Rune stone', x, 0, z, Math.atan2(-x, -z));
  const outline = [[-.95, 0], [.95, 0], [1.02, 1.5], [.72, 2.45], [.05, 2.85], [-.66, 2.5], [-1, 1.6]].map(([u, v]) => new THREE.Vector2(u, v));
  mesh(new THREE.ExtrudeGeometry(new THREE.Shape(outline), { depth: .4, bevelEnabled: true, bevelSize: .07, bevelThickness: .08, bevelSegments: 1 }).translate(0, 0, -.2), matte(0xa29c98), 0, 0, 0, 1, 1, 1, object);
  mesh(new THREE.TorusGeometry(.72, .045, 5, 26, Math.PI * 1.5).rotateZ(-Math.PI * .25), matte(0xb8485a), 0, 1.45, .29, 1, 1.35, 1, object);
  for (const [px, pz, s] of [[-1.1, .3, .3], [1.15, .1, .36], [.6, .55, .2]]) mesh(kit.facet, matte(0x8f8a88), px, s * .5, pz, s, s * .8, s, object);
  // Five runes that spell his name: thurisaz, uruz and raido shapes in short strokes.
  const strokes = [[[0, 0, 0, .44], [.09, .06, -.7, .2], [.09, -.06, .7, .2]], [[-.08, 0, 0, .44], [.08, -.04, 0, .36], [0, .18, -1.1, .19]], [[-.07, 0, 0, .44], [.03, .13, -.8, .2], [.03, .01, .8, .18], [.05, -.13, .5, .22]]];
  const runes = [[0, 2.22, 0], [-.34, 1.75, 1], [.34, 1.75, 2], [-.3, 1.12, 0], [.3, 1.12, 1]].map(([px, py, kind]) => {
    const rune = addGroup(THREE, object, 'Rune', px, py, .3), material = lambert(THREE, 0x4d6c86, { emissive: 0x000000 });
    for (const [sx, sy, turn, length] of strokes[kind]) mesh(box, material, sx, sy, 0, .055, length, .04, rune).rotation.z = turn;
    return { rune, material };
  });
  const react = createReaction(() => sound('runes'), { duration: 2.6 }), light = new THREE.Color(0x7fd8ff);
  let time = 0, wave = 0;
  const stone = {
    id: 'rune-stone', object, hit: createHitBox(THREE, object, { y: 1.5, radius: 1.35, name: 'Rune stone hit area' }), onTap: react.onTap,
    update(dt) {
      const step = dt > 0 ? dt : 0, amount = react.step(step);
      time += step; wave += step * 4.4;
      runes.forEach(({ rune, material }, i) => { const shine = .12 + .1 * Math.sin(time * 1.2 + i) + amount * (.55 + .4 * Math.sin(wave - i * .9)); material.emissive.copy(light).multiplyScalar(Math.max(0, shine)); rune.scale.setScalar(1 + .16 * amount * Math.max(0, Math.sin(wave - i * .9))); });
    },
    reset() { react.reset(); time = wave = 0; stone.update(0); },
  };
  stone.update(0);
  return stone;
}

/** A great curved horn on a wooden stand; it lifts and blows golden rings of sound. */
function createHorn(THREE, scene, kit, sound) {
  const { mesh, box, matte } = kit, [x, z] = ASGARD.horn, object = addGroup(THREE, scene, 'Great horn', x, 0, z, Math.atan2(-x, -z) - .5);
  const wood = matte(0x7a5232), gold = lambert(THREE, GOLD, { emissive: 0x2a1a00 }), bone = matte(0xf0e2c4);
  for (const s of [-1, 1]) { mesh(box, wood, s * .5, .55, 0, .13, 1.1, .13, object); mesh(box, wood, s * .5, .07, 0, .2, .14, .8, object); mesh(box, wood, s * .5, 1.16, 0, .16, .14, .34, object); }
  mesh(box, wood, 0, .5, 0, 1, .12, .1, object);
  const horn = addGroup(THREE, object, 'Horn', 0, 1.3, 0), points = [], N = 9;
  for (let i = 0; i <= N; i++) { const k = i / N; points.push([-1.05 + 2 * k, .34 * (2 * k - .9) ** 2 - .06, .07 + .24 * k * k]); }
  for (let i = 0; i < N; i++) {
    const [ax, ay, ar] = points[i], [bx, by, br] = points[i + 1];
    mesh(new THREE.CylinderGeometry(br, ar, Math.hypot(bx - ax, by - ay) * 1.12, 10), i === 2 || i === 6 ? gold : bone, (ax + bx) / 2, (ay + by) / 2, 0, 1, 1, 1, horn).rotation.z = Math.atan2(by - ay, bx - ax) - Math.PI / 2;
  }
  const [mx, my] = points[N], tilt = Math.atan2(my - points[N - 1][1], mx - points[N - 1][0]) - Math.PI / 2;
  mesh(new THREE.TorusGeometry(.32, .045, 6, 18).rotateX(Math.PI / 2), gold, mx, my, 0, 1, 1, 1, horn).rotation.z = tilt;
  mesh(new THREE.CylinderGeometry(.29, .29, .03, 12), matte(0x5a3a26), mx - .02, my - .03, 0, 1, 1, 1, horn).rotation.z = tilt;
  const rings = [0, 1, 2].map(i => { const ring = addGroup(THREE, horn, 'Sound ring', mx, my, 0); mesh(new THREE.TorusGeometry(.34, .022, 5, 20).rotateX(Math.PI / 2), gold, 0, 0, 0, 1, 1, 1, ring); ring.rotation.z = tilt; return { ring, i }; });
  const out = [-Math.sin(tilt), Math.cos(tilt)], react = createReaction(() => sound('horn'), { duration: 2.6 });
  let wave = 0;
  const great = {
    id: 'great-horn', object, hit: createHitBox(THREE, object, { y: 1.1, radius: 1.05, name: 'Horn hit area' }), onTap: react.onTap,
    update(dt) {
      const step = dt > 0 ? dt : 0, amount = react.step(step);
      wave += step * .8;
      horn.position.y = 1.3 + .14 * amount; horn.rotation.z = .2 * amount;
      for (const { ring, i } of rings) { const k = (wave + i / 3) % 1, size = amount * Math.sin(Math.PI * k); ring.visible = size > .02; ring.scale.setScalar(Math.max(.02, size * (.8 + k))); ring.position.set(mx + out[0] * k * 1.5, my + out[1] * k * 1.5, 0); }
    },
    reset() { react.reset(); wave = 0; great.update(0); },
  };
  great.update(0);
  return great;
}

/** Everything of Asgard that stands round the ring. `targets` are its tappable things. */
export function createAsgard(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, round, box, matte } = kit, A = ASGARD, gold = lambert(THREE, GOLD, { emissive: 0x2a1a00 }), stone = matte(0xcfc6b8);
  scene.add(createPatternGround(THREE, {
    size: 64, segments: 146, tint: groundTint, jitter: .22, name: 'Asgard ground', smooth: (x, z) => Math.hypot(x, z) < A.arena || (z < 0 && Math.abs(x) < 2),
    height: (x, z) => { const r = reach(x, z); return r < A.edge ? 0 : -1.5 * (r - A.edge) - .8 * hash2(Math.round(x), Math.round(z)); },
  }));
  createHall(THREE, scene, { x: A.hall.x, z: A.hall.z });
  for (const [x, z, yaw, scale] of A.halls) createHall(THREE, scene, { x, z, yaw, scale, detail: false });

  // Low kerb stones round the ring, with a gap for the road to the hall.
  const kerb = createInstances(THREE, scene, 'Kerb stones', new THREE.BoxGeometry(1, 1, 1), lambert(THREE, 0xffffff), 34);
  for (let i = 0; i < 34; i++) { const a = (i + .5 - 17) / 34 * (TAU - .56), r = 7.35; kerb.put(i, [Math.sin(a) * r, .12, Math.cos(a) * r], [1.02 + .1 * hash2(i, 1), .26 + .08 * hash2(i, 2), .42], [0, a, 0]); kerb.color(i, pickTone([0xb8ae9e, 0xc6bcab, 0xaaa193], hash2(i, 3))); }

  // Six tall pillars with golden bands, each with a banner that moves in the wind.
  const flags = [0x2b7d88, 0xb8485a, 0xd99a2e, 0x2b7d88, 0xb8485a, 0xd99a2e];
  const banners = A.pillars.map(([x, z], i) => {
    const pillar = addGroup(THREE, scene, 'Carved pillar', x, 0, z, Math.atan2(-x, -z));
    mesh(new THREE.CylinderGeometry(.42, .52, 5, 10), stone, 0, 2.5, 0, 1, 1, 1, pillar);
    mesh(new THREE.CylinderGeometry(.74, .84, .4, 10), matte(0xb8ae9e), 0, .2, 0, 1, 1, 1, pillar);
    for (const h of [.55, 1.9, 4.75]) mesh(new THREE.CylinderGeometry(.53, .55, .16, 10), gold, 0, h, 0, 1, 1, 1, pillar);
    mesh(new THREE.ConeGeometry(.62, .7, 10), gold, 0, 5.35, 0, 1, 1, 1, pillar); mesh(round, gold, 0, 5.8, 0, .17, .17, .17, pillar);
    mesh(box, gold, 0, 4.42, .62, 1.3, .08, .08, pillar);
    let link = addGroup(THREE, pillar, 'Banner', 0, 4.4, .64);
    const links = [];
    for (let k = 0; k < 4; k++) {
      if (k) link = addGroup(THREE, link, 'Banner link', 0, -.52, 0);
      mesh(box, matte(flags[i]), 0, -.26, 0, 1.1, .53, .03, link); for (const s of [-1, 1]) mesh(box, matte(0xf3dfa8), s * .5, -.26, .004, .08, .53, .034, link);
      if (k === 1) { mesh(new THREE.TorusGeometry(.24, .04, 5, 16), matte(0xf3dfa8), 0, -.26, .03, 1, 1, 1, link); mesh(box, matte(0xf3dfa8), 0, -.2, .03, .3, .13, .04, link); mesh(box, matte(0xf3dfa8), 0, -.32, .03, .06, .2, .04, link); }
      links.push(link);
    }
    return links;
  });

  // Two fire bowls at the hall's steps, with small calm flames.
  const fire = lambert(THREE, 0xffa43a, { emissive: 0xb84a00 }), core = lambert(THREE, 0xffe07a, { emissive: 0xc88a10 });
  const flames = [-1, 1].map(s => {
    const bowl = addGroup(THREE, scene, 'Fire bowl', s * 2.9, 0, -11.2);
    mesh(new THREE.CylinderGeometry(.12, .3, 1, 8), stone, 0, .5, 0, 1, 1, 1, bowl); mesh(new THREE.CylinderGeometry(.56, .28, .36, 10), gold, 0, 1.15, 0, 1, 1, 1, bowl);
    const flame = addGroup(THREE, bowl, 'Bowl flame', 0, 1.3, 0);
    for (const [px, pz, h] of [[0, 0, .8], [-.2, .1, .55], [.2, .05, .6], [0, -.2, .5]]) mesh(new THREE.ConeGeometry(.2, h, 6), fire, px, h / 2, pz, 1, 1, 1, flame);
    mesh(new THREE.ConeGeometry(.12, .55, 6), core, 0, .3, .14, 1, 1, 1, flame);
    return flame;
  });

  // Snowy peaks that rise from the clouds, trees on the rim, flowers and grass (instanced).
  const peaks = [[-52, -40, 26, 24], [-30, -62, 32, 30], [8, -70, 26, 26], [-68, 4, 24, 20], [-44, 48, 22, 18], [30, 58, 26, 24], [64, 28, 24, 20], [-10, 70, 20, 16]];
  const rock = createInstances(THREE, scene, 'Peaks', new THREE.ConeGeometry(.5, 1, 7), lambert(THREE, 0x8fa0b8), peaks.length), snow = createInstances(THREE, scene, 'Snow caps', new THREE.ConeGeometry(.5, 1, 7), lambert(THREE, 0xffffff, { emissive: 0x30363c }), peaks.length);
  peaks.forEach(([x, z, w, h], i) => { rock.put(i, [x, h / 2 - 9, z], [w, h, w], [0, i, 0]); snow.put(i, [x, h - 9 - h * .19, z], [w * .42, h * .4, w * .42], [0, i, 0]); });
  const firs = [];
  for (let i = 0; i < 46; i++) { const a = i * 2.39996, r = 16 + 4 * hash2(i, 5), x = Math.sin(a) * r, z = Math.cos(a) * r; if (asgardGround(x, z) > 0 || (Math.abs(x) < 9 && z < -9) || Math.hypot(x - A.bridge.x, z - A.bridge.z) < 5 || A.halls.some(([hx, hz]) => Math.hypot(x - hx, z - hz) < 3.4) || A.pillars.some(([hx, hz]) => Math.hypot(x - hx, z - hz) < 1.9)) continue; firs.push([x, z, .8 + .5 * hash2(i, 9)]); }
  const cone = new THREE.ConeGeometry(.5, 1, 7), needles = createInstances(THREE, scene, 'Fir trees', cone, lambert(THREE, 0xffffff), firs.length * 3), trunks = createInstances(THREE, scene, 'Fir trunks', new THREE.CylinderGeometry(.12, .16, .7, 6), lambert(THREE, 0x7a5232), firs.length);
  firs.forEach(([x, z, s], i) => { trunks.put(i, [x, .3 * s, z], s); for (let k = 0; k < 3; k++) { needles.put(i * 3 + k, [x, (1.05 + k * .72) * s, z], [(2 - k * .5) * s, 1.3 * s, (2 - k * .5) * s], [0, i + k, 0]); needles.color(i * 3 + k, pickTone([0x3f7a52, 0x4c8a5a, 0x5a9a62], (k + hash2(i, 2)) / 3)); } });
  const spots = [];
  for (let i = 0; spots.length < 150 && i < 600; i++) { const a = i * 2.39996 + 1, r = 8.1 + 12 * Math.sqrt(hash2(i, 11)), x = Math.sin(a) * r, z = Math.cos(a) * r; if (r < 20.3 && !(Math.abs(x) < 2.4 && z < 0) && asgardGround(x, z) < 4) spots.push([x, z, hash2(i, 7)]); }
  const petals = createInstances(THREE, scene, 'Flowers', new THREE.ConeGeometry(.13, .12, 5).rotateX(Math.PI), lambert(THREE, 0xffffff, { emissive: 0x181818 }), spots.length), blades = createInstances(THREE, scene, 'Grass', new THREE.ConeGeometry(.05, .4, 3), lambert(THREE, 0xffffff), spots.length * 2);
  spots.forEach(([x, z, h], i) => { petals.put(i, [x, .34, z], .8 + h * .6, [.2, h * 6, 0]); petals.color(i, pickTone([0xffffff, 0xf7d25a, 0xe87f9a, 0x8fb4ee, 0xf2a45a], h)); for (const k of [0, 1]) { blades.put(i * 2 + k, [x + (k ? .07 : 0), .16, z + (k ? .05 : 0)], .8 + h * .5, [k ? .25 : 0, h * 6, k ? .2 : 0]); blades.color(i * 2 + k, k ? 0x5c9a48 : 0x74ae56); } });

  // A weapon rack without blades (round shields and practice staffs), barrels and hay.
  const rack = addGroup(THREE, scene, 'Shield rack', -5.2, 0, -9.4, .5), wood = matte(0x7a5232);
  for (const s of [-1, 1]) mesh(box, wood, s * 1.3, .7, 0, .13, 1.4, .13, rack); for (const h of [.45, 1.25]) mesh(box, wood, 0, h, 0, 2.8, .1, .1, rack);
  [0x2b7d88, 0xd99a2e, 0xb8485a].forEach((color, i) => { const px = (i - 1) * .86; mesh(new THREE.CylinderGeometry(.4, .4, .08, 14).rotateX(Math.PI / 2), matte(color), px, .85, .13, 1, 1, 1, rack); mesh(new THREE.TorusGeometry(.4, .045, 5, 16), gold, px, .85, .15, 1, 1, 1, rack); mesh(round, gold, px, .85, .19, .11, .11, .08, rack); });
  const store = addGroup(THREE, scene, 'Barrels and hay', 5.4, 0, -9.6, -.4);
  for (const [px, pz, s] of [[0, 0, 1], [.95, .2, .85], [.4, .85, .75]]) { mesh(new THREE.CylinderGeometry(.42 * s, .42 * s, .95 * s, 10), wood, px, .48 * s, pz, 1, 1, 1, store); for (const h of [.2, .75]) mesh(new THREE.CylinderGeometry(.44 * s, .44 * s, .07, 10), matte(0x5a5c66), px, h * s, pz, 1, 1, 1, store); mesh(new THREE.CylinderGeometry(.36 * s, .36 * s, .03, 10), matte(0xa06a3c), px, .97 * s, pz, 1, 1, 1, store); }
  const hay = addGroup(THREE, scene, 'Hay for the goats', -6.4, 0, 2.2); for (const [px, py, pz, s] of [[0, .2, 0, .55], [.4, .16, .2, .4], [-.35, .15, .25, .42], [.05, .48, .05, .34]]) mesh(round, matte(s > .5 ? 0xe2c264 : 0xeed07a), px, py, pz, s, s * .6, s, hay);

  const things = [createBifrost(THREE, scene, kit, sound), createAppleTree(THREE, scene, kit, sound), createRuneStone(THREE, scene, kit, sound), createHorn(THREE, scene, kit, sound)];
  let time = 0;
  const asgard = {
    targets: things,
    update(dt) {
      if (dt > 0) time += dt;
      banners.forEach((links, i) => links.forEach((link, k) => { link.rotation.x = -.05 - .07 * Math.sin(time * 1.7 - k * .8 + i * 1.3) - (k ? 0 : .06); }));
      flames.forEach((flame, i) => { flame.scale.set(1 + .06 * Math.sin(time * 4.6 + i), 1 + .14 * Math.sin(time * 5.7 + i * 2), 1 + .06 * Math.sin(time * 4 + i)); flame.rotation.y = .2 * Math.sin(time * 1.4 + i); });
      for (const thing of things) thing.update(dt);
    },
    reset() { time = 0; for (const thing of things) thing.reset(); asgard.update(0); },
  };
  asgard.update(0);
  return asgard;
}

/**
 * A practice stack: three stones and a painted shield on top. `knock()` sends them hopping
 * apart; they rest a moment and jump back into place, the lowest first (Asgard's magic).
 */
export const STACK_TIME = 4.6;
export function createStoneStack(THREE, scene, kit, { id, x, z, sound = () => {} }) {
  const { mesh, matte } = kit, object = addGroup(THREE, scene, 'Practice stones', x, 0, z, Math.atan2(-x, -z));
  const gold = lambert(THREE, GOLD, { emissive: 0x2a1a00 }), away = Math.sign(x) || 1;
  // [radius, height, resting y, landing place x, z (behind the stack), landing yaw]
  const parts = [[.66, .52, .26, away * .2, -.35, .5], [.54, .44, .74, -1.25, -.75, -1.6], [.44, .38, 1.15, 1.2, -.95, 1.9]].map(([r, h, y, lx, lz, spin], i) => {
    const stone = addGroup(THREE, object, 'Practice stone', 0, y, 0);
    mesh(new THREE.CylinderGeometry(r * .88, r, h, 8), matte([0x9c9690, 0xb0a89e, 0xc0b8ac][i]), 0, 0, 0, 1, 1, 1, stone).rotation.y = i * .7;
    mesh(new THREE.CylinderGeometry(r * .97, r * .97, .07, 8), i % 2 ? gold : matte(0x2b7d88), 0, 0, 0, 1, 1, 1, stone).rotation.y = i * .7;
    return { stone, y, low: h / 2, lx, lz, spin, i };
  });
  const shield = addGroup(THREE, object, 'Target shield', 0, 1.72, 0);
  const disc = (r, h, material, at) => mesh(new THREE.CylinderGeometry(r, r, h, 18).rotateX(Math.PI / 2), material, 0, 0, at, 1, 1, 1, shield);
  disc(.44, .1, matte(0xf3e4c4), 0); disc(.33, .03, matte(0xb8485a), .06); disc(.2, .03, matte(0xf3e4c4), .08); disc(.09, .05, gold, .1);
  mesh(new THREE.TorusGeometry(.44, .04, 5, 20), gold, 0, 0, 0, 1, 1, 1, shield);
  parts.push({ stone: shield, y: 1.72, low: .1, lx: -away * .5, lz: -1.75, spin: 1.2, flat: -Math.PI / 2, i: 3 });
  let t = -1, jiggle = 0, phase = 0;
  const stack = {
    id, object, x, z, hit: createHitBox(THREE, object, { y: 1, radius: 1, name: 'Practice stones hit area' }),
    get busy() { return t >= 0; },
    /** Down (or, when they are already down, a little dance on the spot). */
    knock() { if (t < 0) t = 0; else jiggle = 1; sound('knock'); },
    onTap() { stack.knock(); },
    update(dt) {
      const step = dt > 0 ? dt : 0;
      if (t >= 0) { const before = t; t += step; if (before < 2.5 && t >= 2.5) sound('stack'); if (t >= STACK_TIME) t = -1; }
      jiggle = Math.max(0, jiggle - step / 1.6); phase += step * 9;
      for (const { stone, y, low, lx, lz, spin, flat = 0, i } of parts) {
        const start = (3 - i) * .06, down = t < 0 ? 0 : (t - start) / .95, back = t < 0 ? 1 : (t - 2.5 - i * .36) / .85;
        const out = back > 0 ? 1 - ease(back) : ease(down);
        const lift = back > 0 ? arc(back, .7) : arc(down, .55 + i * .12);
        stone.position.set(lx * out, y + (low - y) * out + lift + .12 * jiggle * Math.sin(phase + i) ** 2 * Math.sin(Math.PI * jiggle), lz * out);
        stone.rotation.set(flat * out, spin * out, 0);
      }
    },
    reset() { t = -1; jiggle = phase = 0; stack.update(0); },
  };
  stack.update(0);
  return stack;
}
