// Shapes for the birds of The Ugly Duckling (birds.js): bodies, heads and beaks are lofts
// (rings of points along z, so a breast, a back and a tail flow into one skin instead of
// overlapping balls), painted per face; feathers are thin ridged blades; the neck is one
// tube that bends smoothly through its joints. Everything stays faceted low poly.

const hash = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); };
const lerp = (a, b, k) => a + (b - a) * k;

/** Interpolates a loft table ([z, half width, half height, centre height] rows) at z. */
export function sectionAt(table, z) {
  if (z <= table[0][0]) return table[0];
  for (let i = 1; i < table.length; i++) if (z <= table[i][0]) {
    const a = table[i - 1], b = table[i], k = (z - a[0]) / (b[0] - a[0]);
    return a.map((v, j) => lerp(v, b[j], k));
  }
  return table.at(-1);
}

/** Blends two tables with the same number of rows (the duckling growing into a swan). */
export const mixTable = (a, b, k) => a.map((row, i) => row.map((v, j) => lerp(v, b[i][j], k)));

/** The table in real units: widths × rx, heights × ry, lengths × rz. */
export const scaleTable = (table, rx, ry, rz) => table.map(([z, w, h, y]) => [z * rz, w * rx, h * ry, y * ry]);

/** A point on a loft's skin at z and angle a (0 = the bird's left side +x, π/2 = the top). */
export function skinPoint(table, z, a, out = 1) {
  const [, w, h, y] = sectionAt(table, z);
  return [Math.cos(a) * w * out, y + Math.sin(a) * h * out, z];
}

/**
 * A closed skin through the rows of `table`. `paint(k, up, speck)` gives each face its
 * colour: k from 0 (tail) to 1 (front), up from -1 (belly) to 1 (back), and a steady
 * random speck in [0, 1) for a downy, mottled look.
 */
export function loftGeometry(THREE, table, sides, paint) {
  const ring = i => Array.from({ length: sides }, (_, s) => {
    const [z, w, h, y] = table[i], a = (s + (i % 2) * .5) / sides * Math.PI * 2;
    return [Math.cos(a) * w, y + Math.sin(a) * h, z];
  });
  const rings = table.map((_, i) => ring(i)), positions = [], colors = [], c = new THREE.Color();
  const last = table.length - 1, z0 = table[0][0], z1 = table[last][0];
  const face = (a, b, d) => {
    positions.push(...a, ...b, ...d);
    const z = (a[2] + b[2] + d[2]) / 3, y = (a[1] + b[1] + d[1]) / 3, row = sectionAt(table, z);
    c.set(paint((z - z0) / (z1 - z0), Math.max(-1, Math.min(1, (y - row[3]) / (row[2] || 1))), hash(a[0] + d[1], b[2] + a[1])));
    for (let i = 0; i < 3; i++) colors.push(c.r, c.g, c.b);
  };
  for (let i = 0; i < last; i++) for (let s = 0; s < sides; s++) {
    // Rows are turned half a side against each other: even triangles, no long stripes.
    const n = (s + 1) % sides, p = rings[i][s], q = rings[i][n], r = rings[i + 1][s], t = rings[i + 1][n];
    if (i % 2) { face(p, q, t); face(p, t, r); } else { face(p, q, r); face(q, t, r); }
  }
  const middle = i => [0, table[i][3], table[i][0]];
  for (let s = 0; s < sides; s++) {
    const n = (s + 1) % sides;
    face(middle(0), rings[0][n], rings[0][s]);
    face(middle(last), rings[last][s], rings[last][n]);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}

/** One feather, 1 long (root at 0, tip at z = -1), 1 wide, with a raised quill line. */
export function featherGeometry(THREE) {
  const edge = [[.16, 0], [.42, -.28], [.5, -.6], [.34, -.86], [0, -1]];
  const right = edge.map(([x, z]) => [x, 0, z]), left = edge.slice(0, -1).map(([x, z]) => [-x, 0, z]).reverse();
  const outline = [...right, ...left], top = [0, .09, -.5], under = [0, -.03, -.5], positions = [];
  outline.forEach((p, i) => { const q = outline[(i + 1) % outline.length]; positions.push(...top, ...p, ...q, ...under, ...q, ...p); });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  return geometry;
}

/** A webbed foot on the ground: three ridged toes with skin between them, 1 long toward +z, and a small toe behind. */
export function webGeometry(THREE) {
  const heel = [0, .2, -.06], tips = [[-.52, .05, .7], [0, .05, 1], [.52, .05, .7]], skin = [[-.25, .02, .66], [.25, .02, .66]], sides = [[-.13, .02, -.1], [.13, .02, -.1]];
  const ridge = tips.map(tip => tip.map((v, i) => (i === 1 ? .17 : heel[i] + (v - heel[i]) * .6)));
  const positions = [], face = (...points) => { for (const p of points) positions.push(...p); };
  const slope = (left, toe, right) => face(heel, left, ridge[toe], left, tips[toe], ridge[toe], heel, ridge[toe], right, ridge[toe], tips[toe], right);
  slope(sides[0], 0, skin[0]); slope(skin[0], 1, skin[1]); slope(skin[1], 2, sides[1]);
  face(heel, sides[1], [0, .05, -.34], heel, [0, .05, -.34], sides[0]);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * The neck: one tube from inside the chest to inside the head through `joints` (a chain of
 * groups, each a child of the one before; `parent` holds the first) and `head`. `radius(u)`
 * is its thickness and `paint(u, front)` its colour. Call `bend()` after posing the joints.
 */
export function createNeckTube(THREE, parent, joints, head, material, { radius, paint, sides = 9, rows = 12 }) {
  const count = (rows + 1) * sides, positions = new Float32Array(count * 3), colors = new Float32Array(count * 3), index = [], c = new THREE.Color();
  for (let i = 0; i <= rows; i++) for (let s = 0; s < sides; s++) {
    c.set(paint(i / rows, Math.sin(s / sides * Math.PI * 2), hash(i, s))).toArray(colors, (i * sides + s) * 3);
    if (i === rows) continue;
    const n = (s + 1) % sides, p = i * sides + s, q = i * sides + n;
    index.push(p, p + sides, q, q, p + sides, q + sides);
  }
  const geometry = new THREE.BufferGeometry();
  const place = new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position', place);
  geometry.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(count * 3).fill(.577), 3)); // the flat shading works out its own
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.setIndex(index);
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .4, .4), 2.2); // wide enough for every pose
  const tube = new THREE.Mesh(geometry, material);
  tube.name = 'Neck';
  parent.add(tube);
  const matrix = new THREE.Matrix4(), points = Array.from({ length: joints.length + 3 }, () => new THREE.Vector3());
  const at = new THREE.Vector3(), ahead = new THREE.Vector3(), right = new THREE.Vector3(), front = new THREE.Vector3();
  function curve(u, out) {
    const f = Math.min(.99999, Math.max(0, u)) * (points.length - 1), i = Math.floor(f), k = f - i, k2 = k * k, k3 = k2 * k;
    const p0 = points[Math.max(0, i - 1)], p1 = points[i], p2 = points[i + 1], p3 = points[Math.min(points.length - 1, i + 2)];
    for (const axis of ['x', 'y', 'z']) out[axis] = .5 * (2 * p1[axis] + (p2[axis] - p0[axis]) * k
      + (2 * p0[axis] - 5 * p1[axis] + 4 * p2[axis] - p3[axis]) * k2 + (3 * p1[axis] - p0[axis] - 3 * p2[axis] + p3[axis]) * k3);
    return out;
  }
  return { tube,
    bend() {
      matrix.identity();
      joints.forEach((joint, i) => { joint.updateMatrix(); matrix.multiply(joint.matrix); points[i + 1].setFromMatrixPosition(matrix); });
      points.at(-2).copy(head.position).multiplyScalar(.6).applyMatrix4(matrix);
      points.at(-1).copy(head.position).applyMatrix4(matrix);
      points[0].copy(points[1]).multiplyScalar(.72); // rooted inside the breast
      for (let i = 0; i <= rows; i++) {
        const u = i / rows, r = radius(u);
        curve(u, at);
        curve(Math.min(1, u + .02), ahead).sub(curve(Math.max(0, u - .02), right)).normalize();
        right.set(1, 0, 0).addScaledVector(ahead, -ahead.x).normalize();
        front.crossVectors(right, ahead).normalize(); // the throat side
        for (let s = 0; s < sides; s++) {
          const a = s / sides * Math.PI * 2, x = Math.cos(a) * r, y = Math.sin(a) * r, o = (i * sides + s) * 3;
          positions[o] = at.x + right.x * x + front.x * y;
          positions[o + 1] = at.y + right.y * x + front.y * y;
          positions[o + 2] = at.z + right.z * x + front.z * y;
        }
      }
      place.needsUpdate = true;
    } };
}
