// Scene 5 in AR: the drone alone takes off from the floor, flies a circle, turns once round
// itself to show every side, and lands again. Silent.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { smooth, span } from '../../core/story-timeline.js';
import { createDrone } from './drone.js';
import { TAU, createKit, lerp } from './props.js';

export const AR_DRONE_SIZE = .4; // meters across the drone
export const AR_DRONE_CYCLE = 18; // seconds until the program starts again
const ACROSS = 2, TOP = 2.6, RADIUS = 1.6;

export function createDroneAR({ THREE }) {
  const object = new THREE.Group();
  object.name = 'AR Drone';
  const kit = createKit(THREE, object), figure = kit.group(object, 'AR drone floor');
  const drone = createDrone(THREE, figure, kit, { name: 'AR flyer', hitArea: false });
  const under = createSoftShadow(THREE, figure, { radius: 1, opacity: .5, y: .022, name: 'AR drone shadow' });
  let clock = 0;
  function update(dt) {
    clock = (clock + (dt > 0 ? dt : 0)) % AR_DRONE_CYCLE;
    const t = clock, up = smooth(span(t, [1, 3])) * (1 - smooth(span(t, [13, 15]))), a = TAU * smooth(span(t, [4, 11]));
    const out = smooth(span(t, [3, 4])) * (1 - smooth(span(t, [11, 12.5])));
    const x = Math.cos(a) * RADIUS * out, z = Math.sin(a) * RADIUS * out, y = lerp(.03, TOP, up), spin = smooth(span(t, [.2, 1])) * (1 - smooth(span(t, [15, 15.8])));
    drone.place(x, y, z, { yaw: TAU * smooth(span(t, [11.5, 13])), spin, tilt: .1 * Math.sin(Math.PI * span(t, [4, 11])) });
    under.mesh.position.set(x, .022, z); under.mesh.scale.setScalar(1 - .35 * up);
    drone.update(dt);
  }
  update(0);
  mergeColoredParts(THREE, figure);
  figure.scale.setScalar(AR_DRONE_SIZE / ACROSS);
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update };
}
