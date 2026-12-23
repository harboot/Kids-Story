import { addGroup } from '../../core/geometry.js';

/** Pak Tani's hand cart, wheels at the sides and handles towards +z, with one sack on it. `bed` is the height of its floor. */
export function buildCart(THREE, kit, object, bed) {
  const { mesh, box, round, matte } = kit, wood = 0xa8703c, dark = 0x7a4c2a, red = 0xd8553c, sun = 0xffd24a;
  const frame = addGroup(THREE, object, 'Cart frame'), block = (tint, x, y, z, w, h, d, parent = frame) => mesh(box, matte(tint), x, y, z, w, h, d, parent), ball = (tint, x, y, z, a, b, c, parent = frame) => mesh(round, matte(tint), x, y, z, a, b, c, parent);
  block(wood, 0, bed - .05, 0, 1.24, .1, 2); for (let i = 0; i < 5; i++) block(0xc08850, -.48 + i * .24, bed, 0, .2, .02, 1.96);
  for (const s of [-1, 1]) { block(red, s * .62, bed + .1, 0, .06, .2, 2); block(sun, s * .655, bed + .1, 0, .012, .06, 1.8); block(dark, s * .42, bed - .02, 1.45, .07, .07, 1.1); block(dark, s * .5, .4, .85, .07, .75, .07); }
  block(red, 0, bed + .1, -1, 1.24, .2, .06); block(dark, 0, .5, -.2, 1.3, .08, .08); block(dark, 0, bed - .02, 1.95, .9, .06, .06);
  ball(0xd8b078, .25, bed + .26, -.62, .32, .27, .27); ball(red, .25, bed + .5, -.62, .11, .05, .11); block(0x8a9aa8, .46, bed + .06, .72, .24, .03, .22); block(wood, .46, bed + .06, .2, .05, .05, 1.1);
  const wheels = [-1, 1].map(s => {
    const wheel = addGroup(THREE, object, 'Cart wheel', s * .76, .5, -.2); mesh(new THREE.TorusGeometry(.46, .05, 6, 20).rotateY(Math.PI / 2), matte(dark), 0, 0, 0, 1, 1, 1, wheel);
    for (let i = 0; i < 4; i++) block(sun, 0, 0, 0, .05, .9, .05, wheel).rotation.x = i * Math.PI / 4;
    ball(red, 0, 0, 0, .08, .1, .1, wheel); return wheel;
  });
  block(wood, 0, .06, -.66, .9, .12, .16, object);
  return { frame, wheels };
}
