import { createGroundMesh } from '../../core/terrain.js';

// Patterned floors for the Monkey King's sets (user, 2026-12-20: "dasar ... jangan terlalu
// polos 1 warna, berikan motif"). One flat mesh per floor, built on CORE's
// createGroundMesh: the inner vertices are nudged so the triangles are irregular, and
// every triangle gets its own colour from the scene's `tint`, which gives a faceted
// mosaic of patches, speckles, paths and wet banks. The pattern lives in the vertex
// colours of a single surface, so nothing is layered on the floor (no z-fighting).

/** A small, stable hash of (x, z) in [0, 1). */
export function hash2(x, z) {
  const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Smooth, low-frequency value in [0, 1] from layered sines (no texture lookups). */
export function waves(x, z, scale = 1) {
  const u = x * scale, v = z * scale;
  return .5 + .22 * Math.sin(u * .21 + Math.sin(v * .17) * 1.3) + .18 * Math.sin(v * .23 - u * .11 + 1.7) + .1 * Math.sin((u + v) * .43 + .6);
}

/** Distance from (x, z) to the polyline `points` ([[x, z], …]). */
export function distanceToPath(points, x, z) {
  let best = Infinity;
  for (let i = 1; i < points.length; i++) {
    const [ax, az] = points[i - 1], [bx, bz] = points[i];
    const dx = bx - ax, dz = bz - az, len = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / len));
    best = Math.min(best, Math.hypot(x - ax - t * dx, z - az - t * dz));
  }
  return best;
}

/**
 * A square floor `size` wide with `segments` cells a side, at y = 0. `tint(x, z, h)`
 * returns a hex colour for the triangle whose centre is (x, z); h is a per-triangle
 * hash in [0, 1). `jitter` (fraction of a cell) nudges inner vertices; `height(x, z)`
 * shapes the floor (flat by default); where `smooth(x, z)` is true the grid stays square
 * (for paving whose slabs follow the grid).
 */
export function createPatternGround(THREE, { size, segments, tint, jitter = .32, name = 'Ground', height = () => 0, smooth = () => false }) {
  const base = createGroundMesh(THREE, { size: [size, size], segments: [segments, segments], name });
  const cell = size / segments, half = size / 2 - cell / 2;
  const indexed = base.geometry;
  const p = indexed.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    if (Math.abs(x) >= half || Math.abs(z) >= half || smooth(x, z)) continue;
    p.setX(i, x + (hash2(x, z) - .5) * jitter * cell);
    p.setZ(i, z + (hash2(z + 3.1, x - 7.7) - .5) * jitter * cell);
  }
  for (let i = 0; i < p.count; i++) p.setY(i, height(p.getX(i), p.getZ(i)));
  const geometry = indexed.toNonIndexed();
  indexed.dispose();
  const position = geometry.attributes.position;
  const colors = new Float32Array(position.count * 3), color = new THREE.Color();
  for (let i = 0; i < position.count; i += 3) {
    const cx = (position.getX(i) + position.getX(i + 1) + position.getX(i + 2)) / 3;
    const cz = (position.getZ(i) + position.getZ(i + 1) + position.getZ(i + 2)) / 3;
    color.setHex(tint(cx, cz, hash2(cx * 1.7, cz * 1.3)));
    for (let k = 0; k < 3; k++) colors.set([color.r, color.g, color.b], (i + k) * 3);
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  base.geometry = geometry;
  return base;
}

const pick = (list, v) => list[Math.max(0, Math.min(list.length - 1, Math.floor(v * list.length)))];

/**
 * Grass of Flower Fruit Mountain: patches of four greens, light clover speckles, darker
 * wet grass along the river and round the pool, a worn path up to the magic stone, and
 * an olive fringe under the cliffs.
 */
export function mountainGrassTint(layout) {
  const greens = [0x6fa84c, 0x7cb455, 0x86bf5c, 0x93c766];
  const pool = layout.pool;
  return (x, z, h) => {
    const r = Math.hypot(x, z);
    const wet = Math.min(distanceToPath(layout.river, x, z), Math.hypot(x - pool.x, z - pool.z) - pool.r + .4);
    if (wet < 1.25) return h < .5 ? 0x5a9044 : 0x649a4a;
    if (wet < 2) return h < .35 ? 0x5f9646 : pick(greens, waves(x, z) * .6);
    if (Math.abs(x) < .9 + .3 * Math.sin(z) && z > 1.2 && z < 7.6 && h < .75) return h < .3 ? 0xa4ad6e : 0x98a866;
    if (r > 17) return h < .5 ? 0x6e9a50 : 0x76a252;
    if (h < .045) return 0xb6d87a;
    if (h < .075) return 0xa2cc6a;
    return pick(greens, waves(x, z) + (h - .5) * .35);
  };
}

/**
 * The cave floor: rough flagstones round the throne, sandy rock patches elsewhere, moss
 * along the stream, wet stone by the curtain, darker toward the walls and a bright
 * pool of skylight in the middle.
 */
export function caveFloorTint(layout) {
  const sand = [0xab9f88, 0xb3a790, 0xb9ae98, 0xc2b8a2];
  const flags = [0xbfb49c, 0xcbc1aa, 0xb3a790];
  return (x, z, h) => {
    const r = Math.hypot(x, z);
    const stream = distanceToPath(layout.stream, x, z);
    if (stream < 1.3) return h < .55 ? 0x8f9a6c : 0x9aa476;
    const cu = layout.curtain;
    if (Math.abs(x - cu.x) < cu.width / 2 + 1 && z < cu.z + 2.4) return h < .5 ? 0x949c98 : 0x9ea6a0;
    if (r > 13.5) return h < .5 ? 0x8e8472 : 0x988e7a;
    // Flagstones in a ring round the throne: cells with darker grout between them.
    const tx = x - layout.throne.x, tz = z - layout.throne.z;
    if (Math.hypot(tx, tz * 1.2) < 5.4) {
      const u = (tx + .25 * Math.sin(tz * 1.3)) / 1.25, v = (tz + .25 * Math.sin(tx * 1.1)) / 1.25;
      const fu = u - Math.floor(u), fv = v - Math.floor(v);
      if (fu < .16 || fv < .16) return 0x857a66;
      return pick(flags, hash2(Math.floor(u), Math.floor(v)));
    }
    if (r < 5 && h < .4) return 0xcac0a8;
    if (h < .05) return 0x8a8070;
    return pick(sand, waves(x * 1.4, z * 1.4) + (h - .5) * .3);
  };
}
