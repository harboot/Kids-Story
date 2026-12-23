import * as THREE from '../../vendor/three.module.min.js';

// Sculpting tools for the people and creatures of The Little Mermaid (figure.js, tail.js,
// swimmers.js): surfaces with a colour at every point, joined into one mesh per joint. The
// scenes build them with few, flat facets; AR builds the same shapes fine and smooth.
export const TAU = Math.PI * 2, RAD = Math.PI / 180;
/** A colour (0xrrggbb or '#rrggbb') as linear [r, g, b]. */
export const rgb = value => new THREE.Color(value).toArray();
export const blend = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
export const lighter = (a, k = .3) => blend(a, [1, 1, 1], k);
export const darker = (a, k = .35) => blend(a, [0, 0, 0], k);
const sub = (a, b) => a.map((v, i) => v - b[i]);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const unit = a => { const n = Math.hypot(...a) || 1; return a.map(v => v / n); };

/**
 * A smooth surface: `nu` x `nv` cells of `at(u, v)` ([x, y, z], u and v in 0..1). `wrap`
 * joins u = 1 to u = 0 without a seam, `caps` closes both ends. `color` is an [r, g, b] or
 * a function of (u, v). A wrapped surface faces outward; an open one away from `from`.
 */
export function surface(nu, nv, at, color, { wrap = true, caps = false, from = [0, 0, 0] } = {}) {
  const points = [], colors = [], index = [], cols = wrap ? nu : nu + 1;
  const paint = typeof color === 'function' ? color : () => color;
  for (let j = 0; j <= nv; j++) for (let i = 0; i < cols; i++) { points.push(at(i / nu, j / nv)); colors.push(paint(i / nu, j / nv)); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * cols + i, b = j * cols + (i + 1) % cols;
    index.push(a, a + cols, b, b, a + cols, b + cols);
  }
  if (caps) for (const j of [0, nv]) {
    const ring = points.slice(j * cols, (j + 1) * cols), centre = points.length;
    points.push([0, 1, 2].map(k => ring.reduce((sum, p) => sum + p[k], 0) / cols));
    colors.push(paint(0, j / nv));
    for (let i = 0; i < nu; i++) {
      const a = j * cols + i, b = j * cols + (i + 1) % cols;
      index.push(...(j ? [centre, b, a] : [centre, a, b]));
    }
  }
  let facing = 0;
  const middle = wrap ? points[0] : from;
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = [0, 1, 2].map(k => sub(points[index[i + k]], middle));
    facing += wrap ? dot(a, cross(b, c)) : dot(a, cross(sub(b, a), sub(c, a)));
  }
  if (facing < 0) for (let i = 0; i < index.length; i += 3) [index[i], index[i + 1]] = [index[i + 1], index[i]];
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points.flat(), 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors.flat(), 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

/** An egg shape of half-sizes `size` round `centre`, in the axes `frame` (three unit vectors). */
export function ellipsoid(centre, size, color, { nu = 20, nv = 12, frame = [[1, 0, 0], [0, 1, 0], [0, 0, 1]] } = {}) {
  return surface(nu, nv, (u, v) => {
    const f = (v * .98 + .01 - .5) * Math.PI, a = u * TAU;
    const p = [size[0] * Math.cos(f) * Math.sin(a), size[1] * Math.sin(f), size[2] * Math.cos(f) * Math.cos(a)];
    return centre.map((c, k) => c + frame[0][k] * p[0] + frame[1][k] * p[1] + frame[2][k] * p[2]);
  }, color, { caps: true });
}

/** A value at `y` in `rows` ([y, a, b, …], y rising), eased between the rows. */
export function curve(rows) {
  const slope = (i, k) => {
    const a = rows[Math.max(0, i - 1)], b = rows[Math.min(rows.length - 1, i + 1)];
    return (b[k] - a[k]) / (b[0] - a[0]);
  };
  return y => {
    let i = 0;
    while (i < rows.length - 2 && y > rows[i + 1][0]) i++;
    const a = rows[i], b = rows[i + 1], h = b[0] - a[0], t = Math.max(0, Math.min(1, (y - a[0]) / h));
    return a.slice(1).map((v, n) => {
      const k = n + 1, t2 = t * t, t3 = t2 * t;
      return v * (2 * t3 - 3 * t2 + 1) + b[k] * (3 * t2 - 2 * t3) + h * (slope(i, k) * (t3 - 2 * t2 + t) + slope(i + 1, k) * (t3 - t2));
    });
  };
}

/** A body's outline: rows of [y, half-width, half-depth, forward = 0]; gives (angle, y, off) -> point. */
export function outline(rows, ruffle = () => 1) {
  const row = curve(rows.map(([y, w, d, z = 0]) => [y, w, d, z]));
  return (a, y, off = 0) => {
    const [w, d, z] = row(y), k = ruffle(a, y);
    return [(w * k + off) * Math.sin(a), y, z + (d * k + off) * Math.cos(a)];
  };
}

/** A tube through `points`; `width(v)` and `thick(v)` are its half-sizes across and away from `centre`. */
export function sweep(points, width, thick, color, { nu = 12, nv = 24, centre = null, ridges = 0 } = {}) {
  const path = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  const rings = Array.from({ length: nv + 1 }, (_, j) => {
    const at = path.getPoint(j / nv).toArray(), along = path.getTangent(j / nv).toArray();
    const away = centre ? sub(at, centre) : Math.abs(along[2]) > .9 ? [0, 1, 0] : [0, 0, 1];
    const side = unit(cross(along, away));
    return { at, side, out: unit(cross(side, along)) };
  });
  return surface(nu, nv, (u, v) => {
    const { at, side, out } = rings[Math.round(v * nv)], a = u * TAU, groove = 1 + ridges * Math.cos(a * 6 + v * 5);
    return at.map((c, k) => c + side[k] * Math.cos(a) * width(v) * groove + out[k] * Math.sin(a) * thick(v) * groove);
  }, color, { caps: true });
}
/** A tube's half-size that rounds off at both ends. */
export const rounded = (r, start = .12, end = .12) => v => r * Math.sqrt(Math.max(.002, Math.min(1, v / start) * (2 - Math.min(1, v / start)) * Math.min(1, (1 - v) / end) * (2 - Math.min(1, (1 - v) / end))));

/** One geometry out of several, all with positions, normals, colours and an index. */
export function join(parts) {
  const out = new THREE.BufferGeometry(), index = [];
  let base = 0;
  for (const part of parts) {
    for (const i of part.index.array) index.push(base + i);
    base += part.attributes.position.count;
  }
  for (const name of ['position', 'normal', 'color']) {
    const array = new Float32Array(base * 3);
    let at = 0;
    for (const part of parts) { array.set(part.attributes[name].array, at); at += part.attributes[name].array.length; }
    out.setAttribute(name, new THREE.BufferAttribute(array, 3));
  }
  out.setIndex(index);
  return out;
}
