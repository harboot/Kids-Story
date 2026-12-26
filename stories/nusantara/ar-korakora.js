// Scene 9 in AR: one kora-kora floating just above the floor. The crew paddles gently, then
// races with the tifa drum, again and again. Tap it for a race at once (user, 2026-12-26).
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createFinger, dropHit } from './ar-tap.js';
import { createStorySound } from './audio.js';
import { createKorakora } from './korakora.js';
import { createKit } from './props.js';

export const AR_KORAKORA_SCALE = .1; // meters for one unit of the story: about 90 cm long
export const AR_KORAKORA_HOVER = .08; // meters between the floor and the hull
export const AR_KORAKORA_CYCLE = 14; // seconds: paddling gently, then the race
const RACE = 7;

export function createKorakoraAR({ THREE, reducedMotion = () => false, audio } = {}) {
  const object = new THREE.Group();
  object.name = 'AR kora-kora';
  const figure = addGroup(THREE, object, 'AR kora-kora boat');
  figure.scale.setScalar(AR_KORAKORA_SCALE);
  const kit = createKit(THREE, figure), sound = createStorySound(audio);
  const boat = createKorakora(THREE, figure, kit, { id: 'ar-kora', name: 'AR boat', x: 0, z: 0, color: 0xd8402e, shirt: 0xfaf4e4 });
  dropHit(boat.hit);
  const shadow = createSoftShadow(THREE, figure, { radius: [4.8, 1.8], opacity: .55, y: .003 / AR_KORAKORA_SCALE, name: 'AR kora-kora shadow' });
  shadow.setHeight(.25);

  let clock = 0, time = 0;
  function update(dt) {
    const step = dt > 0 ? dt : 0, before = clock, passed = at => before < at && clock >= at;
    time += step;
    clock = (clock + step) % AR_KORAKORA_CYCLE;
    if (passed(RACE) || passed(RACE + 2) || passed(RACE + 4)) sound('tifa');
    boat.row = clock >= RACE && clock < AR_KORAKORA_CYCLE - 1 ? 1 : .3;
    boat.object.position.y = AR_KORAKORA_HOVER / AR_KORAKORA_SCALE + (reducedMotion() ? 0 : .15 * Math.sin(time * 1.4));
    boat.update(step);
  }
  const finger = createFinger(THREE, figure, { y: 1.5, radius: 3.8 });
  function tap(raycaster) {
    if (!finger(raycaster)) return false;
    if (clock < RACE) { clock = RACE; sound('tifa'); }
    boat.onTap();
    return true;
  }
  update(0);
  mergeColoredParts(THREE, boat.object);
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update, tap }; // her side faces the viewer
}
