import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createReaction, lambert, shapesOf } from './props.js';

// Neil's blue bicycle, with a basket. It looks along +z; the saddle is over its middle.
export function createBicycle(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, matte } = kit, object = addGroup(THREE, scene, 'Bicycle'), frame = addGroup(THREE, object, 'Bicycle frame'), { box, ball, pipe } = shapesOf(THREE, kit)(frame), BLUE = 0x2f7ac8, RED = 0xd8452e, DARK = 0x3a4048, TIN = 0xd4dce4, REAR = -.6, FRONT = .66, R = .4;
  const bar = (tint, [y0, z0], [y1, z1], r = .035, x = 0) => { pipe(tint, x, (y0 + y1) / 2, (z0 + z1) / 2, r, r, Math.hypot(y1 - y0, z1 - z0), 7).rotation.x = Math.atan2(z1 - z0, y1 - y0); };
  bar(BLUE, [.42, .02], [.86, -.14]); bar(BLUE, [.42, .02], [.86, .48]); bar(BLUE, [.8, -.12], [.88, .48]); bar(BLUE, [.42, .02], [R, REAR]); bar(BLUE, [.8, -.13], [R, REAR]); bar(BLUE, [1.1, .4], [R, FRONT]); bar(TIN, [.86, -.14], [.92, -.16], .025);
  ball(0x6a4428, 0, .94, -.16, .12, .05, .19); pipe(TIN, 0, 1.12, .4, .025, .025, .62, 7).rotation.z = Math.PI / 2; for (const s of [-1, 1]) { ball(RED, s * .31, 1.12, .36, .04, .04, .09); bar(BLUE, [.8, REAR + .02], [.83, REAR - .1], .03, s * .02); }
  box(0xc08a4c, 0, 1.02, .66, .42, .26, .3); box(0x9a6a38, 0, 1.15, .66, .45, .04, .33); ball(0xfff4b8, 0, .84, .62, .06, .06, .05); box(RED, 0, .72, REAR - .4, .08, .07, .04); pipe(DARK, .07, .42, .02, .11, .11, .02, 12).rotation.z = Math.PI / 2;
  const spokes = [REAR, FRONT].flatMap(z => {
    mesh(new THREE.TorusGeometry(R - .03, .035, 6, 22).rotateY(Math.PI / 2), matte(DARK), 0, R, z, 1, 1, 1, frame); ball(TIN, 0, R, z, .05);
    return [0, 1, 2].map(i => { const one = mesh(new THREE.BoxGeometry(.015, R * 1.8, .02), lambert(THREE, 0xe8eef0), 0, R, z, 1, 1, 1, frame); one.name = 'Bicycle spoke'; return { one, i }; });
  });
  const pedals = [-1, 1].map(s => { const one = mesh(new THREE.BoxGeometry(.12, .035, .1), matte(DARK), s * .15, .42, 0, 1, 1, 1, frame); one.name = 'Bicycle pedal'; return { one, s }; });
  const react = createReaction(() => sound('bicycle')); let turn = 0, time = 0;
  const bike = {
    id: 'bicycle', object, hit: createHitBox(THREE, object, { y: .6, radius: .85, name: 'Bicycle hit area' }), onTap: react.onTap,
    /** Its speed over the ground, in units a second; 0..1 `lean` on its stand. */
    speed: 0, lean: 1,
    place(x, z, yaw) { object.position.set(x, 0, z); object.rotation.y = yaw; },
    update(dt) {
      const k = react.step(dt); time += dt; turn += dt * (bike.speed / R * .5 + 5 * k); // slower than true, so the eye can follow
      for (const { one, i } of spokes) one.rotation.x = turn + i * Math.PI / 3;
      for (const { one, s } of pedals) one.position.set(s * .15, .42 + s * .13 * Math.cos(turn * .7), .02 + s * .13 * Math.sin(turn * .7));
      frame.rotation.z = .13 * bike.lean + .05 * k * Math.sin(time * 6);
    },
    reset() { react.reset(); turn = time = 0; bike.speed = 0; bike.lean = 1; bike.update(0); },
  };
  return bike;
}
