// "From Egg to Butterfly" in AR, opened from the last scene (The Complete Story): Mila rests
// on a pink coneflower that stands on the real floor (user, 2026-12-24). She drinks with her
// long tongue, flies round the flower and lands again. A tiny egg glows under one of the
// leaves. Silent, no taps.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { createButterfly } from './butterfly.js';
import { createConeflower } from './meadow.js';
import { createPath, glide } from './path.js';
import { TAU } from './props.js';

export const AR_FLOWER_HEIGHT = .5; // metres, from the floor to the middle of the flower
export const AR_MILA_CYCLE = 28; // seconds until the program starts again
/** From-to in seconds. */
export const AR_MILA_STEPS = Object.freeze({ look: [1, 3], sip: [4, 8], fly: [10, 22], greet: [23.4, 26] });
const S = AR_MILA_STEPS, TOP = 5.4, REST = TOP + .78, LEVEL = -.3, SIZE = 1.15;
const part = (t, [a, b]) => Math.max(0, Math.min(1, span(t, [a, b])));
/** Up in front, one and a half rounds of the flower at two heights, and down again. */
const ROUTE = createPath([[0, REST, -.2], [.5, REST + .9, 1.6], [3, REST + 1.1, 2.6], [4.4, REST + .4, -.6], [1.6, REST - .5, -4], [-2.8, REST - .7, -3.3], [-4.3, REST + .1, .6], [-2.2, REST + 1.1, 3.4], [1.4, REST + 1.7, 2.6], [2, REST + 1.8, -.4], [.6, REST + 1, -1.6], [0, REST, -.2]]);

export function createMilaAR({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group(); object.name = 'AR Mila';
  const kit = createSceneKit(THREE, object, { flatShading: true }), { mesh, round, matte } = kit;
  const flower = createConeflower(THREE, object, kit, { name: 'AR flower', at: [0, TOP, 0], foot: 0 });
  // Leaves near the floor; the tiny egg hangs under the front one.
  for (const [y, yaw, size] of [[1.5, .5, 1], [2.3, 2.7, .9], [1.1, 4.4, .85]]) {
    const leaf = addGroup(THREE, object, 'AR leaf', 0, y, 0, yaw); leaf.scale.setScalar(size); mesh(round, matte(0x6cb84c), 0, .3, 1.25, .56, .07, 1.3, leaf).rotation.x = -.26; mesh(round, matte(0xa4d878), 0, .36, 1.2, .05, .06, 1.15, leaf).rotation.x = -.26;
    if (y === 1.5) { const egg = mesh(new THREE.SphereGeometry(.13, 12, 10), new THREE.MeshLambertMaterial({ color: 0xfff3d0, emissive: 0xffd890, emissiveIntensity: .4 }), 0, .2, 1.6, .85, 1.25, .85, leaf); egg.name = 'AR egg'; }
  }
  const mila = createButterfly(THREE, object, kit, { name: 'AR butterfly', size: SIZE, face: 1.35, straw: true }); mila.gaze = 1; mila.folding = 1;
  const egg = object.getObjectByName('AR egg').material;
  mergeRigidParts(THREE, object);

  const scale = AR_FLOWER_HEIGHT / TOP; object.scale.setScalar(scale);
  createSoftShadow(THREE, object, { radius: 3.1, opacity: .5, y: .004 / scale });
  const shade = createSoftShadow(THREE, object, { radius: 2.4, opacity: .45, y: .006 / scale, name: 'AR floor shadow of Mila' });

  let clock = 0;
  function update(dt) {
    clock = (clock + dt) % AR_MILA_CYCLE; const t = reducedMotion() ? 0 : clock, u = glide(part(t, S.fly)), [x, y, z] = ROUTE.at(u), sip = hold(t, S.sip, .8), air = part(t, [S.fly[0] - .8, S.fly[0] + .2]) * (1 - part(t, [S.fly[1] - .4, S.fly[1] + .7]));
    // She heads where she flies; at both ends she looks to the front.
    const end = Math.round(ROUTE.yaw(1) / TAU) * TAU, start = smooth(part(u, [0, .08])), home = smooth(part(u, [.9, 1])), yaw = (ROUTE.yaw(u) * start) * (1 - home) + end * home, turning = ROUTE.yaw(Math.min(1, u + .02)) - ROUTE.yaw(Math.max(0, u - .02));
    mila.object.position.set(x, y + .1 * air * Math.sin(clock * 3), z); mila.object.rotation.y = yaw;
    Object.assign(mila, { flap: air, folding: 1 - air, fold: .72 + .26 * Math.sin(clock * TAU / AR_MILA_CYCLE * 5), straw: Math.max(.1, sip), pitch: LEVEL + .28 * sip, roll: Math.max(-.45, Math.min(.45, -turning * .6)) * air + .1 * hold(t, S.greet, .6) * Math.sin(t * 3), look: .35 * hold(t, S.look, .6) * Math.sin((t - S.look[0]) * 2.4) });
    mila.update(dt); flower.petals.forEach((petal, i) => { petal.rotation.x = .3 + .04 * Math.sin(clock * TAU / AR_MILA_CYCLE * 6 + i * .5); });
    egg.emissiveIntensity = .4 + .2 * Math.sin(clock * TAU / AR_MILA_CYCLE * 8);
    shade.mesh.position.x = x; shade.mesh.position.z = z; shade.setHeight(.35 + .2 * (y - REST) * u * (1 - u) * 4);
  }
  update(0);
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update };
}
