import { cloth, drape } from '../../core/cloth.js';
import { addGroup } from '../../core/geometry.js';

// The old woman's clothes (scene 5). She sits by the fire all evening, so her skirt is cut
// for a chair: it lies over her lap and falls from her knees in folds. All sizes are for a
// rig of height 1.82 and scaled with hers.
const TAU = Math.PI * 2;

/**
 * Cloth swept along a path in the (y, z) plane of `rows`: [y, z, slant, half width, half depth],
 * from the waist to the hem. `from` and `to` choose the part round it (0 = the top side),
 * `off` lifts it clear of the cloth below, `folds` waves deepen toward the hem.
 */
function sweep(THREE, rows, s, { from = 0, to = TAU, segments = 26, folds = 0, amp = 0, off = 0 } = {}) {
  const points = [], index = [], last = rows.length - 1;
  rows.forEach(([y, z, slant, wide, deep], row) => {
    for (let i = 0; i <= segments; i++) {
      const a = from + (to - from) * i / segments, k = 1 + amp * (row / last) ** 1.5 * Math.cos(a * folds);
      const u = Math.sin(a) * (wide * k + off), v = Math.cos(a) * (deep * k + off);
      points.push(u * s, (y + v * Math.cos(slant)) * s, (z + v * Math.sin(slant)) * s);
    }
  });
  for (let row = 0; row < last; row++) for (let i = 0; i < segments; i++) {
    const a = row * (segments + 1) + i, c = a + segments + 1;
    index.push(a, c, a + 1, a + 1, c, c + 1);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}
//   y, z, slant (0 = the cloth's top side faces up, 1.57 = it faces forward), half width, half depth
const LAP = [[.13, 0, 1.45, .185, .125], [.03, .01, 1.1, .21, .135], [-.01, .12, .35, .225, .125], [-.015, .27, .12, .235, .12], [-.03, .39, .5, .245, .115], [-.11, .445, 1.2, .25, .115], [-.25, .455, 1.5, .262, .125], [-.385, .46, 1.57, .275, .14]];

export function dressOldWoman(THREE, kit, { hips, chest, head }, s) {
  const plum = cloth(THREE, kit, 0x6a4e6e), hem = cloth(THREE, kit, 0xc9a7b4), white = cloth(THREE, kit, 0xf4ead6), lace = cloth(THREE, kit, 0xdcc9a8);
  const shawl = cloth(THREE, kit, 0xc87a5a), dark = cloth(THREE, kit, 0xa85f44), brass = kit.matte(0x9a8450);
  const add = (geometry, material, parent) => kit.mesh(geometry, material, 0, 0, 0, 1, 1, 1, parent);
  const skirt = addGroup(THREE, hips, 'Lap skirt');
  const fold = { folds: 9, amp: .05 };
  add(sweep(THREE, LAP, s, fold), plum, skirt);
  add(sweep(THREE, LAP.slice(-2).map(([y, z, a, w, d], i) => [i ? y - .004 : y - .09, z, a, w, d]), s, { ...fold, off: .008 }), hem, skirt);
  add(sweep(THREE, LAP.slice(0, 7), s, { from: -1.05, to: 1.05, segments: 14, off: .012 }), white, skirt);
  add(sweep(THREE, LAP.slice(5, 7).map(([y, z, a, w, d], i) => [i ? y : y - .1, z, a, w, d]), s, { from: -1.07, to: 1.07, segments: 14, off: .017 }), lace, skirt);
  // The shawl: three layers of knitting crossed in front, with a brooch and a fringe down her back.
  const rows = (...list) => list.map(row => row.map(v => v * s));
  add(drape(THREE, rows([-.06, .255, .2, -.02], [.06, .25, .185, -.01], [.14, .2, .16, 0], [.205, .115, .1, 0], [.235, .085, .08, 0]), { segments: 28, folds: 12, amp: .03 }), shawl, chest);
  add(drape(THREE, rows([-.085, .262, .207, -.02], [-.05, .257, .2, -.02]), { segments: 28, folds: 24, amp: .05 }), dark, chest);
  add(drape(THREE, rows([.05, .258, .194, -.01], [.075, .249, .188, -.01]), { segments: 28, off: .004 }), dark, chest);
  kit.mesh(kit.round, brass, 0, .13 * s, .17 * s, .024, .024, .014, chest);
  add(drape(THREE, rows([.2, .125, .11, 0], [.25, .08, .078, 0]), { segments: 22, folds: 11, amp: .05 }), white, chest);
  // A mob cap set back on her bun, with a frill, and round spectacles low on her nose.
  const cap = addGroup(THREE, head, 'Cap', 0, .17, -.045);
  cap.rotation.x = -.42;
  add(drape(THREE, [[0, .142, .15], [.05, .165, .17], [.11, .14, .145], [.15, .08, .085], [.163, .002, .002]], { segments: 22 }), white, cap);
  add(drape(THREE, [[-.025, .168, .176], [.012, .143, .15]], { segments: 30, folds: 15, amp: .05 }), white, cap);
  add(drape(THREE, [[0, .147, .155], [.022, .152, .16]], { segments: 22 }), cloth(THREE, kit, 0xa86a86), cap);
  const rim = new THREE.TorusGeometry(.036, .0055, 5, 16);
  for (const side of [-1, 1]) {
    kit.mesh(rim, brass, side * .046, .088, .134, 1, 1, 1, head);
    kit.mesh(kit.box, brass, side * .103, .096, .07, .005, .005, .13, head).rotation.y = side * .3;
  }
  kit.mesh(kit.box, brass, 0, .092, .138, .024, .005, .005, head);
}
