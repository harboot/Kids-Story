// Shared vertex-coloured ground for outdoor scenes.
// size and segments are [width, depth] pairs for a PlaneGeometry laid flat on XZ.
// offsetZ shifts the plane toward -Z so the playable front sits near z = 0.
// height(x, z) returns the ground Y at the shifted coordinates and tint(x, z, color)
// writes the vertex colour into the reusable `color` (or returns a Color).
export function createGroundMesh(THREE, { size, segments, height = () => 0, tint, offsetZ = 0, flatShading = true, name } = {}) {
  if (!Array.isArray(size) || !Array.isArray(segments)) throw new TypeError('createGroundMesh needs size and segments pairs');
  if (![...size, ...segments].every(Number.isFinite) || size.some(v => v <= 0) || segments.some(v => v < 1)) throw new RangeError('Invalid ground size or segments');
  const geometry = new THREE.PlaneGeometry(size[0], size[1], segments[0], segments[1]).rotateX(-Math.PI / 2);
  const position = geometry.attributes.position, colors = new Float32Array(position.count * 3), color = new THREE.Color();
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), z = position.getZ(i) - offsetZ;
    position.setZ(i, z);
    position.setY(i, height(x, z));
    const c = (tint && tint(x, z, color)) || color;
    colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading }));
  if (name) mesh.name = name;
  return mesh;
}

// Patterned floors (Monkey King 2026-12-20, then The Ugly Duckling): one flat mesh whose
// inner vertices are nudged so the triangles are irregular, and every triangle gets its
// own colour from a `tint`. The pattern lives in the vertex colours of a single surface,
// so nothing is layered on the floor (no z-fighting).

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
 * A square floor `size` wide with `segments` cells a side, at y = 0 (or `y`).
 * `tint(x, z, h)` returns a hex colour for the triangle whose centre is (x, z); h is a
 * per-triangle hash in [0, 1). `jitter` (fraction of a cell) nudges inner vertices;
 * `height(x, z)` shapes the floor (flat by default); where `smooth(x, z)` is true the grid
 * stays square (for paving whose slabs follow the grid). `hole` ({ x, z, rx, rz }) cuts an
 * oval opening: vertices just inside it move onto its edge and triangles inside it go.
 */
export function createPatternGround(THREE, { size, segments, tint, jitter = .32, name = 'Ground', height = () => 0, smooth = () => false, y = 0, hole = null }) {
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
  const inHole = hole && ((x, z) => Math.hypot((x - hole.x) / hole.rx, (z - hole.z) / hole.rz));
  if (hole) {
    const band = 1.6 * cell / Math.min(hole.rx, hole.rz);
    for (let i = 0; i < p.count; i++) {
      const q = inHole(p.getX(i), p.getZ(i));
      if (q >= 1 || q < 1 - band || q === 0) continue;
      p.setX(i, hole.x + (p.getX(i) - hole.x) / q);
      p.setZ(i, hole.z + (p.getZ(i) - hole.z) / q);
    }
  }
  for (let i = 0; i < p.count; i++) p.setY(i, y + height(p.getX(i), p.getZ(i)));
  let geometry = indexed.toNonIndexed();
  indexed.dispose();
  let position = geometry.attributes.position;
  if (hole) {
    const kept = [];
    for (let i = 0; i < position.count; i += 3) {
      const cx = (position.getX(i) + position.getX(i + 1) + position.getX(i + 2)) / 3;
      const cz = (position.getZ(i) + position.getZ(i + 1) + position.getZ(i + 2)) / 3;
      if (inHole(cx, cz) >= 1) for (let k = 0; k < 9; k++) kept.push(position.array[i * 3 + k]);
    }
    geometry.dispose();
    geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(kept), 3));
    position = geometry.attributes.position;
  }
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

/** The entry of `list` that `v` (in [0, 1]) falls on. */
export const pickTone = (list, v) => list[Math.max(0, Math.min(list.length - 1, Math.floor(v * list.length)))];
