import { addGroup } from '../../core/geometry.js';
import { hash2 } from '../../core/terrain.js';

// The eggs of The Big Egg: a real egg shape (round below, slimmer on top) in two halves that
// meet in one jagged line, speckled face by face, with a thin inner shell. The crack runs
// along that line from the front round to the back before the top comes off.
const SIDES = 16, ROWS = 4;
const seam = i => (i % 2 ? .2 : -.06) + .1 * hash2(i, 3); // where each corner of the jagged edge lies (latitude, radians)

/** An egg standing at (x, y, z), `rx` wide and `ry` high from its middle. */
export function createEgg(THREE, kit, parent, name, x, y, z, { rx, ry, color, spots, speckle = .12 }) {
  const egg = addGroup(THREE, parent, name, x, y, z);
  const skin = kit.birdSkin ??= new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const point = (lat, i, out = 1) => {
    const a = i / SIDES * Math.PI * 2, wide = Math.cos(lat) * (1 - .17 * Math.sin(lat));
    return [Math.sin(a) * rx * wide * out, Math.sin(lat) * ry * out, Math.cos(a) * rx * wide * out];
  };
  const tone = new THREE.Color(), base = new THREE.Color(color), dark = new THREE.Color(spots);
  const half = (from, to, out, inner) => {
    const positions = [], colors = [];
    const face = (a, b, c) => {
      positions.push(...a, ...b, ...c);
      const h = hash2(a[0] * 9 + b[1] * 5, c[2] * 9 + a[1] * 7);
      tone.copy(inner || h > speckle ? base : dark).multiplyScalar(inner ? .84 : .95 + .1 * h);
      for (let k = 0; k < 3; k++) colors.push(tone.r, tone.g, tone.b);
    };
    for (let r = 0; r < ROWS; r++) for (let i = 0; i < SIDES; i++) {
      const at = (row, j) => point(from(j) + (to(j) - from(j)) * row / ROWS, j, out);
      const a = at(r, i), b = at(r, i + 1), c = at(r + 1, i), d = at(r + 1, i + 1);
      face(a, b, d); face(a, d, c);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.computeVertexNormals();
    return geometry;
  };
  const inside = kit.shellInside ??= new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.BackSide });
  const pole = Math.PI / 2 - .001, lower = addGroup(THREE, egg, 'Egg bottom', 0, ry, 0), cap = addGroup(THREE, egg, 'Egg top', 0, ry, 0);
  for (const [group, from, to] of [[lower, () => -pole, seam], [cap, seam, () => pole]]) {
    kit.mesh(half(from, to, 1, false), skin, 0, 0, 0, 1, 1, 1, group);
    kit.mesh(half(from, to, .975, true), inside, 0, 0, 0, 1, 1, 1, group);
  }
  // The crack: short dark strokes along the seam, the front ones first.
  const strokes = [];
  for (let k = 0; k < SIDES; k++) {
    const i = (k % 2 ? 1 : -1) * Math.ceil(k / 2) + SIDES, a = point(seam(i % SIDES), i, 1.012), b = point(seam((i + 1) % SIDES), i + 1, 1.012), w = .022 * (1 + ry);
    const up = ([px, py, pz], s) => [px, py + s * w / 2, pz];
    strokes.push(...up(a, -1), ...up(b, -1), ...up(b, 1), ...up(a, -1), ...up(b, 1), ...up(a, 1));
  }
  const line = new THREE.BufferGeometry();
  line.setAttribute('position', new THREE.Float32BufferAttribute(strokes, 3));
  const crack = new THREE.Mesh(line, kit.crackInk ??= new THREE.MeshBasicMaterial({ color: 0x4a3f36 }));
  crack.name = 'Crack line';
  crack.position.y = ry;
  egg.add(crack);
  return { egg, cap, lower, rx, ry,
    /** How far the crack has run round the shell: 0 (whole) to 1. */
    crack(k) { crack.visible = k > 0; line.setDrawRange(0, Math.ceil(Math.min(1, k) * SIDES) * 6); } };
}
