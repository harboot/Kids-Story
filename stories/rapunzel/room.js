import { addGroup } from '../../core/geometry.js';

// The round room at the top of the tower (scenes 5 and 6), drawn larger than the
// tower's outside so a camera can stand inside it and turn in place: a ring of stone
// wall blocks with one window (facing -z, toward the camera's start), a plank floor,
// a rug, a beamed ceiling, a bed, a spinning wheel, a bookshelf, a little table with
// a candle, a chest and a peg where Rapunzel's silk ladder hangs. Outside the window:
// the forest at night or by day.
export const ROOM = Object.freeze({
  radius: 4.2, height: 3.6, window: { width: 1.5, sill: .9, top: 2.5 },
  bed: { x: 2.7, z: .9, yaw: -Math.PI / 2 },
  wheel: { x: -2.6, z: -1.6, yaw: .9 },
  shelf: { angle: -2.1 }, table: { x: -1.7, z: 1.9 }, chest: { x: 1.2, z: 3.2 },
  peg: { x: 2.55, z: -2.65 },
});
const R = ROOM;

/** The height the camera must clear at (x, z): the walls, bed and furniture. */
export function roomGround(x, z) {
  if (Math.hypot(x, z) > R.radius - .45) return R.height + 2;
  if (Math.abs(x - R.bed.x) < 1.3 && Math.abs(z - R.bed.z) < 1.6) return .9;
  if (Math.hypot(x - R.wheel.x, z - R.wheel.z) < .9) return 1.3;
  if (Math.hypot(x - R.table.x, z - R.table.z) < .7) return 1.1;
  return .05;
}

export function createTowerRoom(THREE, scene, kit, { day = false } = {}) {
  const { mesh, matte, box, round, facet } = kit;
  const room = addGroup(THREE, scene, 'Tower room');
  const stoneA = matte(day ? 0xcfc6b6 : 0xaa9c8e), stoneB = matte(day ? 0xbdb3a2 : 0x978a7c);
  // The wall: blocks in rows, inward-facing, with the window gap at -z.
  const rows = 6, around = 22, w = R.window;
  for (let r = 0; r < rows; r++) {
    for (let i = 0; i < around; i++) {
      const a = (i + (r % 2) * .5) / around * Math.PI * 2;
      const y0 = r * R.height / rows, y1 = y0 + R.height / rows, mid = (y0 + y1) / 2;
      const sx = Math.sin(a) * R.radius, sz = Math.cos(a) * R.radius;
      const inWindow = sz < 0 && Math.abs(sx) < w.width / 2 + .2 && mid > w.sill && mid < w.top;
      if (inWindow) continue;
      const block = mesh(box, (i + r) % 2 ? stoneA : stoneB, sx, mid, sz, 2 * Math.PI * R.radius / around + .03, R.height / rows - .03, .3, room);
      block.rotation.y = a;
    }
  }
  // Window frame and sill.
  const wood = matte(0x7a5a3e), woodDark = matte(0x5e4434);
  mesh(box, matte(0x8a8276), 0, w.sill - .05, -R.radius + .05, w.width + .3, .12, .6, room);
  mesh(box, woodDark, 0, w.top + .05, -R.radius + .1, w.width + .3, .14, .3, room);
  for (const side of [-1, 1]) mesh(box, woodDark, side * (w.width / 2 + .1), (w.sill + w.top) / 2, -R.radius + .1, .12, w.top - w.sill, .3, room);
  // Curtains either side.
  for (const side of [-1, 1]) {
    const curtain = mesh(box, matte(day ? 0xd88a7a : 0x9a4a5a), side * (w.width / 2 + .35), 1.8, -R.radius + .35, .35, 1.8, .06, room);
    curtain.rotation.y = side * .2;
  }
  // Floor planks and a round rug.
  for (let i = 0; i < 9; i++) mesh(box, i % 2 ? wood : matte(0x8a6a48), -4 + i, -.05, 0, .98, .1, 8.6, room);
  mesh(new THREE.CylinderGeometry(1.6, 1.6, .03, 20), matte(day ? 0x6f9a8a : 0x5a7a72), 0, .02, 0, 1, 1, 1, room);
  mesh(new THREE.CylinderGeometry(1.2, 1.2, .035, 20), matte(day ? 0xe8c47a : 0xc8a05a), 0, .025, 0, 1, 1, 1, room);
  // Beamed conical ceiling.
  mesh(new THREE.ConeGeometry(R.radius + .1, 2.2, 22, 1, true), new THREE.MeshLambertMaterial({ color: day ? 0x8a6e54 : 0x5a4636, side: THREE.BackSide, flatShading: true }), 0, R.height + 1.1, 0, 1, 1, 1, room);
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2;
    const beam = mesh(box, woodDark, Math.sin(a) * 2.1, R.height + 1.05, Math.cos(a) * 2.1, .14, .14, 4.7, room);
    beam.rotation.y = a;
    beam.rotation.x = .46;
  }

  // The bed with a patchwork quilt.
  const bed = addGroup(THREE, scene, 'Bed', R.bed.x, 0, R.bed.z, R.bed.yaw);
  mesh(box, wood, 0, .3, 0, 1.5, .3, 2.4, bed);
  mesh(box, matte(0xf1e8d8), 0, .5, -.95, 1.2, .16, .45, bed);
  for (let i = 0; i < 6; i++) mesh(box, matte([0xd86a6a, 0xe8c45a, 0x6a9ad8, 0x7ab86a, 0xe89a5a, 0xb87ad8][i]), -.35 + (i % 2) * .7, .5, -.4 + Math.floor(i / 2) * .6, .68, .14, .58, bed);
  for (const z of [-1.2, 1.2]) mesh(box, woodDark, 0, .55, z, 1.6, 1.1 - (z > 0 ? .4 : 0), .1, bed);

  // The spinning wheel (its wheel turns on a tap).
  const spinner = addGroup(THREE, scene, 'Spinning wheel', R.wheel.x, 0, R.wheel.z, R.wheel.yaw);
  mesh(box, wood, 0, .4, 0, .3, .1, 1.1, spinner);
  for (const z of [-.4, .4]) mesh(box, wood, 0, .2, z, .08, .4, .08, spinner);
  mesh(box, wood, 0, .8, -.25, .06, .8, .06, spinner);
  const wheel = addGroup(THREE, spinner, 'Spinning wheel rim', 0, 1.05, -.25);
  mesh(new THREE.TorusGeometry(.42, .035, 4, 14), woodDark, 0, 0, 0, 1, 1, 1, wheel).rotation.y = Math.PI / 2;
  for (let i = 0; i < 6; i++) mesh(box, wood, 0, 0, 0, .025, .82, .025, wheel).rotation.x = i * Math.PI / 6;
  mesh(new THREE.CylinderGeometry(.06, .06, .3, 8), matte(0xf1e8d8), 0, .7, .35, 1, 1, 1, spinner).rotation.z = Math.PI / 2;

  // The bookshelf against the wall (a book slides out on a tap).
  const a = R.shelf.angle, sr = R.radius - .45;
  const shelf = addGroup(THREE, scene, 'Bookshelf', Math.sin(a) * sr, 0, Math.cos(a) * sr, a + Math.PI);
  mesh(box, woodDark, 0, 1.1, 0, 1.3, 2.2, .4, shelf);
  const colors = [0xb84a4a, 0x4a6ab8, 0x5a9a5a, 0xd8a84a, 0x8a5ab8, 0xc87a4a];
  for (let s = 0; s < 3; s++) for (let i = 0; i < 6; i++) {
    mesh(box, matte(colors[(i + s) % 6]), -.48 + i * .19, .45 + s * .65, .12, .15, .42 + (i % 3) * .05, .26, shelf);
  }
  const book = addGroup(THREE, shelf, 'Sliding book', .1, 1.75, .12);
  mesh(box, matte(0xe8c45a), 0, 0, 0, .15, .48, .26, book);

  // A little table with a candle (its flame flickers; a tap makes it flare).
  const table = addGroup(THREE, scene, 'Candle table', R.table.x, 0, R.table.z);
  mesh(new THREE.CylinderGeometry(.5, .5, .06, 12), wood, 0, .8, 0, 1, 1, 1, table);
  mesh(box, woodDark, 0, .4, 0, .1, .8, .1, table);
  mesh(new THREE.CylinderGeometry(.06, .07, .3, 8), matte(0xf4ecd8), 0, .98, 0, 1, 1, 1, table);
  const flame = addGroup(THREE, table, 'Candle flame', 0, 1.18, 0);
  mesh(new THREE.ConeGeometry(.05, .14, 6), new THREE.MeshBasicMaterial({ color: 0xffc04a }), 0, 0, 0, 1, 1, 1, flame);
  mesh(round, matte(0x8a5a3a), .25, .86, .1, .08, .05, .08, table);

  // A chest, a mirror and a flower pot.
  mesh(box, matte(0x8a5a3a), R.chest.x, .3, R.chest.z, 1, .6, .6, room).rotation.y = .4;
  mesh(box, matte(0xc8a05a), R.chest.x, .62, R.chest.z, 1.04, .06, .64, room).rotation.y = .4;
  const mirrorA = 2.6;
  mesh(new THREE.CircleGeometry(.4, 12), matte(day ? 0xd8eef2 : 0x8aa8b8), Math.sin(mirrorA) * (R.radius - .17), 1.6, Math.cos(mirrorA) * (R.radius - .17), 1, 1.3, 1, room).rotation.y = mirrorA + Math.PI;
  mesh(new THREE.CylinderGeometry(.18, .14, .3, 8), matte(0xb86a4a), -.55, w.sill + .17, -R.radius + .2, 1, 1, 1, room);
  for (let i = 0; i < 4; i++) mesh(round, matte(i % 2 ? 0xe86a8a : 0x5a9a4a), -.55 + (i - 1.5) * .06, w.sill + .42 + (i % 2) * .06, -R.radius + .2, .08, .08, .08, room);

  // The peg where the silk ladder hangs; scenes show more rungs as she weaves it.
  const peg = addGroup(THREE, scene, 'Silk ladder', R.peg.x, 2.3, R.peg.z, -.75);
  mesh(box, woodDark, 0, .05, 0, .3, .06, .1, peg);
  const silk = matte(0xf2e6c8);
  const rungs = Array.from({ length: 9 }, (_, i) => {
    const rung = addGroup(THREE, peg, 'Ladder rung', 0, -.2 - i * .22, .05);
    mesh(box, silk, 0, 0, 0, .42, .035, .035, rung);
    for (const side of [-1, 1]) mesh(box, silk, side * .2, .11, 0, .025, .24, .025, rung);
    return rung;
  });

  // Outside the window: the night (or day) sky, stars and the tops of the pines.
  const outside = addGroup(THREE, scene, 'Window view', 0, 0, -R.radius - 3);
  mesh(box, new THREE.MeshBasicMaterial({ color: day ? 0xbfe0f0 : 0x2a3a6a }), 0, 1.7, -1, 8, 6, .1, outside);
  if (!day) {
    mesh(new THREE.CircleGeometry(.45, 14), new THREE.MeshBasicMaterial({ color: 0xfff2c8 }), .6, 2.3, -.9, 1, 1, 1, outside);
    for (let i = 0; i < 14; i++) mesh(round, new THREE.MeshBasicMaterial({ color: 0xf8f4dc }), -2.4 + (i * 1.37) % 4.8, 1.4 + (i * .71) % 2.6, -.9, .03, .03, .03, outside);
  } else {
    mesh(round, matte(0xffffff), -.8, 2.3, -.9, .7, .25, .2, outside);
    mesh(round, matte(0xffffff), .9, 2.6, -.9, .5, .2, .2, outside);
  }
  for (let i = 0; i < 6; i++) mesh(new THREE.ConeGeometry(.5, 1.6, 7), matte(day ? 0x3f6a4c : 0x1f3a32), -2.5 + i, .5 + (i % 2) * .3, -.7, 1, 1, 1, outside);
  return { room, bed, spinner, wheel, shelf, book, table, flame, peg, rungs, outside };
}
