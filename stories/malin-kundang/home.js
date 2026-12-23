import { addGroup } from '../../core/geometry.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createGadang } from './village.js';

// Ibu's yard on the hill above the village (scenes 1 and 7): a small stilt house with a
// thatched roof, a dirt yard, banana plants and a fence. The village and the sea lie
// below the edge of the hill, toward +z.
export const HOUSE = Object.freeze({ x: 0, z: -2.6, width: 3.3, depth: 2.6, floor: 1.08, wall: 1.62 });
export const PORCH = Object.freeze({ depth: .9, steps: 5 });
export const DOOR = Object.freeze({ x: -.55, width: .9, height: 1.45 });
const edge = 15.5, drop = 6.5;

/** The highest point the camera must clear at (x, z) in the yard. */
export function homeGround(x, z) {
  const { x: hx, z: hz, width, depth, floor, wall } = HOUSE;
  if (Math.abs(x - hx) < width / 2 + .7 && z > hz - depth / 2 - .7 && z < hz + depth / 2 + PORCH.depth + .7) return floor + wall + 1.75;
  for (const [bx, bz] of BANANAS) if (Math.hypot(x - bx, z - bz) < 1.4) return 3.2;
  for (const [px, pz, h] of PALMS) if (Math.hypot(x - px, z - pz) < 1.6) return h + .6;
  return z > edge ? -drop : .1;
}

const BANANAS = [[-3.4, -1.2], [3.1, -3.6], [-2.6, -4.6]];
const PALMS = [[-6.2, 3.2, 5.4], [5.9, 1.4, 5], [7.8, -6, 5.6], [-8.6, -5.4, 5.2], [10.5, 6.5, 4.8], [-10.8, 7.4, 5.1]];

function createStiltHouse(THREE, scene, kit) {
  const { mesh, matte, box } = kit;
  const { x, z, width, depth, floor, wall } = HOUSE;
  const house = addGroup(THREE, scene, 'Ibu’s stilt house', x, 0, z);
  const post = matte(0x5e3f2d), plank = matte(0x9b6e48), board = matte(0x86593c), dark = matte(0x3b2c27);
  for (const px of [-.46, 0, .46]) for (const pz of [-.42, .42]) mesh(box, post, px * width, floor / 2, pz * depth, .16, floor, .16, house);
  for (const px of [-.46, .46]) mesh(box, post, px * width, floor / 2, depth / 2 + PORCH.depth - .08, .14, floor, .14, house);
  mesh(box, plank, 0, floor, PORCH.depth / 2, width + .1, .12, depth + PORCH.depth, house);
  // Walls of vertical boards, a door and a window with wooden shutters.
  for (let i = 0; i < 11; i++) {
    const bx = -width / 2 + (i + .5) * width / 11;
    if (Math.abs(bx - DOOR.x) < DOOR.width / 2) {
      mesh(box, i % 2 ? plank : board, bx, floor + DOOR.height + (wall - DOOR.height) / 2, depth / 2, width / 11 + .01, wall - DOOR.height, .07, house);
    } else mesh(box, i % 2 ? plank : board, bx, floor + wall / 2, depth / 2, width / 11 + .01, wall, .07, house);
  }
  mesh(box, board, 0, floor + wall / 2, -depth / 2, width, wall, .07, house);
  for (const side of [-1, 1]) mesh(box, board, side * width / 2, floor + wall / 2, 0, .07, wall, depth, house);
  // The dark room behind the doorway and a door leaf that swings open (scene 1).
  mesh(box, dark, DOOR.x, floor + DOOR.height / 2, depth / 2 - .5, DOOR.width + .2, DOOR.height, .04, house);
  const door = addGroup(THREE, house, 'House door', DOOR.x - DOOR.width / 2, floor, depth / 2 + .05);
  mesh(box, plank, DOOR.width / 2, DOOR.height / 2, 0, DOOR.width - .04, DOOR.height - .02, .05, door);
  mesh(box, post, DOOR.width - .12, DOOR.height * .5, .04, .05, .12, .04, door);
  mesh(box, dark, .9, floor + 1.02, depth / 2 + .04, .62, .5, .03, house);
  for (const side of [-1, 1]) mesh(box, plank, .9 + side * .43, floor + 1.02, depth / 2 + .06, .24, .52, .03, house);
  // Porch rail and stairs down to the yard.
  const rail = matte(0x7a5038);
  for (const px of [.25, .7, 1.15, 1.6]) mesh(box, rail, px, floor + .3, depth / 2 + PORCH.depth - .06, .06, .55, .06, house);
  mesh(box, rail, .92, floor + .56, depth / 2 + PORCH.depth - .06, 1.45, .06, .07, house);
  const run = .3, rise = floor / PORCH.steps;
  for (let i = 0; i < PORCH.steps; i++) {
    mesh(box, plank, -.55, floor - (i + .5) * rise, depth / 2 + PORCH.depth + (i + .5) * run, .92, .07, run + .02, house);
  }
  for (const side of [-1, 1]) {
    const stringer = mesh(box, post, -.55 + side * .48, floor / 2, depth / 2 + PORCH.depth + PORCH.steps * run / 2, .07, .09, Math.hypot(floor, PORCH.steps * run), house);
    stringer.rotation.x = Math.atan2(floor, PORCH.steps * run);
  }
  // Thatched gable roof with a steep pitch and overhang.
  const thatch = new THREE.MeshLambertMaterial({ color: 0x5a4532, flatShading: true, side: THREE.DoubleSide });
  const lighter = matte(0x76593c);
  const eave = floor + wall, pitch = .78, half = depth / 2 + PORCH.depth / 2 + .45;
  const slope = half / Math.cos(pitch);
  for (const side of [-1, 1]) {
    const roof = mesh(box, thatch, 0, eave + Math.sin(pitch) * slope / 2, PORCH.depth / 2 + side * half / 2, width + .8, .16, slope, house);
    roof.rotation.x = side * pitch;
    const fringe = mesh(box, lighter, 0, eave + .03, PORCH.depth / 2 + side * (half - .03), width + .82, .1, .12, house);
    fringe.rotation.x = side * pitch;
  }
  const ridge = eave + Math.tan(pitch) * half;
  mesh(box, dark, 0, ridge, PORCH.depth / 2, width + .9, .12, .16, house);
  const gable = new THREE.Shape().moveTo(-half, 0).lineTo(half, 0).lineTo(0, ridge - eave).closePath();
  for (const side of [-1, 1]) {
    const end = mesh(new THREE.ShapeGeometry(gable), board, side * (width / 2 + .01), eave, PORCH.depth / 2, 1, 1, 1, house);
    end.rotation.y = side * Math.PI / 2;
  }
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
    sky: 0x9fd6ee, fog: [26, 95], fogColor: 0xc9e6ea,
    hemisphere: [0xffffff, 0x9fb27c, 1.85],
    sun: { color: 0xfff0cc, intensity: 2, position: [5, 12, 6] },
  } : {
    sky: 0xcbe3ea, fog: [20, 70], fogColor: 0xdbe8e4,
    hemisphere: [0xfff3dc, 0x93a57a, 1.8],
    sun: { color: 0xffe0b0, intensity: 1.85, position: [-6, 9, 7] },
  });
  // The hill top ends at `edge`; the village and the sea lie below it.
  const hill = new THREE.Shape().moveTo(-60, -60).lineTo(60, -60).lineTo(60, edge);
  for (let x = 60; x >= -60; x -= 2) hill.lineTo(x, edge + .6 * Math.sin(x * .3));
  hill.closePath();
  mesh(new THREE.ShapeGeometry(hill).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x8eaa5c, side: THREE.DoubleSide }), 0, 0, 0, 1, 1, 1);
  mesh(new THREE.CircleGeometry(4.6, 18).rotateX(-Math.PI / 2), matte(0xc6a06a), 0, .012, -.6, 1.15, 1, 1);
  const path = matte(0xc9a874);
  for (let i = 0; i < 9; i++) mesh(new THREE.CircleGeometry(.62, 8).rotateX(-Math.PI / 2), path, .5 + .6 * Math.sin(i * .7), .014, 3.6 + i * 1.4, 1, 1, 1);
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
  const trunk = matte(0x8a6447);
  for (const [x, z, h] of PALMS) {
    const palm = addGroup(THREE, scene, 'Coconut palm', x, 0, z);
    mesh(new THREE.CylinderGeometry(.11, .18, h, 8), trunk, 0, h / 2, 0, 1, 1, 1, palm).rotation.z = -.07;
    for (let i = 0; i < 7; i++) {
      const frond = addGroup(THREE, palm, 'Palm frond', .15, h, 0, i * .9);
      mesh(facet, matte(i % 2 ? 0x678e48 : 0x7b9f4e), .72, -.04, 0, .94, .1, .21, frond).rotation.z = -.22;
    }
  }
  const bush = [0x5d8a49, 0x6e9a4e].map(matte);
  for (let i = 0; i < 26; i++) {
    const a = i / 26 * Math.PI * 2, r = 11 + 3 * Math.sin(i * 2.3);
    const bz = Math.min(edge - 1, -Math.cos(a) * r);
    mesh(round, bush[i % 2], Math.sin(a) * r, .45, bz, 1.1, .7 + .2 * (i % 3), .95);
  }
  // Bamboo fence beside the yard and a woodpile under the house.
  const bamboo = matte(0xb7a56a);
  for (let i = 0; i < 9; i++) mesh(box, bamboo, 4.3, .45, -1.5 + i * .45, .07, .9, .07);
  for (const y of [.35, .72]) mesh(box, bamboo, 4.3, y, .3, .05, .05, 3.7);
  for (let i = 0; i < 6; i++) mesh(new THREE.CylinderGeometry(.07, .07, 1, 6), matte(0x8b6a4a), .9 + (i % 3) * .15, .1 + Math.floor(i / 3) * .13, -2.4, 1, 1, 1).rotation.x = Math.PI / 2;
  return { house, door, bananas };
}
