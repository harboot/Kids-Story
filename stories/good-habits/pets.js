import { addGroup } from '../../core/geometry.js';
import { shapesOf } from './props.js';

const INK = 0x33211c, WHITE = 0xfffaf0, PINK = 0xff8fb4;

/** Kirana's cat on her cushion; returns `draw(amount, time, phase)` for createPropSet (props.js). */
export function createCat(THREE, kit, object) {
  const own = shapesOf(THREE, kit), eyes = (ball, x, y, z, r) => { for (const s of [-1, 1]) { ball(INK, s * x, y, z, r, r * 1.2, r * .7); ball(0xffffff, s * x - r * .25, y + r * .4, z + r * .6, r * .32); } };
  const { pipe } = own(object); pipe(0xa98af0, 0, .1, 0, .78, .84, .2, 20); pipe(0xc8b0ff, 0, .21, 0, .64, .7, .05, 20);
  const cat = addGroup(THREE, object, 'Cat body', 0, .22, 0), c = own(cat), O = 0xf0a050; c.ball(O, 0, .28, -.1, .36, .28, .48); for (const z of [-.34, -.1, .14]) c.ball(0xd07a30, 0, .5, z, .24, .06, .06); c.ball(WHITE, 0, .18, .3, .2, .15, .15);
  const head = addGroup(THREE, cat, 'Cat head', 0, .56, .36), h = own(head); h.ball(O, 0, 0, 0, .3, .26, .26); h.ball(WHITE, 0, -.08, .2, .14, .09, .09); h.ball(PINK, 0, -.03, .3, .035, .028, .028); for (const s of [-1, 1]) h.cone(O, s * .18, .26, 0, .11, .22, 4); eyes(h.ball, .12, .05, .23, .036);
  const tail = addGroup(THREE, cat, 'Cat tail', 0, .16, -.52); own(tail).ball(O, .16, .06, -.1, .1, .1, .3); own(tail).ball(0xd07a30, .26, .1, -.38, .09, .08, .1);
  return (k, t, phase) => { cat.scale.y = 1 + .03 * Math.sin(t * 1.5) + .12 * k; cat.position.y = .22 + .2 * k * Math.sin(phase * .5) ** 2; head.rotation.set(-.25 * k, .4 * Math.sin(t * .5) * (1 - k), .1 * Math.sin(t * .8)); tail.rotation.y = .3 * Math.sin(t * 1.2) + .5 * k * Math.sin(phase * .6); };
}
