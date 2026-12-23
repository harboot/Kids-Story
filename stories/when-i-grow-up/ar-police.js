// Scene 3 in AR: the police officer directing the traffic, all alone on the real floor
// (user, 2026-12-23: only the officer, so no car, lights or crossing). He blows his
// whistle, holds up a hand, spreads his arms, waves the traffic on from one side and then
// from the other, and salutes. His feet stay in place. Silent and automatic (no taps).
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { hold } from '../../core/story-timeline.js';
import { createBonePointer } from './ar-bones.js';
import { LOOKS } from './cast.js';
import { createPerson } from './people.js';

export const AR_POLICE_HEIGHT = 1; // meters, to the top of his cap
export const AR_POLICE_CYCLE = 31; // seconds until the program starts again
// The program: from-to in seconds, every step back at rest by its end.
export const AR_POLICE_STEPS = Object.freeze({ whistle: [.8, 3.4], halt: [3.6, 7], wide: [7.4, 11], fromRight: [11.6, 17.2], fromLeft: [17.8, 23.4], again: [23.8, 26.4], salute: [27, 30.4] });
const S = AR_POLICE_STEPS, EDGE = .8;
const during = (t, [a, b], edge = EDGE) => hold(t, [a, b - edge], edge);
const BECKONS = 3;

export function createPoliceAR({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group();
  object.name = 'AR Police officer';
  const figure = addGroup(THREE, object, 'AR officer', 0, 0, 0); // the scene's units, the feet at 0
  const kit = createSceneKit(THREE, figure, { flatShading: true });
  const officer = createPerson(THREE, figure, kit, LOOKS.police);
  // The invisible story tap target must not affect the AR size.
  officer.hit.removeFromParent();
  officer.hit.geometry.dispose();
  officer.hit.material.dispose();

  const point = createBonePointer(THREE, figure);
  /** An arm by directions, for his left (side 1, at +x) or his right (-1): outward is always +x here. */
  function arm(side, amount, upper, fore, hand = fore) {
    const name = side > 0 ? 'left' : 'right';
    [['Shoulder', upper], ['Elbow', fore], ['Wrist', hand]].forEach(([part, [x, y, z]]) => point(officer.joint(name + part), [x * side, y, z], amount));
  }

  let clock = 0;
  function update(dt) {
    clock = (clock + dt) % AR_POLICE_CYCLE;
    const t = clock, halt = during(t, S.halt);
    officer.travel.whistle = Math.max(during(t, S.whistle, 1), during(t, S.again, 1));
    officer.travel.stop = during(t, S.wide);
    officer.travel.salute = during(t, S.salute, 1);
    officer.update(dt);
    const ways = [[S.fromRight, -1], [S.fromLeft, 1]].map(([step, side]) => {
      const u = Math.max(0, Math.min(1, (t - step[0]) / (step[1] - step[0])));
      return { side, amount: during(t, step), sweep: .5 - .5 * Math.cos(u * (reducedMotion() ? 1 : BECKONS) * Math.PI * 2) };
    });
    // He looks to the side the cars come from, and lets them pass with his eyes.
    const head = officer.joint('head'), chest = officer.joint('chest');
    for (const { side, amount, sweep } of ways) {
      head.rotation.y += side * amount * (.6 - .75 * sweep);
      chest.rotation.y += side * amount * (.1 - .16 * sweep);
    }
    figure.updateWorldMatrix(true, true);
    // "Stop!": a flat hand held up in front.
    arm(-1, halt, [.25, .05, 1], [.05, .4, 1], [0, 1, .12]);
    for (const { side, amount, sweep } of ways) {
      arm(-side, amount, [1, .04, .12], [1, .06, .16]); // this way, please
      // The other forearm swings from the waiting cars over toward the open road.
      const inward = 1 - 1.55 * sweep, up = .05 + .85 * Math.sin(Math.PI * .5 * sweep);
      arm(side, amount, [.85, -.12, .5], [inward, up, .5]);
    }
  }
  update(0);
  mergeRigidParts(THREE, figure);

  object.updateMatrixWorld(true);
  const bounds = new THREE.Box3();
  figure.traverseVisible(node => { if (node.isMesh) bounds.expandByObject(node, true); });
  const scale = AR_POLICE_HEIGHT / (bounds.max.y - bounds.min.y);
  figure.scale.setScalar(scale);
  figure.position.y = -bounds.min.y * scale;
  createSoftShadow(THREE, object, { radius: .3, opacity: .55, name: 'AR officer shadow' });
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update }; // his signals are for the viewer
}
