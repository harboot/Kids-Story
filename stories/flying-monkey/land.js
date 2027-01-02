import { addGroup } from '../../core/geometry.js';
import { createGreenery } from '../../core/greenery.js';
import { createPainter } from '../../core/painter.js';
import { addSkyDome, addStars } from '../../core/sky-dome.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { createGroundMesh, distanceToPath, hash2, waves } from '../../core/terrain.js';
import { hold } from '../../core/story-timeline.js';

// The country of the story: sky, rolling ground, water and woods of every scene, and the things that
// grow in it (climbing trees, rocks, flowers, butterflies). Everything still is painted into few meshes.
const TAU = Math.PI * 2;
export const LIGHTS = Object.freeze({
  morning: { sky: 0xcdeaf2, fog: [34, 120], fogColor: 0xd2e8dc, hemisphere: [0xfff6de, 0x7d9a62, 2.15], sun: { color: 0xffedc4, intensity: 2.2, position: [6, 12, 8] } },
  noon: { sky: 0xbfe6f6, fog: [38, 130], fogColor: 0xcfe9ee, hemisphere: [0xfffaea, 0x86a46c, 2.3], sun: { color: 0xfff6dc, intensity: 2.3, position: [-5, 14, 7] } },
  dusk: { sky: 0xf2c8a4, fog: [30, 110], fogColor: 0xe6b8a8, hemisphere: [0xffe2c4, 0x7c7a74, 1.95], sun: { color: 0xffc07a, intensity: 2.0, position: [-9, 9, 7] } },
  night: { sky: 0x1c2f5c, fog: [30, 115], fogColor: 0x2a4270, hemisphere: [0xb4caff, 0x3c5a5c, 2.0], sun: { color: 0xd4e0ff, intensity: 1.75, position: [5, 13, 7] } },
});
const SKIES = { morning: { top: 0x6fb9e4, horizon: 0xf6efd0, sun: { direction: [.45, .5, -.6], color: 0xfff2c0, size: 5 } }, noon: { top: 0x58b0ea, horizon: 0xdff3f2, sun: { direction: [-.4, .75, -.5], color: 0xfffbe0, size: 4.4 } },
  dusk: { top: 0x6a78b8, horizon: 0xffc48c, sun: { direction: [-.6, .2, -.75], color: 0xffe2a0, glow: 0xffb070, size: 7 } }, night: { top: 0x101f4a, horizon: 0x4a649c, sun: { direction: [.35, .5, -.75], color: 0xfdf6da, glow: 0xa9c0f4, size: 6.5 } } };
const SEASON = { morning: 'day', noon: 'day', dusk: 'dawn', night: 'night' };
const GROUNDS = { morning: [0x86b552, 0x79a94a, 0x94c05e, 0xcbbf80], noon: [0x7fb950, 0x72ab48, 0x92c65c, 0xd6c98a], dusk: [0x8fa556, 0x82984e, 0xa4b064, 0xc9ab78], night: [0x3c7358, 0x356850, 0x468264, 0x6c8478] };
export const WATERS = { morning: 0x6cc4dc, noon: 0x58bce4, dusk: 0xb49cc0, night: 0x3c62a4 };
const ramp = (r, from, to) => { const k = Math.max(0, Math.min(1, (r - from) / (to - from))); return k * k * (3 - 2 * k); };
/** Flat in the middle, soft hills farther out. */
export const rolling = (x, z, from = 12, rise = 3.4) => ramp(Math.hypot(x, z), from, from + 26) * rise * (.25 + 1.3 * waves(x, z, 1.3));

/** A bent, tapering branch through `points` ([x, y, z]) with a radius at each. */
export function bough(THREE, points, radii, sides = 8) {
  const at = [], index = [], dir = new THREE.Vector3(), side = new THREE.Vector3(), up = new THREE.Vector3(), v = points.map(p => new THREE.Vector3(...p));
  v.forEach((p, i) => {
    dir.copy(v[Math.min(i + 1, v.length - 1)]).sub(v[Math.max(0, i - 1)]).normalize();
    side.set(0, 0, 1).cross(dir); if (side.length() < .1) side.set(1, 0, 0).cross(dir); side.normalize(); up.copy(dir).cross(side);
    for (let k = 0; k < sides; k++) { const a = k / sides * TAU, r = radii[i]; at.push(p.x + (side.x * Math.cos(a) + up.x * Math.sin(a)) * r, p.y + (side.y * Math.cos(a) + up.y * Math.sin(a)) * r, p.z + (side.z * Math.cos(a) + up.z * Math.sin(a)) * r); }
  });
  const n = v.length;
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < sides; k++) { const a = i * sides + k, b = i * sides + (k + 1) % sides; index.push(a, b, a + sides, b, b + sides, a + sides); }
  for (const [ring, turned] of [[0, true], [n - 1, false]]) { const c = at.length / 3; at.push(v[ring].x, v[ring].y, v[ring].z); for (let k = 0; k < sides; k++) { const a = ring * sides + k, b = ring * sides + (k + 1) % sides; index.push(...(turned ? [c, b, a] : [c, a, b])); } }
  const shape = new THREE.BufferGeometry(); shape.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); shape.setIndex(index); shape.computeVertexNormals();
  return shape;
}
/** One painted, faceted mesh: `draw(paint, ball, { bough })`. */
export function painted(THREE, parent, name, draw, options = {}) { const paint = createPainter(THREE); draw(paint, painted.ball ??= new THREE.IcosahedronGeometry(1, 1)); return paint.mesh(name, parent, { flatShading: true, ...options }); }

/**
 * Sky, ground and woods. `height(x, z)` shapes the ground, `open(x, z)` says where grass may grow,
 * `trees(x, z)` where the woods stand, `path` a trodden line, `tint(x, z, r)` may give its own colour.
 */
export function createLand(THREE, scene, { time = 'morning', height = rolling, open = () => true, trees = () => true, tint, path, size = 190, clouds = 9, cloudY = 24, greenery = {} } = {}) {
  const [a, b, c, dirt] = GROUNDS[time], night = time === 'night';
  addSkyDome(THREE, scene, { ...SKIES[time], radius: 145 });
  let stars = null;
  if (night) { stars = addStars(THREE, scene, { count: 240, radius: 138 }); stars.material.opacity = .95; }
  const ground = createGroundMesh(THREE, { size: [size, size], segments: [110, 110], height, name: 'Ground', tint(x, z, color) {
    const own = tint?.(x, z, Math.hypot(x, z)); if (own !== undefined && own !== null) return color.setHex(own);
    if (path && distanceToPath(path, x, z) < .95 + .35 * hash2(x, z)) return color.setHex(dirt);
    const w = waves(x, z, 1.5), h = hash2(x, z); return color.setHex(w > .6 ? c : h > .55 ? a : b);
  } });
  scene.add(ground);
  const woods = createGreenery(THREE, scene, { season: SEASON[time], open: (x, z) => open(x, z) && !(path && distanceToPath(path, x, z) < 1.2), trees, height, count: 230, ...greenery });
  if (clouds) painted(THREE, scene, 'Sky clouds', (p, ball) => {
    const light = night ? 0x6c82b4 : time === 'dusk' ? 0xffdcc0 : 0xffffff, under = night ? 0x50659a : time === 'dusk' ? 0xe8b0a8 : 0xdcebf4;
    for (let i = 0; i < clouds; i++) { const t = i * 2.4 + .7, r = 58 + 16 * hash2(i, 3), y = cloudY + 9 * hash2(i, 8); for (let j = 0; j < 5; j++) p.add(ball, (x, py) => (py < -.2 ? under : light), { at: [Math.cos(t) * r + (j - 2) * 2.9 * Math.sin(t), y + .9 * Math.sin(j * 1.9), Math.sin(t) * r - (j - 2) * 2.9 * Math.cos(t)], scale: [3.6 - .7 * Math.abs(j - 2), 2 - .4 * Math.abs(j - 2), 3 - .5 * Math.abs(j - 2)] }); }
  }, { fog: false });
  return { ground, woods, stars, height };
}

/** Water that breathes: a flat sheet at `y` (a `round` pond, or a ribbon along `line`). */
export function createWater(THREE, scene, { time = 'morning', y = 0, round, line, width = 2.4, name = 'Water', color = WATERS[time] }) {
  let shape;
  if (round) shape = new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2).scale(round[0], 1, round[1] ?? round[0]);
  else {
    const at = [], index = [];
    line.forEach(([x, z], i) => { const [ax, az] = line[Math.max(0, i - 1)], [bx, bz] = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / l, nz = (bx - ax) / l; at.push(x + nx * width, 0, z + nz * width, x - nx * width, 0, z - nz * width); if (i) { const k = i * 2; index.push(k - 2, k, k - 1, k - 1, k, k + 1); } });
    shape = new THREE.BufferGeometry(); shape.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); shape.setIndex(index); shape.computeVertexNormals();
  }
  const mesh = new THREE.Mesh(shape, new THREE.MeshPhongMaterial({ color, emissive: time === 'night' ? 0x16284e : 0x1a4a5c, specular: 0xffffff, shininess: 70, side: THREE.DoubleSide, transparent: true, opacity: .9 }));
  mesh.name = name; mesh.position.set(round?.[2] ?? 0, y, round?.[3] ?? 0); scene.add(mesh);
  return mesh;
}

const GREENS = { day: [0x3f7a35, 0x5f9f40, 0x93c455], night: [0x25503f, 0x34705a, 0x5a9a80], dusk: [0x56743a, 0x7c9a48, 0xbcb85c] };
/**
 * A tree to climb. `boughs` are [points, radii] in its own space, `crown` blobs [x, y, z, r], `fruit`
 * spots [x, y, z]. A tap rustles the crown (`grove` of colours by `time`).
 */
export function createClimbTree(THREE, scene, { id, name, x, z, y = 0, boughs, crown, fruit = [], roots = .6, time = 'day', bark = 0x8a6242, old = 0x6a4830, fruitColor = [0xf4b53c, 0xe98f2c], hitY = 2, hitR = .78, sound = () => {}, phase = 0 }) {
  const object = addGroup(THREE, scene, name, x, y, z), greens = GREENS[time];
  painted(THREE, object, 'Trunk', (p, ball) => {
    for (const [points, radii] of boughs) p.add(bough(THREE, points, radii, 9), (px, py, pz) => (hash2(Math.round(px * 7), Math.round(py * 5 + pz * 7)) > .6 ? old : bark));
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + .3; p.add(bough(THREE, [[Math.cos(a) * roots * .5, roots * 1.1, Math.sin(a) * roots * .5], [Math.cos(a) * roots * 1.05, roots * .32, Math.sin(a) * roots * 1.05], [Math.cos(a) * roots * 2, -.06, Math.sin(a) * roots * 2]], [roots * .4, roots * .32, roots * .08], 6), i % 2 ? bark : old); }
  });
  const leaves = addGroup(THREE, object, 'Leaf crown', 0, crown[0][1], 0);
  painted(THREE, leaves, 'Leaves', (p, ball) => {
    crown.forEach(([cx, cy, cz, r], i) => {
      p.add(ball, (px, py) => greens[py < -.3 ? 0 : py < .42 ? 1 : 2], { at: [cx, cy - crown[0][1], cz], turn: [i * 1.3, i * 2.1, 0], scale: [r, r * .76, r] });
      for (let k = 0; k < 7; k++) { const a = k * 2.4 + i, up = -.35 + .75 * hash2(k, i), out = Math.sqrt(1 - up * up) * r * 1.02; p.add(ball, greens[(k + i) % 3], { at: [cx + Math.cos(a) * out, cy - crown[0][1] + up * r * .76, cz + Math.sin(a) * out], turn: [.7, -a + Math.PI / 2, 0], scale: [.13, .045, .34] }); }
    });
    fruit.forEach(([fx, fy, fz], i) => { p.add(ball, 0x6a4830, { at: [fx, fy + .3 - crown[0][1], fz], scale: [.018, .16, .018] }); p.add(ball, fruitColor[i % fruitColor.length], { at: [fx, fy - crown[0][1], fz], turn: [0, 0, .2], scale: [.16, .22, .15] }); });
  });
  let time_ = phase, shake = 0, want = 0;
  const rustle = createTapReaction({ duration: 2.2, apply(p) { want = hold(p * 2.2, [0, 1.3], .5); }, rest() { want = 0; } });
  return { id, name, object, hit: createHitBox(THREE, object, { y: hitY, radius: hitR }), busy: false, onTap() { rustle.trigger(); sound('leaves'); },
    update(dt) { time_ += dt; rustle.update(dt); shake += Math.max(-dt * 2, Math.min(dt * 2, want - shake)); leaves.rotation.set(.01 * Math.cos(time_ * .9), 0, .012 * Math.sin(time_ * 1.3) + .04 * shake * Math.sin(time_ * 5)); },
    reset() { time_ = phase; shake = want = 0; rustle.reset(); leaves.rotation.set(0, 0, 0); } };
}

/** Still things close by, in one mesh: stones, mushrooms, big-leaved plants, flowers at [x, z, size]. */
export function addUndergrowth(THREE, scene, { time = 'morning', height = () => 0, stones = [], plants = [], mushrooms = [], blooms = [] }) {
  const night = time === 'night', greens = night ? [0x2f6a54, 0x3f8466, 0x56a080] : [0x4a8f3e, 0x68ad48, 0x94c95c], grey = night ? [0x58688c, 0x6c7ca0] : [0xa4a69c, 0xbcbdb0];
  return painted(THREE, scene, 'Undergrowth', (p, ball) => {
    for (const [x, z, s] of stones) p.add(ball, (px, py) => (py > .35 ? grey[1] : grey[0]), { at: [x, height(x, z) + s * .25, z], turn: [x, z * 2, .2], scale: [s, s * .62, s * .82] });
    for (const [x, z, s] of plants) for (let k = 0; k < 9; k++) { const a = k * 2.4 + x, lean = .35 + .07 * k, l = s * (.62 + .25 * hash2(k, x)); p.add(ball, (px, py) => (py > .2 ? greens[2] : greens[k % 2]), { at: [x + Math.sin(a) * Math.sin(lean) * l, height(x, z) + Math.cos(lean) * l, z + Math.cos(a) * Math.sin(lean) * l], turn: [lean, a, 0], scale: [l * .24, l, l * .07] }); }
    for (const [x, z, s] of mushrooms) { const y = height(x, z); p.add(ball, 0xf6ead2, { at: [x, y + s * .3, z], scale: [s * .16, s * .36, s * .16] }); p.add(ball, (px, py) => (py < -.1 ? 0xf6dcc0 : night ? 0x7ad4e0 : 0xe2574a), { at: [x, y + s * .62, z], scale: [s * .42, s * .27, s * .42] }); for (let k = 0; k < 5; k++) p.add(ball, 0xffffff, { at: [x + Math.cos(k * 1.3) * s * .26, y + s * .8, z + Math.sin(k * 1.3) * s * .26], scale: [s * .06, s * .04, s * .06] }); }
    for (const [x, z, s, color = 0xff9ac0] of blooms) { const y = height(x, z); p.add(ball, greens[1], { at: [x, y + s * .4, z], scale: [s * .05, s * .45, s * .05] }); for (let k = 0; k < 6; k++) p.add(ball, color, { at: [x + Math.cos(k * TAU / 6) * s * .22, y + s * .85, z + Math.sin(k * TAU / 6) * s * .22], turn: [0, -k * TAU / 6, .35], scale: [s * .2, s * .07, s * .13] }); p.add(ball, 0xffd75a, { at: [x, y + s * .89, z], scale: [s * .12, s * .1, s * .12] }); }
  });
}

/** Butterflies (or, by night, moths of light) dancing round (x, y, z); a tap makes them whirl up. */
export function createButterflies(THREE, scene, { id = 'butterflies', x, y = 1.3, z, count = 5, colors = [0xff8a5c, 0x6ab8f4, 0xffd24a, 0xd48af0], spread = 1, sound = () => {} }) {
  const object = addGroup(THREE, scene, 'Butterflies', x, y, z), pane = new THREE.CircleGeometry(.15, 7).scale(.85, 1.15, 1).rotateX(-Math.PI / 2).translate(.13, 0, 0);
  const list = Array.from({ length: count }, (_, i) => { const fly = addGroup(THREE, object, 'Butterfly'), skin = new THREE.MeshLambertMaterial({ color: colors[i % colors.length], emissive: colors[i % colors.length], emissiveIntensity: .25, side: THREE.DoubleSide }); const wings = [1, -1].map(s => { const wing = addGroup(THREE, fly, 'Butterfly wing'), mesh = new THREE.Mesh(pane, skin); mesh.name = 'Wing pane'; mesh.scale.x = s; wing.add(mesh); return { s, wing }; }); return { fly, wings }; });
  let time = 0, lift = 0, want = 0;
  const tap = createTapReaction({ duration: 2.4, apply(p) { want = hold(p * 2.4, [0, 1.5], .6); }, rest() { want = 0; } });
  const place = () => list.forEach(({ fly, wings }, i) => { const a = time * (.55 + .07 * i) + i * 1.9, r = spread * (.55 + .3 * Math.sin(time * .7 + i)); fly.position.set(Math.cos(a) * r, .35 * Math.sin(time * 1.3 + i * 2) + lift * (.7 + .15 * i), Math.sin(a) * r); fly.rotation.set(0, -a, 0); for (const { s, wing } of wings) wing.rotation.z = s * (.55 + .6 * Math.sin(time * 6.2 + i)); });
  return { id, name: 'Butterflies', object, hit: createHitBox(THREE, object, { radius: .9 * spread }), busy: false, onTap() { tap.trigger(); sound('flutter'); },
    update(dt) { time += dt; tap.update(dt); lift += Math.max(-dt * 1.6, Math.min(dt * 1.6, want - lift)); place(); }, reset() { time = lift = want = 0; tap.reset(); place(); } };
}

/** Any thing that answers a tap: `move(w, t)` with w from 0 to 1 and back, t its own running time. */
export function createThing(THREE, { id, name = id, object, radius = .7, y = .3, seconds = 2, cue, sound = () => {}, move = () => {} }) {
  let time = 0, w = 0, want = 0;
  const tap = createTapReaction({ duration: seconds, apply(p) { want = hold(p * seconds, [0, seconds * .55], .4); }, rest() { want = 0; } });
  return { id, name, object, hit: createHitBox(THREE, object, { radius, y }), busy: false, onTap() { tap.trigger(); if (cue) sound(cue); },
    update(dt) { time += dt; tap.update(dt); w += Math.max(-dt * 2.6, Math.min(dt * 2.6, want - w)); move(w, time); }, reset() { time = w = want = 0; tap.reset(); move(0, 0); } };
}

/** A heap of fruit at (x, z): mangoes, bananas and berries that hop when tapped. */
export function createFruitPile(THREE, scene, { id = 'mangoes', x, y = 0, z, size = 1, sound }) {
  const object = addGroup(THREE, scene, 'Mangoes', x, y, z); object.scale.setScalar(size);
  painted(THREE, object, 'Leaf plate', (p, ball) => { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; p.add(ball, i % 2 ? 0x5fa044 : 0x79b850, { at: [Math.cos(a) * .38, .03, Math.sin(a) * .38], turn: [0, -a, .12], scale: [.42, .03, .2] }); } });
  const heap = addGroup(THREE, object, 'Fruit heap');
  painted(THREE, heap, 'Fruit', (p, ball) => { for (const [fx, fy, fz, c] of [[-.24, .2, .1, 0xf6b93c], [.24, .2, .12, 0xee8f2e], [0, .2, -.24, 0xf4a934], [.02, .48, 0, 0xffc94a]]) { p.add(ball, (px, py) => (py > .5 ? 0xf0673c : c), { at: [fx, fy, fz], turn: [0, fx * 4, .3], scale: [.2, .24, .18] }); p.add(ball, 0x5f9440, { at: [fx + .05, fy + .25, fz], turn: [0, fx * 9, .4], scale: [.1, .02, .05] }); } });
  return createThing(THREE, { id, name: 'Mangoes', object, radius: .68, y: .3, cue: 'fruit', sound, move: (w, t) => { heap.position.y = .26 * w * Math.sin(t * 6) ** 2; heap.rotation.y = .3 * w * Math.sin(t * 3); } });
}

/** Far mountains with snow on top, at [x, z, radius, height]. */
export function addPeaks(THREE, scene, peaks, { rock = 0x7f93ae, shade = 0x6a7f9c, snow = 0xffffff, base = -3 } = {}) {
  const cone = new THREE.ConeGeometry(1, 1, 7, 4);
  return painted(THREE, scene, 'Far scenery peaks', p => peaks.forEach(([x, z, r, h], i) => p.add(cone, (px, py) => (py > .24 ? snow : (i + Math.round(py * 4)) % 2 ? rock : shade), { at: [x, base + h / 2, z], turn: [0, i * 1.1, 0], scale: [r, h, r] })));
}
/** A stone to stand on: flat on top at `top`. */
export function addLedge(THREE, scene, { x, z, r = 1, top = 1, name = 'Ledge', color = [0x9a958a, 0xb4ae9f, 0x7fae58] }) {
  const block = new THREE.CylinderGeometry(.82, 1.08, 1, 9, 3);
  return painted(THREE, scene, name, (p, ball) => { p.add(block, (px, py) => (py > .4 ? color[2] : hash2(Math.round(px * 4), Math.round(py * 6)) > .5 ? color[0] : color[1]), { at: [x, top / 2 - .1, z], turn: [0, x, 0], scale: [r, top + .2, r] }); for (let i = 0; i < 5; i++) { const a = i * 1.3 + x; p.add(ball, color[i % 2], { at: [x + Math.cos(a) * r * 1.05, .14, z + Math.sin(a) * r * 1.05], turn: [a, a, 0], scale: [.34, .26, .3] }); } });
}
/** Leaves (or petals) lying in a heap, that puff up when something lands in it (`burst`). */
export function createLeafPile(THREE, scene, { id = 'thing-leaves', x, z, r = 1.1, colors = [0xe08a32, 0xf0b040, 0xc8602c, 0x9ab048], sound }) {
  const object = addGroup(THREE, scene, 'Leaf pile', x, 0, z), heap = addGroup(THREE, object, 'Leaf heap');
  painted(THREE, heap, 'Fallen leaves', (p, ball) => { p.add(ball, 0xb8742c, { at: [0, .08, 0], scale: [r * .9, .3, r * .9] }); for (let i = 0; i < 120; i++) { const k = Math.sqrt((i + .5) / 120), a = i * 2.39996; p.add(ball, colors[i % colors.length], { at: [Math.cos(a) * k * r, .42 * (1 - k * k) + .03, Math.sin(a) * k * r], turn: [hash2(i, 1) - .5, a, hash2(i, 2) - .5], scale: [.19, .025, .11] }); } });
  const thing = createThing(THREE, { id, name: 'Leaf pile', object, radius: r, y: .2, cue: 'leaves', sound, move: (w, t) => { heap.scale.set(1 + .08 * w, 1 + .5 * w * Math.sin(t * 7) ** 2, 1 + .08 * w); } });
  return thing;
}
/** Lights that drift over the meadow at night. */
export function createFireflies(THREE, scene, { count = 46, spread = 12, color = 0xfff2a0, size = .05 }) {
  const mesh = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color, fog: false }), count), matrix = new THREE.Matrix4();
  mesh.name = 'Fireflies'; mesh.frustumCulled = false; scene.add(mesh);
  let time = 0;
  const place = () => { for (let i = 0; i < count; i++) { const a = i * 2.39996, r = 2 + spread * Math.sqrt(i / count), k = size * (.55 + .45 * Math.sin(time * 1.7 + i * 2.1)); matrix.makeScale(k, k, k).setPosition(Math.cos(a) * r + .6 * Math.sin(time * .5 + i), .8 + 1.6 * hash2(i, 5) + .3 * Math.sin(time * .8 + i * 3), Math.sin(a) * r + .6 * Math.cos(time * .4 + i)); mesh.setMatrixAt(i, matrix); } mesh.instanceMatrix.needsUpdate = true; };
  place();
  return { update(dt) { time += dt; place(); }, reset() { time = 0; place(); } };
}
/** A frog that hops on its spot and sings when tapped. */
export function createFrog(THREE, scene, { id = 'thing-frog', x, y = 0, z, yaw = 0, size = 1, sound }) {
  const object = addGroup(THREE, scene, 'Frog', x, y, z, yaw), body = addGroup(THREE, object, 'Frog body'); object.scale.setScalar(size);
  painted(THREE, body, 'Frog skin', (p, ball) => { const g = 0x6cc04e, l = 0xe4f4b8; p.add(ball, (px, py, pz) => (py < -.1 && pz > 0 ? l : g), { at: [0, .24, 0], turn: [-.3, 0, 0], scale: [.27, .2, .31] }); for (const s of [-1, 1]) { p.add(ball, g, { at: [s * .14, .43, .17], scale: [.085, .09, .08] }); p.add(ball, 0xffffff, { at: [s * .14, .45, .225], scale: [.055, .06, .04] }); p.add(ball, 0x1a2214, { at: [s * .14, .45, .255], scale: [.03, .037, .02] }); p.add(ball, g, { at: [s * .27, .13, -.1], turn: [0, s * .5, 0], scale: [.1, .12, .2] }); p.add(ball, 0x58a83e, { at: [s * .2, .04, .22], scale: [.085, .035, .11] }); p.add(ball, 0x58a83e, { at: [s * .33, .03, .04], scale: [.08, .03, .13] }); } });
  return createThing(THREE, { id, name: 'Frog', object, radius: .55, y: .3, cue: 'frog', sound, move: (w, t) => { body.position.y = .45 * w * Math.sin(t * 5) ** 2; body.scale.y = 1 + .05 * Math.sin(t * 2.2) * (1 - w); } });
}

/** A waterfall down a cliff from `top`, `wide` across, with foam at its foot; a tap makes it rush and spray. */
export function createWaterfall(THREE, scene, { id = 'thing-waterfall', x, z, top, wide = 2.4, sound, splash }) {
  const object = addGroup(THREE, scene, 'Waterfall', x, 0, z);
  const sheet = new THREE.Mesh(new THREE.CylinderGeometry(wide, wide * 1.25, top, 14, 1, true, -.95, 1.9).translate(0, top / 2, -wide * .85), new THREE.MeshLambertMaterial({ color: 0x9fdcf0, emissive: 0x2c6a80, side: THREE.DoubleSide }));
  sheet.name = 'Falling water'; object.add(sheet);
  const count = 70, drops = new THREE.InstancedMesh(new THREE.BoxGeometry(.09, 1, .05), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x7a9aa4 }), count), matrix = new THREE.Matrix4();
  drops.name = 'Water streaks'; drops.frustumCulled = false; object.add(drops);
  const foam = addGroup(THREE, object, 'Foam'); painted(THREE, foam, 'Foam water', (p, ball) => { for (let i = 0; i < 16; i++) { const a = (i / 15 - .5) * 2.3, r = wide * (1.15 + .25 * hash2(i, 2)); p.add(ball, i % 3 ? 0xffffff : 0xd8f2fa, { at: [Math.sin(a) * r, .12, Math.cos(a) * r - wide * .85], scale: [.5, .3, .42] }); } });
  let fall = 0;
  const place = () => { for (let i = 0; i < count; i++) { const a = (hash2(i, 1) - .5) * 1.8, v = (hash2(i, 2) + fall * (.8 + .4 * hash2(i, 3))) % 1, r = wide * (1.03 + .25 * v); matrix.makeScale(1, .5 + .7 * hash2(i, 4), 1).setPosition(Math.sin(a) * r, top * (1 - v), Math.cos(a) * r - wide * .85); drops.setMatrixAt(i, matrix); } drops.instanceMatrix.needsUpdate = true; };
  const thing = createThing(THREE, { id, name: 'Waterfall', object, radius: wide, y: 1.8, cue: 'splash', sound, move: (w, t) => { foam.scale.setScalar(1 + .04 * Math.sin(t * 5) + .16 * w); } }), { update, onTap, reset } = thing;
  place();
  return Object.assign(thing, { onTap() { onTap(); splash?.emit({ x, y: .2, z: z + wide * .5 }, { amount: 40, speed: 5, spread: 1.5, size: .11 }); }, update(dt) { update(dt); fall += dt * .55; place(); }, reset() { reset(); fall = 0; place(); } });
}
