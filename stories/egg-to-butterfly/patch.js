import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { createFar, groundAt } from './garden.js';
import { TAU, chance, createInstances, lambert, shapeOf } from './props.js';

// The vegetable patch in the evening, as an insect sees it: cabbages like houses, corn like
// a forest, a scarecrow like a giant. Mila rests on the bamboo cane of a tomato trellis.
export const CANE = Object.freeze({ y: 4.4, r: .16, half: 3.5 });
export const PATCH_CLEAR = 8.7; // everything higher than the cane stays outside this ring
/** x, z of what stands in the patch. */
export const SPOTS = Object.freeze({ pumpkin: [-11.6, -8.4], scarecrow: [6.4, -18.5], gnome: [11.4, 4.6], barrow: [-14.5, 8.4], sunflowers: [-2.5, 14.5], mole: [-3.4, -6.2], carrots: [2.6, -5.6], squash: [-1.7, -2.5] });
const CORN = Object.freeze([[-19, -17], [-15.5, -19], [-22, -13.5], [-12, -22], [14.6, -13], [18, -10.4], [16.6, -16.6], [21, -13.6], [17.6, 13], [14, 16.4], [20.6, 9.6], [9.6, 18.6], [-19, 17], [-14, 20.6], [-22.6, 12.4]]);
const CABBAGES = Object.freeze([[5.6, -3, 1.25], [-6.4, 2.6, 1.35], [6.3, 4.4, 1.2], [1.2, 6.8, 1.3], [-4.4, 6.6, 1.15], [9.8, -8.6, 1.9], [-10.6, 2.2, 1.9], [4.6, 11.8, 2], [-9.2, 12.6, 1.9], [0, -11.8, 2.1], [13, -4.2, 1.8], [-17, -4, 2.2]]);
export const patchGround = (x, z) => (Math.hypot(x, z) > PATCH_CLEAR ? Object.values(SPOTS).concat(CORN).some(([sx, sz]) => Math.hypot(x - sx, z - sz) < 4.4) ? 12 : 4.4 : 3.1);

export function createPatch(THREE, scene, kit) {
  const { mesh, round, matte } = kit, land = addGroup(THREE, scene, 'Vegetable garden'), color = new THREE.Color();
  // The ground: warm earth in rows, with straw and grass between them.
  const earth = [0x8a5c3c, 0x9c6c46, 0x7a5036].map(hex => new THREE.Color(hex)), straw = [0xd8b86a, 0xc8aa5c, 0xa8b456].map(hex => new THREE.Color(hex)), grass = [0x7ca84c, 0x94b856, 0x6a9a48].map(hex => new THREE.Color(hex)), corners = [], colors = [];
  const tile = (x, z, cell) => [[[x, z], [x, z + cell], [x + cell, z + cell]], [[x, z], [x + cell, z + cell], [x + cell, z]]].forEach((face, n) => {
    const seed = Math.abs(Math.round((x + 80) * 91 + (z + 80) * 7)) + n, row = Math.cos((x + z * .16) * TAU / 5.6) + .5 * (chance(seed) - .5), out = Math.max(0, Math.min(1, (Math.hypot(x, z) - 26) / 5));
    color.copy(row > -.2 ? earth[seed % 3] : straw[seed % 3]).lerp(grass[seed % 3], out);
    for (const [px, pz] of face) { corners.push([px, groundAt(px, pz), pz]); colors.push(color.r, color.g, color.b); }
  });
  for (let x = -14; x < 14; x += 1.4) for (let z = -14; z < 14; z += 1.4) tile(+x.toFixed(1), +z.toFixed(1), 1.4);
  for (let x = -70; x < 70; x += 3.5) for (let z = -70; z < 70; z += 3.5) if (Math.hypot(x + 2, z + 2) < 71 && !(x >= -14 && x < 14 && z >= -14 && z < 14)) tile(x, z, 3.5);
  const ground = shapeOf(THREE, corners); ground.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  mesh(ground, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 0, 0, 0, 1, 1, 1, land).name = 'Earth';
  createFar(THREE, land, kit);

  // Cabbages: a round heart in open leaves.
  const each = 11, hearts = createInstances(THREE, land, 'Cabbage hearts', new THREE.IcosahedronGeometry(1, 2), matte(0xb4dc84), CABBAGES.length), leaves = createInstances(THREE, land, 'Cabbage leaves', new THREE.SphereGeometry(1, 8, 5, 0, TAU, 0, 1.15).rotateX(.5), lambert(THREE, 0xffffff, { side: THREE.DoubleSide }), CABBAGES.length * each);
  CABBAGES.forEach(([x, z, s], i) => { const y = groundAt(x, z); hearts.put(i, [x, y + s * .72, z], [s * .8, s * .74, s * .8]); for (let n = 0; n < each; n++) { const a = n * 2.39996, low = n > 4, r = s * (low ? .62 : .3), k = i * each + n; leaves.put(k, [x + Math.sin(a) * r, y + s * (low ? .1 : .3), z + Math.cos(a) * r], [s * .85, s * .8, s * .6], [low ? 1.05 : .55, a, 0]); leaves.color(k, [0x6cb45c, 0x84c66c, 0x5aa45a][n % 3]); } });

  // Corn, swaying slowly.
  const blade = []; for (let i = 0; i < 5; i++) { const p = u => [.34 * Math.sin(Math.PI * Math.min(1, u * .85 + .15)), 1.1 * u - 1.5 * u * u, 2.7 * u], [w, y, z] = p(i / 5), [W, Y, Z] = p((i + 1) / 5); blade.push([-w, y, z], [w, y, z], [W, Y, Z], [-w, y, z], [W, Y, Z], [-W, Y, Z]); }
  const stems = createInstances(THREE, land, 'Corn stems', new THREE.CylinderGeometry(.16, .26, 1, 6).translate(0, .5, 0), matte(0x7cac4c), CORN.length), blades = createInstances(THREE, land, 'Corn leaves', shapeOf(THREE, blade), lambert(THREE, 0x6ca844, { side: THREE.DoubleSide, emissive: 0x142408 }), CORN.length * 8);
  const cobs = createInstances(THREE, land, 'Corn cobs', new THREE.IcosahedronGeometry(1, 1), matte(0xffd248), CORN.length * 2), husks = createInstances(THREE, land, 'Corn husks', new THREE.ConeGeometry(.46, 1.5, 7), matte(0xa4c866), CORN.length * 2), tufts = createInstances(THREE, land, 'Corn tufts', new THREE.ConeGeometry(.3, 1.7, 5), matte(0xe8c47c), CORN.length);
  const sway = time => CORN.forEach(([x, z], i) => {
    const h = 9.5 + 2.5 * chance(i + 3), y = groundAt(x, z), tilt = .03 * Math.sin(time * .7 + i * 1.3), at = u => [x - tilt * h * u, y + h * u, z];
    stems.put(i, [x, y, z], [1, h, 1], [0, 0, tilt]); tufts.put(i, [at(1)[0], y + h + .6, z], 1, [0, 0, tilt * 2]);
    for (let n = 0; n < 8; n++) blades.put(i * 8 + n, at(.18 + n * .1), 1 - n * .05, [0, n * 2.6 + i, 0]);
    for (let n = 0; n < 2; n++) { const [cx, cy] = at(.42 + n * .16), a = i + n * 2.8, dx = Math.sin(a) * .5, dz = Math.cos(a) * .5; cobs.put(i * 2 + n, [cx + dx, cy + .5, z + dz], [.34, .9, .34], [.3, a, 0]); husks.put(i * 2 + n, [cx + dx * .8, cy - .15, z + dz * .8], 1, [Math.PI + .3, a, 0]); }
  });

  // The trellis: two poles, the cane Mila rests on, a tomato plant climbing up each pole.
  const wood = matte(0xd8b464), knot = matte(0xb8924a), vine = matte(0x6aa844), trellis = addGroup(THREE, land, 'Trellis'), rod = (points, r, look) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), 24, r, 7), look, 0, 0, 0, 1, 1, 1, trellis);
  mesh(new THREE.CylinderGeometry(CANE.r, CANE.r, CANE.half * 2 + .6, 10).rotateZ(Math.PI / 2), wood, 0, CANE.y, 0, 1, 1, 1, trellis); for (const x of [-2.3, -.2, 1.9]) mesh(new THREE.TorusGeometry(CANE.r, .025, 5, 12).rotateY(Math.PI / 2), knot, x, CANE.y, 0, 1, 1, 1, trellis);
  for (const s of [-1, 1]) {
    mesh(new THREE.CylinderGeometry(.13, .15, 5.3, 8), wood, s * CANE.half, 2.45, 0, 1, 1, 1, trellis); mesh(new THREE.TorusGeometry(.2, .05, 5, 12).rotateX(Math.PI / 2), matte(0xf4ecd8), s * CANE.half, CANE.y - .18, 0, 1, 1, 1, trellis);
    rod(Array.from({ length: 12 }, (_, i) => [s * CANE.half + .24 * Math.sin(i * 1.5), -.1 + i * .4, .24 * Math.cos(i * 1.5)]), .06, vine);
    for (let i = 0; i < 9; i++) { const a = i * 2.4 + s, y = .5 + i * .42; mesh(round, matte(i % 2 ? 0x5ea048 : 0x78b858), s * CANE.half + Math.sin(a) * .5, y, Math.cos(a) * .5, .36, .06, .26, trellis).rotation.set(.3, a, .2); }
    for (const [i, y] of [[0, 1.1], [1, 2], [2, 2.9], [3, 3.6]]) { const a = i * 2.1 + s * .7, x = s * CANE.half + Math.sin(a) * .52, z = Math.cos(a) * .52; mesh(round, matte(i % 3 ? 0xf0483a : 0xffa03a), x, y, z, .33, .3, .33, trellis); mesh(new THREE.ConeGeometry(.2, .1, 5), vine, x, y + .3, z, 1, 1, 1, trellis); }
  }

  // Fireflies wake up in the evening.
  const lights = createInstances(THREE, land, 'Fireflies', new THREE.IcosahedronGeometry(.08, 1), new THREE.MeshBasicMaterial({ color: 0xfff08a }), 30);
  let time = 0;
  const patch = { object: land,
    update(dt) { time += dt; sway(time); for (let i = 0; i < 30; i++) { const a = i * 2.39996 + time * (.05 + .05 * chance(i)), r = 3.6 + 11 * chance(i + 60); lights.put(i, [Math.sin(a) * r, 1.2 + 3.4 * chance(i + 90) + .5 * Math.sin(time * .7 + i), Math.cos(a) * r], .5 + .5 * Math.sin(time * 1.6 + i * 2)); } },
    reset() { time = 0; patch.update(0); } };
  patch.reset();
  return patch;
}

const eyesOf = ({ mesh, round, matte }, parent, x, y, z, size) => { for (const s of [-1, 1]) { mesh(round, matte(0xffffff), s * x, y, z, size, size * 1.2, size * .6, parent); mesh(round, matte(0x241c28), s * x * .95, y, z + size * .42, size * .6, size * .8, size * .34, parent); mesh(round, matte(0xffffff), s * x * .8, y + size * .35, z + size * .72, size * .2, size * .22, size * .12, parent); } };
function gourd(THREE, kit, parent, y, r, tints, ribs = 10) { for (let i = 0; i < ribs; i++) { const a = i / ribs * TAU; kit.mesh(kit.round, kit.matte(tints[i % 2]), Math.sin(a) * r * .48, y, Math.cos(a) * r * .48, r * .52, r * .78, r * .52, parent); } kit.mesh(new THREE.CylinderGeometry(r * .1, r * .17, r * .5, 7), kit.matte(0x6a8a3c), 0, y + r * .85, 0, 1, 1, 1, parent).rotation.z = .25; }

/** The green squash Otto sits on; its top is at SQUASH_TOP. */
export const SQUASH_TOP = 2.3;
export function addSquash(THREE, parent, kit) { const [x, z] = SPOTS.squash, one = addGroup(THREE, parent, 'Squash', x, groundAt(x, z), z); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; kit.mesh(kit.round, kit.matte(i % 2 ? 0x5a9a54 : 0x84b868), Math.sin(a) * .62, 1.08, Math.cos(a) * .62, .74, 1.12, .74, one); } kit.mesh(kit.round, kit.matte(0x9cc87c), 0, 1.5, 0, .62, .76, .62, one); }

export function addPatchLife(THREE, set, kit) {
  const { mesh, box, round, matte } = kit, on = ([x, z]) => [x, groundAt(x, z), z];

  set.prop('pumpkin', 'Giant pumpkin', on(SPOTS.pumpkin), .6, { y: 2.4, radius: 3 }, 'knock', object => {
    const body = addGroup(THREE, object, 'Pumpkin body'); gourd(THREE, kit, body, 2.2, 3, [0xff9a30, 0xf48420]); for (const [x, z, a] of [[3, 1.6, .6], [-2.8, 1.9, -.7], [0, 3.4, 0]]) mesh(round, matte(0x6aa84a), x, .3, z, 1.1, .12, .9, object).rotation.y = a;
    return (k, time, phase) => { const squash = .012 * Math.sin(time) + .1 * k * Math.sin(phase * .9); body.scale.set(1 - squash * .5, 1 + squash, 1 - squash * .5); body.rotation.z = .05 * k * Math.sin(phase * .6); };
  });

  set.prop('scarecrow', 'Scarecrow', on(SPOTS.scarecrow), -.3, { y: 6.4, radius: 3.4 }, 'straw', object => {
    const figure = addGroup(THREE, object, 'Scarecrow body'), arms = [], hay = matte(0xf0cc6a), cloth = matte(0x4a7ac8), patchLook = matte(0xffb03a);
    mesh(new THREE.CylinderGeometry(.22, .28, 5, 7), matte(0xa87848), 0, 2.4, 0, 1, 1, 1, object); mesh(new THREE.CylinderGeometry(1.1, 1.5, 3.4, 9), cloth, 0, 5.6, 0, 1, 1, .72, figure); mesh(box, patchLook, .5, 5.2, 1, .8, .8, .1, figure); mesh(box, matte(0xf06a5a), -.5, 6.2, .86, .6, .6, .1, figure);
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; mesh(new THREE.ConeGeometry(.16, 1, 4).rotateX(Math.PI), hay, Math.sin(a) * 1.2, 3.6, Math.cos(a) * .85, 1, 1, 1, figure); }
    for (const s of [-1, 1]) { const arm = addGroup(THREE, figure, 'Scarecrow arm', s * .95, 6.8, 0); mesh(new THREE.CylinderGeometry(.4, .56, 2.8, 8).rotateZ(Math.PI / 2), cloth, s * 1.3, 0, 0, s, 1, 1, arm); for (let i = 0; i < 5; i++) mesh(new THREE.ConeGeometry(.12, .9, 4).rotateZ(-s * Math.PI / 2), hay, s * 3, (i - 2) * .16, (i % 2 - .5) * .2, 1, 1, 1, arm); arms.push({ arm, s }); }
    const head = addGroup(THREE, figure, 'Scarecrow head', 0, 8.2, 0); mesh(round, matte(0xf4dcac), 0, .3, 0, 1.15, 1.15, 1.05, head); eyesOf(kit, head, .42, .5, .92, .22); mesh(new THREE.ConeGeometry(.2, .9, 6).rotateX(Math.PI / 2), matte(0xff8a2e), 0, .2, 1.35, 1, 1, 1, head); mesh(new THREE.TorusGeometry(.42, .05, 4, 12, Math.PI).rotateZ(Math.PI), matte(0x8a4a3a), 0, -.02, 1, 1, 1, 1, head); for (const s of [-1, 1]) mesh(round, matte(0xff9a80), s * .7, .1, .76, .2, .14, .1, head);
    mesh(new THREE.CylinderGeometry(1.9, 1.9, .16, 16), matte(0xd89a3c), 0, 1.1, 0, 1, 1, 1, head); mesh(new THREE.CylinderGeometry(.5, 1.1, 1.4, 12), matte(0xe8ac4c), 0, 1.8, 0, 1, 1, 1, head); mesh(new THREE.CylinderGeometry(1.06, 1.13, .3, 12), matte(0xe85a4a), 0, 1.3, 0, 1, 1, 1, head);
    return (k, time, phase) => { figure.rotation.z = .02 * Math.sin(time * .8) + .05 * k * Math.sin(phase * .5); head.rotation.set(.04 * Math.sin(time * .7), .16 * Math.sin(time * .45), .05 * Math.sin(time * .6) + .14 * k * Math.sin(phase * .5)); for (const { arm, s } of arms) arm.rotation.z = s * (.04 * Math.sin(time * .9 + s) + k * (.35 + .45 * Math.sin(phase * .7))); };
  });

  set.prop('gnome', 'Garden gnome', on(SPOTS.gnome), -1.9, { y: 2.8, radius: 2.4 }, 'giggle', object => {
    const gnome = addGroup(THREE, object, 'Gnome body'), arms = []; mesh(new THREE.CylinderGeometry(.9, 1.25, 2, 12), matte(0x3a9ac8), 0, 1.5, 0, 1, 1, 1, gnome); mesh(new THREE.CylinderGeometry(1.06, 1.1, .3, 12), matte(0x5a3a28), 0, 1.35, 0, 1, 1, 1, gnome); mesh(box, matte(0xffd24a), 0, 1.35, 1.08, .4, .36, .1, gnome); for (const s of [-1, 1]) mesh(round, matte(0x6a4630), s * .5, .3, .25, .46, .32, .66, gnome);
    const head = addGroup(THREE, gnome, 'Gnome head', 0, 2.9, 0); mesh(round, matte(0xffd4b0), 0, 0, 0, .8, .76, .74, head); eyesOf(kit, head, .28, .14, .66, .13); mesh(round, matte(0xffa890), 0, -.08, .8, .2, .18, .18, head); for (const [x, y, r] of [[0, -.62, .56], [-.42, -.42, .4], [.42, -.42, .4], [0, -1, .36]]) mesh(round, matte(0xffffff), x, y, .42, r, r, r * .7, head); mesh(new THREE.ConeGeometry(.88, 2.2, 12), matte(0xf0483c), 0, 1.3, -.05, 1, 1, 1, head);
    for (const s of [-1, 1]) { const arm = addGroup(THREE, gnome, 'Gnome arm', s * .86, 2.2, .1); mesh(round, matte(0x3a9ac8), s * .2, -.4, .1, .28, .6, .3, arm); mesh(round, matte(0xffd4b0), s * .26, -1, .2, .22, .22, .22, arm); arms.push({ arm, s }); }
    return (k, time, phase) => { gnome.position.y = .5 * k * Math.sin(phase * .55) ** 2; head.rotation.set(0, .14 * Math.sin(time * .5), .05 * Math.sin(time * .8) + .16 * k * Math.sin(phase * .55)); for (const { arm, s } of arms) arm.rotation.z = s * (.1 + .05 * Math.sin(time + s) + k * (1.2 + .4 * Math.sin(phase * .7))); };
  });

  set.prop('wheelbarrow', 'Wheelbarrow', on(SPOTS.barrow), 1.9, { y: 2.6, radius: 3.4 }, 'squeak', object => {
    const barrow = addGroup(THREE, object, 'Barrow'), wheel = addGroup(THREE, object, 'Barrow wheel', 0, 1.1, 3.1), red = matte(0xe8564a), steel = matte(0x8a8e9c); mesh(new THREE.CylinderGeometry(2.7, 1.7, 2, 4).rotateY(Math.PI / 4), red, 0, 2.6, .2, 1, 1, 1.25, barrow); mesh(new THREE.TorusGeometry(1.05, .24, 7, 18).rotateY(Math.PI / 2), matte(0x3a3a44), 0, 0, 0, 1, 1, 1, wheel); for (let i = 0; i < 3; i++) mesh(box, steel, 0, 0, 0, .12, 1.9, .12, wheel).rotation.x = i * Math.PI / 3;
    for (const s of [-1, 1]) { mesh(new THREE.CylinderGeometry(.13, .13, 7.4, 6).rotateX(Math.PI / 2 - .12), matte(0xc89a5c), s * 1.2, 1.7, -.5, 1, 1, 1, barrow); mesh(new THREE.CylinderGeometry(.12, .12, 1.8, 6), steel, s * 1.2, .9, -1.8, 1, 1, 1, barrow); }
    const load = [[-.8, 3.9, .6, 0xff8a2e], [.9, 3.9, .3, 0xf0483a], [0, 4.1, -.9, 0x9ad06a], [.1, 4.6, .4, 0xffd24a]].map(([x, y, z, tint], i) => { const one = addGroup(THREE, barrow, 'Barrow load', x, y, z); mesh(round, matte(tint), 0, 0, 0, .85, .75, .85, one); mesh(new THREE.ConeGeometry(.16, .5, 5), matte(0x5aa048), 0, .9, 0, 1, 1, 1, one); return { one, y, i }; });
    return (k, time, phase) => { const roll = k * Math.sin(phase * .4); barrow.position.z = roll * .7; wheel.position.z = 3.1 + roll * .7; wheel.rotation.x = roll * .62; for (const { one, y, i } of load) one.position.y = y + .02 * Math.sin(time + i) + .8 * k * Math.sin(phase * .6 - i * .5) ** 2; };
  });

  set.prop('sunflowers', 'Sunflowers', on(SPOTS.sunflowers), 3.1, { y: 7, radius: 3.4 }, 'bells', object => {
    const flowers = [[-2.2, 0, 7.2, 1.25], [.3, -.6, 8.6, 1.5], [2.7, .3, 6.8, 1.2]].map(([x, z, h, s], i) => { const one = addGroup(THREE, object, 'Sunflower', x, 0, z), head = addGroup(THREE, one, 'Sunflower head', 0, h, .1); mesh(new THREE.CylinderGeometry(.16, .22, h, 7), matte(0x6aa448), 0, h / 2, 0, 1, 1, 1, one); for (const [n, side] of [[.35, 1], [.52, -1]]) mesh(round, matte(0x5a9a44), side * .8, h * n, 0, .85, .08, .5, one).rotation.z = side * .4; for (let n = 0; n < 16; n++) { const a = n / 16 * TAU, r = s * 1.05; mesh(round, matte(n % 2 ? 0xffc62e : 0xffd85a), Math.sin(a) * r, Math.cos(a) * r, 0, s * .2, s * .5, s * .06, head).rotation.z = -a; } mesh(round, matte(0x7a4a2a), 0, 0, .06, s * .76, s * .76, s * .22, head); eyesOf(kit, head, s * .26, s * .12, s * .28, s * .13); mesh(new THREE.TorusGeometry(s * .22, s * .035, 4, 10, Math.PI).rotateZ(Math.PI), matte(0xffd8a0), 0, -s * .14, s * .27, 1, 1, 1, head); return { one, head, i }; });
    return (k, time, phase) => { for (const { one, head, i } of flowers) { one.rotation.z = .03 * Math.sin(time * .7 + i) + .08 * k * Math.sin(phase * .5 + i); head.rotation.set(-.08 + .06 * Math.sin(time * .6 + i), .14 * Math.sin(time * .4 + i), .3 * k * Math.sin(phase * .5 + i * .8)); } };
  });

  set.prop('mole', 'Mole', on(SPOTS.mole), .5, { y: 1, radius: 1.2 }, 'dig', object => {
    mesh(new THREE.TorusGeometry(.75, .34, 6, 16).rotateX(Math.PI / 2), matte(0x6a4630), 0, .1, 0, 1, .9, 1, object); mesh(new THREE.CircleGeometry(.62, 14).rotateX(-Math.PI / 2), matte(0x342218), 0, .14, 0, 1, 1, 1, object);
    const mole = addGroup(THREE, object, 'Mole body'), arms = [], fur = matte(0x6a5a72); mesh(round, fur, 0, .4, 0, .52, .82, .5, mole); mesh(round, matte(0xffa8a0), 0, .72, .54, .15, .12, .13, mole); mesh(round, matte(0x8a7a94), 0, .66, .38, .26, .2, .2, mole); eyesOf(kit, mole, .17, .94, .4, .075); mesh(new THREE.CylinderGeometry(.46, .5, .22, 12), matte(0xffc83a), 0, 1.16, 0, 1, 1, 1, mole); mesh(round, matte(0xffc83a), 0, 1.24, 0, .42, .24, .42, mole);
    for (const s of [-1, 1]) { const arm = addGroup(THREE, mole, 'Mole arm', s * .44, .5, .12); mesh(round, matte(0xffb4a4), s * .14, 0, .16, .2, .12, .22, arm); arms.push({ arm, s }); }
    return (k, time, phase) => { mole.position.y = -.42 + .1 * Math.sin(time * .8) + .52 * smooth(k); mole.rotation.y = .3 * Math.sin(time * .5); for (const { arm, s } of arms) arm.rotation.z = s * (.1 * Math.sin(time) + .7 * k * (.5 + .5 * Math.sin(phase * .9))); };
  });

  set.prop('carrots', 'Carrots', on(SPOTS.carrots), 0, { y: 1, radius: 1.5 }, 'harvest', object => {
    const carrots = [[-.95, 0, 1], [0, .3, 1.2], [.95, -.1, .95]].map(([x, z, s], i) => { const one = addGroup(THREE, object, 'Carrot', x, 0, z); mesh(new THREE.ConeGeometry(.42 * s, 2 * s, 9).rotateX(Math.PI), matte(0xff8a2e), 0, -.5 * s, 0, 1, 1, 1, one); mesh(round, matte(0xff9a44), 0, .48 * s, 0, .42 * s, .16 * s, .42 * s, one); for (let n = 0; n < 6; n++) { const a = n * 1.05; mesh(new THREE.ConeGeometry(.1, 1.3 * s, 4), matte(n % 2 ? 0x5aa844 : 0x78c058), Math.sin(a) * .22, 1.1 * s, Math.cos(a) * .22, 1, 1, 1, one).rotation.set(Math.cos(a) * .3, 0, -Math.sin(a) * .3); } return { one, i }; });
    return (k, time, phase) => { for (const { one, i } of carrots) { one.position.y = .02 * Math.sin(time + i) + .95 * k * Math.sin(phase * .5 - i * .6) ** 2; one.rotation.z = .03 * Math.sin(time * .9 + i) + .1 * k * Math.sin(phase * .5 + i); } };
  });
}
