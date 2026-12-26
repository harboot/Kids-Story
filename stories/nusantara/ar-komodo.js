// Scene 8 in AR: one Komodo dragon walking a slow round on the floor. It stops to lift its
// head and taste the air with its forked tongue, then walks on. Tap it and it stops and
// hisses (user, 2026-12-26).
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createFinger, dropHit } from './ar-tap.js';
import { createStorySound } from './audio.js';
import { createKomodo } from './komodo.js';
import { approach, createKit } from './props.js';

export const AR_KOMODO_SCALE = .18; // meters for one unit of the story: about 90 cm from nose to tail
export const AR_KOMODO_CYCLE = 14; // seconds: a walk, then a long taste of the air
const WALK = 8, ROUND = 2.4, PACE = .28; // seconds of walking, the radius of the round, radians a second

export function createKomodoAR({ THREE, reducedMotion = () => false, audio } = {}) {
  const object = new THREE.Group();
  object.name = 'AR Komodo';
  const figure = addGroup(THREE, object, 'AR Komodo round');
  figure.scale.setScalar(AR_KOMODO_SCALE);
  const kit = createKit(THREE, figure), sound = createStorySound(audio);
  const dragon = createKomodo(THREE, figure, kit, { id: 'ar-komodo', name: 'AR dragon', x: 0, z: ROUND });
  dropHit(dragon.hit);
  const under = addGroup(THREE, figure, 'AR Komodo ground');
  createSoftShadow(THREE, under, { radius: [1.1, 2.6], opacity: .6, z: -.35, y: .003 / AR_KOMODO_SCALE, name: 'AR Komodo shadow' });

  let clock = 0, angle = 0, going = 0, held = 0;
  function update(dt) {
    const step = dt > 0 ? dt : 0, before = clock, passed = time => before < time && clock >= time;
    held = Math.max(0, held - step);
    if (!held) clock = (clock + step) % AR_KOMODO_CYCLE;
    const walking = !held && clock < WALK;
    if (!held && passed(WALK + .8)) sound('hiss');
    if (!held && (passed(.5) || passed(4))) sound('stomp');
    going = approach(going, walking ? 1 : 0, step * 1.2);
    angle += step * PACE * going * (reducedMotion() ? .4 : 1);
    dragon.walk = going;
    dragon.look = !held && clock >= WALK + .5 && clock < AR_KOMODO_CYCLE - 1.2 ? 1 : 0;
    dragon.object.position.set(Math.sin(angle) * ROUND, 0, Math.cos(angle) * ROUND);
    dragon.object.rotation.y = angle + Math.PI / 2;
    under.position.copy(dragon.object.position);
    under.rotation.y = dragon.object.rotation.y;
    dragon.update(step);
  }
  const finger = createFinger(THREE, figure, { y: .7, radius: 1.8 });
  function tap(raycaster) {
    if (!finger(raycaster, dragon.object.position)) return false;
    held = 2.6;
    dragon.onTap();
    sound('hiss');
    return true;
  }
  update(0);
  mergeColoredParts(THREE, dragon.object);
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update, tap }; // it starts side on to the viewer
}
