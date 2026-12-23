// Thor in AR, opened from the last scene (The Complete Story): Thor alone, standing on the
// real floor. He waves, lifts Mjolnir to a small cloud that answers with a small lightning
// flash (user, 2026-12-23), laughs, throws the hammer once round himself, catches it and
// calls the lightning again. Silent and automatic (no taps).
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { HAMMER_TIP, createHammerFlight } from './hammer.js';
import { createThunder } from './sky.js';
import { createThor } from './thor.js';

export const AR_THOR_HEIGHT = 1; // meters, from his boots to the top of his hair
export const AR_THOR_CYCLE = 29; // seconds until the program starts again
const FLIGHT = 3.6;
// The program: from-to in seconds. `throw` is the moment the hammer leaves his hand.
export const AR_THOR_STEPS = Object.freeze({
  wave: [.8, 3.8], lifts: Object.freeze([[4.8, 10.2], [22, 27.4]]), flashes: Object.freeze([[6.9, 7.8], [24.1, 25]]),
  laugh: [11, 13.4], throw: 16.6, catch: 16.6 + FLIGHT,
});
const S = AR_THOR_STEPS;
// Story units (one is about 48 cm): the cloud above his hammer, and the way round him.
const CLOUD = { scale: .3, y: 3.5 };
const ROUND = [[-.45, 1.5, .9], [.7, 1.6, 1.6], [1.7, 1.9, .4], [1.2, 2.2, -1.3], [-.5, 2.3, -1.7], [-1.7, 2, -.5], [-1.2, 1.6, .8], [-.45, 1.4, .9]];

export function createThorAR({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group();
  object.name = 'AR Thor';
  const kit = createSceneKit(THREE, object, { flatShading: true }), thor = createThor(THREE, object, kit);
  // The invisible story tap target must not affect the AR size.
  thor.hit.removeFromParent();
  thor.hit.geometry.dispose();
  thor.hit.material.dispose();

  // The story's thundercloud, small. The lights of the room are not ours to dim.
  const sky = addGroup(THREE, object, 'AR small sky');
  sky.scale.setScalar(CLOUD.scale);
  const thunder = createThunder(THREE, sky, { hemisphere: { intensity: 0 }, sun: { intensity: 0 } }, { x: -.4 / CLOUD.scale, y: CLOUD.y / CLOUD.scale }), light = sky.getObjectByName('Lightning glow');
  const sparkles = createSparkles(THREE, object, { count: 60, name: 'AR lightning sparks', fog: false }), tip = new THREE.Vector3(), aim = new THREE.Vector3();
  const flight = createHammerFlight(THREE, thor.hammer, ROUND, { duration: FLIGHT, turns: 2 });
  let clock = 0, trail = 0;

  function update(dt) {
    const before = clock, T = thor.travel, calm = reducedMotion();
    clock = (clock + dt) % AR_THOR_CYCLE;
    const passed = at => before < at && clock >= at, r = clock - S.throw, lift = Math.max(...S.lifts.map(step => hold(clock, step, .9)));
    T.wave = hold(clock, S.wave, .8);
    T.raise = lift;
    T.laugh = Math.max(hold(clock, S.laugh, .7), hold(clock, [S.catch + .4, S.catch + 1.6], .6));
    if (!calm) {
      T.windup = smooth(span(r, [-1.35, -.55])) * (1 - smooth(span(r, [-.35, .15])));
      T.cast = smooth(span(r, [-.35, .15])) * (1 - smooth(span(r, [.4, 1.2])));
      T.reach = smooth(span(r, [FLIGHT - 1.1, FLIGHT - .3])) * (1 - smooth(span(r, [FLIGHT + .1, FLIGHT + .9])));
    }
    thor.update(dt);
    if (!calm && passed(S.throw)) flight.start();
    flight.update(dt);
    // His eyes follow the hammer as far as his neck turns.
    const p = flight.position, want = flight.active ? .75 * Math.sin(Math.atan2(p.x, p.z)) : 0;
    thor.gaze.yaw += Math.max(-1.8 * dt, Math.min(1.8 * dt, want - thor.gaze.yaw));

    thunder.cloud = lift;
    thunder.bolt = Math.max(...S.flashes.map(step => hold(clock, step, .28))) * (calm ? .6 : 1);
    thor.hammer.held.updateWorldMatrix(true, false);
    object.worldToLocal(thor.hammer.held.localToWorld(tip.set(0, HAMMER_TIP, 0)));
    thunder.aim(aim.copy(tip).divideScalar(CLOUD.scale));
    thunder.update(dt);
    light.intensity *= .06; // close by and small
    thor.hammer.glow(Math.max(thunder.strike, flight.active ? .35 : 0));
    if (S.flashes.some(([from]) => passed(from + .1))) sparkles.emit(tip, { amount: 14, sphere: .8, size: .07, life: .8, tint: 0xbfe8ff });
    if (flight.active) {
      trail += dt;
      if (trail > .06) { trail = 0; sparkles.emit(p, { amount: 1, spread: .15, speed: .15, size: .08, life: .8, tint: 0xffe08a }); }
    }
    sparkles.update(dt);
  }
  update(0);
  mergeRigidParts(THREE, object);

  // One meter tall: Thor himself, with his boots on the floor.
  object.updateMatrixWorld(true);
  const bounds = new THREE.Box3();
  thor.object.traverseVisible(node => { if (node.isMesh) bounds.expandByObject(node, true); });
  const scale = AR_THOR_HEIGHT / (bounds.max.y - bounds.min.y);
  object.scale.setScalar(scale);
  thor.object.position.y = -bounds.min.y;
  createSoftShadow(THREE, object, { radius: 1.05, opacity: .55, y: .004 / scale });
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: Math.PI / 12, update };
}
