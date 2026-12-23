// The Monkey King in AR, opened from the last scene (The Complete Story): Sun Wukong alone,
// with his golden staff, standing on the real floor with a soft shadow. No cloud, no jump
// and no somersault (user, 2026-12-23): both feet stay on the floor all the time.
// He waves, looks far away with a hand above his eyes, twirls the staff, takes a kung fu
// stance and thrusts the staff, and bows. Silent and automatic (no taps).
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { smooth } from '../../core/story-timeline.js';
import { createHero } from './characters.js';

export const AR_MONKEY_KING_HEIGHT = 1; // meters, from his feet to the top of his head
export const AR_MONKEY_KING_CYCLE = 27; // seconds until the program starts again
// The program: from-to in seconds. `spin` lies inside `twirl`, `thrust` inside `kungfu`.
export const AR_MONKEY_KING_STEPS = Object.freeze({
  wave: [1, 4.2], scout: [5.2, 9.2], twirl: [10.2, 15], spin: [11, 13.4], kungfu: [16, 21.6], thrust: [17.6, 20.2], bow: [22.8, 25.8],
});
const S = AR_MONKEY_KING_STEPS;

// Eases in after a and is back at 0 by b, so one step never runs into the next.
const during = (t, [a, b], edge) => smooth((t - a) / edge) * smooth((b - t) / edge);

export function createMonkeyKingAR({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group();
  object.name = 'AR Monkey King';
  const kit = createSceneKit(THREE, object, { flatShading: true });
  const hero = createHero(THREE, object, kit, 'wukong');
  // The invisible story tap target must not affect the AR size.
  hero.hit.removeFromParent();
  hero.hit.geometry.dispose();
  hero.hit.material.dispose();

  // The corners of his soles, measured once in each ankle's own space while he stands.
  const { staff } = hero.props, point = new THREE.Vector3(), soles = [];
  object.updateMatrixWorld(true);
  for (const side of ['left', 'right']) {
    const ankle = hero.rig.joints.get(`${side}Ankle`), box = new THREE.Box3().setFromObject(ankle, true);
    for (const x of [box.min.x, box.max.x]) for (const z of [box.min.z, box.max.z]) {
      soles.push({ ankle, at: ankle.worldToLocal(new THREE.Vector3(x, box.min.y, z)) });
    }
  }
  /** Sets his lower foot on the floor (a bent-knee stance lowers his body on its own). */
  function stand() {
    hero.object.position.y = 0;
    object.updateMatrixWorld(true);
    let low = Infinity;
    for (const { ankle, at } of soles) low = Math.min(low, object.worldToLocal(ankle.localToWorld(point.copy(at))).y);
    hero.object.position.y = -low;
  }

  let clock = 0;
  function update(dt) {
    clock = (clock + dt) % AR_MONKEY_KING_CYCLE;
    const calm = reducedMotion(), scout = during(clock, S.scout, .9), thrust = during(clock, S.thrust, .8);
    // The fists open for the thrust, so that the staff points straight ahead.
    const kungfu = during(clock, S.kungfu, 1) * (1 - .9 * thrust);
    const looking = (clock - S.scout[0]) / (S.scout[1] - S.scout[0]);
    Object.assign(hero.travel, {
      wave: during(clock, S.wave, .8), scout, look: scout * .75 * Math.sin(looking * Math.PI * 2),
      hold: during(clock, S.twirl, .9), kungfu, point: thrust, bow: during(clock, S.bow, .9),
    });
    staff.twirl(!calm && clock > S.spin[0] && clock < S.spin[1] ? 1 : 0);
    hero.update(dt);
    stand();
  }
  update(0);
  mergeRigidParts(THREE, object);

  // One meter tall: Wukong himself, without the staff.
  staff.object.visible = false;
  object.updateMatrixWorld(true);
  const bounds = new THREE.Box3();
  hero.object.traverseVisible(node => { if (node.isMesh) bounds.expandByObject(node, true); });
  staff.object.visible = true;
  const scale = AR_MONKEY_KING_HEIGHT / (bounds.max.y - bounds.min.y);
  object.scale.setScalar(scale);

  createSoftShadow(THREE, object, { radius: .62, opacity: .55, y: .004 / scale });
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: Math.PI / 10, update };
}
