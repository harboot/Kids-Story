import { seededRandom } from '../../core/random.js';

// The plants of the outdoor scenes. Every kind is one painted model, drawn many times as
// one instanced mesh, so a green hill costs a phone only a few draw calls.
const TAU = Math.PI * 2;

// Joins [geometry, color, { at, scale, turn }] parts into one model with painted vertices.
function paint(THREE, parts) {
  const positions = [], colors = [], dummy = new THREE.Object3D(), tone = new THREE.Color();
  for (const [source, color, { at = [0, 0, 0], scale = [1, 1, 1], turn = [0, 0, 0] } = {}] of parts) {
    dummy.position.set(...at);
    dummy.scale.set(...scale);
    dummy.rotation.set(turn[0], turn[1], turn[2], 'YXZ');
    dummy.updateMatrix();
    const geometry = (source.index ? source.toNonIndexed() : source.clone()).applyMatrix4(dummy.matrix);
    tone.set(color);
    for (const n of geometry.attributes.position.array) positions.push(n);
    for (let i = 0; i < geometry.attributes.position.count; i++) colors.push(tone.r, tone.g, tone.b);
    geometry.dispose();
  }
  for (const source of new Set(parts.map(([geometry]) => geometry))) source.dispose();
  const model = new THREE.BufferGeometry();
  model.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  model.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  model.computeVertexNormals();
  return model;
}

/** An arched leaf along +x with a folded middle: `rise` lifts it, `drop` bends its tip down. */
export function leafGeometry(THREE, { length = 1, width = .2, rise = .5, drop = 1, segments = 5 } = {}) {
  const vertices = [], faces = [];
  for (let i = 0; i <= segments; i++) {
    const u = i / segments, half = width * Math.sin(Math.PI * (.1 + .9 * u)) ** .8, y = length * (rise * u - drop * u * u);
    vertices.push(length * u, y - half * .4, -half, length * u, y, 0, length * u, y - half * .4, half);
    const k = i * 3;
    if (i < segments) faces.push(k, k + 1, k + 3, k + 1, k + 4, k + 3, k + 1, k + 2, k + 4, k + 2, k + 5, k + 4);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  return geometry;
}

const models = {
  // Five units tall, with a curved ringed trunk.
  palm(THREE) {
    const parts = [], ring = new THREE.CylinderGeometry(.86, 1, 1, 7), frond = leafGeometry(THREE, { length: 1.95, width: .27, rise: .5, drop: .95 });
    for (let i = 0; i < 6; i++) parts.push([ring, i % 2 ? 0x8f6b4b : 0x7d5b40, { at: [.3 * (i / 5) ** 2, .42 + i * .83, 0], scale: [.19 - .013 * i, .86, .19 - .013 * i], turn: [0, 0, -.03 * i] }]);
    for (let i = 0; i < 11; i++) parts.push([frond, [0x5f8f3f, 0x78a848, 0x6c9c43][i % 3], { at: [.34, 4.95, 0], turn: [0, i * TAU / 11, i % 2 ? .22 : -.12] }]);
    const nut = new THREE.IcosahedronGeometry(.15, 0);
    for (let i = 0; i < 4; i++) parts.push([nut, 0x8a6a38, { at: [.34 + .2 * Math.cos(i * 1.7), 4.76, .2 * Math.sin(i * 1.7)] }]);
    return paint(THREE, parts);
  },
  // Four and a half units tall, a round crown of leaves.
  tree(THREE) {
    const trunk = new THREE.CylinderGeometry(.6, 1, 1, 7), crown = new THREE.IcosahedronGeometry(1, 1), bark = 0x7a563b;
    return paint(THREE, [
      [trunk, bark, { at: [0, 1.2, 0], scale: [.25, 2.4, .25] }],
      [trunk, bark, { at: [.4, 2.3, .1], scale: [.1, 1.2, .1], turn: [0, 0, -.7] }],
      [trunk, bark, { at: [-.4, 2.4, -.1], scale: [.1, 1.2, .1], turn: [0, 0, .7] }],
      ...[[0, 3.6, 0, 1.15, 0x7fae4c], [.95, 2.95, .25, .9, 0x6a9a44], [-.9, 3.05, -.2, .95, 0x5f8f42], [.15, 2.85, -.95, .85, 0x55833f], [-.2, 2.8, .95, .88, 0x73a348]]
        .map(([x, y, z, s, color], i) => [crown, color, { at: [x, y, z], scale: [s, s * .8, s], turn: [0, i, 0] }]),
    ]);
  },
  bush(THREE) {
    const leaves = new THREE.IcosahedronGeometry(1, 1);
    return paint(THREE, [[0, .42, 0, .62, 0x6f9f47], [.5, .3, .15, .42, 0x5f8f42], [-.48, .32, -.08, .45, 0x7dab4d]]
      .map(([x, y, z, s, color], i) => [leaves, color, { at: [x, y, z], scale: [s, s * .82, s], turn: [0, i, 0] }]));
  },
  // A tuft of bent blades, light at the tips.
  grass(THREE) {
    const blade = leafGeometry(THREE, { length: .42, width: .035, rise: 1.5, drop: .9, segments: 2 });
    return paint(THREE, Array.from({ length: 6 }, (_, i) => [blade, [0x7dab48, 0x94bd58, 0x6b9a40][i % 3], { turn: [0, i * TAU / 6 + .3 * (i % 2), .2 * (i % 3)], scale: [.75 + .12 * (i % 3), 1, 1] }]));
  },
  // Broad arching leaves, like taro and fern at the edge of a yard.
  fern(THREE) {
    const leaf = leafGeometry(THREE, { length: .85, width: .15, rise: 1.25, drop: 1.05, segments: 4 });
    return paint(THREE, Array.from({ length: 9 }, (_, i) => [leaf, [0x4f8a3f, 0x66a04a, 0x5a9443][i % 3], { turn: [0, i * TAU / 9, i % 2 ? .3 : -.05] }]));
  },
};
const PETALS = [[0xfff6ea, 0xf0b93a], [0xe8607a, 0xffd76a], [0xf6b63c, 0xb8652a], [0xb98ae0, 0xffe27a]];
function flowerModel(THREE, [petal, heart]) {
  const leaf = leafGeometry(THREE, { length: .13, width: .05, rise: .5, drop: .5, segments: 2 }), dot = new THREE.OctahedronGeometry(.036);
  const blade = leafGeometry(THREE, { length: .2, width: .03, rise: 1, drop: .7, segments: 2 });
  const stem = new THREE.CylinderGeometry(.01, .014, .3, 3, 1, true), parts = [];
  // Three flowers grow from one root.
  for (const [x, y, z, lean] of [[0, .36, 0, 0], [.17, .27, .08, .3], [-.12, .24, .14, -.25]]) {
    parts.push([stem, 0x6b9a40, { at: [x * .75, y / 2, z * .75], scale: [1, y / .3, 1], turn: [0, 0, -lean] }], [dot, heart, { at: [x, y + .03, z] }]);
    for (let i = 0; i < 5; i++) parts.push([leaf, petal, { at: [x, y, z], turn: [0, i * TAU / 5, 0] }]);
  }
  for (let i = 0; i < 4; i++) parts.push([blade, 0x6f9f45, { turn: [0, i * TAU / 4 + .4, 0] }]);
  return paint(THREE, parts);
}

/** Up to `count` spots in [x0, x1] × [z0, z1] where `free(x, z)` is true. */
export function spots(seed, count, [x0, x1, z0, z1], free = () => true) {
  const random = seededRandom(seed), list = [];
  for (let tries = 0; list.length < count && tries < count * 8; tries++) {
    const x = x0 + (x1 - x0) * random(), z = z0 + (z1 - z0) * random(), size = random();
    if (free(x, z)) list.push([x, z, size]);
  }
  return list;
}

/**
 * Plants things in `scene`. Each method takes [x, z, scale, y = 0] places; the turn and a
 * small change of tone follow from the place. `tone` darkens every plant (a storm, dusk).
 */
export function createGarden(THREE, scene, { tone = 0xffffff } = {}) {
  const material = new THREE.MeshLambertMaterial({ color: tone, vertexColors: true, flatShading: true, side: THREE.DoubleSide });
  const dummy = new THREE.Object3D(), color = new THREE.Color();
  function plant(name, geometry, places) {
    const mesh = new THREE.InstancedMesh(geometry, material, places.length);
    mesh.name = name;
    places.forEach(([x, z, scale = 1, y = 0], i) => {
      dummy.position.set(x, y, z);
      dummy.rotation.y = i * 2.4 + x;
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      const light = .88 + .12 * Math.sin(i * 1.9 + z);
      mesh.setColorAt(i, color.setRGB(light, light, light * .95));
    });
    mesh.computeBoundingSphere();
    scene.add(mesh);
    return mesh;
  }
  return {
    /** Here the third number is the height of the palm or tree. */
    palms: places => plant('Coconut palms', models.palm(THREE), places.map(([x, z, h, y]) => [x, z, h / 5, y])),
    trees: places => plant('Shade trees', models.tree(THREE), places.map(([x, z, h, y]) => [x, z, h / 4.5, y])),
    bushes: places => plant('Green bushes', models.bush(THREE), places),
    grass: places => plant('Grass tufts', models.grass(THREE), places),
    ferns: places => plant('Ferns', models.fern(THREE), places),
    flowers: places => PETALS.forEach((petals, k) => {
      const own = places.filter((_, i) => i % PETALS.length === k);
      if (own.length) plant('Wild flowers', flowerModel(THREE, petals), own);
    }),
  };
}

/** A level piece of land from `back` to `front(x)`, painted by `paintAt(x, z, color)`. */
export function createLand(THREE, scene, { left, right, back, front, columns, rows = 36, paintAt }) {
  const positions = [], colors = [], faces = [], color = new THREE.Color();
  for (let i = 0; i <= columns; i++) {
    const x = left + (right - left) * i / columns, near = front(x);
    for (let j = 0; j <= rows; j++) {
      const z = near + (back - near) * (j / rows) ** 1.7; // finer toward the front
      positions.push(x, 0, z);
      paintAt(x, z, color);
      colors.push(color.r, color.g, color.b);
      if (i < columns && j < rows) {
        const k = i * (rows + 1) + j;
        faces.push(k, k + rows + 1, k + 1, k + 1, k + rows + 1, k + rows + 2);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  const land = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true }));
  land.name = 'Land';
  scene.add(land);
  return land;
}

/** Soft patches between 0 and 1 for painting land. */
export const patches = (x, z) => .5 + .25 * Math.sin(x * .55 + 1.3 * Math.sin(z * .31)) + .25 * Math.sin(z * .62 + 1.7 * Math.sin(x * .23));
