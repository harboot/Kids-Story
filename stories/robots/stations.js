// The other work places along the factory's long conveyor: more robot arms welding more cars, and
// two flat cart robots that bring the parts. They stand far enough out that the camera never meets them.
import { createArm } from './arm.js';
import { PAINTS, createCar, createDoor } from './car.js';
import { BELT } from './factory.js';

export const STATIONS = Object.freeze([-14, -10, 10, 14]);
export const CART_LANES = Object.freeze([-7.6, -9]);
const ARM_Z = -3.9;

export function createStations(THREE, scene, kit) {
  const arms = STATIONS.map((x, i) => {
    const car = createCar(THREE, scene, kit, { name: `Station car ${i + 1}`, hitArea: false });
    car.object.position.set(x, BELT.top, BELT.z); car.paint.color.set(PAINTS[(i + 1) % PAINTS.length]);
    createDoor(THREE, scene, kit, car.paint, { name: `Station door ${i + 1}` }).object.position.set(x + .1, BELT.top + 1.45, BELT.z + .94);
    return createArm(THREE, scene, kit, { x, z: ARM_Z, name: `Station arm ${i + 1}`, hitArea: false });
  });
  const carts = CART_LANES.map((z, i) => {
    const cart = kit.group(scene, `Cart robot ${i + 1}`, 0, 0, z), o = kit.shapes(cart), tint = i ? 0x35b5a8 : 0x3f8fd8;
    o.box(tint, 0, .38, 0, 1.7, .4, 1); o.box(0x333b49, 0, .62, 0, 1.5, .08, .86); o.box(0xffd23a, 0, .38, .51, 1.5, .08, .02);
    for (const x of [-.6, .6]) for (const side of [-.52, .52]) o.pipe(0x1d222b, x, .18, side, .18, .18, .12, 14).rotation.x = Math.PI / 2;
    for (const end of [-1, 1]) { o.ball(0x66f0ff, end * .86, .42, .2, .07); o.ball(0x66f0ff, end * .86, .42, -.2, .07); }
    o.pipe(0x97a6ba, -.55, 1, 0, .04, .04, .7, 8); o.ball(0xff8a1f, -.55, 1.4, 0, .1);
    for (let k = 0; k < 3; k++) o.box([0xd9a566, 0xc4cedc, 0xffc22e][(k + i) % 3], -.1 + k * .34, .84, 0, .3, .36, .6);
    return cart;
  });
  const tips = STATIONS.map((x, i) => [x, 3.3, ARM_Z + 1.9, i * 1.7]);
  let time = 0;
  function update(dt) {
    time += dt;
    arms.forEach((arm, i) => {
      const [x, y, z, phase] = tips[i], a = time * 1.1 + phase;
      arm.aim(x + .9 * Math.sin(a), y + .25 * Math.sin(a * 2), z + .25 * Math.cos(a)); arm.state.busy = 1; arm.update(dt);
    });
    carts.forEach((cart, i) => { cart.position.x = 13 * Math.sin(time * .16 + i * 2.6); });
  }
  update(0);
  return { update, reset() { time = 0; for (const arm of arms) arm.reset(); update(0); } };
}
