// Scene 5 in AR: a small digger at work with the builder beside it (user, 2026-12-23). Now
// and then its arm scoops soil from the heap in front, swings round and tips it onto the
// heap at its side, while the builder points the way and cheers. On purpose not true to
// scale: the builder is as tall as the digger. Silent and automatic (no taps).
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { createSplash } from '../../core/effects/splash.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { createBonePointer } from './ar-bones.js';
import { LOOKS } from './cast.js';
import { DIGGER_SEAT, createDigger } from './machines.js';
import { createPerson } from './people.js';

export const AR_DIGGER_LENGTH = .7; // meters, from its back to the teeth of the bucket
export const AR_BUILDER_HEIGHT = .42; // meters
export const AR_DIGGER_CYCLE = 29; // seconds until the program starts again
export const AR_DIGGER_STEPS = Object.freeze({ hello: [1, 4.6], point: [6, 11], dump: [13.4, 14.6], cheer: [14.4, 18.4], bye: [22, 26] });
const S = AR_DIGGER_STEPS;
const during = (t, [a, b], edge = 1) => hold(t, [a, b - edge], edge);
const VIEW = -.6; // where the viewer stands, seen from the digger: off its front, on the builder's side
/** The builder's spot and the two heaps, in the digger's units (its front is +z). */
export const AR_BUILDER_SPOT = Object.freeze({ x: -3, z: 1.3 });
export const AR_HEAPS = Object.freeze({ front: Object.freeze([.5, 3.5]), side: Object.freeze([2.5, 1.4]) });
// The arm: at `t` the bucket's joint is `out` in front of the middle and `up` above the floor,
// the bucket tilts by `tip` (positive empties it) with the cab turned by `turn`; `load` is its soil.
const REST = { turn: 0, out: 3.15, up: 1.5, tip: .3, load: 0 };
const ARM = [
  { t: 0, ...REST }, { t: 6, ...REST },
  { t: 7.8, turn: 0, out: 2.7, up: .42, tip: .4, load: 0 },
  { t: 9.2, turn: 0, out: 3.15, up: .3, tip: -.05, load: 1 },
  { t: 10.8, turn: 0, out: 2.95, up: 1.9, tip: -.12, load: 1 },
  { t: 13.2, turn: .885, out: 2.45, up: 1.95, tip: -.12, load: 1 },
  { t: 14.4, turn: .885, out: 2.3, up: 1.95, tip: 1.25, load: 0 },
  { t: 15.4, turn: .885, out: 2.3, up: 1.95, tip: 1.25, load: 0 },
  { t: 18.4, ...REST }, { t: AR_DIGGER_CYCLE, ...REST },
];
const PIVOT = { out: .85, up: 1.3 }, BOOM = 2, STICK = 1.4; // see createDigger

export function createDiggerAR({ THREE }) {
  const object = new THREE.Group();
  object.name = 'AR Digger and builder';
  const figure = addGroup(THREE, object, 'AR building site', 0, 0, 0); // the digger's units, the tracks at 0
  const kit = createSceneKit(THREE, figure, { flatShading: true });
  const digger = createDigger(THREE, figure, kit), part = name => digger.object.getObjectByName(name);
  const boom = part('Digger boom'), stick = part('Digger stick'), bucket = part('Digger bucket'), soil = part('Soil');
  for (const heap of digger.object.children) if (heap.geometry?.type === 'ConeGeometry') heap.position.y = .4 * heap.scale.y; // flat on the floor
  const driver = createPerson(THREE, digger.cab, kit, LOOKS['digger-driver'], { x: DIGGER_SEAT[0], z: DIGGER_SEAT[2] });
  driver.travel.sit = 1;
  driver.object.position.y = -.24; // her hips on the seat, as in the scene

  const scale = AR_DIGGER_LENGTH / 5; // 1.33 behind the middle, 3.67 before it
  const bigger = AR_BUILDER_HEIGHT / LOOKS.builder.height / scale;
  const spot = addGroup(THREE, figure, 'AR builder spot', AR_BUILDER_SPOT.x, 0, AR_BUILDER_SPOT.z);
  spot.scale.setScalar(bigger);
  const builder = createPerson(THREE, spot, kit, LOOKS.builder, { yaw: VIEW });
  // The invisible story tap targets must not affect the AR size.
  for (const hit of [digger.hit, driver.hit, builder.hit]) {
    hit.removeFromParent();
    hit.geometry.dispose();
    hit.material.dispose();
  }

  const clods = createSplash(THREE, figure, { count: 30, color: 0x9a6a40, name: 'AR clods' });
  clods.mesh.material.emissive.set(0x2a1a0c);
  const [sideX, sideZ] = AR_HEAPS.side, heapTop = { x: sideX, y: .75, z: sideZ };

  createSoftShadow(THREE, figure, { radius: [1.7, 2.1], opacity: .6, y: .003 / scale, name: 'AR digger shadow' });
  createSoftShadow(THREE, figure, { radius: .62 * bigger, opacity: .55, ...AR_BUILDER_SPOT, y: .0045 / scale, name: 'AR builder shadow' });
  const armShadow = createSoftShadow(THREE, figure, { radius: .85, opacity: .4, y: .006 / scale, name: 'AR bucket shadow' });

  const point = createBonePointer(THREE, figure), at = new THREE.Vector3();
  /** Two bones: turns boom and stick so that the bucket's joint is where the pose wants it. */
  function reach({ turn, out, up, tip, load }) {
    const z = out - PIVOT.out, y = up - PIVOT.up, far = Math.min(BOOM + STICK - .01, Math.hypot(z, y));
    const lift = Math.atan2(y, z) + Math.acos((BOOM * BOOM + far * far - STICK * STICK) / (2 * BOOM * far));
    const bend = Math.PI - Math.acos((BOOM * BOOM + STICK * STICK - far * far) / (2 * BOOM * STICK));
    digger.cab.rotation.y = turn;
    boom.rotation.x = -lift;
    stick.rotation.x = bend;
    bucket.rotation.x = tip + lift - bend; // level with the floor, whatever the arm does
    soil.scale.setScalar(Math.max(.01, .27 * load));
  }

  const pose = { ...REST };
  let clock = 0, wait = 0;
  function update(dt) {
    clock = (clock + dt) % AR_DIGGER_CYCLE;
    const t = clock, next = ARM.findIndex(key => key.t > t), a = ARM[next - 1], b = ARM[next], k = smooth(span(t, [a.t, b.t]));
    for (const key in pose) pose[key] = a[key] + (b[key] - a[key]) * k;
    digger.update(dt);
    reach(pose);
    wait -= dt;
    if (t > S.dump[0] && t < S.dump[1] && wait <= 0) { wait = .12; clods.emit(heapTop, { amount: 2, speed: 1.1, spread: .4, size: .08 }); }
    clods.update(dt);

    driver.travel.carry = .7; // hands on the levers
    driver.update(dt);
    const show = during(t, S.point);
    builder.travel.wave = Math.max(during(t, S.hello), during(t, S.bye));
    builder.travel.cheer = during(t, S.cheer);
    builder.update(dt);
    // "Dig there!": he points at the heap in front and watches.
    builder.joint('head').rotation.y += .75 * during(t, [S.point[0], S.cheer[0] + .6]);
    figure.updateWorldMatrix(true, true);
    const way = [.85, -.22 + .05 * Math.sin(t * 3), .5];
    ['leftShoulder', 'leftElbow', 'leftWrist'].forEach(name => point(builder.joint(name), way, show));

    figure.worldToLocal(bucket.getWorldPosition(at));
    armShadow.mesh.position.x = at.x;
    armShadow.mesh.position.z = at.z;
    armShadow.setHeight(at.y / 2.4);
  }
  update(0);
  mergeRigidParts(THREE, figure);
  figure.scale.setScalar(scale);
  figure.position.z = -1.2 * scale; // the middle of digger and heaps above the chosen spot
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: -VIEW, update };
}
