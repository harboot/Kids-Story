// Puts the painted page on the 3D figure. The texture holds one copy of the page per part, in
// which that part's colors spread out over the whole copy. So what the front view hides (the
// back of the hair, an arm behind her) takes the nearest color of its own part, and the face
// never shows through on the back of the head.
import { FEATURE } from './drawing.js';
import { ERASER, PALETTE, paintColor } from './paint.js';

const COLUMNS = 3, WHITE_ROWS = 4;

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

/** Gives the figure's meshes one painted material; `refresh(paint)` puts new colors on it. */
export function createPaintedFigure(THREE, figure, page, partCount) {
  const { width, height } = page, columns = Math.min(COLUMNS, partCount), rows = Math.ceil(partCount / columns);
  const wide = width * columns, high = height * rows + WHITE_ROWS, data = new Uint8Array(wide * high * 4).fill(255);
  const texture = new THREE.DataTexture(data, wide, high, THREE.RGBAFormat);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = texture.minFilter = THREE.LinearFilter;
  const material = new THREE.MeshStandardMaterial({ map: texture, vertexColors: true, roughness: .72, side: THREE.DoubleSide });
  for (const { mesh, points, pieceOf, shade } of figure.meshes) {
    const { color } = mesh.geometry.attributes, uv = new Float32Array(shade.length * 2), tone = new Float32Array(shade.length * 3);
    for (let i = 0; i < shade.length; i++) {
      const { part } = figure.pieces[pieceOf[i]];
      if (part === FEATURE) { // its own color on a white spot
        uv[i * 2] = .5; uv[i * 2 + 1] = (high - WHITE_ROWS / 2) / high;
        tone.set([color.getX(i), color.getY(i), color.getZ(i)], i * 3);
      } else {
        uv[i * 2] = (part % columns * width + page.x(points[i * 3])) / wide;
        uv[i * 2 + 1] = (Math.floor(part / columns) * height + page.y(points[i * 3 + 1])) / high;
        tone.fill(shade[i], i * 3, i * 3 + 3);
      }
    }
    mesh.geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    mesh.geometry.setAttribute('color', new THREE.BufferAttribute(tone, 3));
    mesh.material.dispose();
    mesh.material = material;
  }
  const colors = [ERASER, ...PALETTE.map((_, i) => i + 1)].map(paintColor);
  return {
    material, texture,
    refresh(paint) {
      for (let part = 0; part < partCount; part++) {
        const spread = spreadPart(page, paint, part + 1), left = part % columns * width, top = Math.floor(part / columns) * height;
        for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
          const to = ((top + y) * wide + left + x) * 4, [r, g, b] = colors[spread[y * width + x]];
          data[to] = r; data[to + 1] = g; data[to + 2] = b;
        }
      }
      texture.needsUpdate = true;
    },
  };
}
