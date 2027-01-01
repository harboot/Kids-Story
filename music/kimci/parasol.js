// The flower she floats with (user, 2027-01-01): a long stem in her hand and wide petals over her like a parasol.
// The hand is at 0; the stem goes up.
import * as THREE from '../../vendor/three.module.min.js';
import { createMold, sheet, strand } from '../mold.js';

const STEM = 1.62;
export function createParasol() {
  const mold = createMold().add(strand([[.05, -.34, .03], [0, 0, 0], [-.03, STEM * .55, 0], [0, STEM, 0]], u => .026 + .008 * u, u => .026 + .008 * u, [1, 0, 0], { steps: 10 }), 0x8fa851);
  mold.add(sheet(.34, .09, { droop: .4, fold: .3 }), 0xa9bb4a, { p: [0, -.2, 0], r: [-.5, 2.2, 0] });
  const outer = sheet(1.18, .43, { droop: .62, fold: .12, belly: .74 }), inner = sheet(.74, .27, { droop: .5, fold: .14, belly: .74 });
  for (let i = 0; i < 8; i++) {
    mold.add(outer, (x, y, z) => (z < .24 || Math.abs(x) < .03 ? 0xea86a8 : i % 2 ? 0xffd3de : 0xffc0d2), { p: [0, STEM, 0], r: [0, i * Math.PI / 4, 0] });
    mold.add(inner, (x, y, z) => (z < .2 ? 0xf6b3cf : 0xfff3f0), { p: [0, STEM + .05, 0], r: [0, (i + .5) * Math.PI / 4, 0] });
  }
  mold.loft(0xf0b63c, [[STEM + .05, .17, .17], [STEM + .15, .15, .15], [STEM + .2, .07, .07]], 10).ball(0x8fa851, [0, STEM - .03, 0], [.1, .09, .1]);
  const mesh = new THREE.Mesh(mold.finish(), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide }));
  mesh.name = 'parasol';
  mesh.castShadow = true;
  return mesh;
}
