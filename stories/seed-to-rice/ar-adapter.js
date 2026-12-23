// "From Seed to Rice" in AR, opened from the last scene (The Complete Story): a little truck
// full of rice sacks on the real floor (user, 2026-12-24), the truck of scene 6 with its driver
// and the dog. He honks and waves, a wave runs through the sacks, the top ones leap up, turn
// and land again, and the truck drives a short way forward and back. Silent, no taps.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { arc } from './props.js';
import { LOAD, createRiceTruck } from './ricetruck.js';
import { LYING, createSackPile } from './sacks.js';

export const AR_TRUCK_LENGTH = .8; // metres, bumper to bumper
export const AR_TRUCK_CYCLE = 26; // seconds until the program starts again
/** From-to in seconds; `drive` is the way in metres on the real floor. */
export const AR_TRUCK_STEPS = Object.freeze({ honks: Object.freeze([Object.freeze([1, 3.4]), Object.freeze([22.6, 24.8])]), wave: [4.4, 7.8], leap: 9, gap: .3, fly: 1.5, forth: [13, 16.6], back: [18, 21.6], drive: .5 });
const S = AR_TRUCK_STEPS, MIDDLE = -.98, TOP = 12; // middle of the truck; the sacks from LOAD[TOP] on lie on top
/** Sacks on the near side of the deck, where the passengers sit in the story. */
export const FRONT = Object.freeze([0, 1].flatMap(layer => [-.5, .52, 1.55].map(x => Object.freeze([x, .06 + layer * LYING.height, .66]))));

export function createRiceTruckAR({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group(); object.name = 'AR rice truck';
  const kit = createSceneKit(THREE, object, { flatShading: true }), carrier = addGroup(THREE, object, 'AR truck carrier'), truck = createRiceTruck(THREE, carrier, kit), more = createSackPile(THREE, truck.deck, FRONT.length, 'Front load');
  truck.object.position.x = 0; const stay = addGroup(THREE, carrier, 'AR truck place', -MIDDLE); stay.add(truck.object);
  // The invisible tap targets, the chicks and the kite of the story must not affect the AR size.
  const extra = []; object.traverse(node => { if (/hit area$/i.test(node.name) || node.name === 'Basket of chicks' || node.name === 'Fish kite') extra.push(node); });
  for (const node of extra) { node.removeFromParent(); node.traverse(part => { if (part.isMesh) { part.geometry.dispose(); part.material.dispose?.(); } }); }

  let clock = 0, scale = 1;
  function update(dt) {
    clock = (clock + dt) % AR_TRUCK_CYCLE; const calm = reducedMotion(), beat = clock * 5;
    truck.honk = Math.max(...S.honks.map(step => hold(clock, step, .6)));
    truck.wave = calm ? 0 : hold(clock, S.wave, .8); truck.beat = beat;
    LOAD.forEach(([x, y, z], i) => { const u = calm || i < TOP ? 0 : Math.max(0, Math.min(1, (clock - S.leap - (i - TOP) * S.gap) / S.fly)); truck.flying[i] = u > 0 && u < 1 ? [x, y + arc(u, 1.5), z, smooth(u) * Math.PI * 2] : null; });
    const way = calm ? 0 : smooth(span(clock, S.forth)) - smooth(span(clock, S.back)); carrier.position.x = -way * S.drive / scale; truck.driven = way * S.drive / scale;
    truck.update(dt); FRONT.forEach(([x, y, z], i) => more.put(i, [x, y + truck.hopAt(x), z], 0, .98));
  }
  update(0);
  mergeRigidParts(THREE, object);

  // 80 cm long, the wheels on the floor, and the middle of its way over the chosen spot.
  object.updateMatrixWorld(true); const bounds = new THREE.Box3().setFromObject(truck.object.getObjectByName('Truck body'), true);
  scale = AR_TRUCK_LENGTH / (bounds.max.x - bounds.min.x); object.scale.setScalar(scale); stay.position.x += S.drive / 2 / scale;
  createSoftShadow(THREE, carrier, { radius: [4.6, 2.3], opacity: .6, x: S.drive / 2 / scale, y: .004 / scale });
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: Math.PI / 7, update };
}
