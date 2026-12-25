import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { TAU, approach, createReaction } from './props.js';

// A safety bicycle of the 1890s, front toward +z, the ground at its origin. A rider's body
// (the `ride` pose of people.js) reaches for these places, [y, z] in the bicycle's own space.
export const BIKE = Object.freeze({ wheel: .5, base: .68, saddle: Object.freeze([1.17, -.3]), crank: Object.freeze([.4, -.05]), pedal: .16, grip: Object.freeze([1.42, .3]), gear: .5 });
const B = BIKE;

/**
 * Builds one bicycle. `roll(metres)` turns its wheels and pedals, `phase` is the angle of the pedals,
 * `flat` 0..1 lets the air out of the front tyre, and a tap rings the bell and spins the wheels.
 * The wheels are named meshes, not groups: they turn faster than a joint may (story-checks).
 */
export function createBicycle(THREE, parent, kit, { id = 'bicycle', name = 'Bicycle', x = 0, z = 0, yaw = 0, color = 0xb8403a, stand = true, sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, object = addGroup(THREE, parent, name, x, 0, z, yaw), paint = matte(color), steel = matte(0xc8ccd4), rubber = matte(0x2e2c32), leather = matte(0x6a3e24), wood = matte(0xb87a42);
  const way = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  /** A tube between two points [x, y, z]. */
  const tube = (material, from, to, r = .026, where = object) => { way.set(to[0] - from[0], to[1] - from[1], to[2] - from[2]); const one = mesh(new THREE.CylinderGeometry(r, r, way.length(), 7), material, (from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2, 1, 1, 1, where); one.quaternion.setFromUnitVectors(up, way.normalize()); return one; };
  const wheels = [-1, 1].map(s => {
    const tyre = mesh(new THREE.TorusGeometry(B.wheel - .035, .036, 7, 26).rotateY(Math.PI / 2), rubber, 0, B.wheel, s * B.base, 1, 1, 1, object); tyre.name = 'Bicycle wheel';
    mesh(new THREE.TorusGeometry(B.wheel - .075, .016, 5, 26).rotateY(Math.PI / 2), wood, 0, 0, 0, 1, 1, 1, tyre); mesh(new THREE.CylinderGeometry(.045, .045, .12, 8).rotateZ(Math.PI / 2), steel, 0, 0, 0, 1, 1, 1, tyre);
    for (let i = 0; i < 6; i++) mesh(box, steel, 0, 0, 0, .008, B.wheel * 2 - .16, .008, tyre).rotation.x = i / 6 * Math.PI;
    return tyre;
  });
  const [cy, cz] = B.crank, [sy, sz] = B.saddle, [gy, gz] = B.grip, head = [0, 1.02, .42], low = [0, .82, .47], seat = [0, sy - .22, sz + .04], hub = [0, B.wheel, -B.base];
  for (const [from, to] of [[head, seat], [low, [0, cy, cz]], [[0, sy - .08, sz], [0, cy, cz]], [head, low]]) tube(paint, from, to, .032);
  for (const s of [-1, 1]) { tube(paint, [s * .06, seat[1], seat[2]], [s * .06, hub[1], hub[2]], .018); tube(paint, [s * .06, cy, cz], [s * .06, hub[1], hub[2]], .018); tube(steel, [s * .06, low[1], low[2]], [s * .06, B.wheel, B.base], .02); }
  tube(steel, head, [0, gy - .08, .37], .024); // stem, and handlebars swept back to wooden grips
  for (const s of [-1, 1]) { tube(steel, [0, gy - .08, .37], [s * .22, gy, .38], .02); tube(steel, [s * .22, gy, .38], [s * .27, gy, gz - .03], .02); tube(wood, [s * .265, gy, gz + .05], [s * .275, gy, gz - .1], .032); }
  mesh(round, leather, 0, sy, sz - .05, .13, .05, .15, object); mesh(round, leather, 0, sy, sz + .1, .05, .04, .13, object);
  mesh(new THREE.TorusGeometry(B.wheel + .035, .03, 5, 14, 1.9).rotateY(Math.PI / 2).rotateX(-1.9), paint, 0, B.wheel, -B.base, 1, 1, 1, object); // rear mudguard
  mesh(new THREE.SphereGeometry(.06, 10, 6), matte(0xe6b440), .1, gy + .02, .39, 1, .8, 1, object); mesh(round, matte(0xe6b440), 0, .98, .52, .07, .085, .07, object); mesh(round, matte(0xfff0b8), 0, .98, .575, .05, .06, .03, object); // bell and lamp
  if (stand) for (const s of [-1, 1]) tube(steel, [s * .06, B.wheel - .08, -B.base], [s * .2, .02, -B.base - .12], .016);
  for (const y of [cy + .095, cy - .095]) tube(steel, [.075, y * .6 + B.wheel * .4 + (y - cy) * -.1, -B.base], [.075, y, cz], .009); // the chain
  const crank = addGroup(THREE, object, 'Pedals', 0, cy, cz); mesh(new THREE.TorusGeometry(.1, .016, 5, 18).rotateY(Math.PI / 2), steel, .075, 0, 0, 1, 1, 1, crank);
  for (const s of [-1, 1]) { tube(steel, [s * .09, 0, 0], [s * .09, s * B.pedal, 0], .014, crank); mesh(box, rubber, s * .15, s * B.pedal, 0, .12, .03, .08, crank); }
  const hit = createHitBox(THREE, object, { y: .75, radius: .85, name: `${name} hit area` }), react = createReaction(() => sound('ring'));
  let turned = 0, whirl = 0;
  const bicycle = {
    id, object, hit, onTap: react.onTap, flat: 0, phase: 0,
    roll(metres) { turned = (turned + metres / B.wheel) % TAU; bicycle.phase = (bicycle.phase + metres * B.gear * 2) % TAU; },
    update(dt) {
      const tapped = react.step(dt); whirl = (whirl + dt * 7 * tapped) % TAU;
      wheels.forEach((wheel, i) => { wheel.rotation.x = turned + whirl; if (i) { wheel.scale.setScalar(1 - .07 * bicycle.flat); wheel.position.y = B.wheel * (1 - .07 * bicycle.flat); } });
      crank.rotation.x = bicycle.phase; object.rotation.z = .05 * tapped * Math.sin(whirl);
    },
    reset() { react.reset(); turned = whirl = 0; bicycle.flat = bicycle.phase = 0; bicycle.update(0); },
  };
  bicycle.update(0);
  return bicycle;
}
