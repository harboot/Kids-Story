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
    fit: (name, mesh, color, { grow, low, high, shape = rows => rows, ...options } = {}) => on(joint(name), shape(bodyRows(part(name, mesh), { grow, from: low, to: high })), color, options),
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
  fit('chest', 'top', teal, { grow: .009, high: .17, ...open });
  // The vest's short skirt flares over the belt, with a darker hem.
  on(hips, [[.02, .158, .112], [.08, .146, .103], [.15, .137, .095]], teal, { ...open, folds: 9, amp: .035 });
  on(hips, [[.016, .161, .115], [.036, .158, .112]], deep, { ...open, folds: 9, amp: .035, taper: false });
  on(hips, [[.052, .139, .095], [.088, .137, .094]], leather);
  mesh(box, matte(0xe0b04c), 0, .07, .098, .05, .044, .014, hips);
  mesh(box, matte(0x6b4429), 0, .07, .105, .027, .023, .01, hips);
  for (const [name, y, z] of [['spine', .04, .094], ['spine', .13, .099], ['chest', .02, .109]]) for (const side of [-1, 1]) mesh(round, matte(0xe9c068), side * .052, y, z - .004, .0095, .0095, .006, joint(name));
  // A neckerchief with a knot and two ends; the shirt's collar shows above it.
  on(chest, [[.118, .18, .12, .004], [.16, .122, .096], [.196, .072, .066]], 0xc9523f, { folds: 7, amp: .05, taper: false });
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

/** The trader: a long patched coat of bottle green over a mustard waistcoat, a striped scarf, a sash with pouches, and a tall crooked hat with a feather. */
export function dressTrader(THREE, kit, rig) {
  const { on, fit, joint } = tailor(THREE, kit, rig), { mesh, matte, box, round } = kit;
  const green = 0x3f6b52, dark = 0x2f5240, gold = 0xe2b348, open = { from: .34, to: TAU - .34 }, chest = joint('chest'), hips = joint('hips'), head = joint('head');
  fit('spine', 'waist', green, { grow: .018, ...open });
  fit('chest', 'top', green, { grow: .018, ...open });
  for (const side of [-1, 1]) {
    // Broad lapels, and a row of brass buttons down the waistcoat.
    const lapel = mesh(box, matte(dark), side * .068, .09, .132, .05, .2, .012, chest);
    lapel.rotation.set(-.06, side * .35, side * .24);
    fit(`${side > 0 ? 'left' : 'right'}Elbow`, 'cuff', dark, { grow: .016 });
    mesh(round, matte(gold), side * .052, 0, .012, .01, .01, .008, joint(`${side > 0 ? 'left' : 'right'}Wrist`));
  }
  for (const [name, y, z] of [['chest', .04, .124], ['chest', -.04, .119], ['spine', .14, .115], ['spine', .06, .108]]) mesh(round, matte(gold), 0, y, z, .013, .013, .008, joint(name));
  // The coat's long skirt swings from the hips; patches on it tell of many roads.
  const coat = addGroup(THREE, hips, 'Trader’s coat'), tail = [[-.66, .285, .235], [-.45, .245, .2], [-.2, .208, .165], [.03, .187, .134], [.13, .172, .124]];
  on(coat, tail, green, { ...open, segments: 34, folds: 8, amp: .05 });
  on(coat, tail.slice(0, 2).map(([y, rx, rz], i) => [i ? -.61 : y, rx, rz]), dark, { ...open, segments: 34, folds: 8, amp: .05, off: .006, taper: false });
  for (const [a, y, r, color, roll] of [[1.1, -.38, .232, 0xb9683f, .15], [-1.25, -.24, .214, 0x6d7fa0, -.2], [2.6, -.5, .24, 0xc89a4a, .1]]) {
    const patch = addGroup(THREE, coat, 'Coat patch', Math.sin(a) * r * 1.04, y, Math.cos(a) * r * .83, a);
    mesh(box, matte(color), 0, 0, 0, .1, .11, .014, patch).rotation.z = roll;
  }
  // A red sash, knotted at the side, with a purse and a little bottle.
  on(hips, [[.05, .176, .115], [.09, .17, .112], [.135, .164, .112]], 0xa8433a, { folds: 9, amp: .02, taper: false });
  mesh(round, matte(0xa8433a), .15, .09, .075, .035, .035, .03, hips);
  for (const turn of [.1, -.22]) mesh(box, matte(0xbb5347), .155 + turn * .1, -.04, .085, .04, .22, .012, hips).rotation.z = turn;
  mesh(round, matte(0x8b5a33), -.13, .0, .11, .05, .06, .035, hips);
  mesh(round, matte(0xc88b42), -.13, .055, .112, .028, .018, .024, hips);
  // A long scarf in stripes round his neck, one end over his shoulder.
  on(chest, [[.19, .112, .1, .004], [.225, .104, .094], [.262, .082, .076]], 0xd98a3a, { folds: 6, amp: .05, taper: false });
  for (let k = 0; k < 5; k++) mesh(box, matte(k % 2 ? 0xf3e2bd : 0xd98a3a), -.07 - k * .006, .16 - k * .062, .137 + .006 * Math.min(k, 2), .07, .064, .018, chest).rotation.z = .08;
  // The hat: a wide brim that dips, a tall crown that leans, a band with a feather. A goatee under his moustache.
  const felt = 0x5a4a66, hat = addGroup(THREE, head, 'Trader’s hat', 0, .232, -.01);
  hat.rotation.set(-.08, 0, .07);
  on(hat, [[-.022, .262, .25, .01], [.004, .2, .19], [.018, .13, .128]], felt, { folds: 2, amp: .09 });
  on(hat, [[.008, .13, .128], [.1, .118, .114, -.008], [.19, .094, .09, -.022], [.25, .06, .058, -.04], [.262, .002, .002, -.046]], felt);
  on(hat, [[.016, .134, .132], [.055, .129, .126, -.003]], 0xd5a555);
  const plume = addGroup(THREE, hat, 'Hat feather', .125, .04, 0);
  plume.rotation.set(-.5, 0, -.35);
  for (let k = 0; k < 6; k++) mesh(round, matte(k > 3 ? 0xf7e8c8 : 0xd8584a), 0, .04 + k * .036, -.004 * k * k, .012 + .004 * (k % 2), .03, .026 - .003 * k, plume);
  mesh(round, matte(0x573d37), 0, -.032, .1, .026, .042, .024, head);
  return { coat };
}

/** How loose things follow a walk: `phase` is the step's, `time` the figure's own clock. */
export function swingClothes({ skirt, satchel, coat, keys }, { walk, phase, time, seat = 0 }) {
  const w = Math.min(1.2, walk), step = Math.sin(phase);
  if (skirt) skirt.rotation.set(.045 * w + .008 * Math.sin(time * 1.1), .07 * w * step, .03 * w * step);
  if (coat) coat.rotation.set(.05 * w + .008 * Math.sin(time * 1.2), .05 * w * step, .02 * w * step - 0 * seat);
  if (keys) keys.rotation.set(.16 * w * Math.cos(phase * 2), .8, .22 * w * step + .05 * Math.sin(time * 1.3));
  if (satchel) satchel.rotation.set(.1 * w * Math.cos(phase * 2) + .012 * Math.sin(time * 1.4), -1.25, .09 * w * step);
}

/**
 * The giant: what he wears over the shirt and vest of characters.js. Every piece carries a
 * name that the coloring page knows (coloring.js `NAMED`).
 */
export function dressGiantExtras(THREE, kit, rig) {
  const { on, fit, joint } = tailor(THREE, kit, rig), { mesh, matte, box, round, facet } = kit, hips = joint('hips'), chest = joint('chest'), spine = joint('spine');
  const named = (piece, name) => { piece.name = name; return piece; };
  const rust = 0xc9863f, deep = 0xa96a2f, hide = 0x7a4a30, fur = [0xd9c19a, 0xc7ab80], boot = 0x4a3227;
  const rowsOf = (parent, name, options) => bodyRows(parent.children.find(child => child.name === name), options), nearest = (rows, y) => rows.reduce((best, row) => (Math.abs(row[0] - y) < Math.abs(best[0] - y) ? row : best));
  const onBody = (rows, y, angle, out = 1) => { const [, wide, deepness, shift] = nearest(rows, y); return [Math.sin(angle) * wide * out, y, Math.cos(angle) * deepness * out + shift]; };
  // The shirt's tail hangs over his trousers in folds, with a darker hem.
  const hem = rowsOf(hips, 'giant seat hem', { grow: .004 }), [, wide, deepness, shift] = nearest(hem, .02), tail = (y, k) => [y, wide * k, deepness * k, shift];
  named(on(hips, [tail(-.1, 1.13), tail(-.02, 1.07), tail(.07, 1.015)], rust, { folds: 11, amp: .05, segments: 36 }), 'giant seat hem');
  named(on(hips, [tail(-.108, 1.145), tail(-.075, 1.125)], deep, { folds: 11, amp: .05, segments: 36, taper: false }), 'giant seat hem');
  // A soft collar, open over laces.
  const shirt = rowsOf(chest, 'giant shirt', { grow: .006 }), neck = (y, from, grow) => { const [, w, d, z] = nearest(shirt, from); return [y, w + grow, d + grow, z]; };
  named(on(chest, [neck(.2, .2, .02), neck(.235, .22, .02), neck(.262, .24, .03)], 0xe2a55c, { from: .3, to: TAU - .3, folds: 7, amp: .05, taper: false }), 'giant shirt');
  for (const y of [.06, .11]) for (const side of [-1, 1]) named(mesh(box, matte(0xf3e2bd), ...onBody(shirt, y, 0, 1.02), .09, .01, .008, chest), 'giant shirt').rotation.z = side * .5;
  // Fur along the open edges of the vest, two pockets and a wooden toggle.
  for (const [parent, source, low, high] of [[chest, 'giant shirt', -.06, .17], [spine, 'giant belly', -.03, .19]]) {
    const rows = bodyRows(parent.children.find(child => child.name === source), { grow: .012, from: low, to: high });
    for (let k = 0; k < 6; k++) for (const side of [-1, 1]) {
      const y = low + (high - low) * (k + .5) / 6, row = rows.reduce((best, r) => (Math.abs(r[0] - y) < Math.abs(best[0] - y) ? r : best)), a = side * .46;
      named(mesh(facet, matte(fur[k % 2]), Math.sin(a) * row[1] * 1.05, y, Math.cos(a) * row[2] * 1.05 + row[3], .028, .03, .024, parent), 'Giant vest').rotation.set(k, k * 2, 0);
    }
  }
  for (const side of [-1, 1]) {
    const pocket = addGroup(THREE, spine, 'Vest pocket', ...onBody(rowsOf(spine, 'giant belly', {}), .06, side * .75, 1.07), side * .75);
    named(mesh(box, matte(0x8d5a3b), 0, 0, 0, .085, .075, .016, pocket), 'Giant vest');
    named(mesh(box, matte(hide), 0, .036, .005, .095, .024, .018, pocket), 'Giant vest');
  }
  // A ring of keys and a wooden spoon at his belt.
  const keys = addGroup(THREE, hips, 'Giant’s keys', ...onBody(hem, .05, .8, 1.16), .8);
  named(mesh(new THREE.TorusGeometry(.035, .006, 5, 14), matte(0xe9c068), 0, -.03, 0, 1, 1, 1, keys), 'gold');
  for (const k of [-1, 0, 1]) { named(mesh(box, matte(0xe9c068), k * .02, -.095, .006 * k, .01, .07, .008, keys), 'gold').rotation.z = k * .3; named(mesh(box, matte(0xe9c068), k * .035 + .01, -.122, .006 * k, .022, .01, .008, keys), 'gold'); }
  // Rolled sleeves, a patch on one knee, and fur round his boots.
  for (const side of ['left', 'right']) {
    const thigh = joint(`${side}Hip`).children.find(child => child.name === 'thigh'), shin = joint(`${side}Knee`).children.find(child => child.name === 'shin');
    const sleeve = joint(`${side}Elbow`).children.find(child => child.name === 'cuff');
    if (sleeve) named(fit(`${side}Elbow`, sleeve.name, 0xe2a55c, { grow: .012 }), 'cuff');
    if (shin) {
      const rows = bodyRows(shin, { grow: .014 }), low = rows.slice(0, Math.max(2, Math.ceil(rows.length / 3)));
      for (let k = 0; k < 9; k++) { const a = k * .698; named(mesh(facet, matte(fur[k % 2]), Math.sin(a) * low.at(-1)[1], low.at(-1)[0], Math.cos(a) * low.at(-1)[2] + low.at(-1)[3], .038, .034, .034, joint(`${side}Knee`)), 'boot upper').rotation.set(k, a, 0); }
    }
    if (thigh && side === 'left') { const row = bodyRows(thigh, { grow: .004 })[1]; named(mesh(box, matte(0x8a6a4a), .01, row[0] + .05, row[2] + row[3], .075, .075, .012, joint('leftHip')), 'pants').rotation.z = .15; }
  }
  return { keys };
}

// The face's moving parts, which keep their names.
const FACE = new Set(['cream', 'mouth', 'mouth corner', 'eye', 'iris', 'eyebrow']);
/** Names are only for the coloring page: without them a scene can merge the giant's clothes. */
export function unnameClothes(person) {
  for (const joint of person.rig.joints.values()) for (const child of joint.children) if (child.isMesh && !child.userData.humanoidPart && !FACE.has(child.name)) child.name = '';
  return person;
}
