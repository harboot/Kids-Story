// The coloring page is drawn from the 3D model itself: a front view, rasterized on the CPU
// (no WebGL, so tests can run it), that knows for every pixel which part of the character is
// there. The same view gives each vertex its place on the page, so the child's colors land on
// the model exactly where they were painted (paint-texture.js).
export const PAGE_HEIGHT = 1536; // pixels
export const FEATURE = 255; // eyes, brows, mouth: always drawn, never painted
const MARGIN = .02, SIDE = .008, EMPTY = -1;
/** Line widths on the screen, in CSS pixels, the same on every drawing (user, 2026-12-27). */
export const LINE = Object.freeze({ outline: 2, inner: 1 });
const SCREEN = 360; // CSS pixels: how wide the picture is taken to be until the screen says
const luminance = (r, g, b) => .2126 * r + .7152 * g + .0722 * b;

/**
 * Every mesh of `figure` with its vertices in the figure's own space. Each connected piece
 * of a mesh with vertex colors (a scale, a lock of hair, a pearl) gets one part; a mesh of one
 * color is one piece. `partOf(mesh name, [r, g, b], mesh)` takes the piece's mean linear color
 * and returns one of `parts`, or null for a feature.
 */
export function readFigure(THREE, figure, { parts, partOf }) {
  figure.updateWorldMatrix(true, true);
  const toFigure = figure.matrixWorld.clone().invert(), matrix = new THREE.Matrix4(), point = new THREE.Vector3();
  const pieces = [], meshes = [], box = new THREE.Box3();
  figure.traverseVisible(mesh => {
    const { position, color } = mesh.geometry?.attributes ?? {};
    if (!mesh.isMesh || mesh.isInstancedMesh || !position || !mesh.material.visible) return; // (a tap area is not drawn)
    const count = position.count, index = mesh.geometry.index?.array ?? Uint32Array.from({ length: count }, (_, i) => i);
    const parent = Int32Array.from({ length: count }, (_, i) => i);
    const find = i => { while (parent[i] !== i) i = parent[i] = parent[parent[i]]; return i; };
    if (!color) parent.fill(0);
    else for (let i = 0; i < index.length; i += 3) {
      const a = find(index[i]);
      parent[find(index[i + 1])] = a;
      parent[find(index[i + 2])] = a;
    }
    const sums = new Map(), points = new Float32Array(count * 3), colors = new Float32Array(count * 3), own = mesh.material.color.toArray();
    matrix.multiplyMatrices(toFigure, mesh.matrixWorld);
    for (let i = 0; i < count; i++) {
      point.fromBufferAttribute(position, i).applyMatrix4(matrix).toArray(points, i * 3);
      box.expandByPoint(point);
      const root = find(i), sum = sums.get(root) ?? sums.set(root, [0, 0, 0, 0]).get(root);
      for (let k = 0; k < 3; k++) sum[k] += colors[i * 3 + k] = own[k] * (color?.getComponent(i, k) ?? 1);
      sum[3]++;
    }
    const pieceAt = new Map();
    for (const [root, [r, g, b, n]] of sums) {
      const id = partOf(mesh.name, [r / n, g / n, b / n], mesh), part = id === null ? FEATURE : parts.indexOf(id);
      if (part < 0) throw new RangeError(`Unknown coloring part ${id}`);
      pieceAt.set(root, pieces.length);
      pieces.push({ part, light: luminance(r / n, g / n, b / n) });
    }
    meshes.push({ mesh, points, index, colors, toned: Boolean(color), pieceOf: Int32Array.from({ length: count }, (_, i) => pieceAt.get(find(i))) });
  });
  // How light each part is on average: its own light and dark accents stay visible as soft shading.
  const mean = new Map();
  for (const { part, light } of pieces) { const m = mean.get(part) ?? mean.set(part, [0, 0]).get(part); m[0] += light; m[1]++; }
  for (const item of meshes) {
    const { colors, toned } = item;
    item.shade = Float32Array.from({ length: colors.length / 3 }, (_, i) => {
      const { part } = pieces[item.pieceOf[i]];
      if (part === FEATURE) return 1;
      if (!toned) return .97;
      const [sum, n] = mean.get(part);
      return Math.min(1, Math.max(.72, .94 * luminance(...colors.subarray(i * 3, i * 3 + 3)) / (sum / n)));
    });
  }
  return { meshes, pieces, box };
}

/** The front view: maps (x, y) of the figure to page pixels, y down. */
export function pageView({ min, max }, height = PAGE_HEIGHT) {
  const margin = (max.y - min.y) * MARGIN, scale = height / (max.y - min.y + margin * 2);
  const width = Math.ceil((max.x - min.x + (max.y - min.y) * SIDE * 2) * scale), left = (min.x + max.x) / 2 - width / scale / 2, top = max.y + margin;
  return { width, height, scale, x: x => (x - left) * scale, y: y => (top - y) * scale };
}

/**
 * Rasterizes the figure: `part` is the part + 1 of every pixel (0 outside, FEATURE for a
 * feature), and `art` the RGBA layer that lies over the paint (outlines, features, soft shading).
 * `unit` is how many page pixels one CSS pixel of the screen shows; `draw(unit)` gives the art
 * for another size, and a `unit` of null leaves it to the caller.
 */
export function drawPage(figure, height = PAGE_HEIGHT, unit) {
  const view = pageView(figure.box, height), { width } = view, size = width * height;
  const depth = new Float32Array(size).fill(-Infinity), piece = new Int32Array(size).fill(EMPTY), light = new Float32Array(size);
  const tint = new Map(); // features keep their own color
  for (const { points, index, colors, pieceOf, shade } of figure.meshes) {
    for (let i = 0; i < index.length; i += 3) {
      const a = index[i], b = index[i + 1], c = index[i + 2];
      const ax = view.x(points[a * 3]), ay = view.y(points[a * 3 + 1]), bx = view.x(points[b * 3]), by = view.y(points[b * 3 + 1]);
      const cx = view.x(points[c * 3]), cy = view.y(points[c * 3 + 1]), area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
      if (Math.abs(area) < 1e-9) continue;
      const az = points[a * 3 + 2], bz = points[b * 3 + 2], cz = points[c * 3 + 2], id = pieceOf[a], feature = figure.pieces[id].part === FEATURE;
      const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - .5)), x1 = Math.min(width - 1, Math.floor(Math.max(ax, bx, cx) - .5));
      const y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy) - .5)), y1 = Math.min(height - 1, Math.floor(Math.max(ay, by, cy) - .5));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const px = x + .5, py = y + .5;
        const v = ((px - ax) * (cy - ay) - (cx - ax) * (py - ay)) / area, w = ((bx - ax) * (py - ay) - (px - ax) * (by - ay)) / area, u = 1 - v - w;
        if (u < -1e-6 || v < -1e-6 || w < -1e-6) continue;
        const z = u * az + v * bz + w * cz, at = y * width + x;
        if (z <= depth[at]) continue;
        depth[at] = z;
        piece[at] = id;
        light[at] = u * shade[a] + v * shade[b] + w * shade[c];
        if (feature) tint.set(at, colors.subarray(a * 3, a * 3 + 3));
      }
    }
  }
  const part = new Uint8Array(size);
  for (let i = 0; i < size; i++) if (piece[i] !== EMPTY) { const p = figure.pieces[piece[i]].part; part[i] = p === FEATURE ? FEATURE : p + 1; }
  const draw = unit => drawArt({ width, height, scale: view.scale, part, piece, depth, light, tint }, unit);
  return { ...view, part, draw, art: unit === null ? null : draw(unit ?? width / SCREEN) };
}

/**
 * The pieces as the lines see them. A strip narrower than a line, between two other pieces,
 * would get a line on each side and look like one very thick one: it counts as its neighbor.
 * Only the lines change; the strip keeps its own part and its own paint.
 */
function absorbSlivers({ width, height, part, piece, depth }, narrow) {
  const pieces = piece.slice(), parts = part.slice(), depths = depth.slice();
  const pass = (count, length, index) => {
    for (let line = 0; line < count; line++) for (let start = 0, end; start < length; start = end) {
      const first = index(line, start), id = pieces[first];
      for (end = start + 1; end < length && pieces[index(line, end)] === id; end++);
      if (end - start > narrow || !start || end === length) continue;
      const before = index(line, start - 1), after = index(line, end);
      // Never the background, and never an eye or a mouth.
      if ([first, before, after].some(at => !parts[at] || parts[at] === FEATURE)) continue;
      for (let i = start; i < end; i++) {
        const at = index(line, i);
        pieces[at] = pieces[before];
        parts[at] = parts[before];
        depths[at] = depths[before];
      }
    }
  };
  pass(height, width, (y, x) => y * width + x);
  pass(width, height, (x, y) => y * width + x);
  return { piece: pieces, part: parts, depth: depths };
}

const INK = [58, 45, 72];
function drawArt({ width, height, scale, part: painted, piece: drawn, depth: front, light, tint }, unit) {
  const fine = width / 527; // how far apart in depth overlapping pieces are, on a page of any size
  const { piece, part, depth } = absorbSlivers({ width, height, part: painted, piece: drawn, depth: front }, Math.round(LINE.outline * unit));
  const size = width * height, ink = new Float32Array(size), art = new Uint8ClampedArray(size * 4);
  const bright = at => { const c = tint.get(at); return Boolean(c) && luminance(...c) > .7; };
  /** How strong the line between two neighboring pixels is: 0 none, 1 thin (inside a part), 2 bold. */
  function edge(a, b) {
    if (piece[a] === piece[b]) return 0;
    if (part[a] !== part[b]) {
      if (part[a] === FEATURE || part[b] === FEATURE) return !part[a] || !part[b] ? 2 : bright(part[a] === FEATURE ? a : b) ? 1 : 0;
      return 2;
    }
    if (part[a] === FEATURE) return 0;
    // Joints and other pieces that lie flush are one surface; overlapping ones get a line.
    return Math.abs(depth[a] - depth[b]) * scale > 2.5 * fine ? 1 : 0;
  }
  function stroke(at, strength) { // a soft round dot, so lines come out smooth
    // A dot of radius r draws a line 2r - 1 page pixels wide.
    const r = ((strength === 2 ? LINE.outline : LINE.inner) * unit + 1) / 2, reach = Math.ceil(r), x = at % width, y = (at - x) / width, dark = strength === 2 ? 1 : .75;
    for (let dy = -reach; dy <= reach; dy++) for (let dx = -reach; dx <= reach; dx++) {
      const px = x + dx, py = y + dy;
      if (px < 0 || py < 0 || px >= width || py >= height) continue;
      const cover = Math.min(1, r - Math.hypot(dx, dy)) * dark, to = py * width + px;
      if (cover > ink[to]) ink[to] = cover;
    }
  }
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const at = y * width + x, line = Math.max(x + 1 < width ? edge(at, at + 1) : 0, y + 1 < height ? edge(at, at + width) : 0);
    if (line) stroke(at, line);
  }
  const srgb = v => 255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055);
  for (let i = 0; i < size; i++) {
    const own = painted[i] === FEATURE ? tint.get(i) : null, under = own ? 1 : painted[i] ? (1 - light[i]) * .45 : 0, over = ink[i];
    const alpha = over + under * (1 - over);
    if (!alpha) continue;
    for (let k = 0; k < 3; k++) art[i * 4 + k] = (INK[k] * over + (own ? srgb(own[k]) : INK[k]) * under * (1 - over)) / alpha;
    art[i * 4 + 3] = alpha * 255;
  }
  return art;
}
