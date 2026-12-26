// Scene 10 in AR: the walking robot on the real floor. It waves, dances, stands on one leg
// and waves again, all on the spot. Silent.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { hold } from '../../core/story-timeline.js';
import { createKit } from './props.js';
import { WALKER, createWalker } from './walker.js';

export const AR_WALKER_HEIGHT = .55; // meters
export const AR_WALKER_CYCLE = 22; // seconds until the program starts again

export function createWalkerAR({ THREE }) {
  const object = new THREE.Group();
  object.name = 'AR Walking robot';
  const kit = createKit(THREE, object), figure = kit.group(object, 'AR stage floor');
  const walker = createWalker(THREE, figure, kit, { name: 'AR walker', hitArea: false });
  createSoftShadow(THREE, figure, { radius: .75, opacity: .55, y: .02, name: 'AR walker shadow' });
  let clock = 0;
  function update(dt) {
    clock = (clock + (dt > 0 ? dt : 0)) % AR_WALKER_CYCLE;
    const t = clock;
    walker.set({ wave: Math.max(hold(t, [.8, 3], .4), hold(t, [18.5, 20.5], .4)), dance: hold(t, [4, 11], .6), wobble: hold(t, [12, 13], .3), oneLeg: hold(t, [12.6, 17], .6) });
    walker.update(dt);
  }
  update(0);
  mergeColoredParts(THREE, figure);
  figure.scale.setScalar(AR_WALKER_HEIGHT / WALKER.height);
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update };
}
