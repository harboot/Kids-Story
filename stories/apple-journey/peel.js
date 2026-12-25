import { addGroup } from '../../core/geometry.js';

// The apple's peel with a face: the fibre, which parts from golden Pipo in scene 5.
/** Models the peel in `object` and returns { body, arm }. */
export function buildPeel(THREE, kit, object) {
  const { mesh, round, box, matte } = kit, body = addGroup(THREE, object, 'Peel body');
  const ball = (tint, x, y, z, a, b = a, c = a, parent = body) => mesh(round, matte(tint), x, y, z, a, b, c, parent);
  const pipe = (tint, x, y, z, top, bottom, height, parent = body) => mesh(new THREE.CylinderGeometry(top, bottom, height, 8), matte(tint), x, y, z, 1, 1, 1, parent);
  for (const [x, y, w, h, turn] of [[0, .85, .85, .8, 0], [-.65, .45, .45, .45, .5], [.65, .45, .45, .45, -.5], [0, 1.55, .45, .35, 0]]) ball(0xe5322d, x, y, -.05, w, h, .28).rotation.z = turn;
  for (const s of [-1, 1]) { ball(0x3a2430, s * .3, 1.05, .25, .13, .17, .065); ball(0xffffff, s * .3 - .04, 1.11, .3, .046, .046, .026); ball(0xffa8a0, s * .52, .82, .21, .14, .09, .04); }
  mesh(new THREE.TorusGeometry(.19, .032, 6, 14, Math.PI).rotateZ(Math.PI), matte(0x3a2430), 0, .7, .28, 1, 1, 1, body);
  pipe(0x7a4e2c, 0, 2, -.05, .05, .07, .35);
  const arm = addGroup(THREE, body, 'Peel arm', .8, .9, .1); pipe(0xc9302c, .25, .3, 0, .08, .08, .65, arm).rotation.z = -.7; ball(0xc9302c, .5, .55, 0, .14, .14, .14, arm);
  return { body, arm };
}
