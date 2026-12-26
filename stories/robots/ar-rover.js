// Scene 9 in AR: the Mars robot on a round patch of red sand on the real floor. It drills a
// rock, stows the sample, turns its head to take a photo, then rolls back and forth. Silent.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { createKit } from './props.js';
import { ROVER, createRover } from './rover.js';

export const AR_ROVER_SIZE = .5; // meters from the back wheels to the drill
export const AR_ROVER_CYCLE = 20; // seconds until the program starts again
const LENGTH = 2.3, BACK = -1.3;

export function createRoverAR({ THREE }) {
  const object = new THREE.Group();
  object.name = 'AR Mars robot';
  const kit = createKit(THREE, object), figure = kit.group(object, 'AR mars floor');
  const sand = kit.shapes(figure); sand.ball(0xb85c38, 0, .03, ROVER.drill, .42, .2, .36); for (let i = 0; i < 7; i++) sand.ball(i % 2 ? 0xa9512f : 0xd97f52, Math.sin(i * 2.4) * 1.7, .02, Math.cos(i * 1.7) * 1.9 - .4, .1, .07, .1);
  const rover = createRover(THREE, figure, kit, { name: 'AR roller', hitArea: false });
  const under = createSoftShadow(THREE, figure, { radius: 1.35, opacity: .5, y: .02, name: 'AR roller shadow' });
  let clock = 0;
  function update(dt) {
    clock = (clock + (dt > 0 ? dt : 0)) % AR_ROVER_CYCLE;
    const t = clock, drilling = smooth(span(t, [1, 2])) * (1 - smooth(span(t, [4, 5])));
    const z = BACK * (smooth(span(t, [12, 15])) - smooth(span(t, [16, 19])));
    rover.place(0, z, { drilling, stow: t < 2 ? 1 : t < 5.2 ? -1 : smooth(span(t, [5.2, 6.8])), look: 1.4 * Math.sin(Math.PI * 2 * smooth(span(t, [7, 11.5]))), flash: hold(t, [8.2, 8.45], .1) });
    under.mesh.position.set(0, .02, z);
    rover.update(dt);
  }
  update(0);
  mergeColoredParts(THREE, figure);
  figure.scale.setScalar(AR_ROVER_SIZE / LENGTH);
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update };
}
