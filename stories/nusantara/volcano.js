// The ash mountains of the Tengger caldera: flanks cut by gullies that fan out at the foot,
// a jagged rim and a crater you can look into, painted face by face into one geometry.
const noise = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

/**
 * `height` high above its origin, `base` and `top` radius. `tints` are [ridge, gully, rim].
 * `depth` is how deep the crater goes (0 leaves a flat top of `floor` colour).
 */
export function createVolcanoGeometry(THREE, { base, top, height, tints, floor = 0x4a3430, ridges = 18, depth = height * .25, seed = 1 }) {
  const sides = ridges * 4, levels = [0, .08, .2, .34, .5, .66, .8, .91, 1], positions = [], colors = [];
  const [ridge, gully, rim] = tints.map(tint => new THREE.Color(tint)), pit = new THREE.Color(floor), sulfur = new THREE.Color(0xd8b85a), c = new THREE.Color();
  const groove = j => [0, .55, 1, .4][j % 4] * (.55 + .45 * noise(Math.floor(j / 4) % ridges, seed)); // 0 on a spine, 1 in a gully
  const rings = levels.map((v, level) => Array.from({ length: sides }, (_, j) => {
    const a = (j + (level % 3 - 1) * .35) / sides * Math.PI * 2, g = groove(j);
    const cut = .2 * g * Math.sin(Math.PI * (.12 + .83 * v)), toe = level ? 0 : .14 * (1 - g);
    const r = (top + (base - top) * (1 - v) ** 1.55) * (1 - cut + toe) * (level && v < 1 ? .97 + .06 * noise(j, level + seed) : 1);
    const y = height * v + (v === 1 ? height * .045 * (noise(j, seed + 9) - .6) : 0);
    return [Math.sin(a) * r, y, Math.cos(a) * r, c.copy(ridge).lerp(gully, g).lerp(rim, Math.max(0, v - .7) / .3 * .8).multiplyScalar(.95 + .1 * noise(j, level * 3 + seed)).clone()];
  }));
  if (depth > 0) for (const [k, down] of [[.86, .12], [.66, .55], [.4, .88], [.12, 1]]) {
    rings.push(Array.from({ length: sides }, (_, j) => {
      const a = j / sides * Math.PI * 2, r = top * k * (.93 + .14 * noise(j, k * 10 + seed));
      return [Math.sin(a) * r, height - depth * down, Math.cos(a) * r, c.copy(rim).lerp(pit, Math.min(1, down * 1.5)).lerp(sulfur, noise(j, k * 20) > .82 ? .6 : 0).clone()];
    }));
  }
  const last = rings[rings.length - 1], lid = [0, height - depth, 0, depth > 0 ? pit : new THREE.Color(floor)];
  const triangle = (...points) => { const tint = points[0][3]; for (const [x, y, z] of points) { positions.push(x, y, z); colors.push(tint.r, tint.g, tint.b); } };
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < sides; j++) {
    const next = (j + 1) % sides, a = rings[i][j], b = rings[i][next], d = rings[i + 1][j], e = rings[i + 1][next];
    triangle(a, b, e); triangle(a, e, d);
  }
  for (let j = 0; j < sides; j++) triangle(lid, last[j], last[(j + 1) % sides]);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}

/** A slab of the earth lifted out: a sandy top at y 0, layers of rock narrowing to a ragged point `depth` below. */
export function createIslandGeometry(THREE, { radius, depth, sides = 44 }) {
  const positions = [], colors = [], c = new THREE.Color();
  const rings = [[.985, 0, 0xc2aa90], [1, -.05, 0xa88c74], [.95, -.16, 0x8a6a52], [.82, -.3, 0x6e5040], [.76, -.36, 0x94705a], [.54, -.6, 0x5e4438], [.3, -.8, 0x72564a], [.1, -1, 0x4a362e]]
    .map(([k, v, tint], level) => Array.from({ length: sides }, (_, j) => {
      const a = (j + (level % 2) * .5) / sides * Math.PI * 2, rough = level < 2 ? .97 + .05 * noise(j, level) : .82 + .34 * noise(j, level);
      return [Math.sin(a) * radius * k * rough, v * depth * (level < 2 ? 1 : .85 + .3 * noise(j, level + 40)), Math.cos(a) * radius * k * rough, c.setHex(tint).multiplyScalar(.9 + .2 * noise(j, level + 7)).clone()];
    }));
  const triangle = (tint, ...points) => { for (const [x, y, z] of points) { positions.push(x, y, z); colors.push(tint.r, tint.g, tint.b); } };
  const sand = new THREE.Color(0xc2aa90), tip = [0, -depth * 1.08, 0];
  for (let j = 0; j < sides; j++) {
    const next = (j + 1) % sides;
    triangle(sand, [0, 0, 0], rings[0][j], rings[0][next]);
    for (let i = 0; i < rings.length - 1; i++) {
      const a = rings[i][j], b = rings[i][next], d = rings[i + 1][j], e = rings[i + 1][next];
      triangle(d[3], a, d, e); triangle(a[3], a, e, b);
    }
    triangle(rings[rings.length - 1][j][3], rings[rings.length - 1][j], tip, rings[rings.length - 1][next]);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}

/** The painted ground of these geometries. */
export const volcanoMaterial = THREE => new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
