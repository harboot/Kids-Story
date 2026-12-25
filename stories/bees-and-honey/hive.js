import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { crowdBeeShape } from './bee.js';
import { TAU, chance, createInstances, lambert, shapeOf } from './props.js';

// The great hall of the hive as a bee sees it: a dome of six-sided rooms full of honey,
// pollen and sleeping babies, combs that hang from the ceiling, and a round door with the
// bright meadow outside. Everything tall stays outside CLEAR, the ring the camera turns in.
export const CLEAR = 9;
export const DOME = Object.freeze({ radius: 19, height: 17 });
export const domePoint = (a, up, inset = 0) => { const r = (DOME.radius - inset) * Math.cos(up); return [Math.sin(a) * r, (DOME.height - inset) * Math.sin(up), Math.cos(a) * r]; };
/** How far a wall cell at height angle `up` looks down, so that it faces the hall. */
export const downward = up => Math.atan2(Math.sin(up) / DOME.height, Math.cos(up) / DOME.radius);

const DOOR_SIDE = Math.PI + .42;
export const DOOR = Object.freeze({ side: DOOR_SIDE, radius: 3.7, center: Object.freeze(domePoint(DOOR_SIDE, .3)) });
/** The wax hill where the queen stands: x, z, height. */
export const DAIS = Object.freeze({ x: 3.6, z: -.6, height: 1.9 });
/** The combs that hang from the ceiling: the side they are on; all at the same distance and height. */
export const COMBS = Object.freeze({ sides: Object.freeze([-1.95, -1.2, -.35, .6, 1.45, 2.3]), distance: 12.5, top: 13, drop: 6, half: 3 });

/** The height of the wax floor. */
export const floorAt = (x, z) => .1 * Math.sin(x * .7 + .4) * Math.cos(z * .6) + DAIS.height * smooth(1 - (Math.hypot(x - DAIS.x, z - DAIS.z) - 1.2) / 2.1) + Math.max(0, Math.hypot(x, z) - 11) * .25;

/** Where the props of hive-life.js stand on the floor. */
const on = (x, z, up = 0) => [x, floorAt(x, z) + up, z];
const atDoor = (side, r) => on(Math.sin(DOOR.side + side) * r, Math.cos(DOOR.side + side) * r);
export const PLACES = Object.freeze({
  pool: on(-4.6, 3), babies: on(4.2, -5.8), pollen: on(-4.9, -4.4), sweeper: on(4.6, 4.2),
  fanners: atDoor(0, 13.4), bowl: on(Math.sin(2.3) * COMBS.distance, Math.cos(2.3) * COMBS.distance),
});
export const CARRIERS = Object.freeze({ radius: 9.8, count: 3 });

// Bibi's bed: a small standing comb in the middle of the hall. Its middle upper room is hers.
const ROOM = .92, APOTHEM = ROOM * Math.sqrt(3) / 2;
export const BED = Object.freeze({ room: Object.freeze([0, APOTHEM * 3, 0]), floor: APOTHEM * 2, top: APOTHEM * 4, sideX: ROOM * 1.5, sideTop: APOTHEM * 3, front: 1.2 });

/** What the camera must clear at (x, z). */
export const hiveGround = (x, z) => {
  const r = Math.hypot(x, z);
  if (r > 13) return 20;
  if (r < 1.5) return BED.top + 1.9;
  if (r < 2.6) return BED.sideTop + 1.3;
  if (Math.hypot(x - DAIS.x, z - DAIS.z) < 2.4) return DAIS.height + 2.3;
  const low = Math.abs(r - CARRIERS.radius) < .9 || Object.values(PLACES).some(([px, , pz]) => Math.hypot(x - px, z - pz) < 1.9);
  return floorAt(x, z) + (low ? 2.4 : 0);
};

/** A six-sided room without its back wall: pointed at the top, open toward +z. */
export function hexRing(THREE, r, depth, wall = .17) {
  const corners = [], at = (i, radius, z) => [Math.sin(i / 6 * TAU) * radius, Math.cos(i / 6 * TAU) * radius, z], inner = r * (1 - wall);
  for (let i = 0; i < 6; i++) {
    const quad = (a, b, c, d) => corners.push(a, b, c, a, c, d);
    quad(at(i, r, depth), at(i, inner, depth), at(i + 1, inner, depth), at(i + 1, r, depth)); // the rim
    quad(at(i, inner, depth), at(i, inner, 0), at(i + 1, inner, 0), at(i + 1, inner, depth)); // inside
    quad(at(i, r, 0), at(i, r, depth), at(i + 1, r, depth), at(i + 1, r, 0)); // outside
  }
  return shapeOf(THREE, corners);
}
/** A six-sided lid at height 0, a little rounded toward +z. */
export function hexLid(THREE, r, bulge = 0) {
  const corners = [];
  for (let i = 0; i < 6; i++) corners.push([0, 0, bulge], [Math.sin((i + 1) / 6 * TAU) * r, Math.cos((i + 1) / 6 * TAU) * r, 0], [Math.sin(i / 6 * TAU) * r, Math.cos(i / 6 * TAU) * r, 0]);
  return shapeOf(THREE, corners);
}

export const RAINBOW = Object.freeze([0xff6a7a, 0xffa84a, 0xffe45a, 0x8ae06a, 0x5ac4ff, 0xb48aff]);
export const FILLS = Object.freeze({ honey: [0xf7a01c, 0xffb52e, 0xe88812], lid: [0xd9a05a, 0xc88c4a, 0xe4b26c], pollen: [0xff8ab4, 0xffe45a, 0xb48ae8, 0xff7a3c, 0x9ad85a], empty: [0x4a2818, 0x5a321c, 0x41221a] });

/**
 * The hall. Set `dawn` (0 before sunrise .. 1 morning) and `glow` (0..1: the honey rooms
 * light up in rings of colour that climb the walls); `update(dt)` moves its crowd and dust.
 */
export function createHive(THREE, scene, kit) {
  const { mesh, box, round, matte } = kit, hall = addGroup(THREE, scene, 'Hive'), color = new THREE.Color(), other = new THREE.Color();
  const near = (point, center, radius) => Math.hypot(...point.map((v, i) => v - center[i])) < radius;

  // The floor: dark toasted wax in many browns, with amber paths between darker hollows.
  const browns = [0x5a3420, 0x6e4226, 0x82502c, 0x966034, 0x4e2c22].map(hex => new THREE.Color(hex)), corners = [], colors = [], STEP = 1;
  for (let x = -20; x < 20; x += STEP) for (let z = -20; z < 20; z += STEP) {
    if (Math.hypot(x + .5, z + .5) > 19.4) continue;
    for (const [n, face] of [[[x, z], [x, z + STEP], [x + STEP, z + STEP]], [[x, z], [x + STEP, z + STEP], [x + STEP, z]]].entries()) {
      const patch = 1.6 + 1.2 * Math.sin(x * .4 + 1.7 * Math.sin(z * .3)) + 1.1 * chance((x + 40) * 97 + (z + 40) * 5 + n), low = Math.max(0, Math.min(3, Math.floor(patch)));
      color.copy(browns[low]).lerp(browns[low + 1], Math.max(0, Math.min(1, patch - low)));
      for (const [px, pz] of face) { corners.push([px, floorAt(px, pz), pz]); colors.push(color.r, color.g, color.b); }
    }
  }
  const ground = shapeOf(THREE, corners); ground.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  mesh(ground, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 0, 0, 0, 1, 1, 1, hall).name = 'Hive floor';
  // Rooms under the floor: low rims, some filled with honey or closed with a lid.
  const tiles = [], TILE = .8;
  for (let row = -12; row <= 12; row++) for (let i = -9; i <= 9; i++) {
    const x = (i + (row & 1) / 2) * TILE * Math.sqrt(3), z = row * TILE * 1.5, r = Math.hypot(x, z);
    if (r > 2.4 && r < 13 && Math.sin(x * .5 + 1) * Math.cos(z * .45 - .6) + .35 * chance(row * 31 + i) > .1 && Math.abs(floorAt(x + .6, z) - floorAt(x - .6, z)) < .3) tiles.push([x, z, row * 31 + i]);
  }
  const slope = (x, z) => [-Math.PI / 2 + Math.atan2(floorAt(x, z + .4) - floorAt(x, z - .4), .8) * -1, 0, 0];
  const rims = createInstances(THREE, hall, 'Floor rooms', hexRing(THREE, TILE, .1), matte(0xb87a3e), tiles.length), beds = createInstances(THREE, hall, 'Floor fillings', hexLid(THREE, TILE * .9, .03), lambert(THREE, 0xffffff, { emissive: 0x1c0e04 }), tiles.length);
  tiles.forEach(([x, z, n], i) => {
    const tint = chance(n + 5) < .4 ? FILLS.honey : FILLS.lid, y = floorAt(x, z);
    rims.put(i, [x, y + .02, z], 1, slope(x, z)); beds.put(i, [x, y + .06, z], 1, slope(x, z)); beds.color(i, color.set(tint[i % 3]).multiplyScalar(.72).getHex());
  });

  // The wall behind the rooms, with a round hole for the door.
  const wall = [], wallColors = [], SIDES = 128, RISES = 30;
  for (let i = 0; i < SIDES; i++) for (let k = -1; k < RISES; k++) {
    const p = (n, m) => domePoint(n / SIDES * TAU, m / RISES * Math.PI / 2);
    if (near(p(i + .5, k + .5), DOOR.center, 3.9)) continue;
    color.set(0x8a4e26).lerp(other.set(0x5c2f22), smooth(k / RISES * 1.2)).multiplyScalar(.85 + .3 * chance(i * 37 + k));
    for (const [n, m] of [[i, k], [i + 1, k], [i + 1, k + 1], [i, k], [i + 1, k + 1], [i, k + 1]]) { wall.push(p(n, m)); wallColors.push(color.r, color.g, color.b); }
  }
  const shell = shapeOf(THREE, wall); shell.setAttribute('color', new THREE.Float32BufferAttribute(wallColors, 3));
  mesh(shell, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide }), 0, 0, 0, 1, 1, 1, hall).name = 'Hive wall';

  // Rows of rooms all over the wall: honey, lids, pollen, and dark empty ones.
  const cells = [], ROOMS = 1.04;
  for (let row = 0; row < 15; row++) {
    const up = .03 + row * .087, count = Math.floor(TAU * DOME.radius * Math.cos(up) / (ROOMS * 1.78));
    for (let i = 0; i < count; i++) {
      const a = (i + (row % 2) / 2) / count * TAU, at = domePoint(a, up, .1);
      if (near(at, DOOR.center, 5)) continue;
      const area = Math.sin(a * 3 + row * .5) + .6 * Math.sin(a * 7 - row * .8) + .5 * chance(row * 101 + i);
      cells.push({ at, up, turn: [downward(up), a + Math.PI, 0], kind: area > .75 ? 'honey' : area > -.1 ? 'lid' : area > -.55 ? 'pollen' : area > -.9 ? 'honey' : 'empty', n: row * 101 + i });
    }
  }
  const walls = createInstances(THREE, hall, 'Wall rooms', hexRing(THREE, ROOMS, .5), matte(0xd08c42), cells.length), fills = createInstances(THREE, hall, 'Wall fillings', hexLid(THREE, ROOMS * .9, .1), lambert(THREE, 0xffffff, { emissive: 0x2a1606 }), cells.length);
  const base = cells.map(({ at, turn, kind, n }, i) => { const list = FILLS[kind], tint = list[Math.floor(chance(n + 9) * list.length)]; walls.put(i, at, 1, turn); fills.put(i, [at[0] * (kind === 'lid' ? .982 : .995), at[1], at[2] * (kind === 'lid' ? .982 : .995)], 1, turn); fills.color(i, tint); return new THREE.Color(tint); });
  const singers = cells.flatMap((cell, i) => (cell.kind === 'honey' || cell.kind === 'pollen' ? [i] : []));

  // Combs hanging from the ceiling, with rooms on both faces.
  const small = .6, hanging = [];
  for (const side of COMBS.sides) {
    const comb = addGroup(THREE, hall, 'Hanging comb', Math.sin(side) * COMBS.distance, COMBS.top, Math.cos(side) * COMBS.distance, side + Math.PI);
    mesh(new THREE.SphereGeometry(1, 18, 12), matte(0xb06c30), 0, 0, 0, COMBS.half, COMBS.drop, .26, comb);
    for (let row = 0; row * small * 1.5 < COMBS.drop; row++) for (let i = -5; i <= 5; i++) {
      const x = (i + (row & 1) / 2) * small * Math.sqrt(3), y = -row * small * 1.5;
      if (Math.hypot((Math.abs(x) + .3) / COMBS.half, (y - .4) / COMBS.drop) < 1) hanging.push([side, x, y, 1, hanging.length], [side, x, y, -1, hanging.length + 1]);
    }
  }
  const hung = createInstances(THREE, hall, 'Comb rooms', hexRing(THREE, small, .2), matte(0xe2a452), hanging.length), sweets = createInstances(THREE, hall, 'Comb fillings', hexLid(THREE, small * .88, .07), lambert(THREE, 0xffffff, { emissive: 0x3a1c04 }), hanging.length);
  hanging.forEach(([side, x, y, face, n], i) => {
    // The comb's own right hand and front, in the hall.
    const yaw = side + Math.PI, put = out => [Math.sin(side) * COMBS.distance + Math.cos(yaw) * x + Math.sin(yaw) * out * face, COMBS.top + y, Math.cos(side) * COMBS.distance - Math.sin(yaw) * x + Math.cos(yaw) * out * face], turn = [0, yaw + (face < 0 ? Math.PI : 0), 0];
    hung.put(i, put(.2), 1, turn); sweets.put(i, put(.27), 1, turn); sweets.color(i, (chance(n * 3 + 1) < .68 ? FILLS.honey : FILLS.lid)[n % 3]);
  });

  // The door: a thick wax ring, and outside it the sky, the sun, hills and big flowers.
  const [dx, dy, dz] = DOOR.center, out = addGroup(THREE, hall, 'Door', dx, dy, dz, DOOR.side), looks = new Map();
  const bright = tint => { if (!looks.has(tint)) looks.set(tint, lambert(THREE, tint, { fog: false, emissive: tint, emissiveIntensity: .35 })); return looks.get(tint); };
  mesh(new THREE.TorusGeometry(4.1, .8, 8, 30), matte(0xd99a4e), 0, 0, -.1, 1, 1, 1, out);
  for (let i = 0; i < 16; i++) mesh(round, matte([0xf0b45c, 0xc88640][i % 2]), Math.sin(i / 16 * TAU) * 3.95, Math.cos(i / 16 * TAU) * 3.95, -.75, .42, .42, .3, out);
  const sky = new THREE.PlaneGeometry(190, 120, 1, 12), skyColors = [], heights = sky.attributes.position;
  for (let i = 0; i < heights.count; i++) { color.set(0xffe8b4).lerp(other.set(0x66b8f0), smooth((heights.getY(i) + 14) / 42)); skyColors.push(color.r, color.g, color.b); }
  sky.setAttribute('color', new THREE.Float32BufferAttribute(skyColors, 3));
  mesh(sky.rotateY(Math.PI), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }), 0, 0, 62, 1, 1, 1, out).name = 'Morning sky';
  mesh(new THREE.CircleGeometry(4, 28).rotateY(Math.PI), new THREE.MeshBasicMaterial({ color: 0xfff6cc, fog: false }), 7, 8.5, 60, 1, 1, 1, out).name = 'Morning sun';
  for (const [x, y, z, w, h, tint] of [[-20, -13, 52, 30, 14, 0x8cc87a], [22, -14, 48, 28, 13, 0x7abc6a], [2, -15, 40, 34, 12, 0x68b058], [-16, -13, 28, 22, 8, 0x58a04a], [14, -12, 24, 20, 6.5, 0x4f9444]]) mesh(round, bright(tint), x, y, z, w, h, 8, out);
  for (const [x, y, s, w] of [[-14, 9, 1.5, 1], [15, 14, 1.1, 1], [-3, 15, .9, 1]]) for (const [d, u, r] of [[-3, 0, 1.6], [0, .6, 2.4], [3, 0, 1.8]]) mesh(round, bright(0xffffff), x + d * s * w, y + u * s, 57, r * s * 1.2, r * s * .8, r * s * .5, out);
  for (const [i, [x, y, z, s, tint]] of [[-5, -4.4, 9, 1.4, 0xff7aa8], [4.6, -3.4, 11, 1.6, 0xffffff], [1, -5.6, 8, 1.2, 0xb08aff], [-9, -3, 15, 1.8, 0xff9a4a], [10, -4, 16, 1.7, 0xffe45a]].entries()) {
    mesh(new THREE.CylinderGeometry(.12, .16, 12, 6).translate(0, -6, 0), bright(0x58a848), x, y, z, 1, 1, 1, out);
    for (let n = 0; n < 9; n++) { const a = n / 9 * TAU + i; mesh(round, bright(tint), x + Math.sin(a) * s * .8, y + Math.cos(a) * s * .8, z - .1, s * .42, s * .42, .14, out); }
    mesh(round, bright(0xffc83a), x, y, z - .3, s * .45, s * .45, .3, out);
  }

  // Bibi's bed: her room in the middle, closed rooms round it, the same on the back.
  const bed = addGroup(THREE, hall, 'Bed comb'), wax = matte(0xf0b860), flat = hexRing(THREE, ROOM, BED.front * 2, .13).rotateZ(Math.PI / 6), lid = hexLid(THREE, ROOM * .88, .12).rotateZ(Math.PI / 6);
  for (const [x, y] of [[0, APOTHEM], [0, APOTHEM * 3], ...[-1, 1].flatMap(s => [[s * BED.sideX, 0], [s * BED.sideX, APOTHEM * 2]])]) {
    mesh(flat, wax, x, y, -BED.front, 1, 1, 1, bed);
    const hers = x === 0 && y > APOTHEM * 2;
    mesh(lid, matte(hers ? 0x7a4426 : 0xf7a01c), x, y, hers ? -BED.front + .1 : BED.front - .16, 1, 1, 1, bed);
    mesh(lid, matte(0xe0a458), x, y, -BED.front + .12, 1, 1, 1, bed).rotation.y = Math.PI;
  }
  mesh(round, matte(0xff9ec0), 0, BED.floor + .1, -.1, .5, .12, .95, bed); // a petal to sleep on
  for (const s of [-1, 1]) mesh(round, matte(0xffc4d8), s * .3, BED.floor + .12, .1, .24, .1, .7, bed);

  // A ray of sun through the door, and dust that shines in it.
  const beamLook = new THREE.MeshBasicMaterial({ color: 0xffdf90, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false });
  const from = new THREE.Vector3(...DOOR.center), to = new THREE.Vector3(0, BED.floor + .4, 1.4), length = from.distanceTo(to);
  const beam = mesh(new THREE.CylinderGeometry(3.2, 1.5, length, 20, 1, true).translate(0, length / 2, 0), beamLook, ...to.toArray(), 1, 1, 1, hall); beam.name = 'Ray of sun'; beam.renderOrder = 2;
  beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), from.clone().sub(to).normalize());
  const DUST = 60, dust = createInstances(THREE, hall, 'Golden dust', new THREE.IcosahedronGeometry(.045, 0), new THREE.MeshBasicMaterial({ color: 0xffe6a0 }), DUST);

  // The crowd: bees that walk over the walls, and some that fly under the ceiling.
  const WALKERS = 64, FLYERS = 12, crowd = createInstances(THREE, hall, 'Bee crowd', crowdBeeShape(THREE), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), WALKERS + FLYERS);
  const lights = { dim: new THREE.Color(0x8f86c4), day: new THREE.Color(0xfff0d2), fogDim: new THREE.Color(0x3a2438), fogDay: new THREE.Color(0xc07a3a) };

  let time = 0, song = 0, lit = false;
  const hive = {
    object: hall, dawn: 1, glow: 0,
    /** Sets the light of the hall; `rig` is what setupSceneLighting returned. */
    light(rig) {
      const k = smooth(hive.dawn);
      rig.hemisphere.color.copy(lights.dim).lerp(lights.day, k); rig.hemisphere.intensity = 1.5 + 1.1 * k; rig.sun.intensity = .5 + 1.5 * k;
      scene.fog.color.copy(lights.fogDim).lerp(lights.fogDay, k); scene.background.copy(scene.fog.color); beamLook.opacity = .15 * k;
    },
    update(dt) {
      time += dt;
      for (let i = 0; i < DUST; i++) { const a = i * 2.39996 + time * .05 * (.5 + chance(i)), r = 1.8 + 6.5 * chance(i + 70); dust.put(i, [Math.sin(a) * r, 2.6 + 5 * chance(i + 140) + .5 * Math.sin(time * .4 + i), Math.cos(a) * r], .6 + .4 * Math.sin(time * 1.3 + i)); }
      for (let i = 0; i < WALKERS; i++) {
        const way = i % 2 ? 1 : -1, up = .12 + 1.05 * chance(i + 210) + .03 * Math.sin(time * .5 + i), a = i / WALKERS * TAU + way * time * (.012 + .014 * chance(i + 280)), at = domePoint(a, up, .75);
        crowd.put(i, at, near(at, DOOR.center, 5.4) ? .001 : .9, [downward(up), a + Math.PI, way * Math.PI / 2 + .25 * Math.sin(time * .7 + i * 2)]);
      }
      for (let i = 0; i < FLYERS; i++) {
        const way = i % 2 ? 1 : -1, a = i / FLYERS * TAU + way * time * (.12 + .05 * chance(i + 330)), r = 9.6 + 1.4 * chance(i + 360);
        crowd.put(WALKERS + i, [Math.sin(a) * r, 8 + 2.2 * chance(i + 390) + .4 * Math.sin(time * 1.1 + i), Math.cos(a) * r], .8, [-Math.PI / 2, a + Math.PI + way * Math.PI / 2, 0]);
      }
      // The wall organ: rings of colour climb from the floor to the ceiling.
      song += dt * hive.glow * 2.6;
      if (hive.glow > .002 || lit) {
        lit = hive.glow > .002;
        for (const i of singers) { const wave = Math.max(0, Math.sin(song * 1.4 - cells[i].up * 5)) ** 2 * smooth(hive.glow); fills.color(i, color.copy(base[i]).lerp(other.set(RAINBOW[Math.floor(chance(cells[i].n + 40) * 6)]), wave).multiplyScalar(1 + .9 * wave)); }
        fills.mesh.instanceColor.needsUpdate = true;
      }
    },
    reset() { time = song = 0; hive.glow = 0; hive.dawn = 0; lit = true; hive.update(0); },
  };
  hive.reset();
  return hive;
}
