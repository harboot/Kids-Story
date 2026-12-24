import { addGroup } from '../../core/geometry.js';

// The beekeeper's wooden hive from outside, facing +z: a painted box on legs with a roof,
// a round door and a landing board. Sizes for scenes that put somebody on the board.
export const HIVE_BOX = Object.freeze({ board: 4.7, boardEnd: 7, front: 4, doorY: 5.75, door: 1.2, height: 11.5 });

/** `roof` is its own group, so that a tap can lift it. */
export function createHiveBox(THREE, parent, kit, { name = 'Hive box', at: [x, y, z] = [0, 0, 0], yaw = 0, size = 1, color = 0xfff0c8, trim = 0xe8894a, sign = 0xff7aa0 } = {}) {
  const { mesh, box, round, matte } = kit, object = addGroup(THREE, parent, name, x, y, z, yaw), B = HIVE_BOX; object.scale.setScalar(size);
  const put = (tint, px, py, pz, w, h, d, into = object) => mesh(box, matte(tint), px, py, pz, w, h, d, into);
  for (const s of [-1, 1]) for (const f of [-1, 1]) put(0x8a5a38, s * 3.4, 1, f * 3.2, .7, 2.4, .7);
  put(color, 0, 4.4, 0, 8, 4.6, 8); put(color, 0, 8.1, 0, 7.8, 2.6, 7.8);
  for (const py of [2.2, 6.75, 9.3]) put(trim, 0, py, 0, 8.35, .28, 8.35);
  for (const s of [-1, 1]) for (const py of [3.3, 5.6, 8.1]) put(trim, s * 4.06, py, 0, .16, .4, 2.2); // handles
  put(0xc98a50, 0, B.board - .14, 5.4, 5.6, .28, 3.2); for (const s of [-1, 1]) put(0x9a6238, s * 2.2, B.board - .9, 4.7, .35, 1.4, 1.3); put(0xb0743e, 0, B.board - .3, 7, 5.7, .3, .2);
  mesh(new THREE.CircleGeometry(B.door, 24), matte(0x3a1f1c), 0, B.doorY, B.front + .03, 1, 1, 1, object); mesh(new THREE.TorusGeometry(B.door, .17, 7, 24), matte(trim), 0, B.doorY, B.front + .05, 1, 1, 1, object);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; mesh(round, matte(sign), Math.sin(a) * .42, 8.1 + Math.cos(a) * .42, 3.98, .3, .3, .1, object); } mesh(round, matte(0xffe06a), 0, 8.1, 4.04, .28, .28, .12, object); // a painted flower
  const roof = addGroup(THREE, object, 'Hive roof', 0, 9.5, 0);
  put(trim, 0, .2, 0, 9, .45, 9, roof); mesh(new THREE.CylinderGeometry(3.6, 6.2, 1.5, 4).rotateY(Math.PI / 4), matte(0xd86a4a), 0, 1.15, 0, 1, 1, 1, roof); put(0xb8533a, 0, 2, 0, 5.2, .2, 5.2, roof);
  return { object, roof };
}
