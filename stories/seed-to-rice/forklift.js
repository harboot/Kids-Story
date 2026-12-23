import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth } from '../../core/story-timeline.js';
import { createCharacter } from './cast.js';
import { createReaction } from './props.js';

/** How far in front of the forklift its load stands. */
export const REACH = 1.3;
const ROLL = .4; // the wheels turn calmly, slower than they really would

/** The yellow forklift with its driver; +z is forward. The scene sets `pose` [x, z, yaw] and `fork` (height of the load). */
export function createForklift(THREE, scene, kit, { sound = () => {}, pose }) {
  const { mesh, box, round, matte } = kit, object = addGroup(THREE, scene, 'Forklift'), body = addGroup(THREE, object, 'Forklift body'), sun = 0xffc23a, dark = 0x343a46, steel = 0xb8c0c8, red = 0xe8503c;
  const part = (tint, x, y, z, w, h, d, parent = body) => mesh(box, matte(tint), x, y, z, w, h, d, parent), ball = (tint, x, y, z, a, b = a, c = a, parent = body) => mesh(round, matte(tint), x, y, z, a, b, c, parent);
  part(sun, 0, .5, -.1, 1, .42, 1.4); part(sun, 0, .78, -.68, 1, .5, .4); ball(sun, 0, .8, -.86, .48, .3, .16); part(dark, 0, .28, -.1, 1.04, .1, 1.44); part(dark, 0, .76, -.3, .56, .1, .44); part(dark, 0, 1.02, -.5, .56, .46, .1); part(sun, 0, .86, .5, .9, .36, .16); // body, counterweight, seat, dashboard
  for (const s of [-1, 1]) { part(dark, s * .45, 1.6, -.68, .06, 1.5, .06); part(dark, s * .45, 1.6, .5, .06, 1.5, .06); part(dark, s * .45, 2.36, -.09, .06, .06, 1.24); part(red, s * .38, .72, -.9, .14, .1, .04); ball(0xfff6c8, s * .34, 1.12, .6, .08, .08, .04); part(0xffffff, s * .505, .5, -.1, .012, .1, 1.1); }
  for (let i = 0; i < 5; i++) part(dark, 0, 2.38, -.6 + i * .25, .9, .04, .05);
  ball(0xff8a2a, 0, 2.5, -.5, .09, .1, .09); const wheel = addGroup(THREE, body, 'Steering wheel', 0, 1.13, .3); wheel.rotation.x = -.7; mesh(new THREE.TorusGeometry(.15, .022, 6, 16), matte(dark), 0, 0, 0, 1, 1, 1, wheel); part(dark, 0, 0, 0, .28, .03, .02, wheel);
  for (const s of [-1, 1]) part(steel, s * .27, 1.2, .74, .08, 2.1, .1); part(steel, 0, 2.2, .74, .6, .08, .1); part(steel, 0, .24, .74, .6, .08, .1);
  const forks = addGroup(THREE, object, 'Forks'); part(dark, 0, .2, .84, .8, .4, .06, forks); for (const s of [-1, 1]) part(dark, s * .22, -.02, 1.24, .1, .04, .84, forks);
  const wheels = [[-.46, .42, .28], [.46, .42, .28], [-.44, -.6, .24], [.44, -.6, .24]].map(([x, z, r]) => { const one = addGroup(THREE, object, 'Forklift wheel', x, r, z); mesh(new THREE.CylinderGeometry(r, r, .18, 14).rotateZ(Math.PI / 2), matte(dark), 0, 0, 0, 1, 1, 1, one); part(sun, Math.sign(x) * .092, 0, 0, .012, r, r * .35, one); return { one, r }; });
  const driver = createCharacter(THREE, body, kit, 'driver', { x: 0, z: -.3 }); driver.object.position.y = .02; driver.object.scale.setScalar(.92);
  const hit = createHitBox(THREE, object, { radius: 1.15, y: 1.15, name: 'Forklift hit area' }), tap = createReaction(() => { sound('honk'); driver.onTap(); });
  let phase = 0, last = null, rolled = 0, grip = .62;
  const lift = {
    id: 'forklift', object, hit, onTap: tap.onTap, driver, pose: [...pose], fork: .16,
    update(dt) {
      phase += dt * 6; const k = tap.step(dt), [x, z, yaw] = lift.pose; object.position.set(x, 0, z); object.rotation.y = yaw;
      if (last) rolled += (x - last[0]) * Math.sin(yaw) + (z - last[1]) * Math.cos(yaw); last = [x, z];
      for (const { one, r } of wheels) one.rotation.x = rolled / r * ROLL;
      forks.position.y = lift.fork + .5 * smooth(k) * Math.sin(phase * .5) ** 2; body.position.y = .006 * Math.sin(phase * 2) + .06 * k * Math.sin(phase * .8) ** 2;
      driver.travel.sit = 1; grip += Math.max(-dt * 2, Math.min(dt * 2, (driver.busy ? 0 : .62) - grip)); driver.travel.carry = grip; driver.update(dt); driver.object.position.y = .02;
    },
    reset() { tap.reset(); driver.reset(); phase = rolled = 0; grip = .62; last = null; lift.pose = [...pose]; lift.fork = .16; lift.update(0); },
  };
  lift.reset();
  return lift;
}
