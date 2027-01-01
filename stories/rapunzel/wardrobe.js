import { addGroup } from '../../core/geometry.js';

// The clothes of the cast (characters.js), shaped as real cloth: skirts that fall in folds,
// a cloak that hangs from the shoulders, an apron that follows the skirt under it. Every
// piece sits on a joint of the rig and is made of a few `drape` surfaces. What swings when
// its wearer walks is a named group of its own.
const TAU = Math.PI * 2;

/**
 * A cloth surface through `rings` ([y, half width, half depth, z offset], from the hem up).
 * It runs round the body from angle `from` to `to` (0 = the front); `folds` waves of `amp`
 * (a share of the width) deepen toward the hem; `off` lifts it clear of the cloth below.
 */
export function drape(THREE, rings, { from = 0, to = TAU, segments = 28, folds = 0, amp = 0, off = 0, taper = true } = {}) {
  const closed = Math.abs(to - from - TAU) < 1e-6, columns = closed ? segments : segments + 1;
  const points = [], index = [], last = rings.length - 1;
  rings.forEach(([y, rx, rz, dz = 0], row) => {
    const deep = taper ? (1 - row / last) ** 1.3 : 1;
    for (let i = 0; i < columns; i++) {
      const a = from + (to - from) * i / segments, k = 1 + amp * deep * Math.cos(a * folds);
      points.push(Math.sin(a) * (rx * k + off), y, Math.cos(a) * (rz * k + off) + dz);
    }
  });
  for (let row = 0; row < last; row++) for (let i = 0; i < segments; i++) {
    const a = row * columns + i, b = row * columns + (i + 1) % columns;
    index.push(a, b, a + columns, b, b + columns, a + columns);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

/** Soft cloth in `color`, seen from both sides (one material per colour and scene). */
export function cloth(THREE, kit, color) {
  const cache = kit.cloths ??= new Map();
  if (!cache.has(color)) cache.set(color, new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide }));
  return cache.get(color);
}

const scaled = (rings, s) => rings.map(ring => ring.map(value => value * s));
const between = (rings, low, high) => { // the part of a skirt between two heights
  const at = y => {
    let i = 1;
    while (i < rings.length - 1 && rings[i][0] < y) i++;
    const a = rings[i - 1], b = rings[i], k = (y - a[0]) / (b[0] - a[0]);
    return a.map((value, n) => value + (b[n] - value) * k);
  };
  return [at(low), ...rings.filter(([y]) => y > low && y < high), at(high)];
};
//   y, half width, half depth: from the hem to the waist
const SKIRT = [[-.79, .37, .31], [-.66, .335, .28], [-.48, .285, .235], [-.28, .245, .185], [-.1, .236, .15], [.03, .208, .132], [.12, .187, .125]];

/** A long skirt in folds with a hem band, in a group that sways as its wearer walks. */
export function addSkirt(THREE, kit, hips, s, { color, hem, folds = 10, amp = .05 }) {
  const skirt = addGroup(THREE, hips, 'Skirt'), rings = scaled(SKIRT, s);
  kit.mesh(drape(THREE, rings, { segments: 40, folds, amp }), cloth(THREE, kit, color), 0, 0, 0, 1, 1, 1, skirt);
  kit.mesh(drape(THREE, between(rings, -.795 * s + .006, -.725 * s), { segments: 40, folds, amp, off: .008, taper: false }), cloth(THREE, kit, hem), 0, 0, 0, 1, 1, 1, skirt);
  return skirt;
}

/** An apron that lies on the skirt, with a pocket, a waistband and a bow at the back. */
export function addApron(THREE, kit, skirt, s, { color, trim, folds = 10, amp = .05 }) {
  const rings = scaled(SKIRT, s), white = cloth(THREE, kit, color), edge = cloth(THREE, kit, trim);
  const on = (low, high, half, off, material) => kit.mesh(drape(THREE, between(rings, low * s, high * s), { from: -half, to: half, segments: 14, folds, amp: amp * .5, off }), material, 0, 0, 0, 1, 1, 1, skirt);
  on(-.62, .05, .82, .014, white);
  on(-.62, -.585, .83, .018, edge);
  on(-.3, -.14, .3, .022, edge);
  on(-.285, -.155, .26, .027, white);
  kit.mesh(drape(THREE, between(rings, .03 * s, .1 * s), { segments: 24, off: .012 }), edge, 0, 0, 0, 1, 1, 1, skirt);
  for (const side of [-1, 1]) {
    kit.mesh(kit.round, edge, side * .05 * s, .07 * s, -.15 * s, .052 * s, .032 * s, .022 * s, skirt).rotation.z = side * .35;
    kit.mesh(kit.box, edge, side * .03 * s, -.06 * s, -.162 * s, .035 * s, .2 * s, .012, skirt).rotation.set(.16, 0, side * .12);
  }
}

/** Mother: an apron, a ruffled collar and a headscarf knotted at the nape. */
export function dressMother(THREE, kit, { hips, chest, head }, s) {
  const skirt = addSkirt(THREE, kit, hips, s, { color: 0x8f6a7d, hem: 0xe3cfa6 });
  addApron(THREE, kit, skirt, s, { color: 0xf6eddb, trim: 0xd9b98c });
  kit.mesh(drape(THREE, scaled([[.155, .19, .168], [.205, .137, .11], [.24, .088, .084]], s), { segments: 28, folds: 14, amp: .05 }), cloth(THREE, kit, 0xf6eddb), 0, 0, 0, 1, 1, 1, chest);
  kit.mesh(kit.round, kit.matte(0xb5564a), 0, .17 * s, .15 * s, .02, .02, .014, chest);
  const scarf = addGroup(THREE, head, 'Headscarf', 0, .15, 0), red = cloth(THREE, kit, 0xc9785e), pale = cloth(THREE, kit, 0xf0d9b4);
  scarf.rotation.x = -.5;
  const dome = [[-.03, .19, .2, -.02], [.06, .188, .205, -.025], [.135, .16, .18, -.02], [.19, .11, .125, -.015], [.222, .04, .045, -.01], [.226, .002, .002, -.01]];
  kit.mesh(drape(THREE, dome, { segments: 24 }), red, 0, 0, 0, 1, 1, 1, scarf);
  kit.mesh(drape(THREE, dome.slice(0, 2).map(([y, x, z, d], i) => [i ? -.005 : y - .002, x, z, d]), { segments: 24, off: .007 }), pale, 0, 0, 0, 1, 1, 1, scarf);
  kit.mesh(kit.round, red, 0, -.045, -.215, .034, .03, .028, scarf);
  for (const side of [-1, 1]) kit.mesh(kit.facet, red, side * .035, -.11, -.215, .03, .075, .012, scarf).rotation.z = side * .4;
  return { skirt };
}

/** Rapunzel: a leaf-green dress with a laced bodice, a cream blouse with puffed sleeves, an apron and a ribbon in her hair. */
export function dressRapunzel(THREE, kit, { hips, spine, chest, head, leftShoulder, rightShoulder }, s) {
  const green = cloth(THREE, kit, 0x557d44), cream = cloth(THREE, kit, 0xf8efdc), gold = cloth(THREE, kit, 0xd8b46a), ribbon = cloth(THREE, kit, 0x5f8f4a);
  const skirt = addSkirt(THREE, kit, hips, s, { color: 0x6f9a58, hem: 0xe9dcb8, folds: 11, amp: .055 });
  addApron(THREE, kit, skirt, s, { color: 0xf1e4c4, trim: 0xd8b46a, folds: 11 });
  const put = (joint, rings, material, options) => kit.mesh(drape(THREE, rings, { segments: 26, ...options }), material, 0, 0, 0, 1, 1, 1, joint);
  // The bodice is shaped to her waist and opens in front over the blouse.
  put(spine, [[-.07, .174, .122], [-.01, .15, .12], [.06, .143, .122], [.13, .15, .126], [.18, .162, .13]], green);
  put(chest, [[-.1, .172, .13], [-.03, .184, .152, .012], [.04, .197, .165, .025], [.1, .203, .168, .027]], green);
  put(chest, [[.092, .207, .172, .027], [.108, .206, .171, .027]], gold);
  put(chest, [[-.1, .178, .136], [-.03, .19, .158, .012], [.04, .203, .171, .025], [.092, .209, .174, .027]], cream, { from: -.24, to: .24, segments: 5 });
  put(chest, [[.09, .2, .163, .026], [.145, .205, .14, .016], [.18, .165, .115, .01], [.205, .128, .094, .006]], cream);
  put(chest, [[.196, .142, .106, .008], [.222, .118, .09, .004]], cream, { folds: 12, amp: .06, taper: false });
  for (let i = 0; i < 4; i++) for (const side of [-1, 1]) {
    const y = -.075 + i * .045;
    kit.mesh(kit.box, gold, 0, y, .142 + .018 * i, .085, .009, .009, chest).rotation.set(-.3, 0, side * .5);
  }
  // Puffed sleeves with a gold band.
  for (const [joint, side] of [[leftShoulder, 1], [rightShoulder, -1]]) {
    kit.mesh(kit.round, cream, side * .012, -.035, 0, .098, .092, .096, joint);
    put(joint, [[-.135, .068, .068], [-.11, .072, .072]], gold, { segments: 14 });
  }
  // A ribbon over her hair with a bow at one side.
  const band = new THREE.CatmullRomCurve3([[-.174, .1, .03], [-.168, .18, .03], [-.124, .262, .026], [0, .312, .02], [.124, .262, .026], [.168, .18, .03], [.174, .1, .03]].map(p => new THREE.Vector3(...p)));
  kit.mesh(new THREE.TubeGeometry(band, 24, .013, 5), ribbon, 0, 0, 0, 1, 1, 1.5, head);
  for (const side of [-1, 1]) kit.mesh(kit.round, ribbon, .135 + side * .034, .262 - side * .03, .035, .04, .024, .018, head).rotation.z = -.75;
  kit.mesh(kit.round, ribbon, .137, .264, .044, .016, .016, .014, head);
  return { skirt };
}

/** Father: a leather vest that is open in front, a belt, a neckerchief, a straw hat and a patched knee. */
export function dressFather(THREE, kit, { hips, spine, chest, head, rightKnee }, s) {
  const leather = cloth(THREE, kit, 0x6e4c32), edge = kit.matte(0x4c3423);
  const open = { from: .4, to: TAU - .4, segments: 24 };
  const vest = (joint, rings) => kit.mesh(drape(THREE, scaled(rings, s), open), leather, 0, 0, 0, 1, 1, 1, joint);
  vest(hips, [[.01, .182, .126], [.1, .168, .118], [.2, .158, .112]]);
  vest(spine, [[-.07, .155, .112], [.06, .154, .112], [.21, .172, .121]]);
  vest(chest, [[-.11, .164, .12], [0, .178, .126], [.1, .206, .135], [.165, .204, .124], [.215, .15, .094]]);
  for (const [joint, y, z] of [[spine, .02, .112], [spine, .13, .119], [chest, 0, .126]]) for (const side of [-1, 1]) kit.mesh(kit.round, kit.matte(0xd0a860), side * .088 * s, y * s, z * s, .011, .011, .008, joint);
  kit.mesh(drape(THREE, scaled([[.085, .176, .123], [.13, .172, .121]], s), { segments: 24 }), edge, 0, 0, 0, 1, 1, 1, hips);
  kit.mesh(kit.box, kit.matte(0xd0a860), 0, .108 * s, .125 * s, .05, .042, .014, hips);
  // A red neckerchief with a knot and two ends.
  const red = cloth(THREE, kit, 0xb8503c);
  kit.mesh(drape(THREE, scaled([[.175, .15, .105], [.215, .105, .088], [.25, .078, .078]], s), { segments: 20, folds: 7, amp: .05 }), red, 0, 0, 0, 1, 1, 1, chest);
  kit.mesh(kit.round, red, 0, .175 * s, .112 * s, .024, .022, .018, chest);
  for (const side of [-1, 1]) kit.mesh(kit.facet, red, side * .026, .12 * s, .122 * s, .02, .05, .01, chest).rotation.z = side * .35;
  const hat = addGroup(THREE, head, 'Straw hat', 0, .22, 0), straw = cloth(THREE, kit, 0xdcb968);
  hat.rotation.x = -.14;
  kit.mesh(drape(THREE, [[-.012, .262, .262], [.012, .2, .2], [.02, .15, .162]], { segments: 28, folds: 5, amp: .045 }), straw, 0, 0, 0, 1, 1, 1, hat);
  kit.mesh(drape(THREE, [[.012, .158, .17], [.07, .15, .16], [.115, .125, .135], [.13, .07, .08], [.132, .002, .002]], { segments: 20 }), straw, 0, 0, 0, 1, 1, 1, hat);
  kit.mesh(drape(THREE, [[.018, .162, .174], [.052, .157, .168]], { segments: 20 }), edge, 0, 0, 0, 1, 1, 1, hat);
  kit.mesh(kit.box, kit.matte(0x9a7c56), .004, -.02 * s, .066 * s, .07, .075, .012, rightKnee);
  return {};
}

/** Dame Gothel: a plum skirt, a belt with keys, and a long cloak with its hood down. */
export function dressGothel(THREE, kit, { hips, chest, head }, s) {
  const skirt = addSkirt(THREE, kit, hips, s, { color: 0x573b62, hem: 0xa98a5c, folds: 9, amp: .06 });
  const cloakCloth = cloth(THREE, kit, 0x3a2843), lining = cloth(THREE, kit, 0x7d4a63), silver = kit.matte(0xcdd1d8);
  kit.mesh(drape(THREE, scaled([[.06, .197, .13], [.125, .188, .126]], s), { segments: 24 }), cloth(THREE, kit, 0x2b1d2c), 0, 0, 0, 1, 1, 1, hips);
  const keys = addGroup(THREE, hips, 'Key ring', .165 * s, .05 * s, .115 * s, .7);
  kit.mesh(new THREE.TorusGeometry(.032, .006, 5, 14), silver, 0, -.03, 0, 1, 1, 1, keys);
  for (const side of [-1, 1]) {
    const key = addGroup(THREE, keys, 'Key', side * .012, -.06, .004);
    key.rotation.z = side * .25;
    kit.mesh(kit.box, silver, 0, -.05, 0, .01, .085, .008, key);
    kit.mesh(kit.box, silver, .014, -.08, 0, .026, .012, .008, key);
  }
  // The cloak hangs from her shoulders, lined in dusky rose, and opens wide at the hem.
  const cloak = addGroup(THREE, chest, 'Cloak', 0, .16 * s, -.01);
  const rings = scaled([[-1.2, .42, .41], [-.85, .375, .34], [-.5, .335, .275], [-.18, .3, .215], [-.03, .262, .18], [.05, .17, .125]], s);
  const back = { from: 1.92, to: TAU - 1.92, segments: 26, folds: 11, amp: .07 };
  kit.mesh(drape(THREE, rings, back), cloakCloth, 0, 0, 0, 1, 1, 1, cloak);
  kit.mesh(drape(THREE, rings, { ...back, off: -.009 }), lining, 0, 0, 0, 1, 1, 1, cloak);
  kit.mesh(drape(THREE, between(rings, -1.198 * s, -1.14 * s), { ...back, off: .007, taper: false }), cloth(THREE, kit, 0xa98a5c), 0, 0, 0, 1, 1, 1, cloak);
  kit.mesh(drape(THREE, scaled([[.11, .232, .168], [.19, .172, .13], [.245, .15, .128], [.285, .172, .15, -.01]], s), { from: .5, to: TAU - .5, segments: 24, folds: 6, amp: .03 }), cloakCloth, 0, 0, 0, 1, 1, 1, chest);
  kit.mesh(kit.round, cloakCloth, 0, .12 * s, -.2 * s, .17 * s, .135 * s, .095 * s, chest).rotation.x = .25;
  kit.mesh(kit.round, lining, 0, .2 * s, -.17 * s, .12 * s, .06 * s, .07 * s, chest);
  for (const side of [-1, 1]) kit.mesh(kit.round, silver, side * .07, .175 * s, .155 * s, .024, .024, .014, chest);
  kit.mesh(kit.round, kit.matte(0x9a5fb0), 0, .163 * s, .165 * s, .03, .03, .018, chest);
  // A silver streak in her hair and small earrings.
  kit.mesh(kit.round, kit.matte(0xe6e4e8), .06, .255, .075, .02, .05, .07, head).rotation.set(-.5, .2, -.5);
  return { skirt, cloak };
}

/** The prince: a blue tunic with gold edges, a belt and pouch, boots, and a short red cape on one clasp. */
export function dressPrince(THREE, kit, { hips, spine, chest, leftShoulder, rightShoulder, leftKnee, rightKnee }, s) {
  const blue = cloth(THREE, kit, 0x35598c), gold = cloth(THREE, kit, 0xd6aa55), cream = cloth(THREE, kit, 0xf4ead2), leather = cloth(THREE, kit, 0x5c4030);
  const put = (joint, rings, material, options) => kit.mesh(drape(THREE, scaled(rings, s), { segments: 26, ...options }), material, 0, 0, 0, 1, 1, 1, joint);
  // The tunic's skirt is open in front, so it parts over a saddle.
  const tails = [[-.2, .225, .17], [-.1, .205, .15], [.02, .18, .13], [.13, .164, .12]], open = { from: .16, to: TAU - .16, folds: 12, amp: .045 };
  put(hips, tails, blue, open);
  put(hips, [[-.204, .229, .174], [-.172, .223, .168]], gold, { ...open, taper: false, off: .004 });
  put(hips, [[.085, .176, .127], [.135, .17, .124]], leather);
  kit.mesh(kit.box, gold, 0, .11 * s, .128 * s, .06, .05, .014, hips);
  kit.mesh(kit.box, leather, 0, .11 * s, .136 * s, .032, .026, .012, hips);
  kit.mesh(kit.round, leather, .175 * s, .04 * s, .06 * s, .045, .06, .05, hips);
  put(spine, [[-.07, .158, .117], [.06, .156, .116], [.21, .172, .121]], blue);
  put(chest, [[-.11, .165, .12], [0, .18, .128], [.1, .204, .135], [.165, .202, .124], [.215, .15, .094]], blue);
  put(chest, [[.196, .158, .1], [.232, .11, .086], [.262, .1, .086]], cream, { folds: 9, amp: .05, taper: false });
  // A gold seam with buttons down the front.
  put(spine, [[-.07, .161, .121], [.21, .175, .125]], gold, { from: -.13, to: .13, segments: 3 });
  put(chest, [[-.11, .168, .124], [0, .183, .132], [.1, .207, .139], [.165, .205, .128]], gold, { from: -.12, to: .12, segments: 3 });
  for (const [joint, y, z] of [[spine, .02, .124], [spine, .13, .126], [chest, .02, .136], [chest, .12, .139]]) kit.mesh(kit.round, kit.matte(0xf3d68a), 0, y * s, z * s, .013, .013, .009, joint);
  for (const joint of [leftShoulder, rightShoulder]) {
    kit.mesh(kit.round, blue, 0, -.03, 0, .09 * s, .1 * s, .09 * s, joint);
    put(joint, [[-.145, .068, .068], [-.115, .074, .074]], gold, { segments: 14 });
  }
  for (const joint of [leftKnee, rightKnee]) {
    put(joint, [[-.37, .06, .066], [-.24, .066, .074], [-.08, .077, .08]], leather, { segments: 14 });
    put(joint, [[-.13, .09, .094], [-.06, .083, .087]], cloth(THREE, kit, 0x7a5840), { segments: 14 });
  }
  const cape = addGroup(THREE, chest, 'Cape', 0, .16 * s, -.01), red = cloth(THREE, kit, 0xa4473a);
  const rings = scaled([[-.66, .31, .27], [-.44, .29, .235], [-.2, .268, .195], [-.03, .24, .16], [.05, .168, .12]], s), back = { from: 1.98, to: TAU - 1.98, segments: 22, folds: 10, amp: .07 };
  kit.mesh(drape(THREE, rings, back), red, 0, 0, 0, 1, 1, 1, cape);
  kit.mesh(drape(THREE, rings, { ...back, off: -.009 }), cloth(THREE, kit, 0x7c3029), 0, 0, 0, 1, 1, 1, cape);
  kit.mesh(drape(THREE, between(rings, -.658 * s, -.615 * s), { ...back, off: .006, taper: false }), gold, 0, 0, 0, 1, 1, 1, cape);
  put(chest, [[.14, .224, .15], [.195, .168, .124], [.238, .134, .112], [.262, .142, .12, -.006]], red, { from: .62, to: TAU - .62, folds: 6, amp: .035 });
  for (const side of [-1, 1]) kit.mesh(kit.round, kit.matte(0xf3d68a), side * .1 * s, .185 * s, .118 * s, .02, .02, .012, chest);
  return { cloak: cape };
}

/** The prince's velvet cap with a turned-up brim and a long white feather. */
export function shapeCap(THREE, kit, cap) {
  const velvet = cloth(THREE, kit, 0x7a2f2a), edge = cloth(THREE, kit, 0xd6aa55);
  const put = (rings, material, options) => kit.mesh(drape(THREE, rings, { segments: 22, ...options }), material, 0, 0, 0, 1, 1, 1, cap);
  put([[-.045, .168, .172], [0, .178, .184], [.05, .176, .186, -.01], [.09, .14, .152, -.02], [.108, .06, .07, -.025], [.11, .002, .002, -.025]], velvet, { folds: 8, amp: .03 });
  put([[-.05, .174, .178], [-.02, .194, .2], [.014, .2, .206]], cloth(THREE, kit, 0x9a4038), { folds: 3, amp: .03 });
  put([[.006, .201, .207], [.02, .202, .208]], edge, { folds: 3, amp: .03 });
  kit.mesh(kit.round, kit.matte(0xf3d68a), -.15, .01, .1, .022, .022, .018, cap);
  for (let i = 0; i < 9; i++) {
    const v = i / 8, plume = kit.mesh(kit.facet, kit.matte(i % 3 === 1 ? 0xe6dcc8 : 0xfaf5e8), -.155 - .07 * Math.sin(v * 2.4), .03 + .17 * Math.sin(v * 1.9), .08 - .3 * v, .012, .05 * (1 - .5 * v) + .012, .045, cap);
    plume.rotation.set(-.7 - v * .9, 0, .35);
  }
}

/** How the loose cloth follows a walk: `phase` is the step's, `time` the figure's own clock. */
export function swingClothes({ skirt, cloak }, { walk, phase, time, ride = 0 }) {
  const w = Math.min(1.2, walk), step = Math.sin(phase);
  if (skirt) skirt.rotation.set(.045 * w + .008 * Math.sin(time * 1.1), .07 * w * step, .03 * w * step);
  if (cloak) cloak.rotation.set(.03 + .34 * ride + .13 * w + .018 * Math.sin(time * 1.3) + .02 * w * Math.cos(phase * 2), -.04 * w * step, -.03 * w * step);
}
