// Scene 6 in AR: the fox robot on its cushion on the real floor. It wakes, blinks, looks
// round, wags its tail, its heart lights up, and it dozes off again. Silent.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { createFox } from './fox.js';
import { createKit } from './props.js';

export const AR_FOX_HEIGHT = .35; // meters, the sitting fox
export const AR_FOX_CYCLE = 20; // seconds until the program starts again
const HEIGHT = 1.3, CUSHION = .2;

export function createFoxAR({ THREE }) {
  const object = new THREE.Group();
  object.name = 'AR Fox robot';
  const kit = createKit(THREE, object), figure = kit.group(object, 'AR fox floor');
  const cushion = kit.shapes(figure); cushion.pipe(0xffc04a, 0, CUSHION / 2, 0, .72, .8, CUSHION - .06, 28); cushion.ball(0xffd46a, 0, CUSHION - .05, 0, .74, .06, .74);
  const fox = createFox(THREE, figure, kit, { name: 'AR cuddle', hitArea: false });
  fox.object.position.y = CUSHION;
  createSoftShadow(THREE, figure, { radius: 1, opacity: .5, y: .02, name: 'AR cushion shadow' });
  let clock = 0;
  function update(dt) {
    clock = (clock + (dt > 0 ? dt : 0)) % AR_FOX_CYCLE;
    const t = clock, awake = smooth(span(t, [1.5, 2.5])) * (1 - smooth(span(t, [17, 18.5])));
    const shut = Math.max(hold(t, [4, 4.3], .12), hold(t, [5, 5.3], .12), hold(t, [12, 14], .3));
    fox.set({ sleep: 1 - awake, open: awake * (1 - shut), turn: .8 * hold(t, [6, 8.2], .7) - .8 * hold(t, [8.8, 11], .7), joy: hold(t, [11.5, 16], .6) });
    fox.update(dt);
  }
  update(0);
  mergeColoredParts(THREE, figure);
  figure.scale.setScalar(AR_FOX_HEIGHT / HEIGHT);
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update };
}
