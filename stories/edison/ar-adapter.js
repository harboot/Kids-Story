// Edison in AR, opened from the closing page: Thomas's invention table. The big bulb and the
// phonograph stand on it, Thomas stands behind it facing the viewer and Glim flies round
// (user, 2026-12-26). Tap the bulb to switch it, the phonograph to hear it, or Thomas.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createStorySound } from './audio.js';
import { createBulb } from './bulb.js';
import { createGlim } from './glim.js';
import { createPerson } from './people.js';
import { createPhonograph } from './phonograph.js';
import { createKit } from './props.js';

export const AR_SCALE = .34; // metres for one unit of the story: Thomas is about 80 cm tall
export const AR_TABLE = Object.freeze({ top: .9, width: 3.4, depth: 1.2 });
export const AR_CYCLE = 14; // seconds between two times the phonograph plays by itself
const T = AR_TABLE, BULB = Object.freeze({ x: -1.05, z: 0 }), MACHINE = Object.freeze({ x: .85, z: -.05 });
const during = (t, a, b, edge = .6) => Math.max(0, Math.min(1, (t - a) / edge, (b - t) / edge));

export function createInventionAR({ THREE, reducedMotion = () => false, audio } = {}) {
  const object = new THREE.Group(); object.name = 'AR invention table';
  const figure = addGroup(THREE, object, 'AR figure'), kit = createKit(THREE, figure), { mesh, box, matte } = kit, sound = createStorySound(audio);
  const drop = thing => { thing.hit.removeFromParent(); thing.hit.geometry.dispose(); thing.hit.material.dispose(); return thing; }; // the story's tap balls must not affect the size

  // One table for both inventions.
  const wood = matte(0x96612f), dark = matte(0x5e3a24);
  mesh(box, wood, 0, T.top - .06, 0, T.width, .12, T.depth); mesh(box, dark, 0, T.top - .2, 0, T.width - .2, .16, T.depth - .18);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(box, dark, sx * (T.width / 2 - .14), (T.top - .12) / 2, sz * (T.depth / 2 - .12), .14, T.top - .12, .14);

  const bulb = drop(createBulb(THREE, figure, kit, { ...BULB, sound, bench: false }));
  bulb.object.getObjectByName('Bulb light').removeFromParent(); // a lamp's light would not scale down with the model
  const machine = drop(createPhonograph(THREE, figure, kit, { ...MACHINE, sound, table: false }));
  const thomas = drop(createPerson(THREE, figure, kit, 'inventor', { x: -.05, z: -1.05, sound }));
  const glim = drop(createGlim(THREE, figure, kit, { x: 0, y: 2.7, z: 0, sound }));

  let time = 0, clock = 0, on = true;
  bulb.level = 1;
  function update(dt) {
    const step = dt > 0 ? dt : 0, calm = reducedMotion();
    time += step; clock = (clock + step) % AR_CYCLE;
    bulb.level += Math.max(-step * 2.5, Math.min(step * 2.5, (on ? 1 : 0) - bulb.level));
    // Now and then the phonograph plays on its own, silently, and Thomas shows it.
    const play = during(clock, 5, 9);
    machine.crank = machine.talk = play;
    Object.assign(thomas.travel, { wave: during(clock, 1, 3.6), point: play, clap: during(clock, 10, 12.4) });
    for (const thing of [bulb, machine, thomas, glim]) thing.update(step);
    const a = time * (calm ? .25 : .7);
    glim.object.position.set(Math.sin(a) * 1.9, 2.75 + .15 * Math.sin(time * 2), Math.cos(a) * 1.1);
    glim.object.rotation.y = a + Math.PI / 2;
  }

  const ball = new THREE.Sphere(), size = new THREE.Vector3();
  /** True when the ray meets a ball of `radius` units at (x, y, z) of the figure. */
  const near = (raycaster, x, y, z, radius) => {
    ball.center.set(x, y, z).applyMatrix4(figure.matrixWorld); ball.radius = radius * figure.getWorldScale(size).x;
    return raycaster.ray.intersectsSphere(ball);
  };
  function tap(raycaster) {
    figure.updateWorldMatrix(true, true);
    if (near(raycaster, BULB.x, T.top + .65, BULB.z, .6)) { on = !on; sound(on ? 'lamp' : 'tik'); return true; }
    if (near(raycaster, MACHINE.x, T.top + .45, MACHINE.z + .2, .7)) { machine.onTap(); return true; }
    if (near(raycaster, -.05, 1.7, -1.05, .75)) { thomas.onTap(); return true; }
    return false;
  }

  update(0);
  mergeRigidParts(THREE, object);
  figure.scale.setScalar(AR_SCALE);
  createSoftShadow(THREE, object, { radius: [.68, .42], opacity: .48, y: .004, name: 'AR table shadow' }).mesh.renderOrder = -1;
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update, tap };
}
