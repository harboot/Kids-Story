import { hash2 } from '../../core/terrain.js';

// The shapes the story's plants are made of (flora.js, nature.js): all faceted low poly,
// built once per scene and kept on its kit.

/** One flat-shaded geometry out of several (each already moved into place). */
export function join(THREE, parts) {
  const positions = [];
  for (const part of parts) positions.push(...(part.index ? part.toNonIndexed() : part).attributes.position.array);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  return geometry;
}
const surface = (THREE, positions) => {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  return geometry;
};
/** A fold of skin seen from both sides: each triangle and its back. */
const leafy = triangles => triangles.flatMap(([a, b, c]) => [...a, ...b, ...c, ...a, ...c, ...b]);

const MAKE = {
  /** A clump of leaves (or a worn stone): a ball pushed in and out, 1 in radius. */
  lump(THREE) {
    const ball = new THREE.IcosahedronGeometry(1, 1), p = ball.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = .84 + .3 * hash2(Math.round(x * 50) + Math.round(y * 50) * .37, Math.round(z * 50));
      p.setXYZ(i, x * k, y * k, z * k);
    }
    ball.computeVertexNormals();
    return ball;
  },
  /** A blade of grass or reed, 1 tall, bending over toward +x at its tip. */
  blade(THREE) {
    const at = k => [.22 * k * k, k], ring = (k, r) => [0, 1, 2].map(i => { const a = i * 2.094, [x, y] = at(k); return [x + Math.cos(a) * r, y, Math.sin(a) * r]; });
    const rows = [ring(0, .045), ring(.45, .04), ring(.8, .024)], tip = [...at(1), 0], out = [];
    for (let i = 0; i < 2; i++) for (let s = 0; s < 3; s++) { const n = (s + 1) % 3; out.push(...rows[i][s], ...rows[i + 1][s], ...rows[i][n], ...rows[i][n], ...rows[i + 1][s], ...rows[i + 1][n]); }
    for (let s = 0; s < 3; s++) out.push(...rows[2][s], ...tip, ...rows[2][(s + 1) % 3]);
    return surface(THREE, out);
  },
  /** A tuft of four grass blades, about .3 tall. */
  tuft(THREE) {
    const blade = (x, z, lean, h) => new THREE.ConeGeometry(.028, h, 3).translate(0, h / 2, 0).rotateZ(lean).translate(x, 0, z);
    return join(THREE, [blade(0, 0, 0, .34), blade(.05, .03, -.35, .27), blade(-.05, -.02, .38, .28), blade(.01, .06, .15, .22)]);
  },
  /** An open flower facing up, 1 in radius: six petals in a shallow cup. */
  bloom(THREE) {
    const triangles = [];
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3, to = (turn, r, y) => [Math.cos(a + turn) * r, y, Math.sin(a + turn) * r];
      const [root, left, tip, right] = [[0, 0, 0], to(-.42, .7, .2), to(0, 1, .34), to(.42, .7, .2)];
      triangles.push([root, tip, left], [root, right, tip]);
    }
    return surface(THREE, leafy(triangles));
  },
  /** A broad heart-shaped leaf in the xy plane, 2 wide and 2 high with its stalk at -y, folded along its rib. */
  heart(THREE) {
    const half = [[0, -.62], [.4, -1], [.84, -.72], [1, -.15], [.74, .42], [.34, .8], [0, 1]], triangles = [];
    for (const side of [-1, 1]) for (let i = 0; i + 1 < half.length; i++) {
      const edge = ([x, y]) => [side * x, y, .26 * x - .1 * Math.abs(y)], rib = y => [0, y * .8, .06 * (1 - y * y)];
      const a = edge(half[i]), b = edge(half[i + 1]), c = rib(half[i][1]), d = rib(half[i + 1][1]);
      const pair = [[c, a, b], [c, b, d]];
      triangles.push(...pair);
    }
    return surface(THREE, leafy(triangles));
  },
  /** A hanging willow twig, 1 long down from 0: a thin stem with pairs of narrow leaves. */
  frond(THREE) {
    const out = [], at = k => [.1 * Math.sin(k * 2.6), -k, .06 * Math.sin(k * 4)];
    for (let i = 0; i < 9; i++) {
      const k = (i + .5) / 9.6, [x, y, z] = at(k), side = i % 2 ? 1 : -1, long = .2 - .09 * k, turn = i * 1.9;
      const dx = Math.cos(turn) * side, dz = Math.sin(turn) * side, root = [x, y, z], tip = [x + dx * long * .5, y - long, z + dz * long * .5];
      const mid = s => [x + dx * long * .24 - dz * s * .024, y - long * .45, z + dz * long * .24 + dx * s * .024];
      out.push([root, mid(1), tip], [root, tip, mid(-1)]);
    }
    for (let i = 0; i < 3; i++) { const a = at(i / 3), b = at((i + 1) / 3); out.push([[a[0] - .008, a[1], a[2]], b, [a[0] + .008, a[1], a[2]]]); }
    return surface(THREE, leafy(out));
  },
};
/** The shape `name` of this scene's kit, made the first time it is asked for. */
export const leafShape = (THREE, kit, name) => (kit.leafShapes ??= {})[name] ??= MAKE[name](THREE);
