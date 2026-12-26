// Scene 2 in AR: the robot arm on the real floor. It waves hello, lifts a car door from its
// stand, turns it round, puts it back and bows. Silent and automatic (no taps).
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { ARM_REST, createArm } from './arm.js';
import { createDoor } from './car.js';
import { createKit, lerp } from './props.js';

export const AR_ARM_HEIGHT = .6; // meters, about: the arm at rest
export const AR_ARM_CYCLE = 24; // seconds until the program starts again
export const AR_ARM_STEPS = Object.freeze({ hello: [1, 6], fetch: [7, 9.5], show: [11, 17], back: [18, 20], bow: [21, 23] });
const S = AR_ARM_STEPS;
const UNITS = 4.6; // the arm's height at rest, in its own units
const STAND = [2.6, 2.05, 1];

export function createArmAR({ THREE }) {
  const object = new THREE.Group();
  object.name = 'AR Robot arm';
  const kit = createKit(THREE, object), figure = kit.group(object, 'AR arm floor');
  const arm = createArm(THREE, figure, kit, { hitArea: false }), door = createDoor(THREE, figure, kit, undefined, { name: 'AR door' });
  const rack = kit.group(figure, 'AR door stand', STAND[0], 0, STAND[2]), r = kit.shapes(rack), seat = STAND[1] - 1.14;
  r.box(0x333b49, 0, seat - .05, 0, 1.4, .1, .6); for (const x of [-.6, .6]) r.box(0x97a6ba, x, (seat - .1) / 2, 0, .12, seat - .1, .4);
  createSoftShadow(THREE, figure, { radius: 1.35, opacity: .6, y: .02, name: 'AR arm shadow' });
  createSoftShadow(THREE, figure, { radius: [1, .65], opacity: .45, x: STAND[0], y: .014, z: STAND[2], name: 'AR stand shadow' });
  const above = [STAND[0], 3.8, STAND[2]], shown = [1, 4, 2.2];
  const mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
  let clock = 0;
  function update(dt) {
    clock = (clock + (dt > 0 ? dt : 0)) % AR_ARM_CYCLE;
    const t = clock, wave = hold(t, [S.hello[0], S.hello[1] - 1], 1), a = (t - S.hello[0]) * 2.2, bow = hold(t, [S.bow[0], S.bow[1] - .7], .7);
    let grab = 0, turned = 0, tip = [ARM_REST[0] + 2 * Math.sin(a) * wave, ARM_REST[1] + .7 * wave - 1.4 * bow, ARM_REST[2] + .5 * bow], open = 1, holding = false, spin = 0;
    if (t >= S.fetch[0] && t < S.back[1]) {
      const reach = smooth(span(t, [S.fetch[0], S.fetch[0] + 1])), down = smooth(span(t, [S.fetch[0] + 1, S.fetch[1]]));
      tip = mix(mix(ARM_REST, above, reach), STAND, down);
      grab = reach;
      if (t >= S.fetch[1]) { // lift, show, turn, and set it down again
        holding = true; open = 0;
        const up = smooth(span(t, [S.fetch[1], S.show[0]])), round = smooth(span(t, S.show)), home = smooth(span(t, [S.show[1], S.back[0]])), set = smooth(span(t, S.back));
        tip = mix(mix(mix(STAND, above, up), shown, smooth(span(t, [S.show[0], S.show[0] + 1.5]))), above, home);
        tip = mix(tip, STAND, set);
        turned = Math.PI * 2 * round;
        grab = 1;
      }
    } else if (t >= S.back[1] && t < S.bow[0]) { const k = smooth(span(t, [S.back[1], S.bow[0]])); tip = mix(mix(STAND, above, Math.min(1, k * 2)), ARM_REST, Math.max(0, k * 2 - 1)); grab = 1 - k; }
    // The hand hangs upside down: its turn in the room is the arm's turn minus its spin.
    if (grab) spin = Math.atan2(tip[0], tip[2]) * grab - turned;
    arm.aim(...tip); arm.state.open = open; arm.state.spin = holding ? spin : 1.2 * Math.sin(a * 1.5) * wave; arm.state.busy = wave > .1 || holding ? 1 : 0;
    arm.update(dt);
    door.object.position.set(...(holding ? tip : STAND)); door.object.rotation.y = holding ? turned : 0;
  }
  update(0);
  mergeColoredParts(THREE, figure);
  const scale = AR_ARM_HEIGHT / UNITS;
  figure.scale.setScalar(scale);
  figure.position.set(-.9 * scale, 0, -.6 * scale); // the middle of arm and stand above the chosen spot
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update };
}
