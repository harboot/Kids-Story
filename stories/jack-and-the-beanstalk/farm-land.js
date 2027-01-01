import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { hash2, pickTone, waves } from '../../core/terrain.js';

// The countryside of Jack's farm (scenes 1, 3, 8, 9 and 10) up to the horizon: one ground
// that is fine round the yard and coarse far away, a road winding into the hills, fields
// behind hedges, woods, farms, mountains and clouds. Flat within FLAT units of the yard.
// Everything that repeats is instanced or one painted mesh.
const FLAT = 19, TAU = Math.PI * 2;

/** The middle of the road at `z`: straight out of the yard, then winding into the hills. */
export const pathCenter = z => (z < 10 ? .62 + .3 * Math.max(0, z - 1) : 3.32 + .3 * (z - 10) + 4.4 * (1 - Math.cos((z - 10) / 9)));

/** The height of the land. */
export function farmLandHeight(x, z) {
  const r = Math.hypot(x, z), k = Math.min(1, Math.max(0, (r - FLAT) / 30)), rise = k * k * (3 - 2 * k);
  return rise * (1.1 + 6.4 * waves(x * 1.5 + 4, z * 1.5) + Math.max(0, r - 48) * .06);
}

// The fields lie in a tilted patchwork, each `FIELD` long and wide.
const FIELD = [15, 11], SIN = Math.sin(.38), COS = Math.cos(.38);
const fieldAt = (x, z) => [(x * COS - z * SIN) / FIELD[0], (x * SIN + z * COS) / FIELD[1]];
const CROPS = [0xe2c065, 0x9cc25c, 0xb7cf6a, 0xa97f55, 0x86b052, 0xd9cf78, 0x7fa84c, 0xc7b35a];
const isField = (i, j) => hash2(i * 3.1, j * 5.7) < .72;

/** Instances of one geometry: `list` of [x, y, z, sx, sy, sz, yaw, colour]. */
export function scatter(THREE, parent, geometry, name, list, { painted = false, flat = true } = {}) {
  const batch = new THREE.InstancedMesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: painted, flatShading: flat }), list.length);
  const at = new THREE.Object3D(), color = new THREE.Color();
  batch.name = name;
  list.forEach(([x, y, z, sx, sy, sz, yaw = 0, tint = 0xffffff], i) => {
    at.position.set(x, y, z); at.scale.set(sx, sy, sz); at.rotation.y = yaw;
    at.updateMatrix();
    batch.setMatrixAt(i, at.matrix);
    batch.setColorAt(i, color.set(tint));
  });
  parent.add(batch);
  return batch;
}

/** A lumpy ball of leaves: an icosahedron whose points go in and out. */
export function leafBall(THREE, detail = 1, rough = .16) {
  const ball = new THREE.IcosahedronGeometry(1, detail), p = ball.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const k = 1 - rough / 2 + rough * hash2(Math.round(p.getX(i) * 40), Math.round((p.getY(i) + 2 * p.getZ(i)) * 40));
    p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k);
  }
  ball.computeVertexNormals();
  return ball;
}

/** Leaves that are dark below and catch the light on top: a painter colour for a ball. */
export const leafy = ([low, mid, high]) => (x, y, z) => (y < -.25 ? low : y < .42 + .2 * Math.sin(x * 7 + z * 5) ? mid : high);

// A tree one unit tall on a trunk that forks into boughs; `blobs` of leaves [x, y, z, size].
function treeGeometry(THREE, blobs, { detail = 1, bark = 0x7d5b41, greens = [0x5d8a42, 0x7cab4e, 0xa3c860], trunk = .5 } = {}) {
  const tree = createPainter(THREE), ball = leafBall(THREE, detail), colors = leafy(greens);
  tree.add(new THREE.CylinderGeometry(.028, .05, trunk, detail ? 7 : 4, 1, true), bark, { at: [0, trunk / 2, 0] });
  if (detail) tree.add(new THREE.ConeGeometry(.085, .12, 7), bark, { at: [0, .05, 0] });
  if (detail) for (const [a, tilt] of [[.4, .6], [2.5, .55], [4.4, .65]]) tree.add(new THREE.CylinderGeometry(.012, .024, .3, 5), bark, { at: [Math.sin(a) * .075, trunk - .04, Math.cos(a) * .075], turn: [tilt, a, 0] });
  for (const [x, y, z, s] of blobs) tree.add(ball, colors, { at: [x, y, z], turn: [x * 9, y * 20, z * 7], scale: [s, s * .92, s] });
  return tree.geometry();
}
const ROUND = [[0, .72, 0, .23], [.17, .6, .08, .19], [-.16, .62, .1, .18], [.03, .6, -.18, .19], [-.05, .86, -.02, .15], [.13, .8, -.08, .15]];
const POPLAR = [[0, .34, 0, .09], [.015, .48, .01, .115], [-.012, .64, 0, .11], [.008, .79, .006, .085], [0, .91, 0, .05]];

const FARMS = [[-27, 7, .9, 1], [-31, 3, .3, .9], [29, -14, -.8, 1.1], [33, -9, -1.3, .85], [24, 26, -2.3, 1], [-16, -31, .5, 1.05], [-21, 30, 2.4, .9],
  [41, 28, -2.1, 1], [44, 32, -2.5, 1.1], [38, 33, 2.9, 1], [47, 26, -1.9, .9], [43, 37, 2.6, 1]];

/** The painted farms ([x, z, yaw, size]) and the village church at `church` among the far hills. */
function addFarms(THREE, parent, farms, church) {
  const houses = createPainter(THREE), box = new THREE.BoxGeometry(1, 1, 1);
  const roof = new THREE.CylinderGeometry(1, 1, 1, 3).rotateX(-Math.PI / 2).rotateY(Math.PI / 2);
  const house = (x, z, yaw, s, wall, tiles) => {
    const y = farmLandHeight(x, z) - .1, put = (dx, dz) => [x + (dx * Math.cos(yaw) + dz * Math.sin(yaw)) * s, z + (dz * Math.cos(yaw) - dx * Math.sin(yaw)) * s];
    const part = (shape, color, [dx, dy, dz], scale) => { const [px, pz] = put(dx, dz); houses.add(shape, color, { at: [px, y + dy * s, pz], turn: [0, yaw, 0], scale: scale.map(v => v * s) }); };
    part(box, wall, [0, .8, 0], [2.6, 1.6, 1.9]);
    part(roof, tiles, [0, 1.94, 0], [3, .72, 1.28]);
    part(box, 0x8d7468, [.8, 2.6, -.2], [.3, .9, .3]);
    part(box, 0x6b4a36, [-.1, .55, .96], [.5, 1.05, .06]);
    for (const side of [-.85, .7]) part(box, 0x8fc0c8, [side, .95, .96], [.42, .42, .06]);
  };
  const walls = [0xf5e2bd, 0xf0d2a0, 0xe7c9a8, 0xfaf0d8], tiles = [0xb55f45, 0xa85240, 0xc4764e, 0x8a6a5a];
  farms.forEach(([x, z, yaw, s], i) => house(x, z, yaw, s, walls[i % 4], tiles[i % 4]));
  const [cx, cz] = church, cy = farmLandHeight(cx, cz) - .1;
  houses.add(box, 0xf2e6cf, { at: [cx, cy + 2.4, cz], turn: [0, -2.4, 0], scale: [1.8, 4.8, 1.8] })
    .add(new THREE.ConeGeometry(1.5, 3, 4), 0x7a8a98, { at: [cx, cy + 6.3, cz], turn: [0, -2.4 + Math.PI / 4, 0] })
    .add(box, 0xeadbbf, { at: [cx - 1.8, cy + 1.3, cz + 1.9], turn: [0, -2.4, 0], scale: [2.6, 2.6, 4.2] })
    .add(roof, 0xa85240, { at: [cx - 1.8, cy + 3.1, cz + 1.9], turn: [0, -2.4 + Math.PI / 2, 0], scale: [4.4, 1, 1.7] });
  houses.mesh('Far houses', parent, { flatShading: true });
}

/** Mountains in two ranges, snow on the high ones, and heaps of fair-weather cloud. */
function addHorizon(THREE, parent) {
  const range = createPainter(THREE), peak = new THREE.ConeGeometry(1, 1, 7, 4), p = peak.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) < .49) { const k = .82 + .36 * hash2(p.getX(i) * 9 + 1, p.getY(i) * 7 + p.getZ(i) * 5); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
  peak.computeVertexNormals();
  for (let i = 0; i < 30; i++) {
    const back = i % 2, a = i * TAU / 30 + .07 * Math.sin(i * 7), r = back ? 84 : 72, high = (back ? 27 : 15) * (.75 + .5 * hash2(i, 3)), wide = high * (back ? .78 : 1);
    const stone = back ? 0x8fa3b8 : pickTone([0x84a07c, 0x8aa285, 0x94a888], hash2(i, 9)), cap = back && high > 24;
    range.add(peak, (x, y) => (cap && y > .2 ? 0xf7f9fb : stone), { at: [Math.cos(a) * r, high / 2 - 2, Math.sin(a) * r], turn: [0, i * 1.7, 0], scale: [wide, high, wide * .8] });
  }
  range.mesh('Far mountains', parent, { flatShading: true });
  const puffs = [];
  for (const [i, [a, y, s]] of [[.2, 23, 1.1], [1.1, 27, .9], [1.75, 22, 1.3], [2.5, 26, 1], [3.1, 21, 1.2], [3.7, 25, 1.35], [4.3, 22, 1], [4.9, 26, 1.2], [5.6, 23, .95]].entries())
    for (let k = 0; k < 6; k++) {
      const along = (k - 2.5) * 3 * s, size = (3.1 - Math.abs(k - 2.5) * .7 + .8 * hash2(i, k)) * s, r = 66 + 2 * hash2(k, i);
      puffs.push([Math.sin(a) * r + Math.cos(a) * along, y + size * .28, Math.cos(a) * r - Math.sin(a) * along, size * 1.15, size * .72, size, k, k % 3 ? 0xffffff : 0xf3f2ee]);
    }
  const clouds = scatter(THREE, parent, new THREE.IcosahedronGeometry(1, 1), 'Sky clouds', puffs, { flat: false });
  clouds.material.fog = false;
  return clouds;
}

const WARP = u => 24 * u + 58 * u ** 3, GRASS = [0x86b352, 0x95bf5c, 0x7daa4c, 0xa4c968];

/**
 * A countryside round a flat middle. `dirt(x, z, grain)` returns how much bare earth shows
 * there and how deep a wheel rut is ([0..1, 0..1]); `road(z)` is the middle of the road for
 * z > 0; `open(x, z)`: may grass and flowers grow here? `orchard` lists the near trees
 * ([x, z, size]), `fences` lines of points, `clear(x, z)` keeps the woods away.
 */
export function createCountryside(THREE, scene, { name, dirt, earth = [0xcda673, 0xc49b68], road, open, orchard, fences = [], farms = FARMS, church = [41, 41], clear = () => false, tufts: count = 2300 }) {
  const land = addGroup(THREE, scene, 'Farm countryside');

  // One grid, finer in the middle: cells of a third of a unit there, two and a half far out.
  const SEGMENTS = 148, geometry = new THREE.PlaneGeometry(2, 2, SEGMENTS, SEGMENTS).rotateX(-Math.PI / 2), position = geometry.attributes.position;
  const colors = new Float32Array(position.count * 3), tone = new THREE.Color(), other = new THREE.Color();
  for (let i = 0; i < position.count; i++) {
    const x = WARP(position.getX(i)), z = WARP(position.getZ(i)), r = Math.hypot(x, z), grain = hash2(x, z);
    position.setXYZ(i, x, farmLandHeight(x, z), z);
    tone.set(pickTone(GRASS, waves(x * 3 + 2, z * 3) * .8 + grain * .2));
    const [u, v] = fieldAt(x, z), cell = [Math.floor(u), Math.floor(v)];
    if (r > 23 && isField(...cell)) tone.lerp(other.set(pickTone(CROPS, hash2(cell[0], cell[1] + 9))), Math.min(1, (r - 23) / 3)).multiplyScalar(.96 + .08 * Math.sin(v * FIELD[1] * 2.1));
    const [bare, rut] = dirt(x, z, grain);
    if (bare > 0) tone.lerp(other.set(earth[grain > .55 ? 0 : 1]), Math.min(1, bare)).lerp(other.set(0xa97f55), Math.max(0, rut));
    colors.set([tone.r, tone.g, tone.b], i * 3);
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const ground = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true }));
  ground.name = name;
  land.add(ground);

  // Hedges along the fields, with gaps for gates and the road.
  const hedge = [], onRoad = (x, z, room) => z > 0 && Math.abs(x - road(z)) < room;
  for (let i = -6; i <= 6; i++) for (let j = -7; j <= 7; j++) for (const along of [0, 1]) for (let k = 0; k < (along ? 9 : 12); k++) {
    const u = along ? i : i + k / 12, v = along ? j + k / 9 : j, a = u * FIELD[0], b = v * FIELD[1], x = a * COS + b * SIN, z = b * COS - a * SIN, r = Math.hypot(x, z), h = hash2(x, z);
    if (r < 25 || r > 62 || onRoad(x, z, 2.6) || clear(x, z) || h < .1 || !(isField(i, j) || isField(i - 1, j) || isField(i, j - 1))) continue;
    hedge.push([x, farmLandHeight(x, z) + .3, z, .95, .62 + .4 * h, .8, h * 6, pickTone([0x5f8a44, 0x6f9a4c, 0x557d40], hash2(z, x))]);
  }
  scatter(THREE, land, leafBall(THREE, 0), 'Field hedges', hedge);

  // Trees: fruit trees near by, poplars along the road, woods on the hills.
  const poplars = [], woods = [], near = orchard.map(([x, z, s]) => [x, -.03, z, s, s, s, x, pickTone([0xffffff, 0xf2f6df, 0xe6efd2], hash2(x, z))]);
  for (let z = 15; z < 46; z += 3.4) for (const side of [-1, 1]) { const x = road(z) + side * 2.7, s = 5 + 1.4 * hash2(x, z); poplars.push([x, farmLandHeight(x, z) - .05, z, s, s, s, z, 0xffffff]); }
  for (let i = 0; i < 620; i++) {
    const a = i * 2.39996, r = 24 + 42 * Math.sqrt((i + .5) / 620), x = Math.cos(a) * r, z = Math.sin(a) * r, h = hash2(x, z);
    const [u, v] = fieldAt(x, z), field = isField(Math.floor(u), Math.floor(v));
    if ((field ? h > .05 : h > .62) || onRoad(x, z, 4.4) || clear(x, z) || Math.hypot(x - church[0] - 1, z - church[1] + 8) < 11) continue;
    const s = 3.4 + 2.4 * hash2(z, x);
    woods.push([x, farmLandHeight(x, z) - .05, z, s, s * (.9 + .3 * h), s, h * 6, pickTone([0xffffff, 0xe4edcf, 0xf7e9c2, 0xd4e4c8], hash2(x + 3, z))]);
  }
  scatter(THREE, land, treeGeometry(THREE, ROUND), 'Orchard trees', near, { painted: true });
  scatter(THREE, land, treeGeometry(THREE, POPLAR, { detail: 0, trunk: .3, greens: [0x557f42, 0x6c9a4a, 0x8cb658] }), 'Road poplars', poplars, { painted: true });
  scatter(THREE, land, treeGeometry(THREE, ROUND.slice(0, 5), { detail: 0 }), 'Hill woods', woods, { painted: true });

  // Long grass and drifts of wild flowers, thickest where nobody walks.
  const blade = createPainter(THREE), leaf = new THREE.ConeGeometry(.05, 1, 3, 1, true).translate(0, .5, 0);
  for (const [a, tilt, s] of [[0, .16, 1], [2.1, .38, .78], [4.2, .34, .86], [5.4, .55, .6]]) blade.add(leaf, (x, y) => (y < .2 ? 0xb9c89a : 0xffffff), { at: [Math.sin(a) * .05, 0, Math.cos(a) * .05], turn: [tilt, a, 0], scale: [1, s, 1] });
  const bloom = createPainter(THREE), petal = new THREE.OctahedronGeometry(1, 0);
  bloom.add(new THREE.ConeGeometry(.02, 1, 3, 1, true).translate(0, .5, 0), 0x6f9a50);
  for (let k = 0; k < 5; k++) bloom.add(petal, 0xffffff, { at: [Math.sin(k * TAU / 5) * .15, 1, Math.cos(k * TAU / 5) * .15], turn: [.25, k * TAU / 5, 0], scale: [.085, .05, .11] });
  bloom.add(petal, 0xf3c04a, { at: [0, 1.04, 0], scale: [.075, .06, .075] });
  const tufts = [], flowers = [];
  for (let i = 0; i < count; i++) {
    const a = i * 2.39996, r = 1.2 + 18.5 * Math.sqrt((i + .5) / count), x = Math.cos(a) * r + hash2(i, 1) - .5, z = Math.sin(a) * r + hash2(1, i) - .5, h = hash2(i, 7);
    if (!open(x, z, h)) continue;
    const drift = waves(x * 4 + 9, z * 4);
    if (drift > .58 && h < .4) { const s = .2 + .3 * h; flowers.push([x, 0, z, s * 1.1, s, s * 1.1, h * 6, pickTone([0xffffff, 0xf6cf62, 0xf3a6b4, 0xc9a2e0, 0xef8a6a], (waves(x * 2 - 9, z * 2) - .2) * 1.7)]); }
    else { const s = .15 + .24 * h * (r > 7 ? 1.3 : 1); tufts.push([x, -.01, z, .9, s, .9, h * 6, pickTone([0x7ca544, 0x94b854, 0xa9c863, 0x86ae4c], hash2(7, i))]); }
  }
  scatter(THREE, land, blade.geometry(), 'Grass tufts', tufts, { painted: true });
  scatter(THREE, land, bloom.geometry(), 'Meadow flowers', flowers, { painted: true });

  // Post-and-rail fences round the near pastures.
  const rails = createPainter(THREE), box = new THREE.BoxGeometry(1, 1, 1);
  for (const line of fences) for (let n = 1; n < line.length; n++) {
    const [[ax, az], [bx, bz]] = [line[n - 1], line[n]], length = Math.hypot(bx - ax, bz - az), count = Math.round(length / 1.35), yaw = Math.atan2(-(bz - az), bx - ax);
    for (let k = 0; k <= count; k++) {
      const x = ax + (bx - ax) * k / count, z = az + (bz - az) * k / count;
      rails.add(box, 0x80583f, { at: [x, .43, z], turn: [0, yaw, .05 * Math.sin(k * 5)], scale: [.1, .94, .1] });
      if (k < count) for (const y of [.34, .68]) rails.add(box, y > .5 ? 0xb58a5c : 0xa67b50, { at: [x + (bx - ax) / count / 2, y, z + (bz - az) / count / 2], turn: [0, yaw, .025 * Math.sin(k * 3 + y * 9)], scale: [length / count + .04, .085, .045] });
    }
  }
  if (fences.length) rails.mesh('Pasture fences', land, { flatShading: true });
  addFarms(THREE, land, farms, church);
  const clouds = addHorizon(THREE, land);
  return { land, ground, clouds };
}

/** The land round the farm. `layout` is the scene's yard (FARM_LAYOUT); `open(x, z)`: may grass grow here? */
export function createFarmLand(THREE, scene, layout, { open }) {
  const doorstep = { x: layout.cottage.x + .1, z: layout.cottage.z + 2.3 };
  const trodden = [[doorstep.x, doorstep.z + .5, 1.7, 1.1], [layout.well.x + .3, layout.well.z, 1.5, 1.2], [-1.2, .8, 2, 1.1], [layout.chickens.x + .5, layout.chickens.z, 1.7, 1.3]];
  return createCountryside(THREE, scene, {
    name: 'Farm ground', road: pathCenter,
    // Beaten earth: the road with its two ruts, and the trodden yard before the house and the well.
    dirt(x, z, grain) {
      const edge = .1 * Math.sin(z * 2.3) + .14 * (grain - .5), off = Math.abs(x - pathCenter(z)), wide = z > 10 ? 1.25 : 1.05;
      const way = z > -1.3 ? Math.min(1, Math.max(0, (wide + edge - off) * 2.4)) * Math.min(1, (z + 1.3) * 1.2) : 0;
      const yard = Math.max(...trodden.map(([cx, cz, rx, rz]) => Math.min(1, Math.max(0, 2.1 * (1.1 + edge - Math.hypot((x - cx) / rx, (z - cz) / rz))))));
      return [Math.max(way, yard * .82), way * .55 * Math.max(0, 1 - Math.abs(off - .55) * 5)];
    },
    open: (x, z, h) => open(x, z) && !(z > -1.3 && Math.abs(x - pathCenter(z)) < 1.35 + .5 * h),
    orchard: [[-9.6, -7.2, 4.8], [-12, 3.4, 4.6], [-9.8, 8.6, 3.8], [-14.5, 9.5, 4.4], [-2.6, -9.6, 4.2], [2.4, -11.2, 4.9], [7.2, -11.4, 4], [12.4, -7.8, 5], [14.8, 3.4, 4.3], [13.6, 8.6, 4.1], [-5.2, 13.4, 4.3], [-16.5, -3, 5], [10.4, 13.8, 4.5], [-7.4, -13.4, 4.6]],
    fences: [[[-9.2, 5.5], [-9.4, 11], [-3.4, 11.6]], [[10.9, 1.9], [10.8, 5.6], [9.2, 10.4]], [[-10.2, -6.2], [-4.4, -8]]],
  });
}
