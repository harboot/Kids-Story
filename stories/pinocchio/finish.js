// The story's shared finish (materials and shapes): wood with grain and soft edges,
// plaster, fitted clothes and tapered strands. Everything is made once per scene or
// character from small data textures; no canvas, so it also works without a DOM.
const TAU = Math.PI * 2;

function dataTexture(THREE, size, shade) {
  const bytes = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const value = Math.round(shade(x / size * TAU, y / size * TAU));
    bytes.set([value, value, value, 255], (y * size + x) * 4);
  }
  const map = new THREE.DataTexture(bytes, size, size, THREE.RGBAFormat);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.generateMipmaps = true;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.magFilter = THREE.LinearFilter;
  map.needsUpdate = true;
  return map;
}

/** Tiling wood grain: wavy lines that run along u. `low` is the darkest shade (0 to 255). */
export const grainTexture = (THREE, { size = 128, low = 196 } = {}) => dataTexture(THREE, size, (u, v) => {
  const broad = .5 + .5 * Math.sin(6 * v + .6 * Math.sin(u * 2) + .25 * Math.sin(u * 5));
  const fine = .5 + .5 * Math.sin(17 * v + .7 * Math.cos(u * 3));
  return low + (255 - low) * (.62 * broad + .38 * fine);
});

/** Soft, cloudy plaster. */
export const plasterTexture = (THREE, { size = 64, low = 226 } = {}) => dataTexture(THREE, size, (u, v) =>
  low + (255 - low) * (.5 + .22 * Math.sin(u * 2 + Math.sin(v * 3)) + .18 * Math.sin(v * 3 + 1.3 * Math.sin(u)) + .1 * Math.sin(u * 7 + v * 5)));

// A box with cut edges (44 triangles). Its uv runs along the longest side, in units,
// so the grain follows every board and never stretches.
function boardGeometry(THREE, size, bevel, shift) {
  const half = size.map(n => n / 2), cut = Math.min(bevel, Math.min(...size) * .3), long = size.indexOf(Math.max(...size));
  const corner = (signs, axis) => signs.map((s, i) => s * (half[i] - (i === axis ? 0 : cut)));
  const positions = [], normals = [], uvs = [];
  const face = (points, normal) => {
    const n = new THREE.Vector3(...normal).normalize(), [a, b, c] = points.map(p => new THREE.Vector3(...p));
    const order = b.clone().sub(a).cross(c.clone().sub(a)).dot(n) > 0 ? points : [...points].reverse();
    const across = [0, 1, 2].filter(i => i !== long).sort((i, j) => Math.abs(normal[i]) - Math.abs(normal[j]))[0];
    for (let i = 1; i < order.length - 1; i++) for (const p of [order[0], order[i], order[i + 1]]) {
      positions.push(...p); normals.push(n.x, n.y, n.z); uvs.push(p[long] * .7 + shift, p[across] * 1.6 + shift * 1.7);
    }
  };
  for (let axis = 0; axis < 3; axis++) for (const s of [-1, 1]) {
    const [b, c] = [0, 1, 2].filter(i => i !== axis), make = (sb, sc) => { const signs = [0, 0, 0]; signs[axis] = s; signs[b] = sb; signs[c] = sc; return signs; };
    face([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sb, sc]) => corner(make(sb, sc), axis)), make(0, 0));
    for (const sb of axis < b ? [-1, 1] : []) face([corner(make(sb, -1), axis), corner(make(sb, 1), axis), corner(make(sb, 1), b), corner(make(sb, -1), b)], make(sb, 0));
    for (const sc of axis < c ? [-1, 1] : []) face([corner(make(-1, sc), axis), corner(make(1, sc), axis), corner(make(1, sc), c), corner(make(-1, sc), c)], make(0, sc));
    if (axis === 0) for (const sb of [-1, 1]) for (const sc of [-1, 1]) face([0, 1, 2].map(k => corner(make(sb, sc), k)), make(sb, sc));
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  return geometry;
}

/** The scene's wood material, shared by every `createJoinery` of the scene. */
export const woodMaterial = THREE => new THREE.MeshLambertMaterial({ vertexColors: true, map: grainTexture(THREE) });

/**
 * Collects wooden parts under `root` and bakes them into one mesh (`build()`): boards with
 * soft edges (`box`) and turned parts (`turned`, a lathe profile of [radius, y]). Each call
 * returns a plain Object3D to turn or move before the bake. For parts that stay rigid.
 */
export function createJoinery(THREE, root, material, { name = 'Woodwork', bevel = .018 } = {}) {
  const parts = [];
  const put = (geometry, color, x, y, z, parent) => {
    const spot = new THREE.Object3D();
    spot.position.set(x, y, z);
    parent.add(spot);
    parts.push({ spot, geometry, color: new THREE.Color(color).multiplyScalar(1.18) }); // (the grain darkens it a little)
    return spot;
  };
  return {
    box: (color, x, y, z, sx, sy, sz, parent = root) => put(boardGeometry(THREE, [sx, sy, sz], bevel, parts.length * .37 % 1), color, x, y, z, parent),
    turned: (color, profile, x, y, z, parent = root, segments = 10) => put(new THREE.LatheGeometry(profile.map(([r, h]) => new THREE.Vector2(r, h)), segments), color, x, y, z, parent),
    build() {
      root.updateWorldMatrix(true, true);
      const inverse = root.matrixWorld.clone().invert(), position = [], normal = [], uv = [], color = [];
      for (const part of parts) {
        const geometry = part.geometry.index ? part.geometry.toNonIndexed() : part.geometry;
        geometry.applyMatrix4(part.spot.matrixWorld.clone().premultiply(inverse));
        position.push(...geometry.attributes.position.array); normal.push(...geometry.attributes.normal.array); uv.push(...geometry.attributes.uv.array);
        for (let i = 0; i < geometry.attributes.position.count; i++) color.push(part.color.r, part.color.g, part.color.b);
        part.spot.removeFromParent();
        part.geometry.dispose(); geometry.dispose();
      }
      const baked = new THREE.BufferGeometry();
      for (const [key, list, size] of [['position', position, 3], ['normal', normal, 3], ['uv', uv, 2], ['color', color, 3]]) baked.setAttribute(key, new THREE.Float32BufferAttribute(list, size));
      const mesh = new THREE.Mesh(baked, material);
      mesh.name = name;
      mesh.castShadow = mesh.receiveShadow = true;
      root.add(mesh);
      return mesh;
    },
  };
}

/**
 * A piece of clothing that follows the body part under it: an open shell over `rows`
 * ([y, half width, half depth]), from angle `from` to `to` (0 = the front, +x = his left).
 */
export function shellGeometry(THREE, rows, { from = 0, to = TAU, segments = 14 } = {}) {
  const positions = [], index = [];
  for (const [y, w, d, z = 0] of rows) for (let i = 0; i <= segments; i++) {
    const a = from + (to - from) * i / segments;
    positions.push(Math.sin(a) * w, y, z + Math.cos(a) * d);
  }
  for (let r = 0; r < rows.length - 1; r++) for (let i = 0; i < segments; i++) {
    const a = r * (segments + 1) + i, b = a + segments + 1;
    index.push(a, a + 1, b, a + 1, b + 1, b);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

/** The rows of a fitted humanoid part (its own mesh, in the joint's space), `grow` times as wide. */
export function rowsOf(mesh, { grow = 1.07, from = -Infinity, to = Infinity } = {}) {
  const p = mesh.geometry.attributes.position, rows = new Map();
  for (let i = 0; i < p.count; i++) {
    const y = +(p.getY(i) * mesh.scale.y).toFixed(5), row = rows.get(y) ?? [y, 0, 0];
    row[1] = Math.max(row[1], Math.abs(p.getX(i)) * mesh.scale.x / Math.cos(Math.PI / 8) * grow);
    row[2] = Math.max(row[2], Math.abs(p.getZ(i)) * mesh.scale.z * grow);
    rows.set(y, row);
  }
  return [...rows.values()].sort((a, b) => a[0] - b[0]).filter(([y]) => y >= from && y <= to);
}

/** A strand that follows `points` and narrows by `radii` (a mustache, a tuft, a ribbon). */
export function strandGeometry(THREE, points, radii, { sides = 6, flat = 1 } = {}) {
  const at = points.map(p => new THREE.Vector3(...p)), positions = [], index = [], up = new THREE.Vector3(), side = new THREE.Vector3(), along = new THREE.Vector3();
  at.forEach((point, i) => {
    along.subVectors(at[Math.min(i + 1, at.length - 1)], at[Math.max(i - 1, 0)]).normalize();
    side.crossVectors(along, Math.abs(along.z) < .9 ? up.set(0, 0, 1) : up.set(0, 1, 0)).normalize();
    up.crossVectors(side, along);
    for (let k = 0; k < sides; k++) {
      const a = k / sides * TAU, r = Math.max(radii[i], .0004);
      positions.push(...point.clone().addScaledVector(side, Math.cos(a) * r).addScaledVector(up, Math.sin(a) * r * flat).toArray());
    }
  });
  for (let i = 0; i < at.length - 1; i++) for (let k = 0; k < sides; k++) {
    const a = i * sides + k, b = i * sides + (k + 1) % sides;
    index.push(a, a + sides, b, b, a + sides, b + sides);
  }
  for (let k = 1; k < sides - 1; k++) { const e = (at.length - 1) * sides; index.push(0, k, k + 1, e, e + k + 1, e + k); }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

/** A pointed leaf with a fold along its middle, lying along +y from its stem. */
export function leafGeometry(THREE, length = 1, width = .36) {
  const rows = 6, positions = [], index = [];
  for (let i = 0; i <= rows; i++) {
    const t = i / rows, w = Math.sin(Math.PI * t ** .8) * width / 2, bend = t * t * length * .18;
    positions.push(-w, t * length, bend + w * .35, 0, t * length, bend, w, t * length, bend + w * .35);
    if (i) { const a = (i - 1) * 3, b = i * 3; index.push(a, a + 1, b, a + 1, b + 1, b, a + 1, a + 2, b + 1, a + 2, b + 2, b + 1); }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

/** A soft round glow that always faces the camera (a wand, a star, a candle). `opacity` is its strength. */
export function createHalo(THREE, parent, { color = 0xfff2b0, size = 1, opacity = .5, position = [0, 0, 0] } = {}) {
  const side = 32, bytes = new Uint8Array(side * side * 4);
  for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) {
    const d = Math.min(1, Math.hypot(x - 15.5, y - 15.5) / 15.5), value = Math.round(255 * (1 - d) ** 2.2);
    bytes.set([value, value, value, 255], (y * side + x) * 4);
  }
  const map = new THREE.DataTexture(bytes, side, side, THREE.RGBAFormat);
  map.magFilter = map.minFilter = THREE.LinearFilter; map.needsUpdate = true;
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  halo.name = 'Halo';
  halo.scale.set(size, size, 1);
  halo.position.set(...position);
  halo.raycast = () => {};
  parent.add(halo);
  return halo;
}

/**
 * Bakes parts into one geometry with vertex colours (for a material with `vertexColors`).
 * Each part is { geometry, color, low?, at?, turn?, size? }: `low` is the colour at its foot,
 * blending up to `color` at its top; `at`, `turn` (Euler) and `size` place it.
 */
export function paintedGeometry(THREE, parts) {
  const position = [], normal = [], color = [], a = new THREE.Color(), b = new THREE.Color(), c = new THREE.Color(), spot = new THREE.Object3D();
  for (const { geometry, color: top, low = top, at = [0, 0, 0], turn = [0, 0, 0], size = 1 } of parts) {
    const flat = geometry.index ? geometry.toNonIndexed() : geometry.clone();
    spot.position.set(...at); spot.rotation.set(...turn); spot.scale.set(...(Array.isArray(size) ? size : [size, size, size])); spot.updateMatrix();
    flat.applyMatrix4(spot.matrix);
    flat.computeBoundingBox();
    const { min, max } = flat.boundingBox, p = flat.attributes.position, n = flat.attributes.normal;
    a.set(low); b.set(top);
    for (let i = 0; i < p.count; i++) {
      position.push(p.getX(i), p.getY(i), p.getZ(i)); normal.push(n.getX(i), n.getY(i), n.getZ(i));
      c.copy(a).lerp(b, (p.getY(i) - min.y) / (max.y - min.y || 1)); color.push(c.r, c.g, c.b);
    }
    flat.dispose();
  }
  const baked = new THREE.BufferGeometry();
  for (const [key, list] of [['position', position], ['normal', normal], ['color', color]]) baked.setAttribute(key, new THREE.Float32BufferAttribute(list, 3));
  return baked;
}

/** One lobe of a leafy crown: a ball with a soft, bumpy outline (radius 1). */
export function lobeGeometry(THREE, seed = 1, detail = 3) {
  const geometry = new THREE.IcosahedronGeometry(1, detail), p = geometry.attributes.position, n = geometry.attributes.normal, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    const bump = Math.sin(v.x * 7 + seed) * Math.sin(v.y * 8 + seed * 2.1) * Math.sin(v.z * 7 + seed * 1.3), fine = Math.sin(v.x * 15 - seed) * Math.cos(v.z * 14 + v.y * 11);
    p.setXYZ(i, ...v.clone().multiplyScalar(1 + bump * .17 + fine * .05).toArray());
    n.setXYZ(i, ...v.toArray()); // (round shading over a bumpy outline: soft, never faceted)
  }
  return geometry;
}

/** One mesh from painted parts (see `paintedGeometry`); `lit: false` shines by itself (bulbs, lamps). */
export function addPainted(THREE, parent, name, parts, { double = false, lit = true } = {}) {
  const look = { vertexColors: true, side: double ? THREE.DoubleSide : THREE.FrontSide };
  const mesh = new THREE.Mesh(paintedGeometry(THREE, parts), lit ? new THREE.MeshLambertMaterial(look) : new THREE.MeshBasicMaterial(look));
  mesh.name = name;
  parent.add(mesh);
  return mesh;
}
/** A turned shape from [radius, y] points, for `addPainted`. */
export const turnedGeometry = (THREE, points, segments = 16, from = 0, to = TAU) => new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), segments, from, to);

/**
 * A rounded body along z from cross-sections [z, half width, top, bottom, y?] (a whale, a hull),
 * with a colour per point: `tint(x, y, z, angle)` returns a hex; angle 0 is the top.
 */
export function loftGeometry(THREE, sections, tint, { sides = 20 } = {}) {
  const positions = [], colors = [], index = [], c = new THREE.Color();
  sections.forEach(([z, w, top, bottom, y0 = 0], row) => {
    for (let i = 0; i <= sides; i++) {
      const a = i / sides * TAU, up = Math.cos(a), x = Math.sin(a) * w, y = y0 + up * (up > 0 ? top : bottom);
      positions.push(x, y, z); c.set(tint(x, y, z, a)); colors.push(c.r, c.g, c.b);
      if (row && i) { const p = (row - 1) * (sides + 1) + i - 1, q = p + sides + 1; index.push(p, q, p + 1, p + 1, q, q + 1); }
    }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

/** The boards of a wooden crate `w` x `h` x `d` standing on y 0, as painted parts (addPainted). */
export function crateParts(THREE, w, h, d) {
  const board = (bw, bh, bd, color, at) => ({ geometry: new THREE.BoxGeometry(bw, bh, bd), color, low: 0x8a5c36, at }), tone = k => (k % 2 ? 0xb8804e : 0xd8a870);
  return [board(w * .92, h * .94, d * .92, 0x8a5c36, [0, h / 2, 0]),
    ...[0, 1, 2].flatMap(k => [-1, 1].flatMap(s => [board(w, h * .28, .03, tone(k), [0, h * (.17 + k * .32), s * d * .48]), board(.03, h * .28, d * .96, tone(k), [s * w * .48, h * (.17 + k * .32), 0])])),
    ...[-1, 0, 1].map(k => board(w, .03, d * .31, tone(k + 1), [0, h - .015, k * d * .33]))];
}
