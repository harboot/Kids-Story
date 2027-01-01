import { addGroup } from '../../core/geometry.js';
import { createPainter } from './painted.js';
import { cloth, drape } from '../../core/cloth.js';

// Things of scene 1 that are seen from close by: the rapunzel leaves, the bundle Father
// picks, the witch's lantern and the baby girl in her blanket.

/** One spoon-shaped rapunzel leaf, growing from the origin outward along +z and drooping at its tip. */
export function leafGeometry(THREE) {
  const points = [], index = [], rows = 5;
  for (let r = 0; r <= rows; r++) {
    const v = r / rows, width = .1 * Math.sin(Math.PI * (.1 + .88 * v)) ** .8 * (.45 + .75 * v);
    const y = .2 * Math.sin(v * 2.1) - .07 * v * v, z = .31 * v;
    for (const side of [-1, 0, 1]) points.push(side * width, y + (side ? .022 : 0), z);
  }
  for (let r = 0; r < rows; r++) for (const c of [0, 1]) {
    const a = r * 3 + c;
    index.push(a, a + 3, a + 1, a + 1, a + 3, a + 4);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

const LEAVES = [0x5fa845, 0x78c04f, 0x9bdc62];
/** A rosette of rapunzel: low dark leaves outside, upright light ones in the middle. */
export function addRosette(THREE, kit, parent, name, x, y, z, size = 1) {
  const rosette = addGroup(THREE, parent, name, x, y, z, x * 7 + z * 3);
  kit.leaf ??= leafGeometry(THREE);
  for (const [count, tilt, scale, tone, turn] of [[6, 0, 1, 0, 0], [5, -.35, .88, 1, .5], [3, -.85, .7, 2, .2]]) for (let i = 0; i < count; i++) {
    const leaf = kit.mesh(kit.leaf, cloth(THREE, kit, LEAVES[tone]), 0, 0, 0, scale * size, scale * size, scale * size, rosette);
    leaf.rotation.order = 'YXZ';
    leaf.rotation.set(tilt, (i + turn) / count * Math.PI * 2, 0);
  }
  return rosette;
}

/** The bunch in Father's hand: leaves fanned out above a tie of straw. */
export function addBundle(THREE, kit, parent) {
  const bundle = addGroup(THREE, parent, 'Bundle of rapunzel leaves');
  kit.leaf ??= leafGeometry(THREE);
  for (let i = 0; i < 9; i++) {
    const leaf = kit.mesh(kit.leaf, cloth(THREE, kit, LEAVES[i % 3]), 0, .01, 0, .72, .72, .72, bundle);
    leaf.rotation.order = 'YXZ';
    leaf.rotation.set(-.75 - (i % 3) * .25, i * 2.4, 0);
  }
  kit.mesh(kit.round, kit.matte(0x5f9a48), 0, -.01, 0, .035, .05, .035, bundle);
  kit.mesh(new THREE.TorusGeometry(.036, .009, 5, 12), kit.matte(0xd8b46a), 0, .015, 0, 1, 1, 1, bundle).rotation.x = Math.PI / 2;
  return bundle;
}

/** The witch's lantern: an iron cage with a pointed roof round a small flame. */
export function addLantern(THREE, kit, parent, name, x, y, z) {
  const lantern = addGroup(THREE, parent, name, x, y, z), iron = kit.matte(0x3a3340);
  kit.flame ??= new THREE.MeshBasicMaterial({ color: 0xffd98a });
  kit.mesh(new THREE.CylinderGeometry(.075, .085, .025, 8), iron, 0, -.055, 0, 1, 1, 1, lantern);
  for (let i = 0; i < 4; i++) kit.mesh(kit.box, iron, Math.cos(i * Math.PI / 2) * .062, .012, Math.sin(i * Math.PI / 2) * .062, .01, .12, .01, lantern);
  kit.mesh(new THREE.TorusGeometry(.064, .005, 4, 12), iron, 0, .015, 0, 1, 1, 1, lantern).rotation.x = Math.PI / 2;
  kit.mesh(new THREE.ConeGeometry(.095, .075, 8), iron, 0, .108, 0, 1, 1, 1, lantern);
  kit.mesh(new THREE.TorusGeometry(.034, .006, 4, 12), iron, 0, .17, 0, 1, 1, 1, lantern);
  const flame = kit.mesh(kit.round, kit.flame, 0, .005, 0, .03, .05, .03, lantern);
  flame.name = 'Lantern flame';
  return { lantern, flame };
}

/** The baby girl, asleep in a cream blanket with a golden curl. She lies along x, her face up and forward. */
export function addBaby(THREE, kit, parent, name, x, y, z) {
  const baby = addGroup(THREE, parent, name, x, y, z), blanket = cloth(THREE, kit, 0xf7ecd6), pink = cloth(THREE, kit, 0xe9a9b6), skin = kit.matte(0xf3c9a6);
  const wrap = kit.mesh(drape(THREE, [[-.235, .012, .012], [-.2, .06, .055], [-.08, .1, .09], [.05, .108, .1], [.13, .098, .094], [.17, .085, .07]], { segments: 18, folds: 5, amp: .05 }), blanket, 0, 0, 0, 1, 1, 1, baby);
  wrap.rotation.z = -Math.PI / 2;
  for (const at of [-.1, .02]) kit.mesh(new THREE.TorusGeometry(.1, .012, 5, 18), pink, at, 0, 0, 1, 1, 1, baby).rotation.y = Math.PI / 2;
  const head = addGroup(THREE, baby, 'Baby’s head', .2, .045, .025);
  kit.mesh(kit.round, blanket, 0, -.005, -.022, .1, .1, .088, head);
  kit.mesh(new THREE.SphereGeometry(1, 16, 12), skin, 0, 0, .012, .08, .08, .078, head);
  // Shut eyes, rosy cheeks, a little nose and a curl (her face looks along +z, up is +x).
  for (const side of [-1, 1]) {
    kit.mesh(new THREE.TorusGeometry(.015, .0035, 4, 8, Math.PI), kit.matte(0x6a4630), .008, side * .03, .086, 1, 1, 1, head).rotation.z = Math.PI / 2;
    kit.mesh(kit.round, kit.matte(0xeb9a8c), -.018, side * .043, .073, .014, .014, .007, head);
  }
  kit.mesh(kit.round, kit.matte(0xedb592), -.006, 0, .091, .009, .009, .008, head);
  kit.mesh(new THREE.TorusGeometry(.009, .003, 4, 8), kit.matte(0xc8665f), -.032, 0, .084, 1, 1, 1, head);
  kit.mesh(new THREE.TorusGeometry(.018, .007, 5, 10, 4.4), kit.matte(0xf0c45a), .068, 0, .054, 1, 1, 1, head);
  return baby;
}

/** Dame Gothel's willow basket, with a loaf, a cloth and apples in it unless `empty`. */
export function addFoodBasket(THREE, kit, parent, name, x, y, z, { empty = false } = {}) {
  const basket = addGroup(THREE, parent, name, x, y, z), painter = createPainter(THREE), ball = new THREE.IcosahedronGeometry(1, 1);
  for (let row = 0; row < 5; row++) {
    const r = .12 + row * .012;
    painter.add(new THREE.TorusGeometry(r, .019, 4, 16), row % 2 ? 0xc09a5e : 0xa67f48, { at: [0, -.07 + row * .034, 0], turn: [Math.PI / 2, 0, 0] });
  }
  painter.add(new THREE.CylinderGeometry(.16, .115, .13, 14, 1, true), 0x8f6a3a, { scale: [.96, 1, .96] });
  painter.add(new THREE.CylinderGeometry(.12, .12, .01, 14), 0x8f6a3a, { at: [0, -.07, 0] });
  painter.add(new THREE.TorusGeometry(.155, .013, 5, 16, Math.PI), 0x8a6a40, { at: [0, .07, 0], scale: [1, 1.25, 1] });
  if (!empty) {
    painter.add(ball, 0xf3ead6, { at: [0, .05, 0], scale: [.14, .035, .14] });
    painter.add(ball, 0xcb9148, { at: [-.03, .1, .03], turn: [0, .6, 0], scale: [.11, .055, .055] });
    for (const k of [-1, 0, 1]) painter.add(ball, 0xe9c88c, { at: [-.03 + k * .045, .15, .03 - k * .03], turn: [0, 1.4, 0], scale: [.035, .008, .01] });
    for (const [ax, az, tone] of [[.07, -.05, 0xd03a30], [-.04, -.08, 0xdd5a3a], [.08, .05, 0xc4b240]]) {
      painter.add(ball, tone, { at: [ax, .1, az], scale: [.045, .042, .045] });
      painter.add(ball, 0x5a4028, { at: [ax, .15, az], scale: [.006, .016, .006] });
    }
  }
  painter.mesh('Willow basket', basket, { side: THREE.DoubleSide });
  return basket;
}

/** Rapunzel's few things tied up in a dotted cloth. */
export function addClothBundle(THREE, parent, name, x, y, z) {
  const bundle = addGroup(THREE, parent, name, x, y, z), wrap = createPainter(THREE), ball = new THREE.SphereGeometry(1, 9, 6);
  wrap.add(ball, 0xd8a06a, { at: [0, -.08, 0], scale: [.14, .12, .13] }).add(ball, 0xc88a54, { at: [0, .025, 0], scale: [.05, .035, .05] });
  for (const side of [-1, 1]) wrap.add(ball, 0xe0b080, { at: [side * .055, .055, 0], turn: [0, 0, side * -.7], scale: [.06, .025, .03] });
  for (let i = 0; i < 9; i++) wrap.add(ball, 0xf4e4c4, { at: [Math.sin(i * 2.4) * .125, -.1 + .05 * Math.sin(i * 1.7), Math.cos(i * 2.4) * .117], scale: [.016, .016, .016] });
  wrap.mesh('Cloth bundle', bundle);
  return bundle;
}
