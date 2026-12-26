// Scene 7 in AR: the diving robot floats over the real floor. It turns its lamps on, looks
// round, reaches down for a shell, lifts it, sets it back and takes a photo. Silent.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { TAU, createKit, lerp } from './props.js';
import { ROV, createRov } from './rov.js';

export const AR_ROV_SIZE = .4; // meters across the robot
export const AR_ROV_CYCLE = 20; // seconds until the program starts again
const ACROSS = 2.1, HIGH = 2.1, LOW = 1.5;

export function createRovAR({ THREE }) {
  const object = new THREE.Group();
  object.name = 'AR Diving robot';
  const kit = createKit(THREE, object), figure = kit.group(object, 'AR sea floor');
  const rov = createRov(THREE, figure, kit, { name: 'AR diver', hitArea: false });
  const shell = kit.group(figure, 'AR shell'), s = kit.shapes(shell);
  s.ball(0xffd0b8, 0, 0, 0, .23, .11, .2); for (let i = -2; i <= 2; i++) s.ball(0xff9a8a, i * .075, .085, .02, .028, .035, .16).rotation.y = i * .25;
  const under = createSoftShadow(THREE, figure, { radius: 1.1, opacity: .45, y: .02, name: 'AR diver shadow' });
  const small = createSoftShadow(THREE, figure, { radius: .34, opacity: .4, y: .03, name: 'AR shell shadow' });
  let clock = 0;
  function update(dt) {
    clock = (clock + (dt > 0 ? dt : 0)) % AR_ROV_CYCLE;
    const t = clock, low = smooth(span(t, [6, 7])) * (1 - smooth(span(t, [13, 14])));
    const down = smooth(span(t, [7, 8])) * (1 - smooth(span(t, [8.6, 9.8]))) + smooth(span(t, [11, 12])) * (1 - smooth(span(t, [12.6, 13.2])));
    const reach = lerp(ROV.rest, ROV.reach, down), grip = smooth(span(t, [8, 8.5])) * (1 - smooth(span(t, [12, 12.5])));
    const y = lerp(HIGH, LOW, low) + .06 * Math.sin(t * TAU / 4), yaw = .9 * Math.sin(TAU * smooth(span(t, [2, 6]))) - .9 * Math.sin(TAU * smooth(span(t, [14.5, 18.5])));
    rov.place(0, y, 0, { yaw, reach, grip, lamps: smooth(span(t, [1, 1.8])) * (1 - smooth(span(t, [18.6, 19.5]))), spin: .6, flash: hold(t, [18, 18.25], .1) });
    if (t > 8.5 && t < 12) shell.position.set(0, y + ROV.arm[1] - reach - .17, ROV.arm[2]); else shell.position.set(0, .12, ROV.arm[2]);
    small.mesh.position.set(0, .03, ROV.arm[2]);
    under.mesh.scale.setScalar(1 - .12 * (1 - low));
    rov.update(dt);
  }
  update(0);
  mergeColoredParts(THREE, figure);
  figure.scale.setScalar(AR_ROV_SIZE / ACROSS);
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update };
}
