import { addGroup } from '../../core/geometry.js';

// The tall tower in the forest clearing (scenes 2, 4 and 7): a round stone tower with
// no door and no stairs, one window at the top facing +z, and a steep slate roof. The
// clearing is ringed by tall pines (this story's own tree), with mossy rocks, a ring of
// mushrooms, a nest in a dead tree and a squirrel on a stump.
export const TOWER = Object.freeze({
  x: 0, z: -1, radius: 1.6, height: 7.6, roomRadius: 1.95, sill: 8.25, lintel: 9.95, top: 10.3,
  nest: { x: -5.6, z: 3.2 }, stump: { x: 5.2, z: 3.6 }, mushrooms: { x: -3.6, z: -4.6 },
});
const T = TOWER;
// Pines stand outside the camera's orbit (about 12.5) and its portrait step back, so it never passes through them.
export const PINES = Object.freeze(Array.from({ length: 30 }, (_, i) => {
  const a = i * 2.39996, r = 21.5 + (i % 5) * 2.6;
  return [Math.sin(a) * r, Math.cos(a) * r - 1, 6.5 + (i % 4) * 1.4];
}));

/** The height the camera must clear at (x, z). */
export function towerGround(x, z) {
  if (Math.hypot(x - T.x, z - T.z) < T.roomRadius + .6) return T.top + 3.2;
  for (const [px, pz, h] of PINES) if (Math.hypot(x - px, z - pz) < 2.2) return h + 1;
  if (Math.hypot(x - T.nest.x, z - T.nest.z) < 1.2) return 4.6;
  if (Math.hypot(x - T.stump.x, z - T.stump.z) < .9) return 1.2;
  return .2;
}

function addPine(kit, shapes, parent, x, z, h, shade) {
  const { mesh, matte } = kit;
  mesh(shapes.cylinder(.14, .26), matte(0x5c4434), x, h * .14, z, 1, h * .28, 1, parent);
  const greens = [matte(0x2f5a45), matte(0x386650), matte(0x2a4f3d)];
  for (let k = 0; k < 4; k++) {
    const w = (1.7 - k * .32) * (h / 8);
    mesh(shapes.cone, greens[(k + shade) % 3], x, h * (.3 + k * .17), z, w, h * .3, w, parent);
  }
}

/**
 * Builds the clearing and the tower. `palette` sets the grass and stone tints of the
 * time of day; `rapunzelWindow` adds the warm light inside the window.
 */
export function createTowerClearing(THREE, scene, kit, { grass = 0x7f9c66, moss = 0x6d8d58, windowLight = 0xffe0a0 } = {}) {
  const { mesh, matte, box, round, facet } = kit;
  const cylinders = new Map();
  const shapes = {
    cone: new THREE.ConeGeometry(1, 1, 8),
    cylinder: (top, bottom) => {
      const key = `${top}/${bottom}`;
      if (!cylinders.has(key)) cylinders.set(key, new THREE.CylinderGeometry(top, bottom, 1, 9));
      return cylinders.get(key);
    },
  };
  const land = addGroup(THREE, scene, 'Forest clearing');
  mesh(box, matte(grass), 0, -.19, 0, 100, .35, 100, land);
  for (let i = 0; i < 18; i++) {
    const a = i * 1.9, r = 4 + (i % 6) * 1.6;
    mesh(round, matte(i % 2 ? moss : 0x8aa86c), Math.sin(a) * r, -.02, Math.cos(a) * r - 1, .9, .06, .7, land);
  }
  // Mossy boulders, ferns and flowers round the clearing.
  for (let i = 0; i < 9; i++) {
    const a = i * .7 + .4, r = 9 + (i % 3) * 1.2;
    mesh(facet, matte(i % 2 ? 0x8b8a84 : 0x9a978e), Math.sin(a) * r, .25, Math.cos(a) * r - 1, .7 + (i % 3) * .2, .5, .6, land);
    mesh(round, matte(moss), Math.sin(a) * r, .52, Math.cos(a) * r - 1, .45, .12, .4, land);
  }
  for (let i = 0; i < 24; i++) {
    const a = i * 2.6, r = 5 + (i % 7) * 1.1;
    const x = Math.sin(a) * r, z = Math.cos(a) * r - 1;
    if (i % 3) mesh(facet, matte(0x4f7d48), x, .25, z, .12, .4, .32, land).rotation.y = a;
    else mesh(round, matte([0xf2e6a8, 0xd9a0d6, 0xffffff][i % 3 === 0 ? (i / 3) % 3 : 0]), x, .12, z, .09, .07, .09, land);
  }

  // The tower: a tapered stone shaft, string courses, and a wider room at the top
  // whose wall is a ring of blocks with one gap for the window.
  const tower = addGroup(THREE, scene, 'Stone tower', T.x, 0, T.z);
  const stoneA = matte(0xa49d92), stoneB = matte(0x8f897f), trim = matte(0x7a746b);
  mesh(new THREE.CylinderGeometry(T.radius * .92, T.radius, T.height, 12), stoneA, 0, T.height / 2, 0, 1, 1, 1, tower);
  for (let i = 0; i < 26; i++) {
    const a = i * 2.2, y = .5 + (i * .29) % (T.height - .8);
    mesh(box, stoneB, Math.sin(a) * (T.radius - .02), y, Math.cos(a) * (T.radius - .02), .42, .24, .1, tower).rotation.y = a;
  }
  for (const y of [2.5, 5.2]) mesh(new THREE.CylinderGeometry(T.radius * .97, T.radius * .99, .16, 12), trim, 0, y, 0, 1, 1, 1, tower);
  mesh(new THREE.CylinderGeometry(T.roomRadius, T.radius * .92, .7, 12), trim, 0, T.height + .05, 0, 1, 1, 1, tower);
  const segments = 14, gap = .5;
  for (let i = 0; i < segments; i++) {
    const a = (i + .5) / segments * Math.PI * 2;
    const front = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < gap;
    const width = 2 * Math.PI * T.roomRadius / segments + .02;
    const r = T.roomRadius - .12;
    if (front) {
      mesh(box, stoneA, Math.sin(a) * r, T.height + .65, Math.cos(a) * r, width, .6, .26, tower).rotation.y = a;
      mesh(box, stoneA, Math.sin(a) * r, T.lintel + .05, Math.cos(a) * r, width, .3, .26, tower).rotation.y = a;
    } else {
      mesh(box, i % 2 ? stoneA : stoneB, Math.sin(a) * r, (T.height + .35 + T.top) / 2, Math.cos(a) * r, width, T.top - T.height - .35, .26, tower).rotation.y = a;
    }
  }
  // Window frame: a sill, a pointed arch and a flower box.
  mesh(box, trim, 0, T.sill - .05, T.roomRadius - .02, 1.15, .12, .42, tower);
  mesh(new THREE.ConeGeometry(.7, .5, 4), trim, 0, T.lintel + .4, T.roomRadius - .1, 1, 1, .4, tower).rotation.y = Math.PI / 4;
  mesh(box, matte(0x7a5a3e), .62, T.sill - .2, T.roomRadius + .12, .4, .2, .22, tower);
  for (let i = 0; i < 4; i++) mesh(round, matte(i % 2 ? 0xe86a7a : 0xf2d060), .5 + i * .08, T.sill - .04, T.roomRadius + .14, .06, .06, .06, tower);
  // The warm room behind the window (dark walls and a lamp glow).
  mesh(new THREE.CylinderGeometry(T.roomRadius - .3, T.roomRadius - .3, .1, 12), matte(0x6a5444), 0, T.height + .38, 0, 1, 1, 1, tower);
  mesh(box, new THREE.MeshBasicMaterial({ color: windowLight }), 0, T.sill + .8, -T.roomRadius + .5, .9, 1.2, .05, tower);
  // Roof: a wide eave and a tall slate cone with a little flag.
  mesh(new THREE.CylinderGeometry(T.roomRadius + .35, T.roomRadius + .35, .18, 12), matte(0x4c4760), 0, T.top + .08, 0, 1, 1, 1, tower);
  mesh(new THREE.ConeGeometry(T.roomRadius + .45, 3.2, 12), matte(0x5a5476), 0, T.top + 1.75, 0, 1, 1, 1, tower);
  mesh(box, matte(0x3a3530), 0, T.top + 3.6, 0, .05, .8, .05, tower);
  const flag = addGroup(THREE, tower, 'Tower flag', 0, T.top + 3.85, 0);
  mesh(box, matte(0xc8524a), .2, 0, 0, .4, .22, .02, flag);
  // Ivy climbs one side (never near the window).
  for (let i = 0; i < 14; i++) {
    const a = 2.3 + Math.sin(i * 1.3) * .25;
    mesh(round, matte(i % 2 ? 0x4b7a40 : 0x3e6a37), Math.sin(a) * (T.radius + .02), .4 + i * .42, Math.cos(a) * (T.radius + .02), .32, .3, .14, tower);
  }

  // Pines all round.
  const forest = addGroup(THREE, scene, 'Pine forest');
  PINES.forEach(([x, z, h], i) => addPine(kit, shapes, forest, x, z, h, i));

  // A dead tree with a nest of chicks.
  const nestTree = addGroup(THREE, scene, 'Nest tree', T.nest.x, 0, T.nest.z);
  mesh(shapes.cylinder(.16, .3), matte(0x6a5444), 0, 1.8, 0, 1, 3.6, 1, nestTree);
  mesh(box, matte(0x6a5444), .4, 3.2, 0, .9, .12, .12, nestTree).rotation.z = .5;
  const nest = addGroup(THREE, nestTree, 'Bird nest', .7, 3.5, 0);
  mesh(new THREE.CylinderGeometry(.32, .22, .18, 9), matte(0x8a6a44), 0, 0, 0, 1, 1, 1, nest);
  const chicks = [-1, 0, 1].map(k => {
    const chick = addGroup(THREE, nest, 'Chick', k * .13, .05, 0);
    mesh(round, matte(0xf2d56a), 0, .06, 0, .08, .08, .08, chick);
    mesh(facet, matte(0xe08a3a), 0, .07, .08, .025, .02, .04, chick);
    return chick;
  });

  // A stump with a squirrel.
  const stump = addGroup(THREE, scene, 'Tree stump', T.stump.x, 0, T.stump.z);
  mesh(shapes.cylinder(.45, .55), matte(0x7a5a40), 0, .3, 0, 1, .6, 1, stump);
  mesh(new THREE.CylinderGeometry(.43, .43, .02, 9), matte(0xc9a36e), 0, .61, 0, 1, 1, 1, stump);
  const squirrel = addGroup(THREE, stump, 'Squirrel', 0, .62, 0, -.6);
  const red = matte(0xb8642e);
  const squirrelBody = addGroup(THREE, squirrel, 'Squirrel body');
  mesh(round, red, 0, .2, 0, .13, .2, .13, squirrelBody);
  mesh(round, red, 0, .42, .05, .1, .1, .1, squirrelBody);
  for (const side of [-1, 1]) mesh(new THREE.ConeGeometry(.03, .08, 4), red, side * .05, .52, .04, 1, 1, 1, squirrelBody);
  const squirrelTail = addGroup(THREE, squirrel, 'Squirrel tail', 0, .12, -.12);
  mesh(round, matte(0xc8743a), 0, .25, -.05, .11, .3, .09, squirrelTail);
  const acorn = addGroup(THREE, squirrelBody, 'Acorn', 0, .3, .14);
  mesh(round, matte(0x9a6a34), 0, 0, 0, .04, .05, .04, acorn);

  // A ring of red-capped mushrooms.
  const ring = addGroup(THREE, scene, 'Mushroom ring', T.mushrooms.x, 0, T.mushrooms.z);
  const caps = [];
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * Math.PI * 2;
    const shroom = addGroup(THREE, ring, 'Mushroom', Math.cos(a) * .8, 0, Math.sin(a) * .8);
    mesh(shapes.cylinder(.05, .07), matte(0xf1e8d4), 0, .15, 0, 1, .3, 1, shroom);
    mesh(new THREE.SphereGeometry(.17, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), matte(i % 2 ? 0xd24a3c : 0xe0663c), 0, .28, 0, 1, .8, 1, shroom);
    caps.push(shroom);
  }
  return { tower, flag, nestTree, nest, chicks, stump, squirrel, squirrelBody, squirrelTail, ring, caps };
}

/**
 * Rapunzel's braid: a chain of golden plaits that hangs from her head over the window
 * sill and down the tower. `setLength(metres)` lets it down (0 is coiled up), and
 * `sway(angle)` swings the hanging part. Parent it to Rapunzel's root at the window.
 */
export function createBraid(THREE, kit, parent, { from, sill, ground, links = 30 }) {
  const { mesh, matte, round } = kit;
  const gold = matte(0xe8b84f), light = matte(0xf3cf6e), ribbon = matte(0x6f9a58);
  const braid = addGroup(THREE, parent, 'Golden braid');
  // The short piece from her head to the sill never moves.
  const top = Math.hypot(sill[1] - from[1], sill[2] - from[2]);
  const neck = addGroup(THREE, braid, 'Braid over the sill', ...from);
  neck.rotation.x = Math.atan2(-(sill[2] - from[2]), -(sill[1] - from[1]));
  for (let i = 0; i < 4; i++) mesh(round, i % 2 ? light : gold, 0, -(i + .5) * top / 4, 0, .07, top / 7, .07, neck);
  const hang = addGroup(THREE, braid, 'Hanging braid', ...sill);
  const drop = sill[1] - ground, step = drop / links;
  const plaits = [];
  for (let i = 0; i < links; i++) {
    const plait = addGroup(THREE, hang, 'Braid link', 0, -(i + .5) * step, 0);
    mesh(round, i % 2 ? light : gold, i % 2 ? .025 : -.025, 0, 0, .1, step * .64, .095, plait);
    if (i === links - 1) mesh(round, ribbon, 0, -step * .45, 0, .08, .05, .08, plait);
    plaits.push(plait);
  }
  let shown = links;
  return {
    braid, hang, plaits, length: drop,
    setLength(metres) {
      const count = Math.max(0, Math.min(links, Math.round(metres / step)));
      if (count === shown) return;
      shown = count;
      plaits.forEach((plait, i) => { plait.visible = i < count; });
    },
    sway(angleX, angleZ = 0) { hang.rotation.set(angleX, 0, angleZ); },
  };
}
