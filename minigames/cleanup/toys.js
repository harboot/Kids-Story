// The 32 toys: eight cars, eight blocks, eight cuddly toys and eight balls. Each stands with its
// foot at 0, its face to the front, inside SIZES of its kind (game.js).
import { EACH, kindOf } from './game.js';

const TAU = Math.PI * 2, INK = 0x3b3140, WHITE = 0xfffaf0;

/** A rounded slab: a closed outline pulled along z, centred. */
function slab(THREE, outline, depth, bevel, segments = 2) {
  const shape = new THREE.Shape(); outline.forEach(([x, y], i) => i ? shape.lineTo(x, y) : shape.moveTo(x, y)); shape.closePath();
  return new THREE.ExtrudeGeometry(shape, { depth: depth - 2 * bevel, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: segments, curveSegments: 8 }).translate(0, 0, bevel - depth / 2);
}
const star = (r, inner, points = 5) => Array.from({ length: points * 2 }, (_, i) => { const a = i / points * Math.PI + Math.PI / 2, k = i % 2 ? inner : r; return [k * Math.cos(a), k * Math.sin(a)]; });
const circle = (r, n = 20) => Array.from({ length: n }, (_, i) => [r * Math.cos(i / n * TAU), r * Math.sin(i / n * TAU)]);
const heart = r => Array.from({ length: 24 }, (_, i) => { const a = -i / 24 * TAU; return [r * Math.sin(a) ** 3, r * (.81 * Math.cos(a) - .31 * Math.cos(2 * a) - .12 * Math.cos(3 * a) - .06 * Math.cos(4 * a) + .1)]; });

const BODIES = {
  sedan: { outline: [[-.7, .16], [.7, .16], [.72, .4], [.42, .46], [.24, .74], [-.34, .74], [-.52, .46], [-.72, .42]], glass: [[-.05, .58, .5, .17]] },
  bus: { outline: [[-.72, .16], [.72, .16], [.72, .46], [.66, .76], [-.7, .76], [-.72, .7]], glass: [[-.46, .57, .24, .2], [-.13, .57, .24, .2], [.2, .57, .24, .2], [.52, .57, .22, .2]] },
  truck: { outline: [[-.72, .16], [.72, .16], [.72, .44], [.6, .76], [.14, .76], [.1, .34], [-.72, .34]], glass: [[.4, .59, .28, .2]] },
  racer: { outline: [[-.72, .16], [.72, .16], [.72, .26], [.1, .46], [-.3, .5], [-.72, .44]], glass: [] },
};
const CARS = [['sedan', 0xef4b45], ['bus', 0xffc42e], ['truck', 0x3fb56b], ['racer', 0x2f7fe0], ['sedan', 0x3cc0d6], ['bus', 0xff7f3a], ['truck', 0x8f63d8], ['racer', 0xf0568f]];
export function buildCar(THREE, make, parent, model) {
  const { add, box, ball } = make, [form, color] = CARS[model], { outline, glass } = BODIES[form], wide = .7;
  add(slab(THREE, outline, wide, .07), color, 0, 0, 0, parent);
  for (const [x, y, w, h] of glass) box(w, h, wide + .02, x, y, 0, 0xc9eefb, parent);
  if (form === 'sedan') box(.07, .18, wide + .03, -.05, .58, 0, color, parent);
  if (form === 'truck') { for (const s of [-1, 1]) box(.76, .24, .07, -.32, .46, s * .3, 0xffe08a, parent); for (const x of [-.68, .04]) box(.07, .24, .62, x, .46, 0, 0xffe08a, parent); ball(.24, .2, .22, -.32, .46, 0, 0xc98d55, parent); }
  if (form === 'racer') { ball(.16, .17, .16, -.12, .53, 0, WHITE, parent); box(.14, .08, .7, -.62, .7, 0, WHITE, parent); for (const s of [-1, 1]) box(.06, .26, .05, -.62, .55, s * .26, WHITE, parent); const mark = box(.55, .02, .14, .36, .37, 0, WHITE, parent); mark.rotation.z = -.29; }
  for (const x of [-.42, .42]) for (const s of [-1, 1]) {
    const tyre = add(make.cylinder, 0x3c4250, x, .2, s * .33, parent); tyre.scale.set(.2, .16, .2); tyre.rotation.x = Math.PI / 2;
    const hub = add(make.cylinder, WHITE, x, .2, s * .34, parent); hub.scale.set(.1, .17, .1); hub.rotation.x = Math.PI / 2;
  }
  for (const s of [-1, 1]) { ball(.04, .06, .07, .7, .3, s * .2, 0xfff3b0, parent); ball(.03, .05, .06, -.7, .32, s * .22, 0xd9363a, parent); }
}

const BLOCKS = [['star', 0xef4b45], ['heart', 0xffc42e], ['circle', 0x3a8fe8], ['triangle', 0x45b86a], ['arch', 0x8f63d8], ['roof', 0xff7f3a], ['brick', 0x2fb3b8], ['drum', 0xf0568f]];
const MARKS = { star: star(.3, .14), heart: heart(.3), circle: circle(.26), triangle: [[-.29, -.22], [.29, -.22], [0, .3]] };
export function buildBlock(THREE, make, parent, model) {
  const { add, tube } = make, [form, color] = BLOCKS[model];
  const square = (w, h) => [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]];
  if (MARKS[form]) {
    const s = .88; add(slab(THREE, square(s, s), s, .07), color, 0, 0, 0, parent);
    // A light panel with a picture on five sides.
    const panel = slab(THREE, square(.64, .64).map(([x, y]) => [x, y - .32]), .04, .01, 1), mark = slab(THREE, MARKS[form], .05, .01, 1);
    for (const [x, y, z, rx, ry] of [[0, .44, .44, 0, 0], [0, .44, -.44, 0, Math.PI], [.44, .44, 0, 0, Math.PI / 2], [-.44, .44, 0, 0, -Math.PI / 2], [0, .88, 0, -Math.PI / 2, 0]])
      for (const [geometry, tint, out] of [[panel, WHITE, 1], [mark, color, 1.05]]) { const m = add(geometry, tint, x * out, rx ? y + (out - 1) * .44 : y, z * out, parent); m.rotation.set(rx, ry, 0); }
  } else if (form === 'arch') {
    const arc = Array.from({ length: 13 }, (_, i) => { const a = Math.PI * i / 12; return [.27 * Math.cos(a), .27 * Math.sin(a) + .12]; });
    add(slab(THREE, [[-.58, 0], [-.27, 0], ...arc.reverse(), [.27, 0], [.58, 0], [.58, .8], [-.58, .8]], .6, .05), color, 0, 0, 0, parent);
  } else if (form === 'roof') add(slab(THREE, [[-.6, 0], [.6, 0], [0, .86]], .7, .05), color, 0, 0, 0, parent);
  else if (form === 'brick') { add(slab(THREE, square(1.12, .56), .68, .04), color, 0, 0, 0, parent); for (const x of [-.4, -.13, .13, .4]) for (const z of [-.16, .16]) tube(.095, .14, x, .6, z, color, parent); }
  else { tube(.5, .8, 0, .4, 0, color, parent); for (const y of [.1, .7]) tube(.52, .08, 0, y, 0, WHITE, parent); const mark = add(slab(THREE, star(.34, .16), .05, .01, 1), WHITE, 0, .82, 0, parent); mark.rotation.x = -Math.PI / 2; }
}

// name of the ears, fur, belly and accent
const DOLLS = [['bear', 0xc98a52, 0xf3d3a4, 0xef4b45], ['bunny', 0xfff1ee, 0xffc9d6, 0xf0568f], ['cat', 0x9aa7bd, 0xf4f1ea, 0x3a8fe8], ['panda', 0xfffaf0, 0xfffaf0, 0x45b86a],
  ['girl', 0xffd2b0, 0xf0568f, 0xffc42e], ['frog', 0x6cc665, 0xe6f5b4, 0xffc42e], ['elephant', 0x8fb7e0, 0xd8e8f7, 0xff7f3a], ['robot', 0xffc42e, 0xfff1c4, 0x3cc0d6]];
export function buildDoll(THREE, make, parent, model) {
  const { add, ball, tube, box, ring } = make, [form, fur, belly, accent] = DOLLS[model], limb = form === 'panda' ? 0x40404e : form === 'robot' ? accent : fur;
  if (form === 'girl') { const skirt = add(new THREE.ConeGeometry(.48, .66, 18), belly, 0, .37, 0, parent); skirt.scale.z = .9; } else { ball(.33, .36, .28, 0, .36, 0, fur, parent); ball(.23, .26, .1, 0, .35, .21, belly, parent); }
  for (const s of [-1, 1]) { ball(.15, .13, .25, s * .25, .13, .24, limb, parent); ball(.11, .11, .04, s * .25, .15, .46, form === 'panda' ? WHITE : belly, parent); const arm = ball(.11, .24, .12, s * .37, .47, .07, limb, parent); arm.rotation.z = s * .55; }
  const y = .88; ball(.36, .33, .32, 0, y, .02, fur, parent);
  for (const s of [-1, 1]) {
    if (form === 'bear' || form === 'panda') { ball(.13, .13, .09, s * .27, 1.14, 0, limb, parent); ball(.08, .08, .06, s * .27, 1.14, .06, form === 'bear' ? belly : 0x6a6a7a, parent); }
    if (form === 'bunny') { const ear = ball(.09, .24, .07, s * .16, 1.07, -.02, fur, parent); ear.rotation.z = -s * .55; ball(.05, .15, .04, s * .17, 1.08, .045, belly, parent).rotation.z = -s * .55; }
    if (form === 'cat') { const ear = add(new THREE.ConeGeometry(.13, .24, 4), fur, s * .22, 1.17, 0, parent); ear.rotation.z = -s * .25; for (const k of [-1, 1]) box(.2, .015, .015, s * .3, y - .07 + k * .03, .28, INK, parent).rotation.z = s * k * .15; }
    if (form === 'frog') { ball(.13, .13, .13, s * .19, 1.14, .08, fur, parent); ball(.085, .085, .05, s * .19, 1.16, .18, WHITE, parent); }
    if (form === 'elephant') { const ear = ball(.2, .25, .06, s * .4, .92, -.04, fur, parent); ear.rotation.y = -s * .35; ball(.13, .17, .04, s * .41, .92, .015, 0xffc9d6, parent).rotation.y = -s * .35; }
    if (form === 'girl') { ball(.16, .2, .16, s * .4, .86, -.06, 0x7a4a2e, parent); ball(.07, .07, .07, s * .33, .98, 0, accent, parent); }
    if (form === 'panda') ball(.1, .12, .05, s * .14, y + .02, .29, limb, parent).rotation.z = -s * .4;
    const eye = form === 'frog' ? [s * .19, 1.16, .225] : [s * .14, y + .03, form === 'panda' ? .335 : .315];
    ball(.043, .052, .03, ...eye, form === 'panda' ? WHITE : INK, parent);
    if (form === 'panda') ball(.024, .03, .02, eye[0], eye[1], .36, INK, parent);
    ball(.06, .04, .03, s * .23, y - .09, .27, 0xff9aa8, parent);
  }
  if (form === 'girl') { ball(.37, .28, .33, 0, .99, -.05, 0x7a4a2e, parent); ball(.1, .06, .05, 0, 1.22, .1, accent, parent); }
  if (form === 'elephant') for (let k = 0; k < 4; k++) ball(.085 - k * .008, .08, .08, 0, y - .08 - k * .075, .34 + k * .035, fur, parent);
  else if (form === 'robot') { tube(.03, .16, 0, 1.2, 0, INK, parent); ball(.06, .06, .06, 0, 1.24, 0, 0xef4b45, parent); box(.26, .05, .04, 0, y - .12, .31, INK, parent); }
  else if (form === 'frog' || form === 'girl') ring(.11, .018, 0, y - .06, .31, INK, parent, Math.PI).rotation.z = Math.PI;
  else { ball(.13, .1, .08, 0, y - .07, .29, form === 'bear' ? belly : WHITE, parent); ball(.05, .035, .03, 0, y - .03, .37, form === 'bunny' ? 0xf0568f : INK, parent); ring(.045, .012, 0, y - .1, .365, INK, parent, Math.PI).rotation.z = Math.PI; }
  // A bow at the neck.
  if (form !== 'girl' && form !== 'elephant') { for (const s of [-1, 1]) ball(.1, .07, .05, s * .1, .6, .27, accent, parent).rotation.z = s * .3; ball(.045, .045, .04, 0, .6, .31, accent, parent); }
}

const BALLS = [['beach', [0xef4b45, WHITE, 0xffc42e, WHITE, 0x3a8fe8, WHITE]], ['soccer', [WHITE, 0x3c4250]], ['basket', [0xf5893a, 0x6b3d24]], ['dots', [0x3a8fe8, 0xffe08a]],
  ['beach', [0x45b86a, 0xffe08a, 0x8f63d8, 0xffe08a]], ['band', [0xf0568f, WHITE]], ['dots', [0xffc42e, 0xef4b45]], ['band', [0x2fb3b8, 0xffe08a]]];
export function buildBall(THREE, make, parent, model) {
  const { add } = make, [form, tints] = BALLS[model], R = .58, whole = new THREE.Group(); whole.position.y = R; whole.rotation.set(.5, .3, .35); parent.add(whole);
  const cap = (x, y, z, size, tint) => { const m = add(new THREE.SphereGeometry(R + .008, 12, 3, 0, TAU, 0, size), tint, 0, 0, 0, whole); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x, y, z).normalize()); return m; };
  const line = (x, y, z, r = R) => { const m = add(new THREE.TorusGeometry(r, .016, 6, 36), tints[1], 0, 0, 0, whole); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(x, y, z).normalize()); return m; };
  if (form === 'beach') { tints.forEach((tint, i) => add(new THREE.SphereGeometry(R, 6, 16, i / tints.length * TAU, TAU / tints.length), tint, 0, 0, 0, whole)); for (const s of [-1, 1]) cap(0, s, 0, .24, WHITE); return; }
  add(new THREE.SphereGeometry(R, 24, 16), tints[0], 0, 0, 0, whole);
  const g = (1 + Math.sqrt(5)) / 2, corners = [-1, 1].flatMap(a => [-g, g].flatMap(b => [[0, a, b], [a, b, 0], [b, 0, a]]));
  if (form === 'soccer') for (const c of corners) cap(...c, .32, tints[1]);
  if (form === 'dots') for (const c of corners) cap(...c, .27, tints[1]);
  if (form === 'basket') { line(1, 0, 0); line(0, 1, 0); for (const s of [-1, 1]) line(0, 0, 1, R * .86).position.z = s * R * .51; }
  if (form === 'band') { add(new THREE.SphereGeometry(R + .008, 24, 6, 0, TAU, 1.25, .65), tints[1], 0, 0, 0, whole); for (const s of [-1, 1]) cap(0, s, 0, .42, tints[1]); }
}

const BUILD = [buildCar, buildBlock, buildDoll, buildBall];
export function createToy(THREE, make, scene, toy) {
  const root = new THREE.Group(), kind = kindOf(toy); root.name = ['Car', 'Block', 'Doll', 'Ball'][kind] + ' ' + (toy % EACH + 1);
  scene.add(root); BUILD[kind](THREE, make, root, toy % EACH); return root;
}
/** The flat picture on a box's sign, about 1.3 wide around 0. */
export function buildSign(THREE, make, parent, kind) {
  const flat = new THREE.Group(); flat.scale.z = .22; parent.add(flat);
  const put = (x, y, scale, turn = 0) => { const g = new THREE.Group(); g.position.set(x, y, 0); g.scale.setScalar(scale); g.rotation.y = turn; flat.add(g); return g; };
  if (kind === 0) buildCar(THREE, make, put(0, -.4, .92), 0);
  if (kind === 1) for (const [x, y, model] of [[-.34, -.62, 0], [.34, -.62, 2], [0, .02, 1]]) buildBlock(THREE, make, put(x, y, .7), model);
  if (kind === 2) buildDoll(THREE, make, put(0, -.66, 1.06), 0);
  if (kind === 3) buildBall(THREE, make, put(0, -.62, 1.07), 0);
}
