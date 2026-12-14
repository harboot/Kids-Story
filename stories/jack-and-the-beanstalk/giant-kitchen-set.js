import { addGroup } from '../../core/geometry.js';
import { dressWornKitchen } from './kitchen-wear.js';

export const KITCHEN_SIDE_WALL = { x: 9.37, backZ: -6.51, columns: 7, spacing: 1.01, frontZ: .215 };

export const KITCHEN_LAYOUT = Object.freeze({
  table: { x: 0, z: -1.25, y: 2.32 },
  chair: { x: .45, z: -4.06 },
  kettle: { x: -2.76, z: 1.51 },
  hen: { x: -1.34, y: 2.32, z: -.71 },
  harp: { x: 1.59, y: 2.32, z: -.9 },
});

export function createKitchenSet(THREE, scene, kit) {
  const L = KITCHEN_LAYOUT;
  const { mesh, matte, box, round } = kit;
  const room = addGroup(THREE, scene, 'Castle kitchen cutaway');
  const tile = [0xb3a49b, 0xc2b0a1, 0xa99e9f].map(matte);
  const wall = [0xaa9da5, 0xbbadaf, 0xa298a5].map(matte);
  const wood = matte(0x815542), plank = matte(0xad7751), iron = matte(0x545267);
  const lightWood = matte(0xbe9262), copper = matte(0xc38156), linen = matte(0xdcbd98);

  // All stone tiles share a parent so they can be combined into three meshes.
  for (let x = -7; x <= 7; x++) for (let z = -5; z <= 5; z++) {
    mesh(box, tile[((x + z) % 3 + 3) % 3], x * 1.32, -.12, z * 1.29, 1.302, .23, 1.274, room);
  }
  for (let row = 0; row < 10; row++) {
    for (let i = -7; i <= 7; i++) {
      const x = i * 1.3 + (row % 2 ? .29 : -.29);
      mesh(box, wall[(row * 2 + i + 6) % 3], x, row * .78 + .39, -7.12, 1.28, .759, .27, room);
    }
    // Leave the front bays open for the wider, low camera orbit.
    for (let i = 0; i < KITCHEN_SIDE_WALL.columns; i++) {
      const z = KITCHEN_SIDE_WALL.backZ + i * KITCHEN_SIDE_WALL.spacing + (row % 2) * .17;
      for (const side of [-1, 1]) mesh(box, wall[(row + i) % 3], side * KITCHEN_SIDE_WALL.x, row * .78 + .39, z, .24, .758, .99, room);
    }
  }

  const table = addGroup(THREE, room, 'Giant oak table', L.table.x, 0, L.table.z);
  mesh(box, wood, 0, 2.13, 0, 6.49, .26, 2.94, table);
  for (let i = -2; i <= 2; i++) mesh(box, i % 2 ? lightWood : plank, 0, 2.27, i * .58, 6.5, .1, .559, table);
  for (const side of [-1, 1]) for (const end of [-1, 1]) {
    mesh(box, wood, side * 2.79, 1.08, end * 1.14, .34, 2.16, .34, table);
  }
  mesh(box, linen, .02, 2.336, -.15, .74, .026, 2.62, table);
  mesh(box, matte(0xb37c66), 0, 1.99, 1.317, .73, .57, .036, table);
  const chair = addGroup(THREE, room, 'Giant chair', L.chair.x, 0, L.chair.z);
  mesh(box, wood, 0, 1.59, 0, 2.26, .19, 1.37, chair);
  mesh(box, plank, 0, 2.48, -.62, 2.11, 1.72, .21, chair);
  for (const side of [-1, 1]) for (const end of [-1, 1]) {
    mesh(box, wood, side * .88, .78, end * .51, .23, 1.56, .23, chair);
  }

  const fireplace = addGroup(THREE, room, 'Kitchen hearth', -5.25, 0, -6.72);
  mesh(box, iron, 0, 1.34, .03, 2.25, 2.64, .21, fireplace);
  for (const side of [-1, 1]) mesh(box, tile[1], side * 1.33, 1.44, .15, .42, 2.88, .64, fireplace);
  mesh(box, wood, 0, 2.83, .21, 3.09, .27, .84, fireplace);
  mesh(box, tile[0], 0, .14, .73, 2.63, .26, 1.49, fireplace);
  for (const x of [-.57, 0, .57]) {
    mesh(round, matte(0xe28d49), x, .46, .31, .27, .33, .24, fireplace);
    mesh(round, matte(0xeac26b), x, .45, .44, .143, .227, .118, fireplace);
  }
  const shelf = addGroup(THREE, room, 'Shelves of copper pans', 5.54, 0, -6.79);
  for (const y of [1.51, 3.53]) {
    mesh(box, wood, 0, y, .27, 3.43, .17, .75, shelf);
    for (let i = -2; i <= 2; i++) {
      mesh(new THREE.CylinderGeometry(.224, .192, .31, 9), i % 2 ? copper : linen,
        i * .6, y + .24, .3, 1, 1, 1, shelf);
    }
  }
  for (const [x, z, size] of [[-5.88, 4.1, 1.13], [4.76, 2.31, 1.23], [5.85, 4.84, .83]]) {
    const cup = addGroup(THREE, room, 'Barrel-sized cup', x, 0, z);
    const clay = matte(x < 0 ? 0xa17e8d : 0x789493);
    // A continuous profile joins the exterior, thick rim, inner wall and solid base.
    const lip = .57 + .54 * size;
    const profile = [[0, .021], [.49, .021], [.53, .075], [.63, lip],
      [.557, lip], [.461, .145], [0, .145]].map(([radius, y]) => new THREE.Vector2(radius * size, y));
    const ceramic = mesh(new THREE.LatheGeometry(profile, 16), clay, 0, 0, 0, 1, 1, 1, cup);
    ceramic.name = 'Ceramic cup shell';
    mesh(new THREE.TorusGeometry(.593, .035, 6, 16), linen, 0, lip, 0, size, size, size, cup).rotation.x = Math.PI / 2;
    mesh(new THREE.TorusGeometry(.345, .085, 7, 15), clay, .67 * size, .62, 0, 1, 1, 1, cup);
  }
  const kettle = addGroup(THREE, scene, 'Oversized teapot', L.kettle.x, 0, L.kettle.z);
  mesh(box, wood, 0, .24, 0, 1.92, .47, 1.49, kettle);
  mesh(round, copper, 0, 1.17, 0, .93, .72, .74, kettle);
  mesh(new THREE.CylinderGeometry(.19, .33, .88, 10), copper, .97, 1.35, 0, 1, 1, 1, kettle).rotation.z = -.99;
  mesh(new THREE.TorusGeometry(.53, .128, 7, 16), iron, -.78, 1.25, 0, 1, 1, 1, kettle);
  const lid = addGroup(THREE, kettle, 'Teapot lid', 0, 1.81, 0);
  mesh(round, copper, 0, .035, 0, .63, .165, .59, lid);
  mesh(round, iron, 0, .195, 0, .12, .12, .118, lid);
  dressWornKitchen(THREE, kit, room);
  return { kettle, lid };
}
