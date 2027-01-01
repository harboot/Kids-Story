// Scene 1 only: inexpensive, original underwater surface and plant detail.
// No new renderer, full-screen pass, DOM canvas, or extra scene illumination.
import { TAU } from './sculpt.js';

// Color texture: periodic warped ridges mimic refracted surface light, with a
// low-contrast neutral range. One small tile is owned by the sand material.
export function createSandCaustic(THREE) {
  const size = 128, pixels = new Uint8Array(size * size * 4);
  const smooth = x => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = x / size * TAU, v = y / size * TAU;
    const a = Math.abs(Math.sin(2 * u + .8 * Math.sin(v * 2) + .32 * Math.cos(v * 3)));
    const b = Math.abs(Math.sin(2 * v + .7 * Math.cos(u * 2) - .27 * Math.sin(u * 3)));
    const ridge = 1 - smooth(Math.min(a, b) / .3);
    const light = 218 + Math.round(37 * ridge);
    const index = (y * size + x) * 4;
    pixels[index] = light; pixels[index + 1] = light; pixels[index + 2] = Math.min(255, light + 3); pixels[index + 3] = 255;
  }
  const map = new THREE.DataTexture(pixels, size, size, THREE.RGBAFormat);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(10, 10);
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}

// A bent leaf with a midrib instead of a solid cone. Keeps the original stem
// pivot and segment length, and remains a single shared instanced geometry.
export function createKelpBlade(THREE) {
  const positions = [], colors = [], index = [];
  for (let row = 0; row <= 6; row++) {
    const t = row / 6, width = .19 * (.08 + .92 * Math.sin(Math.PI * t) ** .75);
    const z = .12 * t * t;
    for (let col = -1; col <= 1; col++) {
      positions.push(col * width, t, z - Math.abs(col) * .035 * Math.sin(Math.PI * t));
      const shade = col === 0 ? 1 : .72 + .15 * t;
      colors.push(shade, shade, shade);
    }
    if (row) for (let col = 0; col < 2; col++) {
      const a = (row - 1) * 3 + col;
      index.push(a, a + 1, a + 3, a + 1, a + 4, a + 3);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

// Vertex alpha means shafts soften toward both ends, rather than having
// hard cylindrical edges at the floor and water surface.
export function fadeRayEnds(THREE, geometry) {
  const pos = geometry.attributes.position, rgba = new Float32Array(pos.count * 4);
  for (let i = 0; i < pos.count; i++) {
    const t = Math.max(0, Math.min(1, (pos.getY(i) + 16) / 16));
    rgba.set([1, 1, 1, Math.sin(Math.PI * t)], i * 4);
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(rgba, 4));
}
