// Scene 4 in AR: the pilot standing beside the parked plane (user, 2026-12-23: parked, so
// it neither flies nor turns its propeller; blocks lie at its wheels). The pilot waves,
// proudly shows the plane and salutes. Silent and automatic (no taps).
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { hold } from '../../core/story-timeline.js';
import { createBonePointer } from './ar-bones.js';
import { LOOKS } from './cast.js';
import { createPerson } from './people.js';
import { PLANE, createPlane } from './plane.js';

// A small plane beside a big pilot, on purpose not true to scale (user, 2026-12-23).
export const AR_PLANE_SPAN = 1; // meters from wing tip to wing tip
export const AR_PILOT_HEIGHT = .4; // meters
export const AR_PILOT_CYCLE = 25; // seconds until the program starts again
export const AR_PILOT_STEPS = Object.freeze({ hello: [1, 4.6], show: [6, 12], salute: [13.6, 17.4], bye: [19.4, 23] });
const S = AR_PILOT_STEPS;
const during = (t, [a, b], edge = 1) => hold(t, [a, b - edge], edge);
const VIEW = .6; // where the viewer stands, seen from the plane: off its nose, on the pilot's side
/** In front of the left wing, clear of the propeller (the plane's units; the nose points along +z). */
export const AR_PILOT_SPOT = Object.freeze({ x: 3.9, z: 3.7 });

export function createPilotAR({ THREE }) {
  const object = new THREE.Group();
  object.name = 'AR Pilot and plane';
  const figure = addGroup(THREE, object, 'AR parked plane', 0, 0, 0); // the plane's units, the wheels at 0
  const kit = createSceneKit(THREE, figure, { flatShading: true });
  const plane = createPlane(THREE, figure, kit);
  plane.object.rotation.y = 0;
  const wedge = new THREE.CylinderGeometry(.17, .17, .46, 3).rotateY(Math.PI / 2).rotateZ(Math.PI / 2); // an edge up, a flat side down
  for (const s of [-1, 1]) for (const z of [-.42, .42]) { // yellow blocks at its wheels
    kit.mesh(wedge, kit.matte(0xffd23a), s * PLANE.wheel[0], .085, PLANE.wheel[1] + z, 1, 1, 1, figure).name = 'AR wheel block';
  }
  const scale = AR_PLANE_SPAN / (PLANE.span * 2 + .3), bigger = AR_PILOT_HEIGHT / LOOKS.pilot.height / scale;
  const spot = addGroup(THREE, figure, 'AR pilot spot', AR_PILOT_SPOT.x, 0, AR_PILOT_SPOT.z);
  spot.scale.setScalar(bigger);
  const pilot = createPerson(THREE, spot, kit, LOOKS.pilot, { yaw: VIEW });
  // The invisible story tap targets must not affect the AR size.
  for (const hit of [plane.propeller.hit, pilot.hit]) {
    hit.removeFromParent();
    hit.geometry.dispose();
    hit.material.dispose();
  }

  const point = createBonePointer(THREE, figure), rightArm = ['Shoulder', 'Elbow', 'Wrist'].map(part => pilot.joint(`right${part}`));
  let clock = 0;
  function update(dt) {
    clock = (clock + dt) % AR_PILOT_CYCLE;
    const t = clock, show = during(t, S.show);
    pilot.travel.wave = Math.max(during(t, S.hello), during(t, S.bye));
    pilot.travel.salute = during(t, S.salute);
    pilot.update(dt);
    if (show < .001) return;
    // "Look, my plane!": the open arm sweeps along it, the eyes go there and back.
    const along = Math.sin((t - S.show[0]) / (S.show[1] - S.show[0]) * Math.PI * 2);
    pilot.joint('chest').rotation.y -= .12 * show;
    pilot.joint('head').rotation.y -= (.5 + .15 * along) * show;
    figure.updateWorldMatrix(true, true);
    const way = [-1, -.2 + .06 * along, .05 - .3 * along]; // a little down, to the small plane
    point(rightArm[0], [way[0], way[1] - .2, way[2] + .15], show);
    point(rightArm[1], way, show);
    point(rightArm[2], way, show);
  }
  plane.update(0);
  update(0);
  mergeRigidParts(THREE, figure);

  figure.scale.setScalar(scale);
  figure.position.z = -(PLANE.nose + PLANE.tail) / 2 * scale; // its middle above the chosen spot
  // One long shadow under the hull, one across under the wings, one under the pilot.
  createSoftShadow(THREE, figure, { radius: [1.7, 6.2], opacity: .5, z: -.8, y: .003 / scale, name: 'AR hull shadow' });
  createSoftShadow(THREE, figure, { radius: [7, 1.6], opacity: .42, z: .85, y: .0045 / scale, name: 'AR wing shadow' });
  createSoftShadow(THREE, figure, { radius: .62 * bigger, opacity: .55, ...AR_PILOT_SPOT, y: .006 / scale, name: 'AR pilot shadow' });
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: -VIEW, update };
}
