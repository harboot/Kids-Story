// Scene 4 in AR: the farm robot and a short strawberry bed on the real floor. It looks, fans,
// picks the three red berries into its basket, and the berries grow again. Silent.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { smooth, span } from '../../core/story-timeline.js';
import { PICKER, RACK, createBed, createBerry, createFarmRobot, createStalk } from './picker.js';
import { createKit, lerp } from './props.js';

export const AR_FARM_HEIGHT = .42; // meters, the robot
export const AR_FARM_CYCLE = 18; // seconds until the program starts again
const HEIGHT = 2.3, LANE = -1, XS = [-.8, 0, .8], Z = 0, FIRST = 3, EACH = 3;

export function createFarmAR({ THREE }) {
  const object = new THREE.Group();
  object.name = 'AR Farm robot';
  const kit = createKit(THREE, object), figure = kit.group(object, 'AR farm floor');
  createBed(THREE, figure, kit, { name: 'AR bed', length: 3.6, high: true });
  for (const x of XS) createStalk(kit, figure, x, Z);
  const robot = createFarmRobot(THREE, figure, kit, { name: 'AR picker', hitArea: false });
  const berries = XS.map((x, i) => createBerry(THREE, figure, kit, { name: `AR berry ${i + 1}` }));
  const under = createSoftShadow(THREE, figure, { radius: .95, opacity: .55, y: .035, name: 'AR picker shadow' });
  const bed = createSoftShadow(THREE, figure, { radius: 1.6, opacity: .4, y: .025, name: 'AR bed shadow' });
  bed.mesh.scale.z *= .5;
  let clock = 0;
  function update(dt) {
    clock = (clock + (dt > 0 ? dt : 0)) % AR_FARM_CYCLE;
    const t = clock, n = Math.max(0, Math.min(2, Math.floor((t - FIRST) / EACH))), u = Math.max(0, Math.min(1, (t - FIRST - n * EACH) / EACH));
    const from = n ? XS[n - 1] : XS[0], back = smooth(span(t, [13, 15]));
    const x = lerp(lerp(from, XS[n], smooth(span(u, [0, .25]))), XS[0], back);
    const out = smooth(span(u, [.25, .45])) * (1 - smooth(span(u, [.58, .76]))), down = smooth(span(u, [.76, .88]));
    const h = RACK.berry - .85 * down * (1 - smooth(span(u, [.94, 1]))), reach = lerp(PICKER.rest, PICKER.reach, out);
    robot.place(x, LANE, { yaw: 0, h, reach, grip: u >= .5 && u < .88 ? 1 : smooth(span(u, [.42, .5])) * (1 - smooth(span(u, [.88, .94]))), fan: t > .8 && t < 2.6 ? 1 : 0, look: 1 - smooth(span(t, [13, 14])) });
    const grow = smooth(span(t, [15.5, 17])), [bx, by, bz] = PICKER.basket;
    berries.forEach((berry, i) => {
      const done = t - FIRST - i * EACH, k = Math.max(0, Math.min(1, done / EACH));
      const slot = [x + bx + (i - 1) * .2, by + .02, LANE + bz];
      if (t >= 15.5 || k < .5) { berry.position.set(XS[i], RACK.berry, Z); berry.scale.setScalar(t >= 15.5 ? Math.max(.01, grow) : 1); return; }
      const fall = smooth(span(k, [.86, .98]));
      berry.position.set(lerp(XS[i], slot[0], fall), lerp(h, slot[1], fall), lerp(LANE + reach + .1, slot[2], fall));
      berry.scale.setScalar(t > 15 ? Math.max(.01, 1 - (t - 15) * 2) : 1);
    });
    under.mesh.position.set(x, .035, LANE);
    robot.update(dt);
  }
  update(0);
  mergeColoredParts(THREE, figure);
  const scale = AR_FARM_HEIGHT / HEIGHT;
  figure.scale.setScalar(scale);
  figure.position.z = .5 * scale;
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update };
}
