import { addGroup } from '../../core/geometry.js';
import { appleGeometry } from './pipo.js';
import { TAU, chance, createInstances, lambert, shapeOf, shapesOf } from './props.js';

// The apple orchard of scene 1 (and of scene 10): a clearing with a tree stump in the middle,
// flowers, a winding path, rows of apple trees, hills and a friendly sky.
export const STUMP = Object.freeze({ height: .45, radius: 1.05 });
const FLAT = 14, EDGE = 84;
/** The lawn is flat round the stump and rolls further away. */
export const lawnAt = (x, z) => { const out = Math.max(0, Math.hypot(x, z) - FLAT); return Math.min(1, out / 12) * (1.1 + 1.1 * Math.sin(x * .11 + 1) * Math.cos(z * .09)) + Math.max(0, out - 26) * .16; };
/** The middle of the path at depth z. */
const pathAt = z => 7.4 + 3.2 * Math.sin(z * .13 + .6);

/** `keep` lists spots [x, z, radius] without grass, flowers or trees. */
export function createOrchard(THREE, scene, kit, { keep = [] } = {}) {
  const { matte, mesh } = kit, land = addGroup(THREE, scene, 'Orchard'), color = new THREE.Color();
  const free = (x, z, gap = 0) => Math.hypot(x, z) > STUMP.radius + .3 + gap && !keep.some(([kx, kz, r]) => Math.hypot(x - kx, z - kz) < r + gap);

  // The lawn: many greens, clearly darker than leaves, with bare soil and the path.
  const greens = [0x3c7434, 0x47863a, 0x54963e, 0x629e44, 0x6a9c3c].map(hex => new THREE.Color(hex)), earth = [0x80573a, 0x946a44, 0x6a4830].map(hex => new THREE.Color(hex)), sand = new THREE.Color(0xd8b07a), corners = [], colors = [];
  const tile = (x, z, cell) => [[[x, z], [x, z + cell], [x + cell, z + cell]], [[x, z], [x + cell, z + cell], [x + cell, z]]].forEach((face, n) => {
    const seed = Math.round((x + 90) * 91 + (z + 90) * 7) + n, patch = .5 + .25 * Math.sin(x * .33 + 1.6 * Math.sin(z * .24)) + .25 * Math.sin(z * .41 - x * .17), at = Math.max(0, Math.min(3.99, patch * 3.4 + chance(seed) * .8)), low = Math.floor(at);
    color.copy(greens[low]).lerp(greens[low + 1], at - low);
    const dirt = Math.max(0, Math.min(1, Math.max((Math.sin(x * .5 + 2 * Math.sin(z * .23)) * Math.cos(z * .44 - x * .13) - .45) * 3, 2.2 - Math.hypot(x, z) / 1.1)));
    color.lerp(earth[seed % 3], dirt * .85).lerp(sand, Math.abs(x + cell / 2 - pathAt(z)) < Math.max(1.1, cell * .5) ? .75 : 0);
    for (const [px, pz] of face) { corners.push([px, lawnAt(px, pz), pz]); colors.push(color.r, color.g, color.b); }
  });
  for (let x = -12; x < 12; x++) for (let z = -12; z < 12; z++) tile(x, z, 1);
  for (let x = -EDGE; x < EDGE; x += 4) for (let z = -EDGE; z < EDGE; z += 4) if (Math.hypot(x + 2, z + 2) < EDGE && !(x >= -12 && x < 12 && z >= -12 && z < 12)) tile(x, z, 4);
  const lawn = shapeOf(THREE, corners); lawn.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  mesh(lawn, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 0, 0, 0, 1, 1, 1, land).name = 'Lawn';

  // The stump, Pipo's stage: bark, roots and rings of the wood.
  const stump = addGroup(THREE, land, 'Stump'), { ball, pipe } = shapesOf(THREE, kit)(stump), H = STUMP.height;
  pipe(0x8a5f40, 0, H / 2 - .03, 0, STUMP.radius * .96, STUMP.radius * 1.1, H - .02, 18); pipe(0xf0cf98, 0, H - .03, 0, STUMP.radius * .92, STUMP.radius * .92, .06, 24);
  for (const [i, r] of [.72, .5, .28].entries()) mesh(new THREE.RingGeometry(r - .025, r + .025, 26).rotateX(-Math.PI / 2), matte(0xc99a5e), 0, H + .004 + i * .001, 0, 1, 1, 1, stump);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .4; ball(0x7a5238, Math.sin(a) * 1.15, .06, Math.cos(a) * 1.15, .26, .16, .26); }

  // Grass and flowers, instanced.
  const blade = [[-.05, 0, 0], [.05, 0, 0], [.02, 1, .16], [-.05, 0, 0], [.02, 1, .16], [-.02, .9, .1]], tufts = [];
  for (let i = 0; i < 1500; i++) { const r = Math.sqrt(chance(i)) * 30, a = i * 2.39996, x = Math.sin(a) * r, z = Math.cos(a) * r; if (free(x, z) && Math.abs(x - pathAt(z)) > 1.5) tufts.push([x, z, .16 + .3 * chance(i + 2000) + (r > 14 ? .25 : 0), i]); }
  const grass = createInstances(THREE, land, 'Grass', shapeOf(THREE, blade), new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide }), tufts.length);
  tufts.forEach(([x, z, h, seed], i) => { grass.put(i, [x, lawnAt(x, z) - .02, z], [1.6, h, 1], [0, chance(seed + 7) * TAU, 0]); grass.color(i, [0x6fb548, 0x86c455, 0x5aa040, 0x9acb5c][seed % 4]); });
  const spots = []; for (let i = 0; i < 260; i++) { const r = 2.4 + 24 * Math.sqrt(chance(i + 4000)), a = i * 2.39996 + 1.3, x = Math.sin(a) * r, z = Math.cos(a) * r; if (free(x, z, .2) && Math.abs(x - pathAt(z)) > 1.7) spots.push([x, z, .2 + .22 * chance(i + 4300), i]); }
  const stems = createInstances(THREE, land, 'Flower stems', new THREE.CylinderGeometry(.015, .02, 1, 4).translate(0, .5, 0), matte(0x4f9a3c), spots.length), petals = createInstances(THREE, land, 'Flowers', new THREE.IcosahedronGeometry(1, 0).scale(.06, .025, .1).translate(0, 0, .1), lambert(THREE, 0xffffff), spots.length * 5), hearts = createInstances(THREE, land, 'Flower hearts', new THREE.IcosahedronGeometry(.055, 0), matte(0xffc93c), spots.length);
  spots.forEach(([x, z, h, seed], i) => { const y = lawnAt(x, z); stems.put(i, [x, y, z], [1, h, 1]); hearts.put(i, [x, y + h + .02, z]); for (let n = 0; n < 5; n++) { petals.put(i * 5 + n, [x, y + h, z], 1, [-.25, n / 5 * TAU + seed, 0]); petals.color(i * 5 + n, [0xffffff, 0xff9ac0, 0xffe27a, 0xa9b8ff, 0xff8a6a][seed % 5]); } });

  // Rows of apple trees round the clearing.
  const trees = []; for (let x = -60; x <= 60; x += 7.5) for (let z = -60; z <= 60; z += 7.5) { const px = x + 1.6 * chance(x * 3 + z + 200), pz = z + 1.6 * chance(z * 5 + x + 300), r = Math.hypot(px, pz); if (r > 21 && r < 62 && free(px, pz, 2.4) && Math.abs(px - pathAt(pz)) > 3.4) trees.push([px, pz, 2.3 + .8 * chance(x + z * 7 + 400)]); }
  const trunks = createInstances(THREE, land, 'Orchard trunks', new THREE.CylinderGeometry(.24, .38, 1, 7).translate(0, .5, 0), matte(0x8a5f40), trees.length), crowns = createInstances(THREE, land, 'Orchard crowns', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffffff), trees.length * 4), fruit = createInstances(THREE, land, 'Orchard apples', new THREE.IcosahedronGeometry(.2, 0), lambert(THREE, 0xf0402f), trees.length * 7);
  trees.forEach(([x, z, h], i) => {
    const y = lawnAt(x, z) - .1; trunks.put(i, [x, y, z], [1, h, 1]);
    [[0, 1.6, 0, 1.9], [-1.2, 1.15, .4, 1.4], [1.2, 1.2, -.3, 1.45], [.1, 1.1, 1.1, 1.3]].forEach(([dx, up, dz, s], n) => { crowns.put(i * 4 + n, [x + dx, y + h * up, z + dz], [s, s * .85, s]); crowns.color(i * 4 + n, [0x74ba4c, 0x8ccb58, 0x62a844, 0xa2d468][(i + n) % 4]); });
    for (let n = 0; n < 7; n++) { const a = n * 2.39996 + i; fruit.put(i * 7 + n, [x + Math.sin(a) * 2.05, y + h * (1 + .5 * chance(i * 7 + n)), z + Math.cos(a) * 2.05]); }
  });
}

/** Sky dome, drifting clouds and far hills. */
export function createSky(THREE, scene, { evening = false } = {}) {
  const R = 95, geometry = new THREE.SphereGeometry(R, 24, 18), at = geometry.attributes.position, colors = [], c = new THREE.Color(), [low, middle, high] = (evening ? [0xffd28a, 0xf6a6a0, 0x6a72c0] : [0xfff0d0, 0xa4defa, 0x3a94e4]).map(hex => new THREE.Color(hex));
  for (let i = 0; i < at.count; i++) { const h = Math.max(0, at.getY(i) / R); if (h < .25) c.copy(low).lerp(middle, h / .25); else c.copy(middle).lerp(high, Math.min(1, (h - .25) / .55)); colors.push(c.r, c.g, c.b); }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); dome.name = 'Sky dome'; dome.renderOrder = -2; scene.add(dome);
  const hills = createInstances(THREE, scene, 'Far hills', new THREE.IcosahedronGeometry(1, 2), lambert(THREE, 0xffffff), 16);
  for (let i = 0; i < 16; i++) { const a = (i + .4 * chance(i + 60)) / 16 * TAU, r = 80; hills.put(i, [Math.sin(a) * r, 2, Math.cos(a) * r], [19, 13 + 8 * chance(i + 80), 12], [0, a, 0]); hills.color(i, [0x7fb968, 0x94c878, 0x6cab74][i % 3]); }
  const rings = [[11, 78, 24, 8, 1, .006], [8, 64, 40, 10, 1.2, -.009]].map(([count, r, base, range, size, drift], ring) => {
    const group = addGroup(THREE, scene, 'Clouds'), puffs = createInstances(THREE, group, 'Cloud puffs', new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x868e98, flatShading: true, fog: false }), count * 5);
    for (let i = 0; i < count; i++) { const a = (i + .4 * chance(i + ring * 9)) / count * TAU, y = base + range * chance(i + 30 + ring * 9), s = size * (.8 + .5 * chance(i + 50)); [[-4.4, -.1, 1.6], [-2.2, .6, 2.4], [.3, 1.1, 3], [2.7, .5, 2.3], [4.7, -.1, 1.5]].forEach(([d, up, big], n) => { const b = a + d * s / r; puffs.put(i * 5 + n, [Math.sin(b) * r, y + up * s, Math.cos(b) * r], [big * s, big * s * .64, big * s]); }); }
    return { group, drift };
  });
  return { update(dt) { for (const { group, drift } of rings) group.rotation.y += dt * drift; }, reset() { for (const { group } of rings) group.rotation.y = 0; } };
}

/** Apples that fly by themselves: `put(i, position, size)`, `hide()`. */
export function createApples(THREE, scene, name, count) {
  const apples = createInstances(THREE, scene, name, appleGeometry(THREE, { sides: 12 }).translate(0, -.76, 0), new THREE.MeshPhongMaterial({ color: 0xffffff, specular: 0x6a5048, shininess: 60 }), count), stems = createInstances(THREE, scene, `${name} stems`, new THREE.CylinderGeometry(.05, .07, .4, 5).translate(0, .75, 0), lambert(THREE, 0x7a4e2c), count);
  for (let i = 0; i < count; i++) apples.color(i, [0xe5322d, 0xf0523a, 0x9ccc3c, 0xe5322d, 0xf5b83c][i % 5]);
  return { count, hide() { apples.mesh.visible = stems.mesh.visible = false; }, put(i, at, size, turn = 0) { apples.mesh.visible = stems.mesh.visible = true; for (const one of [apples, stems]) one.put(i, at, size, [turn, 0, turn * .6]); } };
}
