import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';

// The Monkey King's own plants (no other story uses these kinds): bamboo groves,
// peach trees in blossom and fruit, Chinese pines with flat tops, and flower beds.
const TAU = Math.PI * 2;

/**
 * Bamboo clumps at `clumps` ([x, z] each): green stalks with joints and leaf sprays,
 * all in one group (merged into a few draw calls). Returns the group.
 */
export function createBambooGrove(THREE, parent, kit, clumps, { name = 'Bamboo grove', tall = 1 } = {}) {
  const { mesh, matte, facet } = kit;
  const grove = addGroup(THREE, parent, name);
  const stalk = matte(0x7aa64a), stalk2 = matte(0x8cb85a), joint = matte(0x5f8a3a), leaves = matte(0x5a9a42), leaves2 = matte(0x77b552);
  const tube = new THREE.CylinderGeometry(.07, .09, 1, 6), ring = new THREE.CylinderGeometry(.095, .095, .06, 6);
  clumps.forEach(([cx, cz], c) => {
    for (let i = 0; i < 6; i++) {
      const a = i * 2.4 + c, x = cx + Math.cos(a) * .45 * (i % 3), z = cz + Math.sin(a) * .45 * (i % 3);
      const h = (4.2 + (i * 37 % 10) * .25) * tall, lean = i % 2 ? .05 : -.05;
      mesh(tube, i % 3 ? stalk : stalk2, x, h / 2, z, 1, h, 1, grove).rotation.z = lean;
      for (let j = 1; j < 5; j++) mesh(ring, joint, x - lean * h * j / 5, h * j / 5, z, 1, 1, 1, grove);
      for (let j = 0; j < 3; j++) mesh(facet, j % 2 ? leaves : leaves2, x - lean * h + Math.cos(a + j * 2) * .4, h - j * .5, z + Math.sin(a + j * 2) * .4, .5, .14, .26, grove).rotation.y = a + j;
    }
  });
  return grove;
}

/** The height a bamboo grove reaches at (x, z) (for camera clearance), 0 away from it. */
export const bambooHeight = (clumps, x, z, tall = 1) => (clumps.some(([cx, cz]) => Math.hypot(x - cx, z - cz) < 1.4) ? 6.6 * tall : 0);

/**
 * A peach tree at (x, z): a twisting trunk, a crown of pink blossom and round peaches.
 * Its tap reaction shakes the crown and drops one peach, which bounces on the ground
 * and pops back up into the tree (repeatable). `update(dt)` sways it.
 */
export function createPeachTree(THREE, parent, kit, x, z, { yaw = 0, scale = 1, name = 'Peach tree', ground = 0 } = {}) {
  const { mesh, matte, round } = kit;
  const bark = matte(0x6a4a34), pink = matte(0xf3a9bd), pink2 = matte(0xf8c6d2), leaf = matte(0x6fa84c), peach = matte(0xf6a46a), blush = matte(0xee7f6a);
  const object = addGroup(THREE, parent, name, x, ground, z, yaw);
  object.scale.setScalar(scale);
  mesh(new THREE.CylinderGeometry(.14, .22, 1.6, 6), bark, 0, .8, 0, 1, 1, 1, object).rotation.z = .12;
  mesh(new THREE.CylinderGeometry(.08, .12, 1, 6), bark, .3, 1.7, 0, 1, 1, 1, object).rotation.z = -.5;
  mesh(new THREE.CylinderGeometry(.07, .1, .9, 6), bark, -.25, 1.8, .1, 1, 1, 1, object).rotation.z = .6;
  const crown = addGroup(THREE, object, 'Peach crown', 0, 2.4, 0);
  for (const [px, py, pz, s, m] of [[0, 0, 0, 1, pink], [.7, -.1, .2, .75, pink2], [-.6, -.15, -.1, .8, pink], [.1, .4, -.4, .7, pink2],
    [-.2, .2, .5, .7, leaf], [.5, .25, -.3, .5, leaf]]) mesh(round, m, px, py, pz, s, s * .8, s, crown);
  const fruit = addGroup(THREE, crown, 'Peaches');
  for (let k = 0; k < 7; k++) {
    const a = k / 7 * TAU;
    mesh(round, k % 3 ? peach : blush, Math.cos(a) * .9, -.45 + (k % 2) * .3, Math.sin(a) * .9, .13, .13, .13, fruit);
  }
  // The peach that falls when the tree is tapped.
  const drop = addGroup(THREE, object, 'Falling peach', .7, 1.9, .5);
  mesh(round, peach, 0, 0, 0, .16, .16, .16, drop);
  mesh(round, leaf, .05, .15, 0, .07, .03, .04, drop);
  let sway = x + z, shake = 0, fall = -1;
  const tap = createTapReaction({ duration: 2.2, apply(p) { shake = pulse(p); fall = p; }, rest() { shake = 0; fall = -1; } });
  const tree = {
    object, crown, fruit, drop, busy: false,
    hit: createHitBox(THREE, object, { y: 2.2, radius: 1.4 }),
    onTap() { tap.trigger(); },
    update(dt) {
      sway += dt; tap.update(dt);
      tree.busy = tap.active;
      crown.rotation.z = .03 * Math.sin(sway * .8) + .06 * shake * Math.sin(sway * 5);
      fruit.position.y = .05 * shake * Math.sin(sway * 7);
      // Falls (0–.35), bounces twice (.35–.7), floats back up into the crown (.7–1).
      if (fall < 0) drop.position.y = 1.9;
      else if (fall < .35) drop.position.y = 1.9 - 1.76 * (fall / .35) ** 2;
      else if (fall < .7) drop.position.y = .14 + .35 * Math.abs(Math.sin((fall - .35) / .35 * TAU * .5 * 2)) * (1 - (fall - .35) / .35);
      else drop.position.y = .14 + 1.76 * ((fall - .7) / .3) ** 2;
    },
    reset() { sway = x + z; tap.reset(); crown.rotation.z = 0; fruit.position.y = 0; drop.position.y = 1.9; tree.busy = false; },
  };
  return tree;
}

/** A flat-topped Chinese pine leaning out from a rock: layered green pads on a crooked trunk. */
export function createPine(THREE, parent, kit, x, z, { yaw = 0, scale = 1, ground = 0, name = 'Pine' } = {}) {
  const { mesh, matte, round } = kit;
  const bark = matte(0x5a4030), green = matte(0x3f6e48), green2 = matte(0x527f50);
  const object = addGroup(THREE, parent, name, x, ground, z, yaw);
  object.scale.setScalar(scale);
  mesh(new THREE.CylinderGeometry(.14, .26, 2.2, 6), bark, 0, 1.1, 0, 1, 1, 1, object).rotation.z = .25;
  mesh(new THREE.CylinderGeometry(.1, .14, 1.6, 6), bark, -.6, 2.5, 0, 1, 1, 1, object).rotation.z = 1;
  mesh(new THREE.CylinderGeometry(.08, .12, 1.2, 6), bark, .2, 2.7, .1, 1, 1, 1, object).rotation.z = -.4;
  for (const [px, py, pz, s] of [[-1.3, 2.9, 0, 1], [.4, 3.3, .1, .9], [-.4, 3.7, -.2, .8], [.9, 2.6, .3, .6]]) {
    mesh(round, green, px, py, pz, s, .22, s * .8, object);
    mesh(round, green2, px, py + .14, pz, s * .7, .16, s * .55, object);
  }
  return object;
}

/** Wild flowers in little clusters (instanced: one draw call per colour). */
export function createFlowers(THREE, parent, spots, { name = 'Wild flowers', colors = [0xf6d24a, 0xf08ab0, 0xffffff, 0xb08ae8], y = 0 } = {}) {
  const group = addGroup(THREE, parent, name);
  const geometry = new THREE.IcosahedronGeometry(.09, 0), stem = new THREE.MeshLambertMaterial({ color: 0x5f9a3a, flatShading: true });
  const matrix = new THREE.Matrix4();
  colors.forEach((color, c) => {
    const list = spots.filter((_, i) => i % colors.length === c);
    const heads = new THREE.InstancedMesh(geometry, new THREE.MeshLambertMaterial({ color, flatShading: true }), list.length * 5);
    const stems = new THREE.InstancedMesh(new THREE.BoxGeometry(.02, .24, .02), stem, list.length * 5);
    let n = 0;
    list.forEach(([x, z], i) => {
      for (let k = 0; k < 5; k++, n++) {
        const a = k * 1.3 + i, r = .12 + (k % 3) * .1, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
        heads.setMatrixAt(n, matrix.makeTranslation(px, y + .24, pz));
        stems.setMatrixAt(n, matrix.makeTranslation(px, y + .12, pz));
      }
    });
    group.add(heads, stems);
  });
  return group;
}
