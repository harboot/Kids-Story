import { bodyRows, cloth, drape } from '../../core/cloth.js';
import { addGroup } from '../../core/geometry.js';

// The clothes of the cast (characters.js) as real cloth over the Universal Humanoid. Every
// piece sits on a joint; what swings while its wearer walks is a named group of its own.
const TAU = Math.PI * 2;

/** Puts cloth round a joint's own part: `put(joint, part, color, options)`; rows may be changed by `shape`. */
function tailor(THREE, kit, rig) {
  const joint = name => rig.joints.get(name);
  const on = (parent, rings, color, options = {}) => kit.mesh(drape(THREE, rings, { segments: 24, ...options }), cloth(THREE, kit, color), 0, 0, 0, 1, 1, 1, parent);
  const part = (name, mesh) => joint(name).children.find(child => child.name === mesh);
  return {
    joint, on,
    fit: (name, mesh, color, { grow, from, to, shape = rows => rows, ...options } = {}) => on(joint(name), shape(bodyRows(part(name, mesh), { grow, from, to })), color, options),
  };
}

const strap = (THREE, kit, parent, points, radius, color) => kit.mesh(new THREE.TubeGeometry(
  new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)), true), 30, radius, 5, true), cloth(THREE, kit, color), 0, 0, 0, 1, 1, 1, parent);

/** Jack: a cream shirt, a teal vest that is open in front, a red neckerchief, patched breeches, socks and a leather satchel. */
export function dressJack(THREE, kit, rig) {
  const { on, fit, joint } = tailor(THREE, kit, rig), { mesh, matte, box, round } = kit;
  const teal = 0x248c89, deep = 0x1b6d70, leather = 0x8b5a33, open = { from: .36, to: TAU - .36 };
  const chest = joint('chest'), hips = joint('hips');
  fit('spine', 'waist', teal, { grow: .008, ...open });
  fit('chest', 'top', teal, { grow: .009, to: .17, ...open });
  // The vest's short skirt flares over the belt, with a darker hem.
  on(hips, [[.02, .158, .112], [.08, .146, .103], [.15, .137, .095]], teal, { ...open, folds: 9, amp: .035 });
  on(hips, [[.016, .161, .115], [.036, .158, .112]], deep, { ...open, folds: 9, amp: .035, taper: false });
  on(hips, [[.052, .139, .095], [.088, .137, .094]], leather);
  mesh(box, matte(0xe0b04c), 0, .07, .098, .05, .044, .014, hips);
  mesh(box, matte(0x6b4429), 0, .07, .105, .027, .023, .01, hips);
  for (const [name, y, z] of [['spine', .04, .094], ['spine', .13, .099], ['chest', .02, .109]]) for (const side of [-1, 1]) mesh(round, matte(0xe9c068), side * .052, y, z - .004, .0095, .0095, .006, joint(name));
  // A neckerchief with a knot and two ends; the shirt's collar shows above it.
  on(chest, [[.128, .15, .108, .004], [.166, .112, .09], [.196, .072, .066]], 0xc9523f, { folds: 7, amp: .05, taper: false });
  on(chest, [[.188, .07, .064], [.214, .06, .056]], 0xf7ecd6, { folds: 5, amp: .04, taper: false });
  mesh(round, matte(0xc9523f), 0, .136, .117, .024, .021, .018, chest);
  for (const side of [-1, 1]) mesh(round, matte(0xd9654f), side * .024, .094, .122, .017, .045, .01, chest).rotation.z = side * .32;
  // Rolled shirt cuffs, a patch with stitches on his breeches, and socks that slipped down a little.
  for (const side of ['left', 'right']) {
    fit(`${side}Elbow`, 'cuff', 0xfff6e4, { grow: .009 });
    on(joint(`${side}Hip`), [[-.186, .078, .079], [-.15, .077, .078]], 0x53403c);
    on(joint(`${side}Knee`), [[-.258, .045, .047, -.004], [-.2, .051, .053, -.006], [-.135, .056, .06, -.008]], 0xf0dfc0);
    on(joint(`${side}Knee`), [[-.15, .062, .066, -.008], [-.124, .063, .067, -.008]], 0xc9523f);
  }
  const patch = addGroup(THREE, joint('leftHip'), 'Patch', .012, -.08, .072);
  mesh(box, matte(0x9c7a5a), 0, 0, 0, .06, .062, .008, patch).rotation.z = .12;
  for (const [x, y, turn] of [[-.032, 0, 0], [.032, .004, 0], [0, .034, 1.57], [0, -.033, 1.57]]) mesh(box, matte(0xf0dfc0), x, y, .005, .006, .02, .005, patch).rotation.z = turn + .9;
  // The satchel on his right hip hangs from a strap over the other shoulder.
  strap(THREE, kit, chest, [[.118, .176, .0], [.06, .1, .121], [-.04, -.03, .116], [-.16, -.16, .03], [-.16, -.16, -.06], [-.03, -.02, -.116], [.07, .11, -.109]], .0125, 0xc88b42);
  const satchel = addGroup(THREE, chest, 'Jack’s satchel', -.18, -.16, -.03);
  satchel.rotation.y = -1.25;
  mesh(box, matte(0xa9703a), 0, -.11, 0, .22, .2, .085, satchel);
  mesh(new THREE.CylinderGeometry(.0425, .0425, .22, 10).rotateZ(Math.PI / 2), matte(0xa9703a), 0, -.21, 0, 1, 1, 1, satchel);
  mesh(box, matte(0xc58a4a), 0, -.075, .046, .228, .13, .018, satchel);
  mesh(box, matte(0xc58a4a), 0, -.008, 0, .228, .02, .104, satchel);
  mesh(box, matte(0x6b4429), 0, -.11, .057, .028, .1, .012, satchel);
  mesh(round, matte(0xe9c068), 0, -.15, .063, .014, .014, .008, satchel);
  return { satchel };
}

//   y, half width, half depth: from the hem to the waist, for a grown-up 1.82 tall
const SKIRT = [[-.78, .36, .31], [-.66, .332, .285], [-.48, .287, .24], [-.28, .243, .188], [-.1, .222, .15], [.04, .2, .13], [.12, .178, .116]];
const part = (rings, low, high) => { // the rings of a skirt between two heights
  const at = y => {
    let i = 1;
    while (i < rings.length - 1 && rings[i][0] < y) i++;
    const a = rings[i - 1], b = rings[i], k = (y - a[0]) / (b[0] - a[0]);
    return a.map((value, n) => value + (b[n] - value) * k);
  };
  return [at(low), ...rings.filter(([y]) => y > low && y < high), at(high)];
};

/** Mother: a long plum skirt in folds, a cream apron, a mustard shawl knotted in front, and white cuffs. */
export function dressMother(THREE, kit, rig) {
  const { on, fit, joint } = tailor(THREE, kit, rig), { mesh, matte, round, box } = kit;
  const chest = joint('chest'), folds = { folds: 11, amp: .05 }, cream = 0xf7ecd6, edge = 0xd99f6c;
  const skirt = addGroup(THREE, joint('hips'), 'Mother’s skirt');
  on(skirt, SKIRT, 0x7c5675, { segments: 40, ...folds });
  on(skirt, part(SKIRT, -.776, -.715), 0xe2b98a, { segments: 40, ...folds, off: .007, taper: false });
  const apron = (low, high, half, off, color) => on(skirt, part(SKIRT, low, high), color, { from: -half, to: half, segments: 14, folds: 11, amp: .025, off });
  apron(-.6, .06, .8, .016, cream);
  apron(-.6, -.565, .81, .02, edge);
  apron(-.3, -.15, .28, .024, edge);
  apron(-.285, -.163, .24, .028, cream);
  on(skirt, part(SKIRT, .035, .1), edge, { off: .013 });
  for (const side of [-1, 1]) {
    mesh(round, matte(edge), side * .05, .07, -.147, .052, .032, .022, skirt).rotation.z = side * .35;
    mesh(box, matte(edge), side * .03, -.06, -.16, .035, .2, .012, skirt).rotation.set(.16, 0, side * .12);
  }
  // A shawl over her shoulders, longer behind, its two ends knotted on her chest.
  on(chest, [[.02, .232, .168, -.012], [.09, .238, .158, -.006], [.15, .212, .134], [.2, .126, .096], [.232, .083, .078]], 0xd8a544, { from: .3, to: TAU - .3, folds: 13, amp: .03, taper: false });
  on(chest, [[.01, .236, .172, -.012], [.034, .236, .17, -.011]], 0xb9803a, { from: .34, to: TAU - .34, folds: 13, amp: .03, taper: false });
  mesh(round, matte(0xd8a544), 0, .085, .142, .034, .03, .024, chest);
  for (const side of [-1, 1]) {
    mesh(round, matte(0xd8a544), side * .045, .14, .118, .05, .07, .022, chest).rotation.z = side * .5;
    mesh(round, matte(0xc08c38), side * .03, .02, .141, .022, .07, .012, chest).rotation.z = side * .22;
    fit(`${side > 0 ? 'left' : 'right'}Elbow`, 'cuff', cream, { grow: .01, folds: 8, amp: .04, taper: false });
  }
  // A ribbon round her bun and small earrings.
  const head = joint('head');
  mesh(new THREE.TorusGeometry(.062, .012, 6, 16).rotateX(Math.PI / 2 - .7), matte(0xd99f6c), 0, .232, -.078, 1, 1, 1, head);
  for (const side of [-1, 1]) mesh(round, matte(0xf0c35a), side * .152, .046, .006, .012, .014, .012, head);
  return { skirt };
}

/** How loose things follow a walk: `phase` is the step's, `time` the figure's own clock. */
export function swingClothes({ skirt, satchel, coat }, { walk, phase, time, seat = 0 }) {
  const w = Math.min(1.2, walk), step = Math.sin(phase);
  if (skirt) skirt.rotation.set(.045 * w + .008 * Math.sin(time * 1.1), .07 * w * step, .03 * w * step);
  if (coat) coat.rotation.set(.05 * w + .008 * Math.sin(time * 1.2), .05 * w * step, .02 * w * step - 0 * seat);
  if (satchel) satchel.rotation.set(.1 * w * Math.cos(phase * 2) + .012 * Math.sin(time * 1.4), -1.25, .09 * w * step);
}
