import { addGroup } from '../../core/geometry.js';
import { scatter } from '../../core/greenery.js';
import { createPainter } from '../../core/painter.js';
import { hash2 } from '../../core/terrain.js';

// Plants of the highlands, each one painted geometry for many instances.
const painted = make => THREE => make(createPainter(THREE), THREE);

/** An areca or sugar palm, one unit tall: a ringed trunk and a crown of drooping fronds. */
export const palmGeometry = painted((paint, THREE) => {
  for (let i = 0; i < 6; i++) paint.add(new THREE.CylinderGeometry(.024 - i * .0015, .03 - i * .0015, .125, 6, 1, true), i % 2 ? 0x9a8262 : 0x826a4e, { at: [.05 * (i / 6) ** 2, .06 + i * .12, 0], turn: [0, i, -.02 * i] });
  const leaf = new THREE.BufferGeometry(), points = [], n = 5, edge = i => { const u = i / n; return [.34 * u, .1 * u - .25 * u * u, .034 * Math.sin(Math.PI * Math.min(1, .2 + u * .8)) + .004]; };
  for (let i = 0; i < n; i++) for (const side of [-1, 1]) {
    const [x, y, w] = edge(i), [a, b, v] = edge(i + 1), A = [x, y, 0], B = [a, b, 0], C = [x, y - .035, side * w * 1.5], D = [a, b - .04, side * v * 1.5];
    for (const face of side > 0 ? [[A, C, B], [B, C, D]] : [[A, B, C], [B, D, C]]) points.push(...face.flat());
  }
  leaf.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); leaf.computeVertexNormals();
  for (let i = 0; i < 11; i++) paint.add(leaf, (x, y) => (x < .1 ? 0x4b7a3c : y < -.06 ? 0x8fb552 : 0x6a9a48), { at: [.055, .76, 0], turn: [0, i * 2.4, .55 - .11 * (i % 5)], scale: [1, 1, 1.15] });
  for (let i = 0; i < 5; i++) paint.add(new THREE.IcosahedronGeometry(.022, 0), 0xd98a3a, { at: [.055 + .04 * Math.sin(i * 1.3), .72, .04 * Math.cos(i * 1.3)] });
  return paint.geometry();
});

/** A clump of bamboo, one unit tall: leaning culms with nodes and sprays of thin leaves. */
export const bambooGeometry = painted((paint, THREE) => {
  const culm = new THREE.CylinderGeometry(.011, .014, .24, 5, 1, true), blade = new THREE.OctahedronGeometry(1, 0);
  for (let c = 0; c < 8; c++) { const a = c * 2.4, r = .05 + .02 * (c % 3), lean = .08 + .05 * (c % 4), tall = .78 + .05 * (c % 5);
    for (let i = 0; i < 4; i++) { const u = (i + .5) / 4, out = r + lean * u * u * 1.7; paint.add(culm, i % 2 ? 0x9cab58 : 0x84994a, { at: [Math.sin(a) * out, u * tall, Math.cos(a) * out], turn: [lean * u * 1.9, a, 0], scale: [1, tall / .94, 1] }); }
    for (let i = 0; i < 5; i++) { const u = .5 + i * .11, out = r + lean * u * u * 1.7, b = a + i * 2.1; paint.add(blade, i % 2 ? 0x7ba24a : 0x9abb5a, { at: [Math.sin(a) * out + Math.sin(b) * .06, u * tall, Math.cos(a) * out + Math.cos(b) * .06], turn: [.5, b, 0], scale: [.024, .012, .095] }); } }
  return paint.geometry();
});

/** A banana plant, one unit tall. */
export const bananaGeometry = painted((paint, THREE) => {
  paint.add(new THREE.CylinderGeometry(.04, .06, .5, 7, 1, true), (x, y) => (y > .1 ? 0xa3b35c : 0x8d8a4c), { at: [0, .25, 0] });
  const half = new THREE.OctahedronGeometry(1, 0);
  for (let i = 0; i < 8; i++) { const a = i * 2.4, up = .75 - .13 * (i % 4); paint.add(half, (x, y, z) => (z < 0 ? 0x6fa044 : 0x9cc258), { at: [Math.sin(a) * .16, .5 + .24 * up, Math.cos(a) * .16], turn: [-up + .1, a, .2], scale: [.07, .014, .25] }); paint.add(half, 0x85b04e, { at: [Math.sin(a) * .36, .5 + .34 * up, Math.cos(a) * .36], turn: [.5 - up * .5, a, -.1], scale: [.055, .012, .13] }); }
  return paint.geometry();
});

/** Reeds with brown heads, one unit tall. */
export const reedGeometry = painted((paint, THREE) => {
  const blade = new THREE.ConeGeometry(.02, 1, 3, 1, true).translate(0, .5, 0);
  for (let i = 0; i < 7; i++) paint.add(blade, (x, y) => (y < .3 ? 0x5f8448 : 0x93b15a), { at: [.06 * Math.sin(i * 2.4), 0, .06 * Math.cos(i * 2.4)], turn: [.07 + .05 * (i % 3), i * 2.4, 0], scale: [1, .6 + .08 * (i % 5), 1] });
  for (let i = 0; i < 2; i++) paint.add(new THREE.CylinderGeometry(.022, .022, .17, 6), 0x8a5a3a, { at: [.05 - i * .1, .86 - i * .12, .02] }).add(new THREE.CylinderGeometry(.006, .006, .8, 4, 1, true), 0x7c9a50, { at: [.05 - i * .1, .42 - i * .1, .02] });
  return paint.geometry();
});

/** A fern, one unit wide. */
export const fernGeometry = painted((paint, THREE) => {
  const frond = new THREE.ConeGeometry(.5, 1, 3, 1).rotateX(Math.PI / 2).translate(0, 0, .5);
  for (let i = 0; i < 8; i++) paint.add(frond, (x, y, z) => (z < .4 ? 0x4b7a42 : 0x80aa55), { at: [0, .05, 0], turn: [-.65 + .2 * (i % 3), i * 2.4, 0], scale: [.17, .03, .5] });
  return paint.geometry();
});

const KINDS = { palm: palmGeometry, bamboo: bambooGeometry, banana: bananaGeometry, reed: reedGeometry, fern: fernGeometry };
/** `spots`: { palm: [[x, z, size], …], … }, standing on `height(x, z)`. */
export function createFlora(THREE, scene, spots, height = () => 0) {
  const group = addGroup(THREE, scene, 'Highland plants');
  for (const [kind, list] of Object.entries(spots)) if (list.length) scatter(THREE, group, KINDS[kind](THREE), `Plants (${kind})`, list.map(([x, z, s, y]) => [x, (y ?? height(x, z)) - .03, z, s, s * (.9 + .25 * hash2(x, z)), s, hash2(z, x) * 9, 0xffffff]), { painted: true });
  return group;
}
