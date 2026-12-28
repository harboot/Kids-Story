import { addGroup } from '../../core/geometry.js';

// Plants and still props of The Ugly Duckling, shared by its sets. The story's own
// trees are the weeping willow, the alder and (in spring) the blossoming apple; the
// water's edge has reeds, cattails, lily pads and big burdock leaves. Nothing here
// moves by itself, so the static-part merge folds it into a few draw calls. A scene
// that animates a plant builds that plant in a named group of its own.

const cone = (THREE, kit) => (kit.cone ??= new THREE.ConeGeometry(1, 1, 5));
const blade = (THREE, kit) => (kit.blade ??= new THREE.ConeGeometry(1, 1, 3));

/** Seasons recolour the leaves: summer, autumn (gold and red), winter (bare, snow) and spring. */
export const LEAVES = Object.freeze({
  summer: [0x6f9a4a, 0x7fae52, 0x5d8a42],
  autumn: [0xe0a33a, 0xd2702e, 0xc9b046],
  spring: [0x8cc45c, 0x9fd068, 0x7ab452],
  winter: null,
});

/**
 * A weeping willow (height about `h`): a leaning trunk, a round crown and long hanging
 * strands of leaves that reach almost to the ground (or the water).
 */
export function addWillow(THREE, kit, parent, x, z, h, { season = 'summer', lean = .15, yaw = 0, snow = false } = {}) {
  const { mesh, matte, round } = kit;
  const tree = addGroup(THREE, parent, 'Willow', x, 0, z, yaw);
  const bark = matte(0x6e5a46);
  mesh(kit.trunk, bark, 0, h * .26, 0, .34, h * .54, .34, tree).rotation.z = lean;
  mesh(round, bark, Math.sin(lean) * h * .26, .02, 0, .52, .22, .52, tree);
  const top = [Math.sin(lean) * -h * .45, h * .62];
  mesh(kit.trunk, bark, top[0] * .6, h * .5, 0, .22, h * .32, .22, tree).rotation.z = lean * 1.6;
  const greens = LEAVES[season];
  if (!greens) {
    // Bare winter branches with snow along their tops.
    for (let k = 0; k < 7; k++) {
      const a = k * .9;
      const branch = mesh(kit.box, bark, top[0] + Math.cos(a) * .7, h * .66, Math.sin(a) * .7, .07, h * .38, .07, tree);
      branch.rotation.set(Math.sin(a) * .9, 0, -Math.cos(a) * .9);
      if (snow) mesh(round, matte(0xf8fbff), top[0] + Math.cos(a) * 1.1, h * .78, Math.sin(a) * 1.1, .2, .06, .2, tree);
    }
    return tree;
  }
  mesh(round, matte(greens[0]), top[0], top[1] + h * .08, 0, h * .32, h * .2, h * .32, tree);
  const strand = cone(THREE, kit);
  for (let k = 0; k < 18; k++) {
    const a = k * 2.399, r = h * (.2 + (k % 3) * .06);
    const length = h * (.42 + (k % 4) * .05);
    const piece = mesh(strand, matte(greens[k % 3]), top[0] + Math.cos(a) * r, top[1] - length * .35, Math.sin(a) * r, .28, length, .28, tree);
    piece.rotation.set(Math.sin(a) * .12, 0, -Math.cos(a) * .12);
    piece.rotation.x += Math.PI; // the point hangs down
  }
  return tree;
}

/** An alder: a straight dark trunk and a tall oval crown in two or three lumps. */
export function addAlder(THREE, kit, parent, x, z, h, { season = 'summer', snow = false } = {}) {
  const { mesh, matte, round, facet, box } = kit;
  const tree = addGroup(THREE, parent, 'Alder', x, 0, z);
  const bark = matte(0x4f463e);
  mesh(box, bark, 0, h * .4, 0, .2, h * .8, .2, tree);
  const greens = LEAVES[season];
  if (!greens) {
    for (let k = 0; k < 5; k++) {
      const branch = mesh(box, bark, Math.cos(k * 1.3) * .35, h * (.55 + k * .07), Math.sin(k * 1.3) * .35, .05, h * .3, .05, tree);
      branch.rotation.set(Math.sin(k * 1.3) * .7, 0, -Math.cos(k * 1.3) * .7);
    }
    if (snow) mesh(round, matte(0xf8fbff), 0, h * .82, 0, .4, .08, .4, tree);
    return tree;
  }
  for (let k = 0; k < 3; k++) mesh(facet, matte(greens[k % 3]), Math.cos(k * 2.1) * .3, h * (.62 + k * .13), Math.sin(k * 2.1) * .3, h * .2, h * .22, h * .2, tree);
  return tree;
}

/** A blossoming apple tree: a short crooked trunk and a wide crown spotted pink and white. */
export function addAppleTree(THREE, kit, parent, x, z, h, { yaw = 0 } = {}) {
  const { mesh, matte, round, facet } = kit;
  const tree = addGroup(THREE, parent, 'Apple tree', x, 0, z, yaw);
  const bark = matte(0x6a4e3a);
  mesh(kit.trunk, bark, 0, h * .23, 0, .25, h * .48, .25, tree).rotation.z = .12;
  mesh(round, bark, h * .028, .02, 0, .38, .18, .38, tree);
  for (const side of [-1, 1]) mesh(facet, bark, side * .4, h * .48, 0, .12, h * .18, .12, tree).rotation.z = side * -.7;
  const crown = [matte(0xf6e8ee), matte(0xf3c6d6), matte(0x9fcf6a)];
  for (let k = 0; k < 6; k++) {
    const a = k * 1.05;
    mesh(round, crown[k % 3], Math.cos(a) * h * .22, h * (.66 + (k % 2) * .1), Math.sin(a) * h * .22, h * .22, h * .17, h * .22, tree);
  }
  const petal = matte(0xfff6fa);
  for (let k = 0; k < 14; k++) {
    const a = k * 2.2;
    mesh(round, petal, Math.cos(a) * h * .38, h * (.6 + (k % 4) * .07), Math.sin(a) * h * .38, .09, .07, .09, tree);
  }
  return tree;
}

/** A clump of reeds (height about `h`), with a few brown cattail heads. */
export function addReeds(THREE, kit, parent, x, z, h = 1.6, { count = 7, color = 0x6f9a48, cattails = 2, dry = false } = {}) {
  const { mesh, matte, box } = kit;
  const spike = blade(THREE, kit), green = matte(dry ? 0xc9b27a : color), dark = matte(dry ? 0xb09860 : 0x5d8a3c);
  for (let i = 0; i < count; i++) {
    const a = i * 2.4 + x, r = .12 + (i % 3) * .08, height = h * (.7 + (i % 3) * .15);
    const piece = mesh(spike, i % 2 ? green : dark, x + Math.cos(a) * r, height / 2, z + Math.sin(a) * r, .045, height, .045, parent);
    piece.rotation.set(Math.sin(a) * .12, 0, Math.cos(a) * .12);
  }
  for (let i = 0; i < cattails; i++) {
    const px = x + (i ? .1 : -.08), pz = z + (i ? -.06 : .07), height = h * (.95 + i * .1);
    mesh(box, dark, px, height / 2, pz, .025, height, .025, parent);
    mesh(box, matte(0x6a4a2e), px, height + .05, pz, .07, .26, .07, parent);
  }
}

/** A lily pad on the water at height y, sometimes with a flower. */
export function addLilyPad(THREE, kit, parent, x, y, z, size = .45, flower = 0) {
  const { mesh, matte, round } = kit;
  const pad = kit.pad ??= new THREE.CylinderGeometry(1, 1, .02, 9, 1, false, .4, Math.PI * 2 - .5);
  mesh(pad, matte(0x5f9a4a), x, y, z, size, 1, size, parent).rotation.y = x * 3;
  if (flower) {
    for (let k = 0; k < 5; k++) mesh(round, matte(flower), x + Math.cos(k * 1.26) * .08, y + .07, z + Math.sin(k * 1.26) * .08, .06, .035, .09, parent).rotation.y = -k * 1.26;
    mesh(round, matte(0xf6d24a), x, y + .09, z, .04, .03, .04, parent);
  }
}

/** A big burdock: broad heart-shaped leaves on stems fanning out from one spot. */
export function addBurdock(THREE, kit, parent, x, z, size = 1, { name = 'Burdock', yaw = 0 } = {}) {
  const { mesh, matte, round, box } = kit;
  const plant = addGroup(THREE, parent, name, x, 0, z, yaw);
  const leaves = [];
  for (let k = 0; k < 6; k++) {
    // Each leaf leans out from the middle on its own stem: a turned holder, then a tilt.
    const holder = addGroup(THREE, plant, 'Burdock stem', 0, 0, 0, k * 1.047 + .3);
    const leaf = addGroup(THREE, holder, 'Burdock leaf');
    const lean = .5 + (k % 2) * .25, length = size * (1.5 + (k % 3) * .3);
    leaf.rotation.x = lean;
    leaf.userData.lean = lean;
    mesh(box, matte(0x7d9a52), 0, length * .45, 0, .05, length * .9, .05, leaf);
    const sheet = mesh(round, matte(k % 2 ? 0x5f8f42 : 0x6fa04a), 0, length * .92, .08, size * .62, size * .72, .06, leaf);
    sheet.rotation.x = .25;
    mesh(box, matte(0x9ab86a), 0, length * .92, .12, .03, size * 1.1, .02, leaf).rotation.x = .25;
    leaves.push(leaf);
  }
  return { plant, leaves };
}

/** A clump of stems with round blooms (height about `h`). */
export function addFlowers(kit, parent, x, z, colors, { count = 7, spread = .35, h = .4, stem = 0x4f7d48 } = {}) {
  const { mesh, matte, box, round } = kit;
  for (let i = 0; i < count; i++) {
    const a = i * 2.4 + x, r = spread * (.35 + (i % 3) * .3), px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
    const height = h * (.75 + (i % 3) * .15);
    mesh(box, matte(stem), px, height / 2, pz, .025, height, .025, parent);
    mesh(round, matte(colors[i % colors.length]), px, height, pz, .07, .055, .07, parent);
  }
}

/** A mossy or bare rock (height about .7 × `size`). */
export function addStone(kit, parent, x, z, size, { moss = 0x6d8d58, stone = 0x8f8a80, y = 0, snow = false } = {}) {
  const { mesh, matte, round, facet } = kit;
  mesh(facet, matte(stone), x, y + size * .35, z, size, size * .7, size * .8, parent).rotation.y = x;
  if (moss) mesh(round, matte(moss), x, y + size * .66, z, size * .65, size * .1, size * .55, parent);
  if (snow) mesh(round, matte(0xf8fbff), x, y + size * .7, z, size * .75, size * .14, size * .62, parent);
}

/** A bush of a few faceted lumps, with optional dots of flowers or berries. */
export function addShrub(kit, parent, x, z, size, green, dots) {
  const { mesh, matte, round, facet } = kit;
  for (let k = 0; k < 4; k++) {
    const a = k * 1.9 + x;
    mesh(facet, matte(k % 2 ? green : 0x4a7a44), x + Math.cos(a) * size * .45, size * (.6 + (k % 2) * .3), z + Math.sin(a) * size * .45, size * .75, size * .65, size * .75, parent);
  }
  if (dots) for (let i = 0; i < 9; i++) {
    const a = i * 2.1 + z, y = size * (.5 + (i % 3) * .35);
    mesh(round, matte(dots[i % dots.length]), x + Math.cos(a) * size * .95, y, z + Math.sin(a) * size * .95, .07, .07, .07, parent);
  }
}

/** A gentle hill far away, beyond the fog's edge. */
export function addHills(kit, parent, hills) {
  const { mesh, matte, round } = kit;
  for (const [x, z, w, h, d, c] of hills) mesh(round, matte(c), x, -1.2, z, w, h, d, parent);
}

/** A wooden post-and-rail fence from (x0, z0) to (x1, z1). */
export function addFence(kit, parent, x0, z0, x1, z1, { color = 0x9a7a56, posts = 0 } = {}) {
  const { mesh, matte, box } = kit;
  const length = Math.hypot(x1 - x0, z1 - z0), yaw = Math.atan2(x1 - x0, z1 - z0), count = posts || Math.max(2, Math.round(length / 1.6) + 1);
  const wood = matte(color);
  for (let i = 0; i < count; i++) {
    const k = i / (count - 1);
    mesh(box, wood, x0 + (x1 - x0) * k, .5, z0 + (z1 - z0) * k, .14, 1, .14, parent);
  }
  for (const y of [.42, .82]) mesh(box, wood, (x0 + x1) / 2, y, (z0 + z1) / 2, .07, .1, length, parent).rotation.y = yaw;
}
