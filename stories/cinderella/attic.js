import { addGroup } from '../../core/geometry.js';
import { createPatternGround, distanceToPath, hash2, pickTone, waves } from '../../core/terrain.js';
import { createPainter } from '../../core/painter.js';
import { createGreenery } from './greenery.js';
import { createFarPalace } from './palace.js';
import { createInstances, createPropSet, lambert } from './props.js';

// Cinderella's room under the roof: slanting boards, a wide arched window in the gable
// (low enough to look down into the yard), her patchwork bed and the few things she owns.
// The floor is at y = 0; the yard outside lies at y = ATTIC.outside.
export const ATTIC = Object.freeze({
  half: 6.6, back: -4.2, front: 6, eave: 3.4, ridge: 7.6, outside: -3, window: Object.freeze({ x: .7, sill: .95, spring: 1.9, half: 2.4, rise: 1.7 }), hole: Object.freeze([4.1, -4.05]), coach: Object.freeze([.6, -16.5]),
  bed: Object.freeze([-4.75, -2.1]), washstand: Object.freeze([-2.75, -3.65]), mirror: Object.freeze([4.95, -3.05]), sewing: Object.freeze([5.55, -.6]), trunk: Object.freeze([2.5, -3.45]), chair: Object.freeze([4.5, 1.7]), shelf: Object.freeze([-6.1, 1.3]), lantern: Object.freeze([-1.75, -3.1]), nest: Object.freeze([3.3, -3.85]),
});
const A = ATTIC;
/** Height of the slanting roof at x. */
export const roofAt = x => A.ridge - (A.ridge - A.eave) * Math.abs(x) / A.half;

/** What the camera must clear at (x, z): walls and furniture. */
export function atticGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (Math.abs(x) > A.half - .5 || z < A.back + .5) return 9;
  if (near(A.mirror, .9)) return 2.8; if (near(A.shelf, 1)) return 2.4;
  if (Math.abs(x - A.bed[0]) < 1.1 && Math.abs(z - A.bed[1]) < 1.8) return 1.4;
  if (near(A.sewing, 1.1) || near(A.chair, .9)) return 1.5; if (near(A.washstand, .8) || near(A.trunk, .9)) return 1.3;
  return 0;
}

export function createAttic(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props;
  const beam = matte(0x6b432a), boards = [matte(0xb98352), matte(0xa97446), matte(0xc79262)], roofing = [matte(0x9a6a46), matte(0x8a5c3a), matte(0xa67450)], plaster = matte(0xf0d8ae), warm = matte(0xe2c190), cream = matte(0xfaf0dc), brass = lambert(THREE, 0xe6b440, { emissive: 0x2a1a00 }), iron = matte(0x474650), teal = matte(0x3f8078), rust = matte(0xc0623c), pink = matte(0xf07aa0), leaf = matte(0x86c45e);
  const drum = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n), ring = (r, tube, n = 18) => new THREE.TorusGeometry(r, tube, 6, n), W = A.window, depth = A.front - A.back, mid = (A.front + A.back) / 2;

  // Floor boards, the slanting roof on its rafters, and the low side walls.
  for (let i = 0; i < 20; i++) { const width = A.half * 2 / 20, cut = 1.5 + 5 * hash2(i, 4); mesh(box, boards[i % 3], -A.half + (i + .5) * width, -.06, A.back + cut / 2, width - .03, .12, cut - .03); mesh(box, boards[(i + 1) % 3], -A.half + (i + .5) * width, -.06, (A.back + cut + A.front) / 2, width - .03, .12, depth - cut - .03); } mesh(box, beam, 0, -.2, mid, A.half * 2, .16, depth);
  const slope = Math.atan2(A.ridge - A.eave, A.half), long = Math.hypot(A.ridge - A.eave, A.half);
  for (const s of [-1, 1]) {
    mesh(box, warm, s * (A.half + .1), A.eave / 2, mid, .2, A.eave, depth);
    for (let i = 0; i < 9; i++) { const k = (i + .5) / 9; mesh(box, roofing[i % 3], s * A.half * (1 - k), A.eave + (A.ridge - A.eave) * k + .1, mid, long / 9 + .02, .14, depth).rotation.z = -s * slope; }
    for (const z of [-4, -1.3, 1.4, 4.1]) { mesh(box, beam, s * A.half / 2, (A.eave + A.ridge) / 2 - .12, z, long, .26, .22).rotation.z = -s * slope; mesh(box, beam, s * (A.half - .1), A.eave / 2, z, .22, A.eave, .24); }
  }
  for (const z of [-1.3, 1.4, 4.1]) mesh(box, beam, 0, 5.75, z, 5.9, .24, .22); mesh(box, beam, 0, A.ridge - .12, mid, .3, .3, depth);

  // The gable wall with the arched window.
  const wall = new THREE.Shape(); wall.moveTo(-A.half, 0); wall.lineTo(A.half, 0); wall.lineTo(A.half, A.eave); wall.lineTo(0, A.ridge); wall.lineTo(-A.half, A.eave); wall.closePath();
  const gap = new THREE.Path(); gap.moveTo(W.x - W.half, W.sill); gap.lineTo(W.x - W.half, W.spring); for (let i = 1; i <= 16; i++) { const a = Math.PI * (1 - i / 16); gap.lineTo(W.x + Math.cos(a) * W.half, W.spring + Math.sin(a) * W.rise); } gap.lineTo(W.x + W.half, W.sill); gap.closePath(); wall.holes.push(gap);
  mesh(new THREE.ExtrudeGeometry(wall, { depth: .3, bevelEnabled: false }), plaster, 0, 0, A.back - .3, 1, 1, 1);
  prop('window', 'Attic window', [W.x, A.back], 0, { y: 2.9, radius: 1.1 }, 'whoosh', object => {
    for (let i = 0; i < 15; i++) { const a = Math.PI * (i + .5) / 15, part = mesh(box, boards[i % 2], Math.cos(a) * (W.half + .06), W.spring + Math.sin(a) * (W.rise + .06), .04, .5, .16, .24, object); part.rotation.z = Math.atan2(Math.cos(a) * W.rise, -Math.sin(a) * W.half); } for (const s of [-1, 1]) mesh(box, boards[0], s * (W.half + .06), (W.sill + W.spring) / 2, .04, .16, W.spring - W.sill, .24, object);
    mesh(box, boards[2], 0, W.sill - .04, .1, W.half * 2 + .5, .1, .5, object); mesh(drum(.03, .03, 6.4, 8).rotateZ(Math.PI / 2), brass, 0, 3.75, .2, 1, 1, 1, object);
    for (const s of [-2.05, -1.6]) { mesh(drum(.15, .11, .24, 10), rust, s, W.sill + .13, .16, 1, 1, 1, object); for (let i = 0; i < 6; i++) mesh(round, i % 2 ? leaf : pink, s + .11 * Math.cos(i), W.sill + .34 + .05 * (i % 3), .16 + .1 * Math.sin(i), .08, .08, .08, object); }
    const curtains = [-1, 1].map(s => { const one = addGroup(THREE, object, 'Attic curtain', s * 3, 3.72, .2); for (let i = 0; i < 4; i++) mesh(drum(.1, .14, 2.7, 7), i % 2 ? cream : matte(0x9ac0b8), -s * i * .15, -1.35, 0, 1, 1, .6, one); return { one, s }; });
    return (amount, time, phase) => { for (const { one, s } of curtains) { one.rotation.x = .05 * Math.sin(time * 1.1 + s) + .3 * amount * Math.sin(phase * .5) ** 2; one.rotation.z = s * .03 * Math.sin(time * .9); } };
  });
  mesh(drum(.26, .26, .08, 16).rotateX(Math.PI / 2), matte(0x2e211d), A.hole[0], .2, A.back + .05, 1, 1.2, 1); mesh(ring(.27, .05), beam, A.hole[0], .2, A.back + .08, 1, 1.2, 1);
  [[1.65, 0x3f8078], [1.4, 0xf1e2c2], [1.12, 0xc0623c], [.82, 0xe4ac3e], [.5, 0xf1e2c2]].forEach(([r, tint], i) => mesh(drum(r, r + .03, .024, 26), matte(tint), 0, .014 + i * .014, -1.9, 1, 1, .82));

  // Her bed with a patchwork quilt; `bed.press` squashes the mattress.
  const bed = { press: 0 };
  prop('bed', 'Patchwork bed', A.bed, 0, { y: .7, radius: 1.35 }, 'bed', object => {
    for (const [z, h] of [[-1.65, 1.7], [1.65, 1.05]]) { for (const s of [-1, 1]) { mesh(box, beam, s * .92, h / 2, z, .14, h, .14, object); mesh(round, boards[2], s * .92, h + .06, z, .11, .11, .11, object); } mesh(box, boards[0], 0, h * .68, z, 1.75, h * .42, .09, object); } mesh(box, boards[1], 0, .38, 0, 1.8, .2, 3.2, object);
    const soft = addGroup(THREE, object, 'Mattress', 0, .46, 0), patches = [rust, matte(0xe4ac3e), teal, cream, matte(0x9ac0b8), pink]; mesh(box, cream, 0, .14, 0, 1.72, .28, 3.1, soft); mesh(round, cream, 0, .38, -1.2, .62, .17, .34, soft);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++) mesh(box, patches[(i * 2 + j * 5) % 6], -.76 + i * .38, .31, -.62 + j * .4, .37, .07, .39, soft); for (const s of [-1, 1]) for (let j = 0; j < 6; j++) mesh(box, patches[(j * 5 + (s > 0 ? 2 : 0)) % 6], s * .94, .12, -.62 + j * .4, .05, .4, .39, soft);
    return (amount, time, phase) => { soft.scale.y = 1 + .22 * amount * Math.sin(phase * 1.2) - .25 * bed.press; };
  });
  // The jug and bowl on the washstand.
  prop('washstand', 'Washstand', A.washstand, .15, { y: .95, radius: .75 }, 'water', object => {
    mesh(box, boards[0], 0, .8, 0, 1.15, .1, .66, object); for (const x of [-.48, .48]) for (const z of [-.24, .24]) mesh(box, beam, x, .4, z, .09, .8, .09, object); mesh(box, boards[1], 0, .3, 0, 1, .06, .55, object); mesh(new THREE.CylinderGeometry(.27, .16, .18, 16, 1, true), lambert(THREE, 0xfaf0dc, { side: THREE.DoubleSide }), .2, .95, .05, 1, 1, 1, object); mesh(drum(.24, .24, .02, 16), matte(0x7fd0ec), .2, .98, .05, 1, 1, 1, object);
    const jug = addGroup(THREE, object, 'Jug', -.3, .86, 0); mesh(round, cream, 0, .17, 0, .16, .19, .16, jug); mesh(drum(.11, .08, .18, 12), cream, 0, .4, 0, 1, 1, 1, jug); mesh(ring(.09, .02, 12), teal, -.17, .28, 0, 1, 1.2, 1, jug); mesh(ring(.155, .015).rotateX(Math.PI / 2), teal, 0, .18, 0, 1, 1, 1, jug);
    const drops = createInstances(THREE, object, 'Wash drops', new THREE.IcosahedronGeometry(.04, 1), lambert(THREE, 0x8adcf8, { emissive: 0x2a6a80 }), 10);
    return (amount, time, phase) => { jug.rotation.z = -.55 * amount; jug.position.y = .86 + .22 * amount; for (let i = 0; i < 10; i++) { const u = (time * .9 + i / 10) % 1, a = i * 2.4; drops.put(i, [.2 + .3 * u * Math.sin(a), 1 + 1.6 * u * (1 - u), .05 + .3 * u * Math.cos(a)], amount + .001); } };
  });
  // A tall old mirror: a tap makes it shine.
  prop('mirror', 'Old mirror', A.mirror, -.75, { y: 1.3, radius: .95 }, 'mirror', object => {
    for (const s of [-1, 1]) { mesh(box, beam, s * .62, .95, 0, .1, 1.9, .1, object); mesh(box, beam, s * .62, .06, 0, .14, .12, .8, object); mesh(round, brass, s * .62, 1.95, 0, .08, .08, .08, object); } mesh(box, beam, 0, .3, 0, 1.2, .08, .08, object);
    const tilt = addGroup(THREE, object, 'Mirror glass', 0, 1.35, 0), glass = lambert(THREE, 0xb4d4dc, { emissive: 0x2a4048 }), shine = new THREE.Color(0xffe6a0), rest = new THREE.Color(0x2a4048); mesh(drum(.52, .52, .06, 24).rotateX(Math.PI / 2), brass, 0, 0, 0, 1, 1.75, 1, tilt); mesh(drum(.45, .45, .08, 24).rotateX(Math.PI / 2), glass, 0, 0, .005, 1, 1.8, 1, tilt); for (const [x, y] of [[-.14, .3], [.05, .15]]) mesh(box, cream, x, y, .05, .025, .4, .005, tilt).rotation.z = -.6;
    return (amount, time, phase) => { tilt.rotation.x = -.08 + .22 * amount * Math.sin(phase * .5); glass.emissive.copy(rest).lerp(shine, .75 * amount); };
  });
  // The sewing table: the spool rolls and buttons hop.
  prop('sewing', 'Sewing table', A.sewing, -Math.PI / 2, { y: 1, radius: 1 }, 'sewing', object => {
    mesh(box, boards[2], 0, .86, 0, 1.7, .1, .85, object); for (const x of [-.72, .72]) for (const z of [-.32, .32]) mesh(box, beam, x, .42, z, .1, .84, .1, object);
    [[-.55, rust], [-.36, teal], [-.45, matte(0xe4ac3e)]].forEach(([x, tint], i) => { mesh(drum(.07, .07, .16, 10), tint, x, .99 + (i > 1 ? .2 : 0), -.2, 1, 1, 1, object); }); mesh(box, matte(0x9ac0b8), .4, .95, .1, .6, .07, .5, object).rotation.y = .3; mesh(box, pink, .45, 1, .05, .4, .05, .36, object).rotation.y = -.2;
    const spool = addGroup(THREE, object, 'Spool', -.2, 1, .2); mesh(drum(.07, .07, .16, 10).rotateZ(Math.PI / 2), pink, 0, 0, 0, 1, 1, 1, spool); for (const s of [-1, 1]) mesh(drum(.09, .09, .03, 10).rotateZ(Math.PI / 2), boards[0], s * .09, 0, 0, 1, 1, 1, spool);
    const buttons = [rust, cream, teal, brass, pink].map((tint, i) => { const one = addGroup(THREE, object, 'Button', -.05 + i * .13, .93, -.22 + .06 * (i % 2)); mesh(drum(.05, .05, .02, 12), tint, 0, 0, 0, 1, 1, 1, one); return one; });
    return (amount, time, phase) => { const roll = .1 * amount * Math.sin(phase * .7); spool.position.z = .2 + roll; spool.rotation.x = roll / .09; buttons.forEach((one, i) => { one.position.y = .93 + .4 * amount * Math.sin(phase * .8 - i * .6) ** 2; one.rotation.x = .9 * amount * Math.sin(phase * .8 - i * .6); }); };
  });
  // The trunk under the window, with her mother's ribbons inside.
  prop('trunk', 'Old trunk', A.trunk, -.12, { y: .5, radius: .85 }, 'trunk', object => {
    mesh(box, boards[1], 0, .3, 0, 1.35, .56, .72, object); for (const x of [-.45, .45]) mesh(box, iron, x, .3, 0, .09, .58, .75, object); const lid = addGroup(THREE, object, 'Trunk lid', 0, .58, -.35); mesh(new THREE.CylinderGeometry(.36, .36, 1.35, 12, 1, false, 0, Math.PI).rotateZ(Math.PI / 2), boards[0], 0, 0, .36, .45, 1, 1, lid); mesh(box, brass, 0, 0, .74, .16, .16, .04, lid);
    const ribbons = [pink, matte(0xf6d04a), matte(0x9ac0b8), rust].map((tint, i) => { const one = addGroup(THREE, object, 'Trunk ribbon', -.42 + i * .28, .5, 0); for (let j = 0; j < 5; j++) mesh(round, tint, .07 * Math.sin(j * 1.4), j * .13, 0, .05, .08, .02, one); return one; });
    return (amount, time, phase) => { lid.rotation.x = -1.25 * amount; ribbons.forEach((one, i) => { one.scale.setScalar(Math.max(.02, amount)); one.rotation.z = .35 * amount * Math.sin(phase * .6 - i); }); };
  });
  prop('chair', 'Rocking chair', A.chair, -2.2, { y: .8, radius: .9 }, 'rocking', object => {
    const chair = addGroup(THREE, object, 'Rocker', 0, 0, 0); mesh(box, boards[2], 0, .62, 0, .8, .08, .75, chair); mesh(box, teal, 0, .69, .02, .68, .09, .6, chair); for (const s of [-1, 1]) { mesh(new THREE.TorusGeometry(1.5, .045, 5, 10, .85).rotateZ(-Math.PI / 2 - .425).rotateY(Math.PI / 2), beam, s * .36, 1.54, 0, 1, 1, 1, chair); for (const z of [-.3, .3]) mesh(box, beam, s * .36, .33, z, .07, .56, .07, chair); mesh(box, beam, s * .36, 1.15, -.38, .07, 1.05, .07, chair); mesh(box, boards[0], s * .4, .98, -.02, .08, .06, .72, chair); } for (let i = 0; i < 3; i++) mesh(box, boards[i], 0, .9 + i * .3, -.38, .7, .14, .05, chair);
    return (amount, time, phase) => { chair.rotation.x = (.015 + .2 * amount) * Math.sin(phase * .45); };
  });
  prop('shelf', 'Book shelf', A.shelf, Math.PI / 2, { y: 1.4, radius: .95 }, 'books', object => {
    for (const y of [.12, .95, 1.75]) mesh(box, boards[0], 0, y, 0, 1.6, .08, .5, object); for (const s of [-1, 1]) mesh(box, beam, s * .8, 1, 0, .1, 2, .52, object); mesh(round, teal, .45, 1.12, 0, .16, .14, .16, object); mesh(drum(.1, .13, .3, 10), rust, -.5, 1.94, 0, 1, 1, 1, object); for (let i = 0; i < 5; i++) mesh(round, i % 2 ? pink : cream, -.5 + .1 * Math.cos(i * 1.26), 2.18 + .05 * (i % 2), .1 * Math.sin(i * 1.26), .07, .07, .07, object);
    const books = Array.from({ length: 9 }, (_, i) => { const up = i > 4, one = addGroup(THREE, object, 'Book', up ? -.6 + (i - 5) * .19 : -.55 + i * .2, up ? 1 : .16, .02), h = .42 + .12 * hash2(i, 2); mesh(box, [rust, teal, matte(0xe4ac3e), matte(0x5a8ab8), pink][i % 5], 0, h / 2, 0, .13, h, .34, one); mesh(box, cream, 0, h * .75, .172, .1, .04, .01, one); return one; });
    return (amount, time, phase) => books.forEach((one, i) => { one.rotation.z = .22 * amount * Math.sin(phase * .9 - i * .7); one.position.z = .02 + .12 * amount * Math.sin(phase * .6 - i * .5) ** 2; });
  });
  // A lantern on a chain; `lamp.glow` 0..1 lights it up for the shadow play.
  const lamp = { glow: 0 }, light = new THREE.PointLight(0xffb45a, 5, 9, 1.7); light.name = 'Lantern light'; light.position.set(A.lantern[0], 3.3, A.lantern[1] + .6); scene.add(light);
  prop('lantern', 'Lantern', A.lantern, 0, { y: 3.75, radius: .6 }, 'lantern', object => {
    const swing = addGroup(THREE, object, 'Lantern swing', 0, 5.6, 0), glass = lambert(THREE, 0xffe08a, { emissive: 0xb07a20 }), dim = new THREE.Color(0xb07a20), bright = new THREE.Color(0xffcf6a); mesh(box, beam, 0, .05, 0, .5, .2, 2, swing); mesh(box, iron, 0, -.75, 0, .035, 1.4, .035, swing); mesh(drum(.21, .24, .06, 8), iron, 0, -2.14, 0, 1, 1, 1, swing); mesh(drum(.17, .19, .42, 8), glass, 0, -1.9, 0, 1, 1, 1, swing); mesh(new THREE.ConeGeometry(.27, .24, 8), iron, 0, -1.56, 0, 1, 1, 1, swing);
    return (amount, time, phase) => { const on = Math.max(amount, lamp.glow); swing.rotation.z = .02 * Math.sin(time * 1.3) + .13 * amount * Math.sin(phase * .5); glass.emissive.copy(dim).lerp(bright, on); light.intensity = 5 + .5 * Math.sin(time * 3) + 9 * on; };
  });
  // Swallows in a nest over the window.
  prop('nest', 'Swallow nest', A.nest, 0, { y: 4.75, radius: .65 }, 'swallows', object => {
    mesh(round, matte(0x9a7a58), 0, 4.45, 0, .42, .26, .36, object); mesh(round, matte(0x7a5e44), 0, 4.6, .02, .34, .1, .29, object); const birds = [-.2, .02, .24].map((x, i) => { const one = addGroup(THREE, object, 'Swallow', x, 4.62, .06 * (i % 2)); mesh(round, matte(0x3f5a8a), 0, .08, 0, .1, .12, .1, one); mesh(round, cream, 0, .06, .05, .07, .09, .07, one); mesh(round, matte(0x3f5a8a), 0, .22, .02, .085, .08, .085, one); mesh(round, rust, 0, .19, .08, .04, .035, .03, one); mesh(new THREE.ConeGeometry(.022, .08, 5).rotateX(Math.PI / 2), brass, 0, .22, .13, 1, 1, 1, one); return one; });
    return (amount, time, phase) => birds.forEach((one, i) => { one.position.y = 4.62 + .2 * amount * Math.sin(phase * .9 - i * .9) ** 2; one.rotation.y = .5 * Math.sin(time * .8 + i * 2); });
  });

  furnish(THREE, scene);
  createAtticView(THREE, scene, kit);
  return { bed, lamp, targets: props.targets, update(dt) { props.update(dt); }, reset() { bed.press = lamp.glow = 0; props.reset(); } };
}

/** Small things that make the room hers, painted as one mesh: herbs on the beams, hat boxes, a rag doll, slippers by the bed. */
function furnish(THREE, scene) {
  const paint = createPainter(THREE), block = new THREE.BoxGeometry(1, 1, 1), ball = new THREE.IcosahedronGeometry(1, 1), can = new THREE.CylinderGeometry(1, 1, 1, 14), cone = new THREE.ConeGeometry(1, 1, 8);
  const put = (shape, tint, at, scale, turn) => paint.add(shape, tint, { at, scale, turn });
  // Bunches of lavender and herbs dry on a string along the right beam.
  for (let i = 0; i < 7; i++) { const x = 1.5 + i * .55, yy = 5.45 - .12 * Math.sin(i / 6 * Math.PI); put(can, 0xd8c4a4, [x, yy, -1.15], [.035, .2, .035]); for (let j = 0; j < 5; j++) put(cone, [0x8a7ad0, 0x86a85a, 0xe0a84a][i % 3], [x + .07 * Math.sin(j * 1.26), yy - .32, -1.15 + .07 * Math.cos(j * 1.26)], [.055, .42, .055], [Math.PI, 0, .16 * Math.sin(j * 1.26)]); }
  // Hat boxes and a crate that the stepsisters do not want any more, with a cobweb of ribbon.
  for (const [x, y, z, r, h, tint, lid] of [[5.6, .24, 3.3, .46, .48, 0xf0b8c8, 0xb274b0], [5.6, .64, 3.3, .38, .34, 0xf6e0a4, 0xe4ac3e], [5.55, .95, 3.35, .28, .28, 0xbcd8d0, 0x3f8078]]) { put(can, tint, [x, y, z], [r, h, r]); put(can, lid, [x, y + h / 2, z], [r * 1.07, .08, r * 1.07]); }
  put(block, 0xb98352, [-5.7, .3, 3.6], [.95, .6, .7], [0, .2, 0]); for (const y of [.12, .48]) put(block, 0x8a5c3a, [-5.7, y, 3.6], [1, .09, .75], [0, .2, 0]);
  // A rag doll on the crate and her clogs beside the bed.
  put(cone, 0xc0623c, [-5.65, .82, 3.6], [.16, .42, .16]); put(ball, 0xf4d4b0, [-5.65, 1.1, 3.62], [.1, .1, .1]); for (const s of [-1, 1]) { put(ball, 0x7a4526, [-5.65 + s * .09, 1.08, 3.6], [.045, .09, .05]); put(ball, 0xa8703f, [-3.55 + s * .11, .07, -1.3], [.075, .07, .17], [0, .3, 0]); put(ball, 0x6b432a, [-3.55 + s * .11, .1, -1.33], [.05, .05, .08], [0, .3, 0]); }
  // A little picture of her mother over the bed, in a garland of dry roses.
  put(block, 0x8a5c3a, [-4.75, 2.55, -4.16], [.74, .92, .05]); put(block, 0xf6e4bc, [-4.75, 2.55, -4.13], [.6, .78, .03]); put(ball, 0xefc3a0, [-4.75, 2.66, -4.1], [.13, .16, .03]); put(ball, 0x7a4526, [-4.75, 2.74, -4.105], [.17, .15, .025]); put(cone, 0x5a8ab8, [-4.75, 2.36, -4.1], [.2, .34, .03]); for (let i = 0; i < 9; i++) put(ball, i % 2 ? 0xe8909c : 0xa8b46a, [-5.1 + i * .0875, 2.03 - .07 * Math.sin(i / 8 * Math.PI), -4.1], [.07, .06, .05]);
  // A candle on the floor, a stack of plates to mend, a broken pot with a sprout.
  put(can, 0xe6b440, [2.9, .03, -2.7], [.13, .04, .13]); put(can, 0xfff2d8, [2.9, .15, -2.7], [.045, .22, .045]); put(can, 0xc0623c, [5.75, .18, -2], [.2, .36, .2]); for (let i = 0; i < 6; i++) put(ball, 0x86c45e, [5.75 + .12 * Math.sin(i), .5 + .05 * (i % 3), -2 + .12 * Math.cos(i)], [.1, .05, .1]);
  paint.mesh('Attic things', scene, { flatShading: true });
  const light = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffdf9c, transparent: true, opacity: .17, depthWrite: false })); light.name = 'Evening light on the floor'; light.position.set(.7, .012, -2.6); scene.add(light);
}

/** What she sees from up there: the drive in front of the house, the wall, evening fields and the palace. */
function createAtticView(THREE, scene, kit) {
  const { mesh, box, round, matte } = kit, y = A.outside, view = addGroup(THREE, scene, 'Attic view'), leaf = [matte(0x86b45a), matte(0x72a052), matte(0x9cc466)], stone = matte(0xbcae98), road = [[-9, -15], [A.coach[0], -16.6], [9, -17.5], [15, -24], [11, -36], [16, -50]];
  const tint = (x, z, h) => {
    const drive = Math.min(distanceToPath(road, x, z) - 1.5, Math.hypot((x - 1.5) * .6, z + 14.5) - 4.6) - .5 * waves(x, z); if (drive < 0) return pickTone([0xe2c08c, 0xd6b27c, 0xecce9e], h * .5 + waves(x * 1.4, z * 1.4) * .5);
    if (z < -30) return pickTone(((Math.floor((x * .5 - z) / 6) % 3) + 3) % 3 ? [0x6f9446, 0x7ca04c, 0x648a40] : [0xd2ac50, 0xdcb85e, 0xc49e48], h);
    return waves(x * 2.4, z * 2.4) + (h - .5) * .16 > .8 ? pickTone([0x8a6a46, 0x7c5e3e], h) : pickTone([0x4f7a3a, 0x5a8640, 0x659247], waves(x, z) + (h - .5) * .4);
  };
  const ground = createPatternGround(THREE, { size: 130, segments: 120, jitter: .3, name: 'Yard below', y, tint }); view.add(ground);
  for (let i = 0; i < 26; i++) { const x = -20 + i * 1.6; if (Math.abs(x - 13.2) > 1.7) { mesh(box, stone, x, y + .5, -22.5, 1.52, 1, .45, view); mesh(box, matte(0xa39482), x, y + 1.05, -22.5, 1.58, .14, .6, view); } }
  const clear = (x, z) => distanceToPath(road, x, z), land = createGreenery(THREE, view, { season: 'dawn', from: 24, to: 62, count: 230, tufts: 3400, reach: 34, open: (x, z) => z < -11 && Math.abs(x) < 24 && clear(x, z) > 1.7 && Math.hypot((x - 1.5) * .6, z + 14.5) > 4.9 && Math.abs(z + 22.5) > .5,
    // The gap leads the eye from the window to the palace.
    trees: (x, z) => z < -25 && clear(x, z) > 3 && Math.abs(x + z * .19) > 6.5 }); land.position.y = y;
  // The front of the house below her window, for whoever looks up at it.
  const face = createPainter(THREE), block = new THREE.BoxGeometry(1, 1, 1), front = A.back - .16, put = (tint, px, py, sx, sy, sz = .12, out = 0, turn = 0) => face.add(block, tint, { at: [px, py, front - .1 - out], turn: [0, 0, turn], scale: [sx, sy, sz] });
  face.add(block, 0xf0d8ae, { at: [0, y / 2 - .05, front + .02], scale: [A.half * 2, -y, .28] });
  for (const px of [-6.5, -3.3, 0, 3.3, 6.5]) put(0x7a4c30, px, y / 2, .24, -y); for (const py of [-.12, y + .2]) put(0x7a4c30, 0, py, A.half * 2 + .3, .26, .16, .02); for (const [px, t] of [[-4.9, .8], [4.9, -.8]]) put(0x7a4c30, px, y / 2, .16, 3.4, .1, 0, t);
  for (const px of [-1.65, 1.65]) { put(0x8fc4dc, px, -1.5, 1.05, 1.25, .08, .02); put(0xfaf0dc, px, -1.5, .07, 1.25, .08, .05); put(0xfaf0dc, px, -1.5, 1.05, .07, .08, .05); for (const s of [-1, 1]) put(0x5a8ab8, px + s * .76, -1.5, .4, 1.32, .08, .04); put(0xa8703f, px, -2.25, 1.3, .2, .3, .12); for (let i = 0; i < 9; i++) face.add(round, [0x86c45e, 0xf07aa0, 0xf6d04a][i % 3], { at: [px - .56 + i * .14, -2.08 + .05 * (i % 2), front - .26], scale: [.1, .1, .1] }); }
  for (const s of [-1, 1]) { const length = Math.hypot(A.ridge - A.eave, A.half) + .5, slope = Math.atan2(A.ridge - A.eave, A.half); put(0x6b432a, s * A.half / 2, (A.ridge + A.eave) / 2 + .18, length, .34, .2, .12, -s * slope); put(0x7a4c30, s * 3.9, 2.2, .2, 4.4, .1, 0, 0); } put(0x7a4c30, 0, 4.15, 6.6, .22, .1); put(0x7a4c30, 0, 5.8, .2, 3.2, .1);
  for (let i = 0; i < 44; i++) { const u = i / 43, px = 5.9 - 1.1 * u + .35 * Math.sin(i * 1.7), py = y + .2 + 6.1 * u; face.add(round, i % 5 ? [0x6c9a44, 0x86b45a][i % 2] : 0xf07aa0, { at: [px, py, front - .26], scale: [.2, .17, .12] }); }
  face.mesh('House front', view, { flatShading: true });
  for (const s of [-1, 1]) { mesh(box, stone, 13.2 + s * 1.5, y + 1, -22.5, .7, 2, .7, view); mesh(box, matte(0xf0c444), 13.2 + s * 1.5, y + 2.25, -22.5, .34, .46, .34, view); }
  const flowers = [0xf07aa0, 0xf6d04a, 0xffffff].map(color => createInstances(THREE, view, 'Yard flowers', new THREE.IcosahedronGeometry(.16, 0), matte(color), 18)); for (let i = 0; i < 54; i++) flowers[i % 3].put(Math.floor(i / 3), [-12 + 26 * hash2(i, 3), y + .18, -20.4 - 1.2 * hash2(i, 8)], .8 + .5 * hash2(i, 1));
  createFarPalace(THREE, view, kit, { x: 11, z: -60, yaw: -.15, lit: true });
}
