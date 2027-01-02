// Miko in AR, opened from the closing page: he waves, magic wings grow, he floats a little round over
// his own shadow, lands, the wings go away and he jumps for joy, glad to be himself. Silent, no taps.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { hold, smooth } from '../../core/story-timeline.js';
import { createMonkey } from './characters.js';

export const AR_MIKO_HEIGHT = .5, AR_MIKO_CYCLE = 24; // metres; seconds
/** From-to in seconds. */
export const AR_MIKO_STEPS = Object.freeze({ wave: [1, 4], wings: [5, 18], fly: [7, 16.5], joy: [19, 22.5] });
const S = AR_MIKO_STEPS, UP = .75, ROUND = .55;

export function createMikoAR({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group(); object.name = 'AR Miko';
  const miko = createMonkey(THREE, object, createSceneKit(THREE, object, { flatShading: true }), { id: 'ar-miko', name: 'Miko' });
  miko.hit.removeFromParent(); mergeRigidParts(THREE, object);
  object.updateMatrixWorld(true);
  const scale = AR_MIKO_HEIGHT / new THREE.Box3().setFromObject(miko.object, true).max.y; object.scale.setScalar(scale);
  const shade = createSoftShadow(THREE, object, { radius: [.8, .65], opacity: .45, y: .004 / scale, name: 'AR Miko shadow' });
  let clock = 0;
  function update(dt) {
    clock = (clock + dt) % AR_MIKO_CYCLE; const t = reducedMotion() ? 0 : clock, { state } = miko;
    miko.idle();
    const air = hold(t, S.fly, 2), turn = smooth((t - S.fly[0] - 1) / (S.fly[1] - S.fly[0] - 2)) * Math.PI * 2;
    Object.assign(state, { wave: hold(t, S.wave, .5), wings: hold(t, S.wings, 1.4), hover: hold(t, [S.fly[0], S.fly[1] - .4], .6), joy: hold(t, S.joy, .5), look: .5 * hold(t, [5.4, 7], .5) });
    state.y = UP * smooth(air); state.x = ROUND * Math.sin(turn); state.z = ROUND * .5 * (1 - Math.cos(turn));
    miko.update(dt);
    shade.mesh.position.x = state.x; shade.mesh.position.z = state.z; shade.setHeight(state.y);
  }
  update(0);
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update };
}
