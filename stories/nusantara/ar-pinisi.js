// Scene 7 in AR: a pinisi floating just above the floor, rocking as on the sea. Now and then,
// or when tapped, she takes in her sails and opens them again one by one (user, 2026-12-26).
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { smooth } from '../../core/story-timeline.js';
import { createFinger, dropHit } from './ar-tap.js';
import { createStorySound } from './audio.js';
import { SAILS, createPinisi } from './pinisi.js';
import { createKit } from './props.js';

export const AR_PINISI_SCALE = .112; // meters for one unit of the story: about 120 cm from stern to bowsprit
export const AR_PINISI_HOVER = .1; // meters between the floor and the keel
export const AR_PINISI_CYCLE = 24; // seconds between two times the sails come in
const MIDDLE = 1.2; // units from the story's middle of the hull to the middle of the whole ship

export function createPinisiAR({ THREE, reducedMotion = () => false, audio } = {}) {
  const object = new THREE.Group();
  object.name = 'AR pinisi';
  const figure = addGroup(THREE, object, 'AR pinisi ship');
  figure.scale.setScalar(AR_PINISI_SCALE);
  const kit = createKit(THREE, figure), sound = createStorySound(audio);
  const boat = createPinisi(THREE, figure, kit, { x: -MIDDLE, z: 0 });
  dropHit(boat.hit);
  const shadow = createSoftShadow(THREE, figure, { radius: [5.8, 2.2], opacity: .55, y: .003 / AR_PINISI_SCALE, name: 'AR pinisi shadow' });
  shadow.setHeight(.25);

  let clock = 8, time = 0; // the sails are all up at first
  const sailAt = i => smooth(Math.max(0, Math.min(1, (clock - 1.5 - i * .6) / .8)));
  boat.open = sailAt;
  boat.float = 1;
  function furl() {
    clock = 0;
    sound('sail');
  }
  function update(dt) {
    const step = dt > 0 ? dt : 0, calm = reducedMotion(), before = clock;
    time += step;
    clock += step;
    if (clock >= AR_PINISI_CYCLE) furl();
    for (let i = 0; i < SAILS; i += 2) if (before < 1.5 + i * .6 && clock >= 1.5 + i * .6) sound('sail');
    boat.float = calm ? .3 : 1;
    boat.object.position.y = AR_PINISI_HOVER / AR_PINISI_SCALE + (calm ? 0 : .18 * Math.sin(time * 1.3));
    boat.object.rotation.z = calm ? 0 : .03 * Math.sin(time * .9);
    boat.update(step);
  }
  const finger = createFinger(THREE, figure, { y: 4.5, radius: 5 });
  function tap(raycaster) {
    if (!finger(raycaster)) return false;
    if (clock > 6) furl();
    boat.onTap();
    return true;
  }
  boat.update(1); // every sail open before the first look
  update(0);
  mergeColoredParts(THREE, boat.object);
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update, tap }; // her side faces the viewer
}
