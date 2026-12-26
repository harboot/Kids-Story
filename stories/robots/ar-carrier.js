// Scene 3 in AR: the warehouse robot and one small shelf on the real floor. It drives under
// the shelf, lifts it, carries it round, turns it, sets it down and comes back out. Silent.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { smooth, span } from '../../core/story-timeline.js';
import { POD, createCarrier, createPod } from './carrier.js';
import { TAU, createKit, lerp } from './props.js';

export const AR_POD_SIZE = .4; // meters across the shelf
export const AR_CARRIER_CYCLE = 24; // seconds until the program starts again
export const AR_CARRIER_STEPS = Object.freeze({ under: [1, 4], up: [4.5, 5.5], carry: [6, 12], turn: [12.5, 16], down: [16.5, 17.5], out: [18, 20.5], wink: [21, 23] });
const S = AR_CARRIER_STEPS;
const START = [0, 2.6], SHELF = [0, 0];
const WAY = [SHELF, [2.4, 0], [2.4, 1.8], [0, 1.8], SHELF];

export function createCarrierAR({ THREE }) {
  const object = new THREE.Group();
  object.name = 'AR Warehouse robot';
  const kit = createKit(THREE, object), figure = kit.group(object, 'AR store floor');
  const robot = createCarrier(THREE, figure, kit, { name: 'AR carrier', hitArea: false }), pod = createPod(THREE, figure, kit, { name: 'AR pod', seed: 3 });
  const under = createSoftShadow(THREE, figure, { radius: 1, opacity: .55, y: .03, name: 'AR carrier shadow' });
  const shade = createSoftShadow(THREE, figure, { radius: 1.45, opacity: .45, y: .022, name: 'AR pod shadow' });
  const spot = { x: 0, z: 0 };
  let clock = 0;
  const along = k => { const n = Math.min(WAY.length - 2, Math.floor(k * (WAY.length - 1))), u = smooth(k * (WAY.length - 1) - n), a = WAY[n], b = WAY[n + 1]; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; };
  function update(dt) {
    clock = (clock + (dt > 0 ? dt : 0)) % AR_CARRIER_CYCLE;
    const t = clock, lift = smooth(span(t, S.up)) * (1 - smooth(span(t, S.down))), turn = TAU * smooth(span(t, S.turn));
    let [x, z] = START, hop = 0, yaw = 0;
    if (t < S.under[1]) z = lerp(START[1], SHELF[1], smooth(span(t, S.under)));
    else if (t < S.out[0]) [x, z] = along(Math.max(0, Math.min(1, span(t, S.carry))));
    else { z = lerp(SHELF[1], START[1], smooth(span(t, S.out))); hop = .2 * Math.abs(Math.sin(span(t, S.wink) * Math.PI * 3)) * (t > S.wink[0] && t < S.wink[1] ? 1 : 0); }
    const carried = t >= S.under[1] && t < S.out[0];
    spot.x = carried ? x : SHELF[0]; spot.z = carried ? z : SHELF[1];
    robot.place(x, z, { lift, turn: carried ? turn : 0, yaw, hop, busy: carried ? 1 : 0 });
    pod.position.set(spot.x, .16 * lift, spot.z); pod.rotation.y = carried ? turn : 0;
    under.mesh.position.set(x, .03, z); shade.mesh.position.set(spot.x, .022, spot.z);
    robot.update(dt);
  }
  update(0);
  mergeColoredParts(THREE, figure);
  const scale = AR_POD_SIZE / POD.size;
  figure.scale.setScalar(scale);
  figure.position.set(-1 * scale, 0, -1.2 * scale); // the middle of its round above the chosen spot
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update };
}
