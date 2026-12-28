import { addGroup } from '../../core/geometry.js';

// Scene 5's set: inside the old woman's cottage on a rainy autumn night. One warm room
// (x ±6, z ±5): the fireplace with its fire in the north wall, the rain-streaked window
// beside it, an open entrance in the west wall, a rocking chair by the fire, a rag rug,
// the hen's basket, a table with a teapot and a lamp, a dresser with plates, hanging
// herbs and onions, beams overhead. The room is a little larger than the cottage looks
// from outside so the camera can stand inside and turn in place.
export const ROOM = Object.freeze({
  w: 12, d: 10, h: 5.2,
  fire: { x: -.4, z: -4.7 },
  window: { x: 3.2, z: -4.98, w: 2, h: 1.7, sill: .9 },
  door: { x: -5.98, z: 1.5, w: 1.6, h: 3 },
  chair: { x: -2.6, z: -2.7, yaw: .75 },
  basket: { x: 3.4, z: 2.2 }, // the hen's basket, out of the camera's way between the window and the entrance
  rug: { x: -.4, z: -1.8 },
  table: { x: -4, z: 3.8 },
  dresser: { x: 5.5, z: -1 },
  bed: { x: -4.4, z: -3.9 },
});
const R = ROOM;

/** The height the camera must clear at (x, z): the walls (it never leaves the room) and the furniture. */
export function cottageGround(x, z) {
  if (Math.abs(x) > R.w / 2 - .7 || Math.abs(z) > R.d / 2 - .7) return 9;
  if (Math.hypot(x - R.chair.x, z - R.chair.z) < 1.4) return 2.6;
  if (Math.abs(x - R.table.x) < 1.4 && Math.abs(z - R.table.z) < 1.1) return 1.5;
  if (Math.abs(x - R.dresser.x) < .9 && Math.abs(z - R.dresser.z) < 1.8) return 4;
  if (Math.abs(x - R.fire.x) < 1.8 && z < R.fire.z + 1.4) return 5;
  if (Math.hypot(x - R.bed.x, z - R.bed.z) < 1.8) return 1.4;
  return .1;
}

export function createCottageRoom(THREE, scene, kit) {
  const { mesh, matte, box, round, facet } = kit;
  const room = addGroup(THREE, scene, 'Cottage room');
  // Floorboards, plastered walls with a wooden skirting, and dark beams overhead.
  for (let i = 0; i < 12; i++) mesh(box, matte(i % 2 ? 0x9a7656 : 0x8a684a), -5.5 + i, -.05, 0, .98, .1, R.d, room);
  const plaster = matte(0xe8d6b4), wood = matte(0x6a4a34);
  const W = R.w / 2, D = R.d / 2;
  // The north wall has the fireplace and the window cut into it.
  const win = R.window;
  mesh(box, plaster, -3.5, R.h / 2, -D, 5, R.h, .3, room);
  mesh(box, plaster, (win.x + win.w / 2 + W) / 2, R.h / 2, -D, W - win.x - win.w / 2, R.h, .3, room);
  mesh(box, plaster, win.x, win.sill / 2, -D, win.w, win.sill, .3, room);
  mesh(box, plaster, win.x, (win.sill + win.h + R.h) / 2, -D, win.w, R.h - win.sill - win.h, .3, room);
  mesh(box, plaster, (-1 + win.x - win.w / 2) / 2, R.h / 2, -D, win.x - win.w / 2 + 1, R.h, .3, room);
  mesh(box, plaster, 0, R.h / 2, D, R.w, R.h, .3, room);
  mesh(box, plaster, W, R.h / 2, 0, .3, R.h, R.d, room);
  // The west wall with the doorway.
  const door = R.door;
  mesh(box, plaster, -W, R.h / 2, (door.z - door.w / 2 - D) / 2, .3, R.h, door.z - door.w / 2 + D, room);
  mesh(box, plaster, -W, R.h / 2, (door.z + door.w / 2 + D) / 2, .3, R.h, D - door.z - door.w / 2, room);
  mesh(box, plaster, -W, (door.h + R.h) / 2, door.z, .3, R.h - door.h, door.w, room);
  for (const [x, z, w, d] of [[0, -D + .17, R.w, .06], [0, D - .17, R.w, .06], [W - .17, 0, .06, R.d], [-W + .17, 0, .06, R.d]])
    mesh(box, wood, x, .15, z, w, .3, d, room);
  mesh(box, matte(0x4a3424), 0, R.h, 0, R.w, .2, R.d, room);
  for (let i = 0; i < 5; i++) mesh(box, wood, -4.8 + i * 2.4, R.h - .25, 0, .3, .3, R.d, room);
  // The night outside: dark blue behind the window and the entrance.
  const night = new THREE.MeshBasicMaterial({ color: 0x24304a });
  mesh(box, night, win.x, win.sill + win.h / 2, -D - .4, win.w + 1, win.h + 1, .05, room);
  mesh(box, night, -W - .4, door.h / 2, door.z, .05, door.h + .5, door.w + 1, room);
  // The window frame and its cross bars, a sill with a pot of geranium.
  for (const [x, y, w, h] of [[win.x, win.sill, win.w + .2, .14], [win.x, win.sill + win.h, win.w + .2, .14], [win.x - win.w / 2, win.sill + win.h / 2, .14, win.h], [win.x + win.w / 2, win.sill + win.h / 2, .14, win.h], [win.x, win.sill + win.h / 2, .06, win.h], [win.x, win.sill + win.h / 2, win.w, .06]])
    mesh(box, wood, x, y, -D + .16, w, h, .12, room);
  mesh(box, wood, win.x, win.sill + .02, -D + .35, win.w + .4, .08, .4, room);
  mesh(new THREE.CylinderGeometry(.16, .12, .26, 8), matte(0xb8603a), win.x + .6, win.sill + .19, -D + .35, 1, 1, 1, room);
  mesh(round, matte(0x5d8a42), win.x + .6, win.sill + .45, -D + .35, .22, .16, .2, room);
  for (let i = 0; i < 4; i++) mesh(round, matte(0xe8403a), win.x + .45 + i * .1, win.sill + .58, -D + .35 + (i % 2) * .08, .06, .05, .06, room);
  // Timber trim around the open entrance.
  for (const dz of [-1, 1]) mesh(box, wood, -W + .16, door.h / 2, door.z + dz * door.w / 2, .14, door.h, .14, room);
  mesh(box, wood, -W + .16, door.h, door.z, .14, .16, door.w + .14, room);

  // The fireplace: a stone hearth, a chimney breast, the fire and a kettle on a hook.
  const F = R.fire;
  const stone = matte(0x9a958a), dark = matte(0x3a302a);
  mesh(box, stone, F.x, 2.6, F.z + .05, 3, 5.2, .7, room);
  mesh(box, dark, F.x, .8, F.z + .38, 1.6, 1.5, .1, room);
  mesh(box, stone, F.x, 1.7, F.z + .55, 2.4, .25, .45, room);
  mesh(box, stone, F.x, .1, F.z + .9, 2.8, .2, 1, room);
  for (let i = 0; i < 3; i++) mesh(box, matte(0x6a4a34), F.x - .3 + i * .3, .3, F.z + .6, .14, .14, .8, room).rotation.y = (i - 1) * .5;
  mesh(box, matte(0xb8a890), F.x - .9, 1.95, F.z + .6, .3, .18, .2, room);
  mesh(new THREE.CylinderGeometry(.12, .14, .28, 8), matte(0xd8c8a8), F.x + .9, 1.97, F.z + .6, 1, 1, 1, room);
  // The rocking chair's rug, the bed with its patchwork quilt, the table and the dresser.
  mesh(new THREE.CylinderGeometry(1.6, 1.6, .03, 16), matte(0xb8604a), R.rug.x, .015, R.rug.z, 1.2, 1, .8, room);
  mesh(new THREE.CylinderGeometry(1.25, 1.25, .035, 16), matte(0xe8c070), R.rug.x, .02, R.rug.z, 1.2, 1, .8, room);
  mesh(new THREE.CylinderGeometry(.8, .8, .04, 16), matte(0x5a8aa0), R.rug.x, .025, R.rug.z, 1.2, 1, .8, room);
  const bed = addGroup(THREE, room, 'Bed', R.bed.x, 0, R.bed.z, Math.PI / 2);
  mesh(box, wood, 0, .45, 0, 3, .5, 1.6, bed);
  mesh(box, wood, -1.5, .8, 0, .14, 1.2, 1.6, bed);
  for (let i = 0; i < 6; i++) mesh(box, matte([0xc8604a, 0xe8c070, 0x5a8aa0][i % 3]), -.9 + (i % 3) * .7, .74, (i < 3 ? -.38 : .38), .68, .08, .74, bed);
  mesh(round, matte(0xf4ecdc), -1.1, .85, 0, .3, .12, .5, bed);
  const T = R.table;
  mesh(box, wood, T.x, 1.1, T.z, 2.2, .12, 1.4, room);
  for (const [dx, dz] of [[-.95, -.55], [.95, -.55], [-.95, .55], [.95, .55]]) mesh(box, wood, T.x + dx, .55, T.z + dz, .12, 1.1, .12, room);
  mesh(round, matte(0x5a8aa0), T.x - .3, 1.32, T.z, .22, .2, .22, room);
  mesh(box, matte(0x5a8aa0), T.x - .05, 1.36, T.z, .2, .05, .05, room);
  mesh(round, matte(0xe8c070), T.x + .5, 1.2, T.z + .2, .2, .06, .2, room);
  mesh(new THREE.CylinderGeometry(.06, .08, .28, 8), matte(0xf4ecdc), T.x + .6, 1.32, T.z - .3, 1, 1, 1, room);
  const lamp = mesh(round, new THREE.MeshBasicMaterial({ color: 0xffd27a }), T.x + .6, 1.52, T.z - .3, .06, .1, .06, room);
  lamp.name = 'Candle flame';
  for (const side of [-1, 1]) {
    mesh(box, wood, T.x + side * .4, .5, T.z + 1.1, .7, .08, .6, room);
    mesh(box, wood, T.x + side * .4, .95, T.z + 1.38, .7, .9, .08, room);
  }
  const Dr = R.dresser;
  mesh(box, wood, Dr.x, 1, Dr.z, .7, 2, 2.6, room);
  mesh(box, wood, Dr.x + .1, 2.9, Dr.z, .4, 1.8, 2.6, room);
  for (let i = 0; i < 2; i++) mesh(box, matte(0x5a3e2a), Dr.x + .1, 2.4 + i * .8, Dr.z, .5, .06, 2.6, room);
  for (let i = 0; i < 4; i++) {
    mesh(new THREE.CylinderGeometry(.24, .24, .03, 12), matte(i % 2 ? 0xf4ecdc : 0x6a9ac8), Dr.x - .08, 2.7, Dr.z - .9 + i * .6, 1, 1, 1, room).rotation.z = Math.PI / 2 - .2;
    mesh(new THREE.CylinderGeometry(.1, .08, .16, 8), matte(0xe8c070), Dr.x - .05, 3.3, Dr.z - .9 + i * .6, 1, 1, 1, room);
  }
  // Bundles of herbs and strings of onions hanging from the beams.
  for (let i = 0; i < 6; i++) {
    const x = -3.6 + i * 1.5, z = (i % 2 ? .8 : -.6);
    mesh(box, matte(0x8a7a5a), x, R.h - .7, z, .02, .6, .02, room);
    if (i % 2) for (let k = 0; k < 4; k++) mesh(round, matte(0xd8a860), x, R.h - 1 - k * .18, z, .1, .09, .1, room);
    else mesh(new THREE.ConeGeometry(.18, .5, 6), matte(0x6a8a4a), x, R.h - 1.15, z, 1, 1, 1, room).rotation.x = Math.PI;
  }
  // A broom by the entrance, a basket of logs by the fire, a sampler on the wall.
  mesh(box, wood, -W + .5, 1.1, door.z + 1.4, .06, 2.2, .06, room).rotation.z = .15;
  mesh(new THREE.ConeGeometry(.25, .6, 6), matte(0xc8a860), -W + .35, .3, door.z + 1.4, 1, 1, 1, room);
  mesh(new THREE.CylinderGeometry(.45, .38, .6, 10), matte(0x9a7a4a), F.x + 2.1, .3, F.z + 1.1, 1, 1, 1, room);
  for (let i = 0; i < 4; i++) mesh(new THREE.CylinderGeometry(.12, .12, .8, 7), matte(0x7a5a3e), F.x + 2.1 + (i % 2 ? .12 : -.12), .7, F.z + 1.1 + (i > 1 ? .1 : -.1), 1, 1, 1, room).rotation.z = Math.PI / 2;
  mesh(box, matte(0xf4ead6), -2.6, 3, D - .17, 1.2, .9, .03, room);
  mesh(box, matte(0xc8604a), -2.6, 3, D - .19, .7, .4, .03, room);
  // Things on the walls, so no wall is bare: checked curtains at the window, a round
  // clock and a little shelf of jars beside the fireplace, framed pictures, a plate rack,
  // a coat and hat on pegs by the entrance, and a calendar.
  const cloth = matte(0xc8504a), check = matte(0xf4e6d0);
  for (const side of [-1, 1]) {
    const x = win.x + side * (win.w / 2 + .25);
    mesh(box, cloth, x, win.sill + win.h / 2 + .1, -D + .22, .5, win.h + .5, .05, room);
    for (let k = 0; k < 4; k++) mesh(box, check, x, win.sill + .1 + k * .5, -D + .25, .5, .08, .02, room);
  }
  mesh(box, wood, win.x, win.sill + win.h + .4, -D + .24, win.w + 1.2, .08, .08, room);
  mesh(new THREE.CylinderGeometry(.38, .38, .08, 16), wood, -3.4, 3.4, -D + .2, 1, 1, 1, room).rotation.x = Math.PI / 2;
  mesh(new THREE.CylinderGeometry(.32, .32, .08, 16), matte(0xf8f0dc), -3.4, 3.4, -D + .23, 1, 1, 1, room).rotation.x = Math.PI / 2;
  for (const [len, a] of [[.22, .5], [.16, 2.2]]) mesh(box, matte(0x2a2420), -3.4 + Math.sin(a) * len / 2, 3.4 + Math.cos(a) * len / 2, -D + .28, .03, len, .02, room).rotation.z = -a;
  mesh(box, wood, -3.4, 2.3, -D + .28, 1.6, .08, .4, room);
  for (let i = 0; i < 4; i++) mesh(new THREE.CylinderGeometry(.11, .11, .26 + (i % 2) * .08, 8), matte([0xd8a860, 0x8ab0a0, 0xc8604a, 0xe8d8b0][i]), -3.95 + i * .37, 2.47 + (i % 2) * .04, -D + .3, 1, 1, 1, room);
  // Pictures: a pond with a duck (east wall), flowers and a little house (south wall).
  for (const [x, z, ry, colors] of [[W - .17, -2.6, -Math.PI / 2, [0x8ac0d8, 0x7aa85a, 0xf4f0e0]], [-.2, D - .17, Math.PI, [0xf0d890, 0xe8706a, 0x7aa85a]], [1.8, D - .17, Math.PI, [0x9ac4e0, 0xc8604a, 0x7aa85a]]]) {
    const frame = addGroup(THREE, room, 'Picture', x, 2.9, z, ry);
    mesh(box, matte(0x8a5a34), 0, 0, 0, 1.1, .85, .05, frame);
    mesh(box, matte(colors[0]), 0, .08, .03, .9, .5, .02, frame);
    mesh(box, matte(colors[1]), 0, -.22, .03, .9, .2, .02, frame);
    mesh(round, matte(colors[2]), .15, -.05, .05, .14, .1, .02, frame);
  }
  const rack = addGroup(THREE, room, 'Plate rack', W - .2, 3.4, 2.2, -Math.PI / 2);
  mesh(box, wood, 0, -.45, .1, 2, .08, .25, rack);
  mesh(box, wood, 0, .45, .02, 2, .08, .1, rack);
  for (let i = 0; i < 4; i++) mesh(new THREE.CylinderGeometry(.24, .24, .03, 14), matte(i % 2 ? 0x6a9ac8 : 0xf4ecdc), -.72 + i * .48, -.15, .08, 1, 1, 1, rack).rotation.x = Math.PI / 2 - .15;
  for (const [z, color] of [[door.z - 1.3, 0x5a6a8a], [door.z - 1.9, 0x8a6a4a]]) {
    mesh(box, wood, -W + .2, 2.6, z, .12, .08, .08, room);
    mesh(box, matte(color), -W + .25, 1.9, z, .12, 1.3, .5, room);
  }
  mesh(new THREE.CylinderGeometry(.22, .3, .2, 10), matte(0x6a4a3a), -W + .32, 2.72, door.z - 1.9, 1, 1, 1, room);
  mesh(box, matte(0xf8f0e0), 4, 3.2, D - .17, .6, .8, .03, room);
  mesh(box, matte(0xc8504a), 4, 3.5, D - .19, .6, .16, .03, room);
  return { room };
}
