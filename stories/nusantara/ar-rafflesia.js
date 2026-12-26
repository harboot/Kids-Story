// Scene 3 in AR: the giant flower on the floor. The bud opens into a wide Rafflesia, its
// smell drifts up and the flies come circling; then it closes and opens again. Tap it and
// it squeezes shut a little and puffs out more smell (user, 2026-12-26).
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { smooth } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { TAU, createKit } from './props.js';
import { createRafflesia } from './rafflesia.js';

export const AR_RAFFLESIA_SCALE = .27; // meters for one unit of the story: the open flower is about 60 cm wide
export const AR_RAFFLESIA_CYCLE = 17; // seconds
export const AR_RAFFLESIA_STEPS = Object.freeze({ open: [1, 5], flies: 5.2, close: [13.5, 16.5] });
const S = AR_RAFFLESIA_STEPS;
const part = (t, [a, b]) => smooth(Math.max(0, Math.min(1, (t - a) / (b - a))));

export function createRafflesiaAR({ THREE, reducedMotion = () => false, audio } = {}) {
  const object = new THREE.Group();
  object.name = 'AR giant flower';
  const figure = addGroup(THREE, object, 'AR Rafflesia');
  figure.scale.setScalar(AR_RAFFLESIA_SCALE);
  const kit = createKit(THREE, figure), { mesh, round, matte } = kit, sound = createStorySound(audio);

  // A small patch of forest floor: moss, a piece of the host vine, one more bud and ferns.
  const floor = addGroup(THREE, figure, 'AR moss');
  mesh(new THREE.SphereGeometry(1, 18, 6, 0, TAU, 0, Math.PI / 2), matte(0x5a9a48), 0, .02, 0, 1.15, .36, 1.05, floor);
  for (let i = 0; i < 11; i++) mesh(round, matte(i % 2 ? 0x6aac54 : 0x4c8a40), Math.sin(i * 2.4) * 1.05, .1, Math.cos(i * 2.4) * .95, .24, .1, .22, floor);
  const vine = new THREE.CatmullRomCurve3([[-1.7, .1, .35], [-1, .2, .75], [0, .22, .9], [1.05, .18, .55], [1.6, .1, -.35]].map(p => new THREE.Vector3(...p)));
  mesh(new THREE.TubeGeometry(vine, 30, .09, 7), matte(0x7a5a40), 0, 0, 0, 1, 1, 1, floor);
  mesh(round, matte(0x5a3a2c), -1.3, .2, .55, .22, .14, .22, floor); mesh(round, matte(0xc8402c), -1.3, .32, .55, .2, .19, .2, floor);
  for (const [a, b] of [[1.15, -.75], [-1.2, -.6], [1.4, .45]]) for (let i = 0; i < 5; i++) {
    const leaf = mesh(round, matte(i % 2 ? 0x3f8a3c : 0x58a84c), a + Math.sin(i / 5 * TAU) * .16, .24, b + Math.cos(i / 5 * TAU) * .16, .05, .02, .24, floor);
    leaf.rotation.set(-.5, i / 5 * TAU, 0, 'YXZ');
  }

  const flower = createRafflesia(THREE, figure, kit, { x: 0, z: 0, sound, ground: false });
  // The invisible story tap target must not affect the AR size.
  flower.hit.removeFromParent();
  flower.hit.geometry.dispose();
  flower.hit.material.dispose();
  createSoftShadow(THREE, figure, { radius: [1.9, 1.6], opacity: .55, y: .003 / AR_RAFFLESIA_SCALE, name: 'AR Rafflesia shadow' });

  let clock = 0;
  function pose() {
    flower.bloom = part(clock, S.open) * (1 - part(clock, S.close));
    flower.smell = (reducedMotion() ? .4 : .8) * part(clock, [S.open[1] - .5, S.open[1] + 1.5]) * (1 - part(clock, S.close));
  }
  function update(dt) {
    const step = dt > 0 ? dt : 0, before = clock, passed = time => before < time && clock >= time;
    clock = (clock + step) % AR_RAFFLESIA_CYCLE;
    if (passed(S.open[0])) sound('squish');
    if (passed(S.flies)) sound('flies');
    pose();
    flower.update(step);
  }
  const target = new THREE.Sphere();
  /** A finger on the flower squeezes it. */
  function tap(raycaster) {
    object.updateWorldMatrix(true, true);
    target.center.set(0, .6, 0).applyMatrix4(figure.matrixWorld);
    target.radius = 1.25 * figure.getWorldScale(new THREE.Vector3()).x;
    const hit = raycaster.ray.intersectsSphere(target);
    if (hit) flower.onTap();
    return hit;
  }
  pose();
  flower.update(0);
  mergeColoredParts(THREE, floor);
  mergeColoredParts(THREE, flower.object);
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update, tap }; // the flower's open side faces the viewer
}
