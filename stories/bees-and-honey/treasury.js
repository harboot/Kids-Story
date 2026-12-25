import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { RAINBOW, hexLid, hexRing } from './hive.js';
import { TAU, chance, createInstances, lambert } from './props.js';
import { addSky } from './sky.js';
import { addForest, addMountains } from './woods.js';

// The honey treasury (scene 9): a six-sided hall in the morning sun. Three great windows are
// open to the mountains, and three are pictures of coloured honey glass. The whole floor is
// honeycomb; six big rooms lie round Bibi's stand. Everything tall stays outside CLEAR.
export const CLEAR = 9;
export const STAND = Object.freeze({ height: 1.3, radius: 1.25 });
export const ROOM = Object.freeze({ far: 3.4, radius: 1.45, height: .8 });
const SIDE = 2.9, APOTHEM = 13, WALL = APOTHEM * 2 / Math.sqrt(3), HOLE = 5.1, MIDDLE = 6.6;
/** The side of wall `i`; the even ones are open windows, the odd ones pictures. */
export const wallAt = i => SIDE + i / 6 * TAU;
/** The middle of big room `i` on the floor: Bibi closes room 0, Titi stands on room 4. */
export const ROOMS = Object.freeze(Array.from({ length: 6 }, (_, i) => { const a = .75 + i / 6 * TAU; return Object.freeze([Math.sin(a) * ROOM.far, ROOM.height, Math.cos(a) * ROOM.far]); }));
export const treasuryGround = (x, z) => (Math.hypot(x, z) < CLEAR ? 1.65 : 6);

/** The colour of a picture at (x, y), about -5..5 both ways: a flower, a bee and a heart. */
const PICTURES = [
  (x, y) => { const r = Math.hypot(x, y - .5), a = Math.atan2(x, y - .5); if (r < .95) return 0xffd83c; if (r < 2.2 + 1 * Math.cos(a * 6)) return r < 1.9 ? 0xff5a9a : 0xff9cc4; if (Math.abs(x) < .5 && y < -.4) return 0x5ac05a; return y < -2.6 ? 0x8ad86a : 0x7ad0ff; },
  (x, y) => { if ((x + .1) ** 2 / 5.4 + y ** 2 / 2.2 < 1) return Math.floor((x + 6) / .85) % 2 ? 0xffc21a : 0x7a4218; if ((x - 2.7) ** 2 + (y - .1) ** 2 < 1.1) return 0xffdc48; for (const s of [-.9, .8]) if ((x - s) ** 2 / 1 + (y - 2.4) ** 2 / 1.9 < 1) return 0xe8f6ff; return (Math.round(x * 2) + Math.round(y * 2)) % 5 === 0 ? 0x9af0dc : 0x3cc0b0; },
  (x, y) => { const u = x / 2.6, v = (y + .1) / 2.6, k = (u * u + v * v - 1) ** 3 - u * u * v ** 3; if (k < -.12) return 0xff5a6a; if (k < .3) return 0xffb44a; return Math.hypot(x, y) > 3.9 ? 0xffe08a : 0xa88aff; },
];

/** Set `seal` (0..1, lids run over the floor), `shine` (0..1, light over the pictures) and `rooms[i].lid` (0..1). */
export function createTreasury(THREE, scene, kit) {
  const { mesh, round, matte } = kit, hall = addGroup(THREE, scene, 'Honey treasury'), color = new THREE.Color(), white = new THREE.Color(0xffffff), wax = matte(0xf0b45c), pale = matte(0xffdc9a);
  // Outside: a bright morning, woods and mountains far below.
  const sky = addSky(THREE, scene, { top: 0x5ab4f4, mid: 0xaee0fa, horizon: 0xfff0cc, sun: { size: 6, color: 0xfff6cc, direction: [Math.sin(SIDE) * 80, 26, Math.cos(SIDE) * 80] } }), land = addGroup(THREE, scene, 'Morning valley', 0, -8, 0); mesh(new THREE.CircleGeometry(92, 40).rotateX(-Math.PI / 2), matte(0x5fa04c), 0, 0, 0, 1, 1, 1, land); addForest(THREE, land, kit, { groundAt: () => 0, freeAt: () => true }); addMountains(THREE, land, kit);
  for (let i = 0; i < 36; i++) { const a = i * 2.39996, r = 19 + 17 * chance(i), s = 1.6 + 1.6 * chance(i + 40); mesh(round, matte([0x7cc45a, 0x62b04c, 0xf4a8c8, 0x92d068][i % 4]), Math.sin(a) * r, s * .6, Math.cos(a) * r, s * 1.2, s, s * 1.2, land); }

  // Six walls, each with a six-sided window, and a pointed roof of wax.
  const plate = new THREE.Shape(); plate.moveTo(-WALL / 2 - .1, 0); plate.lineTo(WALL / 2 + .1, 0); plate.lineTo(WALL / 2 + .1, 13); plate.lineTo(-WALL / 2 - .1, 13); plate.closePath(); const hole = new THREE.Path(); for (let i = 0; i <= 6; i++) hole[i ? 'lineTo' : 'moveTo'](Math.sin(i / 6 * TAU) * HOLE, MIDDLE + Math.cos(i / 6 * TAU) * HOLE); plate.holes.push(hole); const wallShape = new THREE.ExtrudeGeometry(plate, { depth: .7, bevelEnabled: false }), stone = lambert(THREE, 0xc4783a, { emissive: 0x2c1206 });
  const panes = [], cells = [], PANE = .46; for (let i = 0; i < 6; i++) { const a = wallAt(i), wall = addGroup(THREE, hall, 'Treasury wall', Math.sin(a) * APOTHEM, 0, Math.cos(a) * APOTHEM, a + Math.PI); mesh(wallShape, stone, 0, 0, -.7, 1, 1, 1, wall); mesh(hexRing(THREE, HOLE + .25, .5, .09), pale, 0, MIDDLE, -.1, 1, 1, 1, wall);
    for (let row = -10; row <= 10; row++) for (let n = -8; n <= 8; n++) { const x = (n + (row & 1) / 2) * PANE * Math.sqrt(3), y = row * PANE * 1.5, inside = Math.max(Math.abs(x), Math.abs(x) * .5 + Math.abs(y) * Math.sqrt(3) / 2) < HOLE * .866 - .1; if (i % 2 && inside) panes.push([a, x, y, PICTURES[(i - 1) / 2](x, y)]); }
    for (let n = 0; n < 16; n++) { const y = .9 + (n % 8) * 1.55, x = (n < 8 ? -1 : 1) * (6.75 - .4 * (n % 2)); if (Math.abs(y - MIDDLE) > 1.2) cells.push([a, x, y, n + i * 20]); }
    for (let k = 0; k < 7; k++) mesh(round, k % 2 ? pale : wax, WALL / 2, .5 + k * 2, .1, .62, 1.15, .62, wall); }
  mesh(new THREE.ConeGeometry(WALL * 1.02, 5.5, 6).rotateY(SIDE + Math.PI / 6), lambert(THREE, 0xa8622e, { side: THREE.DoubleSide, emissive: 0x3a1a08 }), 0, 15.7, 0, 1, 1, 1, hall).name = 'Treasury roof';
  const onWall = (a, x, y, out) => { const yaw = a + Math.PI; return [Math.sin(a) * APOTHEM + Math.cos(yaw) * x + Math.sin(yaw) * out, y, Math.cos(a) * APOTHEM - Math.sin(yaw) * x + Math.cos(yaw) * out]; }; const pictures = addGroup(THREE, hall, 'Glass pictures'), glass = createInstances(THREE, pictures, 'Glass panes', hexLid(THREE, PANE * .93, .05), new THREE.MeshBasicMaterial({ color: 0xffffff }), panes.length), tints = panes.map(([a, x, y, tint], i) => { glass.put(i, onWall(a, x, MIDDLE + y, -.2), 1, [0, a + Math.PI, 0]); const one = new THREE.Color(tint).multiplyScalar(.82 + .16 * chance(i)); glass.mesh.setColorAt(i, one); return one; });
  const rims = createInstances(THREE, hall, 'Wall rooms', hexRing(THREE, .72, .3), wax, cells.length), fills = createInstances(THREE, hall, 'Wall honey', hexLid(THREE, .6, .1), lambert(THREE, 0xffffff, { emissive: 0x6a3000 }), cells.length); cells.forEach(([a, x, y, n], i) => { rims.put(i, onWall(a, x, y, .02), 1, [0, a + Math.PI, 0]); fills.put(i, onWall(a, x, y, .12), 1, [0, a + Math.PI, 0]); fills.color(i, [0xffb52e, 0xf7941c, 0xffd04a][n % 3]); });

  // Coloured light from the glass falls on the floor.
  for (const [i, tint] of [[1, 0xffa8cc], [3, 0xa0f0dc], [5, 0xc8b4ff]]) { const a = wallAt(i), patch = mesh(new THREE.CircleGeometry(1.7, 6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: tint, transparent: true, opacity: .3, depthWrite: false }), Math.sin(a) * 7.3, .3, Math.cos(a) * 7.3, 1, 1, 1, hall); patch.name = 'Coloured light'; }
  // The floor of small rooms, which get their lids while Bibi works.
  mesh(new THREE.CylinderGeometry(15.4, 13, 1.4, 6).rotateY(SIDE + Math.PI / 6), matte(0xb86c30), 0, -.72, 0, 1, 1, 1, hall); const small = [], SIZE = .66, reach = (x, z) => Math.max(...[0, 1, 2, 3, 4, 5].map(i => x * Math.sin(wallAt(i)) + z * Math.cos(wallAt(i)))); for (let row = -14; row <= 14; row++) for (let i = -13; i <= 13; i++) { const x = (i + (row & 1) / 2) * SIZE * Math.sqrt(3), z = row * SIZE * 1.5, r = Math.hypot(x, z); if (reach(x, z) < 12.5 && r > .9 && !ROOMS.some(([cx, , cz]) => Math.hypot(x - cx, z - cz) < 1.15)) small.push([x, z, r, i * 7 + row * 13]); }
  const walls = createInstances(THREE, hall, 'Small rooms', hexRing(THREE, SIZE, .26, .13).rotateX(-Math.PI / 2), wax, small.length), honey = createInstances(THREE, hall, 'Small honey', hexLid(THREE, SIZE * .9).rotateX(-Math.PI / 2), lambert(THREE, 0xffa81e, { emissive: 0x8a4400 }), small.length), lids = createInstances(THREE, hall, 'Small lids', hexLid(THREE, SIZE * .88, .1).rotateX(-Math.PI / 2), lambert(THREE, 0xffffff, { emissive: 0x1c1008 }), small.length); small.forEach(([x, z, , n], i) => { walls.put(i, [x, 0, z]); honey.put(i, [x, .13, z]); lids.color(i, [0xffe8b8, 0xffd89a, 0xfff2d4, 0xffe0c4][Math.floor(chance(n) * 4)]); });

  // Bibi's stand, and the six big rooms: honey that shrinks behind a growing lid, then a seal.
  mesh(new THREE.CylinderGeometry(STAND.radius, STAND.radius + .2, STAND.height, 6), wax, 0, STAND.height / 2, 0, 1, 1, 1, hall); mesh(new THREE.CylinderGeometry(STAND.radius + .08, STAND.radius + .08, .12, 6), pale, 0, STAND.height - .05, 0, 1, 1, 1, hall);
  const chambers = addGroup(THREE, scene, 'Big rooms'), rooms = ROOMS.map(([x, y, z], i) => {
    const base = addGroup(THREE, chambers, 'Big room', x, 0, z, .75 + i / 6 * TAU), R = ROOM.radius; mesh(new THREE.CylinderGeometry(R, R + .12, y - .04, 6), wax, 0, (y - .04) / 2, 0, 1, 1, 1, base); mesh(new THREE.TorusGeometry(R * .95, .09, 5, 6).rotateX(-Math.PI / 2).rotateY(Math.PI / 6), pale, 0, y - .03, 0, 1, 1, 1, base);
    const top = addGroup(THREE, base, 'Wax lid', 0, y - .03, 0); mesh(hexLid(THREE, R * .93, .1).rotateX(-Math.PI / 2), matte(0xfff0cc), 0, -.05, 0, 1, 1, 1, top); const open = addGroup(THREE, base, 'Open honey', 0, y + .02, 0); mesh(hexLid(THREE, R * .9).rotateX(-Math.PI / 2), lambert(THREE, 0xffa41a, { emissive: 0x9a4c00 }), 0, .055, 0, 1, 1, 1, open); mesh(new THREE.TorusGeometry(R * .9, .055, 5, 6).rotateX(-Math.PI / 2).rotateY(Math.PI / 6), pale, 0, .055, 0, 1, 1, 1, open); for (const [bx, bz, s] of [[.4, .3, .1], [-.35, .5, .07], [-.2, -.5, .09]]) mesh(round, lambert(THREE, 0xffdc7a, { emissive: 0x8a5000 }), bx, .07, bz, s, s * .5, s, open);
    const seal = addGroup(THREE, base, 'Flower seal', 0, y + .05, 0), tint = matte(RAINBOW[i]); for (let n = 0; n < 6; n++) mesh(round, tint, Math.sin(n / 6 * TAU) * .42, 0, Math.cos(n / 6 * TAU) * .42, .24, .07, .24, seal); mesh(round, lambert(THREE, 0xffd23c, { emissive: 0x5a3a00 }), 0, .03, 0, .24, .09, .24, seal); return { base, top, open, seal, lid: 0, mark: 0, lift: 0 };
  });
  let time = 0, run = 0, lit = true, last = -1;
  const place = { object: hall, chambers, rooms, pictures, seal: 0, shine: 0,
    update(dt) {
      time += dt; sky.update(dt); for (const { base, open, seal, lid, mark, lift } of rooms) { const gap = 1 - smooth(lid); open.scale.set(Math.max(.001, gap), 1, Math.max(.001, gap)); open.visible = gap > .01; seal.scale.setScalar(Math.max(.001, mark)); seal.visible = mark > .01; base.position.y = lift; }
      if (place.seal !== last) { last = place.seal; small.forEach(([x, z, r, n], i) => { const k = smooth(Math.min(1, Math.max(0, last * 16 - r - 1.2 * chance(n)))); lids.put(i, [x, .2, z], Math.max(.001, k)); }); }
      run += dt * 5; if (place.shine > .002 || lit) { lit = place.shine > .002; panes.forEach(([a, x, y], i) => { const k = Math.max(0, Math.sin(run - Math.hypot(x, y) * 1.1 + a)) ** 2 * smooth(place.shine); glass.mesh.setColorAt(i, color.copy(tints[i]).lerp(white, .6 * k)); }); glass.mesh.instanceColor.needsUpdate = true; }
    },
    reset() { time = run = 0; lit = true; last = -1; sky.reset(); place.seal = place.shine = 0; for (const room of rooms) Object.assign(room, { lid: 0, mark: 0, lift: 0 }); place.update(0); } };
  place.reset();
  return place;
}
