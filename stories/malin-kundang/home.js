import { addGroup } from '../../core/geometry.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createDryingRack, createFishLine } from './drying-fish.js';
import { createGarden, createLand, patches, spots } from './plants.js';
import { createSky } from './sky.js';
import { createGadang } from './village.js';

// Ibu's yard on the hill above the village (scenes 1 and 7): a stilt house with a thatched
// roof, a dirt yard, racks of drying fish and a green garden. The village and the sea lie
// below the edge of the hill, toward +z. The door is far taller than Malin (1.61): he and
// Ibu walk through it upright.
export const HOUSE = Object.freeze({ x: 0, z: -3.2, width: 5.2, depth: 3.8, floor: 1.08, wall: 2.5 });
export const PORCH = Object.freeze({ depth: .9, steps: 5 });
export const DOOR = Object.freeze({ x: -.55, width: 1.15, height: 2.15 });
const PITCH = .78, OVERHANG = .45;
const EAVE = HOUSE.floor + HOUSE.wall, ROOF_HALF = HOUSE.depth / 2 + PORCH.depth / 2 + OVERHANG;
const RIDGE = EAVE + Math.tan(PITCH) * ROOF_HALF;
const edge = 15.5, drop = 6.5;

/** The highest point the camera must clear at (x, z) in the yard. */
export function homeGround(x, z) {
  const { x: hx, z: hz, width, depth } = HOUSE;
  if (Math.abs(x - hx) < width / 2 + .7 && z > hz - depth / 2 - .7 && z < hz + depth / 2 + PORCH.depth + .7) return RIDGE + .15;
  for (const [bx, bz] of BANANAS) if (Math.hypot(x - bx, z - bz) < 1.4) return 3.2;
  for (const [px, pz, h] of PALMS) if (Math.hypot(x - px, z - pz) < 2) return h + .6;
  for (const [tx, tz, h] of TREES) if (Math.hypot(x - tx, z - tz) < h * .48) return h + .3;
  return z > edge ? -drop : .1;
}

const BANANAS = [[-4.7, -1], [4.9, -4], [-4.6, -5]];
const PALMS = [
  [-7.8, 1.9, 5.4], [7, .6, 5], [7.8, -6, 5.6], [-8.6, -5.4, 5.2], [10.5, 6.5, 4.8], [-10.8, 7.4, 5.1],
  [-7.2, 11.2, 5.3], [9.2, 11.6, 4.9], [-13.4, -8.5, 5.6], [13, -9.5, 5.5], [15.4, 9.8, 5.2], [-15.2, 12.4, 5.5],
];
const TREES = [
  [-7.6, -9.8, 4.8], [-2.6, -9.6, 5.2], [2.7, -10.3, 4.7], [7, -10.6, 5.3], [11.2, -4, 4.6], [-12.2, -2.4, 4.9],
  [-13.8, 3.4, 4.5], [13.4, 2.6, 4.8], [-11.8, 11.8, 4.3], [13, 13, 4.4], [-17, -5, 5.2], [17.4, -5.6, 5.1],
];
// Fish drying round the yard, clear of the ring in which the play cameras turn.
const RACKS = [[-5.5, 3.4, .3], [-5.2, 5.6, .12], [5.9, 3.7, -.35], [5.7, 5.9, -.15], [-7.6, 5, .2]];
const LINES = [[-4.7, 7.6, .35], [6.3, 7.7, -.3], [-7, 7.1, .2]];

const pathX = z => .5 + .6 * Math.sin((z - 3.6) * .5);
/** Whether a plant may stand here: not in the dirt yard, on the path or under a rack. */
function green(x, z) {
  if (z > edge - .5 || Math.hypot(x / 6.2, (z + 1) / 5.4) < 1) return false;
  if (z > 2 && Math.abs(x - pathX(z)) < 1.05) return false;
  return [...RACKS, ...LINES].every(([rx, rz]) => Math.hypot(x - rx, z - rz) > 1.05);
}

function createStiltHouse(THREE, scene, kit) {
  const { mesh, matte, box, round } = kit;
  const { x, z, width, depth, floor, wall } = HOUSE;
  const house = addGroup(THREE, scene, 'Ibu’s stilt house', x, 0, z);
  const post = matte(0x5e3f2d), plank = matte(0x9b6e48), board = matte(0x86593c), dark = matte(0x3b2c27);
  const trim = matte(0xd99b55), cream = matte(0xe9c486), rail = matte(0x7a5038);
  const front = depth / 2, porch = front + PORCH.depth;
  for (const px of [-.47, -.16, .16, .47]) for (const pz of [-.44, 0, .44]) mesh(box, post, px * width, floor / 2 - .03, pz * depth, .19, floor - .06, .19, house);
  for (const px of [-.47, .16, .47]) mesh(box, post, px * width, floor / 2 - .03, porch - .1, .16, floor - .06, .16, house);
  mesh(box, plank, 0, floor - .06, PORCH.depth / 2, width + .1, .12, depth + PORCH.depth, house);
  // Walls of vertical boards on either side of the doorway, and a panel above it.
  const left = DOOR.x - DOOR.width / 2, right = DOOR.x + DOOR.width / 2;
  for (const [from, to] of [[-width / 2, left], [right, width / 2]]) {
    const count = Math.round((to - from) / .3), step = (to - from) / count;
    for (let i = 0; i < count; i++) mesh(box, i % 2 ? plank : board, from + (i + .5) * step, floor + wall / 2 - (i % 2) * .01, front, step + .01, wall - (i % 2) * .02, i % 2 ? .056 : .07, house);
  }
  mesh(box, board, DOOR.x, floor + (DOOR.height + wall) / 2, front, DOOR.width + .01, wall - DOOR.height, .07, house);
  mesh(box, board, 0, floor + wall / 2, -front, width, wall, .07, house);
  for (const side of [-1, 1]) mesh(box, board, side * width / 2, floor + wall / 2, 0, .07, wall, depth, house);
  for (const px of [-width / 2, width / 2]) for (const pz of [-front, front]) mesh(box, post, px, floor + wall / 2 - .02, pz, .15, wall - .04, .15, house);
  // A dark hall behind the doorway, deep enough for the door leaf to swing into.
  const hall = 2.1;
  mesh(box, dark, DOOR.x, floor + wall / 2, front - hall, DOOR.width + .5, wall, .04, house);
  for (const side of [-1, 1]) mesh(box, dark, DOOR.x + side * (DOOR.width / 2 + .22), floor + wall / 2, front - hall / 2 - .05, .04, wall, hall - .1, house);
  mesh(box, dark, DOOR.x, floor + DOOR.height + .1, front - hall / 2 - .05, DOOR.width + .5, .04, hall - .1, house);
  for (const side of [-1, 1]) mesh(box, post, DOOR.x + side * (DOOR.width / 2 + .05), floor + DOOR.height / 2, front + .03, .1, DOOR.height + .1, .1, house);
  mesh(box, post, DOOR.x, floor + DOOR.height + .06, front + .03, DOOR.width + .3, .12, .12, house);
  const door = addGroup(THREE, house, 'House door', left, floor, front + .02);
  mesh(box, plank, DOOR.width / 2, DOOR.height / 2, 0, DOOR.width - .04, DOOR.height - .02, .05, door);
  for (const y of [.42, 1.72]) mesh(box, rail, DOOR.width / 2, y, .03, DOOR.width - .1, .1, .03, door);
  mesh(box, post, DOOR.width - .14, DOOR.height * .5, .05, .05, .16, .05, door);
  // Windows with open shutters: two in front, one in each side wall.
  const createWindow = (wx, wz, turn) => {
    const frame = addGroup(THREE, house, 'Shuttered window', wx, floor + 1.4, wz, turn);
    mesh(box, post, 0, 0, .04, .84, .9, .06, frame);
    mesh(box, dark, 0, 0, .075, .7, .76, .02, frame);
    mesh(box, rail, 0, 0, .09, .05, .76, .03, frame);
    mesh(box, post, 0, -.5, .1, .96, .08, .18, frame);
    for (const side of [-1, 1]) {
      const shutter = mesh(box, plank, side * .58, 0, .12, .36, .84, .04, frame);
      shutter.rotation.y = -side * .35;
    }
  };
  createWindow(-1.86, front, 0);
  createWindow(1.35, front, 0);
  for (const side of [-1, 1]) createWindow(side * width / 2, -.2, side * Math.PI / 2);
  // A carved band of diamonds under the eaves.
  mesh(box, post, 0, floor + wall - .14, front + .05, width, .2, .04, house);
  for (let i = -8; i <= 8; i++) mesh(box, i % 2 ? trim : cream, i * .3, floor + wall - .14, front + .075, .11, .11, .02, house).rotation.z = Math.PI / 4;
  // Porch rail with a gap for the stairs, posts that carry the roof, and a water jar.
  for (const [from, to] of [[-width / 2 + .05, DOOR.x - .56], [DOOR.x + .56, width / 2 - .05]]) {
    const count = Math.max(2, Math.round((to - from) / .4));
    for (let i = 0; i <= count; i++) mesh(box, rail, from + (to - from) * i / count, floor + .3, porch - .06, .06, .6, .06, house);
    mesh(box, rail, (from + to) / 2, floor + .6, porch - .06, to - from + .08, .07, .08, house);
  }
  for (const side of [-1, 1]) {
    mesh(box, rail, side * (width / 2 - .05), floor + .6, front + PORCH.depth / 2, .07, .07, PORCH.depth - .04, house);
    mesh(box, post, side * (width / 2 - .05), floor + wall / 2, porch - .06, .12, wall, .12, house);
  }
  mesh(round, matte(0xa3573a), 2.05, floor + .22, front + .42, .24, .26, .24, house);
  mesh(new THREE.CylinderGeometry(.13, .17, .12, 10), matte(0x7f4130), 2.05, floor + .5, front + .42, 1, 1, 1, house);
  // Stairs down to the yard.
  const run = .3, rise = floor / PORCH.steps;
  for (let i = 0; i < PORCH.steps; i++) mesh(box, plank, DOOR.x, floor - (i + .5) * rise, porch + (i + .5) * run, 1.08, .07, run + .02, house);
  for (const side of [-1, 1]) {
    const stringer = mesh(box, post, DOOR.x + side * .56, floor / 2, porch + PORCH.steps * run / 2, .08, .1, Math.hypot(floor, PORCH.steps * run), house);
    stringer.rotation.x = Math.atan2(floor, PORCH.steps * run);
  }
  // A steep thatched gable roof in overlapping layers, with crossed boards at both ends.
  const middle = PORCH.depth / 2, slope = ROOF_HALF / Math.cos(PITCH), layers = 5;
  const thatch = [0x5a4532, 0x66503a].map(matte), lighter = matte(0x80653f);
  for (const side of [-1, 1]) {
    const at = (along, lift) => [EAVE + Math.sin(PITCH) * along + lift * Math.cos(PITCH), middle + side * (ROOF_HALF - Math.cos(PITCH) * along + lift * Math.sin(PITCH))];
    const [baseY, baseZ] = at(slope / 2, 0);
    mesh(box, thatch[0], 0, baseY, baseZ, width + .8, .12, slope, house).rotation.x = side * PITCH;
    for (let i = 0; i < layers; i++) {
      const [ly, lz] = at((i + .5) * slope / layers, .09), [fy, fz] = at(i * slope / layers + .05, .1);
      mesh(box, thatch[(i + 1) % 2], 0, ly, lz, width + .84, .1, slope / layers + .08, house).rotation.x = side * (PITCH - .07);
      mesh(box, lighter, 0, fy, fz, width + .88, .09, .1, house).rotation.x = side * PITCH;
    }
    for (const end of [-1, 1]) {
      const [gy, gz] = at(slope / 2 + .22, .1);
      mesh(box, trim, end * (width / 2 + .46), gy, gz, .08, .2, slope + .5, house).rotation.x = side * PITCH;
    }
  }
  mesh(box, dark, 0, RIDGE + .12, middle, width + .9, .16, .3, house);
  const gable = new THREE.Shape().moveTo(-ROOF_HALF, 0).lineTo(ROOF_HALF, 0).lineTo(0, RIDGE - EAVE).closePath();
  const gableBoard = new THREE.MeshLambertMaterial({ color: 0x86593c, flatShading: true, side: THREE.DoubleSide });
  for (const side of [-1, 1]) mesh(new THREE.ShapeGeometry(gable), gableBoard, side * (width / 2 + .01), EAVE, middle, 1, 1, 1, house).rotation.y = side * Math.PI / 2;
  return { house, door };
}

function createBanana(THREE, parent, kit, x, z, turn) {
  const { mesh, matte, round } = kit;
  const plant = addGroup(THREE, parent, 'Banana plant', x, 0, z, turn);
  mesh(new THREE.CylinderGeometry(.13, .19, 2.1, 7), matte(0x7f8f4a), 0, 1.05, 0, 1, 1, 1, plant);
  for (let i = 0; i < 6; i++) {
    const leaf = addGroup(THREE, plant, 'Banana leaf', 0, 2, 0, i * 1.05);
    mesh(round, matte(i % 2 ? 0x5f8f3e : 0x74a346), .78, .18, 0, .85, .045, .26, leaf).rotation.z = .35;
  }
  const bunch = addGroup(THREE, plant, 'Banana bunch', .2, 1.55, .05);
  for (let i = 0; i < 7; i++) {
    mesh(round, matte(i % 3 ? 0xa7b548 : 0xc9c057), .05 * Math.cos(i * 1.7), -.08 * i % .3, .05 * Math.sin(i * 1.7), .07, .14, .07, bunch);
  }
  return { plant, bunch };
}

export function createHomeSet(THREE, scene, kit, { mood = 'morning' } = {}) {
  const { mesh, matte, box, round, facet } = kit;
  // 'morning' is Malin's goodbye (scene 1); 'noon' the bright day he comes back (scene 7).
  setupSceneLighting(THREE, scene, mood === 'noon' ? {
    sky: 0x3f9fdc, fog: [26, 95], fogColor: 0xd3ebee,
    hemisphere: [0xffffff, 0x9fb27c, 1.85],
    sun: { color: 0xfff0cc, intensity: 2, position: [5, 12, 6] },
  } : {
    sky: 0x62b1de, fog: [22, 80], fogColor: 0xf3e6cd,
    hemisphere: [0xfff3dc, 0x93a57a, 1.8],
    sun: { color: 0xffe0b0, intensity: 1.85, position: [-6, 9, 7] },
  });
  // The hill top ends at `edge`; the village and the sea lie below it.
  const greens = [0x86aa4f, 0x9dbb5c, 0x6f9a48].map(color => new THREE.Color(color)), dry = new THREE.Color(0xb7ad66), far = new THREE.Color(0x6b9455);
  createLand(THREE, scene, {
    left: -60, right: 60, back: -60, front: x => edge + .6 * Math.sin(x * .3), columns: 80,
    paintAt(x, z, color) {
      const tone = patches(x, z), away = Math.hypot(x, z + 1);
      color.copy(greens[0]).lerp(greens[tone > .5 ? 1 : 2], Math.abs(tone - .5) * 1.8);
      color.lerp(dry, .6 * Math.max(0, 1 - Math.abs(away - 5.5) / 3)).lerp(far, .8 * Math.min(1, Math.max(0, (away - 14) / 26)));
    },
  });
  const yard = (radius, wave) => new THREE.ShapeGeometry(new THREE.Shape(Array.from({ length: 40 }, (_, i) => {
    const a = i / 40 * Math.PI * 2, r = radius * (1 + wave * Math.sin(a * 5) + wave * .7 * Math.sin(a * 8 + 1));
    return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r);
  }))).rotateX(-Math.PI / 2);
  mesh(yard(5.2, .035), matte(0xbb965f), 0, .01, -1, 1.12, 1, 1);
  mesh(yard(4.5, .045), matte(0xcaa56f), 0, .018, -.9, 1.12, 1, 1);
  const path = matte(0xcfae7a), pebble = matte(0xa89c88);
  for (let i = 0; i < 14; i++) {
    const z = 3.6 + i * .87;
    mesh(new THREE.CircleGeometry(.68 + .08 * (i % 3), 10).rotateX(-Math.PI / 2), path, pathX(z), .024 + .001 * (i % 2), z, 1, 1, 1);
    mesh(facet, pebble, pathX(z) + (i % 2 ? .84 : -.84), .04, z + .3, .12 + .03 * (i % 3), .08, .1);
  }
  // The slope below the edge, the village roofs and the sea.
  mesh(box, matte(0x7f9a58), 0, -drop / 2, edge + 2.5, 120, drop, 5);
  mesh(box, matte(0xd8c18e), 0, -drop - .05, edge + 9, 120, .1, 9);
  mesh(box, matte(0x4f9fae), 0, -drop - .12, edge + 70, 160, .1, 115);
  for (const [vx, vz, s] of [[-9, edge + 6.5, 1], [3.5, edge + 7.2, .9], [13, edge + 6, 1.05], [-18, edge + 7.5, .95]]) {
    createGadang(THREE, scene, kit, vx, vz, s).position.y = -drop;
  }
  const mountains = addGroup(THREE, scene, 'Hills behind the house');
  for (const [x, z, w, h] of [[-30, -42, 16, 13], [-8, -46, 19, 17], [16, -44, 17, 14], [38, -40, 15, 12], [-46, -30, 12, 9]]) {
    mesh(round, matte(0x7d9a8c), x, -.4, z, w, h, w * .6, mountains);
    mesh(facet, matte(0x87a395), x - w * .25, -.5, z + 2, w * .7, h * .75, w * .44, mountains);
  }
  const { house, door } = createStiltHouse(THREE, scene, kit);
  const bananas = BANANAS.map(([x, z], i) => createBanana(THREE, scene, kit, x, z, i * 1.9));
  // The garden: palms, shade trees, a wood behind the house, grass, ferns and flowers.
  const garden = createGarden(THREE, scene);
  const below = [[-13, 5.5], [-4.2, 6.2], [-1.5, 8.5], [8.4, 6.4], [18, 7], [-23, 6], [23, 8.5], [8.3, 10]].map(([x, z], i) => [x, edge + z, 4.6 + .3 * (i % 3), -drop]);
  garden.palms([...PALMS, ...below]);
  garden.trees([...TREES, ...spots(11, 58, [-44, 44, -30, -14]).map(([x, z, size]) => [x, z, 4 + 2 * size]),
    ...spots(12, 16, [-46, -19, -12, 13]).map(([x, z, size]) => [x, z, 4 + 1.6 * size]), ...spots(13, 16, [19, 46, -12, 13]).map(([x, z, size]) => [x, z, 4 + 1.6 * size])]);
  garden.bushes([...spots(21, 34, [-17, 17, -13, edge], (x, z) => green(x, z) && Math.hypot(x, z) > 9 && Math.abs(x) > 3), [-3.4, -6.3, 1], [3.3, -6.2, .9]].map(([x, z, size]) => [x, z, .7 + .5 * size]));
  garden.grass(spots(31, 620, [-17, 17, -14, edge], green).map(([x, z, size]) => [x, z, .7 + .8 * size]));
  garden.ferns([...spots(41, 34, [-12, 12, -11, edge], (x, z) => green(x, z) && Math.hypot(x, z) > 7).map(([x, z, size]) => [x, z, .7 + .5 * size]), [-3.2, -5.6, .9], [3.2, -4.9, .8], [3.5, -2.6, .7]]);
  garden.flowers([...spots(51, 110, [-13, 13, -10, edge], green).map(([x, z, size]) => [x, z, .9 + .6 * size]),
    ...Array.from({ length: 10 }, (_, i) => [4.65, -1.4 + i * .38, 1 + .2 * (i % 3)])]);
  for (const [x, z, yaw] of RACKS) createDryingRack(THREE, scene, kit, { x, z, yaw });
  for (const [x, z, yaw] of LINES) createFishLine(THREE, scene, kit, { x, z, yaw, still: true });
  // Bamboo fence beside the yard and a woodpile under the house.
  const bamboo = matte(0xb7a56a);
  for (let i = 0; i < 9; i++) mesh(box, bamboo, 4.3, .45, -1.5 + i * .45, .07, .9, .07);
  for (const y of [.35, .72]) mesh(box, bamboo, 4.3, y, .3, .05, .05, 3.7);
  for (let i = 0; i < 6; i++) mesh(new THREE.CylinderGeometry(.07, .07, 1, 6), matte(0x8b6a4a), .9 + (i % 3) * .15, .1 + Math.floor(i / 3) * .13, -2.4, 1, 1, 1).rotation.x = Math.PI / 2;
  return { house, door, bananas, sky: createSky(THREE, scene, { seed: mood === 'noon' ? 9 : 5 }) };
}
