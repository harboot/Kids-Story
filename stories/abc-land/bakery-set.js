import { addGroup } from '../../core/geometry.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { around, place } from './layout.js';
import { createRandom } from './moon-base.js';

// Scene 8, the giant cake table (user, 2026-12-19: "meja kue raksasa. karakter utama
// setinggi gelas saja. semua objek besar"). The three friends have shrunk to the height
// of a drinking glass and stand in the middle of a round baker's table on a sunny
// morning. The figures keep their usual size (so every size rule still holds); the
// world is built about twelve times life size instead: a glass is as tall as the kid
// (1.85), a teacup 1.1, a teaspoon 2.2, the two-tier cake 3.6, a sugar cube .32.
//
// The table top is y = 0, a round of radius TABLE.radius round the camera, with a red
// and white checked cloth. Over its edge the kitchen is far below (the floor at
// FLOOR) and all round: the oven at 180°, the window with the morning sun at 120°, the
// fridge at 250°, the cuckoo clock at 300°, shelves of jars at 0°.
export const SCALE = 12;
export const TABLE = Object.freeze({ radius: 11, cloth: 2.2 });
export const FLOOR = -9;
export const ROOM = Object.freeze({ half: 32, ceiling: 30 });
export const BAKERY_SPOTS = Object.freeze({
  glass: around(3, 3.4),
  cake: around(55, 9),
  sugarBowl: around(104, 6.6),
  jello: around(118, 8.6),
  teapot: around(150, 7.8),
  cocoa: around(184, 6.8),
  honey: around(203, 6.8),
  spoons: around(228, 6.5),
  flour: around(234, 9.4),
  mouse: around(242, 9.3),
  alien: { ...around(250, 7.2), y: .6 },
  sprinkles: around(263, 8.2),
  cupcakes: around(292, 8.6),
  cup: around(305, 6.6),
  bowl: around(322, 7.8),
  croissants: [around(32, 7.2), around(9, 7.4)],
  // The cuckoo clock on the wall at 300° and the oven at 180°, across the kitchen.
  clock: { ...around(300, 36.9), y: 14 },
  oven: { x: 0, y: FLOOR, z: ROOM.half - 7 },
  window: { x: ROOM.half, y: 12, z: 18 },
});
// The big spoon the kid slides down in the opening: from the mixing bowl's rim to the cloth.
const bowl = BAKERY_SPOTS.bowl, foot = around(338, 4.6);
const toward = (() => { const dx = foot.x - bowl.x, dz = foot.z - bowl.z, d = Math.hypot(dx, dz); return [dx / d, dz / d]; })();
export const BOWL = Object.freeze({ radius: 1.55, height: 1.45 });
export const SLIDE = Object.freeze({
  top: { x: bowl.x + toward[0] * BOWL.radius, y: BOWL.height + .05, z: bowl.z + toward[1] * BOWL.radius },
  bottom: { x: foot.x, y: .12, z: foot.z },
});
// Tall things on the table the opening camera must keep clear of: [x, z, radius, top].
export const TABLE_PROPS = Object.freeze([
  [BAKERY_SPOTS.cake.x, BAKERY_SPOTS.cake.z, 2.3, 3.8],
  [BAKERY_SPOTS.teapot.x, BAKERY_SPOTS.teapot.z, 1.6, 3.1],
  [BAKERY_SPOTS.bowl.x, BAKERY_SPOTS.bowl.z, 1.7, 1.6],
  [BAKERY_SPOTS.flour.x, BAKERY_SPOTS.flour.z, 1.3, 2.6],
  [BAKERY_SPOTS.honey.x, BAKERY_SPOTS.honey.z, .8, 1.8],
]);

/** What the camera must stay above: the table top, or the kitchen floor past its edge. */
export function bakeryGround(x, z) {
  return Math.hypot(x, z) < TABLE.radius + .3 ? 0 : FLOOR;
}

/** The table: a round top with a red and white checked cloth hanging over the edge, on one pedestal. */
function createTable(THREE, scene, kit) {
  const { mesh, matte } = kit;
  const table = addGroup(THREE, scene, 'Cake table');
  const white = matte(0xfbf6ee), red = matte(0xe8494f), wood = matte(0x9a6a40);
  mesh(new THREE.CylinderGeometry(TABLE.radius, TABLE.radius, .3, 48), white, 0, -.15, 0, 1, 1, 1, table);
  // The checks: red squares wherever they fit inside the round.
  const cell = 1.6;
  for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) {
    if ((i + j) % 2 === 0) continue;
    const x = i * cell, z = j * cell;
    if (Math.hypot(Math.abs(x) + cell / 2, Math.abs(z) + cell / 2) > TABLE.radius - .2) continue;
    mesh(kit.box, red, x, .005, z, cell, .01, cell, table);
  }
  // The cloth hangs down over the edge with a red hem; the wooden pedestal goes to the floor.
  mesh(new THREE.CylinderGeometry(TABLE.radius + .06, TABLE.radius + .25, TABLE.cloth, 48, 1, true), white, 0, -TABLE.cloth / 2, 0, 1, 1, 1, table);
  mesh(new THREE.CylinderGeometry(TABLE.radius + .26, TABLE.radius + .28, .5, 48, 1, true), red, 0, -TABLE.cloth + .2, 0, 1, 1, 1, table);
  mesh(new THREE.CylinderGeometry(1.3, 1.7, -FLOOR - 1, 12), wood, 0, FLOOR / 2 - .5, 0, 1, 1, 1, table);
  mesh(new THREE.CylinderGeometry(5, 5.6, .8, 16), wood, 0, FLOOR + .4, 0, 1, 1, 1, table);
  return table;
}

/** The kitchen round the table: walls, a tiled floor far below, counters, the oven, window, fridge, shelves. */
function createKitchen(THREE, scene, kit) {
  const { mesh, matte, box, round } = kit;
  const kitchen = addGroup(THREE, scene, 'Kitchen');
  const H = ROOM.half, wallY = (FLOOR + ROOM.ceiling) / 2, wallH = ROOM.ceiling - FLOOR;
  const wall = matte(0xf6e6c8), tile = matte(0xd8eef0), cupboard = matte(0x7ac0b0), top = matte(0xe8d8c0), dark = matte(0x3a3a44);
  // Walls and ceiling (the camera sees their inside), and the floor's checked tiles.
  for (const [x, z, w, d] of [[0, -H, 2 * H, .5], [0, H, 2 * H, .5], [H, 0, .5, 2 * H], [-H, 0, .5, 2 * H]]) mesh(box, wall, x, wallY, z, w, wallH, d, kitchen);
  mesh(box, matte(0xfffaf0), 0, ROOM.ceiling, 0, 2 * H, .5, 2 * H, kitchen);
  mesh(box, matte(0xe8e0d0), 0, FLOOR - .25, 0, 2 * H, .5, 2 * H, kitchen);
  const floorDark = matte(0x8a6a8a);
  for (let i = -4; i < 4; i++) for (let j = -4; j < 4; j++) if ((i + j) % 2) mesh(box, floorDark, (i + .5) * 8, FLOOR + .01, (j + .5) * 8, 8, .02, 8, kitchen);
  // A tiled band behind the counters all round.
  for (const [x, z, w, d] of [[0, -H + .3, 2 * H, .1], [0, H - .3, 2 * H, .1], [H - .3, 0, .1, 2 * H], [-H + .3, 0, .1, 2 * H]]) mesh(box, tile, x, 5, z, w, 7, d, kitchen);
  // Counters along three walls (counter top at y 1.8, the table's height).
  const counter = (x, z, w, d) => {
    mesh(box, cupboard, x, (FLOOR + 1.4) / 2, z, w, 1.4 - FLOOR - .4, d, kitchen);
    mesh(box, top, x, 1.6, z, w + .4, .4, d + .4, kitchen);
  };
  counter(-17, H - 3.5, 28, 7);
  counter(17, H - 3.5, 28, 7);
  counter(H - 3.5, -4, 7, 30);
  counter(-12, -H + 3.5, 40, 7);
  // Upper cupboards on the back wall (0°) and open shelves of giant jars and plates.
  const jarColors = [0xf0a050, 0xe8e0f8, 0xf8d050, 0xc88a5a, 0x90d0a0];
  for (const [y, row] of [[10, 0], [15, 1]]) {
    mesh(box, matte(0xb08050), 0, y - .3, -H + 2, 26, .5, 3.2, kitchen);
    for (let k = 0; k < 6; k++) {
      const x = -11 + k * 4.3 + row * 1.6, c = jarColors[(k + row) % jarColors.length];
      mesh(new THREE.CylinderGeometry(1.2, 1.2, 3, 10), matte(c), x, y + 1.2, -H + 2, 1, 1, 1, kitchen);
      mesh(new THREE.CylinderGeometry(1.25, 1.25, .5, 10), matte(0xe84a4a), x, y + 2.9, -H + 2, 1, 1, 1, kitchen);
    }
  }
  for (const x of [-26, 20]) mesh(box, cupboard, x, 16, -H + 2, 10, 10, 4, kitchen);
  // Hanging utensils over the back counter: a ladle, a whisk and a spatula.
  for (const [x, len] of [[-24, 6], [-20, 5], [-16, 6.5]]) mesh(new THREE.CylinderGeometry(.18, .18, len, 6), matte(0xc8ccd8), x, 8 - len / 2 + 2, -H + 1, 1, 1, 1, kitchen);
  mesh(round, matte(0xc8ccd8), -24, 3.6, -H + 1, 1, .7, 1, kitchen);
  mesh(new THREE.SphereGeometry(1, 8, 6), matte(0xd8dce6), -20, 4.4, -H + 1, .9, 1.6, .9, kitchen);
  mesh(box, matte(0x3a3a44), -16, 3.4, -H + 1, 1.8, 2.2, .2, kitchen);

  // The window at 120° on the right wall, with blue sky, a cloud and a flower pot.
  const win = BAKERY_SPOTS.window;
  const frame = addGroup(THREE, kitchen, 'Kitchen window', win.x - .4, win.y, win.z);
  mesh(box, matte(0x9ad8ff), 0, 0, 0, .1, 12, 14, frame);
  mesh(round, matte(0xffffff), -.05, 2.5, 2, .1, 1.5, 3, frame);
  mesh(round, matte(0xffffff), -.05, 2.8, -.5, .1, 1.2, 2.2, frame);
  mesh(round, new THREE.MeshBasicMaterial({ color: 0xfff4b0, fog: false }), -.06, 4, -4.5, .1, 1.4, 1.4, frame);
  for (const [y, h, w] of [[0, 12.8, .8], [6.2, .8, 14.8], [-6.2, .8, 14.8]]) mesh(box, matte(0xfffaf0), -.2, y, 0, .6, h, w, frame);
  mesh(box, matte(0xfffaf0), -.2, 0, 0, .5, 12.8, .6, frame);
  mesh(box, matte(0xfffaf0), -.2, 0, 0, .5, .6, 14.8, frame);
  mesh(new THREE.CylinderGeometry(1.2, .9, 1.8, 8), matte(0xd86a3a), -2.4, -5.3, 3.5, 1, 1, 1, frame);
  for (let k = 0; k < 5; k++) mesh(round, matte(k % 2 ? 0xff7aa8 : 0xffd23a), -2.4 + Math.sin(k * 1.3) * .6, -3.6 + (k % 2) * .5, 3.5 + Math.cos(k * 1.3) * .8, .5, .5, .5, frame);
  mesh(new THREE.CylinderGeometry(.1, .1, 2, 4), matte(0x3a8a3a), -2.4, -4.4, 3.5, 1, 1, 1, frame);

  // The oven in the back counter at 180°: a glowing window, a handle, knobs and a hood above.
  const oven = addGroup(THREE, kitchen, 'Oven', BAKERY_SPOTS.oven.x, 0, BAKERY_SPOTS.oven.z);
  mesh(box, matte(0xe8e8ee), 0, (FLOOR + 1.8) / 2, .3, 12, 1.8 - FLOOR, 7.2, oven);
  mesh(box, dark, 0, 1.95, .3, 12.2, .3, 7.4, oven);
  const ovenWindow = new THREE.MeshLambertMaterial({ color: 0xffa040, emissive: 0x9a4a10, flatShading: true });
  const glass = mesh(box, ovenWindow, 0, -4, -3.33, 7, 4, .1, oven);
  glass.name = 'Oven window';
  mesh(box, dark, 0, -4, -3.36, 8, 5, .05, oven);
  mesh(new THREE.CylinderGeometry(.25, .25, 8, 8), matte(0xc8ccd8), 0, -.9, -3.8, 1, 1, 1, oven).rotation.z = Math.PI / 2;
  for (const x of [-4, -1.4, 1.4, 4]) mesh(new THREE.CylinderGeometry(.45, .45, .4, 10), dark, x, .8, -3.4, 1, 1, 1, oven).rotation.x = Math.PI / 2;
  mesh(box, matte(0xc8ccd8), 0, 15, 1.5, 14, 3, 6, oven);
  mesh(box, matte(0xc8ccd8), 0, 22, 2.8, 5, 12, 3, oven);
  // A cake tin cooling on the stovetop.
  mesh(new THREE.CylinderGeometry(2, 2, 1.2, 14), matte(0x8a8a98), -3, 2.7, 1, 1, 1, 1, oven);
  mesh(new THREE.CylinderGeometry(1.9, 1.9, .3, 14), matte(0xc88a4a), -3, 3.3, 1, 1, 1, 1, oven);

  // The fridge at 250° on the left wall, with fruit magnets.
  const fridge = place(addGroup(THREE, kitchen, 'Fridge'), { x: -H + 4, y: FLOOR, z: 12, yaw: Math.PI / 2 });
  mesh(box, matte(0xbfe0f0), 0, 15, 0, 14, 30, 7.5, fridge);
  mesh(box, matte(0xc8d0dc), 0, 18, 3.8, 13.6, .2, .1, fridge);
  mesh(box, matte(0xa8b0c0), -5.5, 22, 3.9, .6, 6, .5, fridge);
  mesh(box, matte(0xa8b0c0), -5.5, 12, 3.9, .6, 6, .5, fridge);
  for (const [x, y, c] of [[2, 16, 0xe8343a], [3.6, 14, 0xffd23a], [1, 12.4, 0x3ac85a]]) mesh(round, matte(c), x, y, 3.9, .7, .7, .3, fridge);

  // The cuckoo clock's wooden house (its face, hands and bird are in bakery-life.js).
  return { kitchen, ovenWindow };
}

/** A soft sunbeam from the window across the table, with flour dust floating in it. */
function createSunbeam(THREE, scene, kit) {
  const win = BAKERY_SPOTS.window, end = around(112, 6.5);
  const from = new THREE.Vector3(win.x - 1, win.y, win.z), to = new THREE.Vector3(end.x, .05, end.z);
  const length = from.distanceTo(to);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 5.5, length, 8, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xfff0b8, transparent: true, opacity: .12, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
  beam.name = 'Sunbeam';
  beam.position.copy(from).add(to).multiplyScalar(.5);
  beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), to.clone().sub(from).normalize());
  scene.add(beam);
  // Flour dust: specks drifting slowly in the light near the table.
  const random = createRandom(83);
  const dustMaterial = new THREE.MeshBasicMaterial({ color: 0xfffbe8, fog: false });
  const dust = Array.from({ length: 16 }, (_, i) => {
    const t = .65 + random() * .33, p = from.clone().lerp(to, t);
    const speck = kit.mesh(kit.facet, dustMaterial, p.x + (random() - .5) * 3, p.y + (random() - .5) * 2, p.z + (random() - .5) * 3, .05, .05, .05, scene);
    speck.name = `Flour dust ${i + 1}`;
    return { speck, home: speck.position.clone(), phase: random() * 6 };
  });
  return { beam, dust };
}

/** A croissant lying on the cloth (a curved row of plump rolls). */
export function addCroissant(THREE, kit, parent, spot, size = 1) {
  const croissant = place(addGroup(THREE, parent, 'Croissant'), spot);
  croissant.scale.setScalar(size);
  const crust = kit.matte(0xd8943a), light = kit.matte(0xf0c070);
  for (let k = -2; k <= 2; k++) {
    const a = k * .42, r = 1 - Math.abs(k) * .17;
    kit.mesh(kit.round, k % 2 ? light : crust, Math.sin(a) * 1.1, .42 * r, -Math.cos(a) * 1.1 + 1.1, .45 * r, .42 * r, .5 * r, croissant).rotation.y = a;
  }
  return croissant;
}

/** A sugar cube (a slightly rounded white box) on the cloth. */
export function addSugarCube(THREE, kit, parent, x, y, z, turn = 0, size = .32) {
  const cube = kit.mesh(kit.box, kit.matte(0xfdfcf6), x, y + size / 2, z, size, size, size, parent);
  cube.rotation.y = turn;
  return cube;
}

/** Plain things on the table: crumbs, sugar cubes, croissants, plates, the mixing bowl and the slide spoon. */
function createTableTop(THREE, scene, kit) {
  const { mesh, matte, round, box } = kit;
  const top = addGroup(THREE, scene, 'Table things');
  const random = createRandom(29);
  // Crumbs and sugar cubes scattered over the cloth, kept off the walking paths and the numbers.
  const crumb = matte(0xc89058);
  for (let i = 0; i < 26; i++) {
    const a = random() * 360, d = 2.5 + random() * 8;
    const spot = around(a, d);
    const s = .08 + random() * .12;
    mesh(kit.facet, crumb, spot.x, s * .6, spot.z, s, s * .7, s, top).rotation.y = random() * 3;
  }
  for (const [a, d] of [[350, 5.8], [12, 4.4], [70, 5.6], [128, 5], [198, 4.6], [268, 5.2], [42, 4.5]]) {
    const spot = around(a, d);
    addSugarCube(THREE, kit, top, spot.x, 0, spot.z, random() * 2);
  }
  for (const spot of BAKERY_SPOTS.croissants) addCroissant(THREE, kit, top, spot, .9);
  // A little bread roll beside the croissants, and a small plate.
  const roll = around(24, 8.2);
  mesh(round, matte(0xc8843a), roll.x, .45, roll.z, .7, .5, .55, top);
  const plate = around(196, 9.2);
  mesh(new THREE.CylinderGeometry(1.6, 1.2, .14, 20), matte(0xffffff), plate.x, .07, plate.z, 1, 1, 1, top);
  // The mixing bowl with batter, and the big spoon leaning on its rim (the kid's slide).
  const b = BAKERY_SPOTS.bowl;
  const bowlGroup = place(addGroup(THREE, top, 'Mixing bowl'), b);
  mesh(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), matte(0x6ab0e8), 0, BOWL.height, 0, BOWL.radius, BOWL.height, BOWL.radius, bowlGroup);
  mesh(new THREE.TorusGeometry(BOWL.radius, .07, 4, 20), matte(0x4a90d0), 0, BOWL.height, 0, 1, 1, 1, bowlGroup).rotation.x = Math.PI / 2;
  mesh(new THREE.CylinderGeometry(BOWL.radius - .1, BOWL.radius - .1, .05, 20), matte(0xf6dca0), 0, BOWL.height - .25, 0, 1, 1, 1, bowlGroup);
  const s = SLIDE, spoon = matte(0xd0d4de);
  const from = new THREE.Vector3(s.top.x, s.top.y, s.top.z), to = new THREE.Vector3(s.bottom.x, s.bottom.y, s.bottom.z);
  const handle = mesh(new THREE.CylinderGeometry(.09, .12, from.distanceTo(to), 6), spoon, (from.x + to.x) / 2, (from.y + to.y) / 2, (from.z + to.z) / 2, 1, 1, 1, top);
  handle.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
  const dir = to.clone().sub(from).setY(0).normalize();
  const head = mesh(round, spoon, to.x + dir.x * .45, .12, to.z + dir.z * .45, .42, .1, .55, top);
  head.rotation.y = Math.atan2(dir.x, dir.z);
  // The tipped-over teacup the robot rolls out of, with its saucer.
  const c = BAKERY_SPOTS.cup;
  const cup = place(addGroup(THREE, top, 'Tipped cup'), { ...c, yaw: c.yaw + .9 });
  const cupBody = mesh(new THREE.CylinderGeometry(.6, .45, 1.1, 14, 1, true), matte(0xfff6f8), 0, .58, 0, 1, 1, 1, cup);
  cupBody.rotation.x = Math.PI / 2;
  cupBody.material.side = THREE.DoubleSide;
  mesh(new THREE.CylinderGeometry(.45, .45, .04, 14), matte(0xfff6f8), 0, .58, -.55, 1, 1, 1, cup).rotation.x = Math.PI / 2;
  mesh(new THREE.TorusGeometry(.6, .05, 4, 16), matte(0xff7aa8), 0, .58, .55, 1, 1, 1, cup);
  mesh(new THREE.TorusGeometry(.28, .07, 4, 10), matte(0xfff6f8), .62, .9, 0, 1, 1, 1, cup).rotation.y = Math.PI / 2;
  mesh(new THREE.CylinderGeometry(1, .8, .1, 16), matte(0xff9ac0), -1.1, .05, -.3, 1, 1, 1, cup);
  void box;
  return { top };
}

export function createBakerySet(THREE, scene, kit) {
  const lights = setupSceneLighting(THREE, scene, {
    sky: 0xf6e6c8, fog: [55, 115], fogColor: 0xf6e6c8,
    hemisphere: [0xfff6e4, 0xb08a6a, 2.1],
    sun: { color: 0xfff0cc, intensity: 1.9, position: [12, 14, 8] },
  });
  createTable(THREE, scene, kit);
  const { ovenWindow } = createKitchen(THREE, scene, kit);
  const { dust } = createSunbeam(THREE, scene, kit);
  createTableTop(THREE, scene, kit);
  const ovenIdle = ovenWindow.emissive.clone();
  return { lights, ovenWindow, ovenIdle,
    update(time) {
      dust.forEach(({ speck, home, phase }) => {
        speck.position.set(home.x + .4 * Math.sin(time * .23 + phase), home.y + .5 * Math.sin(time * .17 + phase * 2), home.z + .4 * Math.cos(time * .19 + phase));
      });
    },
  };
}
