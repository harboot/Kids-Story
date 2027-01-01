import { createPainter } from '../../core/painter.js';
import { hash2, waves } from '../../core/terrain.js';

// Worn old walls and floors, each one mesh with its colours in the vertices.

/** Flagstones with bevelled edges and dark joints between (x0, z0) and (x1, z1); their tops are at y 0. */
export function flagstones(THREE, parent, { x0, x1, z0, z1, tones, joint = 0x8a6c52, row = 1, long = 1.5, name = 'Stone floor' }) {
  const paint = createPainter(THREE), slab = new THREE.BoxGeometry(1, 1, 1), p = slab.attributes.position, c = new THREE.Color();
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) * .94); p.setZ(i, p.getZ(i) * .93); }
  slab.computeVertexNormals();
  paint.add(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2), joint, { at: [(x0 + x1) / 2, -.018, (z0 + z1) / 2] });
  for (let z = z0, j = 0; z < z1 - .05; j++) {
    const deep = Math.min(z1 - z, row * (.86 + .28 * hash2(j, 3)));
    for (let x = x0 - long * hash2(j, 7), i = 0; x < x1 - .02; i++) {
      const wide = long * (.68 + .6 * hash2(i, j)), a = Math.max(x0, x), b = Math.min(x1, x + wide); x += wide;
      if (b - a < .12) continue;
      const tone = tones[Math.floor(hash2(i * 3.1, j * 1.7) * tones.length)], lift = -.006 * hash2(j, i);
      c.set(tone).multiplyScalar(.94 + .1 * hash2(i + 5, j));
      paint.add(slab, c.getHex(), { at: [(a + b) / 2, -.03 + lift, z + deep / 2], scale: [b - a - .035, .06, deep - .035] });
    }
    z += deep;
  }
  const floor = paint.mesh(name, parent, { flatShading: true }); floor.receiveShadow = true;
  return floor;
}

/**
 * Uneven plaster over a wall. `place(u, y, out)` gives the point at `u` along the wall, `y` high and
 * `out` in front of it; `holes` are [u0, u1, y0, y1]; `tint(u, y, color)` paints it.
 */
export function plasterWall(THREE, parent, { from, to, height, holes = [], place, tint, cell = .42, rough = .02, name = 'Plaster' }) {
  const list = (a, b, cuts) => { const marks = [a, ...cuts.filter(v => v > a + .01 && v < b - .01), b].sort((m, n) => m - n), out = [a]; for (let i = 1; i < marks.length; i++) { const n = Math.max(1, Math.round((marks[i] - marks[i - 1]) / cell)); for (let j = 1; j <= n; j++) out.push(marks[i - 1] + (marks[i] - marks[i - 1]) * j / n); } return out; };
  const us = list(from, to, holes.flatMap(h => [h[0], h[1]])), ys = list(0, height, holes.flatMap(h => [h[2], h[3]])), points = [], colors = [], index = [], c = new THREE.Color();
  for (const y of ys) for (const u of us) {
    points.push(...place(u, y, .02 + rough * waves(u * 9, y * 9)));
    tint(u, y, c); c.multiplyScalar(.93 + .1 * waves(u * 6 + 3, y * 7) + .03 * hash2(u, y)); colors.push(c.r, c.g, c.b);
  }
  const n = us.length;
  for (let j = 0; j < ys.length - 1; j++) for (let i = 0; i < n - 1; i++) {
    const u = (us[i] + us[i + 1]) / 2, y = (ys[j] + ys[j + 1]) / 2;
    if (holes.some(h => u > h[0] && u < h[1] && y > h[2] && y < h[3])) continue;
    const a = j * n + i; index.push(a, a + 1, a + n, a + 1, a + n + 1, a + n);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); geometry.setIndex(index); geometry.computeVertexNormals();
  const wall = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); wall.name = name; wall.receiveShadow = true; parent.add(wall);
  return wall;
}
