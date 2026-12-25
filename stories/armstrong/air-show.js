import { addGroup } from '../../core/geometry.js';
import { STRIP } from './flight.js';
import { createModelPlane } from './model-planes.js';
import { TAU, createPropSet, lambert } from './props.js';

// The other planes of scene 1: some wait in a row on the grass beyond the strip, inside the round
// of the Tin Goose, and some fly high above it. They are the shapes of model-planes.js, grown up.
const PARKED = [[-7.2, 1], [-1.8, 3], [3.6, 5], [9, 2]].map(([x, n]) => ({ x, z: STRIP.z - 8, n, size: 2.5, yaw: .15 * (n % 3 - 1) }));
// A round in the sky: middle [x, z], radius, height, speed (radians a second), where it begins.
const SKY = [
  { n: 7, at: [0, -26], r: 27, y: 14, speed: .2, from: 0 }, { n: 1, at: [0, -26], r: 30.5, y: 15, speed: .2, from: -.16 }, { n: 13, at: [0, -26], r: 23.5, y: 15, speed: .2, from: -.18 }, // three biplanes together
  { n: 0, at: [6, -34], r: 34, y: 19, speed: -.17, from: 2.4 }, { n: 5, at: [-8, -36], r: 30, y: 22, speed: .14, from: 3.4 }, { n: 3, at: [4, -20], r: 40, y: 25, speed: -.09, from: .8 }, { n: 10, at: [-4, -40], r: 25, y: 17, speed: -.19, from: 5 },
];
export const showGround = (x, z) => (PARKED.some(({ x: px, z: pz }) => Math.hypot(x - px, z - pz) < 2.6) ? 2 : 0);

export function createAirShow(THREE, scene, kit, { sound = () => {} } = {}) {
  const set = createPropSet(THREE, scene, sound);
  /** One plane with its own turning propeller, wheels (or floats) on y = 0. */
  const build = (object, n, size) => {
    const plane = addGroup(THREE, object, 'Show plane', 0, .32 * size, 0); plane.scale.setScalar(size); plane.rotation.order = 'YXZ';
    createModelPlane(THREE, kit, plane, n);
    const spin = (n % 6 === 3 ? [] : n % 6 === 5 ? [[-.45, .03], [.45, .03]] : [[0, 0]]).map(([x, y]) => { const one = new THREE.Mesh(new THREE.BoxGeometry(.05, .44, .02), lambert(THREE, 0x8a5a34)); one.name = 'Show propeller'; one.position.set(x, y, n % 6 === 5 ? .5 : .57); plane.add(one); return one; });
    return { plane, turn(angle) { spin.forEach((one, i) => { one.rotation.z = angle + i; }); } };
  };
  PARKED.forEach(({ x, z, n, size, yaw }, i) => set.prop(`parked-${i + 1}`, 'Parked plane', [x, z], yaw, { y: 1, radius: 1.9 }, 'engine', object => {
    const { plane, turn } = build(object, n, size); let angle = 0;
    return (k, t, phase, dt) => { angle = (angle + dt * 15 * k) % TAU; turn(angle); plane.position.y = .32 * size + .16 * k * Math.sin(phase * .5) ** 2; plane.rotation.z = .05 * k * Math.sin(phase * .7); };
  }));
  SKY.forEach(({ n, at, r, y, speed, from }, i) => set.prop(`sky-${i + 1}`, 'Flying plane', at, 0, { y: 1, radius: 3.2 }, 'whoosh', object => {
    const { plane, turn } = build(object, n, 3.2), way = Math.sign(speed); let angle = 0, along = from;
    return (k, t, phase, dt) => {
      if (!dt) { angle = 0; along = from; } // back at its beginning
      angle = (angle + dt * 16) % TAU; turn(angle); along += dt * speed;
      object.position.set(at[0] + Math.sin(along) * r, y + .5 * Math.sin(t * .6 + i) + 1.6 * k * Math.sin(phase * .35) ** 2, at[1] + Math.cos(along) * r); object.rotation.y = along + way * Math.PI / 2;
      plane.rotation.z = -way * .28 + .7 * k * Math.sin(phase * .35); plane.rotation.x = -.05 * Math.sin(t * .6 + i);
    };
  }));
  return { targets: set.targets, update: set.update, reset: set.reset };
}
