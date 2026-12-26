import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { shapesOf } from './props.js';

// The flag Neil helps to plant; a tap makes its cloth swing.
export function createFlag(THREE, scene, kit, { sound = () => {} } = {}) {
  const object = addGroup(THREE, scene, 'Flag'), o = shapesOf(THREE, kit)(addGroup(THREE, object, 'Flag pole'));
  o.pipe(0xd4dce4, 0, 1.5, 0, .045, .05, 3, 8); o.pipe(0xd4dce4, .7, 2.95, 0, .03, .03, 1.4, 6).rotation.z = Math.PI / 2; o.ball(0xffd23a, 0, 3.06, 0, .08);
  const cloth = addGroup(THREE, object, 'Flag cloth', .06, 2.9, 0), c = shapesOf(THREE, kit)(cloth);
  for (let i = 0; i < 7; i++) c.box(i % 2 ? 0xffffff : 0xd8452e, .66, -.07 - i * .13, 0, 1.3, .13, .03); c.box(0x2f4a9a, .3, -.27, .022, .58, .52, .02); for (let i = 0; i < 9; i++) c.ball(0xffffff, .12 + (i % 3) * .18, -.11 - Math.floor(i / 3) * .15, .04, .025);
  let time = 0, swing = 0;
  const flag = {
    object, hit: createHitBox(THREE, object, { y: 2.2, radius: .9, name: 'Flag hit area' }), ripple: 0,
    tap() { sound('rustle'); swing = 3; },
    update(dt) { time += dt; swing = Math.max(0, swing - dt); const go = Math.max(Math.min(1, swing, 3 - swing), flag.ripple); cloth.rotation.y = .03 * Math.sin(time * .7) + .5 * go * Math.sin(time * 5); },
    reset() { time = 0; swing = 0; flag.ripple = 0; flag.update(0); },
  };
  return flag;
}
