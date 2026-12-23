import { addGroup } from '../../core/geometry.js';

// Round the crossroads of scene 3: lawns and meadows in many greens, and beyond the
// houses the towers of the big city. Everything here stays clear of both streets.

/** A repeatable pseudo-random number 0..1 for whole number `n`. */
const chance = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

const PAINT = Object.freeze([0x8fb4d8, 0xf0c8a0, 0xa8c8c0, 0xe8a898, 0xc0b4dc, 0xf4e0b0, 0x7a9cc4, 0xd8dce4]);
/** The towers: x, z, width, height, paint, kind (0 plain with a mast, 1 stepped, 2 round, 3 with a sloping roof). */
export const TOWERS = Object.freeze([[1, 1], [1, -1], [-1, -1], [-1, 1]].flatMap(([sx, sz], q) =>
  [[8.2, 42], [14.6, 38.5], [21, 41], [27.4, 35.5], [34, 33], [35.5, 26.6], [40.5, 20.4], [38.2, 14], [42, 7.8]].map(([x, z], i) => {
    const n = q * 9 + i;
    return Object.freeze([sx * x, sz * z, 4 + chance(n) * 1.8, 13 + chance(n + 50) * 14, PAINT[(n * 3 + q) % PAINT.length], (n + q) % 4]);
  })));

export function createSkyline(THREE, parent, kit, towers = TOWERS) {
  const { mesh, box, matte } = kit, city = addGroup(THREE, parent, 'Skyline'), glass = [], warm = [];
  const block = (color, x, y, z, w, h, d) => mesh(box, matte(color), x, y, z, w, h, d, city), dark = 0x5a6880, white = 0xf6f4ee;
  /** Rows of windows on the two sides that face the crossroads. */
  const windows = (n, x, z, w, from, to) => {
    const columns = Math.max(3, Math.round(w / 1.05)), gap = w / columns;
    for (let y = from + .9, row = 0; y < to - .5; y += 1.35, row++) for (let c = 0; c < columns; c++) {
      const along = (c + .5) * gap - w / 2, lit = chance(n * 31 + row * 7 + c) > .74 ? warm : glass;
      lit.push([x + along, y, z - Math.sign(z) * (w / 2 + .03), 0, gap]); lit.push([x - Math.sign(x) * (w / 2 + .03), y, z + along, Math.PI / 2, gap]);
    }
  };
  towers.forEach(([x, z, w, h, paint, kind], n) => {
    if (kind === 2) { // round, with glass rings
      mesh(new THREE.CylinderGeometry(w / 2, w / 2, h, 16), matte(paint), x, h / 2, z, 1, 1, 1, city);
      for (let y = 1.6; y < h - .6; y += 1.7) mesh(new THREE.CylinderGeometry(w / 2 + .05, w / 2 + .05, .8, 16, 1, true), matte(0xbfe4f6), x, y, z, 1, 1, 1, city);
      mesh(new THREE.SphereGeometry(w / 2, 14, 5, 0, Math.PI * 2, 0, Math.PI / 2), matte(0x5ab0c8), x, h, z, 1, .7, 1, city); block(white, x, h + w * .35 + .8, z, .12, 1.8, .12);
      return;
    }
    const base = kind === 1 ? h * .6 : h;
    block(paint, x, base / 2, z, w, base, w); block(white, x, base + .12, z, w + .3, .3, w + .3); block(dark, x, .8, z, w + .1, 1.6, w + .1); windows(n, x, z, w, 1.6, base);
    if (kind === 0) { block(dark, x + .5, base + .8, z, 1.4, 1.1, 1.4); block(0xe8604a, x - .8, base + 2.2, z, .12, 4, .12); }
    if (kind === 1) { const top = w * .66; block(paint, x, (base + h) / 2, z, top, h - base, top); windows(n + 40, x, z, top, base + .3, h); block(white, x, h + .1, z, top + .25, .25, top + .25); mesh(new THREE.ConeGeometry(top * .5, 3.4, 4).rotateY(Math.PI / 4), matte(0x4a8aa8), x, h + 1.9, z, 1, 1, 1, city); }
    if (kind === 3) mesh(new THREE.CylinderGeometry(.01, w * .72, 2.6, 4).rotateY(Math.PI / 4), matte(0xc8604a), x, base + 1.5, z, 1, 1, 1, city);
  });
  const dummy = new THREE.Object3D();
  for (const [name, list, color, glow] of [['Tower windows', glass, 0xcdeaf8, 0x30586e], ['Lit tower windows', warm, 0xfff0b0, 0x8a6a20]]) {
    const panes = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshLambertMaterial({ color, emissive: glow, side: THREE.DoubleSide }), list.length); panes.name = name; panes.frustumCulled = false;
    list.forEach(([x, y, z, yaw, gap], i) => { dummy.position.set(x, y, z); dummy.rotation.y = yaw; dummy.scale.set(gap * .62, .8, 1); dummy.updateMatrix(); panes.setMatrixAt(i, dummy.matrix); }); city.add(panes);
  }
  return city;
}

/** Meadows on the four corners outside `half`, round paved corners with lawns if `paved`; `blocked(x, z)` keeps plants off the buildings, `level(x, z)` 0..1 flattens the far slopes (for a road). */
export function createMeadow(THREE, parent, kit, { half, blocked, paved = true, level = () => 1 }) {
  const greens = [0x6fb656, 0x82c462, 0x98d06c, 0xb2d876, 0x5ca650].map(color => new THREE.Color(color)), hay = new THREE.Color(0xd8d880), color = new THREE.Color();
  /** Soft patches of light and dark, mown stripes on the lawns by the pavement, dry yellow spots in the meadows. */
  const paint = (x, z, lawn, n) => {
    const patch = .5 + .25 * Math.sin(x * .33 + 1.7 * Math.sin(z * .19)) + .25 * Math.sin(z * .41 - x * .13), shade = lawn ? .28 + .34 * (Math.floor((x + z) / 1.5) & 1) + .3 * patch : patch;
    const at = Math.max(0, Math.min(3.99, shade * 3.4 + chance(n) * .9)), i = Math.floor(at);
    color.copy(greens[i]).lerp(greens[i + 1], at - i); if (!lawn) color.lerp(hay, .5 * Math.max(0, Math.sin(x * .21 + z * .17) - .5));
    return color;
  };
  const rise = (x, z) => level(x, z) * hill(x, z), hill = (x, z) => { const out = Math.max(0, Math.min(1, (Math.min(Math.abs(x), Math.abs(z)) - half - 2) / 5)) * Math.max(0, Math.min(1, (Math.max(Math.abs(x), Math.abs(z)) - 25) / 8)); return out * (.35 + .35 * Math.sin(x * .4) * Math.sin(z * .37)); };
  const positions = [], colors = [];
  const sheet = (sx, sz, from, to, cells, y, lawn) => {
    const size = (to - from) / cells, corner = (i, j) => { const x = sx * (from + i * size), z = sz * (from + j * size); return [x, y + (lawn ? 0 : rise(x, z)), z]; };
    for (let i = 0; i < cells; i++) for (let j = 0; j < cells; j++) {
      const [a, b, c, d] = [corner(i, j), corner(i + 1, j), corner(i + 1, j + 1), corner(i, j + 1)];
      if (Math.hypot(c[0], c[2]) > 59.5) continue;
      if (paved && !lawn && Math.max(i, j) * size + from + size < half + 14) continue; // under the pavement
      (sx * sz > 0 ? [[a, d, c], [a, c, b]] : [[a, c, d], [a, b, c]]).forEach((face, k) => { const tint = paint((face[0][0] + face[1][0] + face[2][0]) / 3, (face[0][2] + face[1][2] + face[2][2]) / 3, lawn, positions.length + k); for (const point of face) { positions.push(...point); colors.push(tint.r, tint.g, tint.b); } });
    }
  };
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { sheet(sx, sz, half + .25, 59, 34, -.07, false); if (paved) sheet(sx, sz, half + 6.5, half + 13.9, 14, .05, true); }
  const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3)); geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); geometry.computeVertexNormals();
  const ground = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); ground.name = 'Meadow'; parent.add(ground);

  // Tufts of grass, drifts of flowers and round bushes (instanced).
  const spots = (count, seed, inner) => {
    const list = [];
    for (let n = 0; list.length < count && n < count * 12; n++) {
      const a = chance(seed + n * 2.3), b = chance(seed + n * 3.7 + 9), near = paved && chance(seed + n * 5.1) < inner;
      const x = (near ? half + 6.8 + a * 6.8 : half + 1.4 + a * 34) * (chance(seed + n * 7.9) < .5 ? -1 : 1), z = (near ? half + 6.8 + b * 6.8 : half + 1.4 + b * 34) * (chance(seed + n * 9.7) < .5 ? -1 : 1);
      if ((paved && !near && Math.max(Math.abs(x), Math.abs(z)) < half + 14.6) || blocked(x, z)) continue;
      list.push([x, near ? .04 : -.07 + rise(x, z), z, .7 + chance(n + seed) * .7]);
    }
    return list;
  };
  const matrix = new THREE.Matrix4(), scatter = (name, shape, tint, list, height = 1) => {
    const plants = new THREE.InstancedMesh(shape, kit.matte(tint), list.length); plants.name = name; plants.frustumCulled = false;
    list.forEach(([x, y, z, size], i) => plants.setMatrixAt(i, matrix.makeScale(size, size * height, size).setPosition(x, y, z))); parent.add(plants);
  };
  const blade = new THREE.ConeGeometry(.13, .42, 4).translate(0, .2, 0);
  scatter('Grass tufts', blade, 0x4f9c48, spots(260, 3, .35)); scatter('Light grass tufts', blade, 0xb8dc70, spots(200, 71, .35), 1.2);
  [0xffffff, 0xffd84a, 0xff8ab0, 0xa88af0].forEach((tint, i) => scatter('Meadow flowers', new THREE.IcosahedronGeometry(.11, 0).translate(0, .22, 0), tint, spots(70, 140 + i * 60, .45)));
  scatter('Bushes', new THREE.IcosahedronGeometry(.75, 1).translate(0, .4, 0), 0x4a9a50, spots(26, 500, .1)); scatter('Light bushes', new THREE.IcosahedronGeometry(.6, 1).translate(0, .32, 0), 0x8cc858, spots(22, 640, .1));
  return ground;
}
