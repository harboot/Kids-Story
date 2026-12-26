// Scene 9 in AR: one jalur afloat in the floor as in water, the bottom of its hull below it
// (user, 2026-12-27), a short one for AR with ten rowers paddling and the child dancing at the bow. Now and then, or when tapped, the crew sprints (user, 2026-12-26).
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createFinger, dropHit } from './ar-tap.js';
import { createStorySound } from './audio.js';
import { createJalur } from './jalur.js';
import { createKit } from './props.js';

export const AR_JALUR_SCALE = .09; // meters for one unit of the story: about 85 cm from prow to crest
export const AR_JALUR_ROWERS = 10;
export const AR_JALUR_DRAFT = .006; // meters the water line sits below the floor
export const AR_JALUR_CYCLE = 14; // seconds: paddling steadily, then the sprint
const SPRINT = 8;

export function createJalurAR({ THREE, reducedMotion = () => false, audio } = {}) {
  const object = new THREE.Group();
  object.name = 'AR jalur';
  const figure = addGroup(THREE, object, 'AR jalur boat');
  figure.scale.setScalar(AR_JALUR_SCALE);
  const kit = createKit(THREE, figure), sound = createStorySound(audio);
  const boat = createJalur(THREE, figure, kit, { id: 'ar-jalur', name: 'AR boat', rowers: AR_JALUR_ROWERS });
  dropHit(boat.hit);
  // It only fills the depth buffer: the camera picture stays and all below the floor is hidden.
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(22, 9).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ colorWrite: false }));
  sheet.name = 'AR floor sheet'; sheet.position.x = -2; sheet.renderOrder = -10; figure.add(sheet);
  const shadow = createSoftShadow(THREE, figure, { radius: [5.2, 1.8], opacity: .55, y: .003 / AR_JALUR_SCALE, name: 'AR jalur shadow' });

  let clock = 0, time = 0;
  function update(dt) {
    const step = dt > 0 ? dt : 0, before = clock, passed = at => before < at && clock >= at;
    time += step;
    clock = (clock + step) % AR_JALUR_CYCLE;
    if (passed(SPRINT) || passed(SPRINT + 2) || passed(SPRINT + 4)) sound('gendang');
    boat.row = clock >= SPRINT && clock < AR_JALUR_CYCLE - 1 ? 1 : .5;
    boat.object.position.y = -AR_JALUR_DRAFT / AR_JALUR_SCALE + (reducedMotion() ? 0 : .03 * Math.sin(time * 1.4));
    boat.update(step);
  }
  const finger = createFinger(THREE, figure, { y: 2, radius: 4 });
  function tap(raycaster) {
    if (!finger(raycaster)) return false;
    if (clock < SPRINT) { clock = SPRINT; sound('gendang'); }
    boat.onTap();
    return true;
  }
  update(0);
  mergeColoredParts(THREE, boat.object);
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update, tap }; // her side faces the viewer
}
