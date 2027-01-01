import { addGroup } from '../../core/geometry.js';
import { hash2, waves } from '../../core/terrain.js';
import { leafShape } from './leaves.js';

// Plants and still props of The Ugly Duckling, shared by its sets. The story's own
// trees are the weeping willow, the alder and (in spring) the blossoming apple; the
// water's edge has reeds, cattails, lily pads and big burdock leaves. Nothing here
// moves by itself, so the static-part merge folds it into a few draw calls. A scene
// that animates a plant builds that plant in a named group of its own.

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
  // A crown of leaf clumps, and curtains of thin twigs that hang from its rim.
  const lump = leafShape(THREE, kit, 'lump'), frond = leafShape(THREE, kit, 'frond');
  for (const arm of [-1, 1]) mesh(kit.trunk, bark, top[0] + arm * h * .09, h * .6, arm * h * .05, .12, h * .24, .12, tree).rotation.set(arm * .4, 0, arm * -.8);
  mesh(lump, matte(greens[0]), top[0], top[1] + h * .08, 0, h * .3, h * .18, h * .3, tree);
  for (let k = 0; k < 6; k++) {
    const a = k * 1.05 + .4;
    mesh(lump, matte(greens[k % 3]), top[0] + Math.cos(a) * h * .2, top[1] + h * (.04 + (k % 2) * .07), Math.sin(a) * h * .2, h * .16, h * .12, h * .16, tree).rotation.y = a;
  }
  for (let k = 0; k < 42; k++) {
    const a = k * 2.399, r = h * (.17 + (k % 4) * .055), length = h * (.4 + (k % 5) * .045), wide = h * .2;
    mesh(frond, matte(greens[k % 3]), top[0] + Math.cos(a) * r, top[1] + h * (.1 - (k % 4) * .035), Math.sin(a) * r, wide, length, wide, tree).rotation.y = a;
  }
  return tree;
}

/** An alder: a straight dark trunk and a tall oval crown in two or three lumps. */
export function addAlder(THREE, kit, parent, x, z, h, { season = 'summer', snow = false } = {}) {
  const { mesh, matte, round, box } = kit;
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
  // A tall oval of leaf clumps, darker at the bottom, over two forked branches.
  const lump = leafShape(THREE, kit, 'lump');
  for (const side of [-1, 1]) mesh(box, bark, side * h * .06, h * .5, side * h * .03, .09, h * .24, .09, tree).rotation.z = side * -.5;
  for (let k = 0; k < 7; k++) {
    const a = k * 2.4 + x, up = k / 6, r = h * .115 * Math.sin(Math.PI * (.2 + .7 * up)), size = h * (.15 + .05 * Math.sin(Math.PI * up));
    mesh(lump, matte(greens[[2, 0, 2, 0, 1, 0, 1][k]]), Math.cos(a) * r, h * (.52 + .42 * up), Math.sin(a) * r, size, size * 1.05, size, tree).rotation.y = a;
  }
  return tree;
}

/** A blossoming apple tree: a short crooked trunk and a wide crown spotted pink and white. */
export function addAppleTree(THREE, kit, parent, x, z, h, { yaw = 0 } = {}) {
  const { mesh, matte, round } = kit;
  const tree = addGroup(THREE, parent, 'Apple tree', x, 0, z, yaw);
  const bark = matte(0x6a4e3a);
  mesh(kit.trunk, bark, 0, h * .23, 0, .25, h * .48, .25, tree).rotation.z = .12;
  mesh(round, bark, h * .028, .02, 0, .38, .18, .38, tree);
  for (const side of [-1, 1]) mesh(kit.trunk, bark, side * h * .09, h * .5, side * h * .04, .12, h * .26, .12, tree).rotation.set(side * .25, 0, side * -.75);
  const crown = [matte(0xf8ecf0), matte(0xf3c6d6), matte(0x9fcf6a), matte(0xf9dbe4)], lump = leafShape(THREE, kit, 'lump');
  mesh(lump, crown[2], 0, h * .68, 0, h * .24, h * .16, h * .24, tree);
  for (let k = 0; k < 9; k++) {
    const a = k * 1.05 + (k > 5 ? .5 : 0), r = h * (k > 5 ? .12 : .25);
    mesh(lump, crown[[0, 1, 3, 2, 0, 1, 3, 0, 1][k]], Math.cos(a) * r, h * (k > 5 ? .84 : .64 + (k % 2) * .1), Math.sin(a) * r, h * .17, h * .13, h * .17, tree).rotation.y = a * 2;
  }
  // Open blossoms all over the crown, turned outward.
  const bloom = leafShape(THREE, kit, 'bloom'), petal = [matte(0xfffafc), matte(0xfbd3e0)];
  for (let k = 0; k < 26; k++) {
    const a = k * 2.4, up = .5 + .44 * ((k * .618) % 1), r = h * .41 * Math.sqrt(Math.max(.2, 1 - ((up - .68) / .36) ** 2));
    mesh(bloom, petal[k % 2], Math.cos(a) * r, h * up, Math.sin(a) * r, .13, .13, .13, tree).rotation.set(0, -a, -Math.PI / 2 * Math.min(1, 1.3 - up), 'YXZ');
  }
  return tree;
}

/** A clump of reeds (height about `h`), with a few brown cattail heads. */
export function addReeds(THREE, kit, parent, x, z, h = 1.6, { count = 7, color = 0x6f9a48, cattails = 2, dry = false } = {}) {
  const { mesh, matte } = kit;
  const spike = leafShape(THREE, kit, 'blade'), green = matte(dry ? 0xc9b27a : color), dark = matte(dry ? 0xb09860 : 0x5d8a3c), light = matte(dry ? 0xdcc894 : 0x8ab25a);
  for (let i = 0; i < count + 3; i++) {
    const a = i * 2.4 + x, r = .1 + (i % 4) * .07, height = h * (.62 + (i % 4) * .14);
    mesh(spike, [green, dark, light][i % 3], x + Math.cos(a) * r, 0, z + Math.sin(a) * r, .8, height, .8, parent).rotation.y = -a;
  }
  const head = kit.cattail ??= new THREE.CapsuleGeometry(.055, .2, 2, 7);
  for (let i = 0; i < cattails; i++) {
    const px = x + (i ? .1 : -.08), pz = z + (i ? -.06 : .07), height = h * (.95 + i * .1);
    mesh(kit.trunk, dark, px, height / 2, pz, .02, height + .4, .02, parent);
    mesh(head, matte(0x6a4a2e), px, height + .05, pz, 1, 1, 1, parent);
  }
}

/** A lily pad on the water at height y, sometimes with a flower. */
export function addLilyPad(THREE, kit, parent, x, y, z, size = .45, flower = 0) {
  const { mesh, matte, round } = kit;
  const pad = kit.pad ??= new THREE.CylinderGeometry(1, 1, .02, 9, 1, false, .4, Math.PI * 2 - .5);
  mesh(pad, matte(0x5f9a4a), x, y, z, size, 1, size, parent).rotation.y = x * 3;
  // Its veins, and a flower of two rows of petals.
  for (let k = 0; k < 4; k++) mesh(kit.box, matte(0x7fb45e), x + Math.sin(k * 1.4 + 1.2) * size * .42, y + .012, z + Math.cos(k * 1.4 + 1.2) * size * .42, .018, .006, size * .8, parent).rotation.y = k * 1.4 + 1.2;
  if (flower) {
    const bloom = leafShape(THREE, kit, 'bloom');
    mesh(bloom, matte(flower), x, y + .03, z, .2, .16, .2, parent);
    mesh(bloom, matte(0xffffff), x, y + .05, z, .14, .22, .14, parent).rotation.y = .5;
    mesh(round, matte(0xf6d24a), x, y + .09, z, .045, .035, .045, parent);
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
    const sheet = mesh(leafShape(THREE, kit, 'heart'), matte(k % 2 ? 0x5f8f42 : 0x6fa04a), 0, length * .92, .08, size * .66, size * .74, size * .8, leaf);
    sheet.rotation.x = .25;
    mesh(box, matte(0xa5c274), 0, length * .9, .13, .03, size * 1.2, .02, leaf).rotation.x = .25;
    leaves.push(leaf);
  }
  // A stalk of round burrs with purple tops.
  for (const [lean, tall] of [[.16, 1.5], [-.22, 1.25]]) {
    const top = [Math.sin(lean) * size * tall, Math.cos(lean) * size * tall];
    mesh(box, matte(0x7d9a52), top[0] / 2, top[1] / 2, 0, .045, size * tall, .045, plant).rotation.z = -lean;
    for (const [dx, dy] of [[0, .06], [.12, -.1], [-.11, -.2]]) {
      mesh(round, matte(0x86964e), top[0] + dx, top[1] + dy, 0, .08, .08, .08, plant);
      mesh(kit.facet, matte(0xa65fb4), top[0] + dx, top[1] + dy + .085, 0, .06, .05, .06, plant);
    }
  }
  return { plant, leaves };
}

/** A clump of stems with round blooms (height about `h`). */
export function addFlowers(THREE, kit, parent, x, z, colors, { count = 7, spread = .35, h = .4, stem = 0x4f7d48 } = {}) {
  const { mesh, matte, box, round } = kit;
  for (let i = 0; i < count; i++) {
    const a = i * 2.4 + x, r = spread * (.35 + (i % 3) * .3), px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
    const height = h * (.75 + (i % 3) * .15);
    mesh(box, matte(stem), px, height / 2, pz, .025, height, .025, parent);
    mesh(leafShape(THREE, kit, 'bloom'), matte(colors[i % colors.length]), px, height, pz, .1, .09, .1, parent).rotation.set(.3 * Math.sin(a), a, .3 * Math.cos(a));
    mesh(round, matte(0xe8b23a), px, height + .012, pz, .028, .024, .028, parent);
  }
}

/** A mossy or bare rock (height about .7 × `size`). */
export function addStone(THREE, kit, parent, x, z, size, { moss = 0x6d8d58, stone = 0x8f8a80, y = 0, snow = false } = {}) {
  const { mesh, matte, round } = kit;
  mesh(leafShape(THREE, kit, 'lump'), matte(stone), x, y + size * .32, z, size, size * .68, size * .82, parent).rotation.y = x;
  if (moss) mesh(round, matte(moss), x, y + size * .66, z, size * .65, size * .1, size * .55, parent);
  if (snow) mesh(round, matte(0xf8fbff), x, y + size * .7, z, size * .75, size * .14, size * .62, parent);
}

/** A bush of a few faceted lumps, with optional dots of flowers or berries. */
export function addShrub(THREE, kit, parent, x, z, size, green, dots) {
  const { mesh, matte, round } = kit;
  for (let k = 0; k < 4; k++) {
    const a = k * 1.9 + x;
    mesh(leafShape(THREE, kit, 'lump'), matte(k % 2 ? green : 0x4a7a44), x + Math.cos(a) * size * .45, size * (.6 + (k % 2) * .3), z + Math.sin(a) * size * .45, size * .75, size * .65, size * .75, parent);
  }
  if (dots) for (let i = 0; i < 9; i++) {
    const a = i * 2.1 + z, y = size * (.5 + (i % 3) * .35);
    mesh(round, matte(dots[i % dots.length]), x + Math.cos(a) * size * .95, y, z + Math.sin(a) * size * .95, .07, .07, .07, parent);
  }
}

/** Gentle hills far away ([x, z, half width, height, half depth, colour]), one mesh whose faces vary in colour. */
export function addHills(THREE, kit, parent, hills) {
  const ball = kit.hillBall ??= new THREE.IcosahedronGeometry(1, 7), from = ball.attributes.position, positions = [], colors = [], tone = new THREE.Color();
  for (const [x, z, w, h, d, c] of hills) for (let i = 0; i < from.count; i += 3) {
    const corner = [0, 1, 2].map(k => [x + from.getX(i + k) * w, from.getY(i + k) * h - 1.2, z + from.getZ(i + k) * d]);
    if (corner.every(p => p[1] < -.3)) continue;
    for (const p of corner) positions.push(...p);
    const [cx, , cz] = corner[0];
    tone.set(c).multiplyScalar(.9 + .22 * (waves(cx * 1.7, cz * 1.7) - .5) + .12 * hash2(cx, cz) + .05);
    for (let k = 0; k < 3; k++) colors.push(tone.r, tone.g, tone.b);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const land = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  land.name = 'Hill scenery';
  parent.add(land);
  return land;
}

/** The height of those hills at (x, z), for whatever grows on them. */
export const hillHeight = (hills, x, z) => hills.reduce((top, [cx, cz, w, h, d]) => {
  const k = 1 - ((x - cx) / w) ** 2 - ((z - cz) / d) ** 2;
  return k > 0 ? Math.max(top, h * Math.sqrt(k) - 1.2) : top;
}, 0);

/** A wooden post-and-rail fence from (x0, z0) to (x1, z1). */
export function addFence(kit, parent, x0, z0, x1, z1, { color = 0x9a7a56, posts = 0 } = {}) {
  const { mesh, matte, box } = kit;
  const length = Math.hypot(x1 - x0, z1 - z0), yaw = Math.atan2(x1 - x0, z1 - z0), count = posts || Math.max(2, Math.round(length / 1.6) + 1);
  const wood = matte(color);
  for (let i = 0; i < count; i++) {
    const k = i / (count - 1);
    const px = x0 + (x1 - x0) * k, pz = z0 + (z1 - z0) * k, tip = .05 * Math.sin(px * 7 + pz * 3);
    mesh(box, wood, px, .5, pz, .14, 1.04, .14, parent).rotation.set(tip, yaw, tip);
    mesh(box, matte(0xb4966e), px, 1.03, pz, .18, .05, .18, parent).rotation.set(tip, yaw, tip);
  }
  for (const y of [.42, .82]) mesh(box, wood, (x0 + x1) / 2, y, (z0 + z1) / 2, .07, .1, length, parent).rotation.y = yaw;
}
