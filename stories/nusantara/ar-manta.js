// Scene 10 in AR: one manta ray gliding in the air in a slow round, its wings beating, with
// bubbles rising all about it. Tap it and it beats faster and blows a cloud of bubbles
// (user, 2026-12-26).
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createFinger, dropHit } from './ar-tap.js';
import { createStorySound } from './audio.js';
import { createManta } from './manta.js';
import { approach, createInstances, createKit, lambert } from './props.js';

export const AR_MANTA_SCALE = .18; // meters for one unit of the story: wings about 80 cm across
export const AR_MANTA_HEIGHT = .55; // meters above the floor
const ROUND = .9, BUBBLES = 40;

export function createMantaAR({ THREE, reducedMotion = () => false, audio } = {}) {
  const object = new THREE.Group();
  object.name = 'AR manta ray';
  const figure = addGroup(THREE, object, 'AR manta glide');
  figure.scale.setScalar(AR_MANTA_SCALE);
  const kit = createKit(THREE, figure), sound = createStorySound(audio), high = AR_MANTA_HEIGHT / AR_MANTA_SCALE;
  const manta = createManta(THREE, figure, kit, { id: 'ar-manta', name: 'AR ray', x: 0, y: high, z: ROUND });
  dropHit(manta.hit);
  const under = addGroup(THREE, figure, 'AR manta ground');
  const shadow = createSoftShadow(THREE, under, { radius: [2.4, 1.8], opacity: .6, y: .003 / AR_MANTA_SCALE, name: 'AR manta shadow' });
  const air = createInstances(THREE, figure, 'AR bubbles', new THREE.IcosahedronGeometry(1, 1),
    new THREE.MeshLambertMaterial({ color: 0xd8f8ff, emissive: 0x3a7a90, transparent: true, opacity: .65, depthWrite: false }), BUBBLES);

  let time = 0, angle = 0, burst = 0, asked = 0, next = 2;
  function update(dt) {
    const step = dt > 0 ? dt : 0, calm = reducedMotion();
    time += step;
    asked = Math.max(0, asked - step);
    burst = approach(burst, asked ? 1 : 0, step * 2);
    next -= step;
    if (next <= 0) { sound('bubbles'); next = 6; }
    angle += step * (calm ? .15 : .35);
    manta.object.position.set(Math.sin(angle) * ROUND, high + (calm ? 0 : .35 * Math.sin(time * .9)), Math.cos(angle) * ROUND);
    manta.object.rotation.set(calm ? 0 : .12 * Math.sin(time * .9 + 1), angle + Math.PI / 2, calm ? 0 : -.14);
    under.position.set(manta.object.position.x, 0, manta.object.position.z);
    under.rotation.y = manta.object.rotation.y;
    shadow.setHeight(.3 + .08 * Math.sin(time * .9));
    manta.update(step);
    // Bubbles rise from below in a ring round the ray; a tap makes them many and big.
    for (let i = 0; i < BUBBLES; i++) {
      const u = (time * (.14 + .03 * (i % 4)) + i / BUBBLES) % 1, a = i * 2.4 + time * .15, r = .8 + 1.8 * ((i * 7) % 11) / 11;
      const size = (.05 + .025 * (i % 3)) * Math.sin(Math.PI * u) * (i < BUBBLES / 2 ? 1 + burst : .3 + 1.8 * burst);
      air.put(i, [Math.sin(a) * r, .4 + u * 4.2, Math.cos(a) * r], Math.max(.001, size));
    }
  }
  const finger = createFinger(THREE, figure, { radius: 2.2 });
  function tap(raycaster) {
    if (!finger(raycaster, manta.object.position)) return false;
    asked = 2.6;
    manta.onTap();
    sound('bubbles');
    return true;
  }
  update(0);
  mergeColoredParts(THREE, manta.object);
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update, tap };
}
