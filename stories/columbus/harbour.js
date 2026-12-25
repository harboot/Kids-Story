import { addGroup } from '../../core/geometry.js';
import { TAU, chance, createInstances, lambert, shapeOf, shapesOf } from './props.js';

// The port of Genoa: a paved quay, the sea on the far side (-z), tall painted houses round
// the land side, green hills with trees behind them, and ships on the water.
export const QUAY_Z = -9.5;
export const SEA_Y = -.55;
const EDGE = 84;
/** Height of the sea at (x, z) and time t. */
export const waveAt = (x, z, t, level = SEA_Y) => level + .09 * Math.sin(x * .55 + t * 1.3) + .07 * Math.sin(z * .7 - t * 1.1);
/** The hills rise behind the town. */
export const hillAt = (x, z) => (z < QUAY_Z ? SEA_Y : Math.max(0, Math.min(1, (Math.hypot(x, z) - 24) / 26)) * Math.min(1, (z - QUAY_Z) / 14) * (7 + 3 * Math.sin(x * .09 + 1) * Math.cos(z * .07)));

/** `keep` lists spots [x, z, radius] without flower pots, weeds or houses. */
export function createHarbour(THREE, scene, kit, { keep = [], tints = [0xf4a96a, 0xf6d27a, 0xe8786a, 0xfff0d4, 0xd99ab0, 0x9cc0c8, 0xe9b98a] } = {}) {
  const { matte, mesh, box } = kit, land = addGroup(THREE, scene, 'Harbour'), color = new THREE.Color();
  const free = (x, z, gap = 0) => !keep.some(([kx, kz, r]) => Math.hypot(x - kx, z - kz) < r + gap);

  // The paving near the middle, and the earth and grass that climb into the hills.
  const stones = [0xc9b190, 0xd8c2a0, 0xbba182, 0xd1b896, 0xc2a582].map(hex => new THREE.Color(hex)), greens = [0x4f8a3c, 0x5f9a44, 0x74a84c, 0x467c38].map(hex => new THREE.Color(hex));
  const corners = [], colors = [];
  const tile = (x, z, w, d, tint) => [[[x, z], [x, z + d], [x + w, z + d]], [[x, z], [x + w, z + d], [x + w, z]]].forEach(face => {
    for (const [px, pz] of face) { corners.push([px, hillAt(px, pz + .001), pz]); colors.push(tint.r, tint.g, tint.b); }
  });
  const rows = (from, to, step, fn) => { for (let v = from; v < to - 1e-6; v += step) fn(v, Math.min(step, to - v)); };
  rows(QUAY_Z, 13, .9, (z, d) => rows(-13, 13, 1.2, (x, w) => {
    const seed = Math.round((x + 40) * 17 + (z + 40) * 131);
    tile(x, z, w, d, color.copy(stones[seed % 5]).multiplyScalar(.92 + .14 * chance(seed)));
  }));
  const rough = (x, z, w, d) => { const seed = Math.round(x * 13 + z * 71), r = Math.hypot(x + w / 2, z + d / 2); if (r > EDGE) return; tile(x, z, w, d, color.copy(r < 24 ? stones[Math.abs(seed) % 5] : greens[Math.abs(seed) % 4]).multiplyScalar(.9 + .16 * chance(seed))); };
  rows(QUAY_Z, 13, 3.75, (z, d) => { rows(-85, -13, 4, (x, w) => rough(x, z, w, d)); rows(13, 85, 4, (x, w) => rough(x, z, w, d)); });
  rows(13, 85, 4, (z, d) => rows(-85, 85, 4, (x, w) => rough(x, z, w, d)));
  const floor = shapeOf(THREE, corners); floor.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  mesh(floor, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 0, 0, 0, 1, 1, 1, land).name = 'Paving';

  // The quay wall with its big stones, rim and bollards with ropes.
  const blocks = createInstances(THREE, land, 'Quay blocks', box, lambert(THREE, 0xffffff), 3 * 80);
  for (let row = 0; row < 3; row++) for (let i = 0; i < 80; i++) { const n = row * 80 + i; blocks.put(n, [-64 + i * 1.62 + (row % 2) * .8, -.18 - row * .42, QUAY_Z - .12], [1.56, .4, .42]); blocks.color(n, [0x9a8a78, 0xab9a86, 0x8a7c6e][(i + row) % 3]); }
  mesh(box, matte(0xe0cdae), 0, .03, QUAY_Z + .12, 130, .1, .5, land);
  const own = shapesOf(THREE, kit)(land);
  for (const x of [-9, -5.4, 5.4, 9, 12.6]) { own.pipe(0x4a4048, x, .22, QUAY_Z + .25, .16, .22, .4, 8); own.ball(0x4a4048, x, .45, QUAY_Z + .25, .2, .1, .2); own.ball(0xc99a5e, x, .1, QUAY_Z + .25, .3, .07, .3); }

  // The town: tall painted houses with red roofs, their doors and shutters.
  const spots = [];
  for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 30; i++) {
    const a = i / 30 * TAU + ring * .1, r = 15.5 + ring * 6 + 1.4 * chance(i + ring * 40), x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (z > QUAY_Z + 3 && free(x, z, 2)) spots.push({ x, z, yaw: a + Math.PI, w: 2.6 + .8 * chance(i + 7), h: 3.6 + 2.6 * chance(i + 13 + ring) + ring, seed: i + ring * 30 });
  }
  const walls = createInstances(THREE, land, 'Walls', box, lambert(THREE, 0xffffff), spots.length), roofs = createInstances(THREE, land, 'Roofs', new THREE.CylinderGeometry(0, .72, 1, 4).rotateY(Math.PI / 4), lambert(THREE, 0xffffff), spots.length);
  const doors = createInstances(THREE, land, 'Doors', box, matte(0x6a4428), spots.length), panes = createInstances(THREE, land, 'Windows', box, matte(0x3f5a78), spots.length * 6), shutters = createInstances(THREE, land, 'Shutters', box, lambert(THREE, 0xffffff), spots.length * 12);
  spots.forEach(({ x, z, yaw, w, h, seed }, i) => {
    const y = hillAt(x, z) - .15, sin = Math.sin(yaw), cos = Math.cos(yaw), at = (side, up, out) => [x + cos * side + sin * out, y + up, z - sin * side + cos * out];
    walls.put(i, at(0, h / 2, 0), [w, h, 2.4], [0, yaw, 0]); walls.color(i, tints[seed % tints.length]);
    roofs.put(i, at(0, h + .55, 0), [w * 1.12, 1.1, 2.9], [0, yaw, 0]); roofs.color(i, [0xc4533a, 0xd8673f, 0xa8432f][seed % 3]);
    doors.put(i, at(0, .65, 1.22), [.7, 1.3, .08], [0, yaw, 0]);
    for (let n = 0; n < 6; n++) {
      const side = (n % 2 ? 1 : -1) * w * .25, up = 1.9 + Math.floor(n / 2) * (h - 2.3) / 2.6;
      panes.put(i * 6 + n, at(side, up, 1.21), [.42, .6, .06], [0, yaw, 0]);
      for (let s = 0; s < 2; s++) { const m = i * 12 + n * 2 + s; shutters.put(m, at(side + (s ? .3 : -.3), up, 1.23), [.17, .66, .05], [0, yaw, 0]); shutters.color(m, [0x3f8a5a, 0x2f6a8a, 0x8a5a38][seed % 3]); }
    }
  });

  // Cypresses, round trees and bushes on the hills.
  const trees = [];
  for (let i = 0; i < 420; i++) { const r = 25 + 46 * Math.sqrt(chance(i + 500)), a = i * 2.39996, x = Math.sin(a) * r, z = Math.cos(a) * r; if (z > QUAY_Z + 2) trees.push([x, z, i]); }
  const trunks = createInstances(THREE, land, 'Trunks', new THREE.CylinderGeometry(.14, .22, 1, 5).translate(0, .5, 0), matte(0x7a5238), trees.length), crowns = createInstances(THREE, land, 'Crowns', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffffff), trees.length);
  trees.forEach(([x, z, seed], i) => {
    const y = hillAt(x, z) - .1, tall = seed % 3 === 0, s = .9 + .8 * chance(seed + 9);
    trunks.put(i, [x, y, z], [1, tall ? .7 : 1.4, 1]); crowns.put(i, [x, y + (tall ? 2.1 * s : 1.3 + s * .8), z], tall ? [.6 * s, 2.1 * s, .6 * s] : [1.3 * s, s, 1.3 * s]);
    crowns.color(i, tall ? [0x2f6a3c, 0x3a7a44][seed % 2] : [0x5a9a40, 0x74ac48, 0x4a8a3a, 0x8cbc52][seed % 4]);
  });

  // Flower pots and tufts of weeds by the houses.
  const pots = [];
  for (let i = 0; i < 90; i++) { const a = i * 2.39996, r = 9.5 + 4 * chance(i + 900), x = Math.sin(a) * r, z = Math.cos(a) * r; if (z > QUAY_Z + 1 && free(x, z, .4)) pots.push([x, z, i]); }
  const clay = createInstances(THREE, land, 'Pots', new THREE.CylinderGeometry(.22, .15, .32, 8).translate(0, .16, 0), matte(0xc4673f), pots.length), leaves = createInstances(THREE, land, 'Pot leaves', new THREE.IcosahedronGeometry(.28, 0), lambert(THREE, 0x5a9a40), pots.length), blooms = createInstances(THREE, land, 'Pot flowers', new THREE.IcosahedronGeometry(.08, 0), lambert(THREE, 0xffffff), pots.length * 4);
  pots.forEach(([x, z, seed], i) => {
    clay.put(i, [x, 0, z]); leaves.put(i, [x, .48, z], [1, .85, 1], [0, seed, 0]);
    for (let n = 0; n < 4; n++) { const a = n * 1.57 + seed; blooms.put(i * 4 + n, [x + Math.sin(a) * .19, .66 + .05 * (n % 2), z + Math.cos(a) * .19]); blooms.color(i * 4 + n, [0xff6a7a, 0xffd23a, 0xffffff, 0xc98ae0][seed % 4]); }
  });
}

/** The living sea beyond the quay. Its waves are moved in place, without new geometry. */
/** `edge` is where the water ends on the land side, `level` its height at rest. */
export function createSea(THREE, scene, { edge = QUAY_Z, level = SEA_Y } = {}) {
  const X = 90, Z = 60, geometry = new THREE.PlaneGeometry(EDGE * 2, EDGE, X, Z).rotateX(-Math.PI / 2).translate(0, 0, edge - EDGE / 2);
  const at = geometry.attributes.position, colors = [], tints = [0x2f86c4, 0x3a98d0, 0x2a7ab8, 0x48a8d8].map(hex => new THREE.Color(hex));
  for (let i = 0; i < at.count; i++) { const c = tints[Math.floor(chance(i + 7) * 4)]; colors.push(c.r, c.g, c.b); }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const sea = new THREE.Mesh(geometry, new THREE.MeshPhongMaterial({ vertexColors: true, flatShading: true, specular: 0x88b8d8, shininess: 40 }));
  sea.name = 'Sea'; sea.frustumCulled = false; scene.add(sea);
  const x = Float32Array.from({ length: at.count }, (_, i) => at.getX(i)), z = Float32Array.from({ length: at.count }, (_, i) => at.getZ(i));
  let time = 0;
  const draw = () => { for (let i = 0; i < at.count; i++) at.setY(i, z[i] > edge - .5 ? level : waveAt(x[i], z[i], time, level)); at.needsUpdate = true; };
  draw();
  return { update(dt) { time += dt; draw(); }, reset() { time = 0; draw(); } };
}

/** Sky dome and drifting clouds. */
export function createSky(THREE, scene) {
  const R = 95, geometry = new THREE.SphereGeometry(R, 24, 18), at = geometry.attributes.position, colors = [], c = new THREE.Color(), low = new THREE.Color(0xffe8c4), middle = new THREE.Color(0xa8ddf8), high = new THREE.Color(0x3f92e0);
  for (let i = 0; i < at.count; i++) { const h = Math.max(0, at.getY(i) / R); if (h < .25) c.copy(low).lerp(middle, h / .25); else c.copy(middle).lerp(high, Math.min(1, (h - .25) / .55)); colors.push(c.r, c.g, c.b); }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); dome.name = 'Sky dome'; dome.renderOrder = -2; scene.add(dome);
  const rings = [[10, 78, 22, 8, 1, .006], [8, 66, 38, 10, 1.2, -.009]].map(([count, r, base, range, size, drift], ring) => {
    const group = addGroup(THREE, scene, 'Clouds'), puffs = createInstances(THREE, group, 'Cloud puffs', new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x868e98, flatShading: true, fog: false }), count * 5);
    for (let i = 0; i < count; i++) { const a = (i + .4 * chance(i + ring * 9)) / count * TAU, y = base + range * chance(i + 30 + ring * 9), s = size * (.8 + .5 * chance(i + 50)); [[-4.4, -.1, 1.6], [-2.2, .6, 2.4], [.3, 1.1, 3], [2.7, .5, 2.3], [4.7, -.1, 1.5]].forEach(([d, up, big], n) => { const b = a + d * s / r; puffs.put(i * 5 + n, [Math.sin(b) * r, y + up * s, Math.cos(b) * r], [big * s, big * s * .64, big * s]); }); }
    return { group, drift };
  });
  return { update(dt) { for (const { group, drift } of rings) group.rotation.y += dt * drift; }, reset() { for (const { group } of rings) group.rotation.y = 0; } };
}

/** A sailing ship of the 1400s: hull, two decks, masts and full sails. Its bow points to +x. */
export function createShipModel(THREE, kit, parent, { sail = 0xfff4dc, band = 0xd8452e, cross = false, furls = false } = {}) {
  const { mesh, matte } = kit, { box, pipe, ball } = shapesOf(THREE, kit)(parent);
  const hull = (tint, y, height, length, width) => {
    const half = length / 2, outline = new THREE.Shape([[-half, -width / 2], [half * .55, -width / 2], [half, 0], [half * .55, width / 2], [-half, width / 2]].map(([a, b]) => new THREE.Vector2(a, b)));
    const geometry = new THREE.ExtrudeGeometry(outline, { depth: height, bevelEnabled: false }).rotateX(-Math.PI / 2);
    mesh(geometry, matte(tint), 0, y, 0, 1, 1, 1, parent);
  };
  hull(0x7a4a2c, 0, .5, 5.2, 1.5); hull(0x9a6238, .5, .6, 5.7, 1.9); hull(band, 1.1, .16, 5.8, 2); hull(0xc08a54, 1.26, .08, 5.5, 1.8);
  box(0x9a6238, -2.1, 1.75, 0, 1.3, .9, 1.7); box(band, -2.1, 2.28, 0, 1.45, .16, 1.85); box(0x9a6238, 1.9, 1.55, 0, .9, .5, 1.4); box(0xffd23a, -2.77, 1.75, 0, .06, .34, .9);
  pipe(0x6a4428, 2.9, 1.75, 0, .05, .08, 1.7, 6).rotation.z = -1.1;
  // With `furls`, each mast's sails hang in a group of their own, from the upper yard.
  const sails = [], sheet = (x, y, w, h, into = parent) => {
    const geometry = new THREE.PlaneGeometry(w, h, 6, 3), at = geometry.attributes.position;
    for (let i = 0; i < at.count; i++) at.setZ(i, .34 * Math.cos(at.getX(i) / w * Math.PI) * Math.cos(at.getY(i) / h * Math.PI * .7));
    geometry.computeVertexNormals();
    mesh(geometry, lambert(THREE, sail, { side: THREE.DoubleSide }), x, y - into.position.y * (into !== parent), 0, 1, 1, 1, into).rotation.y = Math.PI / 2;
  };
  for (const [x, height, w, h] of [[.3, 5, 2.3, 2], [-1.8, 3.9, 1.3, 1.3]]) {
    pipe(0x6a4428, x, height / 2 + 1.2, 0, .07, .11, height, 7);
    const top = height - .1 + h / 2, into = furls ? addGroup(THREE, parent, 'Sails', 0, top, 0) : parent;
    if (furls) sails.push(into);
    sheet(x + .12, height - .1, w, h, into);
    if (cross && x > 0) { const own = shapesOf(THREE, kit)(into), y = height - .1 - (furls ? top : 0); own.box(band, x + .49, y, 0, .04, h * .62, .2); own.box(band, x + .48, y + h * .06, 0, .04, .2, w * .55); }
    for (const y of [height - .1 + h / 2, height - .1 - h / 2]) box(0x6a4428, x + .1, y, 0, .09, .09, w + .25);
    ball(0x6a4428, x, height + 1.22, 0, .14, .1, .14);
  }
  sheet(.42, 5.35, 1.1, .8);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) ball(0xffd23a, -1.6 + i * .6, .8, s * .97, .09, .09, .05);
  const flag = addGroup(THREE, parent, 'Ship flag', .3, 6.6, 0);
  shapesOf(THREE, kit)(flag).cone(band, -.45, 0, 0, .22, .9, 3).rotation.z = Math.PI / 2;
  return { flag, sails };
}
