// Scene 5 in AR: the drone takes off from its pad, flies round, lets the medicine box float
// down on its parachute next to the pad, lands again and takes the box back. Silent.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { smooth, span } from '../../core/story-timeline.js';
import { DRONE, createDrone, createParcel } from './drone.js';
import { TAU, createKit, lerp } from './props.js';

export const AR_DRONE_SIZE = .4; // meters across the drone
export const AR_DRONE_CYCLE = 18; // seconds until the program starts again
const ACROSS = 2, TOP = 2.6, RADIUS = 1.6;

export function createDroneAR({ THREE }) {
  const object = new THREE.Group();
  object.name = 'AR Drone';
  const kit = createKit(THREE, object), figure = kit.group(object, 'AR drone floor');
  const pad = kit.shapes(figure); pad.pipe(0x333b49, 0, .01, 0, .95, 1, .02, 32); pad.ring(0xffd23a, 0, .012, 0, .8, .04, 40).rotation.x = Math.PI / 2;
  const drone = createDrone(THREE, figure, kit, { name: 'AR flyer', hitArea: false }), parcel = createParcel(THREE, figure, kit, { name: 'AR parcel' });
  const under = createSoftShadow(THREE, figure, { radius: 1, opacity: .5, y: .033, name: 'AR drone shadow' });
  const below = createSoftShadow(THREE, figure, { radius: .45, opacity: .45, y: .025, name: 'AR parcel shadow' });
  createSoftShadow(THREE, figure, { radius: 1.25, opacity: .4, y: .012, name: 'AR pad shadow' });
  let clock = 0;
  function update(dt) {
    clock = (clock + (dt > 0 ? dt : 0)) % AR_DRONE_CYCLE;
    const t = clock, up = smooth(span(t, [1, 3])) * (1 - smooth(span(t, [13, 15]))), a = TAU * smooth(span(t, [4, 11]));
    const out = smooth(span(t, [3, 4])) * (1 - smooth(span(t, [11, 12.5])));
    const x = Math.cos(a) * RADIUS * out, z = Math.sin(a) * RADIUS * out, y = lerp(.03, TOP, up), spin = smooth(span(t, [.2, 1])) * (1 - smooth(span(t, [15, 15.8])));
    drone.place(x, y, z, { spin, tilt: .1 * Math.sin(Math.PI * span(t, [4, 11])) });
    // The box: under the drone, falls at the far side, waits, and is gone before a new one.
    if (t < 7.5) parcel.place(x, y - DRONE.hang - .2, z, { size: .8 * smooth(span(t, [0, .8])) });
    else {
      const u = span(t, [7.5, 11]), [dx, dz] = [Math.cos(TAU * smooth(3.5 / 7)) * RADIUS, Math.sin(TAU * smooth(3.5 / 7)) * RADIUS];
      parcel.place(dx, lerp(TOP - DRONE.hang - .2, .03, 1 - (1 - u) ** 1.6), dz, { open: smooth(span(u, [.02, .2])) * (1 - smooth(span(u, [.9, 1]))), size: .8 * (1 - smooth(span(t, [16.5, 17.5]))), swing: .12 * Math.sin(t * 3) * (1 - u) });
    }
    under.mesh.position.set(x, .033, z); under.mesh.scale.setScalar(1 - .35 * up);
    below.mesh.position.set(parcel.object.position.x, .025, parcel.object.position.z); below.mesh.visible = parcel.object.visible;
    drone.update(dt);
  }
  update(0);
  mergeColoredParts(THREE, figure);
  figure.scale.setScalar(AR_DRONE_SIZE / ACROSS);
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update };
}
