// Puts the painted page on the 3D figure. The texture holds one copy of the page per part, in
// which that part's colors spread out over the whole copy. So what the front view hides (the
// back of the hair, an arm behind her) takes the nearest color of its own part, and the face
// never shows through on the back of the head.
import { FEATURE } from './drawing.js';
import { ERASER, PALETTE, paintColor } from './paint.js';

const WIDEST = 4000, WHITE_ROWS = 4; // texture pixels, within what every phone allows
const FULL = 1.2e6; // a page with more pixels than this is put on the model at half size

/** The nearest color of part `number` (1..) for every pixel of the page. */
export function spreadPart({ width, height, part }, paint, number) {
  const size = width * height, far = 1e9, distance = new Float32Array(size), out = new Uint8Array(size);
  for (let i = 0; i < size; i++) { const own = part[i] === number; distance[i] = own ? 0 : far; if (own) out[i] = paint[i]; }
  const take = (at, from, step) => { if (distance[from] + step < distance[at]) { distance[at] = distance[from] + step; out[at] = out[from]; } };
  const pass = (start, end, dir) => {
    for (let y = start; y !== end; y += dir) for (let k = 0; k < width; k++) {
      const x = dir > 0 ? k : width - 1 - k, at = y * width + x, before = at - dir * width, hasRow = y !== start;
      const behind = dir > 0 ? x > 0 : x < width - 1, ahead = dir > 0 ? x < width - 1 : x > 0;
      if (behind) take(at, at - dir, 1);
      if (hasRow) { take(at, before, 1); if (behind) take(at, before - dir, Math.SQRT2); if (ahead) take(at, before + dir, Math.SQRT2); }
    }
  };
  pass(0, height, 1);
  pass(height - 1, -1, -1);
  return out;
}

/** Every second pixel of a page and its paint. */
function halve({ width, height, part }, paint) {
  const wide = Math.floor(width / 2), high = Math.floor(height / 2), small = { width: wide, height: high, part: new Uint8Array(wide * high) }, less = new Uint8Array(wide * high);
  for (let y = 0; y < high; y++) for (let x = 0; x < wide; x++) {
    const from = y * 2 * width + x * 2;
    small.part[y * wide + x] = part[from]; less[y * wide + x] = paint[from];
  }
  return [small, less];
}

/** Gives the figure's meshes one painted material; `refresh(paint)` puts new colors on it. */
export function createPaintedFigure(THREE, figure, page, partCount) {
  const step = page.width * page.height > FULL ? 2 : 1, width = Math.floor(page.width / step), height = Math.floor(page.height / step);
  const columns = Math.max(1, Math.min(partCount, Math.floor(WIDEST / width))), rows = Math.ceil(partCount / columns);
  const wide = width * columns, high = height * rows + WHITE_ROWS, data = new Uint8Array(wide * high * 4).fill(255);
  const texture = new THREE.DataTexture(data, wide, high, THREE.RGBAFormat);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = texture.minFilter = THREE.LinearFilter;
  const [material, faceted] = [false, true].map(flatShading => new THREE.MeshStandardMaterial({ map: texture, vertexColors: true, roughness: .72, side: THREE.DoubleSide, flatShading }));
  const used = new Set();
  for (const { mesh, points, colors: own, pieceOf, shade } of figure.meshes) {
    if (used.has(mesh.geometry)) mesh.geometry = mesh.geometry.clone(); // two gloves of one shape have their own places on the page
    used.add(mesh.geometry);
    const uv = new Float32Array(shade.length * 2), tone = new Float32Array(shade.length * 3);
    for (let i = 0; i < shade.length; i++) {
      const { part } = figure.pieces[pieceOf[i]];
      if (part === FEATURE) { // its own color on a white spot
        uv[i * 2] = .5; uv[i * 2 + 1] = (high - WHITE_ROWS / 2) / high;
        tone.set(own.subarray(i * 3, i * 3 + 3), i * 3);
      } else {
        uv[i * 2] = (part % columns * width + page.x(points[i * 3]) / step) / wide;
        uv[i * 2 + 1] = (Math.floor(part / columns) * height + page.y(points[i * 3 + 1]) / step) / high;
        tone.fill(shade[i], i * 3, i * 3 + 3);
      }
    }
    mesh.geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    mesh.geometry.setAttribute('color', new THREE.BufferAttribute(tone, 3));
    mesh.material.dispose();
    mesh.material = mesh.material.flatShading ? faceted : material;
  }
  const colors = [ERASER, ...PALETTE.map((_, i) => i + 1)].map(paintColor);
  return {
    material, texture,
    refresh(paint) {
      const [small, less] = step > 1 ? halve(page, paint) : [page, paint];
      for (let part = 0; part < partCount; part++) {
        const spread = spreadPart(small, less, part + 1), left = part % columns * width, top = Math.floor(part / columns) * height;
        for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
          const to = ((top + y) * wide + left + x) * 4, [r, g, b] = colors[spread[y * width + x]];
          data[to] = r; data[to + 1] = g; data[to + 2] = b;
        }
      }
      texture.needsUpdate = true;
    },
  };
}
