import { EGG_LEAF, leafRise, leafSpan } from './milkweed.js';
import { chance } from './props.js';

// Leaves that really get eaten. A leaf is cut into many small triangles, sorted by the bite
// that takes them, so a bite only shortens the draw range: no geometry changes in play.

/** A flat list of triangles [corners, when] as one geometry; `eat(amount)` 0..1 of `last` bites. */
export function createEaten(THREE, triangles, { color = null } = {}) {
  const sorted = [...triangles].sort((a, b) => b.when - a.when), geometry = new THREE.BufferGeometry(), times = sorted.map(face => face.when).reverse();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(sorted.flatMap(face => face.corners.flat()), 3));
  if (color) { const c = new THREE.Color(); geometry.setAttribute('color', new THREE.Float32BufferAttribute(sorted.flatMap(face => { c.set(face.color); return [c.r, c.g, c.b, c.r, c.g, c.b, c.r, c.g, c.b]; }), 3)); }
  geometry.computeVertexNormals();
  return { geometry, eat(amount) { let n = 0; while (n < times.length && times[n] < amount) n++; geometry.setDrawRange(0, (times.length - n) * 3); } };
}

/**
 * A milkweed leaf along +x, as long and wide as the egg's leaf. `bites` are [x, z, radius] in
 * the order they are taken; the middle rib always stays, as caterpillars leave it.
 */
export function createEatenLeaf(THREE, bites, { along = 60, across = 30, under = 0xa4d47c, tint = 0x5fae48 } = {}) {
  const top = new THREE.Color(tint), low = new THREE.Color(under), vein = new THREE.Color(0xc4e494), faces = [];
  const at = (i, j, s) => { const u = i / along, v = j / across * 2 - 1; return [u * EGG_LEAF.length, leafRise(u, v, EGG_LEAF) + s * .05 * (1 - v ** 4), v * leafSpan(u)]; };
  for (let i = 0; i < along; i++) for (let j = 0; j < across; j++) for (const s of [1, -1]) {
    const a = at(i, j, s), b = at(i + 1, j, s), c = at(i + 1, j + 1, s), d = at(i, j + 1, s), v = Math.abs((j + .5) / across * 2 - 1), u = (i + .5) / along;
    const onVein = Math.abs((((u - .1 * v) * 9) % 1 + 1) % 1 - .5) < .1 && v < .9, color = (s > 0 ? top : low).clone().lerp(vein, onVein ? .65 : .08 * chance(i * 31 + j));
    for (const corners of s > 0 ? [[a, d, c], [a, c, b]] : [[a, c, d], [a, b, c]]) {
      const x = (corners[0][0] + corners[1][0] + corners[2][0]) / 3, z = (corners[0][2] + corners[1][2] + corners[2][2]) / 3;
      const bite = Math.abs(z) < .16 ? -1 : bites.findIndex(([bx, bz, r]) => Math.hypot(x - bx, z - bz) < r);
      faces.push({ corners, color, when: bite < 0 ? 2 : (bite + .5) / bites.length });
    }
  }
  return createEaten(THREE, faces, { color: true });
}

/** A round leaf that stands upright, with a heart that is eaten out of it from the middle. */
export function createHeartLeaf(THREE, { width = 3, height = 3.4, cells = 46 } = {}) {
  const faces = [], tone = new THREE.Color();
  const inside = (x, y) => Math.hypot(x / (width / 2), y / (height / 2)) < 1 - .02 * Math.sin(Math.atan2(y, x) * 9);
  const heart = (x, y) => { const h = x / .78, k = (y + .06) / .74, q = h * h + k * k - 1; return q ** 3 - h * h * k ** 3; };
  for (let i = 0; i < cells; i++) for (let j = 0; j < cells; j++) {
    const x = (i / cells - .5) * width, y = (j / cells - .5) * height, w = width / cells, t = height / cells, bow = (px, py) => [px, py, -.1 * (px * px + py * py)];
    if (!inside(x + w / 2, y + t / 2)) continue;
    const mid = heart(x + w / 2, y + t / 2) < 0, far = Math.hypot(x + w / 2, y + t / 2 + .1) + .1 * Math.sin(Math.atan2(y, x) * 5), line = Math.abs(x + w / 2) < .05 || Math.abs((((y + Math.abs(x) * -.6) * 2) % 1 + 1) % 1 - .5) < .07;
    tone.set(line ? 0xc4e494 : chance(i * 47 + j) > .5 ? 0x66b84c : 0x5fae48);
    const a = bow(x, y), b = bow(x + w, y), c = bow(x + w, y + t), d = bow(x, y + t);
    for (const corners of [[a, b, c], [a, c, d]]) faces.push({ corners, color: tone.clone(), when: mid ? Math.min(.99, far / 1.15) : 2 });
  }
  return createEaten(THREE, faces, { color: true });
}
