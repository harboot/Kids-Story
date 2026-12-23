import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { createInstances, lambert, shapeOf } from './props.js';

// The white sacks of rice that travel from the warehouse to the city (scenes 5 to 8): one
// that can be filled and sewn, and whole piles of them lying down.
const CLOTH = 0xfaf0dc, GREEN = 0x3f9a5c, GOLD = 0xf0b83c;
export const LYING = Object.freeze({ length: .96, height: .4, width: .62 });

/** A standing sack, its bottom at the origin. `fill` 0..1, `closed` sews it shut, `size` scales it (0 hides). */
export function createRiceSack(THREE, parent, kit) {
  const { mesh, box, round, matte } = kit, object = addGroup(THREE, parent, 'Rice sack'), body = addGroup(THREE, object, 'Rice sack body'), open = addGroup(THREE, object, 'Rice sack mouth'), sewn = addGroup(THREE, object, 'Rice sack seam'), cloth = matte(CLOTH), green = matte(GREEN), gold = matte(GOLD);
  object.rotation.order = 'YXZ';
  mesh(round, cloth, 0, .22, 0, .33, .22, .25, body); mesh(new THREE.CylinderGeometry(.29, .32, .58, 14), cloth, 0, .47, 0, 1, 1, .76, body); mesh(new THREE.CylinderGeometry(.326, .331, .05, 14, 1, true), green, 0, .24, 0, 1, 1, .76, body); mesh(new THREE.CylinderGeometry(.302, .307, .05, 14, 1, true), green, 0, .66, 0, 1, 1, .76, body);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) mesh(round, i % 2 ? gold : green, (i - 2) * .05, .46 + .035 * (2 - Math.abs(i - 2)), s * .238, .02, .07, .012, body).rotation.z = (2 - i) * .4 * s;
  mesh(new THREE.TorusGeometry(.285, .035, 6, 18).rotateX(Math.PI / 2), cloth, 0, .77, 0, 1, 1, .78, open); const heap = mesh(round, lambert(THREE, 0xffffff, { emissive: 0x505058 }), 0, .7, 0, .26, .11, .2, open); heap.name = 'Rice in the sack'; mesh(new THREE.CylinderGeometry(.26, .26, .02, 14), matte(0xb8a888), 0, .765, 0, 1, 1, .76, open);
  mesh(round, cloth, 0, .76, 0, .28, .14, .19, sewn); mesh(box, cloth, 0, .91, 0, .5, .12, .05, sewn); for (let i = 0; i < 7; i++) mesh(box, matte(0xd8553c), -.21 + i * .07, .89, 0, .035, .02, .06, sewn);
  const sack = { object, fill: 0, closed: false, size: 0, show() {
    const k = smooth(sack.fill), wide = .8 + .2 * k; object.visible = sack.size > .002; object.scale.setScalar(Math.max(.001, sack.size)); body.scale.set(wide, .94 + .06 * k, wide); heap.visible = sack.fill > .1; heap.position.y = .68 + .09 * k; open.visible = !sack.closed; sewn.visible = sack.closed;
  } };
  sack.show();
  return sack;
}

/** `count` lying sacks as two instanced meshes: `put(i, [x, y, z], yaw, size, tilt)`, [x, y, z] the middle of the bottom. */
export function createSackPile(THREE, parent, count, name = 'Sack pile') {
  // A pillow: a sphere pressed towards a box.
  const pillow = (length, grow) => { const geometry = new THREE.IcosahedronGeometry(1, 3), at = geometry.attributes.position, press = v => Math.sign(v) * Math.abs(v) ** .55, corners = []; for (let i = 0; i < at.count; i++) corners.push([press(at.getX(i)) * length / 2, press(at.getY(i)) * LYING.height / 2 * grow + LYING.height / 2, press(at.getZ(i)) * LYING.width / 2 * grow]); return shapeOf(THREE, corners); };
  const cloth = createInstances(THREE, parent, name, pillow(LYING.length, 1), lambert(THREE, 0xffffff), count), print = createInstances(THREE, parent, `${name} print`, pillow(.34, 1.035), lambert(THREE, 0xffffff), count);
  for (let i = 0; i < count; i++) { cloth.color(i, [CLOTH, 0xfff8ea, 0xf0e4cc][i % 3]); print.color(i, [GREEN, GREEN, 0xd8553c, GREEN, 0x4a9ae0][i % 5]); }
  return { mesh: cloth.mesh, put(i, at, yaw = 0, size = 1, tilt = 0) { const s = Math.max(.0001, size); cloth.put(i, at, s, [0, yaw, tilt]); print.put(i, at, s, [0, yaw, tilt]); } };
}
/** Where sack `n` of a stack lies: four to a layer. */
export const stackSpot = ([x, z], n, base = .16) => [x + (n % 2 ? .5 : -.5), base + Math.floor(n / 4) * LYING.height, z + (n % 4 < 2 ? .33 : -.33)];
