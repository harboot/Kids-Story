// Collects coloured shapes into one geometry, so a whole part of a figure or a plant is one mesh.
import * as THREE from '../vendor/three.module.min.js';
import { loftGeometry } from '../core/humanoid/geometry.js';

const UNIT = new THREE.IcosahedronGeometry(1, 1), FINE = new THREE.IcosahedronGeometry(1, 3), CUBE = new THREE.BoxGeometry(1, 1, 1);
const euler = new THREE.Euler(), turn = new THREE.Quaternion(), at = new THREE.Vector3(), size = new THREE.Vector3(), matrix = new THREE.Matrix4();

export function createMold() {
  const position = [], normal = [], color = [], tint = new THREE.Color();
  const mold = {
    /** `paint` is a colour, or a function of the vertex in the shape's own space. */
    add(geometry, paint, { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], q } = {}) {
      matrix.compose(at.set(...p), q ?? turn.setFromEuler(euler.set(...r)), size.set(...s));
      const flat = geometry.index ? geometry.toNonIndexed() : geometry.clone(), own = flat.attributes.position.clone();
      flat.applyMatrix4(matrix);
      for (let i = 0; i < own.count; i++) {
        tint.set(typeof paint === 'function' ? paint(own.getX(i), own.getY(i), own.getZ(i)) : paint);
        color.push(tint.r, tint.g, tint.b);
      }
      for (const value of flat.attributes.position.array) position.push(value);
      for (const value of flat.attributes.normal.array) normal.push(value);
      flat.dispose();
      return mold;
    },
    ball: (paint, p, s, r) => mold.add(UNIT, paint, { p, s, r }),
    smooth: (paint, p, s, r, q) => mold.add(FINE, paint, { p, s, r, q }),
    box: (paint, p, s, r) => mold.add(CUBE, paint, { p, s, r }),
    loft: (paint, rows, segments = 12, place) => mold.add(loftGeometry(rows, segments), paint, place),
    /** A ring of fur tufts: an ellipse of uneven balls. */
    fur(paint, y, rx, rz, tuft, count) {
      for (let i = 0; i < count; i++) {
        const a = i / count * Math.PI * 2, k = 1 + .16 * Math.sin(i * 2.4);
        mold.ball(paint, [Math.sin(a) * rx, y + .12 * tuft * Math.sin(i * 1.7), Math.cos(a) * rz], [tuft * k, tuft * (1.9 - k) * .9, tuft * k], [i, i * 1.3, 0]);
      }
      return mold;
    },
    finish() {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
      geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(color, 3));
      return geometry;
    },
  };
  return mold;
}

/** A closed tapering strand through `points`, `w(u)` wide along `wide` and `d(u)` thick. */
export function strand(points, w, d, wide = [1, 0, 0], { steps = 9, sides = 6 } = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  const across = new THREE.Vector3(), out = new THREE.Vector3(), spot = new THREE.Vector3(), along = new THREE.Vector3(), position = [], index = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    curve.getPoint(u, spot);
    curve.getTangent(u, along);
    across.set(...wide).addScaledVector(along, -along.dot(across)).normalize();
    out.crossVectors(along, across);
    for (let k = 0; k < sides; k++) {
      const a = k / sides * Math.PI * 2, x = Math.cos(a) * w(u), z = Math.sin(a) * d(u);
      position.push(spot.x + across.x * x + out.x * z, spot.y + across.y * x + out.y * z, spot.z + across.z * x + out.z * z);
    }
  }
  for (let i = 0; i < steps; i++) for (let k = 0; k < sides; k++) {
    const a = i * sides + k, b = i * sides + (k + 1) % sides, c = a + sides, e = b + sides;
    index.push(a, b, c, b, e, c);
  }
  const last = steps * sides;
  for (let k = 1; k < sides - 1; k++) index.push(0, k + 1, k, last, last + k, last + k + 1);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

/** A leaf or petal: an open sheet from the origin along +z, `fold` up at its sides, hanging by `droop`. */
export function sheet(length, width, { droop = .2, fold = .15, belly = .6, steps = 7 } = {}) {
  const position = [], index = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps, half = width * Math.sin(Math.PI * Math.pow(u, belly)) * (i === steps ? 0 : 1) + (i ? 0 : width * .08);
    for (const k of [-1, -.5, 0, .5, 1]) position.push(k * half, fold * width * k * k + Math.sin(u * Math.PI * .5) * droop * .5 * length - droop * length * u * u, u * length);
  }
  for (let i = 0; i < steps; i++) for (let k = 0; k < 4; k++) {
    const a = i * 5 + k;
    index.push(a, a + 5, a + 1, a + 1, a + 5, a + 6);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

/** The lightest blade of grass or petal: three flat triangles from `foot` over `bend` to `tip`. */
export function blade(foot, bend, tip, half, across = [1, 0, 0]) {
  const at = (p, k, w) => [p[0] + across[0] * k * w, p[1] + across[1] * k * w, p[2] + across[2] * k * w];
  const a = at(foot, -1, half), b = at(foot, 1, half), c = at(bend, -1, half * .8), d = at(bend, 1, half * .8), geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...b, ...d, ...c, ...c, ...d, ...tip], 3));
  geometry.computeVertexNormals();
  return geometry;
}
