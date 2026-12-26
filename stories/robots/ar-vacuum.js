// Scene 1 in AR: the cleaning robot on the real floor. It wakes on its dock, drives a round,
// eats a few crumbs, looks happy and goes home to charge. Silent and automatic (no taps).
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { smooth, span, turnToward } from '../../core/story-timeline.js';
import { clamp01, createKit } from './props.js';
import { VACUUM, createDock, createVacuum } from './vacuum.js';

export const AR_VACUUM_SIZE = .35; // meters across, like a real one
export const AR_VACUUM_CYCLE = 24; // seconds until the program starts again
export const AR_VACUUM_STEPS = Object.freeze({ wake: [.5, 2], drive: [2.5, 17], joy: [17, 20], rest: [20, 24] });
const S = AR_VACUUM_STEPS;
const HOME = [0, -1.4]; // in the robot's own units: just in front of the dock
const ROUND = [HOME, [.8, .1], [2, .2], [2.1, 1.6], [.4, 2.1], [-1.6, 1.7], [-2.1, .3], [-.9, -.2], HOME];
export const AR_CRUMBS = Object.freeze(Array.from({ length: 14 }, (_, i) => {
  const n = 1 + i % 6, k = (i * .37) % 1, [a, b] = [ROUND[n], ROUND[n + 1]];
  return Object.freeze([a[0] + (b[0] - a[0]) * k + .2 * Math.sin(i * 5), a[1] + (b[1] - a[1]) * k + .2 * Math.cos(i * 3)]);
}));

export function createVacuumAR({ THREE }) {
  const object = new THREE.Group();
  object.name = 'AR Cleaning robot';
  const kit = createKit(THREE, object), figure = kit.group(object, 'AR robot floor'); // the robot's units, the floor at 0
  const dock = createDock(THREE, figure, kit); dock.object.position.set(HOME[0], 0, HOME[1] - 1.06);
  const robot = createVacuum(THREE, figure, kit, { hitArea: false });
  const crumbs = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: 0xb8742e, flatShading: true }), AR_CRUMBS.length);
  crumbs.name = 'AR crumbs'; crumbs.frustumCulled = false; figure.add(crumbs);
  const dummy = new THREE.Object3D();
  const put = (i, size) => { const [x, z] = AR_CRUMBS[i]; dummy.position.set(x, .05, z); dummy.rotation.set(i, i * 2, 0); dummy.scale.set(size, size * .7, size); dummy.updateMatrix(); crumbs.setMatrixAt(i, dummy.matrix); crumbs.instanceMatrix.needsUpdate = true; };
  createSoftShadow(THREE, figure, { radius: [1.1, .9], opacity: .45, x: HOME[0], y: .012, z: HOME[1] - 1.06, name: 'AR dock shadow' });
  const shadow = createSoftShadow(THREE, figure, { radius: VACUUM.radius * 1.18, opacity: .6, y: .018, name: 'AR robot shadow' });
  const path = createPathMover(ROUND.map(([x, z]) => [x, 0, z])), eaten = new Array(AR_CRUMBS.length).fill(false);
  let clock = 0, heading = 0;
  function update(dt) {
    const step = dt > 0 ? dt : 0;
    clock += step;
    if (clock >= AR_VACUUM_CYCLE) { clock -= AR_VACUUM_CYCLE; eaten.fill(false); }
    const t = clock, u = clamp01(span(t, S.drive)), at = path.progress(smooth(u)), [x, , z] = at.position, moving = u > 0 && u < .995;
    heading = turnToward(heading, moving ? at.yaw : 0, step, 4);
    robot.set({ x, z, yaw: heading, run: moving ? 1 : 0, wake: t < S.drive[0] ? smooth(span(t, S.wake)) : 1, joy: t > S.joy[0] && t < S.joy[1] ? 1 : 0, charge: moving ? 0 : 1 });
    AR_CRUMBS.forEach(([px, pz], i) => {
      if (u > 0 && Math.hypot(px - x, pz - z) < 1.05) eaten[i] = true;
      // Fresh crumbs grow in while the robot rests before its next round.
      put(i, eaten[i] ? .09 * smooth(span(t, [AR_VACUUM_CYCLE - 2, AR_VACUUM_CYCLE - .5])) : .09);
    });
    robot.update(step);
    dock.show(moving ? .3 : 1);
    shadow.mesh.position.x = x; shadow.mesh.position.z = z;
  }
  update(0);
  mergeColoredParts(THREE, figure);
  const scale = AR_VACUUM_SIZE / (VACUUM.radius * 2);
  figure.scale.setScalar(scale);
  figure.position.z = -.2 * scale; // the middle of the round above the chosen spot
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update };
}
