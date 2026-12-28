import { addGroup } from '../../core/geometry.js';

// The round room at the top of the tower (scenes 5 and 6), drawn larger than the
// tower's outside so a camera can stand inside it and turn in place: a ring of stone
// wall blocks with one window (facing -z, toward the camera's start), a plank floor,
// a rug, a beamed ceiling, a bed, a spinning wheel, a bookshelf, a little table with
// a candle, a chest, a framed mirror, a tapestry, hanging plants, dried flowers, wall
// candles, a basket of yarn, and a peg beside the window where Rapunzel's silk ladder
// hangs at the height of her hands. Outside the window: the forest at night or by day.
export const ROOM = Object.freeze({
  radius: 4.2, height: 3.6, window: { width: 1.5, sill: .9, top: 2.5 },
  bed: { x: 2.7, z: .9, yaw: -Math.PI / 2 },
  wheel: { x: -2.6, z: -1.6, yaw: .9 },
  shelf: { angle: -2.1 }, table: { x: -2.6, z: 1.6 }, chest: { x: 1.2, z: 3.2 },
  // Beside the window (to its right seen from inside), so she weaves within reach.
  peg: { x: 1.55, z: -3.63 },
  basket: { x: -1.75, z: -2.65 },
  // Rapunzel's easel by the wall between the table and the tapestry.
  easel: { x: -2.27, z: 2.62 },
});
const R = ROOM;

/** The height the camera must clear at (x, z): the walls, bed and furniture. */
export function roomGround(x, z) {
  if (Math.hypot(x, z) > R.radius - .45) return R.height + 2;
  if (Math.abs(x - R.bed.x) < 1.3 && Math.abs(z - R.bed.z) < 1.6) return .9;
  if (Math.hypot(x - R.wheel.x, z - R.wheel.z) < .9) return 1.3;
  if (Math.hypot(x - R.table.x, z - R.table.z) < .7) return 1.1;
  if (Math.hypot(x - R.easel.x, z - R.easel.z) < .5) return 1.6;
  return .05;
}

export function createTowerRoom(THREE, scene, kit, { day = false } = {}) {
  const { mesh, matte, box, round, facet } = kit;
  const room = addGroup(THREE, scene, 'Tower room');
  const stoneA = matte(day ? 0xdcc8a8 : 0xaa9c8e), stoneB = matte(day ? 0xc8b292 : 0x978a7c);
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
  // The mirror: an oval of pale glass in a carved wooden frame, above the bed's foot.
  const onWall = (angle, inset, y, name) => addGroup(THREE, scene, name, Math.sin(angle) * (R.radius - inset), y, Math.cos(angle) * (R.radius - inset), angle + Math.PI);
  const mirror = onWall(.95, .17, 1.75, 'Mirror');
  mesh(new THREE.TorusGeometry(.4, .07, 5, 16), matte(0xb07a40), 0, 0, 0, 1, 1.3, 1, mirror);
  mesh(new THREE.CircleGeometry(.4, 16), new THREE.MeshBasicMaterial({ color: day ? 0xeaf6fa : 0x9ab4d8 }), 0, 0, .01, 1, 1.3, 1, mirror);
  mesh(new THREE.CircleGeometry(.1, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }), -.16, .24, .02, 1, 1.6, 1, mirror);
  mesh(round, matte(0xd8a84a), 0, .58, .02, .07, .07, .04, mirror);
  // A woven tapestry of a tree and birds on the back wall.
  const tapestry = onWall(0, .17, 2, 'Tapestry');
  mesh(box, matte(0x6a3a5a), 0, 1, 0, 1.7, .08, .08, tapestry);
  mesh(box, matte(day ? 0xb8584a : 0x8a3a3a), 0, 0, 0, 1.4, 1.8, .03, tapestry);
  mesh(box, matte(0xe8c47a), 0, 0, .02, 1.2, 1.6, .02, tapestry);
  mesh(box, matte(0x7a5a3e), 0, -.4, .035, .14, .7, .01, tapestry);
  [[0, .15, .42], [-.28, -.05, .26], [.3, -.02, .28]].forEach(([x, y, r], i) => mesh(new THREE.CircleGeometry(r, 9), matte(0x5a9a4a), x, y, .05 + i * .003, 1, 1, 1, tapestry));
  for (const [x, y] of [[-.4, .55], [.42, .5], [.1, .62]]) mesh(round, matte(0x4a6ab8), x, y, .07, .06, .04, .02, tapestry);
  for (let i = 0; i < 7; i++) mesh(box, matte(0xd86a6a), -.6 + i * .2, -.85, .04, .08, .1, .01, tapestry);
  // Dried flowers hung upside down in bunches on a rail.
  const dried = onWall(-.95, .2, 2.4, 'Dried flowers');
  mesh(box, matte(0x7a5a3e), 0, .05, 0, 1.1, .05, .05, dried);
  for (let i = 0; i < 4; i++) {
    const x = -.4 + i * .27;
    mesh(box, matte(0x8a9a5a), x, -.15, .04, .03, .35, .03, dried);
    mesh(round, matte([0xd88aa8, 0xe8c45a, 0xb88ad8, 0xe8a07a][i]), x, -.38, .04, .09, .1, .09, dried);
  }
  // Two hanging plants by the window, and a wall candle in an iron holder on each side.
  for (const [angle, y] of [[-2.65, 2.5], [2.42, 2.7]]) {
    const plant = onWall(angle, .5, y, 'Hanging plant');
    mesh(box, matte(0x6a5a4a), 0, .35, 0, .015, .7, .015, plant);
    mesh(new THREE.CylinderGeometry(.17, .12, .2, 8), matte(0xb86a4a), 0, 0, 0, 1, 1, 1, plant);
    for (let i = 0; i < 5; i++) mesh(round, matte(i % 2 ? 0x5a9a4a : 0x4a8a3c), Math.sin(i * 1.3) * .14, -.06 - (i % 3) * .1, Math.cos(i * 1.3) * .14, .08, .14, .08, plant);
  }
  const flames = [];
  const candleFlame = (parent, x, y, z, name) => {
    const flame = addGroup(THREE, parent, name, x, y, z);
    mesh(new THREE.ConeGeometry(.045, .13, 6), new THREE.MeshBasicMaterial({ color: 0xffc04a }), 0, 0, 0, 1, 1, 1, flame);
    mesh(new THREE.SphereGeometry(.11, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffb040, transparent: true, opacity: .28, depthWrite: false }), 0, .01, 0, 1, 1.3, 1, flame);
    flame.visible = !day;
    flames.push(flame);
    return flame;
  };
  for (const angle of [-1.65, 1.95]) {
    const holder = onWall(angle, .2, 1.7, 'Wall candle');
    mesh(box, matte(0x3a3340), 0, 0, .08, .05, .05, .2, holder);
    mesh(new THREE.CylinderGeometry(.1, .08, .04, 8), matte(0x3a3340), 0, .02, .18, 1, 1, 1, holder);
    mesh(new THREE.CylinderGeometry(.045, .05, .22, 8), matte(0xf4ecd8), 0, .15, .18, 1, 1, 1, holder);
    candleFlame(holder, 0, .32, .18, 'Wall candle flame');
  }
  // A candle on the window sill: it burns down as the evenings pass (scene 5).
  const sillCandle = addGroup(THREE, scene, 'Sill candle', -.18, w.sill + .02, -R.radius + .25);
  mesh(new THREE.CylinderGeometry(.1, .1, .03, 8), matte(0xc8a05a), 0, .015, 0, 1, 1, 1, sillCandle);
  const wax = addGroup(THREE, sillCandle, 'Sill candle wax');
  mesh(new THREE.CylinderGeometry(.05, .055, .3, 8), matte(0xf4ecd8), 0, .15, 0, 1, 1, 1, wax);
  const sillFlame = candleFlame(sillCandle, 0, .37, 0, 'Sill candle flame');
  // A basket of yarn by the spinning wheel.
  const basket = addGroup(THREE, scene, 'Yarn basket', R.basket.x, 0, R.basket.z);
  mesh(new THREE.CylinderGeometry(.3, .24, .3, 10), matte(0xb8894a), 0, .15, 0, 1, 1, 1, basket);
  mesh(new THREE.TorusGeometry(.3, .03, 4, 12), matte(0x8a5a3a), 0, .3, 0, 1, 1, 1, basket).rotation.x = Math.PI / 2;
  for (const [x, z, c] of [[-.1, 0, 0xf2e6c8], [.1, .08, 0xd86a8a], [.02, -.12, 0x6a9ad8]]) mesh(round, matte(c), x, .33, z, .11, .1, .11, basket);
  // A cushion on the window sill.
  mesh(box, matte(day ? 0xe8a07a : 0xa85a5a), .35, w.sill + .06, -R.radius + .3, .5, .08, .32, room);
  mesh(new THREE.CylinderGeometry(.18, .14, .3, 8), matte(0xb86a4a), -.55, w.sill + .17, -R.radius + .2, 1, 1, 1, room);
  for (let i = 0; i < 4; i++) mesh(round, matte(i % 2 ? 0xe86a8a : 0x5a9a4a), -.55 + (i - 1.5) * .06, w.sill + .42 + (i % 2) * .06, -R.radius + .2, .08, .08, .08, room);

  // The peg where the silk ladder hangs; scenes show more rungs as she weaves it.
  const peg = addGroup(THREE, scene, 'Silk ladder', R.peg.x, 2.05, R.peg.z, Math.atan2(R.peg.x, R.peg.z) + Math.PI);
  mesh(box, woodDark, 0, .05, 0, .5, .08, .14, peg);
  for (const side of [-1, 1]) mesh(round, matte(0xd8a84a), side * .2, .05, .08, .04, .04, .04, peg);
  // Silk, not wood: two thin strands twisted into soft cords that hang in curves,
  // tied with a knot at each rung, and the last ends loose in a tassel.
  const silk = [0xfff6e0, 0xf2d28a].map(color => new THREE.MeshLambertMaterial({ color, emissive: 0x3a2c18 }));
  const cord = (parent, points) => {
    const path = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
    silk.forEach((material, strand) => {
      const twist = Array.from({ length: 25 }, (_, i) => {
        const p = path.getPoint(i / 24), a = i * 1.3 + strand * Math.PI;
        return p.add(new THREE.Vector3(Math.cos(a) * .007, 0, Math.sin(a) * .007));
      });
      mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(twist), 48, .008, 5), material, 0, 0, 0, 1, 1, 1, parent);
    });
  };
  const rungs = Array.from({ length: 9 }, (_, i) => {
    const rung = addGroup(THREE, peg, 'Ladder rung', 0, -.15 - i * .2, .06);
    cord(rung, [[-.22, 0, 0], [-.11, -.028, .008], [0, -.038, .01], [.11, -.028, .008], [.22, 0, 0]]);
    for (const side of [-1, 1]) {
      cord(rung, [[side * .22, .2, 0], [side * .235, .1, .006], [side * .22, 0, 0]]);
      mesh(round, silk[0], side * .22, 0, 0, .024, .02, .024, rung);
      mesh(round, silk[1], side * .22, -.035, 0, .012, .032, .012, rung);
    }
    return rung;
  });

  addRoomDecor(THREE, scene, kit, { day, onWall, candleFlame, shelf, table });

  // Outside the window: the night (or day) sky, stars and the tops of the pines.
  // Wide enough to fill the window from the side of the room too.
  const outside = addGroup(THREE, scene, 'Window view', 0, 0, -R.radius - 1.6);
  mesh(box, new THREE.MeshBasicMaterial({ color: day ? 0xbfe0f0 : 0x2a3a6a }), -1, 1.7, -1, 12, 7, .1, outside);
  let moon = null;
  if (!day) {
    mesh(box, new THREE.MeshBasicMaterial({ color: 0x1c2650 }), -1, 3.9, -.97, 12, 2.6, .05, outside);
    moon = addGroup(THREE, outside, 'Moon', -1.3, 2.25, -.9);
    mesh(new THREE.CircleGeometry(.42, 16), new THREE.MeshBasicMaterial({ color: 0xfff2c8 }), 0, 0, .02, 1, 1, 1, moon);
    mesh(new THREE.CircleGeometry(.7, 16), new THREE.MeshBasicMaterial({ color: 0x5a6aa0 }), 0, 0, 0, 1, 1, 1, moon);
    for (let i = 0; i < 26; i++) mesh(round, new THREE.MeshBasicMaterial({ color: 0xf8f4dc }), -6 + (i * 1.37) % 9.5, 1.3 + (i * .71) % 3.4, -.9, .03, .03, .03, outside);
  } else {
    for (const [x, y, s] of [[-.8, 2.3, .7], [.9, 2.6, .5], [-3.2, 2.8, .8]]) mesh(round, matte(0xffffff), x, y, -.9, s, .25, .2, outside);
  }
  for (let i = 0; i < 11; i++) mesh(new THREE.ConeGeometry(.5, 1.6, 7), matte(day ? 0x3f6a4c : 0x1f3a32), -6 + i, .4 + (i % 2) * .3, -.7, 1, 1, 1, outside);
  return { room, bed, spinner, wheel, shelf, book, table, flame, peg, rungs, outside, moon, flames, sillCandle, wax, sillFlame, basket, mirror };
}

// The busier room (user, 2026-12-19): Rapunzel's paintings of vines, flowers, a sun and
// stars on the walls and a painted frieze, bunting under the beams and a hanging lantern,
// a wall shelf of jars, a lute and folded quilts on the chest, a book and a teacup on the
// table, candles on the bookshelf (lit at night), her easel and paint pots, floor
// cushions, a stack of books and her slippers. Everything stands against the wall, on
// furniture or above head height: the cameras keep to the middle of the room.
function addRoomDecor(THREE, scene, kit, { day, onWall, candleFlame, shelf, table }) {
  const { mesh, matte, box, round } = kit;
  const decor = addGroup(THREE, scene, 'Room decor');
  const disc = new THREE.CircleGeometry(1, 10);
  const paint = (angle, y) => onWall(angle, .22, y, 'Wall painting');
  // Climbing vines with leaves and flowers, painted on either side of the tapestry.
  for (const [angle, bloom] of [[-.45, [0xe86a8a, 0xf2d060]], [.32, [0x8ab0f0, 0xf2f0e6]], [-2.42, [0xf2a03a, 0xe86a8a]], [2.2, [0xb88ad8, 0xf2d060]]]) {
    const vine = paint(angle, 0);
    for (let i = 0; i < 9; i++) {
      const y = .35 + i * .26, x = Math.sin(i * 1.1) * .12;
      mesh(box, matte(0x5a8a4a), x, y, 0, .035, .3, .01, vine).rotation.z = Math.cos(i * 1.1) * .4;
      mesh(disc, matte(i % 2 ? 0x6aa05a : 0x4f8a48), x + (i % 2 ? .1 : -.1), y + .05, .006, .07, .04, 1, vine).rotation.z = i % 2 ? .5 : -.5;
      if (i % 3 === 2) {
        for (let k = 0; k < 5; k++) mesh(disc, matte(bloom[0]), x + Math.cos(k * 1.26) * .07, y + .12 + Math.sin(k * 1.26) * .07, .01, .055, .055, 1, vine);
        mesh(disc, matte(bloom[1]), x, y + .12, .014, .04, .04, 1, vine);
      }
    }
  }
  // A painted sun (warm side of the room) and a crescent moon with stars (cool side).
  const sun = paint(1.62, 2.85);
  mesh(disc, matte(0xf2c048), 0, 0, .01, .24, .24, 1, sun);
  for (let i = 0; i < 10; i++) mesh(box, matte(0xf2a03a), Math.cos(i * .628) * .34, Math.sin(i * .628) * .34, 0, .14, .035, .01, sun).rotation.z = i * .628;
  const night = paint(-1.38, 2.8);
  mesh(disc, matte(0xf4e8b0), 0, 0, .01, .22, .22, 1, night);
  mesh(disc, matte(day ? 0xdcc8a8 : 0xaa9c8e), .1, .05, .014, .2, .2, 1, night);
  for (const [x, y, s] of [[-.4, .25, .05], [.38, .3, .04], [-.25, -.3, .035], [.45, -.2, .045], [0, .45, .03]]) {
    for (let k = 0; k < 2; k++) mesh(box, matte(0xf2e07a), x, y, .01, s * 2, s * .5, .01, night).rotation.z = k * Math.PI / 2 + .4;
  }
  // A frieze of little painted flowers round the top of the wall (not over the window).
  for (let i = 0; i < 26; i++) {
    const angle = (i + .5) / 26 * Math.PI * 2 - Math.PI;
    if (Math.abs(Math.abs(angle) - Math.PI) < .3) continue;
    const flower = onWall(angle, .22, 3.35, 'Frieze flower');
    for (let k = 0; k < 4; k++) mesh(disc, matte([0xe86a8a, 0x8ab0f0, 0xf2d060, 0xb88ad8][i % 4]), Math.cos(k * 1.57) * .05, Math.sin(k * 1.57) * .05, .01, .045, .045, 1, flower);
    mesh(disc, matte(0xffffff), 0, 0, .014, .03, .03, 1, flower);
    mesh(box, matte(0x5a8a4a), .14, -.02, 0, .16, .02, .01, flower).rotation.z = .3;
  }
  // Bunting strung round under the beams, and a lantern hanging from the roof.
  const flag = new THREE.ConeGeometry(.12, .24, 3);
  const flags = [0xe86a8a, 0xf2d060, 0x6a9ad8, 0x7ab86a, 0xf2a03a, 0xb88ad8];
  for (let i = 0; i < 30; i++) {
    const a = i / 30 * Math.PI * 2, sag = Math.abs(Math.sin(i / 30 * Math.PI * 5)) * .18;
    const y = 3.34 - sag, x = Math.sin(a) * 3.1, z = Math.cos(a) * 3.1;
    mesh(box, matte(0xf1e8d4), x, y + .02, z, .66, .012, .012, decor).rotation.y = a;
    const f = mesh(flag, matte(flags[i % flags.length]), x, y - .12, z, 1, 1, .15, decor);
    f.rotation.set(0, a, Math.PI);
  }
  mesh(box, matte(0x3a3340), 0, 3.95, 0, .02, 1.1, .02, decor);
  mesh(new THREE.ConeGeometry(.2, .14, 6), matte(0x3a3340), 0, 3.38, 0, 1, 1, 1, decor);
  mesh(new THREE.CylinderGeometry(.13, .15, .26, 6), day ? matte(0xd8c8a0) : new THREE.MeshBasicMaterial({ color: 0xffd27a }), 0, 3.18, 0, 1, 1, 1, decor);
  mesh(new THREE.CylinderGeometry(.16, .16, .03, 6), matte(0x3a3340), 0, 3.04, 0, 1, 1, 1, decor);
  if (!day) mesh(new THREE.SphereGeometry(.4, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffc060, transparent: true, opacity: .16, depthWrite: false }), 0, 3.18, 0, 1, 1, 1, decor);
  // A wall shelf of jars and pots above the chest.
  const jars = onWall(.62, .32, 1.6, 'Wall shelf');
  mesh(box, matte(0x7a5a3e), 0, 0, 0, .9, .05, .26, jars);
  for (const side of [-1, 1]) mesh(box, matte(0x5e4434), side * .38, -.12, -.06, .04, .22, .12, jars);
  [[-.32, .12, 0xb8d8c8], [-.14, .1, 0xe8a07a], [.04, .14, 0xd8c060], [.22, .09, 0x8ab0f0], [.36, .11, 0xc86a6a]].forEach(([x, h, c]) => {
    mesh(new THREE.CylinderGeometry(.055, .06, h * 1.6, 8), matte(c), x, .025 + h * .8, 0, 1, 1, 1, jars);
    mesh(new THREE.CylinderGeometry(.035, .035, .03, 8), matte(0x8a5a3a), x, .04 + h * 1.6, 0, 1, 1, 1, jars);
  });
  // On the chest: folded quilts and her lute.
  const chest = addGroup(THREE, decor, 'Chest top', R.chest.x, .65, R.chest.z, .4);
  for (let i = 0; i < 3; i++) mesh(box, matte([0x6a9ad8, 0xe8c45a, 0xd86a6a][i]), -.22, .04 + i * .07, 0, .42, .07, .4, chest);
  const lute = addGroup(THREE, chest, 'Lute', .16, .04, 0, 0);
  lute.rotation.set(-Math.PI / 2, 0, -Math.PI / 2);
  lute.scale.setScalar(.75);
  mesh(round, matte(0xc8884a), 0, 0, 0, .15, .2, .05, lute);
  mesh(disc, matte(0x3a2a24), 0, .03, .052, .04, .04, 1, lute);
  mesh(box, matte(0x8a5a3a), 0, .3, .02, .04, .32, .02, lute);
  mesh(box, matte(0x5e4434), 0, .48, .02, .06, .08, .03, lute);
  // On the table: an open book and a teacup.
  const book = addGroup(THREE, table, 'Open book', -.2, .835, -.16, .5);
  for (const side of [-1, 1]) mesh(box, matte(0xf4ecd8), side * .09, .015, 0, .17, .02, .22, book).rotation.z = side * -.1;
  mesh(box, matte(0x8a3a4a), 0, .004, 0, .38, .01, .25, book);
  mesh(new THREE.CylinderGeometry(.05, .04, .07, 8), matte(0xf2f0e6), .12, .87, -.28, 1, 1, 1, table);
  mesh(new THREE.CylinderGeometry(.08, .08, .01, 10), matte(0xf2f0e6), .12, .835, -.28, 1, 1, 1, table);
  // Candles on top of the bookshelf, lit at night.
  for (const x of [-.4, -.22, .42]) {
    const h = x > 0 ? .18 : .26 + x * .2;
    mesh(new THREE.CylinderGeometry(.04, .045, h, 8), matte(0xf4ecd8), x, 2.2 + h / 2, 0, 1, 1, 1, shelf);
    candleFlame(shelf, x, 2.27 + h, 0, 'Shelf candle flame');
  }
  // Her easel with a half-painted picture of the tower in the forest, and paint pots.
  const e = R.easel, easel = addGroup(THREE, decor, 'Easel', e.x, 0, e.z, Math.atan2(-e.x, -e.z));
  for (const side of [-1, 1]) mesh(box, matte(0x8a6a48), side * .26, .75, 0, .05, 1.55, .05, easel).rotation.z = side * -.12;
  mesh(box, matte(0x8a6a48), 0, .7, -.28, .05, 1.45, .05, easel).rotation.x = -.2;
  mesh(box, matte(0x7a5a3e), 0, .62, .05, .62, .05, .1, easel);
  mesh(box, matte(0xf4ecd8), 0, 1.0, .06, .56, .66, .03, easel);
  mesh(box, matte(0x9ac8e8), 0, 1.15, .08, .5, .32, .01, easel);
  mesh(box, matte(0x6aa05a), 0, .82, .08, .5, .24, .01, easel);
  mesh(box, matte(0x9a8a7a), .08, 1.04, .095, .08, .36, .01, easel);
  mesh(box, matte(0x6a5a8a), .08, 1.25, .105, .12, .06, .01, easel);
  mesh(disc, matte(0xf2c048), -.15, 1.24, .097, .05, .05, 1, easel);
  for (const [x, z, c] of [[-.35, .25, 0xd86a6a], [-.18, .34, 0x6a9ad8], [.02, .3, 0xf2d060], [.2, .36, 0x7ab86a]]) {
    mesh(new THREE.CylinderGeometry(.05, .05, .08, 8), matte(0xe8e0d0), x, .04, z, 1, 1, 1, easel);
    mesh(new THREE.CylinderGeometry(.042, .042, .01, 8), matte(c), x, .085, z, 1, 1, 1, easel);
  }
  mesh(box, matte(0x8a6a48), .32, .09, .3, .03, .03, .26, easel).rotation.y = .6;
  // Floor cushions and a stack of books against the wall, and her slippers by the bed.
  const at = (angle, r) => [Math.sin(angle) * r, Math.cos(angle) * r];
  const [cx, cz] = at(-1.45, 3.45);
  mesh(round, matte(day ? 0xe8a07a : 0xa85a5a), cx, .1, cz, .34, .1, .34, decor);
  mesh(round, matte(day ? 0x8ab0a0 : 0x5a7a72), cx + .05, .25, cz - .05, .28, .08, .28, decor);
  const [bx, bz] = at(-1.85, 3.45);
  for (let i = 0; i < 5; i++) mesh(box, matte([0xb84a4a, 0x4a6ab8, 0xd8a84a, 0x5a9a5a, 0x8a5ab8][i]), bx, .04 + i * .075, bz, .36 - (i % 2) * .05, .07, .26, decor).rotation.y = i * .25;
  for (const side of [-1, 1]) {
    mesh(round, matte(0xd86a8a), 2.2 + side * .1, .04, 1.95, .06, .04, .13, decor);
    mesh(round, matte(0xf2f0e6), 2.2 + side * .1, .07, 1.91, .05, .03, .05, decor);
  }
}

/** A sparrow with wings, a tail and a beak, built on `parent` (it hops on a tap). */
export function addSparrow(THREE, kit, parent) {
  const { mesh, matte, round, facet } = kit;
  const brown = matte(0x9a6a44), dark = matte(0x6a4630);
  mesh(round, brown, 0, .08, 0, .08, .07, .12, parent);
  mesh(round, matte(0xe8d6b4), 0, .07, .05, .06, .05, .07, parent);
  mesh(round, brown, 0, .16, .07, .055, .055, .055, parent);
  for (const side of [-1, 1]) {
    mesh(round, dark, side * .07, .1, -.01, .02, .05, .1, parent).rotation.x = .2;
    mesh(round, matte(0x1a1410), side * .03, .18, .11, .012, .012, .012, parent);
  }
  mesh(kit.box, dark, 0, .1, -.15, .07, .015, .1, parent).rotation.x = -.35;
  mesh(facet, matte(0xe0a43c), 0, .16, .13, .016, .016, .035, parent);
}
