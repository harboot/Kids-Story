// Clothes as real cloth: surfaces that run round a body and fall in folds (first made for
// Rapunzel's cast). Put each on a joint of the rig; what swings gets a named group.
const TAU = Math.PI * 2;

/**
 * A cloth surface through `rings` ([y, half width, half depth, z offset], from the hem up).
 * It runs round the body from angle `from` to `to` (0 = the front); `folds` waves of `amp`
 * (a share of the width) deepen toward the hem; `off` lifts it clear of the cloth below.
 */
export function drape(THREE, rings, { from = 0, to = TAU, segments = 28, folds = 0, amp = 0, off = 0, taper = true } = {}) {
  const closed = Math.abs(to - from - TAU) < 1e-6, columns = closed ? segments : segments + 1;
  const points = [], index = [], last = rings.length - 1;
  rings.forEach(([y, rx, rz, dz = 0], row) => {
    const deep = taper ? (1 - row / last) ** 1.3 : 1;
    for (let i = 0; i < columns; i++) {
      const a = from + (to - from) * i / segments, k = 1 + amp * deep * Math.cos(a * folds);
      points.push(Math.sin(a) * (rx * k + off), y, Math.cos(a) * (rz * k + off) + dz);
    }
  });
  for (let row = 0; row < last; row++) for (let i = 0; i < segments; i++) {
    const a = row * columns + i, b = row * columns + (i + 1) % columns;
    index.push(a, b, a + columns, b, b + columns, a + columns);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

/** Soft cloth in `color`, seen from both sides (one material per colour and scene). */
export function cloth(THREE, kit, color) {
  const cache = kit.cloths ??= new Map();
  if (!cache.has(color)) cache.set(color, new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide }));
  return cache.get(color);
}
